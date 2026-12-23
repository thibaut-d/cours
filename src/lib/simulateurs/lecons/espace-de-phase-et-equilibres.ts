import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** État : position x (cm) et vitesse v (cm/s). */
export type Etat = [number, number];
export type Pente = (u: Etat, t: number) => Etat;
/** Lame à deux positions, masse 1 kg : force par kilogramme en cm/s², frottement c en kg/s. */
export const lame = (c: number): Pente => ([x, v]) => [v, 50 * x - 2 * x ** 3 - c * v];
/** Oscillateur du parcours : 1 kg, 100 N/m. */
export const ressort = (c: number): Pente => ([x, v]) => [v, -100 * x - c * v];
/** Énergie par kilogramme, comptée depuis le fond d’un creux (cm²/s²). */
export const energie = ([x, v]: Etat) => v ** 2 / 2 + (x ** 2 - 25) ** 2 / 2;

const plus = (u: Etat, h: number, p: Etat): Etat => [u[0] + h * p[0], u[1] + h * p[1]];
export type Methode = (f: Pente, u: Etat, h: number, t: number) => Etat;
export const euler: Methode = (f, u, h, t) => plus(u, h, f(u, t));
export const rk4: Methode = (f, u, h, t) => {
  const a = f(u, t);
  const b = f(plus(u, h / 2, a), t + h / 2);
  const c = f(plus(u, h / 2, b), t + h / 2);
  const d = f(plus(u, h, c), t + h);
  return [u[0] + (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), u[1] + (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
};
/** Tous les états, départ compris. */
export function avancer(m: Methode, f: Pente, u0: Etat, duree: number, h: number): Etat[] {
  const etats = [u0];
  const n = Math.round(duree / h);
  for (let i = 0; i < n; i++) etats.push(m(f, etats[i]!, h, i * h));
  return etats;
}

export const DUREE = 6;
const PAS = 0.002;
const IMAGES = 101;
/** Trajet de la masse lâchée sans vitesse, et nombre de passages au milieu. */
export function lacher(x: number, c: number) {
  const etats = avancer(rk4, lame(c), [x, 0], DUREE, PAS);
  const passages = etats.filter((u, i) => i > 0 && u[0] * etats[i - 1]![0] < 0).length;
  return { etats, passages, fin: etats.at(-1)! };
}

function depart(x0: number, c: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { etats, passages, fin } = lacher(x0, c);
  const rang = (i: number) => Math.round((i * (etats.length - 1)) / (IMAGES - 1));
  const droite = fin[0] > 0;
  const fois = fr ? `${passages} fois` : passages === 1 ? 'once' : passages === 2 ? 'twice' : `${passages} times`;
  return {
    images: IMAGES,
    dessin: (i) => {
      const [x, v] = etats[rang(i)]!;
      return {
        x: { min: -12, max: 12, pas: 4, nom: fr ? 'position x (cm)' : 'position x (cm)' },
        y: { min: -100, max: 100, pas: 50, nom: fr ? 'vitesse v (cm/s)' : 'velocity v (cm/s)' },
        series: [
          { nom: fr ? 'trajectoire' : 'trajectory', genre: 'second', points: etats.slice(0, rang(i) + 1).filter((_, k) => k % 5 === 0).map(([a, b]) => ({ x: a, y: b })) },
          { nom: fr ? 'les trois équilibres' : 'the three equilibria', genre: 'points', points: [-5, 0, 5].map((a) => ({ x: a, y: 0 })) },
          { nom: fr ? 'état actuel' : 'current state', genre: 'aire', points: [{ x: x - 0.6, y: v }, { x, y: v + 8 }, { x: x + 0.6, y: v }, { x, y: v - 8 }] },
        ],
      };
    },
    instant: (i) => {
      const [x, v] = etats[rang(i)]!;
      const t = nombre(rang(i) * PAS, langue, 2);
      return fr ? `t = ${t} s : x = ${nombre(x, 'fr')} cm, v = ${nombre(v, 'fr')} cm/s.` : `t = ${t} s: x = ${nombre(x, 'en')} cm, v = ${nombre(v, 'en')} cm/s.`;
    },
    bilan: fr
      ? `Dans le modèle, la masse finit ${droite ? 'à droite' : 'à gauche'} : x = ${nombre(fin[0], 'fr')} cm après 6 s. Elle ${passages ? `a franchi le milieu ${fois}` : 'n’a jamais franchi le milieu'}.`
      : `In the model, the mass ends ${droite ? 'on the right' : 'on the left'}: x = ${nombre(fin[0], 'en')} cm after 6 s. It ${passages ? `crossed the middle ${fois}` : 'never crossed the middle'}.`,
  };
}

const definitions: Record<string, Definition> = {
  'lame-a-deux-positions': {
    titre: { fr: 'De quel côté finit-elle ?', en: 'Which side does it end on?' },
    reglages: {
      x: { nom: { fr: 'Départ, à droite du milieu', en: 'Start, to the right of the middle' }, choix: choix([3, 6, 8.5, 10.5], 'cm'), defaut: 6 },
      c: { nom: { fr: 'Frottement c', en: 'Friction c' }, choix: choix([2, 5, 20], 'kg/s'), defaut: 5 },
    },
    prediction: {
      question: {
        fr: 'Tu écartes la masse jusqu’à 8,5 cm à droite, et tu la lâches sans vitesse. Le frottement est de 2 kg/s. Où finit-elle ?',
        en: 'You pull the mass 8.5 cm to the right and release it with no velocity. The friction is 2 kg/s. Where does it end?',
      },
      choix: [
        { fr: 'À droite, à 5 cm', en: 'On the right, at 5 cm' },
        { fr: 'Au milieu, à 0 cm', en: 'In the middle, at 0 cm' },
        { fr: 'À gauche, à −5 cm', en: 'On the left, at −5 cm' },
      ],
      bonne: 2,
      essai: { x: 8.5, c: 2 },
      consigne: { fr: 'Vérifie : choisis 8,5 cm et 2 kg/s, puis va jusqu’à la fin.', en: 'Check it: choose 8.5 cm and 2 kg/s, then go to the end.' },
      explication: {
        fr: 'Partie à droite, elle a assez d’élan pour franchir le milieu une fois, puis plus assez pour revenir. Essaie 10,5 cm : elle le franchit 2 fois et finit à droite. Avec 5 kg/s, les deux réponses s’échangent.',
        en: 'Starting on the right, it has enough momentum to cross the middle once, then not enough to come back. Try 10.5 cm: it crosses twice and ends on the right. With 5 kg/s, the two answers swap.',
      },
    },
    calculer: (v, langue) => depart(v['x']!, v['c']!, langue),
  },
};
export default definitions;
