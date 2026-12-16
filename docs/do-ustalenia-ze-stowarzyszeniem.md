# Do ustalenia ze stowarzyszeniem

Jedna lista pytań do stowarzyszenia. Numery jak w wiadomości wysłanej do Pani Kasi 2026-12-14 (odpowiedziane punkty usunięte, lista na dole). Przy każdym punkcie: co jest teraz na stronie (tymczasowo) i gdzie to zmienić po odpowiedzi. Wszystkie odpowiedzi wpisuje się w `src/config/shelter.ts`; `npm run check:launch` pokazuje, czego jeszcze brakuje.

## Ankieta przedadopcyjna

4. **Zgoda na dane.** W papierowej ankiecie zgoda powołuje się na ustawę z 1997 r., która nie obowiązuje od 2018 r. Na stronie jest nowa, krótka klauzula RODO i checkbox zgody. Czy stowarzyszenie ją akceptuje? Tekst jest w kroku 5 formularza (`src/components/survey/SurveyForm.tsx`). Po odpowiedzi: `surveyConsent` w `src/config/shelter.ts`.
5. **Jak długo przechowywać ankiety.** Teraz 6 miesięcy, potem kasują się same. Czy ankiety z adopcji, która doszła do skutku, trzymać dłużej (np. razem z umową)? Zmiana: `surveyRetentionMonths` w `src/config/shelter.ts`.
6. **Czas odpowiedzi.** Po wysłaniu ankiety strona pisze: „odezwie się do Ciebie w ciągu 48 godzin”. Czy to realne? Zmiana: `surveyReplyText` w `src/config/shelter.ts`.
7. **Minimalny wiek.** Formularz przyjmuje osoby od 18 lat, bo umowę adopcyjną podpisuje osoba pełnoletnia. Czy tak zostaje? Zmiana: `surveyMinAge` w `src/config/shelter.ts`.
9. **Nowe pola**, których nie było w papierze: e-mail (nieobowiązkowy) i wybór kota („Jeszcze nie wybrałem/am” też jest możliwe). Czy zostają? Po odpowiedzi: `surveyNewFields` w `src/config/shelter.ts`.

## Podstrony (Jak pomóc, Kontakt, O nas, Polityka prywatności)

12. **Dary rzeczowe: gdzie i kiedy można je przynieść** (adres, godziny, czy trzeba się wcześniej umówić). Teraz na karcie „Przynieś dary” jest żółte „[do uzupełnienia]”. Zmiana: `giftsDropOff` w `src/config/shelter.ts`.
14. **Kot do oddania albo znaleziony kot: co mówicie takim osobom, zwłaszcza gdy kociarnia jest pełna?** Dokąd je odsyłacie (np. schronisko, inne organizacje)? Czy mimo wszystko czasem bierzecie kota? Teraz na /kontakt jest tylko: „Zadzwoń do nas. Powiemy, co możesz zrobić i jakie są kolejne kroki.” Zmiana: `foundCatText` i `foundCatMore` w `src/config/shelter.ts`.
    - **Pytanie uzupełniające (po odpowiedzi):** czy pokazywać to na stronie na bieżąco? Na przykład przy 50 kotach /kontakt pisze, że kociarnia jest pełna i dokąd się zwrócić, a poniżej tej liczby tylko „zadzwoń”. Jaka liczba kotów oznacza pełną kociarnię?
15. **Tekst „Kim jesteśmy”** na /o-nas: kilka zdań o stowarzyszeniu (kto je tworzy, jak powstało, co jest ważne). Zmiana: `aboutText` w `src/config/shelter.ts`.
16. **Jak pomagacie kotom wolno żyjącym** (np. dokarmianie, kastracje, leczenie), 2–4 zdania na /o-nas. Mile widziane zdjęcie kociarni albo karmiska. Zmiana: `communityCatsText` w `src/config/shelter.ts`.
17. **Tytuł przelewu przy zbiórce.** Gdy zbiórka nie ma linku do pomagam.pl, strona pokazuje przy niej numer konta, a jako tytuł przelewu tytuł zbiórki (np. „Zbieramy na operację łapy”). Czy taki tytuł wystarczy, żeby rozpoznać wpłatę, czy wolą inny (np. „Darowizna: zbiórka …”)? Zmiana: `fundraiserTransferTitle` w `src/config/shelter.ts`.

## Polityka prywatności (wszystkie niewiadome w jednym miejscu)

Strona `/polityka-prywatnosci` czeka jeszcze na punkt **5** (jak długo trzymać ankiety) i:

22. **Telefony.** Czy zapisujecie gdzieś dane osób, które dzwonią (imię, numer, sprawa)? Jeśli tak, trzeba to dopisać w polityce. Zmiana: `phoneNotes` w `src/config/shelter.ts`.

## Odpowiedziane (2026-12-14) i gdzie to wpisano

- **1. Nazwa i adres:** Stowarzyszenie Społeczno-Ekologiczne „Zwierzęcy Telefon Zaufania”, ul. Ojca Beyzyma 5/2, 70-391 Szczecin (z ulotki 1,5%). `SURVEY_LEGAL` w `src/lib/survey/config.ts`.
- **2. E-mail w sprawie danych:** ztzszczecin@wp.pl. `SURVEY_LEGAL.dataContact`.
- **3. Odbiorca przelewu:** na ulotce numer konta stoi pod pełną nazwą stowarzyszenia, więc to jest domyślny odbiorca (`src/lib/content.ts`). Można go zmienić w panelu.
- **8, 10, 11:** zostają tak, jak są. Zmiany dopiero, gdy stowarzyszenie zgłosi problem.
- **13. Zadania wolontariusza (16.12.2026):** Pani Kasia wskazała post stowarzyszenia o wolontariacie w kociarni. Do listy w panelu (Strona → Wolontariat) dopisane: sprzątanie kuwet, klatek i kociarni, karmienie kotów w kociarni, podawanie leków, zabawa z kotami. Wcześniejsze punkty zostały.
- **18. E-maile i wiadomości:** nie są kasowane. Polityka mówi, że przechowujemy je, dopóki są potrzebne do kontaktu, i usuwamy wcześniej na prośbę. Warto, żeby ten tekst przejrzała osoba znająca RODO.
- **19:** zostaje „tylko osoby ze stowarzyszenia, które prowadzą adopcje”. Konto w panelu dostanie osoba odpowiedzialna za ankiety, później.
- **20:** dane z ankiety nie wychodzą poza panel. Polityka bez zmian.
- **21:** rozmowy w Messengerze są prowadzone. Zdanie o Facebooku w polityce zostaje.
- **Konta w panelu:** zakładamy później.
