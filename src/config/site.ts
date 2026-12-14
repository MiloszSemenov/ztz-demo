/**
 * Dane stowarzyszenia w jednym miejscu.
 *
 * Odpowiedzi, na które jeszcze czekamy (teksty, adresy, potwierdzenia), są w src/config/shelter.ts;
 * listę braków wypisuje `npm run check:launch`.
 */
/**
 * PRZEŁĄCZNIK STARTOWY: jedyne miejsce, w którym wyłącza się tryb demo (LAUNCH.md, krok „Wyłączenie trybu demo”).
 * false = wersja demonstracyjna: pasek „Wersja demonstracyjna”, a Google nie indeksuje strony
 *         (meta robots, nagłówek X-Robots-Tag z middleware, robots.txt „Disallow: /”, brak sitemap.xml).
 * true  = strona wydana: bez paska, robots.txt wpuszcza Google i wskazuje sitemap.xml.
 */
const LIVE: boolean = false;

export const site = {
  name: 'Zwierzęcy Telefon Zaufania',
  city: 'Szczecin',
  foundedYear: 1997,
  krs: '0000054167',
  /** Opis z profilu stowarzyszenia na Facebooku. */
  mission:
    'Zwierzęcy Telefon Zaufania to organizacja pozarządowa, której celem jest poprawa losu bezdomnych zwierząt żyjących wokół nas.',
  tagline: 'Od 1997 roku pomagamy szczecińskim kotom wolno żyjącym i szukamy domu dla tych, które go potrzebują.',

  phones: [
    { number: '668 251 139', href: 'tel:+48668251139', person: 'Ania' },
    { number: '664 721 763', href: 'tel:+48664721763', person: 'Kasia' },
  ],
  email: 'ztzszczecin@wp.pl',
  bankAccount: '85 9396 0007 0017 0934 2000 0001',
  facebookUrl: 'https://www.facebook.com/ztzszczecin' as string | null,

  /** Pasek „Wersja demonstracyjna” na stronie. Wynika z LIVE, nie zmieniaj osobno. */
  isDemo: !LIVE,
  /** Blokada indeksowania. Wynika z LIVE, nie zmieniaj osobno. */
  noindex: !LIVE,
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
