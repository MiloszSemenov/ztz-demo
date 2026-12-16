/**
 * Middleware:
 * - panel (/panel, /api/panel): sesja z cookies, wymóg logowania i roli, brak cache;
 * - strony publiczne: krótki cache na CDN Vercela, żeby zmiany z panelu były widoczne po kilku sekundach;
 *   w trybie demo (site.noindex) nagłówek X-Robots-Tag, żeby Google nie indeksował strony;
 * - wszędzie: nagłówki bezpieczeństwa (SECURITY_HEADERS).
 */
import type { APIContext, MiddlewareNext } from 'astro';
import { defineMiddleware } from 'astro:middleware';
import { site } from './config/site';
import { isSupabaseConfigured } from './lib/supabase/config';
import { createSupabaseServerClient } from './lib/supabase/server';

/** Trasy panelu dostępne bez logowania. */
const PUBLIC_PANEL_PATHS = ['/panel/logowanie', '/panel/reset', '/panel/auth/confirm'];

const isPanelPage = (path: string) => path === '/panel' || path.startsWith('/panel/');
const isPanelApi = (path: string) => path.startsWith('/api/panel/');

/**
 * Nagłówki bezpieczeństwa dla każdej odpowiedzi z serwera (strony, panel, API).
 * Blokada osadzania w ramce (clickjacking) tylko na produkcji: lokalnie narzędzia podglądu mogą pokazywać stronę w ramce.
 */
const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  ...(import.meta.env.PROD ? { 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'" } : {}),
};

function withSecurityHeaders(response: Response): Response {
  try {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      if (!response.headers.has(name)) response.headers.set(name, value);
    }
  } catch {
    // Odpowiedzi z niezmiennymi nagłówkami (np. Response.redirect) zostawiamy bez zmian.
  }
  return response;
}

function noStore(response: Response): Response {
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

function configMissing(api: boolean): Response {
  const text = 'Panel nie jest jeszcze skonfigurowany: brak kluczy Supabase w pliku .env (opis w README).';
  return noStore(
    api
      ? Response.json({ error: text }, { status: 503 })
      : new Response(`<!doctype html><meta charset="utf-8"><title>Panel</title><p style="font:18px system-ui;padding:2rem">${text}</p>`, {
          status: 503,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
  );
}

export const onRequest = defineMiddleware(async (context, next) => withSecurityHeaders(await route(context, next)));

const route = async (context: APIContext, next: MiddlewareNext): Promise<Response> => {
  const path = context.url.pathname.replace(/\/$/, '') || '/';
  const panelPage = isPanelPage(path);
  const panelApi = isPanelApi(path);

  // ── Strony publiczne ──────────────────────────────────────────────
  if (!panelPage && !panelApi) {
    const response = await next();
    if (site.noindex) {
      try {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      } catch {
        // Odpowiedzi z niezmiennymi nagłówkami (np. Response.redirect) zostawiamy bez zmian.
      }
    }
    const isHtml = response.headers.get('Content-Type')?.includes('text/html');
    if (
      context.request.method === 'GET' &&
      response.status === 200 &&
      isHtml &&
      !path.startsWith('/api/') &&
      !response.headers.has('Cache-Control') &&
      !response.headers.has('Set-Cookie')
    ) {
      // Przeglądarka zawsze pyta o świeżą wersję; CDN trzyma kopię 10 s
      // (i do minuty podaje starszą, odświeżając ją w tle).
      response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
      response.headers.set('CDN-Cache-Control', 'public, s-maxage=10, stale-while-revalidate=60');
    }
    return response;
  }

  // ── Panel ─────────────────────────────────────────────────────────
  if (!isSupabaseConfigured()) return configMissing(panelApi);

  const supabase = createSupabaseServerClient(context);
  context.locals.supabase = supabase;

  // getUser() sprawdza sesję na serwerze Supabase (i w razie potrzeby odświeża ją w cookies).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name, role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (profile) {
      context.locals.user = {
        id: user.id,
        email: user.email ?? '',
        displayName: profile.display_name,
        role: profile.role,
      };
    }
  }

  const isPublicPanelPath = PUBLIC_PANEL_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  if (!context.locals.user && !isPublicPanelPath) {
    if (panelApi) {
      return noStore(Response.json({ error: 'Sesja wygasła. Zaloguj się ponownie.' }, { status: 401 }));
    }
    // Zalogowana osoba bez profilu (konto spoza zespołu): wylogowujemy, żeby nie krążyła w pętli.
    if (user) await supabase.auth.signOut({ scope: 'local' });
    const login = new URL('/panel/logowanie', context.url);
    if (user) login.searchParams.set('blad', 'brak-dostepu');
    else if (path !== '/panel') login.searchParams.set('next', path + context.url.search);
    return noStore(context.redirect(login.pathname + login.search, 303));
  }

  return noStore(await next());
};
