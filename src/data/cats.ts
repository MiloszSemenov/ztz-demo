/**
 * DANE DEMONSTRACYJNE — przykładowe koty.
 *
 * Zdjęcia pochodzą z postów na Facebooku (kotka z piątką kociąt z garażu,
 * miot „kluseczek”, Rysiu). Wypalone podpisy zostały wykadrowane z plików.
 * Opisy, daty i dane zdrowotne są przykładowe i służą tylko do pokazania
 * działania strony. Dwa koty (Fela, Leon) są całkowicie fikcyjne i nie mają
 * zdjęć — pokazują wygląd placeholdera.
 *
 * Nie importuj tego pliku w komponentach — używaj funkcji z src/lib/cats.ts.
 */
import type { Cat } from '../lib/types';

import kicia from '../assets/cats/kicia.jpg';
import multik from '../assets/cats/multik.jpg';
import tuxedo from '../assets/cats/tuxedo.jpg';
import nocnaFuria from '../assets/cats/nocna-furia.jpg';
import melanz1 from '../assets/cats/melanz-1.jpg';
import melanz2 from '../assets/cats/melanz-2.jpg';
import rysiu1 from '../assets/cats/rysiu-1.jpg';
import rysiu2 from '../assets/cats/rysiu-2.jpg';
import rysiu3 from '../assets/cats/rysiu-3.jpg';
import klusek from '../assets/cats/klusek.jpg';
import kluska from '../assets/cats/kluska.jpg';
import pyza from '../assets/cats/pyza.jpg';
import uszko from '../assets/cats/uszko.jpg';

/** Kocięta z garażu: ok. 5 miesięcy na początku grudnia 2026. */
const KITTENS_BIRTH = '2026-07-01';
const GARAGE_INTAKE = '2026-11-20';

/** Miot „kluseczek”: 1 kocurek i 3 koteczki. */
const LITTER_BIRTH = '2026-08-25';
const LITTER_INTAKE = '2026-10-10';
const LITTER_HEALTH: Cat['health'] = {
  neutered: false,
  vaccinated: true,
  dewormed: true,
  microchipped: false,
  fiv: 'nie-badano',
  felv: 'nie-badano',
  notes: 'Pierwsze szczepienie za nami. Za młode na kastrację — termin do ustalenia przy adopcji.',
};

