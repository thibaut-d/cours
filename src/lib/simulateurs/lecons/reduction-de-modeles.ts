import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Mur simple, dans l’épaisseur : 6 cm d’isolant côté dehors, 14 cm de béton, un point par centimètre. */
export const POINTS = 21;
/** 48 h par pas de 10 min, en secondes (Euler implicite). */
export const DT = 600;
export const PAS = 288;
const D = 0.01;
const PIECE = 8; // W/(m²·K), échange côté pièce
const cases = Array.from({ length: POINTS - 1 }, (_, i) => (i < 6 ? { g: 0.04 / D, c: 4e4 * D } : { g: 1.6 / D, c: 2e6 * D }));
/** Chaleur stockée par point, en J/(m²·K). */
export const C = Array.from({ length: POINTS }, (_, i) => ((cases[i - 1]?.c ?? 0) + (cases[i]?.c ?? 0)) / 2);

type Matrice = number[][];
const produit = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
/** K · w, en W/m² : ce que chaque point cède à ses voisins, à la pièce et au dehors. */
export function ceder(w: number[], vent: number): number[] {
  const y = w.map(() => 0);
  cases.forEach(({ g }, i) => {
    const q = g * (w[i]! - w[i + 1]!);
    y[i]! += q;
    y[i + 1]! -= q;
  });
  y[0]! += vent * w[0]!;
  y[POINTS - 1]! += PIECE * w[POINTS - 1]!;
  return y;
}
/** Élimination de Gauss sans échange de lignes : les matrices, ici, sont symétriques et définies positives. */
function inverse(a: Matrice): Matrice {
  const n = a.length, m = a.map((l, i) => [...l, ...l.map((_, j) => (i === j ? 1 : 0))]);
  for (let k = 0; k < n; k++) {
    const p = m[k]![k]!;
    m[k] = m[k]!.map((v) => v / p);
    for (let i = 0; i < n; i++) {
      const f = m[i]![k]!;
      if (i !== k && f !== 0) m[i] = m[i]!.map((v, j) => v - f * m[k]![j]!);
    }
  }
  return m.map((l) => l.slice(n));
}

