import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Bilingue, type Definition, type Resultat } from '../types.ts';

export type Champ = (x: number, y: number) => readonly [number, number];
const p = (x: number, y: number): Point => ({ x, y });

/** Vents inventés, en m/s ; x (vers l’est) et y (vers le nord) en m depuis le centre de la carte. */
export const carte: Champ = (x, y) => [(x * x - 4 * y * y) / 1000, (x * y) / 500 + 2.5];
/** Vent tout droit vers l’est, plus fort vers l’est. */
export const accelere: Champ = (x) => [5 + 0.05 * x, 0];
/** Vent tout droit vers l’est, plus fort vers le nord. */
export const cisaille: Champ = (_x, y) => [5 + 0.05 * y, 0];
/** Air qui part du centre, à 200/r m/s. */
export const eventail: Champ = (x, y) => [(200 * x) / (x * x + y * y), (200 * y) / (x * x + y * y)];
/** Air qui tourne autour du centre, à 200/r m/s. */
export const tourbillon: Champ = (x, y) => [(-200 * y) / (x * x + y * y), (200 * x) / (x * x + y * y)];

/** Centres proposés pour la boucle carrée. */
export const POSITIONS = [[0, 0], [-50, 25], [50, -25], [0, 35]] as const;
/** Sommets d’un carré de centre (x ; y), depuis le coin sud-ouest, dans le sens direct. */
export function carre(x: number, y: number, cote: number): [number, number][] {
  const d = cote / 2;
  return [[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]];
}
export type Mesure = 'flux' | 'circulation';
/** Somme le long du segment : v · n × longueur (n à droite de la marche) ou v · u × longueur. */
export function lelong(f: Champ, [x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number], mesure: Mesure, n = 1000): number {
  let s = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [a, b] = f(x0 + t * (x1 - x0), y0 + t * (y1 - y0));
    s += mesure === 'flux' ? a * (y1 - y0) - b * (x1 - x0) : a * (x1 - x0) + b * (y1 - y0);
  }
  return s / n;
}
/** Une valeur par côté d’une boucle parcourue dans le sens direct. */
export const parCote = (f: Champ, sommets: readonly (readonly [number, number])[], mesure: Mesure, n = 1000) =>
  sommets.map((s, i) => lelong(f, s, sommets[(i + 1) % sommets.length]!, mesure, n));
export const somme = (v: number[]) => v.reduce((a, b) => a + b, 0);

type Vent = { nom: Bilingue; champ: Champ; echelle: number };
const CARTE: Vent = { nom: { fr: 'la carte de vent', en: 'the wind map' }, champ: carte, echelle: 1.2 };
export const VENTS: Record<Mesure, Vent[]> = {
  flux: [
    CARTE,
    { nom: { fr: 'tout droit, plus fort vers l’est', en: 'straight, stronger to the east' }, champ: accelere, echelle: 1.7 },
    { nom: { fr: 'en éventail depuis le centre', en: 'fanning out from the centre' }, champ: eventail, echelle: 2 },
  ],
  circulation: [
    CARTE,
    { nom: { fr: 'tout droit, plus fort vers le nord', en: 'straight, stronger to the north' }, champ: cisaille, echelle: 2 },
    { nom: { fr: 'en rond autour du centre', en: 'in circles around the centre' }, champ: tourbillon, echelle: 2 },
  ],
};
const COTES = { fr: ['sud', 'est', 'nord', 'ouest'], en: ['south', 'east', 'north', 'west'] } as const;
/** Images par côté de la boucle. */
const PAS = 10;

