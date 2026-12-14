---
name: Zwierzęcy Telefon Zaufania
description: Strona adopcyjna kotów ze Szczecina, ciepła jak wizyta w kociarni.
colors:
  ember-orange: "#e98c22"
  ember-marigold: "#f2a141"
  ember-sun: "#f8bd73"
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
  field-border: "#8c8177"
  white: "#ffffff"
  placeholder-bg: "#fef3c7"
  placeholder-ink: "#78350f"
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
  page-title:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "3.5rem"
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
  card-title:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  copy-number:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.02em"
    fontFeature: "tnum"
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
  column-gap: "2.5rem"
  column-gap-lg: "3.5rem"
  card-pad: "1.5rem"
  card-pad-sm: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.ember-burnt}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ember-deep}"
  button-primary-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    height: "48px"
  button-primary-light-hover:
    backgroundColor: "{colors.ember-milk}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    height: "48px"
  button-copy:
    backgroundColor: "{colors.white}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.button}"
    padding: "8px 16px"
    height: "44px"
  button-dark:
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "48px"
  cat-card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "16px"
  adoption-step-number:
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    size: "32px"
  adoption-step-number-on-dark:
    backgroundColor: "{colors.white}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.pill}"
    size: "32px"
  support-data-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.panel}"
    padding: "24px"
  accent-icon:
    textColor: "{colors.ember-burnt}"
    size: "28px"
  accent-icon-on-dark:
    textColor: "{colors.ember-orange}"
    size: "28px"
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
  placeholder:
    backgroundColor: "{colors.placeholder-bg}"
    textColor: "{colors.placeholder-ink}"
---

# Design System: Zwierzęcy Telefon Zaufania

## Overview

**Creative North Star: "Ciepła kociarnia"**

Strona ma działać jak wizyta w kociarni stowarzyszenia: ciepło, domowo, z kotami na pierwszym planie i ludźmi w tle. Kremowe tło jak ciepłe światło, pomarańcz wzięty z logo i ciepła, prawie brązowa czerń zamiast zimnej szarości. Typografia jest gruba i pewna siebie (Schibsted Grotesk 800), a tekst prosty i mówi na „Ty”.

Kompozycja jest przewiewna i czytelna na telefonie: duże cele dotyku (48 px), sekcje oddzielone oddechem, cienką kreską i tłem (krem / biel), zdjęcia kotów w zaokrąglonych kadrach. Strona oddycha: luźny tekst na kremie przeplata się z kilkoma kontenerami tam, gdzie naprawdę coś grupują. Wzorcem balansu są strona główna i /adopcja; podstrony /jak-pomoc, /o-nas, /kontakt i polityka prywatności zostały przebudowane według tego wzorca (2026-12-14).

Odrzucone: płaski, redakcyjny układ z samych linii i list (testowany w makiecie, oceniony jako nieczytelny); wygląd szablonu z AI (dzielony hero z ogólnym sloganem, cień i pływająca pigułka bez powodu); białe „kapsułki z AI” (rząd białych kart z cienką obwódką, bez ikony i bez koloru); „tęcza” kolorowych kart (karmel, złocisty, biel obok siebie), przechylone naklejki z ikonami i wszystko zamknięte w kontenerach, bez hierarchii (podstrony z 2026-12-14, odrzucone przez właściciela).

**Zasada „Żywe, ale spokojne”.** Kolor jest akcentem i pomaga czytać, nie wypełnia każdej powierzchni. Życie dają prawdziwe zdjęcia kotów, ikony i pojedyncze akcenty (karmel, pomarańcz z logo), a nie tęcza kolorowych kart. Na stronie najwyżej jedna mocna powierzchnia oprócz wyróżnienia w ciepłej czerni. Każda strona ma jedno wyraźne pierwsze działanie; reszta jest mniej głośna. Zanim dodasz kontener, sprawdź, czy wystarczy nagłówek, linia albo odstęp. Decyzja właściciela (2026-12-14), zastępuje wcześniejsze „Żywe, nie płaskie”.

**Key Characteristics:**
- Krem, ciepła czerń i pomarańcz z logo; zero zimnych szarości.
- Grube, zwarte nagłówki (800, -0.02em), czytelne ciało 18 px.
- Wyraziste przyciski (zaokrąglony prostokąt, 800, główny z twardym cieniem), miękkie zaokrąglenia kart i zdjęć.
- Koty i ich zdjęcia są głównym elementem każdej strony.
- Żywe, ale spokojne: zdjęcia kotów, karmelowe ikony i pojedyncze akcenty koloru, dużo oddechu, mało kontenerów, jasna hierarchia.
- Telefon w ręku: cele dotyku ≥ 44–48 px, układ jednokolumnowy do 768 px.

