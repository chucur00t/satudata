"use client";

import { memo, useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import ChartCard from "./ChartCard";

interface FormatDistributionProps {
    data: { format: string; count: number }[];
}

const COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
];

function FormatDistribution({ data }: FormatDistributionProps) {
    const top8 = useMemo(() => data.slice(0, 8), [data]);
    const total = useMemo(() => top8.reduce((sum, d) => sum + d.count, 0), [top8]);

    return (
        <ChartCard title="Distribusi Format" subtitle="Jenis file resource dataset">
            <div className="flex items-center gap-4">
                <div className="h-48 w-48 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={top8}
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={75}
                                paddingAngle={2}
                                dataKey="count"
                                nameKey="format"
                                stroke="none"
                            >
                                {top8.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "var(--tooltip-bg, #fff)",
                                    border: "1px solid var(--tooltip-border, #e2e8f0)",
                                    borderRadius: "12px",
                                    fontSize: "12px",
                                }}
                                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                formatter={(value: any) => {
                                    const v = Number(value);
                                    return [`${v} (${Math.round((v / total) * 100)}%)`];
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-1.5">
                    {top8.map((item, i) => (
                        <div key={item.format} className="flex items-center gap-2 text-xs">
                            <div
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: COLORS[i % COLORS.length] }}
                            />
                            <span className="text-slate-600 dark:text-slate-400 flex-1 truncate">
                                {item.format}
                            </span>
                            <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                                {item.count}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </ChartCard>
    );
}

export default memo(FormatDistribution);
