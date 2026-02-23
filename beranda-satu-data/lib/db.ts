import { prisma } from "./prisma";
import type {
    CKANDataset,
    CKANOrganization,
    CKANGroup,
    CKANResource,
    SiteStats,
} from "./types";

// ── Prisma result types ──────────────────────────

type DatasetWithRelations = Awaited<ReturnType<typeof prisma.dataset.findFirst>> & {
    organization: Awaited<ReturnType<typeof prisma.organization.findFirst>> | null;
    resources: Awaited<ReturnType<typeof prisma.resource.findMany>>;
    tags: { tag: { name: string } }[];
    groups: { group: { id: string; name: string; title: string; description: string; imageUrl: string | null; packageCount: number } }[];
};

// ── Shared Mappers ───────────────────────────────

function mapResource(r: {
    id: string;
    name: string;
    format: string;
    url: string;
    description: string | null;
    size: bigint | null;
    mimetype: string | null;
    createdAt: Date | null;
    lastModified: Date | null;
}): CKANResource {
    return {
        id: r.id,
        name: r.name,
        format: r.format,
        url: r.url,
        description: r.description,
        created: r.createdAt?.toISOString() ?? "",
        last_modified: r.lastModified?.toISOString() ?? null,
        size: r.size ? Number(r.size) : null,
        mimetype: r.mimetype,
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDatasetToCKAN(ds: any): CKANDataset {
    return {
        id: ds.id,
        name: ds.name,
        title: ds.title,
        notes: ds.notes,
        url: ds.url,
        metadata_created: ds.metadataCreated.toISOString(),
        metadata_modified: ds.metadataModified.toISOString(),
        organization: ds.organization
            ? {
                id: ds.organization.id,
                name: ds.organization.name,
                title: ds.organization.title,
                description: ds.organization.description,
                image_url: ds.organization.imageUrl,
                package_count: ds.organization.packageCount,
            }
            : null,
        resources: ds.resources.map(mapResource),
        num_resources: ds.numResources,
        num_tags: ds.numTags,
        tags: ds.tags.map((t: { tag: { name: string } }) => ({ name: t.tag.name })),
        groups: ds.groups.map((g: { group: { id: string; name: string; title: string; description: string; imageUrl: string | null; packageCount: number } }) => ({
            id: g.group.id,
            name: g.group.name,
            title: g.group.title,
            description: g.group.description,
            image_display_url: g.group.imageUrl,
            package_count: g.group.packageCount,
        })),
        license_title: ds.licenseTitle,
        author: ds.author,
        author_email: ds.authorEmail,
    };
}

const DATASET_INCLUDE = {
    organization: true,
    resources: true,
    tags: { include: { tag: true } },
    groups: { include: { group: true } },
} as const;

// ── Dataset Queries ──────────────────────────────

export async function getDatasetFromDB(
    id: string
): Promise<CKANDataset | null> {
    const ds = await prisma.dataset.findFirst({
        where: { OR: [{ id }, { name: id }] },
        include: DATASET_INCLUDE,
    });

    return ds ? mapDatasetToCKAN(ds) : null;
}

export async function getRecentDatasetsFromDB(
    limit: number = 6
): Promise<CKANDataset[]> {
    const datasets = await prisma.dataset.findMany({
        take: limit,
        orderBy: { metadataCreated: "desc" },
        include: DATASET_INCLUDE,
    });

    return datasets.map(mapDatasetToCKAN);
}

export async function searchDatasetsFromDB(
    query: string,
    page: number = 1,
    rows: number = 10,
    filters?: { organization?: string; group?: string; sort?: string }
): Promise<{ datasets: CKANDataset[]; totalCount: number } | null> {
    const skip = (page - 1) * rows;

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    const conditions: unknown[] = [];

    if (query) {
        conditions.push({
            OR: [
                { title: { contains: query, mode: "insensitive" } },
                { notes: { contains: query, mode: "insensitive" } },
            ],
        });
    }

    if (filters?.organization) {
        conditions.push({
            organization: { name: filters.organization },
        });
    }

    if (filters?.group) {
        conditions.push({
            groups: { some: { group: { name: filters.group } } },
        });
    }

    if (conditions.length > 0) {
        where.AND = conditions;
    }

    // Build orderBy
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let orderBy: any = { metadataModified: "desc" };
    if (filters?.sort) {
        if (filters.sort.includes("metadata_modified desc")) {
            orderBy = { metadataModified: "desc" };
        } else if (filters.sort.includes("metadata_created desc")) {
            orderBy = { metadataCreated: "desc" };
        } else if (filters.sort.includes("title asc")) {
            orderBy = { title: "asc" };
        }
    }

    const [totalCount, datasets] = await Promise.all([
        prisma.dataset.count({ where }),
        prisma.dataset.findMany({
            where,
            skip,
            take: rows,
            orderBy,
            include: DATASET_INCLUDE,
        }),
    ]);

    return {
        totalCount,
        datasets: datasets.map(mapDatasetToCKAN),
    };
}

// ── Organization Queries ─────────────────────────

export async function getOrganizationsFromDB(): Promise<CKANOrganization[]> {
    const orgs = await prisma.organization.findMany({
        orderBy: { packageCount: "desc" },
    });

    return orgs.map((o) => ({
        id: o.id,
        name: o.name,
        title: o.title,
        description: o.description,
        image_url: o.imageUrl,
        package_count: o.packageCount,
        created: o.createdAt?.toISOString(),
    }));
}

export async function getOrganizationFromDB(
    name: string
): Promise<CKANOrganization | null> {
    const org = await prisma.organization.findUnique({ where: { name } });
    if (!org) return null;

    return {
        id: org.id,
        name: org.name,
        title: org.title,
        description: org.description,
        image_url: org.imageUrl,
        package_count: org.packageCount,
        created: org.createdAt?.toISOString(),
    };
}

// ── Group Queries ────────────────────────────────

export async function getGroupsFromDB(): Promise<CKANGroup[]> {
    const groups = await prisma.group.findMany({
        orderBy: { packageCount: "desc" },
    });

    return groups.map((g) => ({
        id: g.id,
        name: g.name,
        title: g.title,
        description: g.description,
        image_display_url: g.imageUrl,
        package_count: g.packageCount,
    }));
}

export async function getGroupFromDB(
    name: string
): Promise<CKANGroup | null> {
    const group = await prisma.group.findUnique({ where: { name } });
    if (!group) return null;

    return {
        id: group.id,
        name: group.name,
        title: group.title,
        description: group.description,
        image_display_url: group.imageUrl,
        package_count: group.packageCount,
    };
}

// ── Stats Queries ────────────────────────────────

export async function getSiteStatsFromDB(): Promise<SiteStats> {
    const [datasetCount, organizationCount, groupCount] = await Promise.all([
        prisma.dataset.count(),
        prisma.organization.count(),
        prisma.group.count(),
    ]);

    return { datasetCount, organizationCount, groupCount };
}

// ── Health check ─────────────────────────────────

export async function isDbAvailable(): Promise<boolean> {
    try {
        const count = await prisma.dataset.count();
        return count > 0;
    } catch {
        return false;
    }
}
