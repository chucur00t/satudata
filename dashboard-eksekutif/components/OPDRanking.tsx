"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import ChartCard from "./ChartCard";

interface OPDRankingProps {
    data: { name: string; title: string; count: number }[];
}

export default function OPDRanking({ data }: OPDRankingProps) {
    const top10 = data.slice(0, 10).map((d) => ({
        ...d,
        shortTitle: d.title.length > 30 ? d.title.slice(0, 28) + "…" : d.title,
    }));

    return (
        <ChartCard title="Top 10 Organisasi" subtitle="Jumlah dataset per OPD">
            <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={top10}
                        layout="vertical"
                        margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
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
                            dataKey="shortTitle"
                            width={160}
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "var(--tooltip-bg, #fff)",
                                border: "1px solid var(--tooltip-border, #e2e8f0)",
                                borderRadius: "12px",
                                fontSize: "12px",
                            }}
                            formatter={(value: number | undefined) => [value ?? 0, "Dataset"]}
                            labelFormatter={(label) => {
                                const item = top10.find((d) => d.shortTitle === label);
                                return item?.title || label;
                            }}
                        />
                        <Bar
                            dataKey="count"
                            fill="#3b82f6"
                            radius={[0, 6, 6, 0]}
                            barSize={20}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </ChartCard>
    );
}
