import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Une pièce de 32 mm : a, b, rayon en mm, puis signe. La dernière ligne est la bulle. Image de 40 × 40 pixels et 40 cases de 1 mm. */
export const PIECE = [[0, 0, 16, 1], [-4, 3, 5, -1], [7, -8, 2, -1], [8, 6, 2, -1], [2.5, -2.7, 1, -1]] as const;
const BULLE: Point = { x: 2.5, y: -2.7 };
export const METAL = 0.046; // atténuation de l’aluminium, par mm
export const NOMBRES = [6, 12, 24, 48], PHOTONS = [8, 16, 24]; // angles ; milliers de photons par case, en tout
/** Bulles vues sur 200 et seuil du creux (% du métal), calculés d’avance par code/plan.py. */
export const PLAN: Record<number, Record<number, { vues: number; seuil: number }>> = {
  6: { 8: { vues: 45, seuil: 41.8 }, 16: { vues: 67, seuil: 37.2 }, 24: { vues: 84, seuil: 34.8 } },
  12: { 8: { vues: 159, seuil: 24.5 }, 16: { vues: 197, seuil: 19.2 }, 24: { vues: 200, seuil: 16.9 } },
  24: { 8: { vues: 167, seuil: 23.5 }, 16: { vues: 198, seuil: 17.6 }, 24: { vues: 200, seuil: 15.2 } },
  48: { 8: { vues: 171, seuil: 23.3 }, 16: { vues: 200, seuil: 17.9 }, 24: { vues: 200, seuil: 15.1 } },
};
const n = 40;
/** Pixels à 18 mm du centre ou moins : rang, a, b. */
const ROND = Array.from({ length: n * n }, (_, p) => [p, (p % n) - 19.5, 19.5 - Math.floor(p / n)] as const).filter(([, a, b]) => a * a + b * b <= 324);

