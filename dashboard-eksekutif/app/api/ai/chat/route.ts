import { NextRequest, NextResponse } from "next/server";
import { chatWithGemini } from "@/lib/gemini";
import { getDashboardStats } from "@/lib/db";
import { statsToPromptContext } from "@/lib/prompt-context";
import { searchDatasets } from "@/lib/dataset-search";
import { fetchResource, resourceDataToText } from "@/lib/resource-fetcher";
import { hybridSearch, vectorResultsToContext } from "@/lib/vector-search";

// ── Cached stats context ─────────────────────────
let cachedStatsContext: { text: string; timestamp: number } | null = null;
const STATS_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function getStatsContext(): Promise<string> {
    if (cachedStatsContext && Date.now() - cachedStatsContext.timestamp < STATS_CACHE_TTL) {
        return cachedStatsContext.text;
    }

    const stats = await getDashboardStats();
    const text = statsToPromptContext(stats);

    cachedStatsContext = { text, timestamp: Date.now() };
    return text;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { message, history } = body;

        if (!message || typeof message !== "string") {
            return NextResponse.json(
                { error: "Pesan tidak boleh kosong" },
                { status: 400 }
            );
        }

        // 1. Get stats context (cached)
        const dataContext = await getStatsContext();

        // 2. Run hybrid search (vector + full-text) + keyword search in PARALLEL
        let vectorContext = "";
        let searchInfo = "";
        let resourceContext = "";

        const [hybridResults, keywordResults] = await Promise.all([
            hybridSearch(message, 10).catch((err) => {
                console.error("Hybrid search error (non-fatal):", err);
                return [];
            }),
            searchDatasets(message).catch((err) => {
                console.error("Dataset search error (non-fatal):", err);
                return [];
            }),
        ]);

        // Process hybrid search results
        if (hybridResults.length > 0) {
            vectorContext = "\n\n" + vectorResultsToContext(hybridResults);
            console.log(`[AI Chat] KB matches: ${hybridResults.length} (top score: ${hybridResults[0]?.rank?.toFixed(3) || "n/a"})`);
        }

        // Process keyword results
        if (keywordResults.length > 0) {
            searchInfo = `\n\nDataset yang ditemukan terkait pertanyaan:\n${keywordResults.map((r, i) => `${i + 1}. "${r.datasetTitle}" (${r.orgTitle || "-"})`).join("\n")}`;

            // Only fetch resources if vector search returned few results
            if (vectorContext.length < 200) {
                const resourceTexts: string[] = [];
                let fetchCount = 0;

                for (const dataset of keywordResults) {
                    if (fetchCount >= 3) break;
                    for (const resource of dataset.resources) {
                        if (fetchCount >= 3) break;
                        const data = await fetchResource(resource.url, resource.format);
                        if (data) {
                            resourceTexts.push(
                                resourceDataToText(
                                    dataset.datasetTitle,
                                    resource.name || resource.format,
                                    data.columns,
                                    data.rows,
                                    data.fromCache ? "dari cache" : undefined
                                )
                            );
                            fetchCount++;
                        }
                    }
                }

                if (resourceTexts.length > 0) {
                    resourceContext = "\n\n--- DATA RESOURCE AKTUAL ---\n" + resourceTexts.join("\n\n");
                }
            }
        }

        // 3. Combine all contexts: stats + vector KB + keyword search + resources
        const fullContext = dataContext + vectorContext + searchInfo + resourceContext;

        const response = await chatWithGemini(message, fullContext, history || []);
        return NextResponse.json({ response });
    } catch (error) {
        console.error("AI Chat error:", error);
        const message =
            error instanceof Error ? error.message : "Terjadi kesalahan";

        if (message.includes("GEMINI_API_KEY")) {
            return NextResponse.json(
                { error: "API Key Gemini belum dikonfigurasi. Silakan atur GEMINI_API_KEY di .env.local" },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { error: `Gagal berkomunikasi dengan AI: ${message}` },
            { status: 500 }
        );
    }
}
