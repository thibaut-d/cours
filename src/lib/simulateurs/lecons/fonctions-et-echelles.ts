import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

type Loi = { fr: string; en: string; f: (x: number) => number; max: number; pas: number };
/** Les lois sont tracées de x = 1 à x = 10 ; `max` et `pas` règlent l’axe y ordinaire. */
export const LOIS: Record<number, Loi> = {
  1: { fr: '1000 − 90x', en: '1000 − 90x', f: (x) => 1000 - 90 * x, max: 1000, pas: 200 },
  2: { fr: 'x²', en: 'x²', f: (x) => x ** 2, max: 100, pas: 20 },
  3: { fr: 'x³', en: 'x³', f: (x) => x ** 3, max: 1000, pas: 200 },
  4: { fr: '2ˣ', en: '2ˣ', f: (x) => 2 ** x, max: 1200, pas: 200 },
  5: { fr: '1000 × 0,5ˣ', en: '1000 × 0.5ˣ', f: (x) => 1000 * 0.5 ** x, max: 600, pas: 100 },
};
/** 0 : ordinaire ; 1 : semi-log (y seul) ; 2 : log-log. */
const ECHELLES = [
  { fr: 'ordinaire', en: 'ordinary' },
  { fr: 'semi-log', en: 'semi-log' },
  { fr: 'log-log', en: 'log-log' },
];

/** Plus grand écart vertical entre la courbe et la droite qui joint ses deux bouts, en part de la hauteur du graphique. */
export function ecartDroite(loi: number, echelle: number): number {
  const { f, max } = LOIS[loi]!;
  const u = (x: number) => (echelle === 2 ? Math.log10(x) : (x - 1) / 9);
  const v = (x: number) => (echelle ? Math.log10(f(x)) / 3 : f(x) / max);
  let ecart = 0;
  for (let i = 0; i <= 900; i++) {
    const x = 1 + i / 100;
    ecart = Math.max(ecart, Math.abs(v(x) - v(1) - (v(10) - v(1)) * u(x)));
  }
  return ecart;
}

const court = (v: number, langue: Langue) => v.toLocaleString(langue, { maximumSignificantDigits: 4 });

function droite(loi: number, echelle: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const l = LOIS[loi]!;
  const nom = `y = ${l[langue]}`;
  const graphique = ECHELLES[echelle]![langue];
  const ecart = ecartDroite(loi, echelle) * 100;
  const point = (x: number) => ({ x, y: l.f(x) });
  return {
    images: 1,
    dessin: () => ({
      x: echelle === 2 ? { min: 1, max: 10, pas: 1, nom: 'x', log: true } : { min: 0, max: 10, pas: 2, nom: 'x' },
      y: echelle ? { min: 1, max: 1000, pas: 1, nom: 'y', log: true } : { min: 0, max: l.max, pas: l.pas, nom: 'y' },
      series: [
        { nom: fr ? 'droite entre les deux bouts' : 'straight line between the ends', genre: 'reference', points: [point(1), point(10)] },
        { nom, genre: 'calcul', points: Array.from({ length: 91 }, (_, i) => point(1 + i / 10)) },
      ],
    }),
    instant: () =>
      fr
        ? `${nom}, graphique ${graphique}. De x = 1 à x = 10, y passe de ${court(l.f(1), langue)} à ${court(l.f(10), langue)}.`
        : `${nom}, ${graphique} graph. From x = 1 to x = 10, y goes from ${court(l.f(1), langue)} to ${court(l.f(10), langue)}.`,
    bilan:
      ecart < 0.05
        ? fr ? 'C’est une droite : écart de 0 %.' : 'It is a straight line: gap of 0%.'
        : fr
          ? `C’est une courbe : elle s’écarte de la droite, au plus, de ${nombre(ecart, langue, 0)} % de la hauteur du graphique.`
          : `It is a curve: it leaves the straight line by up to ${nombre(ecart, langue, 0)}% of the height of the graph.`,
  };
}

/** Erreur E (m) d’une méthode d’ordre p, pour un pas de temps dt (s). */
export const erreur = (k: number, p: number, dt: number) => k * dt ** p;

