/**
 * Ankieta przedadopcyjna: walidacja kroku 1 (dane kontaktowe), pytań i czyszczenie odpowiedzi przed zapisem.
 * Ta sama logika działa w formularzu i w /api/ankieta, więc błąd tutaj = ankieta, której nie da się wysłać.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMENT_KEY,
  EMPTY_CONTACT,
  NO,
  STEPS,
  TEXT_MAX,
  YES,
  cleanAnswers,
  isVisible,
  moreKey,
  normalizePhone,
  validateAnswers,
  validateContact,
  validateStep,
  type Answers,
  type Question,
} from '../src/lib/survey/questions';
import { SURVEY_MIN_AGE } from '../src/lib/survey/config';

const contact = { ...EMPTY_CONTACT, fullName: 'Anna Nowak', phone: '600 123 456', address: 'ul. Kocia 1, Szczecin', age: '34' };
const anyCat = { catIsKitten: null };
const adultCat = { catIsKitten: false };

/** Poprawne odpowiedzi na wszystkie pytania (najprostsze: pierwsza opcja albo krótki tekst). */
function fullAnswers(): Answers {
  const answers: Answers = {};
  for (const step of STEPS) {
    for (const q of step.questions) {
      if (q.type === 'choice') answers[q.id] = q.options[0].value;
      else if (q.type === 'yesno' || q.type === 'yesnoDetail') answers[q.id] = YES;
      else answers[q.id] = 'odpowiedź';
      if (q.type === 'yesnoDetail') answers[moreKey(q.id)] = 'dopisek';
    }
  }
  return answers;
}

const question = (id: string): Question => {
  const found = STEPS.flatMap((s) => s.questions).find((q) => q.id === id);
  assert.ok(found, `brak pytania ${id}`);
  return found;
};

test('pytania mają unikalne klucze q1…q30 (klucze trafiają do bazy)', () => {
  const ids = STEPS.flatMap((s) => s.questions.map((q) => q.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, Array.from({ length: 30 }, (_, i) => `q${i + 1}`));
});

test('poprawne dane kontaktowe przechodzą', () => {
  assert.deepEqual(validateContact(contact), {});
  assert.deepEqual(validateContact({ ...contact, phone: '+48 600-123-456', email: 'anna@example.pl' }), {});
});

test('dane kontaktowe: puste i błędne pola', () => {
  const errors = validateContact(EMPTY_CONTACT);
  assert.deepEqual(Object.keys(errors).sort(), ['address', 'age', 'fullName', 'phone']);
  assert.ok(validateContact({ ...contact, phone: '12345' }).phone);
  assert.ok(validateContact({ ...contact, email: 'anna@' }).email);
  assert.equal(validateContact({ ...contact, email: '' }).email, undefined, 'e-mail jest nieobowiązkowy');
});

test('wiek: liczba, co najmniej minimalny, rozsądny', () => {
  assert.ok(validateContact({ ...contact, age: 'trzydzieści' }).age);
  assert.ok(validateContact({ ...contact, age: String(SURVEY_MIN_AGE - 1) }).age);
  assert.equal(validateContact({ ...contact, age: String(SURVEY_MIN_AGE) }).age, undefined);
  assert.ok(validateContact({ ...contact, age: '150' }).age);
});

test('numer telefonu zapisywany bez spacji i kresek', () => {
  assert.equal(normalizePhone(' 600 123-456 '), '600123456');
  assert.equal(normalizePhone('+48 (600) 123 456'), '+48600123456');
});

test('pełna ankieta przechodzi walidację', () => {
  assert.deepEqual(validateAnswers(fullAnswers(), anyCat), {});
});

test('pusta ankieta: błąd przy każdym widocznym pytaniu', () => {
  const errors = validateAnswers({}, anyCat);
  const visible = STEPS.flatMap((s) => s.questions).filter((q) => isVisible(q, {}, anyCat));
  assert.deepEqual(Object.keys(errors).sort(), visible.map((q) => q.id).sort());
});

test('odpowiedź spoza listy opcji jest błędem', () => {
  const answers = { ...fullAnswers(), q1: 'zamek' };
  assert.ok(validateStep(0, answers, anyCat).q1);
});

test('„Tak” w pytaniu z dopiskiem wymaga dopisku, „Nie” nie', () => {
  const answers = fullAnswers();
  delete answers[moreKey('q7')];
  assert.ok(validateAnswers(answers, anyCat)[moreKey('q7')]);
  assert.deepEqual(validateAnswers({ ...answers, q7: NO }, anyCat), {});
});

test('pytanie o zgodę właściciela tylko przy wynajmowanym mieszkaniu', () => {
  const q3 = question('q3');
  assert.equal(isVisible(q3, { q2: 'wlasnosciowe' }, anyCat), false);
  assert.equal(isVisible(q3, { q2: 'wynajmowane' }, anyCat), true);
  const answers: Answers = { ...fullAnswers(), q2: 'wynajmowane' };
  delete answers.q3;
  assert.ok(validateAnswers(answers, anyCat).q3);
});

test('pytania o kociaka znikają przy dorosłym kocie', () => {
  const kittenIds = STEPS.flatMap((s) => s.questions).filter((q) => q.kitten).map((q) => q.id);
  assert.deepEqual(kittenIds, ['q23', 'q24']);
  const answers = fullAnswers();
  for (const id of kittenIds) delete answers[id];
  assert.deepEqual(validateAnswers(answers, adultCat), {});
  assert.ok(validateAnswers(answers, { catIsKitten: true }).q23);
  assert.ok(validateAnswers(answers, anyCat).q23, 'kot niewybrany albo wiek nieznany: pytamy');
});

test('limit długości tekstu i komentarza', () => {
  const long = 'x'.repeat(TEXT_MAX + 1);
  assert.ok(validateAnswers({ ...fullAnswers(), q4: long }, anyCat).q4);
  assert.ok(validateAnswers({ ...fullAnswers(), [COMMENT_KEY]: long }, anyCat)[COMMENT_KEY]);
});

test('do bazy trafiają tylko widoczne pytania i ich dopiski, przycięte', () => {
  const answers: Answers = {
    ...fullAnswers(),
    q2: 'wlasnosciowe',
    q3: YES, // niewidoczne (mieszkanie własnościowe)
    q7: NO,
    [moreKey('q7')]: 'stary dopisek po zmianie na Nie',
    q4: '  dwie osoby  ',
    [COMMENT_KEY]: '  ',
    nieznany_klucz: 'śmieci',
  };
  const clean = cleanAnswers(answers, adultCat);
  assert.equal(clean.q3, undefined);
  assert.equal(clean[moreKey('q7')], undefined);
  assert.equal(clean.q4, 'dwie osoby');
  assert.equal(clean[COMMENT_KEY], undefined);
  assert.equal(clean.nieznany_klucz, undefined);
  assert.equal(clean.q23, undefined, 'pytania o kociaka przy dorosłym kocie');
});
