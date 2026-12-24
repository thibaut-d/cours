import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/** Route en cercle : une cellule = 7,5 m, un pas = 1 s, vitesse en cellules par seconde. */
export const CELLULES = 400;
export const VMAX = 5;
export type Etat = { x: number[]; v: number[] };
const vide = (x: number[], i: number, L: number) => (x[(i + 1) % x.length]! - x[i]! - 1 + L) % L;

/** Départ : voitures régulières, déjà lancées à la vitesse que permet la distance libre. */
export function depart(N: number, L = CELLULES): Etat {
  const x = Array.from({ length: N }, (_, i) => Math.floor((i * L) / N));
  return { x, v: x.map((_, i) => Math.min(VMAX, vide(x, i, L))) };
}
/** Un pas de l’automate de Nagel et Schreckenberg : toutes les voitures lisent la même photo de la route. */
export function avancer({ x, v }: Etat, p: number, h: () => number, L = CELLULES): Etat {
  const w = v.map((a, i) => Math.max(Math.min(a + 1, VMAX, vide(x, i, L)) - (h() < p ? 1 : 0), 0));
  return { x: x.map((a, i) => (a + w[i]!) % L), v: w };
}
/** Tous les états, un par seconde, à partir du premier pas. */
export function rouler(N: number, p: number, graine: number, duree: number, L = CELLULES): Etat[] {
  const h = generateur(graine), sortie: Etat[] = [];
  let e = depart(N, L);
  for (let t = 0; t < duree; t++) sortie.push((e = avancer(e, p, h, L)));
  return sortie;
}
/** Plus longue suite de voitures arrêtées, l’une derrière l’autre, sur la route en cercle. */
export function rangee(v: number[]): number {
  const libre = v.findIndex((a) => a > 0);
  if (libre < 0) return v.length;
  let max = 0, n = 0;
  for (let i = 1; i <= v.length; i++) {
    n = v[(libre + i) % v.length] === 0 ? n + 1 : 0;
    max = Math.max(max, n);
  }
  return max;
}
/** À partir de trois voitures arrêtées de suite, on parle de bouchon. */
export const BOUCHON = 3;
export const [ATTENTE, FENETRE] = [600, 120];

export function mesurer(parKm: number, p: number, graine: number) {
  const N = (parKm * CELLULES * 7.5) / 1000;
  const film = rouler(N, p, graine, ATTENTE + FENETRE).slice(ATTENTE);
  const arretees = film.reduce((s, e) => s + e.v.filter((a) => a === 0).length, 0);
  const chemin = film.reduce((s, e) => s + e.v.reduce((a, b) => a + b, 0), 0);
  return { N, film, arretees, chemin, part: (100 * arretees) / (N * FENETRE), vitesse: (27 * chemin) / (N * FENETRE), suite: Math.max(...film.map((e) => rangee(e.v))) };
}

const KM = 0.0075;
function route(parKm: number, p: number, graine: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { N, film, arretees, part, vitesse, suite } = mesurer(parKm, p, graine);
  const series: Serie[] = [];
  // Trajets de dix voitures ; un trajet est coupé quand la voiture passe du dernier au premier mètre.
  for (let k = 0; k < 10; k++) {
    const i = Math.floor((k * N) / 10);
    let points: { x: number; y: number }[] = [];
    const finir = () => { if (points.length > 1) series.push({ nom: series.length ? '' : fr ? 'trajet d’une voiture (10 tracés)' : 'path of one car (10 drawn)', genre: 'second', points }); points = []; };
    film.forEach((e, t) => {
      const x = e.x[i]! * KM;
      if (points.length && x < points.at(-1)!.x) finir();
      points.push({ x, y: t });
    });
    finir();
  }
  // Peu d’arrêts : on les montre tous. Sinon, une seconde sur quatre suffit à voir les bouchons.
  const saut = arretees < 300 ? 1 : 4;
  series.push({
    nom: saut === 1 ? (fr ? 'voiture arrêtée (toutes, chaque seconde)' : 'stopped car (all cars, every second)') : fr ? 'voiture arrêtée (toutes, une seconde sur quatre)' : 'stopped car (all cars, every fourth second)', genre: 'points',
    points: film.flatMap((e, t) => (t % saut ? [] : e.x.flatMap((x, i) => (e.v[i] === 0 ? [{ x: x * KM, y: t }] : [])))),
  });
  const f = (v: number, c = 0) => nombre(v, langue, c);
  const arrets = part > 0 && part < 0.05 ? (fr ? 'moins de 0,1 %' : 'less than 0.1%') : fr ? `${f(part, 1)} %` : `${f(part, 1)}%`;
  const verdict = suite >= BOUCHON
    ? fr ? `Il y a eu un bouchon : jusqu’à ${suite} voitures arrêtées de suite.` : `There was a jam: up to ${suite} stopped cars in a row.`
    : suite > 0
      ? fr ? `Quelques arrêts, mais pas de bouchon : ${suite === 1 ? 'jamais deux voitures arrêtées de suite' : 'au plus 2 voitures arrêtées de suite'}.` : `A few stops, but no jam: ${suite === 1 ? 'never two stopped cars in a row' : 'at most 2 stopped cars in a row'}.`
      : fr ? 'Aucune voiture ne s’est arrêtée.' : 'No car stopped.';
  const texte = fr
    ? `${N} voitures sur 3 km, entre 10 et 12 minutes après le départ. Voitures arrêtées : ${arrets} en moyenne. Vitesse moyenne : ${f(vitesse)} km/h. ${verdict}`
    : `${N} cars on 3 km, between 10 and 12 minutes after the start. Stopped cars: ${arrets} on average. Mean speed: ${f(vitesse)} km/h. ${verdict}`;
  return {
    images: 1,
    dessin: () => ({ x: { min: 0, max: 3, pas: 0.5, nom: fr ? 'place sur la route (km)' : 'place on the road (km)' }, y: { min: 0, max: 120, pas: 30, nom: fr ? 'temps (s)' : 'time (s)' }, series }),
    instant: () => texte,
    bilan: texte,
  };
}

