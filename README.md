# Zwierzęcy Telefon Zaufania: strona adopcyjna + panel

Astro (SSR na Vercelu) + Tailwind + Supabase (baza, logowanie, zdjęcia).

- Strona publiczna: `/`, `/koty` (dane z bazy, krótki cache na CDN).
- Panel wolontariusza: `/panel` (logowanie e-mailem i hasłem, konta zakłada admin).

> Wydanie strony krok po kroku: `LAUNCH.md`. Instrukcja panelu dla wolontariuszki: `INSTRUKCJA.md`.

## Uruchomienie lokalne

```powershell
npm install
copy .env.example .env   # i uzupełnij wartości (sekcja „Supabase krok po kroku”)
npm run dev              # http://localhost:4321, panel: http://localhost:4321/panel
```

Test na telefonie w tej samej sieci Wi-Fi: `npm run dev -- --host` i otwórz na telefonie adres
`http://<IP-komputera>:4321/panel` (IP komputera: `ipconfig` → „Adres IPv4”).

| Polecenie | Co robi |
|---|---|
| `npm run dev` | serwer deweloperski |
| `npm run build` | build produkcyjny (Vercel) |
| `npm run check` | sprawdzenie typów |
| `npm test` | testy logiki: walidacja ankiety, wiek kota, kwoty, telefony, numer konta (`tests/`, bez bazy) |
| `npm run check:launch` | czego brakuje przed wydaniem (odpowiedzi stowarzyszenia, tryb demo) |
| `npm run user -- …` | zarządzanie kontami panelu (sekcja „Konta”) |
| `npm run cleanup:photos` | ręczne sprzątanie osieroconych zdjęć (codziennie robi to cron) |

## Supabase krok po kroku

### 1. Projekt

1. Wejdź na <https://supabase.com> → **Start your project** → zaloguj się (np. kontem GitHub).
2. **New project**:
   - *Organization*: Twoja (plan **Free** wystarczy),
   - *Project name*: np. `ztz-szczecin`,
   - *Database password*: kliknij **Generate a password** i zapisz je w menedżerze haseł (przyda się rzadko, ale się przyda),
   - *Region*: w UE. Obecna baza jest w **North EU (Stockholm)**, a `vercel.json` ma pasujący region funkcji `arn1`. Przy innym regionie zmień też `vercel.json` (np. Frankfurt = `fra1`).
3. **Create new project** i poczekaj 1–2 minuty, aż projekt się uruchomi.

### 2. Baza danych (migracja, dane startowe, test uprawnień)

W menu po lewej: **SQL Editor** → **New query**. Każdy z sześciu plików wklej w osobne zapytanie i kliknij **Run**:

1. `supabase/migrations/20261209000000_init.sql`: tabele, zabezpieczenia (RLS), bucket na zdjęcia.
   Oczekiwany wynik: *Success. No rows returned*.
2. `supabase/seed.sql`: kot testowy „Rysiu” i teksty strony (telefony, numer konta, wolontariat).
3. `supabase/migrations/20261209000100_service_role_grants.sql`: uprawnienia dla klucza secret (skrypty, cron)
   i profile dla kont założonych przed migracją.
4. `supabase/migrations/20261210000000_adoption_surveys.sql`: tabela ankiet przedadopcyjnych (wysyła każdy,
   czyta tylko zespół), limit wysyłek.
5. `supabase/migrations/20261214000000_fundraiser_cat.sql`: zbiórka powiązana z kotem, tekst o wolontariacie
   bez domu tymczasowego (tylko jeśli nikt go jeszcze nie zmienił w panelu).
6. `supabase/tests/rls_check.sql`: test uprawnień. Oczekiwany wynik: **Wszystkie testy RLS przeszły ✓**.
   Skrypt niczego nie zostawia w bazie (na końcu cofa zmiany). Błąd „BŁĄD: …” mówi, która zasada nie działa.

Sprawdź **Storage**: powinien być bucket `cat-photos` z oznaczeniem *Public*.

> Alternatywa dla zaawansowanych: `npx supabase link` + `npx supabase db push`.

### 3. Logowanie: wyłącz rejestrację

**Authentication** → **Sign In / Providers**:

- wyłącz **Allow new users to sign up** (konta zakłada tylko admin) → **Save**,
- dostawca **Email** zostaje włączony.

**Authentication** → **URL Configuration**:

- *Site URL*: adres strony na Vercelu, np. `https://ztz-sse.vercel.app` (po zakupie domeny: domena),
- *Redirect URLs*: dodaj `http://localhost:4321/**`.

> `SUPABASE_URL` to sam adres projektu, np. `https://abcd.supabase.co`. Jeśli wkleisz go z końcówką `/rest/v1/`, kod i tak ją utnie.
  Na razie to tylko porządek: maile (reset hasła) są wyłączone do czasu podpięcia SMTP.

### 4. Klucze do pliku `.env`

**Project Settings** (zębatka) → **API Keys**:

- **Publishable key** (`sb_publishable_…`) → `SUPABASE_PUBLISHABLE_KEY`,
- **Secret key** (`sb_secret_…`, kliknij „Reveal”) → `SUPABASE_SECRET_KEY`.
  Jeśli widzisz tylko stare klucze: `anon` = publishable, `service_role` = secret.

**Project Settings** → **Data API** → **Project URL** → `SUPABASE_URL`.