export const cats: Cat[] = [
  {
    name: 'Rysiu',
    slug: 'rysiu',
    photos: [
      { src: rysiu3, alt: 'Czarno-biały kocurek siedzi na kocu i patrzy w obiektyw, łapki ma białe', focus: '50% 40%' },
      { src: rysiu1, alt: 'Rysiu leży na łóżku z podwiniętymi łapkami i patrzy w bok', focus: '45% 50%' },
      { src: rysiu2, alt: 'Rysiu wyciągnięty na kocu, odpoczywa na boku', focus: '55% 60%' },
    ],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: '2026-05-15' },
    color: 'czarno-biały',
    status: 'do-adopcji',
    intakeDate: '2026-08-20',
    health: {
      neutered: false,
      vaccinated: false,
      dewormed: true,
      microchipped: false,
      fiv: 'nie-badano',
      felv: 'nie-badano',
      notes: 'Dwukrotnie odrobaczony.',
    },
    character: {
      tags: ['przyjazny', 'zabawowy', 'uroczy'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący'],
    },
    shortDescription:
      'Całe rodzeństwo ma już domy, został tylko on. Przyjazny i zawsze chętny do zabawy.',
    description: [
      'Rysiu urodził się w maju. To uroczy, przyjazny kocurek, który zawsze ma ochotę na zabawę.',
      'Świetnie dogaduje się z dorosłymi kotami. Całe jego rodzeństwo znalazło już domy, a on wciąż czeka na swojego człowieka. Szukamy dla niego kochającego domu niewychodzącego. Przebywa w okolicach Gryfic.',
    ],
  },
  {
    name: 'Klusek',
    slug: 'klusek',
    photos: [
      { src: klusek, alt: 'Bury pręgowany kociak siedzi na ramieniu w szarej bluzie i patrzy w obiektyw', focus: '50% 35%' },
    ],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: LITTER_BIRTH },
    color: 'bury pręgowany',
    status: 'do-adopcji',
    intakeDate: LITTER_INTAKE,
    health: LITTER_HEALTH,
    character: {
      tags: ['odważny', 'ciekawski', 'przytulas'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący'],
    },
    shortDescription: 'Jedyny chłopczyk w miocie. Wspina się na ramiona i wszystko chce zobaczyć z góry.',
    description: [
      'Klusek to jedyny kocurek w miocie „kluseczek”. Odważny, ciekawski i towarzyski — najchętniej siedzi człowiekowi na ramieniu.',
      'Już niedługo będzie gotowy do przeprowadzki. Jeśli chcesz dać mu dom, napisz do nas.',
    ],
  },
  {
    name: 'Kluska',
    slug: 'kluska',
    photos: [
      { src: kluska, alt: 'Czarna puchata koteczka o jasnych oczach opiera łapki o oparcie fotela', focus: '45% 35%' },
    ],
    sex: 'kotka',
    age: { kind: 'birthDate', birthDate: LITTER_BIRTH },
    color: 'czarna',
    status: 'do-adopcji',
    intakeDate: LITTER_INTAKE,
    health: LITTER_HEALTH,
    character: {
      tags: ['rezolutna', 'gadatliwa', 'energiczna'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący'],
    },
    shortDescription: 'Czarna kuleczka o wielkich oczach. Rezolutna i głośno domaga się uwagi.',
    description: [
      'Kluska to najbardziej rezolutna z sióstr. Pierwsza wita gości i głośno domaga się uwagi.',
      'Już niedługo będzie gotowa do nowego domu. Jeśli chcesz dać jej dom, napisz do nas.',
    ],
  },
  {
    name: 'Pyza',
    slug: 'pyza',
    photos: [
      { src: pyza, alt: 'Bura pręgowana koteczka śpi wtulona w puszyste szare legowisko', focus: '25% 50%' },
    ],
    sex: 'kotka',
    age: { kind: 'birthDate', birthDate: LITTER_BIRTH },
    color: 'bura pręgowana',
    status: 'do-adopcji',
    intakeDate: LITTER_INTAKE,
    health: LITTER_HEALTH,
    character: {
      tags: ['spokojna', 'śpioch', 'przytulaska'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący', 'może zamieszkać z rodzeństwem'],
    },
    shortDescription: 'Mistrzyni drzemek w puszystych legowiskach. Spokojna i bardzo przytulaśna.',
    description: [
      'Pyza to najspokojniejsza z miotu. Uwielbia miękkie legowiska i drzemki wtulona w rodzeństwo.',
      'Już niedługo będzie gotowa do nowego domu. Jeśli chcesz dać jej dom, napisz do nas.',
    ],
  },
  {
    name: 'Uszko',
    slug: 'uszko',
    photos: [
      { src: uszko, alt: 'Czarna koteczka śpi zwinięta na różowej bluzie', focus: '50% 45%' },
    ],
    sex: 'kotka',
    age: { kind: 'birthDate', birthDate: LITTER_BIRTH },
    color: 'czarna',
    status: 'do-adopcji',
    intakeDate: LITTER_INTAKE,
    health: LITTER_HEALTH,
    character: {
      tags: ['łagodna', 'nieśmiała na początku', 'kolankowa'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący', 'spokojny dom'],
    },
    shortDescription: 'Cicha i łagodna. Najlepiej czuje się zwinięta w kłębek na czyichś kolanach.',
    description: [
      'Uszko jest łagodna i na początku trochę nieśmiała. Kiedy poczuje się bezpiecznie, zasypia na kolanach.',
      'Już niedługo będzie gotowa do nowego domu. Jeśli chcesz dać jej dom, napisz do nas.',
    ],
  },
  {
    name: 'Tuxedo',
    slug: 'tuxedo',
    photos: [
      {
        src: tuxedo,
        alt: 'Czarno-biały kociak siedzi w różowym legowisku w kratkę i patrzy w dół',
        focus: '65% 30%',
      },
    ],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: KITTENS_BIRTH },
    color: 'czarno-biały (tuxedo)',
    status: 'do-adopcji',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: false,
      vaccinated: true,
      dewormed: true,
      microchipped: false,
      fiv: 'ujemny',
      felv: 'ujemny',
      notes: 'Za młody na kastrację — termin do ustalenia przy adopcji.',
    },
    character: {
      tags: ['przytulas', 'ciekawski', 'czysty'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'tak' },
      preferredHome: ['dom niewychodzący', 'może zamieszkać z drugim kotem'],
    },
    featured: true,
    shortDescription:
      'Elegancki kociak we fraku, który uwielbia być noszony na rękach. Załatwia się do kuwety jak dorosły.',
    description: [
      'Tuxedo urodził się w nieogrzewanym garażu razem z czwórką rodzeństwa. Mimo trudnego startu to wesoły, dobrze odkarmiony i bardzo ufny kociak.',
      'Daje się głaskać i brać na ręce, chętnie mruczy na kolanach. Szuka domu, w którym ktoś będzie miał dla niego czas — najlepiej z drugim kotem do zabawy.',
    ],
  },
  {
    name: 'Kicia',
    slug: 'kicia',
    photos: [
      {
        src: kicia,
        alt: 'Bura pręgowana kotka o zielonych oczach leży w różowym legowisku',
        focus: '78% 50%',
      },
    ],
    sex: 'kotka',
    age: { kind: 'approximate', months: 24, estimatedOn: GARAGE_INTAKE },
    color: 'bura pręgowana',
    status: 'do-adopcji',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: true,
      vaccinated: true,
      dewormed: true,
      microchipped: true,
      fiv: 'ujemny',
      felv: 'ujemny',
    },
    character: {
      tags: ['łagodna', 'opiekuńcza', 'spokojna'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'nie-wiadomo' },
      preferredHome: ['dom niewychodzący', 'spokojny dom'],
    },
    shortDescription:
      'Młoda mama, która sama wychowała piątkę kociąt. Teraz czas, żeby ktoś zaopiekował się nią.',
    description: [
      'Kicia zamieszkała w garażu jako bezdomna kotka i urodziła tam piątkę maluchów. Była troskliwą mamą — wszystkie kocięta są zdrowe i nauczone czystości.',
      'To spokojna, łagodna kotka. Na początku obserwuje z dystansu, ale szybko przekonuje się do ludzi i daje się pogłaskać. Najlepiej odnajdzie się w spokojnym domu bez wychodzenia na zewnątrz.',
    ],
  },
  {
    name: 'Melanż 1',
    slug: 'melanz-1',
    photos: [
      {
        src: melanz1,
        alt: 'Szaro-bury pręgowany kociak leży zwinięty w różowym legowisku',
        focus: '10% 50%',
      },
    ],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: KITTENS_BIRTH },
    color: 'szaro-bury pręgowany',
    status: 'do-adopcji',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: false,
      vaccinated: true,
      dewormed: true,
      microchipped: false,
      fiv: 'ujemny',
      felv: 'ujemny',
      notes: 'Za młody na kastrację — termin do ustalenia przy adopcji.',
    },
    character: {
      tags: ['spokojny', 'nieśmiały na początku', 'kanapowiec'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'tak' },
      preferredHome: ['dom niewychodzący', 'najchętniej razem z rodzeństwem (Melanż 2)'],
    },
    shortDescription:
      'Spokojniejszy z rodzeństwa. Potrzebuje chwili, żeby się oswoić, a potem nie odstępuje człowieka na krok.',
    description: [
      'Melanż 1 to stateczny, trochę nieśmiały kociak. W nowym miejscu najpierw wszystko dokładnie obserwuje, ale po chwili przychodzi się przytulić.',
      'Bardzo zżyty z bratem — Melanżem 2. Najchętniej zobaczylibyśmy ich razem w jednym domu.',
    ],
  },
  {
    name: 'Melanż 2',
    slug: 'melanz-2',
    photos: [
      {
        src: melanz2,
        alt: 'Bury pręgowany kociak siedzi w różowym legowisku i patrzy prosto w obiektyw',
        focus: '90% 50%',
      },
    ],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: KITTENS_BIRTH },
    color: 'bury pręgowany',
    status: 'do-adopcji',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: false,
      vaccinated: true,
      dewormed: true,
      microchipped: false,
      fiv: 'ujemny',
      felv: 'ujemny',
      notes: 'Za młody na kastrację — termin do ustalenia przy adopcji.',
    },
    character: {
      tags: ['energiczny', 'zabawowy', 'ciekawski'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'tak' },
      preferredHome: ['dom niewychodzący', 'najchętniej razem z rodzeństwem (Melanż 1)'],
    },
    shortDescription:
      'Mały odkrywca: pierwszy przy misce, pierwszy przy wędce. Szuka domu z czasem na zabawę.',
    description: [
      'Melanż 2 to najbardziej energiczny kociak z całej piątki. Wszystko musi sprawdzić, wszędzie wejść i każdą zabawkę upolować.',
      'Po zabawie chętnie zasypia na kolanach. Pasuje do aktywnego domu — najlepiej razem z bratem, Melanżem 1.',
    ],
  },
  {
    name: 'Fela',
    slug: 'fela',
    photos: [],
    sex: 'kotka',
    age: { kind: 'approximate', months: 48, estimatedOn: '2026-09-10' },
    color: 'szylkretowa',
    status: 'zarezerwowany',
    intakeDate: '2026-09-10',
    health: {
      neutered: true,
      vaccinated: true,
      dewormed: true,
      microchipped: true,
      fiv: 'ujemny',
      felv: 'ujemny',
    },
    character: {
      tags: ['nieśmiała', 'delikatna', 'cicha'],
      goodWith: { cats: 'tak', dogs: 'nie', children: 'nie' },
      preferredHome: ['dom niewychodzący', 'dom bez małych dzieci', 'cierpliwy opiekun'],
    },
    shortDescription:
      'Cicha, delikatna kotka, która potrzebuje czasu i cierpliwości. Odwdzięcza się ogromnym zaufaniem.',
    description: [
      'Fela trafiła do domu tymczasowego bardzo wycofana. Dziś sama przychodzi na głaskanie, choć głośne dźwięki wciąż ją płoszą.',
      'Szukamy dla niej spokojnego domu bez małych dzieci i psów, z opiekunem, który nie będzie niczego przyspieszał.',
      '(Kot fikcyjny — dane przykładowe.)',
    ],
  },
  {
    name: 'Leon',
    slug: 'leon',
    photos: [],
    sex: 'kocur',
    age: { kind: 'birthDate', birthDate: '2015-04-15' },
    color: 'rudy',
    status: 'do-adopcji',
    intakeDate: '2026-06-02',
    health: {
      neutered: true,
      vaccinated: true,
      dewormed: true,
      microchipped: true,
      fiv: 'dodatni',
      felv: 'ujemny',
      notes:
        'FIV+ — w dobrej kondycji, wymaga kontroli weterynaryjnej co pół roku i karmy dla seniorów. Najlepiej jako jedynak lub z innym kotem FIV+.',
    },
    character: {
      tags: ['przytulas', 'kanapowiec', 'gaduła'],
      goodWith: { cats: 'nie', dogs: 'tak', children: 'tak' },
      preferredHome: ['dom niewychodzący', 'jako jedynak', 'spokojny dom'],
    },
    shortDescription:
      'Rudy dżentelmen w sile wieku. Kocha kanapy, rozmowy i drzemki na słońcu.',
    description: [
      'Leon przez lata był kotem podwórkowym. Teraz bardzo docenia ciepły kąt i towarzystwo człowieka — wita każdego głośnym „miau”.',
      'Jest kotem FIV+, co nie przeszkadza mu w normalnym, długim życiu. Potrzebuje domu, w którym będzie jedynym kotem.',
      '(Kot fikcyjny — dane przykładowe.)',
    ],
  },
  {
    name: 'Multik',
    slug: 'multik',
    photos: [
      {
        src: multik,
        alt: 'Trójkolorowa koteczka — biała z czarnymi i rudymi łatami — siedzi w różowym legowisku',
        focus: '40% 30%',
      },
    ],
    sex: 'kotka',
    age: { kind: 'birthDate', birthDate: KITTENS_BIRTH },
    color: 'trikolor (biało-czarno-ruda)',
    status: 'adoptowany',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: false,
      vaccinated: true,
      dewormed: true,
      microchipped: false,
      fiv: 'ujemny',
      felv: 'ujemny',
    },
    character: {
      tags: ['przytulaska', 'gadatliwa'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'tak' },
      preferredHome: ['dom niewychodzący'],
    },
    shortDescription: 'Trikolorka z garażowej piątki — ma już swój dom!',
    description: [
      'Multik, trójkolorowa koteczka z garażowej rodzinki, jako jedna z pierwszych znalazła kochający dom. Dziękujemy!',
    ],
  },
  {
    name: 'Nocna Furia',
    slug: 'nocna-furia',
    photos: [
      {
        src: nocnaFuria,
        alt: 'Czarna koteczka o bursztynowych oczach leży w różowym legowisku',
        focus: '15% 50%',
      },
    ],
    sex: 'kotka',
    age: { kind: 'birthDate', birthDate: KITTENS_BIRTH },
    color: 'czarna',
    status: 'adoptowany',
    intakeDate: GARAGE_INTAKE,
    health: {
      neutered: false,
      vaccinated: true,
      dewormed: true,
      microchipped: false,
      fiv: 'ujemny',
      felv: 'ujemny',
    },
    character: {
      tags: ['energiczna', 'łowczyni'],
      goodWith: { cats: 'tak', dogs: 'nie-wiadomo', children: 'tak' },
      preferredHome: ['dom niewychodzący'],
    },
    shortDescription: 'Czarna koteczka z garażowej piątki — ma już swój dom!',
    description: [
      'Nocna Furia, czarna jak noc i szybka jak błyskawica, zamieszkała w nowym domu jeszcze przed zimą. Dziękujemy!',
    ],
  },
];
