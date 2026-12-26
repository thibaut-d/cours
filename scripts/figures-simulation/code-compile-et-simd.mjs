import { r, encre, bleu, ciel, gris, clair, vert, rouge, violet, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, Code, repere, repereLog, suite, croix, coche } from './outils.mjs';
import { CALCUL, TRANSPORT, parNoeud } from '../../src/lib/simulateurs/lecons/code-compile-et-simd.ts';

// Couleurs : Python en rouge, NumPy en violet, code compilé en vert, mémoire et transport en bleu.
// Les durées en ms sont des mesures notées (décembre 2026), pas des calculs du script.
const A = {};
const S = { a: 'start' }, G = { a: 'end' }, orange = '#8a5200', sable = '#ffeec7';
const titre = (t, s = 44) => T(400, 60, t, { s });
const case_ = (x, y, l, h, f = '#fff', b = gris) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="5" fill="${f}" stroke="${b}" stroke-width="3"/>`;
const net = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
/** Plusieurs textes de même style, comptés comme un seul. */
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
const mono = (cases, { c = encre, s = 32, a = 'start' } = {}) =>
  `<text font-family="Consolas, Menlo, monospace" font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}" xml:space="preserve">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
const barre = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 6);
const rayures = (x, y, l, h, c = rouge) => case_(x, y, l, h, peche, c) + Array.from({ length: Math.floor(l / 22) - 1 }, (_, i) => Lg(x + 12 + i * 22, y + h - 8, x + 28 + i * 22, y + 8, c, 3)).join('');

