import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

type Matrice = number[][];
const produit = (A: Matrice, B: Matrice): Matrice => A.map((l) => B[0]!.map((_, j) => l.reduce((s, a, k) => s + a * B[k]![j]!, 0)));
const somme = (A: Matrice, B: Matrice, c = 1): Matrice => A.map((l, i) => l.map((a, j) => a + c * B[i]![j]!));
const transposee = (A: Matrice): Matrice => A[0]!.map((_, j) => A.map((l) => l[j]!));
/** Exponentielle de matrice : série sur A / 2¹⁰, puis dix carrés. */
export function exponentielle(A: Matrice): Matrice {
  const petit = A.map((l) => l.map((a) => a / 1024));
  let terme: Matrice = A.map((l, i) => l.map((_, j) => (i === j ? 1 : 0))), total = terme;
  for (let k = 1; k <= 12; k++) {
    terme = produit(terme, petit).map((l) => l.map((a) => a / k));
    total = somme(total, terme);
  }
  for (let k = 0; k < 10; k++) total = produit(total, total);
  return total;
}

/** Pas entre deux relevés, en heures. */
export const PAS = 1 / 6;
/** La pièce de la leçon, air et mur, avancée d’un pas : F, effet d’un watt sur l’air, bruit de modèle Q. */
export function discret(h = PAS) {
  const [a, m] = [3600 / 0.1e6, 3600 / 1.34e6];
  const A = [[-240 * a, 200 * a], [200 * m, -200 * m]];
  const E = exponentielle([
    [-A[0]![0]! * h, -A[0]![1]! * h, 1.44 * h, 0], [-A[1]![0]! * h, -A[1]![1]! * h, 0, 0.0225 * h],
    [0, 0, A[0]![0]! * h, A[1]![0]! * h], [0, 0, A[0]![1]! * h, A[1]![1]! * h],
  ]);
  const F = transposee([E[2]!.slice(2), E[3]!.slice(2)]);
  const Q = produit(F, [E[0]!.slice(2), E[1]!.slice(2)]);
  const B = exponentielle([[A[0]![0]! * h, A[0]![1]! * h, a * h], [A[1]![0]! * h, A[1]![1]! * h, 0], [0, 0, 0]]);
  return { F, Q, b: [B[0]![2]!, B[1]![2]!] };
}
const { F, Q, b } = discret();

