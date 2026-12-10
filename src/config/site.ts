/**
 * Dane stowarzyszenia w jednym miejscu.
 *
 * Wartości `null` to PLACEHOLDERY — na stronie wyświetlają się jako wyraźnie
 * oznaczone pola „do uzupełnienia”. Lista w README → „Placeholdery”.
 */
export const site = {
  name: 'Zwierzęcy Telefon Zaufania',
  city: 'Szczecin',
  foundedYear: 1997,
  krs: '0000054167',
  /** Opis z profilu stowarzyszenia na Facebooku. */
  mission:
    'Zwierzęcy Telefon Zaufania to organizacja pozarządowa, której celem jest poprawa losu bezdomnych zwierząt żyjących wokół nas.',
  tagline: 'Od 1997 roku pomagamy szczecińskim kotom wolno żyjącym i szukamy domów dla tych, które go potrzebują.',

  phones: [
    { number: '668 251 139', href: 'tel:+48668251139', person: 'Ania' },
    { number: '664 721 763', href: 'tel:+48664721763', person: 'Kasia' },
  ],
  email: 'ztzszczecin@wp.pl',
  bankAccount: '85 9396 0007 0017 0934 2000 0001',
  facebookUrl: 'https://www.facebook.com/ztzszczecin' as string | null,

  // ── PLACEHOLDERY ────────────────────────────────────────────────
  address: null as string | null, // np. 'ul. Przykładowa 1, 70-000 Szczecin'

  /** Znacznik wersji demo widoczny na stronie. Ustaw na false po wdrożeniu. */
  isDemo: true,
  /**
   * Blokada indeksowania (meta robots w BaseLayout). Usuń ją razem z nagłówkiem
   * X-Robots-Tag w vercel.json, gdy strona ma się pojawić w Google.
   */
  noindex: true,
} as const;

/** Menu w nagłówku. „Jak pomóc” jest tam przyciskiem „Wesprzyj nas”, więc nie powtarzamy go w menu. */
export const nav = [
  { href: '/koty', label: 'Koty do adopcji' },
  { href: '/adopcja', label: 'Jak adoptować' },
  { href: '/o-nas', label: 'O nas' },
  { href: '/kontakt', label: 'Kontakt' },
] as const;

/** Linki w stopce: pełna lista, razem z „Jak pomóc”. */
export const footerNav = [
  { href: '/koty', label: 'Koty do adopcji' },
  { href: '/adopcja', label: 'Jak adoptować' },
  { href: '/jak-pomoc', label: 'Jak pomóc' },
  { href: '/o-nas', label: 'O nas' },
  { href: '/kontakt', label: 'Kontakt' },
  { href: '/polityka-prywatnosci', label: 'Polityka prywatności' },
] as const;
