import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

const AN = 365.25;
const UA = 149597870.7;
/** G·M du Soleil, puis des huit planètes avec leurs lunes, en ua³/an² (JPL, DE440). */
export const GM = [132712440041.279, 22031.868551, 324858.592, 403503.235625, 42828.375816, 126712764.1, 37940584.8418, 5794556.4, 6836527.10058].map((g) => (g * (86400 * AN) ** 2) / UA ** 3);

/* ---------- Mercure seule autour du Soleil, dans son plan : le simulateur ---------- */

/** Demi-grand axe (ua) et excentricité de Mercure (JPL, éléments moyens de 2000). */
export const ORBITE = { a: 0.38709927, e: 0.20563593 };
const MU = GM[0]! + GM[1]!;
const PULSATION = Math.sqrt(MU / ORBITE.a ** 3);
const G4 = 1 / (4 - 4 ** (1 / 3));
/** Poussées et glissades : Verlet, ou cinq Verlet de suite pour l’ordre 4. */
const PARTS = [[1], [], [G4, G4, 1 - 4 * G4, G4, G4]] as const;
export const PRIX = [1, 4, 5] as const;

export type Trajet = { n: number; h: number; x: Float64Array; y: Float64Array; ecart: Float64Array; tours: Int32Array; demi: number; libre: number };
/** `jours` : durée entre deux calculs de la force. Départ au plus loin du Soleil, à droite. `ecart` : plus grand écart d’énergie depuis le départ (part de l’énergie de départ) ; `libre` : premier pas où l’énergie n’est plus négative, donc où le Soleil ne retient plus Mercure (−1 : jamais). */
export function trajet(methode: number, jours: number, ans: number): Trajet {
  const h = (jours * PRIX[methode]!) / AN;
  const n = Math.round(ans / h);
  const X = new Float64Array(n + 1), Y = new Float64Array(n + 1), ecart = new Float64Array(n + 1), tours = new Int32Array(n + 1);
  const { a, e } = ORBITE;
  let x = a * (1 + e), y = 0, u = 0, v = Math.sqrt((MU * (1 - e)) / (a * (1 + e)));
  let d2 = x * x, d = Math.sqrt(d2), q = -MU / (d2 * d);
  const E0 = -MU / (2 * a);
  let haut = 0, T = 0, E = E0, libre = -1;
  X[0] = x;
  const parts = PARTS[methode]!;
  for (let i = 1; i <= n; i++) {
    const avant = y;
    if (methode === 1) {
      const m = h / 2;
      const ax = q * x, ay = q * y;
      const u2 = u + m * ax, v2 = v + m * ay;
      let xx = x + m * u, yy = y + m * v, r = xx * xx + yy * yy, z = -MU / (r * Math.sqrt(r));
      const bx = z * xx, by = z * yy, u3 = u + m * bx, v3 = v + m * by;
      xx = x + m * u2; yy = y + m * v2; r = xx * xx + yy * yy; z = -MU / (r * Math.sqrt(r));
      const cx = z * xx, cy = z * yy, u4 = u + h * cx, v4 = v + h * cy;
      xx = x + h * u3; yy = y + h * v3; r = xx * xx + yy * yy; z = -MU / (r * Math.sqrt(r));
      x += (h / 6) * (u + 2 * u2 + 2 * u3 + u4);
      y += (h / 6) * (v + 2 * v2 + 2 * v3 + v4);
      u += (h / 6) * (ax + 2 * bx + 2 * cx + z * xx);
      v += (h / 6) * (ay + 2 * by + 2 * cy + z * yy);
      d2 = x * x + y * y; d = Math.sqrt(d2); q = -MU / (d2 * d);
    } else {
      for (let j = 0; j < parts.length; j++) {
        const k = parts[j]! * h;
        u += (k / 2) * q * x; v += (k / 2) * q * y;
        x += k * u; y += k * v;
        d2 = x * x + y * y; d = Math.sqrt(d2); q = -MU / (d2 * d);
        u += (k / 2) * q * x; v += (k / 2) * q * y;
      }
    }
    if (avant < 0 && y >= 0 && x > 0) T++;
    E = (u * u + v * v) / 2 - MU / d;
    const g = Math.abs(E / E0 - 1);
    if (g > haut) haut = g;
    if (libre < 0 && E >= 0) libre = i;
    X[i] = x; Y[i] = y; ecart[i] = haut; tours[i] = T;
  }
  return { n, h, x: X, y: Y, ecart, tours, demi: -MU / (2 * E), libre };
}
/** Tours complets et fraction, comptés depuis le départ : la vraie Mercure (Kepler). */
export function vraie(t: number) {
  const { a, e } = ORBITE;
  const tours = (PULSATION * t) / (2 * Math.PI);
  const M = (tours - Math.floor(tours)) * 2 * Math.PI + Math.PI;
  let W = M;
  for (let k = 0; k < 12; k++) W -= (W - e * Math.sin(W) - M) / (1 - e * Math.cos(W));
  const x = -a * (Math.cos(W) - e), y = -a * Math.sqrt(1 - e * e) * Math.sin(W);
  return { x, y, tours: Math.floor(tours) + part(x, y) };
}
const part = (x: number, y: number) => ((Math.atan2(y, x) / (2 * Math.PI)) % 1 + 1) % 1;
/** Avance (+) ou retard (−) de Mercure calculée, en tours. */
export function avance(s: Trajet, i: number) {
  const juste = vraie(i * s.h).tours;
  const calcule = s.tours[i]! + part(s.x[i]!, s.y[i]!);
  const brut = calcule - juste;
  // juste au passage du départ, le compteur et la fraction peuvent différer d’un tour entier
  return Math.abs(brut) > 0.5 && i * s.h < 0.3 ? brut - Math.round(brut) : brut;
}

