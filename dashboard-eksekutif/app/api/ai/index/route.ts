import { NextRequest, NextResponse } from "next/server";
import { indexDatasets, getIndexStats } from "@/lib/indexer";

/**
 * GET /api/ai/index — Get indexing status and stats.
 */
export async function GET() {
    try {
        const stats = await getIndexStats();
        return NextResponse.json({
            status: "ok",
            ...stats,
        });
    } catch (error) {
        console.error("Index stats error:", error);
        return NextResponse.json(
            { error: "Gagal mengambil status indexing" },
            { status: 500 }
        );
    }
}

/**
 * POST /api/ai/index — Trigger indexing of datasets.
 * Body: { limit?: number, offset?: number }
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => ({}));
        const limit = body.limit || 50;
        const offset = body.offset || 0;

        const result = await indexDatasets({ limit, offset });

        return NextResponse.json({
            status: "completed",
            processedResources: result.processedResources,
            totalChunks: result.totalChunks,
            errors: result.errors.slice(0, 10), // limit error output
            errorsTotal: result.errors.length,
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
