import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { COURBES, heures, interpoler } from '../../src/lib/simulateurs/lecons/interpoler-et-approcher.ts';

// Couleurs : vraie courbe en vert, courbe calculée en bleu, relevés en sombre, points de Tchebychev en violet, défaut en rouge.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const nuit = COURBES[1].f, four = COURBES[2].f;
const { cos, PI, abs, exp } = Math;
const courbe = (R, f, a, b, c, e = 6, d = '') => Ch(suite(a, b, 240, (t) => R.p(t, f(t))), c, e, d);
const releves = (R, t, f, c = encre, k = 12) => t.map((x) => Pt(...R.p(x, f(x)), c, k)).join('');
const poly = (t, f) => interpoler(t, t.map(f));
const reg = (n) => heures(n, 0), tch = (n) => heures(n, 1);

/** Petit système linéaire, par élimination avec pivot. */
function resoudre(M, b) {
  const a = M.map((l, i) => [...l, b[i]]), n = b.length;
  for (let i = 0; i < n; i++) {
    let k = i;
    for (let j = i; j < n; j++) if (abs(a[j][i]) > abs(a[k][i])) k = j;
    [a[i], a[k]] = [a[k], a[i]];
    for (let j = i + 1; j < n; j++) { const q = a[j][i] / a[i][i]; for (let m = i; m <= n; m++) a[j][m] -= q * a[i][m]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) x[i] = (a[i][n] - a[i].slice(i + 1, n).reduce((s, v, j) => s + v * x[i + 1 + j], 0)) / a[i][i];
  return x;
}
/** Courbe cubique par morceaux, à points réguliers, depuis ses pentes. */
const hermite = (t, y, m) => (x) => {
  const h = t[1] - t[0], i = Math.min(t.length - 2, Math.max(0, Math.floor((x - t[0]) / h))), u = (x - t[i]) / h;
  return y[i] * (1 + 2 * u) * (1 - u) ** 2 + m[i] * h * u * (1 - u) ** 2 + y[i + 1] * u * u * (3 - 2 * u) + m[i + 1] * h * u * u * (u - 1);
};
/** Spline cubique à points réguliers ; bords : 'nak', 'natural' ou un couple de pentes. */
export function spline(t, y, bords) {
  const n = t.length, h = t[1] - t[0], d = y.slice(1).map((v, i) => (v - y[i]) / h);
  const M = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) { M[i][i - 1] = 1; M[i][i] = 4; M[i][i + 1] = 1; b[i] = 3 * (d[i - 1] + d[i]); }
  if (bords === 'nak') { M[0][0] = 1; M[0][2] = -1; b[0] = 2 * (d[0] - d[1]); M[n - 1][n - 1] = 1; M[n - 1][n - 3] = -1; b[n - 1] = 2 * (d[n - 2] - d[n - 3]); }
  else if (bords === 'natural') { M[0][0] = 2; M[0][1] = 1; b[0] = 3 * d[0]; M[n - 1][n - 1] = 2; M[n - 1][n - 2] = 1; b[n - 1] = 3 * d[n - 2]; }
  else { M[0][0] = 1; b[0] = bords[0]; M[n - 1][n - 1] = 1; b[n - 1] = bords[1]; }
  return hermite(t, y, resoudre(M, b));
}
const pchip = (t, y) => {
  const d = y.slice(1).map((v, i) => (v - y[i]) / (t[1] - t[0]));
  return hermite(t, y, y.map((_, i) => (i === 0 || i === y.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))));
};
/** Moindres carrés, polynôme de degré g, en variable réduite. */
function ajuster(t, y, g) {
  const u = (x) => (x - 5) / 5, k = Array.from({ length: g + 1 }, (_, i) => i);
  const c = resoudre(k.map((i) => k.map((j) => t.reduce((s, x) => s + u(x) ** (i + j), 0))), k.map((i) => t.reduce((s, x, m) => s + u(x) ** i * y[m], 0)));
  return (x) => c.reduce((s, v, i) => s + v * u(x) ** i, 0);
}

const bas = (R, l, y = 545, s = 32) => l.map(([v, t]) => T(R.X(v), y, t, { s })).join('');
const Z = { x: 70, y: 100, l: 660, h: 400 };
const heuresAxe = [[0, '0'], [5, '5 h'], [10, '10 h']];

