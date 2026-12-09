import type { APIRoute } from 'astro';

/** Wylogowanie z tego urządzenia (formularz w menu konta). */
export const POST: APIRoute = async ({ locals, redirect }) => {
  await locals.supabase?.auth.signOut({ scope: 'local' });
  return redirect('/panel/logowanie?wylogowano=1', 303);
};
