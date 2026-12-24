import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** La pièce de la leçon, d’un relevé au suivant (10 min) : a₁, a₂, b₁, b₂, calculés depuis ses deux masses ; u en kW, y en °C. */
export function piece(h = 1 / 6) {
  const [a, b, c, d] = [-3.6 * 2.4, 3.6 * 2, (3.6 * 0.2) / 1.34, (-3.6 * 0.2) / 1.34];
  const m = (a + d) / 2, q = Math.sqrt((a - d) ** 2 / 4 + b * c), e = Math.exp((m + q) * h), f = Math.exp((m - q) * h);
  const F = [((a - m + q) * e - (a - m - q) * f) / (2 * q), (b * (e - f)) / (2 * q), (c * (e - f)) / (2 * q), ((d - m + q) * e - (d - m - q) * f) / (2 * q)] as const;
  const b1 = 25 * (1 - F[0] - F[1]), bMur = 25 * (1 - F[2] - F[3]);
  return [F[0] + F[3], -e * f, b1, F[1] * bMur - F[3] * b1];
}
/** Bruit du thermomètre pendant l’essai, en centièmes d’écart type, écrit d’avance : 252 relevés. */
export const BRUIT = [
  -79,24,-190,140,64,-29,-31,30,-27,-23,72,51,-6,-9,16,-61,-40,55,-13,-137,-48,66,-23,-15,64,182,-71,135,-123,17,-117,135,83,114,-89,68,-52,-46,51,88,
  20,-63,-83,144,59,72,218,-82,256,315,162,83,-66,99,-44,-2,-29,28,129,-56,-99,-100,-97,-143,-91,129,-59,26,-122,17,-174,-70,225,-58,112,46,-15,-65,129,
  -18,153,-72,6,47,37,-123,-66,-20,-85,68,59,-196,-181,-128,12,203,-38,25,-106,-105,-196,-3,95,-36,140,20,-4,52,49,115,-80,-229,11,-61,-3,166,-110,76,95,
  46,112,-46,-68,104,72,139,21,162,-28,-106,-204,-110,82,-146,-45,211,85,179,-99,-246,152,-142,9,22,-95,155,155,55,-3,19,-110,-24,-10,-85,85,-143,-45,
  -225,50,74,62,292,94,-94,266,-92,79,74,-88,140,35,57,-68,130,-86,-178,143,-43,4,192,114,63,107,-73,75,111,76,-20,-375,56,11,-37,78,27,20,-148,-146,37,
  8,14,17,41,4,16,26,93,-51,79,64,11,-48,37,86,-107,6,6,-66,-62,-155,-110,-154,-62,-56,-54,37,-19,-73,-72,-113,-20,-21,162,153,148,208,-122,67,76,48,213,
  254,98,65,-112,-112,70,-8,-133,-12,36,94, -11,
];
const N = BRUIT.length;
/** Les trois essais de 42 h, en kW autour des 600 W d’équilibre ; tous restent entre −0,3 et +0,3. */
export const SIGNAUX = {
  echelon: BRUIT.map(() => 0.3),
  sinus: BRUIT.map((_, k) => 0.3 * Math.sin((2 * Math.PI * k) / 24)),
  suite: (() => {
    let r = [1, 1, 1, 1, 1, 1];
    const s: number[] = [];
    for (let k = 0; k < 63; k++) {
      for (let j = 0; j < 4; j++) s.push(r[5] ? 0.3 : -0.3);
      r = [r[5]! ^ r[4]!, ...r.slice(0, 5)];
    }
    return s;
  })(),
};
export const NOMS = ['echelon', 'sinus', 'suite'] as const;
export const ORDRES = [1, 2, 4, 8, 12];
/** Le chauffage de la nouvelle journée : 24 h, jamais vues pendant l’ajustement. */
export const JOUR = [[-0.3, 36], [0.6, 12], [-0.2, 54], [0.3, 30], [-0.3, 12]].flatMap(([v, n]) => Array<number>(n!).fill(v!));

