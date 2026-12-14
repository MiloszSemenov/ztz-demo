/**
 * Ankieta przedadopcyjna: pytania, typy odpowiedzi i walidacja.
 *
 * Jedno źródło prawdy dla formularza na /adopcja, endpointu /api/ankieta i widoku w panelu.
 * Treść pytań z pliku stowarzyszenia (docs/ankieta-adopcyjna.md). Klucze q1…q30 trafiają do bazy
 * (adoption_surveys.answers), więc NIE zmieniaj ich znaczenia; nowe pytanie = nowy klucz.
 * Bez importów z astro:*, bo działa też w przeglądarce.
 */
import { SURVEY_MIN_AGE } from './config';

export type Answers = Record<string, string>;

interface Base {
  id: string;
  label: string;
  /** Dopisek pod pytaniem (mniejszym tekstem). */
  hint?: string;
  /** Pytanie widoczne tylko przy danej odpowiedzi na inne pytanie. */
  showIf?: { id: string; value: string };
  /** Pytania o kociaka (23–24): patrz KITTEN_QUESTIONS_ALWAYS. */
  kitten?: boolean;
}

export type Question =
  | (Base & { type: 'choice'; options: { value: string; label: string }[] })
  /** Tak/Nie; przy „Nie” opcjonalne pole „Chcesz coś dopisać?”. */
  | (Base & { type: 'yesno' })
  /** Tak/Nie; przy „Tak” wymagane pole z dopiskiem (np. „Jakie?”). */
  | (Base & { type: 'yesnoDetail'; detail: string })
  | (Base & { type: 'text' })
  | (Base & { type: 'short' });

export interface Step {
  title: string;
  questions: Question[];
}

/**
 * Pytania 23–24 o kociaka: false = tylko, gdy wybrany kot ma mniej niż rok, kot nie jest wybrany
 * albo jego wiek jest nieznany (dorosłego kota nie ma sensu o to pytać). true = zawsze, jak w papierze.
 * Do potwierdzenia ze stowarzyszeniem (docs/do-ustalenia-ze-stowarzyszeniem.md).
 */
export const KITTEN_QUESTIONS_ALWAYS = false;

export const YES = 'tak';
export const NO = 'nie';
const YES_NO_OPTIONS = [
  { value: YES, label: 'Tak' },
  { value: NO, label: 'Nie' },
];

/** Klucz dopisku przy odpowiedzi (np. „Jakie?” albo „Chcesz coś dopisać?”). */
export const moreKey = (id: string) => `${id}_more`;
/** Klucz komentarza na końcu ankiety (opcjonalny). */
export const COMMENT_KEY = 'uwagi';

export const TEXT_MAX = 2000;
export const SHORT_MAX = 200;

/** Krok 1 (kot i dane kontaktowe) ma osobne pola w bazie; tu kroki 2–5. */
export const CONTACT_STEP_TITLE = 'Kot i dane kontaktowe';

