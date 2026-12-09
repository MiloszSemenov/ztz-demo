/**
 * Model kota na stronie publicznej. Wiersz z bazy (tabele cats i cat_photos)
 * zamienia na ten kształt src/lib/cats.ts; komponenty znają tylko ten typ.
 */
import type { Sex, Status, TestResult, YesNo } from './cat-common';

export type { Sex, Status, TestResult, YesNo } from './cat-common';

export interface CatPhoto {
  id: string;
  /** Duże zdjęcie (dłuższy bok do 1600 px). */
  src: string;
  /** Miniatura (dłuższy bok do 800 px). */
  srcSm: string;
  /** Podgląd linku na Facebooku: JPEG o szerokości 1200 px (mniejszy oryginał: bez powiększania). */
  og: string;
  ogWidth: number;
  ogHeight: number;
  /** Wymiary dużego zdjęcia (z bazy). */
  width: number;
  height: number;
  /** Szerokość miniatury (do srcset). */
  widthSm: number;
  alt: string;
}

export interface CatHealth {
  vaccinated: boolean;
  chipped: boolean;
  neutered: boolean;
  dewormed: boolean;
  fiv: TestResult;
  felv: TestResult;
}

export interface CatGoodWith {
  kids: YesNo;
  dogs: YesNo;
  cats: YesNo;
}

export interface Cat {
  id: string;
  slug: string;
  name: string;
  sex: Sex;
  /** RRRR-MM-DD; przy birthDateApprox szacunkowa („ok. 2 lata”). Brak = wiek nieznany. */
  birthDate: string | null;
  birthDateApprox: boolean;
  color: string | null;
  status: Status;
  /** Data przyjęcia pod opiekę, RRRR-MM-DD. */
  intakeDate: string;
  health: CatHealth;
  goodWith: CatGoodWith;
  /** Cechy charakteru, np. „przytulas”. */
  traits: string[];
  /** Jakiego domu szuka, np. „dom niewychodzący”. */
  preferredHome: string[];
  /** 1–2 zdania na kartę (może być puste). */
  shortDescription: string;
  /** Pełny opis; pusta linia oddziela akapity. */
  description: string;
  specialNeeds: string | null;
  /** Wyróżniony (zdjęcie w hero strony głównej). */
  featured: boolean;
  /** Galeria: pierwsze zdjęcie jest główne. Pusta tablica = sylwetka „Zdjęcie wkrótce”. */
  photos: CatPhoto[];
}

export type AgeGroup = 'kocie' | 'dorosly' | 'senior';
