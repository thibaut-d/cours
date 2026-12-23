import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** La masse suivie : 1 kg, 100 N/m. Le frottement `c` (kg/s) est un réglage ; 2 kg/s dans la leçon. */
export const MASSE = 1, RAIDEUR = 100;
export type Complexe = [number, number];

/** Pôle du haut de 1/(m·s² + c·s + k), pour un frottement sous la valeur critique. */
export const pole = (c: number): Complexe => [-c / (2 * MASSE), Math.sqrt(RAIDEUR / MASSE - (c / (2 * MASSE)) ** 2)];
/** Réponse impulsionnelle de la masse : position (cm) à l’instant `t` après un coup de 1 N·s. */
export function coup(c: number, t: number): number {
  const [a, b] = pole(c);
  return t < 0 ? 0 : (100 * Math.exp(a * t) * Math.sin(b * t)) / (MASSE * b);
}
/** Régime établi : amplitude (cm par newton) et phase (degrés) à la pulsation `w`. */
export function frequence(c: number, w: number): { gain: number; phase: number } {
  const re = RAIDEUR - MASSE * w * w, im = c * w;
  return { gain: 100 / Math.hypot(re, im), phase: (-Math.atan2(im, re) * 180) / Math.PI };
}

export type Methode = 'exacte' | 'explicite' | 'implicite';
export const METHODES: Methode[] = ['exacte', 'explicite', 'implicite'];
/** Ce que devient le pôle `p` quand on passe à une suite de points séparés de `T` secondes. */
export function passage([a, b]: Complexe, T: number, methode: Methode): Complexe {
  if (methode === 'exacte') return [Math.exp(a * T) * Math.cos(b * T), Math.exp(a * T) * Math.sin(b * T)];
  if (methode === 'explicite') return [1 + a * T, b * T];
  const [u, v] = [1 - a * T, -b * T], d = u * u + v * v;
  return [u / d, -v / d];
}
export const taille = ([a, b]: Complexe) => Math.hypot(a, b);

/** Le même coup, calculé pas à pas : position (cm) tous les `T` secondes. */
export function suiteCalculee(c: number, T: number, methode: Methode, n: number): number[] {
  if (methode === 'exacte') return Array.from({ length: n + 1 }, (_, i) => coup(c, i * T));
  let y = 0, v = 1 / MASSE;
  const sortie = [0];
  for (let i = 0; i < n; i++) {
    if (methode === 'explicite') [y, v] = [y + T * v, v + (T * (-c * v - RAIDEUR * y)) / MASSE];
    else {
      v = (MASSE * v - T * RAIDEUR * y) / (MASSE + T * c + T * T * RAIDEUR);
      y += T * v;
    }
    sortie.push(100 * y);
  }
  return sortie;
}

/** Pôles a ± ib, simples puis doubles (deux systèmes identiques à la suite) : réponse à un coup. */
export function reponse(a: number, b: number, ordre: number, t: number): number {
  const e = Math.exp(a * t);
  if (ordre === 1) return e * Math.cos(b * t);
  return e * (b === 0 ? t : (t * Math.cos(b * t)) / 2 + Math.sin(b * t) / (2 * b));
}
/** Plus grand écart entre deux instants. */
export const plusGrand = (f: (t: number) => number, de: number, jusque: number) =>
  Math.max(...Array.from({ length: 2001 }, (_, i) => Math.abs(f(de + ((jusque - de) * i) / 2000))));

const DUREE = 10;
function placer(a: number, b: number, ordre: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d);
  const f = (t: number) => reponse(a, b, ordre, t);
  const [debut, fin] = [plusGrand(f, 0, 2), plusGrand(f, 8, DUREE)];
  const partie = b === 0 ? e(a) : a === 0 ? `±${e(b, 0)}i` : `${e(a)} ± ${e(b, 0)}i`;
  const verdict = a < 0 ? (fr ? 'elle finit par s’éteindre' : 'it dies out in the end')
    : a > 0 ? (fr ? 'elle grandit sans fin' : 'it grows without limit')
    : ordre === 2 ? (fr ? 'elle grandit sans fin' : 'it grows without limit')
    : (fr ? 'elle ne s’éteint pas et ne grandit pas' : 'it neither dies out nor grows');
  const nature = ordre === 1 ? 'simple' : 'double';
  return {
    images: 101,
    dessin: (i) => {
      const t = (i * DUREE) / 100, n = Math.max(60, i * 6);
      return {
        x: { min: 0, max: DUREE, pas: 2, nom: fr ? 'temps (s)' : 'time (s)' },
        y: { min: -6, max: 6, pas: 2, nom: fr ? 'réponse à un coup' : 'response to one blow' },
        series: [{ nom: fr ? 'réponse' : 'response', genre: 'calcul', points: Array.from({ length: n + 1 }, (_, j): Point => ({ x: (t * j) / n, y: f((t * j) / n) })) }],
      };
    },
    instant: (i) => {
      const t = (i * DUREE) / 100;
      return fr ? `À ${e(t)} s, la réponse vaut ${e(f(t), 2)}.` : `At ${e(t)} s, the response is ${e(f(t), 2)}.`;
    },
    bilan: fr
      ? `Pôle${b ? 's' : ''} en ${partie}, ${nature}${b ? 's' : ''}. Plus grand écart : ${e(debut)} de 0 à 2 s, ${e(fin)} de 8 à 10 s. Dans le modèle, ${verdict}.${Math.max(debut, fin, plusGrand(f, 2, 8)) > 6 ? ' La courbe sort du cadre.' : ''}`
      : `Pole${b ? 's' : ''} at ${partie}, ${nature}. Largest value, ignoring the sign: ${e(debut)} from 0 to 2 s, ${e(fin)} from 8 to 10 s. In the model, ${verdict}.${Math.max(debut, fin, plusGrand(f, 2, 8)) > 6 ? ' The curve leaves the frame.' : ''}`,
  };
}