{ // 43 instructions
  const g = [[7, vert, menthe], [4, violet, lilas], [12, bleu, ciel], [20, gris, '#eef2f8']].flatMap(([n, c, f]) => Array(n).fill([c, f]));
  A['01-instructions'] = titre('one node, 43 instructions') + g.map(([c, f], i) => case_(48 + (i % 11) * 64, 105 + Math.floor(i / 11) * 58, 56, 48, f, c)).join('') +
    [[375, vert, menthe], [430, violet, lilas], [485, bleu, ciel], [540, gris, '#eef2f8']].map(([y, c, f]) => case_(130, y, 40, 36, f, c)).join('') +
    rangees([[190, 405, '7: the calculation', vert], [190, 460, '4: the indices', violet], [190, 515, '12: reads from a list', bleu], [190, 570, '20: moving values around', gris]], { a: 'start', s: 38 });
}
{ // boîtes
  const x = (i) => 60 + i * 250;
  A['02-objet'] = titre('a box around each number') + T(40, 125, 'Python list: addresses', { ...S, c: rouge, s: 36 }) + [0, 1, 2].map((i) => case_(260 + i * 90, 145, 84, 56, '#fff', rouge) + Pt(302 + i * 90, 173, rouge, 8) + Fl(302 + i * 90, 180, x(i) + 90, 245, rouge, 5)).join('') +
    [0, 1, 2].map((i) => Bx(x(i), 250, 180, 125, peche, rouge, 10)).join('') + rangees([0, 1, 2].map((i) => [x(i) + 90, 292, 'type, count']), { c: gris, s: 28 }) + rangees([0, 1, 2].map((i) => [x(i) + 90, 350, '20.0']), { s: 34 }) + T(760, 415, '24 bytes each', { ...G, c: rouge, s: 32 }) +
    T(40, 465, 'NumPy array: numbers', { ...S, c: violet, s: 36 }) + Array.from({ length: 6 }, (_, i) => case_(40 + i * 88, 485, 86, 62, lilas, violet)).join('') + rangees(Array.from({ length: 6 }, (_, i) => [83 + i * 88, 527, '20.0']), { s: 32 }) + T(585, 527, '8 bytes each', { ...S, c: violet, s: 32 });
}
A['03-type'] = titre('what does a + b mean?') + Bx(30, 100, 390, 400, peche, rouge) + Bx(460, 100, 310, 400, menthe, vert) + rangees([[225, 150, 'Python, each time', rouge], [615, 150, 'compiled', vert]], { s: 36 }) +
  [0, 1, 2, 3].map((i) => Bx(75, 175 + i * 80, 300, 60, '#fff', i === 2 ? vert : rouge, 10)).join('') + rangees(['which types?', 'choose', 'add', 'put in a box'].map((t, i) => [225, 217 + i * 80, t, i === 2 ? vert : encre]), { s: 34 }) +
  Bx(505, 335, 220, 60, '#fff', vert, 10) + T(615, 377, 'add', { c: vert, s: 34 }) + T(400, 560, 'types known before the run', { c: vert, s: 38 });
{ // durées NumPy
  const v = [['Python loops, lists', 400, rouge, peche], ['NumPy, one line', 60, violet, lilas], ['NumPy, arrays reused', 30, violet, lilas], ['NumPy, in strips', 10, violet, lilas]], w = (x) => 250 * Math.log10(x);
  A['04-numpy'] = titre('one step, a million nodes') + v.map(([, x, c, f], i) => barre(35, 149 + i * 102, w(x), 42, c, f)).join('') + v.map(([n, x, c], i) => T(35, 134 + i * 102, `${n}: ${x} ms`, { ...S, c, s: 36 })).join('') +
    Lg(35, 533, 35 + w(1000), 533, gris, 3) + [1, 10, 100, 1000].map((x) => Lg(35 + w(x), 525, 35 + w(x), 541, gris, 4)).join('') + T(400, 582, 'log scale: ten times longer, one more notch', { s: 30 });
}
{ // dépendance
  const x = (i) => 150 + i * 165;
  A['05-dependance'] = titre('who waits for whom?') + T(40, 125, 'heat step: all nodes at once', { ...S, c: vert, s: 38 }) + [0, 1, 2, 3].map((i) => Pt(x(i), 175, bleu, 20) + Pt(x(i), 290, vert, 20)).join('') +
    [1, 2].map((i) => [-1, 0, 1].map((d) => Fl(x(i + d) - d * 16, 197, x(i) + d * 14, 266, bleu, 4)).join('')).join('') + rangees([[95, 187, 'old', bleu], [95, 302, 'new', vert]], { a: 'end', s: 32 }) +
    T(40, 395, 'Gauss-Seidel: one after another', { ...S, c: rouge, s: 38 }) + [0, 1, 2, 3].map((i) => Pt(x(i), 465, rouge, 30) + (i ? Fl(x(i - 1) + 38, 465, x(i) - 34, 465, rouge) : '')).join('') + rangees([0, 1, 2, 3].map((i) => [x(i), 477, String(i)]), { c: '#fff', s: 34 }) + T(400, 560, 'each new value is used at once', { s: 34 });
}
A['06-jit'] = titre('translate at the first call') + Bx(30, 130, 210, 130, peche, rouge) + mono([[135, 185, '@njit'], [135, 230, 'def pas']], { a: 'middle', s: 36 }) + Fl(248, 195, 292, 195, gris) + Bx(300, 130, 200, 130, ciel, bleu) + rangees([[400, 185, 'types:'], [400, 230, 'float64']], { c: bleu, s: 36 }) + Fl(508, 195, 552, 195, gris) +
  Bx(560, 130, 210, 130, menthe, vert) + rangees([[665, 185, 'processor'], [665, 230, 'code, kept']], { c: vert, s: 36 }) + T(400, 325, 'first call: the whole chain', { c: gris, s: 38 }) + Bx(30, 410, 330, 100, '#fff', vert) + T(195, 472, 'next calls', { c: vert, s: 40 }) + Ch([[368, 460], [665, 460], [665, 290]], vert, 8) + Fl(665, 330, 665, 270, vert, 8) + T(515, 520, 'straight there', { c: vert, s: 34 });
{ // premier appel
  const u = 72;
  A['07-premier-appel'] = titre('the first call pays') + T(40, 135, 'first call: 1 to 9 s', { ...S, c: rouge, s: 40 }) + barre(40, 155, 9 * u, 85, peche, peche) + barre(40, 155, u, 85, rouge, peche) + `<rect x="${40 + u}" y="155" width="${8 * u}" height="85" fill="none" stroke="${rouge}" stroke-width="4" stroke-dasharray="12 10"/>` + T(745, 135, 'compile, then compute', { ...G, s: 32 }) +
    T(40, 310, 'another function: 0.1 to 0.5 s', { ...S, c: orange, s: 40 }) + barre(40, 330, 0.5 * u, 70, orange, sable) + T(40, 475, 'next call: 0.004 s', { ...S, c: vert, s: 40 }) + Lg(42, 498, 42, 552, vert, 4) + T(75, 537, 'too thin to see', { ...S, c: gris, s: 32 });
}
A['08-types-figes'] = titre('one version per type') + [110, 235, 380].map((y, i) => Bx(30, y, 330, 95, i < 2 ? ciel : lilas, i < 2 ? bleu : violet)).join('') + rangees([[195, 150, 'float64', bleu], [195, 190, '5 × 6'], [195, 275, 'float64', bleu], [195, 315, '1000 × 1000'], [195, 420, 'float32', violet], [195, 460, '5 × 6']], { s: 34 }) +
  Fl(370, 157, 500, 200, bleu) + Fl(370, 282, 500, 240, bleu) + Fl(370, 427, 500, 427, violet) + Bx(510, 165, 260, 110, menthe, vert) + Bx(510, 372, 260, 110, menthe, vert) + rangees([[640, 233, 'version 1'], [640, 440, 'version 2']], { c: vert, s: 40 }) + T(400, 560, 'new type, new translation', { s: 40 });
