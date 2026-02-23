import { NextRequest, NextResponse } from "next/server";
import { indexDatasets, getIndexStats } from "@/lib/indexer";
import { getKnowledgeBaseStats, embedMissingChunks } from "@/lib/rag-pipeline";

/**
 * GET /api/ai/index — Get Knowledge Base stats.
 */
export async function GET() {
    try {
        const stats = await getKnowledgeBaseStats();
        return NextResponse.json({
            status: "ok",
            ...stats,
        });
    } catch (error) {
        console.error("KB stats error:", error);
        return NextResponse.json(
            { error: "Gagal mengambil status Knowledge Base" },
            { status: 500 }
        );
    }
}

/**
 * POST /api/ai/index — Trigger indexing + embedding of datasets.
 * Body: { limit?: number, offset?: number, withEmbeddings?: boolean }
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => ({}));
        const limit = body.limit || 50;
        const offset = body.offset || 0;
        const withEmbeddings = body.withEmbeddings ?? true;

        // Index datasets (with or without embeddings)
        const result = await indexDatasets({ limit, offset, withEmbeddings });

        // Also embed any remaining chunks that don't have embeddings
        let embedStats = null;
        if (withEmbeddings) {
            embedStats = await embedMissingChunks({ batchSize: 20, limit: 200 });
        }

        return NextResponse.json({
            status: "completed",
            processedResources: result.processedResources,
            totalChunks: result.totalChunks,
            errors: result.errors.slice(0, 10),
            errorsTotal: result.errors.length,
            embedStats,
        });
    } catch (error) {
        console.error("Indexing error:", error);
        const msg = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: `Indexing gagal: ${msg}` },
            { status: 500 }
        );
    }
}
