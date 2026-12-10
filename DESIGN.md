---
name: Zwierzęcy Telefon Zaufania
description: Strona adopcyjna kotów ze Szczecina, ciepła jak wizyta w kociarni.
colors:
  ember-orange: "#e98c22"
  ember-burnt: "#a3560d"
  ember-deep: "#844512"
  ember-darkest: "#6b3912"
  ember-peach: "#feeed9"
  ember-milk: "#fff8ef"
  ember-apricot: "#fcd9ad"
  cream-paper: "#fffbf5"
  warm-ink: "#1f1a17"
  warm-ink-soft: "#2e2824"
  warm-muted: "#5c534c"
  warm-line: "#ece3d8"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "5rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  display-mobile:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  cat-name:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-sm:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title-lg:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.45
  brand:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.4
rounded:
  button: "0.875rem"
  card: "1rem"
  panel: "1.5rem"
  feature: "2rem"
  pill: "9999px"
spacing:
  page-x-sm: "1rem"
  page-x-md: "1.5rem"
  page-x-lg: "2rem"
  section-y: "3rem"
  section-y-lg: "5rem"
components:
  button-primary:
    backgroundColor: "{colors.ember-burnt}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    height: "48px"
    shadow: "0 3px 0 {colors.ember-darkest}"
  button-primary-hover:
    backgroundColor: "{colors.ember-deep}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    height: "48px"
  button-dark:
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "48px"
  cat-card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "16px"
  support-dark-card:
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.panel}"
    padding: "40px"
  support-tint-card:
    backgroundColor: "{colors.ember-peach}"
    textColor: "{colors.ember-darkest}"
    rounded: "{rounded.panel}"
    padding: "32px"
  cta-band:
    backgroundColor: "{colors.ember-burnt}"
    textColor: "{colors.white}"
    rounded: "{rounded.feature}"
    padding: "56px 48px"
---

# Design System: Zwierzęcy Telefon Zaufania

## Overview

**Creative North Star: "Ciepła kociarnia"**

Strona ma działać jak wizyta w kociarni stowarzyszenia: ciepło, domowo, z kotami na pierwszym planie i ludźmi w tle. Kremowe tło jak ciepłe światło, pomarańcz wzięty z logo i ciepła, prawie brązowa czerń zamiast zimnej szarości. Typografia jest gruba i pewna siebie (Schibsted Grotesk 800), a tekst prosty i mówi na „Ty”.

Kompozycja jest przewiewna i czytelna na telefonie: duże cele dotyku (48 px), sekcje oddzielone oddechem i tłem (krem / biel), zdjęcia kotów w zaokrąglonych kadrach. W sekcji wsparcia celowo używamy kilku powierzchni (ciemna karta 1,5%, brzoskwiniowa karta wpłaty, pomarańczowy pas CTA): to jedyne miejsce, gdzie bloki tworzą „bento”, i jest to świadomy wybór.

Odrzucone: płaski, redakcyjny układ z samych linii i list (testowany w makiecie, oceniony jako nieczytelny); wygląd szablonu z AI (dzielony hero z ogólnym sloganem, cień i pływająca pigułka bez powodu).

**Key Characteristics:**
- Krem, ciepła czerń i pomarańcz z logo; zero zimnych szarości.
- Grube, zwarte nagłówki (800, -0.02em), czytelne ciało 18 px.
- Wyraziste przyciski (zaokrąglony prostokąt, 800, główny z twardym cieniem), miękkie zaokrąglenia kart i zdjęć.
- Koty i ich zdjęcia są głównym elementem każdej strony.
- Telefon w ręku: cele dotyku ≥ 44–48 px, układ jednokolumnowy do 768 px.

## Colors

Ciepła, „piekarniana” paleta: krem, karmel i ciepła czerń, z jednym akcentem pomarańczu z logo.

