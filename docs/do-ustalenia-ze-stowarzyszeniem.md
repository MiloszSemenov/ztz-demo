# Do ustalenia ze stowarzyszeniem

Jedna lista pytań do stowarzyszenia, do zadania naraz. Przy każdym punkcie: co jest teraz na stronie (tymczasowo) i gdzie to zmienić po odpowiedzi.

## Dane stowarzyszenia

1. **Pełna nazwa stowarzyszenia i adres siedziby.** Potrzebne do klauzuli RODO pod ankietą, polityki prywatności i stopki. Teraz pod ankietą jest żółte „[do uzupełnienia]”. Zmiana: `SURVEY_LEGAL` w `src/lib/survey/config.ts`.
2. **E-mail (albo adres) do spraw danych osobowych**, na który można pisać o wgląd lub usunięcie danych. Może to być ogólny e-mail stowarzyszenia. Zmiana: `SURVEY_LEGAL.dataContact`.
3. **Nazwa odbiorcy przelewu** do karty „Zrób przelew” na stronie „Jak pomóc”. Teraz jest tam żółte „[do uzupełnienia]”. Zmiana: panel → Strona → Dane kontaktowe i do wpłat → „Odbiorca przelewu”.

## Ankieta przedadopcyjna

4. **Zgoda na dane.** W papierowej ankiecie zgoda powołuje się na ustawę z 1997 r., która nie obowiązuje od 2018 r. Na stronie jest nowa, krótka klauzula RODO i checkbox zgody. Czy stowarzyszenie ją akceptuje? Tekst jest w kroku 5 formularza (`src/components/survey/SurveyForm.tsx`).
5. **Jak długo przechowywać ankiety.** Teraz 6 miesięcy, potem kasują się same. Czy ankiety z adopcji, która doszła do skutku, trzymać dłużej (np. razem z umową)? Zmiana: `SURVEY_RETENTION_MONTHS` w `src/lib/survey/config.ts`.
6. **Czas odpowiedzi.** Po wysłaniu ankiety strona pisze: „odezwie się do Ciebie w ciągu 48 godzin”. Czy to realne? Zmiana: `SURVEY_REPLY_TEXT` w `src/lib/survey/config.ts`.
7. **Minimalny wiek.** Formularz przyjmuje osoby od 18 lat, bo umowę adopcyjną podpisuje osoba pełnoletnia. Czy tak zostaje?
8. **Odpowiedzi Tak/Nie.** Pytania o fakty i zobowiązania mają przyciski Tak/Nie zamiast pisania (przy „Nie” można coś dopisać). Czy to im odpowiada, czy wolą wszędzie odpowiedzi pisane?
9. **Nowe pola**, których nie było w papierze: e-mail (nieobowiązkowy) i wybór kota („Jeszcze nie wybrałem/am” też jest możliwe). Czy zostają?
10. **Pytania o kociaka (23–24).** Teraz tylko, gdy wybrany kot ma mniej niż rok albo kot nie jest wybrany. Dorosłego kota nie ma sensu o to pytać. Zmiana: `KITTEN_QUESTIONS_ALWAYS` w `src/lib/survey/questions.ts`.
11. **Pytanie o kota ozdrowieńca (30).** Strona nie wie, które koty są ozdrowieńcami, więc pytanie jest zawsze, z dopiskiem, czego dotyczy. Czy tak może być? Czy oznaczać ozdrowieńców w panelu i pytać tylko przy nich?

## Podstrony (Jak pomóc, Kontakt, O nas, Polityka prywatności)

12. **Dary rzeczowe: gdzie i kiedy można je przynieść** (adres, godziny, czy trzeba się wcześniej umówić). Teraz na karcie „Przynieś dary” jest żółte „[do uzupełnienia]”. Zmiana: `src/pages/jak-pomoc.astro`, karta `#dary`.
13. **Lista zadań wolontariusza.** Na stronie: dowożenie kotów do weterynarza, dokarmianie kotów wolno żyjących, pomoc przy zbiórkach karmy. Czy jest aktualna i czy czegoś brakuje? Zmiana: panel → Strona → Wolontariat.
14. **Kot do oddania albo znaleziony kot: co mówicie takim osobom, zwłaszcza gdy kociarnia jest pełna?** Dokąd je odsyłacie (np. schronisko, inne organizacje)? Czy mimo wszystko czasem bierzecie kota? Teraz na /kontakt jest tylko: „Zadzwoń do nas. Powiemy, co możesz zrobić i jakie są kolejne kroki.” Zmiana: `src/pages/kontakt.astro`.
    - **Pytanie uzupełniające (po odpowiedzi):** czy pokazywać to na stronie na bieżąco? Na przykład przy 50 kotach /kontakt pisze, że kociarnia jest pełna i dokąd się zwrócić, a poniżej tej liczby tylko „zadzwoń”. Jaka liczba kotów oznacza pełną kociarnię?
15. **Tekst „Kim jesteśmy”** na /o-nas: kilka zdań o stowarzyszeniu (kto je tworzy, jak powstało, co jest ważne). Zmiana: `src/pages/o-nas.astro`.
16. **Jak pomagacie kotom wolno żyjącym** (np. dokarmianie, kastracje, leczenie), 2–4 zdania na /o-nas. Mile widziane zdjęcie kociarni albo karmiska. Zmiana: `src/pages/o-nas.astro`.
17. **Tytuł przelewu przy zbiórce.** Gdy zbiórka nie ma linku do pomagam.pl, strona pokazuje przy niej numer konta, a jako tytuł przelewu tytuł zbiórki (np. „Zbieramy na operację łapy”). Czy taki tytuł wystarczy, żeby rozpoznać wpłatę, czy wolą inny (np. „Darowizna: zbiórka …”)? Zmiana: `src/components/FundraiserBlock.astro`.
18. **Jak długo trzymacie e-maile i wiadomości z Facebooka.** Potrzebne do polityki prywatności („Gdy do nas piszesz”). Zmiana: `src/pages/polityka-prywatnosci.astro`, sekcja `#wiadomosci`.

## Polityka prywatności (wszystkie niewiadome w jednym miejscu)

Strona `/polityka-prywatnosci` czeka na odpowiedzi z punktów **1** (nazwa i adres), **2** (kontakt w sprawie danych), **5** (jak długo trzymać ankiety) i **18** (jak długo trzymać e-maile i wiadomości). Do tego:

19. **Kto w stowarzyszeniu czyta ankiety?** Strona pisze: „tylko osoby ze stowarzyszenia, które prowadzą adopcje”. Czy to prawda, czy czytają je wszyscy wolontariusze?
20. **Czy dane z ankiety trafiają gdzieś poza panel?** Na przykład wydruk, przesłanie w Messengerze albo mailem, przekazanie innej organizacji lub weterynarzowi. Jeśli tak, trzeba to dopisać w polityce.
21. **Wiadomości przez Facebooka.** Czy prowadzicie rozmowy w Messengerze? Strona pisze o nich razem z e-mailami. Jeśli z Messengera nie korzystacie, zdanie trzeba usunąć.
22. **Telefony.** Czy zapisujecie gdzieś dane osób, które dzwonią (imię, numer, sprawa)? Jeśli tak, trzeba to dopisać w polityce.
