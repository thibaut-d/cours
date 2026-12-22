import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const DEHORS = 5; // °C
const DEPART = 20; // °C

/** Température (°C) de la pièce après `h` heures : pertes G (W/K), capacité C (MJ/K), chauffage P (W). */
export function temperature(G: number, C: number, P: number, h: number): number {
  const equilibre = DEHORS + P / G;
  return equilibre + (DEPART - equilibre) * Math.exp(-h / constanteDeTemps(G, C));
}
/** Constante de temps C / G, en heures. */
export const constanteDeTemps = (G: number, C: number) => (C * 1e6) / G / 3600;

function piece(G: number, C: number, P: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const T = (h: number) => temperature(G, C, P, h);
  const n = 40;
  const heure = (i: number) => i / 4;
  const n1 = (v: number, c = 1) => nombre(v, langue, c);
  return {
    images: n + 1,
    dessin: (i) => ({
      x: { min: 0, max: 10, pas: 2, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 0, max: 35, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'repère : 40 W/K, 1,44 MJ/K, sans chauffage' : 'reference: 40 W/K, 1.44 MJ/K, heating off', genre: 'reference', points: Array.from({ length: n + 1 }, (_, k) => ({ x: heure(k), y: temperature(40, 1.44, 0, heure(k)) })) },
        { nom: fr ? 'ta pièce' : 'your room', genre: 'calcul', points: Array.from({ length: i + 1 }, (_, k) => ({ x: heure(k), y: T(heure(k)) })) },
      ],
    }),
    instant: (i) => (fr ? `Après ${n1(heure(i), 2)} h : ${n1(T(heure(i)), 2)} °C. Dehors, 5 °C.` : `After ${n1(heure(i), 2)} h: ${n1(T(heure(i)), 2)} °C. Outside, 5 °C.`),
    bilan: fr
      ? `Après 10 h : ${n1(T(10), 2)} °C. En attendant très longtemps, elle irait vers ${n1(DEHORS + P / G)} °C.`
      : `After 10 h: ${n1(T(10), 2)} °C. After a very long time, it would tend towards ${n1(DEHORS + P / G)} °C.`,
  };
}

/** Part de la perte finale que la pièce cède au mur après `t` secondes ; épaisseur L (m), diffusivité alpha (m²/s). */
export function partPerdue(alpha: number, L: number, t: number): number {
  const x = (alpha * t) / L ** 2;
  if (x < 0.005) return 0; // moins d’un milliardième : le bord n’a rien senti
  let somme = 1;
  for (let n = 1; n < 60; n++) somme += 2 * (-1) ** n * Math.exp(-n * n * Math.PI ** 2 * x);
  return Math.max(0, somme);
}
/** Durée (h) au bout de laquelle la perte atteint la part `p` de sa valeur finale. */
export function heuresPour(p: number, alpha: number, L: number): number {
  let [a, b] = [0, (3 * L ** 2) / alpha];
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    if (partPerdue(alpha, L, m) < p) a = m;
    else b = m;
  }
  return a / 3600;
}

const MATIERES: Record<number, { alpha: number; fr: string; en: string }> = {
  1: { alpha: 8e-7, fr: 'béton', en: 'concrete' },
  2: { alpha: 1.4e-7, fr: 'bois', en: 'wood' },
};

function mur(L: number, matiere: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const m = MATIERES[matiere]!;
  const [dixieme, moitie] = [0.1, 0.5].map((p) => nombre(heuresPour(p, m.alpha, L / 100), langue)) as [string, string];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 24, pas: 4, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 0, max: 100, pas: 25, nom: fr ? 'perte de la pièce (% de la perte finale)' : 'loss from the room (% of the final loss)' },
      series: [
        { nom: fr ? 'moitié de la perte finale' : 'half of the final loss', genre: 'reference', points: [{ x: 0, y: 50 }, { x: 24, y: 50 }] },
        { nom: `${m[langue]}, ${L} cm`, genre: 'calcul', points: Array.from({ length: 121 }, (_, i) => ({ x: i / 5, y: 100 * partPerdue(m.alpha, L / 100, i * 720) })) },
      ],
    }),
    instant: () => (fr ? `La pièce perd le dixième de la perte finale après ${dixieme} h.` : `The room loses a tenth of the final loss after ${dixieme} h.`),
    bilan: fr ? `Moitié de la perte finale : après ${moitie} h.` : `Half of the final loss: after ${moitie} h.`,
  };
}

