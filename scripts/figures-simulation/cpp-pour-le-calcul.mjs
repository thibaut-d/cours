import { readFileSync } from 'node:fs';
import { r, encre, bleu, ciel, gris, clair, vert, rouge, violet, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, Code, repere, croix, coche } from './outils.mjs';

// Couleurs : tableau T et type en bleu, tableau N et choix juste en vert, faute et danger en rouge, référence et noms en violet.
// Les durées en ms sont des mesures notées (décembre 2026), pas des calculs du script. Le mur est recalculé ici.
const ref = JSON.parse(readFileSync('src/lib/simulateurs/references/cpp-pour-le-calcul.json', 'utf8'));
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const titre = (t, s = 44) => T(400, 60, t, { s });
const case_ = (x, y, l, h, f = '#fff', b = gris) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="5" fill="${f}" stroke="${b}" stroke-width="3"/>`;
/** Plusieurs textes de même style, comptés comme un seul. */
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const mono = (cases, { c = encre, s = 32, a = 'start' } = {}) =>
  `<text font-family="Consolas, Menlo, monospace" font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}" xml:space="preserve">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</tspan>`).join('')}</text>`;
const barre = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 6);
/** Zone interdite, rayée. */
const rayures = (x, y, l, h, c = rouge) => case_(x, y, l, h, peche, c) + Array.from({ length: Math.floor(l / 22) - 1 }, (_, i) => Lg(x + 12 + i * 22, y + h - 8, x + 28 + i * 22, y + 8, c, 3)).join('');

const pasMur = (T0, N, n = 21) => { for (let i = 1; i < n - 1; i++) N[i] = T0[i] + 0.48 * (T0[i + 1] - 2 * T0[i] + T0[i - 1]); return N; };
function mur(pas, seul = false) {
  let t = [5, ...Array(20).fill(20)];
  for (let k = 0; k < pas; k++) t = pasMur(t, seul ? t : [...t]);
  return t;
}

A['01-meme-mur'] = titre('same wall, same formula') + T(40, 135, 'Python', { ...S, c: bleu, s: 38 }) + Bx(40, 155, 720, 80, '#f1f5fb', clair) + Code(64, 206, 'T[1:-1] += r * (…)', { s: 36 }) + T(760, 280, 'one line, 19 nodes', { ...G, c: bleu, s: 34 }) +
  T(40, 350, 'C++', { ...S, c: vert, s: 38 }) + Bx(40, 370, 720, 130, '#f1f5fb', clair) + mono([[64, 422, 'for (int i = 1; i < 20; ++i)'], [120, 474, 'N[i] = T[i] + r * (…);']], { s: 36 }) + T(760, 550, 'one loop, node by node', { ...G, c: vert, s: 34 });

A['02-type'] = titre('the name has a type') + Code(60, 160, 'int n = 21;', { s: 40, c: violet }) + Bx(60, 185, 170, 90, lilas, violet, 8) + T(145, 245, '21', { s: 44 }) + T(260, 243, '4 bytes', { ...S, c: violet, s: 38 }) +
  Code(60, 370, 'double r = 0.48;', { s: 40, c: bleu }) + Bx(60, 395, 340, 90, ciel, bleu, 8) + T(230, 455, '0.48', { s: 44 }) + T(430, 453, '8 bytes', { ...S, c: bleu, s: 38 }) + T(400, 560, 'the type never changes', { s: 38 });

