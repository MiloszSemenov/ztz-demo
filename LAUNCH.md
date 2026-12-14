# Wydanie strony: krok po kroku

Lista dla administratora strony. Rób po kolei i odhaczaj. Szczegóły techniczne (jak założyć projekt Supabase od zera, wszystkie polecenia kont) są w `README.md`.

Ustalenia na start (14.12.2026):

- produkcją jest **obecny projekt Supabase** (ten sam, na którym działa wersja demo);
- projekt na Vercelu jest podpięty pod GitHuba: **każdy `git push` na `main` od razu publikuje stronę**;
- domeny jeszcze nie ma: strona startuje pod adresem `https://<projekt>.vercel.app`;
- kot testowy „Rysiu” zostaje na razie (do próby z wolontariuszką).

Dlatego kolejność jest taka: najpierw Supabase i zmienne na Vercelu, push dopiero wtedy, gdy `npm run check:launch` nie pokazuje braków, a tryb demo wyłączasz na samym końcu.

---

## 0. Przed startem: czy wszystko wpisane

```powershell
npm run check:launch
```

- Każde „✗ pytanie …” to odpowiedź od stowarzyszenia, której jeszcze nie ma. Wpisuje się je w `src/config/shelter.ts` (opis na górze pliku), a odpowiedziane punkty przenosi w `docs/do-ustalenia-ze-stowarzyszeniem.md` na dół, do „Odpowiedziane”.
- Na końcu ma być tylko jedna kropka: „tryb demo WŁĄCZONY”. To zmieniasz w kroku 6.

Potem:

```powershell
npm run check
```

```powershell
npm run build
```

Oba bez błędów.

## 1. Supabase (obecny projekt)

Wejdź na <https://supabase.com/dashboard> i otwórz projekt strony.

1. **Region bazy.** *Project Settings → General*: region powinien być w Europie (np. *Central EU (Frankfurt)* albo *North EU (Stockholm)*). Polityka prywatności pisze, że serwery są w Unii Europejskiej, więc baza poza UE oznacza zmianę tekstu w sekcji „Gdzie są dane”.
   Funkcje strony działają we Frankfurcie (`"regions": ["fra1"]` w `vercel.json`). Jeśli baza jest w Sztokholmie, szybciej będzie z `"arn1"`: zmień w `vercel.json` przed pushem.
2. **Migracje.** Na obecnej bazie są już wszystkie cztery (sprawdzone 14.12.2026: istnieje tabela ankiet i kolumna `fundraisers.cat_id`). Nic nie wgrywasz. Gdyby kiedyś trzeba było postawić nowy projekt, kolejność plików jest w `README.md`, „Supabase krok po kroku”, punkt 2.
3. **Test uprawnień (RLS).** *SQL Editor → New query* → wklej całość `supabase/tests/rls_check.sql` → **Run**.
   Oczekiwany wynik: **Wszystkie testy RLS przeszły ✓**. Skrypt niczego nie zostawia w bazie. Komunikat zaczynający się od „BŁĄD:” mówi, która zasada nie działa: wtedy nie publikuj i napisz, co pokazał.
4. **Rejestracja wyłączona.** *Authentication → Sign In / Providers*: **Allow new users to sign up** wyłączone → **Save**. Dostawca **Email** zostaje włączony.
5. **Adres strony dla logowania.** *Authentication → URL Configuration*:
   - *Site URL*: `https://<projekt>.vercel.app` (adres z Vercela, *Settings → Domains*);
   - *Redirect URLs*: `https://<projekt>.vercel.app/**` oraz `http://localhost:4321/**`.
6. **Dane próbne.** Ankiety wysłane podczas testów usuń w panelu (konto admina: *Ankiety* → ankieta → **Usuń ankietę**). Rysia zostawiamy do próby z wolontariuszką (patrz krok 6).

## 2. Vercel: ustawienia przed pierwszym pushem

Wejdź na <https://vercel.com>, otwórz projekt strony.

1. *Settings → Git*: **Production Branch** = `main`.
2. *Settings → Build and Deployment → Node.js Version*: **22.x** (albo nowsza).
3. *Settings → Environment Variables*. Każdą zmienną dodaj z zaznaczonym *Production* i *Preview*:

| Zmienna | Skąd wziąć | Uwagi |
|---|---|---|
| `SUPABASE_URL` | z pliku `.env` | |
| `SUPABASE_PUBLISHABLE_KEY` | z pliku `.env` | |
| `SUPABASE_SECRET_KEY` | z pliku `.env` | zaznacz **Sensitive** |
| `CRON_SECRET` | wygeneruj poleceniem niżej | zaznacz **Sensitive**; bez niego codzienne sprzątanie (stare ankiety, zdjęcia) nie działa |
| `ADMIN_CONTACT_EMAIL` | Twój e-mail | pokazywany w panelu na ekranie „Zapomniałem hasła” |
| `AUTH_EMAILS_ENABLED` | `false` | `true` dopiero po podpięciu wysyłki maili (krok 5) |
| `SITE_URL` | na razie nie dodawaj | dopiero po zakupie domeny (krok 5) |

Losowy sekret dla crona:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Wklej wynik jako `CRON_SECRET`. Nigdzie indziej go nie zapisuj (Vercel sam dołącza go do wywołań crona).

## 3. Publikacja (push)

Dopiero gdy krok 0 pokazuje tylko tryb demo, a kroki 1–2 są zrobione:

```powershell
git push origin main
```

