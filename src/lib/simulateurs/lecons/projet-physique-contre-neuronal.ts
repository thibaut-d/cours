import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

const FFT = 2.5 * 24 * Math.log2(24);
/** Opérations d’un appel. + − × ÷ comptent 1 ; tanh, exponentielle et racine, 10. */
export const appel = {
  explicite: (cases: number, pas: number, jours: number) => pas * jours * (11 * (cases + 1) + 10),
  implicite: (cases: number, pas: number, jours: number) => pas * jours * (76 * (cases + 1) + 10),
  reduit: (k: number, m: number, pas: number) => {
    const tour = 2 * k * k * m + 5 * k * m + 17 * m + (2 / 3) * k ** 3 + 4 * k * k + 3 * k;
    return 3 * pas * (2 * tour + 14 * m + 4 * k * m + 2 * k * k + 7 * k + 10);
  },
  noyau: (n: number) => 53 * n + 724 + 2 * FFT,
  fno: (w: number, couches: number) => 96 * w + couches * (2 * w * FFT + 112 * w * w + 288 * w),
};
/** Préparation : données et tous les réglages essayés, contrôle sur 200 journées compris, en opérations (relevé Python). */
export const PREPARATION = { solveur: 4.5e9, reduit: 5.6e8, noyau: 3.07e8, fno: 9e11 };
/** Préparation du solveur avec ses douze essais du protocole seulement, sans les 278 réglages essayés d’avance. */
export const DOUZE = 1.88e8;
type Nom = keyof typeof PREPARATION;
const { explicite, implicite, reduit, noyau, fno } = appel;
/** Pour chaque cible (°C) : opérations par appel du réglage retenu ; absent si aucun des douze ne tient. */
export const CIBLES: { cible: number; appels: Partial<Record<Nom, number>>; reglage: [number, number] }[] = [
  { cible: 1, appels: { solveur: explicite(2, 48, 2), reduit: reduit(2, 3, 24), noyau: noyau(400), fno: fno(4, 2) }, reglage: [2, 48] },
  { cible: 0.5, appels: { solveur: explicite(3, 96, 2), reduit: reduit(3, 4, 24), fno: fno(4, 2) }, reglage: [3, 96] },
  { cible: 0.2, appels: { solveur: implicite(4, 48, 2), reduit: reduit(4, 6, 48), fno: fno(8, 2) }, reglage: [4, 48] },
  { cible: 0.1, appels: { solveur: implicite(8, 48, 3), reduit: reduit(4, 6, 48) }, reglage: [8, 48] },
  { cible: 0.05, appels: { solveur: implicite(8, 96, 3), reduit: reduit(6, 8, 96) }, reglage: [8, 96] },
];
export const JOURNEES = [100, 1e4, 1e6, 1e9];
/** Coût total de chaque méthode qui tient la cible, de la moins chère à la plus chère. */
export const classer = (i: number, n: number) =>
  (Object.entries(CIBLES[i]!.appels) as [Nom, number][]).map(([nom, a]) => ({ nom, total: PREPARATION[nom] + n * a })).sort((a, b) => a.total - b.total);

