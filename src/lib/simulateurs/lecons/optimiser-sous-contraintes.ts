import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export type Point = [number, number];

/** Nuit (22 h – 5 h) et matin (5 h – 12 h), chaleur en kW ; en 7 h, la pièce perd la moitié de son écart avec 5 °C. */
export const PRIX_NUIT = 10;
/** Coût en centimes : 7 h × prix × P² / 2, pour une pompe à chaleur inventée. */
export const cout = ([x, y]: Point, matin = 40) => 3.5 * (PRIX_NUIT * x * x + matin * y * y);
export const gradient = ([x, y]: Point, matin = 40): Point => [7 * PRIX_NUIT * x, 7 * matin * y];
/** Températures à 5 h et à midi, en °C. */
export const temperatures = ([x, y]: Point): Point => [12.5 + 12.5 * x, 8.75 + 6.25 * x + 12.5 * y];

/** Bord « exactement `limite` °C à midi » : y = (somme − x) / 2, de `debut` (limite atteinte aussi à 5 h) à y = 0. */
export const bord = (limite: number) => ({ debut: (limite - 12.5) / 12.5, somme: (limite - 8.75) / 6.25 });
export const surLeBord = (limite: number, x: number): Point => [x, (bord(limite).somme - x) / 2];
/** Point le moins cher du bord : là où les gradients sont parallèles, ou le début du bord s’il vient après. */
export function moinsCher(limite: number, matin = 40): Point {
  const { debut, somme } = bord(limite);
  return surLeBord(limite, Math.max(debut, (somme * matin) / (matin + 4 * PRIX_NUIT)));
}

/** Meilleur réglage et multiplicateur de la limite de midi ; `plafond` borne la puissance de nuit, en kW. */
export function optimum(limite: number, plafond = Infinity) {
  const somme = Math.max(0, bord(limite).somme);
  const x = Math.min(somme / 2, plafond);
  const p: Point = [x, (somme - x) / 2];
  return { p, cout: cout(p), prix: gradient(p)[1] / 12.5 };
}
/** Fonction duale de la limite de midi, en centimes ; `mu` en centimes par °C. */
export const duale = (mu: number, limite = 18) => mu * (limite - 8.75) - (mu * mu * (6.25 ** 2 / 70 + 12.5 ** 2 / 280)) / 2;
/** Pénalité quadratique de poids `w`, en centimes par °C² : réglage obtenu et degrés manquants. */
export function penaliser(w: number, limite = 18) {
  const manque = (limite - 8.75) / (1 + 2 * w * (6.25 ** 2 / 70 + 12.5 ** 2 / 280));
  const prix = 2 * w * manque;
  return { p: [(6.25 * prix) / 70, (12.5 * prix) / 280] as Point, manque, prix };
}

