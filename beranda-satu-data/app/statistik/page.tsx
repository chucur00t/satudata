import {
    getSiteStats,
    getOrganizations,
    getGroups,
} from "@/lib/ckan";
import Link from "next/link";
import {
    BarChart3,
    Database,
    Building2,
    Layers,
    TrendingUp,
    ArrowRight,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Statistik — Satu Data Kalbar",
    description: "Dashboard statistik data terbuka Provinsi Kalimantan Barat.",
};

export default async function StatisticsPage() {
    const [stats, organizations, groups] = await Promise.all([
        getSiteStats(),
        getOrganizations(),
        getGroups(),
    ]);

    // Top 10 orgs by dataset count
    const topOrgs = organizations
        .sort((a, b) => (b.package_count ?? 0) - (a.package_count ?? 0))
        .slice(0, 10);

    const maxOrgCount = topOrgs[0]?.package_count ?? 1;

    // Top 10 groups by dataset count
    const topGroups = groups
        .sort((a, b) => (b.package_count ?? 0) - (a.package_count ?? 0))
        .slice(0, 10);

    const maxGroupCount = topGroups[0]?.package_count ?? 1;

    const statItems = [
        {
            icon: Database,
            value: stats.datasetCount,
            label: "Total Dataset",
            iconColor: "text-blue-600 dark:text-blue-400",
            iconBg: "bg-blue-50 dark:bg-blue-950",
        },
        {
            icon: Building2,
            value: stats.organizationCount,
            label: "Organisasi",
            iconColor: "text-emerald-600 dark:text-emerald-400",
            iconBg: "bg-emerald-50 dark:bg-emerald-950",
        },
        {
            icon: Layers,
            value: stats.groupCount,
            label: "Topik",
            iconColor: "text-amber-600 dark:text-amber-400",
            iconBg: "bg-amber-50 dark:bg-amber-950",
        },
    ];

    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
                    <div className="flex items-center gap-3 mb-2">
                        <BarChart3 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                            Statistik Portal
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                        Ringkasan data terbuka Provinsi Kalimantan Barat.
                    </p>
                </div>
            </section>

            <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10 stagger-children">
                    {statItems.map((stat) => (
                        <div
                            key={stat.label}
                            className="animate-fade-in-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6"
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-11 h-11 rounded-xl ${stat.iconBg} flex items-center justify-center`}
                                >
                                    <stat.icon
                                        className={`w-5 h-5 ${stat.iconColor}`}
                                    />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                                        {stat.value.toLocaleString("id-ID")}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {stat.label}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Organizations chart */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                Top 10 Organisasi
                            </h2>
                            <Link
                                href="/organisasi"
                                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
                            >
                                Semua
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>

                        <div className="space-y-3">
                            {topOrgs.map((org, idx) => {
                                const pct =
                                    ((org.package_count ?? 0) / maxOrgCount) *
                                    100;
                                return (
                                    <Link
                                        key={org.id}
                                        href={`/organisasi/${org.name}`}
                                        className="block group"
                                    >
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-xs text-slate-400 dark:text-slate-500 w-5 text-right shrink-0">
                                                {idx + 1}
                                            </span>
                                            <span className="text-sm text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate flex-1">
                                                {org.title}
                                            </span>
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                                                {org.package_count ?? 0}
                                            </span>
                                        </div>
                                        <div className="ml-8 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500 dark:bg-blue-600 rounded-full transition-all duration-500"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Top Groups chart */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                Top 10 Topik
                            </h2>
                            <Link
                                href="/grup"
                                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
                            >
                                Semua
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>

                        <div className="space-y-3">
                            {topGroups.map((group, idx) => {
                                const pct =
                                    ((group.package_count ?? 0) /
                                        maxGroupCount) *
                                    100;
                                return (
                                    <Link
                                        key={group.id}
                                        href={`/grup/${group.name}`}
                                        className="block group"
                                    >
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-xs text-slate-400 dark:text-slate-500 w-5 text-right shrink-0">
                                                {idx + 1}
                                            </span>
                                            <span className="text-sm text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate flex-1">
                                                {group.title}
                                            </span>
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                                                {group.package_count ?? 0}
                                            </span>
                                        </div>
                                        <div className="ml-8 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-emerald-500 dark:bg-emerald-600 rounded-full transition-all duration-500"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