export const STEPS: Step[] = [
  {
    title: 'Dom i domownicy',
    questions: [
      {
        id: 'q1',
        type: 'choice',
        label: 'Czy mieszkasz w domu, czy w mieszkaniu?',
        options: [
          { value: 'dom', label: 'Dom' },
          { value: 'mieszkanie', label: 'Mieszkanie' },
        ],
      },
      {
        id: 'q2',
        type: 'choice',
        label: 'Czy dom/mieszkanie jest własnościowe, czy wynajmowane?',
        options: [
          { value: 'wlasnosciowe', label: 'Własnościowe' },
          { value: 'wynajmowane', label: 'Wynajmowane' },
        ],
      },
      {
        id: 'q3',
        type: 'yesno',
        label: 'Czy właściciel mieszkania zgadza się na posiadanie kota?',
        showIf: { id: 'q2', value: 'wynajmowane' },
      },
      { id: 'q4', type: 'text', label: 'Ile osób mieszka z Tobą? W jakim są wieku?', hint: 'Również dzieci.' },
      {
        id: 'q5',
        type: 'yesno',
        label: 'Czy wszyscy domownicy akceptują fakt adopcji kota i godzą się na jego zamieszkanie pod wspólnym dachem?',
      },
      {
        id: 'q6',
        type: 'choice',
        label: 'Czy ktoś z rodziny ma alergię na kocią ślinę bądź sierść?',
        options: [
          { value: YES, label: 'Tak' },
          { value: NO, label: 'Nie' },
          { value: 'nie_wiem', label: 'Nie wiem' },
        ],
      },
      { id: 'q7', type: 'yesnoDetail', label: 'Czy w Twoim domu są inne zwierzęta?', detail: 'Jakie?' },
      { id: 'q8', type: 'short', label: 'Na którym piętrze mieszkasz?' },
      {
        id: 'q9',
        type: 'text',
        label: 'Czy planujesz zabezpieczyć okna, balkon, taras itp., aby uniemożliwić kotu wypadnięcie? Jak planujesz to zrobić?',
      },
      {
        id: 'q10',
        type: 'yesnoDetail',
        label: 'Czy kot będzie miał możliwość swobodnego wychodzenia na zewnątrz bez opieki?',
        detail: 'Czy okolica jest bezpieczna? Opisz ją krótko.',
      },
    ],
  },
  {
    title: 'Doświadczenie',
    questions: [
      {
        id: 'q11',
        type: 'text',
        label: 'Czy w Twojej rodzinie były wcześniej zwierzęta? Jeśli tak, to jakie? Jakie były ich losy?',
      },
      {
        id: 'q12',
        type: 'yesnoDetail',
        label: 'Czy oddałeś/aś kiedykolwiek swojego zwierzaka do schroniska?',
        detail: 'Jaki był powód?',
      },
      { id: 'q13', type: 'yesnoDetail', label: 'Czy adoptowałeś/aś już kiedyś zwierzaka?', detail: 'Skąd?' },
      { id: 'q14', type: 'text', label: 'Jaki jest Twój stosunek do relacji kot–dziecko, kot–noworodek?' },
      { id: 'q15', type: 'text', label: 'Co zrobisz z kotem, jeśli się przeprowadzisz?' },
    ],
  },
  {
    title: 'Codzienna opieka i koszty',
    questions: [
      {
        id: 'q16',
        type: 'choice',
        label:
          'Czy posiadasz niezbędne akcesoria dla kota, m.in. drapak, kuwetę, transporter, zabawki, cążki/nożyczki do pazurków?',
        options: [
          { value: 'mam', label: 'Mam' },
          { value: 'kupie', label: 'Kupię przed adopcją' },
          { value: NO, label: 'Nie' },
        ],
      },
      {
        id: 'q17',
        type: 'yesno',
        label:
          'Czy jesteś przygotowany/a na wydatki związane z koniecznymi szczepieniami, regularnym odrobaczaniem kota oraz z ewentualnymi chorobami kota?',
        hint: 'Nie są to małe wydatki! Ochrona zdrowia jest droga.',
      },
      {
        id: 'q18',
        type: 'yesno',
        label:
          'Czy jesteś finansowo przygotowany/a na comiesięczne dodatkowe wydatki związane z zamieszkaniem kota, tj. żwirek, karma, akcesoria itp.?',
      },
      { id: 'q19', type: 'text', label: 'Czym zamierzasz karmić kota? Podaj rodzaj karmy.' },
      { id: 'q20', type: 'text', label: 'Jaki jest Twój stosunek do kastracji/sterylizacji zwierząt?' },
      {
        id: 'q21',
        type: 'text',
        label: 'Co będzie się działo z kotem podczas Twoich dłuższych niż 1–2-dniowe wyjazdów, wakacji?',
      },
      { id: 'q22', type: 'short', label: 'Ile godzin dziennie maksymalnie kot będzie przebywał sam w domu?' },
    ],
  },
  {
    title: 'Zobowiązania',
    questions: [
      {
        id: 'q23',
        type: 'yesno',
        kitten: true,
        label: 'Czy jesteś świadomy/a, że mały kociak potrzebuje znacznie więcej uwagi i zabawy niż kot dorosły?',
      },
      {
        id: 'q24',
        type: 'yesno',
        kitten: true,
        label:
          'Czy jesteś świadomy/a, że mały kociak może obgryzać kwiatki, drapać meble, niszczyć bibeloty, skakać po firankach, chodzić po stołach, podkradać jedzenie, a także że zdarza mu się nie zdążyć do kuwety itd.?',
      },
      {
        id: 'q25',
        type: 'yesno',
        hint: 'Koty w nowym miejscu mogą odczuwać lęk, być zestresowane nawet przez dłuższy czas, załatwić swoje potrzeby nie tam, gdzie trzeba, mogą coś zniszczyć itd. W tym czasie kot powinien mieć zapewnione spokojne miejsce, gdzie będzie jego azyl, nikt nie powinien go na siłę do niczego zmuszać, kot powinien mieć możliwość spokojnego zapoznania się z domem.',
        label:
          'Czy jesteś w stanie być wyrozumiały/a dla niego, uszanujesz jego obawy, dasz mu szansę pokochania Ciebie i dostosowania się do nowych warunków życiowych?',
      },
      {
        id: 'q26',
        type: 'yesno',
        hint: 'Kot potrzebuje od Ciebie czegoś więcej niż jedzenie, woda i miejsce do spania. Potrzebuje być przede wszystkim jednym z członków Twojej rodziny.',
        label:
          'Czy jesteś w stanie dać mu miłość i otoczyć go opieką oraz być za niego odpowiedzialny/a do końca jego życia (mając świadomość, że koty żyją nawet 18+ lat)?',
      },
      {
        id: 'q27',
        type: 'yesno',
        label:
          'Czy jesteś gotowy/a podpisać umowę adopcyjną, w której ważnym punktem będzie deklaracja kastracji/sterylizacji kota (o ile zabieg nie został wcześniej wykonany) oraz że kot nigdy nie trafi na ulicę albo do schroniska, a w razie, gdybyś jednak nie mógł/mogła go zatrzymać, oddasz go wyłącznie przedstawicielowi Stowarzyszenia Zwierzęcy Telefon Zaufania?',
      },
      { id: 'q28', type: 'yesno', label: 'Czy godzisz się na ewentualną wizytę wolontariusza ZTZ w Twoim domu?' },
      {
        id: 'q29',
        type: 'yesno',
        label:
          'Czy przy adopcji kota jesteś w stanie zobowiązać się do utrzymania w miarę stałego kontaktu ze Zwierzęcym Telefonem Zaufania w celu przekazywania informacji o stanie zdrowia zwierzęcia, adaptacji w nowym miejscu zamieszkania itp.?',
      },
      {
        id: 'q30',
        type: 'yesno',
        hint: 'Dotyczy kota ozdrowieńca, czyli takiego, który wyzdrowiał z ciężkiej choroby. Jego krew może kiedyś uratować innego kota.',
        label:
          'Czy po adopcji jesteś w stanie zobowiązać się do utrzymania stałego kontaktu ze Zwierzęcym Telefonem Zaufania na wypadek, gdyby kot (jego surowica z krwi) był potrzebny do ratowania życia innego kota?',
      },
    ],
  },
];

