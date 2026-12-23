import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const TAILLES = [10, 100, 1000, 10_000];
/** Comparaisons pour essayer toutes les paires de n valeurs. */
export const paires = (n: number) => (n * (n - 1)) / 2;
/** Opérations pour trier, puis comparer les voisins : k · n · log₂ n (k est supposé). */
export const tri = (n: number, k: number) => k * n * Math.log2(n);
/** Taille où les deux coûts sont égaux, au-delà de n = 4 ; par dichotomie. */
export function croisement(k: number): number {
  let [a, b] = [4, 1e5];
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (paires(m) < tri(m, k)) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

const entier = (v: number, langue: Langue) => nombre(v, langue, 0);

function comparer(n: number, k: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [a, b] = [paires(n), tri(n, k)];
  // Les courbes partent de la taille choisie : ce qui se passe avant reste à prédire.
  const courbe = (f: (n: number) => number) => Array.from({ length: 61 }, (_, i) => 10 ** (1 + i / 20)).filter((x) => x > 0.99 * n).map((x) => ({ x, y: f(x) }));
  const [nomA, nomB] = fr ? ['toutes les paires', 'trier d’abord'] : ['all pairs', 'sort first'];
  const petit = a < b ? nomA : nomB;
  const rapport = nombre(Math.max(a, b) / Math.min(a, b), langue, 1);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 10, max: 10_000, pas: 1, nom: fr ? 'nombre de valeurs n' : 'number of values n', log: true },
      y: { min: 10, max: 1e8, pas: 1, nom: fr ? 'opérations' : 'operations', log: true },
      series: [
        { nom: nomA, genre: 'second', points: courbe(paires) },
        { nom: nomB, genre: 'reference', points: courbe((x) => tri(x, k)) },
        { nom: fr ? 'taille choisie' : 'chosen size', genre: 'points', points: [{ x: n, y: a }, { x: n, y: b }] },
      ],
    }),
    instant: () =>
      fr
        ? `Pour n = ${entier(n, langue)}, toutes les paires : ${entier(a, langue)} opérations. Trier d’abord : ${entier(b, langue)} environ.`
        : `For n = ${entier(n, langue)}, all pairs: ${entier(a, langue)} operations. Sort first: about ${entier(b, langue)}.`,
    bilan: fr ? `Le moins d’opérations : ${petit} (${rapport} fois moins).` : `Fewest operations: ${petit} (${rapport} times fewer).`,
  };
}

type Loi = { fr: string; en: string; f: (n: number) => number };
export const LOIS: Record<number, Loi> = {
  1: { fr: 'n × log₂ n', en: 'n × log₂ n', f: (n) => n * Math.log2(n) },
  2: { fr: '1 000 × n + n²', en: '1,000 × n + n²', f: (n) => 1000 * n + n * n },
  3: { fr: 'n²', en: 'n²', f: (n) => n * n },
};
const PLAGES = [1, 2, 3, 4, 5];
const dix = (e: number, langue: Langue) => ['', '10', '100', langue === 'fr' ? '1 000' : '1,000', '10⁴', '10⁵', '10⁶'][e]!;
/** Pente log-log entre n = 10ᵉ et n = 10ᵉ⁺¹. */
export const pente = (loi: number, e: number) => Math.log10(LOIS[loi]!.f(10 ** (e + 1)) / LOIS[loi]!.f(10 ** e));

function mesurer(loi: number, e: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { f, [langue]: nom } = LOIS[loi]!;
  // La courbe part de la première taille mesurée : ce qui se passe avant reste à prédire.
  const points = Array.from({ length: 51 }, (_, i) => 10 ** (1 + i / 10)).filter((x) => x > 0.99 * 10 ** e).map((x) => ({ x, y: f(x) }));
  const bouts = [10 ** e, 10 ** (e + 1)].map((x) => ({ x, y: f(x) }));
  const facteur = nombre(bouts[1]!.y / bouts[0]!.y, langue, 1);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 10, max: 1e6, pas: 1, nom: 'n', log: true },
      y: { min: 10, max: 1e13, pas: 2, nom: fr ? 'coût (opérations)' : 'cost (operations)', log: true },
      series: [
        { nom: fr ? `coût = ${nom}` : `cost = ${nom}`, genre: 'second', points },
        { nom: fr ? 'les deux mesures' : 'the two measurements', genre: 'calcul', points: bouts },
      ],
    }),
    instant: () =>
      fr
        ? `De n = ${dix(e, langue)} à n = ${dix(e + 1, langue)}, le coût est multiplié par ${facteur}.`
        : `From n = ${dix(e, langue)} to n = ${dix(e + 1, langue)}, the cost is multiplied by ${facteur}.`,
    bilan: fr ? `Pente mesurée : ${nombre(pente(loi, e), langue, 2)}.` : `Measured slope: ${nombre(pente(loi, e), langue, 2)}.`,
  };
}

