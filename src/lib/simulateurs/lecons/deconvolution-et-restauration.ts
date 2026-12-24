import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Une ligne de 64 pixels, en photons : deux traits de 3 pixels séparés par 3 pixels, puis un plateau. */
export const N = 64;
export const LIGNE = Array.from({ length: N }, (_, i) => ((i >= 24 && i < 27) || (i >= 30 && i < 33) ? 300 : i >= 44 && i < 56 ? 175 : 50));
/** Un seul tirage de bruit, d’écart type 1 (graine [2026, 81, 1]). */
export const TIRAGE = [
  1.14, 0.36, -1.58, -0.18, 0.99, 0.83, -0.61, 0.12, -0.29, 2.23, -1.49, -0.59, 0.92, -0.04, -0.65, -2.4,
  -0.77, -1.57, -0.21, 1.65, 0.89, -0.21, 0.86, 1.18, -0.74, -0.82, -0.42, -0.33, 0.77, -0.76, -0.23, 0.53,
  0.29, -1.26, 2.03, -1.95, -0.16, 0.34, -0.28, 0.26, 0.38, 0.68, 0.93, -0.4, 0.69, 1.86, 0.93, -1.53,
  -0.01, -0.41, 0.88, -0.67, -1.25, 0.04, 1.02, -0.09, 0.5, -0.86, 0.68, -0.95, -0.54, 0.28, -0.18, 0.74,
];
export const FLOUS = [1, 2, 4], BRUITS = [1, 3, 10], DOSES = [0.003, 0.01, 0.03, 0.1, 0.3];

const COS = Array.from({ length: N }, (_, k) => Math.cos((2 * Math.PI * k) / N));
/** Spectre réel d’un noyau symétrique, puis noyau d’un spectre réel symétrique (à 1/N près). */
const spectre = (h: number[]) => h.map((_, k) => h.reduce((s, v, i) => s + v * COS[(i * k) % N]!, 0));
const filtrer = (h: number[], x: number[]) => x.map((_, i) => h.reduce((s, v, k) => s + v * x[(i - k + N) % N]!, 0));

/** Réponse impulsionnelle gaussienne, de somme 1, sur la ligne refermée en boucle. */
export function noyau(s: number): number[] {
  const h = Array.from({ length: N }, (_, i) => Math.exp(-(Math.min(i, N - i) ** 2) / (2 * s * s)));
  const somme = h.reduce((a, b) => a + b, 0);
  return h.map((v) => v / somme);
}
/** Filtre de Tikhonov H / (H² + β²·|D|²), écrit comme un noyau. */
export function filtre(s: number, beta: number): number[] {
  const w = spectre(noyau(s)).map((H, k) => H / (H * H + beta * beta * 4 * Math.sin((Math.PI * k) / N) ** 2));
  return spectre(w).map((v) => v / N);
}
const moyenne = (x: number[], a: number) => (x[a]! + x[a + 1]! + x[a + 2]!) / 3;
/** Creux entre les deux traits, en % du vrai (250 photons). */
export const creux = (x: number[]) => ((moyenne(x, 24) + moyenne(x, 30)) / 2 - moyenne(x, 27)) / 2.5;

export function essai(s: number, b: number, beta: number) {
  const y = filtrer(noyau(s), LIGNE).map((v, i) => v + b * TIRAGE[i]!), g = filtre(s, beta), x = filtrer(g, y);
  // Le creux est une somme pondérée des mesures : son écart type se calcule sans tirage.
  const poids = Array.from({ length: N }, (_, i) => (i >= 27 && i < 30 ? -1 / 750 : (i >= 24 && i < 33 ? 1 / 1500 : 0)) * 100);
  const hasard = b * Math.sqrt(filtrer(g, poids).reduce((a, v) => a + v * v, 0));
  const erreur = Math.sqrt(x.reduce((a, v, i) => a + (v - LIGNE[i]!) ** 2, 0) / N), c = creux(x);
  return { x, y, creux: c, hasard, erreur, separes: c > 2 * hasard && c > 10 };
}

