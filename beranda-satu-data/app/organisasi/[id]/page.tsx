import { getOrganization, searchDatasets } from "@/lib/ckan";
import Link from "next/link";
import { Building2, ArrowLeft, Database } from "lucide-react";
import DatasetCard from "@/components/DatasetCard";

export default async function OrganizationDetailPage({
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

    const [org, { datasets, totalCount }] = await Promise.all([
        getOrganization(id),
        searchDatasets("", page, rows, { organization: id }),
    ]);

    const totalPages = Math.ceil(totalCount / rows);

    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
                    <Link
                        href="/organisasi"
                        className="inline-flex items-center gap-1.5 text-sm text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Semua Organisasi
                    </Link>

                    <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center shrink-0">
                            <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                                {org.title}
                            </h1>
                            {org.description && (
                                <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl text-sm">
                                    {org.description}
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
                            Belum ada dataset dari organisasi ini.
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-3 mt-10">
                        <Link
                            href={`/organisasi/${id}?page=${page - 1}`}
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
                            href={`/organisasi/${id}?page=${page + 1}`}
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
