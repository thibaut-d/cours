import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Position x en m, vitesse v en m/s ; dans les calculs, q = 10 x, pour que les deux aient la même taille. */
export const H = 0.02;
export const FENETRE = 6;
export const TERMES = ['1', 'x', 'v', 'x²', 'x·v', 'v²', 'x³', 'x²·v', 'x·v²', 'v³'];
/** Degré de chaque terme en x : un coefficient en q devient un coefficient en x par un facteur 10 par degré. */
export const DEGRES = [0, 1, 0, 2, 1, 0, 3, 2, 1, 0];
export const VRAIS = [1, 2, 6];
/** Loi inventée : 100 N/m, 2 kg/s et 1 000 N/m³, pour 1 kg. Coefficients de l’accélération, en q et v. */
export const LOI = [0, -10, -2, 0, 0, 0, -1, 0, 0, 0];
export const biblio = (q: number, v: number) => [1, q, v, q * q, q * v, v * v, q ** 3, q * q * v, q * v * v, v ** 3];

/** Bruit réduit des trois lâchers (10, 15 et 20 cm), tiré une fois : np.random.default_rng(2026).normal(size=(3, 101)). */
// prettier-ignore
export const BRUIT: number[][] = [
  [-0.79, 0.24, -1.9, 1.4, 0.64, -0.29, -0.31, 0.3, -0.27, -0.23, 0.72, 0.51, -0.06, -0.09, 0.16, -0.61, -0.4, 0.55, -0.13, -1.37, -0.48, 0.66, -0.23, -0.15, 0.64, 1.82, -0.71, 1.35, -1.23, 0.17, -1.17, 1.35, 0.83, 1.14, -0.89, 0.68, -0.52, -0.46, 0.51, 0.88, 0.2, -0.63, -0.83, 1.44, 0.59, 0.72, 2.18, -0.82, 2.56, 3.15, 1.62, 0.83, -0.66, 0.99, -0.44, -0.02, -0.29, 0.28, 1.29, -0.56, -0.99, -1, -0.97, -1.43, -0.91, 1.29, -0.59, 0.26, -1.22, 0.17, -1.74, -0.7, 2.25, -0.58, 1.12, 0.46, -0.15, -0.65, 1.29, -0.18, 1.53, -0.72, 0.06, 0.47, 0.37, -1.23, -0.66, -0.2, -0.85, 0.68, 0.59, -1.96, -1.81, -1.28, 0.12, 2.03, -0.38, 0.25, -1.06, -1.05, -1.96],
  [-0.03, 0.95, -0.36, 1.4, 0.2, -0.04, 0.52, 0.49, 1.15, -0.8, -2.29, 0.11, -0.61, -0.03, 1.66, -1.1, 0.76, 0.95, 0.46, 1.12, -0.46, -0.68, 1.04, 0.72, 1.39, 0.21, 1.62, -0.28, -1.06, -2.04, -1.1, 0.82, -1.46, -0.45, 2.11, 0.85, 1.79, -0.99, -2.46, 1.52, -1.42, 0.09, 0.22, -0.95, 1.55, 1.55, 0.55, -0.03, 0.19, -1.1, -0.24, -0.1, -0.85, 0.85, -1.43, -0.45, -2.25, 0.5, 0.74, 0.62, 2.92, 0.94, -0.94, 2.66, -0.92, 0.79, 0.74, -0.88, 1.4, 0.35, 0.57, -0.68, 1.3, -0.86, -1.78, 1.43, -0.43, 0.04, 1.92, 1.14, 0.63, 1.07, -0.73, 0.75, 1.11, 0.76, -0.2, -3.75, 0.56, 0.11, -0.37, 0.78, 0.27, 0.2, -1.48, -1.46, 0.37, 0.08, 0.14, 0.17, 0.41],
  [0.04, 0.16, 0.26, 0.93, -0.51, 0.79, 0.64, 0.11, -0.48, 0.37, 0.86, -1.07, 0.06, 0.06, -0.66, -0.62, -1.55, -1.1, -1.54, -0.62, -0.56, -0.54, 0.37, -0.19, -0.73, -0.72, -1.13, -0.2, -0.21, 1.62, 1.53, 1.48, 2.08, -1.22, 0.67, 0.76, 0.48, 2.13, 2.54, 0.98, 0.65, -1.12, -1.12, 0.7, -0.08, -1.33, -0.12, 0.36, 0.94, -0.11, -0.27, 0.01, 0.17, -1.16, 0.83, 2.19, 0.81, -1.45, 0.09, -1.77, -1.83, 0.66, 0.08, -0.69, -2.09, -1.27, 0.16, 0.03, 0.69, 1.52, -0.34, 0.47, -0.14, -0.5, -0.24, 0.96, -1.03, 1.14, 1.48, 0.04, 0.25, -1.41, 2.36, 0.98, 0.17, 0.06, 0.45, -0.65, 0.28, -0.92, 0.5, -0.68, 0.9, -0.12, 0.27, 2.96, 0.8, 0.27, 0.04, -1.04, 1.08],
];

