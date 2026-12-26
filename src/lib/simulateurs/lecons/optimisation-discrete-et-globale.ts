import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Relief inventé : altitude en mètres de 61 places. Trois creux : départ (18 m), étroit (0 m), large (12 m). */
const POINTS: [number, number][] = [[0, 40], [7, 18], [14, 36], [18, 0], [22, 36], [30, 14], [52, 12], [60, 40]];
export const RELIEF = Array.from({ length: 61 }, (_, x) => {
  const k = Math.max(1, POINTS.findIndex(([a]) => a >= x));
  const [[a, u], [b, v]] = [POINTS[k - 1]!, POINTS[k]!];
  const h = u + ((v - u) * (x - a)) / (b - a);
  // Arrondi au pair à égalité, comme NumPy.
  return Math.abs(h - Math.floor(h) - 0.5) < 1e-9 ? 2 * Math.round(h / 2) : Math.round(h);
});
/** Du creux de départ (places 0 à 13), de l’étroit (14 à 22), du large (23 à 60) : numéro du creux et fond. */
export const creux = (x: number) => (x < 14 ? 0 : x < 23 ? 1 : 2);
export const FONDS = [7, 18, 50];
export const DEPART = 7;
export const BUDGET = 100_000;
const IMAGES = 42;

/** Générateur à graine (mulberry32) : le même calcul donne toujours la même suite, dans [0 ; 1[. */
function generateur(graine: number) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Places des marcheurs au fil des essais ; la dernière image les pose au fond de leur creux. */
export function marcher(T: number, N: number, graine = 2026): number[][] {
  const g = generateur(graine);
  const accepte = (de: number, vers: number) => {
    const h = RELIEF[vers];
    if (h === undefined) return 0;
    const d = h - RELIEF[de]!;
    return d <= 0 ? 1 : T ? Math.exp(-d / T) : 0;
  };
  const chances = RELIEF.map((_, x) => [accepte(x, x - 1), accepte(x, x + 1)] as const);
  const places = Array<number>(N).fill(DEPART);
  const images = [[...places]];
  const essais = BUDGET / N;
  let fait = 0;
  for (let i = 1; i < IMAGES - 1; i++) {
    const but = Math.round((essais * i) / (IMAGES - 2));
    for (let m = 0; m < N; m++) {
      let x = places[m]!;
      for (let e = fait; e < but; e++) {
        // Un seul tirage : sa moitié choisit le côté, le reste décide.
        const u = 2 * g();
        const droite = u >= 1;
        if ((droite ? u - 1 : u) < chances[x]![droite ? 1 : 0]) x += droite ? 1 : -1;
      }
      places[m] = x;
    }
    fait = but;
    images.push([...places]);
  }
  images.push(places.map((x) => FONDS[creux(x)]!));
  return images;
}
export const compter = (places: number[]) => places.reduce((c, x) => ((c[creux(x)]! += 1), c), [0, 0, 0]);