/** Tirages normaux réduits, écrits d’avance : air, mur, thermomètre. */
export const TIRAGES = [
  [-0.79, 0.24, -1.9], [1.4, 0.64, -0.29], [-0.31, 0.3, -0.27], [-0.23, 0.72, 0.51],
  [-0.06, -0.09, 0.16], [-0.61, -0.4, 0.55], [-0.13, -1.37, -0.48], [0.66, -0.23, -0.15],
  [0.64, 1.82, -0.71], [1.35, -1.23, 0.17], [-1.17, 1.35, 0.83], [1.14, -0.89, 0.68],
  [-0.52, -0.46, 0.51], [0.88, 0.2, -0.63], [-0.83, 1.44, 0.59], [0.72, 2.18, -0.82],
  [2.56, 3.15, 1.62], [0.83, -0.66, 0.99], [-0.44, -0.02, -0.29], [0.28, 1.29, -0.56],
  [-0.99, -1, -0.97], [-1.43, -0.91, 1.29], [-0.59, 0.26, -1.22], [0.17, -1.74, -0.7],
  [2.25, -0.58, 1.12], [0.46, -0.15, -0.65], [1.29, -0.18, 1.53], [-0.72, 0.06, 0.47],
  [0.37, -1.23, -0.66], [-0.2, -0.85, 0.68], [0.59, -1.96, -1.81], [-1.28, 0.12, 2.03],
  [-0.38, 0.25, -1.06], [-1.05, -1.96, -0.03], [0.95, -0.36, 1.4], [0.2, -0.04, 0.52],
  [0.49, 1.15, -0.8], [-2.29, 0.11, -0.61], [-0.03, 1.66, -1.1], [0.76, 0.95, 0.46],
  [1.12, -0.46, -0.68], [1.04, 0.72, 1.39], [0.21, 1.62, -0.28], [-1.06, -2.04, -1.1],
  [0.82, -1.46, -0.45], [2.11, 0.85, 1.79], [-0.99, -2.46, 1.52], [-1.42, 0.09, 0.22],
  [-0.95, 1.55, 1.55], [0.55, -0.03, 0.19], [-1.1, -0.24, -0.1], [-0.85, 0.85, -1.43],
  [-0.45, -2.25, 0.5], [0.74, 0.62, 2.92], [0.94, -0.94, 2.66], [-0.92, 0.79, 0.74],
  [-0.88, 1.4, 0.35], [0.57, -0.68, 1.3], [-0.86, -1.78, 1.43], [-0.43, 0.04, 1.92],
  [1.14, 0.63, 1.07], [-0.73, 0.75, 1.11], [0.76, -0.2, -3.75], [0.56, 0.11, -0.37],
  [0.78, 0.27, 0.2], [-1.48, -1.46, 0.37], [0.08, 0.14, 0.17], [0.41, 0.04, 0.16],
  [0.26, 0.93, -0.51], [0.79, 0.64, 0.11], [-0.48, 0.37, 0.86], [-1.07, 0.06, 0.06],
];
const N = TIRAGES.length;
/** Chauffage 600 W et 5 °C dehors, en watts reçus par l’air ; de 4 h à 5 h, la fenêtre ouverte en retire 800. */
const PREVU = 800;
const ouverte = (k: number) => k >= 24 && k < 30;
const avancer = (x: number[], phi: number) => [0, 1].map((i) => F[i]![0]! * x[0]! + F[i]![1]! * x[1]! + b[i]! * phi);
const vrai = (() => {
  const g = Math.sqrt(Q[0]![0]!), c = Q[1]![0]! / g, d = Math.sqrt(Q[1]![1]! - c * c);
  let x = [20, 20];
  return TIRAGES.map(([u, v], k) => {
    const p = avancer(x, ouverte(k) ? 0 : PREVU);
    x = [p[0]! + g * u!, p[1]! + c * u! + d * v!];
    return x[0]!;
  });
})();
const releves = vrai.map((v, k) => v + 0.2 * TIRAGES[k]![2]!);
const typique = (u: number[], v: number[]) => Math.sqrt(u.reduce((s, a, k) => s + (a - v[k]!) ** 2, 0) / u.length);

export const MODELE = [0.1, 1, 10], MESURE = [0.02, 0.2, 2];
/** Filtre installé (gain constant), à qui l’on annonce `modele` fois le vrai bruit de modèle et `mesure` °C pour le thermomètre. */
export function essai(modele: number, mesure: number) {
  const Qa = Q.map((l) => l.map((q) => q * modele * modele)), R = mesure * mesure;
  let U = Qa, K = [0, 0], S = 1;
  for (let k = 0; k < 1500; k++) {
    S = U[0]![0]! + R;
    K = [U[0]![0]! / S, U[1]![0]! / S];
    const V = U.map((l, i) => l.map((u, j) => u - S * K[i]! * K[j]!));
    U = somme(produit(produit(F, V), transposee(F)), Qa);
  }
  let x = [20, 20];
  const estime = releves.map((z) => {
    const p = avancer(x, PREVU), nu = z - p[0]!;
    x = [p[0]! + K[0]! * nu, p[1]! + K[1]! * nu];
    return x[0]!;
  });
  return { K, estime, bande: 1.96 * Math.sqrt((U[0]![0]! * R) / S), auModele: typique(estime, estime.map(() => 20)), aLaMesure: typique(estime, releves), auVrai: typique(estime, vrai) };
}