## Colors

Ciepła, „piekarniana” paleta: krem, karmel i ciepła czerń, z jednym akcentem pomarańczu z logo. Kolor pracuje jako akcent (ikony, kropki, przyciski, pasek postępu), a powierzchnie są kremowe, białe i najwyżej jedna mocna.

### Primary
- **Palony karmel** (#a3560d): przyciski główne, pas CTA na końcu strony głównej, ikony akcentowe na jasnym tle (nad luźnymi kolumnami, przy nagłówkach i etykietach kanałów kontaktu), ✓ i punkty list w polityce prywatności, focus ring. Biały tekst ma na nim kontrast ok. 5.1:1.
- **Głęboki karmel** (#844512): linki, hover przycisku głównego, linki ze strzałką (ok. 7.3:1 na kremie).
- **Pomarańcz z logo** (#e98c22): kropki statusu, podkreślenie aktywnej pozycji menu, separatory `·` w linii faktów, punkty listy wolontariatu, ikony na ciepłej czerni („Co robimy”), pasek postępu zbiórki, lewa kreska „Specjalne potrzeby” na stronie kota. Nigdy jako tło pod czytanym tekstem.

### Secondary
- **Złocisty** (#f2a141): już nie jest powierzchnią kart. Zostaje tylko jako kolor dużej ikony kota w zastępczym zdjęciu („Zdjęcie wkrótce”) i na stronie 404.
- **Jasny złocisty** (#f8bd73): tylko obramowanie kafla odpowiedzi w ankiecie na hover.
- **Brzoskwinia** (#feeed9): tło karty „Wpłata na konto” na stronie głównej, hover kafelków pomocy na stronie głównej, cechy charakteru i znacznik „nie wiadomo” na stronie kota, zaznaczony kafel ankiety; tekst na niej w #6b3912.
- **Mleczny pomarańcz** (#fff8ef): tło pod zdjęciami w trakcie ładowania i w zastępczym zdjęciu, hover jasnych przycisków, tło „Specjalne potrzeby” na stronie kota.
- **Morela** (#fcd9ad): zaznaczenie tekstu (`::selection`), pusta kartka w stosie hero, linia pól warunkowych ankiety.

### Neutral
- **Kremowy papier** (#fffbf5): tło strony.
- **Ciepła czerń** (#1f1a17): tekst główny (ok. 16.8:1); tło karty 1,5% na stronie głównej, bloku zbiórki, „Co robimy”, „Napisz w sprawie swoich danych”, paska demo; kółka z numerami kroków.
- **Ciepła czerń miękka** (#2e2824): hover ciemnych przycisków.
- **Ciepły szary** (#5c534c): tekst drugorzędny, etykiety kanałów kontaktu, linia faktów (ok. 7.2:1).
- **Ciepła linia** (#ece3d8): obramowania kart, separatory, kreska nad sekcjami podstron.
- **Ramka pola** (#8c8177, 3.8:1 do bieli): obramowania pól formularzy i przycisków wyboru (ankieta, panel), żeby było widać, gdzie kliknąć.
- **Biel** (#ffffff): tło kart kotów, kontenera „Dane do wsparcia”, karty „W skrócie”, formularza ankiety i sekcji „Czekają na dom”; ramki zdjęć; kółka kroków na ciepłej czerni.
- **Żółte miejsce** (#fef3c7 z tekstem #78350f, 700): tylko „[do uzupełnienia: …]”; na ciemnym tle o ton mocniejsze (amber-200 / amber-950).

### Named Rules
**Zasada ciepłej czerni.** Tekst i ciemne powierzchnie zawsze w #1f1a17, nigdy w czystej czerni ani zimnej szarości.
**Zasada jednego pomarańczu.** Jasny pomarańcz z logo (#e98c22) to akcent, nie tło pod czytanym tekstem. Tła z białym tekstem to palony karmel (#a3560d) lub ciemniejsze.
**Zasada koloru jako akcentu.** Kolorowa powierzchnia z tekstem jest wyjątkiem, nie sposobem na ożywienie sekcji: na stronie głównej pas CTA w karmelu i karta wpłaty w brzoskwini, na podstronach żadna. Złocisty (#f2a141) nie jest już powierzchnią. Życie podstronom dają ikony w karmelu, zdjęcia kotów i jeden blok w ciepłej czerni.
**Zasada bez pasteli w nowych elementach.** Brzoskwinia (#feeed9) i morela (#fcd9ad) nie są tłem ani powierzchnią nowych elementów. Istniejące użycia (karta wpłaty i kafelki na stronie głównej, chipy, ankieta) zostają.
**Zasada jednego kontrastu.** Blok w ciepłej czerni z białym tekstem pojawia się raz na stronę: karta 1,5% na stronie głównej, zbiórka na /jak-pomoc (tylko gdy trwa), „Co robimy” na /o-nas, „Napisz w sprawie swoich danych” w polityce prywatności.

## Typography

**Display Font:** Schibsted Grotesk Variable (z system-ui)
**Body Font:** Schibsted Grotesk Variable (z system-ui)

**Character:** jeden krój w całej stronie: grube, ciasno złożone nagłówki i spokojne, czytelne ciało. Pewny siebie, ale życzliwy.

### Hierarchy
- **Display** (800, płynnie 2.6rem na telefonie → 5rem na desktopie, 0.98, -0.035em): nagłówek hero „Koty z naszej kociarni szukają domu”, w całości w ciepłej czerni (bez wyróżniania ostatnich słów kolorem, to typowy zabieg z szablonów AI). Ostatnie słowo raz po wejściu na stronę zmienia się, wjeżdżając od dołu: domu → rodziny → opieki → przyjaciela → domu, potem stoi. Wszystkie słowa leżą w jednej komórce siatki o szerokości najdłuższego, więc nagłówek nie zmienia układu ani wysokości. Czytnik ekranu słyszy stały tekst; przy „ogranicz ruch” zostaje „domu”. Nowe słowa: nie dłuższe niż „przyjaciela”.
- **Page title** (800, 2.6rem → 3rem od 640 px → 3.5rem od 1024 px, 0.98, -0.035em): H1 podstron (/adopcja, /jak-pomoc, /o-nas, /kontakt, polityka).
- **Hero lead** (400, 1.125rem → 1.25rem od 640 px): zdanie pod nagłówkiem hero i pod H1 podstron.
- **Headline** (800, 1.75rem → 2.25rem od 640 px, 1.1–1.25): nagłówki sekcji („Czekają na dom”, „Co robimy”, „Możesz pomóc też inaczej”, „Kim jesteśmy”, tytuł zbiórki).
- **Title** (800, 1.25–1.65rem, 1.2): imiona kotów w kartach, tytuły luźnych kolumn pod ikoną (1.25rem), tytuły bloków wsparcia na stronie głównej.
- **Block title** (800, 1.375rem → 1.5rem od 640 px, 1.25): nagłówki bloków w kolumnach podstron („Przekaż 1,5% podatku”, „Dane do wsparcia”, „W skrócie”, tytuły w „Co robimy”).
- **Body** (400, 1.125rem, 1.5): opisy, wiersze zdrowia, opisy na kartach i w kolumnach, stopka; maks. ok. 65ch (`max-w-xl/2xl`). 1rem tylko dla drugorzędnych dopisków, 0.875rem tylko dla etykiet i znaczków. Akapity strony publicznej mają `text-wrap: pretty`.
- **Label** (700, 0.875rem): etykiety pól („Numer KRS”), etykiety kanałów kontaktu („Telefon”, „E-mail”), znaczki statusu.

Wszystkie nagłówki mają `text-wrap: balance`.

### Named Rules
**Zasada trzech rozmiarów.** W jednej sekcji najwyżej 3 rozmiary tekstu (tytuł sekcji, tytuł elementu, tekst) plus mała etykieta.
**Zasada jednej liczby.** Liczby do skopiowania (KRS, konto) mają na stronie jeden rozmiar: 1.375rem → 1.5rem od 640 px, 800, `tabular-nums`, +0.02em, ten sam stopień co tytuły bloków. Konto łamie się tylko między dwiema połówkami grup cyfr. Duże numery telefonu i adres e-mail na /kontakt mają ten sam stopień.

## Layout

Kontener `max-w-6xl` (72rem) z marginesem 1 rem / 1.5 rem / 2 rem (telefon / tablet / desktop). Sekcje strony głównej mają 3 rem odstępu na telefonie i 5 rem na desktopie i są przeplatane tłem: krem, biel, krem. Na telefonie koty na stronie głównej przewijają się w poziomej karuzeli ze scroll-snap (karta ok. 78% szerokości), a od 1024 px tworzą siatkę 3 kolumn. Sekcja wsparcia na stronie głównej od 1024 px ma 2 kolumny, a ciemna karta 1,5% zajmuje 2 rzędy. Nagłówek strony nie jest przyklejony; na stronie kota przyklejony jest tylko dolny pasek „Zapytaj o adopcję” na telefonie, który przewija do sekcji z telefonami i e-mailem (tak samo jak przycisk na desktopie).

Podstrony zaczynają się od H1 (1.5 rem od góry, 3 rem od 1024 px) i zdania pod nim. Kolejne sekcje oddziela odstęp 3.5–6 rem i cienka kreska w ciepłej linii nad nagłówkiem sekcji, nie kontener.
- **Dwie kolumny jak /adopcja:** od 1024 px tekst z krokami po lewej i jeden biały kontener po prawej (/adopcja: ankieta; /jak-pomoc: „Dane do wsparcia”). Na telefonie kontener idzie pod tekstem.
- **Luźne kolumny:** 2 lub 3 kolumny od 768 px (odstęp 2.5 rem, 3.5 rem od 1024 px), każda z ikoną w karmelu, tytułem, zdaniem i linkiem ze strzałką lub przyciskiem drugorzędnym. Bez tła i bez ramki („Możesz pomóc też inaczej”, „W jakiej sprawie piszesz?”, kolumny w „Co robimy”).
- **Nagłówek obok tekstu:** od 1024 px nagłówek sekcji w wąskiej kolumnie (1/3), tekst obok (2/3) („Kim jesteśmy”).
- **/kontakt:** pełna szerokość kontenera strony (od 2026-12-14; wcześniej `max-w-3xl` wyglądało za wąsko). Kanały kontaktu od razu pod H1, bez kontenera, w siatce zależnej od kanałów: od 640 px 2 kolumny: telefon i e-mail obok siebie, a Facebook pod nimi na całą szerokość; bez telefonu e-mail i Facebook obok siebie; gdy jest tylko e-mail, jedna kolumna. Dalej „W jakiej sprawie piszesz?” jako 2 luźne kolumny i dane stowarzyszenia.
- **/o-nas:** zwarty hero: H1, zdanie, linia faktów i przycisk drugorzędny po lewej, 2 przechylone zdjęcia w ramkach po prawej (drugie przesunięte o 2 rem w dół).
- **/jak-pomoc:** gdy trwa zbiórka, H1 i blok zbiórki na całą szerokość na górze, pod nim dwie kolumny; bez zbiórki H1 stoi w lewej kolumnie.
- **Polityka prywatności:** od 1024 px spis treści 15 rem przyklejony po lewej, tekst maks. 42 rem; na telefonie najpierw „W skrócie”, potem spis zwinięty w `<details>`.

Bloki w ciepłej czerni na telefonie sięgają od krawędzi do krawędzi, od 640 px mają zaokrąglenie 1.5 rem. Podstrony kończą się kreską w ciepłej linii, pytaniem z przyciskiem, a obok przechylonymi zdjęciami kotów.

## Elevation & Depth

System jest prawie płaski: głębię dają kolory powierzchni (krem / biel / ciepła czerń, rzadko karmel) i cienkie obramowania `ring-1` w kolorze ciepłej linii. Cień interfejsu pojawia się jako odpowiedź na stan: na hover karty kota oraz pod rozwijanym menu mobilnym. Wyjątki: twardy cień pod przyciskiem głównym, który pokazuje, że przycisk da się wcisnąć, oraz miękki cień pod zdjęciami w białych ramkach (i etykietą hero), które leżą na stronie jak odbitki.

### Shadow Vocabulary
- **Uniesienie karty** (`box-shadow: 0 12px 32px -12px rgb(31 26 23 / 0.35)`): hover karty kota.
- **Menu** (`shadow-lg`): rozwinięte menu mobilne.
- **Pływający przycisk „Filtry”** (`0 8px 24px -10px rgb(31 26 23 / 0.45)`): na telefonie na /koty, gdy górny przycisk filtrów zniknie z ekranu.
- **Przyklejony pasek adopcji** (`0 -8px 24px -12px rgb(31 26 23 / 0.25)`): dolny pasek na stronie kota na telefonie.
- **Przycisk główny** (`box-shadow: 0 3px 0 #6b3912`): także biały przycisk na ciemnym tle; na hover 4 px i uniesienie o 1 px, przy kliknięciu 1 px i przesunięcie o 2 px w dół.
- **Zdjęcie w ramce** (`0 0 0 1px #ece3d8, 0 14px 30px -18px rgb(31 26 23 / 0.55)`; większe: `0 18px 40px -24px rgb(31 26 23 / 0.5)`): przechylone zdjęcia kotów w hero, na /o-nas i na końcu /jak-pomoc.

### Named Rules
**Zasada płaskości w spoczynku.** Powierzchnie (karty, bloki, pola) są płaskie, dopóki ktoś z nimi nie wchodzi w interakcję. Miękki cień w spoczynku mają tylko zdjęcia w ramkach i etykieta hero.

## Shapes

Przyciski na stronie publicznej mają zaokrąglenie 0.875rem, znaczki są pigułkami. Karty kotów mają 1 rem, kontenery (dane do wsparcia, „W skrócie”, formularz ankiety), bloki w ciepłej czerni i bloki wsparcia na stronie głównej 1.5 rem, a pas CTA i zdjęcie hero 2 rem. Zdjęcia kotów są zawsze przycinane do kadru (`object-cover`) w proporcjach 1:1 lub 4:5 w kartach. Kroki adopcji i kroki PIT numerują kółka. Ikony są liniowe (kreska 2 px), bez tła i bez obwódki.

## Components

### Buttons
Wyraziste, „do wciśnięcia”. Wybrane z porównania z miękkimi pigułkami (2026-12-10). Dotyczy tylko strony publicznej: `<html data-site="public">` w BaseLayout, style w `src/styles/global.css`. Panel zostaje przy miękkich pigułkach.
- **Shape:** zaokrąglony prostokąt 0.875rem, min. wysokość 48 px, padding 12 × 24 px, 800, -0.01em, bez zawijania tekstu.
- **Primary:** palony karmel z białym tekstem i twardym cieniem 3 px w #6b3912; hover głęboki karmel, cień 4 px i uniesienie o 1 px; kliknięcie: cień 1 px, przesunięcie o 2 px w dół. Przy `prefers-reduced-motion` bez animacji przejścia.
- **Primary na ciemnym tle** (ciepła czerń, karmel): biały z tekstem w ciepłej czerni i tym samym twardym cieniem w #6b3912; hover mleczny pomarańcz.
- **Secondary:** ramka 2 px w ciepłej czerni, tekst w ciepłej czerni, bez cienia; hover tło mlecznego pomarańczu.
- **Kopiuj (wiersz):** dane do skopiowania (KRS, konto, odbiorca, tytuł, e-mail) nie mają osobnych przycisków. Cały wiersz kopiuje po kliknięciu, Enterze albo spacji; po prawej ikona kopiowania w palonym karmelu (na ciemnym tle biała), pod palcem i po skopiowaniu wiersz dostaje tło mlecznego pomarańczu (na ciemnym białe 16%), a przy etykiecie „· skopiowano ✓”. Nad listą „Kliknij, żeby skopiować.” Bez JS to zwykły tekst. Wybrane z makiety 2026-12-14 (wariant C), bo cztery obramowane „Kopiuj” w jednej ramce krzyczały.
- **Kopiuj (przycisk):** tylko na /kontakt obok „Napisz e-mail”: biały, ramka 2 px w ciepłej czerni, min. 44 px, ikona kopiowania.
- **Link ze strzałką:** głęboki karmel, 700, podkreślenie, min. 44 px; strzałka przesuwa się o 3 px na hover. Działanie w luźnych kolumnach.
- **Pas CTA na stronie głównej:** biały przycisk z ciemnym tekstem i biały obrys, oba bez cienia.
- **Kontakt na stronie kota:** pierwszy telefon jako Primary, kolejne i e-mail jako Secondary, na całą szerokość, 56 px.
- **Focus:** obrys 3 px w palonym karmelu z odstępem 2 px; na ciemnych powierzchniach (`surface-dark`) biały.

**Zasada jednego wypełnionego.** W sekcji jest najwyżej jeden wypełniony przycisk główny; reszta to Secondary lub linki ze strzałką. Poniżej 640 px przyciski CTA mają pełną szerokość. Wyjątek: dwa przyciski hero na stronie głównej stoją obok siebie w dwóch równych kolumnach, żeby oba były widoczne bez przewijania (decyzja 2026-12-14).
**Zasada jednego twardego cienia.** Twardy cień ma tylko przycisk główny (karmelowy lub biały). Karty, pola, znaczki i przyciski drugorzędne są bez niego, żeby nie wpaść w neo-brutalizm.

### Hero: stos zdjęć (sygnaturowy)
Nagłówek z przyciskami po lewej, po prawej stos do 3 zdjęć kota z hero w białych ramkach (1.5rem, zdjęcie 1rem), lekko przechylonych (-2.4°, 6°, -7.2°) i powoli unoszących się (6 px, 6.5 s). Brakujące zdjęcia zastępuje pusta morelowa kartka (#fcd9ad). Biała etykieta z imieniem kota i „szuka domu →” prowadzi do jego strony. Na hover przednie zdjęcie się prostuje. Przy `prefers-reduced-motion` stos stoi. Wybrane z 4 wariantów na żywo (2026-12-09).

### Ikony
Liniowe ikony w stylu Lucide (`Icon.astro`, definicje w `src/lib/icons.ts`), kreska 2 px, bez tła, bez obwódki i bez przechylenia. Jako akcent: palony karmel (#a3560d), 28 px nad tytułem luźnej kolumny, 24 px przy nagłówku bloku, 20 px przy etykiecie kanału kontaktu, ✓ 24 px w liście „W skrócie”. Na ciepłej czerni pomarańcz z logo. W przyciskach i linkach 20 px w kolorze tekstu. Kafelki pomocy na stronie głównej: 32 px, kreska 1.8 px. Zastępcze zdjęcie i 404: ikona kota 56–64 px w złocistym, kreska 1.5 px.

### Chips
- **Status kota:** biała pigułka z ciemnym tekstem („Zarezerwowany”, na kremowym tle z obwódką), zielona z białym („Adoptowany”), karmelowa („Długo czeka na dom”); 700, 0.875rem. Stan domyślny „Do adopcji” nie ma znaczka.
- **Znaczniki zdrowia i charakteru** (kółko 28 px przy wierszu): „tak” ciepła oliwkowa zieleń (#3f6212 na #e6eed3) z ✓, „nie wiadomo” brzoskwinia z ?, „nie” ciepła linia (#ece3d8) z ✕ w ciepłym szarym. Bez zimnej, miętowej zieleni i bez pełnego karmelu (za ciężki przy 9 wierszach); znaczenie niesie też tekst.
- **Cechy charakteru:** brzoskwiniowe pigułki na stronie kota.

### Cards / Containers
- **Karta kota:** biała, 1 rem, `ring-1` w ciepłej linii, zdjęcie u góry, imię (Title), płeć i wiek, 2 linie opisu (18 px), do 4 faktów z ikonami oddzielonych linią: najpierw z kim się dogaduje, potem kastracja, resztę wypełnia charakter. Szczepienie i czip są tylko na stronie kota. Cała karta jest klikalna, a na hover zdjęcie lekko się przybliża i pojawia się cień. Ta sama karta na /koty, stronie głównej i /o-nas („Czekają na dom”, do 3 kotów).
- **Kontener danych** („Dane do wsparcia” na /jak-pomoc): jedyny kontener na górze strony; biały, 1.5 rem, `ring-1` w ciepłej linii, padding 1.5 / 2 rem, Block title i pod nim pola kopiowania (KRS, konto, odbiorca, tytuł przelewu) oddzielone cienką linią.
- **„W skrócie” (polityka prywatności):** spokojna biała karta jak wyżej, lista z ✓ w palonym karmelu.
- **Karta 1,5% (sygnaturowa, strona główna):** ciepła czerń, 1.5 rem, kroki w kółkach 28 px w bieli 15%, duży KRS w półprzezroczystej ramce z przyciskiem „Kopiuj”.
- **Karta wpłaty (strona główna):** brzoskwinia, 1.5 rem, numer konta z przyciskiem „Kopiuj”.
- **Kafelki pomocy na stronie głównej** (Dom tymczasowy / Dary / Wolontariat): białe pola 1 rem bez ramki, ikona w palonym karmelu i strzałka po prawej; na hover tło brzoskwiniowe, a strzałka przesuwa się o 3 px. Wybrane z wariantów na żywo (2026-12-10) zamiast dawnych kapsułek z ramką.
- **Blok w ciepłej czerni** (/o-nas „Co robimy”, polityka „Napisz w sprawie swoich danych”): 1.5 rem od 640 px, na telefonie od krawędzi do krawędzi, padding 2.5–3 rem; ikony w pomarańczu z logo, biały przycisk główny, pola kopiowania w wersji ciemnej oddzielone linią bieli 30%.

### Inputs / Fields
- **Pole kopiowania:** etykieta (Label; na jasnym ciepły szary, na ciemnym biel) i „Kopiuj” w wierszu min. 44 px, pod nimi wartość na całą szerokość: liczba według Zasady jednej liczby, tekst 1.125rem / 700. Kilka pól pod sobą oddziela cienka linia. Bez wartości: żółte miejsce, bez przycisku.
- **Ankieta:** opisana niżej w sekcji „/adopcja”.

### Navigation
Logo z napisem po lewej, menu tekstowe (600) od 1280 px z podkreśleniem aktywnej pozycji 4 px w pomarańczu z logo, przycisk „Wesprzyj nas” po prawej. Przycisk „Wesprzyj nas” w nagłówku jest drugorzędny (obrys), bo jedynym wypełnionym przyciskiem nad zgięciem ma być „Koty do adopcji” w hero. Logo-link ma min. 44 px. Menu mobilne zamyka Esc i dotknięcie poza nim. Cztery pozycje: Koty do adopcji, Jak adoptować, O nas, Kontakt (`nav` w `src/config/site.ts`). „Jak pomóc” nie powtarza się w menu, bo prowadzi tam przycisk „Wesprzyj nas”; w stopce jest pełna lista (`footerNav`). Poniżej 1280 px: menu rozwijane bez JS (`<details>`), pozycje 1.125rem / 700 z separatorami.

### Kroki adopcji
Wspólna lista 3 kroków (/adopcja, strona kota): kółko 32 px w ciepłej czerni z białą cyfrą 800, tekst 1.125rem; pierwszy krok (ankieta) może być pogrubiony. Kroki PIT na /jak-pomoc używają tego samego kółka na kremie. W bloku w ciepłej czerni („Co robimy”) kółko jest odwrócone: białe z cyfrą w ciepłej czerni. W karcie 1,5% na stronie głównej: 28 px w bieli 15%.

### Strona kota: koniec strony
Sekcja „Chcesz go/ją adoptować?” ma listę „Jak wygląda adopcja” (Kroki adopcji), pod nią główny przycisk „Wypełnij ankietę adopcyjną” (do `/adopcja?kot=slug#ankieta`), a niżej „Masz pytania o niego/nią?” z telefonami i e-mailem jako przyciskami drugorzędnymi. Przy imieniu (desktop) i w przyklejonym pasku (telefon) nad tym samym przyciskiem stoi pytanie „Spodobał(a) Ci się {imię}?”, żeby było jasne, po co jest ankieta (sam przycisk „Wypełnij ankietę” nic nie mówił; 2026-12-10). Pod treścią biała sekcja „Poznaj też” z 3 innymi kotami (pierwszeństwo dla długo czekających), na telefonie karuzela jak na stronie głównej. Przyklejony pasek na telefonie chowa się, gdy sekcja adopcji jest na ekranie lub nad nim.

### Ankieta przedadopcyjna (/adopcja)
Po lewej (desktop: przyklejone) nagłówek, wstęp i 3 kroki; po prawej sekcja „Ankieta przedadopcyjna” z formularzem w białej karcie 1.5 rem (na telefonie biały pas od krawędzi do krawędzi). Formularz ma 5 kroków: nad nim „Krok n z 5 · tytuł” i pasek postępu 8 px w palonym karmelu na ciepłej linii. Odpowiedzi wyboru to duże kafle 56 px (biała, ramka 2 px w ciepłej linii; zaznaczona: brzoskwinia, ramka karmelowa, ✓), pola warunkowe wcięte z lewą linią 4 px w morelowym. Błąd: czerwony tekst 700 z ikoną pod polem i czerwona ramka. Klauzula RODO pod zgodą w ciepłym szarym; brakujące dane administratora jako żółte miejsce. Wybrane z makiety (2026-12-10).

### Blok zbiórki (/jak-pomoc)
Ciepła czerń, 1.5 rem od 640 px, na całą szerokość nad dwiema kolumnami, tylko gdy zbiórka trwa. Gdy zbiórka ma kota: jego zdjęcie po lewej (ok. 40% od 768 px, na telefonie pas 15–20 rem nad tekstem). Tytuł jako Headline, opis, „Zebraliśmy X z Y · stan na …”; pasek 12 px w pomarańczu z logo na bieli 15% tylko wtedy, gdy wpisano zebraną kwotę i cel. Bez linku do pomagam.pl: pola kopiowania z numerem konta i tytułem przelewu; z linkiem: biały przycisk główny „Wpłać na zbiórkę”.

### Zdjęcia kotów
- **Przechylone zdjęcia w ramkach:** biała ramka 0.375–0.5 rem (większa przy większym zdjęciu, zaokrąglenie ramki 1.1–1.5 rem), zdjęcie 4:5 z zaokrągleniem 0.8–1 rem, przechylenie ±2–5°, nachodzą na siebie lub są przesunięte w pionie. Prostują się na hover i fokus (500 ms, `cubic-bezier(0.16, 1, 0.3, 1)`); przy `prefers-reduced-motion` stoją. Każde prowadzi do strony kota. Używane w hero, na górze /o-nas i przy pytaniu na końcu /jak-pomoc (3 zdjęcia, −5°, 3°, −2°).

### Żółte miejsce
„[do uzupełnienia: …]” pogrubione na żółtym tle, tylko tam, gdzie dane musi dostarczyć stowarzyszenie (nie dla treści, które może napisać zespół strony).

### Linia faktów
Pod pasem CTA na końcu strony głównej („Działamy w Szczecinie od 1997 roku · Organizacja pożytku publicznego · KRS …”) i pod zdaniem w hero /o-nas: ciepły szary (600), separatory `·` w pomarańczu z logo; na telefonie pod sobą. Spokojnie, jak podpis: tylko prawdziwe fakty, bez opinii i statystyk. Wybrane z 3 układów (2026-12-10).

### Kopiowanie wartości (sygnaturowy)
Duża liczba w `tabular-nums` z przyciskiem „Kopiuj”, który zmienia się na „Skopiowano” i ogłasza to czytnikom ekranu. Bez JS przycisk się nie pojawia, a liczbę można zaznaczyć. Na podstronach w postaci pola kopiowania (wyżej).

## Do's and Don'ts

### Do:
- **Do** trzymać koty i ich zdjęcia na pierwszym planie każdej strony.
- **Do** używać palonego karmelu (#a3560d) dla przycisków głównych i ikon akcentowych, a ciepłej czerni (#1f1a17) dla tekstu.
- **Do** budować nowe strony publiczne jak stronę główną i /adopcja: luźny tekst, kreska i odstęp zamiast kontenera, jeden kontener tam, gdzie naprawdę grupuje, zdjęcia kotów i karmelowe ikony; jedno wyraźne pierwsze działanie.
- **Do** dawać na ciemnym tle biały przycisk główny z twardym cieniem, a „Kopiuj” zawsze jako biały przycisk z ramką.
- **Do** dawać cele dotyku co najmniej 44 px (przyciski 48 px).
- **Do** projektować dla 0, 1 i wielu kotów.
- **Do** wyłączać ruch przy `prefers-reduced-motion`.

### Don't:
- **Don't** robić „tęczy”: rzędu kart w różnych kolorach (karmel, złocisty, biel), w których wszystko jest równie głośne. Złocisty #f2a141 nie jest powierzchnią.
- **Don't** spłaszczać sekcji wsparcia na stronie głównej do list z liniami; jej bento jest celowe.
- **Don't** robić białych „kapsułek z AI”: rzędu białych kart z cienką obwódką, bez ikony i bez koloru. Jeden biały kontener, który naprawdę grupuje (formularz, dane do skopiowania, „W skrócie”), jest w porządku.
- **Don't** dzielić sposobów pomocy na „z pieniędzmi” i „bez pieniędzy”.
- **Don't** wracać do przechylonych naklejek z ikonami ani do ozdobnych liczb; ikony stoją prosto, bez tła.
- **Don't** używać brzoskwini i moreli jako tła nowych elementów.
- **Don't** używać zimnych szarości ani czystej czerni.
- **Don't** wymyślać opinii, statystyk ani zdjęć zespołu.
- **Don't** eksponować numeru telefonu na górze strony głównej.
- **Don't** dodawać cieni i pływających pigułek tylko dla ozdoby.
