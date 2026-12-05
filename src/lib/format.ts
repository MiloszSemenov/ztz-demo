import type { AgeGroup, Cat, CatAge, CatStatus, Compatibility, Sex, TestResult } from './types';

/**
 * Polska odmiana liczebników: 1 rok, 2 lata, 5 lat, 12 lat, 22 lata.
 * forms = [mianownik l.poj., mianownik l.mn. (2–4), dopełniacz l.mn. (5+)]
 */
export function pluralPl(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n);
  if (abs === 1) return forms[0];
  const lastDigit = abs % 10;
  const lastTwo = abs % 100;
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms[1];
  return forms[2];
}

const YEARS: [string, string, string] = ['rok', 'lata', 'lat'];
const MONTHS: [string, string, string] = ['miesiąc', 'miesiące', 'miesięcy'];
const WEEKS: [string, string, string] = ['tydzień', 'tygodnie', 'tygodni'];

/** Pełne miesiące między dwiema datami. */
function monthsBetween(from: Date, to: Date): number {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (to.getDate() < from.getDate()) months -= 1;
  return Math.max(0, months);
}

/** Wiek w pełnych miesiącach na dany dzień (domyślnie: dzień builda). */
export function ageInMonths(age: CatAge, now: Date = new Date()): number {
  if (age.kind === 'birthDate') return monthsBetween(new Date(age.birthDate), now);
  return age.months + monthsBetween(new Date(age.estimatedOn), now);
}

/** „4 miesiące”, „1 rok”, „2 lata”, „5 lat”; dla wieku przybliżonego z „ok.”. */
export function formatAge(age: CatAge, now: Date = new Date()): string {
  const prefix = age.kind === 'approximate' ? 'ok. ' : '';
  const months = ageInMonths(age, now);

  if (months < 1 && age.kind === 'birthDate') {
    const days = Math.floor((now.getTime() - new Date(age.birthDate).getTime()) / 86_400_000);
    const weeks = Math.max(1, Math.floor(days / 7));
    return `${weeks} ${pluralPl(weeks, WEEKS)}`;
  }
  if (months < 12) {
    const m = Math.max(1, months);
    return `${prefix}${m} ${pluralPl(m, MONTHS)}`;
  }
  const years = Math.floor(months / 12);
  return `${prefix}${years} ${pluralPl(years, YEARS)}`;
}

/** Kocię: do 12 mies.; senior: od 10 lat; pomiędzy: dorosły. */
export function ageGroup(age: CatAge, now: Date = new Date()): AgeGroup {
  const months = ageInMonths(age, now);
  if (months < 12) return 'kocie';
  if (months >= 120) return 'senior';
  return 'dorosly';
}

export const AGE_GROUP_LABEL: Record<AgeGroup, string> = {
  kocie: 'Kocię',
  dorosly: 'Dorosły',
  senior: 'Senior',
};

export const STATUS_LABEL: Record<CatStatus, string> = {
  'do-adopcji': 'Do adopcji',
  zarezerwowany: 'Zarezerwowany',
  adoptowany: 'Adoptowany',
};

/** Status w rodzaju gramatycznym kota: „Zarezerwowana”, „Adoptowana”. */
export function statusLabel(cat: Pick<Cat, 'status' | 'sex'>): string {
  if (cat.sex === 'kotka') {
    if (cat.status === 'zarezerwowany') return 'Zarezerwowana';
    if (cat.status === 'adoptowany') return 'Adoptowana';
  }
  return STATUS_LABEL[cat.status];
}

export const SEX_LABEL: Record<Sex, string> = {
  kotka: 'Kotka',
  kocur: 'Kocur',
};

export const COMPATIBILITY_LABEL: Record<Compatibility, string> = {
  tak: 'Tak',
  nie: 'Nie',
  'nie-wiadomo': 'Nie wiadomo',
};

export const TEST_LABEL: Record<TestResult, string> = {
  ujemny: 'ujemny',
  dodatni: 'dodatni',
  'nie-badano': 'nie badano',
};

/** 2026-11-20 → „20 listopada 2026” */
export function formatDatePl(iso: string): string {
  return new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  );
}

/** Kocięta: „Kocurek”/„Koteczka”, dorosłe: „Kocur”/„Kotka”. */
export function sexLabel(cat: Pick<Cat, 'sex' | 'age'>, now: Date = new Date()): string {
  const kitten = ageGroup(cat.age, now) === 'kocie';
  if (cat.sex === 'kotka') return kitten ? 'Koteczka' : 'Kotka';
  return kitten ? 'Kocurek' : 'Kocur';
}

/** Przymiotnik w rodzaju kota: g(cat, 'wykastrowany', 'wykastrowana'). */
export function g(cat: Pick<Cat, 'sex'>, male: string, female: string): string {
  return cat.sex === 'kotka' ? female : male;
}

/** „Długo czeka na dom”: pod opieką od ponad 90 dni i wciąż bez domu. */
export const LONG_WAIT_DAYS = 90;
export function isLongWaiting(cat: Pick<Cat, 'status' | 'intakeDate'>, now: Date = new Date()): boolean {
  if (cat.status === 'adoptowany') return false;
  const days = (now.getTime() - new Date(cat.intakeDate).getTime()) / 86_400_000;
  return days > LONG_WAIT_DAYS;
}
