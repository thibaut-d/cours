import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import type { Definition, Resultat } from '../types.ts';

export const EPS0 = 8.8541878188e-12; // F/m, CODATA 2022
export const MU0 = 1.25663706127e-6; // N/A², CODATA 2022
export const C = 1 / Math.sqrt(EPS0 * MU0);
/** Charge ponctuelle : q en C, position en m. */
export type Charge = { q: number; x: number; y: number };

/** Champ d’une charge ponctuelle dans le vide, en V/m ; non défini sur la charge. */
export function champ({ q, x, y }: Charge, X: number, Y: number): [number, number] {
  const [dx, dy] = [X - x, Y - y];
  const k = q / (4 * Math.PI * EPS0 * Math.hypot(dx, dy) ** 3);
  return [k * dx, k * dy];
}
export function total(charges: Charge[], X: number, Y: number): [number, number] {
  let [a, b] = [0, 0];
  for (const c of charges) {
    const [u, v] = champ(c, X, Y);
    a += u;
    b += v;
  }
  return [a, b];
}

/**
 * Schéma de Yee à une dimension, bouts métalliques (E = 0). E aux nœuds (V/m), B entre deux nœuds (T).
 * `source(t)` : courant d’une nappe au nœud `ou`, en A/m.
 */
export function yee(E: number[], B: number[], dx: number, dt: number, pas: number, source?: (t: number) => number, ou = 0): void {
  for (let n = 0; n < pas; n++) {
    for (let i = 0; i < B.length; i++) B[i]! -= (dt / dx) * (E[i + 1]! - E[i]!);
    for (let i = 1; i < E.length - 1; i++) E[i]! -= (dt / (EPS0 * MU0 * dx)) * (B[i]! - B[i - 1]!);
    if (source) E[ou]! -= (dt / (EPS0 * dx)) * source((n + 0.5) * dt);
  }
}
/** Bosse de largeur `w` (m), sommet en `x0`, qui part vers la droite. */
export function bosse(n: number, dx: number, dt: number, x0: number, w: number): { E: number[]; B: number[] } {
  const f = (s: number) => Math.exp(-(((s - x0) / w) ** 2));
  return { E: Array.from({ length: n }, (_, i) => f(i * dx)), B: Array.from({ length: n - 1 }, (_, i) => f((i + 0.5) * dx + (C * dt) / 2) / C) };
}

const p = (x: number, y: number): Point => ({ x, y });
/** Signes de la charge de gauche et de celle de droite, 1 nC chacune. */
export const SIGNES = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
/** Points P proposés, en cm depuis le milieu des deux charges. */
export const POINTS = [[0, 0], [0, 4], [6, 4], [6, 0]] as const;

/** Entier écrit dans la langue, sans `toLocaleString` (lent au premier appel). */
export const entier = (v: number, langue: Langue) => {
  const n = Math.round(v);
  return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, langue === 'fr' ? '\u202f' : ',');
};

/** Flèche dessinée comme une ligne brisée, du point (x ; y) selon (a ; b). */
function fleche(x: number, y: number, a: number, b: number): Point[] {
  const [X, Y, l] = [x + a, y + b, Math.hypot(a, b)];
  if (l < 0.05) return [];
  const [u, v, t] = [a / l, b / l, Math.min(0.7, l / 2)];
  return [p(x, y), p(X, Y), p(X - t * (u + 0.5 * v), Y - t * (v - 0.5 * u)), p(X, Y), p(X - t * (u - 0.5 * v), Y - t * (v + 0.5 * u))];
}
const disque = (x: number, y: number, r: number) => Array.from({ length: 24 }, (_, i) => p(x + r * Math.cos((i * Math.PI) / 12), y + r * Math.sin((i * Math.PI) / 12)));

