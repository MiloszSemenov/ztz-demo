/**
 * Treści edytowane w panelu (tabela site_content), z wartościami zapasowymi
 * z src/config/site.ts: gdy w bazie nic nie ma albo baza nie odpowiada,
 * strona i tak pokazuje dane kontaktowe.
 */
import { site } from '../config/site';
import { SURVEY_LEGAL } from './survey/config';
import { getPublicSupabase } from './supabase/public';

export interface ContactPhone {
  number: string;
  person: string;
}

export interface ContactContent {
  phones: ContactPhone[];
  email: string;
}

/** Dane do przelewu (strona „Jak pomóc”, strona główna). W bazie: bank_account, transfer_title, recipient. */
export interface DonationContent {
  bankAccount: string;
  transferTitle: string;
  /** Nazwa odbiorcy przelewu; null = jeszcze nie podana (żółte miejsce do uzupełnienia). */
  recipient: string | null;
}

export interface VolunteeringContent {
  /** Akapity oddzielone pustą linią; linie zaczynające się od „- ” to lista (paragraphsAndList). */
  text: string;
}

export interface ContentMap {
  contact: ContactContent;
  donation: DonationContent;
  volunteering: VolunteeringContent;
}

export const DEFAULT_TRANSFER_TITLE = 'Darowizna na cele statutowe';

const FALLBACK: ContentMap = {
  contact: {
    phones: site.phones.map(({ number, person }) => ({ number, person })),
    email: site.email,
  },
  donation: {
    bankAccount: site.bankAccount,
    transferTitle: DEFAULT_TRANSFER_TITLE,
    recipient: SURVEY_LEGAL.controllerName,
  },
  volunteering: {
    text: 'Szukamy osób, które chcą pomagać kotom w Szczecinie.\n\nW czym możesz pomóc:\n- dowożenie kotów do weterynarza\n- dokarmianie kotów wolno żyjących\n- pomoc przy zbiórkach karmy\n- sprzątanie kuwet, klatek i kociarni\n- karmienie kotów w kociarni\n- podawanie leków, gdy jest taka potrzeba\n- zabawa z kotami i głaskanie\n\nNie musisz mieć doświadczenia.',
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
  donation(value) {
    if (!value || typeof value !== 'object') return null;
    const { bank_account, transfer_title, recipient } = value as Record<string, unknown>;
    const account = isText(bank_account) ? bank_account.trim().replace(/\s+/g, ' ') : '';
    if (!account) return null;
    const title = isText(transfer_title) ? transfer_title.trim() : '';
    const name = isText(recipient) ? recipient.trim() : '';
    return { bankAccount: account, transferTitle: title || DEFAULT_TRANSFER_TITLE, recipient: name || SURVEY_LEGAL.controllerName };
  },
  volunteering(value) {
    if (!value || typeof value !== 'object') return null;
    const { text } = value as Record<string, unknown>;
    const trimmed = isText(text) ? text.trim() : '';
    return trimmed ? { text: trimmed } : null;
  },
};

/** Ten sam sprawdzian co przy czytaniu: panel zapisuje tylko to, co strona potrafi pokazać. */
export const parseContent = <K extends keyof ContentMap>(key: K, value: unknown): ContentMap[K] | null =>
  PARSERS[key](value) as ContentMap[K] | null;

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

/** Tekst z pustymi liniami między akapitami → lista akapitów (pojedyncze nowe linie łączy spacją). */
export const paragraphs = (text: string): string[] =>
  text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, ' ').trim())
    .filter(Boolean);

export type TextBlock = { type: 'p'; text: string } | { type: 'list'; items: string[] };

/**
 * Tekst z panelu → akapity i listy: pusta linia zaczyna nowy akapit,
 * kolejne linie zaczynające się od „- ” tworzą listę.
 */
export function paragraphsAndList(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    if (list.length) blocks.push({ type: 'list', items: list });
    paragraph = [];
    list = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (/^[-–•]\s+/.test(line)) {
      if (paragraph.length) {
        blocks.push({ type: 'p', text: paragraph.join(' ') });
        paragraph = [];
      }
      list.push(line.replace(/^[-–•]\s+/, ''));
    } else {
      if (list.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
