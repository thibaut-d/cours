import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Une étiquette de 64 × 64 pixels, de 0 (noir) à 1 (blanc). Elle n’a servi à aucun réglage ; très contrastée, elle est plus difficile que la moyenne. */
export const N = 64;
const barres = (colonne: number, largeur: number, pas: number) => [0, 1, 2].map((k) => [8, colonne + pas * k, 22, largeur, 0.1]);
/** Rectangles : ligne, colonne, hauteur, largeur, valeur. */
export const RECTANGLES = [...barres(8, 3, 6), ...barres(40, 2, 4), [36, 6, 24, 30, 0.2], [36, 42, 24, 16, 0.45]] as [number, number, number, number, number][];
export const ETIQUETTE = new Float64Array(N * N).fill(0.8);
for (const [i, j, h, l, v] of RECTANGLES) for (let a = i; a < i + h; a++) ETIQUETTE.fill(v, a * N + j, a * N + j + l);

/** Ouvertures dessinées sur 11 × 11 cases. La grande en a 97 ouvertes ; les deux autres, 49 : la même lumière. */
const rond = (carre: number) => Array.from({ length: 11 }, (_, i) => Array.from({ length: 11 }, (_, j) => ((i - 5) ** 2 + (j - 5) ** 2 <= carre ? '1' : '0')).join(''));
export const CODE = ['00010101000', '00010101000', '00100101100', '01000001010', '00110101100', '10000010111', '10111010001', '01000100110', '00101011110', '00110111000', '00011111000'];
export const OUVERTURES = [rond(30), rond(16), CODE];
export const CLES = ['plein', 'petit', 'code'] as const;
export const cases = (o: number) => OUVERTURES[o]!.join('').replaceAll('0', '').length;
const PLEINE = cases(0);
export const BRUITS = [0.003, 0.01, 0.03, 0.1];
/** Dose β de chaque ouverture à chaque bruit : la meilleure en moyenne sur 40 autres étiquettes (calcul Python). */
export const DOSES = [[0.019953, 0.056234, 0.158489, 0.501187], [0.019953, 0.056234, 0.158489, 0.501187], [0.019953, 0.063096, 0.158489, 0.501187]];

/** Transformée de Fourier rapide d’une image N × N, sur place ; `sens` −1 aller, 1 retour (à 1/N² près). */
const ANGLES = Array.from({ length: N / 2 }, (_, k) => [Math.cos((2 * Math.PI * k) / N), Math.sin((2 * Math.PI * k) / N)] as const);
const MIROIR = Array.from({ length: N }, (_, i) => parseInt(i.toString(2).padStart(6, '0').split('').reverse().join(''), 2));
function fft(re: Float64Array, im: Float64Array, sens: 1 | -1) {
  const [a, b] = [new Float64Array(N), new Float64Array(N)];
  for (const [pas, saut] of [[1, N], [N, 1]] as const) for (let ligne = 0; ligne < N; ligne++) {
    const d = ligne * saut;
    for (let i = 0; i < N; i++) { a[i] = re[d + MIROIR[i]! * pas]!; b[i] = im[d + MIROIR[i]! * pas]!; }
    for (let m = 1; m < N; m *= 2) for (let k = 0; k < m; k++) {
      const [c, s0] = ANGLES[(k * N) / (2 * m)]!, s = sens * s0;
      for (let i = k; i < N; i += 2 * m) {
        const x = a[i + m]! * c - b[i + m]! * s, y = a[i + m]! * s + b[i + m]! * c;
        a[i + m] = a[i]! - x; b[i + m] = b[i]! - y; a[i]! += x; b[i]! += y;
      }
    }
    for (let i = 0; i < N; i++) { re[d + i * pas] = a[i]!; im[d + i * pas] = b[i]!; }
  }
}

/** Un seul tirage de bruit d’écart type 1 : générateur mulberry32 (graine 2026), formule de Box et Muller. */
export function tirage(): Float64Array {
  let a = 2026;
  const u = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sortie = new Float64Array(N * N);
  for (let i = 0; i < N * N; i += 2) {
    const [r, q] = [Math.sqrt(-2 * Math.log(1 - u())), 2 * Math.PI * u()];
    sortie[i] = r * Math.cos(q);
    sortie[i + 1] = r * Math.sin(q);
  }
  return sortie;
}
let grain: Float64Array | undefined;
const ecart = (x: Float64Array) => 100 * Math.sqrt(x.reduce((s, v, i) => s + (v - ETIQUETTE[i]!) ** 2, 0) / x.length);

/** Photo (éclaircie pour compenser les cases fermées) et image restaurée ; erreurs typiques en % du blanc. */
export function essai(o: number, b: number) {
  const vide = () => new Float64Array(N * N);
  const [Hr, Hi, Xr, Xi] = [vide(), vide(), Float64Array.from(ETIQUETTE), vide()];
  OUVERTURES[o]!.forEach((l, i) => [...l].forEach((c, j) => { if (c === '1') Hr[((i - 5 + N) % N) * N + ((j - 5 + N) % N)] = 1 / PLEINE; }));
  fft(Hr, Hi, -1);
  fft(Xr, Xi, -1);
  const [yr, yi] = [vide(), vide()];
  for (let k = 0; k < N * N; k++) { yr[k] = Hr[k]! * Xr[k]! - Hi[k]! * Xi[k]!; yi[k] = Hr[k]! * Xi[k]! + Hi[k]! * Xr[k]!; }
  fft(yr, yi, 1);
  const bruit = (grain ??= tirage()), y = yr.map((v, i) => v / (N * N) + BRUITS[b]! * bruit[i]!), a = cases(o) / PLEINE;
  const [zr, zi] = [Float64Array.from(y), vide()];
  fft(zr, zi, -1);
  const sinus = Array.from({ length: N }, (_, k) => 4 * Math.sin((Math.PI * k) / N) ** 2);
  for (let k = 0; k < N * N; k++) {
    const d = Hr[k]! ** 2 + Hi[k]! ** 2 + (k ? DOSES[o]![b]! ** 2 * (sinus[k % N]! + sinus[Math.floor(k / N)]!) : 1e-12);
    const p = zr[k]!, q = zi[k]!;
    zr[k] = (Hr[k]! * p + Hi[k]! * q) / d;
    zi[k] = (Hr[k]! * q - Hi[k]! * p) / d;
  }
  fft(zr, zi, 1);
  const photo = y.map((v) => v / a), x = zr.map((v) => v / (N * N));
  return { photo, x, erreurPhoto: ecart(photo), erreur: ecart(x) };
}

