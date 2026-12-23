// Schémas de la leçon « Vérifier et valider une simulation ». Courbes et nombres calculés par le simulateur de la leçon.
// Couleurs constantes : la simulation en bleu, la mesure en vert, l’écart et les fautes en rouge, la marge en violet, la solution exacte en encre.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, croix, coche, boite } from './outils.mjs';
import { bilan, exacte, MESURE, piece } from '../../src/lib/simulateurs/lecons/verifier-et-valider.ts';

const A = {};
const titre = (t, s = 40) => T(400, 58, t, { s });
const g = (x, y, t, c = encre, s = 34) => T(x, y, t, { c, s, a: 'start' });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const intervalle = (x1, x2, y, c, e = 9) => Lg(x1, y, x2, y, c, e) + Lg(x1, y - 20, x1, y + 20, c, e) + Lg(x2, y - 20, x2, y + 20, c, e) + Pt((x1 + x2) / 2, y, c, 14);
const demi = bilan(0.5, 0.15);

{
  const R = repere(0, 10.6, 8, 21, { x: 110, y: 100, l: 600, h: 390 });
  A['01-belle'] = titre('smooth, plausible… and true?') + R.axes + Ch(suite(0, 10, 60, (t) => R.p(t, exacte(t) - (0.141 * t * Math.exp(-t / 10)) / (10 * Math.exp(-1)))), bleu, 8) + Pt(...R.p(10, MESURE), vert, 15) + T(510, 190, 'simulation: 10.4 °C at 8:00', { c: bleu, s: 36 }) + T(430, 450, 'thermometer: 9.7 °C', { c: vert, s: 36 }) + lot([[R.X(0), 532, '22:00'], [R.X(10), 532, '8:00']]) + lot([10, 15, 20].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(410, 580, 'air temperature (°C) during the night', { c: gris, s: 32 });
}
{
  const l = [['calculation', 'steps too large', bleu, ciel], ['input data', 'a wrong number', violet, lilas], ['measurement', 'the thermometer', vert, menthe], ['model', 'missing physics', rouge, peche]];
  A['02-quatre-causes'] = titre('one gap, four possible causes') + T(400, 125, 'gap: 0.7 °C', { s: 44, c: rouge }) + l.map(([n, d, c, f], i) => { const x = i % 2 ? 410 : 40, y = i < 2 ? 170 : 355; return Bx(x, y, 350, 160, f, c) + T(x + 175, y + 68, n, { c, s: 42 }); }).join('') + [0, 2].map((k) => lot(l.slice(k, k + 2).map(([, d], i) => [i ? 585 : 215, k ? 477 : 292, d]), { s: 34 })).join('') + T(400, 570, 'the gap alone does not say which', { c: gris, s: 36 });
}
A['03-verifier'] = titre('verification: a question of mathematics', 38) + boite(40, 130, 310, 130, 'equations', violet, lilas, 40) + boite(450, 130, 310, 130, 'program', bleu, ciel, 40) + Fl(362, 175, 440, 175, encre, 8) + Fl(438, 218, 360, 218, encre, 8) + T(400, 340, 'are the equations solved right?', { s: 42 }) + T(400, 420, 'the code: no mistake?', { c: bleu, s: 38 }) + T(400, 475, 'this calculation: how large an error?', { c: bleu, s: 38 }) + T(400, 560, 'no thermometer needed', { c: gris, s: 36 });
A['04-valider'] = titre('validation: a question of physics', 38) + boite(40, 130, 310, 130, 'calculation', bleu, ciel, 40) + boite(450, 130, 310, 130, 'real room', vert, menthe, 40) + Fl(362, 175, 440, 175, encre, 8) + Fl(438, 218, 360, 218, encre, 8) + T(400, 340, 'are they the right equations?', { s: 42 }) + T(400, 420, 'only measurements can tell', { c: vert, s: 38 }) + T(400, 475, 'for one use: the air at 8:00', { c: vert, s: 38 }) + T(400, 560, 'comes after verification', { c: gris, s: 36 });
{
  const col = (x, t, q, o, s, c, f) => Bx(x, 95, 350, 400, f, c) + T(x + 175, 155, t, { c, s: 38 }) + lot(q.map((v, i) => [x + 175, 225 + 45 * i, v]), { s: 36 }) + lot(o.map((v, i) => [x + 175, 345 + 42 * i, v]), { s: 32, c: gris }) + T(x + 175, 460, s, { c, s: 36 });
  A['05-deux-verifications'] = titre('two verifications') + col(30, 'of the code', ['is there', 'a mistake?'], ['answer known', 'in advance'], 'right order, or not', bleu, ciel) + col(420, 'of the solution', ['how large', 'is the error?'], ['answer', 'unknown'], 'a margin in °C', violet, lilas) + T(400, 560, 'once per code version, then for each calculation', { s: 32, c: encre });
}
{
  const s = (t) => 15 + 5 * Math.cos((2 * Math.PI * t) / 12), R = repere(0, 10.5, 8, 21.5, { x: 90, y: 180, l: 290, h: 300 });
  A['06-fabriquee'] = titre('choose the answer first') + T(235, 130, '1. choose s(t)', { c: encre, s: 36 }) + R.axes + Ch(suite(0, 10, 60, (t) => R.p(t, s(t))), encre, 8) + lot([10, 20].map((v) => [78, R.Y(v) + 11, `${v}`]), { a: 'end', s: 30 }) + T(235, 530, '10 hours, in °C', { c: gris, s: 32 }) + g(430, 180, '2. find the heating q', violet, 34) + g(430, 225, 'that would give s', violet, 34) + g(430, 320, '3. run the code with q', bleu, 34) + g(430, 415, '4. compare T with s:', rouge, 34) + g(430, 460, 'the error is known', rouge, 34) + T(400, 580, 's need not be realistic', { c: gris, s: 32 });
}
{
  const R = repereLog(0.1, 10, 0.1, 10, { lx: false, z: { x: 120, y: 105, l: 420, h: 380 } }), h = [1, 0.5, 0.25, 0.125], X = (i) => 160 + 120 * i;
  const Y = R.Y, trace = (e, c, d) => Ch(e.map((v, i) => [X(i), Y(v)]), c, 6, d) + e.map((v, i) => Pt(X(i), Y(v), c, 10)).join('');
  A['07-ordre-observe'] = titre('halve the step, watch the error') + [0.1, 1, 10].map((v) => Lg(120, Y(v), 560, Y(v), clair, 3)).join('') + trace([1.147, 0.551, 0.27, 0.134], bleu) + trace([6.852, 7.319, 7.563, 7.687], rouge, '14 12') + T(660, 440, '÷ 2 each time', { c: bleu, s: 32 }) + T(660, 480, 'order 1', { c: bleu, s: 36 }) + T(660, 150, 'stuck', { c: rouge, s: 36 }) + T(660, 190, 'order 0', { c: rouge, s: 36 }) + lot(h.map((v, i) => [X(i), 530, `${v}`])) + lot([[105, Y(0.1) + 11, '0.1'], [105, Y(1) + 11, '1'], [105, Y(10) + 11, '10']], { a: 'end' }) + T(340, 580, 'step (h); error in °C', { c: gris, s: 32 });
}
{
  const l = [['loss of 4 W/K instead of 40', false, 'order 0: seen'], ['one turn of the loop missing', true, 'order 1: missed'], ['wrong input, used twice', true, 'order 1: missed'], ['a line never run by the test', true, 'order 1: missed']];
  A['08-angles-morts'] = titre('what the order test sees') + l.map(([n, m], i) => { const y = 150 + 105 * i; return Bx(30, y - 46, 740, 92, i % 2 ? '#fff' : '#f1f5fb', clair, 12) + (m ? croix(500, y, 15) : coche(500, y)); }).join('') + lot(l.map(([n], i) => [50, 161 + 105 * i, n]), { s: 30, a: 'start' }) + lot(l.filter((x) => !x[1]).map((x) => [530, 161, x[2]]), { s: 30, a: 'start', c: vert }) + lot(l.slice(1).map((x, i) => [530, 266 + 105 * i, x[2]]), { s: 30, a: 'start', c: rouge }) + T(400, 570, 'the right order is not a proof', { s: 38 });
}
{
  const l = [['0.3', '0.06'], ['0.1', '0.45'], ['0.01', '0.94'], ['0.001', '0.91']];
  A['09-arret'] = titre('stop too early, and the order is ruined', 38) + lot([[210, 130, 'stop when the'], [210, 170, 'change is under'], [590, 130, 'order'], [590, 170, 'measured']], { c: gris, s: 34 }) + l.map(([a, b], i) => Bx(60, 195 + 78 * i, 680, 66, i < 2 ? peche : menthe, 'none', 12)).join('') + lot(l.map(([a], i) => [210, 242 + 78 * i, `${a} °C`]), { s: 40 }) + lot(l.slice(0, 2).map(([, b], i) => [590, 242 + 78 * i, b]), { s: 42, c: rouge }) + lot(l.slice(2).map(([, b], i) => [590, 398 + 78 * i, b]), { s: 42, c: vert }) + T(400, 565, 'expected order: 1', { s: 38 });
}
{
  const X = (v) => 400 + (v - 10.17) * 900, v = [piece(2), piece(1), piece(0.5)];
  A['10-trois-grilles'] = titre('three grids, no exact answer') + Lg(60, 330, 740, 330, gris, 5) + v.map((x, i) => Pt(X(x), 330, bleu, 15 - 3 * i)).join('') + lot(v.map((x, i) => [X(x) + [0, -12, 12][i], 390, x.toFixed(2)]), { c: bleu, s: 38 }) + lot(['2 h', '1 h', '0.5 h'].map((t, i) => [X(v[i]) + [0, -12, 12][i], 435, t]), { s: 34 }) + Fl(X(v[0]), 260, X(v[1]) - 6, 260, rouge, 8) + Fl(X(v[1]) + 6, 260, X(v[2]), 260, rouge, 8) + T((X(v[0]) + X(v[1])) / 2, 225, '0.315', { c: rouge, s: 38 }) + T((X(v[1]) + X(v[2])) / 2, 225, '0.147', { c: rouge, s: 38 }) + T(400, 145, 'temperature at 8:00 (°C)', { s: 36 }) + T(400, 530, '0.315 / 0.147 = 2.14: order 1.1', { s: 40 });
}
{
  const X = (v) => 400 + (v - 10.38) * 1250, S = demi.S;
  A['11-gci'] = titre('from a gap to a margin') + T(400, 130, 'last gap between grids: 0.147 °C', { c: rouge, s: 38 }) + T(400, 190, '÷ (2 − 1), then × 1.25', { s: 38 }) + Lg(60, 340, 740, 340, gris, 5) + intervalle(X(S - demi.gci), X(S + demi.gci), 340, violet) + Pt(X(S), 340, bleu, 16) + T(X(S), 295, '10.38', { c: bleu, s: 38 }) + Pt(X(exacte()), 340, encre, 13) + T(X(exacte()) + 10, 295, 'exact', { s: 32 }) + T(400, 425, '10.38 ± 0.18 °C', { c: violet, s: 48 }) + T(400, 500, 'here we know the exact value: 10.52', { s: 34 }) + T(400, 560, 'usually, we do not', { c: gris, s: 34 });
}
{
  const l = [['two grids', 'order assumed', '× 3', '± 0.44 °C', peche, rouge], ['three grids', 'order measured', '× 1.25', '± 0.18 °C', menthe, vert]];
  A['12-securite'] = titre('the safety factor') + l.map(([a, b, c, d, f, k], i) => Bx(40, 105 + 185 * i, 720, 160, f, k) + g(75, 175 + 185 * i, a, k, 42) + g(75, 230 + 185 * i, b, encre, 34) + T(620, 175 + 185 * i, c, { s: 46 }) + T(620, 232 + 185 * i, d, { s: 38, c: violet })).join('') + T(400, 535, 'a careful estimate, not a guarantee', { s: 38 });
}
{
  const v = [2, 1, 0.5].map((d) => piece(d, { coupure: 2 / 3 })), ex = 5 + 15 * Math.exp(-(10 - 2 / 3) / 10), X = [170, 330, 490], Y = (t) => 460 - (t - 10.7) * 650;
  A['13-ordre-absurde'] = titre('down, then up: no order') + Lg(100, Y(ex), 600, Y(ex), encre, 5, '12 12') + g(615, Y(ex) + 11, 'exact', encre, 34) + Ch(v.map((t, i) => [X[i], Y(t)]), bleu, 6) + v.map((t, i) => Pt(X[i], Y(t), bleu, 14)).join('') + lot(v.map((t, i) => [X[i] + [75, 0, 55][i], Y(t) + [0, 45, -24][i], t.toFixed(2)]), { c: bleu, s: 38 }) + lot([[170, 520, '2 h'], [330, 520, '1 h'], [490, 520, '0.5 h']], { s: 34 }) + T(400, 575, 'heating cut at 22:40, between two steps', { c: rouge, s: 34 });
}
{
  const dt = [2, 1, 0.5], x = (t) => 150 + (t - 6) * 270;
  A['14-meme-erreur'] = titre('three grids, the same mistake') + dt.map((d, i) => { const y = 180 + 100 * i, k = suite(6, 8, 2 / d, (t) => t); return Bx(x(6), y - 24, x(8) - x(6), 48, peche, 'none', 0) + Lg(x(6), y, x(8), y, bleu, 5) + k.map((t) => Lg(x(t), y - 24, x(t), y + 24, bleu, 7)).join(''); }).join('') + Lg(x(7 + 2 / 3), 135, x(7 + 2 / 3), 425, rouge, 7, '14 12') + T(x(7 + 2 / 3) - 20, 120, 'heating cut: 5:40', { c: rouge, s: 34 }) + lot(dt.map((d, i) => [130, 191 + 100 * i, `${d} h`]), { a: 'end', s: 34 }) + lot([[x(6), 462, '4:00'], [x(8), 462, '6:00']], { s: 34 }) + T(400, 515, 'all three heat until 6:00', { s: 36 }) + T(400, 570, 'margin ± 0.08 °C, true error 0.34 °C', { c: violet, s: 36 });
}
{
  const gr = (x, n, l) => Bx(x, 180, l, 190, ciel, bleu, 0) + suite(0, 1, n, (u) => Lg(x + u * l, 180, x + u * l, 370, bleu, 2)).join('');
  A['15-mur'] = titre('a wall: refine space and time together', 38) + gr(50, 10, 200) + gr(300, 20, 200) + gr(550, 40, 200) + lot([[150, 155, '10 cells'], [400, 155, '20 cells'], [650, 155, '40 cells']], { s: 34 }) + lot([[150, 415, '200 s'], [400, 415, '50 s'], [650, 415, '12.5 s']], { s: 34 }) + lot([[150, 475, '14.749'], [400, 475, '14.791'], [650, 475, '14.802']], { s: 40, c: bleu }) + T(400, 520, 'cell size ÷ 2, time step ÷ 4', { c: gris, s: 32 }) + T(400, 572, 'order 2.0, margin ± 0.004 °C', { c: violet, s: 40 });
}
const axe = (y, X, l) => Lg(X(l[0]) - 25, y, X(l[l.length - 1]) + 25, y, gris, 5) + l.map((v) => Lg(X(v), y - 9, X(v), y + 9, gris, 5)).join('') + lot(l.map((v) => [X(v), y + 48, `${v}`.replace('-', '−')]), { s: 32 });
{
  const X = (v) => 400 + (v - 10) * 480;
  A['16-ecart'] = titre('the gap has a sign') + axe(330, X, [9.5, 10, 10.5]) + Pt(X(MESURE), 330, vert, 16) + Pt(X(demi.S), 330, bleu, 16) + T(X(MESURE), 285, 'measured: 9.7', { c: vert, s: 34 }) + T(X(demi.S), 285, 'simulated: 10.38', { c: bleu, s: 34 }) + Fl(X(MESURE), 200, X(demi.S), 200, rouge, 9) + T((X(MESURE) + X(demi.S)) / 2, 165, 'E = +0.68 °C', { c: rouge, s: 44 }) + T(400, 460, 'E = simulated − measured', { s: 42 }) + T(400, 535, 'positive: the simulation is too warm', { c: gris, s: 36 });
}
{
  const l = [['time constant', '0.2 h', 0.112], ['outside', '0.1 °C', 0.064], ['start', '0.15 °C', 0.054]];
  A['17-donnees'] = titre('doubtful inputs, doubtful result') + lot([[60, 125, 'input'], [320, 125, 'its doubt'], [470, 125, 'effect (°C)']], { c: gris, s: 32, a: 'start' }) + l.map(([, , v], i) => Bx(470, 155 + 85 * i, v * 1500, 56, violet, 'none', 6)).join('') + lot(l.map(([n], i) => [60, 195 + 85 * i, n]), { a: 'start', s: 36 }) + lot(l.map(([, d], i) => [320, 195 + 85 * i, d]), { a: 'start', s: 34 }) + lot(l.map(([, , v], i) => [485 + v * 1500, 195 + 85 * i, v.toFixed(3)]), { a: 'start', s: 34 }) + Lg(60, 415, 740, 415, gris, 4) + T(400, 480, 'together: 0.14 °C', { c: violet, s: 46 }) + T(400, 550, 'the squares add up', { c: gris, s: 34 });
}
{
  const l = [['calculation', 0.16, bleu], ['input data', 0.14, violet], ['measurement', 0.15, vert]];
  A['18-validation'] = titre('three doubts, one margin') + l.map(([, v, c], i) => Bx(330, 105 + 80 * i, v * 1300, 56, c, 'none', 6)).join('') + lot(l.map(([n], i) => [300, 145 + 80 * i, n]), { a: 'end', s: 36 }) + lot(l.map(([, v], i) => [345 + v * 1300, 145 + 80 * i, v.toFixed(2)]), { a: 'start', s: 36 }) + Lg(60, 350, 740, 350, gris, 4) + T(400, 415, 'together: 0.26 °C', { s: 44 }) + T(400, 480, 'margin: 2 × 0.26 = 0.52 °C', { c: violet, s: 44 }) + T(400, 555, 'the model is not in this list', { c: rouge, s: 36 });
}
{
  const X = (v) => 400 + v * 420;
  A['19-un-seul-reglage'] = titre('change one thing') + axe(230, X, [-0.5, 0, 0.5, 0.8]) + Bx(X(-demi.marge), 190, 2 * demi.marge * 420, 30, lilas, violet, 6) + Pt(X(demi.E), 205, rouge, 16) + T(X(0), 165, 'margin: ± 0.52', { c: violet, s: 34 }) + T(X(demi.E), 165, 'E = +0.68', { c: rouge, s: 34 }) + lot([[400, 370, 'finer calculation?'], [400, 425, 'better thermometer?'], [400, 480, 'coarser calculation?']], { s: 40 }) + T(400, 565, 'which one brings the gap inside?', { s: 38, c: gris });
}
{
  const X = (v) => 130 + v * 440, a = demi.E - demi.marge, b = demi.E + demi.marge;
  A['20-verdict'] = titre('what the model error can be') + axe(270, X, [0, 0.5, 1]) + intervalle(X(a), X(b), 200, rouge) + T(X(demi.E), 155, 'E ± margin', { c: rouge, s: 38 }) + T(X(0) - 5, 175, 'no error', { s: 32 }) + Lg(X(0), 190, X(0), 262, encre, 6) + T(400, 385, 'from +0.16 to +1.20 °C', { c: rouge, s: 46 }) + T(400, 455, 'zero is outside: what is missing?', { s: 38 }) + T(400, 530, 'perhaps in the model, the data', { c: gris, s: 34 }) + T(400, 572, 'or the list of doubts', { c: gris, s: 34 });
}
{
  const l = ['loses heat faster: 8.9 h, not 10', 'colder outside: 3.9 °C, not 5', 'thermometer 0.7 °C too low'];
  A['21-cause'] = titre('three stories, one gap') + l.map((t, i) => Bx(40, 100 + 105 * i, 540, 84, [peche, ciel, menthe][i], [rouge, bleu, vert][i]) + Fl(590, 142 + 105 * i, 640, [205, 247, 289][i], encre, 5)).join('') + lot(l.map((t, i) => [62, 153 + 105 * i, t]), { a: 'start', s: 32 }) + T(712, 260, '9.7 °C', { c: vert, s: 38 }) + T(400, 475, 'each one closes the gap', { s: 42 }) + T(400, 545, 'closing it proves none of them', { c: rouge, s: 40 });
}
{
  A['22-a-part'] = titre('tune here, test there') + Bx(30, 105, 340, 270, lilas, violet) + Bx(430, 105, 340, 270, menthe, vert) + T(200, 165, 'calm test nights', { c: violet, s: 38 }) + T(600, 165, 'four other nights', { c: vert, s: 38 }) + lot([[200, 235, 'time constant'], [200, 280, '10.0 ± 0.2 h']], { s: 36 }) + lot([[600, 235, 'gaps, in °C:'], [600, 280, '−0.26, +0.12,'], [600, 325, '+0.08, +0.15']], { s: 36 }) + Fl(375, 240, 425, 240, encre, 8) + T(400, 460, 'margin: ± 0.4 °C, four gaps inside', { s: 40 }) + T(400, 535, 'no night is used for both', { c: gris, s: 36 });
}
{
  const X = (v) => 330 + v * 230, m = 0.9;
  const bande = (y, k, c) => Bx(X(-k), y - 26, 2 * k * 230, 52, lilas, violet, 6) + Lg(X(0), y - 38, X(0), y + 38, encre, 5) + Pt(X(0.78), y, rouge, 14);
  A['23-test-faible'] = titre('same gap, two tests') + bande(190, 0.42, 0) + bande(350, m, 0) + T(X(0), 135, 'inputs measured: ± 0.42', { s: 34 }) + T(X(0), 295, 'inputs poorly known: ± 0.90', { s: 34 }) + g(590, 201, 'outside', rouge, 38) + g(590, 361, 'inside', vert, 38) + T(400, 470, 'the second test sees less', { s: 42 }) + T(400, 540, 'it could hide a model error of 1.7 °C', { c: rouge, s: 36 });
}
{
  const l = [['the air at 8:00, calm night?', 'yes'], ['the air at 23:00?', 'no'], ['a windy night?', 'no'], ['the heating bill of the winter?', 'not tested']];
  A['24-usage'] = titre('one model, several questions') + l.map(([, o], i) => Bx(30, 100 + 100 * i, 740, 84, o === 'yes' ? menthe : o === 'no' ? peche : '#f1f5fb', 'none', 12)).join('') + lot(l.map(([q], i) => [55, 153 + 100 * i, q]), { a: 'start', s: 34 }) + T(670, 153, 'yes', { c: vert, s: 36 }) + lot([[670, 253, 'no'], [670, 353, 'no']], { c: rouge, s: 36 }) + T(670, 453, 'not tested', { c: gris, s: 32 }) + T(400, 565, 'a model is judged for a use', { s: 40 });
}
{
  const n = [['windy', 1.2, 0.78], ['1', 0.68, 0.26], ['2', 0.51, 0.12], ['3', 0.5, 0.08], ['4', 0.55, 0.15]], Y = (v) => 460 - v * 270;
  A['25-critere'] = titre('gap + margin, against the need') + Lg(100, 460, 740, 460, gris, 5) + n.map(([, t, e], i) => Bx(125 + 125 * i, Y(t), 80, (t - e) * 270, lilas, violet, 0) + Bx(125 + 125 * i, Y(e), 80, e * 270, rouge, 'none', 0)).join('') + Lg(100, Y(1), 740, Y(1), encre, 6, '14 12') + g(290, Y(1) - 18, 'need: 1 °C', encre, 36) + T(165, Y(1.2) - 16, '1.20', { s: 32 }) + lot(n.slice(1).map(([, t], i) => [290 + 125 * i, Y(t) - 16, t.toFixed(2)]), { s: 32 }) + lot(n.map(([a], i) => [165 + 125 * i, 502, a]), { s: 34 }) + T(270, 565, 'red: size of the gap', { c: rouge, s: 32 }) + T(620, 565, 'purple: margin', { c: violet, s: 32 });
}
{
  const R = repere(-10, 11, 17.5, 22.5, { x: 100, y: 100, l: 640, h: 370 }), p = [[3, 18.7], [8.1, 21], [5.5, 20.5], [6.6, 19.6]];
  A['26-domaine'] = titre('where the model was tested') + Bx(R.X(3), R.Y(21), R.X(8.1) - R.X(3), R.Y(18.7) - R.Y(21), menthe, vert, 8) + R.axes + p.map((q) => Pt(...R.p(...q), vert, 12)).join('') + Pt(...R.p(5, 20), bleu, 14) + T(R.X(5.6), 135, 'four calm nights', { c: vert, s: 32 }).replace(/x="[\d.]+"/, 'x="590"') + Lg(R.X(5), R.Y(20) + 14, R.X(5), R.Y(18.45), bleu, 4) + T(R.X(5), R.Y(18.05), 'tonight', { c: bleu, s: 32 }) + croix(R.X(-8), R.Y(20), 16) + g(R.X(-8) + 32, R.Y(20) + 11, 'never tested', rouge, 34) + lot([-5, 0, 5, 10].map((v) => [R.X(v), 508, `${v}`.replace('-', '−')])) + lot([18, 20, 22].map((v) => [88, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 560, 'outside (°C); start of the night upwards (°C)', { c: gris, s: 32 });
}
{
  const X = (v) => 90 + (v - 7) * 128;
  A['27-reponse'] = titre('why believe it tonight?') + axe(210, X, [7, 8, 9, 10, 11, 12]) + Bx(X(9.48), 160, 2 * 128, 34, ciel, bleu, 8) + Pt(X(10.48), 177, bleu, 14) + T(X(10.48), 138, '10.5 ± 1 °C', { c: bleu, s: 40 }) + Lg(X(8), 130, X(8), 210, rouge, 7) + T(X(8), 112, 'plant limit', { c: rouge, s: 32 }) + [0, 1, 2, 3].map((i) => coche(80, 318 + 58 * i)).join('') + lot(['code: right order', 'calculation: ± 0.04 °C', 'four calm nights within 1 °C', 'tonight looks like them'].map((t, i) => [120, 330 + 58 * i, t]), { a: 'start', s: 36 }) + T(400, 570, 'calm night, air at 8:00, nothing else', { c: gris, s: 34 });
}
export default A;
