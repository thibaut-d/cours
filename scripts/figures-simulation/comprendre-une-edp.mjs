import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { calcule, erf, facteur } from '../../src/lib/simulateurs/lecons/comprendre-une-edp.ts';

// Couleurs : chaleur en rouge, son et corde en bleu, champ statique en violet, advection en vert, repères en gris.
// Le mur : dehors à gauche (5 °C), pièce à droite (20 °C), comme dans « Différences finies pour la diffusion ».
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12', beton = '#d5dae2', pale = '#dd9a80';
const titre = (t, s = 40) => T(400, 58, t, { s });
const poly = (pts, f, b = 'none', e = 4) => `<path d="M${pts.map((q) => q.map((v) => Math.round(v * 10) / 10).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const trace = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 200, (x) => R.p(x, f(x))), c, e, d);

const L = 0.2, AL = 8e-7, PI = Math.PI;
const taux = (n) => AL * ((n * PI) / L) ** 2;
const serie = (coef, x, t, N) => suite(1, N, N - 1, (n) => coef(Math.round(n)) * Math.sin((Math.round(n) * PI * x) / L) * Math.exp(-taux(Math.round(n)) * t)).reduce((a, b) => a + b, 0);
/** Mur à 20 °C au départ ; x en cm, t en secondes. */
const mur = (x, t, N = 600) => 5 + 0.75 * x + (N === 1 ? (30 / PI) * Math.sin((PI * x) / 20) * Math.exp(-taux(1) * t) : serie((n) => 30 / (n * PI), x / 100, t, N));
/** Mur à 5 °C au départ. */
const murFroid = (x, t) => 5 + 0.75 * x + serie((n) => (30 * (-1) ** n) / (n * PI), x / 100, t, 600);
/** Face droite isolée, départ à 20 °C. */
const isole = (x, t) => 5 + suite(1, 400, 399, (n) => { const m = 2 * Math.round(n) - 1; return (60 / (m * PI)) * Math.sin((m * PI * x) / 40) * Math.exp(-taux(m / 2) * t); }).reduce((a, b) => a + b, 0);

const cadreMur = { x: 110, y: 110, l: 600, h: 380 };
const axeMur = (R, y0, y1) => R.axes + T(R.X(0) - 14, R.Y(5) + 11, '5 °C', { ...G, c: gris, s: 32 }) + T(R.X(0) - 14, R.Y(20) + 11, '20 °C', { ...G, c: gris, s: 32 });

{
  const R = repere(0, 20, 0, 22, cadreMur);
  const c = (t, k, e = 7) => trace(R, 0.02, 20, (x) => mur(x, t), k, e);
  F['01-champ'] = titre('one number per place and per time') + axeMur(R) + Ch([R.p(0, 5), R.p(0, 20), R.p(20, 20)], gris, 6, tirets) + c(600, pale) + c(3600, rouge, 9) + c(21600, pale) + Pt(...R.p(5, mur(5, 3600)), encre, 14) +
    Lg(R.X(7.2), R.Y(6.4), R.X(5.25), R.Y(11.4), encre, 4) + T(R.X(6.2), R.Y(4.6), 'x = 5 cm, t = 1 h', { ...S, s: 38 }) + T(R.X(6.2), R.Y(1.7), 'T = 12.35 °C', { ...S, c: rouge, s: 42 }) + T(R.X(4.1), R.Y(15.8), '10 min', { ...S, c: '#b5583a', s: 30 }) + T(R.X(14.5), R.Y(12.6), '6 h', { ...S, c: '#b5583a', s: 34 }) + T(R.X(10), 545, 'depth x, from the outside', { c: gris, s: 34 }) + T(R.X(16), R.Y(20) - 14, 'start', { c: gris, s: 34 });
}
F['02-edp'] = titre('one equation, two kinds of change') + T(400, 250, '∂T/∂t = α · ∂²T/∂x²', { s: 76, c: rouge }) + Fl(205, 390, 205, 275, encre) + Fl(570, 390, 570, 275, encre) + boite(60, 400, 290, 110, 'in time', bleu, ciel, 46) + boite(425, 400, 290, 110, 'in space', vert, menthe, 46) + T(400, 572, 'the unknown is the whole function T(x, t)', { s: 34 }) + T(400, 145, 'partial differential equation', { c: gris, s: 40 });
{
  const l = (y, a, b, c, f, s = 44) => Bx(40, y, 720, 135, f, c) + T(65, y + 83, a, { ...S, c, s }) + T(735, y + 83, b, { ...G, s });
  F['03-trois-equations'] = titre('three phenomena, three equations') + l(95, 'heat', '∂T/∂t = α · ∂²T/∂x²', rouge, peche) + l(255, 'sound', '∂²p/∂t² = v² · ∂²p/∂x²', bleu, ciel) + l(415, 'static field', '∂²V/∂x² + ∂²V/∂y² = 0', violet, lilas, 38) + T(400, 590, 'they look alike, they behave differently', { c: gris, s: 34 });
}
{
  const l = (i, a, b, ok) => { const y = 90 + i * 118; return Bx(40, y, 720, 104, ok ? menthe : peche, ok ? vert : rouge) + T(62, y + 65, a, { ...S, s: 34 }) + T(660, y + 65, b, { ...G, c: ok ? vert : rouge, s: 36 }) + (ok ? coche(712, y + 53) : croix(712, y + 52)); };
  F['04-verifier'] = titre('left side = right side?') + l(0, 'A  20 °C everywhere', '0 = 0', true) + l(1, 'B  straight line', '0 = 0', true) + l(2, 'C  bump, 1.4 h', '−1.23 = −1.23', true) + l(3, 'D  bump, 2.8 h', '−0.88 ≠ −1.76', false) + T(400, 592, '°C per hour, at 5 cm, after 1 h', { c: gris, s: 32 });
}
{
  const R1 = repere(0, 20, 0, 22, { x: 60, y: 130, l: 310, h: 330 }), R2 = repere(0, 20, 0, 22, { x: 440, y: 130, l: 310, h: 330 });
  F['05-initiale'] = titre('same equation, two starts') + R1.axes + R2.axes + Ch([R1.p(0, 20), R1.p(20, 20)], rouge, 9) + Ch([R1.p(0, 5), R1.p(20, 5)], bleu, 9) + trace(R2, 0.02, 20, (x) => mur(x, 3600), rouge, 9) + trace(R2, 0, 19.98, (x) => murFroid(x, 3600), bleu, 9) +
    T(R1.X(10), R1.Y(20) + 48, 'wall at 20 °C', { c: rouge, s: 36 }) + T(R1.X(10), R1.Y(5) - 22, 'wall at 5 °C', { c: bleu, s: 36 }) + T(215, 520, 'start') + T(595, 520, '1 h later') + T(400, 580, 'faces at 5 °C and 20 °C in both cases', { c: gris, s: 34 });
}
{
  const R = repere(0, 2, -0.5, 3.4, { x: 90, y: 110, l: 620, h: 370 }), m = (a) => (x) => a * Math.sin((PI * x) / 2), q = Math.SQRT2;
  F['06-deux-departs'] = titre('same photo, two futures') + Lg(...R.p(0, 0), ...R.p(2, 0), gris, 4) + trace(R, 0, 2, m(2), encre, 7, tirets) + trace(R, 0, 2, m(2 * q), vert, 9) + trace(R, 0, 2, m(q), bleu, 9) + Pt(...R.p(0, 0), encre, 13) + Pt(...R.p(2, 0), encre, 13) + Fl(R.X(1), R.Y(2), R.X(1), R.Y(2.75), vert, 8) + Fl(R.X(1), R.Y(2), R.X(1), R.Y(1.48), bleu, 8) +
    T(400, R.Y(3.02), 'launched upwards: 2.8 cm', { c: vert, s: 38 }) + T(400, R.Y(0.35), 'released: 1.4 cm', { c: bleu, s: 38 }) + T(400, 530, 'dashed: the photo, 2 cm high', { s: 36 }) + T(400, 580, 'solid: 0.025 s later', { s: 36 });
}
{
  const R = repere(0, 20, 0, 22, cadreMur), c = (t, k, e = 7) => trace(R, 0.02, 20, (x) => mur(x, t), k, e);
  F['07-dirichlet'] = titre('Dirichlet: the value is imposed') + R.axes + c(600, pale) + c(3600, pale) + c(21600, pale) + Pt(...R.p(0, 5), encre, 18) + Pt(...R.p(20, 20), encre, 18) + Fl(R.X(4.4), R.Y(2.2), R.X(0.9), R.Y(4.3), encre, 6) + T(R.X(4.8), R.Y(1.5), 'always 5 °C', { ...S, s: 42 }) + T(R.X(19.6), R.Y(11.2), 'always 20 °C', { ...G, s: 42 }) + Fl(R.X(17.6), R.Y(13.6), R.X(19.6), R.Y(18.7), encre, 6) + T(R.X(10), 550, 'the curves move, the two ends do not', { c: gris, s: 34 });
}
{
  const R = repere(0, 20, 0, 22, cadreMur), c = (t, k, e = 8) => trace(R, 0.02, 20, (x) => isole(x, t), k, e);
  const fin = [3600, 10800, 21600].map((t) => Lg(...R.p(16.6, isole(20, t)), ...R.p(20, isole(20, t)), encre, 4, '10 10')).join('');
  F['08-neumann'] = titre('Neumann: the slope is imposed') + axeMur(R) + Bx(R.X(20) + 2, R.Y(22), 34, R.Y(0) - R.Y(22), '#f4dfa3', '#a7801d', 0) + c(3600, pale) + c(10800, rouge) + c(21600, pale) + fin + T(R.X(19.6), R.Y(3), 'insulated face: slope 0', { ...G, s: 40 }) + ['1 h', '3 h', '6 h'].map((t, i) => T(R.X(12.5), R.Y(isole(12.5, [3600, 10800, 21600][i])) - 18, t, { ...G, c: '#b5583a', s: 34 })).join('') + T(R.X(10), 550, 'every curve arrives flat on the right', { c: gris, s: 34 });
}
{
  const R = repere(-6, 20, 0, 22, { x: 60, y: 105, l: 680, h: 350 });
  F['09-robin'] = titre('Robin: exchange with the air') + Bx(R.X(0), R.Y(22), R.X(20) - R.X(0), R.Y(0) - R.Y(22), beton, gris, 0) + Ch([R.p(-6, 5), R.p(-1.6, 5), R.p(-1.1, 5.7), R.p(-0.5, 9), R.p(0, 12.5)], bleu, 9) + Ch([R.p(0, 12.5), R.p(20, 20)], rouge, 9) + Pt(...R.p(0, 12.5), encre, 15) + Pt(...R.p(20, 20), encre, 15) +
    T(R.X(-3.6), R.Y(5) + 48, 'air: 5 °C', { c: bleu, s: 38 }) + T(R.X(1), R.Y(9.2), 'face: 12.5 °C', { ...S, s: 42 }) + T(R.X(19), R.Y(16.4) + 16, '20 °C', { ...G, s: 40 }) + Fl(R.X(12), R.Y(4.5), R.X(6), R.Y(4.5), rouge, 12) + T(R.X(13), R.Y(4.5) + 13, '60 W/m²', { ...S, c: rouge, s: 40 }) + T(400, 515, 'the air adds its own resistance', { s: 38 }) + T(400, 570, 'neither the value nor the slope is known in advance', { c: gris, s: 32 });
}
{
  const l = (i, a, b, c, f) => { const y = 95 + i * 118; return Bx(40, y, 720, 104, f, c) + T(62, y + 66, a, { ...S, c, s: 40 }) + T(738, y + 66, b, { ...G, s: 36 }); };
  F['10-compter'] = titre('how many conditions?') + l(0, 'heat', '1 at the start, 1 per face', rouge, peche) + l(1, 'sound', '2 at the start, 1 per end', bleu, ciel) + l(2, 'static field', 'no start, 1 all round', violet, lilas) + l(3, 'advection', '1 at the start, inlet only', vert, menthe) + T(400, 592, 'one missing: many solutions', { c: gris, s: 34 });
}
{
  const R = repere(-5, 5, 0, 5, { x: 230, y: 90, l: 340, h: 170 });
  const b = (x, t, c, f) => Fl(400, 300, x, 395, c, 7) + boite(x - 115, 405, 230, 90, t, c, f, 42) + T(x, 565, '?', { c, s: 66 });
  F['11-essai'] = titre('one shape, three equations') + Lg(...R.p(-5, 0), ...R.p(5, 0), gris, 4) + Ch([R.p(-5, 0), R.p(-1.5, 0), R.p(-1.5, 4), R.p(1.5, 4), R.p(1.5, 0), R.p(5, 0)], encre, 9) + T(R.X(2), R.Y(3), 'height 4', { ...S, s: 38 }) + b(140, 'heat', rouge, peche) + b(400, 'waves', bleu, ciel) + b(660, 'advection', vert, menthe);
}
{
  const c = (x, s, n, e, k, f) => Bx(x, 150, 230, 340, f, k) + T(x + 115, 245, s, { c: k, s: 60 }) + T(x + 115, 345, n, { s: 38 }) + T(x + 115, 435, e, { c: k, s: 38 });
  F['12-discriminant'] = titre('look at the sign of b² − 4ac') + c(35, '&lt; 0', 'elliptic', 'static field', violet, lilas) + c(285, '= 0', 'parabolic', 'heat', rouge, peche) + c(535, '> 0', 'hyperbolic', 'waves', bleu, ciel);
}
{
  const R = repere(0, 20, -3, 8, { x: 70, y: 110, l: 660, h: 370 });
  const f = (t) => (x) => 5 * Math.sin((PI * x) / 20) / facteur(1, t) + (2 * Math.sin((5 * PI * x) / 20)) / facteur(5, t);
  F['13-parabolique'] = titre('heat irons out the narrow ripples first') + Lg(...R.p(0, 0), ...R.p(20, 0), gris, 4) + trace(R, 0, 20, f(0), pale, 7) + trace(R, 0, 20, f(600), rouge, 10) + T(R.X(2.2), R.Y(6.7), 'start', { c: '#b5583a', s: 38 }) + T(R.X(7), R.Y(1.3), 'after 10 min', { ...S, c: rouge, s: 40 }) + T(400, 520, '4 cm ripples: divided by 19', { s: 40 }) + T(400, 575, 'the 20 cm bump: divided by 1.13', { s: 40 });
}
{
  const log = (x) => { const z = x / 100 / (2 * Math.sqrt(AL * 60)); return z < 4 ? Math.log10(15 * (1 - erf(z))) : (Math.log(15) - z * z - Math.log(z * Math.sqrt(PI)) + Math.log1p(-0.5 / z ** 2 + 0.75 / z ** 4)) / Math.LN10; };
  const R = repere(0, 10, -24, 2, { x: 110, y: 100, l: 610, h: 390 });
  F['14-vitesse-infinie'] = titre('one minute later: never zero, but…') + R.axes + trace(R, 0, 10, log, rouge, 9) + Lg(...R.p(0, -2), ...R.p(10, -2), encre, 5, tirets) + Pt(...R.p(5, log(5)), rouge, 13) + Pt(...R.p(10, log(10)), rouge, 13) + T(R.X(9.9), R.Y(-2) - 16, 'limit: 0.01 °C', { ...G, s: 36 }) + T(R.X(5.4), R.Y(log(5)) + 2, '5 cm: 0.000005 °C', { ...S, c: rouge, s: 34 }) + T(R.X(9.1), R.Y(log(10)) + 8, '10 cm: 3 × 10⁻²³ °C', { ...G, c: rouge, s: 38 }) + T(R.X(5), 545, 'depth in the wall', { c: gris, s: 34 }) + T(R.X(0.25), R.Y(-14), 'drop', { ...S, c: gris, s: 34 }) + T(R.X(0.25), R.Y(-14) + 36, '(powers of 10)', { ...S, c: gris, s: 30 });
}
{
  const R = repere(4, 16, 0, 11.5, { x: 80, y: 110, l: 640, h: 350 });
  F['15-hyperbolique'] = titre('sound: what this point can know') + poly([R.p(10, 10), R.p(10 - 3.43, 0), R.p(10 + 3.43, 0)], ciel, bleu, 6) + R.axes + Lg(...R.p(6.57, 0), ...R.p(13.43, 0), bleu, 14) + Pt(...R.p(10, 10), encre, 15) + T(R.X(10.5), R.Y(10) + 6, '10 m, 0.010 s', { ...S, s: 38 }) + T(R.X(10), R.Y(2.2), '3.43 m each side', { c: bleu, s: 32 }) + T(R.X(5.4), R.Y(5), 'no', { c: gris, s: 36 }) + T(R.X(5.4), R.Y(5) + 38, 'effect', { c: gris, s: 36 }) + T(R.X(14.7), R.Y(5), 'no', { c: gris, s: 36 }) + T(R.X(14.7), R.Y(5) + 38, 'effect', { c: gris, s: 36 }) + T(400, 515, 'position along the pipe', { c: gris, s: 34 }) + T(400, 570, 'only this part of the start counts', { c: bleu, s: 38 });
}
{
  // Carré à 100 V en haut, 0 V ailleurs : série exacte, lignes de même potentiel cherchées par dichotomie.
  const V = (x, y) => suite(1, 199, 99, (n) => { const m = Math.round(n); return (400 / (m * PI)) * Math.sin(m * PI * x) * Math.exp(m * PI * (y - 1)) * ((1 - Math.exp(-2 * m * PI * y)) / (1 - Math.exp(-2 * m * PI))); }).reduce((a, b) => a + b, 0);
  const R = repere(0, 1, 0, 1, { x: 210, y: 130, l: 380, h: 380 });
  const niveau = (v) => suite(0.004, 0.996, 124, (x) => { let [a, b] = [0, 0.995]; if (V(x, b) < v) return null; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (V(x, m) < v) a = m; else b = m; } return R.p(x, a); }).filter(Boolean);
  F['16-elliptique'] = titre('every edge decides every point') + Bx(210, 130, 380, 380, '#faf7fd', 'none', 0) + [10, 25, 50, 75].map((v) => Ch(niveau(v), violet, 5)).join('') + Ch([R.p(0, 1), R.p(0, 0), R.p(1, 0), R.p(1, 1)], encre, 10) + Lg(...R.p(0, 1), ...R.p(1, 1), rouge, 14) + Pt(...R.p(0.5, 0.5), encre, 14) + T(400, 112, '100 V', { c: rouge, s: 38 }) + T(400, 556, '0 V', { s: 38 }) + T(150, 330, '0 V', { s: 38 }) + T(650, 330, '0 V', { s: 38 }) + halo(T(400, R.Y(0.5) + 48, '25 V', { c: violet, s: 40 })) + T(400, 590, 'lines: 10, 25, 50 and 75 V', { c: violet, s: 32 });
}
{
  const R = repere(0, 10, 0, 5, { x: 60, y: 140, l: 680, h: 260 }), b = (m) => (x) => 3.6 * Math.exp(-((x - m) ** 2) / 0.5);
  F['17-advection'] = titre('advection: carried along, unchanged') + Lg(...R.p(0, 0), ...R.p(10, 0), gris, 5) + trace(R, 0, 10, b(2.5), gris, 7, tirets) + trace(R, 0, 10, b(6.5), vert, 10) + Fl(R.X(3.6), R.Y(2.6), R.X(5.3), R.Y(2.6), vert, 10) + T(R.X(2.5), R.Y(4.1), 'start', { c: gris, s: 38 }) + T(R.X(6.5), R.Y(4.1), 'later', { c: vert, s: 38 }) + T(R.X(0), 460, 'inlet: 1 condition', { ...S, s: 36 }) + T(R.X(10), 460, 'outlet: nothing', { ...G, s: 36 }) + T(400, 545, 'only one derivative in time and one in space', { c: gris, s: 34 });
}
{
  const l = (i, a, b, d, c, f) => { const y = 95 + i * 160; return Bx(40, y, 720, 140, f, c) + T(65, y + 58, a, { ...S, c, s: 44 }) + T(735, y + 58, b, { ...G, c, s: 42 }) + T(65, y + 114, d, { ...S, s: 38 }); };
  F['18-reponse'] = titre('three roles for the curvature') + l(0, 'heat', '∂T/∂t', 'sets the speed: heat spreads', rouge, peche) + l(1, 'sound', '∂²p/∂t²', 'sets the acceleration: sound travels', bleu, ciel) + l(2, 'static field', 'no time', 'curvatures cancel out: a balance', violet, lilas);
}
{
  const R1 = repere(0, 20, 0, 22, { x: 70, y: 130, l: 300, h: 330 }), R2 = repere(0, 20, -8, 14, { x: 450, y: 130, l: 300, h: 330 });
  const f = (x) => mur(x, 1200);
  F['19-bords-nuls'] = titre('remove the line: the ends become 0') + poly([...suite(0.02, 20, 100, (x) => R1.p(x, f(x))), R1.p(0, 5)], peche) + R1.axes + trace(R1, 0.02, 20, f, rouge, 9) + Lg(...R1.p(0, 5), ...R1.p(20, 20), encre, 6, tirets) + Lg(...R2.p(0, 0), ...R2.p(20, 0), gris, 5) + trace(R2, 0.02, 20, (x) => f(x) - 5 - 0.75 * x, vert, 10) + Pt(...R2.p(0, 0), encre, 13) + Pt(...R2.p(20, 0), encre, 13) +
    T(R1.X(4.4), R1.Y(20.3), 'T', { c: rouge, s: 46 }) + T(R1.X(12), R1.Y(8), 'line T_eq', { ...S, s: 34 }) + T(R2.X(10), R2.Y(9.7), 'u = T − T_eq', { c: vert, s: 40 }) + T(R2.X(0), R2.Y(0) + 50, '0') + T(R2.X(20), R2.Y(0) + 50, '0') + T(220, 520, 'the wall after 20 min', { s: 34 }) + T(600, 520, 'the gap u', { s: 34 }) + T(400, 580, 'same equation, simpler ends', { c: gris, s: 34 });
}
{
  const m = (x, w) => repere(0, 1, 0, 1, { x, y: 190, l: w, h: 220 });
  const A = m(45, 190), B = m(310, 190), C = m(575, 190), s = (x) => Math.sin(PI * x), e = (t) => Math.exp(-2.4 * t);
  F['20-separer'] = titre('one shape × one fading') + A.axes + B.axes + C.axes + trace(A, 0, 1, s, vert, 9) + trace(B, 0, 1, e, bleu, 9) + [1, 0.6, 0.36, 0.2].map((k, i) => trace(C, 0, 1, (x) => k * s(x), i ? pale : rouge, 7)).join('') + T(272, 315, '×', { s: 60 }) + T(538, 315, '=', { s: 60 }) + T(140, 160, 'f(x)', { c: vert, s: 46 }) + T(405, 160, 'g(t)', { c: bleu, s: 46 }) + T(670, 160, 'u(x, t)', { c: rouge, s: 46 }) + T(140, 465, 'place', { c: gris, s: 36 }) + T(405, 465, 'time', { c: gris, s: 36 }) + T(670, 465, 'place', { c: gris, s: 36 }) + T(400, 555, 'the shape stays, only its height falls', { s: 38 });
}
{
  const l = (n, y, t) => { const R = repere(0, 20, -1, 1, { x: 60, y, l: 360, h: 110 }); return Lg(...R.p(0, 0), ...R.p(20, 0), gris, 4) + trace(R, 0, 20, (x) => Math.sin((n * PI * x) / 20), [rouge, violet, bleu][n - 1], 9) + Pt(...R.p(0, 0), encre, 9) + Pt(...R.p(20, 0), encre, 9) + T(460, y + 45, `n = ${n}`, { ...S, c: [rouge, violet, bleu][n - 1], s: 40 }) + T(460, y + 92, t, { ...S, s: 38 }); };
  F['21-modes'] = titre('n times narrower, n² times faster') + l(1, 100, 'fades in 84 min') + l(2, 250, 'fades in 21 min') + l(3, 400, 'fades in 9.4 min') + T(400, 570, 'time to fall to 37%', { c: gris, s: 36 });
}
{
  const R = repere(0, 20, 0, 24, cadreMur), c = (N, k, e, d = '') => Ch(suite(0, 20, 400, (x) => R.p(x, mur(x, 0, N))), k, e, d);
  F['22-somme'] = titre('at t = 0: rebuild the flat wall') + axeMur(R) + Ch([R.p(0, 20), R.p(20, 20)], encre, 5, tirets) + c(1, '#9db7dd', 6) + c(3, vert, 7) + c(10, rouge, 8) + T(R.X(4.2), R.Y(8.6), '1 term', { ...S, c: '#5b7fb5', s: 38 }) + T(R.X(9), R.Y(16) + 14, '3 terms', { ...S, c: vert, s: 38 }) + T(R.X(9), R.Y(12.6) + 6, '10 terms', { ...S, c: rouge, s: 38 }) + T(R.X(10), 550, 'dashed: the target, 20 °C', { s: 36 });
}
{
  const Xs = [430, 570, 700], l = (y, t, ok) => Bx(30, y - 48, 740, 92, '#f6f8fc', clair) + T(50, y + 10, t, { ...S, s: 34 }) + ok.map((o, i) => (o ? coche(Xs[i], y - 2) : croix(Xs[i], y - 2))).join('');
  F['23-controler'] = titre('three checks, three different faults') + T(430, 135, 'equation', { s: 34 }) + T(570, 135, 'faces', { s: 34 }) + T(700, 135, 'start', { s: 34 }) + l(205, 'correct sum', [1, 1, 1]) + l(310, 'n, not n²', [0, 1, 1]) + l(415, '15, not 30', [1, 1, 0]) + l(520, 'faces swapped', [1, 0, 0]) + T(400, 592, 'one check alone misses a fault', { c: gris, s: 34 });
}
{
  const l = (i, a, b, c, f) => { const y = 95 + i * 140; return Bx(40, y, 720, 122, f, c) + T(65, y + 54, a, { ...S, c, s: 42 }) + T(65, y + 102, b, { ...S, s: 34 }); };
  F['24-bien-pose'] = titre('a well-posed problem') + l(0, '1. a solution exists', 'the conditions do not contradict', bleu, ciel) + l(1, '2. only one', 'nothing is left to choose', violet, lilas) + l(2, '3. it is stable', 'a tiny change in, a small change out', vert, menthe) + T(400, 560, 'one of them fails: ill-posed', { c: rouge, s: 42 });
}
{
  const R = repere(0, 20, 0, 6, { x: 190, y: 130, l: 420, h: 330 });
  F['25-maximum'] = titre('hottest and coldest: on these three sides') + Bx(R.X(0), R.Y(6), 420, 330, '#fdf3ee', 'none', 0) + Ch([R.p(0, 6), R.p(0, 0), R.p(20, 0), R.p(20, 6)], rouge, 16) + T(95, R.Y(3), 'face', { c: bleu, s: 38 }) + T(95, R.Y(3) + 44, '5 °C', { c: bleu, s: 38 }) + T(705, R.Y(3), 'face', { c: rouge, s: 38 }) + T(705, R.Y(3) + 44, '20 °C', { c: rouge, s: 38 }) + T(400, 520, 'start: 20 °C', { c: rouge, s: 38 }) + T(400, R.Y(3.2), 'inside, later:', { s: 38 }) + T(400, R.Y(3.2) + 48, 'from 5 to 20 °C', { s: 38 }) + Fl(R.X(1.6), R.Y(3.6), R.X(1.6), R.Y(5.6), gris, 6) + T(R.X(2.6), R.Y(5.2), 'time', { ...S, c: gris, s: 34 }) + T(400, 580, 'no source inside', { c: gris, s: 34 });
}
{
  const R = repere(0, 20, 0, 34, { x: 170, y: 120, l: 460, h: 350 }), d = (b, c) => Lg(...R.p(0, b), ...R.p(20, b + 15), c, 9);
  F['26-neumann-pur'] = titre('only the slopes: which height?') + Bx(R.X(0), R.Y(34), 460, 350, '#eef1f6', 'none', 0) + d(1, pale) + d(5, rouge) + d(9, pale) + d(13, pale) + Fl(785, 220, 645, 220, rouge, 12) + Fl(155, 400, 15, 400, rouge, 12) + T(712, 185, '120 W/m²', { c: rouge, s: 32 }) + T(86, 365, '120 W/m²', { c: rouge, s: 32 }) + T(712, 275, 'in', { c: rouge, s: 40 }) + T(86, 455, 'out', { c: rouge, s: 40 }) + T(R.X(1), R.Y(30), 'all have the same slope', { ...S, s: 36 }) + T(400, 530, 'in = out: many solutions', { s: 42 }) + T(400, 583, 'in ≠ out: no equilibrium at all', { s: 38 });
}
{
  const R1 = repere(0, 20, 0, 24, { x: 60, y: 140, l: 270, h: 280 }), R2 = repere(0, 20, 0, 24, { x: 470, y: 140, l: 270, h: 280 });
  F['27-rebours'] = titre('measure now, compute the past') + R1.axes + R2.axes + trace(R2, 0, 20, (x) => calcule(x / 100, 0, 0.02, 0.01), rouge, 9) + Fl(460, 280, 345, 280, encre, 12) + T(R1.X(10), R1.Y(10), '?', { c: rouge, s: 120 }) + T(195, 480, '10 min ago', { s: 40 }) + T(605, 480, 'now', { s: 40 }) + T(400, 555, 'measured with an error of 0.01 °C', { s: 40 });
}
{
  const R = repere(0, 5.4, 0, 9, { x: 90, y: 105, l: 640, h: 370 }), f = (w) => Math.log10(Math.exp(AL * (PI / (w / 100)) ** 2 * 60));
  const p = [[2, '× 3.3', 20, -26], [1, '× 114', 26, -12], [0.5, '× 170 million', 30, 6]];
  F['28-amplification'] = titre('back one minute: narrow ripples explode') + R.axes + trace(R, 0.485, 5.4, f, rouge, 8) + p.map(([w, t, dx, dy]) => Pt(...R.p(w, f(w)), encre, 13) + T(R.X(w) + dx, R.Y(f(w)) + dy, t, { ...S, c: rouge, s: 40 })).join('') + [0.5, 1, 2, 5].map((w) => T(R.X(w), 520, `${w}`, { s: 34 })).join('') + T(735, 215, 'factor (powers of 10)', { ...G, c: gris, s: 34 }) + T(410, 572, 'width of one ripple, in cm', { c: gris, s: 36 });
}
export default F;
