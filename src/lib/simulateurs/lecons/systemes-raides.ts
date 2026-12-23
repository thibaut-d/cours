import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pièce à deux températures : pertes 40 W/K, échange air-murs 200 W/K, murs 1,34 MJ/K. Temps en heures. */
export const MURS = 1.34;
export const DEHORS = 5;
export type Etat = [number, number];
export type Matrice = [number, number, number, number];
/** Écarts de départ avec le dehors : l’air et les murs à 20 °C. */
export const DEPART: Etat = [15, 15];
/** Matrice A de u′ = A · u, par heure ; `c` est la capacité de l’air, en MJ/K. */
export const matrice = (c = 0.1): Matrice => [-0.0036 * (240 / c), 0.0036 * (200 / c), 0.0036 * (200 / MURS), -0.0036 * (200 / MURS)];
/** Valeurs propres, la rapide puis la lente, par heure. */
export function valeursPropres([a, b, c, d]: Matrice): [number, number] {
  const [m, q] = [(a + d) / 2, Math.sqrt(((a - d) / 2) ** 2 + b * c)];
  return [m - q, m + q];
}

export type NomMethode = 'euler' | 'rk4' | 'implicite' | 'trapezes';
/** Facteur G(z) de chaque méthode, pour z = h · λ réel. */
export const FACTEURS: Record<NomMethode, (z: number) => number> = {
  euler: (z) => 1 + z,
  rk4: (z) => 1 + z + z ** 2 / 2 + z ** 3 / 6 + z ** 4 / 24,
  implicite: (z) => 1 / (1 - z),
  trapezes: (z) => (1 + z / 2) / (1 - z / 2),
};

const fois = ([a, b, c, d]: Matrice, [x, y]: Etat): Etat => [a * x + b * y, c * x + d * y];
/** u + h · p */
const plus = (u: Etat, h: number, p: Etat): Etat => [u[0] + h * p[0], u[1] + h * p[1]];
/** Résout (I − h · A) · v = b. */
function resoudre([a, b, c, d]: Matrice, h: number, [x, y]: Etat): Etat {
  const [p, q, r, s] = [1 - h * a, -h * b, -h * c, 1 - h * d];
  const det = p * s - q * r;
  return [(s * x - q * y) / det, (p * y - r * x) / det];
}
export function pas(m: NomMethode, A: Matrice, u: Etat, h: number): Etat {
  if (m === 'implicite') return resoudre(A, h, u);
  if (m === 'trapezes') return resoudre(A, h / 2, plus(u, h / 2, fois(A, u)));
  const a = fois(A, u);
  if (m === 'euler') return plus(u, h, a);
  const b = fois(A, plus(u, h / 2, a));
  const c = fois(A, plus(u, h / 2, b));
  const d = fois(A, plus(u, h, c));
  return plus(u, h / 6, [a[0] + 2 * b[0] + 2 * c[0] + d[0], a[1] + 2 * b[1] + 2 * c[1] + d[1]]);
}
/** Tous les écarts, départ compris ; `h` et `duree` en heures. */
export function avancer(m: NomMethode, A: Matrice, h: number, duree: number, u0 = DEPART): Etat[] {
  const etats = [u0];
  for (let i = 0; i < Math.round(duree / h); i++) etats.push(pas(m, A, etats[i]!, h));
  return etats;
}
/** Solution exacte, par les deux directions propres. */
export function exacte(A: Matrice, t: number, u0 = DEPART): Etat {
  const [r, l] = valeursPropres(A);
  const [er, el] = [Math.exp(r * t), Math.exp(l * t)];
  const w = fois(A, u0);
  const f = (i: 0 | 1) => (er * (w[i] - l * u0[i]) - el * (w[i] - r * u0[i])) / (r - l);
  return [f(0), f(1)];
}

