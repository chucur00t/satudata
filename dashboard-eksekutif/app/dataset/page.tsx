import { Database, FileSpreadsheet, Layers, Hash } from "lucide-react";
import StatCard from "@/components/StatCard";
import DatasetTable from "@/components/DatasetTable";
import { prisma } from "@/lib/prisma";
import { getDatasetListPaginated } from "@/lib/db";

// Force dynamic rendering — database is only available at runtime
export const dynamic = 'force-dynamic';

interface PageProps {
    searchParams: Promise<{
        page?: string;
        search?: string;
        org?: string;
        format?: string;
    }>;
}

export default async function DatasetPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = Math.max(1, parseInt(params.page || "1", 10) || 1);

    const [result, resourceStats, tagCount, resourceCount] = await Promise.all([
        getDatasetListPaginated({
            page,
            perPage: 15,
            search: params.search || undefined,
            org: params.org || undefined,
            format: params.format || undefined,
        }),
        prisma.resource.groupBy({
            by: ["format"],
            _count: { id: true },
            orderBy: { _count: { id: "desc" } },
        }),
        prisma.tag.count(),
        prisma.resource.count(),
    ]);

    const totalResources = resourceCount;
    const topFormat: [string, number] | null = resourceStats[0]
        ? [resourceStats[0].format, resourceStats[0]._count.id]
        : null;
    const totalTags = tagCount;
    const { totalCount, page: currentPage, totalPages } = result;

    const datasets = result.datasets.map((ds) => ({
        id: ds.id,
        title: ds.title,
        org: ds.organization?.title || "-",
        formats: [...new Set(ds.resources.map((r) => r.format.toUpperCase()))],
        resources: ds.num_resources,
        tags: ds.tags.map((t) => t.name),
        created: new Date(ds.metadata_created).toLocaleDateString("id-ID", {
            day: "numeric", month: "short", year: "numeric",
        }),
        modified: new Date(ds.metadata_modified).toLocaleDateString("id-ID", {
            day: "numeric", month: "short", year: "numeric",
        }),
    }));

    const avgResources = totalCount ? (totalResources / totalCount).toFixed(1) : "0";

    return (
        <>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    Analisis Dataset
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Seluruh dataset yang terdaftar di portal Satu Data Kalbar
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger-children">
                <StatCard
                    icon={Database}
                    value={totalCount}
                    label="Total Dataset"
                    iconColor="text-blue-600 dark:text-blue-400"
                    iconBg="bg-blue-50 dark:bg-blue-950"
                />
                <StatCard
                    icon={FileSpreadsheet}
                    value={totalResources}
                    label="Total Resource"
                    sublabel={`Rata-rata ${avgResources} / dataset`}
                    iconColor="text-emerald-600 dark:text-emerald-400"
                    iconBg="bg-emerald-50 dark:bg-emerald-950"
                />
                <StatCard
                    icon={Layers}
                    value={topFormat ? topFormat[0] : "-"}
                    label="Format Terpopuler"
                    sublabel={topFormat ? `${topFormat[1]} resource` : undefined}
                    iconColor="text-amber-600 dark:text-amber-400"
                    iconBg="bg-amber-50 dark:bg-amber-950"
                />
                <StatCard
                    icon={Hash}
                    value={totalTags}
                    label="Tag Unik"
                    iconColor="text-violet-600 dark:text-violet-400"
                    iconBg="bg-violet-50 dark:bg-violet-950"
                />
            </div>

            <DatasetTable
                datasets={datasets}
                totalCount={totalCount}
                currentPage={currentPage}
                totalPages={totalPages}
                currentSearch={params.search || ""}
                currentOrg={params.org || ""}
                currentFormat={params.format || ""}
            />
        </>
    );
}
