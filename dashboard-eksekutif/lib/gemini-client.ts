import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";

let genAI: GoogleGenerativeAI | null = null;

/**
 * Shared singleton for GoogleGenerativeAI client.
 * Used by both gemini.ts (chat) and embedding.ts (embeddings).
 */
export function getGeminiClient(): GoogleGenerativeAI {
    if (!genAI) {
        if (!API_KEY || API_KEY === "your-gemini-api-key") {
            throw new Error("GEMINI_API_KEY belum dikonfigurasi di .env.local");
        }
        genAI = new GoogleGenerativeAI(API_KEY);
    }
    return genAI;
}
