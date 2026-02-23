import { getGroup, searchDatasets } from "@/lib/ckan";
import Link from "next/link";
import { Layers, ArrowLeft, Database } from "lucide-react";
import DatasetCard from "@/components/DatasetCard";

export default async function GroupDetailPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ page?: string }>;
}) {
    const { id } = await params;
    const { page: pageStr } = await searchParams;
    const page = Math.max(1, parseInt(pageStr || "1", 10));
    const rows = 12;

    const [group, { datasets, totalCount }] = await Promise.all([
        getGroup(id),
        searchDatasets("", page, rows, { group: id }),
    ]);

    const totalPages = Math.ceil(totalCount / rows);

    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800 overflow-hidden">
                {/* Cover */}
                <div className="h-32 bg-gradient-to-br from-blue-500 to-indigo-700 relative">
                    {group.image_display_url && (
                        <img
                            src={group.image_display_url}
                            alt={group.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-70"
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>

                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6">
                    <Link
                        href="/grup"
                        className="inline-flex items-center gap-1.5 text-sm text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-3"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Semua Topik
                    </Link>

                    <div className="flex items-start gap-3">
                        <Layers className="w-6 h-6 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                        <div>
                            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                                {group.title}
                            </h1>
                            {group.description && (
                                <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl text-sm">
                                    {group.description}
                                </p>
                            )}
                            <p className="text-sm text-slate-400 dark:text-slate-500 mt-2 flex items-center gap-1.5">
                                <Database className="w-3.5 h-3.5" />
                                {totalCount} dataset
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Datasets grid */}
            <section className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
                {datasets.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {datasets.map((ds) => (
                            <DatasetCard key={ds.id} dataset={ds} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <Database className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 dark:text-slate-500">
                            Belum ada dataset untuk topik ini.
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-3 mt-10">
                        <Link
                            href={`/grup/${id}?page=${page - 1}`}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${page <= 1
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 pointer-events-none"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                }`}
                        >
                            ← Sebelumnya
                        </Link>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            {page} / {totalPages}
                        </span>
                        <Link
                            href={`/grup/${id}?page=${page + 1}`}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${page >= totalPages
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 pointer-events-none"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                }`}
                        >
                            Berikutnya →
                        </Link>
                    </div>
                )}
            </section>
        </main>
    );
}
