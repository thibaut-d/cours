import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export type Vecteur = [number, number, number];
/** On s’arrête quand l’angle entre x et v₁ passe sous cette valeur (degrés), ou après `MAX` tours. */
export const TOL = 1e-4;
export const MAX = 10_000;
/** Directions propres, à diviser par 3 : v₁ (valeur 10), v₂ (valeur réglable), v₃ (valeur 1). */
export const V: [Vecteur, Vecteur, Vecteur] = [[1, 2, 2], [2, 1, -2], [2, -2, 1]];
export const DEPARTS: Vecteur[] = [[1, 0, 0], [2, -1, 0]]; // ordinaire ; perpendiculaire à v₁

/** Matrice symétrique de valeurs propres 10, l2 et 1. */
export const matrice = (l2: number): Vecteur[] =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => (10 * V[0][i]! * V[0][j]! + l2 * V[1][i]! * V[1][j]! + V[2][i]! * V[2][j]!) / 9) as Vecteur);
const TANGENTE = Math.tan((TOL * Math.PI) / 180);
export type Fin = 'v1' | 'ailleurs' | 'saute';
/**
 * Puissance itérée : x devient A · x, ramené à la longueur 1. `angle(k)` : degrés entre x et la droite de v₁ après k tours.
 * `fin` : posé sur v₁, posé sur une autre direction propre, ou jamais posé. Tout en nombres simples : 10 000 tours restent rapides.
 */
export function iterer(l2: number, depart: Vecteur) {
  const [[a, b, c], [, d, e], [, , f]] = matrice(l2) as [Vecteur, Vecteur, Vecteur];
  const tangentes = new Float64Array(MAX + 1); // de l’angle : juste aussi quand il est minuscule
  let [x, y, z] = depart, tours = 0, valeur = 0, reste = 0;
  let n = Math.sqrt(x * x + y * y + z * z);
  for (; ; tours++) {
    x /= n;
    y /= n;
    z /= n;
    const p1 = Math.abs(x + 2 * y + 2 * z), p2 = 2 * x + y - 2 * z, p3 = 2 * x - 2 * y + z;
    const t = Math.sqrt(p2 * p2 + p3 * p3) / p1;
    tangentes[tours] = t;
    const u = a * x + b * y + c * z, v = b * x + d * y + e * z, w = c * x + e * y + f * z;
    if (t < TANGENTE || tours === MAX) {
      valeur = x * u + y * v + z * w;
      reste = Math.hypot(u - valeur * x, v - valeur * y, w - valeur * z);
      break;
    }
    n = Math.sqrt(u * u + v * v + w * w);
    x = u;
    y = v;
    z = w;
  }
  const fin: Fin = tangentes[tours]! < TANGENTE ? 'v1' : reste < 1e-6 ? 'ailleurs' : 'saute';
  return { tours, angle: (k: number) => (Math.atan(tangentes[k]!) * 180) / Math.PI, valeur, fin };
}

function points(fin: number, angle: (k: number) => number): Point[] {
  const sortie: Point[] = [];
  let avant = 0;
  for (let j = 0; j <= 200; j++) {
    const k = Math.round(fin ** (j / 200));
    if (k !== avant) sortie.push({ x: k, y: angle(k) });
    avant = k;
  }
  return sortie;
}