function suivreLaBoucle(mesure: Mesure, v: Record<string, number>, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { champ, echelle } = VENTS[mesure][v['champ']!]!;
  const cote = v['cote']!;
  const [cx, cy] = POSITIONS[v['position']!]!;
  const sommets = carre(cx, cy, cote);
  const n = (q: number, c = 1) => nombre(q, langue, c);
  const signe = (q: number) => (q > 0.05 ? '+' : '') + n(q);
  const fleches: Point[] = [];
  for (let x = -80; x <= 80; x += 20) for (let y = -50; y <= 50; y += 20) {
    if (v['champ'] === 2 && Math.hypot(x, y) < 15) continue; // trop fort pour être dessiné
    const [a, b] = champ(x, y);
    const k = echelle / 2;
    fleches.push(p(x - k * a, y - k * b), p(x + k * a, y + k * b));
  }
  const total = parCote(champ, sommets, mesure);
  const cumul = [0];
  for (let i = 0; i < 4 * PAS; i++) {
    const [d, e] = [sommets[Math.floor(i / PAS)]!, sommets[(Math.floor(i / PAS) + 1) % 4]!];
    const en = (t: number) => [d[0] + t * (e[0] - d[0]), d[1] + t * (e[1] - d[1])] as const;
    cumul.push(cumul[i]! + lelong(champ, en((i % PAS) / PAS), en(((i % PAS) + 1) / PAS), mesure, 200));
  }
  const s = somme(total);
  const nul = Math.abs(s) < 0.05;
  const nom = mesure === 'flux' ? 'flux' : 'circulation';
  const sens = mesure === 'flux'
    ? nul ? (fr ? 'il sort autant d’air qu’il en entre' : 'as much air leaves as enters')
      : s > 0 ? (fr ? 'il sort plus d’air qu’il n’en entre' : 'more air leaves than enters')
        : fr ? 'il entre plus d’air qu’il n’en sort' : 'more air enters than leaves'
    : nul ? (fr ? 'au total, l’air n’aide ni ne freine le tour' : 'overall, the air neither helps nor hinders the lap')
      : s > 0 ? (fr ? 'au total, l’air pousse dans le sens de la marche' : 'overall, the air pushes the walk along')
        : fr ? 'au total, l’air freine la marche' : 'overall, the air holds the walk back';
  return {
    images: 4 * PAS + 1,
    dessin: (i) => {
      const k = Math.floor(i / PAS);
      const [d, e] = [sommets[k % 4]!, sommets[(k + 1) % 4]!];
      const t = (i % PAS) / PAS;
      const chemin = [...sommets.slice(0, Math.min(k, 3) + 1), ...(k === 4 ? [sommets[0]!] : [])].map(([x, y]) => p(x, y));
      if (t) chemin.push(p(d[0] + t * (e[0] - d[0]), d[1] + t * (e[1] - d[1])));
      const series: Serie[] = [
        { nom: fr ? 'vent' : 'wind', genre: 'fleches', points: fleches },
        { nom: fr ? 'boucle' : 'loop', genre: 'reference', points: [...sommets, sommets[0]!].map(([x, y]) => p(x, y)) },
        { nom: fr ? 'partie déjà mesurée' : 'part already measured', genre: 'calcul', points: chemin },
      ];
      return { egal: true, x: { min: -90, max: 90, pas: 40, nom: fr ? 'est (m)' : 'east (m)' }, y: { min: -60, max: 60, pas: 20, nom: fr ? 'nord (m)' : 'north (m)' }, series };
    },
    instant: (i) => {
      const k = Math.min(3, Math.floor(i / PAS));
      return fr ? `Côté ${COTES.fr[k]}. Total depuis le départ : ${signe(cumul[i]!)} m²/s.` : `The ${COTES.en[k]} side. Total since the start: ${signe(cumul[i]!)} m²/s.`;
    },
    bilan: fr
      ? `Côtés sud, est, nord, ouest : ${total.map(signe).join(' ; ')} m²/s. ${mesure === 'flux' ? 'Flux sortant' : 'Circulation'} : ${signe(s)} m²/s ; ${sens}. Divisé par l’aire, ${n(cote * cote, 0)} m² : ${n(s / cote ** 2, 3)} s⁻¹.`
      : `South, east, north, west sides: ${total.map(signe).join('; ')} m²/s. ${mesure === 'flux' ? 'Outward flux' : nom[0]!.toUpperCase() + nom.slice(1)}: ${signe(s)} m²/s; ${sens}. Divided by the area, ${n(cote * cote, 0)} m²: ${n(s / cote ** 2, 3)} s⁻¹.`,
  };
}

