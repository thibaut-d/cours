import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Points par seconde, instant du changement (s), première note (Hz). */
export const CADENCE = 8000, CHANGEMENT = 0.437, NOTE = 440;
export const FENETRES = [8, 16, 32, 64, 128], SECONDES = [494, 880];

/** Une seconde de son : `NOTE`, puis `f2` dès `CHANGEMENT`, sans saut de phase ni bruit. */
export function son(f2: number): number[] {
  let phase = 0;
  return Array.from({ length: CADENCE }, (_, i) => Math.sin((phase += (2 * Math.PI * (i / CADENCE < CHANGEMENT ? NOTE : f2)) / CADENCE)));
}
export const hann = (m: number) => Array.from({ length: m }, (_, k) => 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / m));

/** Nombre de cases de la FFT : la tranche est complétée par des zéros. */
const CASES = 4096;
const cosinus = Float64Array.from({ length: CASES / 2 }, (_, k) => Math.cos((2 * Math.PI * k) / CASES));
const sinus = Float64Array.from({ length: CASES / 2 }, (_, k) => -Math.sin((2 * Math.PI * k) / CASES));
function fft(re: Float64Array, im: Float64Array) {
  for (let i = 1, j = 0; i < CASES; i++) {
    let b = CASES >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!]; }
  }
  for (let n = 2; n <= CASES; n <<= 1) {
    const d = n >> 1, e = CASES / n;
    for (let i = 0; i < CASES; i += n) for (let k = 0; k < d; k++) {
      const c = cosinus[k * e]!, s = sinus[k * e]!, a = i + k, b = a + d;
      const x = re[b]! * c - im[b]! * s, y = re[b]! * s + im[b]! * c;
      re[b] = re[a]! - x; im[b] = im[a]! - y; re[a] = re[a]! + x; im[a] = im[a]! + y;
    }
  }
}
/** On ne garde que les cases sous 1 200 Hz : ni les notes ni leur étalement ne vont plus haut. */
const GARDEES = 615;
/** Hertz entre deux cases de la FFT complétée. */
export const ECART = CADENCE / CASES;
/** Amplitudes lues dans des fenêtres de Hann de `m` points centrées aux points `centres` ; deux tranches par FFT. */
export function tranches(x: number[], m: number, centres: number[]): number[][] {
  const w = hann(m), somme = m / 2, sorties: number[][] = [];
  for (let q = 0; q < centres.length; q += 2) {
    const re = new Float64Array(CASES), im = new Float64Array(CASES), a = centres[q]! - m / 2, b = (centres[q + 1] ?? centres[q]!) - m / 2;
    for (let k = 0; k < m; k++) { re[k] = (x[a + k] ?? 0) * w[k]!; im[k] = (x[b + k] ?? 0) * w[k]!; }
    fft(re, im);
    const A: number[] = [], B: number[] = [];
    for (let k = 0; k < GARDEES; k++) {
      const n = (CASES - k) % CASES, p = re[k]! + re[n]!, s = im[k]! - im[n]!, u = im[k]! + im[n]!, v = re[n]! - re[k]!;
      A.push(Math.hypot(p, s) / somme); // 2 · |X| / somme de w, avec X = (Z[k] + conj Z[−k]) / 2
      B.push(Math.hypot(u, v) / somme);
    }
    sorties.push(A);
    if (q + 1 < centres.length) sorties.push(B);
  }
  return sorties;
}
/** Bande (Hz) où l’amplitude dépasse la moitié du sommet. */
export function bande(X: number[]): [number, number] {
  let k = 0;
  X.forEach((v, i) => { if (v > X[k]!) k = i; });
  const h = X[k]! / 2;
  let a = k, b = k;
  while (a > 0 && X[a]! > h) a--;
  while (b < X.length - 1 && X[b]! > h) b++;
  return [(a + (h - X[a]!) / (X[a + 1]! - X[a]!)) * ECART, (b - (h - X[b]!) / (X[b - 1]! - X[b]!)) * ECART];
}
/** Contours fermés de la zone où `z[i][j]` dépasse `niveau` ; `X(i)` et `Y(j)` donnent les coordonnées. */
export function contours(z: number[][], niveau: number, X: (i: number) => number, Y: (j: number) => number): Point[][] {
  const n = z.length, m = z[0]!.length;
  const v = (i: number, j: number) => (i < 0 || j < 0 || i >= n || j >= m ? 0 : z[i]![j]!);
  const suivant = new Map<string, { vers: string; p: Point }>();
  // Point où l’on franchit le niveau, entre deux nœuds voisins ; au bord du tableau, le contour suit le bord.
  const milieu = (i: number, j: number, k: number, l: number): Point => {
    const [a, b] = [v(i, j), v(k, l)], dehors = i < 0 || j < 0 || k < 0 || l < 0 || i >= n || j >= m || k >= n || l >= m;
    const u = dehors ? (a > b ? 0 : 1) : (niveau - a) / (b - a);
    return { x: X(i + u * (k - i)), y: Y(j + u * (l - j)) };
  };
  for (let i = -1; i < n; i++) for (let j = -1; j < m; j++) {
    // Presque partout, les quatre coins sont du même côté : on passe vite.
    const h0 = v(i, j) > niveau;
    if (h0 === v(i + 1, j) > niveau && h0 === v(i + 1, j + 1) > niveau && h0 === v(i, j + 1) > niveau) continue;
    const coins = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const, haut = coins.map(([a, b]) => v(a, b) > niveau);
    const entre: [string, Point][] = [], sort: [string, Point][] = [];
    for (let c = 0; c < 4; c++) {
      const [a, b] = coins[c]!, [k, l] = coins[(c + 1) % 4]!;
      if (haut[c] === haut[(c + 1) % 4]) continue;
      const cle = `${Math.min(a, k)},${Math.min(b, l)},${a === k ? 'v' : 'h'}`;
      (haut[c] ? sort : entre).push([cle, milieu(a, b, k, l)]);
    }
    if (sort.length === 2 && haut[0]) sort.reverse(); // deux coins opposés : on les sépare
    sort.forEach(([cle, p], q) => suivant.set(cle, { vers: (entre[q] ?? entre[0]!)[0], p }));
  }
  const boucles: Point[][] = [];
  while (suivant.size) {
    const boucle: Point[] = [];
    let cle: string | undefined = suivant.keys().next().value;
    while (cle !== undefined) {
      const s = suivant.get(cle);
      if (!s) break;
      suivant.delete(cle);
      boucle.push(s.p);
      cle = s.vers;
    }
    if (boucle.length > 2) boucles.push(boucle);
  }
  return boucles;
}

