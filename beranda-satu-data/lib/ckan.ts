import type {
    CKANResponse,
    CKANSearchResult,
    CKANDataset,
    CKANOrganization,
    CKANGroup,
    CKANResource,
    CKANTag,
    CKANLicense,
    CKANDatastoreResult,
    CKANStatusInfo,
    SiteStats,
} from "./types";
import {
    getDatasetFromDB,
    getRecentDatasetsFromDB,
    searchDatasetsFromDB,
    getOrganizationsFromDB,
    getOrganizationFromDB,
    getGroupsFromDB,
    getGroupFromDB,
    getSiteStatsFromDB,
    isDbAvailable,
} from "./db";

const BASE_URL = process.env.CKAN_URL;
const API_PATH = "/api/3/action";
const TIMEOUT_MS = 10_000;

// Cache DB availability for 60 seconds to avoid repeated connection checks
let _dbAvailable: boolean | null = null;
let _dbCheckedAt = 0;
const DB_CHECK_INTERVAL = 60_000;

async function checkDbAvailable(): Promise<boolean> {
    const now = Date.now();
    if (_dbAvailable !== null && now - _dbCheckedAt < DB_CHECK_INTERVAL) {
        return _dbAvailable;
    }
    _dbAvailable = await isDbAvailable();
    _dbCheckedAt = now;
    return _dbAvailable;
}

/**
 * Internal fetch wrapper with AbortController timeout and Next.js caching.
 */
async function ckanFetch<T>(
    endpoint: string,
    options?: { revalidate?: number | false }
): Promise<T> {
    const url = `${BASE_URL}${API_PATH}/${endpoint}`;

    const fetchOptions: RequestInit & { next?: { revalidate: number } } = {
        signal: AbortSignal.timeout(TIMEOUT_MS),
    };

    if (options?.revalidate === false) {
        fetchOptions.cache = "no-store";
    } else if (options?.revalidate) {
        fetchOptions.next = { revalidate: options.revalidate };
    }

    try {
        const res = await fetch(url, fetchOptions);

        if (!res.ok) {
            throw new Error(`CKAN API error: ${res.status} ${res.statusText}`);
        }

        const data: CKANResponse<T> = await res.json();

        if (!data.success) {
            throw new Error("CKAN API returned unsuccessful response");
        }

        return data.result;
    } catch (error) {
        if (error instanceof DOMException && error.name === "TimeoutError") {
            throw new Error(
                "Koneksi ke server CKAN timeout. Silakan coba lagi nanti."
            );
        }
        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new Error(
                "Tidak dapat terhubung ke server CKAN. Pastikan server tersedia."
            );
        }
        throw error;
    }
}

// ── Dataset Queries ──────────────────────────────

/**
 * Fetch a single dataset by ID or name.
 * Tries database first, falls back to CKAN API.
 */
export async function getDataset(id: string): Promise<CKANDataset> {
    if (await checkDbAvailable()) {
        try {
            const fromDb = await getDatasetFromDB(id);
            if (fromDb) return fromDb;
        } catch { }
    }
    return ckanFetch<CKANDataset>(
        `package_show?id=${encodeURIComponent(id)}`,
        { revalidate: 300 }
    );
}

/**
 * Fetch recent datasets sorted by creation date.
 * Tries database first, falls back to CKAN API.
 */
export async function getRecentDatasets(
    limit: number = 6
): Promise<CKANDataset[]> {
    if (await checkDbAvailable()) {
        try {
            return await getRecentDatasetsFromDB(limit);
        } catch { }
    }
    const result = await ckanFetch<CKANSearchResult>(
        `package_search?sort=metadata_created+desc&rows=${limit}`,
        { revalidate: 3600 }
    );
    return result.results;
}

/**
 * Search datasets with pagination.
 * Tries database first, falls back to CKAN API.
 */
export async function searchDatasets(
    query: string,
    page: number = 1,
    rows: number = 10,
    filters?: { organization?: string; group?: string; sort?: string }
): Promise<{ datasets: CKANDataset[]; totalCount: number }> {
    if (await checkDbAvailable()) {
        try {
            const fromDb = await searchDatasetsFromDB(query, page, rows, filters);
            if (fromDb) return fromDb;
        } catch { }
    }

    const start = (page - 1) * rows;
    const sort = filters?.sort || "score desc, metadata_modified desc";

    const params = new URLSearchParams();
    params.set("q", query || "");
    params.set("start", String(start));
    params.set("rows", String(rows));
    params.set("sort", sort);

    const fqParts: string[] = [];
    if (filters?.organization) fqParts.push(`organization:${filters.organization}`);
    if (filters?.group) fqParts.push(`groups:${filters.group}`);
    if (fqParts.length > 0) params.set("fq", fqParts.join(" "));

    const result = await ckanFetch<CKANSearchResult>(
        `package_search?${params.toString()}`,
        { revalidate: false }
    );
    return {
        datasets: result.results,
        totalCount: result.count,
    };
}

// ── Organization Queries ─────────────────────────

/**
 * Get all organizations with dataset counts.
 * Tries database first, falls back to CKAN API.
 */
