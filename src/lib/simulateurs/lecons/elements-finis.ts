import type { Point } from '../calculs.ts';
import type { Dessin, Serie } from '../dessin.ts';
import { choix, nombre, type Definition } from '../types.ts';

// Mur en L, vu de dessus. Longueurs en épaisseurs de mur (1 = 20 cm) ; coin intérieur, côté chaud, en (0 ; 0).
// Faces intérieures à 20 °C, faces du dehors à 5 °C, deux bouts coupés sans flux. λ = 1,6 W/(m·K).
const FLUX = 1.6 * 15; // W par mètre de hauteur pour un carré de mur : λ · 15 °C
/** Mur infini : 4 carrés comptés sur les faces intérieures, et 1 − (2/π) ln 2 carré pour le coin. */
export const EXACT = FLUX * (4 + 1 - (2 / Math.PI) * Math.log(2));

export type Forme = 'regulier' | 'etire' | 'resserre';
export type Maillage = { P: Point[]; T: [number, number, number][] };

/** Grille coupée en triangles rectangles : 10 n² triangles, quelle que soit la forme. */
export function mailler(n: number, forme: Forme): Maillage {
  const [nx, ny] = forme === 'etire' ? [2 * n, n / 2] : [n, n];
  const P: Point[] = [], T: Maillage['T'] = [], num = new Map<string, number>();
  for (let j = -ny; j <= 2 * ny; j++)
    for (let i = -nx; i <= 2 * nx; i++) {
      if (i > 0 && j > 0) continue;
      const [x, y] = [i / nx, j / ny], r = Math.max(Math.abs(x), Math.abs(y));
      const k = forme === 'resserre' && r < 1 ? r : 1; // une distance r devient r²
      num.set(`${i} ${j}`, P.push({ x: x * k, y: y * k }) - 1);
    }
  for (let j = -ny; j < 2 * ny; j++)
    for (let i = -nx; i < 2 * nx; i++) {
      if (i >= 0 && j >= 0) continue;
      const s = (a: number, b: number) => num.get(`${i + a} ${j + b}`)!;
      T.push([s(0, 0), s(1, 0), s(1, 1)], [s(0, 0), s(1, 1), s(0, 1)]);
    }
  return { P, T };
}

/** Aire, et gradient des trois tentes d’un triangle. */
function tentes({ P, T }: Maillage, t: number) {
  const [i, j, k] = T[t]!, a = P[i]!, b = P[j]!, c = P[k]!;
  const d = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
  return { aire: d / 2, gx: [(b.y - c.y) / d, (c.y - a.y) / d, (a.y - b.y) / d], gy: [(c.x - b.x) / d, (a.x - c.x) / d, (b.x - a.x) / d] };
}

/** Températures aux nœuds : assemblage, puis gradient conjugué avec préconditionneur diagonal. */
export function resoudre(m: Maillage) {
  const n = m.P.length, L = 9; // au plus 9 cases par ligne de K : le nœud, puis ses voisins
  const colonnes = new Int32Array(n * L), valeurs = new Float64Array(n * L), tailles = new Int32Array(n).fill(1);
  for (let i = 0; i < n; i++) colonnes[i * L] = i;
  for (let t = 0; t < m.T.length; t++) {
    const { aire, gx, gy } = tentes(m, t), tri = m.T[t]!;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const i = tri[a]!, j = tri[b]!, fin = i * L + tailles[i]!;
      let q = i * L;
      while (q < fin && colonnes[q] !== j) q++;
      if (q === fin) { colonnes[q] = j; tailles[i]!++; }
      valeurs[q]! += aire * (gx[a]! * gx[b]! + gy[a]! * gy[b]!);
    }
  }
  const U = new Float64Array(n), libre = new Uint8Array(n);
  m.P.forEach(({ x, y }, i) => {
    const bas = Math.min(x, y);
    if (bas === 0) U[i] = 20;
    else if (bas === -1) U[i] = 5;
    else libre[i] = 1;
  });
  const fois = (v: Float64Array) => {
    const w = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let q = i * L; q < i * L + tailles[i]!; q++) s += valeurs[q]! * v[colonnes[q]!]!;
      w[i] = s;
    }
    return w;
  };
  const r = fois(U).map((v, i) => (libre[i] ? -v : 0)), z = r.map((v, i) => v / valeurs[i * L]!), p = z.slice();
  const scalaire = (u: Float64Array, v: Float64Array) => { let s = 0; for (let i = 0; i < n; i++) s += u[i]! * v[i]!; return s; };
  let rz = scalaire(r, z);
  const debut = rz;
  for (let tour = 0; tour < 400 && rz > 1e-16 * debut; tour++) {
    const Kp = fois(p).map((v, i) => (libre[i] ? v : 0)), pas = rz / scalaire(p, Kp);
    for (let i = 0; i < n; i++) { U[i]! += pas * p[i]!; r[i]! -= pas * Kp[i]!; z[i] = r[i]! / valeurs[i * L]!; }
    const suivant = scalaire(r, z);
    for (let i = 0; i < n; i++) p[i] = z[i]! + (suivant / rz) * p[i]!;
    rz = suivant;
  }
  return { U, inconnues: libre.reduce((a, b) => a + b, 0), flux: (1.6 * scalaire(U, fois(U))) / 15 };
}

