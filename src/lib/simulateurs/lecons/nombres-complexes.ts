import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export type Complexe = { re: number; im: number };
export const produit = (z: Complexe, w: Complexe): Complexe => ({ re: z.re * w.re - z.im * w.im, im: z.re * w.im + z.im * w.re });
export const module = (z: Complexe) => Math.hypot(z.re, z.im);
export const argument = (z: Complexe) => Math.atan2(z.im, z.re);
/** Point e^((a + ib)t) : distance e^(at), angle bt. */
export const exponentielle = (a: number, b: number, t: number): Complexe => ({ re: Math.exp(a * t) * Math.cos(b * t), im: Math.exp(a * t) * Math.sin(b * t) });
/** Racines de m·s² + c·s + k quand c² < 4mk : partie réelle, et partie imaginaire positive. */
export const racine = (m: number, c: number, k: number): Complexe => ({ re: -c / (2 * m), im: Math.sqrt(4 * m * k - c * c) / (2 * m) });
/** Masse lâchée de x0 sans vitesse : partie réelle de Z·e^(st), avec Z = x0 + i·x0·re/im. */
export function oscillation(x0: number, s: Complexe, t: number) {
  return produit({ re: x0, im: (x0 * s.re) / s.im }, exponentielle(s.re, s.im, t)).re;
}

