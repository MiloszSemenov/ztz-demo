/**
 * npm run check:launch: co jeszcze blokuje wydanie strony.
 *
 * 1. Odpowiedzi stowarzyszenia (src/config/shelter.ts): każdy punkt bez `confirmed: true`,
 *    z pytaniem z docs/do-ustalenia-ze-stowarzyszeniem.md i miejscem na stronie.
 * 2. Przełączniki startowe: tryb demo (src/config/site.ts), region funkcji i nagłówki w vercel.json.
 *
 * Kończy się kodem 1, jeśli czegoś brakuje albo konfiguracja jest niespójna.
 * Tryb demo nie jest błędem: wyłącza się go na samym końcu (LAUNCH.md, krok 6).
 * `npm run check:launch -- --live` traktuje włączony tryb demo jako błąd (po wydaniu).
 */
import { readFileSync } from 'node:fs';
import { shelter, type ShelterAnswer } from '../src/config/shelter';
import { site } from '../src/config/site';

const DOCS = 'docs/do-ustalenia-ze-stowarzyszeniem.md';
const strictLive = process.argv.includes('--live');

/** Tytuły pytań z docs: „12. **Dary rzeczowe: …**” → 12 → „Dary rzeczowe: …”. Tylko część z otwartymi pytaniami. */
function openQuestions(): Map<number, string> {
  const text = readFileSync(DOCS, 'utf8');
  const open = text.split(/^## Odpowiedziane/m)[0];
  const found = new Map<number, string>();
  for (const match of open.matchAll(/^(\d+)\.\s+\*\*(.+?)\*\*/gm)) {
    found.set(Number(match[1]), match[2].replace(/\.$/, ''));
  }
  return found;
}

const docs = openQuestions();
const problems: string[] = [];
const notes: string[] = [];

console.log('\nOdpowiedzi od stowarzyszenia (src/config/shelter.ts)\n');

const entries = Object.entries(shelter) as [string, ShelterAnswer<unknown>][];
/** Tekst obowiązkowy jest pusty także wtedy, gdy wpisano same spacje (Placeholder i tak pokaże brak). */
const blank = (v: unknown): boolean =>
  v == null ||
  (typeof v === 'string' && v.trim() === '') ||
  (typeof v === 'object' && Object.values(v as object).some(blank));
const missingText = (a: ShelterAnswer<unknown>) => a.kind === 'text' && blank(a.value);
const pending = entries.filter(([, a]) => !a.confirmed || missingText(a));

for (const [key, a] of pending.sort((x, y) => x[1].question - y[1].question)) {
  const question = docs.get(a.question);
  const state =
    missingText(a)
      ? 'brak tekstu: na stronie żółte „[do uzupełnienia]”'
      : a.kind === 'optional'
        ? 'nieobowiązkowe: na stronie nic się nie pokazuje'
        : 'do potwierdzenia: na stronie jest nasza propozycja';
  console.log(`  ✗ pytanie ${a.question}: ${question ?? a.topic}`);
  console.log(`      ${state}`);
  console.log(`      na stronie: ${a.where}`);
  console.log(`      wpisz: src/config/shelter.ts → ${key}`);
  problems.push(`pytanie ${a.question} (${key})`);
  if (!question) notes.push(`Pytania ${a.question} nie ma na liście otwartych w ${DOCS}, a ${key} czeka na odpowiedź.`);
}
if (pending.length === 0) console.log('  ✓ wszystko wpisane');

// Potwierdzone w shelter.ts, a wciąż na liście otwartych pytań w docs.
const confirmedQuestions = new Set(entries.filter(([, a]) => a.confirmed).map(([, a]) => a.question));
const stillOpen = new Set(pending.map(([, a]) => a.question));
for (const q of confirmedQuestions) {
  if (docs.has(q) && !stillOpen.has(q)) notes.push(`Pytanie ${q} jest już wpisane, przenieś je w ${DOCS} do „Odpowiedziane”.`);
}
// Pytania z docs bez odpowiednika w shelter.ts (np. telefoniczne ustalenia): tylko przypomnienie.
const known = new Set(entries.map(([, a]) => a.question));
for (const [q, title] of docs) {
  if (!known.has(q)) {
    console.log(`  ✗ pytanie ${q}: ${title} (bez pola w shelter.ts, szczegóły w ${DOCS})`);
    problems.push(`pytanie ${q}`);
  }
}

console.log('\nPrzełączniki startowe\n');

if (site.isDemo || site.noindex) {
  const line = '  • tryb demo WŁĄCZONY (LIVE = false w src/config/site.ts): pasek „Wersja demonstracyjna”, strona ukryta przed Google';
  console.log(line);
  if (strictLive) problems.push('tryb demo');
  else console.log('      wyłącz na samym końcu, w dniu wydania (LAUNCH.md, krok 6)');
} else {
  console.log('  ✓ strona wydana (LIVE = true): bez paska demo, robots.txt wpuszcza Google, jest sitemap.xml');
}

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  regions?: string[];
  headers?: { headers: { key: string }[] }[];
  crons?: { path: string }[];
};
/** Regiony w UE, które LAUNCH.md dopuszcza: Frankfurt albo Sztokholm (gdy tam jest baza). */
const EU_REGIONS: Record<string, string> = { fra1: 'Frankfurt', arn1: 'Sztokholm' };
const region = vercel.regions?.length === 1 ? vercel.regions[0] : undefined;
if (region && EU_REGIONS[region]) console.log(`  ✓ region funkcji Vercela: ${region} (${EU_REGIONS[region]})`);
else {
  console.log('  ✗ vercel.json: ustaw "regions": ["fra1"] (albo ["arn1"]); inaczej funkcje działałyby w USA');
  problems.push('region funkcji w UE');
}
const robotsHeader = vercel.headers?.some((h) => h.headers.some((x) => x.key.toLowerCase() === 'x-robots-tag'));
if (robotsHeader) {
  console.log('  ✗ vercel.json ustawia X-Robots-Tag: usuń, nagłówek ustawia middleware według LIVE');
  problems.push('X-Robots-Tag w vercel.json');
} else console.log('  ✓ X-Robots-Tag tylko z przełącznika LIVE (middleware)');
if (vercel.crons?.some((c) => c.path === '/api/cron/daily')) console.log('  ✓ codzienny cron /api/cron/daily (wymaga CRON_SECRET na Vercelu)');
else {
  console.log('  ✗ vercel.json: brak crona /api/cron/daily (sprzątanie ankiet i zdjęć)');
  problems.push('cron');
}

if (notes.length) {
  console.log('\nDo poprawienia w dokumentacji\n');
  for (const note of notes) console.log(`  • ${note}`);
}

if (problems.length) {
  console.log(`\n✗ Zostało: ${problems.length}. Po uzupełnieniu uruchom ponownie npm run check:launch.\n`);
  process.exit(1);
}
console.log('\n✓ Nic nie blokuje wydania.\n');
