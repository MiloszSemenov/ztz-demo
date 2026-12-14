# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Główni:** osoby ze Szczecina i okolic, które chcą adoptować kota. Najczęściej trafiają z posta stowarzyszenia na Facebooku, na telefonie. Chcą zobaczyć konkretnego kota, jego zdrowie i charakter, i zrobić pierwszy krok adopcji.
- **Drugorzędni:** osoby, które chcą pomóc inaczej niż adopcją: przekazać 1,5% podatku, wpłacić pieniądze, przynieść dary rzeczowe, zostać wolontariuszem albo domem tymczasowym.
- **Wolontariusze stowarzyszenia** dodają koty w panelu (`/panel`, poza zakresem strony publicznej). Strona publiczna ma zmniejszać ich pracę, a nie ją dokładać.

## Product Purpose

Strona adopcyjna stowarzyszenia Zwierzęcy Telefon Zaufania ze Szczecina. Ułatwia publikowanie kotów do adopcji (dotąd głównie posty na Facebooku) i prowadzi zainteresowanych do adopcji konkretnego kota.

Sukces: ankieta adopcyjna lub kontakt w sprawie konkretnego kota. Drugorzędnie: wpłata, 1,5% podatku albo zgłoszenie pomocy.

## Positioning

Stowarzyszenie działa od 1997 roku i pomaga szczecińskim kotom wolno żyjącym. Koty do adopcji mieszkają w kociarni stowarzyszenia, a ludzie ze stowarzyszenia osobiście zawożą kota do nowego domu. Strona pokazuje prawdziwe koty z bazy, z pełnym opisem zdrowia i charakteru.

## Operating Context

- Proces adopcji (potwierdzony przez stowarzyszenie, grudzień 2026):
  1. ankieta przedadopcyjna,
  2. po pozytywnym rozpatrzeniu spotkanie w kociarni i poznanie kota,
  3. stowarzyszenie osobiście zawozi kota do nowego domu, gdzie podpisuje się umowę adopcyjną.
- Dziś ankietę wysyła e-mailem wolontariuszka, a wypełniona wraca e-mailem.
- Ustalone ze stowarzyszeniem (2026-12-09): ankieta jako formularz na stronie (na `/adopcja` i przy każdym kocie, z wpisanym kotem), zapisywana w bazie i przeglądana w panelu w zakładce „Ankiety”, bez wysyłki e-mailem. Zrobione (2026-12-10): formularz na `/adopcja` z pytaniami z prawdziwej ankiety (`src/lib/survey/questions.ts`), zakładka „Ankiety” w panelu.
- Koty publikuje wolontariuszka w panelu, z telefonu.

## Capabilities and Constraints

- Astro (SSR na Vercelu), Tailwind, Supabase. Strony publiczne: `/`, `/koty`, `/koty/[slug]`, `/adopcja` (kroki adopcji i ankieta), 404.
- Podstrony `/jak-pomoc`, `/o-nas`, `/kontakt`, `/polityka-prywatnosci` istnieją (2026-12-14). Brakujące treści od stowarzyszenia są na nich oznaczone żółtym „[do uzupełnienia: …]” i zebrane w `docs/do-ustalenia-ze-stowarzyszeniem.md`. Zbiórkę, wolontariat, telefony, e-mail i dane do przelewu zmienia się w panelu (zakładka Strona).
- Telefon celowo nie jest na pierwszym planie: kociarnia jest przepełniona, a numer wyeksponowany na górze ściąga telefony od osób, które chcą oddać kota. Numery są w stopce i na stronie konkretnego kota.
- Kotów do adopcji jest ok. 50 i przybywa (w bazie deweloperskiej na razie 1, testowy). Filtry na `/koty` zostają zawsze widoczne.
- Do czasu wdrożenia: wersja demo (`isDemo`) i blokada indeksowania (`noindex`) w `src/config/site.ts`.
- Otwarte: adres i pełna nazwa stowarzyszenia (też do klauzuli RODO ankiety), nazwa odbiorcy przelewu, reszta w `docs/do-ustalenia-ze-stowarzyszeniem.md`.

## Brand Commitments

- Nazwa „Zwierzęcy Telefon Zaufania” i logo z pomarańczowym kotem (`src/assets/brand/`).
- Ton: na „Ty”, ciepło i prosto, bez urzędowego języka („Nie musisz adoptować, żeby pomóc”, „dzięki Wam”).
- To prawdziwa strona stowarzyszenia i jednocześnie realizacja do portfolio autora. Nie może wyglądać jak szablon.

## Evidence on Hand

- KRS, numer konta, telefony (Ania, Kasia), e-mail, Facebook: `src/config/site.ts`.
- Koty i ich zdjęcia: baza Supabase.
- Brak: opinii adoptujących, statystyk (np. liczby adopcji), zdjęć zespołu i kociarni. Nie wolno ich wymyślać.

## Product Principles

1. Najpierw koty: strona istnieje po to, żeby konkretny kot znalazł dom.
2. Kontakt przez konkretnego kota, nie przez ogólny telefon.
3. Tylko prawdziwe treści.
4. Mniej pracy dla wolontariuszy: co da się pokazać na stronie, nie musi być tłumaczone przez telefon.
5. Najpierw telefon w ręku (mobile-first).

## Accessibility & Inclusion

Kontrast co najmniej WCAG AA (tokeny w `src/styles/global.css`), duże cele dotyku, czytelne rozmiary tekstu. Wśród odbiorców są też osoby starsze.