Vercel sam zbuduje i opublikuje stronę (2–3 minuty). Postęp: *Deployments*. Strona ma jeszcze pasek „Wersja demonstracyjna” i jest ukryta przed Google: to dobrze, sprawdzasz ją w spokoju.

Po publikacji:

- *Settings → Functions*: region funkcji **Frankfurt (fra1)** (albo `arn1`, jeśli tak ustawiłeś w kroku 1).
- *Settings → Cron Jobs*: jest `/api/cron/daily` codziennie o 4:00 UTC. Kliknij **Run** i sprawdź w *Logs*, że odpowiedź to 200, a nie 401 (401 = zły albo brakujący `CRON_SECRET`, popraw i zrób *Redeploy*).

## 4. Konta w panelu

Konta zakłada tylko admin, z terminala na swoim komputerze (plik `.env` musi wskazywać bazę produkcyjną, czyli obecny projekt):

```powershell
npm run user -- list
```

Nowa wolontariuszka (rola `editor`, polecenie wypisze hasło łatwe do podyktowania):

```powershell
npm run user -- create adres@example.pl Imię
```

Hasło przekaż osobiście albo przez telefon, nie mailem. Instrukcja dla niej: `INSTRUKCJA.md` (warto wydrukować albo wysłać jako zdjęcie).

Pozostałe zadania (reset hasła, wylogowanie zgubionego telefonu, zmiana roli): `README.md`, „Konta”.

Konto osoby, która czyta ankiety: zakładamy później, gdy stowarzyszenie poda jej e-mail.

## 5. Domena i DNS (po zakupie domeny)

1. Vercel → *Settings → Domains* → **Add**: wpisz domenę, np. `ztz-szczecin.pl`, i zgódź się dodać też `www.ztz-szczecin.pl`. Vercel zaproponuje, który adres jest główny, a który przekierowuje: wybierz jeden i zostaw.
2. U sprzedawcy domeny, w ustawieniach DNS, dodaj dokładnie te rekordy, które pokazuje Vercel (zwykle rekord **A** dla domeny głównej i **CNAME** dla `www`). Usuń stare rekordy A i CNAME dla tych samych nazw, jeśli sprzedawca dodał swoje. Zmiana działa po kilku minutach do kilku godzin; Vercel sam wystawi certyfikat (kłódka).
3. Vercel: zmienna `SITE_URL` = `https://<główny adres>` (bez ukośnika na końcu) → *Deployments* → **Redeploy**. Od tego adresu zależą linki kanoniczne, podgląd linków na Facebooku i `sitemap.xml`.
4. Supabase → *Authentication → URL Configuration*: *Site URL* = nowa domena; w *Redirect URLs* dodaj `https://<domena>/**`.
5. Wysyłka maili z domeny (reset hasła mailem) i szablony po polsku: `README.md`, „Po zakupie domeny”, punkty 4–7. Do tego czasu reset hasła robisz poleceniem `npm run user -- set-password …`.

## 6. Wyłączenie trybu demo

Robisz to na samym końcu, gdy treści są wpisane, a na stronie są prawdziwe koty.

1. Rysiu: jeśli w panelu są już prawdziwe koty, przenieś go do archiwum (panel → kot → **Przenieś do archiwum**), żeby nie wisiał na stronie jako kot do adopcji.
2. W pliku `src/config/site.ts` zmień jedną linię:

   ```ts
   const LIVE: boolean = true;
   ```

   To jedno miejsce wyłącza pasek „Wersja demonstracyjna” i blokadę Google (meta robots, nagłówek `X-Robots-Tag`, `robots.txt`) oraz włącza `sitemap.xml`.
3. Sprawdzenie i publikacja:

   ```powershell
   npm run check:launch -- --live
   ```

   ```powershell
   git commit -am "Strona wydana: wyłączony tryb demo"
   ```

   ```powershell
   git push origin main
   ```

## 7. Po wydaniu: co sprawdzić

Na telefonie i na komputerze, pod adresem produkcyjnym:

- [ ] Strona główna, /koty, strona kota, /adopcja, /jak-pomoc, /o-nas, /kontakt, /polityka-prywatnosci otwierają się bez paska „Wersja demonstracyjna” i bez żółtych „[do uzupełnienia]”.
- [ ] `/robots.txt` pokazuje `Sitemap: https://…/sitemap.xml`, a `/sitemap.xml` listę stron i kotów.
- [ ] Nagłówki strony głównej nie mają `X-Robots-Tag`:

  ```powershell
  curl.exe -sI https://<adres-strony>/
  ```

- [ ] Nieistniejący adres (np. `/abc`) pokazuje stronę „Nie ma takiej strony”.
- [ ] Ankieta: wyślij jedną próbną z telefonu, sprawdź, że widać ją w panelu (licznik nowych ankiet), a potem usuń ją w panelu.
- [ ] Panel na telefonie wolontariuszki: logowanie, dodanie kota ze zdjęciem, zmiana statusu. Zmiana widoczna na stronie po kilkunastu sekundach.
- [ ] Podgląd linku: wklej adres strony w <https://developers.facebook.com/tools/debug/> → **Scrape Again**. Ma być obraz, tytuł i opis.
- [ ] Następnego dnia: Vercel → *Logs*, filtr `/api/cron/daily`: odpowiedź 200.
- [ ] (Nieobowiązkowo) Google Search Console: dodaj stronę, w *Mapy witryn* wpisz `sitemap.xml`.
