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

export interface CKANUser {
    id: string;
    name: string;
    fullname: string | null;
    email?: string;
    about: string | null;
    created: string;
    sysadmin: boolean;
    state: string;
    number_created_packages: number;
    display_name: string;
    image_url: string | null;
}

export interface CKANTag {
    id: string;
    name: string;
    display_name: string;
    vocabulary_id: string | null;
}

export interface CKANLicense {
    id: string;
    title: string;
    url: string | null;
    status: string;
    family: string;
    is_generic: boolean;
    is_free: boolean;
    is_okd_compliant: boolean;
    is_osi_compliant: boolean;
    maintainer: string;
    domain_content: boolean;
    domain_data: boolean;
    domain_software: boolean;
}

export interface CKANRevision {
    id: string;
    timestamp: string;
    author: string;
    message: string;
    packages: string[];
    groups: string[];
}

export interface CKANActivity {
    id: string;
    timestamp: string;
    user_id: string;
    object_id: string;
    activity_type: string;
    data: Record<string, unknown>;
}

export interface CKANDatastoreField {
    id: string;
    type: string;
    info?: Record<string, unknown>;
}

export interface CKANDatastoreResult {
    fields: CKANDatastoreField[];
    records: Record<string, unknown>[];
    total: number;
    resource_id: string;
    _links?: {
        start: string;
        next: string;
    };
}

export interface CKANVocabulary {
    id: string;
    name: string;
    tags: CKANTag[];
}

export interface CKANStatusInfo {
    site_title: string;
    site_description: string;
    site_url: string;
    ckan_version: string;
    locale_default: string;
    extensions: string[];
}
