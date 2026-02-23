import HeroSearch from "@/components/HeroSearch";
import StatsBar from "@/components/StatsBar";
import DatasetCard from "@/components/DatasetCard";
import {
    getRecentDatasets,
    getSiteStats,
    getOrganizations,
    getGroups,
} from "@/lib/ckan";
import { ArrowRight, Building2, Layers, Database } from "lucide-react";
import Link from "next/link";

export default async function HomePage() {
    const [datasets, stats, organizations, groups] = await Promise.all([
        getRecentDatasets(6),
        getSiteStats(),
        getOrganizations(),
        getGroups(),
    ]);

    const topOrgs = organizations.slice(0, 6);
    const topGroups = groups.slice(0, 8);

    return (
        <>
            <HeroSearch />
            <StatsBar stats={stats} />

            {/* Recent Datasets */}
            <section className="py-12 md:py-16">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                                Dataset Terbaru
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                Data terbaru yang dipublikasikan di portal
                            </p>
                        </div>
                        <Link
                            href="/search"
                            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                        >
                            Lihat Semua
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
                        {datasets.map((dataset) => (
                            <div key={dataset.id} className="animate-fade-in-up">
                                <DatasetCard dataset={dataset} />
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 text-center sm:hidden">
                        <Link
                            href="/search"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400"
                        >
                            Lihat Semua Dataset
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Quick Topics (Groups) */}
            <section className="py-12 md:py-16 bg-white dark:bg-slate-900 border-y border-slate-200/60 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                Jelajahi Berdasarkan Topik
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                Temukan data berdasarkan kategori
                            </p>
                        </div>
                        <Link
                            href="/grup"
                            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                        >
                            Semua Topik
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
                        {topGroups.map((group) => (
                            <Link
                                key={group.id}
                                href={`/grup/${group.name}`}
                                className="animate-fade-in-up group relative rounded-2xl overflow-hidden h-32 bg-gradient-to-br from-blue-500 to-indigo-700"
                            >
                                {group.image_display_url && (
                                    <img
                                        src={group.image_display_url}
                                        alt={group.title}
                                        className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-300"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                    <h3 className="text-white font-medium text-sm leading-tight">
                                        {group.title}
                                    </h3>
                                    <p className="text-white/70 text-xs mt-0.5">
                                        {group.package_count ?? 0} dataset
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Top Organizations */}
            <section className="py-12 md:py-16">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                Organisasi Teratas
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                OPD dengan kontribusi data terbanyak
                            </p>
                        </div>
                        <Link
                            href="/organisasi"
                            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                        >
                            Semua Organisasi
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
                        {topOrgs.map((org) => (
                            <Link
                                key={org.id}
                                href={`/organisasi/${org.name}`}
                                className="animate-fade-in-up group flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-200"
                            >
                                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center shrink-0 group-hover:bg-blue-100 dark:group-hover:bg-blue-900 transition-colors">
                                    <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                                        {org.title}
                                    </p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1 mt-0.5">
                                        <Database className="w-3 h-3" />
                                        {org.package_count ?? 0} dataset
                                    </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors shrink-0" />
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
