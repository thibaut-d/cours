// Dessin d’un simulateur en SVG, le même à la construction du site et dans le navigateur.
import type { Point } from './calculs.ts';

/**
 * - `calcul` : trait de couleur, avec un point par valeur s’il y en a peu ; `reference` : trait en tirets ;
 * - `second` : trait plein sombre ; `points` : points seuls ;
 * - `aire` : polygone rempli ; `fleches` : une flèche par paire de points (départ, arrivée).
 */
export type Genre = 'calcul' | 'reference' | 'second' | 'points' | 'aire' | 'fleches';
export type Serie = { nom: string; genre: Genre; points: Point[] };
/** Avec `log`, `min` et `max` sont des puissances de dix exactes ; `pas` compte alors en décades. `debut` : première graduation, si ce n’est pas `min`. */
export type Axe = { min: number; max: number; pas: number; nom: string; log?: boolean; debut?: number };
/** `egal` : même échelle sur les deux axes (l’axe x est élargi autour de son milieu). */
export type Dessin = { x: Axe; y: Axe; series: Serie[]; egal?: boolean };
/** Quand un graphique n’apprend rien : au plus 8 lignes et 4 colonnes de textes courts. `fort` : ligne mise en avant. */
export type Tableau = { entetes: string[]; lignes: string[][]; fort?: number };
export type Vue = Dessin | Tableau;
export const estTableau = (v: Vue): v is Tableau => 'lignes' in v;

const L = 360;
const H = 270;
const CADRE = { x: 42, y: 30, l: 306, h: 196 };
const r = (n: number) => Math.round(n * 10) / 10;
const echapper = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

function graduations(a: Axe): number[] {
  const sortie: number[] = [];
  if (a.log) {
    for (let e = Math.round(Math.log10(a.min)); e <= Math.round(Math.log10(a.max)); e += a.pas) sortie.push(10 ** e);
    return sortie;
  }
  for (let v = a.debut ?? a.min; v <= a.max + 1e-9 * a.pas; v += a.pas) sortie.push(Number(v.toPrecision(10)));
  return sortie;
}

/** Traits fins 2 à 9 d’un axe logarithmique de trois décades au plus ; 2 et 5 sont écrits s’il n’y en a qu’une. */
function fines(a: Axe): { v: number; ecrit: boolean }[] {
  const decades = a.log ? Math.round(Math.log10(a.max / a.min)) : 0;
  if (decades < 1 || decades > 3) return [];
  return Array.from({ length: decades }, (_, d) => [2, 3, 4, 5, 6, 7, 8, 9].map((k) => ({ v: Number((k * a.min * 10 ** d).toPrecision(6)), ecrit: decades === 1 && (k === 2 || k === 5) }))).flat();
}

/** Position d’une valeur sur un axe, de 0 à 1. */
const part = (a: Axe, v: number) =>
  a.log ? Math.log10(Math.max(v, 1e-300) / a.min) / Math.log10(a.max / a.min) : (v - a.min) / (a.max - a.min);

const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function etiquette(a: Axe, v: number, langue: string): string {
  if (a.log && (v >= 1e4 || v < 1e-2)) {
    const e = Math.round(Math.log10(v));
    return `10${e < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((c) => EXPOSANTS[Number(c)]).join('')}`;
  }
  return v.toLocaleString(langue, { maximumFractionDigits: 6 }).replace('-', '−');
}

function tableau({ entetes, lignes, fort }: Tableau): string {
  // Chaque colonne reçoit une largeur proportionnelle à son texte le plus long.
  const longueurs = entetes.map((e, i) => Math.max(4, ...[e, ...lignes.map((l) => l[i] ?? '')].map((t) => [...t].length)) + 1.5);
  const total = longueurs.reduce((a, b) => a + b, 0);
  const debuts = longueurs.map((_, i) => 8 + ((L - 12) * longueurs.slice(0, i).reduce((a, b) => a + b, 0)) / total);
  const ligne = (cases: string[], y: number, gras: boolean) =>
    cases.map((c, i) => `<text x="${r(debuts[i] ?? 8)}" y="${y}"${gras ? ' font-weight="700"' : ''}>${echapper(c)}</text>`).join('');
  return (
    ligne(entetes, 24, true) +
    `<path class="grille" d="M8 33H${L - 8}"/>` +
    lignes.map((l, i) => (i === fort ? `<rect class="fort" x="2" y="${40 + i * 28}" width="${L - 4}" height="27"/>` : '') + ligne(l, 59 + i * 28, i === fort)).join('')
  );
}

