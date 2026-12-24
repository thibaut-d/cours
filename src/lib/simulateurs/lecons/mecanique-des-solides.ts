import type { Point } from '../calculs.ts';
import type { Dessin, Serie } from '../dessin.ts';
import { choix, nombre, type Definition } from '../types.ts';

// Plaque d’acier de 200 × 100 × 10 mm, percée au centre d’un trou rond, tirée à ses deux bouts selon x.
// Longueurs en mm, forces en kN, contraintes en MPa. Contraintes planes, matériau élastique linéaire et isotrope.
export const LIMITE = 235; // limite d’élasticité de l’acier S235, MPa
const SECTION = 100 * 10, NZ = 10; // mm² sans trou ; nombre de puissances négatives

// Solution calculée d’avance : φ′(z) = Σ aₖ (z/e)ᵏ, avec k = 0, 2, … 48 (e = 100 mm), puis k = −2, −4, … −20 (e = rayon).
// Coefficients, pour une traction de 1 : python scripts/simulation/mecanique-des-solides.py --coefs. Le bord du trou est
// libre exactement ; les autres bords le sont à 0,4 % près de la traction. Aucun maillage : les éléments finis servent de contrôle.
const COEFS: Record<number, number[]> = {
  5: [0.2505209, 0.014204882, -0.047362422, 0.10397845, -0.17407052, 0.25089167, -0.31812557, 0.3629339, -0.38188942, 0.38243099, -0.3714365,
    0.34948743, -0.31417874, 0.26537804, -0.20776159, 0.14948619, -0.098613992, 0.059732928, -0.033185063, 0.016689364, -0.0073582868, 0.0026976227,
    -0.00076123024, 0.00014592722, -1.4300691e-5, -0.50863678, 0.0001220023, -8.7858871e-7, 3.9137799e-9, -1.4171849e-11, 4.0190191e-14, -8.623821e-17,
    1.2802868e-19, -1.1831851e-22, 5.3994859e-26],
  10: [0.25203169, 0.05876434, -0.19355733, 0.4217284, -0.70127498, 1.0070864, -1.2773672, 1.4646452, -1.5561705, 1.5797518, -1.5600743, 1.4972583,
    -1.3791438, 1.2009419, -0.97597464, 0.73316753, -0.505741, 0.3183128, -0.18092521, 0.091124147, -0.039421896, 0.013983086, -0.003792687, 0.00069811469,
    -6.5796394e-5, -0.53555023, 0.001956636, -5.5444545e-5, 9.6788093e-7, -1.3805443e-8, 1.5474433e-10, -1.3166372e-12, 7.7477195e-15, -2.8335412e-17,
    5.1194321e-20],
  20: [0.25728528, 0.26951797, -0.84897478, 1.8007622, -2.9261756, 4.1580118, -5.3027017, 6.2300565, -6.9065603, 7.4179018, -7.818302, 8.0619802,
    -8.0377001, 7.6324948, -6.7958161, 5.5849726, -4.1699049, 2.7818038, -1.6275436, 0.81668684, -0.34154077, 0.11437534, -0.028827649, 0.0048853557,
    -0.00042156454, -0.66002463, 0.03174259, -0.0033687978, 0.00021591206, -1.1535137e-5, 4.904482e-7, -1.6028039e-8, 3.6016726e-10, -4.9619247e-12,
    3.3677485e-14],
  30: [0.26276226, 0.79300046, -2.4146312, 5.110299, -8.4552557, 12.500104, -16.929651, 21.521672, -26.208257, 31.138069, -36.229455, 40.888232,
    -44.051009, 44.50231, -41.427474, 34.958661, -26.33128, 17.432859, -9.9774514, 4.8395453, -1.9383281, 0.6175322, -0.14743477, 0.023609679, -0.0019225296,
    -0.95153777, 0.17599268, -0.03924914, 0.0052912534, -0.00062165202, 5.9477465e-5, -4.4100383e-6, 2.2270546e-7, -6.7843449e-9, 1.0135485e-10],
};

