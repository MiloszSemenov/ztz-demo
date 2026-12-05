/**
 * Warstwa dostępu do danych o kotach.
 *
 * Komponenty i strony importują WYŁĄCZNIE stąd. W etapie 2 wystarczy podmienić
 * implementację `loadAllCats()` na zapytanie do Sanity (patrz README) —
 * sygnatury funkcji i typ `Cat` pozostają bez zmian.
 */
import { cats as localCats } from '../data/cats';
import type { Cat, CatStatus } from './types';

/** Jedyne miejsce, które wie, skąd pochodzą dane. */
async function loadAllCats(): Promise<Cat[]> {
  return localCats;
}

const STATUS_ORDER: Record<CatStatus, number> = {
  'do-adopcji': 0,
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
    a.intakeDate.localeCompare(b.intakeDate)
  );
}

export interface GetCatsOptions {
  /** Domyślnie wszystkie, łącznie z adoptowanymi. */
  status?: CatStatus | CatStatus[];
  limit?: number;
}

export async function getCats(options: GetCatsOptions = {}): Promise<Cat[]> {
  const all = await loadAllCats();
  const statuses = options.status === undefined ? null : [options.status].flat();
  const filtered = statuses ? all.filter((cat) => statuses.includes(cat.status)) : all;
  const sorted = [...filtered].sort(compareCats);
  return options.limit ? sorted.slice(0, options.limit) : sorted;
}

export async function getCatBySlug(slug: string): Promise<Cat | undefined> {
  const all = await loadAllCats();
  return all.find((cat) => cat.slug === slug);
}

/**
 * Strona główna: kot do hero (wyróżniony albo pierwszy ze zdjęciem)
 * oraz `count` kolejnych kotów do adopcji ze zdjęciem — bez powtórzenia kota z hero.
 */
export async function getHomeCats(count = 3): Promise<{ hero?: Cat; featured: Cat[] }> {
  const available = (await getCats({ status: 'do-adopcji' })).filter(hasPhoto);
  const hero = available.find((cat) => cat.featured) ?? available[0];
  const featured = available.filter((cat) => cat !== hero).slice(0, count);
  return { hero, featured };
}