export type Scenario = { vent: number; dehors: number[]; chauffage: number[] };
const heures = Array.from({ length: PAS }, (_, k) => (k + 1) / 6);
const constant = (v: number) => heures.map(() => v);
const nuitNeuve = heures.map((t) => -15 - 5 * Math.cos((2 * Math.PI * (t - 5)) / 24));
/** Écarts à 20 °C. Photos : le dehors passe d’un coup à 10 °C, le chauffage ne bouge pas. */
export const PHOTOS: Scenario[] = [5, 12, 30].map((vent) => ({ vent, dehors: constant(-10), chauffage: constant(0) }));
export const CAS: Scenario[] = [
  PHOTOS[1]!,
  { vent: 20, dehors: nuitNeuve, chauffage: constant(0) },
  { vent: 20, dehors: nuitNeuve, chauffage: heures.map((t) => (t % 24 < 8 ? -4 : 0)) },
];
/** Calcul complet : à chaque pas, un système tridiagonal (algorithme de Thomas). Rend les écarts à 20 °C à chaque instant. */
export function complet({ vent, dehors, chauffage }: Scenario): number[][] {
  const g = cases.map((c) => c.g), n = POINTS;
  // Descente préparée une fois : pivots et rapports ne changent pas d’un pas à l’autre.
  const pivot: number[] = [], rapport: number[] = [];
  for (let i = 0; i < n; i++) {
    const diag = C[i]! / DT + (g[i - 1] ?? 0) + (g[i] ?? 0) + (i === 0 ? vent : 0) + (i === n - 1 ? PIECE : 0);
    pivot.push(diag - (i ? g[i - 1]! * rapport[i - 1]! : 0));
    rapport.push((g[i] ?? 0) / pivot[i]!);
  }
  let w = C.map(() => 0);
  const etats = [w];
  for (let k = 0; k < PAS; k++) {
    const y: number[] = [];
    for (let i = 0; i < n; i++) {
      const b = (C[i]! / DT) * w[i]! + (i === 0 ? vent * dehors[k]! : 0) + (i === n - 1 ? PIECE * chauffage[k]! : 0);
      y.push((b + (i ? g[i - 1]! * y[i - 1]! : 0)) / pivot[i]!);
    }
    for (let i = n - 2; i >= 0; i--) y[i]! += rapport[i]! * y[i + 1]!;
    etats.push((w = y));
  }
  return etats;
}
/** Avance dans la base `V` (une ligne par mode) : le modèle réduit. Rend ses coordonnées à chaque instant. */
export function avancer(V: Matrice, { vent, dehors, chauffage }: Scenario): number[][] {
  const KV = V.map((v) => ceder(v, vent));
  const M = V.map((a) => V.map((b) => a.reduce((s, v, i) => s + (v * C[i]! * b[i]!) / DT, 0)));
  const P = inverse(M.map((l, i) => l.map((v, j) => v + produit(V[i]!, KV[j]!))));
  const etats = [V.map(() => 0)];
  for (let k = 0; k < PAS; k++) {
    const a = etats[k]!;
    const b = V.map((v, i) => produit(M[i]!, a) + vent * dehors[k]! * v[0]! + PIECE * chauffage[k]! * v[POINTS - 1]!);
    etats.push(P.map((l) => produit(l, b)));
  }
  return etats;
}
/** Vecteurs propres d’une matrice symétrique, par rotations de Jacobi, de la plus grande valeur propre à la plus petite. */
function propres(s: Matrice): Matrice {
  const n = s.length, a: Matrice = s.map((l) => [...l]), v: Matrice = s.map((l, i) => l.map((_, j) => (i === j ? 1 : 0)));
  const minuscule = 1e-17 * s.reduce((t, l, i) => t + l[i]!, 0);
  for (let tour = 0; tour < 8; tour++) {
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p]![q]!) < minuscule) continue;
      const th = (a[q]![q]! - a[p]![p]!) / (2 * a[p]![q]!);
      const t = (th < 0 ? -1 : 1) / (Math.abs(th) + Math.hypot(th, 1)), c = 1 / Math.hypot(t, 1), d = t * c;
      for (let k = 0; k < n; k++) {
        const [x, y] = [a[k]![p]!, a[k]![q]!];
        a[k]![p] = c * x - d * y;
        a[k]![q] = d * x + c * y;
      }
      for (let k = 0; k < n; k++) {
        const [x, y] = [a[p]![k]!, a[q]![k]!];
        a[p]![k] = c * x - d * y;
        a[q]![k] = d * x + c * y;
        const [z, w] = [v[p]![k]!, v[q]![k]!];
        v[p]![k] = c * z - d * w;
        v[q]![k] = d * z + c * w;
      }
    }
  }
  return v.map((l, i) => ({ l, i })).sort((x, y) => a[y.i]![y.i]! - a[x.i]![x.i]!).map(({ l }) => l);
}
/** Modes POD, un par ligne : V · C · Vᵀ = I. */
export function modes(): Matrice {
  const s = C.map(() => C.map(() => 0));
  for (const photo of PHOTOS) for (const w of complet(photo)) for (let i = 0; i < POINTS; i++) {
    const l = s[i]!, v = w[i]!;
    for (let j = 0; j <= i; j++) l[j]! += v * w[j]!;
  }
  const q = C.map(Math.sqrt);
  const poids = s.map((l, i) => l.map((_, j) => q[i]! * q[j]! * s[Math.max(i, j)]![Math.min(i, j)]!));
  return propres(poids).map((l) => l.map((v, i) => v / q[i]!));
}
let memoire: Matrice | undefined;
/** Température de la face côté pièce, en °C, à chaque instant : calcul complet, puis réduit à `r` modes. */
export function face(r: number, cas: Scenario): { complet: number[]; reduit: number[] } {
  memoire ??= modes();
  const V = memoire.slice(0, r);
  return {
    complet: complet(cas).map((w) => 20 + w[POINTS - 1]!),
    reduit: avancer(V, cas).map((a) => 20 + a.reduce((s, v, i) => s + v * V[i]![POINTS - 1]!, 0)),
  };
}
export const ecart = ({ complet, reduit }: { complet: number[]; reduit: number[] }) => Math.max(...complet.map((v, k) => Math.abs(v - reduit[k]!)));

