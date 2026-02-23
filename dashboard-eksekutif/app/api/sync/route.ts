import { NextResponse } from "next/server";
import { syncCKANToDatabase, getLastSync } from "@/lib/sync";
import { runIndexPipeline } from "@/lib/rag-pipeline";

export async function POST() {
    try {
        const result = await syncCKANToDatabase();

        // Fire-and-forget: trigger RAG indexing + embedding after sync
        runIndexPipeline().catch((err) =>
            console.error("[Auto-Index] Pipeline error:", err)
        );

        return NextResponse.json(result);
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: `Sync gagal: ${message}` },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const lastSync = await getLastSync();
        return NextResponse.json({
            lastSync: lastSync
                ? {
                    status: lastSync.status,
                    startedAt: lastSync.startedAt,
                    completedAt: lastSync.completedAt,
                    datasetsTotal: lastSync.datasetsTotal,
                    datasetsNew: lastSync.datasetsNew,
                    datasetsUpdated: lastSync.datasetsUpdated,
                    durationMs: lastSync.durationMs,
                    errorMessage: lastSync.errorMessage,
                }
                : null,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}
