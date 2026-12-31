import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/**
 * Durées d’un pas de chaleur en float64, en ms, mesurées sur un seul poste calme (décembre 2026) : côté de la plaque, processeur (le plus
 * court de 1 et 8 threads, un par cœur), carte graphique (les données y sont déjà). Minimum des essais, noté, jamais recalculé ici.
 * À 2 000, la durée du processeur vient d’une plaque de 1 002 × 4 000, qui a presque autant de nœuds.
 */
export const MESURES: [cote: number, processeur: number, carte: number][] = [
  [100, 0.0028, 0.0099], [700, 0.022, 0.0313], [1000, 0.064, 0.066], [2000, 3.62, 0.218], [4000, 17.6, 0.87],
];
/** Mémoire ordinaire : débit en milliards d’octets par seconde (256 Mo en 39,9 ms), et mise en route d’un aller-retour, en ms. */
export const DEBIT_TRAJET = 6.42;
export const DEPART_TRAJET = 0.05;
export const PAS = [1, 10, 100, 1000];

/** Aller et retour d’une plaque de `cote` × `cote` nombres de 8 octets, en ms. */
export const allerRetour = (cote: number) => DEPART_TRAJET + (2 * 8 * cote ** 2) / (DEBIT_TRAJET * 1e6);
/** Durée moyenne d’un pas sur la carte, avec un aller-retour tous les `pas` pas, en ms. */
export const dureeCarte = (cote: number, carte: number, pas: number) => carte + allerRetour(cote) / pas;

const ms = (v: number, l: Langue) => nombre(v, l, v < 0.1 ? 3 : v < 10 ? 2 : v < 100 ? 1 : 0);
/** Rapport arrondi ; sous 1,15, on parle d’égalité. */
export function comparer(cpu: number, gpu: number, l: Langue): string {
  const k = Math.max(cpu / gpu, gpu / cpu), n = nombre(k, l, k < 9.95 ? 1 : 0);
  if (k < 1.15) return l === 'fr' ? 'À peu près égalité.' : 'Roughly a tie.';
  if (cpu > gpu) return l === 'fr' ? `La carte gagne : ${n} fois plus vite.` : `The card wins: ${n} times faster.`;
  return l === 'fr' ? `Le processeur gagne : ${n} fois plus vite.` : `The processor wins: ${n} times faster.`;
}

function calculer(cote: number, pas: number, langue: Langue): Resultat {
  const fr = langue === 'fr', vus = MESURES.filter(([c]) => c <= cote), [, cpu, carte] = vus.at(-1)!;
  const gpu = dureeCarte(cote, carte, pas), noeuds = nombre(cote ** 2, langue, 0), part = (100 * allerRetour(cote)) / pas / gpu, trajets = nombre(part < 1 ? 1 : part, langue, 0);
  const moins = part < 1 ? (fr ? 'moins de ' : 'less than ') : '';
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1e4, max: 1e8, pas: 1, log: true, nom: fr ? 'nombre de nœuds' : 'number of nodes' },
      y: { min: 1e-3, max: 1e3, pas: 1, log: true, nom: fr ? 'ms par pas' : 'ms per step' },
      series: [
        { nom: fr ? 'processeur, au mieux' : 'processor, at its best', genre: 'second', points: vus.map(([c, p]) => ({ x: c * c, y: p })) },
        { nom: fr ? 'carte graphique, trajets compris' : 'graphics card, trips included', genre: 'calcul', points: vus.map(([c, , g]) => ({ x: c * c, y: dureeCarte(c, g, pas) })) },
      ],
    }),
    instant: () => comparer(cpu, gpu, langue),
    bilan: fr
      ? `${noeuds} nœuds, un aller-retour ${pas === 1 ? 'à chaque pas' : `tous les ${nombre(pas, langue, 0)} pas`}. Processeur : ${ms(cpu, langue)} ms par pas. Carte : ${ms(gpu, langue)} ms, dont ${moins}${trajets} % en trajets. ${comparer(cpu, gpu, langue)}`
      : `${noeuds} nodes, one round trip ${pas === 1 ? 'at every step' : `every ${nombre(pas, langue, 0)} steps`}. Processor: ${ms(cpu, langue)} ms per step. Card: ${ms(gpu, langue)} ms, of which ${moins}${trajets}% in trips. ${comparer(cpu, gpu, langue)}`,
  };
}

/** Explication de l’essai, écrite avec les nombres que le bilan affiche. */
function expliquer(l: Langue): string {
  const [c, cpu, carte] = MESURES.at(-1)!, taille = `${nombre(c, l, 0)} × ${nombre(c, l, 0)}`, gpu = ms(dureeCarte(c, carte, 1), l);
  return l === 'fr'
    ? `Même sur ${taille} nœuds, avec la mémoire ordinaire, un pas prend ${gpu} ms avec la carte et ${ms(cpu, l)} ms avec le processeur. Presque tout ce temps part en trajets. Ils grandissent avec la plaque, donc l’agrandir n’aide pas : il faut garder les données sur la carte.`
    : `Even on ${taille} nodes, with ordinary memory, one step takes ${gpu} ms with the card and ${ms(cpu, l)} ms with the processor. Nearly all this time goes into trips. They grow with the plate, so a larger one does not help: the data must stay on the card.`;
}

const COTES = MESURES.map(([c]) => c);
const definitions: Record<string, Definition> = {
  'carte-ou-processeur': {
    titre: { fr: 'Processeur ou carte graphique ?', en: 'Processor or graphics card?' },
    reglages: {
      cote: {
        nom: { fr: 'Taille de la plaque', en: 'Size of the plate' },
        choix: COTES.map((c) => ({ valeur: c, nom: { fr: `${c.toLocaleString('fr')} × ${c.toLocaleString('fr')}`, en: `${c.toLocaleString('en')} × ${c.toLocaleString('en')}` } })),
        defaut: 1000,
      },
      pas: { nom: { fr: 'Pas entre deux allers-retours', en: 'Steps between two round trips' }, choix: choix(PAS, ''), defaut: 1000 },
    },
    prediction: {
      question: {
        fr: 'Avec la mémoire ordinaire, le programme recopie la plaque vers la carte, puis vers le processeur, à chaque pas. À partir de quelle taille la carte gagne-t-elle ?',
        en: 'With ordinary memory, the program copies the plate to the card, then back to the processor, at every step. From what size does the card win?',
      },
      choix: [
        { fr: 'dès 1 000 × 1 000', en: 'from 1,000 × 1,000' },
        { fr: 'vers 2 000 × 2 000', en: 'around 2,000 × 2,000' },
        { fr: 'à aucune de ces tailles', en: 'at none of these sizes' },
      ],
      bonne: 2,
      essai: { cote: 4000, pas: 1 },
      consigne: { fr: 'Vérifie : choisis la plus grande plaque, 4 000 × 4 000, et 1 pas entre deux allers-retours.', en: 'Check it: choose the largest plate, 4,000 × 4,000, and 1 step between two round trips.' },
      explication: { fr: expliquer('fr'), en: expliquer('en') },
    },
    calculer: (v, langue) => calculer(v['cote']!, v['pas']!, langue),
  },
};
export default definitions;