/** Simulation libre : le modèle relit ses propres réponses, jamais un relevé. */
export function simuler(th: number[], u: number[]) {
  const n = th.length / 2, y: number[] = [];
  for (let k = 0; k < u.length; k++) {
    let s = 0;
    for (let i = 1; i <= Math.min(n, k); i++) s += th[i - 1]! * y[k - i]! + th[n + i - 1]! * u[k - i]!;
    y.push(s);
  }
  return y;
}
/** Moindres carrés par réflexions de Householder ; avant l’essai, la pièce est à l’équilibre : zéros. */
export function ajuster(y: number[], u: number[], n: number) {
  const colonne = (x: number[], i: number) => x.map((_, k) => (k < i ? 0 : x[k - i]!));
  const A = [y, u].flatMap((x) => Array.from({ length: n }, (_, i) => colonne(x, i + 1)));
  const c = [...y], p = 2 * n, diag: number[] = [];
  for (let j = 0; j < p; j++) {
    const v = A[j]!;
    let g = 0;
    for (let k = j; k < v.length; k++) g += v[k]! * v[k]!;
    const d = v[j]! > 0 ? -Math.sqrt(g) : Math.sqrt(g);
    v[j]! -= d;
    const w = -d * v[j]!;
    for (const x of [...A.slice(j + 1), c]) {
      let s = 0;
      for (let k = j; k < v.length; k++) s += v[k]! * x[k]!;
      s /= w;
      for (let k = j; k < v.length; k++) x[k]! -= s * v[k]!;
    }
    diag.push(d);
  }
  const th = Array<number>(p).fill(0);
  for (let j = p - 1; j >= 0; j--) {
    let s = c[j]!;
    for (let i = j + 1; i < p; i++) s -= A[i]![j]! * th[i]!;
    th[j] = s / diag[j]!;
  }
  return { th, residu: Math.sqrt(c.slice(p).reduce((s, v) => s + v * v, 0) / y.length) };
}
const typique = (e: number[]) => Math.sqrt(e.reduce((s, v) => s + v * v, 0) / e.length);
const VRAI = simuler(piece(), JOUR);
/** Sans rien prévoir : l’air resterait à 20 °C. */
export const SANS_MODELE = typique(VRAI);

export function essai(signal: (typeof NOMS)[number], n: number) {
  const u = SIGNAUX[signal], z = simuler(piece(), u).map((v, k) => v + 0.002 * BRUIT[k]!);
  const { th, residu } = ajuster(z, u, n), prevu = simuler(th, JOUR);
  return { th, residu, prevu, erreur: typique(prevu.map((v, k) => v - VRAI[k]!)) };
}

function calculer(signal: (typeof NOMS)[number], n: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 2) => nombre(v, langue, d), q = essai(signal, n);
  const trace = (y: number[], fin: number): Point[] => y.slice(0, fin + 1).map((v, k) => ({ x: k / 6, y: 20 + v }));
  const releve = (i: number) => Math.min(143, 2 * i + 1);
  return {
    images: 72,
    dessin: (i) => ({
      x: { min: 0, max: 24, pas: 4, nom: fr ? 'temps, nouvelle journée (h)' : 'time, new day (h)' },
      y: { min: 12, max: 30, pas: 3, nom: 'air (°C)' },
      series: [
        { nom: fr ? 'vrai air' : 'true air', genre: 'reference', points: trace(VRAI, releve(i)) },
        { nom: fr ? 'air prévu par le modèle, sans relevé' : 'air predicted by the model, without readings', genre: 'calcul', points: trace(q.prevu, releve(i)) },
      ],
    }),
    instant: (i) => {
      const k = releve(i), t = 10 * k, h = `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`, w = Math.round(600 + 1000 * JOUR[k]!);
      return fr
        ? `À ${h} : chauffage ${nombre(w, langue, 0)} W, vrai air ${e(20 + VRAI[k]!, 1)} °C, air prévu ${e(20 + q.prevu[k]!, 1)} °C.`
        : `At ${h}: heating ${nombre(w, langue, 0)} W, true air ${e(20 + VRAI[k]!, 1)} °C, predicted air ${e(20 + q.prevu[k]!, 1)} °C.`;
    },
    bilan: fr
      ? `Pendant l’essai de 42 h, le modèle prévoit le relevé suivant à ${e(q.residu)} °C près, en écart typique. Sur la nouvelle journée, sans aucun relevé, son erreur typique vaut ${e(q.erreur)} °C. Dire « l’air reste à 20 °C » donnerait ${e(SANS_MODELE)} °C.`
      : `During the 42 h test, the model predicts the next reading with a typical gap of ${e(q.residu)} °C. On the new day, without any reading, its typical error is ${e(q.erreur)} °C. Saying “the air stays at 20 °C” would give ${e(SANS_MODELE)} °C.`,
  };
}

