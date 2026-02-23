import { NextRequest, NextResponse } from "next/server";
import { chatWithGemini } from "@/lib/gemini";
import { getDashboardStats } from "@/lib/db";
import { statsToPromptContext } from "@/lib/prompt-context";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { period, scope, scopeValue } = body;

        const stats = await getDashboardStats();
        const dataContext = statsToPromptContext(stats);

        const periodLabel =
            period === "weekly" ? "mingguan" :
                period === "monthly" ? "bulanan" :
                    period === "quarterly" ? "triwulan" : "umum";

        const scopeLabel =
            scope === "all" ? "seluruh OPD" :
                scope === "org" ? `organisasi ${scopeValue}` :
                    `topik ${scopeValue}`;

        const prompt = `Buatkan laporan eksekutif ${periodLabel} untuk ${scopeLabel} berdasarkan data berikut.

Format laporan:
# Laporan Eksekutif ${periodLabel.charAt(0).toUpperCase() + periodLabel.slice(1)}
## Ringkasan
(Ringkasan singkat 2-3 kalimat)

## Statistik Utama
(Tabel atau daftar angka penting)

## Analisis Tren
(Analisis tren pertumbuhan/penurunan)

## Performa Organisasi
(Highlight OPD terbaik dan yang perlu perbaikan)

## Rekomendasi
(3-5 rekomendasi actionable untuk pimpinan)

## Catatan
(Catatan teknis jika ada)`;

        const response = await chatWithGemini(prompt, dataContext);

        return NextResponse.json({ report: response });
    } catch (error) {
        console.error("Report generation error:", error);
        const message =
            error instanceof Error ? error.message : "Terjadi kesalahan";

        return NextResponse.json(
            { error: `Gagal membuat laporan: ${message}` },
            { status: 500 }
        );
    }
}
