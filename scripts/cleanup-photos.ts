/**
 * Ręczne sprzątanie osieroconych zdjęć (to samo robi codziennie cron na Vercelu).
 *   npm run cleanup:photos            usuwa
 *   npm run cleanup:photos -- --dry   tylko pokazuje, co by usunął
 */
import { cleanupOrphanPhotos, keepAlive } from '../src/lib/maintenance';
import { adminClient } from './_admin';

const dryRun = process.argv.includes('--dry');
const admin = adminClient();
await keepAlive(admin);
const result = await cleanupOrphanPhotos(admin, { dryRun });
console.log(`Sprawdzono plików: ${result.checked}`);
console.log(`${dryRun ? 'Do usunięcia' : 'Usunięto'}: ${result.removed.length}`);
for (const path of result.removed) console.log(`  ${path}`);
