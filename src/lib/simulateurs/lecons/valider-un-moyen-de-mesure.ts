import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Largeur de la tolérance (µm) : 12,000 mm, plus ou moins 60 µm. */
export const TOLERANCE = 120;
/** Étude croisée : pièces, opérateurs, répétitions. */
export const N_P = 10, N_O = 3, N_R = 3;
/** Tirages normaux de NumPy, graine 2026, cinq décimales : pièces, opérateurs, couples, lectures. */
export const Z_P = [-0.79312, 0.24057, -1.89633, 1.39577, 0.63829, -0.29205, -0.31195, 0.30384, -0.26766, -0.22591];
export const Z_O = [0.72007, 0.51471, -0.06413];
export const Z_PO = [
  -0.08548, 0.16092, -0.61402, -0.40375, 0.54826, -0.13048, -1.37443, -0.47728, 0.65662, -0.23228, -0.14873, 0.64184, 1.82461, -0.71319, 1.34821,
  -1.23001, 0.17498, -1.16953, 1.35146, 0.83392, 1.13772, -0.88553, 0.68456, -0.51901, -0.45739, 0.50654, 0.87672, 0.20442, -0.62799, -0.82582,
];
export const Z_R = [
  1.44432, 0.59395, 0.71973, 2.18349, -0.81586, 2.55946, 3.15091, 1.61841, 0.82711, -0.66382, 0.99449, -0.44269, -0.02165, -0.29043, 0.28383, 1.28808,
  -0.55558, -0.9854, -1.00296, -0.96828, -1.4311, -0.91293, 1.29327, -0.59331, 0.25711, -1.21689, 0.16965, -1.74078, -0.69876, 2.25454, -0.58297,
  1.11998, 0.45505, -0.15299, -0.65211, 1.28691, -0.17738, 1.52742, -0.71908, 0.05734, 0.4655, 0.37316, -1.2338, -0.66406, -0.19598, -0.8537, 0.67733,
  0.58802, -1.95708, -1.80525, -1.28156, 0.11726, 2.03317, -0.38236, 0.25065, -1.06311, -1.04684, -1.95723, -0.02834, 0.94722, -0.35671, 1.39645,
  0.19785, -0.03641, 0.51725, 0.48738, 1.14781, -0.80195, -2.28805, 0.11475, -0.61168, -0.02718, 1.6643, -1.10284, 0.7648, 0.94587, 0.46074, 1.11851,
  -0.45836, -0.68151, 1.03898, 0.7203, 1.39038, 0.21229, 1.62356, -0.28208, -1.06033, -2.03709, -1.1014, 0.8185,
];

/** Lectures (µm, écart à 12,000 mm) : `y[pièce][opérateur][répétition]`, arrondies au µm comme sur le tambour. */
export const etude = (sP = 12, sO = 1.5, sPO = 1, sR = 2, moyenne = 15): number[][][] =>
  Z_P.map((zp, i) => Z_O.map((zo, j) => Array.from({ length: N_R }, (_, k) =>
    Math.round(moyenne + sP * zp + sO * zo + sPO * Z_PO[i * N_O + j]! + sR * Z_R[(i * N_O + j) * N_R + k]!))));

const moy = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const carres = (l: number[]) => { const m = moy(l); return l.reduce((a, b) => a + (b - m) ** 2, 0); };
const positif = (v: number) => Math.max(v, 0);

/** Analyse de variance à deux facteurs croisés : sommes de carrés, degrés de liberté, carrés moyens, parts de variance. */
export function anova(y: number[][][]) {
  const [nP, nO, nR] = [y.length, y[0]!.length, y[0]![0]!.length];
  const cases = y.map((p) => p.map(moy)), mP = cases.map(moy), mO = cases[0]!.map((_, j) => moy(cases.map((p) => p[j]!)));
  const m = moy(mP);
  const S = {
    P: nO * nR * carres(mP),
    O: nP * nR * carres(mO),
    PO: nR * cases.reduce((s, p, i) => s + p.reduce((u, c, j) => u + (c - mP[i]! - mO[j]! + m) ** 2, 0), 0),
    r: y.flat().reduce((s, c) => s + carres(c), 0),
  };
  const ddl = { P: nP - 1, O: nO - 1, PO: (nP - 1) * (nO - 1), r: nP * nO * (nR - 1) };
  const M = { P: S.P / ddl.P, O: S.O / ddl.O, PO: S.PO / ddl.PO, r: S.r / ddl.r };
  const v = { P: (M.P - M.PO) / (nO * nR), O: (M.O - M.PO) / (nP * nR), PO: (M.PO - M.r) / nR, r: M.r };
  const mesure = positif(v.O) + positif(v.PO) + v.r, total = mesure + positif(v.P);
  return { m, cases, mP, mO, S, ddl, M, v, mesure, total, variation: 100 * Math.sqrt(mesure / total), tolerance: (600 * Math.sqrt(mesure)) / TOLERANCE };
}
/** Part vraie de la mesure dans la variation totale (%), quand on connaît les écarts types du modèle. */
export const vraie = (sP: number, sO: number, sPO = 1, sR = 2) => {
  const v = sO ** 2 + sPO ** 2 + sR ** 2;
  return 100 * Math.sqrt(v / (v + sP ** 2));
};
export const verdict = (part: number): 0 | 1 | 2 => (part < 10 ? 0 : part <= 30 ? 1 : 2);
export const VERDICTS = {
  fr: ['l’instrument convient', 'à discuter selon l’usage', 'mesure à améliorer'],
  en: ['the instrument is fit', 'open to discussion, depending on use', 'measurement to be improved'],
} as const;

