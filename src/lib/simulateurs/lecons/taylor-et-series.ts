import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Polynôme de Taylor de sin en 0, de degré n (impair) : x − x³/3! + x⁵/5! − … */
export function polySinus(n: number, x: number): number {
  let [terme, somme] = [x, x];
  for (let k = 3; k <= n; k += 2) {
    terme *= (-x * x) / (k * (k - 1));
    somme += terme;
  }
  return somme;
}
/** Polynôme de Taylor de ln(1 + x) en 0, de degré n : x − x²/2 + x³/3 − … */
export function polyLog(n: number, x: number): number {
  let [puissance, somme] = [-1, 0];
  for (let k = 1; k <= n; k++) {
    puissance *= -x;
    somme += puissance / k;
  }
  return somme;
}

const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Deux chiffres significatifs ; puissance de dix pour une valeur très petite. */
export function court(v: number, langue: Langue): string {
  if (v >= 1e-4 || v === 0) return v.toLocaleString(langue, { maximumSignificantDigits: 2 });
  const [m, e] = v.toExponential(1).split('e-') as [string, string];
  return `${nombre(Number(m), langue)} × 10⁻${[...e].map((c) => EXPOSANTS[Number(c)]).join('')}`;
}
const points = (f: (x: number) => number, a: number, b: number) => Array.from({ length: 121 }, (_, i) => a + ((b - a) * i) / 120).map((x) => ({ x, y: f(x) }));

function sinus(n: number, x: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [exact, approche] = [Math.sin(x), polySinus(n, x)];
  const e = (u: number) => Math.abs(polySinus(n, u) - Math.sin(u));
  const n4 = (v: number) => nombre(v, langue, 4);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 7, pas: 1, nom: 'x (rad)' },
      y: { min: -3, max: 3, pas: 1, nom: 'y' },
      series: [
        { nom: 'sin x', genre: 'reference', points: points(Math.sin, 0, 7) },
        { nom: fr ? `polynôme de degré ${n}` : `polynomial of degree ${n}`, genre: 'calcul', points: points((u) => polySinus(n, u), 0, 7) },
        { nom: fr ? 'erreur au point x' : 'error at the point x', genre: 'fleches', points: [{ x, y: exact }, { x, y: approche }] },
      ],
    }),
    instant: () =>
      fr
        ? `Degré ${n}, x = ${x} rad. Polynôme : ${n4(approche)}. sin x : ${n4(exact)}.`
        : `Degree ${n}, x = ${x} rad. Polynomial: ${n4(approche)}. sin x: ${n4(exact)}.`,
    bilan:
      (fr ? `Erreur : ${court(e(x), langue)}.` : `Error: ${court(e(x), langue)}.`) +
      (x === 1
        ? ''
        : fr
          ? ` En x = 1 rad, avec le même degré, elle vaut ${court(e(1), langue)} : environ ${court(e(x) / e(1), langue)} fois moins.`
          : ` At x = 1 rad, with the same degree, it is ${court(e(1), langue)}: about ${court(e(x) / e(1), langue)} times smaller.`),
  };
}

function logarithme(n: number, x: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [exact, approche] = [Math.log(1 + x), polyLog(n, x)];
  const n3 = (v: number) => nombre(v, langue, 3);
  return {
    images: 1,
    dessin: () => ({
      x: { min: -1, max: 2, pas: 0.5, nom: 'x' },
      y: { min: -3, max: 3, pas: 1, nom: 'y' },
      series: [
        { nom: 'ln(1 + x)', genre: 'reference', points: points((u) => Math.log(1 + u), -0.96, 2) },
        { nom: fr ? `polynôme de degré ${n}` : `polynomial of degree ${n}`, genre: 'calcul', points: points((u) => polyLog(n, u), -1, 2) },
        { nom: fr ? 'erreur au point x' : 'error at the point x', genre: 'fleches', points: [{ x, y: exact }, { x, y: approche }] },
      ],
    }),
    instant: () =>
      fr
        ? `Degré ${n}, x = ${nombre(x, langue)}. Polynôme : ${n3(approche)}. ln(1 + x) : ${n3(exact)}.`
        : `Degree ${n}, x = ${nombre(x, langue)}. Polynomial: ${n3(approche)}. ln(1 + x): ${n3(exact)}.`,
    bilan: fr
      ? `Erreur : ${court(Math.abs(approche - exact), langue)}. Taille du dernier terme ajouté : ${court(x ** n / n, langue)}.`
      : `Error: ${court(Math.abs(approche - exact), langue)}. Size of the last term added: ${court(x ** n / n, langue)}.`,
  };
}