const definitions: Record<string, Definition> = {
  'moins-d-operations': {
    titre: { fr: 'Trouve la méthode qui demande le moins d’opérations', en: 'Find the method that takes the fewest operations' },
    reglages: {
      n: { nom: { fr: 'Nombre de valeurs n', en: 'Number of values n' }, choix: choix(TAILLES, ''), defaut: 1000 },
      k: { nom: { fr: 'Opérations par étape du tri, k', en: 'Operations per sorting step, k' }, choix: choix([1, 5, 20], ''), defaut: 20 },
    },
    prediction: {
      question: {
        fr: 'Avec k = 20 et 1 000 valeurs, trier d’abord gagne. Et avec 100 valeurs ?',
        en: 'With k = 20 and 1,000 values, sorting first wins. What about 100 values?',
      },
      choix: [
        { fr: 'Trier d’abord gagne encore', en: 'Sorting first still wins' },
        { fr: 'Comparer toutes les paires gagne', en: 'Comparing all pairs wins' },
        { fr: 'Les deux se valent', en: 'They are about equal' },
      ],
      bonne: 1,
      essai: { n: 100, k: 20 },
      consigne: { fr: 'Vérifie : garde k = 20 et choisis n = 100.', en: 'Check it: keep k = 20 and choose n = 100.' },
      explication: {
        fr: 'Pour 100 valeurs, toutes les paires demandent 4 950 opérations, contre 13 288 environ pour trier d’abord. Les deux courbes se croisent entre 100 et 1 000. Essaie k = 1 : trier d’abord gagne déjà à n = 10.',
        en: 'For 100 values, all pairs take 4,950 operations, against about 13,288 for sorting first. The two curves cross between 100 and 1,000. Try k = 1: sorting first already wins at n = 10.',
      },
    },
    calculer: (v, langue) => comparer(v['n']!, v['k']!, langue),
  },
  'pente-mesuree': {
    titre: { fr: 'Mesure la pente au bon endroit', en: 'Measure the slope in the right place' },
    reglages: {
      loi: { nom: { fr: 'Coût', en: 'Cost' }, choix: Object.entries(LOIS).map(([k, l]) => ({ valeur: Number(k), nom: { fr: l.fr, en: l.en } })), defaut: 2 },
      e: {
        nom: { fr: 'Mesures', en: 'Measurements' },
        choix: PLAGES.map((valeur) => ({ valeur, nom: { fr: `de ${dix(valeur, 'fr')} à ${dix(valeur + 1, 'fr')}`, en: `${dix(valeur, 'en')} to ${dix(valeur + 1, 'en')}` } })),
        defaut: 5,
      },
    },
    prediction: {
      question: {
        fr: 'Un coût vaut 1 000 × n + n². Entre n = 10⁵ et 10⁶, la pente est proche de 2. Que mesures-tu entre n = 10 et 100 ?',
        en: 'A cost is 1,000 × n + n². Between n = 10⁵ and 10⁶, the slope is close to 2. What do you measure between n = 10 and 100?',
      },
      choix: [
        { fr: 'Une pente proche de 1', en: 'A slope close to 1' },
        { fr: 'Une pente proche de 1,5', en: 'A slope close to 1.5' },
        { fr: 'Une pente proche de 2', en: 'A slope close to 2' },
      ],
      bonne: 0,
      essai: { loi: 2, e: 1 },
      consigne: { fr: 'Vérifie : garde ce coût et mesure de 10 à 100.', en: 'Check it: keep this cost and measure from 10 to 100.' },
      explication: {
        fr: 'La pente mesurée est 1,04. Pour un petit n, 1 000 × n pèse bien plus que n². De 10⁵ à 10⁶, c’est l’inverse : la pente vaut 2,00 une fois arrondie.',
        en: 'The measured slope is 1.04. For small n, 1,000 × n weighs far more than n². From 10⁵ to 10⁶, it is the other way round: the slope is 2.00 once rounded.',
      },
    },
    calculer: (v, langue) => mesurer(v['loi']!, v['e']!, langue),
  },
};
export default definitions;