const NOMS = [
  { fr: 'une nuit photographiée', en: 'a night in the snapshots' },
  { fr: 'une nuit neuve, autre vent', en: 'a new night, other wind' },
  { fr: 'la même, chauffage baissé', en: 'the same, heating turned down' },
];

function calculer(r: number, c: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = face(r, CAS[c]!), e = ecart(f);
  const points = (y: number[]) => y.flatMap((v, k) => (k % 3 ? [] : [{ x: k / 6, y: v }]));
  const T = (v: number) => `${nombre(v, langue, 1)} °C`;
  const nom = NOMS[c]![langue], m = `${r} mode${r > 1 ? 's' : ''}`;
  const lu = e < 0.0005 ? (fr ? 'moins de 0,001 °C' : 'less than 0.001 °C') : `${nombre(e, langue, 3)} °C`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 48, pas: 12, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 14, max: 21, pas: 1, nom: fr ? 'face côté pièce (°C)' : 'room-side face (°C)' },
      series: [
        { nom: fr ? 'calcul complet' : 'full model', genre: 'second', points: points(f.complet) },
        { nom: fr ? `réduit, ${m}` : `reduced, ${m}`, genre: 'calcul', points: points(f.reduit) },
      ],
    }),
    instant: () => (fr ? `Cas : ${nom}. Modèle réduit à ${m}.` : `Case: ${nom}. Reduced model with ${m}.`),
    bilan: fr
      ? `En 48 h, la face descend à ${T(Math.min(...f.complet))} dans le calcul complet, à ${T(Math.min(...f.reduit))} dans le réduit. Plus grand écart entre les deux courbes : ${lu}.`
      : `Over 48 h, the face drops to ${T(Math.min(...f.complet))} in the full model and to ${T(Math.min(...f.reduit))} in the reduced one. Largest gap between the two curves: ${lu}.`,
  };
}

const definitions: Record<string, Definition> = {
  'modes-hors-des-cliches': {
    titre: { fr: 'Ajouter des modes suffit-il ?', en: 'Is adding modes enough?' },
    reglages: {
      modes: { nom: { fr: 'Nombre de modes', en: 'Number of modes' }, choix: [1, 2, 3, 4, 6].map((valeur) => ({ valeur, nom: { fr: String(valeur), en: String(valeur) } })), defaut: 2 },
      cas: { nom: { fr: 'Cas jugé', en: 'Case tested' }, choix: NOMS.map((nom, valeur) => ({ valeur, nom })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Sur une nuit neuve, l’écart est de 0,100 °C avec 2 modes, et de moins de 0,001 °C avec 6. On baisse maintenant le chauffage la nuit, ce que les clichés n’ont jamais montré. Avec 2 modes, l’écart est de 0,865 °C. Et avec 6 ?',
        en: 'On a new night, the gap is 0.100 °C with 2 modes, and less than 0.001 °C with 6. Now the heating is turned down at night, which no snapshot ever showed. With 2 modes, the gap is 0.865 °C. And with 6?',
      },
      choix: [
        { fr: 'Moins de 0,01 °C', en: 'Less than 0.01 °C' },
        { fr: 'Environ 0,3 °C', en: 'About 0.3 °C' },
        { fr: 'Plus de 1 °C', en: 'More than 1 °C' },
      ],
      bonne: 1,
      essai: { modes: 6, cas: 2 },
      consigne: { fr: 'Vérifie : choisis 6 modes et « la même, chauffage baissé ».', en: 'Check it: choose 6 modes and “the same, heating turned down”.' },
      explication: {
        fr: 'Il reste 0,275 °C. Dans les clichés, le froid vient toujours du dehors. Les modes suivants affinent ce mouvement-là. Un froid qui part de la pièce a une autre forme : ils ne la décrivent que par hasard, un peu mieux à chaque mode. Compare avec la nuit neuve, au même nombre de modes.',
        en: '0.275 °C is left. In the snapshots, the cold always comes from outdoors. The later modes refine that movement. Cold that starts from the room has another shape: they describe it only by accident, a little better with each mode. Compare with the new night, at the same number of modes.',
      },
    },
    calculer: (v, langue) => calculer(v['modes']!, v['cas']!, langue),
  },
};
export default definitions;
