import { r, encre, bleu, ciel, gris, clair, vert, rouge, violet, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, Code, Programme, repere, repereLog, suite, croix, coche, halo } from './outils.mjs';
import { acceleration } from '../../src/lib/simulateurs/lecons/parallelisme-cpu.ts';

// Couleurs : travail utile et partage en vert, attente, perte et part séquentielle en rouge, mémoire en bleu, second thread ou processus en violet.
// Les durées en ms et en µs sont des mesures notées (décembre 2026), pas des calculs du script.
const orange = '#8a5200', sable = '#ffeec7';
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const titre = (t, s = 44) => T(400, 60, t, { s });
const case_ = (x, y, l, h, f = '#fff', b = gris) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="5" fill="${f}" stroke="${b}" stroke-width="3"/>`;
const net = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
/** Plusieurs textes de même style, comptés comme un seul. */
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
const mono = (cases, { c = encre, s = 32, a = 'start' } = {}) =>
  `<text font-family="Consolas, Menlo, monospace" font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}" xml:space="preserve">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
const barre = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 6);
const raye = (x, y, l, h, c = rouge) => (l < 6 ? '' : case_(x, y, l, h, '#fff', c) + Array.from({ length: Math.max(0, Math.floor((l - 8) / 18)) }, (_, i) => Lg(x + 8 + i * 18, y + h - 7, x + 18 + i * 18, y + 7, c, 3)).join(''));

A['01-thread'] = titre('one program, four threads') + T(170, 130, 'one thread', { s: 38 }) + [0, 1, 2, 3].map((i) => barre(130, 150 + i * 72, 80, 66, vert, menthe)).join('') +
  T(560, 130, 'four threads', { c: vert, s: 38 }) + [0, 1, 2, 3].map((i) => barre(385 + i * 92, 150, 80, 66, vert, menthe)).join('') + Fl(300, 160, 300, 430, gris, 6) + T(318, 370, 'time', { ...S, c: gris, s: 34 }) +
  T(560, 300, 'done four times sooner', { c: vert, s: 32 }) + boite2(30, 465, 740, 95, 'shared memory', bleu, ciel);
