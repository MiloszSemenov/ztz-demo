import type { ImageMetadata } from 'astro';

/**
 * Model danych kota — niezależny od źródła danych.
 * Etap 1: dane z src/data/cats.ts. Etap 2: Sanity (mapowanie w src/lib/cats.ts).
 */

export type Sex = 'kotka' | 'kocur';

export type CatStatus = 'do-adopcji' | 'zarezerwowany' | 'adoptowany';

/** Dogaduje się z…: tak / nie / nie wiadomo */
export type Compatibility = 'tak' | 'nie' | 'nie-wiadomo';

export type TestResult = 'ujemny' | 'dodatni' | 'nie-badano';

export interface CatPhoto {
  /** Lokalny import (astro:assets) albo URL z CDN (Sanity). */
  src: ImageMetadata | string;
  alt: string;
  /** Wymagane dla zdjęć zdalnych (string). */
  width?: number;
  height?: number;
  /** Punkt ostrości, np. "50% 30%" — odpowiednik hotspotu z Sanity. */
  focus?: string;
}

/**
 * Wiek: dokładna data urodzenia ALBO wiek przybliżony.
 * Przybliżony wiek zapisujemy jako liczbę miesięcy w dniu oszacowania,
 * dzięki temu „ok. 2 lata” samo „rośnie” z każdym buildem strony.
 */
export type CatAge =
  | { kind: 'birthDate'; birthDate: string }
  | { kind: 'approximate'; months: number; estimatedOn: string };

export interface CatHealth {
  neutered: boolean;
  vaccinated: boolean;
  dewormed: boolean;
  microchipped: boolean;
  fiv: TestResult;
  felv: TestResult;
  /** Notatki o zdrowiu / specjalnych potrzebach. */
  notes?: string;
}

export interface CatCharacter {
  /** Np. „przytulas”, „nieśmiały”, „energiczny”. */
  tags: string[];
  goodWith: {
    cats: Compatibility;
    dogs: Compatibility;
    children: Compatibility;
  };
  /** Np. „dom niewychodzący”, „do kota-towarzysza”. */
  preferredHome: string[];
}

export interface Cat {
  name: string;
  slug: string;
  /** Galeria — pierwsze zdjęcie jest główne. Pusta tablica = placeholder. */
  photos: CatPhoto[];
  sex: Sex;
  age: CatAge;
  color: string;
  status: CatStatus;
  /** Data przyjęcia pod opiekę, ISO (RRRR-MM-DD). */
  intakeDate: string;
  health: CatHealth;
  character: CatCharacter;
  /** 1–2 zdania na kartę. */
  shortDescription: string;
  /** Pełny opis — akapity. */
  description: string[];
  /** Wyróżniony (zdjęcie w hero strony głównej). */
  featured?: boolean;
}

export type AgeGroup = 'kocie' | 'dorosly' | 'senior';