function calculer(modele: number, mesure: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 2) => nombre(v, langue, d), q = essai(modele, mesure);
  const heure = (k: number) => (k + 1) / 6;
  const trace = (y: number[], i: number): Point[] => y.slice(0, i + 1).map((v, k) => ({ x: heure(k), y: v }));
  return {
    images: N,
    dessin: (i) => {
      const haut = trace(q.estime.map((v) => v + q.bande), i), bas = trace(q.estime.map((v) => v - q.bande), i).reverse();
      return {
        x: { min: 0, max: 12, pas: 2, nom: fr ? 'temps (h)' : 'time (h)' },
        y: { min: 12, max: 24, pas: 2, nom: 'air (°C)' },
        series: [
          { nom: fr ? 'bande à 95 % annoncée par le filtre' : '95% band reported by the filter', genre: 'aire', points: [...haut, ...bas] },
          { nom: fr ? 'modèle seul, sans mesure' : 'model alone, no measurement', genre: 'reference', points: [{ x: 0, y: 20 }, { x: 12, y: 20 }] },
          { nom: fr ? 'mesures' : 'measurements', genre: 'points', points: trace(releves, i) },
          { nom: fr ? 'estimation du filtre' : 'filter estimate', genre: 'calcul', points: trace(q.estime, i) },
        ],
      };
    },
    instant: (i) => {
      const t = Math.round(60 * heure(i)), h = `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;
      const f = ouverte(i) ? (fr ? ' Fenêtre ouverte.' : ' Window open.') : '';
      return fr
        ? `À ${h} : mesure ${e(releves[i]!, 1)} °C, modèle seul 20,0 °C, estimation ${e(q.estime[i]!, 1)} °C.${f}`
        : `At ${h}: measurement ${e(releves[i]!, 1)} °C, model alone 20.0 °C, estimate ${e(q.estime[i]!, 1)} °C.${f}`;
    },
    bilan: fr
      ? `Écart typique de l’estimation, sur 12 h : ${e(q.aLaMesure)} °C avec les mesures, ${e(q.auModele)} °C avec le modèle seul, ${e(q.auVrai)} °C avec le vrai air. Bande à 95 % annoncée par le filtre : ±${e(q.bande)} °C.`
      : `Typical gap of the estimate, over 12 h: ${e(q.aLaMesure)} °C from the measurements, ${e(q.auModele)} °C from the model alone, ${e(q.auVrai)} °C from the true air. 95% band reported by the filter: ±${e(q.bande)} °C.`,
  };
}

const definitions: Record<string, Definition> = {
  'modele-ou-mesure': {
    titre: { fr: 'Dis au filtre à qui faire confiance', en: 'Tell the filter whom to trust' },
    reglages: {
      modele: {
        nom: { fr: 'Bruit du modèle annoncé (écart type)', en: 'Model noise you report (standard deviation)' },
        choix: [
          { valeur: 0.1, nom: { fr: 'dix fois moins', en: 'ten times less' } },
          { valeur: 1, nom: { fr: 'le vrai, sans la fenêtre', en: 'the true one, without the window' } },
          { valeur: 10, nom: { fr: 'dix fois plus', en: 'ten times more' } },
        ],
        defaut: 1,
      },
      mesure: { nom: { fr: 'Bruit du thermomètre annoncé (écart type)', en: 'Thermometer noise you report (standard deviation)' }, choix: choix(MESURE, '°C'), defaut: 0.2 },
    },
    prediction: {
      question: {
        fr: 'Tu annonces d’abord les vrais bruits. Puis tu multiplies les deux écarts types par dix, celui du modèle et celui du thermomètre. Que fait la courbe de l’estimation ?',
        en: 'You first report the true noises. Then you multiply both standard deviations by ten, the model’s and the thermometer’s. What does the estimate curve do?',
      },
      choix: [
        { fr: 'Elle colle davantage au modèle seul', en: 'It sticks more closely to the model alone' },
        { fr: 'Elle colle davantage aux mesures', en: 'It sticks more closely to the measurements' },
        { fr: 'Elle ne bouge pas', en: 'It does not move' },
      ],
      bonne: 2,
      essai: { modele: 10, mesure: 2 },
      consigne: { fr: 'Vérifie : choisis « dix fois plus » pour le modèle et 2 °C pour le thermomètre, puis va au bout de la lecture.', en: 'Check it: choose “ten times more” for the model and 2 °C for the thermometer, then play to the end.' },
      explication: {
        fr: 'Elle ne bouge pas : 0,23 °C d’écart typique avec les mesures et 1,13 °C avec le modèle seul, comme au départ. Seule la bande annoncée change : ±3,27 °C au lieu de ±0,33 °C. Change maintenant un seul des deux réglages, et regarde de quel côté va la courbe.',
        en: 'It does not move: a typical gap of 0.23 °C from the measurements and 1.13 °C from the model alone, as at the start. Only the reported band changes: ±3.27 °C instead of ±0.33 °C. Now change just one of the two settings, and see which way the curve goes.',
      },
    },
    calculer: (v, langue) => calculer(v['modele']!, v['mesure']!, langue),
  },
};
export default definitions;
