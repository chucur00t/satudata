"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Filter, ChevronLeft, ChevronRight, FileSpreadsheet } from "lucide-react";

interface DatasetTableProps {
    datasets: {
        id: string;
        title: string;
        org: string;
        formats: string[];
        resources: number;
        tags: string[];
        created: string;
        modified: string;
    }[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    currentSearch: string;
    currentOrg: string;
    currentFormat: string;
}

const FORMAT_COLORS: Record<string, string> = {
    CSV: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400",
    XLSX: "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400",
    XLS: "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400",
    JSON: "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400",
    PDF: "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400",
    XML: "bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-400",
    DEFAULT: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400",
};

export default function DatasetTable({
    datasets,
    totalCount,
    currentPage,
    totalPages,
    currentSearch,
    currentOrg,
    currentFormat,
}: DatasetTableProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [search, setSearch] = useState(currentSearch);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

    // Derive unique orgs and formats from current page data for filter dropdowns
    const allOrgs = useMemo(() => {
        const orgs = new Set(datasets.map((d) => d.org));
        // Also include currently filtered org
        if (currentOrg) orgs.add(currentOrg);
        return [...orgs].sort();
    }, [datasets, currentOrg]);

    const allFormats = useMemo(() => {
        const fmts = new Set<string>();
        datasets.forEach((d) => d.formats.forEach((f) => fmts.add(f)));
        if (currentFormat) fmts.add(currentFormat);
        return [...fmts].sort();
    }, [datasets, currentFormat]);

    const navigateWithParams = useCallback((newParams: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(newParams)) {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        }
        // Reset to page 1 on filter changes
        if (!newParams.page) {
            params.delete("page");
        }
        router.push(`/dataset?${params.toString()}`);
    }, [router, searchParams]);

    const handleSearch = useCallback((value: string) => {
        setSearch(value);
        // Debounce search — navigate after 500ms of no typing
        if (searchTimeout) clearTimeout(searchTimeout);
        const timeout = setTimeout(() => {
            navigateWithParams({ search: value, page: "" });
        }, 500);
        setSearchTimeout(timeout);
    }, [navigateWithParams, searchTimeout]);

    const handleOrgFilter = useCallback((value: string) => {
        navigateWithParams({ org: value, page: "" });
    }, [navigateWithParams]);

    const handleFormatFilter = useCallback((value: string) => {
        navigateWithParams({ format: value, page: "" });
    }, [navigateWithParams]);

    const handlePageChange = useCallback((newPage: number) => {
        navigateWithParams({ page: String(newPage) });
    }, [navigateWithParams]);

    return (
        <div>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-4">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Cari dataset..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                </div>
                <select
                    value={currentOrg}
                    onChange={(e) => handleOrgFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                    <option value="">Semua Organisasi</option>
                    {allOrgs.map((org) => (
                        <option key={org} value={org}>{org}</option>
                    ))}
                </select>
                <select
                    value={currentFormat}
                    onChange={(e) => handleFormatFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                    <option value="">Semua Format</option>
                    {allFormats.map((fmt) => (
                        <option key={fmt} value={fmt}>{fmt}</option>
                    ))}
                </select>
            </div>

            {/* Info */}
            <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    <Filter className="w-3 h-3 inline mr-1" />
                    {totalCount} dataset ditemukan
                </p>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-200/60 dark:border-slate-800">
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dataset</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">Organisasi</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Format</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden lg:table-cell">Terakhir Update</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {datasets.map((ds) => (
                                <tr key={ds.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2.5">
                                            <FileSpreadsheet className="w-4 h-4 text-slate-400 shrink-0" />
                                            <div className="min-w-0">
                                                <p className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[300px]">{ds.title}</p>
                                                <p className="text-[11px] text-slate-400 dark:text-slate-500 md:hidden">{ds.org}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 hidden md:table-cell">
                                        <span className="truncate block max-w-[200px]">{ds.org}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {ds.formats.slice(0, 3).map((fmt) => (
                                                <span key={fmt} className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${FORMAT_COLORS[fmt] || FORMAT_COLORS.DEFAULT}`}>
                                                    {fmt}
                                                </span>
                                            ))}
                                            {ds.formats.length > 3 && (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
                                                    +{ds.formats.length - 3}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs hidden lg:table-cell whitespace-nowrap">
                                        {ds.modified}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Halaman {currentPage} dari {totalPages}
                    </p>
                    <div className="flex gap-1.5">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage <= 1}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                        </button>
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