/** Positions q et vitesses v, une toutes les H secondes, avec `fin` pas de RK4 par intervalle. */
export function suivre(loi: readonly number[], q: number, v: number, n: number, fin = 2): [number, number][] {
  const acc = (a: number, b: number) => biblio(a, b).reduce((s, t, j) => s + t * loi[j]!, 0);
  const sortie: [number, number][] = [[q, v]];
  const p = H / fin;
  for (let k = 1; k <= n * fin; k++) {
    const a = [10 * v, acc(q, v)] as const;
    const b = [10 * (v + (p / 2) * a[1]), acc(q + (p / 2) * a[0], v + (p / 2) * a[1])] as const;
    const c = [10 * (v + (p / 2) * b[1]), acc(q + (p / 2) * b[0], v + (p / 2) * b[1])] as const;
    const d = [10 * (v + p * c[1]), acc(q + p * c[0], v + p * c[1])] as const;
    q = Math.max(-50, Math.min(50, q + (p / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0])));
    v = Math.max(-50, Math.min(50, v + (p / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1])));
    if (k % fin === 0) sortie.push([q, v]);
  }
  return sortie;
}

/** Système linéaire résolu par élimination, avec pivot. */
function resoudre(A: readonly (readonly number[])[], b: readonly number[]): number[] {
  const p = b.length;
  const M = A.map((l, i) => [...l, b[i]!]);
  for (let i = 0; i < p; i++) {
    let m = i;
    for (let k = i + 1; k < p; k++) if (Math.abs(M[k]![i]!) > Math.abs(M[m]![i]!)) m = k;
    [M[i], M[m]] = [M[m]!, M[i]!];
    for (let k = i + 1; k < p; k++) {
      const f = M[k]![i]! / M[i]![i]!;
      for (let j = i; j <= p; j++) M[k]![j]! -= f * M[i]![j]!;
    }
  }
  const x = Array<number>(p).fill(0);
  for (let i = p - 1; i >= 0; i--) x[i] = (M[i]![p]! - x.reduce((s, y, j) => (j > i ? s + M[i]![j]! * y : s), 0)) / M[i]![i]!;
  return x;
}
/** Équations normales : peu de colonnes, de taille comparable. */
function normales(A: readonly (readonly number[])[], b: readonly number[]) {
  const p = A[0]!.length;
  const G = Array.from({ length: p }, () => Array<number>(p).fill(0));
  const d = Array<number>(p).fill(0);
  A.forEach((l, k) => {
    for (let i = 0; i < p; i++) {
      d[i]! += l[i]! * b[k]!;
      for (let j = 0; j < p; j++) G[i]![j]! += l[i]! * l[j]!;
    }
  });
  return { G, d };
}
export function moindresCarres(A: readonly (readonly number[])[], b: readonly number[]): number[] {
  const { G, d } = normales(A, b);
  return resoudre(G, d);
}

/** Poids du lissage : polynôme de degré 4 ajusté sur 2m + 1 points ; valeur, pente et courbure au centre. */
export function poidsLissage(m: number): [number[], number[], number[]] {
  const s = Array.from({ length: 2 * m + 1 }, (_, i) => (i - m) / m);
  const A = s.map((t) => [1, t, t * t, t ** 3, t ** 4]);
  const colonnes = s.map((_, i) => moindresCarres(A, s.map((_, k) => (k === i ? 1 : 0))));
  const h = m * H;
  return [colonnes.map((c) => c[0]!), colonnes.map((c) => c[1]! / h), colonnes.map((c) => (2 * c[2]!) / h ** 2)];
}