function ordre(p: number, k: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const ligne = (c: number) => [0.01, 0.1, 1].map((x) => ({ x, y: erreur(c, p, x) }));
  const facteur = court(erreur(k, p, 0.1) / erreur(k, p, 0.01), langue);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0.01, max: 1, pas: 1, nom: 'Δt (s)', log: true },
      y: { min: 1e-6, max: 100, pas: 1, nom: fr ? 'erreur E (m)' : 'error E (m)', log: true },
      series: [
        { nom: fr ? 'repère : k = 1' : 'reference: k = 1', genre: 'reference', points: ligne(1) },
        { nom: `k = ${k}`, genre: 'calcul', points: ligne(k) },
      ],
    }),
    instant: () =>
      fr
        ? `À Δt = 0,1 s, E = ${court(erreur(k, p, 0.1), langue)} m. À Δt = 1 s, E = ${court(erreur(k, p, 1), langue)} m.`
        : `At Δt = 0.1 s, E = ${court(erreur(k, p, 0.1), langue)} m. At Δt = 1 s, E = ${court(erreur(k, p, 1), langue)} m.`,
    bilan: fr
      ? `Quand Δt est multiplié par 10, E est multipliée par ${facteur} : la pente vaut ${p}.`
      : `When Δt is multiplied by 10, E is multiplied by ${facteur}: the slope is ${p}.`,
  };
}

const definitions: Record<string, Definition> = {
  'courbe-ou-droite': {
    titre: { fr: 'Cherche le graphique qui donne une droite', en: 'Find the graph that gives a straight line' },
    reglages: {
      loi: { nom: { fr: 'Loi', en: 'Law' }, choix: Object.entries(LOIS).map(([k, l]) => ({ valeur: Number(k), nom: { fr: l.fr, en: l.en } })), defaut: 3 },
      echelle: { nom: { fr: 'Graphique', en: 'Graph' }, choix: ECHELLES.map((nom, valeur) => ({ valeur, nom })), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Sur un graphique ordinaire, y = x³ est une courbe. Sur quel graphique devient-elle une droite ?',
        en: 'On an ordinary graph, y = x³ is a curve. On which graph does it become a straight line?',
      },
      choix: [
        { fr: 'Semi-log : seul y avance par × 10', en: 'Semi-log: only y moves by × 10' },
        { fr: 'Log-log : x et y avancent par × 10', en: 'Log-log: x and y both move by × 10' },
        { fr: 'Sur aucun des deux', en: 'On neither of them' },
      ],
      bonne: 1,
      essai: { loi: 3, echelle: 2 },
      consigne: { fr: 'Vérifie : garde x³ et choisis le graphique log-log.', en: 'Check it: keep x³ and choose the log-log graph.' },
      explication: {
        fr: 'En log-log, l’écart avec la droite est de 0 %. En semi-log, il reste 27 %. Essaie maintenant 2ˣ : c’est l’inverse, la droite apparaît en semi-log.',
        en: 'On log-log, the gap with the straight line is 0%. On semi-log, 27% remains. Now try 2ˣ: it is the other way round, the straight line appears on semi-log.',
      },
    },
    calculer: (v, langue) => droite(v['loi']!, v['echelle']!, langue),
  },
  'pente-et-constante': {
    titre: { fr: 'Déplace la droite, ou penche-la', en: 'Move the line, or tilt it' },
    reglages: {
      p: { nom: { fr: 'Exposant p', en: 'Exponent p' }, choix: choix([1, 2, 3], ''), defaut: 2 },
      k: { nom: { fr: 'Constante k', en: 'Constant k' }, choix: choix([1, 10, 100], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Voici E = k × Δtᵖ en log-log, avec p = 2. Si k passe de 1 à 10, que fait la droite ?',
        en: 'Here is E = k × Δtᵖ on a log-log graph, with p = 2. If k goes from 1 to 10, what does the line do?',
      },
      choix: [
        { fr: 'Elle devient dix fois plus raide', en: 'It becomes ten times steeper' },
        { fr: 'Elle monte, sans changer de pente', en: 'It moves up, with the same slope' },
        { fr: 'Elle se courbe', en: 'It bends' },
      ],
      bonne: 1,
      essai: { p: 2, k: 10 },
      consigne: { fr: 'Vérifie : garde p = 2 et règle k sur 10.', en: 'Check it: keep p = 2 and set k to 10.' },
      explication: {
        fr: 'Toute la droite monte d’un cran de l’axe, et la pente vaut toujours 2. Seul l’exposant p change la pente : essaie p = 3.',
        en: 'The whole line moves up one mark on the axis, and the slope is still 2. Only the exponent p changes the slope: try p = 3.',
      },
    },
    calculer: (v, langue) => ordre(v['p']!, v['k']!, langue),
  },
};
export default definitions;
