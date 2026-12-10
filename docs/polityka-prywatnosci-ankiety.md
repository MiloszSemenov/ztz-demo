# Polityka prywatności: co dopisać o ankiecie przedadopcyjnej

Strona `/polityka-prywatnosci` jeszcze nie istnieje. Gdy powstanie, musi mieć sekcję o ankiecie przedadopcyjnej z `/adopcja`. Poniżej lista treści do tej sekcji i stan faktyczny z kodu (stan na 2026-12-10). Pola w nawiasach kwadratowych trzeba uzyskać od stowarzyszenia. Tekst prawny warto dać do przejrzenia osobie, która zna RODO.

## Treść sekcji

1. **Administrator danych:** [pełna nazwa stowarzyszenia, adres siedziby, KRS], kontakt w sprawie danych: [e-mail lub adres]. Stowarzyszenie nie ma inspektora ochrony danych (IOD).
2. **Jakie dane zbieramy:**
   - imię i nazwisko, adres, telefon, e-mail (nieobowiązkowy), wiek;
   - odpowiedzi na pytania ankiety (warunki mieszkaniowe, domownicy, inne zwierzęta, doświadczenie, deklaracje dotyczące opieki);
   - kot, o którego adopcję chodzi;
   - data wysłania i zaznaczenie zgody.
3. **Cel:** ocena ankiety, kontakt w sprawie adopcji i przeprowadzenie adopcji (zapoznanie z kotem, przygotowanie umowy adopcyjnej).
4. **Podstawa prawna:** zgoda (art. 6 ust. 1 lit. a RODO), zaznaczana w formularzu, oraz działania przed zawarciem umowy adopcyjnej na prośbę osoby (art. 6 ust. 1 lit. b RODO). Odpowiedzi mogą pośrednio ujawniać informacje o domownikach (np. wiek dzieci, alergie): podaje je osoba wypełniająca i służą tylko ocenie ankiety.
5. **Kto ma dostęp:** tylko osoby ze stowarzyszenia z kontem w panelu (prowadzące adopcje). Ankiety nie są wysyłane e-mailem.
6. **Podmioty przetwarzające (hosting):**
   - Supabase (baza danych), region bazy: [sprawdzić w ustawieniach projektu Supabase, np. UE / Frankfurt];
   - Vercel (serwer strony).
   Jeśli któryś z nich przetwarza dane poza EOG: informacja o standardowych klauzulach umownych.
7. **Okres przechowywania:** ankieta usuwa się automatycznie po 6 miesiącach od wysłania (`SURVEY_RETENTION_MONTHS` w `src/lib/survey/config.ts`). [Do potwierdzenia: czy ankiety z adopcji, która doszła do skutku, mają być trzymane dłużej, np. razem z umową.] Administrator może usunąć ankietę wcześniej, na prośbę osoby.
8. **Ochrona przed spamem:** przy wysłaniu zapisujemy skrót adresu IP (HMAC, nie da się z niego odczytać adresu), żeby ograniczyć liczbę wysyłek z jednego urządzenia. Skrót jest kasowany po 1 dniu. Podstawa: prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO), czyli ochrona formularza przed nadużyciami.
9. **Wersja robocza w przeglądarce:** niedokończone odpowiedzi zapisują się tylko w pamięci przeglądarki na urządzeniu osoby (localStorage), nie na serwerze. Znikają po wysłaniu ankiety albo po kliknięciu „Zacznij od nowa”. Nie są to pliki cookie śledzące.
10. **Prawa osoby:** dostęp do danych, sprostowanie, usunięcie, ograniczenie przetwarzania, sprzeciw (dla pkt 8), wycofanie zgody w dowolnym momencie bez wpływu na zgodność z prawem wcześniejszego przetwarzania, skarga do Prezesa Urzędu Ochrony Danych Osobowych.
11. **Dobrowolność:** podanie danych jest dobrowolne, ale bez nich nie da się przeprowadzić adopcji.
12. **Brak profilowania:** decyzję o adopcji podejmuje człowiek, nie system.

## Gdzie to jest w kodzie

- Klauzula skrócona pod formularzem i checkbox zgody: `src/components/survey/SurveyForm.tsx` (krok 5). Brakujące dane administratora: `SURVEY_LEGAL` w `src/lib/survey/config.ts`.
- Tabela, uprawnienia i limit: `supabase/migrations/20261210000000_adoption_surveys.sql`.
- Automatyczne usuwanie: `cleanupSurveys` w `src/lib/maintenance.ts`, wywoływane przez `/api/cron/daily`.
- Ręczne usunięcie na prośbę osoby: konto administratora, panel → Ankiety → ankieta → „Usuń ankietę”.
