import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** État du calcul : q = 10 x et v, en m/s, pour que position et vitesse aient la même taille. */
export type Etat = readonly [number, number];
type Pente = (u: Etat) => Etat;
export const H = 0.02;
export const FIN = 4;
export const DUREES = [0.3, 0.6, 1, 2];

/** Suite des états, un tous les H ; `fin` pas de RK4 par intervalle. */
export function suivre(f: Pente, depart: Etat, n: number, h = H, fin = 1): Etat[] {
  const sortie: Etat[] = [depart];
  const p = h / fin;
  let [q, v] = depart;
  for (let k = 1; k <= n * fin; k++) {
    const a = f([q, v]);
    const b = f([q + (p / 2) * a[0], v + (p / 2) * a[1]]);
    const c = f([q + (p / 2) * b[0], v + (p / 2) * b[1]]);
    const d = f([q + p * c[0], v + p * c[1]]);
    q += (p / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]);
    v += (p / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]);
    if (k % fin === 0) sortie.push([q, v]);
  }
  return sortie;
}
/** Force manquante, inventée, en newtons ; `douceur` : largeur de la zone douce, en m/s. */
export const frottement = (v: number, douceur = 0.1) => v / Math.sqrt(v * v + douceur * douceur);
/** Ressort de 100 N/m, amortisseur de 2 kg/s, masse de 1 kg, plus une force. */
export const masse = (force: (q: number, v: number) => number): Pente => ([q, v]) => [10 * v, -10 * q - 2 * v - force(q, v)];
export const vraie = masse((_, v) => frottement(v));

/** Force donnée par un réseau de v seul : 6 neurones, 19 réglages. */
export const reseau = (t: readonly number[]) => (_: number, v: number) => {
  let s = t[18]!;
  for (let i = 0; i < 6; i++) s += t[12 + i]! * Math.tanh(t[i]! * v + t[6 + i]!);
  return s;
};
/** Toute la pente donnée par un réseau de (q, v) : 8 neurones, 42 réglages. */
export const plein = (t: readonly number[]): Pente => ([q, v]) => {
  let [a, b] = [t[40]!, t[41]!];
  for (let i = 0; i < 8; i++) {
    const h = Math.tanh(t[i]! * q + t[8 + i]! * v + t[16 + i]!);
    a += t[24 + i]! * h;
    b += t[32 + i]! * h;
  }
  return [10 * a, 10 * b];
};

