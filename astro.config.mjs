// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import preact from '@astrojs/preact';

// Adres produkcyjny: SITE_URL albo domena nadana przez Vercel.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321');

// https://astro.build/config
export default defineConfig({
  site,
  // Strony renderowane na żądanie (dane z Supabase), z krótkim cache na CDN Vercela.
  output: 'server',
  adapter: vercel({
    // Optymalizacja Vercela tylko dla lokalnych grafik (logo, obraz OG).
    // Zdjęcia kotów są zmniejszane w przeglądarce przed wysłaniem i serwowane wprost z Supabase.
    imageService: true,
  }),
  trailingSlash: 'never',
  integrations: [
    preact(),
    sitemap({
      filter: (page) => !page.includes('/polityka-prywatnosci') && !page.includes('/panel'),
      i18n: { defaultLocale: 'pl', locales: { pl: 'pl-PL' } },
    }),
  ],
  env: {
    // Wszystkie zmienne są serwerowe i sekretne: nie trafiają do kodu w przeglądarce.
    // Opcjonalne, żeby strona publiczna budowała się także bez skonfigurowanego Supabase.
    schema: {
      SUPABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      SUPABASE_PUBLISHABLE_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      SUPABASE_SECRET_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CRON_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Reset hasła i zaproszenia mailem: włączyć dopiero po podpięciu SMTP (README).
      AUTH_EMAILS_ENABLED: envField.boolean({ context: 'server', access: 'secret', default: false }),
      // Adres administratora pokazywany na ekranie „Zapomniałem hasła”.
      ADMIN_CONTACT_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
