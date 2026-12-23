import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export const G = 9.81;
/** Freinage k du ballon, par mètre : 0,43 kg, 22 cm, air 1,2 kg/m³, C_d = 0,25 supposé. */
export const K = (1.2 * 0.25 * Math.PI * 0.11 ** 2) / 0.86;
/** État du ballon : x, y (m), vx, vy (m/s). */
export type Etat = number[];
export const DEPART: Etat = [0, 0, 25 * Math.cos((40 * Math.PI) / 180), 25 * Math.sin((40 * Math.PI) / 180)];
export const DUREE = 1.6;

export type Pente = (t: number, u: Etat) => Etat;
/** Second membre du ballon : la pente de chaque nombre de l’état. */
export const ballon = (k = K): Pente => (_t, u) => {
  const [vx, vy] = [u[2]!, u[3]!];
  const v = Math.hypot(vx, vy);
  return [vx, vy, -k * v * vx, -G - k * v * vy];
};

const plus = (u: Etat, h: number, p: Etat) => u.map((x, i) => x + h * p[i]!);
export type Methode = (f: Pente, t: number, u: Etat, h: number) => Etat;
export const euler: Methode = (f, t, u, h) => plus(u, h, f(t, u));
export const milieu: Methode = (f, t, u, h) => plus(u, h, f(t + h / 2, plus(u, h / 2, f(t, u))));
export const rk4: Methode = (f, t, u, h) => {
  const a = f(t, u);
  const b = f(t + h / 2, plus(u, h / 2, a));
  const c = f(t + h / 2, plus(u, h / 2, b));
  const d = f(t + h, plus(u, h, c));
  return u.map((x, i) => x + (h / 6) * (a[i]! + 2 * b[i]! + 2 * c[i]! + d[i]!));
};
/** Tous les états, départ compris, après des pas égaux jusqu’à `duree`. */
export function avancer(m: Methode, f: Pente, u0: Etat, duree: number, h: number): Etat[] {
  const etats = [u0];
  const n = Math.round(duree / h);
  for (let i = 0; i < n; i++) etats.push(m(f, i * h, etats[i]!, h));
  return etats;
}
/** Position presque exacte à 1,6 s : RK4 avec 1 600 pas. */
export const PRECIS = avancer(rk4, ballon(), DEPART, DUREE, 0.001).at(-1)!;

type Fiche = { m: Methode; pentes: number; nom: Record<Langue, string> };
export const METHODES: Record<number, Fiche> = {
  1: { m: euler, pentes: 1, nom: { fr: 'Euler', en: 'Euler' } },
  2: { m: milieu, pentes: 2, nom: { fr: 'point milieu', en: 'midpoint' } },
  4: { m: rk4, pentes: 4, nom: { fr: 'RK4', en: 'RK4' } },
};
/** Distance (m) entre la position calculée et la vraie, à 1,6 s. */
export function erreur(methode: number, h: number): number {
  const u = avancer(METHODES[methode]!.m, ballon(), DEPART, DUREE, h).at(-1)!;
  return Math.hypot(u[0]! - PRECIS[0]!, u[1]! - PRECIS[1]!);
}

/** Trois chiffres utiles, en mètres ou en millimètres. */
export function longueur(m: number, langue: Langue): string {
  const texte = (v: number) => v.toLocaleString(langue, { minimumSignificantDigits: 3, maximumSignificantDigits: 3 });
  return m >= 0.1 ? `${texte(m)} m` : `${texte(m * 1000)} mm`;
}

function convergence(methode: number, h: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { pentes, nom } = METHODES[methode]!;
  const [e, double] = [erreur(methode, h), erreur(methode, 2 * h)];
  const [pas, n] = [nombre(h, langue, 2), Math.round(DUREE / h)];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0.01, max: 1, pas: 1, nom: fr ? 'pas h (s)' : 'step h (s)', log: true },
      y: { min: 1e-8, max: 100, pas: 2, nom: fr ? 'erreur à 1,6 s (m)' : 'error at 1.6 s (m)', log: true },
      series: [
        { nom: fr ? `${nom.fr}, ton pas` : `${nom.en}, your step`, genre: 'points', points: [{ x: h, y: e }] },
        { nom: fr ? 'depuis un pas deux fois plus long' : 'from a step twice as long', genre: 'reference', points: [{ x: 2 * h, y: double }, { x: h, y: e }] },
      ],
    }),
    instant: () => {
      const cout = n * pentes;
      return fr ? `${nom.fr}, ${n} pas de ${pas} s : ${cout} calculs de pente.` : `${nom.en === 'midpoint' ? 'Midpoint' : nom.en}, ${n} steps of ${pas} s: ${cout} slope calculations.`;
    },
    bilan: fr
      ? `Erreur sur la position à 1,6 s : ${longueur(e, 'fr')}. Avec un pas deux fois plus long, elle vaut ${longueur(double, 'fr')} : environ ${nombre(double / e, 'fr', 0)} fois plus.`
      : `Position error at 1.6 s: ${longueur(e, 'en')}. With a step twice as long, it is ${longueur(double, 'en')}: about ${nombre(double / e, 'en', 0)} times as much.`,
  };
}

const definitions: Record<string, Definition> = {
  'pas-divise-par-deux': {
    titre: { fr: 'Divise le pas par deux', en: 'Halve the step' },
    reglages: {
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: [1, 2, 4].map((valeur) => ({ valeur, nom: METHODES[valeur]!.nom })), defaut: 1 },
      h: { nom: { fr: 'Pas', en: 'Step' }, choix: choix([0.4, 0.2, 0.1, 0.05], 's'), defaut: 0.4 },
    },
    prediction: {
      question: {
        fr: 'Avec RK4 et un pas de 0,4 s, le ballon calculé est à 0,686 mm de sa vraie place après 1,6 s. Et avec un pas de 0,2 s ?',
        en: 'With RK4 and a 0.4 s step, the calculated ball is 0.686 mm from its true place after 1.6 s. What about a 0.2 s step?',
      },
      choix: [
        { fr: 'À environ 0,34 mm', en: 'About 0.34 mm' },
        { fr: 'À environ 0,17 mm', en: 'About 0.17 mm' },
        { fr: 'À environ 0,04 mm', en: 'About 0.04 mm' },
      ],
      bonne: 2,
      essai: { methode: 4, h: 0.2 },
      consigne: { fr: 'Vérifie : choisis RK4 et 0,2 s.', en: 'Check it: choose RK4 and 0.2 s.' },
      explication: {
        fr: 'Le pas est deux fois plus court, et l’erreur environ 17 fois plus petite. Descends à 0,1 s, puis à 0,05 s, et note chaque fois ce nombre. Refais la même chose avec Euler.',
        en: 'The step is half as long, and the error about 17 times smaller. Go down to 0.1 s, then to 0.05 s, and note this number each time. Do the same with Euler.',
      },
    },
    calculer: (v, langue) => convergence(v['methode']!, v['h']!, langue),
  },
};
export default definitions;
