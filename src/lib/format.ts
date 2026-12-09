/**
 * Teksty o kocie na stronie publicznej: wiek, płeć, status, „długo czeka na dom”.
 * Odmiana i wiek z daty urodzenia są wspólne z panelem (src/lib/cat-common.ts).
 */
import { ageShort, daysSince, monthsSince, type TestResult, type YesNo } from './cat-common';
import type { AgeGroup, Cat } from './types';

export { g, pluralPl, statusLabel } from './cat-common';

/** „5 miesięcy”, „ok. 2 lata”; bez daty urodzenia: null. */
export function catAge(cat: Pick<Cat, 'birthDate' | 'birthDateApprox'>, today = new Date()): string | null {
  return ageShort(cat.birthDate, cat.birthDateApprox, today);
}

/** Kocię: do 12 mies.; senior: od 10 lat; pomiędzy: dorosły. Wiek nieznany: null. */
export function ageGroup(cat: Pick<Cat, 'birthDate'>, today = new Date()): AgeGroup | null {
  if (!cat.birthDate) return null;
  const months = monthsSince(cat.birthDate, today);
  if (months < 12) return 'kocie';
  if (months >= 120) return 'senior';
  return 'dorosly';
}

/** Kocięta: „Kocurek”/„Koteczka”, dorosłe i o nieznanym wieku: „Kocur”/„Kotka”. */
export function sexLabel(cat: Pick<Cat, 'sex' | 'birthDate'>, today = new Date()): string {
  const kitten = ageGroup(cat, today) === 'kocie';
  if (cat.sex === 'kotka') return kitten ? 'Koteczka' : 'Kotka';
  return kitten ? 'Kocurek' : 'Kocur';
}

/** „Kocurek · ok. 6 miesięcy” albo samo „Kocur”, gdy wiek nieznany. */
export function sexAndAge(cat: Pick<Cat, 'sex' | 'birthDate' | 'birthDateApprox'>, today = new Date()): string {
  const age = catAge(cat, today);
  return age ? `${sexLabel(cat, today)} · ${age}` : sexLabel(cat, today);
}

/** „Długo czeka na dom”: pod opieką od ponad 180 dni i wciąż bez domu. */
export const LONG_WAIT_DAYS = 180;
export function isLongWaiting(cat: Pick<Cat, 'status' | 'intakeDate'>, today = new Date()): boolean {
  if (cat.status === 'adoptowany') return false;
  return daysSince(cat.intakeDate, today) > LONG_WAIT_DAYS;
}

export const YES_NO_LABEL: Record<YesNo, string> = { tak: 'Tak', nie: 'Nie', nie_wiadomo: 'Nie wiadomo' };

export const TEST_LABEL: Record<TestResult, string> = {
  nie_testowany: 'Nie badano',
  ujemny: 'Ujemny',
  dodatni: 'Dodatni',
};

/** Tekst z panelu → akapity (pusta linia = nowy akapit). Escapowanie robi Astro przy wstawianiu. */
export function paragraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