export const METHODES = [
  { fr: 'Verlet', en: 'Verlet' },
  { fr: 'RK4', en: 'RK4' },
  { fr: 'ordre 4', en: 'order 4' },
] as const;

const pourcent = (v: number, l: Langue) => {
  const p = 100 * v;
  if (p < 0.01) return l === 'fr' ? 'moins de 0,01 %' : 'less than 0.01%';
  if (p >= 100) return l === 'fr' ? 'plus de 100 %' : 'more than 100%';
  return `${nombre(p, l, p < 1 ? 2 : 1)}${l === 'fr' ? ' %' : '%'}`;
};
/** Décalage écrit en degrés sous un quart de tour, en tours au-delà. */
export const decalage = (tours: number, l: Langue) => {
  const t = Math.abs(tours);
  if (t * 360 < 0.5) return l === 'fr' ? 'à moins de 0,5° de sa vraie place' : 'less than 0.5° from its true place';
  const taille = t < 0.25 ? `${nombre(t * 360, l, t * 360 < 10 ? 1 : 0)}°` : `${nombre(t, l, t < 10 ? 1 : 0)} ${l === 'fr' ? (t < 2 ? 'tour' : 'tours') : 'turns'}`;
  return l === 'fr' ? `en ${tours > 0 ? 'avance' : 'retard'} de ${taille}` : `${taille} ${tours > 0 ? 'ahead' : 'behind'}`;
};

const vraieOrbite = Array.from({ length: 121 }, (_, i) => {
  const s = (i * Math.PI) / 60;
  return { x: ORBITE.a * (ORBITE.e + Math.cos(s)), y: ORBITE.a * Math.sqrt(1 - ORBITE.e ** 2) * Math.sin(s) };
});
const IMAGES = 101;
const losange = (x: number, y: number, k = 0.025) => [{ x: x - k, y }, { x, y: y + k }, { x: x + k, y }, { x, y: y - k }];

