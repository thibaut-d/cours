import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export type Point = [number, number];

/** Bac vitré de 2 m³ : coût en €, largeur x et longueur y en mètres ; hors du domaine, coût infini. */
export const cout = ([x, y]: Point) => (x > 0 && y > 0 ? 100 * x * y + 200 / x + 400 / y : Infinity);
/** Gradient, en €/m. */
export const gradient = ([x, y]: Point): Point => [100 * y - 200 / (x * x), 100 * x - 400 / (y * y)];
/** Hessienne [xx, xy, yy], en €/m². */
export const hessienne = ([x, y]: Point): [number, number, number] => [400 / x ** 3, 100, 800 / y ** 3];
/** Valeurs propres d’une matrice symétrique [a b ; b c], dans l’ordre croissant. */
export const propres = ([a, b, c]: [number, number, number]): Point => {
  const m = (a + c) / 2;
  const d = Math.hypot((a - c) / 2, b);
  return [m - d, m + d];
};
/** Pas fixe, en m²/€ : tous les points, départ compris. */
export function descendre(depart: Point, pas: number, tours: number): Point[] {
  const points = [depart];
  for (let i = 0; i < tours; i++) {
    const [x, y] = points[i]!;
    const [a, b] = gradient([x, y]);
    points.push([x - pas * a, y - pas * b]);
  }
  return points;
}
/** Retour en arrière avec la condition d’Armijo ; `essais` compte les coûts calculés pour choisir les pas. */
export function armijo(depart: Point, pas0 = 0.02, c = 0.1, tol = 0.1) {
  const points = [depart];
  const pas: number[] = [];
  let essais = 0;
  for (let i = 0; i < 1000; i++) {
    const [x, y] = points[i]!;
    const [a, b] = gradient([x, y]);
    const carre = a * a + b * b;
    if (Math.sqrt(carre) <= tol) break;
    let k = pas0;
    essais++;
    while (cout([x - k * a, y - k * b]) > cout([x, y]) - c * k * carre) {
      k /= 2;
      essais++;
    }
    pas.push(k);
    points.push([x - k * a, y - k * b]);
  }
  return { points, pas, essais };
}

/** Vallée modèle, sans unité : f = ½ (x² + κ y²). */
export const vallee = ([x, y]: Point, kappa: number) => (x * x + kappa * y * y) / 2;
export const TOURS = 40;
/** Bord du dessin en travers de la vallée. */
export const BORD = 6;
export const DEPARTS: Point[] = [[-8, 4], [-8, 0.1]];
export function glisser(pas: number, kappa: number, depart: Point, tours = TOURS): Point[] {
  const points = [depart];
  for (let i = 0; i < tours; i++) points.push([(1 - pas) * points[i]![0], (1 - pas * kappa) * points[i]![1]]);
  return points;
}

function essayer(pas: number, kappa: number, depart: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const points = glisser(pas, kappa, DEPARTS[depart]!);
  const fin = points.at(-1)!;
  const n = (v: number, c = 3) => (Math.abs(v) < 1000 ? nombre(v, langue, c) : `${fr ? 'plus de' : 'more than'} ${nombre(1000, langue, 0)}`);
  const y = (v: number) => (v <= -1000 ? `${fr ? 'moins de' : 'less than'} −${nombre(1000, langue, 0)}` : n(v));
  const facteur = 1 - pas * kappa;
  const reste = Math.hypot(...fin);
  const travers = facteur < -1
    ? fr ? 'En travers, l’écart y change de côté à chaque tour et grandit : la descente finit par s’éloigner sans limite, et le tracé sort du cadre.' : 'Across the valley, the offset y switches sides every round and grows: the descent ends up moving away without limit, and the path leaves the frame.'
    : facteur < 0
      ? fr ? 'En travers, l’écart y change de côté à chaque tour, mais il diminue.' : 'Across the valley, the offset y switches sides every round, but it shrinks.'
      : fr ? 'En travers, l’écart y diminue sans changer de côté.' : 'Across the valley, the offset y shrinks without switching sides.';
  const ellipse = (a: number) => Array.from({ length: 73 }, (_, i) => ({ x: a * Math.cos((i * Math.PI) / 36), y: (a / Math.sqrt(kappa)) * Math.sin((i * Math.PI) / 36) }));
  return {
    images: TOURS + 1,
    dessin: (i) => ({
      egal: true,
      x: { min: -10, max: 10, pas: 4, nom: fr ? 'x, le long de la vallée' : 'x, along the valley' },
      y: { min: -BORD, max: BORD, pas: 2, nom: fr ? 'y, en travers' : 'y, across' },
      series: [
        ...[8.5, 5.5, 2.5].map((a, k) => ({ nom: k ? '' : fr ? 'lignes de niveau' : 'level curves', genre: 'reference' as const, points: ellipse(a) })),
        { nom: fr ? 'point le plus bas' : 'lowest point', genre: 'points', points: [{ x: 0, y: 0 }] },
        { nom: fr ? 'descente' : 'descent', genre: 'calcul', points: points.slice(0, i + 1).map(([a, b]) => ({ x: a, y: b })) },
      ],
    }),
    instant: (i) => {
      const p = points[i]!;
      // Hors du cadre, il ne reste qu’une bande verticale, qui ferait croire à une arrivée.
      const dehors = Math.abs(p[1]) > BORD;
      return fr
        ? `Tour ${i} : x = ${n(p[0])} ; y = ${y(p[1])} ; altitude f : ${n(vallee(p, kappa))}.${dehors ? ' Ce point est hors du cadre.' : ''}`
        : `Round ${i}: x = ${n(p[0])}, y = ${y(p[1])}, altitude f: ${n(vallee(p, kappa))}.${dehors ? ' This point is outside the frame.' : ''}`;
    },
    bilan: fr
      ? `Dans ce modèle, après ${TOURS} tours, la distance au point le plus bas est ${reste < 0.001 ? 'inférieure à 0,001' : `de ${n(reste)}`} (au départ : ${n(Math.hypot(...DEPARTS[depart]!))}). ${travers}`
      : `In this model, after ${TOURS} rounds, the distance to the lowest point is ${reste < 0.001 ? 'below 0.001' : n(reste)} (at the start: ${n(Math.hypot(...DEPARTS[depart]!))}). ${travers}`,
  };
}

