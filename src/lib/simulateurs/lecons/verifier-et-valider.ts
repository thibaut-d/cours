import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pièce suivie pendant `duree` heures par Euler explicite (pas `dt` en heures) ; 600 W jusqu’à l’heure `coupure`, lus au début du pas. */
export function piece(dt: number, { tau = 10, dehors = 5, depart = 20, coupure = 0, duree = 10 } = {}) {
  let T = depart;
  for (let n = 0; n < Math.round(duree / dt); n++) T += (dt * (dehors + (n * dt < coupure - 1e-9 ? 15 : 0) - T)) / tau;
  return T;
}
export const exacte = (t = 10) => 5 + 15 * Math.exp(-t / 10);

/** Ordre observé et indice de convergence de grille (°C), de la grille grossière à la fine, pas divisé par deux. */
export function grilles(a: number, b: number, c: number, ordre = 1): { p: number | null; gci: number | null } {
  const rapport = (a - b) / (b - c);
  if (!(rapport > 0) || !Number.isFinite(rapport)) return { p: null, gci: null };
  const p = Math.log2(rapport);
  return { p, gci: p > 0 ? (1.25 * Math.abs(c - b)) / (2 ** Math.min(p, ordre) - 1) : null };
}

/** Température relevée à 8 h la première nuit (°C), fabriquée. */
export const MESURE = 9.7;
export const DONNEES = { tau: 0.2, dehors: 0.1, depart: 0.15 };
/** Écart E = simulé − mesuré à 8 h, et incertitudes types (°C) : calcul, données d’entrée, mesure, puis l’ensemble. */
export function bilan(dt: number, uMesure: number, u = DONNEES) {
  const S = piece(dt), { p, gci } = grilles(piece(4 * dt), piece(2 * dt), S);
  const calcul = gci! / 1.15;
  const donnees = Math.hypot(piece(dt, { tau: 10 + u.tau }) - S, piece(dt, { dehors: 5 + u.dehors }) - S, piece(dt, { depart: 20 + u.depart }) - S);
  const total = Math.hypot(calcul, donnees, uMesure), E = S - MESURE;
  return { S, E, p: p!, gci: gci!, calcul, donnees, u: total, marge: 2 * total, explique: Math.abs(E) <= 2 * total };
}

function comparer(dt: number, uMesure: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number, c = 2) => nombre(v, langue, c), h = (v: number) => v.toLocaleString(langue);
  const b = bilan(dt, uMesure);
  const parts: [string, number][] = [[fr ? 'du calcul' : 'the calculation', b.calcul], [fr ? 'des données' : 'the input data', b.donnees], [fr ? 'de la mesure' : 'the measurement', uMesure]];
  const [plus] = parts.reduce((x, y) => (y[1] > x[1] ? y : x));
  const nuit = Array.from({ length: Math.round(10 / dt) + 1 }, (_, n) => ({ x: n * dt, y: piece(dt, { duree: n * dt }) })).filter((q) => q.x >= 7.5);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 7.5, max: 10.5, pas: 1, debut: 8, nom: fr ? 'heures depuis 22 h' : 'hours since 22:00' },
      y: { min: 8, max: 13, pas: 1, nom: fr ? 'température de l’air (°C)' : 'air temperature (°C)' },
      series: [
        { nom: fr ? `à 8 h : simulé ± ${f(b.marge)} °C` : `at 8:00: simulated ± ${f(b.marge)} °C`, genre: 'aire', points: [{ x: 9.85, y: b.S - b.marge }, { x: 10.15, y: b.S - b.marge }, { x: 10.15, y: b.S + b.marge }, { x: 9.85, y: b.S + b.marge }] },
        { nom: fr ? 'température simulée' : 'simulated temperature', genre: 'second', points: nuit },
        { nom: fr ? `mesure à 8 h : ${f(MESURE, 1)} °C` : `measurement at 8:00: ${f(MESURE, 1)} °C`, genre: 'points', points: [{ x: 10, y: MESURE }] },
      ],
    }),
    instant: () => fr
      ? `Pas de ${h(4 * dt)}, ${h(2 * dt)} et ${h(dt)} h. Avec le plus fin : ${f(b.S)} °C à 8 h. Incertitudes types : calcul ${f(b.calcul)}, données ${f(b.donnees)}, mesure ${f(uMesure)} °C.`
      : `Steps of ${h(4 * dt)}, ${h(2 * dt)} and ${h(dt)} h. With the finest: ${f(b.S)} °C at 8:00. Standard uncertainties: calculation ${f(b.calcul)}, input data ${f(b.donnees)}, measurement ${f(uMesure)} °C.`,
    bilan: fr
      ? `Écart : +${f(b.E)} °C. Marge : ± ${f(b.marge)} °C. L’écart ${b.explique ? 'est expliqué : il tient' : 'n’est pas expliqué : il ne tient pas'} dans la marge. La plus grosse part de la marge vient ${plus}.`
      : `Gap: +${f(b.E)} °C. Margin: ± ${f(b.marge)} °C. The gap is ${b.explique ? 'explained: it fits' : 'not explained: it does not fit'} within the margin. The largest part of the margin comes from ${plus}.`,
  };
}

