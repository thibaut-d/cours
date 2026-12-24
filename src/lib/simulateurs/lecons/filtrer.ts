import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Points par seconde de l’enregistrement suivi dans la leçon. */
export const CADENCE = 1000;
/** Une section d’ordre 2 (ou 1) : b0, b1, b2 de l’entrée, a1, a2 de la sortie (a0 = 1). */
export type Section = [number, number, number, number, number];

/** Passe-bas de Butterworth, par la transformation bilinéaire, en sections : `fc` en Hz, à −3 dB. */
export function butterworth(ordre: number, fc: number): Section[] {
  const w = Math.tan((Math.PI * fc) / CADENCE), sections: Section[] = [];
  for (let k = 0; k < Math.floor(ordre / 2); k++) {
    const d = 2 * w * Math.sin((Math.PI * (2 * k + 1)) / (2 * ordre)), a0 = 1 + d + w * w;
    sections.push([(w * w) / a0, (2 * w * w) / a0, (w * w) / a0, (2 * (w * w - 1)) / a0, (1 - d + w * w) / a0]);
  }
  if (ordre % 2) sections.push([w / (1 + w), w / (1 + w), 0, (w - 1) / (1 + w), 0]);
  return sections;
}
/** Coupe-bande centré sur `f0` (Hz), large de `f0 / Q` à −3 dB. */
export function coupeBande(f0: number, Q: number): Section {
  const w = (2 * Math.PI * f0) / CADENCE, g = 1 / (1 + Math.tan(w / (2 * Q)));
  return [g, -2 * g * Math.cos(w), g, -2 * g * Math.cos(w), 2 * g - 1];
}
/** Filtre récursif, au départ du repos. */
export function filtrer(sections: Section[], x: number[]): number[] {
  return sections.reduce((entree, [b0, b1, b2, a1, a2]) => {
    let u = 0, v = 0;
    return entree.map((e) => {
      const y = b0 * e + u;
      u = b1 * e - a1 * y + v;
      v = b2 * e - a2 * y;
      return y;
    });
  }, x);
}
/** Coefficients d’un passe-bas FIR de `N` points (impair), coupure `fc` (moitié de l’amplitude), avec ou sans fenêtre de Hamming. */
export function fir(N: number, fc: number, hamming = true): number[] {
  const c = (N - 1) / 2;
  const h = Array.from({ length: N }, (_, k) => {
    const s = k === c ? (2 * fc) / CADENCE : Math.sin((2 * Math.PI * fc * (k - c)) / CADENCE) / (Math.PI * (k - c));
    return s * (hamming ? 0.54 - 0.46 * Math.cos((2 * Math.PI * k) / (N - 1)) : 1);
  });
  const somme = h.reduce((a, b) => a + b, 0);
  return h.map((v) => v / somme);
}
export const convoluer = (h: number[], x: number[]) => x.map((_, n) => h.reduce((s, v, k) => s + (k > n ? 0 : v * x[n - k]!), 0));

type Complexe = [number, number];
const valeur = (b: number[], f: number): Complexe => {
  const w = (2 * Math.PI * f) / CADENCE;
  return b.reduce<Complexe>(([re, im], v, k) => [re + v * Math.cos(w * k), im - v * Math.sin(w * k)], [0, 0]);
};
/** Gain, sans unité, à la fréquence `f` (Hz). */
export const gainFir = (h: number[], f: number) => Math.hypot(...valeur(h, f));
export const gain = (sections: Section[], f: number) =>
  sections.reduce((g, [b0, b1, b2, a1, a2]) => (g * gainFir([b0, b1, b2], f)) / gainFir([1, a1, a2], f), 1);
/** Retard de groupe (ms) à la fréquence `f`, par une petite différence de phase. */
export function retard(sections: Section[], f: number): number {
  const phase = (v: number) => sections.reduce((s, [b0, b1, b2, a1, a2]) => {
    const [p, q] = [valeur([b0, b1, b2], v), valeur([1, a1, a2], v)];
    return s + Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]);
  }, 0);
  const e = 0.01;
  let d = phase(f + e) - phase(f - e);
  d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
  return (-1000 * d) / (2 * Math.PI * 2 * e);
}

/** Le choc de la leçon : 6 N, en cloche, large de 12 ms à mi-hauteur ; `t` et `centre` en secondes. */
export const choc = (t: number, centre: number) => 6 * Math.exp(-(((t - centre) / 0.005) ** 2) / 2);
export const CENTRE = 0.3;
const N = 801;
const temps = Array.from({ length: N }, (_, n) => n / CADENCE);
const vraie = temps.map((t) => choc(t, CENTRE));
const bourdon = temps.map((t) => 0.5 * Math.sin(2 * Math.PI * 50 * t));
export const COUPURES = [10, 20, 40], ORDRES = [1, 2, 4, 8];

