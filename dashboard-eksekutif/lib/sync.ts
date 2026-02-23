import { prisma } from "./prisma";
import {
    getAllDatasets as ckanGetAllDatasets,
    getOrganizations as ckanGetOrganizations,
    getGroups as ckanGetGroups,
} from "./ckan";
import type { CKANDataset, CKANOrganization } from "./types";

/**
 * Sync all CKAN data into PostgreSQL.
 * Optimized with:
 * - Batched org/group upserts via $transaction
 * - Pre-cached group IDs to avoid per-dataset lookups
 * - Batched tag collection + single pass upsert
 * - Per-dataset $transaction for atomicity
 */
export async function syncCKANToDatabase() {
    const startedAt = new Date();

    const syncLog = await prisma.syncLog.create({
        data: { status: "running" },
    });

    try {
        // Fetch from CKAN
        const [datasets, organizations, groups] = await Promise.all([
            ckanGetAllDatasets(),
            ckanGetOrganizations(),
            ckanGetGroups(),
        ]);

        // 1. Batch upsert Organizations (in a single transaction)
        await prisma.$transaction(
            organizations.map((org) =>
                prisma.organization.upsert({
                    where: { id: org.id },
                    create: mapOrganization(org),
                    update: mapOrganization(org),
                })
            )
        );

        // 2. Batch upsert Groups (in a single transaction)
        await prisma.$transaction(
            groups.map((group) =>
                prisma.group.upsert({
                    where: { id: group.id },
                    create: {
                        id: group.id,
                        name: group.name,
                        title: group.title,
                        description: group.description || "",
                        imageUrl: group.image_display_url,
                        packageCount: group.package_count || 0,
                    },
                    update: {
                        name: group.name,
                        title: group.title,
                        description: group.description || "",
                        imageUrl: group.image_display_url,
                        packageCount: group.package_count || 0,
                    },
                })
            )
        );

        // 3. Pre-cache valid group IDs (avoid per-dataset lookups)
        const validGroupIds = new Set(groups.map((g) => g.id));

        // 4. Auto-create organizations referenced by datasets but not in org list
        const knownOrgIds = new Set(organizations.map((o) => o.id));
        const missingOrgs = datasets
            .filter((ds) => ds.organization && !knownOrgIds.has(ds.organization.id))
            .reduce((acc, ds) => {
                if (ds.organization && !acc.has(ds.organization.id)) {
                    acc.set(ds.organization.id, ds.organization);
                }
                return acc;
            }, new Map<string, NonNullable<CKANDataset["organization"]>>());

        if (missingOrgs.size > 0) {
            await prisma.$transaction(
                [...missingOrgs.values()].map((org) =>
                    prisma.organization.upsert({
                        where: { id: org.id },
                        create: {
                            id: org.id,
                            name: org.name,
                            title: org.title,
                            description: org.description || "",
                            imageUrl: org.image_url,
                            packageCount: org.package_count || 0,
                        },
                        update: {},
                    })
                )
            );
        }

        // 5. Collect all unique tags across all datasets and batch upsert
        const allTagNames = new Set<string>();
        for (const ds of datasets) {
            for (const tag of ds.tags) {
                allTagNames.add(tag.name);
            }
        }

        const tagMap = new Map<string, string>(); // name → id
        if (allTagNames.size > 0) {
            // Batch upsert all tags
            await prisma.$transaction(
                [...allTagNames].map((name) =>
                    prisma.tag.upsert({
                        where: { name },
                        create: { name },
                        update: {},
                    })
                )
            );

            // Fetch all tag IDs in one query
            const allTags = await prisma.tag.findMany({
                where: { name: { in: [...allTagNames] } },
                select: { id: true, name: true },
            });
            for (const t of allTags) {
                tagMap.set(t.name, t.id);
            }
        }

        // 6. Get existing dataset IDs to determine new vs updated
        const existingIds = new Set(
            (await prisma.dataset.findMany({
                select: { id: true },
            })).map((d) => d.id)
        );

        let datasetsNew = 0;
        let datasetsUpdated = 0;

        // 7. Process datasets — per-dataset transaction for atomicity
        for (const ds of datasets) {
            const isExisting = existingIds.has(ds.id);

            const tagIds = ds.tags
                .map((t) => tagMap.get(t.name))
                .filter((id): id is string => !!id);

            const groupIds = ds.groups
                .map((g) => g.id)
                .filter((id) => validGroupIds.has(id));

            await prisma.$transaction(async (tx) => {
                // Delete existing relations
                if (isExisting) {
                    await Promise.all([
                        tx.resource.deleteMany({ where: { datasetId: ds.id } }),
                        tx.datasetTag.deleteMany({ where: { datasetId: ds.id } }),
                        tx.datasetGroup.deleteMany({ where: { datasetId: ds.id } }),
                    ]);
                }

                // Upsert dataset
                await tx.dataset.upsert({
                    where: { id: ds.id },
                    create: mapDataset(ds),
                    update: mapDataset(ds),
                });

                // Create resources, tags, groups in parallel
                const creates: Promise<unknown>[] = [];

                if (ds.resources.length > 0) {
                    creates.push(
                        tx.resource.createMany({
                            data: ds.resources.map((r) => ({
                                id: r.id,
                                name: r.name || "",
                                format: (r.format || "").toUpperCase(),
                                url: r.url || "",
                                description: r.description,
                                size: r.size ? BigInt(r.size) : null,
                                mimetype: r.mimetype,
                                createdAt: r.created ? new Date(r.created) : null,
                                lastModified: r.last_modified
                                    ? new Date(r.last_modified)
                                    : null,
                                datasetId: ds.id,
                            })),
                        })
                    );
                }

                if (tagIds.length > 0) {
                    creates.push(
                        tx.datasetTag.createMany({
                            data: tagIds.map((tagId) => ({
                                datasetId: ds.id,
                                tagId,
                            })),
                        })
                    );
                }

                if (groupIds.length > 0) {
                    creates.push(
                        tx.datasetGroup.createMany({
                            data: groupIds.map((groupId) => ({
                                datasetId: ds.id,
                                groupId,
                            })),
                            skipDuplicates: true,
                        })
                    );
                }

                await Promise.all(creates);
            });

            if (isExisting) {
                datasetsUpdated++;
            } else {
                datasetsNew++;
            }
        }

        const completedAt = new Date();
        const durationMs = completedAt.getTime() - startedAt.getTime();

        await prisma.syncLog.update({
            where: { id: syncLog.id },
            data: {
                status: "success",
                completedAt,
                datasetsTotal: datasets.length,
                datasetsNew,
                datasetsUpdated,
                durationMs,
            },
        });

        return {
            status: "success",
            datasetsTotal: datasets.length,
            datasetsNew,
            datasetsUpdated,
            organizationsTotal: organizations.length,
            groupsTotal: groups.length,
            durationMs,
        };
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unknown error";

        await prisma.syncLog.update({
            where: { id: syncLog.id },
            data: {
                status: "failed",
                completedAt: new Date(),
                errorMessage: message,
                durationMs: Date.now() - startedAt.getTime(),
            },
        });

        throw error;
    }
}

function mapOrganization(org: CKANOrganization) {
    return {
        id: org.id,
        name: org.name,
        title: org.title,
        description: org.description || "",
        imageUrl: org.image_url,
        packageCount: org.package_count || 0,
        createdAt: org.created ? new Date(org.created) : null,
    };
}

function mapDataset(ds: CKANDataset) {
    return {
        id: ds.id,
        name: ds.name,
        title: ds.title,
        notes: ds.notes,
        url: ds.url,
        metadataCreated: new Date(ds.metadata_created),
        metadataModified: new Date(ds.metadata_modified),
        numResources: ds.num_resources,
        numTags: ds.num_tags,
        licenseTitle: ds.license_title,
        author: ds.author,
        authorEmail: ds.author_email,
        organizationId: ds.organization?.id || null,
    };
}

/**
 * Get the last sync log entry.
 */
export async function getLastSync() {
    return prisma.syncLog.findFirst({
        orderBy: { startedAt: "desc" },
        select: {
            id: true,
            status: true,
            startedAt: true,
            completedAt: true,
            datasetsTotal: true,
            datasetsNew: true,
            datasetsUpdated: true,
            durationMs: true,
            errorMessage: true,
        },
    });
}