{ // division entière
  const l = (y, c, v, k, f) => Bx(60, y, 680, 105, f, k, 12) + Code(95, y + 66, c, { s: 42 }) + Fl(440, y + 52, 530, y + 52, k, 7) + T(640, y + 68, v, { c: k, s: 50 });
  A['03-division'] = titre('the cut is silent') + l(110, '7 / 2', '3', rouge, peche) + l(240, '7.0 / 2', '3.5', vert, menthe) + l(370, '1 / 2 * r', '0', rouge, peche) + T(400, 555, 'integer over integer gives an integer', { s: 36 });
}
{ // tailles
  const l = (y, n, v, k, f, w) => Code(50, y + 48, n, { s: 38, c: k }) + Bx(400, y, w, 72, f, k, 8) + T(400 + w / 2, y + 48, v, { s: 30 });
  A['04-int'] = titre('how far can an integer count?') + l(125, 'int', '≥ 16 bits', gris, '#f1f5fb', 175) + l(240, 'std::int32_t', '32 bits', bleu, ciel, 175) + l(355, 'std::int64_t', '64 bits', vert, menthe, 350) +
    T(400, 510, 'past the maximum,', { c: rouge, s: 38 }) + T(400, 560, 'nothing is promised', { c: rouge, s: 38 });
}
A['05-compiler'] = titre('translate once, run many times') + Bx(30, 170, 190, 130, '#f1f5fb', gris) + rangees([[125, 225, 'mur.cpp'], [125, 272, 'text']], { s: 34 }) + Fl(230, 235, 292, 235, gris) +
  Bx(300, 170, 200, 130, ciel, bleu) + T(400, 247, 'compiler', { c: bleu, s: 38 }) + Fl(510, 235, 572, 235, gris) + Bx(580, 170, 190, 130, menthe, vert) + rangees([[675, 225, 'mur.exe'], [675, 272, 'ready']], { c: vert, s: 34 }) +
  Fl(675, 310, 675, 400, vert) + Code(675, 450, '5.77 8.84', { a: 'middle', s: 38, c: vert }) + T(675, 500, 'result', { s: 34 }) + Fl(400, 310, 400, 400, rouge) + rangees([[375, 450, 'wrong type:'], [375, 500, 'stop here']], { c: rouge, s: 38 });

A['06-options'] = titre('same text, other translation') + Code(50, 150, '-O0', { s: 42, c: rouge }) + T(150, 150, 'word for word', { ...S, s: 36 }) + barre(50, 172, 12 * 42, 80, rouge, peche) + T(572, 227, '12 ms', { ...S, c: rouge, s: 46 }) +
  Code(50, 335, '-O2', { s: 42, c: vert }) + T(150, 335, 'reorganised', { ...S, s: 36 }) + barre(50, 357, 0.5 * 42, 80, vert, menthe) + T(94, 412, '0.5 ms', { ...S, c: vert, s: 46 }) + T(400, 495, 'one step, a million nodes', { s: 34 }) +
  Code(50, 565, '-march=native', { s: 34, c: violet }) + T(330, 565, 'for this processor only', { ...S, s: 34 });

A['07-fast-math'] = titre('the compiler does algebra') + Bx(170, 95, 460, 80, '#f1f5fb', clair) + Code(400, 147, 'c = (n - s) - y;', { a: 'middle', s: 42 }) + Fl(290, 185, 210, 245, vert) + Fl(510, 185, 590, 245, rouge) +
  Bx(30, 255, 350, 210, menthe, vert) + Bx(420, 255, 350, 210, peche, rouge) + mono([[205, 305, '-O2', vert], [595, 305, '-ffast-math', rouge]], { a: 'middle', s: 36 }) + rangees([[205, 360, 'kept as written'], [595, 360, 'becomes c = 0']], { s: 34 }) +
  rangees([[205, 432, '10,000.0000 s', vert], [595, 432, '9,998.7354 s', rouge]], { s: 42 }) + T(400, 545, '100,000 × 0.1 s, added in float', { s: 36 });

