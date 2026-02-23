import Image from "next/image";
import Link from "next/link";
import {
    Database,
    Building2,
    Layers,
    Shield,
    Globe,
    Mail,
    ExternalLink,
} from "lucide-react";
import { getSiteStats } from "@/lib/ckan";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Tentang — Satu Data Kalbar",
    description:
        "Informasi tentang portal Satu Data Kalimantan Barat dan kebijakan data terbuka.",
};

export default async function AboutPage() {
    const stats = await getSiteStats();

    return (
        <main className="min-h-screen">
            {/* Hero */}
            <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-blue-950 dark:via-slate-900 dark:to-indigo-950 text-white">
                <div className="max-w-5xl mx-auto px-6 lg:px-8 py-16 md:py-20 text-center">
                    <Image
                        src="/icon.png"
                        alt="Satu Data Kalbar"
                        width={64}
                        height={64}
                        className="mx-auto mb-5 rounded-2xl shadow-lg"
                    />
                    <h1 className="text-3xl md:text-4xl font-semibold mb-4">
                        Tentang Satu Data Kalbar
                    </h1>
                    <p className="text-blue-100 dark:text-blue-200/70 max-w-2xl mx-auto leading-relaxed">
                        Portal data terbuka resmi Provinsi Kalimantan Barat yang
                        menyediakan akses mudah ke data publik dari seluruh
                        Organisasi Perangkat Daerah (OPD).
                    </p>
                </div>
            </section>

            {/* Stats */}
            <section className="max-w-5xl mx-auto px-6 lg:px-8 -mt-8">
                <div className="grid grid-cols-3 gap-4">
                    {[
                        {
                            icon: Database,
                            value: stats.datasetCount,
                            label: "Dataset",
                            color: "text-blue-600 dark:text-blue-400",
                        },
                        {
                            icon: Building2,
                            value: stats.organizationCount,
                            label: "Organisasi",
                            color: "text-emerald-600 dark:text-emerald-400",
                        },
                        {
                            icon: Layers,
                            value: stats.groupCount,
                            label: "Topik",
                            color: "text-amber-600 dark:text-amber-400",
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5 text-center shadow-sm"
                        >
                            <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">
                                {stat.value.toLocaleString("id-ID")}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Content */}
            <section className="max-w-5xl mx-auto px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Kebijakan */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                        <div className="flex items-center gap-2.5 mb-4">
                            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            <h2 className="font-semibold text-slate-800 dark:text-white">
                                Kebijakan Satu Data
                            </h2>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                            Satu Data Indonesia adalah kebijakan tata kelola data
                            pemerintah untuk menghasilkan data yang akurat,
                            mutakhir, terpadu, dan dapat dipertanggungjawabkan,
                            serta mudah diakses dan dibagipakaikan.
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            Portal ini merupakan implementasi kebijakan tersebut
                            di tingkat Provinsi Kalimantan Barat, berdasarkan
                            Perpres No. 39 Tahun 2019 tentang Satu Data
                            Indonesia.
                        </p>
                    </div>

                    {/* Tujuan */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                        <div className="flex items-center gap-2.5 mb-4">
                            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            <h2 className="font-semibold text-slate-800 dark:text-white">
                                Tujuan Portal
                            </h2>
                        </div>
                        <ul className="space-y-3">
                            {[
                                "Meningkatkan transparansi dan akuntabilitas pemerintah daerah",
                                "Menyediakan data yang akurat untuk perencanaan pembangunan",
                                "Mendorong inovasi melalui pemanfaatan data terbuka",
                                "Memudahkan akses data bagi masyarakat, akademisi, dan dunia usaha",
                                "Mewujudkan interoperabilitas data antar OPD",
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 mt-1.5 shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Contact */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8 mt-8">
                    <div className="flex items-center gap-2.5 mb-4">
                        <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h2 className="font-semibold text-slate-800 dark:text-white">
                            Kontak & Sumber Data
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            <a
                                href="mailto:diskominfo@kalbarprov.go.id"
                                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                                diskominfo@kalbarprov.go.id
                            </a>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <ExternalLink className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                            <a
                                href="https://data.kalbarprov.go.id"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                                data.kalbarprov.go.id (CKAN)
                            </a>
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="text-center mt-12">
                    <Link
                        href="/search"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        <Database className="w-4 h-4" />
                        Jelajahi Data Sekarang
                    </Link>
                </div>
            </section>
        </main>
    );
}
