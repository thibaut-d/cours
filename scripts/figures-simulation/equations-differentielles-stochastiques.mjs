// Schémas de la leçon « Équations différentielles stochastiques ». Trajectoires du simulateur ou des programmes, valeurs de la
// référence Python. Couleurs constantes : dérive et rappel en vert, bruit en rouge, moyenne ou calcul en bleu, limite en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, boite, coche, croix, doubleFleche } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/equations-differentielles-stochastiques.json' with { type: 'json' };
import { trajectoires, resume } from '../../src/lib/simulateurs/lecons/equations-differentielles-stochastiques.ts';

const A = {};
const titre = (t, s = 40) => T(400, 52, t, { s });
const bas = (t, c = encre, s = 34) => T(400, 578, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const aire = (pts, f, o = 1) => `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join('L')}Z" fill="${f}" opacity="${o}"/>`;
const gauss = (x, m, e) => Math.exp(-((x - m) ** 2) / (2 * e * e)) / (e * Math.sqrt(2 * Math.PI));
const moy = (t) => 20 - 5 * Math.exp(-t / 10), et = (t) => 0.5 * Math.sqrt(5 * (1 - Math.exp(-t / 5)));
const gradX = (R, y, l, o = {}) => lot(l.map(([v, t]) => [R.X(v), y, t ?? v]), o);
const film = trajectoires(0.5, 0.5, 25), stats = film.map(resume);
const bande = (R, a, b) => aire([...suite(a, b, 80, (t) => R.p(t, moy(t) + 1.96 * et(t))), ...suite(b, a, 80, (t) => R.p(t, moy(t) - 1.96 * et(t)))], ciel);

A['01-secousse'] = (() => {
  const R = repere(14, 22, 0, 1, { x: 70, y: 100, l: 660, h: 300 }), y = 330;
  const f = [[-0.8, 175], [0.55, 200], [-0.45, 225], [0.95, 250]];
  return titre('two effects on the room') + Lg(70, y, 730, y, gris, 5) + gradX(R, y + 45, [[14], [15], [16], [18], [20], [22, '22 °C']], { s: 32 }) +
    Fl(R.X(15), y - 24, R.X(20), y - 24, vert, 12) + T(R.X(17.9), y - 48, 'the pull: always towards 20', { c: vert, s: 34 }) + Pt(R.X(15), y, bleu, 17) + Pt(R.X(20), y, vert, 13) +
    f.map(([d, h]) => Fl(R.X(15), h - 60, R.X(15 + d), h - 60, rouge, 7)).join('') + T(R.X(16.3), 160, 'the kicks: either way', { c: rouge, s: 34, a: 'start' }) +
    boite(70, 425, 320, 90, 'computed', vert, menthe, 38) + boite(410, 425, 320, 90, 'drawn at random', rouge, peche, 36) + bas('one is computed, the other is drawn');
})();

A['02-brownien'] = (() => {
  const W = python.brownien.W, n = W.length - 1, R = repere(0, 1, -2, 2, { x: 90, y: 90, l: 620, h: 400 });
  const z = [...suite(0, 1, 60, (t) => R.p(t, 1.96 * Math.sqrt(t))), ...suite(1, 0, 60, (t) => R.p(t, -1.96 * Math.sqrt(t)))];
  return titre('add up independent draws') + aire(z, ciel) + R.axes + Lg(90, R.Y(0), 710, R.Y(0), clair, 4) + Ch(W.map((v, i) => R.p(i / n, v)), bleu, 4) + Pt(R.X(1), R.Y(W[n]), bleu, 11) +
    T(R.X(1) - 12, R.Y(W[n]) - 26, '0.70', { c: bleu, a: 'end' }) + T(485, 400, 'zone: 95% at each instant', { c: gris, s: 32 }) + T(55, 115, 'W', { s: 38 }) + lot([[90, 530, '0'], [710, 530, '1'], [400, 530, 'time t']]) + bas('variance of W(t) = t');
})();

A['03-racine'] = (() => {
  const l = [[0.25, 'a quarter hour'], [0.5, 'one hour'], [1, 'four hours']];
  return titre('4 times as long, twice as strong') + l.map(([v], i) => Bx(110 + i * 220, 440 - v * 290, 140, v * 290, peche, rouge, 6)).join('') + Lg(70, 440, 730, 440, gris, 4) +
    lot(l.map(([v], i) => [180 + i * 220, 440 - v * 290 - 20, `${v} °C`]), { c: rouge, s: 38 }) + lot(l.map(([, t], i) => [180 + i * 220, 485, t]), { s: 32 }) + T(230, 130, 'size of a kick', { c: gris, s: 34 }) + bas('s = 0.5 °C per square root of an hour');
})();

A['04-eds'] = (() => {
  const R = repere(0, 12, 12, 21.5, { x: 100, y: 235, l: 620, h: 260 });
  const c = [bleu, violet, '#2f7fbf', gris, '#8a5fb0'];
  return titre('one equation, many futures') + `<text x="400" y="130" font-size="46" text-anchor="middle" font-weight="700" fill="${encre}">du = <tspan fill="${vert}">−(u − 20)/τ · dt</tspan> + <tspan fill="${rouge}">s · dW</tspan></text>` +
    T(370, 185, 'drift', { c: vert, s: 34 }) + T(618, 185, 'noise', { c: rouge, s: 34 }) + R.axes +
    c.map((k, m) => Ch(film.slice(0, 25).map((f, i) => R.p(i * 0.5, f[m])), k, 4)).join('') + Pt(R.X(0), R.Y(15), encre, 11) + lot([[82, R.Y(15) + 11, '15'], [82, R.Y(20) + 11, '20']], { a: 'end' }) + Lg(100, R.Y(20), 720, R.Y(20), vert, 3, '6 10') +
    lot([[100, 535, '0'], [410, 535, '6'], [720, 535, '12 h']]) + bas('same start, different draws');
})();

A['05-essai'] = (() => {
  const R = repere(0, 25, 12, 24, { x: 90, y: 95, l: 400, h: 390 });
  const b = (s) => stats.map((e, i) => R.p(i * 0.5, e.moyenne + s * 1.96 * e.ecart));
  return titre('25 hours later') + aire([...b(1), ...b(-1).reverse()], ciel) + R.axes + [0, 1, 2, 3, 4].map((m) => Ch(film.map((f, i) => R.p(i * 0.5, f[m])), '#5b79a8', 3)).join('') +
    Ch(stats.map((e, i) => R.p(i * 0.5, e.moyenne)), encre, 6, '12 10') + lot([[76, R.Y(15) + 11, '15'], [76, R.Y(20) + 11, '20']], { a: 'end' }) + lot([[90, 530, '0'], [490, 530, '25 h']]) + T(R.X(12), R.Y(13), 'the fan', { c: bleu, s: 36 }) +
    Bx(550, 130, 200, 320, lilas, violet) + T(650, 340, '?', { s: 170, c: violet }) + T(650, 420, 'at 100 h', { c: violet, s: 36 }) + bas('400 rooms, the kicks never stop');
})();

A['06-hauteur'] = (() => {
  const n = [4, 64, 1024, 65536], g = [0.048, -0.166, -0.218, -0.252], m = [0.067, 0.244, 0.249, 0.247];
  const R = repere(0, 3.6, -0.4, 0.36, { x: 130, y: 95, l: 610, h: 370 }), X = (i) => R.X(0.25 + i);
  return titre('two heights, two answers') + R.axes + Lg(130, R.Y(0), 740, R.Y(0), clair, 4) + Ch(m.map((v, i) => [X(i), R.Y(v)]), violet, 5) + Ch(g.map((v, i) => [X(i), R.Y(v)]), rouge, 5) +
    m.map((v, i) => Pt(X(i), R.Y(v), violet, 12)).join('') + g.map((v, i) => Pt(X(i), R.Y(v), rouge, 12)).join('') +
    lot([[X(1), R.Y(0.244) - 25, '0.24'], [X(2), R.Y(0.249) - 25, '0.25'], [X(3), R.Y(0.247) - 25, '0.25'], [X(0), R.Y(0.067) - 25, '0.07']], { c: violet }) +
    lot([[X(0), R.Y(0.048) + 48, '0.05'], [X(1), R.Y(-0.166) + 48, '−0.17'], [X(2), R.Y(-0.218) + 48, '−0.22'], [X(3), R.Y(-0.252) + 48, '−0.25']], { c: rouge }) +
    T(X(2), R.Y(0.1), 'height in the middle', { c: violet, s: 32 }) + T(X(2), R.Y(-0.09), 'height at the start', { c: rouge, s: 32 }) + T(108, R.Y(0) + 11, '0', { a: 'end' }) + lot(n.map((v, i) => [X(i), 510, v.toLocaleString('en')])) + bas('number of pieces: the gap stays at 1/2');
})();

A['07-carres'] = (() => {
  const { c64, c1024, c65536 } = python.brownien, R = repere(0, 1, 0, 1.08, { x: 100, y: 90, l: 540, h: 400 });
  const t = (l) => l.map((v, i) => R.p(i / (l.length - 1), v));
  const esc = c64.flatMap((v, i) => (i ? [R.p(i / 64, c64[i - 1]), R.p(i / 64, v)] : [R.p(0, 0)]));
  return titre('sum of the squares along W') + R.axes + Ch(esc, '#c8741a', 5) + Ch(t(c1024), bleu, 5) + Ch(t(c65536), vert, 6) + Lg(100, R.Y(0.012), 640, R.Y(0.012), gris, 6) +
    T(300, 135, '65,536 pieces: almost t', { c: vert, s: 32 }) + T(654, R.Y(0.94) + 8, '0.93', { c: bleu, a: 'start' }) + T(654, R.Y(0.82) + 14, '0.82', { c: '#c8741a', a: 'start' }) + T(654, R.Y(1) - 12, '1.00', { c: vert, a: 'start' }) +
    T(628, R.Y(0.24), '64 pieces', { c: '#c8741a', a: 'end', s: 32 }) + T(628, R.Y(0.34), '1,024 pieces', { c: bleu, a: 'end', s: 32 }) + T(628, R.Y(0.05), 'smooth function: 0', { c: gris, a: 'end', s: 30 }) + lot([[100, 535, '0'], [640, 535, '1'], [370, 535, 'time t']]);
})();

A['08-integrale'] = (() => {
  const W = python.brownien.W.slice(205, 241), n = W.length - 1, a = Math.min(...W), b = Math.max(...W), R = repere(0, 1, a - 0.12, b + 0.12, { x: 190, y: 110, l: 420, h: 320 });
  const [y0, y1] = [R.Y(W[0]), R.Y(W[n])];
  return titre('know the height before the kick', 40) + Lg(190, 110, 190, 480, clair, 4) + Lg(610, 110, 610, 480, clair, 4) + Ch(W.map((v, i) => R.p(i / n, v)), '#a9bfe0', 5) + Lg(190, y0, 640, y0, vert, 4, '6 10') +
    Fl(640, y0, 640, y1, rouge, 9) + Pt(190, y0, vert, 15) + Pt(610, y1, bleu, 11) + lot([[95, y0 - 14, 'height'], [95, y0 + 26, 'known']], { c: vert, s: 32 }) + lot([[715, (y0 + y1) / 2 - 8, 'kick'], [715, (y0 + y1) / 2 + 30, 'not yet']], { c: rouge, s: 32 }) +
    lot([[190, 520, 'start'], [610, 520, 'end of the step']]) + bas('the product is zero on average');
})();

A['09-stratonovich'] = (() => {
  const col = (x, c, f, t, l) => Bx(x, 90, 340, 410, f, c) + T(x + 170, 145, t, { c, s: 40 }) + lot([[x + 170, 215, l[0]], [x + 170, 405, l[2]], [x + 170, 445, l[3]]], { s: 31 }) + T(x + 170, 320, l[1], { c, s: 60 });
  return titre('∫ W dW: two definitions') + col(45, rouge, peche, 'Itô', ['height at the start', '−0.254', 'zero mean,', 'extra term']) + col(415, violet, lilas, 'Stratonovich', ['height in the middle', '0.246', 'ordinary rule,', 'mean not zero']) + bas('constant noise: same solution');
})();

A['10-formule'] = (() => {
  const l = [['dt', '0.01', 1], ['dW', 'about 0.1', 1], ['dW²', 'about 0.01', 1], ['dt · dW', 'about 0.001', 0], ['dt²', '0.0001', 0]];
  const y = (i) => 160 + i * 78;
  return titre('what to keep, for a step of 0.01?') + Bx(60, y(2) - 46, 680, 66, peche, rouge, 12) + lot(l.map(([a], i) => [100, y(i), a]), { a: 'start', s: 40 }) + lot(l.map(([, b], i) => [390, y(i), b]), { s: 36 }) +
    l.map(([, , k], i) => (k ? coche(560, y(i) - 12) : croix(560, y(i) - 12, 13, gris))).join('') + lot([0, 1, 2].map((i) => [600, y(i), 'keep']), { a: 'start', c: vert, s: 36 }) + lot([3, 4].map((i) => [600, y(i), 'drop']), { a: 'start', c: gris, s: 36 }) + bas('the extra term comes from dW²', rouge, 36);
})();

A['11-vent'] = (() => {
  const R = repere(0, 10, 0, 16, { x: 90, y: 90, l: 530, h: 400 }), c = (k, co, d) => Ch(suite(0, 10, 80, (t) => R.p(t, 15 * Math.exp(-k * t))), co, 7, d);
  return titre('same equation, two readings') + R.axes + c(0.08, violet) + c(0.1, bleu) + c(0.12, bleu, '4 14') + Pt(R.X(0), R.Y(15), encre) + T(74, R.Y(15) + 11, '15', { a: 'end' }) +
    T(632, R.Y(6.74), '6.74', { c: violet, a: 'start', s: 36 }) + T(632, R.Y(5.52) + 9, '5.52', { c: bleu, a: 'start', s: 36 }) + T(632, R.Y(4.52) + 20, '4.52', { c: bleu, a: 'start', s: 36 }) +
    T(110, 385, 'Stratonovich mean', { c: violet, a: 'start', s: 32 }) + T(110, 427, 'Itô mean', { c: bleu, a: 'start', s: 32 }) + T(110, 469, 'Itô median (dotted)', { c: bleu, a: 'start', s: 32 }) + lot([[90, 535, '0'], [620, 535, '10 h'], [355, 535, 'gap with the outside, °C']], { s: 30 }) + bas('here, the noise depends on the state');
})();

A['12-eventail'] = (() => {
  const R = repere(0, 40, 0, 3.4, { x: 90, y: 95, l: 640, h: 390 });
  return titre('the room forgets its shocks') + R.axes + Lg(90, R.Y(1.118), 730, R.Y(1.118), clair, 4) + Ch(suite(0, 40, 160, (t) => R.p(t, 0.5 * Math.sqrt(t))), rouge, 6, '14 12') + Ch(suite(0, 40, 160, (t) => R.p(t, et(t))), bleu, 8) +
    T(110, 185, 'no pull: endless', { c: rouge, a: 'start', s: 34 }) + T(560, R.Y(1.118) + 50, 'with the pull: 1.12 °C', { c: bleu, s: 34 }) + T(110, 125, 'standard deviation (°C)', { c: gris, a: 'start', s: 30 }) + lot([[90, 530, '0'], [410, 530, '20'], [720, 530, '40 h']]) + bas('kicks in = forgetting out');
})();

A['13-pas-a-pas'] = (() => {
  const R = repere(0, 1, 14.6, 15.7, { x: 120, y: 95, l: 560, h: 390 });
  return titre('one step of 1 hour') + R.axes + Lg(120, R.Y(15), 680, R.Y(15), clair, 4) + Fl(...R.p(0, 15), ...R.p(0.62, 15.5), vert, 10) + Fl(R.X(0.62), R.Y(15.5) + 4, R.X(0.62), R.Y(14.9), rouge, 10) + Pt(...R.p(0, 15), bleu, 15) + Pt(...R.p(0.62, 14.9), bleu, 15) +
    T(R.X(0.26), R.Y(15.4), 'pull: +0.5', { c: vert, s: 38 }) + T(R.X(0.66), R.Y(15.22), 'kick: −0.6', { c: rouge, a: 'start', s: 38 }) + T(R.X(0.67), R.Y(14.86), '14.9 °C', { c: bleu, a: 'start', s: 38 }) + T(105, R.Y(15) + 11, '15', { a: 'end' }) + T(R.X(0.62) + 24, R.Y(15.5), '15.5', { c: gris, a: 'start' }) + bas('then a new draw, and start again');
})();

A['14-programme'] = (() => {
  const R = repere(0, 105, 14, 23, { x: 90, y: 95, l: 640, h: 390 }), P = [[10, 18.21, 1.04], [25, 19.64, 1.1], [100, 19.98, 1.13]];
  return titre('5,000 rooms against the formula') + bande(R, 0, 105) + R.axes + Ch(suite(0, 105, 120, (t) => R.p(t, moy(t))), bleu, 6) +
    P.map(([t, m, e]) => Lg(R.X(t), R.Y(m - 1.96 * e), R.X(t), R.Y(m + 1.96 * e), encre, 5) + Lg(R.X(t) - 12, R.Y(m - 1.96 * e), R.X(t) + 12, R.Y(m - 1.96 * e), encre, 5) + Lg(R.X(t) - 12, R.Y(m + 1.96 * e), R.X(t) + 12, R.Y(m + 1.96 * e), encre, 5) + Pt(R.X(t), R.Y(m), encre, 12)).join('') +
    lot([[76, R.Y(15) + 11, '15'], [76, R.Y(20) + 11, '20']], { a: 'end' }) + gradX(R, 530, [[0], [10], [25], [100, '100 h']]) + T(R.X(62), R.Y(16.6), 'dots, bars: program', { s: 34 }) + T(R.X(62), R.Y(15.5), 'line, band: formula', { c: bleu, s: 34 }) + bas('bars and band: 95% of the paths');
})();

A['15-pas'] = (() => {
  const R = repere(0, 21, 0, 5, { x: 90, y: 95, l: 640, h: 390 }), f = (h) => 1.118 / Math.sqrt(1 - h / 20);
  return titre('a large step widens the fan') + R.axes + Lg(90, R.Y(1.118), 730, R.Y(1.118), vert, 5, '12 12') + Ch(suite(0, 18.98, 200, (h) => R.p(h, f(h))), bleu, 7) + Lg(R.X(20), 95, R.X(20), 485, rouge, 6) +
    [[5, 1.29], [10, 1.58]].map(([h, v]) => Pt(R.X(h), R.Y(f(h)), bleu, 12) + T(R.X(h), R.Y(f(h)) - 25, v, { c: bleu, s: 36 })).join('') + T(R.X(9), R.Y(0.45), 'true value: 1.12 °C', { c: vert, s: 34 }) + T(R.X(20) - 90, 190, 'runs away', { c: rouge, a: 'end', s: 34 }) + T(110, 130, 'standard deviation (°C)', { c: gris, a: 'start', s: 30 }) +
    gradX(R, 530, [[0], [5], [10], [20, '2τ = 20 h']]) + T(R.X(14.4), 530, 'step h', { c: gris });
})();

A['16-exact'] = (() => {
  const R = repere(0, 20, 0, 2.4, { x: 90, y: 95, l: 640, h: 390 }), e = (h) => 0.5 * Math.sqrt(5 * (1 - Math.exp(-h / 5)));
  return titre('old shocks fade') + R.axes + Ch(suite(0, 20, 160, (h) => R.p(h, 0.5 * Math.sqrt(h))), rouge, 6, '14 12') + Ch(suite(0, 20, 160, (h) => R.p(h, e(h))), bleu, 8) + Lg(R.X(5), 485, R.X(5), R.Y(1.118), clair, 4) + Pt(R.X(5), R.Y(1.118), rouge, 12) + Pt(R.X(5), R.Y(e(5)), bleu, 12) +
    T(R.X(5) - 14, R.Y(1.118) - 22, '1.12', { c: rouge, a: 'end', s: 36 }) + T(R.X(5) + 18, R.Y(e(5)) + 42, '0.89', { c: bleu, a: 'start', s: 36 }) + T(R.X(9.4), R.Y(1.95), 's · √h', { c: rouge, s: 40 }) + T(R.X(14.5), R.Y(0.85), 'exact kick', { c: bleu, s: 38 }) + T(110, 130, 'size of a kick (°C)', { c: gris, a: 'start', s: 30 }) + gradX(R, 530, [[0], [5, '5 h'], [20, '20 h']]) + bas('step h');
})();

A['17-milstein'] = (() => {
  const R = repere(-2.1, 2.1, -0.4, 1, { x: 80, y: 95, l: 640, h: 390 }), f = (w) => 0.3 * (w * w - 1);
  return titre('the Milstein correction') + Lg(80, R.Y(0), 720, R.Y(0), gris, 4) + Lg(R.X(0), 160, R.X(0), 485, clair, 4) + Ch(suite(-2.05, 2.05, 120, (w) => R.p(w, f(w))), bleu, 8) + Lg(R.X(1.5), R.Y(0), R.X(1.5), R.Y(0.375), rouge, 4, '6 10') + Pt(R.X(1.5), R.Y(0.375), rouge, 13) + Pt(R.X(0), R.Y(-0.3), bleu, 11) +
    T(R.X(1.5) - 24, R.Y(0.375) - 6, '0.375 °C', { c: rouge, a: 'end', s: 38 }) + T(R.X(0), R.Y(-0.3) + 48, '−0.3 °C', { c: bleu, s: 34 }) + T(400, 130, 'y = 15 °C, h = 1 h', { s: 34, c: gris }) + lot([[R.X(-1) + 24, R.Y(0) - 16, '−1'], [R.X(1) - 20, R.Y(0) - 16, '1'], [R.X(1.5), R.Y(0) + 42, '1.5']]) + T(650, 525, 'kick ΔW', { c: rouge }) + bas('zero on average', encre, 36);
})();

A['18-memes'] = (() => {
  const W = python.brownien.W.filter((_, i) => i % 16 === 0), R = repere(0, 16, Math.min(...W) - 0.1, Math.max(...W) + 0.1, { x: 70, y: 110, l: 660, h: 370 });
  const g = W.filter((_, i) => i % 4 === 0);
  return titre('one path, two steps') + g.map((_, i) => Lg(R.X(4 * i), 110, R.X(4 * i), 480, clair, 4)).join('') + Ch(W.map((v, i) => R.p(i, v)), bleu, 5) + W.map((v, i) => Pt(...R.p(i, v), bleu, 8)).join('') + Ch(g.map((v, i) => R.p(4 * i, v)), violet, 8) + g.map((v, i) => Pt(...R.p(4 * i, v), violet, 14)).join('') +
    T(80, 525, '16 small steps', { c: bleu, a: 'start', s: 36 }) + T(720, 525, '4 large steps', { c: violet, a: 'end', s: 36 }) + bas('add the kicks in groups of four');
})();

A['19-forte'] = (() => {
  const R = repereLog(0.02, 5, 0.004, 2.5, { z: { x: 110, y: 90, l: 520, h: 410 } }), h = (o) => 10 / o.n;
  const lig = (l, k, c) => Ch(l.map((o) => R.p(h(o), o[k])), c, 6) + l.map((o) => Pt(...R.p(h(o), o[k]), c, 9)).join('');
  const gr = [0.01, 0.1, 1].map((v) => Lg(110, R.Y(v), 630, R.Y(v), clair, 3)).join('') + [0.1, 1].map((v) => Lg(R.X(v), 90, R.X(v), 500, clair, 3)).join('');
  return titre('strong error (°C)') + gr + R.axes + lig(python.ordres, 'em', rouge) + lig(python.ordres, 'mil', bleu) + lig(python.additif, 'forte', vert) +
    lot([[96, R.Y(1) + 10, '1'], [96, R.Y(0.1) + 10, '0.1'], [96, R.Y(0.01) + 10, '0.01']], { a: 'end', s: 30 }) + lot([[R.X(0.1), 537, '0.1'], [R.X(1), 537, '1'], [R.X(4), 537, 'step (h)']], { s: 30 }) +
    lot([[135, 135, 'Euler–Maruyama'], [135, 172, 'slope → 1/2']], { c: rouge, a: 'start', s: 32 }) + lot([[122, 452, 'Milstein'], [122, 487, 'slope 1']], { c: bleu, a: 'start', s: 32 }) +
    lot([[640, R.Y(0.1) + 4, 'constant'], [640, R.Y(0.1) + 38, 'noise:'], [640, R.Y(0.1) + 72, 'slope 1']], { c: vert, a: 'start', s: 30 }) + bas('halve the step, watch the error', encre, 32);
})();

A['20-faible'] = (() => {
  const o = python.programme, R = repere(-0.13, 0.03, 0, 1, { x: 60, y: 100, l: 680, h: 360 });
  const barre = (y, m, e, c) => Lg(R.X(m - e), y, R.X(m + e), y, c, 8) + Lg(R.X(m - e), y - 16, R.X(m - e), y + 16, c, 6) + Lg(R.X(m + e), y - 16, R.X(m + e), y + 16, c, 6) + Pt(R.X(m), y, c, 13);
  return titre('finding an error of −0.043 °C') + Lg(60, 460, 740, 460, gris, 4) + Lg(R.X(0), 110, R.X(0), 460, encre, 4) + Lg(R.X(o.faible), 110, R.X(o.faible), 460, violet, 5, '10 10') + barre(240, o.seul, o.seul_marge, rouge) + barre(385, o.couple, o.couple_marge, vert) +
    T(70, 195, 'mean alone', { c: rouge, a: 'start', s: 34 }) + T(70, 340, 'same W, subtracted', { c: vert, a: 'start', s: 34 }) + T(R.X(o.faible) + 14, 140, 'true', { c: violet, s: 34, a: 'start' }) + gradX(R, 505, [[-0.1, '−0.1'], [-0.05, '−0.05'], [0, '0']]) + bas('same 20,000 paths, bars: 95%');
})();

A['21-niveaux'] = (() => {
  const N = [176170, 14284, 6215, 3088, 1507, 718], m = ['5.154', '0.181', '0.086', '0.048', '0.024', '0.009'], y = (i) => 172 + i * 62, L = (v) => ((Math.log10(v) - 2) / 3.3) * 250;
  return titre('many cheap draws, few expensive ones', 38) + lot([[110, 118, 'steps'], [385, 118, 'draws (log scale)'], [690, 118, 'adds (°C)']], { c: gris, s: 32 }) + N.map((v, i) => Bx(200, y(i) - 32, L(v), 42, i ? lilas : ciel, i ? violet : bleu, 6)).join('') +
    lot(N.map((_, i) => [110, y(i), 8 * 2 ** i]), { s: 34 }) + lot(N.map((v, i) => [200 + L(v) + 14, y(i), v.toLocaleString('en')]), { a: 'start', s: 32, c: violet }) + lot(m.map((v, i) => [690, y(i), i ? `+ ${v}` : v]), { s: 34 }) + Lg(620, 505, 760, 505, encre, 4) + bas('sum: 5.50 °C, exact: 5.52 °C', encre, 36);
})();

A['22-cout'] = (() => {
  const a = python.couts[1], b = python.couts[3], y0 = 465, H = (v) => ((Math.log10(v / 1e6) + 0.5) / 4.7) * 330;
  const grp = (x, k) => [['direct', gris, clair], ['niveaux', violet, lilas], ['extrapole', vert, menthe]].map(([n, c, f], i) => Bx(x + i * 105, y0 - H(k[n]), 88, H(k[n]), f, c, 6)).join('');
  const val = (x, l, k) => [['direct'], ['niveaux'], ['extrapole']].map(([n], i) => [x + i * 105 + 44, y0 - H(k[n]) - 14, l[i]]);
  return titre('millions of calculation steps') + grp(65, a) + grp(430, b) + Lg(45, y0, 755, y0, gris, 4) + lot([...val(65, ['13.5', '1.9', '1.2'], a), ...val(430, ['13,400', '322', '365'], b)], { s: 34 }) +
    lot([[214, 505, 'error 0.02 °C'], [580, 505, 'error 0.002 °C']], { s: 34 }) + T(60, 120, 'grey: one step size', { c: gris, a: 'start', s: 32 }) + T(60, 160, 'purple: levels', { c: violet, a: 'start', s: 32 }) + T(60, 200, 'green: extrapolation', { c: vert, a: 'start', s: 32 }) + bas('log scale; almost a tie at 0.002 °C', encre, 32);
})();

A['23-fokker-planck'] = (() => {
  const R = repere(13, 24, 0, 0.92, { x: 60, y: 90, l: 680, h: 390 }), l = [[1, '#8fb0de'], [5, '#4d7fc4'], [50, bleu]];
  return titre('the bell slides and widens') + l.map(([t, c]) => Ch(suite(13, 24, 240, (u) => R.p(u, gauss(u, moy(t), et(t)))), c, 7)).join('') + Lg(60, 480, 740, 480, gris, 4) +
    T(R.X(16.15), R.Y(0.72), '1 h', { c: '#5c86c0', a: 'start', s: 36 }) + T(R.X(17.75), R.Y(0.4), '5 h', { c: '#4d7fc4', a: 'start', s: 36 }) + T(R.X(21.2), R.Y(0.27), '50 h', { c: bleu, a: 'start', s: 36 }) + Fl(R.X(17.2), 122, R.X(20), 122, vert, 9) + T(R.X(20) + 14, 133, 'drift: to 20', { c: vert, a: 'start', s: 34 }) +
    doubleFleche(R.X(18.4), R.X(21.6), 455, rouge) + T(R.X(22.9), 250, 'noise: widens', { c: rouge, s: 34, a: 'end' }) + gradX(R, 525, [[15], [20], [23, 'u (°C)']]) + bas('no draw is needed');
})();

A['24-histogramme'] = (() => {
  const { comptes, m, e } = python.densite, R = repere(14, 22.5, 0, 0.44, { x: 60, y: 100, l: 680, h: 380 }), d = comptes.map((c) => c / 5000 / 0.5);
  return titre('5,000 rooms, one equation') + d.map((v, i) => { const a = 14 + i * 0.5, z = a >= 17 && a < 19; return Bx(R.X(a), R.Y(v), R.X(0.5) - R.X(0), 480 - R.Y(v), z ? '#b9d3f5' : ciel, '#fff', 0); }).join('') + Lg(60, 480, 740, 480, gris, 4) + Ch(suite(14, 22.5, 200, (u) => R.p(u, gauss(u, m, e))), rouge, 6) +
    [17, 19].map((v) => Lg(R.X(v), 480, R.X(v), 268, violet, 4, '8 10')).join('') + lot([[70, 150, 'from 17 to 19 °C'], [70, 200, 'counted: 66.0%'], [70, 245, 'bell: 65.8%']], { a: 'start', s: 32, c: violet }) + T(R.X(20.1), 215, 'Fokker–Planck', { c: rouge, a: 'start', s: 34 }) + gradX(R, 525, [[15], [17], [19], [21], [22.1, '°C']]) + bas('after 10 hours');
})();

A['25-langevin'] = (() => {
  const V = (x) => 2 * (x * x - 1) ** 2, z = suite(-2, 2, 800, (x) => Math.exp(-V(x))).reduce((s, v) => s + v, 0) * 0.005, h = python.langevin.deux[0].comptes;
  const H = repere(-2, 2, 0, 4.4, { x: 100, y: 95, l: 600, h: 175 }), B = repere(-2, 2, 0, 0.72, { x: 100, y: 300, l: 600, h: 190 });
  return titre('a valley becomes a distribution') + Ch(suite(-1.55, 1.55, 160, (x) => H.p(x, V(x))), encre, 7) + Pt(H.X(0.8), H.Y(V(0.8)) - 18, rouge, 15) + Lg(100, 270, 700, 270, clair, 4) + T(H.X(0), H.Y(2) - 22, 'V', { s: 40 }) +
    h.map((c, i) => Bx(B.X(-2 + i * 0.2), B.Y(c / 10000 / 0.2), 30, 490 - B.Y(c / 10000 / 0.2), ciel, '#fff', 0)).join('') + Lg(100, 490, 700, 490, gris, 4) + Ch(suite(-2, 2, 200, (x) => B.p(x, Math.exp(-V(x)) / z)), rouge, 6) +
    T(B.X(0), 345, 'e^(−V)', { c: rouge, s: 36 }) + gradX(B, 530, [[-1, '−1'], [0], [1]]) + bas('10,000 marbles, step 0.01');
})();

A['26-biais'] = (() => {
  const R = repere(-4, 4, 0, 0.44, { x: 60, y: 95, l: 680, h: 390 }), c = (v, k, d) => Ch(suite(-4, 4, 200, (x) => R.p(x, gauss(x, 0, Math.sqrt(v)))), k, 7, d);
  return titre('the same target, three bells') + c(1, vert) + c(4 / 3, bleu, '14 12') + c(2, rouge) + Lg(60, 485, 740, 485, gris, 4) + lot([[500, 140, 'target:'], [500, 176, 'variance 1']], { c: vert, a: 'start', s: 32 }) + lot([[535, 246, 'h = 0.5:'], [535, 282, 'variance 1.33']], { c: bleu, a: 'start', s: 32 }) +
    lot([[70, 340, 'h = 1:'], [70, 376, 'variance 2']], { c: rouge, a: 'start', s: 32 }) + gradX(R, 530, [[-2, '−2'], [0], [2]]) + bas('waiting longer does not help');
})();

A['27-meteo'] = (() => {
  const y0 = 440, k = 42, b = (x, v, c, f) => Bx(x, y0 - v * k, 110, v * k, f, c, 6);
  return titre('standard deviation of the room (°C)', 38) + b(90, 1.107, rouge, peche) + b(220, 1.055, vert, menthe) + b(470, 7.668, rouge, peche) + b(600, 3.184, vert, menthe) + Lg(60, y0, 750, y0, gris, 4) + Lg(60, y0 - 3.5 * k, 750, y0 - 3.5 * k, violet, 4, '12 12') +
    lot([[145, y0 - 1.107 * k - 14, '1.11'], [275, y0 - 1.055 * k - 14, '1.06'], [525, y0 - 7.668 * k - 12, '7.67']], { s: 36 }) + T(655, y0 - 60, '3.18', { s: 36 }) + T(70, y0 - 3.5 * k - 16, 'outside: 3.5', { c: violet, a: 'start', s: 32 }) +
    lot([[210, 488, 'memory: 1 h'], [590, 488, 'memory: 48 h']], { s: 34 }) + T(70, 125, 'red: white noise', { c: rouge, a: 'start', s: 32 }) + T(70, 168, 'green: with memory', { c: vert, a: 'start', s: 32 }) + bas('compare the memory with τ = 10 h');
})();

A['28-reponse'] = (() => {
  const R = repere(0, 100, 13.6, 23, { x: 100, y: 95, l: 480, h: 290 }), l = trajectoires(0.5, 0.5, 100);
  return titre('the answer') + bande(R, 0, 100) + R.axes + [0, 1].map((m) => Ch(l.map((f, i) => R.p(i * 2, f[m])), ['#5b79a8', '#8a5fb0'][m], 3)).join('') + Ch(suite(0, 100, 100, (t) => R.p(t, moy(t))), encre, 6) + T(86, R.Y(15) + 11, '15', { a: 'end' }) +
    lot([[592, R.Y(22.19) + 14, '22.2 °C'], [592, R.Y(20) + 11, '20'], [592, R.Y(17.81) + 8, '17.8']], { a: 'start', c: bleu, s: 34 }) + T(R.X(60), R.Y(14.6), '95% at each instant', { c: bleu, s: 32 }) + lot([[100, 425, '0'], [580, 425, '100 h']], { s: 30 }) +
    boite(40, 445, 220, 75, '1  slope', vert, menthe, 34) + boite(280, 445, 220, 75, '2  kick s·√h', rouge, peche, 32) + boite(520, 445, 240, 75, '3  repeat', violet, lilas, 34) + bas('if shocks are short compared with 10 h', encre, 34);
})();

export default A;
