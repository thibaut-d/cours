import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Une forme écrite comme en Python : (4, 3), et (4,) pour un seul axe. */
export const ecrire = (f: number[]) => `(${f.join(', ')}${f.length === 1 ? ',' : ''})`;

export const FORMES_A = [[4, 3], [3, 3], [4, 1], [4]];
export const FORMES_B = [[3], [4], [4, 1], [1, 3]];

export type Axe = { a: number; b: number; manqueA: boolean; manqueB: boolean; resultat: number | null };
/** Les axes des deux formes, comparés depuis la droite ; la comparaison s’arrête au premier désaccord. */
export function comparer(a: number[], b: number[]): { axes: Axe[]; resultat: number[] | null } {
  const axes: Axe[] = [];
  for (let k = 1; k <= Math.max(a.length, b.length); k++) {
    const [u, v] = [a.at(-k), b.at(-k)];
    const [x, y] = [u ?? 1, v ?? 1];
    const accord = x === y || x === 1 || y === 1;
    axes.push({ a: x, b: y, manqueA: u === undefined, manqueB: v === undefined, resultat: accord ? Math.max(x, y) : null });
    if (!accord) return { axes, resultat: null };
  }
  return { axes, resultat: axes.map((x) => x.resultat!).reverse() };
}

function formes(a: number[], b: number[], langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { axes, resultat } = comparer(a, b);
  const rangs = Math.max(a.length, b.length);
  const cases = (f: number[]) => Array.from({ length: rangs }, (_, j) => String(f[j - rangs + f.length] ?? '–'));
  const produit = (resultat ?? []).reduce((u, v) => u * v, 1);
  return {
    images: axes.length + 1,
    dessin: (i) => ({
      entetes: ['', ...Array.from({ length: rangs }, (_, j) => (fr ? `axe ${j}` : `axis ${j}`))],
      lignes: [
        [`A ${ecrire(a)}`, ...cases(a)],
        [`B ${ecrire(b)}`, ...cases(b)],
        [fr ? 'résultat' : 'result', ...Array.from({ length: rangs }, (_, j) => {
          const k = rangs - 1 - j; // rang depuis la droite
          if (k >= i) return '';
          return String(axes[k]!.resultat ?? (fr ? 'erreur' : 'error'));
        })],
      ],
      ...(i > 0 && { fort: 2 }),
    }),
    instant: (i) => {
      if (i === 0) return fr ? 'Les deux formes sont écrites l’une sous l’autre, calées à droite.' : 'The two shapes are written one under the other, lined up on the right.';
      const x = axes[i - 1]!;
      const debut = fr ? `Axe ${rangs - i} : ` : `Axis ${rangs - i}: `;
      if (x.manqueA || x.manqueB) {
        const qui = x.manqueA ? 'A' : 'B';
        return debut + (fr ? `${qui} n’a pas d’axe ici, NumPy compte 1. Résultat : ${x.resultat}.` : `${qui} has no axis here, so NumPy counts 1. Result: ${x.resultat}.`);
      }
      if (x.resultat === null) return debut + (fr ? `${x.a} et ${x.b} ne sont pas égaux, et aucun ne vaut 1. Erreur.` : `${x.a} and ${x.b} are not equal, and neither is 1. Error.`);
      if (x.a === x.b) return debut + (fr ? `${x.a} des deux côtés. Résultat : ${x.resultat}.` : `${x.a} on both sides. Result: ${x.resultat}.`);
      return debut + (fr ? `${x.a} et ${x.b}. Le 1 se répète. Résultat : ${x.resultat}.` : `${x.a} and ${x.b}. The 1 is repeated. Result: ${x.resultat}.`);
    },
    bilan: resultat
      ? fr
        ? `A − B marche : le résultat a la forme ${ecrire(resultat)}, soit ${produit} nombres.`
        : `A − B works: the result has shape ${ecrire(resultat)}, that is ${produit} numbers.`
      : fr
        ? `A − B échoue : ${ecrire(a)} et ${ecrire(b)} ne s’accordent pas.`
        : `A − B fails: ${ecrire(a)} and ${ecrire(b)} do not fit together.`,
  };
}

const DEPART = [20, 10.5, 7];
/** `maniere` : 0, tranche d’une liste ; 1, tranche d’un tableau ; 2, tranche d’un tableau, puis copie. */
export function ecriture(maniere: number, rang: number): { a: number[]; b: number[] } {
  // Une vue partage la mémoire de `a`, comme une tranche NumPy.
  const a = Float64Array.from(DEPART);
  const b = maniere === 1 ? a.subarray(0, 2) : a.slice(0, 2);
  b[rang] = 0;
  return { a: [...a], b: [...b] };
}

