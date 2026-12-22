// Outils des figures sur l'image numérique (leçons 4, 5, 8, 9 et 16) : images calculées, tableaux de nombres.
import { texte, encre, r } from './outils.mjs';

export const borne = (v, a = 0, b = 255) => Math.min(b, Math.max(a, v));
export const rvb = (c) => `rgb(${c.map((v) => Math.round(borne(v))).join(',')})`;
export const gris255 = (v) => rvb([v, v, v]);
export const moyenne = (t) => t.reduce((a, b) => a + b, 0) / t.length;
export const mille = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

/** Image nx × ny dont chaque pixel vaut f(i, j) = [R, V, B] ; les pixels voisins identiques sont réunis. */
export function raster(x, y, l, h, nx, ny, f, pas = 6) {
  const a = l / nx, b = h / ny, q = (c) => rvb(c.map((v) => Math.round(v / pas) * pas));
  let s = '';
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; ) {
      const c = q(f(i, j));
      let k = i + 1;
      while (k < nx && q(f(k, j)) === c) k++;
      s += `<rect x="${r(x + i * a)}" y="${r(y + j * b)}" width="${r((k - i) * a)}" height="${r(b)}" fill="${c}"/>`;
      i = k;
    }
  return `<g shape-rendering="crispEdges">${s}</g>`;
}
/** Plusieurs nombres placés chacun à sa case, dans un seul élément de texte : [[x, y, nombre, couleur?], …]. */
export const nombres = (liste, { taille = 34, c = encre } = {}) =>
  `<text font-size="${taille}" fill="${c}" text-anchor="middle" font-weight="700">${liste.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
/** Nombres d'un tableau, centrés dans les cases d'une grille de côté `cote` ; encre claire sur case foncée. */
export const dansGrille = (x, y, cote, t, { taille = 34, clair } = {}) =>
  nombres(t.flatMap((l, j) => l.map((v, i) => [x + (i + 0.5) * cote, y + (j + 0.5) * cote + taille * 0.36, v, clair?.(v, i, j) ? '#fff' : undefined])), { taille });

const melange = (a, b, t) => a.map((v, i) => v + (b[i] - v) * borne(t, 0, 1));
/** Couleur d'une scène « fruit sur fond » au point (u, v), de -1 à 1. */
export function tomate(u, v, fond = [226, 233, 238], rouge = [214, 48, 36]) {
  const y = v - 0.1, d = Math.hypot(u / 0.8, y / 0.72);
  const a = Math.atan2(v + 0.56, u), q = Math.hypot(u, (v + 0.56) * 1.6);
  if (q < 0.17 + 0.2 * Math.abs(Math.cos(2.5 * a)) || (Math.abs(u - 0.02) < 0.045 && v > -0.86 && v < -0.5)) return [70, 134, 58];
  if (d > 1) return fond;
  const l = Math.exp(-((u + 0.3) ** 2 + (y + 0.22) ** 2) / 0.03);
  return melange(rouge.map((c) => c * (1.05 - 0.45 * d ** 3 - 0.12 * (u + y))), [255, 235, 225], 0.75 * l);
}
export function citron(u, v, fond = [226, 233, 238], jaune = [240, 200, 40]) {
  const d = Math.hypot(u / 0.76, v / 0.52), bout = Math.hypot((Math.abs(u) - 0.76) / 0.16, v / 0.15);
  if (d > 1 && bout > 1) return fond;
  const l = Math.exp(-((u + 0.25) ** 2 + (v + 0.18) ** 2) / 0.03);
  return melange(jaune.map((c) => c * (1.04 - 0.28 * Math.min(d, 1.1) ** 3 - 0.1 * (u + v))), [255, 252, 225], 0.7 * l);
}
export const photo = (x, y, l, h, n, f, m = Math.round((n * h) / l)) => raster(x, y, l, h, n, m, (i, j) => f(((i + 0.5) / n) * 2 - 1, (((j + 0.5) / m) * 2 - 1) * (h / l)));
export { texte };
