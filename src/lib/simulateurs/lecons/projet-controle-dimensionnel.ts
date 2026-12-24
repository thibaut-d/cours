import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { DISTANCE, image, PIXEL } from './optique.ts';

/** Un pixel, en mm sur une pièce à 300 mm : la caméra de « Optique, du rayon à l’onde ». */
export const MM = (PIXEL * DISTANCE) / image(DISTANCE);
const [TROU, BLANC, PUITS] = [20, 7000, 10000]; // mm, électrons au blanc normal, électrons avant saturation
const FLOU = Math.sqrt(1 + 1 / 12); // objectif : 1 pixel ; largeur du pixel : 1/12
const N = 360;

/** Aire sous la cloche, à 2·10⁻⁷ près (Abramowitz et Stegun, 7.1.26). */
export function aire(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const q = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z) / 2;
  return x > 0 ? 1 - q : q;
}
/** Système linéaire par élimination, avec pivot ; petit et bien posé. */
function resoudre(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((l, i) => [...l, b[i]!]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i]![k]!) > Math.abs(M[p]![k]!)) p = i;
    [M[k], M[p]] = [M[p]!, M[k]!];
    for (let i = k + 1; i < n; i++) {
      const f = M[i]![k]! / M[k]![k]!;
      for (let j = k; j <= n; j++) M[i]![j]! -= f * M[k]![j]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i]![n]!;
    for (let j = i + 1; j < n; j++) s -= M[i]![j]! * x[j]!;
    x[i] = s / M[i]![i]!;
  }
  return x;
}
/** Un pas de Gauss-Newton : lignes de la jacobienne et écarts. */
function pas(J: number[][], e: number[]): number[] {
  const n = J[0]!.length;
  const A = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const b = new Array<number>(n).fill(0);
  J.forEach((l, k) => {
    for (let i = 0; i < n; i++) {
      b[i]! += l[i]! * e[k]!;
      for (let j = 0; j < n; j++) A[i]![j]! += l[i]! * l[j]!;
    }
  });
  return resoudre(A, b);
}
export type Marche = { noir: number; saut: number; place: number; largeur: number };
export const valeurMarche = (m: Marche, s: number) => m.noir + m.saut * aire((m.place - s) / m.largeur);
/** Marche lissée ajustée aux gris `g` lus aux places `s` (pixels). */
export function marche(s: number[], g: number[]): Marche {
  const m = { noir: Math.min(...g), saut: Math.max(...g) - Math.min(...g), place: 0, largeur: 1 };
  for (let k = 0; k < 8; k++) {
    const J = s.map((x) => {
      const z = (x - m.place) / m.largeur;
      const pente = (m.saut * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI) / m.largeur;
      return [1, aire(-z), pente, pente * z];
    });
    const d = pas(J, g.map((v, i) => v - valeurMarche(m, s[i]!)));
    m.noir += d[0]!;
    m.saut += d[1]!;
    m.place = Math.max(-5, Math.min(5, m.place + d[2]!));
    m.largeur = Math.max(0.5, Math.min(3, m.largeur + d[3]!));
  }
  return m;
}
/** Tirages normaux à graine fixe : les mêmes à tous les réglages. */
function tirages(graine: number) {
  let a = graine;
  const u = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}
/** Mesure complète : 17 vrais pixels par rayon, 360 bords, un cercle. `L` éclairage, `Z` mm, `b` bruit en part du blanc normal. */
export function mesurer(L: number, Z: number, b: number, graine = 2026) {
  const R = TROU / 2 / MM;
  const hasard = tirages(graine);
  const rayons = Array.from({ length: N }, (_, i) => {
    const a = (2 * Math.PI * i) / N;
    const [c, d] = [Math.cos(a), Math.sin(a)];
    const s: number[] = [];
    const g: number[] = [];
    for (let k = -8; k <= 8; k++) {
      const [u, v] = [Math.round((R + k) * c - 0.5) + 0.5, Math.round((R + k) * d - 0.5) + 0.5];
      const e = BLANC * L * (0.02 + 0.98 * aire(((R * DISTANCE) / Z - Math.hypot(u, v)) / FLOU)) + BLANC * b * hasard();
      s.push(u * c + v * d - R);
      g.push((Math.min(e, PUITS) * 255) / PUITS);
    }
    const m = marche(s, g);
    return { s, g, m, x: (R + m.place) * c, y: (R + m.place) * d };
  });
  let q = [0, 0, R];
  const distances = () => rayons.map((p) => Math.hypot(p.x - q[0]!, p.y - q[1]!));
  for (let k = 0; k < 5; k++) {
    const d = distances();
    const J = rayons.map((p, i) => [(p.x - q[0]!) / d[i]!, (p.y - q[1]!) / d[i]!, 1]);
    q = pas(J, d.map((v) => v - q[2]!)).map((v, i) => q[i]! + v);
  }
  const res = distances().map((v) => v - q[2]!);
  const points = Math.sqrt(res.reduce((t, v) => t + v * v, 0) / N);
  return { diametre: 2 * q[2]! * MM, points: 1000 * MM * points, rayon: rayons[0]! };
}