type C = [number, number];
const fois = ([a, b]: C, [c, d]: C): C => [a * c - b * d, a * d + b * c];
/** Contraintes [σx, σy, τ] au point (x ; y), pour une traction de 1 loin du trou (formules de Kolosov et Muskhelishvili). */
export function contraintes(R: number, x: number, y: number): [number, number, number] {
  const a = COEFS[R]!, n = a.length, z: C = [x, y], r2 = x * x + y * y, inv: C = [x / r2, -y / r2];
  let [f, g, d]: [C, C, C] = [[0, 0], [0, 0], [0, 0]]; // φ′, son conjugué prolongé, puis z·φ″
  const somme = (debut: number, fin: number, signe: 1 | -1, e: number) => {
    const w: C = signe > 0 ? [z[0] / e, z[1] / e] : [inv[0] * e, inv[1] * e], v: C = [(inv[0] * R * R) / e, (inv[1] * R * R) / e];
    const w2 = fois(w, w), v1 = signe > 0 ? v : ([z[0] / R, z[1] / R] as C), v2 = fois(v1, v1);
    let p: C = signe > 0 ? [1, 0] : w2, q: C = signe > 0 ? [1, 0] : v2;
    for (let i = debut; i < fin; i++) {
      const k = signe * 2 * (signe > 0 ? i : i - debut + 1), c = a[i]!;
      f = [f[0] + c * p[0], f[1] + c * p[1]];
      g = [g[0] + c * q[0], g[1] + c * q[1]];
      d = [d[0] + c * k * p[0], d[1] + c * k * p[1]];
      p = fois(p, w2);
      q = fois(q, v2);
    }
  };
  somme(0, n - NZ, 1, 100);
  somme(n - NZ, n, -1, R);
  // w = 2 (z̄ φ″ + ψ′), avec ψ′ = (R²/z²)(φ′ + φ̄′(R²/z) − z φ″)
  const zz = fois(inv, inv), u = fois(zz, [f[0] + g[0] - d[0], f[1] + g[1] - d[1]]), t = fois(fois([x, -y], inv), d);
  const w: C = [2 * (t[0] + R * R * u[0]), 2 * (t[1] + R * R * u[1])];
  return [2 * f[0] - w[0] / 2, 2 * f[0] + w[0] / 2, w[1] / 2];
}
export const mises = ([a, b, t]: [number, number, number]) => Math.sqrt(a * a - a * b + b * b + 3 * t * t);

/** Contour, dans la moitié haute, de la zone où von Mises dépasse `seuil` : du bord du trou vers l’extérieur. */
export function zone(R: number, seuil: number): Point[] {
  const dedans: Point[] = [], dehors: Point[] = [];
  const v = (r: number, u: number) => mises(contraintes(R, r * Math.cos(u), r * Math.sin(u))) - seuil;
  // Premier angle, depuis l’axe de la traction, où le bord du trou dépasse le seuil.
  let [bas, haut] = [Math.PI / 6, Math.PI / 2];
  for (let i = 0; i < 25; i++) { const m = (bas + haut) / 2; if (v(R, m) > 0) haut = m; else bas = m; }
  for (let i = 0; i <= 24; i++) {
    const u = haut + ((Math.PI / 2 - haut) * i) / 24, max = 50 / Math.sin(u);
    let r = R, p = (max - R) / 40;
    while (r + p < max && v(r + p, u) > 0) r += p;
    for (let k = 0; k < 6; k++) { p /= 2; if (r + p < max && v(r + p, u) > 0) r += p; }
    dedans.push({ x: R * Math.cos(u), y: R * Math.sin(u) });
    dehors.push({ x: r * Math.cos(u), y: r * Math.sin(u) });
  }
  // Aller par le bord du trou, retour par l’extérieur ; la moitié gauche est le même contour, retourné.
  return [...dedans, ...dedans.toReversed().map((p) => ({ x: -p.x, y: p.y })), ...dehors.map((p) => ({ x: -p.x, y: p.y })), ...dehors.toReversed()];
}

export const etudier = (R: number, force: number) => {
  const loin = (force * 1000) / SECTION, haut = loin * contraintes(R, 0, R)[0], face = loin * contraintes(R, R, 0)[1];
  return { loin, haut, face, coefficient: LIMITE / haut };
};

const cercle = (R: number): Point[] => Array.from({ length: 61 }, (_, i) => ({ x: R * Math.cos((i * Math.PI) / 30), y: R * Math.sin((i * Math.PI) / 30) }));
const PLAQUE: Point[] = [{ x: -100, y: -50 }, { x: 100, y: -50 }, { x: 100, y: 50 }, { x: -100, y: 50 }, { x: -100, y: -50 }];
const retourner = (p: Point[]) => p.map(({ x, y }) => ({ x, y: -y }));

