---
version: 1
slug: "src-pages-jak-pomoc-astro"
primary_target: "src/pages/jak-pomoc.astro"
related_targets: ["src/pages/kontakt.astro","src/pages/o-nas.astro","src/pages/polityka-prywatnosci.astro"]
---

# Podstrony: /jak-pomoc, /kontakt, /o-nas, /polityka-prywatnosci

Scope: cztery podstrony strony publicznej w ustalonym świecie „Ciepła kociarnia” (DESIGN.md). Tryby: /jak-pomoc i /o-nas Persuade, /kontakt Operate, /polityka-prywatnosci Read. Odbiorca: osoba na telefonie, często 65+, przychodzi z Facebooka albo z menu. Akcje: wpłata, 1,5%, zgłoszenie pomocy (/jak-pomoc), ankieta adopcyjna (/kontakt, /o-nas), zrozumienie danych (/polityka). Ograniczenia: tekst tylko taki, jaki stowarzyszenie powiedziałoby odwiedzającemu; brak telefonów na górze; brzoskwinia i morela nie jako tła; ciepła czerń raz na stronę; max 3 rozmiary tekstu na sekcję + etykieta; jeden wypełniony przycisk na sekcję; „Kopiuj” jednakowe i wyrównane; braki jako żółte [do uzupełnienia].

## Direction contract

THESIS: Pomaganie wygląda jak ciepła, kolorowa tablica w kociarni, nie jak formularz: równe sposoby pomocy w jednej siatce, bez podziału na pieniądze i bez pieniędzy. Odrzucamy białe karty z cienką ramką i ikoną w kwadraciku.

OWN-WORLD: krem #fffbf5, ciepła czerń #1f1a17 (jeden blok na stronę), karmel #a3560d z białym tekstem, złocisty #f2a141 z ciemnym tekstem, biel; okrągłe naklejki z ikoną Lucide, przechylone −8°…8°, w pomarańczu z logo #e98c22; Schibsted Grotesk 800 w nagłówkach; zaokrąglenia 1.5 rem; przyciski z twardym cieniem tylko dla głównego.

STORY: Odwiedzający od razu widzi aktualną zbiórkę na konkretnego kota, potem pięć sposobów pomocy obok siebie, kopiuje KRS albo numer konta jednym kliknięciem albo pisze maila; na końcu widzi koty, które czekają, i przechodzi do nich.

FIRST VIEWPORT: /jak-pomoc: H1 „Jak możesz pomóc” (3.5rem desktop) i jedno zdanie, pod nimi blok zbiórki w ciepłej czerni na całą szerokość kontenera: zdjęcie kota 40% po lewej, tytuł, biały przycisk „Wpłać na zbiórkę” i „Poznaj go/ją bliżej”. Na telefonie zdjęcie u góry bloku, przycisk w pierwszym ekranie po przewinięciu nagłówka. Bez zbiórki pod nagłówkiem stoi siatka.

FORM: kolorowe bento z naklejkami (L1), wybrane przez użytkownika z dwóch szkiców, po odrzuceniu podziału pieniądze/bez pieniędzy i białych kart. seed: none (pinned) — „L1: kolorowe bento z naklejkami”, „w ogóle nie powinniśmy rozdzielać tego na pieniądze i brak pieniędzy”. Sygnaturowa interakcja: naklejka prostuje się przy najechaniu na kartę (0.5 s, ease-out jak stos zdjęć w hero); „Kopiuj” → „Skopiowano”.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