function calculer(sP: number, sO: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number) => nombre(v, langue, 1);
  const y = etude(sP, sO), a = anova(y), V = VERDICTS[langue][verdict(a.variation)];
  const texte = fr
    ? `Étude de 90 lectures. La mesure prend ${f(a.variation)} % de la variation totale. Verdict : ${V}. Vraie part dans le modèle : ${f(vraie(sP, sO))} %. Rapportée à la tolérance : ${f(a.tolerance)} %.`
    : `Study of 90 readings. The measurement takes ${f(a.variation)}% of the total variation. Verdict: ${V}. True share in the model: ${f(vraie(sP, sO))}%. Compared with the tolerance: ${f(a.tolerance)}%.`;
  const ligne = (h: number) => [{ x: 0.4, y: h }, { x: 10.6, y: h }];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0.4, max: 10.6, pas: 1, debut: 1, nom: fr ? 'numéro de l’axe' : 'shaft number' },
      y: { min: -80, max: 80, pas: 20, nom: fr ? 'écart à 12,000 mm (µm)' : 'deviation from 12.000 mm (µm)' },
      series: [
        { nom: fr ? 'limites de tolérance' : 'tolerance limits', genre: 'reference', points: ligne(60) },
        { nom: '', genre: 'reference', points: ligne(-60) },
        { nom: fr ? 'moyenne de chaque axe' : 'mean of each shaft', genre: 'second', points: a.mP.map((v, i) => ({ x: i + 1, y: v })) },
        { nom: fr ? 'les neuf lectures : trois par opérateur' : 'the nine readings: three per operator', genre: 'points', points: y.flatMap((p, i) => p.flatMap((c, j) => c.map((v) => ({ x: i + 1 + 0.22 * (j - 1), y: v })))) },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'verdict-de-l-etude': {
    titre: { fr: 'Change la fabrication, garde l’instrument', en: 'Change the production, keep the instrument' },
    reglages: {
      pieces: {
        nom: { fr: 'Écart type des axes', en: 'Standard deviation of the shafts' },
        choix: choix([4, 12, 30], 'µm'),
        defaut: 12,
      },
      operateurs: { nom: { fr: 'Écart type entre opérateurs', en: 'Standard deviation between operators' }, choix: choix([0, 1.5, 6], 'µm'), defaut: 1.5 },
    },
    prediction: {
      question: {
        fr: 'Aujourd’hui, les axes varient avec un écart type de 12 µm, et l’étude dit « à discuter ». L’atelier achète un meilleur tour : l’écart type des axes tombe à 4 µm. Même micromètre, mêmes opérateurs. On refait l’étude sur dix axes de ce tour. (Le simulateur garde les mêmes tirages, seulement resserrés.) Que dit-elle ?',
        en: 'Today, the shafts vary with a standard deviation of 12 µm, and the study says “open to discussion”. The workshop buys a better lathe: the standard deviation of the shafts drops to 4 µm. Same micrometer, same operators. The study is run again on ten shafts from this lathe. (The simulator keeps the same draws, only closer together.) What does it say?',
      },
      choix: [
        { fr: 'Le même verdict : l’instrument n’a pas changé', en: 'The same verdict: the instrument has not changed' },
        { fr: '« Mesure à améliorer »', en: '“Measurement to be improved”' },
        { fr: '« L’instrument convient » : des axes plus réguliers se mesurent mieux', en: '“The instrument is fit”: more regular shafts are easier to measure' },
      ],
      bonne: 1,
      essai: { pieces: 4, operateurs: 1.5 },
      consigne: { fr: 'Vérifie : règle l’écart type des axes sur 4 µm, sans toucher aux opérateurs.', en: 'Check it: set the standard deviation of the shafts to 4 µm, and leave the operators alone.' },
      explication: {
        fr: 'La part de la mesure passe de 20,1 à 50,7 %. L’instrument est le même : rapportée à la tolérance, sa part reste à 11 % environ. C’est le total qui a rétréci. Ce pourcentage compare la mesure aux axes présentés ; il ne juge pas l’instrument seul. Essaie 30 µm, avec les mêmes opérateurs : la part tombe à 8,4 %, et le même micromètre « convient », de peu.',
        en: 'The share of the measurement goes from 20.1 to 50.7%. The instrument is the same: compared with the tolerance, its share stays at about 11%. It is the total that has shrunk. This percentage compares the measurement with the shafts presented; it does not judge the instrument alone. Try 30 µm, with the same operators: the share drops to 8.4%, and the same micrometer “is fit”, but only just.',
      },
    },
    calculer: (v, langue) => calculer(v['pieces']!, v['operateurs']!, langue),
  },
};
export default definitions;