// Solution exacte du mur infini, par transformation conforme. ζ = x + iy est la position, W = φ + iψ un second complexe,
// avec T = 20 + 15 ψ. On admet : s = √tanh(πW/2), ζ = (2/π)(artanh s − arctan s), dζ/dW = s, et ∇T = 15 (Im(1/s) ; Re(1/s)).
// Tout est écrit en nombres simples, sans tableaux : ce calcul est refait des milliers de fois.
/** Gradient exact de T au point (x ; y), en °C par épaisseur de mur. */
export function gradientExact(x: number, y: number): [number, number] {
  if (y > x) { const [a, b] = gradientExact(y, x); return [b, a]; } // le mur est symétrique
  // Départ : la loi du coin si on en est proche, sinon le mur droit. Puis la méthode de Newton sur W = wa + i wb.
  const d = Math.hypot(x, y), k = 2 / Math.PI;
  let wa = Math.max(x - 0.28, 0.4 * (x - y)), wb = y, sa = 1, sb = 0;
  if (d < 0.5) {
    const r = Math.cbrt((3 * Math.PI * d) / 4), u = (2 * Math.atan2(y, x)) / 3;
    wa = k * r * r * Math.cos(u);
    wb = k * r * r * Math.sin(u);
  }
  for (let tour = 0; tour < 40; tour++) {
    // s, racine de partie réelle positive
    const e = Math.exp(Math.PI * wa), c = Math.PI * wb, bas = (e + 1 / e) / 2 + Math.cos(c);
    const ta = (e - 1 / e) / 2 / bas, tb = Math.sin(c) / bas, rt = Math.sqrt(ta * ta + tb * tb);
    sa = Math.sqrt((rt + ta) / 2);
    sb = sa > 0 ? tb / (2 * sa) : -Math.sqrt(rt);
    // position qui correspond à s ; si |s| > 1, on passe par 1/s pour garder la précision près du coin extérieur
    const n2 = sa * sa + sb * sb, petit = n2 <= 1, p = petit ? sa : sa / n2, q = petit ? sb : -sb / n2;
    const haut = Math.log(((1 + p) * (1 + p) + q * q) / ((1 - p) * (1 - p) + q * q)) / 4, angle = Math.atan2(2 * q, 1 - p * p - q * q) / 2;
    const id = Math.log(((1 - q) * (1 - q) + p * p) / ((1 + q) * (1 + q) + p * p)) / 4, arc = Math.atan2(2 * p, 1 - p * p - q * q) / 2;
    const ex = x - (petit ? k * (haut - arc) : k * (haut + arc) - 1), ey = y - (petit ? k * (angle + id) : k * (angle - id) - 1);
    // pas de Newton : (position voulue − position) / s
    const pa = (ex * sa + ey * sb) / n2, pb = (ey * sa - ex * sb) / n2;
    wa += pa;
    wb += pb;
    if (Math.abs(pa) + Math.abs(pb) < 1e-5 * (1e-6 + Math.abs(wa) + Math.abs(wb))) break;
  }
  const n2 = sa * sa + sb * sb;
  return [(-15 * sb) / n2, (15 * sa) / n2];
}

// Quadrature de Gauss de degré 5 sur un triangle : sept points.
const R15 = Math.sqrt(15), [A1, A2, W1, W2] = [(6 - R15) / 21, (6 + R15) / 21, (155 - R15) / 1200, (155 + R15) / 1200];
const POINTS: [number, number, number][] = [[1 / 3, 1 / 3, 9 / 40], ...([[A1, W1], [A2, W2]] as const).flatMap(([a, w]): [number, number, number][] => [[a, a, w], [1 - 2 * a, a, w], [a, 1 - 2 * a, w]])];
/** Loin du coin, trois points et le degré 2 suffisent. */
const TROIS: typeof POINTS = [[1 / 6, 1 / 6, 1 / 3], [2 / 3, 1 / 6, 1 / 3], [1 / 6, 2 / 3, 1 / 3]];
type Trio = [Point, Point, Point];
const milieu = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
/** Intégrale de |∇T − g|² sur un triangle ; coupé vers le coin intérieur, où ∇T est infini. */
function ecart([a, b, c]: Trio, aire: number, gx: number, gy: number, fin: number): number {
  const coin = [a, b, c].findIndex((p) => Math.abs(p.x) + Math.abs(p.y) < 1e-12);
  if (coin >= 0 && fin > 0) {
    const [ab, bc, ca] = [milieu(a, b), milieu(b, c), milieu(c, a)];
    return ([[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]] as Trio[]).reduce((s, t, k) => s + ecart(t, aire / 4, gx, gy, k === coin ? fin - 1 : 0), 0);
  }
  let s = 0;
  for (const [u, v, w] of Math.hypot(a.x, a.y) > 0.2 ? TROIS : POINTS) {
    const [ex, ey] = gradientExact(a.x + u * (b.x - a.x) + v * (c.x - a.x), a.y + u * (b.y - a.y) + v * (c.y - a.y));
    s += w * ((ex - gx) ** 2 + (ey - gy) ** 2);
  }
  return s * aire;
}

