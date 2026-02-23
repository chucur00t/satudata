"use client";

import {
    LineChart, Line, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import ChartCard from "./ChartCard";
import { useState } from "react";

interface TrendDetailProps {
    monthlyTrend: { month: string; count: number }[];
    orgTrends: { name: string; data: { month: string; count: number }[] }[];
}

const COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#ec4899", "#14b8a6", "#f97316",
];

export default function TrendDetail({ monthlyTrend, orgTrends }: TrendDetailProps) {
    const [selectedOrgs, setSelectedOrgs] = useState<string[]>(
        orgTrends.slice(0, 3).map((o) => o.name)
    );

    const toggleOrg = (name: string) => {
        setSelectedOrgs((prev) =>
            prev.includes(name)
                ? prev.filter((n) => n !== name)
                : [...prev, name]
        );
    };

    // Merge org data into monthly trend format
    const mergedData = monthlyTrend.map((m) => {
        const row: Record<string, number | string> = { month: m.month.slice(5), total: m.count };
        for (const org of orgTrends) {
            if (selectedOrgs.includes(org.name)) {
                const match = org.data.find((d) => d.month === m.month);
                row[org.name] = match?.count || 0;
            }
        }
        return row;
    });

    return (
        <div className="space-y-6">
            {/* Overall Trend */}
            <ChartCard title="Tren Publikasi Dataset" subtitle="Jumlah dataset baru per bulan (12 bulan terakhir)">
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={monthlyTrend.map((d) => ({ ...d, label: d.month.slice(5) }))} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "var(--tooltip-bg, #fff)",
                                    border: "1px solid var(--tooltip-border, #e2e8f0)",
                                    borderRadius: "12px", fontSize: "12px",
                                }}
                                formatter={(v: number | string | undefined) => [v ?? 0, "Dataset"]}
                                labelFormatter={(v) => `Bulan ${v}`}
                            />
                            <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fill="url(#trendGrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            {/* Per-Org Breakdown */}
            <ChartCard title="Breakdown per Organisasi" subtitle="Perbandingan tren antar OPD terpilih">
                {/* Org toggles */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                    {orgTrends.map((org, i) => (
                        <button
                            key={org.name}
                            onClick={() => toggleOrg(org.name)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${selectedOrgs.includes(org.name)
                                ? "text-white shadow-sm"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                }`}
                            style={
                                selectedOrgs.includes(org.name)
                                    ? { backgroundColor: COLORS[i % COLORS.length] }
                                    : undefined
                            }
                        >
                            {org.name.length > 25 ? org.name.slice(0, 23) + "…" : org.name}
                        </button>
                    ))}
                </div>

                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={mergedData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "var(--tooltip-bg, #fff)",
                                    border: "1px solid var(--tooltip-border, #e2e8f0)",
                                    borderRadius: "12px", fontSize: "12px",
                                }}
                            />
                            <Legend wrapperStyle={{ fontSize: "11px" }} />
                            {selectedOrgs.map((name, i) => (
                                <Line
                                    key={name}
                                    type="monotone"
                                    dataKey={name}
                                    stroke={COLORS[orgTrends.findIndex((o) => o.name === name) % COLORS.length]}
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4 }}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
        </div>
    );
}
