/**
 * Warstwa dostępu do danych o kotach dla stron publicznych.
 *
 * Strony importują WYŁĄCZNIE stąd. Zapytania idą klientem anonimowym, więc RLS
 * pokazuje tylko koty niezarchiwizowane i ich zdjęcia.
 */
import { publicUrl, variantsOf } from './photos';
import type { Sex, Status, TestResult, YesNo } from './cat-common';
import { isLongWaiting } from './format';
import { storagePublicBase } from './supabase/config';
import { getPublicSupabase } from './supabase/public';
import type { Cat, CatPhoto } from './types';

/** Kolumny czytane przez stronę publiczną (bez pól technicznych). */
const CAT_COLUMNS = `
  id, slug, name, sex, birth_date, birth_date_approx, color, status,
  description_short, description, intake_date,
  vaccinated, chipped, neutered, dewormed, fiv, felv,
  good_with_kids, good_with_dogs, good_with_cats,
  traits, preferred_home, special_needs, featured,
  cat_photos (id, storage_path, position, width, height)
`;

interface PhotoRow {
  id: string;
  storage_path: string;
  position: number;
  width: number;
  height: number;
}

interface CatRow {
  id: string;
  slug: string;
  name: string;
  sex: Sex;
  birth_date: string | null;
  birth_date_approx: boolean;
  color: string | null;
  status: Status;
  description_short: string | null;
  description: string | null;
  intake_date: string;
  vaccinated: boolean;
  chipped: boolean;
  neutered: boolean;
  dewormed: boolean;
  fiv: TestResult;
  felv: TestResult;
  good_with_kids: YesNo;
  good_with_dogs: YesNo;
  good_with_cats: YesNo;
  traits: string[] | null;
  preferred_home: string[] | null;
  special_needs: string | null;
  featured: boolean;
  cat_photos: PhotoRow[] | null;
}

/** Rozmiary wersji zdjęcia: tak samo liczy panel przy wysyłce (src/lib/panel/image.ts). */
const FULL_MAX = 1600;
const SM_MAX = 800;
const OG_WIDTH = 1200;

/**
 * Wymiary _og.jpg: szerokość 1200 px i proporcje dużego zdjęcia. Gdy duże zdjęcie
 * nie było zmniejszane i ma mniej niż 1200 px szerokości, podgląd ma jego rozmiar.
 */
function ogSize(width: number, height: number): { width: number; height: number } {
  const wasResized = Math.max(width, height) >= FULL_MAX;
  const ogWidth = wasResized ? OG_WIDTH : Math.min(OG_WIDTH, width);
  return { width: ogWidth, height: Math.round((ogWidth * height) / width) };
}

function toPhoto(row: PhotoRow, name: string, base: string): CatPhoto {
  const paths = variantsOf(row.storage_path);
  const scale = Math.min(1, SM_MAX / Math.max(row.width, row.height));
  const og = ogSize(row.width, row.height);
  return {
    id: row.id,
    src: publicUrl(base, paths.full),
    srcSm: publicUrl(base, paths.sm),
    og: publicUrl(base, paths.og),
    ogWidth: og.width,
    ogHeight: og.height,
    width: row.width,
    height: row.height,
    widthSm: Math.round(row.width * scale),
    alt: name,
  };
}

function toCat(row: CatRow, base: string): Cat {
  const photos = [...(row.cat_photos ?? [])].sort((a, b) => a.position - b.position);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sex: row.sex,
    birthDate: row.birth_date,
    birthDateApprox: row.birth_date_approx,
    color: row.color,
    status: row.status,
    intakeDate: row.intake_date,
    health: {
      vaccinated: row.vaccinated,
      chipped: row.chipped,
      neutered: row.neutered,
      dewormed: row.dewormed,
      fiv: row.fiv,
      felv: row.felv,
    },
    goodWith: { kids: row.good_with_kids, dogs: row.good_with_dogs, cats: row.good_with_cats },
    traits: row.traits ?? [],
    preferredHome: row.preferred_home ?? [],
    shortDescription: row.description_short?.trim() ?? '',
    description: row.description ?? '',
    specialNeeds: row.special_needs?.trim() || null,
    featured: row.featured,
    photos: photos.map((photo) => toPhoto(photo, row.name, base)),
  };
}

function catsQuery() {
  return getPublicSupabase()
    .from('cats')
    .select(CAT_COLUMNS)
    .is('archived_at', null)
    .order('position', { referencedTable: 'cat_photos' });
}

async function loadAllCats(): Promise<Cat[]> {
  const { data, error } = await catsQuery();
  if (error) throw new Error(`Nie udało się pobrać listy kotów: ${error.message}`);
  const base = storagePublicBase();
  return (data as unknown as CatRow[]).map((row) => toCat(row, base));
}

const STATUS_ORDER: Record<Status, number> = {
  do_adopcji: 0,
  zarezerwowany: 1,
  adoptowany: 2,
};

const hasPhoto = (cat: Cat) => cat.photos.length > 0;

/**
 * Kolejność listy: status (do adopcji → zarezerwowane → adoptowane),
 * koty bez zdjęcia zawsze na końcu swojej grupy, dalej najdłużej czekające pierwsze.
 */
