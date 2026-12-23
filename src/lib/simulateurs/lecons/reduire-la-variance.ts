import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/** Inverse de la répartition normale centrée réduite (Wichura, algorithme AS 241). */
export function inverseNormale(p: number): number {
  const q = p - 0.5;
  const poly = (c: number[], r: number) => c.reduceRight((s, v) => s * r + v, 0);
  if (Math.abs(q) <= 0.425) {
    const r = 0.180625 - q * q;
    return (q * poly([3.387132872796366608, 133.14166789178437745, 1971.5909503065514427, 13731.693765509461125, 45921.953931549871457, 67265.770927008700853, 33430.575583588128105, 2509.0809287301226727], r)) /
      poly([1, 42.313330701600911252, 687.1870074920579083, 5394.1960214247511077, 21213.794301586595867, 39307.89580009271061, 28729.085735721942674, 5226.495278852545925], r);
  }
  const r = Math.sqrt(-Math.log(q < 0 ? p : 1 - p));
  const v = r <= 5
    ? poly([1.42343711074968357734, 4.6303378461565452959, 5.7694972214606914055, 3.64784832476320460504, 1.27045825245236838258, 0.24178072517745061177, 0.0227238449892691845833, 7.7454501427834140764e-4], r - 1.6) /
      poly([1, 2.05319162663775882187, 1.6763848301838038494, 0.68976733498510000455, 0.14810397642748007459, 0.0151986665636164571966, 5.475938084995344946e-4, 1.05075007164441684324e-9], r - 1.6)
    : poly([6.6579046435011037772, 5.4637849111641143699, 1.7848265399172913358, 0.29656057182850489123, 0.026532189526576123093, 0.0012426609473880784386, 2.71155556874348757815e-5, 2.01033439929228813265e-7], r - 5) /
      poly([1, 0.59983220655588793769, 0.13692988092273580531, 0.0148753612908506148525, 7.868691311456132591e-4, 1.8463183175100546818e-5, 1.4215117583164458887e-7, 2.04426310338993978564e-15], r - 5);
  return q < 0 ? -v : v;
}

/** Capacité de la pièce, en Wh/K (1,44 MJ/K). */
const C = 400;
const DEHORS = Array.from({ length: 24 }, (_, t) => 4 * Math.cos((Math.PI * (t - 15)) / 12));
/** Facture de janvier (€), heure par heure, sur une journée type répétée 30 fois ; le premier jour sert de mise en route. */
export function detaille(G: number, Td: number, Q: number, consigne = 20): number {
  let [T, E] = [consigne, 0];
  for (let t = 0; t < 48; t++) {
    const h = t % 24;
    const libre = T + ((h >= 10 && h < 16 ? 4 * Q : 0) - G * (T - Td - DEHORS[h]!)) / C;
    if (libre < consigne) {
      if (t >= 24) E += C * (consigne - libre);
      T = consigne;
    } else T = libre;
  }
  return (E * 30 * 0.2) / 1000;
}
/** Modèle simple du mois (€) : une formule, sans plancher, de moyenne exacte 57,60 €. */
export const simple = (G: number, Td: number, Q: number) => 0.144 * (G * (20 - Td) - Q);
/** Mi-saison : chaleur à fournir en un jour (kWh), avec son signe ; la pompe chauffe ou refroidit. */
export const signee = (G: number, Td: number, Q: number) => 0.024 * (G * (20 - Td) - Q);

type Probleme = { Td: number; s: number; sortie: (G: number, Td: number, Q: number) => number; controle: (G: number, Td: number, Q: number) => number; centre: number };
export const PROBLEMES: Record<number, Probleme> = {
  1: { Td: 5, s: 1.5, sortie: detaille, controle: simple, centre: 57.6 },
  2: { Td: 15, s: 4, sortie: (G, Td, Q) => Math.abs(signee(G, Td, Q)), controle: signee, centre: 0 },
};
/** Trois nombres entre 0 et 1 deviennent les pertes G, la température dehors et la chaleur gratuite. */
export const entrees = (u: number[], p: Probleme): [number, number, number] => [40 + 4 * inverseNormale(u[0]!), p.Td + p.s * inverseNormale(u[1]!), 100 + 200 * u[2]!];

/** Suite de Sobol en dimension 3, en entiers de 32 bits (nombres directeurs de Joe et Kuo). */
const DIRECTIONS = [[1], [1], [1, 3]].map((m0, j) => {
  const m = [...m0];
  const degre = [0, 1, 2][j]!;
  for (let i = m.length; i < 32; i++) {
    if (j === 0) m.push(1);
    else if (j === 1) m.push((2 * m[i - 1]!) ^ m[i - 1]!);
    else m.push((2 * m[i - 1]!) ^ (4 * m[i - degre]!) ^ m[i - degre]!);
  }
  return m.map((v, i) => (v << (31 - i)) >>> 0);
});
export const sobol = (n: number, directions = DIRECTIONS): number[][] =>
  Array.from({ length: n }, (_, k) => {
    const gray = k ^ (k >>> 1);
    return directions.map((v) => v.reduce((s, d, i) => ((gray >>> i) & 1 ? (s ^ d) >>> 0 : s), 0));
  });