/** Wszystkie kroki formularza (1 = dane kontaktowe, 2–5 = pytania). */
export const STEP_TITLES = [CONTACT_STEP_TITLE, ...STEPS.map((step) => step.title)];

export interface SurveyContext {
  /** Wybrany kot ma mniej niż rok; null = kot niewybrany albo wiek nieznany. */
  catIsKitten: boolean | null;
}

export function isVisible(question: Question, answers: Answers, ctx: SurveyContext): boolean {
  if (question.showIf && answers[question.showIf.id] !== question.showIf.value) return false;
  if (question.kitten && !KITTEN_QUESTIONS_ALWAYS && ctx.catIsKitten === false) return false;
  return true;
}

export function optionsOf(question: Question): { value: string; label: string }[] {
  if (question.type === 'choice') return question.options;
  if (question.type === 'yesno' || question.type === 'yesnoDetail') return YES_NO_OPTIONS;
  return [];
}

/** Etykieta odpowiedzi do panelu: „Tak”, „Kupię przed adopcją” albo sam tekst. */
export function answerLabel(question: Question, answers: Answers): string {
  const value = answers[question.id] ?? '';
  const option = optionsOf(question).find((o) => o.value === value);
  return option ? option.label : value;
}

/** Czy przy tej odpowiedzi pokazać pole dopisku, i czy jest wymagane. */
export function moreField(question: Question, answers: Answers): { label: string; required: boolean } | null {
  const value = answers[question.id];
  if (question.type === 'yesnoDetail' && value === YES) return { label: question.detail, required: true };
  if (question.type === 'yesno' && value === NO) return { label: 'Chcesz coś dopisać?', required: false };
  return null;
}

export type Errors = Record<string, string>;

const filled = (value: string | undefined) => (value ?? '').trim().length > 0;

