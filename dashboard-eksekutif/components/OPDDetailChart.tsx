"use client";

import { memo, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import ChartCard from "./ChartCard";

interface OPDDetailChartProps {
    data: {
        title: string;
        count: number;
        lastUpdate: string;
        formats: string[];
    }[];
}

const BAR_COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
    "#06b6d4", "#d946ef", "#0ea5e9", "#a3e635", "#f43f5e",
];

function OPDDetailChart({ data }: OPDDetailChartProps) {
    const top15 = useMemo(() => data.slice(0, 15), [data]);
    return (
        <div className="space-y-6">
            {/* Bar Chart */}
            <ChartCard title="Perbandingan Dataset per OPD" subtitle="Semua organisasi">
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={top15}
                            layout="vertical"
                            margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                            <XAxis
                                type="number"
                                tick={{ fontSize: 11, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                                allowDecimals={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="title"
                                width={180}
                                tick={{ fontSize: 10, fill: "#94a3b8" }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(v) => v.length > 25 ? v.slice(0, 23) + "…" : v}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "var(--tooltip-bg, #fff)",
                                    border: "1px solid var(--tooltip-border, #e2e8f0)",
                                    borderRadius: "12px",
                                    fontSize: "12px",
                                }}
                                formatter={(value: number | string | undefined) => [value ?? 0, "Dataset"]}
                            />
                            <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                                {top15.map((_, i) => (
                                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            {/* Detail Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200/60 dark:border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                        Detail per Organisasi
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-200/60 dark:border-slate-800">
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">#</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Organisasi</th>
                                <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Dataset</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">Format</th>
                                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden lg:table-cell">Update Terakhir</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {data.map((opd, i) => (
                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${i < 3
                                            ? "bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400"
                                            : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                                            }`}>
                                            {i + 1}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate block max-w-[250px]">
                                            {opd.title}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span className="font-bold text-slate-800 dark:text-white tabular-nums">
                                            {opd.count}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 hidden md:table-cell">
                                        <div className="flex flex-wrap gap-1">
                                            {opd.formats.slice(0, 4).map((fmt) => (
                                                <span key={fmt} className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                                    {fmt}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 hidden lg:table-cell whitespace-nowrap">
                                        {opd.lastUpdate}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default memo(OPDDetailChart);
