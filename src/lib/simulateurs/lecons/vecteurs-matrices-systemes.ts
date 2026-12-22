import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

type Couple = readonly [number, number];
/** Colonnes proposées : où arrivent les flèches (1 ; 0) et (0 ; 1). */
export const COLONNES_1: readonly Couple[] = [[1, 0], [2, 0], [2, 1], [0, 1]];
export const COLONNES_2: readonly Couple[] = [[0, 1], [1, 1], [3, 1], [4, 2], [1, 0]];

export const determinant = (c1: Couple, c2: Couple) => c1[0] * c2[1] - c2[0] * c1[1];

const ecrire = ([a, b]: Couple, langue: Langue) => (langue === 'fr' ? `(${a} ; ${b})` : `(${a}, ${b})`);
const colonnes = (liste: readonly Couple[]) => liste.map((c, valeur) => ({ valeur, nom: { fr: ecrire(c, 'fr'), en: ecrire(c, 'en') } }));

function carre(c1: Couple, c2: Couple, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const p = (x: number, y: number) => ({ x, y });
  const det = determinant(c1, c2);
  const coin: Couple = [c1[0] + c2[0], c1[1] + c2[1]];
  const aire = nombre(Math.abs(det), langue, 0);
  return {
    images: 1,
    dessin: () => ({
      egal: true,
      x: { min: -1, max: 7, pas: 1, nom: 'x' },
      y: { min: -1, max: 4, pas: 1, nom: 'y' },
      series: [
        { nom: fr ? 'image du carré' : 'image of the square', genre: 'aire', points: [p(0, 0), p(...c1), p(...coin), p(...c2)] },
        { nom: fr ? 'carré de départ, aire 1' : 'starting square, area 1', genre: 'reference', points: [p(0, 0), p(1, 0), p(1, 1), p(0, 1), p(0, 0)] },
        { nom: fr ? 'les deux colonnes' : 'the two columns', genre: 'fleches', points: [p(0, 0), p(...c1), p(0, 0), p(...c2)] },
      ],
    }),
    instant: () =>
      fr
        ? `La flèche (1 ; 0) arrive en ${ecrire(c1, langue)}, la flèche (0 ; 1) en ${ecrire(c2, langue)}. Le coin opposé à l’origine est en ${ecrire(coin, langue)}.`
        : `The arrow (1, 0) lands on ${ecrire(c1, langue)}, the arrow (0, 1) on ${ecrire(c2, langue)}. The corner opposite the origin is at ${ecrire(coin, langue)}.`,
    bilan:
      det === 0
        ? fr ? 'Le carré est écrasé sur une droite : son aire devient 0.' : 'The square is flattened onto a line: its area becomes 0.'
        : (fr ? `Aire de l’image : ${aire}.` : `Area of the image: ${aire}.`) +
          (det < 0 ? (fr ? ' Le carré est aussi retourné, comme dans un miroir.' : ' The square is also flipped over, as in a mirror.') : ''),
  };
}

/** Conductance (W/K) du mur entre les deux pièces, et chauffage (W) de la pièce 1. */
const MUR = 20;
const CHAUFFAGE = 600;
/** Régime établi de deux pièces : pertes `g` (W/K) de chacune vers le dehors, puissance `p2` (W) dans la pièce 2. */
export function deuxPieces(g: number, p2: number): { cas: 'une' | 'aucune' | 'infinite'; x: number[] } {
  const a = MUR + g;
  const det = a * a - MUR * MUR;
  if (det !== 0) return { cas: 'une', x: [(a * CHAUFFAGE + MUR * p2) / det, (a * p2 + MUR * CHAUFFAGE) / det] };
  return { cas: CHAUFFAGE + p2 === 0 ? 'infinite' : 'aucune', x: [] };
}

function pieces(g: number, p2: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const a = MUR + g;
  const { cas, x } = deuxPieces(g, p2);
  const bords = [-60, 120]; // hors du cadre : aucun point de bout de trait ne ressemble à une solution
  const n = (v: number) => nombre(v, langue, Number.isInteger(v) ? 0 : 2);
  const series: Serie[] = [
    { nom: fr ? 'bilan de la pièce 1' : 'balance of room 1', genre: 'calcul', points: bords.map((v) => ({ x: v, y: (a * v - CHAUFFAGE) / MUR })) },
    { nom: fr ? 'bilan de la pièce 2' : 'balance of room 2', genre: 'reference', points: bords.map((v) => ({ x: v, y: (MUR * v + p2) / a })) },
  ];
  if (cas === 'une') series.push({ nom: 'solution', genre: 'points', points: [{ x: x[0]!, y: x[1]! }] });
  return {
    images: 1,
    dessin: () => ({
      x: { min: -20, max: 80, pas: 20, nom: fr ? 'x₁, écart de la pièce 1 (°C)' : 'x₁, gap of room 1 (°C)' },
      y: { min: -20, max: 80, pas: 20, nom: fr ? 'x₂, écart de la pièce 2 (°C)' : 'x₂, gap of room 2 (°C)' },
      series,
    }),
    instant: () => {
      const [m, q] = [`${a}x₁ − ${MUR}x₂ = ${CHAUFFAGE}`, `−${MUR}x₁ + ${a}x₂ = ${n(p2)}`];
      const equations = fr ? `Pièce 1 : ${m}. Pièce 2 : ${q}.` : `Room 1: ${m}. Room 2: ${q}.`;
      if (g) return equations;
      const d = n(-p2 / MUR);
      return `${equations} ${fr ? `Le premier bilan demande x₁ − x₂ = 30 °C, le second x₁ − x₂ = ${d} °C.` : `The first balance asks for x₁ − x₂ = 30 °C, the second for x₁ − x₂ = ${d} °C.`}`;
    },
    bilan:
      cas === 'une'
        ? fr
          ? `Une seule solution : x₁ = ${n(x[0]!)} °C et x₂ = ${n(x[1]!)} °C.`
          : `One solution: x₁ = ${n(x[0]!)} °C and x₂ = ${n(x[1]!)} °C.`
        : cas === 'aucune'
          ? fr ? 'Aucune solution : les deux droites sont parallèles.' : 'No solution: the two lines are parallel.'
          : fr ? 'Une infinité de solutions : les deux droites sont confondues.' : 'Infinitely many solutions: the two lines are one and the same.',
  };
}

