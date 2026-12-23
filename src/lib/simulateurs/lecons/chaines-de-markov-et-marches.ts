import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

export const MOLECULES = 1000;
const DESSINEES = 100;
const ETAPES = 25;
export const GRAINE = 2026;

/** Positions de MOLECULES marches, en sauts, à ETAPES + 1 instants également espacés. Chaque saut va à droite avec la probabilité p. */
export function marches(n: number, p: number): Int16Array[] {
  const h = generateur(GRAINE);
  const bloc = n / ETAPES;
  const t = Array.from({ length: ETAPES + 1 }, () => new Int16Array(MOLECULES));
  for (let m = 0; m < MOLECULES; m++) {
    let x = 0;
    for (let e = 1; e <= ETAPES; e++) {
      for (let i = 0; i < bloc; i++) x += h() < p ? 1 : -1;
      t[e]![m] = x;
    }
  }
  return t;
}
export function resume(l: Int16Array) {
  const moyenne = l.reduce((a, b) => a + b, 0) / l.length;
  let [somme, loin] = [0, 0];
  for (const x of l) {
    somme += (x - moyenne) ** 2;
    loin = Math.max(loin, Math.abs(x));
  }
  return { moyenne, etalement: Math.sqrt(somme / l.length), loin };
}
/** Théorie après n sauts : moyenne n(2p − 1), écart type 2√(p(1 − p)n). */
export const theorie = (n: number, p: number) => ({ moyenne: n * (2 * p - 1), etalement: 2 * Math.sqrt(p * (1 - p) * n) });

function nuage(n: number, p: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const t = marches(n, p);
  const v = (x: number, c = 1) => nombre(x, langue, c);
  const { moyenne, etalement } = theorie(n, p);
  return {
    images: ETAPES + 1,
    dessin: (i) => ({
      x: { min: -200, max: 400, pas: 100, nom: fr ? 'position (en sauts)' : 'position (in jumps)' },
      y: { min: 0, max: DESSINEES + 1, pas: 20, nom: fr ? 'numéro de la molécule' : 'molecule number' },
      series: [
        { nom: fr ? 'départ' : 'start', genre: 'reference', points: [{ x: 0, y: 0 }, { x: 0, y: DESSINEES + 1 }] },
        { nom: fr ? 'une molécule' : 'one molecule', genre: 'points', points: Array.from(t[i]!.subarray(0, DESSINEES), (x, m) => ({ x, y: m + 1 })) },
      ],
    }),
    instant: (i) => {
      const k = (i * n) / ETAPES;
      const s = resume(t[i]!);
      return fr
        ? `Après ${v(k, 0)} ${k ? 'sauts' : 'saut'}, sur 1 000 molécules dont 100 dessinées : position moyenne ${v(s.moyenne)}, étalement ${v(s.etalement)}. La plus éloignée du départ est à ${v(s.loin, 0)}.`
        : `After ${v(k, 0)} jumps, for 1,000 molecules, 100 of them drawn: mean position ${v(s.moyenne)}, spread ${v(s.etalement)}. The one farthest from the start is at ${v(s.loin, 0)}.`;
    },
    bilan: fr
      ? `En théorie, après ${v(n, 0)} sauts : moyenne ${v(moyenne)}, étalement ${v(etalement)}. L’unité est la longueur d’un saut.`
      : `In theory, after ${v(n, 0)} jumps: mean ${v(moyenne)}, spread ${v(etalement)}. The unit is the length of one jump.`,
  };
}

/** Matrices de transition, colonne = état du jour, ligne = état du lendemain ; ordre : soleil, nuages, pluie. */
export const METEO = [[0.8, 0.4, 0], [0.2, 0.4, 0.2], [0, 0.2, 0.8]];
export const RONDE = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
export const avancer = (M: number[][], p: number[]) => M.map((l) => l.reduce((s, m, j) => s + m * p[j]!, 0));
/** Lois jour après jour, du jour 0 au jour n. */
export function lois(M: number[][], depart: number, n: number): number[][] {
  const t: number[][] = [[0, 1, 2].map((i) => (i === depart ? 1 : 0))];
  for (let k = 0; k < n; k++) t.push(avancer(M, t[k]!));
  return t;
}

function oubli(jours: number, chaine: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const M = chaine ? RONDE : METEO;
  const [a, b] = [2, 0].map((d) => lois(M, d, jours).map((p) => Math.round(1e4 * p[2]!) / 100)) as [number[], number[]];
  const v = (x: number) => nombre(x, langue, 2);
  const trace = (l: number[], i: number) => l.slice(0, i + 1).map((y, x) => ({ x, y }));
  const ecart = (i: number) => Math.abs(a[i]! - b[i]!);
  const points = (x: number) => `${v(x)} point${x < 2 ? '' : 's'}`;
  return {
    images: jours + 1,
    dessin: (i) => ({
      x: { min: 0, max: jours, pas: jours / 5, nom: fr ? 'jours' : 'days' },
      y: { min: 0, max: 100, pas: 20, nom: fr ? 'probabilité de pluie (%)' : 'probability of rain (%)' },
      series: [
        { nom: fr ? 'il pleuvait le jour 0' : 'it was raining on day 0', genre: 'calcul', points: trace(a, i) },
        { nom: fr ? 'il faisait soleil le jour 0' : 'it was sunny on day 0', genre: 'second', points: trace(b, i) },
      ],
    }),
    instant: (i) =>
      fr
        ? `Jour ${i}. Probabilité de pluie : ${v(a[i]!)} % si le jour 0 était pluvieux, ${v(b[i]!)} % s’il était ensoleillé. Écart : ${points(ecart(i))}.`
        : `Day ${i}. Probability of rain: ${v(a[i]!)}% if day 0 was rainy, ${v(b[i]!)}% if it was sunny. Gap: ${v(ecart(i))} points.`,
    bilan: chaine
      ? fr
        ? 'Dans cette ronde, soleil, nuages et pluie se suivent toujours dans le même ordre. Les deux courbes montent et descendent sans fin, chacune à ses jours : le départ n’est jamais oublié. Un écart nul, certains jours, veut seulement dire qu’il ne pleut dans aucune des deux villes.'
        : 'In this round, sun, cloud and rain always follow in the same order. The two curves go up and down for ever, each on its own days: the start is never forgotten. A zero gap, on some days, only means that it is raining in neither town.'
      : fr
        ? `Avec la météo de la leçon, l’écart part de 100 points et vaut ${points(ecart(jours))} le jour ${jours}.`
        : `With the weather of this lesson, the gap starts at 100 points and is ${v(ecart(jours))} points on day ${jours}.`,
  };
}

