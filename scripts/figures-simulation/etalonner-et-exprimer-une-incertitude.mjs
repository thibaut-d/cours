// Schémas de la leçon « Étalonner et exprimer une incertitude ». Courbes calculées, avec les calculs du simulateur de la leçon.
// Couleurs constantes : la grandeur vraie ou de référence en bleu, les lectures en encre, l’erreur en rouge, le résultat en vert, le modèle en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, doubleFleche } from './outils.mjs';
import { budget, droite, ecartType, erreurDroite, LECTURES, REFERENCES, REPETEES, U_DROITE } from '../../src/lib/simulateurs/lecons/etalonner-et-exprimer-une-incertitude.ts';

const A = {};
const PI = Math.PI;
const titre = (t, s = 40) => T(400, 58, t, { s });
const g = (x, y, t, c = encre, s = 34) => T(x, y, t, { c, s, a: 'start' });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const D = droite(REFERENCES, LECTURES);
const cloche = (z) => Math.exp((-z * z) / 2);
/** Intervalle horizontal : barre, deux bouts et point central. */
const intervalle = (x1, x2, y, c, e = 9) => Lg(x1, y, x2, y, c, e) + Lg(x1, y - 20, x1, y + 20, c, e) + Lg(x2, y - 20, x2, y + 20, c, e) + Pt((x1 + x2) / 2, y, c, 14);