const definitions: Record<string, Definition> = {
  'taylor-sinus': {
    titre: { fr: 'Éloigne-toi du point de départ', en: 'Move away from the starting point' },
    reglages: {
      n: { nom: { fr: 'Degré du polynôme', en: 'Degree of the polynomial' }, choix: choix([1, 3, 5, 7, 9], ''), defaut: 3 },
      x: { nom: { fr: 'Point x', en: 'Point x' }, choix: choix([1, 2, 3, 4, 6], 'rad'), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec le degré 3, l’erreur en x = 1 rad vaut 0,0081. En x = 2 rad, deux fois plus loin, elle est environ…',
        en: 'With degree 3, the error at x = 1 rad is 0.0081. At x = 2 rad, twice as far, it is about…',
      },
      choix: [
        { fr: '2 fois plus grande', en: '2 times larger' },
        { fr: '8 fois plus grande', en: '8 times larger' },
        { fr: '30 fois plus grande', en: '30 times larger' },
      ],
      bonne: 2,
      essai: { n: 3, x: 2 },
      consigne: { fr: 'Vérifie : garde le degré 3 et choisis x = 2 rad.', en: 'Check it: keep degree 3 and choose x = 2 rad.' },
      explication: {
        fr: 'L’erreur passe de 0,0081 à 0,24. L’approximation est très bonne près de 0, puis elle décroche vite. Monte le degré : le décrochage recule, mais il est encore plus brusque.',
        en: 'The error goes from 0.0081 to 0.24. The approximation is very good near 0, then it breaks away quickly. Raise the degree: it breaks away farther out, but even more abruptly.',
      },
    },
    calculer: (v, langue) => sinus(v['n']!, v['x']!, langue),
  },
  'taylor-logarithme': {
    titre: { fr: 'Ajoute des termes, encore et encore', en: 'Add more and more terms' },
    reglages: {
      n: { nom: { fr: 'Degré du polynôme', en: 'Degree of the polynomial' }, choix: choix([1, 5, 10, 20, 40], ''), defaut: 5 },
      x: { nom: { fr: 'Point x', en: 'Point x' }, choix: choix([0.5, 1, 1.5], '', 1), defaut: 1.5 },
    },
    prediction: {
      question: {
        fr: 'En x = 1,5, le polynôme de degré 5 se trompe de 0,84. Avec le degré 20, l’erreur sera…',
        en: 'At x = 1.5, the polynomial of degree 5 is off by 0.84. With degree 20, the error will be…',
      },
      choix: [
        { fr: 'Bien plus petite', en: 'Much smaller' },
        { fr: 'À peu près la même', en: 'About the same' },
        { fr: 'Bien plus grande', en: 'Much larger' },
      ],
      bonne: 2,
      essai: { n: 20, x: 1.5 },
      consigne: { fr: 'Vérifie : garde x = 1,5 et choisis le degré 20.', en: 'Check it: keep x = 1.5 and choose degree 20.' },
      explication: {
        fr: 'L’erreur passe de 0,84 à 98 : le dernier terme ajouté vaut déjà 170. Refais l’essai en x = 0,5. Là, chaque terme est plus petit que la moitié du précédent, et l’erreur tombe à 1,5 × 10⁻⁸.',
        en: 'The error goes from 0.84 to 98: the last term added is already 170. Try again at x = 0.5. There, each term is less than half the one before, and the error drops to 1.5 × 10⁻⁸.',
      },
    },
    calculer: (v, langue) => logarithme(v['n']!, v['x']!, langue),
  },
};
export default definitions;
