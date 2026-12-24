import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export const DUREE = 60, DEBUT = 25, FIN = 40, ADMIS = 0.3; // s, s, s, m
export const BRUITS = [0.1, 0.2, 0.5], INTERNES = [1, 4], VUES = [4, 1, 0];
export const BALISES: Point[] = [{ x: 0, y: 0 }, { x: 12, y: 0 }, { x: 12, y: 8 }, { x: 0, y: 8 }];
const DEG = Math.PI / 180;
/** Courbure du trajet prévu (1/m), tous les 5 cm : quatre lignes droites, quatre virages de 1 m de rayon, départ au milieu du bas. */
const TOUR = [60, 31, 60, 31, 120, 31, 60, 31, 60].flatMap((n, i) => new Array<number>(n).fill(i % 2));
export type Etape = { vrai: Point; estime: Point; ecart: number; ellipse: Point[]; marge: number; vues: number };

/** Hasard à graine fixe : mulberry32, puis Box-Muller. Le même dans scripts/simulation/projet-localisation-robot.py. */
function hasard(graine: number) {
  let s = graine;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}
const plie = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const produit = (A: number[][], B: number[][]) => A.map((l) => B[0]!.map((_, j) => l.reduce((t, v, k) => t + v * B[k]![j]!, 0)));
const transposee = (A: number[][]) => A[0]!.map((_, j) => A.map((l) => l[j]!));

/** Ellipse à 95 % de la position, et sa demi-longueur la plus grande pour une marge à une dimension (1,96 écart type). */
function ellipse(c: Point, P: number[][]): { contour: Point[]; marge: number } {
  const [a, b, d] = [P[0]![0]!, P[0]![1]!, P[1]![1]!];
  const m = (a + d) / 2, e = Math.hypot((a - d) / 2, b), t = Math.atan2(2 * b, a - d) / 2;
  const [g, p] = [Math.sqrt(5.991 * (m + e)), Math.sqrt(5.991 * Math.max(0, m - e))];
  const contour = Array.from({ length: 49 }, (_, i) => {
    const [u, v] = [g * Math.cos((i * Math.PI) / 24), p * Math.sin((i * Math.PI) / 24)];
    return { x: c.x + u * Math.cos(t) - v * Math.sin(t), y: c.y + u * Math.sin(t) + v * Math.cos(t) };
  });
  return { contour, marge: 1.96 * Math.sqrt(m + e) };
}