const definitions: Record<string, Definition> = {
  'image-du-carre': {
    titre: { fr: 'Déplace les deux flèches, regarde l’aire', en: 'Move the two arrows, watch the area' },
    reglages: {
      c1: { nom: { fr: 'Colonne 1', en: 'Column 1' }, choix: colonnes(COLONNES_1), defaut: 0 },
      c2: { nom: { fr: 'Colonne 2', en: 'Column 2' }, choix: colonnes(COLONNES_2), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'La colonne 1 reste (1 ; 0). La colonne 2 passe de (0 ; 1) à (3 ; 1) : le carré penche beaucoup. Que devient son aire ?',
        en: 'Column 1 stays at (1, 0). Column 2 goes from (0, 1) to (3, 1): the square leans a lot. What happens to its area?',
      },
      choix: [
        { fr: 'Elle augmente : deux côtés s’allongent', en: 'It grows: two sides get longer' },
        { fr: 'Elle diminue : la forme s’aplatit', en: 'It shrinks: the shape gets flatter' },
        { fr: 'Elle ne change pas', en: 'It does not change' },
      ],
      bonne: 2,
      essai: { c1: 0, c2: 2 },
      consigne: { fr: 'Vérifie : garde (1 ; 0) et règle la colonne 2 sur (3 ; 1).', en: 'Check it: keep (1, 0) and set column 2 to (3, 1).' },
      explication: {
        fr: 'L’aire reste 1. Le haut du carré a glissé sur le côté, mais la base et la hauteur valent toujours 1. Essaie ensuite (2 ; 1) avec (4 ; 2) : l’aire devient 0.',
        en: 'The area is still 1. The top of the square slid sideways, but the base and the height are still 1. Then try (2, 1) with (4, 2): the area becomes 0.',
      },
    },
    calculer: (v, langue) => carre(COLONNES_1[v['c1']!]!, COLONNES_2[v['c2']!]!, langue),
  },
  'deux-pieces': {
    titre: { fr: 'Change les pertes, regarde les deux droites', en: 'Change the losses, watch the two lines' },
    reglages: {
      g: { nom: { fr: 'Pertes de chaque pièce', en: 'Losses of each room' }, choix: choix([40, 20, 10, 0], 'W/K'), defaut: 40 },
      p2: { nom: { fr: 'Puissance dans la pièce 2', en: 'Power in room 2' }, choix: choix([-600, 0, 600], 'W'), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'On isole les deux pièces : plus aucune perte vers le dehors. Le chauffage donne toujours 600 W. Combien de solutions a le système ?',
        en: 'We insulate both rooms: no more losses to the outside. The heater still gives 600 W. How many solutions does the system have?',
      },
      choix: [
        { fr: 'Une seule, avec des pièces très chaudes', en: 'Just one, with very hot rooms' },
        { fr: 'Aucune', en: 'None' },
        { fr: 'Une infinité', en: 'Infinitely many' },
      ],
      bonne: 1,
      essai: { g: 0, p2: 0 },
      consigne: { fr: 'Vérifie : règle les pertes sur 0 W/K et garde 0 W dans la pièce 2.', en: 'Check it: set the losses to 0 W/K and keep 0 W in room 2.' },
      explication: {
        fr: 'Les droites sont parallèles : un bilan demande un écart de 30 °C entre les pièces, l’autre un écart de 0 °C. La chaleur entre et ne sort jamais, donc les températures montent sans fin. Essaie maintenant −600 W dans la pièce 2 : un climatiseur y retire toute la chaleur du chauffage.',
        en: 'The lines are parallel: one balance asks for a gap of 30 °C between the rooms, the other for 0 °C. Heat comes in and never leaves, so the temperatures rise without end. Now try −600 W in room 2: an air conditioner there removes all the heat from the heater.',
      },
    },
    calculer: (v, langue) => pieces(v['g']!, v['p2']!, langue),
  },
};
export default definitions;
