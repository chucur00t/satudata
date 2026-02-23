// Minimal test: embed text via REST API + store in pgvector
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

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
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "text-embedding-004";

async function embed(text) {
    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/${MODEL}:embedContent?key=${GEMINI_API_KEY}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: `models/${MODEL}`, content: { parts: [{ text }] } }),
        }
    );
    if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data.embedding.values;
}

async function main() {
    console.log("1. Testing Gemini embedding (REST v1)...");
    const embedding = await embed("Data kependudukan Kalimantan Barat");
    console.log("   Dimensions:", embedding.length);

    console.log("2. Testing pgvector insert...");
    const embStr = `[${embedding.join(",")}]`;
    await prisma.$executeRawUnsafe(
        `INSERT INTO document_chunks (id, dataset_id, resource_id, content, metadata, embedding)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6::vector)
         ON CONFLICT (id) DO UPDATE SET embedding = $6::vector`,
        "test-001", "test-dataset", "test-resource",
        "Data kependudukan Kalimantan Barat - test chunk",
        JSON.stringify({ datasetTitle: "Test", resourceName: "test", orgTitle: "Test" }),
        embStr
    );
    console.log("   OK!");

    console.log("3. Testing vector search...");
    const results = await prisma.$queryRawUnsafe(
        `SELECT id, content, 1 - (embedding <=> $1::vector) as similarity
         FROM document_chunks WHERE embedding IS NOT NULL
         ORDER BY embedding <=> $1::vector LIMIT 3`,
        embStr
    );
    for (const r of results) {
        console.log(`   [${Number(r.similarity).toFixed(3)}] ${r.content.slice(0, 60)}`);
    }

    await prisma.$executeRawUnsafe(`DELETE FROM document_chunks WHERE id = 'test-001'`);
    console.log("\nAll tests passed!");
    await prisma.$disconnect();
}

main().catch((err) => { console.error("ERROR:", err.message); prisma.$disconnect(); process.exit(1); });
