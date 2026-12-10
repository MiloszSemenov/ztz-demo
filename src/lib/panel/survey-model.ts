/**
 * Ankiety w panelu: statusy, wygląd znaczków, daty i linki kontaktowe.
 * Bez importów z astro:*, bo używane też w przeglądarce (SurveyActions).
 */
export const SURVEY_STATUSES = ['nowa', 'pozytywna', 'odrzucona'] as const;
export type SurveyStatus = (typeof SURVEY_STATUSES)[number];

export const SURVEY_STATUS_LABEL: Record<SurveyStatus, string> = {
  nowa: 'Do rozpatrzenia',
  pozytywna: 'Rozpatrzona pozytywnie',
  odrzucona: 'Odrzucona',
};

/** Krótko, na liście. */
export const SURVEY_STATUS_SHORT: Record<SurveyStatus, string> = {
  nowa: 'Nowa',
  pozytywna: 'Pozytywna',
  odrzucona: 'Odrzucona',
};

export const SURVEY_STATUS_STYLE: Record<SurveyStatus, { chip: string; dot: string }> = {
  nowa: { chip: 'bg-ember-100 text-ember-900', dot: 'bg-ember-600' },
  pozytywna: { chip: 'bg-emerald-100 text-emerald-900', dot: 'bg-emerald-600' },
  odrzucona: { chip: 'bg-stone-200 text-stone-800', dot: 'bg-stone-500' },
};

// ── Daty (zawsze czas polski, także na serwerze Vercela w UTC) ─────────

const TZ = 'Europe/Warsaw';
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
const time = (d: Date) => new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(d);
const date = (d: Date) => new Intl.DateTimeFormat('pl-PL', { timeZone: TZ, day: 'numeric', month: 'numeric', year: 'numeric' }).format(d);

/** „dziś, 14:20”, „wczoraj, 9:05”, „3.12.2026”. */
export function formatWhen(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const yesterday = new Date(now.getTime() - 86_400_000);
  if (dayKey(d) === dayKey(now)) return `dziś, ${time(d)}`;
  if (dayKey(d) === dayKey(yesterday)) return `wczoraj, ${time(d)}`;
  return date(d);
}

/** „10.12.2026, 14:20” */
export const formatDateTime = (iso: string) => `${date(new Date(iso))}, ${time(new Date(iso))}`;

// ── Kontakt ───────────────────────────────────────────────────────────

/** Numer zapisany bez spacji; 9 cyfr bez kierunkowego = polski. */
export function phoneHref(phone: string, scheme: 'tel' | 'sms'): string {
  const digits = phone.replace(/[^\d+]/g, '');
  const full = digits.startsWith('+') ? digits : digits.length === 9 ? `+48${digits}` : digits;
  return `${scheme}:${full}`;
}

/** „600123456” → „600 123 456” (inne formaty bez zmian). */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 9) return digits.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
  if (digits.length === 11 && digits.startsWith('48')) return `+48 ${digits.slice(2).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3')}`;
  return phone;
}
