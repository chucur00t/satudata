/**
 * Standalone indexing script for RAG Knowledge Base.
 * Downloads dataset resources, chunks content, stores in PostgreSQL with tsvector.
 * No external embedding API needed — uses PostgreSQL's built-in full-text search.
 * 
 * Usage: node scripts/index-datasets.cjs [--limit N] [--offset N]
 */

const { PrismaClient } = require("@prisma/client");
const { parse } = require("csv-parse/sync");
const XLSX = require("xlsx");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// Load .env.local
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf8");
    for (const line of envContent.split("\n")) {
        const t = line.trim();
        if (!t || t.startsWith("#")) continue;
        const eq = t.indexOf("=");
        if (eq === -1) continue;
        const k = t.slice(0, eq).trim();
        const v = t.slice(eq + 1).trim();
        if (!process.env[k]) process.env[k] = v;
    }
}

const prisma = new PrismaClient();

const MAX_ROWS = 100;
const ROWS_PER_CHUNK = 10;
const MAX_CHUNK_CHARS = 500;
const DOWNLOAD_TIMEOUT = 15000;

// Parse CLI args
const args = process.argv.slice(2);
let LIMIT = 50;
let OFFSET = 0;
for (let i = 0; i < args.length; i++) {
    if (args[i] === "--limit" && args[i + 1]) LIMIT = parseInt(args[i + 1]);
    if (args[i] === "--offset" && args[i + 1]) OFFSET = parseInt(args[i + 1]);
}

// --- Utility functions ---