function boite2(x, y, l, h, t, c, f, s = 40) { return Bx(x, y, l, h, f, c) + T(x + l / 2, y + h / 2 + s * 0.35, t, { c, s }); }
{ // bandes
  const h = 46;
  A['02-bandes'] = titre('one strip per thread') + T(190, 125, 'T, old values', { c: bleu, s: 38 }) + Bx(50, 145, 280, 8 * h, ciel, bleu, 8) + rangees([[190, 320, 'read'], [190, 362, 'by all']], { c: bleu, s: 38 }) + Fl(345, 330, 455, 330, encre) +
    T(610, 125, 'N, new values', { c: vert, s: 38 }) + Array.from({ length: 8 }, (_, i) => case_(470, 145 + i * h, 280, h - 4, i % 2 ? '#fff' : menthe, vert)).join('') + rangees(Array.from({ length: 8 }, (_, i) => [610, 177 + i * h, `thread ${i + 1}`]), { c: vert, s: 30 }) + T(400, 572, 'each strip has a single writer', { s: 38 });
}
{ // barrière
  const l = [380, 420, 560, 350];
  A['03-barriere'] = titre('everyone waits for the last one') + l.map((x, i) => barre(150, 130 + i * 88, x, 60, vert, menthe) + raye(156 + x, 130 + i * 88, 548 - x, 60)).join('') + rangees(l.map((_, i) => [130, 172 + i * 88, i + 1]), { a: 'end', s: 38 }) + Lg(718, 105, 718, 490, encre, 7) + T(718, 535, 'barrier', { s: 38, a: 'end' }) + T(170, 172, 'work', { ...S, c: vert, s: 34 }) + T(150, 535, 'striped: waiting', { ...S, c: rouge, s: 36 });
}
{ // file : 16 zones, 4 threads
  const z = Array.from({ length: 16 }, (_, i) => i + 1), u = 7.4;
  const file = (d) => { const f = [[], [], [], []], t = [0, 0, 0, 0]; for (const x of d) { const k = t.indexOf(Math.min(...t)); f[k].push([t[k], x]); t[k] += x; } return f; };
  const fixe = [0, 1, 2, 3].map((k) => { let t = 0; return z.slice(4 * k, 4 * k + 4).map((x) => { const p = [t, x]; t += x; return p; }); });
  const bloc = (y, f, nom, c, fd) => { const fin = Math.max(...f.map((q) => q.at(-1)[0] + q.at(-1)[1])); return T(40, y - 12, nom, { ...S, c, s: 34 }) + f.map((q, i) => q.map(([t, x]) => `<rect x="${r(40 + t * u)}" y="${y + i * 26}" width="${r(x * u)}" height="22" fill="${fd}" stroke="${c}" stroke-width="2.5"/>`).join('')).join('') + Lg(40 + fin * u, y - 6, 40 + fin * u, y + 106, c, 5) + T(40 + fin * u + 16, y + 65, `${fin} ms`, { ...S, c, s: 42 }); };
  A['04-file'] = titre('16 zones, 4 threads') + bloc(135, fixe, 'fixed packets', rouge, peche) + bloc(300, file(z), 'shared queue', violet, lilas) + bloc(465, file([...z].reverse()), 'longest first', vert, menthe);
}
A['05-depart'] = titre('a plate that is too small') + [['one core', 2.8, bleu, ciel], ['eight threads', 4.4, rouge, peche], ['empty shared loop, 8 threads', 3, violet, lilas]].map(([n, v, c, f], i) => T(50, 140 + i * 128, n, { ...S, c, s: 38 }) + barre(50, 155 + i * 128, v * 115, 56, c, f) + T(50 + v * 115 + 18, 197 + i * 128, `${v} µs`, { ...S, c, s: 40 })).join('') + T(400, 560, 'share long pieces', { s: 42 });
A['06-acceleration'] = titre('8 cores, 4 times faster') + barre(180, 110, 560, 70, bleu, ciel) + barre(180, 205, 140, 70, vert, menthe) + rangees([[165, 157, '1 core'], [165, 252, '8 cores']], { a: 'end', s: 36 }) + rangees([[460, 158, '80 s', bleu], [390, 253, '20 s', vert]], { s: 40 }) +
  Array.from({ length: 8 }, (_, i) => (i < 4 ? case_(60 + i * 86, 340, 78, 90, menthe, vert) : raye(60 + i * 86, 340, 78, 90))).join('') + rangees([[228, 480, 'useful', vert], [572, 480, 'lost', rouge]], { s: 40 }) + T(400, 560, 'efficiency: 4 / 8 = 50%', { s: 42 });
{
  const w = (x) => 220 * Math.log10(x / 0.1);
  A['07-reference'] = titre('beat one core first') + [['Python, 1 core: 150 ms', 150, rouge, peche], ['Python, 8 cores, at best: 19 ms', 19, violet, lilas], ['compiled, 1 core: 0.4 ms', 0.4, vert, menthe]].map(([n, v, c, f], i) => T(50, 135 + i * 125, n, { ...S, c, s: 38 }) + barre(50, 152 + i * 125, w(v), 54, c, f)).join('') +
    Lg(50, 520, 50 + w(160), 520, gris, 3) + [0.1, 1, 10, 100].map((v) => Lg(50 + w(v), 510, 50 + w(v), 530, gris, 4)).join('') + T(400, 575, 'log scale: one notch, ten times longer', { c: gris, s: 32 });
}
A['08-prediction'] = titre('100 s of work') + barre(40, 120, 72, 90, rouge, peche) + barre(112, 120, 648, 90, vert, menthe) + T(76, 176, '10', { c: rouge, s: 40 }) + T(436, 178, '90 s, to be shared', { c: vert, s: 42 }) + T(40, 260, 'one thread only', { ...S, c: rouge, s: 36 }) +
  Array.from({ length: 1000 }, (_, i) => `<rect x="${r(40 + (i % 100) * 7.2)}" y="${300 + Math.floor(i / 100) * 11}" width="5" height="8" fill="${menthe}" stroke="${vert}" stroke-width="1.5"/>`).join('') + T(400, 455, 'a thousand cores', { c: vert, s: 40 }) + T(400, 565, '?', { s: 90 });
{
  const u = 5.6;
  A['09-amdahl'] = titre('only the green part shrinks') + [1, 2, 4, 8].map((c, i) => { const p = 90 / c; return barre(165, 115 + i * 100, 10 * u, 70, rouge, peche) + barre(165 + 10 * u, 115 + i * 100, p * u, 70, vert, menthe); }).join('') + rangees([1, 2, 4, 8].map((c, i) => [150, 162 + i * 100, `${c} core${c > 1 ? 's' : ''}`]), { a: 'end', s: 36 }) +
    rangees([1, 2, 4, 8].map((c, i) => [193, 162 + i * 100, '10']), { c: rouge, s: 34 }) + rangees([[473, 162, '90 s'], [347, 262, '45 s'], [284, 362, '22.5 s'], [355, 462, '11.3 s']], { c: vert, s: 34 }) + T(400, 565, 'red: serial, always 10 s', { c: rouge, s: 40 });
}
{
  const R = repereLog(1, 1000, 1, 1000, { z: { x: 90, y: 100, l: 530, h: 390 } }), k = (s) => suite(0, 3, 60, (e) => R.p(10 ** e, acceleration(s, 10 ** e)));
  A['10-plafond'] = titre('each curve has its ceiling') + R.grille + R.axes + Ch([R.p(1, 1), R.p(1000, 1000)], gris, 5, '14 12') + Ch(k(0.01), vert, 7) + Ch(k(0.05), bleu, 7) + Ch(k(0.25), rouge, 7) + rangees([[632, R.Y(100) + 14, '1%: 100', vert], [632, R.Y(20) + 14, '5%: 20', bleu], [632, R.Y(4) + 14, '25%: 4', rouge]], { a: 'start', s: 36 }) +
    halo(T(R.X(130), 150, 'perfect sharing', { ...G, c: gris, s: 34 })) + rangees([1, 10, 100, 1000].map((v) => [R.X(v), 527, v]), { s: 32 }) + rangees([1, 10, 100, 1000].map((v) => [80, R.Y(v) + 10, v]), { a: 'end', s: 32 }) + T(400, 575, 'number of cores', { s: 36 });
}
{ // course
  const y = [185, 260, 335, 410, 485], k = ['0', '0', '0', '1', '1'];
  A['11-course'] = titre('one addition is lost') + rangees([[160, 130, 'thread A', vert], [400, 130, 'k', bleu], [640, 130, 'thread B', violet]], { s: 40 }) + y.map((v, i) => case_(355, v - 38, 90, 58, ciel, bleu)).join('') + rangees(y.map((v, i) => [400, v + 6, k[i]]), { c: bleu, s: 40 }) +
    Fl(350, y[1] - 9, 265, y[1] - 9, vert) + Fl(450, y[2] - 9, 535, y[2] - 9, violet) + Fl(265, y[3] - 9, 350, y[3] - 9, vert) + Fl(535, y[4] - 9, 450, y[4] - 9, violet) + rangees([[250, y[1] + 4, 'reads 0', vert], [250, y[3] + 4, 'writes 1', vert]], { a: 'end', s: 38 }) + rangees([[550, y[2] + 4, 'reads 0', violet], [550, y[4] + 4, 'writes 1', violet]], { a: 'start', s: 38 }) + T(400, 570, 'expected 2, got 1', { c: rouge, s: 44 });
}
{ // essai réel
  const R = repere(0, 9, 0, 11, { x: 100, y: 105, l: 660, h: 370 }), v = [3.75, 3.75, 5, 3.75, 5, 3.75, 5, 6.25];
  A['12-essai'] = titre('eight runs, same program') + R.axes + Lg(R.X(0), R.Y(10), R.X(9), R.Y(10), vert, 6) + T(750, R.Y(10) + 42, 'right answer: 10 million', { ...G, c: vert, s: 36 }) + v.map((q, i) => Lg(R.X(i + 1), R.Y(0), R.X(i + 1), R.Y(q), peche, 12) + Pt(R.X(i + 1), R.Y(q), rouge, 14)).join('') + rangees([0, 5, 10].map((q) => [85, R.Y(q) + 11, q]), { a: 'end', s: 34 }) + rangees(v.map((_, i) => [R.X(i + 1), 515, i + 1]), { c: gris, s: 32 }) + T(400, 572, 'final counter, in millions', { c: rouge, s: 38 });
}
A['14-reduction'] = titre('one subtotal each') + [19911, 20340, 19921, 20019].map((v, i) => Bx(35 + i * 186, 140, 172, 100, menthe, vert) + Fl(121 + i * 186, 248, 310 + i * 60, 378, vert, 6)).join('') + rangees([19911, 20340, 19921, 20019].map((v, i) => [121 + i * 186, 204, v.toLocaleString('en')]), { c: vert, s: 40 }) + T(400, 115, 'one counter per thread', { c: gris, s: 34 }) + Bx(260, 388, 280, 96, ciel, bleu) + T(400, 452, '80,191', { c: bleu, s: 50 }) + T(400, 560, 'a single meeting, at the end', { s: 40 });
{
  const v = [['1 piece', '567', rouge, peche], ['2 pieces', '903', bleu, ciel], ['4 pieces', '938', bleu, ciel], ['8 pieces', '951', bleu, ciel], ['rounded once', '931', vert, menthe]];
  A['15-arrondi'] = titre('same sum, other roundings') + T(745, 125, '9,993,535.815294…', { ...G, c: gris, s: 38 }) + v.map(([, , c, f], i) => Bx(50, 150 + i * 80, 700, 66, f, c, 10)).join('') + rangees(v.map(([n, , c], i) => [80, 196 + i * 80, n, c]), { a: 'start', s: 38 }) + rangees(v.map(([, q, c], i) => [720, 197 + i * 80, `…${q}`, c]), { a: 'end', s: 42 }) + T(400, 588, 'the last three decimals change', { s: 34 });
}
{
  const l = (y, v, c, f) => v.map((q, i) => Bx(35 + i * 186, y, 172, 86, f, c, 10)).join('') + rangees(v.map((q, i) => [121 + i * 186, y + 57, q.toLocaleString('en')]), { c, s: 38 });
  A['16-graines'] = titre('four tasks, four generators') + T(40, 135, 'same seed:', { ...S, c: rouge, s: 40 }) + l(155, [19854, 19854, 19854, 19854], rouge, peche) + T(400, 290, 'one trial, done four times', { c: rouge, s: 38 }) + Lg(40, 325, 760, 325, clair, 4) + T(40, 385, 'spawn(4):', { ...S, c: vert, s: 40 }) + l(405, [19911, 20340, 19921, 20019], vert, menthe) + T(400, 548, 'four different trials', { c: vert, s: 38 });
}
A['18-processus'] = titre('one memory, or several') + T(200, 120, 'one process', { c: vert, s: 38 }) + Bx(30, 140, 340, 350, '#fff', vert) + Bx(60, 165, 280, 110, ciel, bleu, 10) + T(200, 233, 'memory', { c: bleu, s: 38 }) + [0, 1, 2].map((i) => Bx(62 + i * 97, 385, 82, 80, menthe, vert, 10) + Fl(103 + i * 97, 380, 103 + i * 97, 285, vert, 5)).join('') + rangees([0, 1, 2].map((i) => [103 + i * 97, 438, i + 1]), { c: vert, s: 38 }) +
  T(600, 120, 'two processes', { c: violet, s: 38 }) + [0, 1].map((i) => Bx(420 + i * 190, 140, 160, 350, '#fff', violet) + Bx(432 + i * 190, 165, 136, 110, ciel, bleu, 10) + Bx(459 + i * 190, 385, 82, 80, lilas, violet, 10) + Fl(500 + i * 190, 380, 500 + i * 190, 285, violet, 5)).join('') + rangees([0, 1].map((i) => [500 + i * 190, 233, 'memory']), { c: bleu, s: 30 }) + rangees([0, 1].map((i) => [500 + i * 190, 438, '1']), { c: violet, s: 38 }) + Fl(555, 330, 638, 330, rouge, 7) + rangees([[200, 555, 'nothing to copy', vert], [600, 555, 'data is copied', rouge]], { s: 38 });
