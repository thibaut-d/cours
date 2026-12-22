// Briques de dessin des schémas de simulation. Cadre 800 × 600, textes d’au moins 28.
export const encre = '#142d47', gris = '#66758a', clair = '#dbe2ec';
export const bleu = '#1952ad', vert = '#006b61', rouge = '#ad3a14', violet = '#6b2f91';
export const ciel = '#e4efff', menthe = '#d7f6ec', peche = '#ffe8d9', lilas = '#eadcf5';

export const r = (n) => Math.round(n * 10) / 10;
export const T = (x, y, t, { c = encre, s = 34, a = 'middle', g = 700 } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="${g}">${t}</text>`;
export const Lg = (x1, y1, x2, y2, c = encre, e = 5, d = '') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${c}" stroke-width="${e}" stroke-linecap="round"${d && ` stroke-dasharray="${d}"`}/>`;
export const Bx = (x, y, l, h, f, b = 'none', rx = 16) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="${rx}" fill="${f}" stroke="${b}" stroke-width="4"/>`;
export const Pt = (x, y, c = bleu, k = 11) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${c}"/>`;
export const Ch = (pts, c = bleu, e = 6, d = '') =>
  `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join('L')}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"${d && ` stroke-dasharray="${d}"`}/>`;
export function Fl(x1, y1, x2, y2, c = encre, e = 7) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return Lg(x1, y1, x2 - 18 * Math.cos(a), y2 - 18 * Math.sin(a), c, e) +
    `<path transform="translate(${r(x2)} ${r(y2)}) rotate(${r((a * 180) / Math.PI)})" d="M0 0L-28 -15V15Z" fill="${c}"/>`;
}
export const boite = (x, y, l, h, t, c, f, s = 34) => Bx(x, y, l, h, f, c) + T(x + l / 2, y + h / 2 + s * 0.35, t, { c, s });
/** Repère : passage des valeurs aux pixels, et axes. */
export function repere(x0, x1, y0, y1, z = { x: 70, y: 100, l: 660, h: 400 }) {
  const X = (v) => z.x + ((v - x0) / (x1 - x0)) * z.l;
  const Y = (v) => z.y + z.h - ((v - y0) / (y1 - y0)) * z.h;
  return { X, Y, p: (v, w) => [X(v), Y(w)], axes: Lg(z.x, z.y + z.h, z.x + z.l, z.y + z.h, gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) };
}
export const suite = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const doubleFleche = (x1, x2, y, c = encre) => {
  const m = (x1 + x2) / 2;
  return Fl(m, y, x1, y, c, 5) + Fl(m, y, x2, y, c, 5);
};


/** Texte (ou tout autre élément) détouré de blanc, pour le poser sur une grille. */
export const halo = (t) => `<g stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${t}</g>`;
export const croix = (x, y, k = 16, c = rouge) => Lg(x - k, y - k, x + k, y + k, c, 8) + Lg(x - k, y + k, x + k, y - k, c, 8);
export const coche = (x, y, c = vert) => Ch([[x - 14, y], [x - 4, y + 12], [x + 16, y - 14]], c, 7);
/** Ligne de programme, en chasse fixe. */
export const Code = (x, y, t, { c = encre, s = 32, a = 'start' } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-family="Consolas, Menlo, monospace" font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700" xml:space="preserve">${t.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`;
/** Bloc de programme ; chaque ligne : [nombre de retraits, texte, couleur]. */
export const Programme = (x, y, l, h, lignes, s = 32, pas = 50) =>
  Bx(x, y, l, h, '#f1f5fb', clair) + lignes.map(([d, t, c], i) => Code(x + 24 + d * s * 1.6, y + 24 + s * 0.75 + i * pas, t, { c, s })).join('');
/** Repère logarithmique (`lx`, `ly` : quels axes), même usage que `repere` ; `grille` trace les décades. */
export function repereLog(x0, x1, y0, y1, { lx = true, ly = true, z } = {}) {
  const [f, g] = [lx ? Math.log10 : (v) => v, ly ? Math.log10 : (v) => v];
  const R = repere(f(x0), f(x1), g(y0), g(y1), z);
  const X = (v) => R.X(f(v)), Y = (v) => R.Y(g(v));
  const decades = (a, b) => suite(Math.round(Math.log10(a)), Math.round(Math.log10(b)), Math.round(Math.log10(b / a)), (k) => 10 ** Math.round(k));
  const grille = (lx ? decades(x0, x1).map((v) => Lg(X(v), Y(y0), X(v), Y(y1), clair, 3)).join('') : '') + (ly ? decades(y0, y1).map((v) => Lg(X(x0), Y(v), X(x1), Y(v), clair, 3)).join('') : '');
  return { X, Y, p: (v, w) => [X(v), Y(w)], axes: R.axes, grille };
}
/** Cercle de centre (cx, cy) : `p(angle, rayon)` donne un point, `arc` un arc dans le sens direct, `arcFleche` un arc à pointe. */
export function cercle(cx, cy, R) {
  const p = (u, k = R) => [cx + k * Math.cos(u), cy - k * Math.sin(u)];
  const trait = (c = gris, e = 5) => `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
  const arc = (u, v, k, c = violet, e = 7, d = '') => Ch(suite(u, v, 60, (w) => p(w, k)), c, e, d);
  const arcFleche = (u, v, k, c = violet, e = 7) => {
    const s = Math.sign(v - u), [a, b] = p(v, k), t = (-v * 180) / Math.PI - 90 * s;
    return arc(u, v - (s * 18) / k, k, c, e) + `<path transform="translate(${r(a)} ${r(b)}) rotate(${r(t - (s * 9 * 180) / (Math.PI * k))})" d="M0 0L-26 -14V14Z" fill="${c}"/>`;
  };
  const axes = (k = R + 40) => Lg(cx - k, cy, cx + k, cy, clair, 4) + Lg(cx, cy - k, cx, cy + k, clair, 4);
  return { p, trait, arc, arcFleche, axes };
}
