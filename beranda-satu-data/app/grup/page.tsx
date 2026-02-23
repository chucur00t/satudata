import { getGroups } from "@/lib/ckan";
import Link from "next/link";
import { Layers, Database, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Topik Data — Satu Data Kalbar",
    description: "Jelajahi data berdasarkan topik atau kategori di Provinsi Kalimantan Barat.",
};

export default async function GroupsPage() {
    const groups = await getGroups();

    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
                    <div className="flex items-center gap-3 mb-2">
                        <Layers className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                            Topik Data
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                        Jelajahi data terbuka Kalimantan Barat berdasarkan
                        kategori topik.
                    </p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                        {groups.length} topik tersedia
                    </p>
                </div>
            </section>

            {/* Grid */}
            <section className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {groups.map((group) => (
                        <Link
                            key={group.id}
                            href={`/grup/${group.name}`}
                            className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-200"
                        >
                            {/* Cover image or colored placeholder */}
                            <div className="h-28 bg-gradient-to-br from-blue-500 to-indigo-700 relative overflow-hidden">
                                {group.image_display_url && (
                                    <img
                                        src={group.image_display_url}
                                        alt={group.title}
                                        className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                            </div>

                            <div className="p-5">
                                <h2 className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {group.title}
                                </h2>

                                {group.description && (
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-2">
                                        {group.description}
                                    </p>
                                )}

                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                    <span className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                                        <Database className="w-3 h-3" />
                                        {group.package_count ?? 0} dataset
                                    </span>
                                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {groups.length === 0 && (
                    <div className="text-center py-20">
                        <Layers className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 dark:text-slate-500">Belum ada topik tersedia.</p>
                    </div>
                )}
            </section>
        </main>
    );
}