{ // trois relevés, un trou
  const R = repere(0, 10, 8, 22, Z), t = [0, 5, 10];
  A['01-interpoler'] = T(400, 60, 'three readings, and nothing between', { s: 40 }) + R.axes + Lg(R.X(2.5), 500, R.X(2.5), 150, rouge, 5, '12 12') + releves(R, t, nuit, encre, 15) + T(R.X(0) + 30, R.Y(20) + 8, '20 °C', { ...S }) + T(R.X(5), R.Y(14.1) - 30, '14.10 °C') +
    T(R.X(10), R.Y(10.52) - 30, '10.52 °C', { ...G }) + T(R.X(2.5), 390, '?', { c: rouge, s: 80 }).replace('<text', '<text stroke="#fff" stroke-width="14" paint-order="stroke"') + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h'], [10, '10 h']]);
}
{ // segment
  const R = repere(-0.3, 5.4, 13, 20.8, Z), v = nuit(5);
  A['02-segment'] = T(400, 60, 'halfway in time, halfway in value', { s: 40 }) + R.axes + Lg(...R.p(2.5, 17.05), R.X(2.5), 500, gris, 4, '10 10') + Lg(...R.p(2.5, 17.05), R.X(-0.3), R.Y(17.05), gris, 4, '10 10') + Ch([R.p(0, 20), R.p(5, v)], bleu, 7) +
    Pt(...R.p(0, 20), encre, 15) + Pt(...R.p(5, v), encre, 15) + Pt(...R.p(2.5, 17.05), bleu, 15) + T(R.X(0.25), R.Y(20.1), '20 °C', S) + T(R.X(4.75), R.Y(13.5), '14.10 °C', G) + T(R.X(2.7), R.Y(17.4), '17.05 °C', { ...S, c: bleu, s: 42 }) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h']]);
}
{ // écart entre courbe et segment
  const R = repere(-0.3, 5.4, 13, 20.8, Z), v = nuit(5), m = 2.396, y = 20 + ((v - 20) * m) / 5;
  A['03-borne'] = T(400, 60, 'the curve sags below the segment', { s: 40 }) + R.axes + Ch([...suite(0, 5, 80, (t) => R.p(t, nuit(t))), R.p(0, 20)], 'none', 0).replace('fill="none"', `fill="${peche}"`) + Ch([R.p(0, 20), R.p(5, v)], bleu, 6) + courbe(R, nuit, 0, 5, vert, 6) +
    Lg(...R.p(m, nuit(m)), ...R.p(m, y), rouge, 8) + Pt(...R.p(0, 20), encre, 14) + Pt(...R.p(5, v), encre, 14) + T(R.X(2.6), R.Y(17.75), 'worst gap 0.37 °C', { ...S, c: rouge, s: 38 }) + T(R.X(2.6), R.Y(18.7), 'bound 0.47 °C', { ...S, s: 38 }) +
    T(R.X(2), R.Y(15.6), 'true curve', { c: vert, s: 36 }) + T(R.X(2.5), 552, '←  h = 5 h  →', { s: 38 });
}
{ // ordre 2
  const e = [[5, 0.3676], [2.5, 0.1036], [1.25, 0.0275], [0.625, 0.0071]], n = ['5', '2.5', '1.25', '0.625'];
  A['04-ordre'] = T(400, 60, 'worst gap in °C: about 4 times less', { s: 40 }) + Lg(80, 460, 740, 460, gris, 5) + e.map(([, v], i) => Bx(105 + i * 165, 460 - v * 850, 110, v * 850, ciel, bleu, 4) + T(160 + i * 165, 460 - v * 850 - 18, v.toFixed(3), { c: bleu, s: 36 }) + T(160 + i * 165, 505, n[i], { s: 36 })).join('') + T(400, 560, 'step h between readings, in hours', { s: 34 });
}
{ // événement caché
  const R = repere(0, 6, 8, 23, Z), f = (t) => 20 - 9 * exp(-(((t - 3.5) / 0.17) ** 2)), t = [0, 1, 2, 3, 4, 5, 6];
  A['05-evenement'] = T(400, 60, 'nobody measured at half past three', { s: 40 }) + R.axes + courbe(R, f, 0, 6, vert, 6) + Ch(t.map((x) => R.p(x, 20)), bleu, 7, '16 12') + t.map((x) => Pt(...R.p(x, 20), encre, 13)).join('') + T(R.X(1.5), R.Y(20) - 30, 'readings: 20 °C', { s: 34 }) + T(R.X(3.3), R.Y(12.5), 'window open', { ...G, c: vert, s: 38 }) + T(R.X(3.3), R.Y(10.9), 'true curve', { ...G, c: vert, s: 38 }) + bas(R, [[0, '0'], [3, '3 h'], [4, '4 h'], [6, '6 h']]);
}
{ // extrapoler
  const R = repere(0, 14, 2, 21, Z), p = (nuit(5) - 20) / 5, d = (t) => 20 + p * t;
  A['06-extrapoler'] = T(400, 60, 'past the last reading, the line is alone', { s: 38 }) + Bx(R.X(0), 100, R.X(5) - R.X(0), 400, ciel, 'none', 0) + R.axes + Lg(...R.p(0, 5), ...R.p(14, 5), gris, 4, '6 12') + courbe(R, nuit, 0, 14, vert, 6) + Ch([R.p(0, 20), R.p(5, d(5))], bleu, 7) + Ch([R.p(5, d(5)), R.p(14, d(14))], rouge, 7, '16 12') +
    releves(R, [0, 5], nuit, encre, 14) + Pt(...R.p(13, d(13)), rouge, 12) + T(R.X(13.8), R.Y(11.8), 'true: 9.1 °C', { ...G, c: vert, s: 36 }) + T(R.X(12), R.Y(2.9), 'line at 13 h: 4.7 °C', { ...G, c: rouge, s: 34 }) + T(R.X(0.2), R.Y(5) - 14, 'outside 5 °C', { ...S, c: gris, s: 30 }) + T(R.X(2.5), 135, 'measured', { c: bleu, s: 32 }) + bas(R, [[0, '0'], [5, '5 h'], [13, '13 h']]);
}
{ // parabole
  const R = repere(0, 10, 9, 21, Z), t = [0, 5, 10], p = poly(t, nuit), z = repere(1.5, 3.5, 15.9, 18.1, { x: 420, y: 125, l: 310, h: 200 });
  A['07-parabole'] = T(400, 60, 'three points, one parabola', { s: 42 }) + R.axes + courbe(R, p, 0, 10, bleu, 7) + releves(R, t, nuit, encre, 15) + T(R.X(5.3), R.Y(13.9) - 8, '14.10 °C', { ...S, s: 32 }) + T(R.X(0) + 28, R.Y(20) + 4, '20 °C', { ...S, s: 32 }) + T(R.X(10), 390, '10.52 °C', { ...G, s: 32 }) + Lg(...R.p(2.5, p(2.5)), R.X(2.5), 500, gris, 4, '10 10') + Pt(...R.p(2.5, p(2.5)), bleu, 12) +
    T(R.X(2.8), R.Y(17.5), 'at 2 h 30: 16.76 °C', { ...S, c: bleu, s: 38 }) + T(R.X(2.8), R.Y(18.8), 'truth: 16.68 °C', { ...S, c: vert, s: 38 }) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h'], [10, '10 h']]);
}
{ // base de Lagrange
  const R = repere(0, 10, -0.3, 1.25, Z), t = [0, 5, 10], c = [bleu, violet, vert], l = t.map((_, i) => interpoler(t, t.map((_, j) => (i === j ? 1 : 0))));
  A['08-base-lagrange'] = T(400, 60, 'each curve is 1 at its point, 0 at the others', { s: 35 }) + Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + [[70, 104], [182, 616], [696, 730]].map(([a, b]) => Lg(a, R.Y(1), b, R.Y(1), clair, 4)).join('') + l.map((f, i) => courbe(R, f, 0, 10, c[i], 6)).join('') + t.flatMap((x) => [0, 1].map((v) => Pt(...R.p(x, v), encre, 10))).join('') +
    T(36, R.Y(1) + 12, '1', { s: 38 }) + T(36, R.Y(0) + 12, '0', { s: 38 }) + T(R.X(1.1), R.Y(0.88), 'ℓ₀', { c: bleu, s: 48 }) + T(R.X(5), R.Y(1.08), 'ℓ₁', { c: violet, s: 48 }) + T(R.X(8.9), R.Y(0.88), 'ℓ₂', { c: vert, s: 48 }) + bas(R, heuresAxe, 560);
}
{ // unicité
  const R = repere(0, 10, -8, 8, { x: 70, y: 150, l: 660, h: 270 });
  const f = (x) => (1.5 * (x - 1) * (x - 5) * (x - 9)) / 10;
  A['09-unique'] = T(400, 60, 'suppose two answers, P and Q', { s: 42 }) + T(400, 115, 'P − Q is zero at all 3 points', { s: 38 }) + Lg(70, R.Y(0), 730, R.Y(0), gris, 5) + courbe(R, f, 0.4, 9.6, rouge, 6) + [1, 5, 9].map((x) => Pt(R.X(x), R.Y(0), encre, 14)).join('') +
    T(R.X(3.2), R.Y(6.2), 'needs degree 3 or more', { ...S, c: rouge, s: 36 }) + boite(60, 440, 680, 60, 'P − Q has degree 2 or less', bleu, ciel, 36) + T(400, 562, 'only way out: P − Q = 0, so P = Q', { c: vert, s: 38 });
}
{ // Vandermonde : puissances qui se ressemblent
  const R = repere(0, 1, 0, 1, { x: 90, y: 100, l: 620, h: 390 });
  A['10-vandermonde'] = T(400, 60, 'high powers look alike', { s: 44 }) + R.axes + [[1, vert], [2, vert], [9, bleu], [10, rouge]].map(([k, c]) => courbe(R, (x) => x ** k, 0, 1, c, 6, k === 10 ? '16 12' : '')).join('') + T(R.X(0.42), R.Y(0.49), 't', { c: vert, s: 44 }) + T(R.X(0.72), R.Y(0.37), 't²', { c: vert, s: 44 }) + T(R.X(0.7), 462, 't⁹ and t¹⁰', { ...G, c: bleu, s: 36 }) + T(90, 535, '0', { s: 34 }) + T(710, 535, '1', { s: 34 }) + T(400, 565, 'never more than 0.04 apart', { s: 38 });
}
{ // cuisson : cinq relevés
  const R = repere(0, 10, 18, 27, Z), t = reg(5);
  A['11-cuisson'] = T(400, 60, 'five readings of a warm bump', { s: 42 }) + R.axes + courbe(R, four, 0, 10, vert, 6, '16 12') + releves(R, t, four, encre, 15) + T(R.X(5.5), R.Y(25.5), '25 °C at 5 h', { ...S, s: 38 }) + T(R.X(6.3), R.Y(23), 'true curve', { ...S, c: vert, s: 38 }) + T(R.X(0.3), R.Y(26.1), 'more readings?', { ...S, c: bleu, s: 38 }) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h'], [7.5, '7 h 30'], [10, '10 h']]);
}
{ // Runge
  const R = repere(0, 10, 17, 31, Z), t = reg(11), p = poly(t, four);
  A['12-runge'] = T(400, 60, '11 regular readings, one polynomial', { s: 42 }) + R.axes + courbe(R, four, 0, 10, vert, 6) + Ch(suite(0, 10, 500, (x) => R.p(x, p(x))), rouge, 6) + releves(R, t, four, encre, 11) + T(R.X(1), R.Y(29.3), '29.8 °C', { ...S, c: rouge, s: 42 }) + T(R.X(9), R.Y(29.3), '29.8 °C', { ...G, c: rouge, s: 42 }) + T(R.X(5), R.Y(26.2), 'good here', { c: vert, s: 38 }) + bas(R, [[0, '0'], [5, '5 h'], [10, '10 h']]);
}
const produit = (t) => (x) => abs(t.reduce((s, a) => s * (x - a), 1));
{ // produit des distances
  const f = produit(reg(11)), R = repere(0, 10, 0, 4.4e5, Z);
  A['13-produit'] = T(400, 60, 'product of the distances to 11 readings', { s: 37 }) + R.axes + Ch(suite(0, 10, 1000, (x) => R.p(x, f(x))), rouge, 7) + reg(11).map((x) => Pt(...R.p(x, 0), encre, 11)).join('') + T(R.X(0.8), R.Y(3.6e5), 'huge near the ends', { ...S, c: rouge, s: 40 }) + T(R.X(5), R.Y(6e4), '87 times smaller', { c: vert, s: 40 }) + Lg(R.X(4), R.Y(2.8e4), R.X(6), R.Y(2.8e4), vert, 7) + bas(R, [[0, '0'], [4, '4 h'], [6, '6 h'], [10, '10 h']]);
}
{ // demi-cercle
  const cx = 400, cy = 440, r = 320, k = suite(0, 10, 10, (i) => (i * PI) / 10), p = (u) => [cx - r * cos(u), cy - r * Math.sin(u)];
  A['14-demi-cercle'] = T(400, 60, '11 points, equal steps on the circle', { s: 40 }) + Ch(suite(0, PI, 120, p), gris, 5) + k.map((u) => Lg(...p(u), p(u)[0], cy, clair, 5)).join('') + Lg(cx - r, cy, cx + r, cy, encre, 5) + k.map((u) => Pt(...p(u), violet, 10) + Pt(p(u)[0], cy, encre, 11)).join('') +
    T(cx - r, 495, '0', { s: 36 }) + T(cx, 495, '5 h', { s: 36 }) + T(cx + r, 495, '10 h', { s: 36 }) + T(400, 560, 'on the ground, crowded at the ends', { c: violet, s: 38 });
}
{ // comparaison
  const R = repere(0, 10, 17, 31, Z), t = tch(11), p = poly(t, four), q = poly(reg(11), four);
  A['15-comparer'] = T(400, 60, '11 readings, placed in two ways', { s: 42 }) + R.axes + Ch(suite(0, 10, 500, (x) => R.p(x, q(x))), rouge, 4, '10 10') + courbe(R, p, 0, 10, violet, 7) + releves(R, t, four, encre, 12) + T(R.X(5), R.Y(28.4), 'regular: 9.6 °C off', { c: rouge, s: 38 }) + T(R.X(5), R.Y(26.5), 'Chebyshev: 0.7 °C off', { c: violet, s: 38 }) + bas(R, heuresAxe);
}
{ // garantie
  const l = (y, a, b, c, f, m) => Bx(40, y, 720, 128, f, c) + T(65, y + 52, a, { ...S, s: 36 }) + T(65, y + 102, b, { ...S, c, s: 34 }) + m;
  A['16-garantie'] = T(400, 60, 'Chebyshev points: what is promised?', { s: 38 }) + l(95, 'slope never above a fixed limit', 'more points: gap → 0', vert, menthe, coche(705, 159)) + l(245, 'only continuous', 'no promise for every curve', rouge, peche, croix(705, 309)) + l(395, 'jump (heater switched on)', 'half the jump missed, at least', rouge, peche, croix(705, 459)) + T(400, 572, 'the smoother the curve, the faster', { c: vert, s: 38 });
}
{ // Taylor contre trois points
  const R = repere(0, 10, 9.5, 21, Z), q = poly(tch(3), nuit), P = (t) => 20 - 1.5 * t + 0.075 * t * t;
  A['17-intervalle'] = T(400, 60, 'two parabolas for the same night', { s: 42 }) + R.axes + courbe(R, P, 0, 10, rouge, 6, '16 12') + courbe(R, q, 0, 10, violet, 8) + courbe(R, nuit, 0, 10, vert, 4) + releves(R, tch(3), nuit, encre, 13) + Lg(R.X(10), R.Y(12.5), R.X(10), R.Y(10.52), rouge, 7) + T(R.X(9.9), R.Y(16.8), 'Taylor at 0: 1.98 °C off', { ...G, c: rouge, s: 36 }) + T(R.X(1.2), R.Y(10.4), '3 points: 0.08 °C off', { ...S, c: violet, s: 36 }) + bas(R, heuresAxe);
}
{ // capteur
  const X = (t) => 80 + 64 * t, ticks = suite(0, 60, 60, (i) => i / 6), t = tch(11), v = t.map((x) => Math.round(x * 6) / 6);
  const ligne = (y, pts, c, k) => Lg(80, y, 720, y, gris, 5) + pts.map((x) => Pt(X(x), y, c, k)).join('');
  A['18-capteur'] = T(400, 60, 'one reading per hour: no choice', { s: 40 }) + ligne(125, reg(11), encre, 12) + T(400, 235, 'one every 10 min: keep the 11 best placed', { s: 34 }) + Lg(80, 300, 720, 300, gris, 5) + ticks.map((x) => Lg(X(x), 285, X(x), 315, gris, 3)).join('') + v.map((x) => Pt(X(x), 300, violet, 12)).join('') +
    T(80, 360, '0', { s: 32 }) + T(400, 360, '5 h', { s: 32 }) + T(720, 360, '10 h', { s: 32 }) + boite(60, 410, 680, 70, 'hourly readings: 9.6 °C off', rouge, peche, 38) + boite(60, 500, 680, 70, 'kept readings: 0.6 °C off', violet, lilas, 38);
}
{ // spline
  const R = repere(0, 10, 8.5, 22, Z), t = [0, 2.5, 5, 7.5, 10], s = spline(t, t.map(nuit), 'nak'), c = [bleu, violet, bleu, violet];
  A['19-spline'] = T(400, 60, 'four cubic pieces, smoothly joined', { s: 40 }) + R.axes + c.map((k, i) => courbe(R, s, t[i], t[i + 1], k, 8)).join('') + [2.5, 5, 7.5].map((x) => Lg(R.X(x), 500, ...R.p(x, nuit(x)), clair, 4)).join('') + releves(R, t, nuit, encre, 14) + T(R.X(4.2), R.Y(20.4), 'at each joint, the same', { ...S, s: 36 }) + T(R.X(4.2), R.Y(18.9), 'value, slope, S″', { ...S, c: vert, s: 40 }) + bas(R, t.map((v, i) => [v, ['0', '2 h 30', '5 h', '7 h 30', '10 h'][i]]));
}
{ // bords
  const l = (y, n, a, b) => Bx(40, y, 720, 110, '#f1f5fb', clair) + T(65, y + 48, n, { ...S, c: bleu, s: 38 }) + T(65, y + 92, a, { ...S, s: 32 }) + (b ?? '');
  A['20-bords'] = T(400, 60, '16 unknowns, 14 conditions: add 2', { s: 40 }) + l(95, 'natural', 'S″ = 0 at each end') + l(220, 'not-a-knot', 'first two pieces: one single cubic') + l(345, 'clamped', 'you give the slope at each end') + T(400, 520, 'the last two pieces too,', { s: 32 }) + T(400, 562, 'for not-a-knot', { s: 32 });
}
{ // effet des bords : écarts agrandis
  const t = [0, 2.5, 5, 7.5, 10], y = t.map(nuit), R = repere(0, 10, -0.055, 0.02, { x: 70, y: 110, l: 660, h: 380 }), n = spline(t, y, 'natural'), k = spline(t, y, 'nak');
  A['21-effet-bords'] = T(400, 60, 'gap to the true curve, in °C', { s: 42 }) + Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + Ch(suite(0, 10, 300, (x) => R.p(x, nuit(x) - n(x))), rouge, 7) + Ch(suite(0, 10, 300, (x) => R.p(x, nuit(x) - k(x))), vert, 7) + t.map((x) => Pt(...R.p(x, 0), encre, 11)).join('') + T(R.X(1.9), R.Y(-0.044), 'natural: 0.045', { ...S, c: rouge, s: 40 }) + T(730, 172, 'not-a-knot: 0.001', { ...G, c: vert, s: 40 }) + bas(R, heuresAxe, 555);
}
const tp = [0, 1, 2, 3, 4, 5, 6], yp = [0, 0, 0, 600, 600, 600, 600];
{ // dépassement
  const R = repere(0, 6, -130, 740, Z), s = spline(tp, yp, 'nak');
  A['22-depassement'] = T(400, 60, 'heater power: the spline overshoots', { s: 40 }) + Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + Lg(70, R.Y(600), 730, R.Y(600), clair, 4) + courbe(R, s, 0, 6, rouge, 7) + tp.map((x, i) => Pt(...R.p(x, yp[i]), encre, 13)).join('') + T(R.X(2.1), R.Y(-90), '−78 W', { ...S, c: rouge, s: 42 }) + T(R.X(3.4), R.Y(690), '664 W', { ...S, c: rouge, s: 42 }) + T(R.X(0), R.Y(600) + 10, '600 W', { ...S, s: 34 }).replace('<text', '<text stroke="#fff" stroke-width="12" paint-order="stroke"') + T(R.X(0), R.Y(0) + 48, '0 W', { ...S, s: 34 }) + bas(R, [[0, '0'], [2, '2 h'], [3, '3 h'], [6, '6 h']]);
}
{ // monotone
  const R = repere(0, 6, -130, 740, Z), s = spline(tp, yp, 'nak'), p = pchip(tp, yp);
  A['23-monotone'] = T(400, 60, 'PCHIP stays between the readings', { s: 42 }) + Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + courbe(R, s, 0, 6, rouge, 4, '10 12') + courbe(R, p, 0, 6, vert, 8) + tp.map((x, i) => Pt(...R.p(x, yp[i]), encre, 13)).join('') + T(R.X(3.15), R.Y(330), 'PCHIP: 0 to 600 W', { ...S, c: vert, s: 38 }) + T(R.X(3.15), R.Y(200), 'spline: overshoots', { ...S, c: rouge, s: 38 }) + bas(R, [[0, '0'], [2, '2 h'], [3, '3 h'], [6, '6 h']]);
}
const tb = reg(11), yb = [19.8, 18.6, 16.7, 16.5, 15.2, 14.0, 13.1, 12.5, 11.7, 11.0, 10.7]; // sortie de code/04-degre.py
const nuage = (R) => tb.map((x, i) => Pt(...R.p(x, yb[i]), encre, 11)).join('');
{ // bruit
  const R = repere(0, 10, 8.5, 23.5, Z), p = interpoler(tb, yb);
  A['24-bruit'] = T(400, 60, 'through 11 noisy readings', { s: 44 }) + R.axes + courbe(R, nuit, 0, 10, vert, 6) + Ch(suite(0, 10, 400, (x) => R.p(x, p(x))), rouge, 6) + nuage(R) + T(R.X(0.9), R.Y(22), '2.85 °C off', { ...S, c: rouge, s: 42 }) + T(R.X(6.2), R.Y(15), 'true curve', { ...S, c: vert, s: 38 }) + bas(R, heuresAxe);
}
{ // moindres carrés : trois points
  const R = repere(-0.35, 2.6, 15.4, 21, Z), t = [0, 1, 2], y = [20, 17, 17], d = (x) => 19.5 - 1.5 * x;
  A['25-moindres-carres'] = T(400, 60, 'pass between the points, on purpose', { s: 40 }) + R.axes + Ch([R.p(-0.25, d(-0.25)), R.p(2.5, d(2.5))], bleu, 7) + t.map((x, i) => Lg(...R.p(x, y[i]), ...R.p(x, d(x)), rouge, 7) + Pt(...R.p(x, y[i]), encre, 14)).join('') + T(R.X(0.12), R.Y(20), '+0.5', { ...S, c: rouge, s: 42 }) + T(R.X(1) - 18, R.Y(17.2), '−1', { ...G, c: rouge, s: 42 }) + T(R.X(2.1), R.Y(16.9), '+0.5', { ...S, c: rouge, s: 42 }) + T(R.X(1.15), R.Y(18.6), 'sum of squares 1.5', { ...S, s: 38 }) + bas(R, [[0, '0'], [1, '1 h'], [2, '2 h']]);
}
{ // degré
  const e = [[1, 0.88], [2, 0.22], [5, 0.22], [10, 2.85]];
  A['26-degre'] = T(400, 60, 'worst gap to the true curve, in °C', { s: 40 }) + Lg(60, 460, 750, 460, gris, 5) + e.map(([d, v], i) => Bx(110 + i * 160, 460 - v * 115, 110, v * 115, d < 2 ? '#f1f5fb' : d < 8 ? menthe : peche, d < 2 ? gris : d < 8 ? vert : rouge, 4) + T(165 + i * 160, 460 - v * 115 - 18, v.toFixed(2), { s: 40 }) + T(165 + i * 160, 505, d, { s: 36 })).join('') + T(400, 562, 'degree of the polynomial', { s: 36 });
}
{ // guide
  const l = (i, q, r, c, f) => { const y = 30 + 113 * i; return Bx(30, y, 320, 90, '#f1f5fb', clair) + T(190, y + (q[1] ? 38 : 56), q[0], { s: q[1] ? 30 : 32 }).replace('</text>', q[1] ? `<tspan x="190" dy="36">${q[1]}</tspan></text>` : '</text>') + Fl(355, y + 45, 410, y + 45, gris, 6) + boite(415, y, 355, 90, r, c, f, 32); };
  A['27-choisir'] = l(0, ['past the readings'], 'none: use a law', rouge, peche) + l(1, ['noisy readings'], 'least squares', bleu, ciel) + l(2, ['no overshoot'], 'segments, PCHIP', vert, menthe) + l(3, ['smooth, exact'], 'cubic spline', vert, menthe) + l(4, ['smooth, exact,', 'you place points'], 'Chebyshev', violet, lilas);
}
export default A;