const definitions: Record<string, Definition> = {
  'nuage-de-molecules': {
    titre: { fr: 'Lâche mille molécules', en: 'Release a thousand molecules' },
    reglages: {
      n: { nom: { fr: 'Nombre de sauts, n', en: 'Number of jumps, n' }, choix: choix([100, 400, 1600], ''), defaut: 100 },
      p: {
        nom: { fr: 'Sauts vers la droite', en: 'Jumps to the right' },
        choix: [50, 52, 55].map((x) => ({ valeur: x / 100, nom: { fr: `${x} %`, en: `${x}%` } })),
        defaut: 0.5,
      },
    },
    prediction: {
      question: {
        fr: 'Après 100 sauts, l’étalement est d’environ 10 longueurs de saut. Tu attends quatre fois plus longtemps : 400 sauts. Combien vaut l’étalement ?',
        en: 'After 100 jumps, the spread is about 10 jump lengths. You wait four times as long: 400 jumps. What is the spread?',
      },
      choix: [
        { fr: 'environ 10, il ne bouge plus', en: 'about 10, it no longer changes' },
        { fr: 'environ 20', en: 'about 20' },
        { fr: 'environ 40', en: 'about 40' },
      ],
      bonne: 1,
      essai: { n: 400, p: 0.5 },
      consigne: { fr: 'Vérifie : passe à 400 sauts, garde 50 % à droite, et lis l’étalement à la fin.', en: 'Check it: switch to 400 jumps, keep 50% to the right, and read the spread at the end.' },
      explication: {
        fr: 'L’étalement passe de 10 à 20 : quatre fois plus de sauts, deux fois plus d’étalement seulement. Les sauts à gauche et à droite se compensent en grande partie. Essaie 1 600 sauts : 40. Puis mets 55 % à droite : le nuage entier se décale, de 10 après 100 sauts, de 40 après 400.',
        en: 'The spread goes from 10 to 20: four times as many jumps, but only twice the spread. Jumps to the left and to the right largely cancel out. Try 1,600 jumps: 40. Then set 55% to the right: the whole cloud shifts, by 10 after 100 jumps, by 40 after 400.',
      },
    },
    calculer: (v, langue) => nuage(v['n']!, v['p']!, langue),
  },
  'meteo-et-depart': {
    titre: { fr: 'Deux départs, une même météo', en: 'Two starts, the same weather' },
    reglages: {
      jours: { nom: { fr: 'Durée (jours)', en: 'Duration (days)' }, choix: choix([5, 10, 30], ''), defaut: 5 },
      chaine: {
        nom: { fr: 'Règles du temps', en: 'Weather rules' },
        choix: [
          { valeur: 0, nom: { fr: 'météo de la leçon', en: 'weather of this lesson' } },
          { valeur: 1, nom: { fr: 'ronde sans hasard', en: 'round with no randomness' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Une ville commence sous la pluie, une autre sous le soleil. Après 5 jours, leurs probabilités de pluie diffèrent encore de 33 points. Et après 30 jours ?',
        en: 'One town starts in the rain, another in the sunshine. After 5 days, their probabilities of rain still differ by 33 points. And after 30 days?',
      },
      choix: [
        { fr: 'encore environ 20 points', en: 'still about 20 points' },
        { fr: 'environ 5 points', en: 'about 5 points' },
        { fr: 'moins de 1 point', en: 'less than 1 point' },
      ],
      bonne: 2,
      essai: { jours: 30, chaine: 0 },
      consigne: { fr: 'Vérifie : choisis 30 jours, garde la météo de la leçon, et lis l’écart à la fin.', en: 'Check it: choose 30 days, keep the weather of this lesson, and read the gap at the end.' },
      explication: {
        fr: 'Il reste 0,12 point. L’écart ne perd pas un nombre fixe de points : il est multiplié par 0,8 chaque jour. De 100 points au départ, il passe à 32,77 après 5 jours et à 10,74 après 10 jours. Essaie ensuite la ronde sans hasard : là, le départ n’est jamais oublié.',
        en: 'Only 0.12 points are left. The gap does not lose a fixed number of points: it is multiplied by 0.8 each day. From 100 points at the start, it falls to 32.77 after 5 days and 10.74 after 10 days. Then try the round with no randomness: there, the start is never forgotten.',
      },
    },
    calculer: (v, langue) => oubli(v['jours']!, v['chaine']!, langue),
  },
};
export default definitions;
