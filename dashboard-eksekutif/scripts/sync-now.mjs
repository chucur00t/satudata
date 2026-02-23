import { syncCKANToDatabase } from "../lib/sync";

console.log("🔄 Starting CKAN → PostgreSQL sync...\n");
const start = Date.now();

try {
    const result = await syncCKANToDatabase();
    const secs = Math.round((Date.now() - start) / 1000);
    console.log(`✅ Sync completed in ${Math.floor(secs / 60)}m ${secs % 60}s`);
    console.log(`   Datasets:      ${result.datasetsTotal} (new: ${result.datasetsNew}, updated: ${result.datasetsUpdated})`);
    console.log(`   Organizations: ${result.organizationsTotal}`);
    console.log(`   Groups:        ${result.groupsTotal}`);
} catch (err) {
    console.error("❌ Sync failed:", err instanceof Error ? err.message : err);
    process.exit(1);
}
