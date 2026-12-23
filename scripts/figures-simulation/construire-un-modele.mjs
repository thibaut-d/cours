import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { exacte } from '../../src/lib/simulateurs/lecons/construire-un-modele.ts';

// Couleurs : la pièce et sa température en rouge, le dehors et le froid en bleu, ce qui est réglé ou accepté en vert,
// hasard et courbe tirée des mesures en violet.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 160, (x) => R.p(x, f(x))), c, e, d);
const poly = (pts, f) => `<path d="M${pts.map((q) => q.join(' ')).join('L')}Z" fill="${f}"/>`;
const piece = (t, tau = 10) => exacte(t, 5, tau);
const eq = (t, P) => exacte(t, 5 + P / 40);
const mesures = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2];
/** Polynôme de degré d le plus proche des mesures (équations normales, petites valeurs). */
function ajuster(d) {
  const n = d + 1;
  const M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => mesures.reduce((s, _, t) => s + t ** (i + j), 0)), mesures.reduce((s, y, t) => s + y * t ** i, 0)]);
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (k !== i) { const q = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= q * M[i][j]; }
  return (t) => M.reduce((s, l, i) => s + (l[n] / l[i]) * t ** i, 0);
}
const [droite, parabole, degre5] = [1, 2, 5].map(ajuster);
const plante = (x, y, c = vert) => Lg(x, y, x, y - 60, c, 8) + `<ellipse cx="${x - 22}" cy="${y - 52}" rx="24" ry="12" fill="${c}" transform="rotate(25 ${x - 22} ${y - 52})"/><ellipse cx="${x + 22}" cy="${y - 68}" rx="24" ry="12" fill="${c}" transform="rotate(-25 ${x + 22} ${y - 68})"/>` + poly([[x - 28, y], [x + 28, y], [x + 20, y + 46], [x - 20, y + 46]], '#b5651d');