/** Somme modulo 2 des chiffres binaires d’un entier. */
function parite(x: number): number {
  let y = x;
  for (const k of [16, 8, 4, 2, 1]) y ^= y >>> k;
  return y & 1;
}
/** Première moitié du brouillage : chaque chiffre reçoit, au hasard, une partie des chiffres placés avant lui (matrice triangulaire). */
const brouiller = (n: number, h: () => number): number[][] =>
  DIRECTIONS.map((v) => {
    const lignes = Array.from({ length: 32 }, (_, i) => {
      const chiffre = (1 << (31 - i)) >>> 0;
      const avant = i === 0 ? 0 : (0xffffffff << (32 - i)) >>> 0;
      return (((Math.floor(h() * 2 ** 32) & avant) >>> 0) | chiffre) >>> 0;
    });
    return v.slice(0, Math.ceil(Math.log2(n)) + 1).map((x) => lignes.reduce((s, l, i) => (parite(x & l) ? (s | (1 << (31 - i))) >>> 0 : s), 0));
  });

export const [HASARD, OPPOSES, CONTROLE, LATIN, SOBOL] = [1, 2, 3, 4, 5] as const;
export const ESSAIS = 60;
/** Une série de n points de [0 ; 1[³ selon la technique. */
function points(technique: number, n: number, h: () => number): number[][] {
  const un = () => [h(), h(), h()];
  // Le générateur peut donner 0 : l’inverse normale serait infinie.
  const sur = (u: number) => Math.min(Math.max(u, 1e-10), 1 - 1e-10);
  if (technique === OPPOSES) return Array.from({ length: n / 2 }, un).flatMap((u) => [u.map(sur), u.map((v) => sur(1 - v))]);
  if (technique === LATIN) {
    const colonnes = [0, 1, 2].map(() => {
      const rangs = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(h() * (i + 1));
        [rangs[i], rangs[j]] = [rangs[j]!, rangs[i]!];
      }
      return rangs.map((r) => sur((r + h()) / n));
    });
    return Array.from({ length: n }, (_, i) => colonnes.map((c) => c[i]!));
  }
  if (technique === SOBOL) {
    // Seconde moitié : un même décalage binaire pour tous les points de la série.
    const v = brouiller(n, h);
    const d = un().map((v) => Math.floor(v * 2 ** 32) >>> 0);
    return sobol(n, v).map((x) => x.map((e, j) => sur((((e ^ d[j]!) >>> 0) + 0.5) / 2 ** 32)));
  }
  return Array.from({ length: n }, () => un().map(sur));
}
/** Estimations répétées de la moyenne, chacune avec n calculs. La graine n’est pas choisie d’après le résultat. */
export function estimations(probleme: number, technique: number, n: number, essais = ESSAIS): number[] {
  const p = PROBLEMES[probleme]!;
  const h = generateur(2026 + 1000 * technique + n);
  return Array.from({ length: essais }, () => {
    const x = points(technique, n, h).map((u) => entrees(u, p));
    const y = x.map((e) => p.sortie(...e));
    const my = y.reduce((a, b) => a + b, 0) / n;
    if (technique !== CONTROLE) return my;
    const m = x.map((e) => p.controle(...e));
    const mm = m.reduce((a, b) => a + b, 0) / n;
    const b = m.reduce((s, v, i) => s + (v - mm) * (y[i]! - my), 0) / m.reduce((s, v) => s + (v - mm) ** 2, 0);
    return my - b * (mm - p.centre);
  });
}
export function bande(l: number[]) {
  const moyenne = l.reduce((a, b) => a + b, 0) / l.length;
  return { moyenne, ecart: Math.sqrt(l.reduce((a, b) => a + (b - moyenne) ** 2, 0) / (l.length - 1)) };
}

const NOMS: Record<number, Record<Langue, string>> = {
  1: { fr: 'hasard simple', en: 'plain random draws' },
  2: { fr: 'tirages opposés', en: 'opposite draws' },
  3: { fr: 'variable de contrôle', en: 'control variate' },
  4: { fr: 'hypercube latin', en: 'Latin hypercube' },
  5: { fr: 'Sobol brouillé', en: 'scrambled Sobol’' },
};

