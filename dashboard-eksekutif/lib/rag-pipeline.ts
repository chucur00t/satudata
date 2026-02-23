import { syncCKANToDatabase } from "./sync";
import { indexDatasets, getIndexStats } from "./indexer";
import { generateEmbeddings } from "./embedding";
import { prisma } from "./prisma";

interface PipelineResult {
    sync?: {
        status: string;
        datasetsTotal: number;
        datasetsNew: number;
        datasetsUpdated: number;
        durationMs: number;
    };
    index?: {
        processedResources: number;
        totalChunks: number;
        errors: string[];
    };
    embed?: {
        totalProcessed: number;
        totalEmbedded: number;
        errors: number;
        durationMs: number;
    };
    error?: string;
}

/**
 * Run the full RAG pipeline: Sync CKAN → Index datasets → Generate embeddings.
 * Each stage is independent — failure in one does not block the next.
 */
export async function runFullPipeline(): Promise<PipelineResult> {
    const result: PipelineResult = {};

    // Stage 1: Sync
    try {
        console.log("🔄 [RAG Pipeline] Stage 1: Syncing CKAN data...");
        const syncResult = await syncCKANToDatabase();
        result.sync = {
            status: syncResult.status,
            datasetsTotal: syncResult.datasetsTotal,
            datasetsNew: syncResult.datasetsNew,
            datasetsUpdated: syncResult.datasetsUpdated,
            durationMs: syncResult.durationMs,
        };
        console.log(`✅ [RAG Pipeline] Sync complete: ${syncResult.datasetsTotal} datasets`);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("❌ [RAG Pipeline] Sync failed:", msg);
        result.sync = {
            status: "failed",
            datasetsTotal: 0,
            datasetsNew: 0,
            datasetsUpdated: 0,
            durationMs: 0,
        };
    }

    // Stage 2 & 3: Index + Embed
    const indexResult = await runIndexPipeline();
    result.index = indexResult.index;
    result.embed = indexResult.embed;

    return result;
}

/**
 * Run index + embed pipeline only (no CKAN sync).
 */
export async function runIndexPipeline(): Promise<PipelineResult> {
    const result: PipelineResult = {};

    // Stage 2: Index
    try {
        console.log("📑 [RAG Pipeline] Stage 2: Indexing datasets...");
        const indexResult = await indexDatasets({ limit: 100 });
        result.index = {
            processedResources: indexResult.processedResources,
            totalChunks: indexResult.totalChunks,
            errors: indexResult.errors.slice(0, 10),
        };
        console.log(`✅ [RAG Pipeline] Index complete: ${indexResult.totalChunks} chunks`);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("❌ [RAG Pipeline] Index failed:", msg);
        result.index = { processedResources: 0, totalChunks: 0, errors: [msg] };
    }

    // Stage 3: Embed
    try {
        console.log("🧠 [RAG Pipeline] Stage 3: Generating embeddings...");
        const embedResult = await embedMissingChunks();
        result.embed = embedResult;
        console.log(`✅ [RAG Pipeline] Embed complete: ${embedResult.totalEmbedded} chunks embedded`);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("❌ [RAG Pipeline] Embed failed:", msg);
        result.embed = { totalProcessed: 0, totalEmbedded: 0, errors: 1, durationMs: 0 };
    }

    return result;
}

/**
 * Generate embeddings for chunks that don't have them yet.
 * Processes in batches with rate limiting.
 */
export async function embedMissingChunks(
    options: { batchSize?: number; limit?: number } = {}
): Promise<{ totalProcessed: number; totalEmbedded: number; errors: number; durationMs: number }> {
    const BATCH_SIZE = options.batchSize || 20;
    const LIMIT = options.limit || 500;

    const startTime = Date.now();
    let totalProcessed = 0;
    let totalEmbedded = 0;
    let errors = 0;

    while (totalProcessed < LIMIT) {
        const batchLimit = Math.min(BATCH_SIZE, LIMIT - totalProcessed);

        const chunks = await prisma.$queryRawUnsafe<{ id: string; content: string }[]>(
            `SELECT id, content FROM document_chunks
             WHERE embedding IS NULL
             ORDER BY created_at ASC
             LIMIT $1`,
            batchLimit
        );

        if (chunks.length === 0) break;

        try {
            const texts = chunks.map((c) => c.content);
            const embeddings = await generateEmbeddings(texts);

            for (let i = 0; i < chunks.length; i++) {
                const embStr = `[${embeddings[i].join(",")}]`;
                await prisma.$executeRawUnsafe(
                    `UPDATE document_chunks SET embedding = $1::vector WHERE id = $2`,
                    embStr,
                    chunks[i].id
                );
                totalEmbedded++;
            }

            totalProcessed += chunks.length;
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error(`❌ [Embed] Batch error: ${msg}`);
            errors++;

            // Rate limited — wait longer
            if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
                console.log("⏳ [Embed] Rate limited, waiting 15s...");
                await sleep(15000);
            } else {
                totalProcessed += chunks.length;
            }
        }

        // Rate limiting delay
        await sleep(200);
    }

    return {
        totalProcessed,
        totalEmbedded,
        errors,
        durationMs: Date.now() - startTime,
    };
}

/**
 * Get Knowledge Base statistics for UI display.
 */
export async function getKnowledgeBaseStats(): Promise<{
    totalChunks: number;
    chunksWithEmbedding: number;
    totalDatasets: number;
    totalResources: number;
    coveragePercent: number;
}> {
    const stats = await getIndexStats();

    const embeddingCount = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
        `SELECT COUNT(*) as count FROM document_chunks WHERE embedding IS NOT NULL`
    );

    const chunksWithEmbedding = Number(embeddingCount[0]?.count || 0);
    const coveragePercent = stats.totalChunks > 0
        ? Math.round((chunksWithEmbedding / stats.totalChunks) * 100)
        : 0;

    return {
        totalChunks: stats.totalChunks,
        chunksWithEmbedding,
        totalDatasets: stats.totalDatasets,
        totalResources: stats.totalResources,
        coveragePercent,
    };
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