/** Face côté pièce, heure par heure, pour une journée : 28 °C en moyenne, onde de 10 °C, puis de 2 °C sur 12 h. Calculée en Python. */
export const COURBES: { vrai: number[]; solveur: number[][]; reduit: number[][]; noyau: number[]; fno: number[] } = {
  vrai: [25.33, 25.62, 26.06, 26.85, 27.97, 28.46, 28.35, 27.84, 27.26, 26.86, 26.58, 26.34, 26.11, 25.85, 25.51, 25.1, 24.72, 24.53, 24.5, 24.57, 24.68, 24.81, 24.95, 25.12],
  solveur: [
    [25.37, 25.63, 26.02, 26.65, 27.77, 28.6, 28.58, 28.08, 27.44, 26.99, 26.68, 26.41, 26.13, 25.85, 25.51, 25.09, 24.62, 24.36, 24.36, 24.47, 24.6, 24.75, 24.92, 25.14],
    [25.34, 25.63, 26.03, 26.72, 27.92, 28.53, 28.47, 27.96, 27.35, 26.93, 26.63, 26.37, 26.12, 25.85, 25.52, 25.09, 24.67, 24.45, 24.44, 24.52, 24.65, 24.78, 24.94, 25.12],
    [25.36, 25.66, 26.08, 26.78, 27.9, 28.44, 28.34, 27.84, 27.28, 26.87, 26.58, 26.34, 26.1, 25.83, 25.5, 25.1, 24.72, 24.52, 24.5, 24.57, 24.69, 24.82, 24.97, 25.15],
    [25.34, 25.63, 26.06, 26.81, 27.95, 28.45, 28.35, 27.84, 27.27, 26.86, 26.58, 26.34, 26.11, 25.84, 25.51, 25.11, 24.72, 24.53, 24.5, 24.57, 24.68, 24.81, 24.96, 25.12],
    [25.34, 25.63, 26.06, 26.83, 27.96, 28.46, 28.35, 27.84, 27.27, 26.86, 26.58, 26.34, 26.11, 25.85, 25.51, 25.1, 24.72, 24.53, 24.5, 24.57, 24.68, 24.81, 24.95, 25.12],
  ],
  reduit: [
    [25.23, 25.84, 26.47, 27.24, 28.06, 28.45, 28.35, 27.86, 27.26, 26.97, 26.94, 26.64, 26.24, 25.79, 25.31, 24.84, 24.53, 24.41, 24.43, 24.5, 24.54, 24.5, 24.53, 24.75],
    [25.17, 25.43, 26.16, 26.99, 27.91, 28.39, 28.3, 27.82, 27.22, 26.81, 26.54, 26.34, 26.15, 25.95, 25.57, 25.1, 24.7, 24.51, 24.5, 24.59, 24.71, 24.84, 24.97, 25.1],
    [25.31, 25.57, 26.04, 26.89, 27.97, 28.46, 28.35, 27.84, 27.28, 26.87, 26.57, 26.31, 26.11, 25.86, 25.52, 25.1, 24.72, 24.52, 24.49, 24.56, 24.67, 24.81, 24.97, 25.13],
    [25.31, 25.57, 26.04, 26.89, 27.97, 28.46, 28.35, 27.84, 27.28, 26.87, 26.57, 26.31, 26.11, 25.86, 25.52, 25.1, 24.72, 24.52, 24.49, 24.56, 24.67, 24.81, 24.97, 25.13],
    [25.33, 25.62, 26.03, 26.86, 27.98, 28.46, 28.35, 27.84, 27.27, 26.86, 26.58, 26.34, 26.11, 25.85, 25.52, 25.1, 24.72, 24.52, 24.5, 24.57, 24.68, 24.81, 24.95, 25.11],
  ],
  noyau: [25.11, 25.48, 26.28, 27.28, 28.06, 28.44, 28.37, 27.88, 27.15, 26.61, 26.54, 26.64, 26.42, 25.85, 25.28, 24.85, 24.55, 24.41, 24.45, 24.6, 24.79, 24.92, 25, 25.05],
  fno: [25.32, 25.57, 26.08, 27.06, 28.01, 28.46, 28.34, 27.84, 27.27, 26.86, 26.57, 26.35, 26.11, 25.82, 25.51, 25.13, 24.73, 24.49, 24.49, 24.56, 24.71, 24.83, 24.96, 25.13],
};

const NOMS: Record<Nom, Record<Langue, string>> = {
  solveur: { fr: 'solveur', en: 'solver' },
  reduit: { fr: 'modèle réduit', en: 'reduced model' },
  noyau: { fr: 'noyau', en: 'kernel' },
  fno: { fr: 'FNO', en: 'FNO' },
};
/** « 560 millions », « 37 400 milliards » : trois chiffres utiles au plus. */
export function operations(v: number, langue: Langue): string {
  const [d, un, des] = langue === 'fr' ? (v >= 9.995e8 ? [1e9, 'milliard', 'milliards'] : [1e6, 'million', 'millions']) : v >= 9.995e11 ? [1e12, 'trillion', 'trillion'] : v >= 9.995e8 ? [1e9, 'billion', 'billion'] : [1e6, 'million', 'million'];
  const x = Number((v / d).toPrecision(3));
  return `${nombre(x, langue, x < 10 ? 1 : 0)} ${x < 1.95 ? un : des}`;
}