/** Réglages appris une fois pour toutes en Python, sur un seul lâcher à 20 cm : [réseau seul, physique et réseau, physique sans réseau]. */
// prettier-ignore
export const APPRIS: Record<number, [number[], number[], number[]]> = {
  0.3: [
    [-0.4084, 0.4483, 0.5631, 0.2442, -0.4487, 0.9966, 1.5535, 0.414, -1.3311, -1.7544, -0.2953, 0.0841, -2.3834, 0.3373, -0.4956, -0.4126, 0.3123, 0.3376, -1.1659, -0.1121, -0.7197, -0.9246, -0.1491, 0.1849, 0.9789, -0.3869, 0.4167, -0.4289, -1.0147, 0.5136, -0.3823, -0.2909, -1.0295, -1.3328, -1.4284, -0.0268, 0.8668, -0.5622, -0.6171, 1.1495, -0.1676, 0.0566],
    [0.3803, -0.1192, -0.0851, 0.5075, -1.2733, -0.0585, 0.4505, -0.0353, 0.0047, 0.6689, -0.2851, 0.0204, -0.6015, 0.1521, 0.1801, -0.6298, -1.1299, 0.01, -0.094],
    [-0.0771, 0.7091],
  ],
  0.6: [
    [0.2917, -0.8201, 0.5598, 0.1324, -0.3868, 0.4981, 0.7706, 0.2992, -0.3908, -0.7129, -0.1309, -0.0479, -2.0856, -0.0971, -1.0273, -0.6725, 0.6927, -0.1799, 0.1745, -0.1203, -0.9831, -0.5997, -0.2146, 0.1101, -0.282, -0.7842, -0.4852, -0.048, -0.3717, -0.605, -0.0269, -0.1398, -0.0628, 0.383, -1.1123, -0.1301, 0.2299, -0.7566, 0.0983, 0.0452, -0.3292, -0.0779],
    [-2.4636, -0.2573, 0.2265, 0.3467, -0.1209, 0.8416, -0.064, -0.1614, 0.2406, -0.0092, -0.1179, -0.5557, -1.7952, 0.3288, -0.226, -0.2696, -0.0177, -0.9167, -0.2456],
    [-0.1388, 0.8102],
  ],
  1: [
    [0.4663, -0.4805, 0.339, 1.312, -1.6512, 0.8408, 0.1566, -0.0598, -0.5291, -0.3617, -0.6173, 0.0836, -0.2934, 0.4149, -1.3907, -0.4559, 0.6598, 0.0848, -1.6948, 0.2032, -2.4962, -0.977, 1.4461, 0.6453, -1.1744, -1.3835, -1.2944, -0.0798, -0.1342, -0.4502, 0.3455, -0.7643, 0.4597, 0.7328, -0.9405, -0.3756, 0.7319, -0.6813, -0.5379, 0.2775, -0.7354, -0.5988],
    [-1.8466, -0.5021, 2.1453, 0.226, -1.869, -0.2796, 0.6233, 0.0855, -2.2283, 0.323, 0.6063, -0.2763, -1.2224, 0.3673, -1.9674, -0.3754, -1.1224, 0.4333, -0.8571],
    [0.0298, 0.9747],
  ],
  2: [
    [0.9835, -0.4543, 0.5592, 0.0486, 0.2454, 0.7943, 0.1515, 0.1691, -0.6911, -0.3883, -0.2993, 0.0735, -1.2226, -0.6076, -2.0011, -0.6687, 0.9716, -0.1845, -0.7517, -0.0376, -1.8247, -0.9747, 0.2055, 0.3424, -0.2203, -0.947, -0.9743, 0.1064, -0.4826, 0.4133, -0.0397, -0.673, -0.6741, 0.6164, -0.7934, -0.0226, 0.5399, -0.6556, 0.4507, 0.1004, -0.5577, 0.0226],
    [-5.5264, 0.0787, 2.6869, -0.0344, -1.0328, 0.597, -0.2353, 0.0074, 0.5905, -0.0472, -0.6404, -0.4217, -2.0578, -0.0917, -1.567, 0.0648, -0.8949, -0.5438, -0.361],
    [0.0925, 1.0489],
  ],
};
/** Mesures de ce lâcher, une sur deux : position en cm, vitesse en m/s, avec le bruit (graine 2026). */
// prettier-ignore
const MESURES: [number, number][] = [
  [20, 0], [18.7, -0.72], [14.4, -1.27], [8.7, -1.58], [2.2, -1.62], [-4, -1.41], [-8.8, -0.99], [-12.2, -0.5], [-12.7, 0.07], [-11.8, 0.48], [-9, 0.81], [-5.3, 1.01], [-0.8, 1.07], [2.4, 0.89], [5.4, 0.61], [7.1, 0.25], [7.5, -0.03], [6.7, -0.3], [5.8, -0.49], [3.2, -0.58], [1.2, -0.58], [-1.1, -0.5], [-3, -0.31], [-4.1, -0.16], [-4, 0.04], [-3.9, 0.15], [-2.5, 0.23], [-1.7, 0.29], [-0.7, 0.24], [0, 0.22], [1.1, 0.13], [1.4, 0.08], [1.3, -0.03], [1.4, -0.08], [1.2, -0.03], [1, -0.1], [0.2, -0.04], [0.2, -0.05], [0, -0.05], [-0.2, -0.07], [0, 0.05], [0.3, -0.02], [-0.4, 0.03], [-0.3, 0.03], [0.2, 0], [0.2, 0.02], [0.1, 0.03], [-0.8, 0.02], [0.2, 0.01], [-0.3, 0.01], [0.1, 0.01],
];

export const modele = (duree: number, niveau: number): Pente => {
  const t = APPRIS[duree]![niveau]!;
  return niveau === 0 ? plein(t) : masse(niveau === 1 ? reseau(t) : (q, v) => t[0]! * q + t[1]! * v);
};
const DEPART: Etat = [2, 0];
const N = Math.round(FIN / H);
const VRAIE = suivre(vraie, DEPART, N, H, 5);
/** Erreurs typiques sur la position, en mm, pendant puis après les mesures. */
export function essai(duree: number, niveau: number) {
  const appris = suivre(modele(duree, niveau), DEPART, N);
  const n = Math.round(duree / H);
  const mm = (a: number, b: number) => 100 * Math.sqrt(appris.slice(a, b).reduce((s, u, i) => s + (u[0] - VRAIE[a + i]![0]) ** 2, 0) / (b - a));
  return { appris, pendant: mm(0, n + 1), apres: mm(n + 1, N + 1) };
}