export const [DENSITES, RALENTIR, GRAINES] = [[10, 15, 20, 30, 40], [0, 0.1, 0.3, 0.5], [2026, 2027, 2028]];
const definitions: Record<string, Definition> = {
  'route-en-cercle': {
    titre: { fr: 'Une route en cercle, sans obstacle', en: 'A ring road with no obstacle' },
    reglages: {
      densite: { nom: { fr: 'Voitures par km', en: 'Cars per km' }, choix: choix(DENSITES, ''), defaut: 40 },
      p: { nom: { fr: 'Probabilité de ralentir', en: 'Probability of slowing down' }, choix: RALENTIR.map((valeur) => ({ valeur, nom: { fr: `${Math.round(100 * valeur)} %`, en: `${Math.round(100 * valeur)}%` } })), defaut: 0 },
      graine: { nom: { fr: 'Graine du hasard', en: 'Random seed' }, choix: GRAINES.map((valeur) => ({ valeur, nom: { fr: `${valeur}`, en: `${valeur}` } })), defaut: 2026 },
    },
    prediction: {
      question: {
        fr: 'Règle la probabilité de ralentir sur 30 %. Parmi ces trois densités, quelle est la plus petite où un bouchon se forme ?',
        en: 'Set the probability of slowing down to 30%. Which is the lowest of these three densities at which a jam forms?',
      },
      choix: [
        { fr: '10 voitures par km', en: '10 cars per km' },
        { fr: '20 voitures par km', en: '20 cars per km' },
        { fr: '40 voitures par km', en: '40 cars per km' },
      ],
      bonne: 1,
      essai: { densite: 20, p: 0.3 },
      consigne: { fr: 'Vérifie : garde 30 %, essaie 40, puis 10, et finis par 20 voitures par km. Change aussi la graine.', en: 'Check it: keep 30%, try 40, then 10, and finish with 20 cars per km. Change the seed too.' },
      explication: {
        fr: '20 voitures par km. Avec les trois graines, 18 à 20 % des voitures sont arrêtées en moyenne, et on voit des rangées de 6 à 15 voitures arrêtées. À 10 par km, aucune ne s’arrête dans ces trois essais. Pourtant, sans hasard, la formule laissait rouler librement jusqu’à 22 voitures par km. Regarde les points : les taches penchent vers la gauche quand le temps monte. Le bouchon recule, alors que chaque trajet va vers la droite. Essaie aussi 15 par km : cela dépend de la graine et de la probabilité.',
        en: '20 cars per km. With the three seeds, 18 to 20% of the cars are stopped on average, and rows of 6 to 15 stopped cars appear. At 10 per km, no car stops in these three runs. Yet without randomness, the formula allowed free driving up to 22 cars per km. Look at the dots: the patches lean to the left as time goes up. The jam moves backwards, while every path goes to the right. Try 15 per km too: it depends on the seed and on the probability.',
      },
    },
    calculer: (v, langue) => route(v['densite']!, v['p']!, v['graine']!, langue),
  },
};
export default definitions;