function tranche(maniere: number, rang: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const fin = ecriture(maniere, rang);
  const m = (v: number) => nombre(v, langue, 1);
  const prise = maniere === 2 ? 'b = a[0:2].copy()' : 'b = a[0:2]';
  const change = fin.a[rang] === 0;
  return {
    images: 3,
    dessin: (i) => ({
      entetes: ['', '[0]', '[1]', '[2]'],
      lignes: [
        ['a', ...(i === 2 ? fin.a : DEPART).map(m)],
        ['b', ...(i === 0 ? ['', ''] : (i === 2 ? fin.b : DEPART.slice(0, 2)).map(m)), ''],
      ],
      ...(i > 0 && { fort: i === 1 ? 1 : 0 }),
    }),
    instant: (i) => {
      if (i === 0) return fr ? `Départ : a est ${maniere ? 'un tableau NumPy' : 'une liste'} de trois températures, en °C.` : `Start: a is a ${maniere ? 'NumPy array' : 'list'} of three temperatures, in °C.`;
      if (i === 1) return fr ? `${prise} prend les deux premières valeurs.` : `${prise} takes the first two values.`;
      return fr ? `Après b[${rang}] = 0.0 : a[${rang}] vaut ${m(fin.a[rang]!)}.` : `After b[${rang}] = 0.0: a[${rang}] is ${m(fin.a[rang]!)}.`;
    },
    bilan: change
      ? fr
        ? `a a changé : a[${rang}] est passé de ${m(DEPART[rang]!)} à ${m(fin.a[rang]!)}.`
        : `a has changed: a[${rang}] went from ${m(DEPART[rang]!)} to ${m(fin.a[rang]!)}.`
      : fr
        ? `a n’a pas changé : a[${rang}] vaut toujours ${m(fin.a[rang]!)}.`
        : `a has not changed: a[${rang}] is still ${m(fin.a[rang]!)}.`,
  };
}

const options = (formes: number[][]) => formes.map((f, valeur) => ({ valeur, nom: { fr: ecrire(f), en: ecrire(f) } }));

const definitions: Record<string, Definition> = {
  'tranche-de-tableau': {
    titre: { fr: 'Écris dans une tranche', en: 'Write into a slice' },
    reglages: {
      maniere: {
        nom: { fr: 'Comment b est fabriqué', en: 'How b is made' },
        choix: [
          { valeur: 0, nom: { fr: 'liste, b = a[0:2]', en: 'list, b = a[0:2]' } },
          { valeur: 1, nom: { fr: 'tableau, b = a[0:2]', en: 'array, b = a[0:2]' } },
          { valeur: 2, nom: { fr: 'tableau, b = a[0:2].copy()', en: 'array, b = a[0:2].copy()' } },
        ],
        defaut: 0,
      },
      rang: {
        nom: { fr: 'Ligne exécutée ensuite', en: 'Line run next' },
        choix: [
          { valeur: 0, nom: { fr: 'b[0] = 0.0', en: 'b[0] = 0.0' } },
          { valeur: 1, nom: { fr: 'b[1] = 0.0', en: 'b[1] = 0.0' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'b prend les deux premières valeurs de a, puis on écrit b[0] = 0.0. Quand a est une liste, a[0] garde 20,0. Et quand a est un tableau NumPy ?',
        en: 'b takes the first two values of a, then we write b[0] = 0.0. When a is a list, a[0] keeps 20.0. What about when a is a NumPy array?',
      },
      choix: [
        { fr: 'a[0] garde 20,0', en: 'a[0] keeps 20.0' },
        { fr: 'a[0] devient 0,0', en: 'a[0] becomes 0.0' },
        { fr: 'Python affiche une erreur', en: 'Python displays an error' },
      ],
      bonne: 1,
      essai: { maniere: 1, rang: 0 },
      consigne: { fr: 'Vérifie : choisis « tableau, b = a[0:2] ».', en: 'Check it: choose “array, b = a[0:2]”.' },
      explication: {
        fr: 'a[0] passe de 20,0 à 0,0, sans aucun message. La tranche d’un tableau ne copie rien : b montre les cases de a. Essaie .copy() : a[0] garde alors 20,0.',
        en: 'a[0] goes from 20.0 to 0.0, with no message at all. Slicing an array copies nothing: b shows the boxes of a. Try .copy(): then a[0] keeps 20.0.',
      },
    },
    calculer: (v, langue) => tranche(v['maniere']!, v['rang']!, langue),
  },
  'accord-de-formes': {
    titre: { fr: 'Accorde deux formes', en: 'Fit two shapes together' },
    reglages: {
      a: { nom: { fr: 'Forme de A', en: 'Shape of A' }, choix: options(FORMES_A), defaut: 0 },
      b: { nom: { fr: 'Forme de B', en: 'Shape of B' }, choix: options(FORMES_B), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'A contient 4 instants et 3 capteurs. Lui retirer 3 valeurs, une par capteur, marche. Et lui retirer 4 valeurs, une par instant, rangées dans B de forme (4,) ?',
        en: 'A holds 4 instants and 3 sensors. Subtracting 3 values from it, one per sensor, works. What about subtracting 4 values, one per instant, kept in B of shape (4,)?',
      },
      choix: [
        { fr: 'Chaque ligne perd sa valeur', en: 'Each row loses its own value' },
        { fr: 'NumPy affiche une erreur', en: 'NumPy displays an error' },
        { fr: 'Le résultat a la forme (4, 4)', en: 'The result has shape (4, 4)' },
      ],
      bonne: 1,
      essai: { a: 0, b: 1 },
      consigne: { fr: 'Vérifie : garde A en (4, 3) et choisis (4,) pour B.', en: 'Check it: keep A as (4, 3) and choose (4,) for B.' },
      explication: {
        fr: 'NumPy cale les formes à droite. Il compare donc 3 et 4, pas 4 et 4 : ni égaux, ni 1, c’est une erreur. Essaie B de forme (4, 1) : le résultat a la forme (4, 3).',
        en: 'NumPy lines the shapes up on the right. So it compares 3 and 4, not 4 and 4: not equal, and neither is 1, so it is an error. Try B with shape (4, 1): the result has shape (4, 3).',
      },
    },
    calculer: (v, langue) => formes(FORMES_A[v['a']!]!, FORMES_B[v['b']!]!, langue),
  },
};
export default definitions;