function compareCats(a: Cat, b: Cat): number {
  return (
    STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
    Number(hasPhoto(b)) - Number(hasPhoto(a)) ||
    a.intakeDate.localeCompare(b.intakeDate) ||
    a.name.localeCompare(b.name, 'pl')
  );
}

export interface GetCatsOptions {
  /** Domyślnie wszystkie, łącznie z adoptowanymi. */
  status?: Status | Status[];
  limit?: number;
}

export async function getCats(options: GetCatsOptions = {}): Promise<Cat[]> {
  const all = await loadAllCats();
  const statuses = options.status === undefined ? null : [options.status].flat();
  const filtered = statuses ? all.filter((cat) => statuses.includes(cat.status)) : all;
  const sorted = filtered.sort(compareCats);
  return options.limit ? sorted.slice(0, options.limit) : sorted;
}

/** Kot zarchiwizowany albo nieistniejący: undefined (strona daje 404). */
export async function getCatBySlug(slug: string): Promise<Cat | undefined> {
  const { data, error } = await catsQuery().eq('slug', slug).maybeSingle();
  if (error) throw new Error(`Nie udało się pobrać kota „${slug}”: ${error.message}`);
  return data ? toCat(data as unknown as CatRow, storagePublicBase()) : undefined;
}

/**
 * Strona główna: kot do hero (wyróżniony albo pierwszy ze zdjęciem)
 * oraz `count` kolejnych kotów do adopcji ze zdjęciem, nigdy z powtórzonym kotem z hero
 * (gdy poza nim nie ma żadnego, `featured` jest puste i strona nie pokazuje sekcji „Czekają na dom”).
 */
export async function getHomeCats(count = 3): Promise<{ hero?: Cat; featured: Cat[]; waitingCount: number }> {
  const all = await getCats();
  const available = all.filter((cat) => cat.status === 'do_adopcji' && hasPhoto(cat));
  const hero = available.find((cat) => cat.featured) ?? available[0];
  const others = available.filter((cat) => cat !== hero);
  const featured = pickWithLongWaiting(others, count);
  const waitingCount = all.filter((cat) => cat.status !== 'adoptowany').length;
  return { hero, featured, waitingCount };
}

/**
 * `count` kotów z listy w jej kolejności, ale jeśli wśród nich nie ma żadnego
 * „długo czeka na dom”, a na liście jest, to ostatnie miejsce dostaje najdłużej czekający.
 */
function pickWithLongWaiting(cats: Cat[], count: number): Cat[] {
  const picked = cats.slice(0, count);
  if (picked.length < count || picked.some((cat) => isLongWaiting(cat))) return picked;
  const longWaiting = cats.find((cat) => isLongWaiting(cat));
  return longWaiting ? [...picked.slice(0, count - 1), longWaiting] : picked;
}

/**
 * „Poznaj też” na stronie kota: inne koty do adopcji ze zdjęciem (bez tego kota),
 * z pierwszeństwem dla długo czekających. Zwraca też, ile kotów czeka na dom.
 */
export async function getOtherCats(excludeId: string, count = 3): Promise<{ cats: Cat[]; waitingCount: number }> {
  const all = await getCats();
  const available = all.filter((cat) => cat.id !== excludeId && cat.status === 'do_adopcji' && hasPhoto(cat));
  const longWaiting = available.filter((cat) => isLongWaiting(cat));
  const rest = available.filter((cat) => !isLongWaiting(cat));
  const waitingCount = all.filter((cat) => cat.status !== 'adoptowany').length;
  return { cats: [...longWaiting.slice(0, 1), ...rest, ...longWaiting.slice(1)].slice(0, count), waitingCount };
}

/** Zdjęcie kota z linkiem do jego strony (pas zdjęć na /kontakt, portrety na /jak-pomoc i /o-nas). */
export interface CatPhotoPick {
  slug: string;
  name: string;
  photo: CatPhoto;
}

/**
 * `count` zdjęć kotów do adopcji z listy `cats` (w jej kolejności): najpierw pierwsze zdjęcie
 * każdego kota, a gdy kotów jest mniej niż miejsc, kolejne zdjęcia tych samych kotów.
 * Zdjęć za mało → tyle, ile jest.
 */
export function pickCatPhotos(cats: Cat[], count: number): CatPhotoPick[] {
  const available = cats.filter((cat) => cat.status === 'do_adopcji' && hasPhoto(cat));
  const picks: CatPhotoPick[] = [];
  for (let round = 0; picks.length < count; round++) {
    const layer = available.filter((cat) => cat.photos[round]);
    if (layer.length === 0) break;
    for (const cat of layer.slice(0, count - picks.length)) {
      picks.push({ slug: cat.slug, name: cat.name, photo: cat.photos[round] });
    }
  }
  return picks;
}

/** Ile kotów czeka na dom (do adopcji i zarezerwowane), jak na stronie głównej. */
export const countWaiting = (cats: Cat[]) => cats.filter((cat) => cat.status !== 'adoptowany').length;