const NOMS: Record<NomMethode, Record<Langue, string>> = {
  euler: { fr: 'Euler explicite', en: 'explicit Euler' },
  rk4: { fr: 'RK4', en: 'RK4' },
  implicite: { fr: 'Euler implicite', en: 'implicit Euler' },
  trapezes: { fr: 'trapèzes', en: 'trapezoidal' },
};
const LISTE: NomMethode[] = ['euler', 'rk4', 'implicite', 'trapezes'];
export const DUREE = 10;

/** Une température ou un écart ; au-delà de 1 000, le nombre n’a plus de sens. */
export function degres(v: number, langue: Langue, chiffres = 1): string {
  const fr = langue === 'fr';
  if (Math.abs(v) < 1000) return `${nombre(v, langue, chiffres)} °C`;
  if (v < 0) return fr ? 'moins de −1 000 °C' : 'below −1,000 °C';
  return fr ? 'plus de 1 000 °C' : 'over 1,000 °C';
}
function heure(minutes: number, langue: Langue): string {
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, '0')}${langue === 'en' ? ' min' : ''}` : `${h} h`;
}

function piece(m: NomMethode, minutes: number, c: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const A = matrice(c);
  const h = minutes / 60;
  const calcul = avancer(m, A, h, DUREE).map((u) => u[0] + DEHORS);
  const vrai = calcul.map((_, i) => exacte(A, i * h)[0] + DEHORS);
  const courbe = Array.from({ length: 201 }, (_, i) => ({ x: i / 20, y: exacte(A, i / 20)[0] + DEHORS }));
  const explose = Math.abs(FACTEURS[m](h * valeursPropres(A)[0])) > 1;
  const ecarts = calcul.map((v, i) => Math.abs(v - vrai[i]!));
  const [fin, pire] = [ecarts.at(-1)!, Math.max(...ecarts)];
  return {
    images: calcul.length,
    dessin: (i) => ({
      x: { min: 0, max: DUREE, pas: 2, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 0, max: 30, pas: 10, nom: fr ? 'air (°C)' : 'air (°C)' },
      series: [
        { nom: fr ? 'vraie température' : 'true temperature', genre: 'reference', points: courbe },
        { nom: NOMS[m][langue], genre: 'calcul', points: calcul.slice(0, i + 1).map((y, k) => ({ x: k * h, y })) },
      ],
    }),
    instant: (i) =>
      fr
        ? `Après ${heure(i * minutes, 'fr')} : air calculé ${degres(calcul[i]!, 'fr')}, vraie température ${degres(vrai[i]!, 'fr')}.`
        : `After ${heure(i * minutes, 'en')}: calculated air ${degres(calcul[i]!, 'en')}, true temperature ${degres(vrai[i]!, 'en')}.`,
    bilan: explose
      ? fr
        ? `L’écart avec la vraie température grandit sans fin : ${degres(fin, 'fr', 2)} à 10 h. Le calcul explose.`
        : `The gap from the true temperature grows without end: ${degres(fin, 'en', 2)} at 10 h. The calculation blows up.`
      : fr
        ? `Le calcul n’explose pas. Son plus grand écart avec la vraie température est de ${degres(pire, 'fr', 2)}. À 10 h, il reste ${degres(fin, 'fr', 2)}.`
        : `The calculation does not blow up. Its largest gap from the true temperature is ${degres(pire, 'en', 2)}. At 10 h, ${degres(fin, 'en', 2)} is left.`,
  };
}

const methodes = (l: NomMethode[]) => ({ nom: { fr: 'Méthode', en: 'Method' }, choix: l.map((m) => ({ valeur: LISTE.indexOf(m), nom: NOMS[m] })) });
const definitions: Record<string, Definition> = {
  'air-qui-explose': {
    titre: { fr: 'Allonge le pas', en: 'Lengthen the step' },
    reglages: {
      methode: { ...methodes(['euler', 'rk4']), defaut: 0 },
      minutes: { nom: { fr: 'Pas', en: 'Step' }, choix: choix([6, 12, 15, 20, 30], 'min'), defaut: 12 },
      c: { nom: { fr: 'Capacité de l’air', en: 'Air capacity' }, choix: choix([0.05, 0.1, 0.2], 'MJ/K', 2), defaut: 0.1 },
    },
    prediction: {
      question: {
        fr: 'Avec un pas de 15 min, Euler explose. RK4 est d’ordre 4, bien plus précis pour un petit pas. Que donne-t-il avec un pas de 20 min ?',
        en: 'With a 15 min step, Euler blows up. RK4 has order 4: it is far more accurate for a small step. What does it give with a 20 min step?',
      },
      choix: [
        { fr: 'Il suit la vraie courbe de près', en: 'It follows the true curve closely' },
        { fr: 'Il s’en écarte au début, puis y revient', en: 'It moves away at first, then comes back' },
        { fr: 'Il explose lui aussi', en: 'It blows up too' },
      ],
      bonne: 2,
      essai: { methode: 1, minutes: 20, c: 0.1 },
      consigne: { fr: 'Vérifie : choisis RK4, 20 min et 0,10 MJ/K.', en: 'Check it: choose RK4, 20 min and 0.10 MJ/K.' },
      explication: {
        fr: 'Après 1 h, l’air calculé est déjà à 23,4 °C, au lieu de 16,7 °C, et l’écart grandit. Reviens à 15 min : RK4 tient. Change ensuite la capacité de l’air : le plus grand pas permis change aussi.',
        en: 'After 1 h, the calculated air is already at 23.4 °C instead of 16.7 °C, and the gap grows. Go back to 15 min: RK4 holds. Then change the air capacity: the longest allowed step changes too.',
      },
    },
    calculer: (v, langue) => piece(LISTE[v['methode']!]!, v['minutes']!, v['c']!, langue),
  },
  'zigzag-des-trapezes': {
    titre: { fr: 'Un pas encore plus long', en: 'An even longer step' },
    reglages: {
      methode: { ...methodes(['implicite', 'trapezes']), defaut: 3 },
      minutes: { nom: { fr: 'Pas', en: 'Step' }, choix: [15, 30, 60, 120].map((valeur) => ({ valeur, nom: { fr: heure(valeur, 'fr'), en: heure(valeur, 'en') } })), defaut: 60 },
    },
    prediction: {
      question: {
        fr: 'Trapèzes, pas de 1 h : l’air calculé zigzague au début, puis s’assagit. À 10 h, l’écart n’est plus que de 0,02 °C. Et avec un pas de 2 h ?',
        en: 'Trapezoidal method, 1 h step: the calculated air zigzags at first, then settles. At 10 h, the gap is only 0.02 °C. What about a 2 h step?',
      },
      choix: [
        { fr: 'À 10 h, l’écart est encore sous 0,1 °C', en: 'At 10 h, the gap is still below 0.1 °C' },
        { fr: 'À 10 h, l’écart est proche de 1 °C', en: 'At 10 h, the gap is close to 1 °C' },
        { fr: 'À 10 h, l’écart dépasse 3 °C', en: 'At 10 h, the gap is over 3 °C' },
      ],
      bonne: 1,
      essai: { methode: 3, minutes: 120 },
      consigne: { fr: 'Vérifie : choisis les trapèzes et 2 h.', en: 'Check it: choose the trapezoidal method and 2 h.' },
      explication: {
        fr: 'À 10 h, il reste 0,76 °C d’écart : le zigzag n’explose pas, mais il s’efface plus lentement. Essaie maintenant Euler implicite avec le même pas de 2 h : aucun zigzag, et 0,37 °C d’écart à 10 h.',
        en: 'At 10 h, a gap of 0.76 °C is left: the zigzag does not blow up, but it fades more slowly. Now try implicit Euler with the same 2 h step: no zigzag, and a gap of 0.37 °C at 10 h.',
      },
    },
    calculer: (v, langue) => piece(LISTE[v['methode']!]!, v['minutes']!, 0.1, langue),
  },
};
export default definitions;