/** Positions mesurées (q), pour un bruit en mm. Le départ est exact, une butée le fixe. */
export const mesurer = (mm: number) =>
  [1, 1.5, 2].map((d, l) => suivre(LOI, d, 0, 100, 5).map(([q], k) => (k ? q + (mm / 100) * BRUIT[l]![k]! : q)));
/** États lissés et accélérations, tirés des seules positions. */
export function lisser(mesures: readonly (readonly number[])[], m = FENETRE) {
  const w = poidsLissage(m);
  const etats: [number, number][] = [];
  const acc: number[] = [];
  for (const q of mesures)
    for (let k = m; k + m < q.length; k++) {
      const [a, b, c] = w.map((p) => p.reduce((s, x, i) => s + x * q[k - m + i]!, 0)) as [number, number, number];
      etats.push([a, b / 10]);
      acc.push(c / 10);
    }
  return { etats, acc };
}
/** Moindres carrés, puis retrait des contributions typiques sous le seuil (m/s²), et on recommence. */
export function sindy(etats: readonly (readonly [number, number])[], acc: readonly number[], seuil: number) {
  const T = etats.map(([q, v]) => biblio(q, v));
  const taille = TERMES.map((_, j) => Math.sqrt(T.reduce((s, l) => s + l[j]! ** 2, 0) / T.length));
  const { G, d } = normales(T.map((l) => l.map((x, j) => x / taille[j]!)), acc);
  let gardes = TERMES.map((_, j) => j);
  let coef: number[] = [];
  for (;;) {
    coef = resoudre(gardes.map((i) => gardes.map((j) => G[i]![j]!)), gardes.map((i) => d[i]!));
    const suite = gardes.filter((_, i) => Math.abs(coef[i]!) >= seuil);
    if (suite.length === gardes.length) break;
    gardes = suite;
  }
  const loi = TERMES.map((_, j) => (gardes.includes(j) ? coef[gardes.indexOf(j)]! / taille[j]! : 0));
  return { gardes, loi };
}
export const BRUITS = [1, 2, 4, 8];
export const SEUILS = [0.1, 0.2, 0.3, 0.6];
export const LOIN = 3;
const VRAIE = suivre(LOI, LOIN, 0, 100, 5);
const LISSES = new Map<number, ReturnType<typeof lisser>>();
export function essai(mm: number, seuil: number) {
  const { etats, acc } = LISSES.get(mm) ?? LISSES.set(mm, lisser(mesurer(mm))).get(mm)!;
  const { gardes, loi } = sindy(etats, acc, seuil);
  const trouvee = suivre(loi, LOIN, 0, 100);
  const erreur = 100 * Math.sqrt(trouvee.reduce((s, [q], k) => s + (q - VRAIE[k]![0]) ** 2, 0) / trouvee.length);
  return { etats, gardes, loi, trouvee, erreur };
}

