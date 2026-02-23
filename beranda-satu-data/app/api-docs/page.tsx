import Link from "next/link";
import { Code2, ExternalLink, Database, Package, Building2, FolderOpen, Tag, FileText, Server, BarChart3 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dokumentasi API",
    description: "Dokumentasi lengkap CKAN Action API v3 untuk mengakses data terbuka Kalimantan Barat secara programatik.",
};

interface EndpointParam {
    name: string;
    type: string;
    desc: string;
    required?: boolean;
}

interface Endpoint {
    method: "GET" | "POST";
    path: string;
    description: string;
    params: EndpointParam[];
    example: string;
}

interface EndpointCategory {
    id: string;
    title: string;
    icon: React.ReactNode;
    description: string;
    endpoints: Endpoint[];
}

const categories: EndpointCategory[] = [
    {
        id: "dataset",
        title: "Dataset (Package)",
        icon: <Package className="w-4 h-4" />,
        description: "Endpoint untuk mencari, menampilkan, dan menelusuri dataset.",
        endpoints: [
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
                    { name: "include_private", type: "boolean", desc: "Sertakan dataset privat (default: false)" },
                    { name: "include_drafts", type: "boolean", desc: "Sertakan draft dataset (default: false)" },
                ],
                example: "package_search?q=kesehatan&rows=5",
            },
            {
                method: "GET",
                path: "/api/3/action/package_show",
                description: "Menampilkan detail lengkap satu dataset termasuk semua resource.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama dataset", required: true },
                    { name: "include_tracking", type: "boolean", desc: "Sertakan data tracking/kunjungan" },
                ],
                example: "package_show?id=nama-dataset",
            },
            {
                method: "GET",
                path: "/api/3/action/package_list",
                description: "Daftar semua nama dataset (ID) yang tersedia di portal.",
                params: [
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                ],
                example: "package_list?limit=10",
            },
            {
                method: "GET",
                path: "/api/3/action/current_package_list_with_resources",
                description: "Daftar semua dataset beserta resource-nya (lebih lengkap dari package_list).",
                params: [
                    { name: "limit", type: "integer", desc: "Jumlah dataset per halaman (default: 10)" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                ],
                example: "current_package_list_with_resources?limit=5",
            },
            {
                method: "GET",
                path: "/api/3/action/package_autocomplete",
                description: "Autocomplete untuk pencarian dataset berdasarkan sebagian nama.",
                params: [
                    { name: "q", type: "string", desc: "Sebagian nama dataset untuk autocomplete", required: true },
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil (default: 10)" },
                ],
                example: "package_autocomplete?q=kesehat",
            },
            {
                method: "GET",
                path: "/api/3/action/package_activity_list",
                description: "Riwayat aktivitas (create, update, delete) pada suatu dataset.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama dataset", required: true },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                    { name: "limit", type: "integer", desc: "Jumlah aktivitas (default: 31)" },
                ],
                example: "package_activity_list?id=nama-dataset&limit=10",
            },
            {
                method: "GET",
                path: "/api/3/action/recently_changed_packages_activity_list",
                description: "Daftar aktivitas terbaru dari semua dataset di portal.",
                params: [
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                    { name: "limit", type: "integer", desc: "Jumlah aktivitas (default: 31)" },
                ],
                example: "recently_changed_packages_activity_list?limit=10",
            },
        ],
    },
    {
        id: "resource",
        title: "Resource",
        icon: <FileText className="w-4 h-4" />,
        description: "Endpoint untuk mengakses resource (file data) dalam dataset.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/resource_show",
                description: "Detail lengkap satu resource (file) dalam dataset.",
                params: [
                    { name: "id", type: "string", desc: "ID resource", required: true },
                    { name: "include_tracking", type: "boolean", desc: "Sertakan data tracking/download" },
                ],
                example: "resource_show?id=resource-uuid",
            },
            {
                method: "GET",
                path: "/api/3/action/resource_search",
                description: "Mencari resource berdasarkan field tertentu.",
                params: [
                    { name: "query", type: "string", desc: "Query pencarian field:value, contoh: format:csv", required: true },
                    { name: "order_by", type: "string", desc: "Field untuk sorting" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil" },
                ],
                example: "resource_search?query=format:csv&limit=5",
            },
        ],
    },
    {
        id: "organization",
        title: "Organisasi (OPD)",
        icon: <Building2 className="w-4 h-4" />,
        description: "Endpoint untuk mengelola dan melihat organisasi perangkat daerah.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/organization_list",
                description: "Daftar semua organisasi (OPD) di portal.",
                params: [
                    { name: "all_fields", type: "boolean", desc: "Tampilkan semua field (default: false)" },
                    { name: "include_dataset_count", type: "boolean", desc: "Sertakan jumlah dataset" },
                    { name: "include_extras", type: "boolean", desc: "Sertakan field ekstra" },
                    { name: "sort", type: "string", desc: "Urutan, contoh: package_count desc" },
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                ],
                example: "organization_list?all_fields=true&include_dataset_count=true",
            },
            {
                method: "GET",
                path: "/api/3/action/organization_show",
                description: "Detail satu organisasi beserta metadata.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama organisasi", required: true },
                    { name: "include_datasets", type: "boolean", desc: "Sertakan daftar dataset" },
                    { name: "include_dataset_count", type: "boolean", desc: "Sertakan jumlah dataset" },
                    { name: "include_extras", type: "boolean", desc: "Sertakan field ekstra" },
                    { name: "include_users", type: "boolean", desc: "Sertakan daftar user" },
                    { name: "include_followers", type: "boolean", desc: "Sertakan jumlah followers" },
                ],
                example: "organization_show?id=diskominfo-prov-kalbar",
            },
            {
                method: "GET",
                path: "/api/3/action/organization_activity_list",
                description: "Riwayat aktivitas pada suatu organisasi.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama organisasi", required: true },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                    { name: "limit", type: "integer", desc: "Jumlah aktivitas (default: 31)" },
                ],
                example: "organization_activity_list?id=diskominfo-prov-kalbar&limit=10",
            },
        ],
    },
    {
        id: "group",
        title: "Grup / Topik",
        icon: <FolderOpen className="w-4 h-4" />,
        description: "Endpoint untuk mengelola dan melihat grup/topik data.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/group_list",
                description: "Daftar semua grup/topik di portal.",
                params: [
                    { name: "all_fields", type: "boolean", desc: "Tampilkan semua field" },
                    { name: "include_dataset_count", type: "boolean", desc: "Sertakan jumlah dataset" },
                    { name: "include_extras", type: "boolean", desc: "Sertakan field ekstra" },
                    { name: "sort", type: "string", desc: "Urutan, contoh: package_count desc" },
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil" },
                ],
                example: "group_list?all_fields=true&include_dataset_count=true",
            },
            {
                method: "GET",
                path: "/api/3/action/group_show",
                description: "Detail satu grup/topik beserta metadata.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama grup", required: true },
                    { name: "include_datasets", type: "boolean", desc: "Sertakan daftar dataset" },
                    { name: "include_dataset_count", type: "boolean", desc: "Sertakan jumlah dataset" },
                    { name: "include_extras", type: "boolean", desc: "Sertakan field ekstra" },
                ],
                example: "group_show?id=kesehatan",
            },
        ],
    },
    {
        id: "tag",
        title: "Tag & Label",
        icon: <Tag className="w-4 h-4" />,
        description: "Endpoint untuk tag dan label pada dataset.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/tag_list",
                description: "Daftar semua tag yang digunakan di portal.",
                params: [
                    { name: "all_fields", type: "boolean", desc: "Tampilkan semua field tag" },
                    { name: "vocabulary_id", type: "string", desc: "Filter berdasarkan vocabulary" },
                    { name: "query", type: "string", desc: "Filter tag berdasarkan nama" },
                ],
                example: "tag_list?all_fields=true",
            },
            {
                method: "GET",
                path: "/api/3/action/tag_show",
                description: "Detail satu tag berdasarkan ID atau nama.",
                params: [
                    { name: "id", type: "string", desc: "ID atau nama tag", required: true },
                    { name: "include_datasets", type: "boolean", desc: "Sertakan dataset yang menggunakan tag ini" },
                ],
                example: "tag_show?id=kesehatan",
            },
            {
                method: "GET",
                path: "/api/3/action/tag_search",
                description: "Mencari tag berdasarkan sebagian nama.",
                params: [
                    { name: "query", type: "string", desc: "Kata kunci pencarian tag", required: true },
                    { name: "vocabulary_id", type: "string", desc: "Filter berdasarkan vocabulary" },
                    { name: "limit", type: "integer", desc: "Batasi jumlah hasil (default: 10)" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                ],
                example: "tag_search?query=kesehat",
            },
        ],
    },
    {
        id: "datastore",
        title: "Datastore",
        icon: <Database className="w-4 h-4" />,
        description: "Endpoint untuk mengakses data tabular langsung dari resource.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/datastore_search",
                description: "Mencari data dalam datastore resource. Mendukung filter, sorting, dan full-text search.",
                params: [
                    { name: "resource_id", type: "string", desc: "ID resource yang memiliki datastore", required: true },
                    { name: "q", type: "string", desc: "Full-text search di semua kolom" },
                    { name: "filters", type: "object", desc: 'Filter JSON, contoh: {"kota":"Pontianak"}' },
                    { name: "fields", type: "string", desc: "Kolom yang ditampilkan, dipisah koma" },
                    { name: "sort", type: "string", desc: "Sorting, contoh: nama asc" },
                    { name: "limit", type: "integer", desc: "Jumlah baris (default: 100)" },
                    { name: "offset", type: "integer", desc: "Offset untuk paginasi" },
                ],
                example: 'datastore_search?resource_id=resource-uuid&limit=20',
            },
            {
                method: "GET",
                path: "/api/3/action/datastore_search_sql",
                description: "Query data menggunakan SQL langsung pada datastore.",
                params: [
                    { name: "sql", type: "string", desc: 'Query SQL, contoh: SELECT * FROM "resource_id" LIMIT 5', required: true },
                ],
                example: 'datastore_search_sql?sql=SELECT * FROM "resource-uuid" LIMIT 5',
            },
        ],
    },
    {
        id: "site",
        title: "Informasi Situs",
        icon: <Server className="w-4 h-4" />,
        description: "Endpoint untuk informasi dan status portal CKAN.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/status_show",
                description: "Menampilkan status situs termasuk versi CKAN, ekstensi, dan konfigurasi.",
                params: [],
                example: "status_show",
            },
            {
                method: "GET",
                path: "/api/3/action/site_read",
                description: "Cek apakah situs CKAN tersedia dan dapat diakses.",
                params: [],
                example: "site_read",
            },
            {
                method: "GET",
                path: "/api/3/action/license_list",
                description: "Daftar semua lisensi yang tersedia di portal.",
                params: [],
                example: "license_list",
            },
        ],
    },
    {
        id: "user",
        title: "User",
        icon: <BarChart3 className="w-4 h-4" />,
        description: "Endpoint untuk informasi pengguna portal.",
        endpoints: [
            {
                method: "GET",
                path: "/api/3/action/user_list",
                description: "Daftar semua pengguna yang terdaftar di portal.",
                params: [
                    { name: "q", type: "string", desc: "Kata kunci pencarian user" },
                    { name: "order_by", type: "string", desc: "Urutan: name, created, number_of_edits" },
                    { name: "all_fields", type: "boolean", desc: "Tampilkan semua field (default: true)" },
                ],
                example: "user_list?order_by=number_of_edits",
            },
            {
                method: "GET",
                path: "/api/3/action/user_show",
                description: "Detail profil satu pengguna.",
                params: [
                    { name: "id", type: "string", desc: "ID atau username pengguna", required: true },
                    { name: "include_datasets", type: "boolean", desc: "Sertakan dataset yang dibuat user" },
                    { name: "include_num_followers", type: "boolean", desc: "Sertakan jumlah followers" },
                ],
                example: "user_show?id=admin",
            },
        ],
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
                        CKAN Action API v3. Semua endpoint mengembalikan JSON.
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

                    {/* Category quick navigation */}
                    <div className="mt-6 flex flex-wrap gap-2">
                        {categories.map((cat) => (
                            <a
                                key={cat.id}
                                href={`#${cat.id}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                                {cat.icon}
                                {cat.title}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <div className="max-w-5xl mx-auto px-6 lg:px-8 py-8 space-y-12">
                {categories.map((cat) => (
                    <section key={cat.id} id={cat.id}>
                        {/* Category Header */}
                        <div className="flex items-center gap-2.5 mb-1.5">
                            <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                                {cat.icon}
                            </span>
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                {cat.title}
                            </h2>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 ml-9">
                            {cat.description}
                        </p>

                        <div className="space-y-4">
                            {cat.endpoints.map((ep) => (
                                <div
                                    key={ep.path}
                                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
                                >
                                    {/* Endpoint header */}
                                    <div className="p-5 md:p-6 border-b border-slate-100 dark:border-slate-800">
                                        <div className="flex items-start gap-3 mb-2">
                                            <span className={`px-2 py-0.5 rounded-md text-xs font-bold shrink-0 ${ep.method === "GET"
                                                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                                                    : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                                                }`}>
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
                                        {ep.params.length > 0 ? (
                                            <>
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
                                                                        <span className="inline-flex items-center gap-1">
                                                                            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-mono text-blue-600 dark:text-blue-400">
                                                                                {p.name}
                                                                            </code>
                                                                            {p.required && (
                                                                                <span className="text-[10px] text-red-500 font-semibold">*</span>
                                                                            )}
                                                                        </span>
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
                                            </>
                                        ) : (
                                            <p className="text-xs text-slate-400 italic">
                                                Tidak ada parameter. Panggil endpoint langsung.
                                            </p>
                                        )}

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
                        </div>
                    </section>
                ))}

                {/* Response Format */}
                <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 md:p-8">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
                        Format Respons
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                        Semua endpoint mengembalikan respons dengan struktur berikut:
                    </p>
                    <div className="bg-slate-900 dark:bg-slate-800 rounded-xl p-4">
                        <pre className="text-xs text-green-300 overflow-x-auto font-mono whitespace-pre-wrap">
                            {`{
  "help": "https://data.kalbarprov.go.id/api/3/action/help_show?name=...",
  "success": true,
  "result": { ... }   // Data hasil sesuai endpoint
}`}
                        </pre>
                    </div>
                    <p className="text-xs text-slate-400 mt-3">
                        Jika terjadi error, field <code className="text-red-400">success</code> akan bernilai{" "}
                        <code className="text-red-400">false</code> dan field{" "}
                        <code className="text-red-400">error</code> akan berisi pesan error.
                    </p>
                </section>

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

                    <h4 className="text-sm font-semibold mt-6 mb-2">
                        Contoh JavaScript / fetch:
                    </h4>
                    <div className="bg-slate-900/50 rounded-xl p-4 backdrop-blur-sm">
                        <pre className="text-xs text-green-300 overflow-x-auto font-mono whitespace-pre-wrap">
                            {`const url = "${ckanBase}package_search?q=*:*&rows=5&sort=metadata_modified+desc";

const response = await fetch(url);
const { result } = await response.json();

result.results.forEach(dataset => {
    console.log(dataset.title, "-", dataset.organization?.title);
});`}
                        </pre>
                    </div>
                </div>
            </div>
        </main>
    );
}