function vue(L: number, Z: number, b: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const { diametre, points, rayon } = mesurer(L, Z, b);
  const ecart = Math.round(1000 * diametre) - 20000;
  const signe = ecart > 0 ? '+' : '';
  const sature = BLANC * L > PUITS;
  const texte = fr
    ? `Diamètre lu : ${n(diametre, 3)} mm, pour un vrai trou de 20 mm. Écart : ${signe}${n(ecart, 0)} µm. Un point du bord, pris seul, s’écarte du cercle de ${n(points)} µm (écart type).${sature ? ' Les pixels clairs sont pleins, à 255.' : ''}`
    : `Diameter read: ${n(diametre, 3)} mm, for a true hole of 20 mm. Difference: ${signe}${n(ecart, 0)} µm. A single edge point strays from the circle by ${n(points)} µm (standard deviation).${sature ? ' The bright pixels are full, at 255.' : ''}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: -6, max: 6, pas: 2, nom: fr ? 'place le long d’un rayon (pixels)' : 'position along one radius (pixels)' },
      y: { min: -50, max: 300, pas: 50, debut: 0, nom: fr ? 'gris, de 0 à 255' : 'grey level, 0 to 255' },
      series: [
        { nom: fr ? 'bord attendu, pièce à 300 mm' : 'expected edge, part at 300 mm', genre: 'reference', points: [{ x: 0, y: -50 }, { x: 0, y: 300 }] },
        { nom: fr ? 'marche ajustée, sur ce rayon' : 'fitted step, on this radius', genre: 'second', points: Array.from({ length: 121 }, (_, i) => -6 + i / 10).map((x) => ({ x, y: valeurMarche(rayon.m, x) })) },
        { nom: fr ? 'pixels de ce rayon' : 'pixels on this radius', genre: 'points', points: rayon.s.map((x, i) => ({ x, y: rayon.g[i]! })) },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'diametre-lu': {
    titre: { fr: 'Dérègle le poste, lis le diamètre', en: 'Upset the station, read the diameter' },
    reglages: {
      b: {
        nom: { fr: 'Bruit, en part du blanc', en: 'Noise, as a share of white' },
        choix: [0.01, 0.03, 0.1].map((valeur) => ({ valeur, nom: { fr: `${100 * valeur} %`, en: `${100 * valeur}%` } })),
        defaut: 0.01,
      },
      L: {
        nom: { fr: 'Éclairage', en: 'Lighting' },
        choix: [
          { valeur: 0.5, nom: { fr: 'moitié', en: 'half' } },
          { valeur: 1, nom: { fr: 'normal', en: 'normal' } },
          { valeur: 2, nom: { fr: 'double', en: 'double' } },
        ],
        defaut: 1,
      },
      Z: { nom: { fr: 'Distance de la pièce', en: 'Distance to the part' }, choix: choix([299, 300, 301], 'mm'), defaut: 300 },
    },
    prediction: {
      question: {
        fr: 'Pièce à 300 mm, éclairage normal. Le bruit passe de 1 % à 10 % : l’image devient très granuleuse. Le diamètre lu bouge…',
        en: 'Part at 300 mm, normal lighting. The noise goes from 1% to 10%: the image becomes very grainy. The diameter read moves by…',
      },
      choix: [
        { fr: 'de plus de 50 µm : on sort de la tolérance', en: 'more than 50 µm: outside the tolerance' },
        { fr: 'de 10 à 50 µm', en: '10 to 50 µm' },
        { fr: 'de moins de 10 µm', en: 'less than 10 µm' },
      ],
      bonne: 2,
      essai: { b: 0.1, L: 1, Z: 300 },
      consigne: { fr: 'Vérifie : bruit de 10 %, éclairage normal, 300 mm.', en: 'Check it: 10% noise, normal lighting, 300 mm.' },
      explication: {
        fr: 'Le diamètre lu bouge de 1 µm seulement, de 20,000 à 20,001 mm. Pourtant, chaque point du bord s’écarte dix fois plus : 8,5 µm au lieu de 0,8. Les 360 erreurs vont dans tous les sens, et le cercle en fait la moyenne.',
        en: 'The diameter read moves by only 1 µm, from 20.000 to 20.001 mm. Yet each edge point strays ten times more: 8.5 µm instead of 0.8. The 360 errors go in all directions, and the circle averages them out.',
      },
    },
    calculer: (v, langue) => vue(v['L']!, v['Z']!, v['b']!, langue),
  },
};
export default definitions;