const definitions: Record<string, Definition> = {
  'plaque-trouee': {
    titre: { fr: 'La plaque trouée que l’on tire', en: 'Pulling the plate with a hole' },
    reglages: {
      rayon: { nom: { fr: 'Rayon du trou', en: 'Hole radius' }, choix: choix([5, 10, 20, 30], 'mm'), defaut: 10 },
      force: { nom: { fr: 'Force', en: 'Force' }, choix: choix([20, 40, 60, 80], 'kN'), defaut: 60 },
      voir: { nom: { fr: 'Montrer', en: 'Show' }, choix: [{ valeur: 0, nom: { fr: 'la plaque', en: 'the plate' } }, { valeur: 1, nom: { fr: 'les contraintes', en: 'the stresses' } }], defaut: 0 },
    },
    prediction: {
      question: { fr: 'On tire la plaque vers la gauche et vers la droite. Où la contrainte de von Mises est-elle la plus forte ?', en: 'The plate is pulled to the left and to the right. Where is the von Mises stress highest?' },
      choix: [
        { fr: 'au bord du trou, à gauche et à droite', en: 'at the edge of the hole, on the left and right' },
        { fr: 'au bord du trou, en haut et en bas', en: 'at the edge of the hole, at the top and bottom' },
        { fr: 'aux deux bouts, là où l’on tire', en: 'at both ends, where we pull' },
      ],
      bonne: 1,
      essai: { rayon: 10, force: 60, voir: 1 },
      consigne: { fr: 'Garde un rayon de 10 mm et 60 kN, puis montre les contraintes.', en: 'Keep a radius of 10 mm and 60 kN, then show the stresses.' },
      explication: {
        fr: 'C’est en haut et en bas du trou : 189 MPa, contre 60 MPa là où l’on tire. À gauche et à droite du trou, le métal est même un peu comprimé : 67 MPa. Essaie maintenant un trou de 5 mm de rayon : le maximum ne baisse presque pas.',
        en: 'It is at the top and bottom of the hole: 189 MPa, against 60 MPa where we pull. On the left and right of the hole, the metal is even slightly compressed: 67 MPa. Now try a hole with a radius of 5 mm: the maximum hardly drops.',
      },
    },
    calculer: ({ rayon = 10, force = 60, voir = 0 }, langue) => {
      const fr = langue === 'fr', { loin, haut, face, coefficient } = etudier(rayon, force), n = (v: number, c = 0) => nombre(v, langue, c);
      const series: Serie[] = [];
      if (voir) {
        const moitie = zone(rayon, (0.5 * haut) / loin);
        series.push(
          { nom: fr ? 'plus de la moitié du maximum' : 'over half the maximum', genre: 'aire', points: moitie }, { nom: '', genre: 'aire', points: retourner(moitie) },
          { nom: fr ? 'contrainte la plus forte' : 'highest stress', genre: 'points', points: [{ x: 0, y: rayon }, { x: 0, y: -rayon }] },
        );
      }
      series.push(
        { nom: fr ? 'plaque et trou' : 'plate and hole', genre: 'second', points: PLAQUE }, { nom: '', genre: 'second', points: cercle(rayon) },
        { nom: fr ? 'force' : 'force', genre: 'fleches', points: [-30, 0, 30].flatMap((y) => [{ x: 84, y }, { x: 104, y }, { x: -84, y }, { x: -104, y }]) },
      );
      const vue: Dessin = { x: { min: -105, max: 105, pas: 50, nom: 'x (mm)' }, y: { min: -70, max: 70, pas: 50, debut: -50, nom: 'y (mm)' }, egal: true, series };
      const tient = coefficient >= 1;
      const etat = voir
        ? fr ? `${tient ? 'Au' : 'Dans le modèle élastique, au'} plus ${n(haut)} MPa, en haut et en bas du trou. Zone colorée : plus de la moitié de ce maximum.` : `${tient ? 'At' : 'In the elastic model, at'} most ${n(haut)} MPa, at the top and bottom of the hole. Coloured area: over half of this maximum.`
        : fr ? `Aux deux bouts, la plaque reçoit ${n(loin)} MPa.` : `At both ends, the plate receives ${n(loin)} MPa.`;
      const verdict = tient
        ? fr ? `C’est sous la limite de l’acier, 235 MPa : coefficient de sécurité ${n(coefficient, 2)}.` : `This is below the limit of the steel, 235 MPa: safety factor ${n(coefficient, 2)}.`
        : fr ? 'C’est au-dessus de la limite de l’acier, 235 MPa. Là, le métal garderait une déformation, et ce calcul élastique ne dit plus ce qui se passe.' : 'This is above the limit of the steel, 235 MPa. There, the metal would keep some deformation, and this elastic calculation no longer says what happens.';
      const bilan = voir
        ? fr
          ? `Maximum : ${n(haut)} MPa, soit ${n(haut / loin, 2)} fois les ${n(loin)} MPa des bouts. À gauche et à droite du trou : ${n(-face)} MPa, en compression. ${verdict}`
          : `Maximum: ${n(haut)} MPa, or ${n(haut / loin, 2)} times the ${n(loin)} MPa at the ends. On the left and right of the hole: ${n(-face)} MPa, in compression. ${verdict}`
        : fr
          ? `Trou de ${n(rayon)} mm de rayon, ${n(force)} kN répartis sur chaque bout de 100 × 10 mm : ${n(loin)} MPa. Fais ta prédiction, puis montre les contraintes.`
          : `Hole with a radius of ${n(rayon)} mm, ${n(force)} kN spread over each 100 × 10 mm end: ${n(loin)} MPa. Make your prediction, then show the stresses.`;
      return { images: 1, dessin: () => vue, instant: () => etat, bilan };
    },
  },
};
export default definitions;
