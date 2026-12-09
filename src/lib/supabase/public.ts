/**
 * Klient anonimowy dla stron publicznych: widzi tylko to, co RLS pozwala gościom.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { publishableKey, supabaseUrl } from './config';

let client: SupabaseClient | undefined;

export function getPublicSupabase(): SupabaseClient {
  client ??= createClient(supabaseUrl(), publishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}