A['19-gil'] = titre('16 pure Python loops') + [['one thread', 2.4, bleu, ciel], ['8 threads', 2.3, rouge, peche, 2.8], ['8 processes, starting them too', 1, violet, lilas], ['8 processes, already running', 0.6, vert, menthe, 0.7]].map(([n, v, c, f, w = v], i) => T(50, 132 + i * 118, n, { ...S, c, s: 36 }) + (w > v ? barre(50, 145 + i * 118, w * 170, 52, c, '#fff') : '') + barre(50, 145 + i * 118, v * 170, 52, c, f) + T(50 + w * 170 + 18, 184 + i * 118, w > v ? `${v} to ${w} s` : `${v} s`, { ...S, c, s: 38 })).join('');
A['20-sans-gil'] = titre('release the lock, then compute') + [0, 1, 2, 3].map((i) => Lg(60, 172 + i * 88, 60 + i * 60, 172 + i * 88, clair, 6) + case_(60 + i * 60, 140 + i * 88, 56, 64, peche, rouge) + barre(120 + i * 60, 140 + i * 88, 440, 64, vert, menthe)).join('') + rangees([0, 1, 2, 3].map((i) => [340 + i * 60, 184 + i * 88, 'compiled kernel']), { c: vert, s: 34 }) + T(60, 530, 'red: Python, one at a time', { ...S, c: rouge, s: 38 }) + T(60, 578, 'green: all together', { ...S, c: vert, s: 38 });
A['21-prange'] = titre('one word more') + Programme(30, 120, 740, 300, [[0, '@njit(parallel=True)', vert], [0, 'for i in prange(1, m-1):', vert], [1, 'for j in range(1, n-1):'], [2, 'N[i, j] = ...']], 38, 66) + T(400, 510, 'one row i, one thread', { c: vert, s: 44 });
A['22-openmp'] = titre('one line above the loop') + Programme(30, 100, 740, 150, [[0, '#pragma omp parallel for', vert], [0, 'for (int i = 1; i < m - 1; ++i)']], 36, 60) + T(50, 325, 'with one subtotal per thread:', { ...S, s: 36 }) + Programme(30, 350, 740, 150, [[0, '#pragma omp parallel for reduction(+:k)', vert], [0, 'for (int g = 0; g < n; ++g)']], 30, 60) + T(400, 565, 'without the option, the line is ignored', { c: gris, s: 34 });
A['23-choisir'] = titre('which one, for what?') + [['compiled loop,', 'one large array', 'threads', vert, menthe], ['pure Python,', 'little data', 'processes', violet, lilas], ['library that', 'already shares', 'nothing to add', bleu, ciel]].map(([a, b, d, c, f], i) => Bx(30, 110 + i * 155, 740, 130, f, c) + rangees([[60, 163 + i * 155, a], [60, 210 + i * 155, b]], { a: 'start', s: 38 }) + Fl(355, 175 + i * 155, 420, 175 + i * 155, c) + T(595, 189 + i * 155, d, { c, s: 42 })).join('');
A['13-atomique'] = titre('only one goes through at a time') + Array.from({ length: 8 }, (_, i) => Pt(70 + (i % 4) * 75, 150 + Math.floor(i / 4) * 80, vert, 24)).join('') + Lg(380, 105, 380, 165, encre, 14) + Lg(380, 215, 380, 275, encre, 14) + Fl(330, 190, 520, 190, vert) + Bx(535, 130, 190, 120, ciel, bleu) + T(630, 208, 'k', { c: bleu, s: 56 }) + T(182, 300, '8 threads wait', { c: vert, s: 36 }) +
  T(50, 370, 'one thread alone', { ...S, s: 38 }) + T(50, 482, 'eight threads, each one', { ...S, c: rouge, s: 38 }) + barre(50, 385, 31, 46, encre, '#fff') + barre(50, 497, 560, 46, rouge, peche) + T(95, 420, '4.4 ns per addition', { ...S, s: 36 }) + T(628, 533, '80 ns', { ...S, c: rouge, s: 40 });
