/**
 * Klient z kluczem secret (dawniej service_role): OMIJA RLS.
 *
 * Używany WYŁĄCZNIE po stronie serwera, w zadaniach technicznych:
 * dzienny cron (keepalive i sprzątanie osieroconych zdjęć). Skrypty w scripts/ mają własnego klienta.
 * Nigdy nie importuj tego pliku w komponentach ani w kodzie przeglądarki.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { secretKey, supabaseUrl } from './config';

export function createAdminSupabase(): SupabaseClient {
  return createClient(supabaseUrl(), secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
