/**
 * Ustawienia ankiety przedadopcyjnej: okres przechowywania i dane do klauzuli RODO.
 * Bez importów z astro:*, bo używa tego też cron (src/lib/maintenance.ts) i przeglądarka.
 */
import { shelter } from '../../config/shelter';
import { MONTH_FORMS, pluralPl } from '../cat-common';

/**
 * Po ilu miesiącach ankieta usuwa się sama (dzienny cron /api/cron/daily).
 * Wartości od stowarzyszenia są w src/config/shelter.ts; tu tylko nazwy używane w kodzie ankiety.
 */
export const SURVEY_RETENTION_MONTHS = shelter.surveyRetentionMonths.value;

/** „6 miesięcy”, „3 miesiące” do tekstów. */
export const RETENTION_LABEL = `${SURVEY_RETENTION_MONTHS} ${pluralPl(SURVEY_RETENTION_MONTHS, MONTH_FORMS)}`;

/**
 * Dane do klauzuli informacyjnej. null = brak danych od stowarzyszenia: strona pokazuje
 * wyraźne żółte miejsce „[do uzupełnienia: …]”.
 */
export const SURVEY_LEGAL = shelter.legal.value;

/** Tekst po wysłaniu ankiety. */
export const SURVEY_REPLY_TEXT = shelter.surveyReplyText.value;

/** Ankietę wypełnia osoba, która ma co najmniej tyle lat. */
export const SURVEY_MIN_AGE = shelter.surveyMinAge.value;

/** Klucz wersji roboczej ankiety w localStorage przeglądarki. */
export const DRAFT_KEY = 'ztz-ankieta-v1';

/** Wysłanie szybsze niż tyle ms od otwarcia formularza = bot (udajemy sukces, nic nie zapisujemy). */
export const MIN_FILL_MS = 4000;

/** Nazwa pola-pułapki na boty (ukryte, człowiek go nie wypełni). */
export const HONEYPOT_FIELD = 'website';
