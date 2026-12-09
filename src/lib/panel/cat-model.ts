/**
 * Model kota w panelu: wartości słownikowe, etykiety po polsku, stan formularza
 * i zamiana na dane do zapisu. Używane w przeglądarce (formularz) i na serwerze.
 */

export const STATUSES = ['do_adopcji', 'zarezerwowany', 'adoptowany'] as const;
export type Status = (typeof STATUSES)[number];

export type Sex = 'kotka' | 'kocur';

export const YES_NO = ['tak', 'nie', 'nie_wiadomo'] as const;
export type YesNo = (typeof YES_NO)[number];

export const TEST_RESULTS = ['nie_testowany', 'ujemny', 'dodatni'] as const;
export type TestResult = (typeof TEST_RESULTS)[number];

/** Przymiotnik w rodzaju kota (domyślnie męski, gdy płeć jeszcze nie wybrana). */
export function g(sex: Sex | null, male: string, female: string): string {
  return sex === 'kotka' ? female : male;
}

export function statusLabel(status: Status, sex: Sex | null): string {
  if (status === 'do_adopcji') return 'Do adopcji';
  if (status === 'zarezerwowany') return g(sex, 'Zarezerwowany', 'Zarezerwowana');
  return g(sex, 'Adoptowany', 'Adoptowana');
}

/** Kolory etykiet statusu (kontrast AA). */
export const STATUS_STYLE: Record<Status, { pill: string; dot: string; button: string }> = {
  do_adopcji: {
    pill: 'bg-ember-100 text-ember-900 ring-ember-300',
    dot: 'bg-ember-600',
    button: 'border-ember-600 bg-ember-50 text-ember-900',
  },
  zarezerwowany: {
    pill: 'bg-sky-100 text-sky-900 ring-sky-300',
    dot: 'bg-sky-600',
    button: 'border-sky-600 bg-sky-50 text-sky-900',
  },
  adoptowany: {
    pill: 'bg-emerald-100 text-emerald-900 ring-emerald-300',
    dot: 'bg-emerald-600',
    button: 'border-emerald-600 bg-emerald-50 text-emerald-900',
  },
};

export const YES_NO_LABEL: Record<YesNo, string> = { tak: 'Tak', nie: 'Nie', nie_wiadomo: 'Nie wiem' };

export const TEST_LABEL: Record<TestResult, string> = {
  nie_testowany: 'Nie badano',
  ujemny: 'Ujemny',
  dodatni: 'Dodatni',
};

/** Podpowiedzi cech charakteru: [kocur, kotka]. */
export const TRAIT_SUGGESTIONS: [string, string][] = [
  ['przytulas', 'przytulaska'],
  ['spokojny', 'spokojna'],
  ['energiczny', 'energiczna'],
  ['zabawowy', 'zabawowa'],
  ['ciekawski', 'ciekawska'],
  ['łagodny', 'łagodna'],
  ['nieśmiały', 'nieśmiała'],
  ['gadatliwy', 'gadatliwa'],
  ['kanapowiec', 'kanapowiec'],
  ['śpioch', 'śpioch'],
];

export const HOME_SUGGESTIONS = [
  'dom niewychodzący',
  'jako jedynak',
  'z drugim kotem',
  'razem z rodzeństwem',
  'spokojny dom',
  'dom bez małych dzieci',
];

/** Po zmianie płci znane cechy zmieniają rodzaj („przytulas” ↔ „przytulaska”). */
export function retagTraits(traits: string[], sex: Sex): string[] {
  return traits.map((trait) => {
    const pair = TRAIT_SUGGESTIONS.find(([m, f]) => m === trait || f === trait);
    if (!pair) return trait;
    return sex === 'kotka' ? pair[1] : pair[0];
  });
}

// ── Wiek ──────────────────────────────────────────────────────────────

export type AgeUnit = 'm' | 'y';

const pad = (n: number) => String(n).padStart(2, '0');
export const toIsoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayIso = () => toIsoDate(new Date());

/** „ok. 2 lata” → szacunkowa data urodzenia (dziś minus 2 lata). */
export function approxToBirthDate(value: number, unit: AgeUnit, today = new Date()): string {
  // 1. dzień miesiąca: „ok. 2 lata” wpisane dowolnego dnia wraca jako „ok. 2 lata”, nie 1 rok.
  const d = new Date(today.getFullYear(), today.getMonth(), 1);
  d.setMonth(d.getMonth() - (unit === 'y' ? value * 12 : value));
  return toIsoDate(d);
}

export function monthsSince(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  let months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (today.getDate() < d) months -= 1;
  return Math.max(0, months);
}

/** Szacunkowa data urodzenia → „ok. N miesięcy/lat” do pola formularza. */
export function birthDateToApprox(iso: string, today = new Date()): { value: number; unit: AgeUnit } {
  const months = Math.max(monthsSince(iso, today), 0);
  if (months < 12) return { value: Math.max(months, 1), unit: 'm' };
  return { value: Math.floor(months / 12), unit: 'y' };
}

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

/** Krótki opis wieku do listy: „5 miesięcy”, „ok. 2 lata”. */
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

// ── Stan formularza ───────────────────────────────────────────────────

export interface FormPhoto {
  id: string;
  storage_path: string;
  width: number;
  height: number;
}

