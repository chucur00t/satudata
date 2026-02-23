"use client";

import { ReactNode } from "react";

interface ChartCardProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
    className?: string;
}

export default function ChartCard({ title, subtitle, children, className = "" }: ChartCardProps) {
    return (
        <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5 ${className}`}>
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                    {title}
                </h3>
                {subtitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {subtitle}
                    </p>
                )}
            </div>
            {children}
        </div>
    );
}
