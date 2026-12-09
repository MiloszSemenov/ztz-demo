/**
 * Ścieżki i adresy zdjęć kotów w Supabase Storage (bucket cat-photos).
 *
 * Każde zdjęcie to trzy pliki o wspólnym identyfikatorze:
 *   cats/{catId}/{photoId}.webp|jpg     duże (dłuższy bok do 1600 px), w bazie jako storage_path
 *   cats/{catId}/{photoId}_sm.webp|jpg  miniatura (dłuższy bok do 800 px)
 *   cats/{catId}/{photoId}_og.jpg       podgląd linku na Facebooku (szerokość 1200 px, zawsze JPEG)
 * Bez importów z astro:*, bo używane też w przeglądarce.
 */

export const PHOTOS_BUCKET = 'cat-photos';

export type PhotoExt = 'webp' | 'jpg';

export interface PhotoVariants {
  full: string;
  sm: string;
  og: string;
}

export function photoPaths(catId: string, photoId: string, ext: PhotoExt): PhotoVariants {
  const base = `cats/${catId}/${photoId}`;
  return { full: `${base}.${ext}`, sm: `${base}_sm.${ext}`, og: `${base}_og.jpg` };
}

/** Z storage_path (duże zdjęcie) wylicza ścieżki wszystkich wariantów. */
export function variantsOf(storagePath: string): PhotoVariants {
  const match = storagePath.match(/^(.*)\.(webp|jpg)$/);
  if (!match) return { full: storagePath, sm: storagePath, og: storagePath };
  const [, base, ext] = match;
  return { full: storagePath, sm: `${base}_sm.${ext}`, og: `${base}_og.jpg` };
}

/** Publiczny adres pliku: {bazowy}/{ścieżka}. Bazowy z serwera: storagePublicBase(). */
export function publicUrl(base: string, path: string): string {
  return `${base}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