function direction(a: number, b: number, fr: boolean): string {
  const petit = 1e-6 * Math.hypot(a, b);
  const h = Math.abs(a) <= petit ? '' : a > 0 ? (fr ? 'la droite' : 'right') : fr ? 'la gauche' : 'left';
  const v = Math.abs(b) <= petit ? '' : b > 0 ? (fr ? 'le haut' : 'up') : fr ? 'le bas' : 'down';
  if (h && v) {
    const angle = entier((Math.atan2(Math.abs(b), Math.abs(a)) * 180) / Math.PI, fr ? 'fr' : 'en');
    return fr ? `vers ${h} et vers ${v}, à ${angle}° de l’horizontale` : `${v} and to the ${h}, ${angle}° from the horizontal`;
  }
  return fr ? `vers ${h || v}` : v || `to the ${h}`;
}

function deuxCharges(val: Record<string, number>, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [sg, sd] = SIGNES[val['signes']!]!;
  const [X, Y] = POINTS[val['point']!]!;
  const d = val['ecart']! / 2;
  const charges: Charge[] = [{ q: sg * 1e-9, x: -d / 100, y: 0 }, { q: sd * 1e-9, x: d / 100, y: 0 }];
  const sur = charges.findIndex((c) => Math.hypot(X - 100 * c.x, Y) < 1e-9);
  const n = (v: number) => entier(v, langue);
  const couple = ([a, b]: readonly [number, number]) => `(${n(a)}${fr ? ' ;' : ','} ${n(b)})`;

  const autour: Point[] = [];
  for (let x = -10; x <= 10; x += 2) for (let y = -6; y <= 6; y += 2) {
    if (Math.hypot(x - X, y - Y) < 1 || charges.some((c) => Math.hypot(x - 100 * c.x, y) < 1.2)) continue;
    const [a, b] = total(charges, x / 100, y / 100);
    const l = Math.hypot(a, b);
    if (l > 1e-6) autour.push(p(x - (0.7 * a) / l, y - (0.7 * b) / l), p(x + (0.7 * a) / l, y + (0.7 * b) / l));
  }
  const series: Serie[] = [
    { nom: fr ? 'direction du champ autour' : 'direction of the field around', genre: 'fleches', points: autour },
    ...charges.map((c, i): Serie => ({ nom: i ? '' : fr ? 'charges' : 'charges', genre: 'aire', points: disque(100 * c.x, 0, 0.75) })),
    ...charges.map(({ q, x }): Serie => ({ nom: '', genre: 'second', points: [p(100 * x - 0.45, 0), p(100 * x + 0.45, 0), ...(q > 0 ? [p(100 * x, 0), p(100 * x, 0.45), p(100 * x, -0.45)] : [])] })),
    { nom: fr ? 'point P' : 'point P', genre: 'points', points: [p(X, Y)] },
  ];
  let bilan: string;
  if (sur >= 0) {
    const cote = fr ? ['gauche', 'droite'][sur]! : ['left', 'right'][sur]!;
    bilan = fr
      ? `P est sur la charge de ${cote}. À distance nulle, la formule divise par zéro : le champ n’y est pas défini.`
      : `P is on the ${cote} charge. At zero distance, the formula divides by zero: the field is not defined there.`;
  } else {
    const [g, h] = charges.map((c) => champ(c, X / 100, Y / 100)) as [[number, number], [number, number]];
    const s: [number, number] = [g[0] + h[0], g[1] + h[1]];
    const norme = Math.hypot(...s);
    const plus = Math.max(Math.hypot(...g), Math.hypot(...h), norme);
    const k = 3 / plus;
    const nul = norme < 1e-9 * plus;
    for (const [i, c] of [g, h].entries()) series.push({ nom: i ? '' : fr ? 'part de chaque charge, en P' : 'share of each charge, at P', genre: 'reference', points: fleche(X, Y, k * c[0], k * c[1]) });
    series.push({ nom: fr ? 'champ total en P' : 'total field at P', genre: 'second', points: nul ? [] : fleche(X, Y, k * s[0], k * s[1]) });
    bilan = fr
      ? `En P, chaque nombre arrondi au V/m (vers la droite ; vers le haut). Charge de gauche : ${couple(g)}. Charge de droite : ${couple(h)}. Somme : ${nul ? '(0 ; 0). Le champ est nul en ce point.' : `${couple(s)}, soit ${n(norme)} V/m ${direction(...s, fr)}.`}`
      : `At P, each number rounded to the nearest V/m (rightwards, upwards). Left charge: ${couple(g)}. Right charge: ${couple(h)}. Sum: ${nul ? '(0, 0). The field is zero at this point.' : `${couple(s)}, that is ${n(norme)} V/m ${direction(...s, fr)}.`}`;
  }
  return {
    images: 1,
    dessin: () => ({ egal: true, x: { min: -11, max: 11, pas: 4, nom: 'x (cm)' }, y: { min: -7, max: 7, pas: 2, debut: -6, nom: 'y (cm)' }, series }),
    instant: () => (fr
      ? `Charges de ${sg > 0 ? '+' : '−'}1 et ${sd > 0 ? '+' : '−'}1 nC, à ${2 * d} cm l’une de l’autre. P en (${X} ; ${Y}).`
      : `Charges of ${sg > 0 ? '+' : '−'}1 and ${sd > 0 ? '+' : '−'}1 nC, ${2 * d} cm apart. P at (${X}, ${Y}).`),
    bilan,
  };
}

