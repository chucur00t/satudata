import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const orgs = await prisma.organization.findMany({
            select: {
                id: true,
                name: true,
                title: true,
                _count: { select: { datasets: true } },
            },
            orderBy: { title: "asc" },
        });

        return NextResponse.json(
            orgs.map((o) => ({
                id: o.id,
                name: o.name,
                title: o.title,
                datasetCount: o._count.datasets,
            }))
        );
    } catch (error) {
        console.error("Failed to fetch organizations:", error);
        return NextResponse.json(
            { error: "Gagal memuat daftar OPD" },
            { status: 500 }
        );
    }
}
