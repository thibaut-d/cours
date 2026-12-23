import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

type Courbe = { fr: string; en: string; f: (t: number) => number; min: number; max: number };
/** Températures (°C) selon l’heure t, de 0 à 10 h. La seconde a la forme de la fonction de Runge. */
export const COURBES: Record<number, Courbe> = {
  1: { fr: 'nuit sans chauffage', en: 'night without heating', f: (t) => 5 + 15 * Math.exp(-t / 10), min: 5, max: 25 },
  2: { fr: 'cuisson à 5 h', en: 'cooking at 5 h', f: (t) => 20 + 5 / (1 + (t - 5) ** 2), min: 0, max: 35 },
};
const PLACES = [
  { fr: 'réguliers', en: 'evenly spaced' },
  { fr: 'plus serrés aux bords', en: 'closer together at the ends' },
];

/** Heures de `releves` relevés entre 0 et 10 h : régulières (0) ou de Tchebychev, extrémités comprises (1). */
export const heures = (releves: number, place: number) =>
  Array.from({ length: releves }, (_, k) => (place ? 5 - 5 * Math.cos((k * Math.PI) / (releves - 1)) : (10 * k) / (releves - 1)));

/** L’unique polynôme de degré au plus n qui passe par n + 1 points, évalué par la formule barycentrique (stable). */
export function interpoler(t: number[], v: number[]): (x: number) => number {
  const w = t.map((a, i) => 1 / t.reduce((p, b, j) => (i === j ? p : p * (a - b)), 1));
  return (x) => {
    let haut = 0;
    let bas = 0;
    for (let i = 0; i < t.length; i++) {
      const d = x - t[i]!;
      if (d === 0) return v[i]!;
      haut += (w[i]! / d) * v[i]!;
      bas += w[i]! / d;
    }
    return haut / bas;
  };
}

/** Plus grand écart avec la vraie courbe (°C), distance au bout le plus proche (h), et plus grand écart entre 3 et 7 h. */
export function ecarts(courbe: number, releves: number, place: number) {
  const { f } = COURBES[courbe]!;
  const t = heures(releves, place);
  const p = interpoler(t, t.map(f));
  let [max, ou, milieu] = [0, 0, 0];
  for (let i = 0; i <= 1000; i++) {
    const x = i / 100;
    const e = Math.abs(p(x) - f(x));
    if (e > max) [max, ou] = [e, Math.min(x, 10 - x)];
    if (i >= 300 && i <= 700) milieu = Math.max(milieu, e);
  }
  return { max, ou, milieu };
}

function calculer(courbe: number, releves: number, place: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { f, min, max } = COURBES[courbe]!;
  const t = heures(releves, place);
  const p = interpoler(t, t.map(f));
  const e = ecarts(courbe, releves, place);
  const trace = (g: (x: number) => number) => Array.from({ length: 401 }, (_, i) => ({ x: i / 40, y: g(i / 40) }));
  const n = (v: number) => nombre(v, langue, 1);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 10, pas: 1, nom: fr ? 'temps t (h)' : 'time t (h)' },
      y: { min, max, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'vraie courbe' : 'true curve', genre: 'reference', points: trace(f) },
        { nom: fr ? 'polynôme par tous les points' : 'polynomial through all the points', genre: 'calcul', points: trace(p) },
        { nom: fr ? 'relevés' : 'readings', genre: 'points', points: t.map((x) => ({ x, y: f(x) })) },
      ],
    }),
    instant: () =>
      fr
        ? `${releves} relevés ${PLACES[place]!.fr}, de 0 à 10 h. Le polynôme est de degré ${releves - 1} au plus.`
        : `${releves} readings, ${PLACES[place]!.en}, from 0 to 10 h. The polynomial has degree at most ${releves - 1}.`,
    bilan:
      e.max < 0.001
        ? fr
          ? 'De 0 à 10 h, l’écart avec la vraie courbe reste sous 0,001 °C.'
          : 'From 0 to 10 h, the gap with the true curve stays below 0.001 °C.'
        : fr
          ? `Plus grand écart avec la vraie courbe : ${n(e.max)} °C, à ${n(e.ou)} h du bout le plus proche. Entre 3 h et 7 h, le plus grand écart est de ${n(e.milieu)} °C.`
          : `Largest gap with the true curve: ${n(e.max)} °C, ${n(e.ou)} h from the nearer end. Between 3 h and 7 h, the largest gap is ${n(e.milieu)} °C.`,
  };
}

const definitions: Record<string, Definition> = {
  'nombre-et-place-des-points': {
    titre: { fr: 'Ajoute des relevés, puis déplace-les', en: 'Add readings, then move them' },
    reglages: {
      nombre: { nom: { fr: 'Nombre de relevés', en: 'Number of readings' }, choix: choix([5, 7, 9, 11, 13], ''), defaut: 5 },
      place: { nom: { fr: 'Relevés', en: 'Readings' }, choix: PLACES.map((nom, valeur) => ({ valeur, nom })), defaut: 0 },
      courbe: { nom: { fr: 'Vraie courbe', en: 'True curve' }, choix: [2, 1].map((valeur) => ({ valeur, nom: { fr: COURBES[valeur]!.fr, en: COURBES[valeur]!.en } })), defaut: 2 },
    },
    prediction: {
      question: {
        fr: 'Pendant la cuisson, on passe de 5 à 11 relevés réguliers. Que fait le polynôme qui passe par tous les points ?',
        en: 'During the cooking, we go from 5 to 11 evenly spaced readings. What does the polynomial through all the points do?',
      },
      choix: [
        { fr: 'Il se rapproche de la vraie courbe partout', en: 'It gets closer to the true curve everywhere' },
        { fr: 'Il se rapproche au milieu et s’écarte près des bords', en: 'It gets closer in the middle and moves away near the ends' },
        { fr: 'Il s’écarte surtout au milieu, sur la bosse', en: 'It moves away mostly in the middle, on the bump' },
      ],
      bonne: 1,
      essai: { nombre: 11, place: 0, courbe: 2 },
      consigne: { fr: 'Vérifie : garde des relevés réguliers et règle leur nombre sur 11.', en: 'Check it: keep the readings evenly spaced and set their number to 11.' },
      explication: {
        fr: 'Avec 5 relevés, le plus grand écart était de 2,2 °C. Avec 11, il atteint 9,6 °C, à 0,3 h d’un bout. Pourtant, entre 3 h et 7 h, il est passé de 1,8 à 0,4 °C. Essaie maintenant 13 relevés, puis l’autre façon de les placer.',
        en: 'With 5 readings, the largest gap was 2.2 °C. With 11, it reaches 9.6 °C, 0.3 h from one end. Yet between 3 h and 7 h, it went from 1.8 to 0.4 °C. Now try 13 readings, then the other way of placing them.',
      },
    },
    calculer: (v, langue) => calculer(v['courbe']!, v['nombre']!, v['place']!, langue),
  },
};
export default definitions;
