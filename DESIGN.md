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
  headline:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.2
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
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ember-deep}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ember-deep}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  button-dark:
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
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
- Pełne zaokrąglenia przycisków, miękkie zaokrąglenia kart i zdjęć.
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
- **Display** (800, płynnie 2.6rem na telefonie → 5rem na desktopie, 0.98, -0.035em): nagłówek hero; „na dom” w palonym karmelu.
- **Hero lead** (400, 1.125rem → 1.25rem od 640 px): zdanie pod nagłówkiem hero.
- **Headline** (800, 1.75–2.25rem, 1.1): nagłówki sekcji („Czekają na dom”, „Utrzymujemy się głównie dzięki Wam”).
- **Title** (800, 1.25–1.65rem, 1.2): imiona kotów w kartach, tytuły bloków wsparcia.
- **Body** (400, 1.125rem, 1.5): opisy; maks. ok. 65ch (`max-w-xl/2xl`).
- **Label** (700, 0.875rem): etykiety pól („Numer KRS”), znaczki statusu.

Wszystkie nagłówki mają `text-wrap: balance`. Liczby (KRS, konto) w `tabular-nums`, 800.

## Layout

Kontener `max-w-6xl` (72rem) z marginesem 1 rem / 1.5 rem / 2 rem (telefon / tablet / desktop). Sekcje mają 3 rem odstępu na telefonie i 5 rem na desktopie i są przeplatane tłem: krem, biel, krem. Na telefonie koty na stronie głównej przewijają się w poziomej karuzeli ze scroll-snap (karta ok. 78% szerokości), a od 1024 px tworzą siatkę 3 kolumn. Sekcja wsparcia od 1024 px ma 2 kolumny, a ciemna karta 1,5% zajmuje 2 rzędy. Nagłówek strony nie jest przyklejony; na stronie kota przyklejony jest tylko dolny pasek „Zapytaj o adopcję” na telefonie.

## Elevation & Depth

System jest prawie płaski: głębię dają kolory powierzchni (krem / biel / brzoskwinia / ciepła czerń) i cienkie obramowania `ring-1` w kolorze ciepłej linii. Cień pojawia się jako odpowiedź na stan: na hover karty kota oraz pod rozwijanym menu mobilnym.

### Shadow Vocabulary
- **Uniesienie karty** (`box-shadow: 0 12px 32px -12px rgb(31 26 23 / 0.35)`): hover karty kota.
- **Menu** (`shadow-lg`): rozwinięte menu mobilne.

### Named Rules
**Zasada płaskości w spoczynku.** Powierzchnie są płaskie, dopóki ktoś z nimi nie wchodzi w interakcję.

## Shapes

Przyciski i znaczki są w pełni zaokrąglone (pigułka). Karty kotów mają 1 rem, bloki wsparcia 1.5 rem, a pas CTA i zdjęcie hero 2 rem. Zdjęcia kotów są zawsze przycinane do kadru (`object-cover`) w proporcjach 1:1 lub 4:5 w kartach.

## Components

### Buttons
Miękkie i pewne siebie (stan obecny; do porównania z wersją „zadziorniejszą”, decyzja otwarta).
- **Shape:** pigułka (9999px), min. wysokość 48 px, padding 12 × 24 px, 700, bez zawijania tekstu.
- **Primary:** palony karmel z białym tekstem; hover głęboki karmel.
- **Secondary:** ramka 2 px w palonym karmelu, tekst w głębokim karmelu; hover tło mlecznego pomarańczu.
- **Dark:** ciepła czerń z białym tekstem (na jasnych blokach); na ciemnym tle przycisk biały z ciemnym tekstem.
- **Focus:** obrys 3 px w palonym karmelu z odstępem 2 px.

### Hero: stos zdjęć (sygnaturowy)
Nagłówek z przyciskami po lewej, po prawej stos do 3 zdjęć kota z hero w białych ramkach (1.5rem, zdjęcie 1rem), lekko przechylonych (-2.4°, 6°, -7.2°) i powoli unoszących się (6 px, 6.5 s). Brakujące zdjęcia zastępuje pusta morelowa kartka (#fcd9ad). Biała etykieta z imieniem kota i „szuka domu →” prowadzi do jego strony. Na hover przednie zdjęcie się prostuje. Przy `prefers-reduced-motion` stos stoi. Wybrane z 4 wariantów na żywo (2026-12-09).

### Chips
- **Status kota:** biała pigułka z ciemnym tekstem („Zarezerwowany”), zielona z białym („Adoptowany”), karmelowa („Długo czeka na dom”); 700, 0.875rem.
- **Cechy charakteru:** brzoskwiniowe pigułki na stronie kota.

### Cards / Containers
- **Karta kota:** biała, 1 rem, `ring-1` w ciepłej linii, zdjęcie u góry, imię (Title), płeć i wiek, 2 linie opisu, lista cech z ikonami oddzielona linią. Cała karta jest klikalna, a na hover zdjęcie lekko się przybliża i pojawia się cień.
- **Karta 1,5% (sygnaturowa):** ciepła czerń, 1.5 rem, duży KRS w półprzezroczystej ramce z przyciskiem „Kopiuj”.
- **Karta wpłaty:** brzoskwinia, 1.5 rem, numer konta z przyciskiem „Kopiuj”.
- **Kafelki pomocy** (Dom tymczasowy / Dary / Wolontariat): białe pola 1 rem bez ramki, ikona w palonym karmelu i strzałka po prawej; na hover tło brzoskwiniowe, a strzałka przesuwa się o 3 px. Wybrane z wariantów na żywo (2026-12-10) zamiast dawnych kapsułek z ramką.

### Navigation
Logo z napisem po lewej, menu tekstowe (600) od 1280 px z podkreśleniem aktywnej pozycji 4 px w pomarańczu z logo, przycisk „Wesprzyj nas” po prawej. Poniżej 1280 px: menu rozwijane bez JS (`<details>`), pozycje 1.125rem / 700 z separatorami.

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
