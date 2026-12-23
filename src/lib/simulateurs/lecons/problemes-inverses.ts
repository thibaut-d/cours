import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** 48 relevés fabriqués (graine [2026, 49]) : échauffement en °C, une valeur par demi-heure. */
export const RELEVES = [
  0.11, -0.12, -0.06, -0.05, 0.01, 0.08, 0, 0.11, -0.05, -0.08, 0.07, 0.18, 0.4, 0.84, 1.4, 1.91, 2.48, 3.05, 3.79, 3.94, 3.81, 3.88, 3.55, 3.57,
  3.56, 3.24, 3.34, 2.95, 3.11, 2.73, 2.64, 2.41, 2.41, 2.11, 2.35, 2.34, 2.78, 3.29, 3.88, 4.52, 5.09, 5.8, 6.49, 7.4, 7.76, 8.46, 9.04, 9.49,
];
export const N = RELEVES.length;
/** Écart type du bruit de ces relevés, en °C. */
export const SIGMA = 0.1;

/** Échauffement lu par la sonde, en °C, u heures après l’allumage de 1 kW (pièce : 25 °C/kW et 10 h ; sonde : 1 h). */
export const montee = (u: number) => (u <= 0 ? 0 : 25 * (1 - (10 * Math.exp(-u / 10) - Math.exp(-u)) / 9));
/** Case (i, j) : effet, au relevé i, de 1 kW pendant la demi-heure j. */
export const A = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => montee((i - j + 1) / 2) - montee((i - j) / 2)));

/** Vrai programme de chauffage, inventé, en kW, t en heures. */
export const puissance = (t: number) => (t > 17 / 3 && t < 55 / 6 ? 0.6 : 0) + 0.8 * Math.min(1, Math.max(0, (t - 16.5) / 2));
/** Le même, pour le dessin : une ligne brisée. */
export const LIGNE: Point[] = [[0, 0], [17 / 3, 0], [17 / 3, 0.6], [55 / 6, 0.6], [55 / 6, 0], [16.5, 0], [18.5, 0.8], [24, 0.8]].map(([x, y]) => ({ x: x!, y: y! }));
const MINUTES = Array.from({ length: 1440 }, (_, m) => puissance((m + 0.5) / 60));
/** Puissance moyenne de chaque demi-heure. */
export const VRAI = Array.from({ length: N }, (_, k) => MINUTES.slice(30 * k, 30 * k + 30).reduce((s, v) => s + v, 0) / 30);
/** Relevés sans bruit, calculés minute par minute, pas avec A. */
export const EXACT = Array.from({ length: N }, (_, i) => MINUTES.reduce((s, p, m) => (p ? s + p * (montee((i + 1) / 2 - m / 60) - montee((i + 1) / 2 - (m + 1) / 60)) : s), 0));

