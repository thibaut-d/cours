import type { Langue } from '../../libelles.ts';
import type { Definition, Resultat } from '../types.ts';

// f(x) = sin x, dérivée en a = 1. Les textes ne viennent que du modèle, le même sur toutes les machines ;
// les points calculés, eux, portent les vrais arrondis du navigateur.
const F = Math.sin(1);
const PENTE = Math.cos(1);
type Precision = { eps: number; arrondir: (x: number) => number };
export const PRECISIONS: Record<number, Precision> = {
  1: { eps: 2 ** -23, arrondir: Math.fround },
  2: { eps: 2 ** -52, arrondir: (x) => x },
};

/** Erreur de troncature, premier terme : |f″|/2 · h (avant, 1) ou |f‴|/6 · h² (centrée, 2). */
export const troncature = (methode: number, h: number) => (methode === 1 ? (F / 2) * h : (PENTE / 6) * h * h);
/** Plafond de l’erreur d’arrondi, si chaque valeur de f est arrondie au plus proche : ε·|f|/h ou ε·|f|/(2h). */
export const arrondi = (methode: number, precision: number, h: number) => (PRECISIONS[precision]!.eps * F) / (methode * h);
export const modele = (methode: number, precision: number, h: number) => troncature(methode, h) + arrondi(methode, precision, h);
/** Pas où le modèle est au plus bas. */
export const pasOptimal = (methode: number, precision: number) => {
  const { eps } = PRECISIONS[precision]!;
  return methode === 1 ? Math.sqrt(2 * eps) : Math.cbrt((1.5 * eps * F) / PENTE);
};
/** Erreur vraiment calculée, chaque opération dans la précision choisie. */
export function erreurCalculee(methode: number, precision: number, h: number): number {
  const { arrondir: a } = PRECISIONS[precision]!;
  const f = (x: number) => a(Math.sin(a(x)));
  const d = methode === 1 ? a(a(f(1 + h) - f(1)) / h) : a(a(f(1 + h) - f(1 - h)) / (2 * h));
  return Math.abs(d - PENTE);
}

/** Pas si petit que les points utilisés sont arrondis à a = 1 : la pente calculée est 0, sur toutes les machines. */
export function pasEfface(methode: number, precision: number, h: number): boolean {
  const { arrondir: a } = PRECISIONS[precision]!;
  return a(1 + h) === 1 && (methode === 1 || a(1 - h) === 1);
}

const HAUTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const puissance = (e: number) => `10${e < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((c) => HAUTS[Number(c)]).join('')}`;
/** Un seul chiffre : le modèle ne mérite pas mieux. */
export function court(v: number): string {
  const [m, e] = v.toExponential(0).split('e');
  return m === '1' ? puissance(Number(e)) : `${m} × ${puissance(Number(e))}`;
}

