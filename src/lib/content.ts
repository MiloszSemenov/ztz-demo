/**
 * Treści edytowane w panelu (tabela site_content), z wartościami zapasowymi
 * z src/config/site.ts: gdy w bazie nic nie ma albo baza nie odpowiada,
 * strona i tak pokazuje dane kontaktowe.
 */
import { site } from '../config/site';
import { getPublicSupabase } from './supabase/public';

export interface ContactPhone {
  number: string;
  person: string;
}

export interface ContactContent {
  phones: ContactPhone[];
  email: string;
}

export interface ContentMap {
  contact: ContactContent;
}

const FALLBACK: ContentMap = {
  contact: {
    phones: site.phones.map(({ number, person }) => ({ number, person })),
    email: site.email,
  },
};

const isText = (value: unknown): value is string => typeof value === 'string';

/** Sprawdza kształt wartości z bazy; zły kształt = wartość zapasowa. */
const PARSERS: { [K in keyof ContentMap]: (value: unknown) => ContentMap[K] | null } = {
  contact(value) {
    if (!value || typeof value !== 'object') return null;
    const { phones, email } = value as Record<string, unknown>;
    const list = Array.isArray(phones)
      ? phones
          .filter((p): p is ContactPhone => !!p && isText(p.number) && p.number.trim() !== '')
          .map((p) => ({ number: p.number.trim(), person: isText(p.person) ? p.person.trim() : '' }))
      : [];
    const mail = isText(email) ? email.trim() : '';
    if (list.length === 0 && !mail) return null;
    return { phones: list, email: mail };
  },
};

export async function getContent<K extends keyof ContentMap>(key: K): Promise<ContentMap[K]> {
  try {
    const { data, error } = await getPublicSupabase().from('site_content').select('value').eq('key', key).maybeSingle();
    if (error) throw error;
    return PARSERS[key](data?.value) ?? FALLBACK[key];
  } catch (error) {
    console.error(`site_content „${key}”: używam danych z src/config/site.ts`, error);
    return FALLBACK[key];
  }
}

/** „668 251 139” → „tel:+48668251139” (numer bez kierunkowego traktujemy jako polski). */
export function telHref(number: string): string {
  const digits = number.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return `tel:${digits}`;
  if (digits.startsWith('00')) return `tel:+${digits.slice(2)}`;
  if (digits.length === 9) return `tel:+48${digits}`;
  return `tel:${digits}`;
}

/** mailto: z gotowym tematem, poprawnie zakodowanym (polskie znaki, spacje). */
export function mailtoHref(email: string, subject?: string): string {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}