/** Ce que devient l’enregistrement (choc et bourdonnement) après le passe-bas. */
export function essai(fc: number, ordre: number) {
  const s = butterworth(ordre, fc), seul = filtrer(s, vraie);
  const sommet = Math.max(...seul), creux = Math.min(...seul);
  return {
    sortie: filtrer(s, vraie.map((v, n) => v + bourdon[n]!)),
    sommet, creux, retardSommet: seul.indexOf(sommet) - CENTRE * CADENCE, reste: 0.5 * gain(s, 50),
  };
}

function calculer(fc: number, ordre: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 2) => nombre(v, langue, d);
  const q = essai(fc, ordre), IMAGES = 81;
  const en = (i: number) => i * 10;
  const [de, jusque] = [0.2, 0.6];
  return {
    images: IMAGES,
    dessin: (i) => {
      const garder = (y: number[]): Point[] => y.flatMap((v, n) => (n >= de * CADENCE && n <= jusque * CADENCE ? [{ x: n, y: v }] : []));
      return {
        x: { min: 200, max: 600, pas: 100, nom: fr ? 'temps (ms)' : 'time (ms)' },
        y: { min: -2, max: 7, pas: 1, nom: 'force (N)' },
        series: [
          { nom: fr ? 'vraie force' : 'true force', genre: 'reference', points: garder(vraie) },
          { nom: fr ? 'après filtrage' : 'after filtering', genre: 'calcul', points: garder(q.sortie).filter((p) => p.x <= 200 + en(i) / 2) },
        ],
      };
    },
    instant: (i) => {
      const n = 200 + en(i) / 2;
      return fr ? `À ${n} ms : vraie force ${e(vraie[n]!)} N, après filtrage ${e(q.sortie[n]!)} N.` : `At ${n} ms: true force ${e(vraie[n]!)} N, after filtering ${e(q.sortie[n]!)} N.`;
    },
    bilan: fr
      ? `Du choc de 6 N, il sort un sommet de ${e(q.sommet)} N, ${q.retardSommet} ms après le vrai. Point le plus bas du choc filtré : ${e(q.creux)} N. Bourdonnement qui reste, une fois installé : ±${e(q.reste)} N sur ±0,50 N.`
      : `From the 6 N shock comes a peak of ${e(q.sommet)} N, ${q.retardSommet} ms after the true one. Lowest point of the filtered shock: ${e(q.creux)} N. Hum that remains, once settled: ±${e(q.reste)} N out of ±0.50 N.`,
  };
}

const definitions: Record<string, Definition> = {
  'coupure-et-ordre': {
    titre: { fr: 'Règle un passe-bas, et regarde le choc', en: 'Set a low-pass filter, and watch the shock' },
    reglages: {
      fc: { nom: { fr: 'Fréquence de coupure', en: 'Cut-off frequency' }, choix: choix(COUPURES, 'Hz'), defaut: 20 },
      ordre: { nom: { fr: 'Ordre du filtre', en: 'Filter order' }, choix: choix(ORDRES, ''), defaut: 2 },
    },
    prediction: {
      question: {
        fr: 'Coupure à 20 Hz, ordre 2 : le sommet du choc sort 11 ms après le vrai, et il reste ±0,08 N de bourdonnement. On garde 20 Hz et on passe à l’ordre 8, qui affaiblit bien mieux 50 Hz. Quand le sommet du choc sort-il ?',
        en: 'Cut-off at 20 Hz, order 2: the peak of the shock comes out 11 ms after the true one, and ±0.08 N of hum remains. We keep 20 Hz and go to order 8, which weakens 50 Hz far better. When does the peak of the shock come out?',
      },
      choix: [
        { fr: 'Plus tôt : le filtre est meilleur', en: 'Earlier: the filter is better' },
        { fr: 'Au même moment : la coupure n’a pas changé', en: 'At the same time: the cut-off has not changed' },
        { fr: 'Nettement plus tard', en: 'Clearly later' },
      ],
      bonne: 2,
      essai: { fc: 20, ordre: 8 },
      consigne: { fr: 'Vérifie : garde 20 Hz, choisis l’ordre 8, puis va au bout de la lecture.', en: 'Check it: keep 20 Hz, choose order 8, then play to the end.' },
      explication: {
        fr: 'Nettement plus tard : 47 ms après le vrai sommet, au lieu de 11 ms. Le bourdonnement a presque disparu, mais il y a un autre prix : le choc filtré descend jusqu’à −0,89 N, alors que la vraie force n’est jamais négative. Essaie ensuite 40 Hz : le retard diminue, et plus de bourdonnement passe.',
        en: 'Clearly later: 47 ms after the true peak, instead of 11 ms. The hum has almost gone, but there is another price: the filtered shock goes down to −0.89 N, although the true force is never negative. Then try 40 Hz: the delay shrinks, and more hum gets through.',
      },
    },
    calculer: (v, langue) => calculer(v['fc']!, v['ordre']!, langue),
  },
};
export default definitions;