const point = ([q, v]: readonly [number, number]) => ({ x: 10 * q, y: v });
function calculer(mm: number, seuil: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { etats, gardes, trouvee, erreur } = essai(mm, seuil);
  const liste = (t: number[]) => t.map((j) => TERMES[j]!).join(fr ? ' ; ' : ', ');
  const faux = gardes.filter((j) => !VRAIS.includes(j));
  const perdus = VRAIS.filter((j) => !gardes.includes(j));
  const compte = fr ? `${gardes.length} terme${gardes.length > 1 ? 's' : ''} gardé${gardes.length > 1 ? 's' : ''} sur 10` : `${gardes.length} term${gardes.length > 1 ? 's' : ''} kept out of 10`;
  const verdict = fr
    ? `En trop : ${faux.length ? liste(faux) : 'aucun'}. Oublié : ${perdus.length ? liste(perdus) : 'aucun'}.`
    : `Extra: ${faux.length ? liste(faux) : 'none'}. Missed: ${perdus.length ? liste(perdus) : 'none'}.`;
  const e = erreur >= 1000 ? (fr ? 'plus de 1 m' : 'more than 1 m') : `${nombre(erreur, langue)} mm`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: -30, max: 30, pas: 10, nom: 'position (cm)' },
      y: { min: -4, max: 4, pas: 2, nom: fr ? 'vitesse (m/s)' : 'velocity (m/s)' },
      series: [
        { nom: fr ? 'mesures lissées, une sur trois' : 'smoothed measurements, one in three', genre: 'points', points: etats.filter((_, k) => k % 3 === 0).map(point) },
        { nom: fr ? 'vraie loi, lâcher à 30 cm' : 'true law, release at 30 cm', genre: 'reference', points: VRAIE.map(point) },
        { nom: fr ? 'équation trouvée, même lâcher' : 'equation found, same release', genre: 'second', points: trouvee.map(point) },
      ],
    }),
    instant: () => `${compte}${fr ? ' :' : ':'} ${liste(gardes)}.${trouvee.some(([q, v]) => Math.abs(q) > 3 || Math.abs(v) > 4) ? (fr ? ' La courbe trouvée sort du cadre.' : ' The curve found leaves the frame.') : ''}`,
    bilan: fr ? `${verdict} Lâcher à 30 cm, jamais mesuré : erreur typique ${e} pendant 2 s.` : `${verdict} Release at 30 cm, never measured: typical error ${e} over 2 s.`,
  };
}

const definitions: Record<string, Definition> = {
  'termes-gardes': {
    titre: { fr: 'Quels termes restent dans l’équation ?', en: 'Which terms stay in the equation?' },
    reglages: {
      bruit: { nom: { fr: 'Bruit sur la position', en: 'Noise on the position' }, choix: choix(BRUITS, 'mm'), defaut: 2 },
      seuil: { nom: { fr: 'Seuil', en: 'Threshold' }, choix: choix(SEUILS, 'm/s²', 1), defaut: 0.3 },
    },
    prediction: {
      question: {
        fr: 'Avec 2 mm de bruit et un seuil de 0,3 m/s², la méthode garde 3 termes, les bons. On passe à un capteur quatre fois moins bon, 8 mm, et on baisse le seuil à 0,1. Combien de termes gardera-t-elle sur 10 ?',
        en: 'With 2 mm of noise and a threshold of 0.3 m/s², the method keeps 3 terms, the right ones. We switch to a sensor four times worse, 8 mm, and lower the threshold to 0.1. How many terms out of 10 will it keep?',
      },
      choix: [
        { fr: 'Moins de 3 : le bruit cache les termes faibles', en: 'Fewer than 3: the noise hides the weak terms' },
        { fr: 'Toujours 3 : la loi n’a pas changé', en: 'Still 3: the law has not changed' },
        { fr: 'Plus de 3 : elle en ajoute de faux', en: 'More than 3: it adds false ones' },
      ],
      bonne: 2,
      essai: { bruit: 8, seuil: 0.1 },
      consigne: { fr: 'Vérifie : choisis 8 mm et 0,1 m/s².', en: 'Check it: choose 8 mm and 0.1 m/s².' },
      explication: {
        fr: 'Elle garde 7 termes : les 3 bons, et 4 faux qui imitent le bruit. À 8 mm, les faux termes pèsent plus que 0,1 m/s². Lâchée à 30 cm, l’équation trouvée s’écarte de plus de 1 m. Ce second point est rare : sur 200 autres tirages, 199 gardent plus de 3 termes, mais 24 seulement dépassent 1 m. Essaie aussi 0,6 : la méthode perd alors x³, même à 1 mm, car il pèse environ 0,5 m/s².',
        en: 'It keeps 7 terms: the 3 right ones, and 4 false ones that imitate the noise. At 8 mm, the false terms weigh more than 0.1 m/s². Released from 30 cm, the equation found is off by more than 1 m. This second point is rare: out of 200 other draws, 199 keep more than 3 terms, but only 24 exceed 1 m. Try 0.6 as well: the method then loses x³, even at 1 mm, because it weighs about 0.5 m/s².',
      },
    },
    calculer: (v, langue) => calculer(v['bruit']!, v['seuil']!, langue),
  },
};
export default definitions;
