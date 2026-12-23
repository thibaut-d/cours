import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** État dans le plan : position (x, y) puis vitesse. Unités : ua, an ; masse de l’étoile 1, donc G·M = 4π². */
export type Etat = readonly [number, number, number, number];
export type Force = (x: number, y: number) => readonly [number, number];
export const GM = 4 * Math.PI ** 2;
/** Attraction de l’étoile, par kilogramme de planète ; `eps` : longueur d’adoucissement. */
export const attraction = (eps = 0): Force => (x, y) => {
  const q = -GM / (x * x + y * y + eps * eps) ** 1.5;
  return [q * x, q * y];
};
/** Énergie mécanique par kilogramme de planète (ua²/an²). */
export const energie = ([x, y, vx, vy]: Etat, eps = 0) => (vx * vx + vy * vy) / 2 - GM / Math.sqrt(x * x + y * y + eps * eps);

export type Pas = (f: Force, u: Etat, h: number) => Etat;
export const euler: Pas = (f, [x, y, vx, vy], h) => {
  const [ax, ay] = f(x, y);
  return [x + h * vx, y + h * vy, vx + h * ax, vy + h * ay];
};
export const verlet: Pas = (f, [x, y, vx, vy], h) => {
  const [ax, ay] = f(x, y);
  const [mx, my] = [vx + (h / 2) * ax, vy + (h / 2) * ay];
  const [X, Y] = [x + h * mx, y + h * my];
  const [bx, by] = f(X, Y);
  return [X, Y, mx + (h / 2) * bx, my + (h / 2) * by];
};
export const rk4: Pas = (f, u, h) => {
  const pente = ([x, y, vx, vy]: Etat): Etat => [vx, vy, ...f(x, y)];
  const vers = (k: Etat, p: number): Etat => [u[0] + p * k[0], u[1] + p * k[1], u[2] + p * k[2], u[3] + p * k[3]];
  const a = pente(u);
  const b = pente(vers(a, h / 2));
  const c = pente(vers(b, h / 2));
  const d = pente(vers(c, h));
  return vers([a[0] + 2 * b[0] + 2 * c[0] + d[0], a[1] + 2 * b[1] + 2 * c[1] + d[1], a[2] + 2 * b[2] + 2 * c[2] + d[2], a[3] + 2 * b[3] + 2 * c[3] + d[3]], h / 6);
};
/** Tous les états, départ compris. */
export function avancer(m: Pas, u0: Etat, h: number, n: number, f: Force = attraction()): Etat[] {
  const etats = [u0];
  for (let i = 0; i < n; i++) etats.push(m(f, etats[i]!, h));
  return etats;
}

/** Orbite d’excentricité e et de demi-grand axe 1 ua (un tour par an), prise au plus loin de l’étoile. */
export const auPlusLoin = (e: number): Etat => [1 + e, 0, 0, 2 * Math.PI * Math.sqrt((1 - e) / (1 + e))];
export const CERCLE = auPlusLoin(0);
export const ELLIPSE = auPlusLoin(0.5);
/** Écart d’énergie avec le départ, en % de l’énergie de départ (sans son signe) ; positif : énergie gagnée. */
export const ecartEnergie = (u: Etat, depart: Etat, eps = 0) => (100 * (energie(u, eps) - energie(depart, eps))) / Math.abs(energie(depart, eps));

export const METHODES = [
  { nom: { fr: 'Euler', en: 'Euler' }, pas: euler, forces: (n: number) => n },
  { nom: { fr: 'Verlet', en: 'Verlet' }, pas: verlet, forces: (n: number) => n + 1 },
  { nom: { fr: 'RK4', en: 'RK4' }, pas: rk4, forces: (n: number) => 4 * n },
] as const;

/** Trajet sur l’ellipse, avec l’écart d’énergie de chaque état et le plus grand rencontré. */
export function tourner(methode: number, parTour: number, tours: number) {
  const etats = avancer(METHODES[methode]!.pas, ELLIPSE, 1 / parTour, parTour * tours);
  const ecarts = etats.map((u) => ecartEnergie(u, ELLIPSE));
  const fin = etats.at(-1)!;
  let haut = 0;
  const jusque = ecarts.map((e) => (haut = Math.max(haut, Math.abs(e))));
  return { etats, ecarts, jusque, plusGrand: haut, place: Math.hypot(fin[0] - ELLIPSE[0], fin[1] - ELLIPSE[1]) };
}

/** Distance en ua, jamais « 0,00 ». */
const ua = (v: number, l: Langue) => (v < 0.01 ? (l === 'fr' ? 'moins de 0,01 ua' : 'less than 0.01 au') : `${nombre(v, l, 2)} ${l === 'fr' ? 'ua' : 'au'}`);
/** Pourcentage écrit avec assez de chiffres pour rester lisible. */
export const pourcent = (v: number, l: Langue) =>
  Math.abs(v) < 0.01 ? (l === 'fr' ? 'moins de 0,01 %' : 'less than 0.01%') : `${nombre(v, l, Math.abs(v) < 0.995 ? 2 : 1)}${l === 'fr' ? ' %' : '%'}`;

const ellipseVraie = Array.from({ length: 121 }, (_, i) => {
  const s = (i * Math.PI) / 60;
  return { x: 0.5 + Math.cos(s), y: Math.sqrt(0.75) * Math.sin(s) };
});
const CADRE = { x: 3, y: 2 };