const PAS = 0.02;
function longer(limite: number, matin: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { debut, somme } = bord(limite);
  const images = Math.round((somme - debut) / PAS) + 1;
  const point = (i: number) => surLeBord(limite, i === images - 1 ? somme : debut + i * PAS);
  const n = (v: number, c: number) => nombre(v, langue, c);
  const m = moinsCher(limite, matin);
  const coin = Math.abs(m[0] - debut) < 1e-9;
  const courbe = (c: number) => Array.from({ length: 61 }, (_, i) => {
    const a = (i * Math.PI) / 120;
    return { x: Math.sqrt(c / (3.5 * PRIX_NUIT)) * Math.cos(a), y: Math.sqrt(c / (3.5 * matin)) * Math.sin(a) };
  });
  const [c0, c1, c2] = [cout(point(0), matin), cout(m, matin), cout(point(images - 1), matin)].map((c) => n(c, 1));
  return {
    images,
    dessin: (i) => {
      const p = point(i);
      return {
        x: { min: 0, max: 2, pas: 0.5, nom: fr ? 'x, puissance de nuit (kW)' : 'x, night power (kW)' },
        y: { min: 0, max: 1, pas: 0.2, nom: fr ? 'y, puissance du matin (kW)' : 'y, morning power (kW)' },
        series: [
          { nom: fr ? `interdit : moins de ${limite} °C` : `not allowed: below ${limite} °C`, genre: 'aire', points: [{ x: 0, y: 0 }, { x: somme, y: 0 }, { x: debut, y: point(0)[1] }, { x: debut, y: 1 }, { x: 0, y: 1 }] },
          { nom: fr ? `bord : ${limite} °C à midi` : `edge: ${limite} °C at noon`, genre: 'second', points: [{ x: debut, y: point(0)[1] }, { x: somme, y: 0 }] },
          { nom: fr ? 'réglages au même coût que le tien' : 'settings that cost the same as yours', genre: 'reference', points: courbe(cout(p, matin)) },
          { nom: fr ? 'ton réglage' : 'your setting', genre: 'points', points: [{ x: p[0], y: p[1] }] },
        ],
      };
    },
    instant: (i) => {
      const p = point(i);
      const [a, b] = temperatures(p);
      return fr
        ? `Nuit : ${n(p[0], 2)} kW ; matin : ${n(p[1], 2)} kW. Coût : ${n(cout(p, matin), 1)} centimes. Il fait ${n(a, 1)} °C à 5 h et ${n(b, 1)} °C à midi.`
        : `Night: ${n(p[0], 2)} kW; morning: ${n(p[1], 2)} kW. Cost: ${n(cout(p, matin), 1)} cents. It is ${n(a, 1)} °C at 5 am and ${n(b, 1)} °C at noon.`;
    },
    bilan: fr
      ? `Dans ce modèle, le long de ce bord, le coût ${coin
        ? `est le plus bas au départ : ${c0} centimes, avec ${limite} °C à 5 h puis ${limite} °C tenus jusqu’à midi. Ensuite, il ne fait que monter, jusqu’à ${c2} centimes.`
        : `part de ${c0} centimes, descend à ${c1} centimes vers ${n(m[0], 2)} kW la nuit et ${n(m[1], 2)} kW le matin, puis remonte à ${c2} centimes. Au plus bas, la courbe de même coût touche le bord sans le traverser.`}`
      : `In this model, along this edge, the cost ${coin
        ? `is lowest at the start: ${c0} cents, with ${limite} °C at 5 am, then ${limite} °C held until noon. After that it only rises, up to ${c2} cents.`
        : `starts at ${c0} cents, falls to ${c1} cents near ${n(m[0], 2)} kW at night and ${n(m[1], 2)} kW in the morning, then climbs back to ${c2} cents. At the lowest point, the equal-cost curve touches the edge without crossing it.`}`,
  };
}

const definitions: Record<string, Definition> = {
  'le-long-du-bord': {
    titre: { fr: 'Où le bord est-il le moins cher ?', en: 'Where is the edge cheapest?' },
    reglages: {
      b: { nom: { fr: 'Limite de température', en: 'Temperature limit' }, choix: choix([16, 18, 20], '°C'), defaut: 18 },
      m: {
        nom: { fr: 'Prix du matin', en: 'Morning price' },
        choix: [10, 20, 40].map((valeur) => ({ valeur, nom: { fr: `${valeur} centimes le kWh`, en: `${valeur} cents per kWh` } })),
        defaut: 10,
      },
    },
    prediction: {
      question: {
        fr: 'La limite est 18 °C. Le matin, le kilowattheure coûte 40 centimes, quatre fois plus que la nuit. Pars du réglage « 18 °C à 5 h, puis tenir 18 °C » et glisse le long du bord : plus de chauffage la nuit, moins le matin. Que fait le coût ?',
        en: 'The limit is 18 °C. In the morning, a kilowatt-hour costs 40 cents, four times the night price. Start from the setting “18 °C at 5 am, then hold 18 °C” and slide along the edge: more heating at night, less in the morning. What does the cost do?',
      },
      choix: [
        { fr: 'Il monte tout le temps : la chaleur de la nuit se perd', en: 'It rises all the way: the night’s heat leaks away' },
        { fr: 'Il descend, puis il remonte', en: 'It falls, then rises again' },
        { fr: 'Il descend jusqu’au bout : tout chauffer la nuit est le mieux', en: 'It falls all the way: heating only at night is best' },
      ],
      bonne: 1,
      essai: { b: 18, m: 40 },
      consigne: { fr: 'Vérifie : garde la limite à 18 °C, choisis 40 centimes le matin, puis va jusqu’au bout du bord.', en: 'Check it: keep the limit at 18 °C, choose 40 cents in the morning, then go to the end of the edge.' },
      explication: {
        fr: 'Le coût part de 44,6 centimes, descend à 38,3, puis remonte jusqu’à 76,7. Chauffer la nuit coûte quatre fois moins, mais la moitié de cette chaleur est perdue avant midi. Et plus la pompe force, plus chaque kilowatt lui demande d’électricité. Au plus bas, la courbe de même coût touche le bord sans le traverser.',
        en: 'The cost starts at 44.6 cents, falls to 38.3, then climbs to 76.7. Heating at night costs four times less, but half of that heat is lost before noon. And the harder the pump works, the more electricity each kilowatt needs. At the lowest point, the equal-cost curve touches the edge without crossing it.',
      },
    },
    calculer: (v, langue) => longer(v['b']!, v['m']!, langue),
  },
};
export default definitions;
