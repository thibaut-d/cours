import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Résistance moyenne (MPa) d’un béton inventé : rapport eau sur ciment q, âge t en jours. */
export const resistance = (q: number, t: number) =>
  140 * Math.exp(-2.6 * q) * (1 - Math.exp(-(q - 0.25) / 0.05)) * Math.exp(0.25 * (1 - Math.sqrt(28 / t)));

/** Écart type d’un cube neuf d’une gâchée neuve : 3 MPa entre gâchées, 1 MPa entre cubes. */
export const PLANCHER = Math.sqrt(3 ** 2 + 1 ** 2);
/** Écarts de 80 cubes, en MPa, tirés une fois pour toutes (Python, graine 2026) ; les n premiers servent. */
// prettier-ignore
export const BRUIT = [-2.5, 0.8, -6.0, 4.4, 2.0, -0.9, -1.0, 1.0, -0.8, -0.7, 2.3, 1.6, -0.2, -0.3, 0.5, -1.9, -1.3, 1.7, -0.4, -4.3, -1.5, 2.1, -0.7, -0.5, 2.0, 5.8, -2.3, 4.3, -3.9, 0.6, -3.7, 4.3, 2.6, 3.6, -2.8, 2.2, -1.6, -1.4, 1.6, 2.8, 0.6, -2.0, -2.6, 4.6, 1.9, 2.3, 6.9, -2.6, 8.1, 10.0, 5.1, 2.6, -2.1, 3.1, -1.4, -0.1, -0.9, 0.9, 4.1, -1.8, -3.1, -3.2, -3.1, -4.5, -2.9, 4.1, -1.9, 0.8, -3.8, 0.5, -5.5, -2.2, 7.1, -1.8, 3.5, 1.4, -0.5, -2.1, 4.1, -0.6];
export const TAILLES = [2, 3, 5, 8, 10];
export const CUBES = [10, 20, 40, 80];
const FIN = Math.log(90);
const RECETTE = 0.5;
const regulier = (n: number) => Array.from({ length: n }, (_, i) => -1 + (2 * i) / (n - 1));
const age = (u: number) => Math.exp(((u + 1) / 2) * FIN);
const GRILLE = regulier(201);
const rms = (v: number[]) => Math.sqrt(v.reduce((s, a) => s + a * a, 0) / v.length);

/** Moindres carrés avec p coefficients en ln t : colonnes rendues perpendiculaires sur les cubes (Gram-Schmidt, deux passages). */
export function ajuster(p: number, n: number, bruit = BRUIT) {
  const u = regulier(n);
  const y = u.map((a, i) => resistance(RECETTE, age(a)) + bruit[i]!);
  const tous = [...u, ...GRILLE];
  const base: number[][] = [];
  const f = tous.map(() => 0);
  for (let k = 0; k < p; k++) {
    let c = k === 0 ? tous.map(() => 1) : base[k - 1]!.map((v, i) => v * tous[i]!);
    for (let passage = 0; passage < 2; passage++)
      for (const b of base) {
        let ombre = 0;
        for (let i = 0; i < n; i++) ombre += b[i]! * c[i]!;
        c = c.map((v, i) => v - ombre * b[i]!);
      }
    const longueur = Math.sqrt(c.slice(0, n).reduce((s, v) => s + v * v, 0));
    c = c.map((v) => v / longueur);
    base.push(c);
    let dose = 0;
    for (let i = 0; i < n; i++) dose += c[i]! * y[i]!;
    for (let i = 0; i < f.length; i++) f[i]! += dose * c[i]!;
  }
  const courbe = f.slice(n);
  const connue = rms(y.map((v, i) => v - f[i]!));
  const neuve = Math.sqrt(PLANCHER ** 2 + rms(courbe.map((v, i) => v - resistance(RECETTE, age(GRILLE[i]!)))) ** 2);
  return { cubes: u.map((a, i) => ({ x: age(a), y: y[i]! })), courbe: courbe.map((v, i) => ({ x: age(GRILLE[i]!), y: v })), connue, neuve };
}

