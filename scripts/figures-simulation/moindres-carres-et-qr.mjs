import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche } from './outils.mjs';
import { ajuster, relever, vraie } from '../../src/lib/simulateurs/lecons/moindres-carres-et-qr.ts';

// Couleurs : relevés en sombre, droite en t en bleu, loi (droite en u) en vert, résidus et fautes en rouge, base orthogonale en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const { cos, sin, exp, sqrt, PI } = Math;
/** Les cent relevés du programme 01-droite.py (graine 2026). */
export const y = [19.8, 19.9, 19.3, 19.8, 19.5, 19.2, 19.1, 19, 18.8, 18.7, 18.7, 18.5, 18.3, 18.2, 18.1, 17.8, 17.7, 17.8, 17.5, 17.1, 17.2, 17.3, 17, 16.9, 16.9, 17, 16.4, 16.7, 16.1, 16.3, 15.9, 16.3, 16.1, 16, 15.5, 15.7, 15.4, 15.3, 15.4, 15.3, 15.1, 14.8, 14.7, 15, 14.8, 14.7, 14.9, 14.2, 14.8, 14.8, 14.4, 14.2, 13.8, 14, 13.7, 13.6, 13.5, 13.5, 13.7, 13.2, 13, 12.9, 12.9, 12.7, 12.7, 13.1, 12.6, 12.7, 12.4, 12.6, 12.1, 12.2, 12.8, 12.1, 12.4, 12.2, 12, 11.8, 12.1, 11.8, 12, 11.5, 11.6, 11.6, 11.6, 11.2, 11.2, 11.2, 11.1, 11.3, 11.2, 10.6, 10.6, 10.7, 10.9, 11.2, 10.7, 10.7, 10.4, 10.4];
const t = y.map((_, i) => i / 10), u = t.map((x) => exp(-x / 10));
const D = ajuster(t, y), U = ajuster(u, y);
const fD = (x) => D.a + D.b * x, fU = (x) => U.a + U.b * exp(-x / 10);
const Z = { x: 70, y: 100, l: 660, h: 400 };
const nuage = (R, k = 6, c = encre) => t.map((x, i) => Pt(...R.p(x, y[i]), c, k)).join('');
const droite = (R, f, a, b, c = bleu, e = 7, d = '') => Ch([R.p(a, f(a)), R.p(b, f(b))], c, e, d);
const bas = (R, l, s = 32) => l.map(([v, w]) => T(R.X(v), 545, w, { s })).join('');
const h10 = [[0, '0'], [5, '5 h'], [10, '10 h']];
/** Un seul élément texte pour plusieurs cases [x, y, texte, couleur] : une matrice, une ligne de tableau. */
const rangees = (cases, { c = encre, s = 38, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y0, v, k]) => `<tspan x="${r(x)}" y="${r(y0)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
/** Matrice entre crochets : colonnes de textes centrées en `xs`. */
const matrice = (xs, y0, pas, lignes, l, c = encre, s = 36) => {
  const [g, d, h, b] = [xs[0] - l, xs.at(-1) + l, y0 - pas * 0.75, y0 + pas * (lignes.length - 1) + pas * 0.4];
  return Ch([[g + 14, h], [g, h], [g, b], [g + 14, b]], c, 5) + Ch([[d - 14, h], [d, h], [d, b], [d - 14, b]], c, 5) + rangees(lignes.flatMap((q, i) => q.map((v, j) => [xs[j], y0 + i * pas, v])), { c, s });
};

{ // deux relevés, une droite ; cent relevés, aucune
  const R = repere(-0.2, 10.2, 8, 21.5, Z);
  const [p, q] = [[0, 2], [50, 60]].map(([i, j]) => { const b = (y[j] - y[i]) / (t[j] - t[i]); return (x) => y[i] + b * (x - t[i]); });
  A['01-trop'] = T(400, 60, '2 unknowns, 100 readings', { s: 44 }) + R.axes + Ch([R.p(0, p(0)), R.p(4.6, p(4.6))], rouge, 5, '16 12') + Ch([R.p(0.9, q(0.9)), R.p(9.2, q(9.2))], violet, 5, '16 12') + nuage(R) + [0, 2].map((i) => Pt(...R.p(t[i], y[i]), rouge, 12)).join('') + [50, 60].map((i) => Pt(...R.p(t[i], y[i]), violet, 12)).join('') +
    T(R.X(5.2), R.Y(19.3), 'every pair of readings', { ...S, s: 36 }) + T(R.X(5.2), R.Y(17.8), 'draws another line', { ...S, s: 36 }) + bas(R, h10);
}
{ // A · θ ≈ y
  const xs = [110, 210];
  A['02-matrice'] = T(400, 60, 'one row per reading', { s: 44 }) + matrice(xs, 170, 68, [['1', '0'], ['1', '0.1'], ['1', '0.2'], ['⋮', '⋮'], ['1', '9.9']], 60, bleu, 38) + T(315, 312, '·', { s: 60 }) + matrice([385], 278, 68, [['a'], ['b']], 45, violet, 42) + T(495, 318, '≈', { s: 60 }) + matrice([610], 170, 68, [['19.8'], ['19.9'], ['19.3'], ['⋮'], ['10.4']], 65, encre, 38) +
    T(160, 560, 'A: 100 × 2', { c: bleu, s: 38 }) + T(385, 460, 'θ', { c: violet, s: 44 }) + T(610, 560, 'y, in °C', { s: 38 });
}
{ // trois modèles linéaires, un qui ne l’est pas
  const l = (i, a, b, c, f, m) => Bx(40, 95 + i * 112, 720, 94, f, c) + T(64, 95 + i * 112 + 59, a, { ...S, s: 40 }) + T(640, 95 + i * 112 + 58, b, { ...G, c, s: 32 }) + m(700, 95 + i * 112 + 47);
  A['03-colonnes'] = T(400, 60, 'linear in the unknowns?', { s: 44 }) + l(0, 'a + b·t', '1, t', bleu, ciel, coche) + l(1, 'a + b·t + d·t²', '1, t, t²', bleu, ciel, coche) + l(2, 'a + b·u,  u = e^(−t/10)', '1, u', bleu, ciel, coche) + l(3, 'a + b·e^(−t/τ)', 'τ unknown', rouge, peche, croix) + T(400, 580, 'one column for each unknown', { c: bleu, s: 36 });
}
{ // critère
  const R = repere(-0.2, 10.2, 8, 21.5, Z), g = (x) => 19.8 - (9.4 / 9.9) * x;
  A['04-critere'] = T(400, 60, 'which line has the smallest sum?', { s: 42 }) + R.axes + nuage(R, 5, gris) + droite(R, g, 0, 9.9, rouge, 6, '16 12') + droite(R, fD, 0, 9.9, bleu, 7) + T(R.X(4.6), R.Y(19.6), 'least squares: 13.3', { ...S, c: bleu, s: 38 }) + T(R.X(0.3), R.Y(10.7), 'first to last: 45.0', { ...S, c: rouge, s: 38 }) + T(R.X(0.3), R.Y(9.2), 'sums of squares, in °C²', { ...S, s: 32 }) + bas(R, h10);
}
{ // projection dans un espace de dimension 100
  const P = [[70, 455], [270, 315], [745, 315], [560, 455]], o = [205, 415], p = [525, 355], q = [525, 150];
  A['05-projection'] = T(400, 60, 'the 100 readings are one point y', { s: 42 }) + Ch([...P, P[0]], bleu, 4).replace('fill="none"', `fill="${ciel}"`) + Fl(...o, ...p, bleu, 7) + Fl(...o, ...q, encre, 7) + Fl(...p, q[0], q[1] + 4, rouge, 7) + Ch([[525 - 26, 360 - 1], [525 - 26, 334], [525, 329]], rouge, 4) +
    T(q[0] - 24, 150, 'y', { ...G, s: 48 }) + T(550, 250, 'r = y − A·θ', { ...S, c: rouge, s: 38 }) + T(400, 442, 'A·θ', { c: bleu, s: 40 }) + T(400, 505, 'plane of all the lines a + b·t', { c: bleu, s: 36 }) + T(400, 562, 'inside a space of dimension 100', { s: 34 });
}
{ // équations normales
  const c = (x, w, t1, f, k) => Bx(x, 130, w, 150, f, k) + T(x + w / 2, 218, t1, { c: k, s: 44 });
  A['06-normales'] = T(400, 60, '100 equations become 2', { s: 44 }) + T(400, 112, 'multiply both sides by Aᵀ', { s: 34 }) + c(40, 170, 'Aᵀ·A', ciel, bleu) + c(222, 90, 'θ', lilas, violet) + T(372, 222, '=', { s: 50 }) + c(432, 170, 'Aᵀ', ciel, bleu) + c(614, 90, 'y', '#f1f5fb', encre) +
    T(400, 360, '100 a + 495 b = 1453.7', { s: 42 }) + T(400, 425, '495 a + 3283.5 b = 6409.25', { s: 42 }) + boite(90, 475, 620, 80, 'a = 19.21,  b = −0.944', vert, menthe, 44);
}
{ // régression : six mesures
  const x = [0, 1, 2, 3, 4, 5], v = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2], f = ajuster(x, v), R = repere(-0.3, 5.3, 13, 21, Z), g = (z) => f.a + f.b * z;
  A['07-regression'] = T(400, 60, 'the line goes through the mean point', { s: 40 }) + R.axes + Lg(R.X(2.5), 500, R.X(2.5), R.Y(16.9), gris, 4, '10 10') + Lg(R.X(-0.3), R.Y(16.9), R.X(2.5), R.Y(16.9), gris, 4, '10 10') + droite(R, g, 0, 5) + x.map((z, i) => Pt(...R.p(z, v[i]), encre, 12)).join('') + Pt(...R.p(2.5, 16.9), violet, 16) +
    T(R.X(2.7), R.Y(17.5), 'mean: 2.5 h, 16.9 °C', { ...S, c: violet, s: 36 }) + T(R.X(2.7), R.Y(19.6), 'slope −1.18 °C/h', { ...S, c: bleu, s: 38 }) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h']]);
}
{ // dispersion de deux estimateurs de pente
  const cl = (s, x, e) => exp(-(((x + 1) / s) ** 2) / 2) * e, s1 = 0.2 / sqrt(833.25), s2 = (0.2 * sqrt(2)) / 9.9;
  const R = repere(-1.09, -0.91, 0, 1.12, { x: 70, y: 130, l: 660, h: 340 });
  A['08-meilleur'] = T(400, 55, 'same truth, two rules for the slope', { s: 40 }) + Ch([[70, 470], ...suite(-1.09, -0.91, 240, (x) => R.p(x, cl(s2, x, s1 / s2))), [730, 470]], rouge, 5).replace('fill="none"', `fill="${peche}"`) + Ch(suite(-1.09, -0.91, 300, (x) => R.p(x, cl(s1, x, 1))), bleu, 6) + Lg(70, 470, 730, 470, gris, 5) + Lg(R.X(-1), 470, R.X(-1), 482, encre, 5) +
    T(R.X(-0.985), 210, 'least squares', { ...S, c: bleu, s: 38 }) + T(R.X(-0.985), 255, '± 0.007', { ...S, c: bleu, s: 36 }) + T(R.X(-0.962), 345, 'first to last', { ...S, c: rouge, s: 36 }) + T(R.X(-0.962), 388, '± 0.029', { ...S, c: rouge, s: 36 }) + T(R.X(-1), 520, '−1 °C/h', { s: 36 }) + T(400, 575, 'both are centred on the true slope', { s: 34 });
}
{ // colonnes presque parallèles
  const angle = (h) => { const w = t.map((x) => x + h); const n = sqrt(w.reduce((s, v) => s + v * v, 0)); return Math.acos(w.reduce((s, v) => s + v, 0) / 10 / n); };
  const fl = (x0, y0, a, l, c) => Fl(x0, y0, x0 + l * cos(a), y0 - l * sin(a), c, 8);
  const [a0, a1] = [angle(0), angle(100)];
  A['09-paralleles'] = T(400, 60, 'the angle between the two columns of A', { s: 38 }) + fl(80, 300, 0, 300, bleu) + fl(80, 300, a0, 300, violet) + T(230, 350, 'ones', { c: bleu, s: 38 }) + T(190, 175, 'hours', { c: violet, s: 38 }) + T(240, 285, '30°', { s: 36 }) + T(230, 420, 'clock starts at 0', { s: 36 }) +
    fl(445, 300, 0, 290, bleu) + fl(445, 300, a1, 290, violet) + T(590, 350, 'ones', { c: bleu, s: 38 }) + T(590, 262, 'hours: 1.6°', { c: violet, s: 38 }) + T(590, 420, 'clock starts at 100', { s: 36 }) + boite(60, 475, 680, 80, 'at 10,000 h: 0.017°', rouge, peche, 42);
}
{ // conditionnement d'une matrice rectangulaire
  const e = [57.954, 4.981], cx = 520, cy = 310, k = 3.6, th = -0.5;
  const el = (w) => { const [a, b] = [e[0] * k * cos(w), 5 * e[1] * k * 0.2 * sin(w)]; return [cx + a * cos(th) - b * sin(th), cy + a * sin(th) + b * cos(th)]; };
  A['10-kappa'] = T(400, 60, 'every θ of length 1, then A·θ', { s: 42 }) + Ch(suite(0, 2 * PI, 90, (w) => [130 + 70 * cos(w), cy - 70 * sin(w)]), violet, 6) + T(130, 430, 'length 1', { c: violet, s: 36 }) + Fl(225, cy, 305, cy, encre, 7) + T(262, 285, 'A', { s: 40 }) + Ch(suite(0, 2 * PI, 160, el), bleu, 6).replace('fill="none"', `fill="${ciel}"`) +
    T(400, 190, 'longest: 58.0', { c: bleu, s: 38 }) + T(630, 385, 'shortest: 4.98', { c: bleu, s: 38 }) + boite(110, 480, 580, 80, 'κ = 58.0 / 4.98 = 11.6', encre, '#f1f5fb', 44);
}
{ // carré
  const l = (y0, a, b, c, f, k) => Bx(40, y0, 720, 130, f, k) + T(70, y0 + 80, a, { ...S, c: k, s: 48 }) + T(400, y0 + 55, b, { ...S, s: 36 }) + T(400, y0 + 103, c, { ...S, c: k, s: 38 });
  A['11-carre'] = T(400, 60, 'going through Aᵀ squares κ', { s: 44 }) + l(100, 'A', '58.0 and 4.98', 'κ = 11.6', ciel, bleu) + Fl(400, 238, 400, 290, encre, 8) + T(430, 275, 'square both', { ...S, s: 34 }) + l(300, 'Aᵀ·A', '3359 and 24.8', 'κ = 135', peche, rouge) + T(400, 500, '11.6 × 11.6 ≈ 135', { s: 42 }) + T(400, 560, 'twice as many digits at risk', { c: rouge, s: 38 });
}
{ // le compteur : la parabole par les équations normales
  const l = (i, a, b, c, ok) => rangees([[160, 215 + i * 78, a], [400, 215 + i * 78, b], [570, 215 + i * 78, c, ok ? encre : rouge]]) + (ok ? coche(700, 203 + i * 78) : croix(700, 203 + i * 78));
  A['12-chiffres'] = T(400, 55, 'same readings, another clock', { s: 42 }) + rangees([[160, 128, 'clock at', gris], [400, 128, 'κ(A)', bleu], [570, 128, 'κ(A)²', rouge]], { s: 34 }) + Lg(40, 152, 760, 152, clair, 5) + l(0, '0 h', '10²', '10⁴', 1) + l(1, '100 h', '10⁷', '10¹⁴', 1) + l(2, '5,000 h', '10¹⁴', '10²⁸', 0) + boite(60, 460, 680, 72, 'normal equations: wrong at 5,000 h', rouge, peche, 36);
}
{ // recentrer
  const R = repere(-6, 6, 8, 21.5, Z), g = (x) => fD(x + 4.95);
  A['13-recentrer'] = T(400, 60, 'count the hours from the middle', { s: 42 }) + Lg(70, 500, 730, 500, gris, 4) + Lg(R.X(0), 500, R.X(0), 120, gris, 4) + t.map((x, i) => Pt(...R.p(x - 4.95, y[i]), encre, 5)).join('') + Ch([R.p(-4.95, g(-4.95)), R.p(4.95, g(4.95))], bleu, 7) + Pt(...R.p(0, 14.537), violet, 15) +
    T(R.X(0.3), R.Y(18.3), 'height here: 14.54 °C', { ...S, c: violet, s: 32 }) + T(R.X(-5.7), R.Y(11), 'columns at 90°', { ...S, c: vert, s: 36 }) + T(R.X(-5.7), R.Y(9.2), 'κ: 11.6 → 2.9', { ...S, c: vert, s: 40 }) + T(R.X(-4.95), 545, '−4.95 h', { s: 32 }) + T(R.X(0), 545, '0', { s: 32 }) + T(R.X(4.95), 545, '+4.95 h', { s: 32 });
}
{ // Gram-Schmidt sur (1;1;1) et (0;1;2), dans leur plan
  const k = 210, o = [130, 440], p = [o[0] + sqrt(3) * k, o[1]], q = [p[0], o[1] - sqrt(2) * k];
  A['14-gram-schmidt'] = T(400, 60, 'remove the shadow, keep the rest', { s: 42 }) + Fl(...o, ...p, bleu, 8) + Fl(...o, ...q, encre, 8) + Fl(p[0], p[1], q[0], q[1] + 6, violet, 8) + Ch([[p[0] - 28, p[1]], [p[0] - 28, p[1] - 28], [p[0], p[1] - 28]], violet, 4) +
    T(300, 260, 'c₂ = (0, 1, 2)', { ...G, s: 38 }) + T(310, 500, 'c₁ = (1, 1, 1) = the shadow', { c: bleu, s: 38 }) + T(p[0] + 24, 300, 'what is left', { ...S, c: violet, s: 36 }) + T(p[0] + 24, 350, '(−1, 0, 1)', { ...S, c: violet, s: 38 }) + T(400, 565, '(0, 1, 2) − 1 × (1, 1, 1) = (−1, 0, 1)', { s: 38 });
}
{ // vecteurs orthonormés
  const o = [250, 430], a = 0.25;
  A['15-orthonormee'] = T(400, 60, 'two directions, length 1, at 90°', { s: 42 }) + Fl(...o, o[0] + 260 * cos(a), o[1] - 260 * sin(a), violet, 9) + Fl(...o, o[0] - 260 * sin(a), o[1] - 260 * cos(a), violet, 9) + Ch([[o[0] + 32 * cos(a), o[1] - 32 * sin(a)], [o[0] + 32 * cos(a) - 32 * sin(a), o[1] - 32 * sin(a) - 32 * cos(a)], [o[0] - 32 * sin(a), o[1] - 32 * cos(a)]], violet, 4) +
    T(535, 385, 'q₁', { c: violet, s: 48 }) + T(155, 215, 'q₂', { c: violet, s: 48 }) + boite(370, 130, 390, 74, 'q₁ · q₂ = 0', violet, lilas, 42) + boite(370, 220, 390, 74, 'q₁·q₁ = q₂·q₂ = 1', violet, lilas, 38) + T(400, 500, 'in one line: Qᵀ·Q = I', { s: 44 }) + T(400, 560, 'Q never changes a length', { c: vert, s: 38 });
}
{ // A = QR
  A['16-qr'] = T(400, 60, 'A = Q · R', { s: 52 }) + matrice([78, 146], 190, 80, [['1', '0'], ['1', '1'], ['1', '2']], 40, bleu, 40) + T(212, 285, '=', { s: 48 }) + matrice([310, 446], 190, 80, [['0.577', '−0.707'], ['0.577', '0'], ['0.577', '0.707']], 72, violet, 34) + T(541, 285, '·', { s: 56 }) + matrice([620, 714], 230, 80, [['1.73', '1.73'], ['0', '1.41']], 54, encre, 36) +
    rangees([[112, 450, 'A', bleu], [378, 450, 'Q', violet], [667, 450, 'R']], { s: 48 }) + T(378, 510, 'right angles', { c: violet, s: 36 }) + T(667, 510, 'triangle', { s: 36 });
}
{ // résoudre
  const l = (i, a, c, f) => Bx(70, 105 + i * 122, 660, 92, f, c) + T(400, 105 + i * 122 + 60, a, { c, s: 42 });
  A['17-resoudre'] = T(400, 60, 'from bottom to top', { s: 44 }) + l(0, 'Qᵀ·y = (31.18, −2.12)', violet, lilas) + Fl(400, 198, 400, 226, encre, 6) + l(1, '1.41 b = −2.12  →  b = −1.5', encre, '#f1f5fb') + Fl(400, 320, 400, 348, encre, 6) + l(2, '1.73 a + 1.73 b = 31.18', encre, '#f1f5fb') + Fl(400, 442, 400, 470, encre, 6) + l(3, 'T = 19.5 − 1.5 t', vert, menthe);
}
{ // perte d'orthogonalité
  const o1 = [100, 400], o2 = [480, 400];
  A['18-perte'] = T(400, 60, 'asked for 90°, on a computer', { s: 44 }) + Fl(...o1, 330, 400, violet, 8) + Fl(...o1, 100, 170, violet, 8) + coche(230, 250) + T(215, 455, 'Householder', { s: 38 }) + T(215, 505, 'still 90°', { c: vert, s: 38 }) + Fl(...o2, 710, 400, rouge, 8) + Fl(...o2, 480 + 230 * cos(0.107), 400 - 230 * sin(0.107), rouge, 8) + croix(590, 250) + T(595, 455, 'Gram-Schmidt', { s: 38 }) + T(595, 505, 'almost parallel', { c: rouge, s: 38 }) + T(400, 570, 'columns 1, t, t², … up to t¹²', { s: 36 });
}
{ // Householder : miroir en 2D
  const k = 52, o = [430, 430], q = (x, z) => [o[0] + x * k, o[1] - z * k], m = [-1, 2], n = sqrt(5), M = (s) => q((m[0] / n) * s, (m[1] / n) * s);
  A['19-householder'] = T(400, 60, 'one mirror, and a zero appears', { s: 44 }) + Lg(...q(-6.6, 0), ...q(5, 0), gris, 4) + Lg(...q(0, -0.6), ...q(0, 5), clair, 4) + Lg(...M(-1.6), ...M(6.2), vert, 7, '18 12') + Lg(...q(3, 4), ...q(-5, 0), gris, 4, '6 12') + Fl(...o, ...q(3, 4), bleu, 8) + Fl(...o, ...q(-5, 0), violet, 8) +
    T(...q(3.3, 3.9), '(3, 4)', { ...S, c: bleu, s: 42 }) + T(...q(-5, -0.95), '(−5, 0)', { c: violet, s: 42 }) + T(q(-3, 5)[0] - 14, 165, 'mirror', { ...G, c: vert, s: 40 }) + T(400, 560, 'the length stays 5', { s: 40 });
}
{ // choisir
  const l = (i, a, b, c, f) => Bx(40, 90 + i * 162, 720, 142, f, c) + T(66, 90 + i * 162 + 58, a, { ...S, c, s: 40 }) + T(66, 90 + i * 162 + 110, b, { ...S, s: 34 });
  A['20-outil'] = T(400, 55, 'before you trust the fit', { s: 44 }) + l(0, '1. centre the columns', 'at 10,000 h, even lstsq loses a part', bleu, ciel) + l(1, '2. QR, or a library', 'about 2 × the work of Aᵀ·A', violet, lilas) + l(2, '3. read the rank', 'rank 2 for 3 unknowns: alarm', rouge, peche);
}
{ // résidus en U
  const R = repere(0, 10, -1.15, 1.15, { x: 90, y: 100, l: 640, h: 380 });
  const moy = suite(0, 9, 9, (k) => { const v = D.r.slice(k * 10, k * 10 + 10); return [k + 0.45, v.reduce((a, b) => a + b, 0) / 10]; });
  A['21-residus'] = T(400, 60, 'residuals of the line: a bowl', { s: 44 }) + Lg(90, R.Y(0), 730, R.Y(0), gris, 5) + Lg(90, 100, 90, 480, gris, 4) + t.map((x, i) => Pt(...R.p(x, D.r[i]), encre, 6)).join('') + Ch(moy.map((m) => R.p(...m)), rouge, 7) + T(75, R.Y(0) + 12, '0', { ...G, s: 34 }) + T(75, R.Y(1) + 12, '+1', { ...G, s: 34 }) + T(75, R.Y(-1) + 12, '−1', { ...G, s: 34 }) + T(R.X(5), R.Y(0.75), 'mean of each hour', { c: rouge, s: 38 }) + [[0, '0'], [5, '5 h'], [10, '10 h']].map(([v, w]) => T(R.X(v), 525, w, { s: 32 })).join('') + T(400, 575, 'residual in °C: +, then −, then +', { s: 34 });
}
{ // droite en u
  const R = repere(0.34, 1.03, 9, 21, { x: 90, y: 100, l: 640, h: 380 }), g = (v) => U.a + U.b * v;
  A['22-nouvelle-colonne'] = T(400, 60, 'the same readings, against u', { s: 44 }) + R.axes + u.map((v, i) => Pt(...R.p(v, y[i]), encre, 6)).join('') + droite(R, g, u[99], 1, vert, 6) + T(R.X(0.38), R.Y(19.3), 'T = 4.96 + 15.07 u', { ...S, c: vert, s: 42 }) + T(R.X(0.68), R.Y(11.2), 's = 0.21 °C', { ...S, c: vert, s: 38 }) + T(R.X(1), 525, '1', { s: 32 }) + T(R.X(0.607), 525, '0.61', { s: 32 }) + T(R.X(0.372), 525, '0.37', { s: 32 }) + T(400, 580, 'u = e^(−t/10): start is on the right', { s: 34 });
}
{ // un relevé faux
  const R = repere(-0.3, 10.4, 2, 21.5, Z), { t: x, y: v } = relever(11, 8, -6), g = (z) => vraie(z);
  A['23-faux'] = T(400, 60, 'one wrong reading among eleven', { s: 42 }) + R.axes + droite(R, g, 0, 10, gris, 6, '16 12') + x.map((z, i) => (i === 8 ? '' : Pt(...R.p(z, v[i]), encre, 12))).join('') + Fl(...R.p(8, 12), R.X(8), R.Y(6) - 14, rouge, 7) + Pt(...R.p(8, 6), rouge, 15) + T(R.X(7.7), R.Y(6.4), 'the mistake: −6 °C', { ...G, c: rouge, s: 38 }) + T(R.X(4.2), R.Y(17.6), 'where will the line go?', { ...S, c: bleu, s: 38 }) + bas(R, h10);
}
{ // levier
  const xs = suite(0, 10, 10, (z) => z), h = xs.map((z) => 1 / 11 + (z - 5) ** 2 / 110), X = (z) => 92 + z * 58;
  A['24-levier'] = T(400, 60, 'leverage: the pull of each reading', { s: 40 }) + Lg(50, 450, 750, 450, gris, 5) + h.map((v, i) => Bx(X(i), 450 - v * 950, 42, v * 950, [0, 10].includes(i) ? peche : ciel, [0, 10].includes(i) ? rouge : bleu, 4)).join('') + T(X(0) + 21, 450 - h[0] * 950 - 18, '0.32', { c: rouge, s: 36 }) + T(X(10) + 21, 450 - h[10] * 950 - 18, '0.32', { c: rouge, s: 36 }) + T(X(5) + 21, 450 - h[5] * 950 - 18, '0.09', { c: bleu, s: 36 }) + T(X(0) + 21, 495, '0', { s: 32 }) + T(X(5) + 21, 495, '5 h', { s: 32 }) + T(X(10) + 21, 495, '10 h', { s: 32 }) + T(400, 565, 'far from the mean time = strong pull', { c: rouge, s: 38 });
}
{ // incertitude des deux coefficients
  const l = (y0, nom, v, e, vrai, mn, mx, c) => { const X = (z) => 170 + ((z - mn) / (mx - mn)) * 540; return T(60, y0 + 14, nom, { ...S, c, s: 50 }) + Lg(X(v - e), y0, X(v + e), y0, c, 9) + [v - e, v + e].map((z) => Lg(X(z), y0 - 20, X(z), y0 + 20, c, 7)).join('') + Pt(X(v), y0, c, 14) + Lg(X(vrai), y0 - 48, X(vrai), y0 + 48, encre, 5, '10 10'); };
  A['25-incertitude'] = T(400, 60, '95% intervals for the two numbers', { s: 40 }) + l(205, 'a', 4.961, 0.148, 5, 4.7, 5.3, vert) + T(400, 140, '4.96 ± 0.15 °C', { c: vert, s: 38 }) + l(395, 'b', 15.073, 0.225, 15, 14.7, 15.3, violet) + T(400, 330, '15.07 ± 0.22 °C', { c: violet, s: 38 }) + T(400, 500, 'dashed: the truth, 5 and 15', { s: 36 }) + T(400, 555, 'known here because we made the data', { s: 34 });
}
{ // garder à part
  const m = [['line in t', 0.37, 0.85, bleu], ['t² added', 0.2, 0.21, gris], ['up to t⁵', 0.21, 2.69, rouge], ['line in u', 0.21, 0.22, vert]];
  const l = ([a, , , k], i) => T(60, 218 + i * 78, a, { ...S, c: k, s: 38 });
  A['26-a-part'] = T(400, 55, 'miss on readings never used, in °C', { s: 38 }) + rangees([[420, 125, 'scattered'], [650, 125, 'last 2 hours']], { s: 34, c: gris }) + Lg(40, 152, 760, 152, clair, 5) + m.map(l).join('') + [1, 2].map((j) => rangees(m.map((v, i) => [[0, 420, 650][j], 218 + i * 78, v[j].toFixed(2), v[j] > 0.5 ? rouge : encre]), { s: 40 })).join('') + boite(60, 500, 680, 70, 'the end of the night tells more', rouge, peche, 36);
}
{ // réponse
  const R = repere(0, 25, 3, 21, Z);
  A['27-reponse'] = T(400, 60, 'choose the column, then the line', { s: 42 }) + Bx(R.X(0), 100, R.X(9.9) - R.X(0), 400, ciel, 'none', 0) + R.axes + t.map((x, i) => Pt(...R.p(x, y[i]), encre, 4)).join('') + Ch([R.p(0, fD(0)), R.p(17, fD(17))], bleu, 6, '16 12') + Ch(suite(0, 24, 120, (x) => R.p(x, fU(x))), vert, 7) + Lg(R.X(0), R.Y(5), R.X(25), R.Y(5), gris, 4, '6 12') +
    T(R.X(5), 136, 'measured', { s: 32 }) + T(R.X(24.5), R.Y(9.6), 'line in u: 6.3 °C', { ...G, c: vert, s: 36 }) + T(R.X(10.6), R.Y(18.6), 'a + b·t: −3.4 °C at 24 h', { ...S, c: bleu, s: 34 }) + T(R.X(10.6), R.Y(16.8), '(off the chart)', { ...S, c: bleu, s: 32 }) + T(R.X(0) + 10, R.Y(5) + 38, 'outside: 5 °C', { ...S, c: gris, s: 30 }) + [[0, '0'], [10, '10 h'], [24, '24 h']].map(([v, w]) => T(R.X(v), 545, w, { s: 32 })).join('');
}
export default A;
