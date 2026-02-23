import { Building2, Trophy, AlertTriangle, BarChart3 } from "lucide-react";
import StatCard from "@/components/StatCard";
import OPDDetailChart from "@/components/OPDDetailChart";
import { prisma } from "@/lib/prisma";
import { getOrgDetail, getStaleOrgsCount } from "@/lib/db";

// Force dynamic rendering — database is only available at runtime
export const dynamic = 'force-dynamic';

export default async function OrganisasiPage() {
    const [orgCount, raw, staleOrgs] = await Promise.all([
        prisma.organization.count(),
        getOrgDetail(),
        getStaleOrgsCount(),
    ]);

    const totalOrgs = orgCount;
    const orgData = raw.map((o) => ({
        title: o.title,
        count: o.dataset_count,
        lastUpdate: o.last_update
            ? new Date(o.last_update).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            : "-",
        formats: o.formats,
    }));

    const topOrg = orgData[0];
    const activeOrgs = orgData.filter((o) => o.count > 0).length;

    return (
        <>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    Performa Organisasi
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Ranking dan kontribusi OPD dalam pengelolaan data terbuka
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 stagger-children">
                <StatCard
                    icon={Building2}
                    value={totalOrgs}
                    label="Total Organisasi"
                    iconColor="text-blue-600 dark:text-blue-400"
                    iconBg="bg-blue-50 dark:bg-blue-950"
                />
                <StatCard
                    icon={BarChart3}
                    value={activeOrgs}
                    label="Organisasi Aktif"
                    sublabel="Memiliki ≥1 dataset"
                    iconColor="text-emerald-600 dark:text-emerald-400"
                    iconBg="bg-emerald-50 dark:bg-emerald-950"
                />
                <StatCard
                    icon={Trophy}
                    value={topOrg?.title || "-"}
                    label="Kontributor Teratas"
                    sublabel={topOrg ? `${topOrg.count} dataset` : undefined}
                    iconColor="text-amber-600 dark:text-amber-400"
                    iconBg="bg-amber-50 dark:bg-amber-950"
                />
                <StatCard
                    icon={AlertTriangle}
                    value={staleOrgs}
                    label="Perlu Update"
                    sublabel="Tidak update >3 bulan"
                    iconColor="text-red-600 dark:text-red-400"
                    iconBg="bg-red-50 dark:bg-red-950"
                />
            </div>

            <OPDDetailChart data={orgData} />
        </>
    );
}