function calculer(l2: number, d: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { tours: k, angle, valeur, fin } = iterer(l2, DEPARTS[d]!);
  const e = (v: number, c = 0) => nombre(v, langue, c);
  const tours = e(k), reste = e(angle(k), 1), l = e(l2, l2 === 9.9 ? 1 : 0);
  const bilans: Record<Fin, string> = {
    v1: fr
      ? `Il faut ${tours} tours pour que l’angle passe sous ${e(TOL, 4)}°.${d ? ' Au départ, x ne contenait rien de v₁ : seuls les arrondis en ont apporté un peu.' : ''}`
      : `It takes ${tours} rounds for the angle to fall below ${e(TOL, 4)}°.${d ? ' At the start, x contained nothing of v₁: only rounding brought in a little of it.' : ''}`,
    ailleurs: fr
      ? `Après ${tours} tours, x est encore à ${reste}° de v₁. Il s’est posé sur une autre direction propre, de valeur ${e(valeur, l2 === 9.9 ? 1 : 0)}.`
      : `After ${tours} rounds, x is still ${reste}° away from v₁. It has settled on another eigenvector direction, with eigenvalue ${e(valeur, l2 === 9.9 ? 1 : 0)}.`,
    saute: fr
      ? `Après ${tours} tours, x est encore à ${reste}° de v₁. Il saute sans fin d’une direction à une autre : aucune des deux n’est une direction propre.`
      : `After ${tours} rounds, x is still ${reste}° away from v₁. It keeps jumping from one direction to another: neither is an eigenvector direction.`,
  };
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1, max: 1e4, pas: 1, log: true, nom: fr ? 'tours' : 'rounds' },
      y: { min: 1e-4, max: 1e3, pas: 1, log: true, nom: fr ? 'angle entre x et v₁ (degrés)' : 'angle between x and v₁ (degrees)' },
      series: [{ nom: 'angle', genre: 'calcul', points: points(k, angle) }],
    }),
    instant: () =>
      fr
        ? `Valeurs propres : 10, ${l} et 1. Départ : ${d ? 'perpendiculaire à v₁, x = (2 ; −1 ; 0)' : 'ordinaire, x = (1 ; 0 ; 0)'}.`
        : `Eigenvalues: 10, ${l} and 1. Start: ${d ? 'perpendicular to v₁, x = (2, −1, 0)' : 'ordinary, x = (1, 0, 0)'}.`,
    bilan: bilans[fin],
  };
}

const definitions: Record<string, Definition> = {
  'vitesse-des-puissances': {
    titre: { fr: 'Combien de tours pour trouver la direction ?', en: 'How many rounds to find the direction?' },
    reglages: {
      l2: {
        nom: { fr: 'Deuxième valeur propre', en: 'Second eigenvalue' },
        choix: [5, 9, 9.9, 10, -10].map((valeur) => ({ valeur, nom: { fr: String(valeur).replace('.', ',').replace('-', '−'), en: String(valeur).replace('-', '−') } })),
        defaut: 5,
      },
      depart: {
        nom: { fr: 'Départ', en: 'Start' },
        choix: [
          { valeur: 0, nom: { fr: 'ordinaire', en: 'ordinary' } },
          { valeur: 1, nom: { fr: 'perpendiculaire à v₁', en: 'perpendicular to v₁' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Les valeurs propres sont 10, 5 et 1. Il faut 21 tours pour trouver v₁ à 0,0001° près. On remplace 5 par 9. Combien de tours ?',
        en: 'The eigenvalues are 10, 5 and 1. It takes 21 rounds to find v₁ to within 0.0001°. We replace 5 with 9. How many rounds?',
      },
      choix: [
        { fr: 'Environ 40, deux fois plus', en: 'About 40, twice as many' },
        { fr: 'Environ 130, six fois plus', en: 'About 130, six times as many' },
        { fr: 'Environ 1 000, cinquante fois plus', en: 'About 1,000, fifty times as many' },
      ],
      bonne: 1,
      essai: { l2: 9, depart: 0 },
      consigne: { fr: 'Vérifie : garde le départ ordinaire et choisis 9.', en: 'Check it: keep the ordinary start and choose 9.' },
      explication: {
        fr: 'Il faut 133 tours. À chaque tour, la part de v₂ rapportée à celle de v₁ est multipliée par 9/10 au lieu de 5/10 : elle s’efface bien plus lentement. Essaie 9,9, puis −10, puis le départ perpendiculaire.',
        en: 'It takes 133 rounds. In each round, the share of v₂ relative to that of v₁ is multiplied by 9/10 instead of 5/10: it fades much more slowly. Try 9.9, then −10, then the perpendicular start.',
      },
    },
    calculer: (v, langue) => calculer(v['l2']!, v['depart']!, langue),
  },
};
export default definitions;