const definitions: Record<string, Definition> = {
  'pas-et-vallee': {
    titre: { fr: 'Que fait la descente ?', en: 'What does the descent do?' },
    reglages: {
      a: { nom: { fr: 'Pas α', en: 'Step α' }, choix: [0.02, 0.1, 0.18, 0.25].map((valeur) => ({ valeur, nom: { fr: nombre(valeur, 'fr', 2), en: nombre(valeur, 'en', 2) } })), defaut: 0.1 },
      k: {
        nom: { fr: 'Forme de la vallée', en: 'Shape of the valley' },
        choix: [
          { valeur: 1, nom: { fr: 'ronde (κ = 1)', en: 'round (κ = 1)' } },
          { valeur: 5, nom: { fr: 'allongée (κ = 5)', en: 'long (κ = 5)' } },
          { valeur: 10, nom: { fr: 'étroite (κ = 10)', en: 'narrow (κ = 10)' } },
        ],
        defaut: 1,
      },
      d: {
        nom: { fr: 'Départ', en: 'Start' },
        choix: [
          { valeur: 0, nom: { fr: 'sur le flanc, (−8 ; 4)', en: 'on the side, (−8, 4)' } },
          { valeur: 1, nom: { fr: 'presque au milieu, (−8 ; 0,1)', en: 'almost in the middle, (−8, 0.1)' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'La vallée est étroite. Tu pars presque au milieu, en (−8 ; 0,1) : en travers, le sol est presque plat. Le pas est 0,25. Que fait la descente ?',
        en: 'The valley is narrow. You start almost in the middle, at (−8, 0.1): across the valley, the ground is almost flat. The step is 0.25. What does the descent do?',
      },
      choix: [
        { fr: 'Elle glisse le long de la vallée jusqu’en bas', en: 'It slides along the valley to the bottom' },
        { fr: 'Elle zigzague, puis se calme', en: 'It zigzags, then settles' },
        { fr: 'Elle zigzague, puis finit par s’éloigner sans limite', en: 'It zigzags, then ends up moving away without limit' },
      ],
      bonne: 2,
      essai: { a: 0.25, k: 10, d: 1 },
      consigne: { fr: 'Vérifie : choisis le pas 0,25, la vallée étroite et le départ presque au milieu, puis va jusqu’à la fin.', en: 'Check it: choose step 0.25, the narrow valley and the start almost in the middle, then go to the end.' },
      explication: {
        fr: 'Lis y, l’écart en travers : 0,100, puis −0,150, puis 0,225. Il est multiplié par −1,5 à chaque tour. Jusqu’au tour 6, la descente se rapproche quand même du point le plus bas, car l’écart x diminue. Puis y l’emporte, et le tracé sort du cadre au tour 11. Partir plus près du milieu retarde l’éloignement, sans l’empêcher. Avec le même pas, la vallée ronde ne pose aucun problème.',
        en: 'Read y, the offset across the valley: 0.100, then −0.150, then 0.225. It is multiplied by −1.5 every round. Until round 6, the descent still gets closer to the lowest point, because the offset x shrinks. Then y wins, and the path leaves the frame at round 11. Starting closer to the middle delays the blow-up but does not prevent it. With the same step, the round valley causes no trouble.',
      },
    },
    calculer: (v, langue) => essayer(v['a']!, v['k']!, v['d']!, langue),
  },
};
export default definitions;
