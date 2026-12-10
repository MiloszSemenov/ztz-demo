# ZTZ Szczecin — notatki dla Claude

## Planowane: moduł ankiety przedadopcyjnej

Ustalone z Panią Katarzyną (stowarzyszenie) 2026-12-09. Zbudowane 2026-12-10 (makieta zaakceptowana): `/adopcja`, `src/lib/survey/`, `/api/ankieta`, panel `/panel/ankiety`, migracja `20261210000000_adoption_surveys.sql`. Panel ma 3 zakładki: Koty, Ankiety, Strona (teksty strony).

**Proces adopcji w stowarzyszeniu**
1. Ankieta przedadopcyjna. Dziś koleżanka wysyła plik mailem, a osoba zainteresowana odsyła go wypełniony.
2. Jeśli ankieta zostanie rozpatrzona pozytywnie, następuje zapoznanie z kotem w kociarni.
3. Wolontariusze sami przywożą kota do nowego domu i na miejscu podpisują umowę adopcyjną.

**Ustalenia**
- Ankieta wypełniana w całości na stronie i zapisywana w bazie. Bez wysyłki mailem: stowarzyszenie potwierdziło, że codzienne zaglądanie do panelu nie jest problemem.
- Strona publiczna: `/adopcja` (link jest już w menu, strona jeszcze nie istnieje) z opisem 3 kroków i formularzem ankiety. Na stronie kota przycisk „Wypełnij ankietę” otwiera formularz z wpisanym kotem.
- Panel: zakładka „Ankiety”, a po zalogowaniu widoczny licznik nowych ankiet. Nowe ankiety na górze. Kliknięcie otwiera całą ankietę z przyciskami do zadzwonienia lub napisania do osoby oraz oznaczenia „Rozpatrzona pozytywnie” / „Odrzucona”. Po pozytywnej ankiecie kot może dostać status `zarezerwowany`.
- Pytania wpisane w kod na podstawie prawdziwej ankiety stowarzyszenia. Bez edytora pytań w panelu.
- Baza: tabela ankiet, w której każdy może wysłać ankietę, a czytać mogą tylko zalogowani (RLS). Pole-pułapka na boty, limit wysyłek, automatyczne kasowanie starych ankiet (np. po 6 miesiącach) przez istniejący cron `/api/cron/daily`.
- RODO: klauzula informacyjna pod formularzem, checkbox zgody, dopisek w `/polityka-prywatnosci`.
- Później, po zakupie domeny i podpięciu wysyłki maili: opcjonalne powiadomienie mailem o nowej ankiecie, bez danych osobowych w treści.

**Otwarte**
- Pytania i typy pól: [docs/ankieta-adopcyjna.md](docs/ankieta-adopcyjna.md). Wszystko, o co trzeba zapytać stowarzyszenie (jedną listą, użytkownik zapyta naraz): [docs/do-ustalenia-ze-stowarzyszeniem.md](docs/do-ustalenia-ze-stowarzyszeniem.md).
- Dane administratora do klauzuli RODO: `SURVEY_LEGAL` w `src/lib/survey/config.ts` (puste = żółte „[do uzupełnienia]” na stronie). Okres przechowywania: `SURVEY_RETENTION_MONTHS` w tym samym pliku.
- Co dopisać w `/polityka-prywatnosci`: [docs/polityka-prywatnosci-ankiety.md](docs/polityka-prywatnosci-ankiety.md).