function calculer(p: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const f = (v: number) => nombre(Math.abs(v) < 0.05 ? 0 : v, langue);
  const e = ajuster(p, n);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1, max: 100, pas: 1, log: true, nom: fr ? 'âge (jours)' : 'age (days)' },
      y: { min: 0, max: 60, pas: 10, nom: fr ? 'résistance (MPa)' : 'strength (MPa)' },
      series: [
        { nom: fr ? 'vraie moyenne, inconnue en pratique' : 'true mean, unknown in practice', genre: 'reference', points: GRILLE.map((u) => ({ x: age(u), y: resistance(RECETTE, age(u)) })) },
        { nom: fr ? 'courbe apprise' : 'learned curve', genre: 'second', points: e.courbe },
        { nom: fr ? 'cubes connus' : 'known cubes', genre: 'points', points: e.cubes },
      ],
    }),
    instant: () => (fr ? `${n} cubes connus, ${p} coefficients.` : `${n} known cubes, ${p} coefficients.`),
    bilan: fr
      ? `Erreur connue : ${f(e.connue)} MPa. Erreur neuve : ${f(e.neuve)} MPa. Aucune courbe ne descend sous ${f(PLANCHER)} MPa sur des cubes neufs : c’est la dispersion du béton lui-même.`
      : `Known error: ${f(e.connue)} MPa. New error: ${f(e.neuve)} MPa. No curve can go below ${f(PLANCHER)} MPa on new cubes: that is the scatter of the concrete itself.`,
  };
}

const definitions: Record<string, Definition> = {
  'cubes-et-coefficients': {
    titre: { fr: 'Quatre fois plus de cubes', en: 'Four times as many cubes' },
    reglages: {
      p: { nom: { fr: 'Taille du modèle, en coefficients', en: 'Model size, in coefficients' }, choix: choix(TAILLES, ''), defaut: 10 },
      n: { nom: { fr: 'Cubes connus', en: 'Known cubes' }, choix: choix(CUBES, ''), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Dix coefficients, dix cubes : la courbe passe par tous les points. Erreur connue 0,0 MPa, erreur neuve 7,3 MPa. On garde dix coefficients et on écrase 40 cubes. Que deviennent les deux erreurs ?',
        en: 'Ten coefficients, ten cubes: the curve goes through every point. Known error 0.0 MPa, new error 7.3 MPa. We keep ten coefficients and crush 40 cubes. What happens to the two errors?',
      },
      choix: [
        { fr: 'L’erreur connue reste à 0 et l’erreur neuve baisse', en: 'The known error stays at 0 and the new error falls' },
        { fr: 'L’erreur connue monte et l’erreur neuve baisse', en: 'The known error rises and the new error falls' },
        { fr: 'Les deux erreurs montent', en: 'Both errors rise' },
      ],
      bonne: 1,
      essai: { p: 10, n: 40 },
      consigne: { fr: 'Vérifie : garde 10 coefficients et choisis 40 cubes.', en: 'Check it: keep 10 coefficients and choose 40 cubes.' },
      explication: {
        fr: 'L’erreur connue monte de 0,0 à 2,4 MPa : avec dix coefficients, la courbe ne peut plus passer par 40 points, donc elle suit moins le hasard de chacun. L’erreur neuve tombe de 7,3 à 3,2 MPa : à l’arrondi près, c’est la dispersion du béton lui-même. Une erreur connue plus grande peut donc être une bonne nouvelle. Essaie ensuite 3 coefficients : avec 10 cubes, on était déjà à 3,2 MPa. Et avec 80 cubes et 10 coefficients, on remonte à 3,4 MPa : un seul tirage garde sa part de hasard.',
        en: 'The known error rises from 0.0 to 2.4 MPa: with ten coefficients, the curve can no longer go through 40 points, so it follows the chance part of each one less closely. The new error drops from 7.3 to 3.2 MPa: to rounding, that is the scatter of the concrete itself. A larger known error can therefore be good news. Then try 3 coefficients: with 10 cubes, we were already at 3.2 MPa. And with 80 cubes and 10 coefficients, we go back up to 3.4 MPa: a single draw keeps its share of chance.',
      },
    },
    calculer: (v, langue) => calculer(v['p']!, v['n']!, langue),
  },
};
export default definitions;
