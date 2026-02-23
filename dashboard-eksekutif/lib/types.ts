export interface CKANResource {
    id: string;
    name: string;
    format: string;
    url: string;
    description: string | null;
    created: string;
    last_modified: string | null;
    size: number | null;
    mimetype: string | null;
}

export interface CKANOrganization {
    id: string;
    name: string;
    title: string;
    description: string;
    image_url: string | null;
    package_count?: number;
    created?: string;
}

export interface CKANGroup {
    id: string;
    name: string;
    title: string;
    description: string;
    image_display_url: string | null;
    package_count?: number;
}

export interface CKANDataset {
    id: string;
    name: string;
    title: string;
    notes: string | null;
    url: string | null;
    metadata_created: string;
    metadata_modified: string;
    organization: CKANOrganization | null;
    resources: CKANResource[];
    num_resources: number;
    num_tags: number;
    tags: { name: string }[];
    groups: CKANGroup[];
    license_title?: string | null;
    author?: string | null;
    author_email?: string | null;
}

export interface CKANSearchResult {
    count: number;
    results: CKANDataset[];
}

export interface CKANResponse<T> {
    success: boolean;
    result: T;
}

export interface SiteStats {
    datasetCount: number;
    organizationCount: number;
    groupCount: number;
}

export interface AggregatedStats {
    totalDatasets: number;
    totalOrganizations: number;
    totalGroups: number;
    datasetsPerOrg: { name: string; title: string; count: number }[];
    formatDistribution: { format: string; count: number }[];
    monthlyTrend: { month: string; count: number }[];
    recentDatasets: { title: string; org: string; format: string; date: string }[];
    topTags: { name: string; count: number }[];
}
