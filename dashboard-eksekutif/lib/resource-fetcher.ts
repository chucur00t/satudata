import { parse } from "csv-parse/sync";
import * as XLSX from "xlsx";

/**
 * Downloads and parses resource files (CSV, JSON, TSV, XLSX, XLS) from CKAN on-demand.
 * Results are cached in memory (LRU, max 50 entries, TTL 1 hour).
 */

const MAX_ROWS = 100;
const DOWNLOAD_TIMEOUT = 10_000;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour
const MAX_CACHE = 50;

interface CachedResource {
    data: Record<string, string>[];
    columns: string[];
    fetchedAt: number;
}

const cache = new Map<string, CachedResource>();

function evictOldest() {
    if (cache.size >= MAX_CACHE) {
        const oldest = cache.keys().next().value;
        if (oldest) cache.delete(oldest);
    }
}

function getCached(url: string): CachedResource | null {
    const entry = cache.get(url);
    if (!entry) return null;
    if (Date.now() - entry.fetchedAt > CACHE_TTL) {
        cache.delete(url);
        return null;
    }
    return entry;
}

/**
 * Generic download with timeout. Pass a parser to extract the desired type.
 */
async function download<T>(url: string, parser: (res: Response) => Promise<T>): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT);

    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: { "User-Agent": "DashboardEksekutif/1.0" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return await parser(res);
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Parse CSV/TSV content into array of objects.
 */
function parseCsv(text: string, delimiter: string = ","): { columns: string[]; rows: Record<string, string>[] } {
    const records = parse(text, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
        delimiter,
        relax_column_count: true,
        cast: false,
    }) as Record<string, string>[];

    const columns = records.length > 0 ? Object.keys(records[0]) : [];
    const rows = records.slice(0, MAX_ROWS);

    return { columns, rows };
}

/**
 * Parse JSON content into array of objects.
 */
function parseJson(text: string): { columns: string[]; rows: Record<string, string>[] } {
    const parsed = JSON.parse(text);

    let items: Record<string, unknown>[];
    if (Array.isArray(parsed)) {
        items = parsed;
    } else if (parsed && typeof parsed === "object") {
        // Try common CKAN datastore patterns
        if (Array.isArray(parsed.records)) items = parsed.records;
        else if (Array.isArray(parsed.result?.records)) items = parsed.result.records;
        else if (Array.isArray(parsed.data)) items = parsed.data;
        else items = [parsed];
    } else {
        return { columns: [], rows: [] };
    }

    const rows = items.slice(0, MAX_ROWS).map((item) => {
        const obj: Record<string, string> = {};
        for (const [k, v] of Object.entries(item)) {
            obj[k] = v === null || v === undefined ? "" : String(v);
        }
        return obj;
    });

    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { columns, rows };
}

/**
 * Parse XLSX/XLS binary content into array of objects.
 */
function parseXlsx(buffer: ArrayBuffer): { columns: string[]; rows: Record<string, string>[] } {
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) return { columns: [], rows: [] };

    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });

    const rows = jsonData.slice(0, MAX_ROWS).map((item) => {
        const obj: Record<string, string> = {};
        for (const [k, v] of Object.entries(item)) {
            obj[k] = v === null || v === undefined ? "" : String(v);
        }
        return obj;
    });

    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { columns, rows };
}

/**
 * Fetch and parse a resource file. Returns parsed data or null on error.
 */
export async function fetchResource(
    url: string,
    format: string
): Promise<{ columns: string[]; rows: Record<string, string>[]; fromCache: boolean } | null> {
    const fmt = format.toUpperCase();
    if (!["CSV", "JSON", "TSV", "XLSX", "XLS"].includes(fmt)) return null;

    // Check cache
    const cached = getCached(url);
    if (cached) {
        return { columns: cached.columns, rows: cached.data, fromCache: true };
    }

    try {
        let result: { columns: string[]; rows: Record<string, string>[] };

        if (fmt === "XLSX" || fmt === "XLS") {
            const buffer = await download(url, (res) => res.arrayBuffer());
            result = parseXlsx(buffer);
        } else {
            const text = await download(url, (res) => res.text());
            if (fmt === "CSV") {
                result = parseCsv(text, ",");
            } else if (fmt === "TSV") {
                result = parseCsv(text, "\t");
            } else {
                result = parseJson(text);
            }
        }

        if (result.rows.length === 0) return null;

        // Cache result
        evictOldest();
        cache.set(url, {
            data: result.rows,
            columns: result.columns,
            fetchedAt: Date.now(),
        });

        return { columns: result.columns, rows: result.rows, fromCache: false };
    } catch (error) {
        console.error(`[resource-fetcher] Failed to fetch ${url}:`, error);
        return null;
    }
}

/**
 * Format parsed resource data into a compact text for Gemini prompt.
 */
export function resourceDataToText(
    datasetTitle: string,
    resourceName: string,
    columns: string[],
    rows: Record<string, string>[],
    totalRowsNote?: string
): string {
    const lines: string[] = [
        `### Dataset: ${datasetTitle}`,
        `Resource: ${resourceName}`,
        `Kolom: ${columns.join(", ")}`,
        `Jumlah baris ditampilkan: ${rows.length}${totalRowsNote ? ` (${totalRowsNote})` : ""}`,
        "",
        // Show as markdown table (truncated)
        `| ${columns.join(" | ")} |`,
        `| ${columns.map(() => "---").join(" | ")} |`,
        ...rows.slice(0, 30).map((row) =>
            `| ${columns.map((c) => (row[c] || "").slice(0, 50)).join(" | ")} |`
        ),
    ];

    if (rows.length > 30) {
        lines.push(`| ... (${rows.length - 30} baris lagi) |`);
    }

    return lines.join("\n");
}