const definitions: Record<string, Definition> = {
  'essai-et-ordre': {
    titre: { fr: 'Choisis l’essai et l’ordre, puis prévois une journée', en: 'Choose the test and the order, then predict a day' },
    reglages: {
      signal: {
        nom: { fr: 'Signal de l’essai, 42 h à ±300 W au plus', en: 'Test signal, 42 h at ±300 W at most' },
        choix: [
          { valeur: 0, nom: { fr: 'échelon de +300 W', en: '+300 W step' } },
          { valeur: 1, nom: { fr: 'sinus de période 4 h', en: 'sine wave, 4 h period' } },
          { valeur: 2, nom: { fr: 'suite binaire', en: 'binary sequence' } },
        ],
        defaut: 2,
      },
      ordre: { nom: { fr: 'Ordre du modèle ARX', en: 'Order of the ARX model' }, choix: ORDRES.map((v) => ({ valeur: v, nom: { fr: String(v), en: String(v) } })), defaut: 2 },
    },
    prediction: {
      question: {
        fr: 'La vraie pièce suit exactement une équation d’ordre 2. L’essai est la suite binaire, lue par un thermomètre qui se trompe de 0,2 °C (un écart type). Quel ordre prévoit le mieux la nouvelle journée ?',
        en: 'The true room exactly follows an order 2 equation. The test is the binary sequence, read by a thermometer that is off by 0.2 °C (one standard deviation). Which order best predicts the new day?',
      },
      choix: [
        { fr: 'L’ordre 1, le plus simple', en: 'Order 1, the simplest' },
        { fr: 'L’ordre 2, le vrai', en: 'Order 2, the true one' },
        { fr: 'L’ordre 8, bien trop riche', en: 'Order 8, far too rich' },
      ],
      bonne: 2,
      essai: { signal: 2, ordre: 8 },
      consigne: { fr: 'Vérifie : garde la suite binaire, note l’erreur de l’ordre 2, puis choisis l’ordre 8 et va au bout de la lecture.', en: 'Check it: keep the binary sequence, note the error of order 2, then choose order 8 and play to the end.' },
      explication: {
        fr: 'L’ordre 8 : 0,20 °C d’erreur typique, contre 1,09 °C pour l’ordre 2 et 1,26 °C pour l’ordre 1. L’équation d’ordre 2 est juste, mais ses nombres sont mal estimés : le bruit du thermomètre entre dans l’équation par les anciens relevés. La carte « biais » montre comment, et pourquoi un ordre plus grand aide. Essaie ensuite les deux autres signaux. Aux ordres 2 et 4, l’échelon fait mieux que la suite, mais il triche : il pousse l’air à +7,3 °C, bien au-delà de la limite de +3 °C, et le bruit compte alors moins.',
        en: 'Order 8: a typical error of 0.20 °C, against 1.09 °C for order 2 and 1.26 °C for order 1. The order 2 equation is right, but its numbers are badly estimated: the thermometer noise enters the equation through the past readings. The “bias” card shows how, and why a larger order helps. Then try the other two signals. At orders 2 and 4, the step does better than the sequence, but it cheats: it pushes the air to +7.3 °C, far beyond the +3 °C limit, so the noise matters less.',
      },
    },
    calculer: (v, langue) => calculer(NOMS[v['signal']!]!, v['ordre']!, langue),
  },
};
export default definitions;
