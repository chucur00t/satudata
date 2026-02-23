"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";

export default function HeroSearch() {
    const [query, setQuery] = useState("");
    const router = useRouter();

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const trimmed = query.trim();
        if (trimmed) {
            router.push(`/search?q=${encodeURIComponent(trimmed)}`);
        }
    }

    return (
        <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 dark:from-blue-950 dark:via-slate-900 dark:to-indigo-950 py-16 md:py-24 overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-400/15 dark:bg-indigo-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
            </div>

            <div className="relative max-w-3xl mx-auto px-6 text-center">
                <div className="animate-fade-in-up">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-medium mb-6 backdrop-blur-sm border border-white/10">
                        <Sparkles className="w-3 h-3" />
                        Portal Data Terbuka Kalimantan Barat
                    </div>

                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                        Satu Data Kalbar
                    </h1>
                    <p className="text-base md:text-lg text-blue-100 dark:text-blue-200/70 mb-10 max-w-xl mx-auto leading-relaxed">
                        Temukan dan akses data terbuka dari seluruh instansi pemerintah
                        Provinsi Kalimantan Barat dalam satu portal terpadu.
                    </p>

                    <form onSubmit={handleSubmit} className="max-w-xl mx-auto">
                        <div className="relative group">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari dataset, misalnya: kesehatan, pendidikan..."
                                className="w-full pl-13 pr-28 py-4 rounded-full bg-white dark:bg-slate-800 shadow-lg shadow-blue-900/20 dark:shadow-black/30 border-0 outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base"
                            />
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-full transition-colors shadow-sm"
                            >
                                Cari
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
                        <span className="text-blue-200 dark:text-blue-300/60">Populer:</span>
                        {["Kesehatan", "Pendidikan", "Keuangan", "Pangan"].map(
                            (tag) => (
                                <button
                                    key={tag}
                                    onClick={() =>
                                        router.push(
                                            `/search?q=${tag.toLowerCase()}`
                                        )
                                    }
                                    className="px-3 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white/90 hover:bg-white/20 transition-colors duration-150"
                                >
                                    {tag}
                                </button>
                            )
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