const NIVEAUX = [0.15, 0.4, 0.75];
const [DEBUT, FIN, COLONNES] = [300, 580, 56];
/** Le spectrogramme dessiné, et la bande de la première note, lue à 336 ms : même la plus longue fenêtre n’y voit qu’elle. */
export function image(ms: number, f2: number) {
  const x = son(f2), m = (ms * CADENCE) / 1000;
  const instants = Array.from({ length: COLONNES + 1 }, (_, i) => DEBUT + ((FIN - DEBUT) * i) / COLONNES);
  return { instants, colonnes: tranches(x, m, instants.map((v) => Math.round((v * CADENCE) / 1000))), bande: bande(tranches(x, m, [0.336 * CADENCE])[0]!) };
}

function calculer(ms: number, f2: number, langue: Langue): Resultat {
  const fr = langue === 'fr', q = image(ms, f2), e = (v: number) => nombre(v, langue, 0);
  const [bas, haut] = f2 === 494 ? [300, 650] : [200, 1100];
  const de = Math.floor(bas / ECART), z = q.colonnes.map((c) => c.slice(de, Math.ceil(haut / ECART) + 1));
  const large = Math.round(q.bande[1] - q.bande[0]), ecart = f2 - NOTE;
  const series = NIVEAUX.flatMap((niveau) => contours(z, niveau, (i) => DEBUT + ((FIN - DEBUT) * i) / COLONNES, (j) => (de + j) * ECART))
    .map((points, i) => ({ nom: i ? '' : fr ? 'son trouvé (plus foncé : plus fort)' : 'sound found (darker: stronger)', genre: 'aire' as const, points }));
  const comparer = fr
    ? large > ecart ? `plus que l’écart entre les deux notes, ${ecart} Hz` : `moins que l’écart entre les deux notes, ${ecart} Hz`
    : large > ecart ? `more than the gap between the two notes, ${ecart} Hz` : `less than the gap between the two notes, ${ecart} Hz`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: DEBUT, max: FIN, pas: 40, nom: fr ? 'temps (ms)' : 'time (ms)' },
      y: { min: bas, max: haut, pas: f2 === 494 ? 50 : 100, nom: fr ? 'fréquence (Hz)' : 'frequency (Hz)' },
      series: [
        ...series,
        { nom: fr ? 'vrai changement, 437 ms' : 'true change, 437 ms', genre: 'reference', points: [{ x: 437, y: bas }, { x: 437, y: haut }] },
      ],
    }),
    instant: () => (fr
      ? `Fenêtre de ${ms} ms, notes de 440 puis ${f2} Hz. Largeur de la bande de 440 Hz, à la moitié de sa hauteur : ${e(large)} Hz.`
      : `Window of ${ms} ms, notes of 440 then ${f2} Hz. Width of the 440 Hz band, at half its height: ${e(large)} Hz.`),
    bilan: fr
      ? `La bande est large de ${e(large)} Hz : c’est ${comparer}. La fenêtre contient un morceau des deux notes pendant ${ms} ms, autour du changement.`
      : `The band is ${e(large)} Hz wide: ${comparer}. The window holds a piece of both notes for ${ms} ms, around the change.`,
  };
}

