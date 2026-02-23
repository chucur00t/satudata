"use client";

import { useState, useEffect } from "react";
import { FileText, Loader2, Download, RefreshCw, AlertCircle } from "lucide-react";

interface OrgOption {
    id: string;
    name: string;
    title: string;
    datasetCount: number;
}

export default function LaporanPage() {
    const [period, setPeriod] = useState("monthly");
    const [scope, setScope] = useState("all");
    const [scopeValue, setScopeValue] = useState("");
    const [report, setReport] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [orgs, setOrgs] = useState<OrgOption[]>([]);
    const [orgsLoading, setOrgsLoading] = useState(true);

    useEffect(() => {
        fetch("/api/organizations")
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data)) setOrgs(data);
            })
            .catch(() => { })
            .finally(() => setOrgsLoading(false));
    }, []);

    // Reset scopeValue when scope changes
    useEffect(() => {
        if (scope === "all") setScopeValue("");
    }, [scope]);

    async function generateReport() {
        setLoading(true);
        setError(null);
        setReport(null);

        try {
            const res = await fetch("/api/reports/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    period,
                    scope,
                    scopeValue: scope === "all" ? undefined : scopeValue,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Gagal membuat laporan");
            } else {
                setReport(data.report);
            }
        } catch {
            setError("Gagal menghubungi server");
        } finally {
            setLoading(false);
        }
    }

    function handlePrint() {
        window.print();
    }

    return (
        <>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    Generator Laporan
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Buat laporan eksekutif menggunakan AI Gemini
                </p>
            </div>

            {/* Config */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5 mb-6">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-4">
                    Konfigurasi Laporan
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                            Periode
                        </label>
                        <select
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="weekly">Mingguan</option>
                            <option value="monthly">Bulanan</option>
                            <option value="quarterly">Triwulan</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                            Cakupan
                        </label>
                        <select
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="all">Semua OPD</option>
                            <option value="org">Per OPD</option>
                        </select>
                    </div>

                    {scope === "org" && (
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                Pilih OPD
                            </label>
                            <select
                                value={scopeValue}
                                onChange={(e) => setScopeValue(e.target.value)}
                                disabled={orgsLoading}
                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                            >
                                <option value="">
                                    {orgsLoading
                                        ? "Memuat OPD..."
                                        : "— Pilih OPD —"}
                                </option>
                                {orgs.map((org) => (
                                    <option key={org.id} value={org.name}>
                                        {org.title} ({org.datasetCount} dataset)
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="flex items-end">
                        <button
                            onClick={generateReport}
                            disabled={
                                loading ||
                                (scope === "org" && !scopeValue)
                            }
                            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Membuat Laporan...
                                </>
                            ) : (
                                <>
                                    <FileText className="w-4 h-4" />
                                    Buat Laporan
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200/60 dark:border-red-800/30 mb-6">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-red-700 dark:text-red-400">{error}</p>
                        <button
                            onClick={generateReport}
                            className="mt-2 text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                        >
                            <RefreshCw className="w-3 h-3" /> Coba lagi
                        </button>
                    </div>
                </div>
            )}

            {/* Report Preview */}
            {report && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200/60 dark:border-slate-800">
                        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                            Preview Laporan
                        </h3>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Cetak / PDF
                        </button>
                    </div>
                    <div className="p-6 lg:p-8 prose prose-sm dark:prose-invert max-w-none print:text-black">
                        <div className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {report}
                        </div>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!report && !loading && !error && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-12 text-center">
                    <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Belum ada laporan
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Pilih periode dan cakupan, lalu klik &quot;Buat Laporan&quot; untuk generate laporan AI
                    </p>
                </div>
            )}
        </>
    );
}