{ // vector
  const p = 105, v = ['5', '20', '20', '20'];
  A['08-vector'] = titre('cells side by side') + v.map((_, i) => case_(45 + i * p, 190, p, 100, i ? ciel : lilas, bleu)).join('') + case_(650, 190, p, 100, ciel, bleu) + Lg(465, 190, 650, 190, bleu, 3, '10 10') + Lg(465, 290, 650, 290, bleu, 3, '10 10') +
    rangees([...v.map((x, i) => [45 + i * p + p / 2, 257, x]), [557, 252, '…'], [702, 257, '20']], { s: 46 }) + rangees([...v.map((_, i) => [45 + i * p + p / 2, 165, String(i)]), [702, 165, '20']], { c: gris, s: 34 }) +
    Lg(150, 320, 255, 320, bleu, 6) + Lg(150, 305, 150, 335, bleu, 6) + Lg(255, 305, 255, 335, bleu, 6) + T(202, 378, '8 bytes', { c: bleu, s: 38 }) + T(400, 480, '21 × 8 = 168 bytes', { s: 50 }) + T(400, 550, 'no gap between them', { s: 36 });
}
{ // boucle
  const y = 500;
  A['09-boucle'] = titre('three pieces, one loop') + Bx(30, 110, 740, 90, '#f1f5fb', clair) + mono([[62, 168, 'for ('], [168, 168, 'int i = 1', bleu], [340, 168, '; '], [380, 168, 'i < 20', violet], [500, 168, '; '], [540, 168, '++i', vert], [600, 168, ')']], { s: 36 }) +
    Fl(250, 290, 250, 210, bleu) + Fl(440, 290, 440, 210, violet) + Fl(625, 290, 580, 210, vert) + rangees([[215, 335, 'start at 1', bleu], [440, 335, 'go on', violet], [440, 378, 'while true', violet], [660, 335, 'then add 1', vert]], { s: 36 }) +
    Lg(50, y, 750, y, clair, 5) + Array.from({ length: 21 }, (_, i) => Pt(50 + i * 35, y, i % 20 ? bleu : '#9aa8ba', i % 20 ? 13 : 15)).join('') + rangees([[50, y - 32, '0', gris], [750, y - 32, '20', gris]], { s: 32 }) + T(400, 570, '19 turns, i from 1 to 19', { c: bleu, s: 38 });
}
{ // grille à plat
  const c = 80, x0 = 240, y0 = 95, n = 58, f = (k) => (k === 6 ? '#ffd9a8' : Math.floor(k / 4) === 0 ? ciel : Math.floor(k / 4) === 1 ? menthe : lilas);
  const g = Array.from({ length: 12 }, (_, k) => [x0 + (k % 4) * c, y0 + Math.floor(k / 4) * 66, k]);
  A['10-plat'] = titre('from grid to ribbon') + g.map(([x, y, k]) => case_(x, y, c - 4, 62, f(k))).join('') + rangees(g.map(([x, y, k]) => [x + c / 2 - 2, y + 44, String(k)]), { s: 34 }) +
    rangees([[215, y0 + 110, 'row 1'], [215, y0 + 44, 'row 0'], [215, y0 + 176, 'row 2']], { a: 'end', c: gris, s: 32 }) + Fl(400, 305, 400, 365, gris) +
    g.map(([, , k]) => case_(52 + k * n, 380, n - 4, 62, f(k))).join('') + rangees(g.map(([, , k]) => [52 + k * n + n / 2 - 2, 422, String(k)]), { s: 32 }) + T(400, 510, 'row 1, column 2:', { s: 38 }) + T(400, 566, '1 × 4 + 2 = 6', { c: rouge, s: 46 });
}
const COUL = { T: menthe, a: ciel, q: lilas, m: '#f1f5fb' };
{ // struct
  const p = 45, ruban = (y, s) => [...s].map((c, i) => case_(40 + i * p, y, p - 4, 62, COUL[c])).join('') + rangees([...s].map((c, i) => [40 + i * p + p / 2 - 2, y + 43, c]), { s: 32 });
  A['11-struct'] = titre('same numbers, other neighbours', 42) + T(40, 150, 'four separate arrays', { ...S, s: 38 }) + ruban(170, 'TTTTaaaaqqqqmmmm') + T(40, 335, 'one struct per node', { ...S, s: 38 }) + ruban(355, 'TaqmTaqmTaqmTaqm') +
    [0, 1, 2, 3].map((i) => Lg(42 + i * 4 * p, 432, 34 + (i + 1) * 4 * p, 432, violet, 6)).join('') + T(40, 475, 'node 0', { ...S, c: violet, s: 32 }) + T(400, 555, 'the loop wants T only', { c: vert, s: 42 });
}
{ // ranger selon la boucle
  const p = 78, ruban = (y, s, c) => Bx(76, y - 10, 8 * p + 12, 98, 'none', c, 12) + [...s].map((k, i) => case_(84 + i * p, y, p - 6, 78, COUL[k])).join('') + rangees([...s].map((k, i) => [84 + i * p + p / 2 - 3, y + 52, k]), { s: 42 });
  A['12-choisir'] = titre('let the loop choose') + T(80, 145, 'it reads T only:', { ...S, c: vert, s: 38 }) + ruban(175, 'TTTTTTTT', vert) + T(720, 305, 'an array of T', { ...G, s: 36 }) + T(80, 385, 'it reads T, a, q and m:', { ...S, c: violet, s: 38 }) + ruban(415, 'TaqmTaqm', violet) + T(720, 545, 'one struct per node', { ...G, s: 36 });
}
A['13-signature'] = titre('one line tells all') + Bx(30, 130, 740, 100, '#f1f5fb', clair) + mono([[48, 190, 'double', vert], [160, 190, 'melange', violet], [271, 190, '('], [287, 190, 'double a, double b, double r', bleu], [734, 190, ')']], { s: 29 }) +
  Fl(95, 340, 95, 242, vert) + Fl(215, 440, 215, 242, violet) + Fl(515, 340, 515, 242, bleu) + rangees([[40, 385, 'what it', vert], [40, 425, 'returns', vert], [145, 485, 'its name', violet], [420, 385, 'what it needs', bleu]], { a: 'start', s: 36 }) + T(400, 565, 'every call is checked before the run', { s: 36 });

