/**
 * Zbiórka na stronie „Jak pomóc”: zapis (nowa albo zmiana ostatniej) i zakończenie.
 * Najwyżej jedna zbiórka trwa naraz (indeks w bazie). Gdy zmienia się zebrana kwota,
 * zapisujemy też dzień zmiany („stan na 12 grudnia” na stronie).
 */
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { dbErrorMessage, fail, json, readJson, requireTeam } from '../../../lib/panel/api';
import { DESCRIPTION_MAX, POMAGAM_RE, TITLE_MAX } from '../../../lib/panel/fundraiser-model';

const amount = z.number().nonnegative().max(9_999_999_999).nullable();

const actionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('save'),
    id: z.uuid().nullable(),
    title: z.string().trim().min(1).max(TITLE_MAX),
    description: z.string().trim().max(DESCRIPTION_MAX).nullable(),
    catId: z.uuid().nullable(),
    pomagamUrl: z.string().regex(POMAGAM_RE).nullable(),
    goal: amount.refine((v) => v === null || v > 0),
    raised: amount,
    endsAt: z.iso.date().nullable(),
  }),
  z.object({ action: z.literal('end'), id: z.uuid() }),
]);

export const POST: APIRoute = async ({ request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;

  const parsed = actionSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail('Niektóre dane są nieprawidłowe. Sprawdź formularz.');
  const action = parsed.data;

  if (action.action === 'end') {
    const { data, error } = await supabase
      .from('fundraisers')
      .update({ is_active: false, updated_by: user.id })
      .eq('id', action.id)
      .select('*')
      .maybeSingle();
    if (error) return fail(dbErrorMessage(error));
    if (!data) return fail('Nie znaleziono zbiórki.', 404);
    return json(data);
  }

  if (action.catId) {
    const { data: cat } = await supabase.from('cats').select('id').eq('id', action.catId).is('archived_at', null).maybeSingle();
    if (!cat) return fail('Tego kota nie ma już na liście. Wybierz innego albo „Bez kota”.', 409);
  }

  const values: Record<string, unknown> = {
    title: action.title,
    description: action.description,
    cat_id: action.catId,
    pomagam_url: action.pomagamUrl,
    goal_amount: action.goal,
    raised_amount: action.raised,
    ends_at: action.endsAt,
    updated_by: user.id,
  };

  if (action.id) {
    const { data: current } = await supabase.from('fundraisers').select('raised_amount').eq('id', action.id).maybeSingle();
    if (!current) return fail('Nie znaleziono zbiórki.', 404);
    const before = current.raised_amount === null ? null : Number(current.raised_amount);
    if (before !== action.raised) values.raised_updated_at = action.raised === null ? null : new Date().toISOString();
    const { data, error } = await supabase.from('fundraisers').update(values).eq('id', action.id).select('*').maybeSingle();
    if (error) return fail(dbErrorMessage(error));
    if (!data) return fail('Nie znaleziono zbiórki albo brak uprawnień.', 404);
    return json(data);
  }

  // Zbiórka, której ostatni dzień minął, już nie jest na stronie: zamykamy ją, żeby zrobić miejsce na nową.
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  await supabase.from('fundraisers').update({ is_active: false }).eq('is_active', true).lt('ends_at', today);

  values.is_active = true;
  values.raised_updated_at = action.raised === null ? null : new Date().toISOString();
  const { data, error } = await supabase.from('fundraisers').insert(values).select('*').single();
  if (error?.code === '23505') return fail('Na stronie jest już inna zbiórka. Odśwież stronę panelu.', 409);
  if (error) return fail(dbErrorMessage(error));
  return json(data);
};