A['17-faux-partage'] = titre('right, but slow') + T(400, 122, 'side by side: one cache line', { c: rouge, s: 38 }) + Bx(60, 145, 680, 110, '#fff', rouge) + Array.from({ length: 8 }, (_, i) => case_(76 + i * 82, 162, 74, 76, peche, rouge)).join('') + rangees(Array.from({ length: 8 }, (_, i) => [113 + i * 82, 214, i + 1]), { c: rouge, s: 38 }) + T(400, 305, '80 ns per addition', { c: rouge, s: 42 }) +
  T(400, 385, 'spaced: one line each', { c: vert, s: 38 }) + [0, 1, 2].map((i) => Bx(60 + i * 235, 405, 210, 90, '#fff', vert) + case_(72 + i * 235, 418, 64, 64, menthe, vert)).join('') + rangees([0, 1, 2].map((i) => [104 + i * 235, 463, i + 1]), { c: vert, s: 38 }) + T(400, 552, '8 ns per addition', { c: vert, s: 42 });
{ // passage fort, série du 27 décembre 2026
  const R = repere(1, 8, 0, 8, { x: 80, y: 100, l: 490, h: 390 }), c = (v, k) => Ch(v.map(([x, y]) => [R.X(x), R.Y(y)]), k, 6) + v.map(([x, y]) => Pt(R.X(x), R.Y(y), k, 10)).join('');
  A['24-fort'] = titre('same work, more threads') + R.axes + Lg(R.X(1), R.Y(1), R.X(8), R.Y(8), gris, 4, '12 10') + rangees([1, 4, 8].map((q) => [66, R.Y(q) + 12, q]), { a: 'end', s: 34 }) + c([[1, 1], [2, 1.8], [4, 3.3], [8, 5.9]], vert) + c([[1, 1], [2, 2], [4, 1.9], [8, 3.5]], bleu) + c([[1, 1], [2, 1], [4, 1], [8, 1]], rouge) +
    rangees([[R.X(1), 532, 1], [R.X(2), 532, 2], [R.X(4), 532, 4], [R.X(8), 532, 8]], { s: 34 }) + rangees([[592, R.Y(5.9) + 12, 'pond: 5.9', vert], [592, R.Y(3.5) - 8, '1 million', bleu], [592, R.Y(3.5) + 34, 'nodes: 3.5', bleu], [592, R.Y(1) - 8, '16 million', rouge], [592, R.Y(1) + 34, 'nodes: 1', rouge]], { a: 'start', s: 36 }) + halo(T(R.X(5.6), R.Y(7.2), 'perfect sharing', { ...G, c: gris, s: 34 })) + T(325, 580, 'number of threads', { s: 36 });
}
A['25-memoire'] = titre('a single road to the memory') + Array.from({ length: 8 }, (_, i) => case_(46 + i * 90, 100, 78, 78, menthe, vert) + Lg(85 + i * 90, 184, 340 + i * 17, 250, vert, 4)).join('') + rangees(Array.from({ length: 8 }, (_, i) => [85 + i * 90, 153, i + 1]), { c: vert, s: 40 }) + `<rect x="325" y="255" width="150" height="66" fill="${peche}" stroke="${rouge}" stroke-width="5"/>` + Fl(400, 264, 400, 314, rouge, 7) + T(495, 300, '22 billion bytes/s', { ...S, c: rouge, s: 32 }) + Bx(60, 330, 680, 100, ciel, bleu) + T(400, 395, 'main memory', { c: bleu, s: 44 }) + T(400, 510, '1 thread: 18 ms', { s: 42 }) + T(400, 570, '8 threads: 18.4 ms', { c: rouge, s: 42 });
A['26-seize'] = titre('two threads, one core') + T(50, 122, 'pond', { ...S, c: vert, s: 36 }) + T(50, 352, 'plate in the cache', { ...S, c: bleu, s: 36 }) + [[134, 1, vert, menthe], [190, 1.5, vert, menthe], [246, 2, vert, menthe], [368, 1, bleu, ciel], [424, 0.9, rouge, peche], [480, 2, bleu, ciel]].map(([y, v, c, f]) => barre(290, y, v * 200, 48, c, f)).join('') + [134, 368].map((h) => rangees(['one thread', 'same core', 'two cores'].map((t, i) => [275, h + 36 + i * 56, t]), { a: 'end', s: 34 })).join('') + rangees([[134, 1], [190, 1.5], [246, 2], [368, 1], [424, 0.9], [480, 2]].map(([y, v]) => [290 + v * 200 + 16, y + 37, v]), { a: 'start', s: 38 }) + T(400, 578, 'work done in the same time', { c: gris, s: 34 });
A['27-faible'] = titre('more threads, more work') + T(50, 130, '1 thread: 100 s', { ...S, s: 38 }) + barre(50, 148, 70, 44, rouge, peche) + barre(124, 148, 626, 44, vert, menthe) + T(50, 250, '8 threads: 100 s too', { ...S, s: 38 }) + barre(50, 268, 70, 30, rouge, peche) + Array.from({ length: 8 }, (_, i) => barre(124, 268 + i * 27, 626, 24, vert, menthe)).join('') + T(400, 540, 'one core would take 730 s', { s: 42 }) + T(400, 588, '7.3 times longer', { c: vert, s: 38 });
{
  const v = [[0.048, vert, menthe, 'perfect sharing: 0.048'], [0.045, orange, sable, 'thread placement: 0.045'], [0.003, rouge, peche, 'meetings: 0.003'], [0.007, violet, lilas, 'slower cores, estimated: 0.007'], [0.006, gris, clair, 'unknown: 0.006']]; let x = 50;
  A['28-reponse'] = titre('one step, 8 threads: 0.109 ms') + v.map(([d, c, f]) => { const b = barre(x, 125, d * 6360 - 4, 110, c, f); x += d * 6360; return b; }).join('') + v.map(([, c, f], i) => case_(80, 282 + i * 62, 44, 44, f, c)).join('') + rangees(v.map(([, c, , n], i) => [150, 316 + i * 62, n, c]), { a: 'start', s: 42 });
}
export default A;
