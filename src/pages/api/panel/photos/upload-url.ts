/**
 * Jednorazowe adresy do wysłania zdjęcia (duże, miniatura, podgląd na Facebooka).
 * Przeglądarka wysyła pliki prosto do Supabase Storage z paskiem postępu, bez żadnego klucza.
 * Adres tworzy sesja zalogowanej osoby, więc obowiązują zasady bucketu (tylko zespół).
 */
import type { APIRoute } from 'astro';
import { uploadRequestSchema } from '../../../../lib/panel/cat-schema';
import { fail, json, readJson, requireTeam } from '../../../../lib/panel/api';
import { PHOTOS_BUCKET, photoPaths } from '../../../../lib/photos';
import { storagePublicBase } from '../../../../lib/supabase/config';

export const POST: APIRoute = async ({ request, locals }) => {
  const auth = requireTeam(locals);
  if (auth instanceof Response) return auth;

  const parsed = uploadRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail('Nieprawidłowe zdjęcie.');
  const { catId, ext } = parsed.data;

  const photoId = crypto.randomUUID();
  const paths = photoPaths(catId, photoId, ext);
  const bucket = auth.supabase.storage.from(PHOTOS_BUCKET);

  const signed = await Promise.all(
    (['full', 'sm', 'og'] as const).map(async (variant) => {
      const { data, error } = await bucket.createSignedUploadUrl(paths[variant]);
      if (error || !data) throw new Error(error?.message ?? 'signed url');
      return [variant, data.signedUrl] as const;
    }),
  ).catch((error: unknown) => {
    console.error('[photos/upload-url]', error);
    return null;
  });
  if (!signed) return fail('Nie udało się przygotować wysyłki zdjęcia. Spróbuj ponownie.', 502);

  return json({
    photoId,
    storage_path: paths.full,
    uploads: Object.fromEntries(signed) as Record<'full' | 'sm' | 'og', string>,
    publicBase: storagePublicBase(),
  });
};