/** Hasard à graine fixe : mulberry32, puis Box-Muller. Le même dans scripts/simulation/projet-tomographie.py. */
function hasard(graine: number) {
  let s = graine;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

/** Poids de la rampe adoucie : la rampe, multipliée par une cloche nulle à 80 % de la plus haute fréquence. */
let poids: number[] | undefined;
function noyau(): number[] {
  if (poids) return poids;
  const m = 4 * n, bord = (i: number) => Math.min(i, m - i);
  const h = Array.from({ length: m }, (_, i) => { const k = bord(i); return k === 0 ? 1 / 4 : k % 2 ? -1 / (Math.PI * k) ** 2 : 0; });
  const tour = Array.from({ length: m }, (_, i) => Math.cos((2 * Math.PI * i) / m));
  const H = h.map((_, j) => { const f = bord(j) / m / 0.4; return f < 1 ? h.reduce((s, v, i) => s + v * tour[(i * j) % m]!, 0) * (0.5 + 0.5 * Math.cos(Math.PI * f)) : 0; });
  return (poids = Array.from({ length: n }, (_, i) => H.reduce((s, v, j) => s + v * tour[(i * j) % m]!, 0) / m));
}

/** Ombre de la pièce, case par case, sous `angles` angles, avec `milliers` de photons par case en tout : exacte, puis mesurée. */
export function mesurer(angles: number, milliers: number) {
  const g = hasard(2026), I0 = (1000 * milliers) / angles;
  return Array.from({ length: angles }, (_, k) => {
    const phi = (k * Math.PI) / angles, [co, si] = [Math.cos(phi), Math.sin(phi)];
    return Array.from({ length: n }, (_, c) => {
      let part = 0;
      for (let q = 0; q < 5; q++) {
        const s = (5 * c + q - 99.5) / 5;
        part += Math.exp(-METAL * PIECE.reduce((t, [a, b, r, v]) => t + v * 2 * Math.sqrt(Math.max(r * r - (s - a * co - b * si) ** 2, 0)), 0)) / 5;
      }
      return { vrai: -Math.log(part), y: -Math.log(Math.max(I0 * part + Math.sqrt(I0 * part) * g(), 1) / I0) };
    });
  });
}
/** Image filtrée de ces mesures ; `panne` peut abîmer la mesure de la case c. */
export function image(angles: number, milliers: number, panne = (y: number, _c: number) => y): number[] {
  const h = noyau(), X = new Array<number>(n * n).fill(0), mesures = mesurer(angles, milliers);
  for (let k = 0; k < angles; k++) {
    const phi = (k * Math.PI) / angles, [co, si] = [Math.cos(phi), Math.sin(phi)], y = mesures[k]!.map((m, c) => panne(m.y, c));
    const q = y.map((_, i) => y.reduce((s, v, j) => s + v * h[Math.abs(i - j)]!, 0));
    for (const [p, u, v] of ROND) {
      const s = Math.round((u * co + v * si + 19.5) * 1e9) / 1e9, f = Math.floor(s);
      X[p] = X[p]! + ((1 - s + f) * q[f]! + (s - f) * q[f + 1]!) * (Math.PI / angles);
    }
  }
  return X;
}
const marge = (a: number, b: number) => Math.min(16 - Math.hypot(a, b), ...PIECE.slice(1, 4).map(([p, q, r]) => Math.hypot(a - p, b - q) - r));
/** Creux de chaque groupe de 2 × 2 pixels de la zone contrôlée, à 3 mm ou plus des bords, en % du métal. */
export function creux(X: number[]): (Point & { v: number })[] {
  const sortie = [];
  for (let b = 19; b >= -19; b--) for (let a = -19; a <= 19; a++) {
    if (marge(a, b) < 3 - 1e-9) continue;
    const p = (19 - b) * n + a + 19;
    sortie.push({ x: a, y: b, v: 100 * (1 - (X[p]! + X[p + 1]! + X[p + n]! + X[p + n + 1]!) / 4 / METAL) });
  }
  return sortie;
}
export function lire(angles: number, milliers: number) {
  const c = creux(image(angles, milliers)), { seuil, vues } = PLAN[angles]![milliers]!;
  const pire = c.reduce((m, q) => (q.v > m.v ? q : m));
  return { c, seuil, vues, pire, alertes: c.filter((q) => q.v > seuil), surBulle: Math.hypot(pire.x - BULLE.x, pire.y - BULLE.y) <= 2 };
}
const rond = (a: number, b: number, r: number): Point[] => Array.from({ length: 49 }, (_, i) => ({ x: a + r * Math.cos((i * Math.PI) / 24), y: b + r * Math.sin((i * Math.PI) / 24) }));
const carre = ({ x, y }: Point): Point[] => [{ x: x - 1, y: y - 1 }, { x: x + 1, y: y - 1 }, { x: x + 1, y: y + 1 }, { x: x - 1, y: y + 1 }];

function calculer(angles: number, milliers: number, langue: Langue): Resultat {
  const fr = langue === 'fr', d = (v: number, c = 1) => nombre(v, langue, c), e = lire(angles, milliers);
  const series: Serie[] = [
    ...e.alertes.map((q, i): Serie => ({ nom: i ? '' : fr ? 'alerte : creux au-delà du seuil' : 'alarm: dip above the threshold', genre: 'aire', points: carre(q) })),
    ...PIECE.slice(0, 4).map(([a, b, r], i): Serie => ({ nom: i ? '' : fr ? 'bords de la pièce' : 'edges of the part', genre: 'second', points: rond(a, b, r) })),
    { nom: fr ? 'creux plus grand que la moitié du seuil' : 'dip above half the threshold', genre: 'points', points: e.c.filter((q) => q.v > e.seuil / 2) },
    { nom: fr ? 'la vraie bulle, en tirets' : 'the true bubble, dashed', genre: 'reference', points: rond(BULLE.x, BULLE.y, 1.8) },
  ];
  const verdict = e.alertes.length === 0
    ? fr ? 'Aucune alerte : la bulle de cette pièce est manquée.' : 'No alarm: the bubble in this part is missed.'
    : e.surBulle
      ? fr ? 'Alerte, au bon endroit : la bulle de cette pièce est vue.' : 'Alarm, in the right place: the bubble in this part is found.'
      : fr ? 'Alerte, mais le plus grand creux est loin de la bulle.' : 'Alarm, but the largest dip is far from the bubble.';
  return {
    images: 1,
    dessin: () => ({ egal: true, x: { min: -18, max: 18, pas: 10, nom: 'mm' }, y: { min: -18, max: 18, pas: 10, nom: 'mm', debut: -10 }, series }),
    instant: () => fr
      ? `${angles} angles, ${d(milliers * 1000, 0)} photons par case en tout, donc ${d((1000 * milliers) / angles, 0)} par angle. Plus grand creux : ${d(e.pire.v)} % du métal ; seuil : ${d(e.seuil)} %. ${verdict}`
      : `${angles} angles, ${d(milliers * 1000, 0)} photons per cell in all, so ${d((1000 * milliers) / angles, 0)} per angle. Largest dip: ${d(e.pire.v)}% of the metal; threshold: ${d(e.seuil)}%. ${verdict}`,
    bilan: fr
      ? `Une pièce ne prouve rien. Sur 200 autres pièces à bulle, calculées d’avance avec ces réglages, ${e.vues} bulles sont vues, soit ${d(e.vues / 2, 0)} %.`
      : `One part proves nothing. Out of 200 other parts with a bubble, calculated beforehand with these settings, ${e.vues} bubbles are found, or ${d(e.vues / 2, 0)}%.`,
  };
}

const definitions: Record<string, Definition> = {
  'images-ou-photons': {
    titre: { fr: 'Plus de vues, ou plus de photons ?', en: 'More views, or more photons?' },
    reglages: {
      n: { nom: { fr: 'Nombre d’angles', en: 'Number of angles' }, choix: choix(NOMBRES, ''), defaut: 12 },
      p: { nom: { fr: 'Photons par case, en tout', en: 'Photons per cell, in all' }, choix: PHOTONS.map((v) => ({ valeur: v, nom: { fr: `${v} 000`, en: `${v},000` } })), defaut: 8 },
    },
    prediction: {
      question: {
        fr: 'Avec 12 angles et 8 000 photons par case en tout, 159 bulles sur 200 sont vues. On passe à 48 angles, en partageant les mêmes 8 000 photons. Combien de bulles voit-on ?',
        en: 'With 12 angles and 8,000 photons per cell in all, 159 bubbles out of 200 are found. We move to 48 angles, sharing the same 8,000 photons. How many bubbles are found?',
      },
      choix: [
        { fr: 'Presque toutes : plus de 195', en: 'Nearly all of them: more than 195' },
        { fr: 'Un peu plus : entre 160 et 180', en: 'A few more: between 160 and 180' },
        { fr: 'Bien moins : chaque image est trop bruitée', en: 'Far fewer: each image is too noisy' },
      ],
      bonne: 1,
      essai: { n: 48, p: 8 },
      consigne: { fr: 'Vérifie : garde 8 000 photons et choisis 48 angles.', en: 'Check it: keep 8,000 photons and choose 48 angles.' },
      explication: {
        fr: 'On passe de 159 à 171 bulles vues sur 200, avec quatre fois plus de vues. Cet écart seul pourrait venir du hasard. Un calcul à part, sur 1 000 bulles et dix seuils, le confirme : 69 % à 12 angles, 76 % à 48. Chaque vue est plus bruitée, mais il y en a plus : le bruit final dépend surtout du total de photons. Reviens à 12 angles et double ce total, à 16 000 : 197 bulles sont vues. Essaie aussi 6 angles : là, même 24 000 photons ne suffisent pas, avec 84 bulles vues.',
        en: 'We go from 159 to 171 bubbles found out of 200, with four times as many views. This gap alone could be due to chance. A separate calculation, on 1,000 bubbles and ten thresholds, confirms it: 69% at 12 angles, 76% at 48. Each view is noisier, but there are more of them: the final noise depends mostly on the total number of photons. Go back to 12 angles and double that total, to 16,000: 197 bubbles are found. Try 6 angles too: there, even 24,000 photons are not enough, with 84 bubbles found.',
      },
    },
    calculer: (v, langue) => calculer(v['n']!, v['p']!, langue),
  },
};
export default definitions;