/** Moindres carrés par miroirs de Householder. */
export function moindresCarres(M: number[][], b: number[]): number[] {
  const R = M.map((l, i) => [...l, b[i]!]);
  const n = M[0]!.length;
  for (let k = 0; k < n; k++) {
    let norme = 0;
    for (let i = k; i < R.length; i++) norme += R[i]![k]! ** 2;
    norme = Math.sqrt(norme) * (R[k]![k]! < 0 ? -1 : 1);
    const w = R.map((l, i) => (i < k ? 0 : l[k]!));
    w[k]! += norme;
    const ww = w.reduce((s, v) => s + v * v, 0);
    if (!ww) continue;
    for (let j = k; j <= n; j++) {
      let d = 0;
      for (let i = k; i < R.length; i++) d += w[i]! * R[i]![j]!;
      d *= 2 / ww;
      for (let i = k; i < R.length; i++) R[i]![j]! -= d * w[i]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let k = n - 1; k >= 0; k--) x[k] = (R[k]![n]! - x.reduce((s, v, j) => (j > k ? s + R[k]![j]! * v : s), 0)) / R[k]![k]!;
  return x;
}
/** Tikhonov : lignes β ajoutées sous A. `lisse` pénalise les différences entre voisins au lieu des tailles. */
export function tikhonov(beta: number, y: number[], lisse = false): number[] {
  if (!beta) return moindresCarres(A, y);
  const L = Array.from({ length: lisse ? N - 1 : N }, (_, i) => Array.from({ length: N }, (_, j) => (lisse ? (j === i ? -beta : j === i + 1 ? beta : 0) : i === j ? beta : 0)));
  return moindresCarres([...A, ...L], [...y, ...L.map(() => 0)]);
}
export const rms = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
export const moins = (a: number[], b: number[]) => a.map((v, i) => v - b[i]!);
export const appliquer = (x: number[]) => A.map((l) => l.reduce((s, a, j) => s + a * x[j]!, 0));
/** Le même tirage de bruit, ramené à l’écart type voulu. */
export const releves = (sigma: number) => EXACT.map((v, i) => v + ((RELEVES[i]! - v) * sigma) / SIGMA);
export const marches = (x: number[]): Point[] => x.flatMap((y, k) => [{ x: k / 2, y }, { x: (k + 1) / 2, y }]);

export const BRUITS = [0, 0.01, 0.1, 0.2];
export const DOSES = [0, 0.1, 0.4, 0.8, 3.2];
export function essai(sigma: number, beta: number) {
  const y = releves(sigma);
  const x = tikhonov(beta, y);
  const sans = sigma ? tikhonov(beta, EXACT) : x;
  return { x, erreur: rms(moins(x, VRAI)), sans: rms(moins(sans, VRAI)), bruit: rms(moins(x, sans)), ecart: rms(moins(y, appliquer(x))) };
}

function calculer(sigma: number, beta: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, c = 2) => nombre(v, langue, c);
  const e = essai(sigma, beta);
  const erreurs = DOSES.map((b) => (b === beta ? e.erreur : essai(sigma, b).erreur));
  const mieux = DOSES[erreurs.indexOf(Math.min(...erreurs))]!;
  const [bas, haut] = [Math.min(...e.x), Math.max(...e.x)];
  const sort = bas < -1 || haut > 1.5;
  const phrases = fr
    ? [
        `Erreur typique : ${n(e.erreur)} kW.`,
        sigma ? `Avec les mêmes relevés sans bruit, elle serait de ${n(e.sans)} kW ; le bruit déplace la réponse de ${n(e.bruit)} kW.` : 'Ces relevés sont sans bruit.',
        `La réponse s’écarte des relevés de ${n(e.ecart)} °C.`,
        beta === mieux
          ? 'Pour ce bruit, c’est la meilleure des cinq doses.'
          : beta > mieux
            ? 'Trop aplati : pour ce bruit, une dose plus faible se trompe moins.'
            : sigma
              ? 'Trop bruité : une dose plus forte se trompe moins.'
              : 'Même sans bruit, une petite dose aide : découper le temps en demi-heures crée déjà une erreur, et le calcul l’amplifie.',
        sort ? `La réponse va de ${n(bas, 1)} à ${n(haut, 1)} kW : elle sort du cadre.` : '',
      ]
    : [
        `Typical error: ${n(e.erreur)} kW.`,
        sigma ? `With the same readings without noise, it would be ${n(e.sans)} kW; the noise shifts the answer by ${n(e.bruit)} kW.` : 'These readings are noise-free.',
        `The answer misses the readings by ${n(e.ecart)} °C.`,
        beta === mieux
          ? 'For this noise, it is the best of the five doses.'
          : beta > mieux
            ? 'Too flat: for this noise, a smaller dose is less wrong.'
            : sigma
              ? 'Too noisy: a larger dose is less wrong.'
              : 'Even without noise, a small dose helps: cutting time into half-hours already creates an error, and the calculation amplifies it.',
        sort ? `The answer runs from ${n(bas, 1)} to ${n(haut, 1)} kW: it leaves the frame.` : '',
      ];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 24, pas: 4, nom: fr ? 'heure' : 'time (h)' },
      y: { min: -1, max: 1.5, pas: 0.5, nom: fr ? 'puissance (kW)' : 'power (kW)' },
      series: [
        { nom: fr ? 'réponse calculée' : 'calculated answer', genre: 'calcul', points: marches(e.x) },
        { nom: fr ? 'vrai chauffage' : 'true heating', genre: 'reference', points: LIGNE },
      ],
    }),
    instant: () => (fr ? `Réponse calculée : 48 puissances, de ${n(bas)} à ${n(haut)} kW.` : `Calculated answer: 48 powers, from ${n(bas)} to ${n(haut)} kW.`),
    bilan: phrases.filter(Boolean).join(' '),
  };
}

const libelle = (v: number, unite: string, zero: { fr: string; en: string }) => ({
  valeur: v,
  nom: v ? { fr: `${v.toLocaleString('fr')} ${unite}`, en: `${v.toLocaleString('en')} ${unite}` } : zero,
});
const definitions: Record<string, Definition> = {
  'dose-et-sonde': {
    titre: { fr: 'Retrouver le chauffage', en: 'Recovering the heating' },
    reglages: {
      s: { nom: { fr: 'Bruit des relevés', en: 'Noise in the readings' }, choix: BRUITS.map((v) => libelle(v, '°C', { fr: 'aucun', en: 'none' })), defaut: 0.1 },
      b: { nom: { fr: 'Dose β', en: 'Dose β' }, choix: DOSES.map((v) => libelle(v, '°C/kW', { fr: 'aucune', en: 'none' })), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Avec un bruit de 0,1 °C et une dose de 0,8 °C/kW, l’erreur typique est de 0,12 kW. On installe une sonde dix fois moins bruitée, 0,01 °C, sans toucher à la dose. Que devient l’erreur ?',
        en: 'With a noise of 0.1 °C and a dose of 0.8 °C/kW, the typical error is 0.12 kW. We fit a probe with ten times less noise, 0.01 °C, and leave the dose alone. What happens to the error?',
      },
      choix: [
        { fr: 'Elle est divisée par dix, comme le bruit', en: 'It is divided by ten, like the noise' },
        { fr: 'Elle est divisée par deux environ', en: 'It is roughly halved' },
        { fr: 'Elle ne change presque pas', en: 'It hardly changes' },
      ],
      bonne: 2,
      essai: { s: 0.01, b: 0.8 },
      consigne: { fr: 'Vérifie : choisis un bruit de 0,01 °C et une dose de 0,8 °C/kW.', en: 'Check it: choose a noise of 0.01 °C and a dose of 0.8 °C/kW.' },
      explication: {
        fr: '0,11 kW au lieu de 0,12. Avec cette dose, le bruit ne comptait déjà presque plus : il déplaçait la réponse de 0,03 kW. Presque toute l’erreur vient de la dose, qui rabote aussi les vraies variations. Une meilleure sonde ne sert que si l’on baisse la dose : à 0,1 °C/kW, l’erreur tombe à 0,05 kW.',
        en: '0.11 kW instead of 0.12. With this dose, the noise hardly mattered any more: it shifted the answer by 0.03 kW. Nearly all the error comes from the dose, which also planes down the real variations. A better probe only helps if you lower the dose: at 0.1 °C/kW, the error falls to 0.05 kW.',
      },
    },
    calculer: (v, langue) => calculer(v['s']!, v['b']!, langue),
  },
};
export default definitions;
