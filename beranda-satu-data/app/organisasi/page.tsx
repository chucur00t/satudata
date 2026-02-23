import { getOrganizations } from "@/lib/ckan";
import Link from "next/link";
import { Building2, Database, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Organisasi — Satu Data Kalbar",
    description: "Daftar OPD penyedia data terbuka di Provinsi Kalimantan Barat.",
};

export default async function OrganizationsPage() {
    const organizations = await getOrganizations();

    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
                    <div className="flex items-center gap-3 mb-2">
                        <Building2 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                            Organisasi
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                        Daftar Organisasi Perangkat Daerah (OPD) yang menyediakan
                        data terbuka di Provinsi Kalimantan Barat.
                    </p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                        {organizations.length} organisasi terdaftar
                    </p>
                </div>
            </section>

            {/* Grid */}
            <section className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {organizations.map((org) => (
                        <Link
                            key={org.id}
                            href={`/organisasi/${org.name}`}
                            className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-200"
                        >
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center shrink-0 group-hover:bg-blue-100 dark:group-hover:bg-blue-900 transition-colors">
                                    <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="font-medium text-slate-800 dark:text-slate-200 text-sm leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                        {org.title}
                                    </h2>
                                    <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400 dark:text-slate-500">
                                        <Database className="w-3 h-3" />
                                        <span>{org.package_count ?? 0} dataset</span>
                                    </div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors mt-1 shrink-0" />
                            </div>
                        </Link>
                    ))}
                </div>

                {organizations.length === 0 && (
                    <div className="text-center py-20">
                        <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400 dark:text-slate-500">Belum ada organisasi terdaftar.</p>
                    </div>
                )}
            </section>
        </main>
    );
}
