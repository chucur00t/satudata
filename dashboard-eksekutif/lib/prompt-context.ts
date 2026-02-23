import type { AggregatedStats } from "./types";

/**
 * Converts aggregated stats into a compact text prompt for Gemini.
 * Only sends numbers and labels—never raw JSON.
 */
export function statsToPromptContext(stats: AggregatedStats): string {
    const lines: string[] = [
        `Total dataset: ${stats.totalDatasets}`,
        `Total organisasi: ${stats.totalOrganizations}`,
        `Total topik/grup: ${stats.totalGroups}`,
        "",
        "Top 10 Organisasi (jumlah dataset):",
        ...stats.datasetsPerOrg.slice(0, 10).map(
            (o, i) => `  ${i + 1}. ${o.title}: ${o.count} dataset`
        ),
        "",
        "Distribusi Format:",
        ...stats.formatDistribution.slice(0, 8).map(
            (f) => `  ${f.format}: ${f.count}`
        ),
        "",
        "Tren Publikasi (12 bulan terakhir):",
        ...stats.monthlyTrend.map((m) => `  ${m.month}: ${m.count} dataset baru`),
        "",
        "Tag Terpopuler:",
        ...stats.topTags.slice(0, 10).map((t) => `  ${t.name}: ${t.count}`),
    ];

    return lines.join("\n");
}
