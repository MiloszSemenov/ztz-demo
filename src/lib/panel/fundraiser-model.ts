/**
 * Zbiórka w panelu: pola formularza, sprawdzanie i zamiana na wiersz bazy.
 * Wspólne dla formularza (przeglądarka) i /api/panel/fundraiser, więc bez importów z astro:*.
 * Ograniczenia jak w bazie (tabela fundraisers, migracja init).
 */

/** Ta sama reguła co w bazie: tylko link do zbiórki na pomagam.pl. */
export const POMAGAM_RE = /^https:\/\/(www\.)?pomagam\.pl\/[A-Za-z0-9_-]+\/?$/;

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 1000;
const AMOUNT_MAX = 9_999_999_999;

export interface FundraiserRow {
  id: string;
  title: string;
  description: string | null;
  goal_amount: number | string | null;
  pomagam_url: string | null;
  raised_amount: number | string | null;
  raised_updated_at: string | null;
  is_active: boolean;
  ends_at: string | null;
  cat_id?: string | null;
}

/** Stan formularza: kwoty i data jako tekst, tak jak w polach. */
export interface FundraiserForm {
  title: string;
  description: string;
  catId: string;
  pomagamUrl: string;
  goal: string;
  raised: string;
  endsAt: string;
}

export const EMPTY_FORM: FundraiserForm = { title: '', description: '', catId: '', pomagamUrl: '', goal: '', raised: '', endsAt: '' };

const amountText = (value: number | string | null) => {
  if (value === null || value === '') return '';
  const n = Number(value);
  return Number.isFinite(n) ? String(n).replace('.', ',') : '';
};

export function formFromRow(row: FundraiserRow): FundraiserForm {
  return {
    title: row.title,
    description: row.description ?? '',
    catId: row.cat_id ?? '',
    pomagamUrl: row.pomagam_url ?? '',
    goal: amountText(row.goal_amount),
    raised: amountText(row.raised_amount),
    endsAt: row.ends_at ?? '',
  };
}

/** „6 200,50 zł” → 6200.5; puste → null; coś innego → NaN. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/\s|zł/gi, '').replace(',', '.');
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return Number.NaN;
  const n = Number(cleaned);
  return n <= AMOUNT_MAX ? n : Number.NaN;
}

export type FormErrors = Partial<Record<keyof FundraiserForm, string>>;

/** Komunikaty w prostym języku, przy polu. Pusty obiekt = można zapisać. */
export function validateForm(form: FundraiserForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.title.trim()) errors.title = 'Wpisz tytuł zbiórki.';
  else if (form.title.trim().length > TITLE_MAX) errors.title = `Tytuł może mieć najwyżej ${TITLE_MAX} znaków.`;
  if (form.description.length > DESCRIPTION_MAX) errors.description = `Opis może mieć najwyżej ${DESCRIPTION_MAX} znaków.`;
  const url = form.pomagamUrl.trim();
  if (url && !POMAGAM_RE.test(url)) errors.pomagamUrl = 'Wklej cały link do zbiórki, np. https://pomagam.pl/nazwa-zbiorki';
  const goal = parseAmount(form.goal);
  if (Number.isNaN(goal) || goal === 0) errors.goal = 'Wpisz samą kwotę w złotych, np. 5000.';
  const raised = parseAmount(form.raised);
  if (Number.isNaN(raised)) errors.raised = 'Wpisz samą kwotę w złotych, np. 1200.';
  if (form.endsAt && !/^\d{4}-\d{2}-\d{2}$/.test(form.endsAt)) errors.endsAt = 'Wybierz datę z kalendarza.';
  return errors;
}

/** Dane do zapisu (po validateForm). */
export function payloadFromForm(form: FundraiserForm) {
  const url = form.pomagamUrl.trim();
  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    catId: form.catId || null,
    pomagamUrl: url || null,
    goal: parseAmount(form.goal),
    raised: parseAmount(form.raised),
    endsAt: form.endsAt || null,
  };
}
