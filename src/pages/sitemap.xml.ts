/**
 * sitemap.xml: strony publiczne i koty, które szukają domu (bez adoptowanych i archiwum).
 * W trybie demo (site.noindex) zwraca 404, żeby Google nie dostał listy adresów.
 */
import type { APIRoute } from 'astro';
import { footerNav, site } from '../config/site';
import { getCats } from '../lib/cats';

/** Polityka prywatności celowo poza mapą: nikt jej nie szuka w Google. */
const STATIC_PATHS = ['/', ...footerNav.map((item) => item.href).filter((href) => href !== '/polityka-prywatnosci')];

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site: siteUrl }) => {
  if (site.noindex) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

  const base = siteUrl ?? new URL('http://localhost:4321');
  const cats = await getCats().catch(() => []);
  const paths = [...STATIC_PATHS, ...cats.filter((cat) => cat.status !== 'adoptowany').map((cat) => `/koty/${cat.slug}`)];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `  <url><loc>${escapeXml(new URL(path, base).href)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
