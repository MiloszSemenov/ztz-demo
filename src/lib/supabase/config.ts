/**
 * Konfiguracja Supabase z zmiennych środowiskowych (tylko serwer).
 * Brak konfiguracji = czytelny błąd zamiast tajemniczego „undefined”.
 */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_URL } from 'astro:env/server';

export class SupabaseConfigError extends Error {
  constructor(missing: string) {
    super(`Brak zmiennej ${missing}. Uzupełnij plik .env (wzór w .env.example, opis w README → „Supabase krok po kroku”).`);
    this.name = 'SupabaseConfigError';
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

/**
 * Sam adres projektu, np. https://abcd.supabase.co.
 * Dashboard pokazuje go czasem z końcówką (/rest/v1/): ucinamy ją, inaczej Supabase
 * odpowiada „Invalid path specified in request URL” i logowanie nie działa.
 */
export function normalizeSupabaseUrl(value: string): string {
  try {
    return new URL(value.trim()).origin;
  } catch {
    throw new Error('SUPABASE_URL ma zły format. Powinien wyglądać tak: https://abcd.supabase.co');
  }
}

export function supabaseUrl(): string {
  if (!SUPABASE_URL) throw new SupabaseConfigError('SUPABASE_URL');
  return normalizeSupabaseUrl(SUPABASE_URL);
}

export function publishableKey(): string {
  if (!SUPABASE_PUBLISHABLE_KEY) throw new SupabaseConfigError('SUPABASE_PUBLISHABLE_KEY');
  return SUPABASE_PUBLISHABLE_KEY;
}

export function secretKey(): string {
  if (!SUPABASE_SECRET_KEY) throw new SupabaseConfigError('SUPABASE_SECRET_KEY');
  return SUPABASE_SECRET_KEY;
}

/** Nazwa bucketu na zdjęcia kotów (zakładany w migracji). */
export const PHOTOS_BUCKET = 'cat-photos';

/** Publiczny adres plików w buckecie zdjęć, np. https://abcd.supabase.co/storage/v1/object/public/cat-photos */
export function storagePublicBase(): string {
  return `${supabaseUrl()}/storage/v1/object/public/${PHOTOS_BUCKET}`;
}
