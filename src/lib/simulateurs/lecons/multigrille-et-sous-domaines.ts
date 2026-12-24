import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Tige de 31 points, bouts tenus à 0. Grille grossière : un point sur deux, liaisons deux fois moins conductrices. */
export const POINTS = 31;
/** Jacobi amorti en une dimension : on applique les deux tiers de la correction. */
export const OMEGA = 2 / 3;
export type Depart = 'bosse' | 'ondulations' | 'deux';

/** r = b − A · x, avec `g` W/K entre deux voisins. */
export const residu = (x: number[], b: number[], g: number) => x.map((v, i) => b[i]! - g * (2 * v - (x[i - 1] ?? 0) - (x[i + 1] ?? 0)));
const lisser = (x: number[], b: number[], g: number, passes: number) => {
  for (let k = 0; k < passes; k++) {
    const r = residu(x, b, g);
    x = x.map((v, i) => v + (OMEGA * r[i]!) / (2 * g));
  }
  return x;
};
/** Partage des watts : tout pour le point commun, la moitié pour chaque voisin. */
export const descendre = (r: number[]) => Array.from({ length: (r.length - 1) / 2 }, (_, j) => r[2 * j + 1]! + (r[2 * j]! + r[2 * j + 2]!) / 2);
/** Interpolation linéaire, avec 0 aux deux bouts. */
export const monter = (e: number[]) => Array.from({ length: 2 * e.length + 1 }, (_, i) => (i % 2 ? e[(i - 1) / 2]! : ((e[i / 2 - 1] ?? 0) + (e[i / 2] ?? 0)) / 2));

/** Un cycle en V sur `grilles` grilles : deux passes avant, deux après, quatre sur la dernière. */
export function cycle(x: number[], b: number[], grilles: number, g = 1): number[] {
  if (grilles === 1) return lisser(x, b, g, 4);
  x = lisser(x, b, g, 2);
  const r = descendre(residu(x, b, g));
  const e = monter(cycle(r.map(() => 0), r, grilles - 1, g / 2));
  return lisser(x.map((v, i) => v + e[i]!), b, g, 2);
}
export function depart(quoi: Depart): number[] {
  const onde = (k: number) => Array.from({ length: POINTS }, (_, i) => Math.sin((k * Math.PI * (i + 1)) / (POINTS + 1)));
  const [bosse, serrees] = [onde(1), onde(24)];
  if (quoi === 'bosse') return bosse;
  return quoi === 'ondulations' ? serrees : bosse.map((v, i) => v + serrees[i]! / 2);
}
/** Erreur après un cycle : avec b = 0, la solution est 0 et x est l’erreur, au signe près. */
export const apres = (grilles: number, quoi: Depart) => cycle(depart(quoi), new Array<number>(POINTS).fill(0), grilles);
export const plusGrande = (x: number[]) => Math.max(...x.map(Math.abs));
/** Travail d’un cycle, compté en passes sur la grille fine ; les transferts ne sont pas comptés. */
export function travail(grilles: number) {
  let total = 0;
  for (let g = 0, n = POINTS; g < grilles; g++, n = (n - 1) / 2) total += (4 * n) / POINTS;
  return total;
}

const DEPARTS: { id: Depart; fr: string; en: string }[] = [
  { id: 'bosse', fr: 'une bosse large', en: 'one wide bump' },
  { id: 'ondulations', fr: 'des ondulations serrées', en: 'tight ripples' },
  { id: 'deux', fr: 'les deux', en: 'both' },
];

function calculer(grilles: number, d: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { id, [langue]: nom } = DEPARTS[d]!;
  const avant = depart(id), fin = apres(grilles, id);
  const reste = (100 * plusGrande(fin)) / plusGrande(avant);
  const points = (x: number[]) => [0, ...x, 0].map((y, i) => ({ x: i, y }));
  const pourcent = `${nombre(reste, langue, 1)}${fr ? ' %' : '%'}`;
  const passes = nombre(travail(grilles), langue, 1);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: POINTS + 1, pas: 8, nom: fr ? 'place sur la tige' : 'place along the rod' },
      y: { min: -1.5, max: 1.5, pas: 0.5, nom: fr ? 'erreur (°C)' : 'error (°C)' },
      series: [
        { nom: fr ? 'avant' : 'before', genre: 'reference', points: points(avant) },
        { nom: fr ? 'après un cycle' : 'after one cycle', genre: 'calcul', points: points(fin) },
      ],
    }),
    instant: () =>
      fr
        ? `Tige de 31 points, ${grilles} grille${grilles > 1 ? 's' : ''}. Erreur de départ : ${nom}.`
        : `Rod with 31 points, ${grilles} grid${grilles > 1 ? 's' : ''}. Starting error: ${nom}.`,
    bilan: fr
      ? `Après un cycle, la plus grande erreur vaut ${pourcent} de celle du départ. Travail : autant que ${passes} passes sur la grille fine, sans compter les transferts.`
      : `After one cycle, the largest error is ${pourcent} of the starting one. Work: as much as ${passes} sweeps on the fine grid, not counting the transfers.`,
  };
}

const definitions: Record<string, Definition> = {
  'grilles-du-cycle': {
    titre: { fr: 'Combien de grilles pour effacer une bosse ?', en: 'How many grids to remove a bump?' },
    reglages: {
      grilles: { nom: { fr: 'Nombre de grilles', en: 'Number of grids' }, choix: [1, 2, 3, 4, 5].map((valeur) => ({ valeur, nom: { fr: String(valeur), en: String(valeur) } })), defaut: 3 },
      depart: { nom: { fr: 'Erreur de départ', en: 'Starting error' }, choix: DEPARTS.map(({ fr, en }, valeur) => ({ valeur, nom: { fr, en } })), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Avec 3 grilles, un cycle laisse 76 % de la bosse large. Avec 5 grilles, le travail passe de 6,8 à 7,4 passes. Que reste-t-il de la bosse ?',
        en: 'With 3 grids, one cycle leaves 76% of the wide bump. With 5 grids, the work goes from 6.8 to 7.4 sweeps. How much of the bump is left?',
      },
      choix: [
        { fr: 'Environ 65 %', en: 'About 65%' },
        { fr: 'Environ 40 %', en: 'About 40%' },
        { fr: 'Moins de 10 %', en: 'Less than 10%' },
      ],
      bonne: 2,
      essai: { grilles: 5, depart: 0 },
      consigne: { fr: 'Vérifie : garde la bosse large et choisis 5 grilles.', en: 'Check it: keep the wide bump and choose 5 grids.' },
      explication: {
        fr: 'Il en reste 8,7 %. Avec 3 grilles, la plus grossière a encore 7 points : la bosse y est encore large, et le lissage la réduit peu. Avec 5 grilles, la dernière n’a qu’un point. Essaie aussi les ondulations serrées : une seule grille leur suffit.',
        en: '8.7% is left. With 3 grids, the coarsest still has 7 points: the bump is still wide there, and smoothing reduces it only a little. With 5 grids, the last one has a single point. Try the tight ripples too: one grid is enough for them.',
      },
    },
    calculer: (v, langue) => calculer(v['grilles']!, v['depart']!, langue),
  },
};
export default definitions;
