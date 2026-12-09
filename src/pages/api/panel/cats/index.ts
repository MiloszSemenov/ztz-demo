/**
 * Zapis kota (nowy albo edycja) razem ze zdjęciami: funkcja save_cat w bazie (jedna transakcja, RLS).
 * Zdjęcia usunięte w formularzu kasujemy ze Storage dopiero po udanym zapisie.
 */
import type { APIRoute } from 'astro';
import { catPayloadSchema } from '../../../../lib/panel/cat-schema';
import { dbErrorMessage, fail, json, readJson, requireTeam } from '../../../../lib/panel/api';
import { PHOTOS_BUCKET, variantsOf } from '../../../../lib/photos';

export const POST: APIRoute = async ({ request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;

  const parsed = catPayloadSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? 'Niektóre dane są nieprawidłowe. Sprawdź formularz.');
  }
  const payload = parsed.data;
  if (payload.photos.some((photo) => !photo.storage_path.startsWith(`cats/${payload.id}/`))) {
    return fail('Nieprawidłowe zdjęcie. Odśwież stronę i spróbuj ponownie.');
  }

  const { data, error } = await auth.supabase.rpc('save_cat', { payload });
  if (error || !data) return fail(dbErrorMessage(error), error?.code === '42501' ? 403 : 400);

  const result = data as { id: string; slug: string; removed_paths: string[] };
  if (result.removed_paths.length) {
    const paths = result.removed_paths.flatMap((path) => Object.values(variantsOf(path)));
    const { error: removeError } = await auth.supabase.storage.from(PHOTOS_BUCKET).remove(paths);
    // Niepowodzenie nie psuje zapisu: pliki bez kota usunie dzienne sprzątanie.
    if (removeError) console.error('[cats/save] storage remove', removeError.message);
  }

  return json({ id: result.id, slug: result.slug });
};