A['01-question-floue'] = Bx(60, 40, 680, 150, '#eef1f6', gris) + T(400, 130, '“Too cold tonight?”', { c: '#4a586b', s: 54 }) + Fl(400, 200, 400, 275, encre, 10) +
  [['what?', 'air of the room', 330], ['when?', '8 am', 410], ['unit?', '°C', 490]].map(([q, a, y]) => T(330, y, q, { ...G, c: gris, s: 42 }) + T(370, y, a, { ...S, c: rouge, s: 48 })).join('') + T(400, 565, 'one number to predict: T', { s: 40 });
{
  const X = (v) => 70 + (v - 4) * 82;
  A['02-precision-utile'] = titre('how precise is precise enough?') + Bx(X(4), 330, X(8) - X(4), 70, ciel, 'none', 0) + Bx(X(8), 330, X(12) - X(8), 70, menthe, 'none', 0) + Lg(X(4), 400, X(12), 400, gris, 5) + plante(X(8), 215) + Lg(X(8), 275, X(8), 400, encre, 7) +
    T(X(8), 455, '8 °C', { s: 44 }) + T(X(6), 380, 'heat', { c: bleu, s: 40 }) + T(X(10), 380, 'do nothing', { c: vert, s: 40 }) + T(X(4), 455, '4 °C', { c: gris, s: 32, a: 'start' }) + T(X(12), 455, '12 °C', { c: gris, s: 32, a: 'end' }) + T(400, 545, 'we accept an error of 1 °C', { s: 42 });
}
A['03-frontiere'] = titre('draw a line around the room') + Bx(200, 105, 400, 330, peche, rouge, 10) + `<rect x="200" y="105" width="400" height="330" rx="10" fill="none" stroke="${encre}" stroke-width="7" stroke-dasharray="20 14"/>` + T(400, 180, 'inside: followed', { c: rouge, s: 40 }) + T(400, 265, 'air, furniture,', { s: 38 }) + T(400, 315, 'wall surface', { s: 38 }) +
  Fl(610, 270, 745, 270, rouge, 13) + T(677, 240, 'heat', { c: rouge, s: 36 }) + T(98, 260, 'outside:', { c: bleu, s: 38 }) + T(98, 310, 'given', { c: bleu, s: 38 }) + T(400, 510, 'we count what crosses the line', { s: 40 });
{
  const l = (y, q, m, c, f) => Bx(30, y, 340, 120, '#eef1f6', gris) + T(200, y + 72, q, { s: 30 }) + Fl(380, y + 60, 440, y + 60, encre, 8) + Bx(450, y, 320, 120, f, c) + T(610, y + 72, m, { c, s: 34 });
  A['04-une-question-un-modele'] = titre('same room, three questions') + l(105, 'air at 8 am?', 'one temperature', rouge, peche) + l(255, 'where is the draught?', 'moving air', bleu, ciel) + l(405, 'bill this winter?', 'losses, day by day', vert, menthe) + T(400, 580, 'the question chooses the model', { s: 38 });
}
{
  const R = repere(-7.6, 5.3, 8, 21, { x: 60, y: 100, l: 690, h: 390 });
  const froid = (t) => piece(t + 4.0547), chaud = (t) => exacte(t + 6.9315, 20, 10, 10);
  A['05-etat'] = titre('two pasts, one state, one future') + R.axes + Lg(...R.p(0, 8), ...R.p(0, 20), clair, 5) + courbe(R, -4.0547, 0, froid, rouge) + courbe(R, -6.9315, 0, chaud, vert) + courbe(R, 0, 5, froid, encre, 9) + Pt(...R.p(0, 15), encre, 17) +
    T(R.X(-7.3), R.Y(17.8), 'was cooling', { ...S, c: rouge, s: 38 }) + T(R.X(-7), R.Y(9), 'was warming up', { ...S, c: vert, s: 38 }) + T(R.X(0) + 24, R.Y(15.6), 'now: 15 °C', { ...S, s: 42 }) + T(R.X(5.1), R.Y(9.6), '11.1 °C', { ...G, s: 40 }) + T(R.X(0), 540, 'now') + T(R.X(4.9), 540, '+ 5 h') + T(400, 588, 'heating off from now on', { c: gris, s: 34 });
}
A['06-entree'] = titre('inputs: imposed from outside') + Bx(290, 120, 240, 330, peche, rouge) + T(410, 300, 'room', { c: rouge, s: 50 }) + Fl(60, 195, 280, 195, bleu, 13) + Fl(60, 370, 280, 370, rouge, 13) + T(60, 165, 'outside air', { ...S, c: bleu, s: 36 }) + T(60, 340, 'heating', { ...S, c: rouge, s: 36 }) + T(60, 242, 'T_ext = 5 °C', { ...S, c: bleu, s: 34 }) + T(60, 417, 'P = 0 W', { ...S, c: rouge, s: 34 }) +
  Fl(542, 285, 745, 285, gris, 8) + T(650, 230, 'no effect', { c: '#4a586b', s: 36 }) + croix(635, 285, 28) + T(400, 530, 'the room does not change them', { s: 42 });
{
  const c = (x, l, v, q, col, f) => Bx(x, 120, 340, 320, f, col) + T(x + 170, 215, l, { c: col, s: 80 }) + T(x + 170, 300, v, { s: 46 }) + T(x + 170, 385, q, { c: col, s: 36 });
  A['07-parametre'] = titre('parameters: they describe the room') + c(45, 'G', '40 W/K', 'loses', bleu, ciel) + c(415, 'C', '1.44 MJ/K', 'stores', vert, menthe) + T(400, 525, 'fixed for the whole night', { s: 44 });
}
{
  const b = (x, l, t, u, c, f) => Bx(x, 200, l, 150, f, c) + T(x + l / 2, 268, t, { c, s: 40 }) + T(x + l / 2, 322, u, { s: 36 });
  A['08-sortie'] = titre('outputs: what we ask the state for') + b(40, 220, 'state', 'T = 20 °C', rouge, peche) + Fl(270, 240, 420, 150, encre, 8) + Fl(270, 310, 420, 420, encre, 8) + Bx(430, 90, 340, 130, menthe, vert) + T(600, 145, 'temperature', { c: vert, s: 38 }) + T(600, 195, '20 °C', { s: 40 }) + Bx(430, 350, 340, 130, menthe, vert) + T(600, 405, 'loss', { c: vert, s: 38 }) + T(600, 455, '40 × 15 = 600 W', { s: 38 }) + T(400, 560, 'one state, several outputs', { s: 40 });
}
{
  const l = (y, q, r, c, f) => Bx(30, y, 430, 130, '#eef1f6', gris) + T(245, y + 77, q, { s: 36 }) + Fl(470, y + 65, 530, y + 65, encre, 8) + Bx(540, y, 230, 130, f, c) + T(655, y + 78, r, { c, s: 40 });
  A['09-classement'] = titre('outside temperature: which role?') + l(130, 'how warm is my room?', 'input', bleu, ciel) + l(300, 'tomorrow’s weather?', 'state', rouge, peche) + T(400, 520, 'same quantity, another role', { s: 44 });
}
{
  const l = (y, a, b, c, d, col) => Bx(30, y, 740, 160, '#f6f8fb', clair) + T(60, y + 65, a, { ...S, s: 40 }) + T(60, y + 125, b, { ...S, s: 36, c: gris }) + d + T(740, y + 95, c, { ...G, c: col, s: 44 });
  A['10-hypothese-chiffree'] = titre('assumption, reason, number') + l(100, 'no sun', 'why: it is night', '0 W', '', vert) + l(280, 'humidity ignored', 'why: 0.0008 of 1.44 MJ/K', '0.06%', '', vert) + T(400, 520, '“it is small”: compared with what?', { s: 40 });
}
{
  const R = repere(0, 10.6, 4, 21, { x: 100, y: 100, l: 540, h: 390 });
  const [a, b] = [piece(10), eq(10, 80)];
  A['11-effet'] = titre('effect = without − with') + R.axes + courbe(R, 0, 10, (t) => eq(t, 80), vert) + courbe(R, 0, 10, piece, rouge) + Pt(...R.p(10, a), rouge, 13) + Pt(...R.p(10, b), vert, 13) + T(R.X(10) + 24, R.Y(b) - 6, '11.78 °C', { ...S, c: vert, s: 32 }) + T(R.X(10) + 24, R.Y(a) + 30, '10.52 °C', { ...S, c: rouge, s: 32 }) + T(R.X(3.6), R.Y(18), 'someone sleeps: 80 W', { ...S, c: vert, s: 36 }) + T(R.X(1), R.Y(9.6), 'assumed: nobody', { ...S, c: rouge, s: 36 }) + T(R.X(0), 540, '10 pm', { a: 'start', s: 32 }) + T(R.X(10), 540, '8 am', { s: 32 }) + T(R.X(1), R.Y(5.6), 'effect: +1.26 °C', { ...S, s: 40 });
}
{
  const l = (y, n, d, c, f) => Bx(40, y, 720, 120, f, c) + T(70, y + 52, n, { ...S, c, s: 40 }) + T(70, y + 100, d, { ...S, s: 34 });
  A['12-trois-hypotheses'] = titre('drop one: does it fall below 8 °C?') + l(95, 'a single temperature', 'dropped: the walls lag behind', rouge, peche) + l(235, 'constant outside', 'dropped: from 5 to −4 °C', bleu, ciel) + l(375, 'no wind', 'dropped: losses of 60 W/K', vert, menthe) + T(400, 560, 'all three kept: 10.52 °C at 8 am', { s: 40 });
}
{
  const X = (v) => 90 + (v - 6) * 125;
  const cas = [['walls lag', 10.44, vert], ['wind', 8.35, vert], ['colder outside', 7.21, rouge]];
  A['13-decisive'] = titre('only one crosses the line') + Lg(X(8), 90, X(8), 480, encre, 6, tirets) + Lg(X(10.518), 90, X(10.518), 480, gris, 5) + cas.map(([n, v, c], i) => (i ? Fl(X(10.518), 185 + i * 120, X(v) + 10, 185 + i * 120, c, 11) : '') + Pt(X(v), 185 + i * 120, c, 13) + T(i < 1 ? X(10.3) : X(10.4), 155 + i * 120, n, { ...G, s: 34 }) ).join('') +
    T(X(10.44) - 32, 200, '10.44', { ...G, c: vert, s: 36 }) + halo(T(X(8.35) + 6, 350, '8.35', { ...S, c: vert, s: 36 })) + T(X(7.21), 470, '7.21', { c: rouge, s: 40 }) + T(X(8), 530, '8 °C', { s: 38 }) + T(X(10.518), 530, '10.52 °C', { c: '#4a586b', s: 38 });
}
{
  const X = (v) => 400 + v * 105;
  A['14-cote-sur'] = titre('which way does the error go?') + Bx(X(-3.2), 120, 336, 250, peche, 'none', 0) + Bx(X(0), 120, 336, 250, menthe, 'none', 0) + Lg(X(0), 105, X(0), 385, encre, 6) + Fl(X(0), 200, X(1.26), 200, vert, 13) + Fl(X(0), 310, X(-2.17), 310, rouge, 13) + T(X(1.26) + 14, 212, '+1.26', { ...S, c: vert, s: 38 }) + T(X(0.08), 165, 'someone sleeps', { ...S, s: 34 }) + T(X(-0.08), 275, 'wind', { ...G, s: 34 }) + T(X(-2.17) - 4, 355, '−2.17', { c: rouge, s: 38 }) +
    T(X(-1.6), 435, 'danger: colder', { c: rouge, s: 36 }) + T(X(1.6), 435, 'safe: warmer', { c: vert, s: 36 }) + T(400, 540, 'what our model leaves out', { s: 40 });
}
{
  const R = repere(0, 10.4, 8, 21, { x: 100, y: 100, l: 640, h: 390 });
  A['15-continu-discret'] = titre('every instant, or every hour') + R.axes + courbe(R, 0, 10, piece, '#f0a68c', 9) + suite(0, 10, 10, (t) => Pt(...R.p(t, piece(t)), encre, 13)).join('') + T(R.X(2.4), R.Y(18.6), 'continuous: a curve', { ...S, c: rouge, s: 40 }) + T(R.X(0.4), R.Y(9.6), 'discrete: 11 values', { ...S, s: 40 }) + T(84, R.Y(20) + 12, '20 °C', { ...G, s: 28 }) + T(R.X(0), 540, '0 h') + T(R.X(5), 540, '5 h') + T(R.X(10), 540, '10 h') + T(400, 588, 'same model, same room', { c: gris, s: 34 });
}
{
  const [m, s] = [10.518, 1.2642];
  const f = (x) => Math.exp(-(((x - m) / s) ** 2) / 2);
  const R = repere(5.6, 15.4, 0, 1.12, { x: 60, y: 110, l: 680, h: 360 });
  A['16-hasard'] = titre('a number, or chances?') + poly([R.p(5.6, 0), ...suite(5.6, 8, 40, (x) => R.p(x, f(x))), R.p(8, 0)].map((q) => q.map((v) => Math.round(v * 10) / 10)), rouge) + Lg(60, 470, 740, 470, gris, 5) + courbe(R, 5.6, 15.4, f, violet) + Lg(...R.p(8, 0), ...R.p(8, 0.62), encre, 5, tirets) + Fl(...R.p(m, 0), ...R.p(m, 1), encre, 9) + T(R.X(m) + 14, R.Y(0.05), '10.52 °C', { ...S, s: 34 }) + T(R.X(8), 520, '8 °C', { s: 38 }) + T(R.X(5.75), R.Y(0.32), '2.3%', { ...S, c: rouge, s: 44 }) + T(R.X(12), R.Y(0.75), 'outside: 5 ± 2 °C', { ...S, c: violet, s: 34 }) + T(400, 580, 'air of the room at 8 am', { c: gris, s: 36 });
}
{
  const k = 34, b = (x, h, c, f, t, n) => Bx(x, 450 - h * k, 150, h * k, f, c, 4) + T(x + 75, 450 - h * k - 16, n, { c, s: 40 }) + T(x + 75, 500, t, { s: 34 });
  A['17-lineaire'] = titre('linear: effects add up') + b(50, 3.16, bleu, ciel, '200 W', '+3.16') + T(238, 400, '+', { s: 60 }) + b(275, 6.32, vert, menthe, '400 W', '+6.32') + T(475, 400, '=', { s: 60 }) + Bx(525, 450 - 3.16 * k, 150, 3.16 * k, ciel, bleu, 4) + Bx(525, 450 - 9.48 * k, 150, 6.32 * k, menthe, vert, 4) + T(600, 450 - 9.48 * k - 14, '+9.48', { s: 40 }) + T(600, 500, '600 W', { s: 34 }) + T(400, 565, 'degrees gained at 8 am', { c: gris, s: 36 });
}
{
  const k = 120, b = (x, h, c, f, t, n) => Bx(x, 450 - h * k, 150, h * k, f, c, 4) + T(x + 75, 450 - h * k - 16, n, { c, s: 40 }) + T(x + 75, 500, t, { s: 34 });
  A['18-non-lineaire'] = titre('thermostat at 12 °C: no longer') + b(50, 1.06, bleu, ciel, '200 W', '+1.06') + Lg(218, 382, 258, 382, encre, 7) + Lg(238, 362, 238, 402, encre, 7) + b(275, 1.48, vert, menthe, '400 W', '+1.48') + T(475, 400, '≠', { c: rouge, s: 60 }) + `<rect x="525" y="${450 - 2.54 * k}" width="150" height="${2.54 * k}" fill="none" stroke="${gris}" stroke-width="4" stroke-dasharray="12 10"/>` + b(525, 1.48, rouge, peche, '600 W', '+1.48') + T(600, 450 - 2.54 * k - 14, '2.54?', { c: '#4a586b', s: 36 }) + T(400, 565, 'degrees gained at 8 am', { c: gris, s: 36 });
}
A['19-mecaniste'] = titre('built from a law') + boite(230, 100, 340, 90, 'energy balance', rouge, peche, 38) + Fl(400, 200, 400, 250, encre, 8) + T(400, 305, 'C · dT/dt = −G · (T − T_ext)', { s: 42 }) + Bx(60, 350, 320, 110, ciel, bleu) + T(220, 418, 'G: wall, window, air', { c: bleu, s: 30 }) + Bx(420, 350, 320, 110, menthe, vert) + T(580, 418, 'C: 1440 kg', { c: vert, s: 38 }) + T(400, 545, 'each letter means something', { s: 42 });
const points = (R) => mesures.map((y, t) => Pt(...R.p(t, y), encre, 13)).join('');
{
  const R = repere(0, 5.4, 12, 21, { x: 110, y: 100, l: 620, h: 390 });
  A['20-empirique'] = titre('built from measurements') + R.axes + courbe(R, 0, 5.2, droite, violet) + points(R) + T(R.X(2), R.Y(19.2), '6 readings (made up)', { ...S, s: 38 }) + T(R.X(0.3), R.Y(13.9), 'closest straight line', { ...S, c: violet, s: 38 }) + T(90, R.Y(20) + 12, '20 °C', { ...G, s: 30 }) + T(98, R.Y(14) + 12, '14 °C', { ...G, s: 30 }) + T(R.X(0), 540, '10 pm', { a: 'start', s: 34 }) + T(R.X(5), 540, '3 am') + T(400, 588, 'no physics inside', { c: gris, s: 34 });
}
{
  const R = repere(0, 10.6, 8, 21, { x: 110, y: 100, l: 620, h: 390 });
  A['21-hybride'] = titre('shape from the law, τ from the data') + R.axes + courbe(R, 0, 10, (t) => piece(t, 10.1), rouge) + points(R) + Pt(...R.p(10, piece(10, 10.1)), rouge, 14) + T(R.X(2.8), R.Y(18.6), 'T = 5 + 15 · e^(−t/τ)', { ...S, c: rouge, s: 38 }) + T(R.X(4.6), R.Y(16.3), 'readings: τ = 10.1 h', { ...S, s: 38 }) + T(R.X(9.9), R.Y(9), '10.6 °C', { ...G, c: rouge, s: 42 }) + T(90, R.Y(20) + 12, '20 °C', { ...G, s: 30 }) + T(R.X(0), 540, '10 pm', { a: 'start', s: 34 }) + T(R.X(5), 540, '3 am') + T(R.X(10), 540, '8 am');
}
{
  const v = [[2, 0.24], [3, 0.1], [4, 0.1], [5, 0.06], [6, 0]];
  A['22-parcimonie'] = titre('more parameters, smaller gap') + Lg(80, 440, 740, 440, gris, 5) + v.map(([n, e], i) => (e ? Bx(105 + i * 130, 440 - e * 1200, 90, e * 1200, lilas, violet, 4) : '') + (i < 2 || !e ? T(150 + i * 130, 440 - e * 1200 - 18, `${e.toFixed(2)} °C`, { c: violet, s: 38 }) : '') + T(150 + i * 130, 490, n)).join('') + T(400, 550, 'number of parameters', { s: 36 });
}
{
  const v = [[1, 0.1, rouge, peche], [2, 2.5], [3, 1.3], [4, 6.6], [5, 41.8], [6, 390.8]];
  const Y = (e) => 440 - (Math.log10(e) + 1.3) * 78;
  A['23-accord-prevision'] = titre('error at 8 am, on 1000 nights') + Lg(60, 440, 750, 440, gris, 5) + v.map(([, e, c = violet, f = lilas], i) => Bx(75 + i * 113, Y(e), 86, 440 - Y(e), f, c, 4) + T(118 + i * 113, Y(e) - 16, i < 4 ? e.toFixed(1) : e.toFixed(0), { c, s: 38 })).join('') + T(118, 490, 'law: 1', { c: rouge, s: 34 }) + T(515, 490, 'polynomial: 2 to 6 parameters', { c: violet, s: 34 }) + T(400, 565, 'median error, °C (log scale)', { c: gris, s: 34 });
}
{
  const l = (y, a, b) => coche(75, y - 12) + T(115, y, a, { ...S, s: 38 }) + T(740, y, b, { ...G, c: gris, s: 32 });
  A['24-domaine'] = titre('valid if you can tick every line') + Bx(30, 95, 740, 380, '#f4fbf8', vert) + l(160, 'closed, nobody, no heating', 'look') + l(245, 'outside steady to 1.5 °C', 'measure') + l(330, 'τ from 8.7 to 11.8 h', 'one test night') + l(415, '4 to 10 h after switch-off', 'clock') + T(400, 550, 'one line fails: do not trust T', { c: rouge, s: 42 });
}
{
  const R = repere(0, 10.6, 0, 21.5, { x: 100, y: 100, l: 520, h: 390 });
  A['25-extrapolation'] = titre('beyond the readings, they split') + Bx(R.X(0), 100, R.X(5) - R.X(0), 390, menthe, 'none', 0) + R.axes + courbe(R, 0, 10, parabole, violet, 7, tirets) + courbe(R, 0, 10, droite, gris, 7) + courbe(R, 0, 5.98, degre5, bleu, 7) + Fl(...R.p(5.98, degre5(5.98)), ...R.p(6.52, 0.5), bleu, 7) + courbe(R, 0, 10, (t) => piece(t, 10.1), rouge) + points(R) + T(R.X(2.5), R.Y(1.5), 'readings', { c: vert, s: 38 }) + T(R.X(10) + 14, R.Y(12.6) - 2, '12.6 curve', { ...S, c: violet, s: 32 }) + T(R.X(10) + 14, R.Y(10.57) + 14, '10.6 law', { ...S, c: rouge, s: 32 }) + T(R.X(10) + 14, R.Y(8.03) + 18, '8.0 line', { ...S, c: '#4a586b', s: 32 }) + T(R.X(6.7), R.Y(2.6), '6 parameters: −452', { ...S, c: bleu, s: 32 }) + T(R.X(0), 540, '10 pm', { a: 'start', s: 34 }) + T(R.X(5), 540, '3 am') + T(R.X(10), 540, '8 am');
}
{
  const l = (y, a, b, c) => T(60, y, a, { ...S, c, s: 34 }) + T(285, y, b, { ...S, s: 34 }) + Lg(50, y + 24, 750, y + 24, clair, 3);
  A['26-fiche-modele'] = Bx(25, 20, 750, 560, '#fffdf8', encre, 10) + l(100, 'question', 'air below 8 °C at 8 am?', encre) + l(195, 'state', 'T, starts at 20 °C', rouge) + l(290, 'inputs', 'T_ext = 5 °C, P = 0 W', bleu) + l(385, 'parameters', '40 W/K and 1.44 MJ/K', vert) + T(400, 510, 'C · dT/dt = P − G · (T − T_ext)', { s: 42 });
}
{
  const l = (y, a, b, c, p = 34) => T(60, y, a, { ...S, c, s: 34 }) + T(285, y, b, { ...S, s: p }) + Lg(50, y + 24, 750, y + 24, clair, 3);
  A['27-fiche-limites'] = Bx(25, 20, 750, 560, '#fffdf8', encre, 10) + l(100, 'assumptions', 'single T, steady outside', bleu) + l(195, 'valid', 'T_ext 5 ± 1.5 °C, τ 8.7 to 11.8 h', vert, 28) + l(290, 'not valid', 'wind, sun, someone in', rouge) + l(385, 'check', '3 am: 12.7 to 15.4 °C', violet) + T(400, 480, '8 am: 10.5 °C (8.7 to 12.3)', { s: 42 }) + T(400, 545, 'all ticked: no heating', { c: vert, s: 42 });
}
export default A;