function deuxErreurs(methode: number, precision: number, exposant: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const h = 10 ** exposant;
  const [t, r] = [troncature(methode, h), arrondi(methode, precision, h)];
  const optimum = pasOptimal(methode, precision);
  const pas = Array.from({ length: 65 }, (_, i) => 10 ** (-16 + i / 4));
  // Jusqu’à 2⁻⁵³ dans les deux précisions : en float32, on voit le palier où la pente calculée est 0.
  const calcules = Array.from({ length: 53 }, (_, k) => 2 ** -(k + 1)).map((x) => ({ x, y: erreurCalculee(methode, precision, x) }));
  const domine = t > 3 * r ? (fr ? 'la troncature domine' : 'truncation dominates') : r > 3 * t ? (fr ? 'l’arrondi domine' : 'rounding dominates') : fr ? 'les deux comptent' : 'both matter';
  const points = methode === 1 ? (fr ? '1 + h est arrondi' : '1 + h is rounded') : fr ? '1 + h et 1 − h sont arrondis' : '1 + h and 1 − h are rounded';
  const nombres = precision === 1 ? 'float32' : 'float64';
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1e-16, max: 1, pas: 4, nom: fr ? 'pas h' : 'step h', log: true },
      y: { min: 1e-14, max: 100, pas: 4, nom: fr ? 'erreur E' : 'error E', log: true },
      series: [
        { nom: fr ? 'calculé par ta machine' : 'calculated by your machine', genre: 'points', points: calcules.filter((p) => p.y > 0) },
        { nom: fr ? 'modèle : troncature + arrondi maximal' : 'model: truncation + largest rounding', genre: 'second', points: pas.map((x) => ({ x, y: modele(methode, precision, x) })) },
        { nom: fr ? 'ton pas h' : 'your step h', genre: 'reference', points: [{ x: h, y: 1e-14 }, { x: h, y: 100 }] },
      ],
    }),
    instant: () => {
      const pas = puissance(exposant);
      if (pasEfface(methode, precision, h))
        return fr
          ? `À h = ${pas} : en ${nombres}, ${points} à 1. La pente calculée est 0, l’erreur 0,54 : tous les chiffres sont perdus.`
          : `At h = ${pas}: in ${nombres}, ${points} to 1. The calculated slope is 0, the error 0.54: every digit is lost.`;
      return fr
        ? `À h = ${pas} : troncature ${court(t)}, arrondi au plus ${court(r)}. Dans le modèle, ${domine}.`
        : `At h = ${pas}: truncation ${court(t)}, rounding at most ${court(r)}. In the model, ${domine}.`;
    },
    bilan: fr
      ? `Creux du modèle : h ≈ ${court(optimum)}, avec une erreur d’environ ${court(modele(methode, precision, optimum))}.`
      : `Lowest point of the model: h ≈ ${court(optimum)}, with an error of about ${court(modele(methode, precision, optimum))}.`,
  };
}

const definitions: Record<string, Definition> = {
  'pas-optimal': {
    titre: { fr: 'Cherche le pas où l’erreur est la plus petite', en: 'Find the step with the smallest error' },
    reglages: {
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: [{ valeur: 1, nom: { fr: 'avant', en: 'forward' } }, { valeur: 2, nom: { fr: 'centrée', en: 'centred' } }], defaut: 1 },
      precision: { nom: { fr: 'Nombres', en: 'Numbers' }, choix: [{ valeur: 1, nom: { fr: 'float32', en: 'float32' } }, { valeur: 2, nom: { fr: 'float64', en: 'float64' } }], defaut: 2 },
      exposant: { nom: { fr: 'Pas h', en: 'Step h' }, choix: [-1, -3, -5, -8, -11].map((valeur) => ({ valeur, nom: { fr: puissance(valeur), en: puissance(valeur) } })), defaut: -8 },
    },
    prediction: {
      question: {
        fr: 'En float64, la différence avant est la plus juste vers h = 10⁻⁸. Avec la différence centrée, plus précise, où sera le creux de la courbe ?',
        en: 'In float64, the forward difference is most accurate near h = 10⁻⁸. With the centred difference, which is more accurate, where will the lowest point be?',
      },
      choix: [
        { fr: 'Vers 10⁻¹¹ : un pas plus petit', en: 'Near 10⁻¹¹: a smaller step' },
        { fr: 'Vers 10⁻⁸ : le même pas', en: 'Near 10⁻⁸: the same step' },
        { fr: 'Vers 10⁻⁵ : un pas plus grand', en: 'Near 10⁻⁵: a larger step' },
      ],
      bonne: 2,
      essai: { methode: 2, precision: 2, exposant: -5 },
      consigne: { fr: 'Vérifie : garde float64, choisis « centrée » et h = 10⁻⁵.', en: 'Check it: keep float64, choose “centred” and h = 10⁻⁵.' },
      explication: {
        fr: 'Le creux est vers h ≈ 8 × 10⁻⁶ : un pas plus grand, et pourtant une erreur plus petite. La troncature de la formule centrée baisse si vite qu’on peut s’arrêter plus tôt, avant que l’arrondi ne grandisse. Passe maintenant en float32 : le creux se déplace vers la droite et remonte.',
        en: 'The lowest point is near h ≈ 8 × 10⁻⁶: a larger step, and yet a smaller error. The truncation of the centred formula falls so fast that you can stop earlier, before rounding grows. Now switch to float32: the lowest point moves to the right and up.',
      },
    },
    calculer: (v, langue) => deuxErreurs(v['methode']!, v['precision']!, v['exposant']!, langue),
  },
};
export default definitions;
