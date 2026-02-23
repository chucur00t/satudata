import Link from "next/link";
import { Calendar, Building2 } from "lucide-react";
import type { CKANDataset } from "@/lib/types";

interface DatasetCardProps {
    dataset: CKANDataset;
}

export default function DatasetCard({ dataset }: DatasetCardProps) {
    const rawDesc = dataset.notes
        ?.replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const description = rawDesc || "Deskripsi tidak tersedia";
    const truncated =
        description.length > 150
            ? description.substring(0, 150) + "..."
            : description;

    const orgName = dataset.organization?.title ?? "Tidak diketahui";

    const formats = dataset.resources?.length
        ? [
            ...new Set(
                dataset.resources
                    .map((r) => r.format?.toUpperCase())
                    .filter(Boolean)
            ),
        ]
        : [];

    const createdDate = new Date(dataset.metadata_created).toLocaleDateString(
        "id-ID",
        { year: "numeric", month: "short", day: "numeric" }
    );

    const formatColors: Record<string, string> = {
        CSV: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
        XLSX: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
        XLS: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
        JSON: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
        PDF: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
        XML: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
    };

    return (
        <Link
            href={`/dataset/${dataset.name}`}
            className="block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-200 group"
        >
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150 mb-2 line-clamp-2">
                {dataset.title}
            </h3>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-3">
                {truncated}
            </p>

            {/* Format badges */}
            {formats.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mb-4">
                    {formats.slice(0, 4).map((format) => (
                        <span
                            key={format}
                            className={`px-2 py-0.5 text-xs font-medium rounded-md ${formatColors[format!] ?? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}
                        >
                            {format}
                        </span>
                    ))}
                    {formats.length > 4 && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 rounded-md">
                            +{formats.length - 4}
                        </span>
                    )}
                </div>
            ) : (
                <div className="mb-4">
                    <span className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 rounded-md">
                        Tidak ada resource
                    </span>
                </div>
            )}

            {/* Meta */}
            <div className="flex items-center gap-4 text-xs text-slate-400 dark:text-slate-500">
                <span className="flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[140px]">{orgName}</span>
                </span>
                <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {createdDate}
                </span>
            </div>
        </Link>
    );
}
