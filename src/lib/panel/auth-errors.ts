/**
 * Komunikaty logowania po polsku, prostym językiem.
 * Supabase zwraca kody błędów po angielsku: tu tłumaczymy je na zdania dla człowieka.
 */
import { AuthError } from '@supabase/supabase-js';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Nieprawidłowy e-mail lub hasło. Sprawdź, czy nie ma literówki, i spróbuj jeszcze raz.',
  email_not_confirmed: 'To konto nie jest jeszcze aktywne. Zadzwoń do osoby, która je założyła.',
  user_banned: 'To konto jest zablokowane. Zadzwoń do osoby, która je założyła.',
  user_not_found: 'Nie ma konta z tym adresem e-mail.',
  over_request_rate_limit: 'Za dużo prób w krótkim czasie. Odczekaj kilka minut i spróbuj ponownie.',
  over_email_send_rate_limit: 'Wysłaliśmy już niedawno wiadomość. Odczekaj kilka minut i spróbuj ponownie.',
  weak_password: 'Hasło jest za słabe. Użyj co najmniej 8 znaków, najlepiej kilku słów.',
  same_password: 'Nowe hasło musi być inne niż dotychczasowe.',
  otp_expired: 'Link wygasł albo był już użyty. Poproś o nowy.',
  email_address_invalid: 'Ten adres e-mail wygląda na nieprawidłowy.',
  validation_failed: 'Uzupełnij e-mail i hasło.',
  request_timeout: 'Serwer nie odpowiada. Sprawdź internet i spróbuj ponownie.',
};

export const GENERIC_ERROR = 'Coś poszło nie tak. Sprawdź internet i spróbuj ponownie.';

export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
    if (error.status === 429) return MESSAGES.over_request_rate_limit;
    if (error.status === 400 && /invalid login/i.test(error.message)) return MESSAGES.invalid_credentials;
  }
  return GENERIC_ERROR;
}

/** Bezpieczny adres powrotu po zalogowaniu: tylko wewnątrz panelu. */
export function safeNext(next: string | null | undefined, fallback = '/panel'): string {
  if (!next || !next.startsWith('/panel') || next.startsWith('//')) return fallback;
  return next;
}