function mercure(methode: number, jours: number, ans: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const s = trajet(methode, jours, ans);
  const parTour = Math.max(2, Math.ceil(87.97 / AN / s.h));
  // Le dernier intervalle finit à la durée choisie ; ailleurs, des instants étalés sur l’orbite.
  const rang = (i: number) => (i === IMAGES - 1 ? s.n : Math.round((i * s.n) / (IMAGES - 1)));
  const etat = (k: number) => (s.libre >= 0 && k >= s.libre
    ? (fr ? 'Mercure calculée n’est plus retenue par le Soleil' : 'the computed Mercury is no longer held by the Sun')
    : (fr ? `Mercure calculée est ${decalage(avance(s, k), 'fr')}` : `the computed Mercury is ${decalage(avance(s, k), 'en')}`));
  const duree = fr ? `${nombre(ans, 'fr', 0)} an${ans > 1 ? 's' : ''}` : `${nombre(ans, 'en', 0)} year${ans > 1 ? 's' : ''}`;
  const cadence = fr ? (jours === 1 ? 'une force par jour' : `une force tous les ${jours} jours`) : jours === 1 ? 'one force per day' : `one force every ${jours} days`;
  const nom = METHODES[methode]![langue];
  return {
    images: IMAGES,
    dessin: (i) => {
      const k = rang(i);
      const v = vraie(k * s.h);
      const trace = [];
      for (let j = Math.max(0, k - parTour); j <= k; j++) trace.push({ x: s.x[j]!, y: s.y[j]! });
      return {
        x: { min: -0.6, max: 0.6, pas: 0.2, nom: fr ? 'x (ua)' : 'x (au)' },
        y: { min: -0.6, max: 0.6, pas: 0.2, nom: fr ? 'y (ua)' : 'y (au)' },
        egal: true,
        series: [
          { nom: fr ? 'vraie orbite' : 'true orbit', genre: 'reference', points: vraieOrbite },
          { nom: fr ? 'dernier tour calculé' : 'last computed turn', genre: 'second', points: trace },
          { nom: fr ? 'Soleil, en (0 ; 0), et vraie Mercure' : 'Sun, at (0, 0), and true Mercury', genre: 'points', points: [{ x: 0, y: 0 }, { x: v.x, y: v.y }] },
          { nom: fr ? 'Mercure calculée' : 'computed Mercury', genre: 'aire', points: losange(s.x[k]!, s.y[k]!) },
        ],
      };
    },
    instant: (i) => {
      const k = rang(i);
      const [x, y] = [s.x[k]!, s.y[k]!];
      const d = Math.sqrt(x * x + y * y);
      const hors = Math.abs(y) > 0.6 || Math.abs(x) > 0.8;
      const t = nombre(k * s.h, langue, ans === 1 ? 2 : 0);
      const loin = nombre(d, langue, d < 10 ? 2 : 0);
      return fr
        ? `t = ${t} an${k * s.h >= 2 ? 's' : ''} : ${etat(k)}, à ${loin} ua du Soleil${hors ? ', hors du dessin' : ''}. Plus grand écart d’énergie : ${pourcent(s.ecart[k]!, 'fr')}.`
        : `t = ${t} years: ${etat(k)}, ${loin} au from the Sun${hors ? ', outside the drawing' : ''}. Largest energy gap: ${pourcent(s.ecart[k]!, 'en')}.`;
    },
    bilan: (() => {
      const e = pourcent(s.ecart[s.n]!, langue);
      if (s.libre >= 0) {
        const t = s.libre * s.h;
        const quand = t < 1 ? (fr ? 'avant un an' : 'within a year') : t < 2 ? (fr ? 'avant deux ans' : 'within two years') : fr ? `après ${nombre(t, 'fr', 0)} ans` : `after ${nombre(t, 'en', 0)} years`;
        return fr
          ? `${nom}, ${cadence}, ${duree}. Mercure calculée part pour de bon ${quand} : le Soleil ne la retient plus. C’est le calcul qui casse, pas Mercure.`
          : `${nom}, ${cadence}, ${duree}. The computed Mercury leaves for good ${quand}: the Sun no longer holds it. The computation breaks, not Mercury.`;
      }
      const a = nombre(s.demi, langue, 3), A = nombre(ORBITE.a, langue, 3);
      return fr
        ? `${nom}, ${cadence}, ${duree}. Plus grand écart d’énergie : ${e}. Taille de l’orbite à la fin : ${a} ua, au lieu de ${A}. À la fin, ${etat(s.n)}.`
        : `${nom}, ${cadence}, ${duree}. Largest energy gap: ${e}. Size of the orbit at the end: ${a} au, instead of ${A}. At the end, ${etat(s.n)}.`;
    })(),
  };
}
const definitions: Record<string, Definition> = {
  'mercure-mille-ans': {
    titre: { fr: 'Mercure après mille ans de calcul', en: 'Mercury after a thousand computed years' },
    reglages: {
      methode: { nom: { fr: 'Méthode', en: 'Method' }, choix: METHODES.map((nom, valeur) => ({ valeur, nom })), defaut: 1 },
      jours: {
        nom: { fr: 'Une force tous les', en: 'One force every' },
        choix: [
          { valeur: 1, nom: { fr: '1 jour', en: '1 day' } },
          { valeur: 2, nom: { fr: '2 jours', en: '2 days' } },
          { valeur: 4, nom: { fr: '4 jours', en: '4 days' } },
        ],
        defaut: 1,
      },
      ans: {
        nom: { fr: 'Durée', en: 'Duration' },
        choix: [
          { valeur: 1, nom: { fr: '1 an', en: '1 year' } },
          { valeur: 100, nom: { fr: '100 ans', en: '100 years' } },
          { valeur: 1000, nom: { fr: '1 000 ans', en: '1,000 years' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'RK4, une force par jour. Après un an, Mercure calculée n’a que 4,3° d’avance. Où sera-t-elle après mille ans de calcul ?',
        en: 'RK4, one force per day. After one year, the computed Mercury is only 4.3° ahead. Where will it be after a thousand computed years?',
      },
      choix: [
        { fr: 'Sur la même orbite, avec quelques tours d’avance', en: 'On the same orbit, a few turns ahead' },
        { fr: 'Sur une orbite plus petite, près du Soleil', en: 'On a smaller orbit, close to the Sun' },
        { fr: 'Très loin du Soleil, partie pour de bon', en: 'Very far from the Sun, gone for good' },
      ],
      bonne: 2,
      essai: { methode: 1, jours: 1, ans: 1000 },
      consigne: { fr: 'Vérifie : garde RK4 et 1 jour, choisis 1 000 ans, puis va jusqu’à la fin.', en: 'Check it: keep RK4 and 1 day, choose 1,000 years, then go to the end.' },
      explication: {
        fr: 'RK4 perd de l’énergie : l’orbite mesure déjà 0,385 ua après un an, au lieu de 0,387. Plus elle est petite, plus Mercure tourne vite, et le même pas devient trop long. Après 43 ans, un passage près du Soleil la jette dehors. C’est le calcul qui casse. Essaie l’ordre 4, avec autant de forces : l’orbite garde sa taille, mais Mercure finit avec 1,3 tour d’avance.',
        en: 'RK4 loses energy: the orbit already measures 0.385 au after one year, instead of 0.387. The smaller it is, the faster Mercury turns, and the same step becomes too long. After 43 years, a passage near the Sun throws it out. It is the computation that breaks. Try order 4, with as many forces: the orbit keeps its size, but Mercury ends 1.3 turns ahead.',
      },
    },
    calculer: (v, langue) => mercure(v['methode']!, v['jours']!, v['ans']!, langue),
  },
};
export default definitions;

/* ---------- Le Soleil et huit planètes : calcul des tests et des schémas ---------- */

/** JPL Horizons, DE441, 1er janvier 2000 à 12 h (TDB), centre de masse, écliptique J2000 : ua, puis ua/jour. */
export const DEPART = [
  [-0.0071371792, -0.0027959975, 0.0002062985, 0.00000537846, -0.000007406916, -0.000000094343],
  [-0.1372307845, -0.4500836156, -0.0243920085, 0.021371774128, -0.00645539666, -0.002487957758],
  [-0.7254394755, -0.0354503057, 0.0412204805, 0.000803495976, -0.020302625618, -0.000323545859],
  [-0.1842959633, 0.964423355, 0.0002051592, -0.017197730595, -0.003171318777, -0.000000070101],
  [1.3835787426, -0.0162123156, -0.0342613643, 0.000676877981, 0.015179841175, 0.00030155742],
  [3.994039982, 2.9357801095, -0.1015789781, -0.004562935066, 0.006435799094, 0.000075485177],
  [6.3992716804, 6.5671936194, -0.3688701277, -0.004286973414, 0.003882908782, 0.000102853506],
  [14.4247194352, -13.7371174663, -0.2379353893, 0.002683484052, 0.00266528898, -0.000024866406],
  [16.8049097889, -24.9945588868, 0.1274291784, 0.002584652719, 0.001769493904, -0.000096003958],
];
export type Corps = { x: Float64Array; v: Float64Array };
export const depart = (): Corps => ({ x: Float64Array.from(DEPART.flatMap((l) => l.slice(0, 3))), v: Float64Array.from(DEPART.flatMap((l) => l.slice(3).map((u) => u * AN))) });
const C2 = ((299792.458 * 86400 * AN) / UA) ** 2; // vitesse de la lumière au carré, (ua/an)²
/** Accélérations ; `relativite` ajoute le terme du Soleil au premier ordre (dépend aussi des vitesses). */
export function forces(x: Float64Array, v: Float64Array, a: Float64Array, gm: number[], relativite: boolean) {
  const n = gm.length;
  a.fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const X = x[3 * j]! - x[3 * i]!, Y = x[3 * j + 1]! - x[3 * i + 1]!, Z = x[3 * j + 2]! - x[3 * i + 2]!;
    const r2 = X * X + Y * Y + Z * Z, q = 1 / (r2 * Math.sqrt(r2)), p = gm[j]! * q, s = gm[i]! * q;
    a[3 * i]! += p * X; a[3 * i + 1]! += p * Y; a[3 * i + 2]! += p * Z;
    a[3 * j]! -= s * X; a[3 * j + 1]! -= s * Y; a[3 * j + 2]! -= s * Z;
  }
  if (!relativite) return;
  for (let i = 1; i < n; i++) {
    const [X, Y, Z, u, w, z] = [x[3 * i]! - x[0]!, x[3 * i + 1]! - x[1]!, x[3 * i + 2]! - x[2]!, v[3 * i]! - v[0]!, v[3 * i + 1]! - v[1]!, v[3 * i + 2]! - v[2]!];
    const d = Math.sqrt(X * X + Y * Y + Z * Z), k = gm[0]! / (C2 * d ** 3), f = (4 * gm[0]!) / d - (u * u + w * w + z * z), g = 4 * (X * u + Y * w + Z * z);
    a[3 * i]! += k * (f * X + g * u); a[3 * i + 1]! += k * (f * Y + g * w); a[3 * i + 2]! += k * (f * Z + g * z);
  }
}
/** Avance `s` sur place de `n` pas `h`. Avec la relativité, seule RK4 convient : la force dépend de la vitesse. */
export function avancer(methode: number, s: Corps, h: number, n: number, gm: number[] = GM, relativite = false): Corps {
  const { x, v } = s, N = x.length, a = new Float64Array(N);
  if (methode !== 1) {
    forces(x, v, a, gm, false);
    for (let q = 0; q < n; q++) for (const p of PARTS[methode]!) {
      const k = p * h;
      for (let i = 0; i < N; i++) { v[i]! += (k / 2) * a[i]!; x[i]! += k * v[i]!; }
      forces(x, v, a, gm, false);
      for (let i = 0; i < N; i++) v[i]! += (k / 2) * a[i]!;
    }
    return s;
  }
  const y = [0, 1, 2, 3].map(() => new Float64Array(N)), w = [0, 1, 2, 3].map(() => new Float64Array(N)), X = new Float64Array(N);
  for (let q = 0; q < n; q++) {
    for (let k = 0; k < 4; k++) {
      const c = k === 0 ? 0 : k === 3 ? h : h / 2, yk = y[k]!;
      for (let i = 0; i < N; i++) { X[i] = x[i]! + (k ? c * y[k - 1]![i]! : 0); yk[i] = v[i]! + (k ? c * w[k - 1]![i]! : 0); }
      forces(X, yk, w[k]!, gm, relativite);
    }
    for (let i = 0; i < N; i++) {
      x[i]! += (h / 6) * (y[0]![i]! + 2 * y[1]![i]! + 2 * y[2]![i]! + y[3]![i]!);
      v[i]! += (h / 6) * (w[0]![i]! + 2 * w[1]![i]! + 2 * w[2]![i]! + w[3]![i]!);
    }
  }
  return s;
}
/** Position du corps i vue du corps 0. */
export const depuisSoleil = (s: Corps, i: number) => [0, 1, 2].map((k) => s.x[3 * i + k]! - s.x[k]!);
/** Angle (degrés) entre deux directions. */
export function angle(p: number[], q: number[]) {
  const a = Math.hypot(...p), b = Math.hypot(...q);
  return (2 * Math.asin(Math.min(1, Math.hypot(...p.map((u, k) => u / a - q[k]! / b)) / 2)) * 180) / Math.PI;
}
