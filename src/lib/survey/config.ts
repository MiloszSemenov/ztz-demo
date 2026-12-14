/**
 * Ustawienia ankiety przedadopcyjnej: okres przechowywania i dane do klauzuli RODO.
 * Bez importów z astro:*, bo używa tego też cron (src/lib/maintenance.ts) i przeglądarka.
 */
import { MONTH_FORMS, pluralPl } from '../cat-common';


/**
 * Po ilu miesiącach ankieta usuwa się sama (dzienny cron /api/cron/daily).
 * Do potwierdzenia ze stowarzyszeniem. Ten sam okres pokazuje klauzula RODO i panel.
 */
export const SURVEY_RETENTION_MONTHS = 6;

/** „6 miesięcy”, „3 miesiące” do tekstów. */
export const RETENTION_LABEL = `${SURVEY_RETENTION_MONTHS} ${pluralPl(SURVEY_RETENTION_MONTHS, MONTH_FORMS)}`;

/**
 * Dane do klauzuli informacyjnej. null = brak danych od stowarzyszenia: strona pokazuje
 * wyraźne żółte miejsce „[do uzupełnienia: …]”. Po uzupełnieniu wystarczy wpisać tekst.
 */
export const SURVEY_LEGAL: {
  /** Pełna nazwa administratora danych, np. „Stowarzyszenie … z siedzibą w Szczecinie”. */
  controllerName: string | null;
  /** Adres siedziby administratora. */
  controllerAddress: string | null;
  /** E-mail lub adres do spraw danych osobowych (wgląd, poprawienie, usunięcie). */
  dataContact: string | null;
} = {
  controllerName: 'Stowarzyszenie Społeczno-Ekologiczne „Zwierzęcy Telefon Zaufania”',
  controllerAddress: 'ul. Ojca Beyzyma 5/2, 70-391 Szczecin',
  dataContact: 'ztzszczecin@wp.pl',
};

/** Tekst po wysłaniu ankiety. Czas odpowiedzi do potwierdzenia ze stowarzyszeniem. */
export const SURVEY_REPLY_TEXT = 'Osoba prowadząca adopcję przeczyta Twoje odpowiedzi i odezwie się do Ciebie w ciągu 48 godzin.';

/** Klucz wersji roboczej ankiety w localStorage przeglądarki. */
export const DRAFT_KEY = 'ztz-ankieta-v1';

/** Wysłanie szybsze niż tyle ms od otwarcia formularza = bot (udajemy sukces, nic nie zapisujemy). */
export const MIN_FILL_MS = 4000;

/** Nazwa pola-pułapki na boty (ukryte, człowiek go nie wypełni). */
export const HONEYPOT_FIELD = 'website';
