#!/usr/bin/env node
// Standalone sync script - uses only @prisma/client (no Next.js deps)
// Run with: node scripts/sync-direct.cjs

require("dotenv").config({ path: require("path").join(__dirname, "../.env.local") });

const { PrismaClient } = require("@prisma/client");
const https = require("https");
const http = require("http");

const BASE_URL = process.env.CKAN_URL || "https://data.kalbarprov.go.id";
const API_PATH = "/api/3/action";
const PAGE_SIZE = 200;

const prisma = new PrismaClient();

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith("https") ? https : http;
        const req = client.get(url, { timeout: 30000 }, (res) => {
            let data = "";
            res.on("data", (chunk) => (data += chunk));
            res.on("end", () => {
                try { resolve(JSON.parse(data)); }
                catch (e) { reject(new Error("JSON parse error: " + e.message)); }
            });
        });
        req.on("error", reject);
        req.on("timeout", () => { req.destroy(); reject(new Error("Request timeout: " + url)); });
    });
}

async function ckanGet(endpoint) {
    const resp = await fetchJson(`${BASE_URL}${API_PATH}/${endpoint}`);
    if (!resp.success) throw new Error("CKAN error: " + JSON.stringify(resp.error));
    return resp.result;
}

async function getAllDatasets() {
    const first = await ckanGet("package_search?rows=0");
    const total = first.count;
    const pages = Math.ceil(total / PAGE_SIZE);
    console.log(`  Total CKAN datasets: ${total} (${pages} pages)`);

    const all = [];
    for (let i = 0; i < pages; i++) {
        const start = i * PAGE_SIZE;
        const result = await ckanGet(`package_search?rows=${PAGE_SIZE}&start=${start}&sort=metadata_modified+desc`);
        all.push(...result.results);
        if ((i + 1) % 10 === 0) {
            process.stdout.write(`  Fetched ${all.length}/${total} datasets...\n`);
        }
    }
    return all;
}

