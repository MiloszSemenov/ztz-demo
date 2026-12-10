# Ankieta przedadopcyjna — specyfikacja formularza

Źródło: plik `ANKIETA ADOPCYJNA.docx` od stowarzyszenia (2026-12-10). Treść pytań przepisana z pliku z poprawionymi literówkami. Typy pól to **propozycja do potwierdzenia ze stowarzyszeniem**.

## Zasady

- Pytania o fakty i zobowiązania: przyciski wyboru (mniej pisania na telefonie). Pytania „jak / co / dlaczego”: pole tekstowe, bo stowarzyszeniu zależy na przemyślanych odpowiedziach.
- Przy odpowiedzi „Nie” na pytanie Tak/Nie pojawia się opcjonalne pole „Chcesz coś dopisać?”.
- Pola warunkowe (np. „Jeśli tak, to jakie?”) pojawiają się dopiero po odpowiedzi „Tak”.
- Wszystkie pytania wymagane (w papierowej wersji: „Prosimy o szczerą odpowiedź na wszystkie pytania”). Wyjątek: komentarze i e-mail.
- Formularz podzielony na 5 kroków z paskiem postępu. Wersja robocza zapisywana w przeglądarce (localStorage), żeby nic nie przepadło przy zamknięciu strony.

## Wstęp (tekst nad formularzem, z oryginału)

Ten kwestionariusz został stworzony po to, abyś naprawdę zrozumiał/a odpowiedzialność, jaką na siebie bierzesz. Nie ma na celu zniechęcić Cię w jakikolwiek sposób, ale pomóc podjąć świadomą, dojrzałą decyzję w każdym tego słowa znaczeniu.

Prosimy o szczerą odpowiedź na wszystkie pytania. Każda udzielona przez Ciebie odpowiedź zostanie przeanalizowana przez osobę przeprowadzającą adopcję, tak by być pewnym, że jest to decyzja słuszna — zarówno dla zwierzaka, jak i dla Ciebie.

Rezerwujemy sobie prawo nieprzeprowadzenia adopcji, jeśli uznamy, że nie jest ona korzystna dla kota.

## Krok 1. Kot i dane kontaktowe

| Pole | Typ |
|---|---|
| Kot | wybór z kotów do adopcji, wypełniony, gdy wchodzi się ze strony kota; opcja „Jeszcze nie wybrałem/am” (**nowe**) |
| Imię i nazwisko | tekst |
| Adres | tekst wielowierszowy |
| Telefon kontaktowy | telefon |
| E-mail | e-mail, opcjonalny (**nowe**, nie ma go w papierowej wersji) |
| Wiek | liczba |

## Krok 2. Dom i domownicy

1. Czy mieszkasz w domu, czy w mieszkaniu? — wybór: Dom / Mieszkanie
2. Czy dom/mieszkanie jest własnościowe, czy wynajmowane? — wybór: Własnościowe / Wynajmowane
3. Jeśli jest wynajmowane, to czy właściciel zgadza się na posiadanie kota? — Tak/Nie, tylko przy „Wynajmowane”
4. Ile osób mieszka z Tobą? W jakim są wieku? (również dzieci) — tekst
5. Czy wszyscy domownicy akceptują fakt adopcji kota i godzą się na jego zamieszkanie pod wspólnym dachem? — Tak/Nie
6. Czy ktoś z rodziny ma alergię na kocią ślinę bądź sierść? — Tak / Nie / Nie wiem
7. Czy w Twoim domu są inne zwierzęta? Jeśli tak, to jakie? — Tak/Nie + tekst przy „Tak”
8. Na którym piętrze mieszkasz? — krótki tekst
9. Czy planujesz zabezpieczyć okna, balkon, taras itp., aby uniemożliwić kotu wypadnięcie? Jak planujesz to zrobić? — tekst
10. Czy kot będzie miał możliwość swobodnego wychodzenia na zewnątrz bez opieki? Jeśli tak, to czy okolica jest bezpieczna? — Tak/Nie + tekst przy „Tak”

## Krok 3. Doświadczenie

11. Czy w Twojej rodzinie były wcześniej zwierzęta? Jeśli tak, to jakie? Jakie były ich losy? — tekst
12. Czy oddałeś/aś kiedykolwiek swojego zwierzaka do schroniska? Jeśli tak, to jaki był powód? — Tak/Nie + tekst przy „Tak”
13. Czy adoptowałeś/aś już kiedyś zwierzaka? Jeśli tak, to skąd? — Tak/Nie + tekst przy „Tak”
14. Jaki jest Twój stosunek do relacji kot–dziecko, kot–noworodek? — tekst
15. Co zrobisz z kotem, jeśli się przeprowadzisz? — tekst

## Krok 4. Codzienna opieka i koszty