export async function getOrganizations(): Promise<CKANOrganization[]> {
    if (await checkDbAvailable()) {
        try {
            return await getOrganizationsFromDB();
        } catch { }
    }
    return ckanFetch<CKANOrganization[]>(
        "organization_list?all_fields=true&include_dataset_count=true&sort=package_count+desc",
        { revalidate: 3600 }
    );
}

/**
 * Get a single organization by name with datasets.
 * Tries database first, falls back to CKAN API.
 */
export async function getOrganization(name: string): Promise<CKANOrganization> {
    if (await checkDbAvailable()) {
        try {
            const fromDb = await getOrganizationFromDB(name);
            if (fromDb) return fromDb;
        } catch { }
    }
    return ckanFetch<CKANOrganization>(
        `organization_show?id=${encodeURIComponent(name)}&include_datasets=false`,
        { revalidate: 3600 }
    );
}

// ── Group Queries ────────────────────────────────

/**
 * Get all groups/topics with dataset counts.
 * Tries database first, falls back to CKAN API.
 */
export async function getGroups(): Promise<CKANGroup[]> {
    if (await checkDbAvailable()) {
        try {
            return await getGroupsFromDB();
        } catch { }
    }
    return ckanFetch<CKANGroup[]>(
        "group_list?all_fields=true&include_dataset_count=true&sort=package_count+desc",
        { revalidate: 3600 }
    );
}

/**
 * Get a single group by name.
 * Tries database first, falls back to CKAN API.
 */
export async function getGroup(name: string): Promise<CKANGroup> {
    if (await checkDbAvailable()) {
        try {
            const fromDb = await getGroupFromDB(name);
            if (fromDb) return fromDb;
        } catch { }
    }
    return ckanFetch<CKANGroup>(
        `group_show?id=${encodeURIComponent(name)}&include_datasets=false`,
        { revalidate: 3600 }
    );
}

// ── Stats Queries ────────────────────────────────

/**
 * Get site stats (dataset, org, group counts).
 * Single DB check → single DB query → fallback to 3 CKAN API calls.
 * Individual count functions are removed to avoid triple checkDbAvailable().
 */
export async function getSiteStats(): Promise<SiteStats> {
    if (await checkDbAvailable()) {
        try {
            return await getSiteStatsFromDB();
        } catch { }
    }

    // CKAN API fallback — 3 parallel calls
    const [searchResult, orgs, groups] = await Promise.all([
        ckanFetch<CKANSearchResult>("package_search?rows=0", { revalidate: 3600 }),
        ckanFetch<string[]>("organization_list", { revalidate: 3600 }),
        ckanFetch<string[]>("group_list", { revalidate: 3600 }),
    ]);

    return {
        datasetCount: searchResult.count,
        organizationCount: orgs.length,
        groupCount: groups.length,
    };
}

// ── Resource Queries ──────────────────────────────

/**
 * Fetch a single resource by ID.
 * Maps to: resource_show
 */
export async function getResourceInfo(id: string): Promise<CKANResource> {
    return ckanFetch<CKANResource>(
        `resource_show?id=${encodeURIComponent(id)}`,
        { revalidate: 300 }
    );
}

// ── Tag Queries ──────────────────────────────────

/**
 * Fetch all tags from CKAN.
 * Maps to: tag_list
 */
export async function getTagList(options?: {
    allFields?: boolean;
}): Promise<CKANTag[] | string[]> {
    const params = new URLSearchParams();
    if (options?.allFields) params.set("all_fields", "true");
    return ckanFetch<CKANTag[] | string[]>(
        `tag_list?${params.toString()}`,
        { revalidate: 3600 }
    );
}

// ── License Queries ──────────────────────────────

/**
 * Fetch all available licenses.
 * Maps to: license_list
 */
export async function getLicenseList(): Promise<CKANLicense[]> {
    return ckanFetch<CKANLicense[]>(
        "license_list",
        { revalidate: 86400 }
    );
}

// ── Datastore Queries ────────────────────────────

/**
 * Search the datastore for a resource.
 * Maps to: datastore_search
 */
export async function getDatastoreSearch(
    resourceId: string,
    options?: {
        limit?: number;
        offset?: number;
        fields?: string[];
        q?: string;
        sort?: string;
    }
): Promise<CKANDatastoreResult> {
    const params = new URLSearchParams();
    params.set("resource_id", resourceId);
    if (options?.limit) params.set("limit", String(options.limit));
    if (options?.offset) params.set("offset", String(options.offset));
    if (options?.fields) params.set("fields", options.fields.join(","));
    if (options?.q) params.set("q", options.q);
    if (options?.sort) params.set("sort", options.sort);
    return ckanFetch<CKANDatastoreResult>(
        `datastore_search?${params.toString()}`,
        { revalidate: false }
    );
}

// ── Site Info Queries ────────────────────────────

/**
 * Fetch CKAN site status and health info.
 * Maps to: status_show
 */
export async function getStatusInfo(): Promise<CKANStatusInfo> {
    return ckanFetch<CKANStatusInfo>(
        "status_show",
        { revalidate: 3600 }
    );
}