/** Contenu de l’élément `<svg viewBox="0 0 360 270">`. Le tracé est coupé au bord de sa zone. */
export function dessiner(vue: Vue, langue: string): string {
  if (estTableau(vue)) return tableau(vue);
  const { y, series } = vue;
  let { x } = vue;
  // La marge de gauche s’élargit pour les grands nombres (« 1,000 »).
  const large = Math.max(CADRE.x, 12 + 8.4 * Math.max(...graduations(y).map((v) => [...etiquette(y, v, langue)].length)));
  const ZONE = { ...CADRE, x: large, l: CADRE.x + CADRE.l - large };
  if (vue.egal) {
    const demi = ((y.max - y.min) * ZONE.l) / ZONE.h / 2;
    const milieu = (x.min + x.max) / 2;
    x = { ...x, min: milieu - demi, max: milieu + demi };
  }
  const borne = (v: number) => Math.max(-9999, Math.min(9999, v)); // une valeur énorme sort du cadre sans casser le tracé
  const px = (v: number) => borne(part(x, v) * ZONE.l);
  const py = (v: number) => borne(ZONE.h - part(y, v) * ZONE.h);
  const gradX = vue.egal ? graduations({ ...x, min: Math.ceil(x.min / x.pas) * x.pas }) : graduations(x);
  const etX = (v: number) => `<text x="${r(ZONE.x + px(v))}" y="${ZONE.y + ZONE.h + 18}" text-anchor="middle">${etiquette(x, v, langue)}</text>`;
  const etY = (v: number) => `<text x="${ZONE.x - 6}" y="${r(ZONE.y + py(v) + 5)}" text-anchor="end">${etiquette(y, v, langue)}</text>`;
  const axes = [
    ...fines(x).map(({ v, ecrit }) => `<path class="grille fine" d="M${r(ZONE.x + px(v))} ${ZONE.y}v${ZONE.h}"/>${ecrit ? etX(v) : ''}`),
    ...fines(y).map(({ v, ecrit }) => `<path class="grille fine" d="M${ZONE.x} ${r(ZONE.y + py(v))}h${ZONE.l}"/>${ecrit ? etY(v) : ''}`),
    ...gradX.map((v) => `<path class="grille" d="M${r(ZONE.x + px(v))} ${ZONE.y}v${ZONE.h}"/>${etX(v)}`),
    ...graduations(y).map((v) => `<path class="grille" d="M${ZONE.x} ${r(ZONE.y + py(v))}h${ZONE.l}"/>${etY(v)}`),
    `<text x="4" y="16">${echapper(y.nom)}</text>`,
    `<text x="${ZONE.x + ZONE.l}" y="${H - 6}" text-anchor="end">${echapper(x.nom)}</text>`,
  ].join('');
  const traces = series
    .map((s) => {
      const pts = s.points.map((p) => [r(px(p.x)), r(py(p.y))] as const);
      if (!pts.length) return '';
      if (s.genre === 'fleches') {
        let sortie = '';
        for (let i = 0; i + 1 < pts.length; i += 2) {
          const [[x1, y1], [x2, y2]] = [pts[i]!, pts[i + 1]!];
          const d = Math.hypot(x2 - x1, y2 - y1);
          if (d < 1) continue;
          const [ux, uy, t] = [(x2 - x1) / d, (y2 - y1) / d, Math.min(12, d / 2)];
          sortie += `<path class="fleches" d="M${x1} ${y1}L${r(x2 - ux * t)} ${r(y2 - uy * t)}"/><path class="pointe" d="M${x2} ${y2}L${r(x2 - ux * t - uy * t * 0.5)} ${r(y2 - uy * t + ux * t * 0.5)}L${r(x2 - ux * t + uy * t * 0.5)} ${r(y2 - uy * t - ux * t * 0.5)}Z"/>`;
        }
        return sortie;
      }
      const trait = s.genre === 'points' ? '' : `<path class="${s.genre}" d="M${pts.map((p) => p.join(' ')).join('L')}${s.genre === 'aire' ? 'Z' : ''}"/>`;
      // Les points montrent chaque valeur calculée ; trop serrés, ils deviendraient une bande.
      const ronds = s.genre === 'points' || (s.genre === 'calcul' && pts.length <= 42) ? pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5"/>`).join('') : '';
      return trait + ronds;
    })
    .join('');
  return `${axes}<svg class="traces" x="${ZONE.x}" y="${ZONE.y}" width="${ZONE.l}" height="${ZONE.h}" viewBox="0 0 ${ZONE.l} ${ZONE.h}">${traces}</svg>`;
}

/** Une ligne de légende : le même trait que dans le graphique. */
export function signe(genre: Genre): string {
  if (genre === 'points') return '<circle cx="20" cy="6" r="4"/>';
  if (genre === 'aire') return '<path class="aire" d="M4 1H36V11H4Z"/>';
  if (genre === 'fleches') return '<path class="fleches" d="M2 6H28"/><path class="pointe" d="M38 6L27 1V11Z"/>';
  return `<path class="${genre}" d="M2 6H38"/>${genre === 'calcul' ? '<circle cx="20" cy="6" r="4"/>' : ''}`;
}
export function legende(vue: Vue): string {
  if (estTableau(vue)) return '';
  return vue.series.filter((s) => s.nom).map((s) => `<li><svg viewBox="0 0 40 12" aria-hidden="true">${signe(s.genre)}</svg>${echapper(s.nom)}</li>`).join('');
}

/** `viewBox` d’une vue : un tableau n’occupe que la hauteur de ses lignes. */
export const cadre = (vue: Vue) => `0 0 ${L} ${estTableau(vue) ? 46 + vue.lignes.length * 28 : H}`;
