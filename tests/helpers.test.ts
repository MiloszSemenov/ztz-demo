/**
 * Funkcje pomocnicze strony i panelu: odmiana, wiek kota, kwoty, telefony, numer konta,
 * ścieżki zdjęć, adres powrotu po zalogowaniu, sprzątanie ankiet.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageShort, daysSince, monthsSince, pluralPl, statusLabel, YEAR_FORMS } from '../src/lib/cat-common';
import { ageGroup, isLongWaiting, paragraphs, sexAndAge } from '../src/lib/format';
import { approxToBirthDate, birthDateToApprox, payloadFromForm, emptyForm, validateForm as validateCat } from '../src/lib/panel/cat-model';
import { formatAccount, isPhone, validateContact as validateSiteContact } from '../src/lib/panel/content-model';
import { parseAmount, validateForm as validateFundraiser, EMPTY_FORM } from '../src/lib/panel/fundraiser-model';
import { formatPhone, phoneHref } from '../src/lib/panel/survey-model';
import { safeNext } from '../src/lib/panel/auth-errors';
import { photoPaths, publicUrl, variantsOf } from '../src/lib/photos';
import { cleanupSurveys, photoIdFromFileName } from '../src/lib/maintenance';
import { SURVEY_RETENTION_MONTHS } from '../src/lib/survey/config';

const today = new Date(2026, 11, 16); // 16 grudnia 2026, czas lokalny

test('odmiana liczebników', () => {
  const years = [1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 112, 122].map((n) => `${n} ${pluralPl(n, YEAR_FORMS)}`);
  assert.deepEqual(years, ['1 rok', '2 lata', '4 lata', '5 lat', '11 lat', '12 lat', '14 lat', '21 lat', '22 lata', '25 lat', '112 lat', '122 lata']);
});

test('status w rodzaju kota', () => {
  assert.equal(statusLabel('zarezerwowany', 'kotka'), 'Zarezerwowana');
  assert.equal(statusLabel('adoptowany', 'kocur'), 'Adoptowany');
  assert.equal(statusLabel('adoptowany', null), 'Adoptowany');
});

test('pełne miesiące i dni od daty', () => {
  assert.equal(monthsSince('2026-11-16', today), 1);
  assert.equal(monthsSince('2026-11-17', today), 0);
  assert.equal(monthsSince('2025-12-16', today), 12);
  assert.equal(monthsSince('2027-01-01', today), 0, 'data w przyszłości: 0');
  assert.equal(daysSince('2026-12-15', today), 1);
  assert.equal(daysSince('2026-01-01', today), 349);
});

test('wiek kota w skrócie', () => {
  assert.equal(ageShort(null, false, today), null);
  assert.equal(ageShort('2026-12-01', false, today), '1 miesiąc', 'świeżo urodzony: co najmniej 1 miesiąc');
  assert.equal(ageShort('2026-07-16', true, today), 'ok. 5 miesięcy');
  assert.equal(ageShort('2024-06-01', true, today), 'ok. 2 lata');
});

test('grupa wieku i opis płci', () => {
  assert.equal(ageGroup({ birthDate: null }, today), null);
  assert.equal(ageGroup({ birthDate: '2026-06-01' }, today), 'kocie');
  assert.equal(ageGroup({ birthDate: '2020-01-01' }, today), 'dorosly');
  assert.equal(ageGroup({ birthDate: '2016-12-16' }, today), 'senior');
  assert.equal(sexAndAge({ sex: 'kotka', birthDate: '2026-06-16', birthDateApprox: true }, today), 'Koteczka · ok. 6 miesięcy');
  assert.equal(sexAndAge({ sex: 'kocur', birthDate: null, birthDateApprox: false }, today), 'Kocur');
});

test('„długo czeka na dom”: ponad 180 dni i bez domu', () => {
  assert.equal(isLongWaiting({ status: 'do_adopcji', intakeDate: '2026-06-01' }, today), true);
  assert.equal(isLongWaiting({ status: 'do_adopcji', intakeDate: '2026-11-01' }, today), false);
  assert.equal(isLongWaiting({ status: 'adoptowany', intakeDate: '2020-01-01' }, today), false);
});

test('akapity z tekstu z panelu', () => {
  assert.deepEqual(paragraphs('Pierwszy\r\n\r\nDrugi\n  \nTrzeci'), ['Pierwszy', 'Drugi', 'Trzeci']);
  assert.deepEqual(paragraphs(null), []);
});

test('wiek szacunkowy: wpisany i odczytany wraca taki sam', () => {
  for (const [value, unit] of [[1, 'm'], [6, 'm'], [11, 'm'], [1, 'y'], [2, 'y'], [15, 'y']] as const) {
    const iso = approxToBirthDate(value, unit, today);
    assert.deepEqual(birthDateToApprox(iso, today), { value, unit }, `${value} ${unit}`);
  }
});

test('formularz kota: wymagane imię i płeć, data nie z przyszłości', () => {
  const form = emptyForm('00000000-0000-4000-8000-000000000000');
  const errors = validateCat(form);
  assert.ok(errors.name);
  assert.ok(errors.sex);
  const ok = { ...form, name: ' Rysiu ', sex: 'kocur' as const };
  assert.deepEqual(validateCat(ok), {});
  assert.ok(validateCat({ ...ok, ageMode: 'date', birthDate: '2999-01-01' }).age);
  assert.equal(payloadFromForm(ok).name, 'Rysiu');
});

test('kwoty zbiórki', () => {
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('5000'), 5000);
  assert.equal(parseAmount('6 200,50 zł'), 6200.5);
  assert.equal(parseAmount('6 200 zł'), 6200);
  assert.ok(Number.isNaN(parseAmount('pięć')));
  assert.ok(Number.isNaN(parseAmount('1,234')));
});

test('formularz zbiórki: tytuł, link pomagam.pl, kwoty', () => {
  assert.ok(validateFundraiser(EMPTY_FORM).title);
  const ok = { ...EMPTY_FORM, title: 'Na operację łapy', pomagamUrl: 'https://pomagam.pl/lapa-rysia', goal: '5000' };
  assert.deepEqual(validateFundraiser(ok), {});
  assert.ok(validateFundraiser({ ...ok, pomagamUrl: 'https://zrzutka.pl/abc' }).pomagamUrl);
  assert.ok(validateFundraiser({ ...ok, goal: '0' }).goal);
});

test('numer konta: 26 cyfr, zapis w grupach', () => {
  assert.equal(formatAccount('85939600070017093420000001'), '85 9396 0007 0017 0934 2000 0001');
  assert.equal(formatAccount('PL 85 9396 0007 0017 0934 2000 0001'), '85 9396 0007 0017 0934 2000 0001');
  assert.equal(formatAccount('85 9396 0007'), null);
});

test('dane kontaktowe strony z panelu', () => {
  assert.equal(isPhone('668 251 139'), true);
  assert.equal(isPhone('+48 668-251-139'), true);
  assert.equal(isPhone('668 25'), false);
  const form = {
    phones: [{ number: '668 251 139', person: 'Ania' }],
    email: 'ztzszczecin@wp.pl',
    bankAccount: '85 9396 0007 0017 0934 2000 0001',
    transferTitle: 'Darowizna na cele statutowe',
    recipient: '',
  };
  assert.deepEqual(validateSiteContact(form), {});
  assert.ok(validateSiteContact({ ...form, phones: [{ number: '12', person: '' }] }).phones?.[0]);
});

test('telefon z ankiety w panelu: link i zapis', () => {
  assert.equal(phoneHref('600123456', 'tel'), 'tel:+48600123456');
  assert.equal(phoneHref('+49301234567', 'sms'), 'sms:+49301234567');
  assert.equal(formatPhone('600123456'), '600 123 456');
  assert.equal(formatPhone('48600123456'), '+48 600 123 456');
});

test('adres powrotu po zalogowaniu: tylko wewnątrz panelu', () => {
  assert.equal(safeNext('/panel/ankiety/abc?x=1'), '/panel/ankiety/abc?x=1');
  assert.equal(safeNext(null), '/panel');
  assert.equal(safeNext('https://example.com/panel'), '/panel');
  assert.equal(safeNext('//example.com/panel'), '/panel');
  assert.equal(safeNext('/koty'), '/panel');
});

test('ścieżki zdjęć', () => {
  const paths = photoPaths('kot', 'foto', 'webp');
  assert.deepEqual(paths, { full: 'cats/kot/foto.webp', sm: 'cats/kot/foto_sm.webp', og: 'cats/kot/foto_og.jpg' });
  assert.deepEqual(variantsOf(paths.full), paths);
  for (const path of Object.values(paths)) assert.equal(photoIdFromFileName(path.split('/').pop()!), 'foto');
  assert.equal(publicUrl('https://x.supabase.co/storage', 'cats/a b/c.jpg'), 'https://x.supabase.co/storage/cats/a%20b/c.jpg');
});

test('sprzątanie ankiet: granica okresu przechowywania i skrótu IP', async () => {
  const calls: { op: string; column: string; value: string }[] = [];
  // Minimalny udawany klient Supabase: zapisuje warunki zapytań.
  const query = (op: string) => {
    const chain = {
      lt: (column: string, value: string) => (calls.push({ op, column, value }), chain),
      not: () => chain,
      select: async () => ({ data: [{ id: '1' }], error: null }),
    };
    return chain;
  };
  const admin = { from: () => ({ delete: () => query('delete'), update: () => query('update') }) };
  const now = new Date('2026-12-16T12:00:00Z');
  const result = await cleanupSurveys(admin as never, now);
  assert.deepEqual(result, { deleted: 1, ipCleared: 1 });

  const expectedCutoff = new Date(now);
  expectedCutoff.setMonth(expectedCutoff.getMonth() - SURVEY_RETENTION_MONTHS);
  assert.deepEqual(calls, [
    { op: 'delete', column: 'created_at', value: expectedCutoff.toISOString() },
    { op: 'update', column: 'created_at', value: '2026-12-15T12:00:00.000Z' },
  ]);
});
