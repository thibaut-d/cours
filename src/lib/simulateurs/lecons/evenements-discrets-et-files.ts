import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/** Clients simulés ; un service dure une minute en moyenne, à chaque guichet. */
export const CLIENTS = 200_000;
const POINTS = 200;

/** File commune, premier arrivé premier servi. Rend l’attente moyenne depuis le premier client, relevée `points` fois. */
export function simuler(lam: number, c: number, graine: number, n = CLIENTS, points = POINTS): { fin: number; suite: Point[] } {
  const h = generateur(graine), libre = Array.from({ length: c }, () => 0), suite: Point[] = [], saut = n / points;
  let [t, total] = [0, 0];
  for (let i = 1; i <= n; i++) {
    t -= Math.log(1 - h()) / lam;
    let k = 0; // le guichet qui se libère le premier
    for (let j = 1; j < c; j++) if (libre[j]! < libre[k]!) k = j;
    const debut = Math.max(t, libre[k]!);
    total += debut - t;
    libre[k] = debut - Math.log(1 - h());
    if (i % saut === 0) suite.push({ x: i / 1000, y: total / i });
  }
  return { fin: total / n, suite };
}
/** Formule d’Erlang C : probabilité d’attendre, puis attente moyenne dans la file (min). Il faut une charge inférieure à 1. */
export function erlang(c: number, charge: number): { attendre: number; attente: number } {
  const a = c * charge;
  let [terme, somme] = [1, 0];
  for (let k = 0; k < c; k++) (somme += terme), (terme *= a / (k + 1));
  const q = terme / (1 - charge), attendre = q / (somme + q);
  return { attendre, attente: attendre / (c * (1 - charge)) };
}

/** Haut de l’axe et pas, pour cinq intervalles au plus. */
function echelle(max: number): { max: number; pas: number } {
  const p = 10 ** Math.floor(Math.log10(max / 4)), pas = Number(([1, 2, 5, 10].find((k) => (k * p * 5) >= max)! * p).toPrecision(3));
  return { max: Number((Math.ceil(max / pas) * pas).toPrecision(6)), pas };
}
const moyenne = (v: number, langue: Langue) => nombre(v, langue, v < 1 ? 2 : v < 100 ? 1 : 0);

function guichets(lam: number, c: number, graine: number, langue: Langue): Resultat {
  const fr = langue === 'fr', { fin, suite } = simuler(lam, c, graine);
  const charge = lam / c, stable = charge < 1, prevu = stable ? erlang(c, charge).attente : 0;
  const series: Serie[] = [{ nom: fr ? 'attente moyenne depuis le premier client' : 'mean wait since the first customer', genre: 'calcul', points: suite }];
  if (stable) series.unshift({ nom: fr ? 'valeur prévue à la longue' : 'predicted long-run value', genre: 'reference', points: [{ x: 0, y: prevu }, { x: CLIENTS / 1000, y: prevu }] });
  const haut = echelle(1.05 * Math.max(prevu, ...suite.map((p) => p.y)));
  const pour = nombre(100 * charge, langue, Math.abs(100 * charge - Math.round(100 * charge)) < 1e-9 ? 0 : 1) + (fr ? ' %' : '%');
  const n = CLIENTS.toLocaleString(langue), m = moyenne(fin, langue);
  const debut = fr
    ? `${c === 1 ? 'Charge du guichet' : 'Charge de chaque guichet'} : ${pour}. Sur ${n} clients simulés, l’attente moyenne dans la file est de ${m} min.`
    : `Load of ${c === 1 ? 'the counter' : 'each counter'}: ${pour}. Over ${n} simulated customers, the mean wait in the queue is ${m} min.`;
  const suiteTexte = stable
    ? fr ? `La théorie prévoit ${moyenne(prevu, langue)} min à la longue.` : `Theory predicts ${moyenne(prevu, langue)} min in the long run.`
    : fr ? 'Il arrive plus de travail que le guichet n’en fait : la file s’allonge sans fin, et cette moyenne continuerait de monter. Dans ce modèle, personne ne renonce.' : 'More work arrives than the counter can do: the queue grows without end, and this mean would keep rising. In this model, nobody gives up.';
  const texte = `${debut} ${suiteTexte}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: CLIENTS / 1000, pas: 50, nom: fr ? 'clients (milliers)' : 'customers (thousands)' },
      y: { min: 0, ...haut, nom: fr ? 'attente moyenne dans la file (min)' : 'mean wait in the queue (min)' },
      series,
    }),
    instant: () => texte,
    bilan: texte,
  };
}

export const [ARRIVEES, GUICHETS, GRAINES] = [[0.8, 0.95, 1.1, 1.6, 1.9], [1, 2, 3], [2026, 2027, 2028]];
const ecrits = (valeurs: number[]) => valeurs.map((valeur) => ({ valeur, nom: { fr: `${valeur}`.replace('.', ','), en: `${valeur}` } }));
const definitions: Record<string, Definition> = {
  'guichets-et-attente': {
    titre: { fr: 'Des clients, des guichets, une file', en: 'Customers, counters, one queue' },
    reglages: {
      arrivees: { nom: { fr: 'Clients par minute', en: 'Customers per minute' }, choix: ecrits(ARRIVEES), defaut: 0.8 },
      guichets: { nom: { fr: 'Guichets ouverts', en: 'Open counters' }, choix: ecrits(GUICHETS), defaut: 1 },
      graine: { nom: { fr: 'Graine du hasard', en: 'Random seed' }, choix: ecrits(GRAINES), defaut: 2026 },
    },
    prediction: {
      question: {
        fr: 'Avec un seul guichet et 0,8 client par minute, on attend environ 4 min en moyenne dans la file. Passe à 0,95 client par minute, soit près d’un cinquième de clients en plus. L’attente moyenne devient…',
        en: 'With a single counter and 0.8 customers per minute, the mean wait in the queue is about 4 min. Go up to 0.95 customers per minute, nearly one fifth more customers. The mean wait becomes…',
      },
      choix: [
        { fr: 'environ 5 min', en: 'about 5 min' },
        { fr: 'environ 8 min', en: 'about 8 min' },
        { fr: 'environ 19 min', en: 'about 19 min' },
      ],
      bonne: 2,
      essai: { arrivees: 0.95, guichets: 1 },
      consigne: { fr: 'Vérifie : garde un guichet et choisis 0,95 client par minute. Change ensuite la graine, puis le nombre de guichets.', en: 'Check it: keep one counter and choose 0.95 customers per minute. Then change the seed, and the number of counters.' },
      explication: {
        fr: 'Environ 19 min. Les trois graines donnent de 17 à 21 min, autour de la valeur prévue. 19 % de clients en plus, et près de cinq fois plus d’attente : le guichet n’a presque plus de temps libre pour vider la file. Avec deux guichets et 1,9 client par minute, chacun est encore occupé à 95 %, mais l’attente n’est plus que de 8 à 10 min. Avec un seul guichet et 1,1 client par minute, la moyenne ne se stabilise jamais.',
        en: 'About 19 min. The three seeds give 17 to 21 min, around the predicted value. 19% more customers, and nearly five times as much waiting: the counter has almost no free time left to empty the queue. With two counters and 1.9 customers per minute, each one is still busy 95% of the time, but the wait is only 8 to 10 min. With a single counter and 1.1 customers per minute, the mean never settles.',
      },
    },
    calculer: (v, langue) => guichets(v['arrivees']!, v['guichets']!, v['graine']!, langue),
  },
};
export default definitions;
