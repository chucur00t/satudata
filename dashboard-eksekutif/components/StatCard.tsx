import { LucideIcon } from "lucide-react";

interface StatCardProps {
    icon: LucideIcon;
    value: number | string;
    label: string;
    sublabel?: string;
    iconColor: string;
    iconBg: string;
}

export default function StatCard({
    icon: Icon,
    value,
    label,
    sublabel,
    iconColor,
    iconBg,
}: StatCardProps) {
    return (
        <div className="animate-fade-in-up bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
            <div className="flex items-center gap-3">
                <div
                    className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}
                >
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                </div>
                <div className="min-w-0">
                    <p className="text-2xl font-bold text-slate-800 dark:text-white tabular-nums">
                        {typeof value === "number" ? value.toLocaleString("id-ID") : value}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {label}
                    </p>
                    {sublabel && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                            {sublabel}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
