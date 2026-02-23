import { Database, Building2, FolderOpen } from "lucide-react";
import type { SiteStats } from "@/lib/types";

interface StatsBarProps {
    stats: SiteStats;
}

const statItems = [
    {
        key: "datasetCount" as const,
        label: "Dataset",
        icon: Database,
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
        key: "organizationCount" as const,
        label: "Organisasi",
        icon: Building2,
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
        key: "groupCount" as const,
        label: "Grup / Topik",
        icon: FolderOpen,
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-50 dark:bg-amber-950",
    },
];

export default function StatsBar({ stats }: StatsBarProps) {
    return (
        <section className="py-12 md:py-16">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {statItems.map((item) => (
                        <div
                            key={item.key}
                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 flex items-center gap-4 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 transition-shadow duration-200"
                        >
                            <div
                                className={`w-12 h-12 ${item.bg} rounded-xl flex items-center justify-center shrink-0`}
                            >
                                <item.icon className={`w-6 h-6 ${item.color}`} />
                            </div>
                            <div>
                                <p className="text-2xl font-semibold text-slate-800 dark:text-white">
                                    {stats[item.key].toLocaleString("id-ID")}
                                </p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
