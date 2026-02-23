import { searchDatasets, getOrganizations, getGroups } from "@/lib/ckan";
import DatasetCard from "@/components/DatasetCard";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Pencarian Dataset — Satu Data Kalbar",
};

interface SearchPageProps {
    searchParams: Promise<{
        q?: string;
        page?: string;
        org?: string;
        group?: string;
        sort?: string;
    }>;
}

const sortOptions = [
    { value: "score desc,metadata_modified desc", label: "Relevansi" },
    { value: "metadata_modified desc", label: "Terbaru diperbarui" },
    { value: "metadata_created desc", label: "Terbaru dibuat" },
    { value: "title asc", label: "Judul A-Z" },
];

function buildSearchUrl(base: Record<string, string>, overrides: Record<string, string>) {
    const merged = { ...base, ...overrides };
    const params = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
        if (v) params.set(k, v);
    });
    return `/search?${params.toString()}`;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
    const params = await searchParams;
    const query = params.q ?? "";
    const currentPage = Math.max(1, parseInt(params.page ?? "1", 10));
    const orgFilter = params.org ?? "";
    const groupFilter = params.group ?? "";
    const sortValue = params.sort ?? "";
    const rowsPerPage = 12;

    const [{ datasets, totalCount }, organizations, groups] = await Promise.all([
        searchDatasets(query, currentPage, rowsPerPage, {
            organization: orgFilter || undefined,
            group: groupFilter || undefined,
            sort: sortValue || undefined,
        }),
        getOrganizations(),
        getGroups(),
    ]);

    const totalPages = Math.ceil(totalCount / rowsPerPage);
    const baseParams: Record<string, string> = {};
    if (query) baseParams.q = query;
    if (orgFilter) baseParams.org = orgFilter;
    if (groupFilter) baseParams.group = groupFilter;
    if (sortValue) baseParams.sort = sortValue;

    const hasActiveFilter = orgFilter || groupFilter;

    return (
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar filters */}
                <aside className="lg:w-64 shrink-0">
                    <div className="sticky top-20 space-y-5">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
                            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                Urutkan
                            </h3>
                            <div className="space-y-1">
                                {sortOptions.map((opt) => {
                                    const isActive = sortValue === opt.value || (!sortValue && opt.value === sortOptions[0].value);
                                    return (
                                        <Link
                                            key={opt.value}
                                            href={buildSearchUrl(baseParams, { sort: opt.value, page: "1" })}
                                            className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${isActive
                                                ? "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-medium"
                                                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                                }`}
                                        >
                                            {opt.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Organization filter */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
                            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                                Organisasi
                            </h3>
                            {orgFilter && (
                                <Link
                                    href={buildSearchUrl({ ...baseParams, org: "" }, { page: "1" })}
                                    className="block px-3 py-1.5 rounded-lg text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 mb-1 transition-colors"
                                >
                                    ✕ Hapus filter
                                </Link>
                            )}
                            <div className="space-y-0.5 max-h-48 overflow-y-auto">
                                {organizations.slice(0, 15).map((org) => (
                                    <Link
                                        key={org.id}
                                        href={buildSearchUrl(baseParams, { org: org.name, page: "1" })}
                                        className={`block px-3 py-1.5 rounded-lg text-xs transition-colors ${orgFilter === org.name
                                            ? "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-medium"
                                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                            }`}
                                    >
                                        <span className="line-clamp-1">{org.title}</span>
                                        <span className="text-slate-400 dark:text-slate-500 ml-1">({org.package_count})</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Group filter */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
                            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                                Topik
                            </h3>
                            {groupFilter && (
                                <Link
                                    href={buildSearchUrl({ ...baseParams, group: "" }, { page: "1" })}
                                    className="block px-3 py-1.5 rounded-lg text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 mb-1 transition-colors"
                                >
                                    ✕ Hapus filter
                                </Link>
                            )}
                            <div className="space-y-0.5 max-h-48 overflow-y-auto">
                                {groups.map((g) => (
                                    <Link
                                        key={g.id}
                                        href={buildSearchUrl(baseParams, { group: g.name, page: "1" })}
                                        className={`block px-3 py-1.5 rounded-lg text-xs transition-colors ${groupFilter === g.name
                                            ? "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-medium"
                                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                            }`}
                                    >
                                        <span className="line-clamp-1">{g.title}</span>
                                        <span className="text-slate-400 dark:text-slate-500 ml-1">({g.package_count})</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main content */}
                <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                            {query ? "Hasil Pencarian" : "Semua Dataset"}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Ditemukan{" "}
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                {totalCount.toLocaleString("id-ID")}
                            </span>{" "}
                            dataset
                            {query && (
                                <>
                                    {" "}untuk &ldquo;
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{query}</span>
                                    &rdquo;
                                </>
                            )}
                            {hasActiveFilter && (
                                <span className="text-blue-600 dark:text-blue-400 ml-1">(difilter)</span>
                            )}
                        </p>
                    </div>

                    {/* Results */}
                    {datasets.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
                            {datasets.map((dataset) => (
                                <DatasetCard key={dataset.id} dataset={dataset} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Search className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                            </div>
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                                Tidak ada hasil
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Coba gunakan kata kunci yang berbeda atau hapus filter.
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
                            {currentPage > 1 ? (
                                <Link
                                    href={buildSearchUrl(baseParams, { page: String(currentPage - 1) })}
                                    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                    Sebelumnya
                                </Link>
                            ) : (
                                <span className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-300 dark:text-slate-600 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg cursor-not-allowed">
                                    <ChevronLeft className="w-4 h-4" />
                                    Sebelumnya
                                </span>
                            )}

                            <span className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                                {currentPage} / {totalPages}
                            </span>

                            {currentPage < totalPages ? (
                                <Link
                                    href={buildSearchUrl(baseParams, { page: String(currentPage + 1) })}
                                    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                >
                                    Selanjutnya
                                    <ChevronRight className="w-4 h-4" />
                                </Link>
                            ) : (
                                <span className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-slate-300 dark:text-slate-600 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg cursor-not-allowed">
                                    Selanjutnya
                                    <ChevronRight className="w-4 h-4" />
                                </span>
                            )}
                        </nav>
                    )}
                </div>
            </div>
        </div>
    );
}