function comparer(probleme: number, technique: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr', janvier = probleme === 1;
  const l = estimations(probleme, technique, n), a = bande(l), b = bande(estimations(probleme, HASARD, n));
  const f = (v: number, c: number) => nombre(v, langue, c);
  const unite = (v: number) => (janvier ? (fr ? `${f(v, 2)} €` : `€${f(v, 2)}`) : `${f(v, 2)} kWh`);
  const bords = (z: { moyenne: number; ecart: number }) => [z.moyenne - 1.96 * z.ecart, z.moyenne + 1.96 * z.ecart] as const;
  const [bas, haut] = bords(a);
  const fin = ESSAIS + 1;
  const series: Serie[] = [
    { nom: fr ? 'bande de la technique choisie' : 'band of the chosen technique', genre: 'aire', points: [{ x: 0, y: bas }, { x: fin, y: bas }, { x: fin, y: haut }, { x: 0, y: haut }] },
    { nom: fr ? 'bande du hasard simple' : 'band of plain random draws', genre: 'reference', points: bords(b).slice(0, 1).flatMap((y) => [{ x: 0, y }, { x: fin, y }]) },
    { nom: '', genre: 'reference', points: bords(b).slice(1).flatMap((y) => [{ x: 0, y }, { x: fin, y }]) },
    { nom: fr ? 'un essai' : 'one run', genre: 'points', points: l.map((y, i) => ({ x: i + 1, y })) },
  ];
  const nom = NOMS[technique]![langue], quoi = janvier ? (fr ? 'Janvier' : 'January') : fr ? 'Mi-saison' : 'Mid-season';
  const largeur = (z: { ecart: number }) => unite(2 * 1.96 * z.ecart);
  const compare = technique === HASARD ? '' : fr ? ` Hasard simple, même budget : ${largeur(b)}.` : ` Plain random draws, same budget: ${largeur(b)}.`;
  const texte = fr
    ? `${quoi}, ${nom}, ${f(n, 0)} calculs par essai. Largeur de la bande : ${largeur(a)}.${compare}`
    : `${quoi}, ${nom}, ${f(n, 0)} calculations per run. Width of the band: ${largeur(a)}.${compare}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: fin, pas: 20, nom: fr ? 'numéro de l’essai' : 'run number' },
      y: janvier ? { min: 50, max: 75, pas: 5, nom: fr ? 'facture moyenne estimée (€)' : 'estimated mean bill (€)' } : { min: 0, max: 7, pas: 1, nom: fr ? 'énergie moyenne estimée (kWh)' : 'estimated mean energy (kWh)' },
      series,
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'bande-etroite': {
    titre: { fr: 'Trouve la bande la plus étroite', en: 'Find the narrowest band' },
    reglages: {
      probleme: { nom: { fr: 'Problème', en: 'Problem' }, choix: [{ valeur: 1, nom: { fr: 'facture de janvier', en: 'January bill' } }, { valeur: 2, nom: { fr: 'jour de mi-saison', en: 'mid-season day' } }], defaut: 1 },
      technique: { nom: { fr: 'Technique', en: 'Technique' }, choix: [1, 2, 3, 4, 5].map((valeur) => ({ valeur, nom: NOMS[valeur]! })), defaut: 1 },
      n: { nom: { fr: 'Budget : calculs par essai', en: 'Budget: calculations per run' }, choix: choix([16, 64, 256], ''), defaut: 64 },
    },
    prediction: {
      question: {
        fr: 'Passe au jour de mi-saison, avec 64 calculs par essai. L’énergie forme un U selon la température dehors. Laquelle de ces trois techniques donne la bande la plus étroite ?',
        en: 'Switch to the mid-season day, with 64 calculations per run. The energy forms a U as the temperature outside changes. Which of these three techniques gives the narrowest band?',
      },
      choix: [
        { fr: 'Les tirages opposés', en: 'Opposite draws' },
        { fr: 'La variable de contrôle', en: 'The control variate' },
        { fr: 'L’hypercube latin', en: 'The Latin hypercube' },
      ],
      bonne: 2,
      essai: { probleme: 2, technique: LATIN, n: 64 },
      consigne: { fr: 'Vérifie : garde la mi-saison et 64 calculs, essaie les trois techniques, et finis par l’hypercube latin.', en: 'Check it: keep mid-season and 64 calculations, try the three techniques, and finish with the Latin hypercube.' },
      explication: {
        fr: 'L’hypercube latin : 0,62 kWh de large, contre 1,44 pour la variable de contrôle et 1,60 pour les tirages opposés. Le hasard simple faisait 1,05 dans ces 60 essais. En mi-saison, la formule simple ne suit plus l’énergie : elle ne peut presque rien corriger, et la pente b, estimée sur les mêmes calculs, ajoute même un peu d’erreur. Si elle paraît bien pire que le hasard simple, c’est surtout par chance : avec 60 essais, une largeur se trompe souvent de 10 %, parfois de 20. Avec 2 000 essais, les deux bandes sont presque égales. L’hypercube, lui, n’a pas besoin d’une droite : il étale les 64 températures, et le U est bien couvert. Reviens en janvier : là, les trois battent nettement le hasard.',
        en: 'The Latin hypercube: 0.62 kWh wide, against 1.44 for the control variate and 1.60 for opposite draws. Plain random draws gave 1.05 in these 60 runs. In mid-season, the simple formula no longer follows the energy: it can correct almost nothing, and the slope b, estimated on the same calculations, even adds a little error. If it looks much worse than plain draws, that is mostly chance: with 60 runs, a width is often wrong by 10%, sometimes by 20%. With 2,000 runs, the two bands are almost equal. The hypercube does not need a straight line: it spreads out the 64 temperatures, and the U is well covered. Go back to January: there, all three clearly beat plain draws.',
      },
    },
    calculer: (v, langue) => comparer(v['probleme']!, v['technique']!, v['n']!, langue),
  },
};
export default definitions;
