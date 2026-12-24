import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** État (x ; y ; z) du modèle de Lorenz (10, 28, 8/3), sans unité. */
export type Etat = [number, number, number];
export const H = 0.01;
/** On assimile pendant 6 unités de temps, puis on prévoit pendant 4. */
export const ASSIMILE = 6;
export const PREVOIT = 4;
export const SEUIL = 5;
/** Écart type des mesures de x, et gonflement des écarts à la moyenne. */
const SIGMA = 1;
export const GAMMA = 1.05;

/** Un pas de RK4, écrit nombre par nombre : c’est la boucle qui prend tout le temps. */
export function avance([x, y, z]: Etat): Etat {
  let sx = 0, sy = 0, sz = 0, px = x, py = y, pz = z;
  for (let e = 0; e < 4; e++) {
    const a = 10 * (py - px), b = px * (28 - pz) - py, c = px * py - (8 / 3) * pz;
    const poids = e === 0 || e === 3 ? 1 : 2, pas = e === 2 ? H : H / 2;
    sx += poids * a;
    sy += poids * b;
    sz += poids * c;
    px = x + pas * a;
    py = y + pas * b;
    pz = z + pas * c;
  }
  return [x + (H / 6) * sx, y + (H / 6) * sy, z + (H / 6) * sz];
}
export const ecart = (a: Etat, b: Etat) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Tirages normaux à graine (mulberry32, puis Box et Muller) : les mêmes dans le script Python de référence. */
export function normales(graine: number): () => number {
  let e = graine >>> 0;
  const uniforme = () => {
    e = (e + 0x6d2b79f5) >>> 0;
    let t = e;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t = (t ^ (t + Math.imul(t ^ (t >>> 7), t | 61))) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - uniforme())) * Math.cos(2 * Math.PI * uniforme());
}

/** Vérité pas à pas, et une mesure de x tous les 0,1 ; `tirage` choisit la journée. */
export function verite(tirage: number) {
  const g = normales(100 + tirage);
  let u: Etat = [5 * g(), 5 * g(), 25 + 5 * g()];
  for (let i = 0; i < 500; i++) u = avance(u);
  const v = [u];
  for (let i = 0; i < Math.round((ASSIMILE + PREVOIT) / H); i++) v.push(avance(v[i]!));
  const mesures = Array.from({ length: ASSIMILE * 10 + 1 }, (_, k) => v[10 * k]![0] + SIGMA * g());
  return { v, mesures };
}

/** Filtre d’ensemble à mesures perturbées, puis prévision partie de la moyenne. `intervalle` : temps entre deux mesures. */
export function essai(membres: number, intervalle: number, tirage: number) {
  const { v, mesures } = verite(tirage);
  const g = normales(1000 + tirage);
  let X = Array.from({ length: membres }, (): Etat => [8 * g(), 9 * g(), 23.5 + 8.6 * g()]);
  const moyenne = (): Etat => [0, 1, 2].map((i) => X.reduce((s, u) => s + u[i]!, 0) / membres) as Etat;
  const tous = Math.round(intervalle / H);
  const fin = Math.round(ASSIMILE / H);
  const centre: Etat[] = [];
  const bas: number[] = [];
  const haut: number[] = [];
  let seul: Etat = [0, 0, 0];
  for (let i = 0; i < v.length; i++) {
    if (i) X = X.map(avance);
    if (i <= fin && i % tous === 0) {
      const m = moyenne();
      const D = X.map((u) => [0, 1, 2].map((j) => GAMMA * (u[j]! - m[j]!)) as Etat);
      const P = [0, 1, 2].map((j) => D.reduce((s, d) => s + d[j]! * d[0], 0) / (membres - 1));
      const K = P.map((p) => p / (P[0]! + SIGMA ** 2));
      X = D.map((d) => {
        const nu = mesures[i / 10]! + SIGMA * g() - (m[0] + d[0]);
        return [0, 1, 2].map((j) => m[j]! + d[j]! + K[j]! * nu) as Etat;
      });
    }
    seul = i <= fin ? moyenne() : avance(seul);
    centre.push(seul);
    const xs = X.map((u) => u[0]);
    bas.push(Math.min(...xs));
    haut.push(Math.max(...xs));
  }
  const rang = v.findIndex((u, i) => i >= fin && ecart(u, centre[i]!) >= SEUIL);
  return { v, mesures, centre, bas, haut, decroche: rang < 0 ? -1 : (rang - fin) * H };
}