Klucz secret omija wszystkie zabezpieczenia bazy: trzymaj go tylko w `.env` i w zmiennych Vercela.
Kod używa go wyłącznie po stronie serwera (cron) i w skryptach uruchamianych na Twoim komputerze.

### 5. Konto admina

1. **Authentication** → **Users** → **Add user** → **Create new user**:
   e-mail, hasło, zaznacz **Auto Confirm User** → **Create user**.
2. Nadaj rolę admina (każde nowe konto dostaje rolę `editor`), jednym ze sposobów:
   - w terminalu (po uzupełnieniu `.env`): `npm run user -- role twoj@email.pl admin`,
   - albo w SQL Editor:
     ```sql
     update public.profiles set role = 'admin'
     where user_id = (select id from auth.users where email = 'twoj@email.pl');
     ```

## Konta

Rejestracja jest wyłączona. Konta zakłada admin; hasło przekazujesz osobiście (np. przez telefon).

| Zadanie | Jak |
|---|---|
| Nowa wolontariuszka | `npm run user -- create ania@example.pl Ania` (wypisze hasło), albo dashboard: **Authentication → Users → Add user → Create new user** z **Auto Confirm User**. Rola: `editor`. |
| Reset hasła (bez maili) | `npm run user -- set-password ania@example.pl` (wygeneruje hasło łatwe do podyktowania i wyloguje stare sesje). Własne hasło: `npm run user -- set-password ania@example.pl moje-haslo`. Dashboard Supabase nie pozwala wpisać hasła ręcznie, dlatego skrypt. |
| Wylogowanie ze wszystkich urządzeń (zgubiony telefon) | `npm run user -- logout ania@example.pl`. Bez terminala: SQL Editor → `delete from auth.sessions where user_id = (select id from auth.users where email = 'ania@example.pl');`. Zgubiony telefon: dodatkowo zmień hasło. |
| Lista kont i ostatnie logowanie | `npm run user -- list` |
| Zmiana roli | `npm run user -- role ania@example.pl admin` |
| Imię widoczne w panelu | `npm run user -- name ania@example.pl Ania` |
| Usunięcie konta | dashboard: **Authentication → Users → … → Delete user** (koty i zdjęcia zostają) |

Role: **editor** dodaje i edytuje koty, archiwizuje, zmienia zbiórkę i teksty, ale nie może trwale usuwać.
**admin** dodatkowo trwale usuwa koty z archiwum. Pilnuje tego baza (RLS), nie tylko przyciski w panelu.

Sesja w panelu trwa do 400 dni bez logowania ponownie (odświeżana przy każdym wejściu).

## Vercel

**Project → Settings → Environment Variables** (zaznacz *Production* i *Preview*):

| Zmienna | Wartość |
|---|---|
| `SUPABASE_URL` | jak w `.env` |
| `SUPABASE_PUBLISHABLE_KEY` | jak w `.env` |
| `SUPABASE_SECRET_KEY` | jak w `.env` (*Sensitive*) |
| `CRON_SECRET` | długi losowy ciąg (*Sensitive*); Vercel dołącza go do wywołań crona |
| `ADMIN_CONTACT_EMAIL` | e-mail administratora (ekran „Zapomniałem hasła”) |
| `AUTH_EMAILS_ENABLED` | `false` (do czasu SMTP) |
| `SITE_URL` | po zakupie domeny, np. `https://www.example.pl` |

Po zmianie zmiennych: **Deployments → … → Redeploy**.

Cron (`vercel.json`): codziennie o 4:00 UTC `/api/cron/daily`, który:
- robi lekkie zapytanie do bazy (darmowy Supabase usypia projekt po tygodniu bez ruchu),
- usuwa z bucketu zdjęcia bez kota, starsze niż 24 h (np. wysłane do formularza, którego nikt nie zapisał),
- usuwa ankiety przedadopcyjne starsze niż 6 miesięcy (`SURVEY_RETENTION_MONTHS` w `src/lib/survey/config.ts`)
  i skróty IP (do limitu wysyłek) starsze niż dzień.

Ręcznie: `npm run cleanup:photos` (podgląd bez usuwania: `npm run cleanup:photos -- --dry`).

## Po zakupie domeny

Lista kontrolna:

1. Vercel → **Settings → Domains**: dodaj domenę.
2. Vercel: ustaw `SITE_URL=https://twoja-domena.pl` → Redeploy.
3. Supabase → **Authentication → URL Configuration**: *Site URL* = domena; *Redirect URLs*: `https://twoja-domena.pl/**`.
4. **SMTP** (bez tego reset hasła mailem nie działa: domyślny serwer Supabase wysyła tylko do członków zespołu projektu, kilka maili na godzinę):
   Supabase → **Authentication → Emails → SMTP Settings** → **Enable custom SMTP**. Dane z usługi pocztowej (np. Resend, Brevo albo skrzynka w domenie).
   *Sender email*: np. `panel@twoja-domena.pl`; *Sender name*: `Zwierzęcy Telefon Zaufania`.
5. Szablony maili po polsku: **Authentication → Emails → Templates** (treść szablonów: etap 6).
6. Vercel: `AUTH_EMAILS_ENABLED=true` → Redeploy. Ekran „Zapomniałem hasła” zamiast kontaktu z administratorem pokaże formularz wysyłki linku.
7. Test: „Zapomniałem hasła” na telefonie → mail → nowe hasło → logowanie.
8. Gdy strona ma trafić do Google: `LIVE = true` w `src/config/site.ts` (`LAUNCH.md`, krok 6).
