/**
 * Link z maila (reset hasła albo zaproszenie): weryfikacja i zalogowanie.
 * Szablony maili w Supabase muszą prowadzić tutaj (README → „Szablony maili”):
 *   {{ .SiteURL }}/panel/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/panel/nowe-haslo
 * NIEAKTYWNE, dopóki AUTH_EMAILS_ENABLED=false.
 */
import type { APIRoute } from 'astro';
import type { EmailOtpType } from '@supabase/supabase-js';
import { AUTH_EMAILS_ENABLED } from 'astro:env/server';
import { safeNext } from '../../../lib/panel/auth-errors';

const ALLOWED_TYPES: EmailOtpType[] = ['recovery', 'invite', 'email', 'email_change'];

export const GET: APIRoute = async ({ url, locals, redirect }) => {
  if (!AUTH_EMAILS_ENABLED) return new Response(null, { status: 404 });

  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const fallback = type === 'recovery' || type === 'invite' ? '/panel/nowe-haslo' : '/panel';
  const next = safeNext(url.searchParams.get('next'), fallback);

  if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const { error } = await locals.supabase!.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return redirect(next, 303);
  }
  return redirect('/panel/logowanie?blad=link', 303);
};
