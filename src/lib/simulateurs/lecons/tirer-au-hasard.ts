import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/** Terrain carré de 100 m de côté, et son étang de 2 000 m² (inventés). */
export const COTE = 100;
export const TERRAIN = COTE * COTE;
export const ETANG = 2000;
const [OVALE, LOBES] = [0.25, 0.15];
/** Aire d’un contour R(1 + a cos 2u + b sin 3u) : πR²(1 + a²/2 + b²/2). */
export const RAYON = Math.sqrt(ETANG / (Math.PI * (1 + OVALE ** 2 / 2 + LOBES ** 2 / 2)));
const [PRES, LOIN] = [(RAYON * (1 - OVALE - LOBES)) ** 2, (RAYON * (1 + OVALE + LOBES)) ** 2];
/** Distance du centre au bord de l’étang, dans la direction u. */
export const bord = (u: number) => RAYON * (1 + OVALE * Math.cos(2 * u) + LOBES * Math.sin(3 * u));
/** Vrai si le point (en mètres) est dans l’étang ; sans angle, pour aller vite. */
export function dansEtang(x: number, y: number): boolean {
  const dx = x - COTE / 2;
  const dy = y - COTE / 2;
  const q = dx * dx + dy * dy;
  // Loin du bord, la distance seule répond.
  if (q > LOIN) return false;
  if (q < PRES) return true;
  const d = Math.sqrt(q);
  return d < RAYON * (1 + (OVALE * (dx * dx - dy * dy)) / q + (LOBES * (3 * dx * dx * dy - dy * dy * dy)) / (q * d));
}

export const ESSAIS = 100;
/** Erreur type de la surface estimée avec n grains : A√(p(1 − p)/n). */
export const erreurType = (n: number) => TERRAIN * Math.sqrt(((ETANG / TERRAIN) * (1 - ETANG / TERRAIN)) / n);
/** Surfaces estimées par ESSAIS lancers de n grains. Les graines ne sont pas choisies d’après le résultat. */
export function surfaces(n: number, graine: number): number[] {
  const h = generateur(graine + n);
  return Array.from({ length: ESSAIS }, () => {
    let k = 0;
    for (let i = 0; i < n; i++) if (dansEtang(COTE * h(), COTE * h())) k++;
    return (TERRAIN * k) / n;
  });
}

function lancers(n: number, graine: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const l = surfaces(n, graine);
  const v = (x: number) => nombre(x, langue, 0);
  const moyenne = l.reduce((a, b) => a + b, 0) / ESSAIS;
  const ecart = Math.sqrt(l.reduce((a, b) => a + (b - moyenne) ** 2, 0) / (ESSAIS - 1));
  const e = erreurType(n);
  const dedans = l.filter((s) => Math.abs(s - ETANG) <= 1.96 * e).length;
  const trait = (y: number) => [{ x: 0, y }, { x: ESSAIS + 1, y }];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: ESSAIS + 1, pas: 20, nom: fr ? 'numéro de l’essai' : 'run number' },
      y: { min: 0, max: 4000, pas: 1000, nom: fr ? 'surface estimée (m²)' : 'estimated area (m²)' },
      series: [
        { nom: fr ? 'un essai' : 'one run', genre: 'points', points: l.map((y, i) => ({ x: i + 1, y })) },
        { nom: fr ? 'vraie surface, 2 000 m²' : 'true area, 2,000 m²', genre: 'second', points: trait(ETANG) },
        { nom: fr ? 'zone attendue pour 95 % des essais' : 'range expected for 95% of the runs', genre: 'reference', points: trait(ETANG - 1.96 * e) },
        { nom: '', genre: 'reference', points: trait(ETANG + 1.96 * e) },
      ],
    }),
    instant: () =>
      fr
        ? `${ESSAIS} essais de ${v(n)} grains. Le premier donne ${v(l[0]!)} m². Les autres vont de ${v(Math.min(...l.slice(1)))} à ${v(Math.max(...l.slice(1)))} m². Entre les tirets : ${dedans} essais sur ${ESSAIS}.`
        : `${ESSAIS} runs of ${v(n)} grains. The first gives ${v(l[0]!)} m². The others range from ${v(Math.min(...l.slice(1)))} to ${v(Math.max(...l.slice(1)))} m². Between the dashes: ${dedans} runs out of ${ESSAIS}.`,
    bilan: fr
      ? `Dispersion des ${ESSAIS} surfaces (écart type) : ${v(ecart)} m². En théorie, avec ${v(n)} grains : ${v(e)} m².`
      : `Spread of the ${ESSAIS} areas (standard deviation): ${v(ecart)} m². In theory, with ${v(n)} grains: ${v(e)} m².`,
  };
}

const definitions: Record<string, Definition> = {
  'grains-de-sable': {
    titre: { fr: 'Refais le lancer cent fois', en: 'Repeat the throw a hundred times' },
    reglages: {
      n: { nom: { fr: 'Grains par essai, n', en: 'Grains per run, n' }, choix: choix([100, 200, 1000, 10000], ''), defaut: 100 },
      graine: { nom: { fr: 'Graine du hasard', en: 'Random seed' }, choix: [2026, 2027, 2028].map((valeur) => ({ valeur, nom: { fr: `${valeur}`, en: `${valeur}` } })), defaut: 2026 },
    },
    prediction: {
      question: {
        fr: 'Avec 100 grains, les surfaces se dispersent d’environ 400 m². Tu veux une décimale de plus : une dispersion dix fois plus petite, 40 m². Combien de grains faut-il par essai ?',
        en: 'With 100 grains, the areas spread by about 400 m². You want one more decimal place: a spread ten times smaller, 40 m². How many grains does each run need?',
      },
      choix: [
        { fr: '200', en: '200' },
        { fr: '1 000', en: '1,000' },
        { fr: '10 000', en: '10,000' },
      ],
      bonne: 2,
      essai: { n: 10000 },
      consigne: { fr: 'Vérifie : essaie les trois nombres, du plus petit au plus grand, et lis la dispersion.', en: 'Check it: try the three numbers, from smallest to largest, and read the spread.' },
      explication: {
        fr: 'En théorie, 200 grains donnent 283 m², 1 000 grains donnent 126 m², et 10 000 grains donnent 40 m². Pour une décimale de plus, il faut donc cent fois plus de grains, pas dix. Change la graine : les points bougent, la dispersion reste proche de 40 m².',
        en: 'In theory, 200 grains give 283 m², 1,000 grains give 126 m², and 10,000 grains give 40 m². So one more decimal place takes a hundred times more grains, not ten. Change the seed: the points move, but the spread stays close to 40 m².',
      },
    },
    calculer: (v, langue) => lancers(v['n']!, v['graine']!, langue),
  },
};
export default definitions;
