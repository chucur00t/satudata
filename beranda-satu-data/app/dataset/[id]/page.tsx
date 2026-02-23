import { getDataset } from "@/lib/ckan";
import DataPreview from "@/components/DataPreview";
import Link from "next/link";
import {
    ArrowLeft,
    Download,
    Calendar,
    Building2,
    Tag,
    FileText,
    HardDrive,
    Clock,
} from "lucide-react";

function formatBytes(bytes: number | null): string {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

const formatColors: Record<string, string> = {
    CSV: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
    XLSX: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    XLS: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    JSON: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
    PDF: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
    XML: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-400",
    ZIP: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
};

export default async function DatasetDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const dataset = await getDataset(id);

    const description = dataset.notes
        ?.replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return (
        <main className="min-h-screen">
            {/* Back navigation */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800">
                <div className="max-w-6xl mx-auto px-6 lg:px-8 py-3">
                    <Link
                        href="/search"
                        className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Kembali ke pencarian
                    </Link>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Title & description */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                            <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white mb-4 leading-tight">
                                {dataset.title}
                            </h1>

                            {dataset.organization && (
                                <Link
                                    href={`/organisasi/${dataset.organization.name}`}
                                    className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4"
                                >
                                    <Building2 className="w-3.5 h-3.5" />
                                    {dataset.organization.title}
                                </Link>
                            )}

                            {description && (
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                    {description}
                                </p>
                            )}

                            {dataset.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                                    {dataset.tags.map((tag) => (
                                        <Link
                                            key={tag.name}
                                            href={`/search?q=tags:${tag.name}`}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                        >
                                            <Tag className="w-3 h-3" />
                                            {tag.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Resources table */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 md:p-8">
                            <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                Sumber Data ({dataset.resources.length})
                            </h2>

                            {dataset.resources.length === 0 ? (
                                <p className="text-sm text-slate-400 dark:text-slate-500">
                                    Belum ada sumber data yang tersedia.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {dataset.resources.map((resource) => (
                                        <div
                                            key={resource.id}
                                            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                                        >
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${formatColors[
                                                            resource.format?.toUpperCase()
                                                        ] ??
                                                            "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                                                            }`}
                                                    >
                                                        {resource.format?.toUpperCase() ||
                                                            "FILE"}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                                                            {resource.name ||
                                                                "Untitled Resource"}
                                                        </p>
                                                        <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-2 mt-0.5">
                                                            <span className="flex items-center gap-1">
                                                                <HardDrive className="w-3 h-3" />
                                                                {formatBytes(
                                                                    resource.size
                                                                )}
                                                            </span>
                                                            {resource.last_modified && (
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="w-3 h-3" />
                                                                    {formatDate(
                                                                        resource.last_modified
                                                                    )}
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                <a
                                                    href={resource.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    <span className="hidden sm:inline">
                                                        Unduh
                                                    </span>
                                                </a>
                                            </div>
                                            <DataPreview
                                                url={resource.url}
                                                format={resource.format || ""}
                                                resourceId={resource.id}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Metadata card */}
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6">
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4 uppercase tracking-wider">
                                Metadata
                            </h3>
                            <dl className="space-y-4 text-sm">
                                <div>
                                    <dt className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5" />
                                        Dibuat
                                    </dt>
                                    <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                                        {formatDate(dataset.metadata_created)}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5" />
                                        Diperbarui
                                    </dt>
                                    <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                                        {formatDate(dataset.metadata_modified)}
                                    </dd>
                                </div>

                                {dataset.license_title && (
                                    <div>
                                        <dt className="text-slate-400 dark:text-slate-500">
                                            Lisensi
                                        </dt>
                                        <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                                            {dataset.license_title}
                                        </dd>
                                    </div>
                                )}

                                {dataset.author && (
                                    <div>
                                        <dt className="text-slate-400 dark:text-slate-500">
                                            Penulis
                                        </dt>
                                        <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                                            {dataset.author}
                                        </dd>
                                    </div>
                                )}

                                <div>
                                    <dt className="text-slate-400 dark:text-slate-500">
                                        Jumlah Sumber Data
                                    </dt>
                                    <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                                        {dataset.num_resources} file
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Groups */}
                        {dataset.groups && dataset.groups.length > 0 && (
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6">
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3 uppercase tracking-wider">
                                    Topik
                                </h3>
                                <div className="space-y-2">
                                    {dataset.groups.map((group) => (
                                        <Link
                                            key={group.id}
                                            href={`/grup/${group.name}`}
                                            className="block px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-600 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                        >
                                            {group.title}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
