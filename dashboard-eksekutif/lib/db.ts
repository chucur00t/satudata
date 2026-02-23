import { prisma } from "./prisma";
import type { AggregatedStats } from "./types";

// ── In-Memory Cache ──────────────────────────────

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const statsCache: { entry: CacheEntry<AggregatedStats> | null } = { entry: null };

function getCached<T>(entry: CacheEntry<T> | null): T | null {
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL) return null;
    return entry.data;
}

// ── Dashboard Stats (cached) ─────────────────────

export async function getDashboardStats(): Promise<AggregatedStats> {
    const cached = getCached(statsCache.entry);
    if (cached) return cached;

    const [
        totalDatasets,
        totalOrganizations,
        totalGroups,
        datasetsPerOrg,
        formatDistribution,
        monthlyTrend,
        recentDatasets,
        topTags,
    ] = await Promise.all([
        prisma.dataset.count(),
        prisma.organization.count(),
        prisma.group.count(),
        getOrgRanking(),
        getFormatDistribution(),
        getMonthlyTrend(),
        getRecentDatasets(),
        getTopTags(),
    ]);

    const stats: AggregatedStats = {
        totalDatasets,
        totalOrganizations,
        totalGroups,
        datasetsPerOrg,
        formatDistribution,
        monthlyTrend,
        recentDatasets,
        topTags,
    };

    statsCache.entry = { data: stats, timestamp: Date.now() };
    return stats;
}

// ── Organization Ranking (top 10 only) ───────────

async function getOrgRanking() {
    const orgs = await prisma.organization.findMany({
        select: {
            name: true,
            title: true,
            _count: { select: { datasets: true } },
        },
        orderBy: { datasets: { _count: "desc" } },
        take: 10,
    });

    return orgs.map((o) => ({
        name: o.name,
        title: o.title,
        count: o._count.datasets,
    }));
}

// ── Format Distribution ──────────────────────────

async function getFormatDistribution() {
    const formats = await prisma.resource.groupBy({
        by: ["format"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 20,
    });

    return formats.map((f) => ({
        format: f.format || "UNKNOWN",
        count: f._count.id,
    }));
}

// ── Monthly Trend (SQL GROUP BY) ─────────────────

async function getMonthlyTrend() {
    const now = new Date();
    const twelveMonthsAgo = new Date(
        now.getFullYear(),
        now.getMonth() - 11,
        1
    );

    // Use raw SQL GROUP BY instead of loading all rows
    const results = await prisma.$queryRawUnsafe<
        { month: string; count: bigint }[]
    >(
        `SELECT TO_CHAR("metadata_created", 'YYYY-MM') as month, COUNT(*) as count
         FROM datasets
         WHERE "metadata_created" >= $1
         GROUP BY TO_CHAR("metadata_created", 'YYYY-MM')
         ORDER BY month ASC`,
        twelveMonthsAgo
    );

    // Build 12-month buckets and fill with results
    const monthCounts = new Map<string, number>();
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        monthCounts.set(key, 0);
    }

    for (const r of results) {
        if (monthCounts.has(r.month)) {
            monthCounts.set(r.month, Number(r.count));
        }
    }

    return Array.from(monthCounts.entries()).map(([month, count]) => ({
        month,
        count,
    }));
}

// ── Recent Datasets ──────────────────────────────

async function getRecentDatasets() {
    const datasets = await prisma.dataset.findMany({
        take: 10,
        orderBy: { metadataCreated: "desc" },
        select: {
            title: true,
            metadataCreated: true,
            organization: { select: { title: true } },
            resources: { take: 1, select: { format: true } },
        },
    });

    return datasets.map((ds) => ({
        title: ds.title,
        org: ds.organization?.title || "-",
        format: ds.resources[0]?.format?.toUpperCase() || "-",
        date: ds.metadataCreated.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }),
    }));
}

// ── Top Tags ─────────────────────────────────────

async function getTopTags() {
    const tags = await prisma.tag.findMany({
        select: {
            name: true,
            _count: { select: { datasets: true } },
        },
        orderBy: { datasets: { _count: "desc" } },
        take: 15,
    });

    return tags.map((t) => ({
        name: t.name,
        count: t._count.datasets,
    }));
}

// ── Dataset List — Paginated ─────────────────────