export interface CatForm {
  id: string;
  name: string;
  sex: Sex | null;
  ageMode: 'approx' | 'date';
  birthDate: string;
  approxValue: string;
  approxUnit: AgeUnit;
  description_short: string;
  status: Status;
  vaccinated: boolean;
  chipped: boolean;
  dewormed: boolean;
  neutered: boolean;
  good_with_kids: YesNo;
  good_with_dogs: YesNo;
  good_with_cats: YesNo;
  description: string;
  color: string;
  fiv: TestResult;
  felv: TestResult;
  traits: string[];
  preferred_home: string[];
  special_needs: string;
  intake_date: string;
  featured: boolean;
  photos: FormPhoto[];
}

/** Wiersz z bazy (to, co panel czyta z tabeli cats + cat_photos). */
export interface CatRow {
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
  traits: string[];
  preferred_home: string[];
  special_needs: string | null;
  featured: boolean;
  archived_at: string | null;
  updated_at: string;
  cat_photos: (FormPhoto & { position: number })[];
}

/** Nowy kot: zdrowie zgodnie z ustaleniami fundacji (szczepienie i czip TAK, kastracja NIE). */
export function emptyForm(id: string): CatForm {
  return {
    id,
    name: '',
    sex: null,
    ageMode: 'approx',
    birthDate: '',
    approxValue: '',
    approxUnit: 'm',
    description_short: '',
    status: 'do_adopcji',
    vaccinated: true,
    chipped: true,
    dewormed: true,
    neutered: false,
    good_with_kids: 'nie_wiadomo',
    good_with_dogs: 'nie_wiadomo',
    good_with_cats: 'nie_wiadomo',
    description: '',
    color: '',
    fiv: 'nie_testowany',
    felv: 'nie_testowany',
    traits: [],
    preferred_home: [],
    special_needs: '',
    intake_date: todayIso(),
    featured: false,
    photos: [],
  };
}

export function formFromRow(row: CatRow): CatForm {
  const approx = row.birth_date && row.birth_date_approx ? birthDateToApprox(row.birth_date) : null;
  return {
    ...emptyForm(row.id),
    name: row.name,
    sex: row.sex,
    ageMode: row.birth_date && !row.birth_date_approx ? 'date' : 'approx',
    birthDate: row.birth_date && !row.birth_date_approx ? row.birth_date : '',
    approxValue: approx ? String(approx.value) : '',
    approxUnit: approx?.unit ?? 'm',
    description_short: row.description_short ?? '',
    status: row.status,
    vaccinated: row.vaccinated,
    chipped: row.chipped,
    dewormed: row.dewormed,
    neutered: row.neutered,
    good_with_kids: row.good_with_kids,
    good_with_dogs: row.good_with_dogs,
    good_with_cats: row.good_with_cats,
    description: row.description ?? '',
    color: row.color ?? '',
    fiv: row.fiv,
    felv: row.felv,
    traits: row.traits ?? [],
    preferred_home: row.preferred_home ?? [],
    special_needs: row.special_needs ?? '',
    intake_date: row.intake_date,
    featured: row.featured,
    photos: [...(row.cat_photos ?? [])]
      .sort((a, b) => a.position - b.position)
      .map(({ id, storage_path, width, height }) => ({ id, storage_path, width, height })),
  };
}

/** Dane wysyłane do zapisu (kształt jak parametr funkcji save_cat w bazie). */
export interface CatPayload {
  id: string;
  name: string;
  sex: Sex;
  birth_date: string | null;
  birth_date_approx: boolean;
  description_short: string;
  status: Status;
  vaccinated: boolean;
  chipped: boolean;
  dewormed: boolean;
  neutered: boolean;
  good_with_kids: YesNo;
  good_with_dogs: YesNo;
  good_with_cats: YesNo;
  description: string;
  color: string;
  fiv: TestResult;
  felv: TestResult;
  traits: string[];
  preferred_home: string[];
  special_needs: string;
  intake_date: string;
  featured: boolean;
  photos: FormPhoto[];
}

export function payloadFromForm(form: CatForm): CatPayload {
  const { ageMode, birthDate, approxValue, approxUnit, ...rest } = form;
  let birth_date: string | null = null;
  let birth_date_approx = false;
  const approxNumber = Number.parseInt(approxValue, 10);
  if (ageMode === 'date' && birthDate) {
    birth_date = birthDate;
  } else if (ageMode === 'approx' && approxNumber > 0) {
    birth_date = approxToBirthDate(approxNumber, approxUnit);
    birth_date_approx = true;
  }
  return { ...rest, name: rest.name.trim(), sex: rest.sex as Sex, birth_date, birth_date_approx };
}

/** Błędy blokujące zapis: tylko to, czego baza naprawdę wymaga. */
export function validateForm(form: CatForm): Partial<Record<'name' | 'sex' | 'age', string>> {
  const errors: Partial<Record<'name' | 'sex' | 'age', string>> = {};
  if (!form.name.trim()) errors.name = 'Wpisz imię kota.';
  if (!form.sex) errors.sex = 'Wybierz: kotka czy kocur.';
  if (form.ageMode === 'date' && form.birthDate && form.birthDate > todayIso()) {
    errors.age = 'Data urodzenia nie może być w przyszłości.';
  }
  return errors;
}