/** Temps avant décrochage sur 400 autres essais, venus du script Python : [intervalle, membres, 1 sur 10, médiane, 9 sur 10]. */
export const SUR_400: readonly (readonly [number, number, number, number, number])[] = [
  [0.1, 3, 0, 0, 1.3], [0.1, 5, 0, 0.7, 2.8], [0.1, 10, 0.2, 1.1, 2.8], [0.1, 50, 0.2, 1, 3.1],
  [0.2, 3, 0, 0, 0.7], [0.2, 5, 0, 0.2, 1.5], [0.2, 10, 0, 0.6, 2.1], [0.2, 50, 0.1, 0.6, 2.1],
  [0.4, 3, 0, 0, 0.5], [0.4, 5, 0, 0, 1.2], [0.4, 10, 0, 0.2, 1.4], [0.4, 50, 0, 0.2, 1.7],
];

const DEBUT = 200;
const PAR_IMAGE = 20;

function montrer(membres: number, intervalle: number, tirage: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const e = essai(membres, intervalle, tirage);
  const fin = Math.round(ASSIMILE / H);
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const temps = (i: number) => i * H;
  const ligne = (f: (i: number) => number, a: number, b: number, pas = 5) => {
    const l = [];
    for (let i = a; i <= b; i += pas) l.push({ x: temps(i), y: f(i) });
    return l;
  };
  const quand = e.decroche < 0
    ? fr ? 'la prévision tient encore 4 après la dernière mesure' : 'the forecast still holds 4 after the last measurement'
    : e.decroche === 0
      ? fr ? 'l’estimation est déjà à 5 ou plus de la vérité à la dernière mesure' : 'the estimate is already 5 or more from the truth at the last measurement'
      : fr ? `la prévision décroche ${n(e.decroche, 2)} après la dernière mesure : pour la première fois, elle est à 5 de la vérité, sur x, y et z` : `the forecast loses track ${n(e.decroche, 2)} after the last measurement: for the first time, it is 5 from the truth, over x, y and z`;
  const s = SUR_400.find((l) => l[0] === intervalle && l[1] === membres)!;
  return {
    images: (e.v.length - 1 - DEBUT) / PAR_IMAGE + 1,
    dessin: (i) => {
      const k = DEBUT + i * PAR_IMAGE;
      const mesures = e.mesures.map((y, j) => ({ x: j / 10, y, j })).filter(({ j }) => j % Math.round(intervalle * 10) === 0 && j * 10 >= DEBUT && j * 10 <= k).map(({ x, y }) => ({ x, y }));
      return {
        x: { min: 2, max: 10, pas: 1, nom: fr ? 'temps' : 'time' },
        y: { min: -35, max: 35, pas: 10, debut: -30, nom: 'x' },
        series: [
          { nom: fr ? 'du plus bas au plus haut membre' : 'from lowest to highest member', genre: 'aire', points: [...ligne((j) => e.haut[j]!, DEBUT, k), ...ligne((j) => e.bas[j]!, DEBUT, k).reverse()] },
          { nom: fr ? 'vérité' : 'truth', genre: 'second', points: ligne((j) => e.v[j]![0], DEBUT, k) },
          { nom: fr ? 'estimation, puis prévision' : 'estimate, then forecast', genre: 'reference', points: ligne((j) => e.centre[j]![0], DEBUT, k) },
          { nom: fr ? 'mesures' : 'measurements', genre: 'points', points: mesures },
        ],
      };
    },
    instant: (i) => {
      const k = DEBUT + i * PAR_IMAGE;
      const d = n(ecart(e.v[k]!, e.centre[k]!));
      const phase = k < fin ? (fr ? 'on corrige avec les mesures' : 'correcting with the measurements')
        : k === fin ? (fr ? 'dernière mesure' : 'last measurement') : (fr ? 'plus aucune mesure, on prévoit' : 'no more measurements, forecasting');
      return fr ? `t = ${n(temps(k))} : ${phase}. Écart à la vérité, sur x, y et z : ${d}.` : `t = ${n(temps(k))}: ${phase}. Gap to the truth, over x, y and z: ${d}.`;
    },
    bilan: fr
      ? `${membres} membres, une mesure tous les ${n(intervalle)}. Dans cet essai, ${quand}. Sur 400 autres essais, calculés d’avance : ${n(s[3])} en médiane, et entre ${n(s[2])} et ${n(s[4])} huit fois sur dix. 0,0 veut dire : déjà perdue à la dernière mesure.`
      : `${membres} members, one measurement every ${n(intervalle)}. In this trial, ${quand}. Over 400 other trials, computed in advance: median ${n(s[3])}, and between ${n(s[2])} and ${n(s[4])} eight times out of ten. 0.0 means: already lost at the last measurement.`,
  };
}

