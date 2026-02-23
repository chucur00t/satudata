import Link from "next/link";
import { Code2, ExternalLink, Copy, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dokumentasi API",
    description: "Dokumentasi API CKAN untuk mengakses data terbuka Kalimantan Barat secara programatik.",
};

const endpoints = [
    {
        method: "GET",
        path: "/api/3/action/package_search",
        description: "Mencari dataset berdasarkan kata kunci, filter, dan sorting.",
        params: [
            { name: "q", type: "string", desc: "Kata kunci pencarian, gunakan *:* untuk semua" },
            { name: "fq", type: "string", desc: 'Filter query, contoh: organization:nama-org' },
            { name: "sort", type: "string", desc: 'Urutan, contoh: metadata_modified desc' },
            { name: "rows", type: "integer", desc: "Jumlah hasil per halaman (default: 10)" },
            { name: "start", type: "integer", desc: "Offset hasil (default: 0)" },
        ],
        example: "package_search?q=kesehatan&rows=5",
    },
    {
        method: "GET",
        path: "/api/3/action/package_show",
        description: "Menampilkan detail lengkap satu dataset termasuk semua resource.",
        params: [
            { name: "id", type: "string", desc: "ID atau nama dataset" },
        ],
        example: "package_show?id=nama-dataset",
    },
    {
        method: "GET",
        path: "/api/3/action/organization_list",
        description: "Daftar semua organisasi (OPD) di portal.",
        params: [
            { name: "all_fields", type: "boolean", desc: "Tampilkan semua field (default: false)" },
        ],
        example: "organization_list?all_fields=true",
    },
    {
        method: "GET",
        path: "/api/3/action/organization_show",
        description: "Detail satu organisasi beserta metadata.",
        params: [
            { name: "id", type: "string", desc: "ID atau nama organisasi" },
            { name: "include_datasets", type: "boolean", desc: "Sertakan daftar dataset" },
        ],
        example: "organization_show?id=diskominfo-prov-kalbar",
    },
    {
        method: "GET",
        path: "/api/3/action/group_list",
        description: "Daftar semua grup/topik di portal.",
        params: [
            { name: "all_fields", type: "boolean", desc: "Tampilkan semua field" },
        ],
        example: "group_list?all_fields=true",
    },
    {
        method: "GET",
        path: "/api/3/action/group_show",
        description: "Detail satu grup/topik beserta metadata.",
        params: [
            { name: "id", type: "string", desc: "ID atau nama grup" },
        ],
        example: "group_show?id=kesehatan",
    },
];

const ckanBase = "https://data.kalbarprov.go.id/api/3/action/";

export default function ApiDocsPage() {
    return (
        <main className="min-h-screen">
            {/* Header */}
            <section className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-5xl mx-auto px-6 lg:px-8 py-10">
                    <div className="flex items-center gap-3 mb-2">
                        <Code2 className="w-7 h-7 text-blue-600" />
                        <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white">
                            Dokumentasi API
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 max-w-2xl">
                        Akses data terbuka Kalimantan Barat secara programatik menggunakan
                        CKAN Action API. Semua endpoint mengembalikan JSON.
                    </p>
                    <div className="mt-4 flex items-center gap-3">
                        <code className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm text-slate-700 dark:text-slate-300 font-mono">
                            {ckanBase}
                        </code>
                        <a
                            href="https://docs.ckan.org/en/latest/api/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700"
                        >
                            Docs CKAN
                            <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>
            </section>

            <div className="max-w-5xl mx-auto px-6 lg:px-8 py-8 space-y-6">
                {endpoints.map((ep) => (
                    <div
                        key={ep.path}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
                    >
                        {/* Endpoint header */}
                        <div className="p-5 md:p-6 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex items-start gap-3 mb-2">
                                <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 shrink-0">
                                    {ep.method}
                                </span>
                                <code className="text-sm font-mono text-slate-800 dark:text-slate-200 break-all">
                                    {ep.path}
                                </code>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 ml-12">
                                {ep.description}
                            </p>
                        </div>

                        {/* Parameters */}
                        <div className="p-5 md:p-6">
                            <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                                Parameter
                            </h4>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs text-slate-400 dark:text-slate-500">
                                            <th className="pb-2 pr-4 font-medium">Nama</th>
                                            <th className="pb-2 pr-4 font-medium">Tipe</th>
                                            <th className="pb-2 font-medium">Deskripsi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {ep.params.map((p) => (
                                            <tr key={p.name}>
                                                <td className="py-2.5 pr-4">
                                                    <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono text-blue-600 dark:text-blue-400">
                                                        {p.name}
                                                    </code>
                                                </td>
                                                <td className="py-2.5 pr-4 text-xs text-slate-400">
                                                    {p.type}
                                                </td>
                                                <td className="py-2.5 text-xs text-slate-600 dark:text-slate-400">
                                                    {p.desc}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Example */}
                            <div className="mt-4 p-3 bg-slate-900 dark:bg-slate-800 rounded-xl">
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] text-slate-500 font-mono uppercase">
                                        Contoh
                                    </span>
                                </div>
                                <code className="text-xs text-green-400 break-all font-mono">
                                    curl &quot;{ckanBase}{ep.example}&quot;
                                </code>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Quick Start */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 md:p-8 text-white">
                    <h3 className="text-lg font-semibold mb-2">
                        Quick Start
                    </h3>
                    <p className="text-blue-100 text-sm mb-5">
                        Contoh mengambil 5 dataset terbaru menggunakan Python:
                    </p>
                    <div className="bg-slate-900/50 rounded-xl p-4 backdrop-blur-sm">
                        <pre className="text-xs text-green-300 overflow-x-auto font-mono whitespace-pre-wrap">
                            {`import requests

url = "${ckanBase}package_search"
params = {
    "q": "*:*",
    "sort": "metadata_modified desc",
    "rows": 5
}

response = requests.get(url, params=params)
data = response.json()

for dataset in data["result"]["results"]:
    print(dataset["title"])`}
                        </pre>
                    </div>
                </div>
            </div>
        </main>
    );
}
