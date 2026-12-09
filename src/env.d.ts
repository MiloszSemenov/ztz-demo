/// <reference types="astro/client" />

type ServerSupabase = import('./lib/supabase/server').ServerSupabase;

interface PanelUser {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor';
}

declare namespace App {
  interface Locals {
    /** Klient z sesją (tylko na trasach panelu). */
    supabase?: ServerSupabase;
    /** Zalogowana osoba z rolą (tylko na trasach panelu, po zalogowaniu). */
    user?: PanelUser;
  }
}
