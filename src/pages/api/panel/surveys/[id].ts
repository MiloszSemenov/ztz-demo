/**
 * Akcje na ankiecie w panelu: decyzja (pozytywna / odrzucona / z powrotem do rozpatrzenia),
 * przypisanie kota (gdy w ankiecie nie wybrano) i trwałe usunięcie (tylko admin, np. na prośbę osoby).
 * Rezerwacja kota idzie istniejącą akcją `status` w /api/panel/cats/[id].
 */
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { dbErrorMessage, fail, json, readJson, requireTeam } from '../../../../lib/panel/api';
import { SURVEY_STATUSES } from '../../../../lib/panel/survey-model';

const actionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('decide'), status: z.enum(SURVEY_STATUSES) }),
  z.object({ action: z.literal('cat'), catId: z.uuid() }),
  z.object({ action: z.literal('delete') }),
]);

const COLUMNS = 'id, status, decided_at, decided_by_name, cat_id, cat_name';

export const POST: APIRoute = async ({ params, request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;

  const id = z.uuid().safeParse(params.id);
  if (!id.success) return fail('Nie znaleziono ankiety.', 404);
  const parsed = actionSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail('Nieznana operacja.');
  const action = parsed.data;

  if (action.action === 'delete') {
    if (user.role !== 'admin') return fail('Usuwanie ankiet jest dostępne tylko dla administratora.', 403);
    const { data, error } = await supabase.from('adoption_surveys').delete().eq('id', id.data).select('id');
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail('Nie znaleziono ankiety.', 404);
    return json({ ok: true });
  }

  let update: Record<string, unknown>;
  if (action.action === 'decide') {
    const decided = action.status !== 'nowa';
    update = {
      status: action.status,
      decided_at: decided ? new Date().toISOString() : null,
      decided_by: decided ? user.id : null,
      decided_by_name: decided ? user.displayName : null,
    };
  } else {
    const { data: cat } = await supabase.from('cats').select('id, name, status').eq('id', action.catId).is('archived_at', null).maybeSingle();
    if (!cat || cat.status === 'adoptowany') return fail('Tego kota nie można już wybrać.', 409);
    update = { cat_id: cat.id, cat_name: cat.name };
  }

  const { data, error } = await supabase.from('adoption_surveys').update(update).eq('id', id.data).select(COLUMNS).maybeSingle();
  if (error) return fail(dbErrorMessage(error));
  if (!data) return fail('Nie znaleziono ankiety albo brak uprawnień.', 404);
  return json(data);
};
