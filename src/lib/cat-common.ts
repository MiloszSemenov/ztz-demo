/**
 * Wspólne dla panelu i strony publicznej: wartości słownikowe kota (jak w bazie),
 * odmiana przez rodzaj i liczbę, wiek z daty urodzenia.
 * Bez importów z astro:*, bo używane też w przeglądarce.
 */

export const STATUSES = ['do_adopcji', 'zarezerwowany', 'adoptowany'] as const;
export type Status = (typeof STATUSES)[number];

export type Sex = 'kotka' | 'kocur';

export const YES_NO = ['tak', 'nie', 'nie_wiadomo'] as const;
export type YesNo = (typeof YES_NO)[number];

export const TEST_RESULTS = ['nie_testowany', 'ujemny', 'dodatni'] as const;
export type TestResult = (typeof TEST_RESULTS)[number];

/** Słowo w rodzaju kota (domyślnie męski, gdy płeć jeszcze nie wybrana). */
export function g(sex: Sex | null, male: string, female: string): string {
  return sex === 'kotka' ? female : male;
}

export function statusLabel(status: Status, sex: Sex | null): string {
  if (status === 'do_adopcji') return 'Do adopcji';
  if (status === 'zarezerwowany') return g(sex, 'Zarezerwowany', 'Zarezerwowana');
  return g(sex, 'Adoptowany', 'Adoptowana');
}

/**
 * Polska odmiana liczebników: 1 rok, 2 lata, 5 lat, 12 lat, 22 lata.
 * forms = [mianownik l.poj., mianownik l.mn. (2–4), dopełniacz l.mn. (5+)]
 */
export function pluralPl(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n);
  if (abs === 1) return forms[0];
  const last = abs % 10;
  const lastTwo = abs % 100;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms[1];
  return forms[2];
}

export const MONTH_FORMS: [string, string, string] = ['miesiąc', 'miesiące', 'miesięcy'];
export const YEAR_FORMS: [string, string, string] = ['rok', 'lata', 'lat'];

// ── Daty i wiek ───────────────────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');
export const toIsoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayIso = () => toIsoDate(new Date());

/** Pełne miesiące od daty RRRR-MM-DD do dziś. */
export function monthsSince(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  let months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (today.getDate() < d) months -= 1;
  return Math.max(0, months);
}

/** Pełne dni od daty RRRR-MM-DD do dziś. */
export function daysSince(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  const from = Date.UTC(y, m - 1, d);
  const to = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((to - from) / 86_400_000);
}

/** Krótki opis wieku: „5 miesięcy”, „ok. 2 lata”. Bez daty urodzenia: null. */
export function ageShort(birthDate: string | null, approx: boolean, today = new Date()): string | null {
  if (!birthDate) return null;
  const months = monthsSince(birthDate, today);
  const prefix = approx ? 'ok. ' : '';
  if (months < 12) {
    const m = Math.max(months, 1);
    return `${prefix}${m} ${pluralPl(m, MONTH_FORMS)}`;
  }
  const y = Math.floor(months / 12);
  return `${prefix}${y} ${pluralPl(y, YEAR_FORMS)}`;
}