const couple = ([x, y]: readonly [number, number], l: Langue) => `(${nombre(x, l, 0)}${l === 'fr' ? ' ;' : ','} ${nombre(y, l, 0)})`;
const NOMS = [['centre', 'centre'], ['A', 'A'], ['B', 'B'], ['nord', 'north']] as const;
const reglages = (mesure: Mesure): Definition['reglages'] => ({
  champ: { nom: { fr: 'Vent', en: 'Wind' }, choix: VENTS[mesure].map(({ nom }, valeur) => ({ valeur, nom })), defaut: 0 },
  position: {
    nom: { fr: 'Centre de la boucle (est ; nord), en m', en: 'Centre of the loop (east, north), in m' },
    choix: POSITIONS.map((c, valeur) => ({ valeur, nom: { fr: `${NOMS[valeur]![0]} ${couple(c, 'fr')}`, en: `${NOMS[valeur]![1]} ${couple(c, 'en')}` } })),
    defaut: 1,
  },
  cote: { nom: { fr: 'Côté de la boucle', en: 'Side of the loop' }, choix: choix([20, 40], 'm'), defaut: 20 },
});

const definitions: Record<string, Definition> = {
  'boucle-et-flux': {
    titre: { fr: 'Déplace une boucle, compte l’air qui sort', en: 'Move a loop, count the air that leaves' },
    reglages: reglages('flux'),
    prediction: {
      question: {
        fr: 'Le vent part du centre en éventail : les flèches s’écartent, et le vent faiblit avec la distance r, comme 200/r m/s. Une boucle est posée en B, loin du centre. Quel est son flux sortant ?',
        en: 'The wind fans out from the centre: the arrows spread apart, and the wind weakens with the distance r, as 200/r m/s. A loop is placed at B, away from the centre. What is its outward flux?',
      },
      choix: [
        { fr: 'Positif : les flèches s’écartent', en: 'Positive: the arrows spread apart' },
        { fr: 'Nul : il sort autant d’air qu’il en entre', en: 'Zero: as much air leaves as enters' },
        { fr: 'Négatif : le vent faiblit en traversant', en: 'Negative: the wind weakens on its way through' },
      ],
      bonne: 1,
      essai: { champ: 2, position: 2 },
      consigne: { fr: 'Vérifie : choisis le vent en éventail et la position B, puis fais le tour.', en: 'Check it: choose the fanning wind and position B, then go all the way round.' },
      explication: {
        fr: 'Flux 0,0 m²/s. L’écartement des flèches ferait sortir de l’air, l’affaiblissement du vent en ferait rester. Avec 200/r, les deux effets se compensent exactement. Au centre, c’est différent : essaie.',
        en: 'Flux 0.0 m²/s. The spreading of the arrows would make air leave, the weakening of the wind would make air stay. With 200/r, the two effects cancel exactly. At the centre, things are different: try it.',
      },
    },
    calculer: (v, langue) => suivreLaBoucle('flux', v, langue),
  },
  'boucle-et-circulation': {
    titre: { fr: 'Fais le tour d’une boucle, avec ou contre le vent', en: 'Walk around a loop, with or against the wind' },
    reglages: reglages('circulation'),
    prediction: {
      question: {
        fr: 'Partout, le vent souffle tout droit vers l’est, mais plus fort au nord qu’au sud. Tu fais le tour d’une boucle posée au centre, dans le sens inverse des aiguilles d’une montre. Quelle est la circulation ?',
        en: 'Everywhere, the wind blows straight to the east, but stronger in the north than in the south. You walk anticlockwise around a loop placed at the centre. What is the circulation?',
      },
      choix: [
        { fr: 'Nulle : un vent tout droit ne tourne pas', en: 'Zero: a straight wind does not turn' },
        { fr: 'Positive', en: 'Positive' },
        { fr: 'Négative', en: 'Negative' },
      ],
      bonne: 2,
      essai: { champ: 1, position: 0 },
      consigne: { fr: 'Vérifie : choisis le vent plus fort vers le nord et la position du centre, puis fais le tour.', en: 'Check it: choose the wind that is stronger to the north and the centre position, then go all the way round.' },
      explication: {
        fr: 'Négative. Au sud, tu marches avec un vent faible. Au nord, tu reviens contre un vent plus fort. La perte dépasse le gain, alors qu’aucune flèche ne tourne.',
        en: 'Negative. In the south, you walk with a weak wind. In the north, you come back against a stronger one. The loss exceeds the gain, although no arrow turns.',
      },
    },
    calculer: (v, langue) => suivreLaBoucle('circulation', v, langue),
  },
};
export default definitions;
