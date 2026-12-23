// Dessin des figures de mathématiques du supérieur : SVG 800 × 600, contrôlés par svg-en-webp.mjs.
import fs from 'node:fs';
import path from 'node:path';

export const ENCRE = '#102f47', BLEU = '#1f5fae', VERT = '#006767', ROUGE = '#a13a12', GRIS = '#c9d3dc', PALE = '#eaf1f8', ORANGE = '#f4c9a8';

export const n = (x) => Number(x.toFixed(2));
export const T = (x, y, t, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="${o.a ?? 'middle'}">${String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
// Une colonne ou une rangée de mots compte pour un seul texte.
export const col = (x, y, pas, l, o = {}) => `<text font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="${o.a ?? 'middle'}">${l.map((t, i) => `<tspan x="${n(x)}" y="${n(y + i * pas)}"${o.cs ? ` fill="${o.cs[i]}"` : ''}>${t}</tspan>`).join('')}</text>`;
export const rang = (xs, y, l, o = {}) => `<text font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="middle">${l.map((t, i) => `<tspan x="${n(xs[i])}" y="${n(Array.isArray(y) ? y[i] : y)}"${o.cs ? ` fill="${o.cs[i]}"` : ''}>${t}</tspan>`).join('')}</text>`;
export const R = (x, y, w, h, f, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(w, 0))}" height="${n(Math.max(h, 0))}" fill="${f}" stroke="${o.t ?? 'none'}" stroke-width="${o.e ?? 3}" rx="${o.r ?? 0}"/>`;
export const L = (a, b, c, d, o = {}) => `<line x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}" stroke="${o.c ?? ENCRE}" stroke-width="${o.e ?? 4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
export const F = (a, b, c, d, k = ENCRE) => { const t = Math.atan2(d - b, c - a), q = (s) => `${n(c - 18 * Math.cos(t + s))},${n(d - 18 * Math.sin(t + s))}`; return L(a, b, c - 12 * Math.cos(t), d - 12 * Math.sin(t), { c: k, e: 5 }) + `<polygon points="${n(c)},${n(d)} ${q(0.45)} ${q(-0.45)}" fill="${k}"/>`; };
export const P = (x, y, r = 11, f = ROUGE) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"/>`;
export const courbe = (f, a, b, X, Y, c = BLEU) => `<path d="${Array.from({ length: 161 }, (_, i) => { const x = a + ((b - a) * i) / 160; return `${i ? 'L' : 'M'}${n(X(x))} ${n(Y(f(x)))}`; }).join('')}" fill="none" stroke="${c}" stroke-width="7"/>`;
export const pc = (x, d = 0) => `${(100 * x).toFixed(d)}%`;
export const f2 = (x, d = 2) => x.toFixed(d).replace('-', '−');

/** Remplace les SVG du dossier par ceux de `fig`, une liste de [nom, contenu], numérotés dans l’ordre. */
export function ecrire(dossier, fig) {
  fs.rmSync(dossier, { recursive: true, force: true });
  fs.mkdirSync(dossier, { recursive: true });
  fig.forEach(([nom, corps], i) => fs.writeFileSync(path.join(dossier, `${String(i + 1).padStart(2, '0')}-${nom}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">\n<rect x="0" y="0" width="800" height="600" fill="#ffffff"/>\n<g font-family="Segoe UI, Arial, sans-serif" font-weight="700">${corps}</g>\n</svg>\n`));
  console.log(fig.length);
}