16. Czy posiadasz niezbędne akcesoria dla kota, m.in. drapak, kuwetę, transporter, zabawki, cążki/nożyczki do pazurków? Jeśli nie, to czy planujesz ich zakup? — wybór: Mam / Kupię przed adopcją / Nie
17. Czy jesteś przygotowany/a na wydatki związane z koniecznymi szczepieniami, regularnym odrobaczaniem kota oraz z ewentualnymi chorobami kota? (Nie są to małe wydatki! Ochrona zdrowia jest droga) — Tak/Nie
18. Czy jesteś finansowo przygotowany/a na comiesięczne dodatkowe wydatki związane z zamieszkaniem kota, tj. żwirek, karma, akcesoria itp.? — Tak/Nie
19. Czym zamierzasz karmić kota? Proszę podać rodzaj karmy. — tekst
20. Jaki jest Twój stosunek do kastracji/sterylizacji zwierząt? — tekst
21. Co będzie się działo z kotem podczas Twoich dłuższych niż 1–2-dniowe wyjazdów, wakacji? — tekst
22. Ile godzin dziennie maksymalnie kot będzie przebywał sam w domu? — krótki tekst

## Krok 5. Zobowiązania

23. Czy jesteś świadomy/a, że mały kociak potrzebuje znacznie więcej uwagi i zabawy niż kot dorosły? — Tak/Nie (tylko gdy wybrany kot ma mniej niż rok, kot nie jest wybrany albo jego wiek jest nieznany)
24. Czy jesteś świadomy/a, że mały kociak może obgryzać kwiatki, drapać meble, niszczyć bibeloty, skakać po firankach, chodzić po stołach, podkradać jedzenie, a także że zdarza mu się nie zdążyć do kuwety itd.? — Tak/Nie (jak wyżej)
25. Koty w nowym miejscu mogą odczuwać lęk, być zestresowane nawet przez dłuższy czas, załatwić swoje potrzeby nie tam, gdzie trzeba, mogą coś zniszczyć itd. W tym czasie kot powinien mieć zapewnione spokojne miejsce, gdzie będzie jego azyl, nikt nie powinien go na siłę do niczego zmuszać, kot powinien mieć możliwość spokojnego zapoznania się z domem. Czy jesteś w stanie być wyrozumiały/a dla niego, uszanujesz jego obawy, dasz mu szansę pokochania Ciebie i dostosowania się do nowych warunków życiowych? — Tak/Nie
26. Kot potrzebuje od Ciebie czegoś więcej niż jedzenie, woda i miejsce do spania. Potrzebuje być przede wszystkim jednym z członków Twojej rodziny. Czy jesteś w stanie dać mu miłość i otoczyć go opieką oraz być za niego odpowiedzialny/a do końca jego życia (mając świadomość, że koty żyją nawet 18+ lat)? — Tak/Nie
27. Czy jesteś gotowy/a podpisać umowę adopcyjną, w której ważnym punktem będzie deklaracja kastracji/sterylizacji kota (o ile zabieg nie został wcześniej wykonany) oraz że kot nigdy nie trafi na ulicę albo do schroniska, a w razie, gdybyś jednak nie mógł/mogła go zatrzymać, oddasz go wyłącznie przedstawicielowi Stowarzyszenia Zwierzęcy Telefon Zaufania? — Tak/Nie
28. Czy godzisz się na ewentualną wizytę wolontariusza ZTZ w Twoim domu? — Tak/Nie
29. Czy przy adopcji kota jesteś w stanie zobowiązać się do utrzymania w miarę stałego kontaktu ze Zwierzęcym Telefonem Zaufania w celu przekazywania informacji o stanie zdrowia zwierzęcia, adaptacji w nowym miejscu zamieszkania itp.? — Tak/Nie
30. W przypadku kota ozdrowieńca: czy po adopcji jesteś w stanie zobowiązać się do utrzymania stałego kontaktu ze Zwierzęcym Telefonem Zaufania na wypadek, gdyby kot (jego surowica z krwi) był potrzebny do ratowania życia innego kota? — Tak/Nie

**Zgoda** (checkbox, wymagany) + klauzula informacyjna RODO. Na końcu podziękowanie z oryginału: „Serdecznie dziękujemy za wypełnienie tak ważnej dla nas ankiety przedadopcyjnej!”

„Miejscowość, data, czytelny podpis” z papierowej wersji zastępują: data wysłania zapisana automatycznie i zaznaczona zgoda. Podpis zostaje przy umowie adopcyjnej na miejscu.

## Do ustalenia ze stowarzyszeniem

Wszystkie otwarte pytania (ankieta, RODO, dane stowarzyszenia) są w jednym miejscu: [do-ustalenia-ze-stowarzyszeniem.md](do-ustalenia-ze-stowarzyszeniem.md).
