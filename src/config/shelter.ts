/**
 * Odpowiedzi stowarzyszenia w jednym miejscu. Strony czytają stąd, a `npm run check:launch`
 * wypisuje każdy punkt, który ma jeszcze `confirmed: false`.
 *
 * Numery pytań są takie jak w docs/do-ustalenia-ze-stowarzyszeniem.md.
 *
 * Jak wpisać odpowiedź: ustaw `value` (tekst od stowarzyszenia, bez zmian w treści)
 * i `confirmed: true`. Rodzaje punktów:
 * - `text`: `value: null` = na stronie żółte „[do uzupełnienia: …]”; przed wydaniem musi być tekst.
 * - `optional`: `value: null` = na stronie nic się nie pokazuje (to też może być dobra odpowiedź).
 * - `confirm`: na stronie jest już nasza propozycja; stowarzyszenie ma ją tylko potwierdzić
 *   albo poprawić (wtedy zmiana w pliku podanym w `where`).
 *
 * Bez importów: plik czytają strony, przeglądarka (formularz ankiety), cron i skrypt check:launch.
 */

type Kind = 'text' | 'optional' | 'confirm';

export interface ShelterAnswer<T> {
  /** Numer pytania w docs/do-ustalenia-ze-stowarzyszeniem.md. */
  question: number;
  /** O co chodzi, jednym zdaniem. */
  topic: string;
  /** Gdzie to widać na stronie i gdzie ewentualnie poprawić coś poza tym plikiem. */
  where: string;
  kind: Kind;
  value: T;
  /** true = stowarzyszenie odpowiedziało albo potwierdziło. */
  confirmed: boolean;
}

const answer = <T>(a: ShelterAnswer<T>): ShelterAnswer<T> => a;

