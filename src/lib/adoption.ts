/**
 * Proces adopcji potwierdzony przez stowarzyszenie (PRODUCT.md): ankieta → kociarnia → przywiezienie kota.
 * Wspólne dla /adopcja i sekcji na stronie kota.
 */
import { g, type Sex } from './cat-common';

/** Bez płci: kroki ogólne („kota”); z płcią: o konkretnym kocie („go” / „ją”). */
export function adoptionSteps(sex?: Sex): string[] {
  const it = sex ? g(sex, 'go', 'ją') : 'kota';
  return [
    'Wypełniasz ankietę przedadopcyjną. Przeczytamy ją i odezwiemy się do Ciebie.',
    `Poznajesz ${it} w naszej kociarni.`,
    `Przywozimy ${it} do Twojego domu i podpisujemy umowę adopcyjną.`,
  ];
}

/** Link do ankiety z wpisanym kotem; formularz zaczyna się od kotwicy #ankieta. */
export const surveyHref = (slug?: string) => (slug ? `/adopcja?kot=${encodeURIComponent(slug)}#ankieta` : '/adopcja#ankieta');
