import { prisma } from "./prisma";

interface SearchResult {
    datasetId: string;
    datasetTitle: string;
    datasetNotes: string | null;
    orgTitle: string | null;
    resources: {
        id: string;
        name: string;
        format: string;
        url: string;
    }[];
}

/**
 * Extract keywords from a user question for dataset search.
 * Removes common Indonesian stop words and short words.
 */
function extractKeywords(question: string): string[] {
    const stopWords = new Set([
        "apa", "ada", "dan", "di", "dari", "yang", "ini", "itu", "untuk",
        "dengan", "pada", "ke", "oleh", "dalam", "atau", "saya", "kamu",
        "berapa", "bagaimana", "siapa", "dimana", "kapan", "mengapa",
        "tolong", "bisa", "beri", "tahu", "tentang", "data", "dataset",
        "tampilkan", "lihat", "cari", "mana", "seperti", "adalah",
        "sudah", "belum", "tidak", "juga", "lagi", "saat", "akan",
        "buat", "cara", "tabel", "tahun", "bulan",
    ]);

    return question
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stopWords.has(w));
}

/**
 * Search datasets by keywords in title, notes, and organization title.
 * Returns top 3 most relevant datasets with parseable resources (CSV/JSON/TSV).
 */
export async function searchDatasets(question: string): Promise<SearchResult[]> {
    const keywords = extractKeywords(question);
    if (keywords.length === 0) return [];

    // Build WHERE conditions: each keyword must match title, notes, or org title
    const conditions = keywords.map((kw) => ({
        OR: [
            { title: { contains: kw, mode: "insensitive" as const } },
            { notes: { contains: kw, mode: "insensitive" as const } },
            { organization: { title: { contains: kw, mode: "insensitive" as const } } },
        ],
    }));

    // Search with ALL keywords matching (AND)
    let datasets = await prisma.dataset.findMany({
        where: { AND: conditions },
        take: 5,
        orderBy: { metadataModified: "desc" },
        select: {
            id: true,
            title: true,
            notes: true,
            organization: { select: { title: true } },
            resources: {
                where: { format: { in: ["CSV", "JSON", "TSV", "XLSX", "XLS", "csv", "json", "tsv", "xlsx", "xls"] } },
                select: { id: true, name: true, format: true, url: true },
                take: 2,
            },
        },
    });

    // If AND returns nothing, try with OR (any keyword)
    if (datasets.length === 0 && keywords.length > 1) {
        const orConditions = keywords.map((kw) => ({
            OR: [
                { title: { contains: kw, mode: "insensitive" as const } },
                { notes: { contains: kw, mode: "insensitive" as const } },
                { organization: { title: { contains: kw, mode: "insensitive" as const } } },
            ],
        }));

        datasets = await prisma.dataset.findMany({
            where: { OR: orConditions },
            take: 5,
            orderBy: { metadataModified: "desc" },
            select: {
                id: true,
                title: true,
                notes: true,
                organization: { select: { title: true } },
                resources: {
                    where: { format: { in: ["CSV", "JSON", "TSV", "XLSX", "XLS", "csv", "json", "tsv", "xlsx", "xls"] } },
                    select: { id: true, name: true, format: true, url: true },
                    take: 2,
                },
            },
        });
    }

    // Filter to only datasets that have parseable resources
    const withResources = datasets
        .filter((ds) => ds.resources.length > 0)
        .slice(0, 3);

    return withResources.map((ds) => ({
        datasetId: ds.id,
        datasetTitle: ds.title,
        datasetNotes: ds.notes,
        orgTitle: ds.organization?.title || null,
        resources: ds.resources.map((r) => ({
            id: r.id,
            name: r.name,
            format: r.format.toUpperCase(),
            url: r.url,
        })),
    }));
}
