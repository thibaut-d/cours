import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

type Courbe = { fr: string; en: string; f: (t: number) => number; exact: number };
/** Puissance du radiateur (W) selon l’heure t, de 0 à 10 h, et énergie exacte (Wh). */
export const COURBES: Record<number, Courbe> = {
  1: { fr: 'douce', en: 'smooth', f: (t) => 600 * Math.exp(-t / 10), exact: 6000 * (1 - Math.exp(-1)) },
  2: { fr: 'allumage à 3 h 20', en: 'switched on at 3 h 20', f: (t) => (t >= 10 / 3 ? 600 : 0), exact: 4000 },
};
const METHODES: Record<number, { fr: string; en: string }> = {
  1: { fr: 'rectangles au milieu', en: 'midpoint rectangles' },
  2: { fr: 'trapèzes', en: 'trapezoids' },
  3: { fr: 'Simpson', en: 'Simpson' },
};
export const MORCEAUX = [2, 4, 8, 16, 32];

/** Aire sous f, de a à b, avec n intervalles égaux (n pair pour Simpson). */
export function aire(f: (t: number) => number, a: number, b: number, n: number, methode: number): number {
  const h = (b - a) / n;
  let somme = 0;
  if (methode === 1) {
    for (let i = 0; i < n; i++) somme += f(a + (i + 0.5) * h);
    return somme * h;
  }
  for (let i = 0; i <= n; i++) {
    const bout = i === 0 || i === n;
    const poids = methode === 2 ? (bout ? 1 / 2 : 1) : (bout ? 1 : i % 2 ? 4 : 2) / 3;
    somme += poids * f(a + i * h);
  }
  return somme * h;
}

/** Écart avec l’énergie exacte (Wh), sans son signe. */
export const erreur = (courbe: number, n: number, methode: number) => {
  const { f, exact } = COURBES[courbe]!;
  return Math.abs(aire(f, 0, 10, n, methode) - exact);
};
const trois = (v: number, langue: Langue) => v.toLocaleString(langue, { minimumSignificantDigits: 3, maximumSignificantDigits: 3 });

function calculer(courbe: number, n: number, methode: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { f, exact } = COURBES[courbe]!;
  const total = aire(f, 0, 10, n, methode);
  const e = erreur(courbe, n, methode);
  const avant = n > 2 ? erreur(courbe, n / 2, methode) : undefined;
  const nom = METHODES[methode]![langue];
  const wh = (v: number) => nombre(v, langue, 2);
  const debut = fr
    ? `Énergie calculée : ${wh(total)} Wh. Énergie exacte : ${wh(exact)} Wh. Erreur avec n = ${n} : ${trois(e, langue)} Wh.`
    : `Calculated energy: ${wh(total)} Wh. Exact energy: ${wh(exact)} Wh. Error with n = ${n}: ${trois(e, langue)} Wh.`;
  const suite = avant === undefined
    ? ''
    : fr
      ? ` Avec n = ${n / 2}, elle était de ${trois(avant, langue)} Wh : elle a été divisée par ${nombre(avant / e, langue, 1)}.`
      : ` With n = ${n / 2}, it was ${trois(avant, langue)} Wh: it has been divided by ${nombre(avant / e, langue, 1)}.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1, max: 100, pas: 1, log: true, nom: fr ? 'nombre d’intervalles n' : 'number of intervals n' },
      y: { min: 1e-5, max: 1e4, pas: 3, log: true, nom: fr ? 'erreur (Wh)' : 'error (Wh)' },
      series: [{ nom, genre: 'calcul', points: MORCEAUX.filter((k) => k <= n).map((k) => ({ x: k, y: erreur(courbe, k, methode) })) }],
    }),
    instant: () =>
      fr
        ? `Puissance : ${COURBES[courbe]!.fr}. Méthode : ${nom}. ${n} intervalles de ${trois(10 / n, langue)} h, de 0 à 10 h.`
        : `Power: ${COURBES[courbe]!.en}. Method: ${nom}. ${n} intervals of ${trois(10 / n, langue)} h, from 0 to 10 h.`,
    bilan: debut + suite,
  };
}

const liste = (o: Record<number, { fr: string; en: string }>) => Object.entries(o).map(([k, { fr, en }]) => ({ valeur: Number(k), nom: { fr, en } }));
const definitions: Record<string, Definition> = {
  'aire-et-nombre-d-intervalles': {
    titre: { fr: 'Double le nombre d’intervalles', en: 'Double the number of intervals' },
    reglages: {
      n: { nom: { fr: 'Nombre d’intervalles n', en: 'Number of intervals n' }, choix: choix(MORCEAUX, ''), defaut: 4 },
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: liste(METHODES), defaut: 2 },
      courbe: { nom: { fr: 'Puissance', en: 'Power' }, choix: liste(COURBES), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'La puissance est douce. Avec Simpson, on passe de 4 à 8 intervalles. Par combien l’erreur est-elle divisée, environ ?',
        en: 'The power is smooth. With Simpson, we go from 4 to 8 intervals. By roughly what factor is the error divided?',
      },
      choix: [
        { fr: 'Par 4, comme les trapèzes', en: 'By 4, like the trapezoids' },
        { fr: 'Par 8', en: 'By 8' },
        { fr: 'Par 16', en: 'By 16' },
      ],
      bonne: 2,
      essai: { n: 8, methode: 3, courbe: 1 },
      consigne: { fr: 'Vérifie : garde la puissance douce, choisis Simpson et 8 intervalles.', en: 'Check it: keep the smooth power, choose Simpson and 8 intervals.' },
      explication: {
        fr: 'L’erreur passe de 0,0817 à 0,00513 Wh : elle est divisée par 15,9. Une parabole laisse pourtant attendre moins. La carte suivante dit pourquoi. Essaie maintenant la puissance qui s’allume à 3 h 20.',
        en: 'The error goes from 0.0817 to 0.00513 Wh: it is divided by 15.9. Yet a parabola would lead you to expect less. The next card says why. Now try the power that is switched on at 3 h 20.',
      },
    },
    calculer: (v, langue) => calculer(v['courbe']!, v['n']!, v['methode']!, langue),
  },
};
export default definitions;