function calculer(s: number, b: number, beta: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number) => nombre(v, langue, 0), e = essai(s, b, beta);
  const points = (v: number[]) => v.map((w, i) => ({ x: i, y: w }));
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 64, pas: 16, nom: fr ? 'numéro du pixel' : 'pixel number' },
      y: { min: -100, max: 500, pas: 100, nom: 'photons' },
      series: [
        { nom: fr ? 'photo floue' : 'blurred photo', genre: 'points', points: points(e.y) },
        { nom: fr ? 'vraie ligne' : 'true line', genre: 'reference', points: points(LIGNE) },
        { nom: fr ? 'ligne restaurée' : 'restored line', genre: 'calcul', points: points(e.x) },
      ],
    }),
    instant: () => {
      const [bas, haut] = [Math.min(...e.x), Math.max(...e.x)];
      const dehors = bas < -100 || haut > 500 ? (fr ? ' Une partie sort du cadre.' : ' Part of it is outside the frame.') : '';
      return (fr ? `Ligne restaurée : de ${n(bas)} à ${n(haut)} photons.` : `Restored line: from ${n(bas)} to ${n(haut)} photons.`) + dehors;
    },
    bilan: [
      fr
        ? `Creux entre les deux traits : ${n(e.creux)} % du vrai ; le hasard du bruit le fait varier, avec un écart type de ${n(e.hasard)} points.`
        : `Gap between the two lines: ${n(e.creux)}% of the true one; the noise makes it vary, with a standard deviation of ${n(e.hasard)} points.`,
      e.separes
        ? fr ? 'Le creux dépasse 10 % et deux écarts types : les deux traits se distinguent.' : 'The gap is above 10% and above two standard deviations: the two lines can be told apart.'
        : fr ? 'Le creux ne dépasse pas à la fois 10 % et deux écarts types : les deux traits ne sont pas séparés.' : 'The gap is not above both 10% and two standard deviations: the two lines are not separated.',
      fr ? `Erreur typique sur toute la ligne : ${n(e.erreur)} photons.` : `Typical error over the whole line: ${n(e.erreur)} photons.`,
    ].join(' '),
  };
}

const definitions: Record<string, Definition> = {
  'flou-bruit-et-detail': {
    titre: { fr: 'Retrouve les deux traits', en: 'Recover the two lines' },
    reglages: {
      s: { nom: { fr: 'Largeur du flou (σ)', en: 'Blur width (σ)' }, choix: choix(FLOUS, 'px'), defaut: 2 },
      b: { nom: { fr: 'Bruit (écart type)', en: 'Noise (standard deviation)' }, choix: choix(BRUITS, 'photons').map((c) => (c.valeur === 1 ? { valeur: 1, nom: { fr: '1 photon', en: '1 photon' } } : c)), defaut: 1 },
      d: { nom: { fr: 'Dose (β)', en: 'Dose (β)' }, choix: choix(DOSES, ''), defaut: 0.03 },
    },
    prediction: {
      question: {
        fr: 'Au départ, σ = 2 pixels et le bruit vaut 1 photon : les deux traits se distinguent. On abîme la photo d’une seule façon, puis on essaie les cinq doses. Quel changement empêche de séparer les deux traits, quelle que soit la dose proposée ?',
        en: 'At the start, σ = 2 pixels and the noise is 1 photon: the two lines can be told apart. We spoil the photo in one way only, then we try all five doses. Which change stops us separating the two lines, whichever dose we choose?',
      },
      choix: [
        { fr: 'Dix fois plus de bruit', en: 'Ten times more noise' },
        { fr: 'Un flou deux fois plus large', en: 'A blur twice as wide' },
        { fr: 'Aucun des deux : une des doses convient toujours', en: 'Neither: one of the doses always works' },
      ],
      bonne: 1,
      essai: { s: 4, b: 1, d: 0.003 },
      consigne: {
        fr: 'Vérifie : essaie d’abord un bruit de 10 photons, puis reviens à 1. Mets ensuite le flou à 4 pixels et descends jusqu’à la dose 0,003.',
        en: 'Check it: first try a noise of 10 photons, then go back to 1. Next, set the blur to 4 pixels and lower the dose down to 0.003.',
      },
      explication: { fr: 'Avec dix fois plus de bruit, la dose 0,1 garde encore 48 % du creux, pour un écart type de 9 points : les deux traits se distinguent. Avec σ = 4, la dose 0,003 n’en montre que 3 % dans ce tirage, et le hasard pèse 24 points : le creux se noie dans le bruit. Ici, aucune des cinq doses ne les sépare. Avec 2 000 autres tirages, une des doses au moins dépasse le seuil dans 16 % des cas, souvent par chance ; avec un bruit de 10 et σ = 2, presque toujours. Deux traits qui se répètent tous les 6 pixels dépendent surtout de l’onde de période 6. Le flou de 2 pixels en laisse 11 %, celui de 4 pixels 0,02 % : environ 700 fois moins. Dix fois plus de bruit, c’est seulement dix fois plus. Autres détails, autres flous : refais le calcul.', en: 'With ten times more noise, dose 0.1 still keeps 48% of the gap, with a standard deviation of 9 points: the two lines can be told apart. With σ = 4, dose 0.003 shows only 3% of it in this draw, and chance weighs 24 points: the gap is drowned in noise. Here, none of the five doses separates them. With 2,000 other draws, at least one dose passes the limit in 16% of cases, often by luck; with a noise of 10 and σ = 2, almost always. Two lines that repeat every 6 pixels depend mostly on the wave of period 6. The 2-pixel blur leaves 11% of it, the 4-pixel blur 0.02%: about 700 times less. Ten times more noise is only ten times more. For other details or other blurs, do the calculation again.' },
    },
    calculer: (v, langue) => calculer(v['s']!, v['b']!, v['d']!, langue),
  },
};
export default definitions;
