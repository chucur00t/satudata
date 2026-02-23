import { NextResponse } from "next/server";
import { getInsight } from "@/lib/insights";

export async function GET() {
    try {
        const insights = await getInsight("executive_summary");
        return NextResponse.json({ insights });
    } catch (error) {
        console.error("AI Analyze error:", error);
        const message =
            error instanceof Error ? error.message : "Terjadi kesalahan";

        if (message.includes("GEMINI_API_KEY")) {
            return NextResponse.json(
                { error: "API Key Gemini belum dikonfigurasi" },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { error: `Gagal menghasilkan analisis: ${message}` },
            { status: 500 }
        );
    }
}
