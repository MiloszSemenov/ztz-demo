// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Adres produkcyjny: SITE_URL albo domena nadana przez Vercel.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321');

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  image: {
    // Etap 2: zdjęcia z Sanity CDN
    domains: ['cdn.sanity.io'],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/polityka-prywatnosci'),
      i18n: { defaultLocale: 'pl', locales: { pl: 'pl-PL' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
