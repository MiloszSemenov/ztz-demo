/**
 * Wysłanie ankiety przedadopcyjnej z /adopcja (publiczne, bez logowania).
 *
 * Ochrona: ta sama domena (Origin), pole-pułapka i minimalny czas wypełniania (bot dostaje „sukces”,
 * nic się nie zapisuje), walidacja jak w formularzu, limit wysyłek w bazie (trigger, skrót IP).
 * Zapis kluczem publicznym: RLS pozwala gościom tylko wstawić ankietę, nie czytać.
 */
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { createHmac } from 'node:crypto';
import { monthsSince } from '../../lib/cat-common';
import { HONEYPOT_FIELD, MIN_FILL_MS } from '../../lib/survey/config';
import { cleanAnswers, normalizePhone, validateAnswers, validateContact, type SurveyContext } from '../../lib/survey/questions';
import { publishableKey, secretKey } from '../../lib/supabase/config';
import { getPublicSupabase } from '../../lib/supabase/public';

const text = (max: number) => z.string().max(max);

const bodySchema = z.object({
  contact: z.object({
    cat: text(120),
    fullName: text(200),
    phone: text(40),
    email: text(250),
    address: text(400),
    age: text(5),
  }),
  answers: z.record(z.string().max(40), z.string().max(4000)).refine((a) => Object.keys(a).length <= 80),
  consent: z.literal(true),
  startedAt: z.number(),
  [HONEYPOT_FIELD]: z.string().max(500).optional(),
});

const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

const GENERIC_ERROR = 'Nie udało się wysłać ankiety. Sprawdź internet i spróbuj ponownie za chwilę.';

/** Skrót adresu IP do limitu wysyłek: nie da się z niego odczytać adresu. */
function ipHash(ip: string): string {
  let key: string;
  try {
    key = secretKey();
  } catch {
    key = publishableKey();
  }
  return createHmac('sha256', key).update(ip).digest('hex');
}

function clientIp(request: Request, clientAddress: () => string): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;
  try {
    return clientAddress();
  } catch {
    return 'unknown';
  }
}

export const POST: APIRoute = async (context) => {
  const { request, url } = context;

  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return reply({ error: GENERIC_ERROR }, 403);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return reply({ error: GENERIC_ERROR }, 400);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    const consentMissing = parsed.error.issues.some((issue) => issue.path[0] === 'consent');
    return reply({ error: consentMissing ? 'Zaznacz zgodę na przetwarzanie danych.' : 'Sprawdź odpowiedzi w formularzu.' }, 400);
  }
  const body = parsed.data;

  // Bot: udajemy sukces, żeby nie uczył się omijać zabezpieczeń.
  if ((body[HONEYPOT_FIELD] ?? '').trim() !== '' || Date.now() - body.startedAt < MIN_FILL_MS) {
    return reply({ ok: true });
  }

  const supabase = getPublicSupabase();

  // Kot: tylko niezarchiwizowany i nieadoptowany; inaczej ankieta bez kota (baza sprawdza to jeszcze raz).
  let catId: string | null = null;
  const ctx: SurveyContext = { catIsKitten: null };
  if (body.contact.cat) {
    const { data: cat } = await supabase
      .from('cats')
      .select('id, status, birth_date')
      .eq('slug', body.contact.cat)
      .is('archived_at', null)
      .maybeSingle();
    if (cat && cat.status !== 'adoptowany') {
      catId = cat.id as string;
      ctx.catIsKitten = cat.birth_date ? monthsSince(cat.birth_date as string) < 12 : null;
    }
  }

  const errors = { ...validateContact(body.contact), ...validateAnswers(body.answers, ctx) };
  if (Object.keys(errors).length > 0) return reply({ error: 'Sprawdź odpowiedzi w formularzu.', fields: errors }, 400);

  const { error } = await supabase.from('adoption_surveys').insert({
    cat_id: catId,
    full_name: body.contact.fullName.trim(),
    phone: normalizePhone(body.contact.phone),
    email: body.contact.email.trim() || null,
    address: body.contact.address.trim(),
    age: Number(body.contact.age.trim()),
    answers: cleanAnswers(body.answers, ctx),
    ip_hash: ipHash(clientIp(request, () => context.clientAddress)),
  });

  if (error) {
    if (error.message?.includes('ankieta_limit')) {
      return reply(
        { error: 'Z tego urządzenia wysłano już kilka ankiet. Spróbuj ponownie za godzinę albo zadzwoń do nas.' },
        429,
      );
    }
    console.error('[ankieta]', error.code, error.message);
    return reply({ error: GENERIC_ERROR }, 500);
  }
  return reply({ ok: true });
};
