import type {
    CKANDataset,
    CKANOrganization,
    CKANGroup,
    CKANResource,
    CKANTag,
    CKANLicense,
    CKANActivity,
    CKANDatastoreResult,
    CKANStatusInfo,
    CKANResponse,
    CKANSearchResult,
} from "./types";

const BASE_URL = process.env.CKAN_URL || "https://data.kalbarprov.go.id";
const API_PATH = "/api/3/action";
const PAGE_SIZE = 200;

/**
 * Fetch JSON from the CKAN API.
 */
async function ckanGet<T>(endpoint: string): Promise<T> {
    const url = `${BASE_URL}${API_PATH}/${endpoint}`;
    const res = await fetch(url, {
        headers: { "User-Agent": "SatuData-Dashboard/1.0" },
        signal: AbortSignal.timeout(30000),
    });

    if (!res.ok) {
        throw new Error(`CKAN API error: ${res.status} ${res.statusText} — ${url}`);
    }

    const data = (await res.json()) as CKANResponse<T>;
    if (!data.success) {
        throw new Error(`CKAN error: ${JSON.stringify(data)}`);
    }

    return data.result;
}

// ── Dataset Endpoints ────────────────────────────

/**
 * Fetch a single dataset by ID or name.
 * Maps to: package_show
 */
export async function getDataset(id: string): Promise<CKANDataset> {
    return ckanGet<CKANDataset>(`package_show?id=${encodeURIComponent(id)}`);
}

/**
 * Fetch all datasets from CKAN using paginated package_search.
 * Maps to: package_search (paginated)
 */
export async function getAllDatasets(): Promise<CKANDataset[]> {
    const first = await ckanGet<CKANSearchResult>("package_search?rows=0");
    const total = first.count;
    const pages = Math.ceil(total / PAGE_SIZE);

    const all: CKANDataset[] = [];
    for (let i = 0; i < pages; i++) {
        const start = i * PAGE_SIZE;
        const result = await ckanGet<CKANSearchResult>(
            `package_search?rows=${PAGE_SIZE}&start=${start}&sort=metadata_modified+desc`
        );
        all.push(...result.results);
    }

    return all;
}

/**
 * Search datasets with full filter, sort, and pagination support.
 * Maps to: package_search
 */
export async function searchDatasets(
    query: string = "*:*",
    options?: {
        rows?: number;
        start?: number;
        sort?: string;
        fq?: string;
        organization?: string;
        group?: string;
        includePrivate?: boolean;
        includeDrafts?: boolean;
    }
): Promise<{ datasets: CKANDataset[]; totalCount: number }> {
    const params = new URLSearchParams();
    params.set("q", query);
    params.set("rows", String(options?.rows ?? 10));
    params.set("start", String(options?.start ?? 0));
    if (options?.sort) params.set("sort", options.sort);

    const fqParts: string[] = [];
    if (options?.fq) fqParts.push(options.fq);
    if (options?.organization) fqParts.push(`organization:${options.organization}`);
    if (options?.group) fqParts.push(`groups:${options.group}`);
    if (fqParts.length > 0) params.set("fq", fqParts.join(" "));

    if (options?.includePrivate) params.set("include_private", "true");
    if (options?.includeDrafts) params.set("include_drafts", "true");

    const result = await ckanGet<CKANSearchResult>(`package_search?${params.toString()}`);
    return { datasets: result.results, totalCount: result.count };
}

// ── Organization Endpoints ───────────────────────

/**
 * Fetch all organizations from CKAN.
 * Maps to: organization_list
 */
export async function getOrganizations(): Promise<CKANOrganization[]> {
    return ckanGet<CKANOrganization[]>(
        "organization_list?all_fields=true&include_dataset_count=true"
    );
}

/**
 * Fetch a single organization by ID or name.
 * Maps to: organization_show
 */
export async function getOrganization(id: string): Promise<CKANOrganization> {
    return ckanGet<CKANOrganization>(
        `organization_show?id=${encodeURIComponent(id)}&include_datasets=false`
    );
}

/**
 * Fetch organization activity list.
 * Maps to: organization_activity_list
 */
