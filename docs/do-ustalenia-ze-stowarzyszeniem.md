# Do ustalenia ze stowarzyszeniem

Jedna lista pytań do stowarzyszenia, do zadania naraz. Przy każdym punkcie: co jest teraz na stronie (tymczasowo) i gdzie to zmienić po odpowiedzi.

## Dane stowarzyszenia

1. **Pełna nazwa stowarzyszenia i adres siedziby.** Potrzebne do klauzuli RODO pod ankietą, polityki prywatności i stopki. Teraz pod ankietą jest żółte „[do uzupełnienia]”. Zmiana: `SURVEY_LEGAL` w `src/lib/survey/config.ts`.
2. **E-mail (albo adres) do spraw danych osobowych**, na który można pisać o wgląd lub usunięcie danych. Może to być ogólny e-mail stowarzyszenia. Zmiana: `SURVEY_LEGAL.dataContact`.
3. **Nazwa odbiorcy przelewu** do sekcji „Wpłata na konto”.

## Ankieta przedadopcyjna

4. **Zgoda na dane.** W papierowej ankiecie zgoda powołuje się na ustawę z 1997 r., która nie obowiązuje od 2018 r. Na stronie jest nowa, krótka klauzula RODO i checkbox zgody. Czy stowarzyszenie ją akceptuje? Tekst jest w kroku 5 formularza (`src/components/survey/SurveyForm.tsx`).
5. **Jak długo przechowywać ankiety.** Teraz 6 miesięcy, potem kasują się same. Czy ankiety z adopcji, która doszła do skutku, trzymać dłużej (np. razem z umową)? Zmiana: `SURVEY_RETENTION_MONTHS` w `src/lib/survey/config.ts`.
6. **Czas odpowiedzi.** Po wysłaniu ankiety strona pisze: „odezwie się do Ciebie w ciągu 48 godzin”. Czy to realne? Zmiana: `SURVEY_REPLY_TEXT` w `src/lib/survey/config.ts`.
7. **Minimalny wiek.** Formularz przyjmuje osoby od 18 lat, bo umowę adopcyjną podpisuje osoba pełnoletnia. Czy tak zostaje?
8. **Odpowiedzi Tak/Nie.** Pytania o fakty i zobowiązania mają przyciski Tak/Nie zamiast pisania (przy „Nie” można coś dopisać). Czy to im odpowiada, czy wolą wszędzie odpowiedzi pisane?
9. **Nowe pola**, których nie było w papierze: e-mail (nieobowiązkowy) i wybór kota („Jeszcze nie wybrałem/am” też jest możliwe). Czy zostają?
10. **Pytania o kociaka (23–24).** Teraz tylko, gdy wybrany kot ma mniej niż rok albo kot nie jest wybrany. Dorosłego kota nie ma sensu o to pytać. Zmiana: `KITTEN_QUESTIONS_ALWAYS` w `src/lib/survey/questions.ts`.
11. **Pytanie o kota ozdrowieńca (30).** Strona nie wie, które koty są ozdrowieńcami, więc pytanie jest zawsze, z dopiskiem, czego dotyczy. Czy tak może być? Czy oznaczać ozdrowieńców w panelu i pytać tylko przy nich?