const point = (z: Complexe) => ({ x: z.re, y: z.im });
const ORIGINE = { x: 0, y: 0 };
const signe = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v)}`;
/** Écriture « 2 + i », « −1 − i », « 3i », « 0 » pour des parties entières. */
export function ecrire({ re, im }: Complexe): string {
  const i = Math.abs(im) === 1 ? 'i' : `${Math.abs(im)}i`;
  if (im === 0) return signe(re);
  if (re === 0) return `${im < 0 ? '−' : ''}${i}`;
  return `${signe(re)} ${im < 0 ? '−' : '+'} ${i}`;
}

const DUREE = 1.5;
const IMAGES = 101;

function spirale(a: number, b: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const instant = (i: number) => (DUREE * i) / (IMAGES - 1);
  const courbe = (fin: number) => {
    const n = Math.max(1, Math.round(fin / 0.0025));
    return Array.from({ length: n + 1 }, (_, k) => point(exponentielle(a, b, (fin * k) / n)));
  };
  const distance = (t: number) => nombre(Math.exp(a * t), langue, 3);
  const tours = nombre((Math.abs(b) * DUREE) / (2 * Math.PI), langue, 2);
  const forme = b === 0
    ? a === 0 ? (fr ? 'Le point ne bouge pas.' : 'The point does not move.') : fr ? 'Pas de rotation : le point reste sur une droite.' : 'No rotation: the point stays on a straight line.'
    : a === 0 ? (fr ? 'Le point reste sur le cercle.' : 'The point stays on the circle.') : a < 0 ? (fr ? 'La spirale se ferme.' : 'The spiral closes in.') : fr ? 'La spirale s’ouvre.' : 'The spiral opens out.';
  const sens = b < 0 ? (fr ? ', dans le sens des aiguilles d’une montre' : ', clockwise') : '';
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: -2, max: 2, pas: 1, nom: fr ? 'partie réelle' : 'real part' },
      y: { min: -2, max: 2, pas: 1, nom: fr ? 'partie imaginaire' : 'imaginary part' },
      egal: true,
      series: [
        { nom: fr ? 'cercle de rayon 1, distance de départ' : 'circle of radius 1, starting distance', genre: 'reference', points: Array.from({ length: 73 }, (_, k) => point(exponentielle(0, 1, (k * Math.PI) / 36))) },
        { nom: fr ? 'chemin du point' : 'path of the point', genre: 'second', points: courbe(instant(i)) },
        { nom: fr ? 'point à l’instant t' : 'point at time t', genre: 'fleches', points: [ORIGINE, point(exponentielle(a, b, instant(i)))] },
      ],
    }),
    instant: (i) => (fr ? `t = ${nombre(instant(i), langue, 2)} s, distance au centre : ${distance(instant(i))}.` : `t = ${nombre(instant(i), langue, 2)} s, distance from the centre: ${distance(instant(i))}.`),
    bilan: fr
      ? `${forme} À 1,5 s, la distance au centre vaut ${distance(DUREE)} et le point a fait ${tours} tour${Math.abs(b) * DUREE < 4 * Math.PI ? '' : 's'}${sens}.`
      : `${forme} At 1.5 s, the distance from the centre is ${distance(DUREE)} and the point has made ${tours} turns${sens}.`,
  };
}

function multiplier(u: number, v: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const z = { re: 2, im: 1 };
  const w = { re: u, im: v };
  const p = produit(z, w);
  const mesure = (c: Complexe) => {
    if (module(c) === 0) return fr ? 'longueur 0, pas d’angle' : 'length 0, no angle';
    return `${fr ? 'longueur' : 'length'} ${nombre(module(c), langue, 2)}, angle ${nombre((argument(c) * 180) / Math.PI, langue, 1)}°`;
  };
  return {
    images: 1,
    dessin: () => ({
      x: { min: -4, max: 4.5, pas: 1, nom: fr ? 'partie réelle' : 'real part' },
      y: { min: -4, max: 4.5, pas: 1, nom: fr ? 'partie imaginaire' : 'imaginary part' },
      egal: true,
      series: [
        { nom: 'z = 2 + i', genre: 'second', points: [ORIGINE, point(z)] },
        { nom: `w = ${ecrire(w)}`, genre: 'reference', points: [ORIGINE, point(w)] },
        { nom: `z · w = ${ecrire(p)}`, genre: 'fleches', points: [ORIGINE, point(p)] },
      ],
    }),
    instant: () => `z · w = ${ecrire(p)}.`,
    bilan: `z ${fr ? ':' : 'has'} ${mesure(z)}. w ${fr ? ':' : 'has'} ${mesure(w)}. z · w ${fr ? ':' : 'has'} ${mesure(p)}.`,
  };
}

const entiers = (valeurs: number[], suffixe = '') => valeurs.map((valeur) => ({ valeur, nom: { fr: `${signe(valeur).replace('.', ',')}${suffixe}`, en: `${signe(valeur)}${suffixe}` } }));

const definitions: Record<string, Definition> = {
  'multiplier-tourner': {
    titre: { fr: 'Multiplie une flèche', en: 'Multiply an arrow' },
    reglages: {
      u: { nom: { fr: 'Partie réelle de w', en: 'Real part of w' }, choix: entiers([-1, 0, 1, 2]), defaut: 1 },
      v: { nom: { fr: 'Partie imaginaire de w', en: 'Imaginary part of w' }, choix: entiers([-1, 0, 1]), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'La flèche z = 2 + i est multipliée par w = 1 + i. Que lui arrive-t-il ?',
        en: 'The arrow z = 2 + i is multiplied by w = 1 + i. What happens to it?',
      },
      choix: [
        { fr: 'Son bout avance de 1 vers la droite et de 1 vers le haut', en: 'Its tip moves 1 to the right and 1 up' },
        { fr: 'Elle tourne et garde sa longueur', en: 'It turns and keeps its length' },
        { fr: 'Elle tourne et s’allonge', en: 'It turns and gets longer' },
      ],
      bonne: 2,
      essai: { u: 1, v: 1 },
      consigne: { fr: 'Vérifie : règle les deux parties de w sur 1.', en: 'Check it: set both parts of w to 1.' },
      explication: {
        fr: 'Son angle passe de 26,6° à 71,6° et sa longueur de 2,24 à 3,16. Le premier choix décrit l’addition. Compare avec les 45,0° et la longueur 1,41 de w. Essaie ensuite w = i, puis w = −1.',
        en: 'Its angle goes from 26.6° to 71.6° and its length from 2.24 to 3.16. The first choice describes addition. Compare with the 45.0° and the length 1.41 of w. Then try w = i, and w = −1.',
      },
    },
    calculer: (v, langue) => multiplier(v['u']!, v['v']!, langue),
  },
  'spirale-exposant': {
    titre: { fr: 'Règle les deux parties de l’exposant', en: 'Set the two parts of the exponent' },
    reglages: {
      a: { nom: { fr: 'Partie réelle a (par seconde)', en: 'Real part a (per second)' }, choix: entiers([-2, -1, 0, 0.4]), defaut: -1 },
      b: { nom: { fr: 'Partie imaginaire b (rad/s)', en: 'Imaginary part b (rad/s)' }, choix: entiers([-10, 0, 10, 20]), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Avec a = −1 et b = 10, le point s’approche du centre en tournant. On double b. À 1,5 s, où sera-t-il ?',
        en: 'With a = −1 and b = 10, the point moves towards the centre as it turns. We double b. Where will it be at 1.5 s?',
      },
      choix: [
        { fr: 'Plus près du centre', en: 'Closer to the centre' },
        { fr: 'À la même distance du centre', en: 'At the same distance from the centre' },
        { fr: 'Plus loin du centre', en: 'Further from the centre' },
      ],
      bonne: 1,
      essai: { a: -1, b: 20 },
      consigne: { fr: 'Vérifie : règle b sur 20, avec a = −1, et va jusqu’à la fin.', en: 'Check it: set b to 20, with a = −1, and run to the end.' },
      explication: {
        fr: 'La distance vaut 0,223 dans les deux cas. Seul le nombre de tours a doublé : 4,77 au lieu de 2,39. Essaie maintenant a = 0, puis a = 0,4.',
        en: 'The distance is 0.223 in both cases. Only the number of turns has doubled: 4.77 instead of 2.39. Now try a = 0, then a = 0.4.',
      },
    },
    calculer: (v, langue) => spirale(v['a']!, v['b']!, langue),
  },
};
export default definitions;