const FIN = 2;
function calculerCoup(c: number, m: number, T: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d);
  const methode = METHODES[m]!, n = Math.floor(FIN / T + 1e-9), saut = Math.ceil(n / 100);
  const y = suiteCalculee(c, T, methode, n), g = taille(passage(pole(c), T, methode)), vrai = taille(passage(pole(c), T, 'exacte'));
  const cadre = c < 0 ? 80 : c === 0 ? 40 : 20, haut = Math.max(...y.map(Math.abs));
  const mot = (q: number) => (Math.abs(q - 1) < 1e-9 ? (fr ? 'garde sa taille' : 'keeps its size') : q < 1 ? (fr ? 's’éteint' : 'dies out') : (fr ? 'grandit' : 'grows'));
  return {
    images: Math.floor(n / saut) + 1,
    dessin: (i) => ({
      x: { min: 0, max: FIN, pas: 0.5, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: -cadre, max: cadre, pas: cadre / 2, nom: 'position (cm)' },
      series: [
        { nom: fr ? 'vrai mouvement' : 'true motion', genre: 'reference', points: Array.from({ length: 201 }, (_, j) => ({ x: (FIN * j) / 200, y: coup(c, (FIN * j) / 200) })) },
        { nom: fr ? 'suite calculée' : 'calculated sequence', genre: 'calcul', points: y.slice(0, i * saut + 1).map((v, j) => ({ x: j * T, y: v })) },
      ],
    }),
    instant: (i) => fr
      ? `À ${e(i * saut * T, 2)} s : calcul ${e(y[i * saut]!)} cm, vrai mouvement ${e(coup(c, i * saut * T))} cm.`
      : `At ${e(i * saut * T, 2)} s: calculation ${e(y[i * saut]!)} cm, true motion ${e(coup(c, i * saut * T))} cm.`,
    bilan: fr
      ? `Module des pôles du calcul : ${e(g, 3)}. Le calcul ${mot(g)}. Module exact : ${e(vrai, 3)}. Le vrai mouvement ${mot(vrai)}. Plus grand écart calculé : ${e(haut)} cm.${haut > cadre ? ' La courbe calculée sort du cadre.' : ''}`
      : `Modulus of the poles in the calculation: ${e(g, 3)}. The calculation ${mot(g)}. Exact modulus: ${e(vrai, 3)}. The true motion ${mot(vrai)}. Largest calculated distance from rest: ${e(haut)} cm.${haut > cadre ? ' The calculated curve leaves the frame.' : ''}`,
  };
}