const definitions: Record<string, Definition> = {
  'membres-et-mesures': {
    titre: { fr: 'Quand la prévision décroche-t-elle ?', en: 'When does the forecast lose track?' },
    reglages: {
      membres: { nom: { fr: 'Membres', en: 'Members' }, choix: choix([3, 5, 10, 50], ''), defaut: 10 },
      intervalle: { nom: { fr: 'Temps entre deux mesures', en: 'Time between measurements' }, choix: choix([0.1, 0.2, 0.4], '', 1), defaut: 0.1 },
      tirage: { nom: { fr: 'Essai', en: 'Trial' }, choix: choix([1, 2, 3], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec 10 membres et une mesure tous les 0,1, la prévision tient 1,1 en médiane après la dernière mesure. Et avec 50 membres ?',
        en: 'With 10 members and one measurement every 0.1, the median forecast holds for 1.1 after the last measurement. And with 50 members?',
      },
      choix: [
        { fr: 'Environ 5,5 : cinq fois plus de membres, cinq fois plus longtemps', en: 'About 5.5: five times the members, five times as long' },
        { fr: 'Environ 2,5 : on gagne plus d’une unité de temps', en: 'About 2.5: more than one time unit is gained' },
        { fr: 'Environ 1 : presque rien ne change', en: 'About 1: almost nothing changes' },
      ],
      bonne: 2,
      essai: { membres: 50, intervalle: 0.1 },
      consigne: { fr: 'Vérifie : choisis 50 membres, garde 0,1, va jusqu’à la fin et lis la médiane.', en: 'Check it: choose 50 members, keep 0.1, go to the end and read the median.' },
      explication: {
        fr: 'La médiane est de 1,0 au lieu de 1,1 : pas de gain visible. Ton essai peut dire autre chose : dans l’essai 1, 50 membres tiennent moins longtemps que 10. C’est le hasard d’un seul essai ; compare les médianes. Dix membres suffisent presque pour trois nombres ; ce qui manque ensuite, ce sont des mesures. Essaie 3 membres, puis une mesure tous les 0,4 : les médianes tombent à 0,0 et 0,2.',
        en: 'The median is 1.0 instead of 1.1: no visible gain. Your trial may say otherwise: in trial 1, 50 members hold for less time than 10. That is the chance of a single trial; compare the medians. Ten members are almost enough for three numbers; what is missing after that is measurements. Try 3 members, then one measurement every 0.4: the medians fall to 0.0 and 0.2.',
      },
    },
    calculer: (v, langue) => montrer(v['membres']!, v['intervalle']!, v['tirage']!, langue),
  },
};
export default definitions;
