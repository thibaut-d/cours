import type { Lecon } from './schema';

type Carte = Lecon['chapitres'][number]['cartes'][number];

export function ancreCarte(carte: Carte, chapitre: number, rang: number): string {
  if (carte.vocabulaire) return `mot-${carte.vocabulaire.id}`;
  if (carte.identifiant) return `fiche-${carte.identifiant}`;
  return `carte-${chapitre}-${rang}`;
}

/**
 * Le mot qui désigne une carte dans un signalement : son mot-clé, à défaut les mots français de son vocabulaire,
 * à défaut rien. Il aide à retrouver la carte quand son ancre a changé. Espaces réduits, 200 caractères au plus.
 */
export function motSignale(carte: Carte): string {
  const mot = carte.motCle ?? carte.vocabulaire?.fr.join('') ?? '';
  return mot.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, 200);
}