/** EKF à quatre nombres : x, y, cap, biais du gyroscope. `vues` balises restent visibles de 25 à 40 s. Le filtre connaît les bruits. */
export function suivre(bruit: number, interne: number, vues: number, graine = 1): Etape[] {
  const n = hasard(graine), [sr, sg, sb, sa] = [0.015 * interne, 0.3 * DEG * interne, 0.5 * DEG * interne, 15 * DEG * bruit];
  let [rx, ry, rc] = [6 + 0.2 * n(), 1.5 + 0.2 * n(), 5 * DEG * n()];
  const biais = sb * n();
  let x = [6, 1.5, 0, 0], P = [0.2, 0.2, 5 * DEG, sb].map((s, i) => [0, 1, 2, 3].map((j) => (i === j ? s * s : 0)));
  const etapes: Etape[] = [];
  for (let k = 0; k < DUREE; k++) {
    const ds = 0.05 * (1 + 0.05 * n()), dc = 0.001 * n();
    let tourne = 0;
    for (let j = 0; j < 10; j++) {
      const v = 0.05 * TOUR[(10 * k + j) % TOUR.length]! + dc;
      rx += ds * Math.cos(rc + v / 2); ry += ds * Math.sin(rc + v / 2); rc += v; tourne += v;
    }
    const s = 10 * ds + sr * n(), v = tourne + biais + sg * n() - x[3]!;
    const lus = BALISES.map((b) => ({ d: Math.hypot(b.x - rx, b.y - ry) + bruit * n(), a: Math.atan2(b.y - ry, b.x - rx) - rc + sa * n() }));
    // Prédire
    const [c, q] = [Math.cos(x[2]! + v / 2), Math.sin(x[2]! + v / 2)];
    const F = [[1, 0, -s * q, (s * q) / 2], [0, 1, s * c, (-s * c) / 2], [0, 0, 1, -1], [0, 0, 0, 1]];
    const L = [[c * sr, (-s * q * sg) / 2, 0], [q * sr, (s * c * sg) / 2, 0], [0, sg, 0], [0, 0, 0.02 * DEG]];
    x = [x[0]! + s * c, x[1]! + s * q, x[2]! + v, x[3]!];
    const Q = produit(L, transposee(L));
    P = produit(produit(F, P), transposee(F)).map((l, i) => l.map((w, j) => w + Q[i]![j]!));
    // Corriger, un nombre lu après l’autre ; les pentes restent prises à l’état prédit
    const x0 = x, visibles = k >= DEBUT && k < FIN ? vues : 4;
    for (let b = 0; b < visibles; b++) {
      const [ex, ey] = [BALISES[b]!.x - x0[0]!, BALISES[b]!.y - x0[1]!], d = Math.hypot(ex, ey);
      const lignes = [
        { H: [-ex / d, -ey / d, 0, 0], nu: lus[b]!.d - d, R: bruit ** 2 },
        { H: [ey / d ** 2, -ex / d ** 2, -1, 0], nu: plie(lus[b]!.a - Math.atan2(ey, ex) + x0[2]!), R: sa ** 2 },
      ];
      for (const { H, nu, R } of lignes) {
        const PH = P.map((l) => l.reduce((t, w, j) => t + w * H[j]!, 0));
        const S = H.reduce((t, w, j) => t + w * PH[j]!, 0) + R;
        const reste = nu - H.reduce((t, w, j) => t + w * (x[j]! - x0[j]!), 0);
        x = x.map((w, i) => w + (PH[i]! / S) * reste);
        P = P.map((l, i) => l.map((w, j) => w - (PH[i]! * PH[j]!) / S));
      }
    }
    const estime = { x: x[0]!, y: x[1]! }, { contour, marge } = ellipse(estime, P);
    etapes.push({ vrai: { x: rx, y: ry }, estime, ecart: Math.hypot(estime.x - rx, estime.y - ry), ellipse: contour, marge, vues: visibles });
  }
  return etapes;
}
/** Plus grand écart pendant que des balises sont cachées. */
export const pire = (e: Etape[]) => Math.max(...e.slice(DEBUT, FIN).map((q) => q.ecart));

