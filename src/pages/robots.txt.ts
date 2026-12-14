/**
 * robots.txt zależny od przełącznika startowego (site.noindex w src/config/site.ts):
 * tryb demo = nic nie indeksujemy; strona wydana = wszystko poza panelem i API, z adresem sitemap.xml.
 */
import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const GET: APIRoute = ({ site: siteUrl }) => {
  const lines = site.noindex
    ? ['User-agent: *', 'Disallow: /']
    : [
        'User-agent: *',
        'Disallow: /panel',
        'Disallow: /api/',
        '',
        `Sitemap: ${new URL('/sitemap.xml', siteUrl ?? 'http://localhost:4321').href}`,
      ];
  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'CDN-Cache-Control': 'public, s-maxage=3600',
    },
  });
};
