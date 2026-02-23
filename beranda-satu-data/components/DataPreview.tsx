"use client";

import { useEffect, useState } from "react";
import { Table, AlertCircle, Loader2 } from "lucide-react";

interface DataPreviewProps {
    url: string;
    format: string;
    resourceId?: string;
}

interface PreviewData {
    headers: string[];
    rows: string[][];
}

const CKAN_BASE = "https://data.kalbarprov.go.id";

export default function DataPreview({ url, format, resourceId }: DataPreviewProps) {
    const [data, setData] = useState<PreviewData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState(false);

    const canPreview = ["csv", "json", "xls", "xlsx"].includes(
        format.toLowerCase()
    );

    /**
     * Extract resource ID from a CKAN resource URL if not provided as prop.
     */
    function extractResourceId(resourceUrl: string): string | null {
        const match = resourceUrl.match(/\/resource\/([a-f0-9-]+)\//);
        return match ? match[1] : null;
    }

    /**
     * Try loading preview data via the CKAN Datastore API first (works for
     * all formats if the datastore is active), then fall back to proxy fetch
     * for CSV/JSON.
     */
    async function loadPreview() {
        if (data || loading) return;
        setLoading(true);
        setError(null);

        const resId = resourceId || extractResourceId(url);
        const fmt = format.toLowerCase();

        try {
            // 1. Try CKAN Datastore API (works for XLS/XLSX/CSV if datastore active)
            if (resId) {
                try {
                    const dsUrl = `/api/proxy?url=${encodeURIComponent(
                        `${CKAN_BASE}/api/3/action/datastore_search?resource_id=${resId}&limit=20`
                    )}`;
                    const dsRes = await fetch(dsUrl);
                    if (dsRes.ok) {
                        const dsJson = await dsRes.json();
                        if (dsJson.success && dsJson.result?.records?.length > 0) {
                            const records = dsJson.result.records;
                            const fields: string[] = dsJson.result.fields
                                ?.filter((f: { id: string }) => f.id !== "_id")
                                .map((f: { id: string }) => f.id) || Object.keys(records[0]).filter(k => k !== "_id");
                            const rows = records.map((r: Record<string, unknown>) =>
                                fields.map((f) => String(r[f] ?? ""))
                            );
                            setData({ headers: fields.slice(0, 12), rows });
                            return;
                        }
                    }
                } catch {
                    // Datastore not available, fall through to direct fetch
                }
            }

            // 2. Fallback: direct proxy fetch for CSV/JSON only
            if (fmt === "xls" || fmt === "xlsx") {
                throw new Error(
                    "Preview tidak tersedia untuk format Excel. Silakan unduh file untuk melihat isi data."
                );
            }

            const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
            const res = await fetch(proxyUrl);
            if (!res.ok) throw new Error("Gagal memuat data");

            const contentType = res.headers.get("content-type") || "";

            if (fmt === "csv" || contentType.includes("csv")) {
                const text = await res.text();
                const lines = text.split("\n").filter((l) => l.trim());
                if (lines.length === 0) throw new Error("Data kosong");

                const headers = parseCSVLine(lines[0]);
                const rows = lines
                    .slice(1, 21)
                    .map((line) => parseCSVLine(line));
                setData({ headers, rows });
            } else if (
                fmt === "json" ||
                contentType.includes("json")
            ) {
                const json = await res.json();
                const arr = Array.isArray(json)
                    ? json
                    : json.data
                        ? json.data
                        : json.results
                            ? json.results
                            : [json];

                if (arr.length === 0) throw new Error("Data kosong");

                const sample = arr.slice(0, 20);
                const headers = Object.keys(sample[0] || {}).slice(0, 10);
                const rows = sample.map((item: Record<string, unknown>) =>
                    headers.map((h) => String(item[h] ?? ""))
                );
                setData({ headers, rows });
            } else {
                throw new Error("Format tidak didukung untuk preview");
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Gagal memuat preview"
            );
        } finally {
            setLoading(false);
        }
    }

    function parseCSVLine(line: string): string[] {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                inQuotes = !inQuotes;
            } else if ((ch === "," || ch === ";") && !inQuotes) {
                result.push(current.trim());
                current = "";
            } else {
                current += ch;
            }
        }
        result.push(current.trim());
        return result;
    }

    if (!canPreview) return null;

    return (
        <div className="mt-3">
            {!expanded ? (
                <button
                    onClick={() => {
                        setExpanded(true);
                        loadPreview();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                    <Table className="w-3.5 h-3.5" />
                    Lihat Preview Data
                </button>
            ) : (
                <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                            <Table className="w-3.5 h-3.5" />
                            Preview (maks 20 baris)
                        </span>
                        <button
                            onClick={() => setExpanded(false)}
                            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                            Tutup
                        </button>
                    </div>

                    {loading && (
                        <div className="p-8 text-center">
                            <Loader2 className="w-5 h-5 text-blue-500 animate-spin mx-auto mb-2" />
                            <p className="text-xs text-slate-500">
                                Memuat preview...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="p-6 text-center">
                            <AlertCircle className="w-5 h-5 text-red-400 mx-auto mb-2" />
                            <p className="text-xs text-red-500">{error}</p>
                        </div>
                    )}

                    {data && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="bg-slate-100 dark:bg-slate-800/50">
                                        {data.headers.map((h, i) => (
                                            <th
                                                key={i}
                                                className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap border-b border-slate-200 dark:border-slate-700"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.rows.map((row, ri) => (
                                        <tr
                                            key={ri}
                                            className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                                        >
                                            {row.map((cell, ci) => (
                                                <td
                                                    key={ci}
                                                    className="px-3 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap max-w-48 truncate"
                                                >
                                                    {cell}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
