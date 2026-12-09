/**
 * Prace porządkowe uruchamiane raz dziennie (cron Vercela) albo ręcznie (`npm run cleanup:photos`).
 * Bez importów z astro:*, żeby działało też w skryptach (scripts/).
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export const PHOTOS_BUCKET = 'cat-photos';
const ORPHAN_MIN_AGE_HOURS = 24;

/** Lekkie zapytanie: darmowy Supabase usypia projekt po tygodniu bez ruchu. */
export async function keepAlive(admin: SupabaseClient): Promise<void> {
  const { error } = await admin.from('site_content').select('key').limit(1);
  if (error) throw new Error(`keepalive: ${error.message}`);
}

/** cats/{catId}/{photoId}_sm.webp → photoId */
export function photoIdFromFileName(name: string): string {
  return name.split(/[._]/)[0];
}

export interface CleanupResult {
  checked: number;
  removed: string[];
}

/**
 * Usuwa pliki zdjęć bez wiersza w cat_photos, starsze niż 24 h:
 * zdjęcia wysłane do niezapisanego formularza, pozostałości po trwale usuniętych kotach.
 * Wymaga klienta z kluczem secret (omija RLS).
 */
export async function cleanupOrphanPhotos(admin: SupabaseClient, { dryRun = false } = {}): Promise<CleanupResult> {
  const storage = admin.storage.from(PHOTOS_BUCKET);

  const { data: rows, error: rowsError } = await admin.from('cat_photos').select('id');
  if (rowsError) throw new Error(`cat_photos: ${rowsError.message}`);
  const known = new Set(rows.map((row) => row.id as string));

  const { data: folders, error: foldersError } = await storage.list('cats', { limit: 10000 });
  if (foldersError) throw new Error(`storage: ${foldersError.message}`);

  const cutoff = Date.now() - ORPHAN_MIN_AGE_HOURS * 3_600_000;
  const orphans: string[] = [];
  let checked = 0;

  for (const folder of folders) {
    if (folder.id) continue; // plik na złym poziomie: pomijamy, nie ruszamy
    const prefix = `cats/${folder.name}`;
    const { data: files, error } = await storage.list(prefix, { limit: 10000 });
    if (error) throw new Error(`storage ${prefix}: ${error.message}`);
    for (const file of files) {
      if (!file.id) continue;
      checked += 1;
      const created = new Date(file.created_at ?? Date.now()).getTime();
      if (!known.has(photoIdFromFileName(file.name)) && created < cutoff) {
        orphans.push(`${prefix}/${file.name}`);
      }
    }
  }

  if (!dryRun) {
    for (let i = 0; i < orphans.length; i += 100) {
      const { error } = await storage.remove(orphans.slice(i, i + 100));
      if (error) throw new Error(`storage remove: ${error.message}`);
    }
  }
  return { checked, removed: orphans };
}