async function downloadText(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT);
    try {
        const res = await fetch(url, { signal: controller.signal, headers: { "User-Agent": "DashboardEksekutif/1.0" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.text();
    } finally {
        clearTimeout(timer);
    }
}

async function downloadBuffer(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT);
    try {
        const res = await fetch(url, { signal: controller.signal, headers: { "User-Agent": "DashboardEksekutif/1.0" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.arrayBuffer();
    } finally {
        clearTimeout(timer);
    }
}

function parseCsv(text, delimiter = ",") {
    const records = parse(text, { columns: true, skip_empty_lines: true, trim: true, delimiter, relax_column_count: true, cast: false });
    const columns = records.length > 0 ? Object.keys(records[0]) : [];
    return { columns, rows: records.slice(0, MAX_ROWS) };
}

function parseXlsx(buffer) {
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) return { columns: [], rows: [] };
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    const rows = jsonData.slice(0, MAX_ROWS).map(item => {
        const obj = {};
        for (const [k, v] of Object.entries(item)) obj[k] = v == null ? "" : String(v);
        return obj;
    });
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { columns, rows };
}

function parseJson(text) {
    const parsed = JSON.parse(text);
    let items;
    if (Array.isArray(parsed)) items = parsed;
    else if (parsed?.records) items = parsed.records;
    else if (parsed?.result?.records) items = parsed.result.records;
    else if (parsed?.data && Array.isArray(parsed.data)) items = parsed.data;
    else items = [parsed];
    const rows = items.slice(0, MAX_ROWS).map(item => {
        const obj = {};
        for (const [k, v] of Object.entries(item)) obj[k] = v == null ? "" : String(v);
        return obj;
    });
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { columns, rows };
}

async function fetchAndParse(url, format) {
    const fmt = format.toUpperCase();
    if (fmt === "XLSX" || fmt === "XLS") {
        const buffer = await downloadBuffer(url);
        return parseXlsx(buffer);
    }
    const text = await downloadText(url);
    if (fmt === "CSV") return parseCsv(text, ",");
    if (fmt === "TSV") return parseCsv(text, "\t");
    return parseJson(text);
}

function chunkRows(rows, columns, datasetTitle, resourceName, orgTitle) {
    const chunks = [];
    for (let i = 0; i < rows.length; i += ROWS_PER_CHUNK) {
        const batch = rows.slice(i, i + ROWS_PER_CHUNK);
        const header = `Dataset: ${datasetTitle}. Organisasi: ${orgTitle}. Resource: ${resourceName}.`;
        const rowTexts = batch.map((row, idx) => {
            const pairs = columns.map(col => { const v = (row[col] || "").trim(); return v ? `${col}: ${v}` : null; }).filter(Boolean);
            return `Baris ${i + idx + 1}: ${pairs.join(", ")}`;
        });
        let content = `${header}\n${rowTexts.join("\n")}`;
        if (content.length > MAX_CHUNK_CHARS) content = content.slice(0, MAX_CHUNK_CHARS);
        chunks.push(content);
    }
    return chunks;
}

function chunkId(resourceId, index) {
    return crypto.createHash("md5").update(`${resourceId}:${index}`).digest("hex");
}

// --- Main ---

async function main() {
    console.log(`\n🔍 RAG Indexer (Full-Text Search) — Limit: ${LIMIT}, Offset: ${OFFSET}\n`);

    const datasets = await prisma.dataset.findMany({
        skip: OFFSET,
        take: LIMIT,
        orderBy: { metadataModified: "desc" },
        select: {
            id: true,
            title: true,
            notes: true,
            organization: { select: { title: true } },
            tags: { select: { tag: { select: { name: true } } } },
            resources: {
                where: { format: { in: ["CSV", "JSON", "TSV", "XLSX", "XLS", "csv", "json", "tsv", "xlsx", "xls"] } },
                select: { id: true, name: true, format: true, url: true },
            },
        },
    });

    console.log(`📦 Found ${datasets.length} datasets to index\n`);

    let totalChunks = 0;
    let totalResources = 0;
    let errors = 0;
    const startTime = Date.now();

    for (let di = 0; di < datasets.length; di++) {
        const dataset = datasets[di];
        if (dataset.resources.length === 0) continue;

        const orgTitle = dataset.organization?.title || "";
        const tags = dataset.tags.map(t => t.tag.name);

        // Check if already indexed
        const existing = await prisma.$queryRawUnsafe(
            `SELECT COUNT(*) as count FROM document_chunks WHERE dataset_id = $1`, dataset.id
        );
        if (existing[0] && Number(existing[0].count) > 0) {
            continue;
        }

        // Index metadata chunk
        try {
            const metaText = [
                `Dataset: ${dataset.title}`,
                orgTitle ? `Organisasi: ${orgTitle}` : "",
                dataset.notes ? `Deskripsi: ${(dataset.notes || "").slice(0, 300)}` : "",
                tags.length > 0 ? `Tags: ${tags.join(", ")}` : "",
            ].filter(Boolean).join(". ").slice(0, MAX_CHUNK_CHARS);

            const metaId = chunkId(dataset.id, 9999);

            await prisma.$executeRawUnsafe(
                `INSERT INTO document_chunks (id, dataset_id, resource_id, content, metadata, search_vector)
                 VALUES ($1, $2, $3, $4, $5::jsonb, to_tsvector('simple', $4))
                 ON CONFLICT (id) DO NOTHING`,
                metaId, dataset.id, dataset.resources[0].id, metaText,
                JSON.stringify({ datasetTitle: dataset.title, resourceName: "_metadata", orgTitle })
            );
            totalChunks++;
        } catch (err) {
            console.error(`  ❌ Meta [${dataset.title}]: ${err.message || err}`);
            errors++;
        }

        // Index resources
        for (const resource of dataset.resources) {
            try {
                const data = await fetchAndParse(resource.url, resource.format);
                if (!data || data.rows.length === 0) { totalResources++; continue; }

                const chunks = chunkRows(data.rows, data.columns, dataset.title, resource.name || resource.format, orgTitle);

                for (let ci = 0; ci < chunks.length; ci++) {
                    const id = chunkId(resource.id, ci);
                    await prisma.$executeRawUnsafe(
                        `INSERT INTO document_chunks (id, dataset_id, resource_id, content, metadata, search_vector)
                         VALUES ($1, $2, $3, $4, $5::jsonb, to_tsvector('simple', $4))
                         ON CONFLICT (id) DO NOTHING`,
                        id, dataset.id, resource.id, chunks[ci],
                        JSON.stringify({ datasetTitle: dataset.title, resourceName: resource.name, orgTitle })
                    );
                    totalChunks++;
                }
                totalResources++;
            } catch (err) {
                console.error(`  ❌ Resource [${resource.name || resource.format}]: ${err.message || err}`);
                errors++;
                totalResources++;
            }
        }

        if ((di + 1) % 10 === 0 || di === datasets.length - 1) {
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
            console.log(`📊 ${di + 1}/${datasets.length} datasets | ${totalChunks} chunks | ${totalResources} resources | ${errors} errors | ${elapsed}s`);
        }
    }

    const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n✅ Done! ${totalChunks} chunks from ${totalResources} resources in ${totalTime}s (${errors} errors)\n`);

    await prisma.$disconnect();
}

main().catch((err) => {
    console.error("Fatal error:", err);
    prisma.$disconnect();
    process.exit(1);
});
