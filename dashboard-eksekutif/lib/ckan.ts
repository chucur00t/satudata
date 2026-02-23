import type {
    CKANResponse,
    CKANSearchResult,
    CKANDataset,
    CKANOrganization,
    CKANGroup,
} from "./types";

const BASE_URL = process.env.CKAN_URL || "https://data.kalbarprov.go.id";
const API_PATH = "/api/3/action";

/**
 * Internal fetch wrapper with force-cache + revalidation.
 * Data diperbarui otomatis setiap `revalidateSeconds` detik.
 */
async function ckanFetch<T>(
    endpoint: string,
    revalidateSeconds: number = 3600
): Promise<T> {
    const url = `${BASE_URL}${API_PATH}/${endpoint}`;

    const res = await fetch(url, {
        cache: "force-cache",
        next: { revalidate: revalidateSeconds },
        signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
        throw new Error(`CKAN API error: ${res.status} ${res.statusText}`);
    }

    const data: CKANResponse<T> = await res.json();

    if (!data.success) {
        throw new Error("CKAN API returned unsuccessful response");
    }

    return data.result;
}

// ── Dataset ──────────────────────────────────────

export async function getDataset(id: string): Promise<CKANDataset> {
    return ckanFetch<CKANDataset>(
        `package_show?id=${encodeURIComponent(id)}`,
        300
    );
}

export async function getRecentDatasets(
    limit: number = 10
): Promise<CKANDataset[]> {
    const result = await ckanFetch<CKANSearchResult>(
        `package_search?sort=metadata_created+desc&rows=${limit}`
    );
    return result.results;
}

export async function getAllDatasets(): Promise<CKANDataset[]> {
    // First, get total count
    const countResult = await ckanFetch<CKANSearchResult>(
        "package_search?rows=0"
    );
    const total = countResult.count;

    // Fetch in pages of 200 to stay under 2MB cache limit per request
    const PAGE_SIZE = 200;
    const pages = Math.ceil(total / PAGE_SIZE);
    const allDatasets: CKANDataset[] = [];

    for (let i = 0; i < pages; i++) {
        const start = i * PAGE_SIZE;
        const url = `${BASE_URL}${API_PATH}/package_search?rows=${PAGE_SIZE}&start=${start}&sort=metadata_modified+desc`;
        const res = await fetch(url, {
            cache: "force-cache",
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(30_000),
        });

        if (!res.ok) {
            throw new Error(`CKAN API error: ${res.status} ${res.statusText}`);
        }

        const data: CKANResponse<CKANSearchResult> = await res.json();
        if (!data.success) {
            throw new Error("CKAN API returned unsuccessful response");
        }

        allDatasets.push(...data.result.results);
    }

    return allDatasets;
}

export async function searchDatasets(
    query: string,
    page: number = 1,
    rows: number = 20,
    filters?: { organization?: string; group?: string; sort?: string }
): Promise<{ datasets: CKANDataset[]; totalCount: number }> {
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
        1800
    );
    return { datasets: result.results, totalCount: result.count };
}

// ── Organizations ────────────────────────────────

export async function getOrganizations(): Promise<CKANOrganization[]> {
    return ckanFetch<CKANOrganization[]>(
        "organization_list?all_fields=true&include_dataset_count=true&sort=package_count+desc"
    );
}

export async function getOrganization(name: string): Promise<CKANOrganization> {
    return ckanFetch<CKANOrganization>(
        `organization_show?id=${encodeURIComponent(name)}&include_datasets=false`
    );
}

// ── Groups ───────────────────────────────────────

export async function getGroups(): Promise<CKANGroup[]> {
    return ckanFetch<CKANGroup[]>(
        "group_list?all_fields=true&include_dataset_count=true&sort=package_count+desc"
    );
}

// ── Stats ────────────────────────────────────────

export async function getDatasetCount(): Promise<number> {
    const result = await ckanFetch<CKANSearchResult>("package_search?rows=0");
    return result.count;
}

export async function getOrganizationCount(): Promise<number> {
    const result = await ckanFetch<string[]>("organization_list");
    return result.length;
}

export async function getGroupCount(): Promise<number> {
    const result = await ckanFetch<string[]>("group_list");
    return result.length;
}
