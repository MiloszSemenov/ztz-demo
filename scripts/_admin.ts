/**
 * Wspólne dla skryptów: zmienne z .env i klient z kluczem secret (omija RLS).
 * Skrypty uruchamiasz na swoim komputerze; klucz secret nie opuszcza pliku .env.
 */
import { existsSync } from 'node:fs';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

if (existsSync('.env')) process.loadEnvFile('.env');

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Brak zmiennej ${name} w pliku .env (wzór w .env.example).`);
    process.exit(1);
  }
  return value;
}

export function adminClient(): SupabaseClient {
  return createClient(new URL(requireEnv('SUPABASE_URL').trim()).origin, requireEnv('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function fail(message: string): never {
  console.error(`\n✗ ${message}\n`);
  process.exit(1);
}