export async function getDatasetListPaginated(options: {
    page?: number;
    perPage?: number;
    search?: string;
    org?: string;
    format?: string;
}) {
    const page = Math.max(1, options.page || 1);
    const perPage = Math.min(50, Math.max(1, options.perPage || 15));
    const skip = (page - 1) * perPage;

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};
    const andConditions = [];

    if (options.search) {
        andConditions.push({
            OR: [
                { title: { contains: options.search, mode: "insensitive" as const } },
                { notes: { contains: options.search, mode: "insensitive" as const } },
            ],
        });
    }
    if (options.org) {
        andConditions.push({ organization: { name: options.org } });
    }
    if (options.format) {
        andConditions.push({
            resources: { some: { format: { equals: options.format, mode: "insensitive" as const } } },
        });
    }
    if (andConditions.length > 0) {
        where.AND = andConditions;
    }

    const [datasets, totalCount] = await Promise.all([
        prisma.dataset.findMany({
            where,
            skip,
            take: perPage,
            orderBy: { metadataModified: "desc" },
            select: {
                id: true,
                name: true,
                title: true,
                notes: true,
                metadataCreated: true,
                metadataModified: true,
                numResources: true,
                numTags: true,
                organization: { select: { name: true, title: true } },
                resources: { select: { format: true } },
                tags: { select: { tag: { select: { name: true } } } },
            },
        }),
        prisma.dataset.count({ where }),
    ]);

    return {
        datasets: datasets.map((ds) => ({
            id: ds.id,
            name: ds.name,
            title: ds.title,
            notes: ds.notes,
            metadata_created: ds.metadataCreated.toISOString(),
            metadata_modified: ds.metadataModified.toISOString(),
            num_resources: ds.numResources,
            num_tags: ds.numTags,
            organization: ds.organization
                ? { name: ds.organization.name, title: ds.organization.title }
                : null,
            resources: ds.resources.map((r) => ({
                format: r.format,
            })),
            tags: ds.tags.map((t) => ({ name: t.tag.name })),
        })),
        totalCount,
        page,
        perPage,
        totalPages: Math.ceil(totalCount / perPage),
    };
}

// ── Org Detail (optimized with SQL) ──────────────

export async function getOrgDetail() {
    const orgs = await prisma.$queryRawUnsafe<
        {
            name: string;
            title: string;
            dataset_count: bigint;
            last_update: Date | null;
            formats: string | null;
        }[]
    >(
        `SELECT
            o.name,
            o.title,
            COUNT(DISTINCT d.id) as dataset_count,
            MAX(d.metadata_modified) as last_update,
            STRING_AGG(DISTINCT UPPER(r.format), ',' ORDER BY UPPER(r.format)) as formats
        FROM organizations o
        LEFT JOIN datasets d ON d.organization_id = o.id
        LEFT JOIN resources r ON r.dataset_id = d.id
        GROUP BY o.id, o.name, o.title
        ORDER BY dataset_count DESC`
    );

    return orgs.map((org) => ({
        name: org.name,
        title: org.title,
        dataset_count: Number(org.dataset_count),
        formats: org.formats ? org.formats.split(",").filter(Boolean) : [],
        last_update: org.last_update?.toISOString() || null,
    }));
}

// ── Stale Orgs Count (optimized) ─────────────────

export async function getStaleOrgsCount(): Promise<number> {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const result = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
        `SELECT COUNT(*) as count FROM organizations o
         WHERE NOT EXISTS (
             SELECT 1 FROM datasets d
             WHERE d.organization_id = o.id
             AND d.metadata_modified >= $1
         )`,
        threeMonthsAgo
    );

    return Number(result[0]?.count || 0);
}

// ── Sync Status ──────────────────────────────────

export async function getSyncStatus() {
    const lastSync = await prisma.syncLog.findFirst({
        orderBy: { startedAt: "desc" },
    });

    return lastSync;
}

// ── Data Hash (for insight staleness) ────────────

export async function getDataHash(): Promise<string> {
    const result = await prisma.$queryRaw<
        { count: bigint; last_modified: Date | null }[]
    >`SELECT COUNT(*) as count, MAX(metadata_modified) as last_modified FROM datasets`;

    const row = result[0];
    return `${row.count}-${row.last_modified?.toISOString() || "none"}`;
}