const signe = (q: number) => (q > 0 ? '+1' : '−1');
const NOMS_POINTS = [['au milieu', 'in the middle'], ['au-dessus du milieu', 'above the middle'], ['en haut à droite', 'top right'], ['à droite', 'on the right']] as const;
const definitions: Record<string, Definition> = {
  'champ-de-deux-charges': {
    titre: { fr: 'Place deux charges, lis le champ en P', en: 'Place two charges, read the field at P' },
    reglages: {
      signes: { nom: { fr: 'Charges (gauche et droite), en nC', en: 'Charges (left and right), in nC' }, choix: SIGNES.map(([a, b], valeur) => ({ valeur, nom: { fr: `${signe(a)} et ${signe(b)}`, en: `${signe(a)} and ${signe(b)}` } })), defaut: 0 },
      ecart: { nom: { fr: 'Distance entre les charges', en: 'Distance between the charges' }, choix: [6, 8, 12].map((valeur) => ({ valeur, nom: { fr: `${valeur} cm`, en: `${valeur} cm` } })), defaut: 6 },
      point: { nom: { fr: 'Point P (x ; y), en cm', en: 'Point P (x, y), in cm' }, choix: POINTS.map(([x, y], valeur) => ({ valeur, nom: { fr: `${NOMS_POINTS[valeur]![0]} (${x} ; ${y})`, en: `${NOMS_POINTS[valeur]![1]} (${x}, ${y})` } })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'À gauche, +1 nC. À droite, −1 nC. P est au-dessus du milieu, à la même distance des deux charges. Où pointe le champ en P ?',
        en: 'On the left, +1 nC. On the right, −1 nC. P is above the middle, at the same distance from both charges. Where does the field at P point?',
      },
      choix: [
        { fr: 'Nulle part : les deux charges se compensent', en: 'Nowhere: the two charges cancel out' },
        { fr: 'Vers le haut, loin des deux charges', en: 'Up, away from both charges' },
        { fr: 'Vers la droite, à l’horizontale', en: 'To the right, horizontally' },
      ],
      bonne: 2,
      essai: { signes: 1, ecart: 6, point: 1 },
      consigne: { fr: 'Vérifie : garde 6 cm et le point P au-dessus du milieu, puis choisis les charges +1 et −1.', en: 'Check it: keep 6 cm and the point P above the middle, then choose the charges +1 and −1.' },
      explication: {
        fr: 'Vers la droite. La charge + repousse, la charge − attire. Leurs parts vers le haut, 2 876 et −2 876 V/m, s’annulent. Leurs parts vers la droite, 2 157 V/m chacune, s’ajoutent : 4 314 V/m.',
        en: 'To the right. The + charge repels, the − charge attracts. Their upward shares, 2,876 and −2,876 V/m, cancel. Their rightward shares, 2,157 V/m each, add up: 4,314 V/m.',
      },
    },
    calculer: deuxCharges,
  },
};
export default definitions;