const definitions: Record<string, Definition> = {
  'ecart-explique': {
    titre: { fr: 'L’écart est-il expliqué ?', en: 'Is the gap explained?' },
    reglages: {
      dt: { nom: { fr: 'Pas le plus fin des trois grilles', en: 'Finest step of the three grids' }, choix: choix([1.25, 0.5, 0.125], 'h'), defaut: 0.5 },
      u: { nom: { fr: 'Incertitude type du thermomètre', en: 'Standard uncertainty of the thermometer' }, choix: [0.05, 0.15, 0.5].map((valeur) => ({ valeur, nom: { fr: `${nombre(valeur, 'fr', 2)} °C`, en: `${nombre(valeur, 'en', 2)} °C` } })), defaut: 0.15 },
    },
    prediction: {
      question: {
        fr: 'Au départ, l’écart de +0,68 °C dépasse la marge de ± 0,52 °C : il n’est pas expliqué. On change une seule chose. Laquelle rend l’écart « expliqué » ?',
        en: 'At the start, the gap of +0.68 °C is larger than the margin of ± 0.52 °C: it is not explained. We change one thing only. Which change makes the gap “explained”?',
      },
      choix: [
        { fr: 'Un calcul plus fin : pas de 0,125 h', en: 'A finer calculation: a step of 0.125 h' },
        { fr: 'Un meilleur thermomètre : 0,05 °C', en: 'A better thermometer: 0.05 °C' },
        { fr: 'Un calcul plus grossier : pas de 1,25 h', en: 'A coarser calculation: a step of 1.25 h' },
      ],
      bonne: 2,
      essai: { dt: 1.25, u: 0.15 },
      consigne: { fr: 'Vérifie : essaie les trois changements, un à la fois, et finis par le pas de 1,25 h avec le thermomètre à 0,15 °C.', en: 'Check it: try the three changes, one at a time, and finish with the step of 1.25 h and the thermometer at 0.15 °C.' },
      explication: {
        fr: 'L’écart tombe à +0,45 °C et la marge monte à ± 0,98 °C. Le modèle n’est pas devenu meilleur : le calcul se trompe ici du côté de la mesure, et l’on doute davantage de lui. Avec un pas de 0,125 h, l’écart de +0,78 °C reste inexpliqué.',
        en: 'The gap falls to +0.45 °C and the margin rises to ± 0.98 °C. The model has not improved: here the calculation errs towards the measurement, and we trust it less. With a step of 0.125 h, the gap of +0.78 °C remains unexplained.',
      },
    },
    calculer: (v, langue) => comparer(v['dt']!, v['u']!, langue),
  },
};
export default definitions;