/** Walidacja jednego kroku z pytaniami (index w STEPS). Klucz błędu = klucz pola. */
export function validateStep(index: number, answers: Answers, ctx: SurveyContext): Errors {
  const errors: Errors = {};
  for (const question of STEPS[index]?.questions ?? []) {
    if (!isVisible(question, answers, ctx)) continue;
    const value = answers[question.id];
    const options = optionsOf(question);
    if (options.length > 0) {
      if (!options.some((o) => o.value === value)) {
        errors[question.id] = 'Wybierz odpowiedź.';
        continue;
      }
      const more = moreField(question, answers);
      const moreValue = answers[moreKey(question.id)] ?? '';
      if (more?.required && !filled(moreValue)) errors[moreKey(question.id)] = 'Dopisz odpowiedź.';
      if (moreValue.length > TEXT_MAX) errors[moreKey(question.id)] = `Najwyżej ${TEXT_MAX} znaków.`;
    } else {
      const max = question.type === 'short' ? SHORT_MAX : TEXT_MAX;
      if (!filled(value)) errors[question.id] = 'Napisz odpowiedź.';
      else if (value.length > max) errors[question.id] = `Najwyżej ${max} znaków.`;
    }
  }
  return errors;
}

export function validateAnswers(answers: Answers, ctx: SurveyContext): Errors {
  const errors = Object.assign({}, ...STEPS.map((_, i) => validateStep(i, answers, ctx))) as Errors;
  if ((answers[COMMENT_KEY] ?? '').length > TEXT_MAX) errors[COMMENT_KEY] = `Najwyżej ${TEXT_MAX} znaków.`;
  return errors;
}

/**
 * Odpowiedzi do zapisu: tylko widoczne pytania i ich dopiski, przycięte.
 * (Np. dopisek „Jakie?” po zmianie odpowiedzi z „Tak” na „Nie” nie trafia do bazy).
 */
export function cleanAnswers(answers: Answers, ctx: SurveyContext): Answers {
  const clean: Answers = {};
  for (const step of STEPS) {
    for (const question of step.questions) {
      if (!isVisible(question, answers, ctx)) continue;
      const value = (answers[question.id] ?? '').trim();
      if (value) clean[question.id] = value;
      const more = (answers[moreKey(question.id)] ?? '').trim();
      if (more && moreField(question, answers)) clean[moreKey(question.id)] = more;
    }
  }
  const comment = (answers[COMMENT_KEY] ?? '').trim();
  if (comment) clean[COMMENT_KEY] = comment;
  return clean;
}

// ── Krok 1: kot i dane kontaktowe ─────────────────────────────────────

export interface Contact {
  /** Slug kota albo '' = „Jeszcze nie wybrałem/am”. */
  cat: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  age: string;
}

export const EMPTY_CONTACT: Contact = { cat: '', fullName: '', phone: '', email: '', address: '', age: '' };

/** Cyfry numeru bez spacji i kresek; „+48 600 123 456” → 11 cyfr. */
const phoneDigits = (phone: string) => phone.replace(/[\s\-()]/g, '');

export function validateContact(contact: Contact): Errors {
  const errors: Errors = {};
  const name = contact.fullName.trim();
  if (name.length < 2) errors.fullName = 'Wpisz imię i nazwisko.';
  else if (name.length > 120) errors.fullName = 'Najwyżej 120 znaków.';

  const phone = phoneDigits(contact.phone.trim());
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = 'Wpisz numer telefonu, np. 600 123 456.';

  const email = contact.email.trim();
  if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = 'Sprawdź adres e-mail albo zostaw to pole puste.';
  }

  const address = contact.address.trim();
  if (address.length < 3) errors.address = 'Wpisz adres.';
  else if (address.length > 300) errors.address = 'Najwyżej 300 znaków.';

  const age = Number(contact.age.trim());
  if (!/^\d{1,3}$/.test(contact.age.trim())) errors.age = 'Wpisz wiek liczbą.';
  else if (age < SURVEY_MIN_AGE) errors.age = 'Ankietę może wypełnić osoba pełnoletnia.';
  else if (age > 120) errors.age = 'Sprawdź wiek.';
  return errors;
}

/** Numer zapisywany w bazie: bez spacji i kresek (do linków tel:/sms:). */
export const normalizePhone = (phone: string) => phoneDigits(phone.trim());
