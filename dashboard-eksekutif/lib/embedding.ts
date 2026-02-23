import { getGeminiClient } from "./gemini-client";

/**
 * Embedding models to try in order of preference.
 * gemini-embedding-001: latest model, supports outputDimensionality (MRL)
 * embedding-001: legacy model, native 768d
 */
const EMBEDDING_MODELS = [
    { name: "gemini-embedding-001", outputDimensionality: 768 },
    { name: "embedding-001", outputDimensionality: undefined },
];

let resolvedModelIndex: number | null = null;

/**
 * Generate a single embedding vector for a text string.
 * Automatically discovers available model on first call.
 * Returns 768-dimensional vector.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    const client = getGeminiClient();

    // If we already know which model works, use it directly
    if (resolvedModelIndex !== null) {
        const cfg = EMBEDDING_MODELS[resolvedModelIndex];
        const model = client.getGenerativeModel({ model: cfg.name });
        const result = await model.embedContent({
            content: { role: "user", parts: [{ text }] },
            ...(cfg.outputDimensionality ? { outputDimensionality: cfg.outputDimensionality } : {}),
        });
        return result.embedding.values;
    }

    // Try each model until one works
    for (let i = 0; i < EMBEDDING_MODELS.length; i++) {
        const cfg = EMBEDDING_MODELS[i];
        try {
            const model = client.getGenerativeModel({ model: cfg.name });
            const result = await model.embedContent({
                content: { role: "user", parts: [{ text }] },
                ...(cfg.outputDimensionality ? { outputDimensionality: cfg.outputDimensionality } : {}),
            });
            resolvedModelIndex = i;
            console.log(`✅ Using embedding model: ${cfg.name} (${result.embedding.values.length}d)`);
            return result.embedding.values;
        } catch (err) {
            console.warn(`⚠️ Model ${cfg.name} failed, trying next...`, (err as Error).message);
            continue;
        }
    }

    throw new Error("No embedding model available. Tried: " + EMBEDDING_MODELS.map((m) => m.name).join(", "));
}

/**
 * Generate embeddings for multiple texts in a single batch call.
 * Max batch size is 100 per Gemini API limits.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    const client = getGeminiClient();

    // Ensure model is resolved
    if (resolvedModelIndex === null) {
        // Generate one embedding to resolve the model
        const first = await generateEmbedding(texts[0]);
        if (texts.length === 1) return [first];
        texts = texts.slice(1);
        const rest = await batchEmbed(client, texts);
        return [first, ...rest];
    }

    return batchEmbed(client, texts);
}

async function batchEmbed(client: ReturnType<typeof getGeminiClient>, texts: string[]): Promise<number[][]> {
    const cfg = EMBEDDING_MODELS[resolvedModelIndex!];
    const model = client.getGenerativeModel({ model: cfg.name });

    const result = await model.batchEmbedContents({
        requests: texts.map((text) => ({
            content: { role: "user", parts: [{ text }] },
            ...(cfg.outputDimensionality ? { outputDimensionality: cfg.outputDimensionality } : {}),
        })),
    });

    return result.embeddings.map((e) => e.values);
}