export const shelter = {
  // ── Odpowiedziane 2026-12-14 ───────────────────────────────────────
  /** Dane administratora do klauzuli RODO, polityki prywatności i /kontakt (pytania 1 i 2). */
  legal: answer({
    question: 1,
    topic: 'Nazwa, adres siedziby i e-mail w sprawie danych osobowych',
    where: 'klauzula pod ankietą, /polityka-prywatnosci, /kontakt',
    kind: 'text',
    value: {
      controllerName: 'Stowarzyszenie Społeczno-Ekologiczne „Zwierzęcy Telefon Zaufania”' as string | null,
      controllerAddress: 'ul. Ojca Beyzyma 5/2, 70-391 Szczecin' as string | null,
      dataContact: 'ztzszczecin@wp.pl' as string | null,
    },
    confirmed: true,
  }),
  /** Jak długo trzymamy e-maile i wiadomości z Facebooka (pytanie 18). */
  messagesRetention: answer({
    question: 18,
    topic: 'Jak długo przechowujemy e-maile i wiadomości',
    where: '/polityka-prywatnosci, sekcja „Gdy do nas piszesz”',
    kind: 'text',
    value: 'Przechowujemy ją, dopóki jest potrzebna do kontaktu z Tobą. Jeśli chcesz, usuniemy ją wcześniej: wystarczy, że do nas napiszesz.' as
      | string
      | null,
    confirmed: true,
  }),

  // ── Ankieta przedadopcyjna ─────────────────────────────────────────
  surveyConsent: answer({
    question: 4,
    topic: 'Czy stowarzyszenie akceptuje nową klauzulę RODO i checkbox zgody pod ankietą',
    where: '/adopcja, krok 5 formularza (tekst w src/components/survey/SurveyForm.tsx)',
    kind: 'confirm',
    value: undefined,
    confirmed: false,
  }),
  surveyRetentionMonths: answer({
    question: 5,
    topic: 'Po ilu miesiącach ankieta usuwa się sama',
    where: 'klauzula pod ankietą, /polityka-prywatnosci, panel → Ankiety, codzienny cron',
    kind: 'confirm',
    value: 6,
    confirmed: false,
  }),
  surveyReplyText: answer({
    question: 6,
    topic: 'Czas odpowiedzi po wysłaniu ankiety (teraz 48 godzin)',
    where: '/adopcja, ekran po wysłaniu ankiety',
    kind: 'confirm',
    value: 'Osoba prowadząca adopcję przeczyta Twoje odpowiedzi i odezwie się do Ciebie w ciągu 48 godzin.',
    confirmed: false,
  }),
  surveyMinAge: answer({
    question: 7,
    topic: 'Minimalny wiek osoby wypełniającej ankietę',
    where: '/adopcja, krok 1 formularza (sprawdzanie wieku)',
    kind: 'confirm',
    value: 18,
    confirmed: false,
  }),
  surveyNewFields: answer({
    question: 9,
    topic: 'Nowe pola: e-mail (nieobowiązkowy) i wybór kota',
    where: '/adopcja, krok 1 formularza (pola w src/lib/survey/questions.ts)',
    kind: 'confirm',
    value: undefined,
    confirmed: false,
  }),

  // ── Podstrony ──────────────────────────────────────────────────────
  giftsDropOff: answer({
    question: 12,
    topic: 'Dary rzeczowe: gdzie i kiedy można je przynieść',
    where: '/jak-pomoc, „Dary rzeczowe” → „Gdzie zostawić”',
    kind: 'text',
    value: null as string | null,
    confirmed: false,
  }),
  volunteerTasks: answer({
    question: 13,
    topic: 'Lista zadań wolontariusza',
    where: '/jak-pomoc, „Wolontariat” (tekst zmienia się w panelu: Strona → Wolontariat)',
    kind: 'confirm',
    value: undefined,
    // Zadania z postu stowarzyszenia o wolontariacie w kociarni (16.12.2026), dopisane w panelu.
    confirmed: true,
  }),
  /** Zdanie po „Zadzwoń do nas.” / „Napisz do nas.” na /kontakt. */
  foundCatText: answer({
    question: 14,
    topic: 'Co mówimy osobie, która znalazła kota albo musi oddać kota',
    where: '/kontakt, „Znalazłeś kota albo musisz oddać kota”',
    kind: 'confirm',
    value: 'Powiemy, co możesz zrobić i jakie są kolejne kroki.',
    confirmed: false,
  }),
  /**
   * Dodatkowy akapit pod tym zdaniem, np. dokąd jeszcze można się zwrócić. Tylko słowami
   * stowarzyszenia: nie piszemy, że kociarnia jest pełna, dopóki stowarzyszenie tego nie potwierdzi.
   */
  foundCatMore: answer({
    question: 14,
    topic: 'Dokąd odsyłacie osoby z kotem do oddania (akapit dodatkowy, nieobowiązkowy)',
    where: '/kontakt, pod zdaniem o znalezionym kocie',
    kind: 'optional',
    value: null as string | null,
    confirmed: false,
  }),
  aboutText: answer({
    question: 15,
    topic: 'Tekst „Kim jesteśmy”: kilka zdań o stowarzyszeniu',
    where: '/o-nas, „Kim jesteśmy” (pusta linia = nowy akapit)',
    kind: 'text',
    value: null as string | null,
    confirmed: false,
  }),
  communityCatsText: answer({
    question: 16,
    topic: 'Jak pomagacie kotom wolno żyjącym (2–4 zdania)',
    where: '/o-nas, „Co robimy” → „Pomagamy kotom wolno żyjącym”',
    kind: 'text',
    value: null as string | null,
    confirmed: false,
  }),
  /** `{zbiórka}` zamienia się na tytuł zbiórki z panelu. */
  fundraiserTransferTitle: answer({
    question: 17,
    topic: 'Tytuł przelewu przy zbiórce bez linku do pomagam.pl',
    where: '/jak-pomoc, aktualna zbiórka → „Tytuł przelewu”',
    kind: 'confirm',
    value: '{zbiórka}',
    confirmed: false,
  }),

  // ── Polityka prywatności ───────────────────────────────────────────
  /** Akapit o notatkach z rozmów telefonicznych. null po potwierdzeniu = nie zapisujecie, nic nie dopisujemy. */
  phoneNotes: answer({
    question: 22,
    topic: 'Czy zapisujecie dane osób, które dzwonią (imię, numer, sprawa)',
    where: '/polityka-prywatnosci, „Gdy do nas piszesz”',
    kind: 'optional',
    value: null as string | null,
    confirmed: false,
  }),
} as const;

export type ShelterKey = keyof typeof shelter;