A['09-accepte'] = titre('what njit accepts') + Bx(30, 105, 355, 400, menthe, vert) + Bx(415, 105, 355, 400, peche, rouge) + [190, 305, 420].map((y) => coche(75, y) + croix(458, y, 13)).join('') +
  rangees([[108, 202, 'numbers'], [108, 317, 'NumPy arrays'], [108, 432, 'for, if']], { a: 'start', s: 38, c: vert }) + rangees([[490, 202, 'mixed list'], [490, 317, 'two result types'], [490, 432, 'pandas table']], { a: 'start', s: 34, c: rouge }) + T(400, 565, 'refused before it runs', { s: 38 });
A['10-bornes'] = titre('same text, other safety') + Array.from({ length: 5 }, (_, i) => case_(60 + i * 85, 110, 82, 80, ciel, bleu)).join('') + rayures(488, 110, 252, 80) + rangees([0, 1, 2, 3, 4].map((i) => [101 + i * 85, 163, String(i)]), { c: bleu, s: 36 }) + Bx(610, 120, 116, 60, '#fff', rouge, 8) + Code(668, 162, 'T[7]', { a: 'middle', c: rouge, s: 34 }) +
  [[235, menthe, vert], [345, peche, rouge], [455, menthe, vert]].map(([y, f, c]) => Bx(40, y, 720, 92, f, c, 10)).join('') + rangees([[65, 293, 'Python']], { a: 'start', s: 34 }) + mono([[65, 403, '@njit'], [65, 513, 'boundscheck=True']], { s: 34 }) + Code(735, 293, 'IndexError', { a: 'end', c: vert, s: 34 }) + Code(735, 513, 'IndexError', { a: 'end', c: vert, s: 34 }) + T(735, 403, 'nothing is promised', { ...G, c: rouge, s: 34 });
{ // seuil
  const R = repere(0, 1500, 0, 16, { x: 110, y: 110, l: 640, h: 360 }), c = 3 / 0.006;
  A['11-rentable'] = titre('when does compiling pay?') + R.axes + Lg(R.X(c), R.Y(c / 100), R.X(c), R.Y(0), gris, 4, '8 10') + Ch([R.p(0, 0), R.p(1500, 15)], violet, 7) + Ch([R.p(0, 3), R.p(1500, 9)], vert, 7) + Pt(R.X(c), R.Y(c / 100), encre, 11) +
    T(610, 150, 'NumPy, strips', { ...G, c: violet, s: 34 }) + T(745, 345, 'Numba', { ...G, c: vert, s: 34 }) + rangees([[95, R.Y(0) + 10, '0'], [95, R.Y(3) + 10, '3 s'], [95, R.Y(15) + 10, '15 s']], { a: 'end', s: 32 }) + T(R.X(c), 515, '500', { s: 38 }) + T(112, 515, '0', { s: 32, c: gris }) + T(720, 515, '1,500', { s: 32, c: gris }) + T(430, 570, 'number of steps', { s: 36 });
}
{ // simd
  const p = 100, l = (y, v, f, c) => v.map((_, i) => case_(250 + i * p, y, p, 76, f, c)).join(''), t = (y, v, c) => v.map((x, i) => [300 + i * p, y + 52, x, c]);
  const a = ['20', '19', '12', '5'], b = ['1', '2', '3', '4'], s = ['21', '21', '15', '9'];
  A['12-simd'] = titre('one instruction, four additions') + l(110, a, ciel, bleu) + l(230, b, ciel, bleu) + l(400, s, menthe, vert) + rangees([...t(110, a, bleu), ...t(230, b, bleu), ...t(400, s, vert)], { s: 42 }) + T(180, 285, '+', { s: 60 }) + [0, 1, 2, 3].map((i) => Fl(300 + i * p, 315, 300 + i * p, 390, vert, 6)).join('') + T(450, 550, 'four lanes', { s: 44 });
}
{ // largeur
  const l = (y, n, nom, d) => T(40, y, nom, { ...S, s: 36, c: d[2] }) + T(760, y, d[0], { ...G, s: 34 }) + Array.from({ length: n }, (_, i) => case_(40 + i * 90, y + 18, 86, 62, d[1], d[2])).join('');
  A['13-largeur'] = titre('how many lanes?') + l(135, 2, 'SSE2, 128 bits', ['2 doubles, or 4 float32', ciel, bleu]) + l(280, 4, 'AVX2, 256 bits', ['4 doubles, or 8 float32', menthe, vert]) + l(425, 8, 'AVX-512, 512 bits', ['8 doubles, or 16 float32', lilas, violet]) + T(400, 565, 'one cell: one double, 64 bits', { s: 36, c: gris });
}
{ // rapport
  const l = (y, ok) => Bx(35, y, 730, 88, ok ? menthe : peche, ok ? vert : rouge, 10) + (ok ? coche(80, y + 44) : croix(80, y + 44, 14));
  A['14-rapport'] = titre('ask the compiler') + l(105, true) + l(208, true) + l(311, true) + l(445, false) + rangees([[115, 161, 'step, basic processor'], [115, 264, 'step, AVX2'], [115, 367, 'step, AVX-512'], [115, 501, 'sum']], { a: 'start', s: 36 }) + rangees([[745, 161, 'width 2', vert], [745, 264, 'width 4', vert], [745, 367, 'width 8', vert], [745, 501, 'not vectorised', rouge]], { a: 'end', s: 38 }) + T(400, 580, 'for a sum, order matters', { s: 36, c: rouge });
}
A['15-gain'] = titre('eight lanes, eight times faster?', 42) + Bx(30, 130, 220, 290, ciel, bleu) + T(140, 180, 'memory', { c: bleu, s: 38 }) + Array.from({ length: 12 }, (_, i) => case_(55 + (i % 3) * 58, 205 + Math.floor(i / 3) * 48, 52, 42, '#fff', bleu)).join('') + Fl(260, 275, 400, 275, bleu, 12) + T(330, 240, 'transport', { c: bleu, s: 30 }) +
  Bx(410, 130, 360, 290, menthe, vert) + T(590, 180, 'processor', { c: vert, s: 38 }) + Array.from({ length: 8 }, (_, i) => case_(432 + i * 40, 235, 38, 80, '#fff', vert)).join('') + T(590, 375, 'compute: 8 lanes', { c: vert, s: 36 }) + T(400, 540, '?', { s: 90, c: rouge });
{ // transport et calcul : petite plaque seulement, la mosaïque du chapitre se voit avant l’essai du simulateur
  const u = 330, x0 = 40, v = [['1 lane', 0, 1], ['2 lanes', 0, 2], ['4 lanes', 0, 4], ['8 lanes', 0, 8]];
  A['16-memoire'] = titre('small plate: time for one node', 42) + v.map(([, p, w], i) => { const y = 128 + i * 104, t = TRANSPORT[p] * u; return barre(x0, y + 14, t, 46, bleu, ciel) + `<rect x="${r(x0 + t)}" y="${y + 14}" width="${r((CALCUL / w) * u)}" height="46" fill="${vert}"/>`; }).join('') +
    v.map(([n, p, w], i) => T(x0, 128 + i * 104, n, { ...S, s: 34 }) + T(x0 + parNoeud(2, p, w) * u + 16, 128 + i * 104 + 49, `${parNoeud(2, p, w).toFixed(2)} ns`, { ...S, s: 34 })).join('') + case_(120, 543, 38, 32, ciel, bleu) + case_(430, 543, 38, 32, vert, vert) + rangees([[170, 571, 'transport', bleu], [480, 571, 'calculation', vert]], { a: 'start', s: 34 });
}
{ // somme par voies
  const R = repere(0.5, 4.5, 12.482, 12.504, { x: 60, y: 100, l: 690, h: 390 }), v = [[1, 12.485], [2, 12.493], [4, 12.501], [8, 12.5]];
  A['17-somme'] = titre('another order, other roundings') + R.axes + Lg(R.X(0.5), R.Y(12.5), R.X(4.5), R.Y(12.5), gris, 5, '14 12') + v.map(([, y], i) => Pt(R.X(i + 1), R.Y(y), i === 0 ? bleu : vert, 14)).join('') + T(80, R.Y(12.5) - 18, 'true mean: 12.500 °C', { ...S, c: gris, s: 34 }) +
    [[1, 12.485, -28, '12.485', bleu], [2, 12.493, 52, '12.493', vert], [3, 12.501, -24, '12.501', vert], [4, 12.5, 52, '12.500', vert]].map(([i, y, d, t, c]) => T(R.X(i), R.Y(y) + d, t, { c, s: 36 })).join('') + rangees(v.map(([w], i) => [R.X(i + 1), 535, String(w)]), { s: 36 }) + T(405, 580, 'number of lanes, in float32', { s: 34 });
}
A['18-extern-c'] = titre('a name Python can find') + T(40, 140, 'plain C++', { ...S, c: rouge, s: 38 }) + Bx(40, 165, 720, 110, peche, rouge) + mono([[70, 235, 'pas'], [255, 235, '_Z3pasPKdPdxxd', rouge]], { s: 42 }) + Fl(165, 221, 238, 221, rouge) + T(760, 320, 'a decorated name', { ...G, c: rouge, s: 34 }) +
  Code(40, 400, 'extern "C"', { c: vert, s: 38 }) + Bx(40, 425, 720, 110, menthe, vert) + mono([[70, 495, 'pas'], [255, 495, 'pas', vert]], { s: 42 }) + Fl(165, 481, 238, 481, vert) + T(760, 580, 'the same name', { ...G, c: vert, s: 34 });
