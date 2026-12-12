import type { Lecon } from './schema';

type Carte = Lecon['chapitres'][number]['cartes'][number];

export function ancreCarte(carte: Carte, chapitre: number, rang: number): string {
  if (carte.vocabulaire) return `mot-${carte.vocabulaire.id}`;
  if (carte.identifiant) return `fiche-${carte.identifiant}`;
  return `carte-${chapitre}-${rang}`;
}