const definitions: Record<string, Definition> = {
  'nuit-sans-chauffage': {
    titre: { fr: 'Isole, alourdis ou chauffe', en: 'Insulate, add mass or heat' },
    reglages: {
      G: { nom: { fr: 'Pertes G', en: 'Losses G' }, choix: choix([20, 40, 80], 'W/K'), defaut: 20 },
      C: { nom: { fr: 'Capacité C', en: 'Capacity C' }, choix: choix([0.72, 1.44, 2.88], 'MJ/K', 2), defaut: 1.44 },
      P: { nom: { fr: 'Chauffage P', en: 'Heating P' }, choix: choix([0, 300, 600], 'W'), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Chauffage coupé, tu divises les pertes par deux : il fait 14,10 °C après 10 h. Tu gardes plutôt les pertes de 40 W/K, et tu doubles la capacité. Après 10 h, la pièce sera…',
        en: 'With the heating off, you halve the losses: it is 14.10 °C after 10 h. Instead, you keep losses of 40 W/K and double the capacity. After 10 h, the room will be…',
      },
      choix: [
        { fr: 'plus froide', en: 'colder' },
        { fr: 'à la même température', en: 'at the same temperature' },
        { fr: 'plus chaude', en: 'warmer' },
      ],
      bonne: 1,
      essai: { G: 40, C: 2.88, P: 0 },
      consigne: { fr: 'Vérifie : règle G sur 40 W/K, C sur 2,88 MJ/K, et laisse le chauffage à 0 W.', en: 'Check it: set G to 40 W/K, C to 2.88 MJ/K, and leave the heating at 0 W.' },
      explication: {
        fr: 'Encore 14,10 °C. La pièce contient deux fois plus d’énergie à perdre, et en perd deux fois plus vite. Allume maintenant 600 W : les deux pièces ne se valent plus. Celle-ci reste à 20,00 °C, l’autre monte à 25,90 °C.',
        en: '14.10 °C again. The room has twice as much energy to lose, and loses it twice as fast. Now switch on 600 W: the two rooms are no longer equivalent. This one stays at 20.00 °C, the other one rises to 25.90 °C.',
      },
    },
    calculer: (v, langue) => piece(v['G']!, v['C']!, v['P']!, langue),
  },
  'mur-plus-epais': {
    titre: { fr: 'Épaissis le mur', en: 'Make the wall thicker' },
    reglages: {
      L: { nom: { fr: 'Épaisseur L', en: 'Thickness L' }, choix: choix([10, 20, 40], 'cm'), defaut: 20 },
      m: { nom: { fr: 'Matière', en: 'Material' }, choix: Object.entries(MATIERES).map(([k, { fr, en }]) => ({ valeur: Number(k), nom: { fr, en } })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec 20 cm de béton, la perte de la pièce atteint la moitié de sa valeur finale après 1,9 h. Et avec 40 cm ?',
        en: 'With 20 cm of concrete, the loss from the room reaches half of its final value after 1.9 h. What about 40 cm?',
      },
      choix: [
        { fr: 'Après 1,9 h aussi', en: 'After 1.9 h too' },
        { fr: 'Après 3,9 h environ : deux fois plus', en: 'After about 3.9 h: twice as long' },
        { fr: 'Après 7,7 h environ : quatre fois plus', en: 'After about 7.7 h: four times as long' },
      ],
      bonne: 2,
      essai: { L: 40, m: 1 },
      consigne: { fr: 'Vérifie : choisis 40 cm de béton.', en: 'Check it: choose 40 cm of concrete.' },
      explication: {
        fr: 'Il faut 7,7 h, quatre fois plus. Il y a deux fois plus de matière à refroidir, et la pente de température, qui pousse la chaleur, est deux fois plus faible. Essaie 10 cm : 0,5 h suffit.',
        en: 'It takes 7.7 h, four times as long. There is twice as much material to cool, and the temperature slope that drives the heat is half as steep. Try 10 cm: 0.5 h is enough.',
      },
    },
    calculer: (v, langue) => mur(v['L']!, v['m']!, langue),
  },
};
export default definitions;