function orbite(methode: number, parTour: number, tours: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { etats, ecarts, jusque, plusGrand, place } = tourner(methode, parTour, tours);
  const n = parTour * tours;
  // À 100 tours, 97 intervalles : les images ne tombent pas toujours au même endroit de l’orbite.
  const images = Math.min(n, tours === 100 ? 97 : 100) + 1;
  const rang = (i: number) => Math.round((i * n) / (images - 1));
  const nom = METHODES[methode]!.nom[langue];
  const forces = METHODES[methode]!.forces(n).toLocaleString(langue);
  return {
    images,
    dessin: (i) => {
      const k = rang(i);
      const [x, y] = etats[k]!;
      return {
        x: { min: -CADRE.x, max: CADRE.x, pas: 1, nom: fr ? 'x (ua)' : 'x (au)' },
        y: { min: -CADRE.y, max: CADRE.y, pas: 1, nom: fr ? 'y (ua)' : 'y (au)' },
        egal: true,
        series: [
          { nom: fr ? 'vraie orbite' : 'true orbit', genre: 'reference', points: ellipseVraie },
          { nom: fr ? 'dernier tour calculé' : 'last computed turn', genre: 'second', points: etats.slice(Math.max(0, k - parTour), k + 1).map((u) => ({ x: u[0], y: u[1] })) },
          { nom: fr ? 'étoile, en (0 ; 0)' : 'star, at (0, 0)', genre: 'points', points: [{ x: 0, y: 0 }] },
          { nom: fr ? 'planète calculée' : 'computed planet', genre: 'aire', points: [{ x: x - 0.1, y }, { x, y: y + 0.1 }, { x: x + 0.1, y }, { x, y: y - 0.1 }] },
        ],
      };
    },
    instant: (i) => {
      const k = rang(i);
      const [x, y] = etats[k]!;
      const d = nombre(Math.hypot(x, y), langue, 2);
      const t = nombre(k / parTour, langue, tours === 1 ? 2 : 1);
      const hors = Math.abs(x) > CADRE.x || Math.abs(y) > CADRE.y;
      return fr
        ? `t = ${t} an${k / parTour >= 2 ? 's' : ''} : planète à ${d} ua de l’étoile${hors ? ', hors du dessin' : ''}. Écart d’énergie : ${pourcent(ecarts[k]!, 'fr')} ; le plus grand depuis le départ : ${pourcent(jusque[k]!, 'fr')}.`
        : `t = ${t} years: planet ${d} au from the star${hors ? ', outside the drawing' : ''}. Energy gap: ${pourcent(ecarts[k]!, 'en')}; largest since the start: ${pourcent(jusque[k]!, 'en')}.`;
    },
    bilan: fr
      ? `${nom}, ${parTour} pas par tour, ${tours} tour${tours > 1 ? 's' : ''}. Plus grand écart d’énergie depuis le départ : ${pourcent(plusGrand, 'fr')}. À la fin, la planète est à ${ua(place, 'fr')} de sa vraie place. Force calculée ${forces} fois.`
      : `${nom}, ${parTour} steps per turn, ${tours} turn${tours > 1 ? 's' : ''}. Largest energy gap since the start: ${pourcent(plusGrand, 'en')}. At the end, the planet is ${ua(place, 'en')} from its true place. Force computed ${forces} times.`,
  };
}

const definitions: Record<string, Definition> = {
  'cent-tours-de-planete': {
    titre: { fr: 'L’énergie après cent tours', en: 'The energy after a hundred turns' },
    reglages: {
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: METHODES.map(({ nom }, valeur) => ({ valeur, nom })), defaut: 1 },
      pas: { nom: { fr: 'Pas par tour', en: 'Steps per turn' }, choix: choix([50, 100, 200], ''), defaut: 100 },
      tours: { nom: { fr: 'Nombre de tours', en: 'Number of turns' }, choix: choix([1, 10, 100], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Méthode de Verlet, 100 pas par tour. Pendant le premier tour, l’écart d’énergie monte à 1,0 % au plus. Et pendant cent tours, jusqu’où monte-t-il ?',
        en: 'Verlet method, 100 steps per turn. During the first turn, the energy gap reaches 1.0% at most. Over a hundred turns, how high does it get?',
      },
      choix: [
        { fr: 'Vers 100 %, cent fois plus', en: 'About 100%, a hundred times more' },
        { fr: 'Vers 10 %, dix fois plus', en: 'About 10%, ten times more' },
        { fr: 'Vers 1 %, comme au premier tour', en: 'About 1%, as in the first turn' },
      ],
      bonne: 2,
      essai: { methode: 1, pas: 100, tours: 100 },
      consigne: { fr: 'Vérifie : garde Verlet et 100 pas, choisis 100 tours, puis va jusqu’à la fin.', en: 'Check it: keep Verlet and 100 steps, choose 100 turns, then go to the end.' },
      explication: {
        fr: 'L’écart reste à 1,0 % au plus : il monte et redescend à chaque tour, sans s’ajouter. Pourtant, l’ellipse tourne, et la planète finit à 2,02 ua de sa vraie place. Essaie RK4 avec 50 pas : 0,09 % après un tour, mais 9,6 % après cent. Ces 50 pas de RK4 demandent autant de forces que 200 pas de Verlet.',
        en: 'The gap stays at 1.0% at most: it rises and falls at each turn, without adding up. Yet the ellipse turns, and the planet ends 2.02 au from its true place. Try RK4 with 50 steps: 0.09% after one turn, but 9.6% after a hundred. These 50 RK4 steps need as many forces as 200 Verlet steps.',
      },
    },
    calculer: (v, langue) => orbite(v['methode']!, v['pas']!, v['tours']!, langue),
  },
};
export default definitions;