{ // copie ou référence
  const boite = (x, y, c, f) => Bx(x, y, 220, 80, f, c, 10);
  A['14-copie'] = titre('one sign changes all') + Lg(400, 100, 400, 560, clair, 4) + mono([[200, 135, 'vector T'], [600, 135, 'vector& T']], { a: 'middle', s: 38 }) +
    rangees([[120, 205, 'mur', gris], [520, 205, 'mur', gris], [700, 205, 'T', violet]], { s: 34 }) + T(110, 397, 'T', { c: violet, s: 34 }) + boite(90, 220, gris, '#f1f5fb')  + Fl(200, 310, 200, 400, gris) + T(222, 365, 'copy', { ...S, s: 34 }) + boite(90, 410, rouge, peche) + T(200, 464, '5', { c: rouge, s: 42 }) +
    boite(490, 220, vert, menthe) + rangees([[200, 274, '20', gris], [600, 274, '5', vert]], { s: 42 }) + rangees([[200, 555, 'the wall stays at 20', rouge], [600, 555, 'the wall is at 5', vert]], { s: 34 }) + rangees([[600, 370, 'one array,'], [600, 415, 'two names']], { c: vert, s: 34 });
}
{ // const
  const l = (y, c, a, b, k, f) => Bx(35, y, 730, 105, f, k, 12) + mono([[60, y + 65, c, k]], { s: 34 }) + rangees([[430, y + 45, a], [430, y + 86, b]], { a: 'start', s: 32 });
  A['15-const'] = titre('three ways to hand over an array', 42) + l(110, 'vector T', 'copied:', '128 MB per call', rouge, peche) + l(240, 'vector& T', 'the same one,', 'may change', violet, lilas) + l(370, 'const vector& T', 'the same one,', 'read only', vert, menthe) + coche(715, 422) + T(400, 550, 'a plate of 4,000 × 4,000 nodes', { s: 36 });
}
{ // le pas
  const x = (i) => 190 + i * 150, g = (y, v, f, c) => case_(x(v) - 65, y, 130, 85, f, c);
  A['16-pas'] = titre('read from T, write to N') + rangees([[x(0), 130, 'i − 1'], [x(1), 130, 'i'], [x(2), 130, 'i + 1']], { c: gris, s: 34 }) + [0, 1, 2].map((i) => g(150, i, ciel, bleu)).join('') + rangees([[x(0), 208, '12'], [x(1), 208, '19'], [x(2), 208, '20']], { s: 46 }) + T(75, 208, 'T', { c: bleu, s: 50 }) +
    Fl(x(0), 245, x(1) - 45, 375, bleu) + Fl(x(1), 245, x(1), 375, bleu) + Fl(x(2), 245, x(1) + 45, 375, bleu) + g(385, 1, menthe, vert) + T(x(1), 443, '16.12', { s: 44 }) + T(75, 443, 'N', { c: vert, s: 50 }) + rangees([[580, 185, 'const:'], [580, 225, 'read only']], { a: 'start', c: bleu, s: 34 }) + T(400, 550, '19 + 0.48 × (12 − 38 + 20) = 16.12', { s: 38 });
}
{ // un seul tableau
  const R = repere(0, 20, 4, 21, { x: 95, y: 100, l: 650, h: 380 }), juste = mur(60), faux = mur(60, true), tr = (t) => t.map((v, i) => R.p(i, v));
  A['17-ecraser'] = titre('smooth, plausible, wrong') + R.axes + Lg(R.X(10), R.Y(4), R.X(10), R.Y(20.5), clair, 4, '8 10') + Ch(tr(juste), vert, 8) + Ch(tr(faux), rouge, 8, '18 14') + Pt(...R.p(10, juste[10]), vert, 13) + Pt(...R.p(10, faux[10]), rouge, 13) +
    rangees([[R.X(10) - 22, R.Y(juste[10]) - 22, `two arrays: ${juste[10].toFixed(2)}`, vert]], { a: 'end', s: 34 }) + rangees([[R.X(10) + 20, R.Y(faux[10]) + 48, `a single array: ${faux[10].toFixed(2)}`, rouge]], { a: 'start', s: 34 }) +
    rangees([[80, R.Y(5) + 12, '5'], [80, R.Y(20) + 12, '20']], { a: 'end', s: 32 }) + rangees([[95, 520, '0'], [R.X(10), 520, '10'], [R.X(20), 520, '20']], { s: 32 }) + T(400, 572, 'depth in cm; temperature in °C, after 1 h', { s: 32 });
}
{ // échange
  const cote = (x, t, croise) => T(x + 170, 135, t, { s: 40 }) + rangees([[x + 40, 245, 'T', bleu], [x + 40, 425, 'N', violet]], { s: 50 }) + Bx(x + 180, 185, 160, 90, '#f1f5fb', gris, 8) + Bx(x + 180, 365, 160, 90, menthe, vert, 8) + rangees([[x + 260, 243, 'old'], [x + 260, 423, 'new', vert]], { s: 36 }) +
    (croise ? Fl(x + 70, 245, x + 172, 392, bleu) + Fl(x + 70, 395, x + 172, 248, violet) : Fl(x + 70, 230, x + 172, 230, bleu) + Fl(x + 70, 410, x + 172, 410, violet));
  A['18-swap'] = titre('swap the names, not the numbers', 42) + cote(20, 'before', false) + Lg(400, 110, 400, 480, clair, 4) + cote(430, 'after', true) + T(400, 550, 'no number is copied', { c: vert, s: 42 });
}
{ // programme du mur
  const R = repere(0, 20, 4, 21, { x: 95, y: 130, l: 560, h: 350 }), h = [[60, violet, '1 h'], [120, bleu, '2 h'], [360, vert, '6 h']];
  const cts = h.map(([p, c]) => { const t = mur(p); return Ch(t.map((v, i) => R.p(i, v)), c, 7) + [1, 5, 10, 15].map((i) => Pt(...R.p(i, t[i]), c, 9)).join(''); }).join('');
  const b = ref.mur['6'].map((v) => v.toFixed(2)).join('   ');
  A['19-programme'] = titre('360 steps, one swap after each', 42) + R.axes + cts + h.map(([, c], i) => Lg(680, 205 + i * 60, 710, 205 + i * 60, c, 8)).join('') + rangees(h.map(([, c, n], i) => [722, 217 + i * 60, n, c]), { a: 'start', s: 36 }) + rangees([[80, R.Y(5) + 12, '5'], [80, R.Y(20) + 12, '20']], { a: 'end', s: 32 }) +
    rangees([[95, 520, '0'], [R.X(10), 520, '10'], [R.X(20), 520, '20 cm']], { s: 32 }) + T(400, 575, `6 h: ${b} °C`, { c: vert, s: 36 });
}
{ // solution exacte
  const u = 330 / 0.00248, b = [60, 300, 540], n = [21, 41, 81], c = [rouge, bleu, vert], f = [peche, ciel, menthe];
  A['20-verifier'] = titre('half the spacing, a quarter of the error', 38) + Lg(40, 480, 760, 480, gris, 4) + ref.ecarts.map((e, i) => barre(b[i] + 20, 480 - e * u, 160, e * u, c[i], f[i])).join('') + ref.ecarts.map((e, i) => T(b[i] + 100, 462 - e * u, `${e.toFixed(5)} °C`, { c: c[i], s: 34 })).join('') +
    rangees(n.map((v, i) => [b[i] + 100, 520, `${v} nodes`]), { s: 34 }) + rangees([[290, 270, '÷ 4'], [530, 270, '÷ 4']], { s: 44 }) + T(400, 575, 'largest gap from the exact solution, after 6 h', { s: 32 });
}
{ // plaque
  const c = 74, x0 = 178, y0 = 95, v = { '2,2': '4', '2,1': '24', '2,3': '24', '1,2': '24', '3,2': '24' }, g = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) g.push([x0 + j * c, y0 + i * c, v[`${i},${j}`], i % 4 === 0 || j % 5 === 0]);
  const cx = (j) => x0 + j * c + c / 2 - 2;
  A['21-plaque'] = titre('100 °C, one step later') + g.map(([x, y, t, bord]) => case_(x, y, c - 5, c - 5, t === '4' ? ciel : t ? peche : bord ? '#eef2f8' : '#fff', t ? rouge : clair)).join('') + [1, 2, 3].map((i) => rangees(g.filter((k) => k[2] && k[1] === y0 + i * c).map(([x, y, t]) => [x + c / 2 - 2, y + 48, t]), { s: 38 })).join('') +
    T(cx(2), y0 + 47, 'k − n', { c: violet, s: 28 }) + T(cx(2), y0 + 4 * c + 47, 'k + n', { c: violet, s: 28 }) + rangees([[160, y0 + 2 * c + 47, 'k − 1', violet]], { a: 'end', s: 34 }) + Lg(168, y0 + 2 * c + 35, x0 + c - 8, y0 + 2 * c + 35, violet, 4, '4 10') + rangees([[645, y0 + 2 * c + 47, 'k + 1', violet]], { a: 'start', s: 34 }) + Lg(x0 + 4 * c + 2, y0 + 2 * c + 35, 632, y0 + 2 * c + 35, violet, 4, '4 10') +
    T(400, 525, '4 + 4 × 24 = 100', { s: 42 }) + T(400, 575, 'r = 0.24, below the limit 0.25', { s: 34 });
}
{ // durées
  const v = [['Python loops', 150, rouge, peche], ['NumPy, one line', 14, violet, lilas], ['NumPy, arrays reused', 3.5, violet, lilas], ['NumPy, strips of 16 rows', 3, violet, lilas], ['C++, by columns', 5, bleu, ciel], ['C++, by rows', 0.5, vert, menthe]], w = (x) => 225 * Math.log10(x / 0.1);
  A['22-durees'] = titre('one step, a million nodes') + v.map(([, x, c, f], i) => barre(35, 126 + i * 72, w(x), 28, c, f)).join('') + v.map(([n, x, c], i) => T(35, 117 + i * 72, `${n}: ${x} ms`, { ...S, c, s: 32 })).join('') + T(400, 580, 'log scale: ten times longer, one more notch', { s: 30 }) +
    [1, 10, 100].map((x) => Lg(35 + w(x), 535, 35 + w(x), 548, gris, 4)).join('') + Lg(35, 541, 35 + w(200), 541, gris, 3);
}
{ // hors limites
  const p = 115, x = (i) => 60 + i * p;
  A['23-hors-limites'] = titre('one cell too far') + [0, 1, 2].map((i) => case_(x(i), 200, p - 5, 105, ciel, bleu)).join('') + rayures(x(3) + 6, 200, 320, 105) + rangees([[x(0) + 55, 265, 'T[18]'], [x(1) + 55, 265, 'T[19]'], [x(2) + 55, 265, 'T[20]']], { c: bleu, s: 34 }) + Bx(x(3) + 65, 215, 190, 75, '#fff', rouge, 8) + T(x(3) + 160, 268, 'T[21] ?', { c: rouge, s: 42 }) +
    `<path d="M${x(2) + 55} 185C${x(2) + 80} 105 ${x(3) + 130} 105 ${x(3) + 158} 172" fill="none" stroke="${rouge}" stroke-width="7"/><path d="M${x(3) + 160} 200L${x(3) + 142} 172H${x(3) + 176}Z" fill="${rouge}"/>` + T(x(2) - 60, 160, 'i = 20', { s: 38 }) +
    T(230, 365, 'the array: 21 cells', { c: bleu, s: 34 }) + T(565, 365, 'not ours', { c: rouge, s: 34 }) + T(400, 470, 'nothing is promised:', { s: 40 }) + T(400, 530, 'maybe a crash, maybe a wrong number', { c: rouge, s: 38 });
}
A['24-at'] = titre('check before you read') + Bx(30, 110, 350, 380, peche, rouge) + Bx(420, 110, 350, 380, menthe, vert) + mono([[205, 170, 'T[21]', rouge], [595, 170, 'T.at(21)', vert]], { a: 'middle', s: 42 }) + rangees([[205, 260, 'no check'], [595, 260, '21 &lt; 21 ? no']], { s: 38 }) + Fl(205, 285, 205, 360, rouge) + Fl(595, 285, 595, 360, vert) +
  T(205, 440, '?', { c: rouge, s: 80 }) + mono([[595, 410, 'out_of_range']], { a: 'middle', s: 36 }) + T(595, 460, 'stop', { c: vert, s: 40 }) + T(400, 555, '21 cells: indices 0 to 20', { s: 38 });

