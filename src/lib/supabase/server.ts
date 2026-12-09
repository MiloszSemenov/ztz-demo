/**
 * Klient Supabase z sesją zalogowanej osoby (cookies).
 * Wszystkie zapisy z panelu idą tym klientem, więc obowiązują zasady RLS z bazy.
 */
import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import { publishableKey, supabaseUrl } from './config';

interface CookieContext {
  request: Request;
  cookies: AstroCookies;
}

export function createSupabaseServerClient({ request, cookies }: CookieContext) {
  return createServerClient(supabaseUrl(), publishableKey(), {
    // Domyślnie cookies żyją 400 dni: wolontariuszka nie musi logować się co chwilę.
    cookieOptions: {
      path: '/',
      sameSite: 'lax',
      secure: import.meta.env.PROD,
      httpOnly: true,
    },
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('cookie') ?? '');
      },
      setAll(toSet) {
        for (const { name, value, options } of toSet) {
          cookies.set(name, value, options);
        }
      },
    },
  });
}

export type ServerSupabase = ReturnType<typeof createSupabaseServerClient>;
