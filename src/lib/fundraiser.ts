/**
 * Aktualna zbiórka na stronę „Jak pomóc”. Klient anonimowy: RLS pokazuje tylko
 * zbiórkę włączoną w panelu i niezakończoną. Błąd bazy = strona bez zbiórki.
 */
import { getPublicSupabase } from './supabase/public';
import type { Cat } from './types';

export interface Fundraiser {
  title: string;
  description: string | null;
  /** Link do zbiórki na pomagam.pl; brak = przycisk prowadzi do danych do przelewu. */
  pomagamUrl: string | null;
  goal: number | null;
  raised: number | null;
  /** Kiedy ostatnio wpisano zebraną kwotę. */
  raisedUpdatedAt: string | null;
  catId: string | null;
}

const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

export async function getActiveFundraiser(): Promise<Fundraiser | null> {
  try {
    // select('*'): strona działa też przed migracją z kolumną cat_id.
    const { data, error } = await getPublicSupabase()
      .from('fundraisers')
      .select('*')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as Record<string, unknown>;
    return {
      title: String(row.title ?? '').trim(),
      description: typeof row.description === 'string' && row.description.trim() ? row.description.trim() : null,
      pomagamUrl: typeof row.pomagam_url === 'string' && row.pomagam_url ? row.pomagam_url : null,
      goal: toNumber(row.goal_amount),
      raised: toNumber(row.raised_amount),
      raisedUpdatedAt: typeof row.raised_updated_at === 'string' ? row.raised_updated_at : null,
      catId: typeof row.cat_id === 'string' ? row.cat_id : null,
    };
  } catch (error) {
    console.error('Zbiórka: nie udało się pobrać, strona bez zbiórki', error);
    return null;
  }
}

/** Kot zbiórki spośród kotów na stronie (zarchiwizowanego nie ma na liście → zbiórka bez kota). */
export const fundraiserCat = (fundraiser: Fundraiser, cats: Cat[]): Cat | undefined =>
  fundraiser.catId ? cats.find((cat) => cat.id === fundraiser.catId) : undefined;

/**
 * „6 200 zł”, „10 000 zł”, „150,50 zł”: spacje między tysiącami zawsze (także przy 4 cyfrach,
 * żeby „6 200 z 10 000” wyglądało spójnie) i twarda spacja przed „zł”, żeby kwota się nie łamała.
 */
export function formatZl(amount: number): string {
  const digits = Number.isInteger(amount) ? 0 : 2;
  const number = new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: 'always',
  }).format(amount);
  return `${number}\u00a0zł`;
}

/** „12 grudnia”, a z innego roku „12 grudnia 2025”. */
export function formatDay(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: sameYear ? undefined : 'numeric',
    timeZone: 'Europe/Warsaw',
  }).format(date);
}
