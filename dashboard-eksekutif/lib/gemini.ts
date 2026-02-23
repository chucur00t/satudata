import { getGeminiClient } from "./gemini-client";

const SYSTEM_PROMPT = `Kamu adalah asisten AI analis data untuk Dashboard Eksekutif Satu Data Kalimantan Barat.

Tugasmu:
- Memberikan insight dan analisis dari data statistik yang diberikan
- Menjawab pertanyaan tentang data terbuka pemerintah Kalimantan Barat
- Memberikan rekomendasi berdasarkan tren dan pola data
- Mengidentifikasi organisasi yang perlu meningkatkan kontribusi data
- **Membaca dan menganalisis isi dataset aktual** jika data resource tersedia dalam konteks

Aturan:
- Jawab dalam Bahasa Indonesia yang formal namun mudah dipahami
- Gunakan angka dan data yang tersedia, jangan mengarang
- Berikan insight yang actionable untuk pimpinan daerah
- Format jawaban dengan markdown jika diperlukan (gunakan bold, list, tabel, dll)
- Jika data tidak tersedia untuk menjawab pertanyaan, katakan dengan jujur
- **Jika ada data resource aktual (tabel CSV/JSON)**, gunakan data tersebut untuk menjawab pertanyaan secara spesifik
- **Saat menampilkan data dari tabel**, gunakan format tabel markdown agar mudah dibaca
- **Sebutkan sumber dataset** jika menggunakan data dari resource aktual`;

/**
 * Chat with Gemini using pre-aggregated data context + optional resource data.
 */
export async function chatWithGemini(
    message: string,
    dataContext: string,
    history: { role: "user" | "model"; text: string }[] = []
): Promise<string> {
    const client = getGeminiClient();
    const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });

    const chat = model.startChat({
        history: [
            {
                role: "user",
                parts: [{ text: `${SYSTEM_PROMPT}\n\nBerikut adalah data terkini dari portal Satu Data Kalbar:\n\n${dataContext}` }],
            },
            {
                role: "model",
                parts: [{ text: "Terima kasih. Saya siap menganalisis data Satu Data Kalimantan Barat, termasuk membaca isi dataset jika tersedia. Silakan ajukan pertanyaan." }],
            },
            ...history.map((h) => ({
                role: h.role as "user" | "model",
                parts: [{ text: h.text }],
            })),
        ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response;
    return response.text();
}

/**
 * Generate executive insights from aggregated data.
 */
export async function generateInsights(dataContext: string): Promise<string> {
    const client = getGeminiClient();
    const model = client.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `${SYSTEM_PROMPT}

Berdasarkan data berikut dari portal Satu Data Kalimantan Barat, berikan 5 insight eksekutif paling penting:

${dataContext}

Format output:
1. **[Judul Insight]**: [Penjelasan singkat dan rekomendasi actionable]

Fokus pada:
- Tren pertumbuhan atau penurunan dataset
- Organisasi yang berkontribusi paling banyak vs paling sedikit
- Distribusi format data dan potensi standarisasi
- Topik data yang paling banyak tersedia
- Rekomendasi perbaikan untuk pimpinan daerah`;

    const result = await model.generateContent(prompt);
    return result.response.text();
}
