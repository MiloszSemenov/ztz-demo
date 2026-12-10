/**
 * Dzienny cron (vercel.json): keepalive bazy, sprzątanie osieroconych zdjęć i usuwanie starych ankiet.
 * Vercel wysyła nagłówek Authorization: Bearer <CRON_SECRET>.
 * Ręcznie: curl -H "Authorization: Bearer <CRON_SECRET>" https://<domena>/api/cron/daily
 */
import type { APIRoute } from 'astro';
import { CRON_SECRET } from 'astro:env/server';
import { createAdminSupabase } from '../../../lib/supabase/admin';
import { cleanupOrphanPhotos, cleanupSurveys, keepAlive } from '../../../lib/maintenance';

export const GET: APIRoute = async ({ request }) => {
  const headers = { 'Cache-Control': 'no-store' };
  if (!CRON_SECRET || request.headers.get('authorization') !== `Bearer ${CRON_SECRET}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers });
  }
  try {
    const admin = createAdminSupabase();
    await keepAlive(admin);
    const cleanup = await cleanupOrphanPhotos(admin);
    const surveys = await cleanupSurveys(admin);
    return Response.json(
      { ok: true, checked: cleanup.checked, removed: cleanup.removed.length, surveysDeleted: surveys.deleted, surveyIpCleared: surveys.ipCleared },
      { headers },
    );
  } catch (error) {
    console.error('[cron/daily]', error);
    return Response.json({ ok: false, error: String(error) }, { status: 500, headers });
  }
};
