/**
 * Backfill script: generates embeddings for existing document_chunks
 * that have embedding IS NULL.
 * 
 * Uses Gemini embedding API (auto-discovers available model).
 * Processes in batches of 50, with delay between batches for rate limiting.
 * 
 * Usage: node scripts/embed-existing.cjs [--limit N] [--batch-size N]
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");
const { PrismaClient } = require("@prisma/client");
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

// Models to try in order of preference
const EMBEDDING_MODELS = [
    { name: "gemini-embedding-001", outputDimensionality: 768 },
    { name: "embedding-001", outputDimensionality: undefined },
];

// Parse CLI args
const args = process.argv.slice(2);
let LIMIT = 0; // 0 = process all
let BATCH_SIZE = 50;

for (let i = 0; i < args.length; i++) {
    if (args[i] === "--limit" && args[i + 1]) LIMIT = parseInt(args[i + 1]);
    if (args[i] === "--batch-size" && args[i + 1]) BATCH_SIZE = parseInt(args[i + 1]);
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

let resolvedModel = null;
let embeddingModel = null;

async function resolveModel(genAI) {
    for (const cfg of EMBEDDING_MODELS) {
        try {
            const model = genAI.getGenerativeModel({ model: cfg.name });
            const testOpts = {
                content: { role: "user", parts: [{ text: "test" }] },
            };
            if (cfg.outputDimensionality) {
                testOpts.outputDimensionality = cfg.outputDimensionality;
            }
            const result = await model.embedContent(testOpts);
            console.log(`✅ Using model: ${cfg.name} (${result.embedding.values.length}d)`);
            resolvedModel = cfg;
            embeddingModel = model;
            return;
        } catch (err) {
            console.warn(`⚠️ ${cfg.name}: ${err.message || err}`);
        }
    }
    throw new Error("No embedding model available");
}

async function batchEmbed(texts) {
    const requests = texts.map((text) => {
        const req = { content: { role: "user", parts: [{ text }] } };
        if (resolvedModel.outputDimensionality) {
            req.outputDimensionality = resolvedModel.outputDimensionality;
        }
        return req;
    });

    const result = await embeddingModel.batchEmbedContents({ requests });
    return result.embeddings.map((e) => e.values);
}

async function main() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your-gemini-api-key") {
        console.error("❌ GEMINI_API_KEY not configured in .env.local");
        process.exit(1);
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // Resolve available model
    console.log("\n🔍 Discovering embedding model...");
    await resolveModel(genAI);

    // Count chunks needing embeddings
    const countResult = await prisma.$queryRawUnsafe(
        `SELECT COUNT(*) as count FROM document_chunks WHERE embedding IS NULL`
    );
    const totalNull = Number(countResult[0]?.count || 0);

    if (totalNull === 0) {
        console.log("✅ All chunks already have embeddings!");
        await prisma.$disconnect();
        return;
    }

    const toProcess = LIMIT > 0 ? Math.min(LIMIT, totalNull) : totalNull;
    console.log(`\n🔢 Chunks needing embeddings: ${totalNull}`);
    console.log(`📦 Processing: ${toProcess} (batch size: ${BATCH_SIZE})\n`);

    let processed = 0;
    let embedded = 0;
    let errors = 0;
    const startTime = Date.now();

    while (processed < toProcess) {
        const batchLimit = Math.min(BATCH_SIZE, toProcess - processed);

        // Fetch chunks without embeddings
        const chunks = await prisma.$queryRawUnsafe(
            `SELECT id, content FROM document_chunks
             WHERE embedding IS NULL
             ORDER BY created_at ASC
             LIMIT $1`,
            batchLimit
        );

        if (chunks.length === 0) break;

        try {
            // Batch embed
            const texts = chunks.map((c) => c.content);
            const embeddings = await batchEmbed(texts);

            // Update each chunk with its embedding
            for (let i = 0; i < chunks.length; i++) {
                const embStr = `[${embeddings[i].join(",")}]`;
                await prisma.$executeRawUnsafe(
                    `UPDATE document_chunks SET embedding = $1::vector WHERE id = $2`,
                    embStr,
                    chunks[i].id
                );
                embedded++;
            }

            processed += chunks.length;
        } catch (err) {
            console.error(`  ❌ Batch error: ${err.message || err}`);
            errors++;

            // If rate limited, wait longer
            if (err.message && (err.message.includes("429") || err.message.includes("RESOURCE_EXHAUSTED"))) {
                console.log("  ⏳ Rate limited, waiting 15s...");
                await sleep(15000);
            } else {
                // Skip this batch on other errors
                processed += chunks.length;
            }
        }

        // Progress
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        const rate = elapsed > 0 ? (embedded / (elapsed / 60)).toFixed(0) : "0";
        console.log(`📊 ${processed}/${toProcess} processed | ${embedded} embedded | ${errors} errors | ${elapsed}s | ~${rate}/min`);

        // Rate limiting delay — avoid overwhelming the API
        await sleep(200);
    }

    const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n✅ Done! ${embedded} chunks embedded in ${totalTime}s (${errors} errors)\n`);

    await prisma.$disconnect();
}

main().catch((err) => {
    console.error("Fatal error:", err);
    prisma.$disconnect();
    process.exit(1);
});
