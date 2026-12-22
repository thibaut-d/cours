// Dessin d’un graphique en SVG, le même à la construction du site et dans le navigateur.
import type { Point } from './calculs';

export type Serie = { nom: string; genre: 'calcul' | 'reference'; points: Point[] };
export type Axe = { min: number; max: number; pas: number; nom: string };
export type Dessin = { x: Axe; y: Axe; series: Serie[] };

const L = 360;
const H = 270;
const ZONE = { x: 42, y: 30, l: 306, h: 196 };
const r = (n: number) => Math.round(n * 10) / 10;
const echapper = (t: string) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

function graduations(a: Axe): number[] {
  const sortie: number[] = [];
  for (let v = a.min; v <= a.max + 1e-9; v += a.pas) sortie.push(Math.round(v * 1000) / 1000);
  return sortie;
}

/** Contenu de l’élément `<svg viewBox="0 0 360 270">`. Le tracé est coupé au bord de sa zone. */
export function dessiner({ x, y, series }: Dessin, langue: string): string {
  const px = (v: number) => ((v - x.min) / (x.max - x.min)) * ZONE.l;
  // Une valeur énorme (calcul instable) sort du cadre sans casser le tracé.
  const py = (v: number) => Math.max(-9999, Math.min(9999, ZONE.h - ((v - y.min) / (y.max - y.min)) * ZONE.h));
  const nombre = (v: number) => v.toLocaleString(langue);
  const axes = [
    ...graduations(x).map((v) => `<path class="grille" d="M${r(ZONE.x + px(v))} ${ZONE.y}v${ZONE.h}"/><text x="${r(ZONE.x + px(v))}" y="${ZONE.y + ZONE.h + 18}" text-anchor="middle">${nombre(v)}</text>`),
    ...graduations(y).map((v) => `<path class="grille" d="M${ZONE.x} ${r(ZONE.y + py(v))}h${ZONE.l}"/><text x="${ZONE.x - 6}" y="${r(ZONE.y + py(v) + 5)}" text-anchor="end">${nombre(v)}</text>`),
    `<text x="4" y="16">${echapper(y.nom)}</text>`,
    `<text x="${ZONE.x + ZONE.l}" y="${H - 6}" text-anchor="end">${echapper(x.nom)}</text>`,
  ].join('');
  const traces = series
    .map((s) => {
      const pts = s.points.map((p) => [r(px(p.x)), r(py(p.y))] as const);
      const trait = `<path class="${s.genre}" d="M${pts.map((p) => p.join(' ')).join('L')}"/>`;
      // Les points montrent chaque valeur calculée ; trop serrés, ils deviendraient une bande.
      const ronds = s.genre === 'calcul' && pts.length <= 42 ? pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5"/>`).join('') : '';
      return trait + ronds;
    })
    .join('');
  return `${axes}<svg class="traces" x="${ZONE.x}" y="${ZONE.y}" width="${ZONE.l}" height="${ZONE.h}" viewBox="0 0 ${ZONE.l} ${ZONE.h}">${traces}</svg>`;
}

export const CADRE = `0 0 ${L} ${H}`;