function calculer(i: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr', { cible, reglage } = CIBLES[i]!, rang = classer(i, n), gagne = rang[0]!;
  const { [gagne.nom]: trace } = COURBES, courbe = (Array.isArray(trace[0]) ? trace[i] : trace) as number[];
  const ferme = (c: number[]) => [...c, c[0]!].map((y, x) => ({ x, y }));
  const E = Math.max(...courbe.map((v, h) => Math.abs(v - COURBES.vrai[h]!)));
  const T = `${nombre(cible, langue, cible < 0.1 ? 2 : cible === 1 ? 0 : 1)} °C`, jours = n.toLocaleString(langue, { useGrouping: true });
  const detail = gagne.nom === 'solveur' ? (fr ? `, ${reglage[0]} cases et ${reglage[1]} pas par jour` : `, ${reglage[0]} cells and ${reglage[1]} steps a day`) : '';
  const autres = rang.slice(1).map((r) => `${NOMS[r.nom][langue]}, ${operations(r.total, langue)}`).join(fr ? ' ; ' : '; ');
  const absents = (['reduit', 'noyau', 'fno'] as Nom[]).filter((m) => !(m in CIBLES[i]!.appels)).map((m) => NOMS[m][langue]);
  const non = absents.length ? (fr ? ` Écartés, cible manquée avec notre marge : ${absents.join(', ')}.` : ` Ruled out, target missed with our margin: ${absents.join(', ')}.`) : '';
  const sans = DOUZE + n * CIBLES[i]!.appels.solveur!;
  const avance = gagne.nom === 'solveur' || sans > gagne.total ? '' : fr ? ` Avec ses douze essais seulement, sans les 278 réglages essayés d’avance, le solveur serait premier : ${operations(sans, langue)}.` : ` With its twelve tries only, without the 278 settings tried beforehand, the solver would come first: ${operations(sans, langue)}.`;
  const permis = E <= cible ? '' : fr ? ' C’est un peu trop : la règle le permet une journée sur vingt.' : ' That is slightly too much: the rule allows it one day in twenty.';
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 24, pas: 6, nom: fr ? 'heure' : 'hour' },
      y: { min: 24, max: 29, pas: 1, nom: fr ? 'face côté pièce (°C)' : 'room-side face (°C)' },
      series: [
        { nom: fr ? 'calcul très fin' : 'very fine calculation', genre: 'second', points: ferme(COURBES.vrai) },
        { nom: `${fr ? 'la moins chère' : 'the cheapest'} : ${NOMS[gagne.nom][langue]}`.replace(fr ? '' : ' :', fr ? '' : ':'), genre: 'calcul', points: ferme(courbe) },
      ],
    }),
    instant: () => (fr ? `Cible ${T}, ${jours} journées.` : `Target ${T}, ${jours} days.`),
    bilan: fr
      ? `La moins chère : ${NOMS[gagne.nom].fr}${detail}, ${operations(gagne.total, langue)} d’opérations, préparation comprise. Ensuite : ${autres}.${avance}${non} Sur la journée dessinée, son plus grand écart est de ${nombre(E, langue, 2)} °C.${permis}`
      : `The cheapest: ${NOMS[gagne.nom].en}${detail}, ${operations(gagne.total, langue)} operations, preparation included. Next: ${autres}.${avance}${non} On the day drawn, its largest gap is ${nombre(E, langue, 2)} °C.${permis}`,
  };
}

const definitions: Record<string, Definition> = {
  'cible-et-journees': {
    titre: { fr: 'Quelle méthode coûte le moins ?', en: 'Which method costs least?' },
    reglages: {
      cible: {
        nom: { fr: 'Erreur visée', en: 'Target error' },
        choix: CIBLES.map(({ cible }, valeur) => ({ valeur, nom: { fr: `${String(cible).replace('.', ',')} °C`, en: `${cible} °C` } })),
        defaut: 3,
      },
      journees: {
        nom: { fr: 'Nombre de journées', en: 'Number of days' },
        choix: [{ fr: 'cent', en: 'a hundred' }, { fr: 'dix mille', en: 'ten thousand' }, { fr: 'un million', en: 'a million' }, { fr: 'un milliard', en: 'a billion' }].map((nom, valeur) => ({ valeur, nom })),
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Desserre la cible à 0,2 °C. Un appel au FNO demande 28 515 opérations, un appel au solveur 37 440. Tu as un million de journées. Préparation comprise, quelle méthode coûte le moins ?',
        en: 'Loosen the target to 0.2 °C. One call to the FNO takes 28,515 operations, one call to the solver 37,440. You have a million days. With preparation included, which method costs least?',
      },
      choix: [
        { fr: 'Le FNO : chaque appel coûte moins', en: 'The FNO: each call costs less' },
        { fr: 'Le modèle réduit', en: 'The reduced model' },
        { fr: 'Le solveur', en: 'The solver' },
      ],
      bonne: 2,
      essai: { cible: 2, journees: 2 },
      consigne: { fr: 'Vérifie : choisis 0,2 °C et un million de journées.', en: 'Check it: choose 0.2 °C and a million days.' },
      explication: {
        fr: 'Le solveur : 42 milliards d’opérations, contre 929 milliards pour le FNO. Un appel au réseau coûte bien moins, mais le préparer demande 900 milliards d’opérations. Un million de journées ne les rembourse pas. Garde 0,2 °C, puis essaie dix mille journées, et un milliard : le gagnant change deux fois.',
        en: 'The solver: 42 billion operations, against 929 billion for the FNO. One call to the network does cost less, but preparing it takes 900 billion operations. A million days do not pay them back. Keep 0.2 °C, then try ten thousand days, and a billion: the winner changes twice.',
      },
    },
    calculer: (v, langue) => calculer(v['cible']!, JOURNEES[v['journees']!]!, langue),
  },
};
export default definitions;
