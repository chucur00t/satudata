import { Database, Building2, Layers, Clock } from "lucide-react";
import StatCard from "@/components/StatCard";
import TrendChart from "@/components/TrendChart";
import FormatDistribution from "@/components/FormatDistribution";
import OPDRanking from "@/components/OPDRanking";
import { getDashboardStats } from "@/lib/db";
import { prisma } from "@/lib/prisma";

// Force dynamic rendering — database is only available at runtime
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [stats, updatedThisWeek] = await Promise.all([
    getDashboardStats(),
    prisma.dataset.count({
      where: {
        metadataModified: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">
          Dashboard Eksekutif
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Ringkasan data terbuka Kalimantan Barat
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger-children">
        <StatCard
          icon={Database}
          value={stats.totalDatasets}
          label="Total Dataset"
          iconColor="text-blue-600 dark:text-blue-400"
          iconBg="bg-blue-50 dark:bg-blue-950"
        />
        <StatCard
          icon={Building2}
          value={stats.totalOrganizations}
          label="Organisasi"
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-50 dark:bg-emerald-950"
        />
        <StatCard
          icon={Layers}
          value={stats.totalGroups}
          label="Topik / Grup"
          iconColor="text-amber-600 dark:text-amber-400"
          iconBg="bg-amber-50 dark:bg-amber-950"
        />
        <StatCard
          icon={Clock}
          value={updatedThisWeek}
          label="Update Minggu Ini"
          iconColor="text-violet-600 dark:text-violet-400"
          iconBg="bg-violet-50 dark:bg-violet-950"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <OPDRanking data={stats.datasetsPerOrg} />
        <FormatDistribution data={stats.formatDistribution} />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <TrendChart data={stats.monthlyTrend} />
        </div>

        {/* Recent Datasets */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-3">
            Dataset Terbaru
          </h3>
          <div className="space-y-3">
            {stats.recentDatasets.slice(0, 5).map((ds, i) => (
              <div
                key={i}
                className="flex items-start gap-3 text-xs"
              >
                <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {i + 1}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-700 dark:text-slate-200 truncate">
                    {ds.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-slate-400 dark:text-slate-500 truncate">
                      {ds.org}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="text-slate-400 dark:text-slate-500 shrink-0">
                      {ds.date}
                    </span>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0">
                  {ds.format}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Tags */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-3">
          Tag Terpopuler
        </h3>
        <div className="flex flex-wrap gap-2">
          {stats.topTags.map((tag) => (
            <div
              key={tag.name}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs"
            >
              <span className="text-slate-600 dark:text-slate-300">
                {tag.name}
              </span>
              <span className="text-slate-400 dark:text-slate-500 font-medium tabular-nums">
                {tag.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
