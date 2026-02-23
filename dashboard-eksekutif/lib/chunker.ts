/**
 * Converts parsed resource data (rows) into text chunks for embedding.
 * Each chunk includes dataset metadata + a batch of rows.
 */

const MAX_CHUNK_CHARS = 1000;
const ROWS_PER_CHUNK = 10;
const OVERLAP_ROWS = 2;

export interface TextChunk {
    content: string;
    metadata: {
        datasetTitle: string;
        resourceName: string;
        orgTitle: string;
        columns: string[];
        rowRange: [number, number]; // [start, end] 0-indexed
    };
}

/**
 * Convert rows of data into text chunks suitable for embedding.
 */
export function chunkResourceData(
    rows: Record<string, string>[],
    columns: string[],
    datasetTitle: string,
    resourceName: string,
    orgTitle: string
): TextChunk[] {
    if (rows.length === 0 || columns.length === 0) return [];

    const chunks: TextChunk[] = [];

    // Process rows in batches with overlap
    const step = Math.max(1, ROWS_PER_CHUNK - OVERLAP_ROWS);
    for (let i = 0; i < rows.length; i += step) {
        const batch = rows.slice(i, i + ROWS_PER_CHUNK);

        // Build chunk text: metadata header + rows as readable text
        const header = `Dataset: ${datasetTitle}. Organisasi: ${orgTitle}. Resource: ${resourceName}.`;

        const rowTexts = batch.map((row, idx) => {
            const pairs = columns
                .map((col) => {
                    const val = row[col]?.trim();
                    return val ? `${col}: ${val}` : null;
                })
                .filter(Boolean);
            return `Baris ${i + idx + 1}: ${pairs.join(", ")}`;
        });

        let content = `${header}\n${rowTexts.join("\n")}`;

        // Truncate if too long
        if (content.length > MAX_CHUNK_CHARS) {
            content = content.slice(0, MAX_CHUNK_CHARS);
        }

        chunks.push({
            content,
            metadata: {
                datasetTitle,
                resourceName,
                orgTitle,
                columns,
                rowRange: [i, Math.min(i + ROWS_PER_CHUNK, rows.length) - 1],
            },
        });
    }

    return chunks;
}

/**
 * Create a metadata-only chunk for a dataset (title, description, org, tags).
 * This helps with semantic search even without row-level data.
 */
export function chunkDatasetMetadata(
    datasetTitle: string,
    notes: string | null,
    orgTitle: string,
    tags: string[]
): TextChunk {
    const parts = [
        `Dataset: ${datasetTitle}`,
        orgTitle ? `Organisasi: ${orgTitle}` : "",
        notes ? `Deskripsi: ${notes.slice(0, 300)}` : "",
        tags.length > 0 ? `Tags: ${tags.join(", ")}` : "",
    ].filter(Boolean);

    return {
        content: parts.join(". ").slice(0, MAX_CHUNK_CHARS),
        metadata: {
            datasetTitle,
            resourceName: "_metadata",
            orgTitle,
            columns: [],
            rowRange: [0, 0],
        },
    };
}