function chercher(T: number, N: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number) => nombre(v, langue, 0);
  const suite = marcher(T, N);
  const essais = BUDGET / N;
  const [parPoint, pas] = [N === 200 ? 10 : 1, 2];
  const fin = compter(suite.at(-1)!);
  const noms = fr ? ['creux de départ', 'creux étroit', 'creux large'] : ['starting dip', 'narrow dip', 'wide dip'];
  const phrase = (c: number[]) =>
    N === 1
      ? fr ? `Le marcheur est dans le ${noms[c.indexOf(1)]}.` : `The walker is in the ${noms[c.indexOf(1)]}.`
      : fr ? `Creux de départ : ${c[0]} ; étroit : ${c[1]} ; large : ${c[2]}.` : `Starting dip: ${c[0]}; narrow: ${c[1]}; wide: ${c[2]}.`;
  const grand = Math.max(...fin);
  const premiers = fin.flatMap((v, k) => (v === grand ? [k] : []));
  const tete = fr
    ? `À T = ${T} m, ${N === 1 ? '1 marcheur a fait' : `${N} marcheurs ont fait chacun`} ${n(essais)} essais, puis ${N === 1 ? 'il est descendu' : 'ils sont descendus'} au fond de ${N === 1 ? 'son' : 'leur'} creux.`
    : `At T = ${T} m, ${N === 1 ? '1 walker made' : `${N} walkers each made`} ${n(essais)} tries, then went down to the bottom of ${N === 1 ? 'its' : 'their'} dip.`;
  const tous = grand === N;
  const milieu = N === 1 ? phrase(fin)
    : premiers.length > 1 ? `${phrase(fin)} ${fr ? 'Égalité en tête.' : 'A tie for first place.'}`
    : fr ? `${phrase(fin)} ${tous ? 'Tous sont' : 'Le groupe le plus nombreux est'} dans le ${noms[premiers[0]!]}.`
    : `${phrase(fin)} ${tous ? 'They are all' : 'The largest group is'} in the ${noms[premiers[0]!]}.`;
  const bas = fr ? 'Le point le plus bas est au fond du creux étroit, à 0 m.' : 'The lowest point is at the bottom of the narrow dip, at 0 m.';
  return {
    images: IMAGES,
    dessin: (i) => {
      const vus = new Map<number, number>();
      for (const x of suite[i]!) vus.set(x, (vus.get(x) ?? 0) + 1);
      const points = [...vus].flatMap(([x, c]) => Array.from({ length: Math.ceil(c / parPoint) }, (_, k) => ({ x, y: RELIEF[x]! + 1 + pas * k })));
      return {
        x: { min: 0, max: 60, pas: 10, nom: fr ? 'place' : 'position' },
        y: { min: 0, max: 60, pas: 10, nom: fr ? 'altitude (m)' : 'height (m)' },
        series: [
          { nom: fr ? 'relief' : 'landscape', genre: 'second', points: RELIEF.map((y, x) => ({ x, y })) },
          { nom: parPoint > 1 ? (fr ? 'marcheurs empilés, 10 au plus par point' : 'stacked walkers, up to 10 per dot') : N === 1 ? (fr ? 'marcheur' : 'walker') : fr ? 'marcheurs, empilés' : 'walkers, stacked', genre: 'points', points },
        ],
      };
    },
    instant: (i) => {
      if (i === IMAGES - 1) return `${fr ? 'Descente finale.' : 'Final descent.'} ${phrase(fin)}`;
      const e = Math.round((essais * i) / (IMAGES - 2));
      return `${fr ? `Après ${n(e)} essai${e < 2 ? '' : 's'}${N === 1 ? '' : ' chacun'}.` : `After ${n(e)} tries${N === 1 ? '' : ' each'}.`} ${phrase(compter(suite[i]!))}`;
    },
    bilan: `${tete} ${milieu} ${bas}`,
  };
}

const definitions: Record<string, Definition> = {
  'puits-atteint': {
    titre: { fr: 'Dans quel creux la recherche s’arrête-t-elle ?', en: 'In which dip does the search stop?' },
    reglages: {
      T: { nom: { fr: 'Température', en: 'Temperature' }, choix: [0, 1, 4, 40].map((valeur) => ({ valeur, nom: { fr: `${valeur} m`, en: `${valeur} m` } })), defaut: 4 },
      N: { nom: { fr: 'Marcheurs (100 000 essais en tout)', en: 'Walkers (100,000 tries in all)' }, choix: [1, 20, 200].map((valeur) => ({ valeur, nom: { fr: `${valeur}`, en: `${valeur}` } })), defaut: 20 },
    },
    prediction: {
      question: {
        fr: 'Vingt marcheurs partent du creux de gauche. À T = 4 m, la plupart finissent dans le creux étroit, le plus bas. On chauffe dix fois plus, à 40 m. Où finissent la plupart ?',
        en: 'Twenty walkers start in the dip on the left. At T = 4 m, most of them end in the narrow dip, the lowest one. We make it ten times hotter, 40 m. Where do most of them end?',
      },
      choix: [
        { fr: 'Encore dans le creux étroit, et plus vite', en: 'Still in the narrow dip, and sooner' },
        { fr: 'Dans le creux large, à droite', en: 'In the wide dip, on the right' },
        { fr: 'Dans le creux de départ', en: 'In the starting dip' },
      ],
      bonne: 1,
      essai: { T: 40, N: 20 },
      consigne: { fr: 'Regarde d’abord 4 m. Puis choisis 40 m, garde 20 marcheurs, et va jusqu’à la descente finale.', en: 'Look at 4 m first. Then choose 40 m, keep 20 walkers, and go on to the final descent.' },
      explication: {
        fr: 'À 4 m, 17 marcheurs sur 20 finissent dans le creux étroit. À 40 m, ils ne sont plus que 4, et 11 finissent dans le creux large. Très chaud, presque toutes les montées sont acceptées : le marcheur erre partout, et le creux qui a le plus de places l’emporte, même s’il n’est pas le plus bas. Il faut aussi du temps : avec 200 marcheurs, chacun n’a que 500 essais, et à 4 m, 158 sont encore dans le creux de départ.',
        en: 'At 4 m, 17 walkers out of 20 end in the narrow dip. At 40 m, only 4 do, and 11 end in the wide dip. When it is very hot, almost every climb is accepted: the walker wanders everywhere, and the dip with the most positions wins, even though it is not the lowest. It also takes time: with 200 walkers, each has only 500 tries, and at 4 m, 158 are still in the starting dip.',
      },
    },
    calculer: (v, langue) => chercher(v['T']!, v['N']!, langue),
  },
};
export default definitions;
