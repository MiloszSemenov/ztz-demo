/**
 * Szybkie akcje na kocie: zmiana statusu (z listy), archiwizacja, przywrócenie,
 * trwałe usunięcie (tylko admin; baza i tak odrzuci próbę edytorki).
 */
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { catActionSchema } from '../../../../lib/panel/cat-schema';
import { dbErrorMessage, fail, json, readJson, requireTeam } from '../../../../lib/panel/api';
import { PHOTOS_BUCKET } from '../../../../lib/photos';

export const POST: APIRoute = async ({ params, request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;

  const id = z.uuid().safeParse(params.id);
  if (!id.success) return fail('Nie znaleziono kota.', 404);
  const parsed = catActionSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail('Nieznana operacja.');
  const action = parsed.data;

  if (action.action === 'delete') {
    if (user.role !== 'admin') return fail('Trwałe usuwanie jest dostępne tylko dla administratora.', 403);
    const { data, error } = await supabase.from('cats').delete().eq('id', id.data).not('archived_at', 'is', null).select('id');
    if (error) return fail(dbErrorMessage(error));
    if (!data?.length) return fail('Usunąć można tylko kota z archiwum.', 409);
    // Pliki zdjęć: cały folder kota.
    const folder = `cats/${id.data}`;
    const { data: files } = await supabase.storage.from(PHOTOS_BUCKET).list(folder, { limit: 1000 });
    if (files?.length) {
      await supabase.storage.from(PHOTOS_BUCKET).remove(files.map((file) => `${folder}/${file.name}`));
    }
    return json({ ok: true });
  }

  const update =
    action.action === 'status'
      ? { status: action.status }
      : { archived_at: action.action === 'archive' ? new Date().toISOString() : null };

  const { data, error } = await supabase
    .from('cats')
    .update(update)
    .eq('id', id.data)
    .select('id, name, status, archived_at')
    .maybeSingle();
  if (error) return fail(dbErrorMessage(error));
  if (!data) return fail('Nie znaleziono kota albo brak uprawnień.', 404);
  return json(data);
};