export async function getOrganizationActivity(
    id: string,
    options?: { offset?: number; limit?: number }
): Promise<CKANActivity[]> {
    const params = new URLSearchParams();
    params.set("id", id);
    if (options?.offset) params.set("offset", String(options.offset));
    if (options?.limit) params.set("limit", String(options.limit));
    return ckanGet<CKANActivity[]>(`organization_activity_list?${params.toString()}`);
}

// ── Group Endpoints ──────────────────────────────

/**
 * Fetch all groups from CKAN.
 * Maps to: group_list
 */
export async function getGroups(): Promise<CKANGroup[]> {
    return ckanGet<CKANGroup[]>(
        "group_list?all_fields=true&include_dataset_count=true"
    );
}

/**
 * Fetch a single group by ID or name.
 * Maps to: group_show
 */
export async function getGroup(id: string): Promise<CKANGroup> {
    return ckanGet<CKANGroup>(
        `group_show?id=${encodeURIComponent(id)}&include_datasets=false`
    );
}

// ── Resource Endpoints ───────────────────────────

/**
 * Fetch a single resource by ID.
 * Maps to: resource_show
 */
export async function getResource(id: string): Promise<CKANResource> {
    return ckanGet<CKANResource>(`resource_show?id=${encodeURIComponent(id)}`);
}

// ── Tag Endpoints ────────────────────────────────

/**
 * Fetch all tags from CKAN.
 * Maps to: tag_list
 */
export async function getTagList(options?: {
    allFields?: boolean;
    vocabularyId?: string;
}): Promise<CKANTag[] | string[]> {
    const params = new URLSearchParams();
    if (options?.allFields) params.set("all_fields", "true");
    if (options?.vocabularyId) params.set("vocabulary_id", options.vocabularyId);
    return ckanGet<CKANTag[] | string[]>(`tag_list?${params.toString()}`);
}

// ── License Endpoints ────────────────────────────

/**
 * Fetch all available licenses.
 * Maps to: license_list
 */
export async function getLicenseList(): Promise<CKANLicense[]> {
    return ckanGet<CKANLicense[]>("license_list");
}

// ── Datastore Endpoints ──────────────────────────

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
        filters?: Record<string, string>;
        q?: string;
        sort?: string;
    }
): Promise<CKANDatastoreResult> {
    const params = new URLSearchParams();
    params.set("resource_id", resourceId);
    if (options?.limit) params.set("limit", String(options.limit));
    if (options?.offset) params.set("offset", String(options.offset));
    if (options?.fields) params.set("fields", options.fields.join(","));
    if (options?.filters) params.set("filters", JSON.stringify(options.filters));
    if (options?.q) params.set("q", options.q);
    if (options?.sort) params.set("sort", options.sort);
    return ckanGet<CKANDatastoreResult>(`datastore_search?${params.toString()}`);
}

// ── Activity Endpoints ───────────────────────────

/**
 * Fetch activity list for a dataset.
 * Maps to: package_activity_list
 */
export async function getPackageActivity(
    id: string,
    options?: { offset?: number; limit?: number }
): Promise<CKANActivity[]> {
    const params = new URLSearchParams();
    params.set("id", id);
    if (options?.offset) params.set("offset", String(options.offset));
    if (options?.limit) params.set("limit", String(options.limit));
    return ckanGet<CKANActivity[]>(`package_activity_list?${params.toString()}`);
}

/**
 * Fetch recently changed packages activity list.
 * Maps to: recently_changed_packages_activity_list
 */
export async function getRecentActivity(
    options?: { offset?: number; limit?: number }
): Promise<CKANActivity[]> {
    const params = new URLSearchParams();
    if (options?.offset) params.set("offset", String(options.offset));
    if (options?.limit) params.set("limit", String(options.limit));
    return ckanGet<CKANActivity[]>(`recently_changed_packages_activity_list?${params.toString()}`);
}

// ── Site Info Endpoints ──────────────────────────

/**
 * Fetch CKAN site status and health info.
 * Maps to: status_show
 */
export async function getStatusInfo(): Promise<CKANStatusInfo> {
    return ckanGet<CKANStatusInfo>("status_show");
}