{ // avertissements
  const l = (y, c, n, ok) => Bx(35, y, 730, 92, ok ? menthe : peche, ok ? vert : rouge, 10) + mono([[60, y + 57, c]], { s: 34 }) + (n && T(660, y + 57, n, { ...G, s: 32 })) + (ok ? coche(715, y + 46) : croix(715, y + 46));
  A['25-avertissements'] = titre('what -Wall -Wextra saw') + l(105, 'double s; s += …', '', true) + l(212, 'a[3]', 'array of 3', true) + l(319, '1 / 2 * r', 'always 0', false) + l(426, 'T[21]', 'vector of 21', false) + T(400, 575, 'zero warnings is not zero mistakes', { s: 36 });
}
A['26-asan'] = titre('a fence around the array') + rayures(60, 120, 170, 90) + Bx(236, 120, 328, 90, ciel, bleu, 5) + T(400, 178, 'your array', { c: bleu, s: 38 }) + rayures(570, 120, 170, 90) + Fl(655, 290, 655, 218, rouge, 9) + Bx(35, 300, 730, 200, '#f1f5fb', clair) +
  mono([[55, 352, 'heap-buffer-overflow', rouge], [55, 412, 'READ of size 4'], [55, 472, 'example.cc:5']], { s: 34 }) + rangees([[745, 352, 'out of bounds'], [745, 412, 'a read'], [745, 472, 'line 5']], { a: 'end', c: violet, s: 32 }) + T(400, 560, 'report from the project’s page, not our test', { s: 32 });
{ // déménagement
  const p = 82;
  A['27-duree-de-vie'] = titre('the array has moved house') + Array.from({ length: 4 }, (_, i) => case_(330 + i * p, 160, p - 5, 80, '#eef2f8', '#b9c6d8')).join('') + T(494, 140, 'old place: given back', { c: gris, s: 34 }) + T(75, 215, 'a', { c: rouge, s: 54 }) + Fl(110, 200, 318, 200, rouge, 8) + T(120, 260, 'dangling', { c: rouge, s: 36 }) +
    Array.from({ length: 5 }, (_, i) => case_(330 + i * p, 380, p - 5, 80, i === 4 ? '#fff' : menthe, vert)).join('') + rangees([5, 20, 20, 20, '+ 20'].map((v, i) => [330 + i * p + p / 2 - 3, 432, String(v)]), { s: 32 }) + T(535, 360, 'new place', { c: vert, s: 34 }) + T(75, 440, 'T', { c: vert, s: 54 }) + Fl(110, 420, 318, 420, vert, 8) + T(120, 480, 'up to date', { c: vert, s: 36 }) + T(400, 560, 'one more cell, no room left: T moves', { s: 36 });
}
{ // réponse
  const v = [['type', 'double', '8 bytes'], ['room', 'vector T(21)', '168 bytes'], ['copy or not', 'const &', 'same array'], ['order', 'for i, for j', 'row by row'], ['bounds', 'i < n - 1', 'or .at()']], y = (i) => 100 + i * 92;
  A['28-reponse'] = titre('five decisions to read') + v.map((_, i) => Bx(30, y(i), 740, 80, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + rangees(v.map(([a], i) => [50, y(i) + 52, a]), { a: 'start', c: bleu, s: 34 }) + mono(v.map(([, b], i) => [270, y(i) + 52, b]), { s: 34 }) + rangees(v.map(([, , c], i) => [752, y(i) + 52, c]), { a: 'end', c: vert, s: 32 });
}
export default A;