async function main() {
    const startedAt = new Date();
    console.log("🔄 Starting CKAN → PostgreSQL sync...\n");

    const syncLog = await prisma.syncLog.create({ data: { status: "running" } });

    try {
        console.log("📥 Fetching from CKAN...");
        const [datasets, organizations, groups] = await Promise.all([
            getAllDatasets(),
            ckanGet("organization_list?all_fields=true&include_dataset_count=true"),
            ckanGet("group_list?all_fields=true&include_dataset_count=true"),
        ]);
        console.log(`\n✓ Fetched ${datasets.length} datasets, ${organizations.length} orgs, ${groups.length} groups`);

        // Upsert orgs
        console.log("\n⬆️  Upserting organizations...");
        for (const org of organizations) {
            await prisma.organization.upsert({
                where: { id: org.id },
                create: { id: org.id, name: org.name, title: org.title, description: org.description || "", imageUrl: org.image_url, packageCount: org.package_count || 0, createdAt: org.created ? new Date(org.created) : null },
                update: { name: org.name, title: org.title, description: org.description || "", imageUrl: org.image_url, packageCount: org.package_count || 0 },
            });
        }

        // Auto-create extra orgs from datasets
        const knownOrgIds = new Set(organizations.map((o) => o.id));
        for (const ds of datasets) {
            if (ds.organization && !knownOrgIds.has(ds.organization.id)) {
                knownOrgIds.add(ds.organization.id);
                await prisma.organization.upsert({
                    where: { id: ds.organization.id },
                    create: { id: ds.organization.id, name: ds.organization.name, title: ds.organization.title, description: ds.organization.description || "", imageUrl: ds.organization.image_url, packageCount: ds.organization.package_count || 0 },
                    update: {},
                });
            }
        }

        // Upsert groups
        console.log("⬆️  Upserting groups...");
        for (const group of groups) {
            await prisma.group.upsert({
                where: { id: group.id },
                create: { id: group.id, name: group.name, title: group.title, description: group.description || "", imageUrl: group.image_display_url, packageCount: group.package_count || 0 },
                update: { name: group.name, title: group.title, description: group.description || "", imageUrl: group.image_display_url, packageCount: group.package_count || 0 },
            });
        }

        // Upsert datasets
        console.log("⬆️  Upserting datasets...");
        let datasetsNew = 0, datasetsUpdated = 0;

        for (let idx = 0; idx < datasets.length; idx++) {
            const ds = datasets[idx];
            const existing = await prisma.dataset.findUnique({ where: { id: ds.id } });

            // Upsert tags
            const tagIds = [];
            for (const tag of (ds.tags || [])) {
                const dbTag = await prisma.tag.upsert({
                    where: { name: tag.name },
                    create: { name: tag.name },
                    update: {},
                });
                tagIds.push(dbTag.id);
            }

            // Delete existing relations
            if (existing) {
                await prisma.resource.deleteMany({ where: { datasetId: ds.id } });
                await prisma.datasetTag.deleteMany({ where: { datasetId: ds.id } });
                await prisma.datasetGroup.deleteMany({ where: { datasetId: ds.id } });
            }

            // Upsert dataset
            await prisma.dataset.upsert({
                where: { id: ds.id },
                create: { id: ds.id, name: ds.name, title: ds.title, notes: ds.notes, url: ds.url, metadataCreated: new Date(ds.metadata_created), metadataModified: new Date(ds.metadata_modified), numResources: ds.num_resources, numTags: ds.num_tags, licenseTitle: ds.license_title, author: ds.author, authorEmail: ds.author_email, organizationId: ds.organization?.id || null },
                update: { name: ds.name, title: ds.title, notes: ds.notes, url: ds.url, metadataCreated: new Date(ds.metadata_created), metadataModified: new Date(ds.metadata_modified), numResources: ds.num_resources, numTags: ds.num_tags, licenseTitle: ds.license_title, author: ds.author, authorEmail: ds.author_email, organizationId: ds.organization?.id || null },
            });

            // Resources
            if ((ds.resources || []).length > 0) {
                await prisma.resource.createMany({
                    data: ds.resources.map((r) => ({ id: r.id, name: r.name || "", format: (r.format || "").toUpperCase(), url: r.url || "", description: r.description, size: r.size ? BigInt(r.size) : null, mimetype: r.mimetype, createdAt: r.created ? new Date(r.created) : null, lastModified: r.last_modified ? new Date(r.last_modified) : null, datasetId: ds.id })),
                });
            }

            // Tags
            if (tagIds.length > 0) {
                await prisma.datasetTag.createMany({ data: tagIds.map((tagId) => ({ datasetId: ds.id, tagId })), skipDuplicates: true });
            }

            // Groups (skip duplicates)
            if ((ds.groups || []).length > 0) {
                const validGroupIds = [];
                for (const group of ds.groups) {
                    const exists = await prisma.group.findUnique({ where: { id: group.id } });
                    if (exists) validGroupIds.push(group.id);
                }
                if (validGroupIds.length > 0) {
                    await prisma.datasetGroup.createMany({ data: validGroupIds.map((groupId) => ({ datasetId: ds.id, groupId })), skipDuplicates: true });
                }
            }

            if (existing) datasetsUpdated++; else datasetsNew++;

            if ((idx + 1) % 500 === 0) {
                console.log(`  Progress: ${idx + 1}/${datasets.length} datasets (new: ${datasetsNew}, updated: ${datasetsUpdated})`);
            }
        }

        const durationMs = Date.now() - startedAt.getTime();
        await prisma.syncLog.update({
            where: { id: syncLog.id },
            data: { status: "success", completedAt: new Date(), datasetsTotal: datasets.length, datasetsNew, datasetsUpdated, durationMs },
        });

        const mins = Math.floor(durationMs / 60000);
        const secs = Math.round((durationMs % 60000) / 1000);
        console.log(`\n✅ Sync complete in ${mins}m ${secs}s`);
        console.log(`   Datasets:      ${datasets.length} (new: ${datasetsNew}, updated: ${datasetsUpdated})`);
        console.log(`   Organizations: ${organizations.length}`);
        console.log(`   Groups:        ${groups.length}`);
    } catch (err) {
        await prisma.syncLog.update({
            where: { id: syncLog.id },
            data: { status: "failed", completedAt: new Date(), errorMessage: err.message, durationMs: Date.now() - startedAt.getTime() },
        });
        console.error("\n❌ Sync failed:", err.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
