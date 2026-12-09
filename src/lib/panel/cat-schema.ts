/**
 * Walidacja danych kota po stronie serwera (zanim trafią do bazy).
 * Baza ma własne ograniczenia (check, RLS): to pierwsza linia, z czytelnym błędem.
 */
import { z } from 'astro/zod';
import { STATUSES, TEST_RESULTS, YES_NO } from './cat-model';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const shortText = (max: number) => z.string().trim().max(max);
const tags = z.array(z.string().trim().min(1).max(40)).max(12);

export const photoSchema = z.object({
  id: z.uuid(),
  storage_path: z.string().regex(/^cats\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg)$/),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
});

export const catPayloadSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1, 'Wpisz imię kota.').max(60, 'Imię może mieć najwyżej 60 znaków.'),
  sex: z.enum(['kotka', 'kocur'], 'Wybierz: kotka czy kocur.'),
  birth_date: isoDate.nullable(),
  birth_date_approx: z.boolean(),
  description_short: shortText(200),
  status: z.enum(STATUSES),
  vaccinated: z.boolean(),
  chipped: z.boolean(),
  dewormed: z.boolean(),
  neutered: z.boolean(),
  good_with_kids: z.enum(YES_NO),
  good_with_dogs: z.enum(YES_NO),
  good_with_cats: z.enum(YES_NO),
  description: shortText(5000),
  color: shortText(80),
  fiv: z.enum(TEST_RESULTS),
  felv: z.enum(TEST_RESULTS),
  traits: tags,
  preferred_home: tags,
  special_needs: shortText(2000),
  intake_date: isoDate,
  featured: z.boolean(),
  photos: z.array(photoSchema).max(20, 'Najwyżej 20 zdjęć.'),
});

export const catActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status'), status: z.enum(STATUSES) }),
  z.object({ action: z.literal('archive') }),
  z.object({ action: z.literal('restore') }),
  z.object({ action: z.literal('delete') }),
]);

export const uploadRequestSchema = z.object({
  catId: z.uuid(),
  ext: z.enum(['webp', 'jpg']),
});
