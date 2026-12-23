// Schémas de la leçon « Valider un moyen de mesure ». Points et courbes viennent de l’étude calculée par le simulateur.
// Couleurs constantes : les axes (pièces) en bleu, les opérateurs en violet, la répétition en vert, la mesure entière et l’alerte en rouge.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, doubleFleche, coche, croix } from './outils.mjs';
import { anova, etude, Z_P, Z_R } from '../../src/lib/simulateurs/lecons/valider-un-moyen-de-mesure.ts';

const F = {};
const titre = (t, s = 40) => T(400, 58, t, { s });
const g = (x, y, t, c = encre, s = 34) => T(x, y, t, { c, s, a: 'start' });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const cloche = (z) => Math.exp((-z * z) / 2);
const cercleVide = (x, y, c, k = 11) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="#fff" stroke="${c}" stroke-width="5"/>`;
const carre = (x, y, c, k = 10) => `<rect x="${r(x - k)}" y="${r(y - k)}" width="${2 * k}" height="${2 * k}" fill="${c}"/>`;
/** Une forme par opérateur : A rond plein, B rond vide, C carré. */
const op = (j, x, y, k = 10) => (j === 0 ? Pt(x, y, violet, k) : j === 1 ? cercleVide(x, y, violet, k) : carre(x, y, violet, k - 1));
const y = etude(), A = anova(y);
const intervalle = (x1, x2, yy, c, m, e = 9) => Lg(x1, yy, x2, yy, c, e) + Lg(x1, yy - 20, x1, yy + 20, c, e) + Lg(x2, yy - 20, x2, yy + 20, c, e) + Pt(m, yy, c, 15);

{
  const X = (v) => 400 + v * 8.2, axes = Z_R.slice(0, 30).map((v) => 12 * v), mesure = Z_R.slice(30, 60).map((v) => 5 * v);
  const bande = (yy, z, c, t, n) => Bx(30, yy - 62, 740, 126, '#f7f9fc', clair, 12) + z.map((v, i) => Pt(X(v), yy + 32 + ((i * 7) % 5) * 5 - 10, c, 7)).join('') + g(50, yy - 22, t, c, 34) + T(745, yy - 22, n, { c, s: 34, a: 'end' });
  F['01-dispersion'] = titre('two spreads hide in one') + bande(155, axes, bleu, 'the shafts differ', '12 µm') + bande(300, mesure, rouge, 'the measurement varies', '5 µm') + bande(445, axes.map((v, i) => v + mesure[i]), encre, 'what you read', '13 µm') + T(400, 565, '12² + 5² = 13²', { s: 44 });
}
{
  const X = (v) => 400 + (v - 13) * 62, l = y[9][1];
  F['02-repetabilite'] = titre('repeatability: nothing changes') + lot([[400, 125, 'same shaft, same operator, same micrometer,'], [400, 168, 'same method, same place, a short time']], { s: 32 }) + Lg(80, 340, 720, 340, gris, 5) + l.map((v) => cercleVide(X(v), 340, vert, 17)).join('') + lot(l.map((v) => [X(v), 295, `${v}`]), { c: vert, s: 40 }) + T(400, 400, 'three readings of shaft 10, in µm', { c: gris, s: 32 }) + T(400, 500, 'they still differ', { c: vert, s: 42 }) + T(400, 560, 'standard deviation: σᵣ', { c: vert, s: 38 });
}
{
  const X = (v) => 510 + (v - 12) * 38, n = ['operator A', 'operator B', 'operator C'], m = y[9].map((c) => c.reduce((a, b) => a + b, 0) / 3);
  F['03-reproductibilite'] = titre('now the operator changes') + n.map((_, j) => Bx(30, 95 + 120 * j, 740, 104, j % 2 ? '#fff' : '#f7f9fc', clair, 12) + y[9][j].map((v, k) => op(j, X(v), 147 + 120 * j + (k - 1) * 9, 13)).join('') + Lg(X(m[j]), 105 + 120 * j, X(m[j]), 189 + 120 * j, rouge, 6)).join('') + lot(n.map((t, j) => [50, 158 + 120 * j, t]), { c: violet, s: 34, a: 'start' }) + lot([8, 12, 16].map((v) => [X(v), 490, `${v}`]), { c: gris }) + T(400, 535, 'shaft 10, readings in µm', { c: gris, s: 32 }) + T(400, 582, 'red: mean of each operator', { c: rouge, s: 32 });
}
{
  const pan = (x, a, b, t, c) => { const Y = (v) => 400 - v * 8, X = (i) => x + 60 + i * 110; return Bx(x, 130, 340, 330, '#f7f9fc', clair, 12) + Ch(a.map((v, i) => [X(i), Y(v)]), violet, 6) + a.map((v, i) => Pt(X(i), Y(v), violet, 12)).join('') + Ch(b.map((v, i) => [X(i), Y(v)]), violet, 6, '12 11') + b.map((v, i) => cercleVide(X(i), Y(v), violet, 12)).join('') + T(x + 170, 112, t, { c, s: 34 }); };
  F['04-interaction'] = titre('does B read higher everywhere?') + pan(40, [0, 10, 20], [8, 18, 28], 'same gap', vert) + pan(420, [0, 10, 20], [1, 14, 31], 'gap depends on size', rouge) + lot([0, 1, 2].flatMap((i) => [[100 + 110 * i, 500, ['small', 'medium', 'large'][i]], [480 + 110 * i, 500, ['small', 'medium', 'large'][i]]]), { s: 28, c: bleu }) + lot([[210, 565, 'operator effect'], [590, 565, '+ interaction']], { s: 36 });
}
{
  const X = (i) => 150 + i * 62, Y = (j) => 170 + j * 95;
  F['05-plan'] = titre('every operator, every shaft') + Array.from({ length: 10 }, (_, i) => [0, 1, 2].map((j) => Bx(X(i) - 27, Y(j) - 38, 54, 76, '#f7f9fc', clair, 8) + [-1, 0, 1].map((k) => op(j, X(i), Y(j) + k * 23, 7)).join('')).join('')).join('') + lot([0, 1, 2].map((j) => [70, Y(j) + 12, 'ABC'[j]]), { c: violet, s: 42 }) + lot(Array.from({ length: 10 }, (_, i) => [X(i), 455, `${i + 1}`]), { c: bleu, s: 34 }) + T(430, 500, 'shafts', { c: bleu, s: 34 }) + T(400, 570, '10 × 3 × 3 = 90 readings', { s: 44 });
}
{
  const ordre = [1, 0, 2, 2, 1, 0, 0, 2, 1, 1, 2, 0, 2, 0, 1, 0, 1, 2];
  const pan = (yy, l, t, u) => Bx(30, yy, 740, 215, '#f7f9fc', clair, 12) + Lg(60, yy + 180, 470, yy + 60, gris, 5) + l.map((j, i) => op(j, 68 + i * 23, yy + 178 - i * 6.7, 10)).join('') + g(60, yy + 45, t, encre, 34) + lot(u.map((v, i) => [500, yy + 95 + 50 * i, v]), { s: 32, a: 'start' });
  F['06-ordre'] = titre('the zero slips: +6 µm') + pan(85, suite(0, 17, 17, (i) => Math.floor(i / 6)), 'A, then B, then C', ['operators:', '2.5, not 1.5 µm']) + pan(315, ordre, 'random order', ['operators: 1.5', 'repeat: 2.7, not 2']) + T(400, 580, 'a drift must not look like an operator', { s: 34 });
}
{
  const pan = (x, s, t) => { const X = (v) => x + 165 + v * 3.4; return Ch(suite(-45, 45, 90, (v) => [X(v), 330 - 200 * Math.min(1, 6 / s) * cloche(v / s)]), bleu, 7) + Lg(x, 330, x + 330, 330, gris, 5) + T(x + 165, 385, t, { c: bleu, s: 36 }); };
  F['07-fabrication'] = titre('a better lathe, the same micrometer') + pan(40, 12, 'today: 12 µm') + pan(430, 4, 'tomorrow: 4 µm') + Fl(378, 270, 432, 270, encre, 7) + T(400, 430, 'spread of the shafts', { c: gris, s: 32 }) + T(400, 500, 'same operators, same method', { s: 36 }) + T(400, 560, 'what will the study say?', { c: rouge, s: 42 });
}
{
  const X = (v) => 400 + v * 95, c = suite(-3.4, 3.4, 90, (z) => [X(z), 330 - 210 * cloche(z)]);
  // Rangées de hauteur selon l’ordre des tailles : dix points restent comptables.
  const tri = [...Z_P].sort((a, b) => a - b), rangee = (f, yy, c) => tri.map((z, i) => `<circle cx="${r(f(z))}" cy="${yy + (i % 4) * 19}" r="11" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('');
  F['08-pieces'] = titre('which ten shafts?') + Ch(c, bleu, 7) + Lg(60, 330, 740, 330, gris, 5) + T(400, 306, 'the production', { c: bleu, s: 36 }) + rangee((z) => X(z), 356, vert) + T(400, 458, 'from several days: they show it', { c: vert, s: 36 }) + rangee((z) => X(0.9 + 0.25 * z), 484, rouge) + T(400, 586, 'ten in a row: one moment only', { c: rouge, s: 36 });
}
{
  const l = [['mean', 0, 5, gris], ['shaft 3', 5, 16, bleu], ['operator B', 16, 19, violet], ['the pair', 19, 20, encre], ['repeat', 20, 21, vert]], Y = (v) => 475 - v * 16.5;
  F['09-decouper'] = titre('one reading, five pieces') + l.map(([, a, b, c], i) => Bx(60 + i * 140, Y(b), 110, Y(a) - Y(b), c, 'none', 3) + (i < 4 ? Lg(60 + i * 140, Y(b), 310 + i * 140 > 760 ? 730 : 310 + i * 140, Y(b), gris, 3, '6 7') : '')).join('') + Lg(40, Y(0), 760, Y(0), gris, 5) + lot(l.map(([, a, b], i) => [115 + i * 140, Y(b) - 14, `${i ? '+' : ''}${b - a}`]), { s: 38 }) + lot(l.map(([t], i) => [115 + i * 140, 515, t]), { s: 28 }) + T(400, 575, '5 + 11 + 3 + 1 + 1 = 21 µm', { s: 40 });
}
{
  const l = [['shafts', '1176', '2', '588', bleu], ['operators', '108', '1', '108', violet], ['pairs', '24', '2', '12', encre], ['repeats', '24', '6', '4', vert]];
  F['10-carres'] = titre('squares, then mean squares') + l.map((_, i) => Bx(35, 150 + 82 * i, 730, 70, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot([[60, 128, 'source'], [330, 128, 'S'], [500, 128, 'freedom'], [690, 128, 'M']], { c: gris, s: 32 }).replace('x="60"', 'x="105"') + l.map(([n, , , , c], i) => g(60, 197 + 82 * i, n, c, 36)).join('') + lot(l.flatMap(([, a, b, m], i) => [[330, 197 + 82 * i, a], [500, 197 + 82 * i, b], [690, 197 + 82 * i, m]]), { s: 38 }) + T(400, 520, 'M = S / freedom, in µm²', { s: 38 }) + T(400, 572, '1176 + 108 + 24 + 24 = 1332', { c: gris, s: 34 });
}
{
  const b = (x, yy, l, c, f) => Bx(x, yy - 47, l, 72, f, c, 10), Y = [150, 260, 370, 480];
  F['11-esperance'] = titre('what each mean square contains') + lot(['shafts', 'operators', 'pairs', 'repeats'].map((t, i) => [40, Y[i], t]), { s: 34, a: 'start' }) + Y.map((yy) => b(230, yy, 130, vert, menthe)).join('') + Y.slice(0, 3).map((yy) => b(375, yy, 150, encre, '#f1f5fb')).join('') + b(540, Y[0], 220, bleu, ciel) + b(540, Y[1], 220, violet, lilas) + lot(Y.map((yy) => [295, yy, 'repeat']), { c: vert }) + lot(Y.slice(0, 3).map((yy) => [450, yy, '2 × pair'])) + lot([[650, Y[0], '4 × shaft']], { c: bleu }) + lot([[650, Y[1], '6 × operator']], { c: violet }) + T(400, 565, 'variances, on average; two readings per pair', { s: 32, c: gris });
}
{
  const l = [['repeat', '4', '4', vert], ['pair', '(12 − 4) / 2', '4', encre], ['operator', '(108 − 12) / 6', '16', violet], ['shaft', '(588 − 12) / 4', '144', bleu]];
  F['12-composantes'] = titre('take away, then divide') + l.map((_, i) => Bx(35, 150 + 85 * i, 730, 73, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot([[60, 128, 'source'], [270, 128, 'calculation'], [600, 128, 'σ² (µm²)']], { c: gris, s: 32, a: 'start' }) + l.map(([n, t, v, c], i) => lot([[60, 199 + 85 * i, n], [270, 199 + 85 * i, t], [640, 199 + 85 * i, v]], { c, a: 'start', s: 38 })).join('') + T(400, 560, 'measurement: 4 + 4 + 16 = 24 µm²', { c: rouge, s: 40 });
}
{
  const R = repere(0.4, 10.6, -15, 42, { x: 90, y: 95, l: 660, h: 390 });
  F['13-programme'] = titre('90 readings, ten shafts') + R.axes + Ch(A.mP.map((v, i) => R.p(i + 1, v)), bleu, 5) + y.flatMap((p, i) => p.flatMap((c, j) => c.map((v) => op(j, R.X(i + 1 + 0.24 * (j - 1)), R.Y(v), 6)))).join('') + lot([0, 20, 40].map((v) => [78, R.Y(v) + 11, `${v}`]), { a: 'end', c: gris }) + lot(suite(1, 10, 9, (i) => [R.X(i), 525, `${i}`]), { c: bleu }) + g(110, 125, 'µm', gris, 32) + Pt(170, 562, violet, 9) + cercleVide(300, 562, violet, 9) + carre(430, 562, violet, 9) + lot([[190, 573, 'A'], [320, 573, 'B'], [450, 573, 'C']], { c: violet, a: 'start', s: 34 }) + g(520, 573, 'line: means', bleu, 32);
}
{
  // Loi de Fisher à 2 et 18 degrés de liberté : densité (1 + 2x/18)^(−10).
  const d = (x) => (1 + x / 9) ** -10, R = repere(0, 6, 0, 1.05, { x: 80, y: 100, l: 660, h: 350 }), v = A.M.O / A.M.PO;
  const queue = suite(v, 6, 60, (x) => R.p(x, d(x)));
  F['14-test-f'] = titre('is the operator effect just chance?') + `<path d="M${queue.map((p) => p.map(r).join(' ')).join('L')}L${r(R.X(6))} ${r(R.Y(0))}L${r(R.X(v))} ${r(R.Y(0))}Z" fill="${peche}"/>` + R.axes + Ch(suite(0, 6, 120, (x) => R.p(x, d(x))), encre, 7) + Lg(R.X(v), R.Y(0), R.X(v), 260, rouge, 7) + T(R.X(v), 240, 'F = 1.61', { c: rouge, s: 40 }) + g(R.X(v) + 60, 380, 'area p = 0.23', rouge, 36) + lot([0, 2, 4, 6].map((x) => [R.X(x), 490, `${x}`]), { c: gris }) + T(400, 535, 'ratio F, if operators were identical', { c: gris, s: 32 }) + T(400, 583, 'chance alone does as much: 23%', { s: 36 });
}
{
  const b = anova(etude(12, 0)), X = (v) => 250 + v * 80;
  F['15-negative'] = titre('a variance below zero?') + Bx(X(0), 125, b.M.O * 80, 70, violet, 'none', 3) + Bx(X(0), 215, b.M.PO * 80, 70, encre, 'none', 3) + lot([[235, 172, 'operators'], [235, 262, 'pairs']], { a: 'end', s: 36 }) + lot([[X(b.M.O) + 15, 172, b.M.O.toFixed(2)], [X(b.M.PO) + 15, 262, b.M.PO.toFixed(2)]], { a: 'start', s: 38 }) + T(400, 330, 'mean squares, in µm²', { c: gris, s: 32 }) + T(400, 415, '(0.43 − 5.35) / 30 = −0.16', { c: rouge, s: 46 }) + T(400, 485, 'too small to tell from zero', { s: 38 }) + T(400, 550, 'keep the sign in the report, then use 0', { s: 34 });
}
{
  const pop = suite(0, 23, 23, (i) => [90 + (i % 6) * 48, 150 + Math.floor(i / 6) * 62]), pris = [3, 13, 16];
  F['16-hypotheses'] = titre('three operators, for how many?') + Bx(50, 100, 330, 290, '#f7f9fc', clair, 14) + pop.map(([x, yy], i) => (pris.includes(i) ? Pt(x, yy + 8, violet, 19) : cercleVide(x, yy + 8, gris, 13))).join('') + Bx(420, 100, 330, 290, '#f7f9fc', clair, 14) + [0, 1, 2].map((i) => Pt(505 + i * 80, 245, violet, 19)).join('') + lot([[215, 440, 'drawn from the team'], [585, 440, 'the whole team']], { s: 34, c: violet }) + lot([[215, 490, 'speaks for all'], [585, 490, 'speaks for these three']], { s: 32 }) + T(400, 565, 'our calculation takes the left case', { s: 36 });
}
{
  const X = (v) => 60 + v * 5.6, v = A.v, t = A.total, m = A.mesure / t, p = v.P / t;
  F['17-pourcentages'] = titre('two percentages, two ways to add') + g(60, 135, 'variances', encre, 36) + Bx(X(0), 155, 560 * p, 75, bleu, 'none', 0) + Bx(X(100 * p), 155, 560 * m, 75, rouge, 'none', 0) + lot([[X(48), 206, 'shafts 95.9%']], { c: '#fff', s: 36 }) + g(X(100) + 12, 206, '4.1%', rouge, 36) + T(400, 278, '95.9 + 4.1 = 100', { s: 38 }) + g(60, 350, 'standard deviations', encre, 36) + Bx(X(0), 370, 560 * Math.sqrt(p), 45, bleu, 'none', 0) + Bx(X(0), 425, 560 * Math.sqrt(m), 45, rouge, 'none', 0) + lot([[X(100) + 12, 405, '97.9%'], [X(100 * Math.sqrt(m)) + 14, 460, '20.1%']], { a: 'start', s: 36 }) + T(400, 530, '97.9 + 20.1 = 118, not 100', { c: rouge, s: 38 }) + T(400, 580, '√0.041 = 0.20', { s: 34 });
}
{
  const X = (v) => 100 + v * 12, L = (yy, v, t, u, c) => Bx(X(0), yy, 120, 62, menthe, 'none', 0) + Bx(X(10), yy, 240, 62, '#fff3cf', 'none', 0) + Bx(X(30), yy, 240, 62, peche, 'none', 0) + Fl(X(v), yy - 34, X(v), yy + 40, c, 8) + T(X(v), yy - 45, u, { c, s: 40 }) + T(400, yy + 100, t, { s: 34 });
  F['18-tolerance'] = titre('one trial, two verdicts') + L(165, 37.8, 'of the total variation', '37.8%', rouge) + L(372, 24.5, 'of the tolerance', '24.5%', encre) + lot([[X(10), 518, '10%'], [X(30), 518, '30%']], { s: 34 }) + Lg(X(10), 160, X(10), 232, gris, 4) + Lg(X(30), 160, X(30), 232, gris, 4) + Lg(X(10), 367, X(10), 439, gris, 4) + Lg(X(30), 367, X(30), 439, gris, 4) + T(400, 575, '10 and 30 are a convention', { c: gris, s: 36 });
}
{
  const X = (v) => 130 + v * 66;
  F['19-refaire'] = titre('same workshop, study run again') + Lg(X(0), 440, X(9.4), 440, gris, 5) + Lg(X(4), 130, X(4), 440, bleu, 6, '10 11') + intervalle(X(0), X(7.8), 200, rouge, X(4)) + intervalle(X(2.1), X(5.9), 340, vert, X(4)) + g(X(4) + 30, 170, '3 operators', rouge, 36) + g(X(4) + 30, 300, '10 operators', vert, 36) + lot([0, 2, 4, 6, 8].map((v) => [X(v), 482, `${v}`]), { c: gris }) + T(400, 527, 'operator spread found (µm); true value 4', { c: bleu, s: 32 }) + T(400, 580, '95% of the studies fall inside each bar', { s: 34 });
}
{
  // Résultats du programme 02, 20 000 études par ligne.
  const l = [['2 × 3', 60, 61, encre], ['3 × 3', 90, 70, encre], ['5 × 3', 150, 78, encre], ['10 × 3', 300, 84, vert], ['3 × 10', 300, 70, rouge]];
  F['20-personnes'] = titre('more people or more readings?') + l.map((_, i) => Bx(35, 150 + 70 * i, 730, 60, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot([[190, 128, 'people × readings'], [440, 128, 'total'], [650, 128, 'right verdict']], { c: gris, s: 32 }) + l.map(([a, b, v, c], i) => lot([[190, 193 + 70 * i, a], [440, 193 + 70 * i, `${b}`], [650, 193 + 70 * i, `${v}%`]], { c, s: 38 })).join('') + T(400, 555, 'same total, fewer right verdicts', { c: rouge, s: 38 });
}
{
  const X = (v) => 130 + (v + 20) * 5.6, l = A.mP;
  const rang = (yy, d, c, t, u) => Lg(60, yy, 740, yy, gris, 4) + l.map((v) => Pt(X(v + d), yy, c, 12)).join('') + g(60, yy - 48, t, c, 36) + T(740, yy - 48, u, { c, s: 36, a: 'end' });
  F['21-decale'] = titre('a wrong zero passes the study') + rang(190, 0, bleu, 'good zero', 'R&amp;R 20.1%') + rang(330, 40, rouge, 'zero off by 40 µm', 'R&amp;R 20.1%') + lot([0, 40, 80].map((v) => [X(v), 390, `${v}`]), { c: gris }) + T(400, 432, 'mean reading of each shaft (µm)', { c: gris, s: 32 }) + T(400, 510, 'every difference is the same', { s: 38 }) + T(400, 565, 'only a reference shows the shift', { s: 38 });
}
{
  const X = (v) => 400 + v * 4.6, c = suite(-45, 75, 120, (v) => [X(v), 380 - 230 * cloche((v - 15) / 12)]);
  F['22-capabilite'] = titre('does the production fit?') + Ch(c, bleu, 7) + Lg(60, 380, 740, 380, gris, 5) + Lg(X(-60), 120, X(-60), 380, rouge, 7) + Lg(X(60), 120, X(60), 380, rouge, 7) + Lg(X(15), 150, X(15), 380, bleu, 4, '9 10') + doubleFleche(X(15), X(60), 125, encre) + T(X(37.5), 105, '45', { s: 36 }) + lot([[X(-60), 425, '−60'], [X(15), 425, '15'], [X(60), 425, '60']], { s: 34 }) + T(400, 470, 'true size, deviation in µm', { c: gris, s: 32 }) + lot([[400, 525, 'Cp = 120 / (6 × 12) = 1.67'], [400, 575, 'Cpk = 45 / (3 × 12) = 1.25']], { s: 38 });
}
{
  const X = (v) => 400 + v * 4.6, c = (s, h) => suite(-60, 75, 120, (v) => [X(v), 390 - h * cloche((v - 15) / s)]);
  F['23-cp-observe'] = titre('a poor gauge widens the curve') + Ch(c(12, 250), bleu, 7) + Ch(c(15, 200), rouge, 7, '14 11') + Lg(60, 390, 740, 390, gris, 5) + Lg(X(-60), 130, X(-60), 390, encre, 6) + Lg(X(60), 130, X(60), 390, encre, 6) + lot([[X(-60), 432, '−60'], [X(60), 432, '60']], { s: 34 }) + g(140, 190, 'true', bleu, 36) + g(140, 235, 'Cp 1.67', bleu, 36) + g(530, 150, 'read', rouge, 36) + g(530, 193, 'Cp 1.33', rouge, 36) + T(400, 500, '√(12² + 9²) = 15 µm', { s: 42 }) + T(400, 565, 'same shafts, worse figure', { s: 38 });
}
{
  const X = (v) => 110 + v * 29;
  F['24-reponse'] = titre('mostly the shafts') + Lg(X(0), 380, X(21.5), 380, gris, 5) + intervalle(X(7.4), X(19.7), 180, bleu, X(10.8)) + intervalle(X(2), X(4), 310, rouge, X(2.2)) + g(X(7.4), 140, 'shafts: 10.8 µm', bleu, 38) + g(X(2) - 10, 270, 'measurement: 2.2 µm', rouge, 38) + lot([0, 5, 10, 15, 20].map((v) => [X(v), 422, `${v}`]), { c: gris }) + T(400, 468, 'standard deviation (µm), 95% intervals', { c: gris, s: 32 }) + T(400, 530, 'three operators, one micrometer, one day', { s: 34 }) + T(400, 580, 'the zero is not checked', { c: rouge, s: 34 });
}
{
  const c = (x, yy, t, f, b) => Bx(x, yy, 200, 130, f, b, 12) + T(x + 100, yy + 82, t, { c: b, s: 54 });
  F['25-accord'] = titre('200 shafts, two inspectors') + c(300, 180, '70', menthe, vert) + c(520, 180, '10', peche, rouge) + c(300, 330, '30', peche, rouge) + c(520, 330, '90', menthe, vert) + lot([[400, 160, 'B rejects'], [620, 160, 'B accepts']], { s: 34, c: violet }) + lot([[160, 258, 'A rejects'], [160, 408, 'A accepts']], { s: 34, c: violet }) + T(400, 530, '(70 + 90) / 200 = 80% agreement', { s: 42 }) + T(400, 582, 'how much of it is luck?', { c: gris, s: 34 });
}
{
  const X = (v) => 80 + v * 640;
  F['26-kappa'] = titre('what chance leaves') + Bx(X(0), 190, 320, 110, clair, 'none', 0) + Bx(X(0.5), 190, 192, 110, vert, 'none', 0) + Bx(X(0.8), 190, 128, 110, menthe, 'none', 0) + lot([[X(0.25), 257, 'by luck 0.50']], { s: 36 }) + lot([[X(0.65), 257, '0.30']], { s: 40, c: '#fff' }) + lot([[X(0), 345, '0'], [X(0.5), 345, '0.5'], [X(0.8), 345, '0.8'], [X(1), 345, '1']], { s: 34 }) + T(X(0.8), 170, 'observed', { c: vert, s: 34 }) + T(400, 440, 'κ = 0.30 / 0.50 = 0.60', { s: 50 }) + T(400, 520, 'gain over chance, out of', { s: 34 }) + T(400, 562, 'the gain that was possible', { s: 34 });
}
{
  const l = [[50, 0.881, 0.761], [20, 0.917, 0.746], [2, 0.939, 0.329]], X = (i) => 170 + i * 220, Y = (v) => 420 - v * 280;
  F['27-paradoxe'] = titre('same inspectors, rarer defects') + l.map(([, p, k], i) => Bx(X(i) - 75, Y(p), 70, 420 - Y(p), gris, 'none', 0) + Bx(X(i) + 5, Y(k), 70, 420 - Y(k), i === 2 ? rouge : vert, 'none', 0)).join('') + Lg(60, 420, 740, 420, gris, 5) + lot(l.map(([, p], i) => [X(i) - 42, Y(p) - 12, p.toFixed(2)]), { s: 32, c: gris }) + lot(l.map(([, , k], i) => [X(i) + 42, Y(k) - 12, k.toFixed(2)]), { s: 32 }) + lot(l.map(([d], i) => [X(i), 465, `${d}%`]), { s: 38 }) + T(400, 510, 'share of defective shafts', { s: 32 }) + g(150, 575, 'left: agreement', gris, 34) + g(480, 575, 'right: κ', encre, 34);
}
{
  const p = suite(0, 19, 19, (i) => [130 + (i % 10) * 60, 180 + Math.floor(i / 10) * 75]);
  F['28-raison'] = titre('they agree, and miss the same ones') + T(400, 125, '20 scratched shafts, by the reference', { s: 34 }) + p.map(([x, yy], i) => (i < 12 ? coche(x, yy) : croix(x, yy, 14))).join('') + lot([[400, 330, '12 rejected by both']], { c: vert, s: 38 }) + lot([[400, 380, '8 accepted by both']], { c: rouge, s: 38 }) + T(400, 460, 'κ between them: 1.00', { s: 42 }) + T(400, 515, 'κ against the reference: 0.73', { s: 38 }) + T(400, 575, 'agreement is not truth', { c: gris, s: 36 });
}
export default F;
