import { prisma } from "./prisma";
import { fetchResource } from "./resource-fetcher";
import { chunkResourceData, chunkDatasetMetadata, TextChunk } from "./chunker";
import crypto from "crypto";

const MAX_RESOURCES_PER_BATCH = 50;

/**
 * Generate a unique ID for a chunk.
 */
function chunkId(resourceId: string, index: number): string {
    return crypto
        .createHash("md5")
        .update(`${resourceId}:${index}`)
        .digest("hex");
}

/**
 * Index a single resource: download → parse → chunk → store with tsvector.
 */
async function indexResource(
    resource: { id: string; url: string; format: string; name: string },
    dataset: { id: string; title: string; notes: string | null; orgTitle: string; tags: string[] }
): Promise<number> {
    // Check if already indexed
    const existing = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
        `SELECT COUNT(*) as count FROM document_chunks WHERE resource_id = $1`,
        resource.id
    );
    if (existing[0] && Number(existing[0].count) > 0) {
        return 0;
    }

    const data = await fetchResource(resource.url, resource.format);
    if (!data || data.rows.length === 0) return 0;

    const chunks: TextChunk[] = chunkResourceData(
        data.rows,
        data.columns,
        dataset.title,
        resource.name || resource.format,
        dataset.orgTitle
    );

    if (chunks.length === 0) return 0;

    // Store chunks with tsvector (no external API needed)
    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const id = chunkId(resource.id, i);

        await prisma.$executeRawUnsafe(
            `INSERT INTO document_chunks (id, dataset_id, resource_id, content, metadata, search_vector)
             VALUES ($1, $2, $3, $4, $5::jsonb, to_tsvector('simple', $4))
             ON CONFLICT (id) DO UPDATE SET content = $4, metadata = $5::jsonb, search_vector = to_tsvector('simple', $4)`,
            id,
            dataset.id,
            resource.id,
            chunk.content,
            JSON.stringify(chunk.metadata)
        );
    }

    return chunks.length;
}

/**
 * Index datasets in batch. Returns stats about the indexing process.
 */
export async function indexDatasets(
    options: { limit?: number; offset?: number } = {}
): Promise<{
    processedResources: number;
    totalChunks: number;
    errors: string[];
}> {
    const limit = options.limit || MAX_RESOURCES_PER_BATCH;
    const offset = options.offset || 0;

    const datasets = await prisma.dataset.findMany({
        skip: offset,
        take: limit,
        orderBy: { metadataModified: "desc" },
        select: {
            id: true,
            title: true,
            notes: true,
            organization: { select: { title: true } },
            tags: { select: { tag: { select: { name: true } } } },
            resources: {
                where: {
                    format: {
                        in: ["CSV", "JSON", "TSV", "XLSX", "XLS", "csv", "json", "tsv", "xlsx", "xls"],
                    },
                },
                select: { id: true, name: true, format: true, url: true },
            },
        },
    });

    let processedResources = 0;
    let totalChunks = 0;
    const errors: string[] = [];

    for (const dataset of datasets) {
        if (dataset.resources.length === 0) continue;

        const orgTitle = dataset.organization?.title || "";
        const tags = dataset.tags.map((t) => t.tag.name);

        // Index metadata chunk
        try {
            const metaChunk = chunkDatasetMetadata(dataset.title, dataset.notes, orgTitle, tags);
            const metaId = chunkId(dataset.id, 9999);
            const firstResourceId = dataset.resources[0].id;

            await prisma.$executeRawUnsafe(
                `INSERT INTO document_chunks (id, dataset_id, resource_id, content, metadata, search_vector)
                 VALUES ($1, $2, $3, $4, $5::jsonb, to_tsvector('simple', $4))
                 ON CONFLICT (id) DO NOTHING`,
                metaId,
                dataset.id,
                firstResourceId,
                metaChunk.content,
                JSON.stringify(metaChunk.metadata)
            );
            totalChunks++;
        } catch (err) {
            errors.push(`Metadata ${dataset.title}: ${err}`);
        }

        // Index each resource
        for (const resource of dataset.resources) {
            try {
                const chunksAdded = await indexResource(resource, {
                    id: dataset.id,
                    title: dataset.title,
                    notes: dataset.notes,
                    orgTitle,
                    tags,
                });
                totalChunks += chunksAdded;
                processedResources++;
            } catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                errors.push(`${resource.url}: ${msg}`);
                processedResources++;
            }
        }
    }

    return { processedResources, totalChunks, errors };
}

/**
 * Get indexing stats.
 */
export async function getIndexStats(): Promise<{
    totalChunks: number;
    totalDatasets: number;
    totalResources: number;
}> {
    const [chunkCount, datasetCount, resourceCount] = await Promise.all([
        prisma.$queryRawUnsafe<{ count: bigint }[]>(
            `SELECT COUNT(*) as count FROM document_chunks`
        ),
        prisma.$queryRawUnsafe<{ count: bigint }[]>(
            `SELECT COUNT(DISTINCT dataset_id) as count FROM document_chunks`
        ),
        prisma.$queryRawUnsafe<{ count: bigint }[]>(
            `SELECT COUNT(DISTINCT resource_id) as count FROM document_chunks`
        ),
    ]);

    return {
        totalChunks: Number(chunkCount[0]?.count || 0),
        totalDatasets: Number(datasetCount[0]?.count || 0),
        totalResources: Number(resourceCount[0]?.count || 0),
    };
}
