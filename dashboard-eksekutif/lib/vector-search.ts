import { prisma } from "./prisma";
import { generateEmbedding } from "./embedding";

interface SearchResult {
    id: string;
    content: string;
    datasetTitle: string;
    resourceName: string;
    orgTitle: string;
    rank: number;
}

// ── Full-Text Search (tsvector) ──────────────────

/**
 * Search document chunks using PostgreSQL full-text search (tsvector/tsquery).
 */
export async function fullTextSearch(
    query: string,
    limit: number = 8
): Promise<SearchResult[]> {
    const words = query
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 2);

    if (words.length === 0) return [];

    const tsquery = words.join(" | ");

    const results = await prisma.$queryRawUnsafe<
        {
            id: string;
            content: string;
            metadata: { datasetTitle?: string; resourceName?: string; orgTitle?: string };
            rank: number;
        }[]
    >(
        `SELECT id, content, metadata,
            ts_rank_cd(search_vector, to_tsquery('simple', $1)) as rank
        FROM document_chunks
        WHERE search_vector @@ to_tsquery('simple', $1)
        ORDER BY rank DESC
        LIMIT $2`,
        tsquery,
        limit
    );

    return results.map((r) => ({
        id: r.id,
        content: r.content,
        datasetTitle: r.metadata?.datasetTitle || "",
        resourceName: r.metadata?.resourceName || "",
        orgTitle: r.metadata?.orgTitle || "",
        rank: r.rank,
    }));
}

// ── Semantic Vector Search (pgvector) ────────────

/**
 * Search document chunks using vector cosine similarity via pgvector.
 * Embeds the query using Gemini, then finds nearest neighbors.
 */
export async function semanticSearch(
    query: string,
    limit: number = 8
): Promise<SearchResult[]> {
    // Generate query embedding
    const queryEmbedding = await generateEmbedding(query);
    const embeddingStr = `[${queryEmbedding.join(",")}]`;

    const results = await prisma.$queryRawUnsafe<
        {
            id: string;
            content: string;
            metadata: { datasetTitle?: string; resourceName?: string; orgTitle?: string };
            similarity: number;
        }[]
    >(
        `SELECT id, content, metadata,
            1 - (embedding <=> $1::vector) as similarity
        FROM document_chunks
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> $1::vector
        LIMIT $2`,
        embeddingStr,
        limit
    );

    return results.map((r) => ({
        id: r.id,
        content: r.content,
        datasetTitle: r.metadata?.datasetTitle || "",
        resourceName: r.metadata?.resourceName || "",
        orgTitle: r.metadata?.orgTitle || "",
        rank: r.similarity,
    }));
}

// ── Hybrid Search (RRF Fusion) ───────────────────

/**
 * Hybrid search combining semantic vector search and full-text search.
 * Uses Reciprocal Rank Fusion (RRF) to merge and re-rank results.
 * Falls back to full-text only if embedding fails.
 */
export async function hybridSearch(
    query: string,
    limit: number = 10
): Promise<SearchResult[]> {
    const k = 60; // RRF constant

    // Try to run both searches in parallel
    let semanticResults: SearchResult[] = [];
    let textResults: SearchResult[] = [];

    try {
        [semanticResults, textResults] = await Promise.all([
            semanticSearch(query, limit).catch((err) => {
                console.warn("Semantic search fallback to text-only:", err.message);
                return [] as SearchResult[];
            }),
            fullTextSearch(query, limit),
        ]);
    } catch {
        // Full fallback to text search only
        textResults = await fullTextSearch(query, limit);
    }

    // If no semantic results, return text results directly
    if (semanticResults.length === 0) {
        return textResults.slice(0, limit);
    }

    // If no text results, return semantic results directly
    if (textResults.length === 0) {
        return semanticResults.slice(0, limit);
    }

    // Reciprocal Rank Fusion
    const scores = new Map<string, { result: SearchResult; score: number }>();

    semanticResults.forEach((r, i) => {
        const rrfScore = 1 / (k + i + 1);
        const existing = scores.get(r.id);
        if (existing) {
            existing.score += rrfScore;
        } else {
            scores.set(r.id, { result: r, score: rrfScore });
        }
    });

    textResults.forEach((r, i) => {
        const rrfScore = 1 / (k + i + 1);
        const existing = scores.get(r.id);
        if (existing) {
            existing.score += rrfScore;
        } else {
            scores.set(r.id, { result: r, score: rrfScore });
        }
    });

    // Sort by RRF score descending
    const merged = [...scores.values()]
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((s) => ({ ...s.result, rank: s.score }));

    return merged;
}

// ── Legacy alias ─────────────────────────────────

/** @deprecated Use hybridSearch instead */
export const vectorSearch = hybridSearch;

// ── Context Formatter ────────────────────────────

/**
 * Format search results into context text for Gemini.
 */
export function vectorResultsToContext(results: SearchResult[]): string {
    if (results.length === 0) return "";

    const lines = [
        "--- KNOWLEDGE BASE (dari hybrid vector + full-text search) ---",
        "",
        ...results.map(
            (r, i) =>
                `[${i + 1}] Sumber: ${r.datasetTitle} (${r.orgTitle})\n${r.content}\n`
        ),
    ];

    return lines.join("\n");
}