{
  A['01-mesurande'] = titre('which temperature do you want?') + Bx(60, 95, 680, 390, '#f7f9fc', gris, 6) + Bx(66, 200, 16, 170, ciel, bleu, 2) + Pt(560, 140, rouge, 14) + g(585, 152, '21.4 °C', rouge, 36) + T(420, 152, 'near the ceiling', { s: 32 }) + Pt(130, 285, bleu, 14) + g(155, 297, '19.6 °C', bleu, 36) + g(110, 350, 'by the window', encre, 32) + Lg(560, 480, 560, 345, gris, 7) + Pt(560, 335, vert, 18) + g(590, 347, '? °C', vert, 40) + T(560, 295, 'around the sensor', { s: 32 }) + T(400, 565, 'one room, three quantities', { s: 36, c: gris });
}
{
  const cas = [['true and precise', 0, 0.35, vert], ['precise, not true', 1.15, 0.35, rouge], ['true, not precise', 0, 1.15, encre], ['neither', 1.15, 1.15, rouge]];
  const z = [-1.3, -0.8, -0.35, 0.05, 0.4, 0.75, 1.25], X = (v) => 570 + v * 62;
  A['02-juste'] = titre('two different qualities') + cas.map(([, m, e, c], i) => { const y = 135 + 105 * i; return Bx(30, y - 42, 740, 86, i % 2 ? '#fff' : '#f1f5fb', clair, 12) + Lg(X(0), y - 36, X(0), y + 38, bleu, 7) + z.map((v, j) => Pt(X(m + v * e), y + (j % 2 ? 11 : -11), c, 10)).join(''); }).join('') + lot(cas.map(([n], i) => [55, 146 + 105 * i, n]), { s: 36, a: 'start' }) + T(X(0), 540, 'true value', { c: bleu, s: 34 }) + T(400, 585, 'averaging tightens, it does not re-centre', { s: 32, c: gris });
}
A['03-erreur'] = (() => {
  const X = (v) => 400 + (v - 20) * 300;
  return titre('error and uncertainty') + T(400, 125, 'error: one signed gap, never known', { c: rouge, s: 36 }) + Lg(110, 235, 690, 235, gris, 4) + Lg(X(19.5), 200, X(19.5), 270, bleu, 7, '10 11') + Fl(X(19.5) + 8, 235, X(20.2) - 16, 235, rouge, 9) + Pt(X(20.2), 235, encre, 14) + T(X(19.5), 312, 'true value?', { c: bleu, s: 34 }) + T(X(20.2), 312, 'result', { s: 34 }) + T(400, 400, 'uncertainty: the width of the doubt', { c: vert, s: 36 }) + Lg(110, 480, 690, 480, gris, 4) + intervalle(X(20.2) - 220, X(20.2) + 220, 480, vert) + T(400, 565, 'calculated from what you know', { s: 34 });
})();
{
  A['04-etalon'] = titre('the reference has its own doubt') + Bx(70, 110, 660, 300, ciel, bleu, 18) + T(400, 170, 'certificate', { c: bleu, s: 40 }) + T(400, 250, 'reference thermometer', { s: 40 }) + T(400, 330, '± 0.10 °C, k = 2', { s: 50 }) + T(400, 385, 'from 0 to 50 °C', { c: gris, s: 34 }) + Fl(400, 420, 400, 480, encre, 8) + T(400, 535, 'standard uncertainty: 0.10 / 2 = 0.05 °C', { c: vert, s: 36 });
}
{
  const sonde = (x, c) => Lg(x, 120, x, 330, c, 14) + Pt(x, 335, c, 17);
  A['05-etalonner'] = titre('calibrating: two steps') + Lg(60, 190, 60, 400, gris, 8) + Lg(60, 400, 330, 400, gris, 8) + Lg(330, 190, 330, 400, gris, 8) + Bx(66, 215, 258, 180, ciel, 'none', 0) + sonde(145, bleu) + sonde(245, encre) + lot([[125, 105, '15.00']], { c: bleu, s: 36 }) + lot([[265, 105, '15.17']], { s: 36 }) + T(195, 455, 'same stirred bath', { s: 32, c: gris }) + g(400, 150, '1. compare', encre, 40) + lot([[400, 205, 'reference → reading,'], [400, 247, 'at nine temperatures']], { s: 32, a: 'start' }) + g(400, 345, '2. go back', vert, 40) + lot([[400, 400, 'reading → temperature,'], [400, 442, 'with its uncertainty']], { s: 32, a: 'start' }) + T(400, 560, 'reference in blue, our chain in black', { s: 34 });
}
{
  const R = repere(8, 32, 8, 32, { x: 110, y: 100, l: 620, h: 390 });
  A['06-droite'] = titre('nine points, one line') + R.axes + Lg(R.X(9), R.Y(D.a + 9 * D.b), R.X(31), R.Y(D.a + 31 * D.b), violet, 6) + REFERENCES.map((t, i) => Pt(...R.p(t, LECTURES[i]), encre, 11)).join('') + g(140, 140, 'reading x (°C)') + T(560, 400, 'x = 0.072 + 1.0112 T', { c: violet, s: 40 }) + T(560, 450, 's = 0.04 °C', { s: 36 }) + lot([10, 20, 30].map((v) => [R.X(v), 530, `${v}`])) + lot([10, 20, 30].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 580, 'reference temperature T (°C)', { c: bleu, s: 34 });
}
{
  const R = repere(19, 21, 19, 21.4, { x: 120, y: 100, l: 610, h: 390 }), t = (20.3 - D.a) / D.b;
  A['07-retour'] = titre('from the reading back to the temperature', 38) + R.axes + Lg(...R.p(19, D.a + 19 * D.b), ...R.p(21, D.a + 21 * D.b), violet, 8) + Lg(R.X(19), R.Y(20.3), R.X(t) - 14, R.Y(20.3), encre, 6, '14 12') + Fl(R.X(t), R.Y(20.3) + 12, R.X(t), R.Y(19) - 4, vert, 8) + Pt(R.X(t), R.Y(20.3), encre, 13) + g(150, R.Y(20.3) - 22, 'reading 20.30', encre, 36) + g(R.X(t) + 24, 400, '20.00 °C', vert, 44) + T(540, 450, 'correction: −0.30 °C', { c: rouge, s: 32 }).replace('x="540"', 'x="585"') + lot([19, 20, 21].map((v) => [R.X(v), 530, `${v}`])) + lot([19, 20, 21].map((v) => [105, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 580, 'temperature T (°C)', { c: bleu, s: 34 });
}
{
  const e = erreurDroite(10, 30), pts = suite(10, 30, 8, (t) => [t, e(t)]);
  const bloc = (x, y0, y1, p, c) => { const R = repere(8, 32, -0.15, 0.15, { x, y: y0, l: 300, h: y1 - y0 }); return Bx(x, y0, 300, y1 - y0, '#f7f9fc', clair, 6) + Lg(R.X(8), R.Y(0), R.X(32), R.Y(0), gris, 5) + p.map(([a, b]) => Pt(...R.p(a, b), c, 11)).join(''); };
  A['08-residus'] = titre('what the line misses') + bloc(110, 160, 440, REFERENCES.map((t, i) => [t, D.residus[i]]), encre) + bloc(460, 160, 440, pts, rouge) + lot([[260, 135, 'our chip'], [610, 135, 'platinum']], { s: 38 }) + T(260, 545, 'no shape', { c: vert, s: 38 }) + T(610, 545, 'an arch', { c: rouge, s: 38 }) + lot([[98, 172 + 11 + 30, '0.1'], [98, 311, '0'], [98, 407, '−0.1']].map(([x, , v], i) => [x, 160 + 280 * ([0.05, 0.15, 0.25][i] / 0.3) + 11, v]), { a: 'end', s: 30 }) + lot([[122.5 + 12.5, 480, '10'], [385, 480, '30'], [485, 480, '10'], [735, 480, '30']], { s: 30 }) + T(400, 590, 'miss in °C, against temperature in °C', { c: gris, s: 30 });
}
{
  const X = (v) => 80 + v * 6.4;
  A['09-domaine'] = titre('calibrated here, used there') + Bx(X(10), 200, X(30) - X(10), 190, menthe, vert, 8) + Lg(X(0), 390, X(100), 390, gris, 6) + suite(10, 30, 8, (t) => Pt(X(t), 300, encre, 9)).join('') + T(X(20), 175, 'nine points', { c: vert, s: 36 }) + Lg(X(60), 200, X(60), 390, rouge, 6, '10 12') + T(X(60), 160, '60 °C', { c: rouge, s: 44 }) + T(X(60) + 60, 320, '?', { c: rouge, s: 90 }) + lot([0, 10, 30, 60, 100].map((v) => [X(v), 440, `${v}`])) + T(400, 495, 'temperature (°C)', { c: gris, s: 34 }) + T(400, 565, 'how wrong is the line at 60 °C?', { s: 38 });
}
{
  const col = (x, c, f, t, l) => Bx(x, 100, 350, 390, f, c, 16) + T(x + 175, 160, t, { c, s: 42 }) + lot(l.map(([y, s]) => [x + 175, y, s]), { s: 34 });
  A['10-ajuster'] = titre('two different actions') + col(35, vert, menthe, 'calibrate', [[235, 'the device'], [280, 'does not change'], [360, 'you learn'], [405, '20.30 → 20.00']]) + col(415, rouge, peche, 'adjust', [[235, 'the device'], [280, 'is changed'], [360, 'it now shows'], [405, 'something else']]) + T(400, 560, 'after adjusting, calibrate again', { s: 38 });
}
{
  const l = [['definition of the unit', '', bleu, ciel], ['national laboratory', '± 0.002', bleu, ciel], ['accredited laboratory', '± 0.02', bleu, ciel], ['our reference', '± 0.10', bleu, ciel], ['our chain', '± 0.31', vert, menthe]];
  A['11-tracabilite'] = titre('an unbroken chain of calibrations') + l.map(([, , c, f], i) => Bx(60, 90 + 88 * i, 430, 62, f, c, 12) + (i < 4 ? Fl(275, 154 + 88 * i, 275, 177 + 88 * i, encre, 5) : '')).join('') + lot(l.map(([n], i) => [275, 132 + 88 * i, n]), { s: 34 }) + lot(l.slice(1).map(([, u], i) => [530, 220 + 88 * i, `${u} °C`]), { s: 36, a: 'start' }) + T(400, 575, 'each link adds its own doubt', { s: 36 });
}
{
  const c = suite(-3, 3, 120, (z) => [220 + z * 55, 330 - 170 * cloche(z)]);
  A['12-type'] = titre('one common language') + Ch(c, violet, 7) + Lg(50, 330, 390, 330, gris, 4) + Lg(165, 330, 165, 330 - 170 * cloche(1), vert, 5, '8 9') + Lg(275, 330, 275, 330 - 170 * cloche(1), vert, 5, '8 9') + doubleFleche(165, 275, 365, vert) + Bx(470, 215, 260, 115, lilas, violet, 0) + Lg(440, 330, 760, 330, gris, 4) + Lg(600 - 130 / Math.sqrt(3), 215, 600 - 130 / Math.sqrt(3), 330, vert, 5, '8 9') + Lg(600 + 130 / Math.sqrt(3), 215, 600 + 130 / Math.sqrt(3), 330, vert, 5, '8 9') + doubleFleche(600 - 130 / Math.sqrt(3), 600 + 130 / Math.sqrt(3), 365, vert) + lot([[220, 420, '± u'], [600, 420, '± u']], { c: vert, s: 42 }) + lot([[220, 130, 'noise'], [600, 130, 'data sheet limits']], { s: 36 }) + T(400, 510, 'u is a standard deviation, in °C', { s: 40 }) + T(400, 570, 'now the sources can be compared', { c: gris, s: 34 });
}
{
  const R = repere(0, 11, 19.7, 20.3, { x: 120, y: 100, l: 480, h: 380 }), m = REPETEES.reduce((a, b) => a + b, 0) / 10, s = ecartType(REPETEES);
  A['13-type-a'] = titre('type A: ten readings, one spread') + Bx(120, R.Y(m + s), 480, R.Y(m - s) - R.Y(m + s), menthe, 'none', 0) + R.axes + Lg(120, R.Y(m), 600, R.Y(m), vert, 6) + REPETEES.map((v, i) => Pt(...R.p(i + 1, v), encre, 11)).join('') + g(615, R.Y(m) + 11, '19.95', vert, 36) + g(612, R.Y(m + s) - 2, 's = 0.088', encre, 34) + lot([19.8, 20, 20.2].map((v) => [105, R.Y(v) + 11, v.toFixed(1)]), { a: 'end' }) + T(400, 530, 'one reading: u = 0.088 °C', { s: 36 }) + T(400, 583, 'their mean: 0.088 / √10 = 0.028 °C', { c: vert, s: 36 });
}
{
  const X = (v) => 400 + v * 270, k = 1 / Math.sqrt(3);
  A['14-rectangle'] = titre('type B: limits, and nothing else known', 38) + Bx(X(-1), 190, 540, 180, lilas, violet, 0) + Bx(X(-k), 190, 540 * k, 180, menthe, vert, 0) + Lg(70, 370, 730, 370, gris, 5) + lot([[X(-1), 420, '−1'], [X(0), 420, '0'], [X(1), 420, '+1']], { s: 36 }) + doubleFleche(X(0), X(k), 150, vert) + T(X(k / 2), 125, '0.58', { c: vert, s: 40 }) + T(400, 290, '58% of the cases', { c: vert, s: 36 }) + T(400, 470, 'sensor error (°C)', { c: gris, s: 34 }) + T(400, 550, 'u = 1 / √3 = 0.58 °C', { s: 46 });
}
{
  const l = [['± 0.10, k = 2', '÷ 2', '0.050', vert], ['± 0.10 at 95%', '÷ 1.96', '0.051', vert], ['± 1 at most', '÷ √3', '0.58', vert], ['± 0.5 typical', '?', 'ask', rouge]];
  A['15-fiche'] = titre('what does this ± mean?') + l.map((_, i) => Bx(40, 145 + 95 * i, 720, 80, i % 2 ? '#fff' : '#f1f5fb', clair, 12)).join('') + lot([[65, 125, 'written'], [420, 125, 'rule'], [610, 125, 'u (°C)']], { c: gris, a: 'start', s: 34 }) + lot(l.map(([a], i) => [65, 198 + 95 * i, a]), { a: 'start', s: 38 }) + lot(l.slice(0, 3).flatMap(([, b, c], i) => [[420, 198 + 95 * i, b], [610, 198 + 95 * i, c]]), { a: 'start', s: 38, c: vert }) + lot([[420, 483, '?'], [610, 483, 'ask']], { a: 'start', s: 38, c: rouge }) + T(400, 580, 'same sign, four meanings', { s: 36 });
}
{
  const l = [['sensor', 'data sheet, ±1', 'B', '0.577'], ['noise', 'ten readings', 'A', '0.088'], ['rounding', 'step 0.32', 'B', '0.093'], ['screen', 'step 0.1', 'B', '0.029'], ['lag', 'at most 0.025', 'B', '0.014']];
  A['16-sources'] = titre('five sources, one unit') + l.map((_, i) => Bx(35, 145 + 76 * i, 730, 64, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot([[55, 125, 'source'], [260, 125, 'what we know'], [540, 125, 'type'], [650, 125, 'u (°C)']], { c: gris, a: 'start', s: 32 }) + lot(l.map(([a], i) => [55, 188 + 76 * i, a]), { a: 'start', s: 34 }) + lot(l.map(([, a], i) => [260, 188 + 76 * i, a]), { a: 'start', s: 32 }) + lot(l.map(([, , a], i) => [570, 188 + 76 * i, a]), { s: 34, c: violet }) + lot(l.map(([, , , a], i) => [650, 188 + 76 * i, a]), { a: 'start', s: 36, c: vert }) + T(400, 575, 'one reading, before calibration', { s: 34 });
}
{
  const u = budget(1, 1, 10).u, n = ['sensor', 'noise', 'rounding', 'screen, lag'];
  A['17-ameliorer'] = titre('which one do you improve first?') + u.map((v, i) => Bx(270, 115 + 90 * i, v * 620, 60, i ? '#f1f5fb' : lilas, i ? encre : violet, 6)).join('') + lot(n.map((v, i) => [250, 157 + 90 * i, v]), { a: 'end', s: 36 }) + lot(u.map((v, i) => [285 + v * 620, 157 + 90 * i, v.toFixed(3)]), { a: 'start', s: 36 }) + T(400, 500, 'standard uncertainties, in °C', { c: gris, s: 34 }) + T(400, 565, 'remove noise and rounding: what is left?', { s: 36 });
}
{
  A['18-composee'] = titre('squares add up, not lengths') + `<path d="M180 430H580V130Z" fill="${menthe}"/>` + Lg(180, 430, 580, 430, encre, 9) + Lg(580, 430, 580, 130, encre, 9) + Lg(180, 430, 580, 130, vert, 11) + Ch([[545, 430], [545, 395], [580, 395]], gris, 4) + T(380, 480, '0.4', { s: 42 }) + g(605, 295, '0.3', encre, 42) + T(345, 255, '0.5', { c: vert, s: 50 }) + T(400, 565, '√(0.4² + 0.3²) = 0.5, and not 0.7', { s: 42 });
}
{
  const R = repere(19.6, 20.4, 580, 620, { x: 130, y: 100, l: 600, h: 370 }), p = (t) => R.p(t, 40 * (t - 5));
  A['19-sensibilite'] = titre('how much does the result move?') + R.axes + Lg(...p(19.55), ...p(20.45), violet, 8).replace(/x1="[^"]*" y1="[^"]*" x2="[^"]*" y2="[^"]*"/, `x1="${r(p(19.6)[0])}" y1="${r(p(19.6)[1])}" x2="${r(p(20.4)[0])}" y2="${r(p(20.4)[1])}"`) + Lg(...p(20), R.X(20.15), R.Y(600), bleu, 8) + Lg(R.X(20.15), R.Y(600), ...p(20.15), rouge, 8) + Pt(...p(20), encre, 11) + Pt(...p(20.15), encre, 11) + g(R.X(20.04), R.Y(600) + 42, '0.15 °C', bleu, 34) + g(R.X(20.15) + 18, R.Y(603) + 8, '6 W', rouge, 38) + T(290, 170, '40 W per °C', { c: violet, s: 40 }) + lot([19.6, 20, 20.4].map((v) => [R.X(v), 512, v.toFixed(1)])) + lot([580, 600, 620].map((v) => [115, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 565, 'heating power (W), against room temperature (°C)', { c: gris, s: 30 });
}
{
  const l = [['losses G', '15 × 2', 30], ['outside', '40 × 0.3', 12], ['room', '40 × 0.15', 6]];
  A['20-propager'] = titre('three doubts, one power') + l.map(([, , v], i) => Bx(400, 120 + 95 * i, v * 7.8, 60, lilas, violet, 6)).join('') + Bx(400, 420, 32.9 * 7.8, 60, menthe, vert, 6) + Lg(60, 398, 740, 398, gris, 4) + lot(l.map(([n], i) => [60, 162 + 95 * i, n]), { a: 'start', s: 36 }) + lot(l.map(([, c], i) => [385, 162 + 95 * i, c]), { a: 'end', s: 32, c: gris }) + lot(l.map(([, , v], i) => [415 + v * 7.8, 162 + 95 * i, `${v} W`]), { a: 'start', s: 36 }) + g(60, 462, 'together', vert, 38) + g(415 + 32.9 * 7.8, 462, '33 W', vert, 38) + T(400, 560, 'P = 600 W, u = 33 W', { s: 42 });
}
{
  const R = repere(-2, 32, -10, 36, { x: 90, y: 95, l: 560, h: 350 });
  // Pentes exagérées pour se voir : toutes les droites passent par le point moyen, comme le font presque celles des étalonnages refaits.
  const dr = (b, c, d = '') => Lg(R.X(-2), R.Y(20 + b * -22), R.X(32), R.Y(20 + b * 12), c, 6, d);
  A['21-correlees'] = titre('slope and height make up for each other', 38) + R.axes + dr(0.8, rouge, '14 12') + dr(1, violet) + dr(1.2, bleu, '4 12') + Pt(R.X(20), R.Y(20), vert, 16) + g(R.X(20) + 6, R.Y(20) + 56, 'steady here', vert, 34) + g(100, 150, 'too high at 0, too flat', rouge, 32) + g(270, 415, 'too low at 0, too steep', bleu, 32) + T(R.X(20), 485, '20 °C', { s: 32 }) + T(400, 540, 'u at 20.3: 0.059 without the link, 0.013 with it', { s: 32 }) + T(400, 583, 'slopes exaggerated', { s: 30, c: gris });
}
{
  const a = (14 * PI) / 180, L = 560;
  A['22-echec'] = titre('a tilted ruler always reads too long', 38) + Lg(90, 380, 90 + L, 380, bleu, 9) + Lg(90, 380, 90 + L * Math.cos(a) * 1.0306, 380 - L * Math.sin(a) * 1.0306, encre, 9) + Lg(90 + L, 380, 90 + L, 380 - L * Math.tan(a), gris, 5, '8 10') + Ch(suite(0, a, 30, (u) => [90 + 170 * Math.cos(u), 380 - 170 * Math.sin(u)]), rouge, 6) + g(275, 366, 'tilt, exaggerated', rouge, 30) + T(330, 230, 'ruler: 1000 mm', { s: 38 }) + T(370, 435, 'true distance: shorter', { c: bleu, s: 38 }) + T(400, 510, 'formula: u = 0.1 mm', { c: rouge, s: 38 }) + T(400, 565, 'draws: 1.4 mm too long on average, spread 1.9 mm', { s: 31 });
}
{
  const l = [['rounding', 0.0930], ['noise', 0.0876], ['drift', 0.1 / Math.sqrt(3)], ['reference', 0.05], ['screen', 0.0289], ['lag', 0.0144], ['line', U_DROITE]], t = l.reduce((a, [, u]) => a + u * u, 0);
  A['23-bilan'] = titre('after calibration: who weighs most?') + l.map(([, u], i) => Bx(270, 85 + 59 * i, Math.max(4, (u * u / t) * 1050), 44, i < 2 ? peche : '#f1f5fb', i < 2 ? rouge : encre, 5)).join('') + lot(l.map(([n], i) => [250, 119 + 59 * i, n]), { a: 'end', s: 34 }) + lot(l.map(([, u], i) => [285 + (u * u / t) * 1050, 119 + 59 * i, `${((100 * u * u) / t).toFixed(1)}%`]), { a: 'start', s: 34 }) + T(400, 530, 'share of the total of the squares', { c: gris, s: 34 }) + T(400, 580, 'together: 0.153 °C', { c: vert, s: 34 });
}
{
  const X = (z) => 400 + z * 95, c = (a, b) => suite(a, b, 120, (z) => [X(z), 400 - 260 * cloche(z)]);
  A['24-elargie'] = titre('twice u: a wider net') + `<path d="M${X(-2)} 400L${c(-2, 2).map((p) => p.map(r).join(' ')).join('L')}L${X(2)} 400Z" fill="${menthe}"/>` + Ch(c(-3.4, 3.4), violet, 7) + Lg(70, 400, 730, 400, gris, 5) + T(400, 330, 'about 95%', { c: vert, s: 42 }) + lot([[X(-2), 445, '−2u'], [X(-1), 445, '−u'], [X(0), 445, '0'], [X(1), 445, '+u'], [X(2), 445, '+2u']], { s: 34 }) + T(400, 515, 'U = 2 × 0.153 = 0.31 °C', { s: 44 }) + T(400, 575, 'if the total error follows a bell curve', { c: gris, s: 34 });
}
{
  const l = [[3, 4.3], [5, 2.78], [10, 2.26], [30, 2.05]];
  A['25-student'] = titre('few readings: a larger factor') + Lg(110, 440, 710, 440, gris, 5) + l.map(([, k], i) => Bx(130 + 150 * i, 440 - k * 72, 100, k * 72, lilas, violet, 4)).join('') + lot(l.map(([, k], i) => [180 + 150 * i, 425 - k * 72, k.toFixed(2)]), { c: violet, s: 38 }) + Lg(110, 440 - 144, 695, 440 - 144, vert, 5, '14 12') + g(715, 307, 'k = 2', vert, 30) + lot(l.map(([n], i) => [180 + 150 * i, 485, `${n}`]), { s: 36 }) + T(410, 530, 'number of readings', { c: gris, s: 34 }) + T(400, 585, 'factor for 95%, noise only', { s: 36 });
}
{
  const X = (v) => 400 + (v - 20.35) * 400;
  A['26-comparer'] = titre('they overlap, and yet they disagree') + Bx(X(20.2), 110, X(20.3) - X(20.2), 230, peche, 'none', 0) + intervalle(X(19.7), X(20.3), 170, vert) + intervalle(X(20.2), X(21), 290, violet) + g(X(20.3) + 25, 182, '20.0 ± 0.3', vert, 38) + T(X(20.2) - 25, 302, '20.6 ± 0.4', { c: violet, s: 38, a: 'end' }) + Lg(100, 350, 700, 350, gris, 4) + lot([19.7, 20.3, 21].map((v) => [X(v), 392, v.toFixed(1)])) + T(400, 465, 'difference: 0.6 °C', { s: 40 }) + T(400, 520, 'its uncertainty: √(0.3² + 0.4²) = 0.5 °C', { s: 36 }) + T(400, 580, '0.6 is more than 0.5', { c: rouge, s: 40 });
}
{
  const X = (v) => 400 + (v - 20.2) * 230;
  A['27-reponse'] = titre('20.3 °C: give or take what?') + T(400, 120, 'guarantee only: 20.3 ± 1.2 °C', { s: 38 }) + intervalle(X(19.1), X(21.5), 185, encre) + T(400, 290, 'after calibration: 20.00 ± 0.31 °C', { c: vert, s: 44 }) + intervalle(X(19.69), X(20.31), 355, vert) + Lg(90, 415, 710, 415, gris, 4) + lot([19, 20, 21].map((v) => [X(v), 458, `${v}`])) + [19, 20, 21].map((v) => Lg(X(v), 407, X(v), 423, gris, 4)).join('') + T(400, 515, 'k = 2, one reading, 8:00, air around the sensor', { s: 32 }) + T(400, 575, 'typical sensor before calibration: about ± 0.4 °C', { s: 32 });
}
export default A;
