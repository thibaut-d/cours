import type { Lecon } from './schema';

type Carte = Lecon['chapitres'][number]['cartes'][number];

export function motCleCarte(carte: Carte): string | undefined {
  const { vocabulaire } = carte;
  return vocabulaire ? `${vocabulaire.fr.join('')} · ${vocabulaire.en.join('')}` : carte.motCle;
}