/** Ligne de l’image montrée par le graphique : elle coupe toutes les barres. */
export const LIGNE = 18;

function calculer(o: number, b: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number) => nombre(v, langue, 1), e = essai(o, b);
  const ligne = (v: Float64Array) => Array.from(v.subarray(LIGNE * N, (LIGNE + 1) * N), (w, i) => ({ x: i, y: 100 * w }));
  const part = Math.round((100 * cases(o)) / PLEINE);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 64, pas: 16, nom: fr ? 'pixel de la ligne 18' : 'pixel along row 18' },
      y: { min: -40, max: 160, pas: 40, nom: fr ? 'clarté (blanc = 100)' : 'brightness (white = 100)' },
      series: [
        { nom: fr ? 'photo floue' : 'blurred photo', genre: 'points', points: ligne(e.photo) },
        { nom: fr ? 'vraie étiquette' : 'true label', genre: 'reference', points: ligne(ETIQUETTE) },
        { nom: fr ? 'image restaurée' : 'restored image', genre: 'calcul', points: ligne(e.x) },
      ],
    }),
    instant: () =>
      fr
        ? `${cases(o)} cases ouvertes sur ${PLEINE} : l’ouverture laisse passer ${part} % de la lumière.`
        : `${cases(o)} open cells out of ${PLEINE}: the aperture lets ${part}% of the light through.`,
    bilan: fr
      ? `Erreur typique sur toute l’image, en % du blanc : photo ${n(e.erreurPhoto)} %, image restaurée ${n(e.erreur)} %.`
      : `Typical error over the whole image, in % of white: photo ${n(e.erreurPhoto)}%, restored image ${n(e.erreur)}%.`,
  };
}

const definitions: Record<string, Definition> = {
  'plaque-et-bruit': {
    titre: { fr: 'Choisis l’ouverture', en: 'Choose the aperture' },
    reglages: {
      o: {
        nom: { fr: 'Ouverture', en: 'Aperture' },
        choix: [
          { valeur: 0, nom: { fr: 'grand rond', en: 'large round' } },
          { valeur: 1, nom: { fr: 'petit rond', en: 'small round' } },
          { valeur: 2, nom: { fr: 'plaque codée', en: 'coded plate' } },
        ],
        defaut: 0,
      },
      b: { nom: { fr: 'Bruit (écart type, en % du blanc)', en: 'Noise (standard deviation, in % of white)' }, choix: choix([0.3, 1, 3, 10], '%').map((c, i) => ({ valeur: i, nom: { fr: c.nom.fr, en: c.nom.en.replace(' %', '%') } })), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Avec un bruit de 0,3 %, la plaque codée donne la plus petite erreur des trois ouvertures. On monte le bruit à 3 %. Que devient son avance ?',
        en: 'With a noise of 0.3%, the coded plate gives the smallest error of the three apertures. We raise the noise to 3%. What happens to its lead?',
      },
      choix: [
        { fr: 'Elle grandit : c’est dans le bruit que le code aide le plus', en: 'It grows: noise is where the code helps most' },
        { fr: 'Elle se réduit, mais la plaque reste la meilleure', en: 'It shrinks, but the plate is still the best' },
        { fr: 'Elle disparaît : la plaque fait moins bien que les deux ronds', en: 'It vanishes: the plate does worse than both round holes' },
      ],
      bonne: 2,
      essai: { o: 2, b: 2 },
      consigne: {
        fr: 'Vérifie : à 0,3 %, note l’erreur des trois ouvertures. Passe à 3 %, note celle des deux ronds, puis finis par la plaque codée.',
        en: 'Check it: at 0.3%, write down the error for all three apertures. Move to 3%, write down the two round holes, then finish with the coded plate.',
      },
      explication: {
        fr: 'À 0,3 %, l’erreur vaut 8,7 % du blanc avec le grand rond, 9,9 % avec le petit, 7,2 % avec la plaque. À 3 %, elle vaut 15,0 %, 15,4 % et 15,6 %. La plaque garde un peu de toutes les ondes, donc peu de chacune. Quand le bruit monte, il noie les ondes fines dans les trois cas, et il reste les ondes larges, que les ronds transmettent mieux. Sur cette étiquette, l’écart avec le petit rond est mince : la carte suivante refait l’essai sur cent autres.',
        en: 'At 0.3%, the error is 8.7% of white with the large round hole, 9.9% with the small one, 7.2% with the plate. At 3%, it is 15.0%, 15.4% and 15.6%. The plate keeps a little of every wave, so not much of any. When the noise rises, it drowns the fine waves in all three cases, and what is left are the wide waves, which round holes pass on better. On this label, the gap with the small round hole is slim: the next card repeats the trial on a hundred others.',
      },
    },
    calculer: (v, langue) => calculer(v['o']!, v['b']!, langue),
  },
};
export default definitions;