const definitions: Record<string, Definition> = {
  'place-des-poles': {
    titre: { fr: 'Place les pôles, puis donne un coup', en: 'Place the poles, then give one blow' },
    reglages: {
      a: { nom: { fr: 'Partie réelle (par seconde)', en: 'Real part (per second)' }, choix: choix([-1, -0.3, 0, 0.3], ''), defaut: 0 },
      b: { nom: { fr: 'Partie imaginaire (rad/s)', en: 'Imaginary part (rad/s)' }, choix: [
        { valeur: 0, nom: { fr: '0 (un seul pôle)', en: '0 (a single pole)' } },
        { valeur: 3, nom: { fr: '± 3', en: '± 3' } },
        { valeur: 6, nom: { fr: '± 6', en: '± 6' } },
      ], defaut: 6 },
      ordre: { nom: { fr: 'Chaque pôle est', en: 'Each pole is' }, choix: [
        { valeur: 1, nom: { fr: 'simple (un système)', en: 'simple (one system)' } },
        { valeur: 2, nom: { fr: 'double (deux systèmes identiques à la suite)', en: 'double (two identical systems in a row)' } },
      ], defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Pôles simples en ±6i : après un coup, la réponse oscille entre −1 et 1, sans s’éteindre. On met deux systèmes identiques à la suite : chaque pôle devient double. Que fait la réponse à un seul coup ?',
        en: 'Simple poles at ±6i: after one blow, the response oscillates between −1 and 1 without dying out. We put two identical systems in a row, so each pole becomes double. What does the response to a single blow do?',
      },
      choix: [
        { fr: 'Elle oscille encore, sans grandir', en: 'It still oscillates, without growing' },
        { fr: 'Elle s’éteint', en: 'It dies out' },
        { fr: 'Elle grandit sans fin', en: 'It grows without limit' },
      ],
      bonne: 2,
      essai: { a: 0, b: 6, ordre: 2 },
      consigne: { fr: 'Vérifie : garde 0 et ± 6, choisis des pôles doubles, puis va au bout de la lecture.', en: 'Check it: keep 0 and ± 6, choose double poles, then play to the end.' },
      explication: {
        fr: 'Elle grandit : son plus grand écart vaut 0,8 de 0 à 2 s, et 5,0 de 8 à 10 s. Le premier système pousse le second juste à son rythme, sans jamais s’arrêter. Essaie ensuite la partie réelle −0,3, toujours avec des pôles doubles : la réponse finit par s’éteindre.',
        en: 'It grows: its largest value is 0.8 from 0 to 2 s, and 5.0 from 8 to 10 s. The first system pushes the second exactly at its own rhythm, and never stops. Then try the real part −0.3, still with double poles: the response dies out in the end.',
      },
    },
    calculer: (v, langue) => placer(v['a']!, v['b']!, v['ordre']!, langue),
  },
  'poles-et-euler': {
    titre: { fr: 'Calcule un mouvement qui grandit', en: 'Calculate a motion that grows' },
    reglages: {
      c: { nom: { fr: 'Frottement', en: 'Friction' }, choix: choix([-2, 0, 2], 'kg/s'), defaut: -2 },
      methode: { nom: { fr: 'Passage aux points', en: 'How we get the points' }, choix: [
        { valeur: 0, nom: { fr: 'exact', en: 'exact' } },
        { valeur: 1, nom: { fr: 'Euler explicite', en: 'explicit Euler' } },
        { valeur: 2, nom: { fr: 'Euler implicite', en: 'implicit Euler' } },
      ], defaut: 0 },
      T: { nom: { fr: 'Durée entre deux points', en: 'Time between two points' }, choix: choix([0.01, 0.03, 0.05, 0.1], 's'), defaut: 0.05 },
    },
    prediction: {
      question: {
        fr: 'Avec −2 kg/s, le frottement pousse au lieu de freiner : le vrai mouvement grandit. On le calcule avec Euler implicite, un point toutes les 0,05 s. Que montre ce calcul ?',
        en: 'With −2 kg/s, the friction pushes instead of braking: the true motion grows. We calculate it with implicit Euler, one point every 0.05 s. What does this calculation show?',
      },
      choix: [
        { fr: 'Un mouvement qui grandit trop vite', en: 'A motion that grows too fast' },
        { fr: 'Un mouvement qui grandit, un peu en retard', en: 'A motion that grows, slightly late' },
        { fr: 'Un mouvement qui s’éteint', en: 'A motion that dies out' },
      ],
      bonne: 2,
      essai: { c: -2, methode: 2, T: 0.05 },
      consigne: { fr: 'Vérifie : garde −2 kg/s et 0,05 s, choisis Euler implicite, puis va au bout de la lecture.', en: 'Check it: keep −2 kg/s and 0.05 s, choose implicit Euler, then play to the end.' },
      explication: {
        fr: 'Il s’éteint. D’un point au suivant, la taille du vrai mouvement est multipliée par 1,051, le module exact. Avec Euler implicite, elle l’est par 0,933, moins de 1. Le calcul est calme, alors que le vrai système explose. Avec 0,01 s, le module du calcul passe à 1,005 : le calcul grandit, lui aussi.',
        en: 'It dies out. From one point to the next, the size of the true motion is multiplied by 1.051, the exact modulus. With implicit Euler, it is multiplied by 0.933, less than 1. The calculation is calm, while the true system blows up. With 0.01 s, the modulus of the calculation becomes 1.005: the calculation grows too.',
      },
    },
    calculer: (v, langue) => calculerCoup(v['c']!, v['methode']!, v['T']!, langue),
  },
};
export default definitions;