const PAR_IMAGE = 2;
const point = (u: Etat) => ({ x: 10 * u[0], y: u[1] });
function calculer(duree: number, niveau: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { appris, pendant, apres } = essai(duree, niveau);
  const n = Math.round(duree / H);
  const mm = (e: number) => (e >= 1000 ? (fr ? 'plus de 1 m' : 'more than 1 m') : `${nombre(e, langue)} mm`);
  const cm = (u: Etat) => {
    const x = 10 * u[0];
    if (Math.abs(x) > 100) return fr ? 'à plus de 1 m du repos' : 'more than 1 m from rest';
    return `${fr ? 'à' : 'at'} ${nombre(Math.abs(x) < 0.05 ? 0 : x, langue)} cm`;
  };
  const mesures = MESURES.slice(0, Math.floor(n / 2) + 1).map(([x, y]) => ({ x, y }));
  return {
    images: N / PAR_IMAGE + 1,
    dessin: (i) => {
      const k = i * PAR_IMAGE;
      const p = point(appris[k]!);
      return {
        x: { min: -30, max: 30, pas: 10, nom: fr ? 'position (cm)' : 'position (cm)' },
        y: { min: -2, max: 2, pas: 1, nom: fr ? 'vitesse (m/s)' : 'velocity (m/s)' },
        series: [
          { nom: fr ? 'mesures, une sur deux' : 'measurements, every other one', genre: 'points', points: mesures },
          { nom: fr ? 'vraie masse' : 'real mass', genre: 'reference', points: VRAIE.slice(0, k + 1).map(point) },
          { nom: fr ? 'équation apprise' : 'learned equation', genre: 'second', points: appris.slice(0, k + 1).map(point) },
          { nom: fr ? 'où en est l’équation apprise' : 'where the learned equation is', genre: 'aire', points: [{ x: p.x - 1.3, y: p.y }, { x: p.x, y: p.y + 0.13 }, { x: p.x + 1.3, y: p.y }, { x: p.x, y: p.y - 0.13 }] },
        ],
      };
    },
    instant: (i) => {
      const k = i * PAR_IMAGE;
      const t = nombre(k * H, langue, 2);
      const phase = k <= n ? (fr ? 'pendant les mesures' : 'during the measurements') : fr ? 'après les mesures' : 'after the measurements';
      return fr
        ? `t = ${t} s, ${phase}. Vraie masse ${cm(VRAIE[k]!)}, équation apprise ${cm(appris[k]!)}.`
        : `t = ${t} s, ${phase}. Real mass ${cm(VRAIE[k]!)}, learned equation ${cm(appris[k]!)}.`;
    },
    bilan: fr
      ? `Mesures pendant ${nombre(duree, 'fr')} s. Erreur typique sur la position : ${mm(pendant)} pendant les mesures, ${mm(apres)} après, jusqu’à 4 s.`
      : `Measurements for ${nombre(duree, 'en')} s. Typical error on position: ${mm(pendant)} during the measurements, ${mm(apres)} after them, up to 4 s.`,
  };
}

const definitions: Record<string, Definition> = {
  'au-dela-des-mesures': {
    titre: { fr: 'Et après la dernière mesure ?', en: 'And after the last measurement?' },
    reglages: {
      duree: { nom: { fr: 'Durée d’apprentissage', en: 'Training duration' }, choix: choix(DUREES, 's'), defaut: 2 },
      niveau: {
        nom: { fr: 'Part de physique', en: 'Share of physics' },
        choix: [
          { valeur: 0, nom: { fr: 'aucune, réseau seul', en: 'none, network alone' } },
          { valeur: 1, nom: { fr: 'ressort et amortisseur, plus un réseau', en: 'spring and damper, plus a network' } },
          { valeur: 2, nom: { fr: 'ressort et amortisseur réglés, sans réseau', en: 'spring and damper tuned, no network' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'On mesure 0,3 s, puis plus rien. Le réseau seul, sans physique, suit ces mesures à environ 1 mm près. Que fera cette équation apprise ensuite, jusqu’à 4 s ?',
        en: 'We measure for 0.3 s, then nothing more. The network alone, with no physics, follows these measurements to within about 1 mm. What will this learned equation do next, up to 4 s?',
      },
      choix: [
        { fr: 'Elle freine et s’arrête près du repos, comme la vraie masse', en: 'It slows down and stops near rest, like the real mass' },
        { fr: 'Elle oscille sans jamais s’arrêter, autour du repos', en: 'It swings around rest without ever stopping' },
        { fr: 'Elle s’éloigne et finit à plus de 1 m du repos', en: 'It moves away and ends up more than 1 m from rest' },
      ],
      bonne: 2,
      essai: { duree: 0.3, niveau: 0 },
      consigne: { fr: 'Vérifie : choisis 0,3 s et le réseau seul, puis va jusqu’à la fin.', en: 'Check it: choose 0.3 s and the network alone, then go to the end.' },
      explication: {
        fr: 'Elle part à plus de 1 m, et sort du cadre. En 0,3 s, la masse n’a fait qu’une demi-oscillation : le réseau n’a rien vu du reste du plan, et rien ne l’oblige à revenir. Ce tirage du bruit est un mauvais cas : sur 20 tirages, 4 finissent à plus de 1 m du repos, et 16 à moins de 15 cm. Avec un seul essai, tu ne sais pas lequel tu as. Garde 0,3 s et ajoute la physique : l’équation apprise revient vers le repos.',
        en: 'It goes more than 1 m away, and leaves the frame. In 0.3 s, the mass made only half an oscillation: the network saw nothing of the rest of the plane, and nothing forces it to come back. This draw of the noise is a bad case: out of 20 draws, 4 end more than 1 m from rest, and 16 less than 15 cm. With a single trial, you do not know which one you have. Keep 0.3 s and add the physics: the learned equation comes back towards rest.',
      },
    },
    calculer: (v, langue) => calculer(v['duree']!, v['niveau']!, langue),
  },
};
export default definitions;
