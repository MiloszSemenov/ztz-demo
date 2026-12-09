/**
 * Pomocnicze dla endpointów panelu: sprawdzenie sesji i roli, odpowiedzi JSON,
 * błędy bazy przetłumaczone na zdania dla człowieka.
 */
import type { APIContext } from 'astro';
import type { PostgrestError } from '@supabase/supabase-js';

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export function fail(message: string, status = 400): Response {
  return json({ error: message }, status);
}

/** Middleware wpuszcza do /api/panel tylko zalogowanych z rolą; tu jeszcze raz, dla pewności. */
export function requireTeam(locals: APIContext['locals']): Response | { supabase: NonNullable<App.Locals['supabase']>; user: PanelUser } {
  const { supabase, user } = locals;
  if (!supabase || !user) return fail('Sesja wygasła. Zaloguj się ponownie.', 401);
  return { supabase, user };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function dbErrorMessage(error: PostgrestError | null): string {
  if (!error) return 'Nie udało się zapisać. Spróbuj ponownie.';
  if (error.code === '42501') return 'Nie masz uprawnień do tej operacji.';
  if (error.code === '23514' || error.code === '22023' || error.code === '22P02') {
    return 'Niektóre dane są nieprawidłowe. Sprawdź formularz.';
  }
  console.error('[db]', error.code, error.message);
  return 'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.';
}