/** Un étage de décomposition, bords repliés : moyennes, puis détails. */
export function etage(a: number[], h: number[]): [number[], number[]] {
  const g = h.map((_, k) => (k % 2 ? -1 : 1) * h[h.length - 1 - k]!), n = a.length;
  const f = (c: number[]) => Array.from({ length: n / 2 }, (_, i) => c.reduce((s, v, k) => s + v * a[(2 * i + k) % n]!, 0));
  return [f(h), f(g)];
}
export const HAAR = [Math.SQRT1_2, Math.SQRT1_2];
const r3 = Math.sqrt(3);
export const D4 = [1 + r3, 3 + r3, 3 - r3, 1 - r3].map((v) => v / (4 * Math.SQRT2));
export const doux = (d: number, seuil: number) => Math.sign(d) * Math.max(Math.abs(d) - seuil, 0);
export const dur = (d: number, seuil: number) => (Math.abs(d) > seuil ? d : 0);

const definitions: Record<string, Definition> = {
  'largeur-de-fenetre': {
    titre: { fr: 'Règle la largeur de la fenêtre', en: 'Set the width of the window' },
    reglages: {
      ms: { nom: { fr: 'Largeur de la fenêtre', en: 'Window width' }, choix: choix(FENETRES, 'ms'), defaut: 64 },
      f2: { nom: { fr: 'Seconde note', en: 'Second note' }, choix: choix(SECONDES, 'Hz'), defaut: 494 },
    },
    prediction: {
      question: {
        fr: 'Avec 64 ms, on voit deux bandes minces, mais le passage de l’une à l’autre est étalé. On garde les deux mêmes notes, et on prend une fenêtre quatre fois plus courte. Que devient l’image ?',
        en: 'With 64 ms, we see two thin bands, but the passage from one to the other is spread out. We keep the same two notes, and take a window four times shorter. What happens to the image?',
      },
      choix: [
        { fr: 'Tout devient plus net : le passage, et les bandes', en: 'Everything gets sharper: the passage, and the bands' },
        { fr: 'Le passage devient plus net, les bandes ne changent pas', en: 'The passage gets sharper, the bands do not change' },
        { fr: 'Le passage devient plus net, les bandes s’épaississent', en: 'The passage gets sharper, the bands thicken' },
      ],
      bonne: 2,
      essai: { ms: 16, f2: 494 },
      consigne: { fr: 'Vérifie : garde 494 Hz, et choisis 16 ms.', en: 'Check it: keep 494 Hz, and choose 16 ms.' },
      explication: {
        fr: 'Les bandes s’épaississent : 125 Hz de large au lieu de 31 Hz. C’est plus que l’écart entre les deux notes, 54 Hz. En échange, la fenêtre ne mélange les deux notes que pendant 16 ms, au lieu de 64 ms. Essaie ensuite 880 Hz : avec un écart de 440 Hz, une fenêtre courte sépare encore les notes.',
        en: 'The bands thicken: 125 Hz wide instead of 31 Hz. That is more than the gap between the two notes, 54 Hz. In exchange, the window mixes the two notes for only 16 ms, instead of 64 ms. Then try 880 Hz: with a gap of 440 Hz, a short window still separates the notes.',
      },
    },
    calculer: (v, langue) => calculer(v['ms']!, v['f2']!, langue),
  },
};
export default definitions;
