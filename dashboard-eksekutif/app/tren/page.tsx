import { TrendingUp, TrendingDown, Calendar, BarChart3 } from "lucide-react";
import StatCard from "@/components/StatCard";
import TrendDetail from "@/components/TrendDetail";
import { prisma } from "@/lib/prisma";

// Force dynamic rendering — database is only available at runtime
export const dynamic = 'force-dynamic';

export default async function TrenPage() {
    const now = new Date();
    const monthKeys: string[] = [];
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        monthKeys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }

    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const [datasets, topOrgs] = await Promise.all([
        prisma.dataset.findMany({
            where: { metadataCreated: { gte: twelveMonthsAgo } },
            select: {
                metadataCreated: true,
                organization: { select: { name: true, title: true } },
            },
        }),
        prisma.organization.findMany({
            take: 8,
            orderBy: { datasets: { _count: "desc" } },
            select: { name: true, title: true },
        }),
    ]);

    // Monthly trend
    const monthlyCounts = new Map(monthKeys.map((k) => [k, 0]));
    for (const ds of datasets) {
        const key = `${ds.metadataCreated.getFullYear()}-${String(ds.metadataCreated.getMonth() + 1).padStart(2, "0")}`;
        if (monthlyCounts.has(key)) {
            monthlyCounts.set(key, (monthlyCounts.get(key) || 0) + 1);
        }
    }
    const monthlyTrend = monthKeys.map((month) => ({ month, count: monthlyCounts.get(month) || 0 }));

    // Per-org trend
    const orgTrends = topOrgs.map((org) => {
        const orgMonthly = new Map(monthKeys.map((k) => [k, 0]));
        for (const ds of datasets.filter((d) => d.organization?.name === org.name)) {
            const key = `${ds.metadataCreated.getFullYear()}-${String(ds.metadataCreated.getMonth() + 1).padStart(2, "0")}`;
            if (orgMonthly.has(key)) {
                orgMonthly.set(key, (orgMonthly.get(key) || 0) + 1);
            }
        }
        return { name: org.title, data: monthKeys.map((month) => ({ month, count: orgMonthly.get(month) || 0 })) };
    });

    // Stats
    const thisMonth = monthKeys[monthKeys.length - 1];
    const lastMonth = monthKeys[monthKeys.length - 2];
    const thisMonthCount = monthlyTrend.find((m) => m.month === thisMonth)?.count || 0;
    const lastMonthCount = monthlyTrend.find((m) => m.month === lastMonth)?.count || 0;
    const totalThisYear = monthlyTrend
        .filter((m) => m.month.startsWith(String(now.getFullYear())))
        .reduce((sum, m) => sum + m.count, 0);
    const avgPerMonth = monthlyTrend.length
        ? Math.round(monthlyTrend.reduce((s, m) => s + m.count, 0) / monthlyTrend.length)
        : 0;

    return (
        <>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    Tren Data
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Analisis tren publikasi dan pertumbuhan dataset
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger-children">
                <StatCard
                    icon={TrendingUp}
                    value={thisMonthCount}
                    label="Bulan Ini"
                    sublabel={thisMonth}
                    iconColor="text-blue-600 dark:text-blue-400"
                    iconBg="bg-blue-50 dark:bg-blue-950"
                />
                <StatCard
                    icon={thisMonthCount >= lastMonthCount ? TrendingUp : TrendingDown}
                    value={lastMonthCount}
                    label="Bulan Lalu"
                    sublabel={lastMonth}
                    iconColor="text-emerald-600 dark:text-emerald-400"
                    iconBg="bg-emerald-50 dark:bg-emerald-950"
                />
                <StatCard
                    icon={Calendar}
                    value={totalThisYear}
                    label={`Total Tahun ${now.getFullYear()}`}
                    iconColor="text-amber-600 dark:text-amber-400"
                    iconBg="bg-amber-50 dark:bg-amber-950"
                />
                <StatCard
                    icon={BarChart3}
                    value={avgPerMonth}
                    label="Rata-rata / Bulan"
                    sublabel="12 bulan terakhir"
                    iconColor="text-violet-600 dark:text-violet-400"
                    iconBg="bg-violet-50 dark:bg-violet-950"
                />
            </div>

            <TrendDetail monthlyTrend={monthlyTrend} orgTrends={orgTrends} />
        </>
    );
}