function calculer(bruit: number, interne: number, vues: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = suivre(bruit, interne, vues), n = (v: number, d = 2) => nombre(v, langue, d);
  const p = pire(e), fin = e[DUREE - 1]!;
  const combien = (v: number) => (fr ? (v === 0 ? 'aucune balise visible' : `${v} balise${v > 1 ? 's' : ''} visible${v > 1 ? 's' : ''}`) : v === 0 ? 'no beacon visible' : `${v} beacon${v > 1 ? 's' : ''} visible`);
  return {
    images: DUREE,
    dessin: (i) => ({
      x: { min: 0, max: 12, pas: 2, nom: 'x (m)' },
      y: { min: -0.5, max: 8.5, pas: 2, debut: 0, nom: 'y (m)' },
      egal: true,
      series: [
        { nom: fr ? 'balises visibles' : 'visible beacons', genre: 'points', points: BALISES.slice(0, e[i]!.vues) },
        { nom: fr ? 'vrai trajet' : 'true path', genre: 'second', points: e.slice(0, i + 1).map((q) => q.vrai) },
        { nom: fr ? 'trajet estimé' : 'estimated path', genre: 'calcul', points: e.slice(0, i + 1).map((q) => q.estime) },
        { nom: fr ? 'ellipse à 95 %' : '95% ellipse', genre: 'reference', points: e[i]!.ellipse },
      ],
    }),
    instant: (i) => fr
      ? `${i + 1} s, ${combien(e[i]!.vues)} : écart ${n(e[i]!.ecart)} m ; marge annoncée ± ${n(e[i]!.marge)} m (95 %), dans la direction la moins sûre.`
      : `${i + 1} s, ${combien(e[i]!.vues)}: error ${n(e[i]!.ecart)} m; stated margin ± ${n(e[i]!.marge)} m (95%), in the least certain direction.`,
    bilan: fr
      ? `De ${DEBUT + 1} à ${FIN} s, avec ${combien(vues)}, l’écart monte au plus à ${n(p)} m : ${p <= ADMIS ? 'il reste sous' : 'il dépasse'} les 0,30 m admis. À ${DUREE} s, il vaut ${n(fin.ecart)} m.`
      : `From ${DEBUT + 1} to ${FIN} s, with ${combien(vues)}, the error reaches ${n(p)} m at most: it ${p <= ADMIS ? 'stays below' : 'exceeds'} the 0.30 m allowed. At ${DUREE} s, it is ${n(fin.ecart)} m.`,
  };
}

const definitions: Record<string, Definition> = {
  'balises-cachees': {
    titre: { fr: 'Une tournée, des balises cachées', en: 'One round, some hidden beacons' },
    reglages: {
      vues: { nom: { fr: 'Balises visibles de 26 à 40 s', en: 'Beacons visible from 26 to 40 s' }, choix: choix(VUES, ''), defaut: 4 },
      bruit: { nom: { fr: 'Bruit des balises (écart type)', en: 'Beacon noise (standard deviation)' }, choix: choix(BRUITS, 'm'), defaut: 0.2 },
      interne: {
        nom: { fr: 'Bruit des roues et du gyroscope', en: 'Wheel and gyroscope noise' },
        choix: [{ valeur: 1, nom: { fr: 'normal', en: 'normal' } }, { valeur: 4, nom: { fr: 'quatre fois plus fort', en: 'four times stronger' } }],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Des bâches couvrent trois balises sur quatre pendant 15 s. Une seule reste visible. Jusqu’où le trajet estimé s’écarte-t-il du vrai pendant ce temps ?',
        en: 'Covers hide three of the four beacons for 15 s. Only one stays visible. How far does the estimated path stray from the true one during that time?',
      },
      choix: [
        { fr: 'De plus de 1 m', en: 'More than 1 m' },
        { fr: 'De 0,30 à 1 m', en: 'Between 0.30 and 1 m' },
        { fr: 'De moins de 0,30 m', en: 'Less than 0.30 m' },
      ],
      bonne: 2,
      essai: { vues: 1, bruit: 0.2, interne: 1 },
      consigne: { fr: 'Vérifie : laisse 1 balise visible, avec les bruits de départ, et va au bout.', en: 'Check it: leave 1 beacon visible, with the starting noises, and play to the end.' },
      explication: {
        fr: 'Au plus 0,13 m, contre 0,12 m avec les quatre balises. Les roues et le gyroscope portent l’estimation, et la balise restante la retient. Essaie maintenant sans aucune balise : l’écart monte à 0,22 m, et surtout l’ellipse grossit. Avec les roues et le gyroscope quatre fois plus bruyants, il atteint 0,44 m.',
        en: 'At most 0.13 m, against 0.12 m with all four beacons. The wheels and the gyroscope carry the estimate, and the remaining beacon holds it. Now try with no beacon at all: the error rises to 0.22 m, and above all the ellipse grows. With wheels and gyroscope four times noisier, it reaches 0.44 m.',
      },
    },
    calculer: (v, langue) => calculer(v['bruit']!, v['interne']!, v['vues']!, langue),
  },
};
export default definitions;