A['19-ctypes'] = titre('from Python to the kernel') + Bx(40, 105, 270, 90, ciel, bleu) + Bx(490, 105, 270, 90, menthe, vert) + mono([[175, 162, 'noyau.cpp', bleu], [625, 162, 'noyau.dll', vert]], { a: 'middle', s: 38 }) + Fl(320, 150, 480, 150, gris) + T(400, 130, 'compile', { s: 32, c: gris }) + Fl(625, 205, 625, 265, vert) +
  Bx(40, 275, 720, 235, '#f1f5fb', clair) + mono([[65, 330, 'lib = CDLL("noyau.dll")'], [65, 380, 'lib.pas.restype = None'], [65, 430, 'lib.pas.argtypes = […]'], [65, 480, 'lib.pas(T, N, m, n, 0.24)', vert]], { s: 34 }) + T(400, 565, 'open, describe, call', { s: 40 });
{ // types
  const v = [['const double* T', 'float64, 2D, contiguous'], ['double* N', 'float64, 2D, contiguous'], ['int64_t m, n', 'c_int64'], ['double r', 'c_double']], y = (i) => 150 + i * 92;
  A['20-types'] = titre('the same list, twice') + rangees([[175, 120, 'C++', bleu], [585, 120, 'ctypes', violet]], { s: 38 }) + v.map((_, i) => Bx(20, y(i), 310, 72, ciel, bleu, 8) + Bx(400, y(i), 380, 72, lilas, violet, 8) + Lg(340, y(i) + 36, 390, y(i) + 36, gris, 6)).join('') + mono(v.map(([a], i) => [175, y(i) + 47, a]), { a: 'middle', s: 32 }) + rangees(v.map(([, b], i) => [590, y(i) + 47, b]), { s: 31 }) + T(400, 570, 'nobody compares the two lists', { c: rouge, s: 40 });
}
{ // partage
  const v = ['5', '20', '20', '20'], x = (i) => 200 + i * 100;
  A['21-partage'] = titre('one memory, two languages') + Bx(40, 110, 280, 110, lilas, violet) + Bx(480, 110, 280, 110, ciel, bleu) + T(180, 155, 'Python', { c: violet, s: 36 }) + mono([[180, 202, 'T'], [620, 202, 'double* p']], { a: 'middle', s: 36 }) + T(620, 155, 'C++', { c: bleu, s: 36 }) + v.map((_, i) => case_(x(i), 340, 98, 100, i ? menthe : sable, i ? vert : orange)).join('') + rangees(v.map((t, i) => [x(i) + 49, 405, t]), { s: 44 }) +
    Fl(180, 230, 230, 330, violet, 8) + Ch([[620, 230], [620, 280], [265, 280]], bleu, 8) + Fl(265, 282, 265, 330, bleu, 8) + T(400, 545, 'nothing is copied', { s: 44 });
}
{ // contigu
  const x = (i) => 40 + i * 82;
  A['22-contigu'] = titre('the kernel assumes no gaps') + Code(40, 145, 'T', { s: 40, c: vert }) + Array.from({ length: 8 }, (_, i) => case_(x(i), 165, 78, 78, menthe, vert)).join('') + coche(735, 204) + Code(40, 325, 'T[:, ::2]', { s: 40, c: rouge }) + Array.from({ length: 8 }, (_, i) => (i % 2 ? `<rect x="${x(i)}" y="345" width="78" height="78" rx="5" fill="#fff" stroke="#b9c6d8" stroke-width="3" stroke-dasharray="8 8"/>` : case_(x(i), 345, 78, 78, peche, rouge))).join('') + croix(735, 384) +
    rangees(Array.from({ length: 8 }, (_, i) => [x(i) + 39, 217, String(i)]), { s: 36 }) + rangees([0, 2, 4, 6].map((i) => [x(i) + 39, 397, String(i)]), { s: 36 }) + mono([[400, 505, 'ndpointer: refused'], [400, 560, 'TypeError', rouge]], { a: 'middle', s: 42 });
}
A['23-choisir'] = titre('similar speed, other work') + Bx(25, 105, 365, 420, menthe, vert) + Bx(410, 105, 365, 420, ciel, bleu) + rangees([[207, 165, 'Numba', vert], [592, 165, 'C++', bleu]], { s: 46 }) + rangees([[207, 245, 'one file'], [207, 330, 'types read'], [207, 370, 'at the first call'], [207, 455, 'wait at each start'], [592, 245, 'two languages'], [592, 330, 'types written'], [592, 370, 'twice'], [592, 455, 'build for'], [592, 495, 'each system']], { s: 36 });
A['24-memes-bits'] = titre('same operations, same bits') + ['Python', 'NumPy', 'Numba', 'C++'].map((_, i) => Bx(35 + i * 185, 110, 170, 85, [peche, lilas, menthe, ciel][i], [rouge, violet, vert, bleu][i]) + Fl(120 + i * 185, 203, 280 + i * 78, 268, gris, 5)).join('') + rangees(['Python', 'NumPy', 'Numba', 'C++'].map((t, i) => [120 + i * 185, 165, t]), { s: 38 }) +
  Bx(200, 275, 400, 105, menthe, vert) + T(400, 344, 'gap: 0', { c: vert, s: 50 }) + Bx(60, 430, 680, 125, sable, orange) + rangees([[400, 480, 'formula rearranged'], [400, 532, 'gap below 10⁻¹² °C']], { c: orange, s: 38 });
{ // tolérance
  const R = repereLog(1e-16, 1e2, 0, 1, { ly: false, z: { x: 50, y: 200, l: 700, h: 170 } }), t = 3 * 360 * 100 * 2 ** -52;
  A['25-tolerance'] = titre('how far can rounding go?') + `<rect x="50" y="200" width="${r(R.X(t) - 50)}" height="170" fill="${menthe}"/><rect x="${r(R.X(t))}" y="200" width="${r(750 - R.X(t))}" height="170" fill="${peche}"/>` + Lg(50, 370, 750, 370, gris, 5) + Lg(R.X(t), 175, R.X(t), 390, encre, 6) + Lg(R.X(1e-2), 230, R.X(1e-2), 390, bleu, 6, '12 10') +
    T(R.X(t), 155, '2.4 × 10⁻¹¹ °C', { s: 40 }) + rangees([[139, 275, 'just'], [139, 315, 'rounding']], { c: vert, s: 36 }) + T(430, 300, 'another cause', { c: rouge, s: 40 }) + T(78, 420, '10⁻¹⁶', { s: 32, c: gris }) + T(735, 420, '100', { s: 32, c: gris }) + rangees([[R.X(1e-2), 466, '10⁻² °C:'], [R.X(1e-2), 506, 'what the study needs']], { c: bleu, s: 32 }) + T(400, 572, 'gap between program and exact answer', { s: 36 });
}
{ // solution exacte
  const n = 41, sn = (i) => Math.sin((Math.PI * i) / 40);
  const evolue = (seul) => {
    let P = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 100 * sn(i) * sn(j))), N = seul ? P : P.map((l) => [...l]);
    for (let k = 0; k < 360; k++) { for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) N[i][j] = P[i][j] + 0.24 * (P[i][j - 1] + P[i][j + 1] + P[i - 1][j] + P[i + 1][j] - 4 * P[i][j]); [P, N] = [N, P]; }
    return P[20];
  };
  const juste = evolue(false), faux = evolue(true), R = repere(0, 40, 0, 105, { x: 90, y: 95, l: 660, h: 400 }), L = (v) => v.map((y, i) => R.p(i, y));
  A['26-exacte'] = titre('a bump whose future is known', 42) + R.axes + Ch(L(suite(0, 40, 40, (i) => 100 * sn(i))), gris, 6, '14 12') + Ch(L(juste), vert, 7) + Ch(L(faux), rouge, 7) + T(R.X(20), R.Y(100) + 95, 'start: 100 °C', { c: gris, s: 34 }) + T(R.X(20), R.Y(juste[20]) - 16, `360 steps: ${juste[20].toFixed(2)}`, { c: vert, s: 34 }) + T(R.X(20), R.Y(faux[20]) + 38, `one array: ${faux[20].toFixed(2)}`, { c: rouge, s: 32 }) +
    rangees([[78, R.Y(0) + 10, '0'], [78, R.Y(100) + 10, '100']], { a: 'end', s: 30 }) + rangees([[90, 535, '0'], [420, 535, '20'], [750, 535, '40']], { s: 32 }) + T(420, 580, 'node, along the middle row', { s: 34 });
}
{ // fastmath
  const v = ['20', '20', 'nan', '20', '20'], x = (i) => 125 + i * 112;
  A['27-fastmath'] = titre('the test has vanished') + v.map((t, i) => case_(x(i), 110, 104, 80, t === 'nan' ? peche : ciel, t === 'nan' ? rouge : bleu)).join('') + rangees(v.map((t, i) => [x(i) + 52, 164, t, t === 'nan' ? rouge : encre]), { s: 40 }) + Fl(300, 200, 215, 268, vert) + Fl(500, 200, 585, 268, rouge) + Bx(30, 278, 350, 230, menthe, vert) + Bx(420, 278, 350, 230, peche, rouge) +
    mono([[205, 330, '@njit', vert], [595, 330, 'fastmath=True', rouge]], { a: 'middle', s: 36 }) + rangees([[205, 395, '999 values'], [595, 395, '1000 values']], { s: 38 }) + rangees([[205, 470, 'mean 20.0', vert], [595, 470, 'mean nan', rouge]], { s: 46 }) + T(400, 565, 'no message', { s: 40 });
}
{ // réponse
  const u = 58;
  A['28-reponse'] = titre('keep Python, compile the kernel', 42) + [[25, lilas, violet], [285, menthe, vert], [545, lilas, violet]].map(([x, f, c]) => Bx(x + 8, 105, 210, 125, f, c)).join('') + rangees([[138, 157, 'Python', violet], [138, 202, 'prepares'], [398, 157, 'compiled', vert], [398, 202, 'computes'], [658, 157, 'Python', violet], [658, 202, 'plots']], { s: 36 }) + Fl(248, 167, 290, 167, gris, 6) + Fl(508, 167, 550, 167, gris, 6) +
    T(400, 300, 'a million nodes, one step:', { s: 36 }) + barre(40, 325, 10 * u, 62, violet, lilas) + barre(40, 415, 4 * u, 62, vert, menthe) + rangees([[60, 367, 'best NumPy: 10 ms', violet]], { a: 'start', s: 36 }) + T(60 + 4 * u, 458, 'compiled: 4 ms', { ...S, c: vert, s: 36 }) + T(400, 560, 'same bits, checked', { s: 42 });
}
export default A;