/** Écart de flux dû à chaque triangle (W par mètre) : λ ∫ |∇erreur|² / 15 °C. Leur somme est flux calculé − flux exact. */
export function ecarts(m: Maillage, U: Float64Array, symetrique = false) {
  const vus = new Map<string, number>(); // un maillage symétrique : la moitié des triangles suffit
  return m.T.map((tri, t) => {
    const [cx, cy] = [tri.reduce((s, i) => s + m.P[i]!.x, 0), tri.reduce((s, i) => s + m.P[i]!.y, 0)];
    const jumeau = symetrique ? `${Math.min(cx, cy).toFixed(6)} ${Math.max(cx, cy).toFixed(6)}` : String(t), connu = vus.get(jumeau);
    if (connu !== undefined) return connu;
    const { aire, gx, gy } = tentes(m, t);
    const [x, y] = [gx, gy].map((g) => tri.reduce((s, i, k) => s + U[i]! * g[k]!, 0));
    const part = (1.6 * ecart(tri.map((i) => m.P[i]!) as Trio, aire, x!, y!, 5)) / 15;
    vus.set(jumeau, part);
    return part;
  });
}

/** Le plus petit groupe de triangles qui porte la moitié de l’écart ; deux triangles jumeaux restent ensemble. */
export function moitie(e: number[]) {
  const ordre = e.map((_, t) => t).sort((a, b) => e[b]! - e[a]!), total = e.reduce((a, b) => a + b, 0);
  let [k, s] = [0, 0];
  while (k < ordre.length && (s < total / 2 || e[ordre[k]!]! > e[ordre[k - 1]!]! * (1 - 1e-6))) s += e[ordre[k++]!]!;
  return ordre.slice(0, k);
}

/** Tous les côtés en un seul trait : chacun est suivi une fois dans chaque sens, donc rien n’est rempli. */
function traits({ P, T }: Maillage): Point[] {
  const voisins = P.map(() => new Set<number>());
  for (const [a, b, c] of T) for (const [u, v] of [[a, b], [b, c], [c, a]] as const) { voisins[u]!.add(v); voisins[v]!.add(u); }
  const sortie: Point[] = [], pile = [0];
  while (pile.length) {
    const i = pile.at(-1)!, [j] = voisins[i]!;
    sortie.push(P[i]!);
    if (j === undefined) pile.pop();
    else { voisins[i]!.delete(j); voisins[j]!.delete(i); pile.push(j); }
  }
  return sortie;
}
const cm = ({ x, y }: Point): Point => ({ x: 20 * x, y: 20 * y });
const FORMES: Forme[] = ['regulier', 'etire', 'resserre'];

export function etudier(triangles: number, forme: Forme, erreur = true) {
  const m = mailler(Math.sqrt(triangles / 10), forme), s = resoudre(m), e = erreur ? ecarts(m, s.U, forme !== 'etire') : [], choisis = moitie(e);
  const aire = choisis.reduce((a, t) => a + tentes(m, t).aire, 0) / 5;
  const loin = Math.max(...choisis.flatMap((t) => m.T[t]!.map((i) => 20 * Math.hypot(m.P[i]!.x, m.P[i]!.y))));
  return { m, ...s, e, choisis, aire, loin };
}

