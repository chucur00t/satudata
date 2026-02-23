import { prisma } from "./prisma";
import { getDashboardStats, getDataHash } from "./db";
import { chatWithGemini } from "./gemini";
import { statsToPromptContext } from "./prompt-context";

const INSIGHT_TTL_HOURS = 6;

type InsightType =
    | "executive_summary"
    | "org_analysis"
    | "trend_analysis"
    | "format_analysis";

/**
 * Get or generate a cached insight.
 * Returns cached version if still fresh, otherwise generates new one.
 */
export async function getInsight(type: InsightType): Promise<string> {
    const currentHash = await getDataHash();
    const now = new Date();

    // Check cache
    const cached = await prisma.insight.findUnique({ where: { type } });

    if (cached && cached.expiresAt > now && cached.dataHash === currentHash) {
        return cached.content;
    }

    // Generate new insight
    const stats = await getDashboardStats();
    const context = statsToPromptContext(stats);

    const prompts: Record<InsightType, string> = {
        executive_summary: `Berdasarkan data Satu Data Kalbar berikut, buatkan ringkasan eksekutif yang mencakup:
1. Kondisi umum keterbukaan data
2. OPD paling aktif dan yang perlu perbaikan
3. Tren pertumbuhan dataset
4. 3-5 rekomendasi strategis untuk pimpinan daerah

Format dalam paragraf yang mudah dibaca pimpinan.`,

        org_analysis: `Berdasarkan data berikut, analisis mendalam performa setiap organisasi (OPD):
1. Ranking OPD berdasarkan jumlah dataset
2. Gap analysis: OPD mana yang underperforming
3. Rekomendasi peningkatan per OPD
Format dalam daftar yang jelas.`,

        trend_analysis: `Berdasarkan tren publikasi data berikut, analisis:
1. Pola pertumbuhan/penurunan
2. Bulan-bulan paling aktif dan alasannya
3. Proyeksi 3 bulan ke depan
4. Rekomendasi untuk meningkatkan konsistensi
Format dalam paragraf ringkas.`,

        format_analysis: `Berdasarkan distribusi format data berikut, analisis:
1. Format yang paling dan kurang umum
2. Rekomendasi standardisasi format
3. Potensi interoperabilitas data
Format dalam daftar berurutan.`,
    };

    const content = await chatWithGemini(prompts[type], context);

    // Save to cache
    await prisma.insight.upsert({
        where: { type },
        create: {
            type,
            content,
            dataHash: currentHash,
            expiresAt: new Date(
                now.getTime() + INSIGHT_TTL_HOURS * 60 * 60 * 1000
            ),
        },
        update: {
            content,
            dataHash: currentHash,
            expiresAt: new Date(
                now.getTime() + INSIGHT_TTL_HOURS * 60 * 60 * 1000
            ),
        },
    });

    return content;
}

/**
 * Get all cached insights.
 */
export async function getAllInsights() {
    return prisma.insight.findMany({
        orderBy: { createdAt: "desc" },
    });
}