### Primary
- **Palony karmel** (#a3560d): przyciski główne, tło pasa CTA, focus ring. Biały tekst ma na nim kontrast ok. 5.1:1.
- **Głęboki karmel** (#844512): linki, hover przycisku głównego, tekst przycisku drugorzędnego (ok. 7.3:1 na kremie).
- **Pomarańcz z logo** (#e98c22): kropki statusu, podkreślenie aktywnej pozycji menu, akcenty graficzne. Nigdy jako tło pod tekstem.

### Secondary
- **Brzoskwinia** (#feeed9): tło karty „Wpłata na konto” i delikatnych wyróżnień; tekst na niej w #6b3912.
- **Mleczny pomarańcz** (#fff8ef): tło pod zdjęciami w trakcie ładowania, hover jasnych przycisków.
- **Morela** (#fcd9ad): zaznaczenie tekstu (`::selection`).

### Neutral
- **Kremowy papier** (#fffbf5): tło strony.
- **Ciepła czerń** (#1f1a17): tekst główny (ok. 16.8:1), tło karty 1,5% i paska demo.
- **Ciepła czerń miękka** (#2e2824): hover ciemnych przycisków.
- **Ciepły szary** (#5c534c): tekst drugorzędny (ok. 7.2:1).
- **Ciepła linia** (#ece3d8): obramowania kart, separatory, linia pod nagłówkiem.
- **Biel** (#ffffff): tło kart kotów i sekcji „Czekają na dom”.

### Named Rules
**Zasada ciepłej czerni.** Tekst i ciemne powierzchnie zawsze w #1f1a17, nigdy w czystej czerni ani zimnej szarości.
**Zasada jednego pomarańczu.** Jasny pomarańcz z logo (#e98c22) to akcent, nie tło pod tekstem. Tła z tekstem używają palonego karmelu (#a3560d) lub ciemniejszych.

## Typography

**Display Font:** Schibsted Grotesk Variable (z system-ui)
**Body Font:** Schibsted Grotesk Variable (z system-ui)

**Character:** jeden krój w całej stronie: grube, ciasno złożone nagłówki i spokojne, czytelne ciało. Pewny siebie, ale życzliwy.

### Hierarchy
- **Display** (800, płynnie 2.6rem na telefonie → 5rem na desktopie, 0.98, -0.035em): nagłówek hero „Koty z naszej kociarni szukają domu”, w całości w ciepłej czerni (bez wyróżniania ostatnich słów kolorem, to typowy zabieg z szablonów AI). Ostatnie słowo raz po wejściu na stronę zmienia się, wjeżdżając od dołu: domu → rodziny → opieki → przyjaciela → domu, potem stoi. Wszystkie słowa leżą w jednej komórce siatki o szerokości najdłuższego, więc nagłówek nie zmienia układu ani wysokości. Czytnik ekranu słyszy stały tekst; przy „ogranicz ruch” zostaje „domu”. Nowe słowa: nie dłuższe niż „przyjaciela”.
- **Hero lead** (400, 1.125rem → 1.25rem od 640 px): zdanie pod nagłówkiem hero.
- **Headline** (800, 1.75–2.25rem, 1.1): nagłówki sekcji („Czekają na dom”, „Utrzymujemy się głównie dzięki Wam”).
- **Title** (800, 1.25–1.65rem, 1.2): imiona kotów w kartach, tytuły bloków wsparcia.
- **Body** (400, 1.125rem, 1.5): opisy, wiersze zdrowia, opisy na kartach i kafelkach, stopka; maks. ok. 65ch (`max-w-xl/2xl`). 1rem tylko dla drugorzędnych dopisków, 0.875rem tylko dla etykiet i znaczków. Akapity strony publicznej mają `text-wrap: pretty`.
- **Label** (700, 0.875rem): etykiety pól („Numer KRS”), znaczki statusu.

Wszystkie nagłówki mają `text-wrap: balance`. Liczby (KRS, konto) w `tabular-nums`, 800.

## Layout

Kontener `max-w-6xl` (72rem) z marginesem 1 rem / 1.5 rem / 2 rem (telefon / tablet / desktop). Sekcje mają 3 rem odstępu na telefonie i 5 rem na desktopie i są przeplatane tłem: krem, biel, krem. Na telefonie koty na stronie głównej przewijają się w poziomej karuzeli ze scroll-snap (karta ok. 78% szerokości), a od 1024 px tworzą siatkę 3 kolumn. Sekcja wsparcia od 1024 px ma 2 kolumny, a ciemna karta 1,5% zajmuje 2 rzędy. Nagłówek strony nie jest przyklejony; na stronie kota przyklejony jest tylko dolny pasek „Zapytaj o adopcję” na telefonie, który przewija do sekcji z telefonami i e-mailem (tak samo jak przycisk na desktopie).

## Elevation & Depth

System jest prawie płaski: głębię dają kolory powierzchni (krem / biel / brzoskwinia / ciepła czerń) i cienkie obramowania `ring-1` w kolorze ciepłej linii. Cień pojawia się jako odpowiedź na stan: na hover karty kota oraz pod rozwijanym menu mobilnym. Jedyny wyjątek to twardy cień pod przyciskiem głównym, który pokazuje, że przycisk da się wcisnąć.

### Shadow Vocabulary
- **Uniesienie karty** (`box-shadow: 0 12px 32px -12px rgb(31 26 23 / 0.35)`): hover karty kota.
- **Menu** (`shadow-lg`): rozwinięte menu mobilne.
- **Pływający przycisk „Filtry”** (`0 8px 24px -10px rgb(31 26 23 / 0.45)`): na telefonie na /koty, gdy górny przycisk filtrów zniknie z ekranu.
- **Przycisk główny** (`box-shadow: 0 3px 0 #6b3912`): na hover 4 px i uniesienie o 1 px, przy kliknięciu 1 px i przesunięcie o 2 px w dół.

### Named Rules
**Zasada płaskości w spoczynku.** Powierzchnie są płaskie, dopóki ktoś z nimi nie wchodzi w interakcję.

## Shapes

Przyciski na stronie publicznej mają zaokrąglenie 0.875rem, znaczki są pigułkami. Karty kotów mają 1 rem, bloki wsparcia 1.5 rem, a pas CTA i zdjęcie hero 2 rem. Zdjęcia kotów są zawsze przycinane do kadru (`object-cover`) w proporcjach 1:1 lub 4:5 w kartach.

## Components

### Buttons
Wyraziste, „do wciśnięcia”. Wybrane z porównania z miękkimi pigułkami (2026-12-10). Dotyczy tylko strony publicznej: `<html data-site="public">` w BaseLayout, style w `src/styles/global.css`. Panel zostaje przy miękkich pigułkach.
- **Shape:** zaokrąglony prostokąt 0.875rem, min. wysokość 48 px, padding 12 × 24 px, 800, -0.01em, bez zawijania tekstu.
- **Primary:** palony karmel z białym tekstem i twardym cieniem 3 px w #6b3912; hover głęboki karmel, cień 4 px i uniesienie o 1 px; kliknięcie: cień 1 px, przesunięcie o 2 px w dół. Przy `prefers-reduced-motion` bez animacji przejścia.
- **Secondary:** ramka 2 px w ciepłej czerni, tekst w ciepłej czerni, bez cienia; hover tło mlecznego pomarańczu.
- **Na karmelowym tle (pas CTA):** biały przycisk z ciemnym tekstem i biały obrys, oba bez cienia (ciemny cień na karmelu jest słabo widoczny).
- **Kontakt na stronie kota:** pierwszy telefon jako Primary, kolejne i e-mail jako Secondary, na całą szerokość, 56 px.
- **Focus:** obrys 3 px w palonym karmelu z odstępem 2 px.

**Zasada jednego twardego cienia.** Twardy cień ma tylko przycisk główny. Karty, pola, znaczki i przyciski drugorzędne są bez niego, żeby nie wpaść w neo-brutalizm.

### Hero: stos zdjęć (sygnaturowy)
Nagłówek z przyciskami po lewej, po prawej stos do 3 zdjęć kota z hero w białych ramkach (1.5rem, zdjęcie 1rem), lekko przechylonych (-2.4°, 6°, -7.2°) i powoli unoszących się (6 px, 6.5 s). Brakujące zdjęcia zastępuje pusta morelowa kartka (#fcd9ad). Biała etykieta z imieniem kota i „szuka domu →” prowadzi do jego strony. Na hover przednie zdjęcie się prostuje. Przy `prefers-reduced-motion` stos stoi. Wybrane z 4 wariantów na żywo (2026-12-09).

### Chips
- **Status kota:** biała pigułka z ciemnym tekstem („Zarezerwowany”, na kremowym tle z obwódką), zielona z białym („Adoptowany”), karmelowa („Długo czeka na dom”); 700, 0.875rem. Stan domyślny „Do adopcji” nie ma znaczka.
- **Znaczniki zdrowia i charakteru** (kółko 28 px przy wierszu): „tak” ciepła oliwkowa zieleń (#3f6212 na #e6eed3) z ✓, „nie wiadomo” brzoskwinia z ?, „nie” ciepła linia (#ece3d8) z ✕ w ciepłym szarym. Bez zimnej, miętowej zieleni i bez pełnego karmelu (za ciężki przy 9 wierszach); znaczenie niesie też tekst.
- **Cechy charakteru:** brzoskwiniowe pigułki na stronie kota.

### Cards / Containers
- **Karta kota:** biała, 1 rem, `ring-1` w ciepłej linii, zdjęcie u góry, imię (Title), płeć i wiek, 2 linie opisu (18 px), do 4 faktów z ikonami oddzielonych linią: najpierw z kim się dogaduje, potem kastracja, resztę wypełnia charakter. Szczepienie i czip są tylko na stronie kota. Cała karta jest klikalna, a na hover zdjęcie lekko się przybliża i pojawia się cień.
- **Karta 1,5% (sygnaturowa):** ciepła czerń, 1.5 rem, duży KRS w półprzezroczystej ramce z przyciskiem „Kopiuj”.
- **Karta wpłaty:** brzoskwinia, 1.5 rem, numer konta z przyciskiem „Kopiuj”.
- **Kafelki pomocy** (Dom tymczasowy / Dary / Wolontariat): białe pola 1 rem bez ramki, ikona w palonym karmelu i strzałka po prawej; na hover tło brzoskwiniowe, a strzałka przesuwa się o 3 px. Wybrane z wariantów na żywo (2026-12-10) zamiast dawnych kapsułek z ramką.

### Navigation
Logo z napisem po lewej, menu tekstowe (600) od 1280 px z podkreśleniem aktywnej pozycji 4 px w pomarańczu z logo, przycisk „Wesprzyj nas” po prawej. Przycisk „Wesprzyj nas” w nagłówku jest drugorzędny (obrys), bo jedynym wypełnionym przyciskiem nad zgięciem ma być „Koty do adopcji” w hero. Logo-link ma min. 44 px. Menu mobilne zamyka Esc i dotknięcie poza nim. Cztery pozycje: Koty do adopcji, Jak adoptować, O nas, Kontakt (`nav` w `src/config/site.ts`). „Jak pomóc” nie powtarza się w menu, bo prowadzi tam przycisk „Wesprzyj nas”; w stopce jest pełna lista (`footerNav`). Poniżej 1280 px: menu rozwijane bez JS (`<details>`), pozycje 1.125rem / 700 z separatorami.

### Strona kota: koniec strony
Sekcja „Chcesz go/ją adoptować?” ma listę „Jak wygląda adopcja” (3 kroki z numerami w brzoskwiniowych kółkach, wspólne z `/adopcja`), pod nią główny przycisk „Wypełnij ankietę adopcyjną” (do `/adopcja?kot=slug#ankieta`), a niżej „Masz pytania o niego/nią?” z telefonami i e-mailem jako przyciskami drugorzędnymi. Przy imieniu (desktop) i w przyklejonym pasku (telefon) nad tym samym przyciskiem stoi pytanie „Spodobał(a) Ci się {imię}?”, żeby było jasne, po co jest ankieta (sam przycisk „Wypełnij ankietę” nic nie mówił; 2026-12-10). Pod treścią biała sekcja „Poznaj też” z 3 innymi kotami (pierwszeństwo dla długo czekających), na telefonie karuzela jak na stronie głównej. Przyklejony pasek na telefonie chowa się, gdy sekcja adopcji jest na ekranie lub nad nim.

### Ankieta przedadopcyjna (/adopcja)
Po lewej (desktop: przyklejone) nagłówek, wstęp i 3 kroki; po prawej sekcja „Ankieta przedadopcyjna” z formularzem w białej karcie 1.5 rem (na telefonie biały pas od krawędzi do krawędzi). Formularz ma 5 kroków: nad nim „Krok n z 5 · tytuł” i pasek postępu 8 px w palonym karmelu na ciepłej linii. Odpowiedzi wyboru to duże kafle 56 px (biała, ramka 2 px w ciepłej linii; zaznaczona: brzoskwinia, ramka karmelowa, ✓), pola warunkowe wcięte z lewą linią 4 px w morelowym. Błąd: czerwony tekst 700 z ikoną pod polem i czerwona ramka. Klauzula RODO pod zgodą w ciepłym szarym; brakujące dane administratora jako żółte „[do uzupełnienia: …]”. Wybrane z makiety (2026-12-10).

### Linia faktów
Pod pasem CTA na końcu strony głównej: „Działamy w Szczecinie od 1997 roku · Organizacja pożytku publicznego · KRS …” w ciepłym szarym (600), separatory `·` w pomarańczu z logo; na telefonie pod sobą. Spokojnie, jak podpis: tylko prawdziwe fakty, bez opinii i statystyk. Wybrane z 3 układów (2026-12-10).

### Kopiowanie wartości (sygnaturowy)
Duża liczba w `tabular-nums` z przyciskiem „Kopiuj”, który zmienia się na „Skopiowano” i ogłasza to czytnikom ekranu. Bez JS przycisk się nie pojawia, a liczbę można zaznaczyć.

## Do's and Don'ts

### Do:
- **Do** trzymać koty i ich zdjęcia na pierwszym planie każdej strony.
- **Do** używać palonego karmelu (#a3560d) dla przycisków głównych i ciepłej czerni (#1f1a17) dla tekstu.
- **Do** dawać cele dotyku co najmniej 44 px (przyciski 48 px).
- **Do** projektować dla 0, 1 i wielu kotów.
- **Do** wyłączać ruch przy `prefers-reduced-motion`.

### Don't:
- **Don't** spłaszczać sekcji wsparcia do list z liniami; jej bento jest celowe.
- **Don't** używać zimnych szarości ani czystej czerni.
- **Don't** wymyślać opinii, statystyk ani zdjęć zespołu.
- **Don't** eksponować numeru telefonu na górze strony głównej.
- **Don't** dodawać cieni i pływających pigułek tylko dla ozdoby.