const definitions: Record<string, Definition> = {
  'maillage-du-mur-d-angle': {
    titre: { fr: 'Le mur d’angle et son maillage', en: 'The corner wall and its mesh' },
    reglages: {
      triangles: { nom: { fr: 'Nombre de triangles', en: 'Number of triangles' }, choix: choix([40, 160, 640], ''), defaut: 160 },
      forme: {
        nom: { fr: 'Forme du maillage', en: 'Shape of the mesh' },
        choix: [
          { valeur: 0, nom: { fr: 'régulier', en: 'regular' } },
          { valeur: 1, nom: { fr: 'étiré', en: 'stretched' } },
          { valeur: 2, nom: { fr: 'resserré', en: 'graded' } },
        ],
        defaut: 0,
      },
      voir: {
        nom: { fr: 'Montrer', en: 'Show' },
        choix: [{ valeur: 0, nom: { fr: 'le maillage', en: 'the mesh' } }, { valeur: 1, nom: { fr: 'l’erreur', en: 'the error' } }],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Avec 640 triangles réguliers, le flux calculé est un peu trop grand. D’où vient la moitié de cet écart ?',
        en: 'With 640 regular triangles, the computed heat flow is slightly too large. Where does half of that gap come from?',
      },
      choix: [
        { fr: 'De la moitié des triangles, répartis dans tout le mur', en: 'From half of the triangles, spread over the whole wall' },
        { fr: 'De quelques triangles autour du coin extérieur, côté dehors', en: 'From a few triangles around the outer corner, on the outdoor side' },
        { fr: 'De quelques triangles autour du coin intérieur, côté chaud', en: 'From a few triangles around the inner corner, on the room side' },
      ],
      bonne: 2,
      essai: { triangles: 640, forme: 0, voir: 1 },
      consigne: { fr: 'Choisis 640 triangles, un maillage régulier, et montre l’erreur.', en: 'Choose 640 triangles, a regular mesh, and show the error.' },
      explication: {
        fr: 'Quatre triangles sur 640 suffisent : 0,6 % du mur, à 3,5 cm au plus du coin intérieur. Là, la température varie de plus en plus vite quand on approche du coin. Un triangle n’a qu’une seule pente : il ne peut pas suivre. Essaie ensuite le maillage resserré.',
        en: 'Four triangles out of 640 are enough: 0.6% of the wall, at most 3.5 cm from the inner corner. There, the temperature varies faster and faster as you approach the corner. A triangle has a single slope: it cannot follow. Then try the graded mesh.',
      },
    },
    calculer: (v, langue) => {
      const { m, inconnues, flux, choisis, aire, loin } = etudier(v['triangles']!, FORMES[v['forme']!]!, v['voir'] === 1);
      const n = (x: number, d = 0) => nombre(x, langue, d), fr = langue === 'fr', N = m.T.length;
      const series: Serie[] = [{ nom: fr ? 'côtés des triangles' : 'triangle sides', genre: 'aire', points: traits(m).map(cm) }];
      // Trois couches : la couleur ressort sur le blanc des autres triangles.
      if (v['voir']) choisis.forEach((t, k) => { for (let c = 0; c < 3; c++) series.push({ nom: k + c ? '' : fr ? 'triangles qui portent la moitié de l’écart' : 'triangles that carry half of the gap', genre: 'aire', points: m.T[t]!.map((i) => cm(m.P[i]!)) }); });
      const dessin: Dessin = {
        x: { min: -20, max: 40, pas: 20, nom: 'x (cm)' },
        y: { min: -22, max: 42, pas: 20, nom: fr ? 'y (cm). Intérieur à 20 °C en haut à droite' : 'y (cm). Room at 20 °C, top right', debut: -20 },
        series, egal: true,
      };
      const ecart = flux - EXACT, part = n(aire * 100, 1), d = n(loin, 1);
      const traverse = loin > 28; // le coin extérieur est à 28,3 cm du coin intérieur
      return {
        images: 1,
        dessin: () => dessin,
        instant: () => fr
          ? `${N} triangles, ${inconnues} températures inconnues. Dehors, à gauche et en bas : 5 °C.`
          : `${N} triangles, ${inconnues} unknown temperatures. Outdoors, on the left and at the bottom: 5 °C.`,
        bilan: v['voir']
          ? fr
            ? `La moitié de l’écart de flux vient de ${choisis.length} triangles sur ${N}. Ils couvrent ${part} % du mur${traverse ? `. Les plus éloignés touchent le coin extérieur, à ${d} cm du coin intérieur.` : `, à ${d} cm au plus du coin intérieur.`}`
            : `Half of the gap in heat flow comes from ${choisis.length} of the ${N} triangles. They cover ${part}% of the wall${traverse ? `. The farthest ones touch the outer corner, ${d} cm from the inner corner.` : `, at most ${d} cm from the inner corner.`}`
          : fr
            ? `Flux calculé : ${n(flux, 2)} W par mètre de hauteur. Flux exact : ${n(EXACT, 2)}. Écart : ${n(ecart, 2)}.`
            : `Computed heat flow: ${n(flux, 2)} W per metre of height. Exact: ${n(EXACT, 2)}. Gap: ${n(ecart, 2)}.`,
      };
    },
  },
};
export default definitions;
