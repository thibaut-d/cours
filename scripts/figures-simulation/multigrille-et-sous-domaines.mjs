import fs from 'node:fs';
import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo } from './outils.mjs';
import { monter, residu } from '../../src/lib/simulateurs/lecons/multigrille-et-sous-domaines.ts';

// Nombres : script de référence Python. Couleurs : grille fine et erreur en bleu, grille grossière en violet,
// résidu et fautes en rouge, multigrille et bons choix en vert.
const { lecon, grands } = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/multigrille-et-sous-domaines.json', import.meta.url), 'utf8'));
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const { cos, sin, PI, max } = Math;
const titre = (t, s = 42) => T(400, 58, t, { s });
/** Un seul élément texte pour plusieurs nombres [x, y, texte, couleur]. */
const rangees = (cases, { c = encre, s = 32, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const onde = (k, N = 31) => Array.from({ length: N }, (_, i) => sin((k * PI * (i + 1)) / (N + 1)));
const zero = (n) => Array(n).fill(0);
const passe = (x, w) => { const s = residu(x, zero(x.length), 1); return x.map((v, i) => v + (w * s[i]) / 2); };
const passes = (x, w, n) => { for (let i = 0; i < n; i++) x = passe(x, w); return x; };
/** Profil d’une tige dans un cadre : ligne de zéro, trait et points. */
const profil = (x, y0, l, amp, c, { x0 = 60, e = 5, k = 6, d = '' } = {}) => {
  const n = x.length + 1, p = [0, ...x, 0].map((v, i) => [x0 + (l * i) / n, y0 - amp * v]);
  return Ch(p, c, e, d) + p.slice(1, -1).map(([a, b]) => Pt(a, b, c, k)).join('');
};
const sol = (y0, l, x0 = 60) => Lg(x0, y0, x0 + l, y0, clair, 3);

{ // la question
  const R = repereLog(1e4, 1e7, 0.1, 1000, { z: { x: 120, y: 95, l: 420, h: 360 } });
  const n = [1.6e4, 6.5e4, 2.6e5, 1.05e6, 4.2e6];
  A['01-question'] = titre('four times the points: how much work?', 40) + R.grille + R.axes + Ch(n.map((v) => R.p(v, 0.15 * (v / n[0]) ** 1.5)), rouge, 7) + Ch(n.map((v) => R.p(v, 0.15 * (v / n[0]))), vert, 7) +
    n.map((v) => Pt(...R.p(v, 0.15 * (v / n[0]) ** 1.5), rouge, 9) + Pt(...R.p(v, 0.15 * (v / n[0])), vert, 9)).join('') +
    T(560, 125, 'conjugate', { ...S, c: rouge, s: 34 }) + T(560, 163, 'gradient: × 8', { ...S, c: rouge, s: 34 }) + T(560, 285, 'the goal: × 4', { ...S, c: vert, s: 34 }) +
    T(330, 505, 'number of points', { s: 32 }) + T(400, 565, 'each step to the right: × 4 points', { c: gris, s: 32 });
}
{ // Jacobi amorti : le zigzag
  const z = onde(31);
  A['02-amorti'] = titre('the tightest wave, one sweep') +
    T(60, 120, 'before', { ...S, s: 34 }) + sol(180, 680) + profil(z, 180, 680, 42, bleu) +
    T(60, 285, 'full step, ω = 1: it flips over', { ...S, c: rouge, s: 34 }) + sol(350, 680) + profil(passe(z, 1), 350, 680, 42, rouge) +
    T(60, 455, 'damped step, ω = 2/3: it shrinks', { ...S, c: vert, s: 34 }) + sol(520, 680) + profil(passe(z, 2 / 3), 520, 680, 42, vert);
}
{ // deux ondes
  const b = (y, k, nom, reste) => T(60, y - 88, nom, { ...S, s: 34 }) + sol(y, 420) + profil(onde(k), y, 420, 65, gris, { e: 4, k: 0, d: '3 11' }) + profil(passes(onde(k), 2 / 3, 4), y, 420, 65, bleu, { k: 5 }) + T(640, y - 5, reste, { c: bleu, s: 50 }) + T(640, y + 38, 'left', { c: bleu, s: 34 });
  A['03-deux-ondes'] = titre('four sweeps, two errors') + b(225, 1, 'one wide bump', '98.7%') + b(450, 24, '24 tight bumps', '0.04%') + T(400, 570, 'dashes: before; blue: after four sweeps', { c: gris, s: 32 });
}
{ // facteur sur la tige
  const R = repere(0, 32, -1, 1, { x: 110, y: 100, l: 560, h: 380 }), f = (w) => (k) => 1 - w * (1 - cos((k * PI) / 32));
  A['04-facteur'] = titre('what one sweep leaves of each wave') + `<rect x="${R.X(16)}" y="100" width="${R.X(32) - R.X(16)}" height="380" fill="${menthe}"/>` + R.axes + Lg(R.X(0), R.Y(0), R.X(32), R.Y(0), gris, 3) +
    Lg(R.X(16), R.Y(1 / 3), R.X(32), R.Y(1 / 3), vert, 4, '10 10') + Lg(R.X(16), R.Y(-1 / 3), R.X(32), R.Y(-1 / 3), vert, 4, '10 10') +
    Ch(suite(0, 32, 64, (k) => R.p(k, f(1)(k))), rouge, 5) + Ch(suite(0, 32, 64, (k) => R.p(k, f(2 / 3)(k))), bleu, 7) +
    rangees([[1, '1'], [0, '0'], [-1, '−1']].map(([v, t]) => [95, R.Y(v) + 11, t]), G) + T(682, R.Y(1 / 3) + 10, '1/3', { ...S, c: vert, s: 32 }) + T(682, R.Y(-1 / 3) + 10, '−1/3', { ...S, c: vert, s: 32 }) +
    T(535, 140, 'tight half', { c: vert, s: 34 }) + T(300, 160, 'ω = 2/3', { ...S, c: bleu, s: 32 }) + T(500, 455, 'ω = 1', { ...G, c: rouge, s: 32 }) + T(390, 530, 'number of bumps, 1 to 31', { s: 34 });
}
{ // plaque : 4/5
  const R = repere(0, 2, -1, 1, { x: 110, y: 100, l: 560, h: 370 });
  const f = (w) => [0, 2].map((s) => R.p(s, 1 - w * s));
  A['05-plaque'] = titre('on the plate, the tight waves spread more', 38) + `<rect x="${R.X(0.5)}" y="100" width="${R.X(2) - R.X(0.5)}" height="370" fill="${menthe}"/>` + R.axes + Lg(R.X(0), R.Y(0), R.X(2), R.Y(0), gris, 3) +
    Lg(R.X(0.5), R.Y(0.6), R.X(2), R.Y(0.6), vert, 4, '10 10') + Lg(R.X(0.5), R.Y(-0.6), R.X(2), R.Y(-0.6), vert, 4, '10 10') + Ch(f(0.8), bleu, 7) + Pt(...R.p(0.5, 0.6), bleu, 12) + Pt(...R.p(2, -0.6), bleu, 12) +
    rangees([[1, '1'], [0, '0'], [-1, '−1']].map(([v, t]) => [95, R.Y(v) + 11, t]), G) + T(688, R.Y(0.6) + 10, '3/5', { ...S, c: vert, s: 32 }) + T(688, R.Y(-0.6) + 10, '−3/5', { ...S, c: vert, s: 32 }) +
    T(460, 134, 'tight in at least one way', { c: vert, s: 28 }) + T(330, 385, 'ω = 4/5', { c: bleu, s: 34 }) + rangees([[0, '0'], [0.5, '½'], [1, '1'], [2, '2']].map(([v, t]) => [R.X(v), 508, t])) + T(390, 562, 's, from smooth to tight', { s: 34 });
}
{ // résidu et erreur
  const R = repereLog(1, 2, 0.01, 1, { lx: false, z: { x: 130, y: 100, l: 440, h: 370 } }), X = (k) => 130 + k * 110;
  const e = [1, ...lecon.bruit_4_passes.map((v) => v[0])], s = [1, ...lecon.bruit_4_passes.map((v) => v[1])];
  const l = (v, c) => Ch(v.map((y, k) => [X(k), R.Y(y)]), c, 7) + v.map((y, k) => Pt(X(k), R.Y(y), c, 11)).join('');
  A['06-lisse'] = titre('small residual, error still there') + R.grille + R.axes + l(e, bleu) + l(s, rouge) + rangees(['1', '0.1', '0.01'].map((t, i) => [115, R.Y(10 ** -i) + 11, t]), G) +
    rangees(suite(0, 4, 4, (k) => [X(k), 510, k])) + T(350, 560, 'number of sweeps', { s: 34 }) + T(590, R.Y(0.222) + 11, 'error: 22%', { ...S, c: bleu, s: 34 }) + T(590, R.Y(0.051) + 11, 'residual: 5%', { ...S, c: rouge, s: 34 });
}
{ // la même onde, un point sur deux
  const o = onde(8), g = o.filter((_, i) => i % 2);
  const fine = (y, x, c, k) => sol(y, 680) + Ch(suite(0, 1, 200, (t) => [60 + 680 * t, y - 62 * sin(8 * PI * t)]), clair, 5) + x.map((v, i) => Pt(60 + (680 * (i + 1)) / (x.length + 1), y - 62 * v, c, k)).join('');
  A['07-plus-serree'] = titre('fewer points, same wave: it looks tighter', 38) + T(60, 125, 'fine grid, 31 points', { ...S, c: bleu, s: 34 }) + fine(215, o, bleu, 9) + T(400, 325, 'one sweep leaves 80%', { c: bleu, s: 36 }) +
    T(60, 385, 'every other point, 15 points', { ...S, c: violet, s: 34 }) + fine(470, g, violet, 12) + T(400, 575, 'one sweep leaves 33%', { c: violet, s: 36 });
}
{ // équation du résidu
  A['08-residu'] = titre('send down the residual, not the answer', 40) + boite(60, 120, 300, 90, 'x', bleu, ciel, 44) + boite(440, 120, 300, 90, 'r = b − A·x', rouge, peche, 40) + Fl(365, 165, 435, 165) +
    Fl(590, 220, 590, 325, violet) + T(570, 285, 'go down', { ...G, c: violet, s: 32 }) + boite(440, 335, 300, 90, 'A·e = r', violet, lilas, 44) + T(590, 468, 'coarse grid', { c: violet, s: 32 }) +
    Fl(435, 380, 365, 380, violet) + boite(60, 335, 300, 90, 'e', violet, lilas, 44) + Fl(210, 325, 210, 220, violet) + T(230, 285, 'go up, add', { ...S, c: violet, s: 32 }) + T(400, 555, 'if r = 0, nothing is changed', { c: vert, s: 38 });
}
const deux = (yF, yC) => { // positions des deux grilles d’une tige de 7 points
  const X = (i) => 80 + i * 80;
  return { X, fine: Lg(X(0), yF, X(8), yF, bleu, 5), gros: Lg(X(0), yC, X(8), yC, violet, 5) };
};
{ // monter
  const { X } = deux(0, 0), e = [2, 3, 1], f = monter(e), Y = (y0, v) => y0 - 45 * v;
  const p = [0, ...f, 0].map((v, i) => [X(i), Y(480, v)]), q = [0, ...e, 0].map((v, i) => [X(2 * i), Y(255, v)]);
  A['09-monter'] = titre('going up: draw straight lines') + Lg(X(0), 255, X(8), 255, clair, 4) + Lg(X(0), 480, X(8), 480, clair, 4) + e.map((v, i) => Lg(X(2 * i + 2), 255, X(2 * i + 2), Y(255, v), violet, 7) + Pt(X(2 * i + 2), Y(255, v), violet, 14)).join('') + rangees(e.map((v, i) => [X(2 * i + 2) + 26, Y(255, v) + 4, v]), { ...S, c: violet, s: 38 }) +
    Ch(p, bleu, 5) + p.slice(1, -1).map(([a, b], i) => Pt(a, b, i % 2 ? violet : bleu, i % 2 ? 14 : 11)).join('') + rangees(f.map((v, i) => [X(i + 1), 525, v, i % 2 ? violet : bleu]), { s: 34 }) +
    T(80, 120, 'coarse', { ...S, c: violet, s: 34 }) + T(80, 335, 'fine', { ...S, c: bleu, s: 34 }) + T(400, 578, 'between two points: the average', { s: 34 });
}
{ // descendre
  const { X, fine, gros } = deux(230, 450);
  let s = '';
  for (let i = 1; i < 8; i++) if (i % 2 === 0) s += Fl(X(i), 250, X(i), 422, violet, 8); else for (const j of [i - 1, i + 1]) s += Fl(X(i), 250, X(j) + (j > i ? -14 : 14), 422, j === 0 || j === 8 ? clair : gris, 4);
  A['10-descendre'] = titre('going down: share out the watts') + T(80, 130, 'fine grid', { ...S, c: bleu, s: 34 }) + s + fine + gros + suite(1, 7, 6, (i) => Pt(X(i), 230, bleu, 16)).join('') + rangees(suite(1, 7, 6, (i) => [X(i), 192, '1 W']), { c: bleu }) +
    [2, 4, 6].map((i) => Pt(X(i), 450, violet, 20)).join('') + rangees([2, 4, 6].map((i) => [X(i), 508, '2 W']), { c: violet, s: 40 }) + T(400, 568, 'all of one point, half of each neighbour', { s: 34 });
}
{ // à la main
  const col = (x, t, l, c) => rangees(l.map((v, i) => [x, 205 + i * 62, v]), { c, s: 40 });
  A['11-a-la-main'] = titre('three points, by hand') + Bx(40, 150, 720, 200, '#f7f9fc', clair) + col(120, 'residual', ['1', '1', '1'], rouge) + Fl(185, 247, 225, 247, violet, 6) + rangees([[300, 230, '2 W'], [300, 290, 'E = 2']], { c: violet, s: 40 }) + rangees([[120, 130, 'residual', rouge], [300, 130, 'coarse', violet], [465, 130, 'go up', violet], [680, 130, 'answer', vert]]) + Fl(370, 247, 410, 247, violet, 6) +
    col(465, 'go up', ['1', '2', '1'], violet) + col(680, 'answer', ['1.5', '2', '1.5'], vert) + T(400, 420, 'error left: 0.5, 0, 0.5', { c: rouge, s: 40 }) + T(400, 485, 'a zigzag: one more sweep', { s: 36 }) + T(400, 550, 'largest error: 2 → 0.5 → 0.33', { c: vert, s: 42 });
}
{ // deux grilles
  const y = [165, 300, 435], v = [['smoothing only', '0.99', rouge, 0.987], ['coarse grid only', '1', rouge, 1], ['both', '0.06', vert, 0.0617]];
  A['13-deux-grilles'] = titre('the error left by one cycle, at worst', 40) + v.map(([n, t, c, a], i) => T(60, y[i] - 20, n, { ...S, s: 36 }) + Bx(60, y[i], 560 * a, 56, c === vert ? menthe : peche, c, 8) + T(60 + 560 * a + 22, y[i] + 42, t, { ...S, c, s: 42 })).join('') + T(400, 565, 'rod of 31 points', { c: gris, s: 34 });
}
{ // descendre encore
  const l = [31, 15, 7, 3, 1];
  A['12-grilles'] = titre('why stop at two grids?') + l.map((n, k) => { const y = 140 + k * 90, c = k ? violet : bleu; return Lg(60, y, 640, y, c, 4) + suite(1, n, max(n - 1, 1), (i) => (n === 1 && i > 1 ? '' : Pt(60 + (580 * i) / (n + 1), y, c, 9))).join(''); }).join('') + rangees(l.map((n, k) => [700, 152 + k * 90, n, k ? violet : bleu]), { s: 40 }) + T(400, 575, 'each grid keeps every other point', { s: 34 });
}
{ // cycle en V
  const p = [[90, 150], [180, 260], [270, 370], [360, 480], [450, 370], [540, 260], [630, 150]], n = ['31', '15', '7', '3'];
  A['14-cycle-v'] = titre('the V-cycle') + suite(0, 3, 3, (k) => Lg(60, 150 + k * 110, 660, 150 + k * 110, clair, 3)).join('') + rangees(n.map((v, k) => [730, 162 + k * 110, v, k ? violet : bleu]), { s: 40 }) + T(730, 105, 'points', { c: gris, s: 32 }) +
    p.slice(1).map((q, i) => Fl(p[i][0] + 15, p[i][1] + (i < 3 ? 18 : -18), q[0] - 15, q[1] + (i < 3 ? -18 : 18), i < 3 ? rouge : violet, 7)).join('') + p.map(([a, b]) => Pt(a, b, vert, 20)).join('') +
    halo(T(150, 420, 'residual', { c: rouge, s: 34 }) + T(520, 420, 'correction', { ...S, c: violet, s: 34 })) + T(400, 560, 'green dots: smoothing', { c: vert, s: 36 });
}
{ // le programme s’appelle lui-même
  const c = (k, t) => Bx(50 + k * 55, 105 + k * 48, 700 - k * 110, 430 - k * 96, k % 2 ? '#fff' : ciel, k ? violet : bleu, 14) + T(75 + k * 55, 143 + k * 48, t, { ...S, c: k ? violet : bleu, s: 31 });
  A['15-recursif'] = titre('cycle calls cycle') + c(0, '255 × 255: smooth, go down') + c(1, '127 × 127: smooth, go down') + c(2, '63 × 63: smooth, go down') + T(400, 316, '…', { s: 44 }) + T(400, 358, 'one point: divide', { c: vert, s: 31 }) +
    T(725 - 110, 426, 'go up, smooth', { ...G, c: violet, s: 31 }) + T(725 - 55, 474, 'go up, smooth', { ...G, c: violet, s: 31 }) + T(725, 522, 'go up, smooth', { ...G, c: bleu, s: 31 }) + T(400, 582, 'each box is one call', { c: gris, s: 32 });
}
{ // facteur stable
  const R = repere(-0.3, 4.1, 0, 1, { x: 110, y: 100, l: 480, h: 370 }), f = lecon.cycle_plaque, N = [15, 31, 63, 127, 255], j = N.map((n) => (0.2 + 0.8 * cos(PI / (n + 1))) ** 4);
  A['16-facteur'] = titre('error left after one cycle') + R.axes + Ch(j.map((v, i) => R.p(i, v)), rouge, 6) + Ch(f.map((v, i) => R.p(i, v)), vert, 7) + f.map((v, i) => Pt(...R.p(i, v), vert, 11) + Pt(...R.p(i, j[i]), rouge, 9)).join('') + rangees(N.map((n, i) => [R.X(i), 508, n])) +
    rangees([[95, R.Y(1) + 11, '1'], [95, R.Y(0) + 11, '0']], G) + T(610, R.Y(0.93), 'four sweeps', { ...S, c: rouge, s: 32 }) + T(610, R.Y(0.93) + 36, 'alone', { ...S, c: rouge, s: 32 }) + T(610, R.Y(0.2), 'V-cycle', { ...S, c: vert, s: 32 }) + T(610, R.Y(0.2) + 36, '≈ 0.19', { ...S, c: vert, s: 32 }) + T(350, 562, 'points per side of the plate', { s: 34 });
}
{ // coût
  const c = [260, 130, 65, 32.5, 16.25];
  let x = 70, s = '';
  c.forEach((l, i) => { s += Bx(x, 400 - l, l, l, i ? lilas : ciel, i ? violet : bleu, 4); x += l + 22; });
  A['17-cout'] = titre('all the coarse grids: one third more') + s + T(200, 285, '1', { c: bleu, s: 56 }) + T(417, 348, '¼', { c: violet, s: 44 }) + T(400, 460, '1 + ¼ + 1/16 + … &lt; 4/3', { s: 44 }) + T(400, 530, 'rod: less than 2; cube: less than 8/7', { c: gris, s: 34 });
}
{ // sens
  const [a, , z] = lecon.sens;
  const L4 = [['same conduction both ways', a.cycles, vert, menthe], ['100 times better vertically', z.cycles, rouge, peche], ['same, coarsened vertically first', z.une_direction, vert, menthe], ['same, each column in one block', z.par_colonnes, vert, menthe]].map((l, i) => [168 + 103 * i, ...l]);
  A['18-sens'] = titre('better one way: the cycle slows down', 40) + T(400, 105, 'cycles to divide the residual by a million', { c: gris, s: 32 }) + L4.map(([y, , v, c, f]) => Bx(60, y, max(v * 1.55, 14), 44, f, c, 6)).join('') + rangees(L4.flatMap(([y, n, v, c]) => [[60, y - 12, n, encre], [60 + v * 1.55 + 22, y + 34, String(v), c]]), { ...S, s: 34 }) + T(400, 575, 'plate of 127 × 127 points', { c: gris, s: 32 });
}
{ // Schwarz alterné
  const X = (v) => 60 + 680 * v, bosse = (t) => sin(PI * t), a = 0.375, b = 0.625;
  const y0 = 390, H = 250;
  const eA = bosse(b), eB = (eA * a) / b; // valeurs aux deux coupes
  const Y = (v) => y0 - H * v;
  A['19-alterne'] = titre('each piece uses its neighbour’s value', 40) + Bx(X(a), 120, X(b) - X(a), 270, '#f1f5fb', 'none', 0) + sol(y0, 680) + Ch(suite(0, 1, 80, (t) => [X(t), Y(bosse(t))]), gris, 4, '4 12') +
    Ch([[X(0), Y(0)], [X(b), Y(eA)]], bleu, 7) + Ch([[X(a), Y(eB)], [X(1), Y(0)]], violet, 7) + Pt(X(b), Y(eA), bleu, 12) + Pt(X(a), Y(eB), violet, 12) +
    Fl(X(0) , 440, X(b), 440, bleu, 6) + Fl(X(1), 480, X(a), 480, violet, 6) + T(X(0), 480, 'piece 1', { ...S, c: bleu, s: 34 }) + T(X(1), 440, 'piece 2', { ...G, c: violet, s: 34 }) + T(400, 365, 'overlap', { c: gris, s: 32 }) + T(400, 560, 'one round leaves 36% of the error', { c: vert, s: 38 });
}
{ // recouvrement et nombre de morceaux
  const s = lecon.schwarz, X = [250, 430, 610], Y = (v) => 440 - v * 4.2;
  const bar = (x, v, c, f) => Bx(x, Y(v), 62, v * 4.2, f, c, 6);
  A['20-ensemble'] = titre('more pieces, more rounds') + Lg(180, 440, 740, 440, gris, 4) + s.map((q, i) => bar(X[i] - 66, q.seuls[0], rouge, peche) + bar(X[i] + 6, q.seuls[1], bleu, ciel)).join('') + rangees(s.flatMap((q, i) => q.seuls.map((v, j) => [X[i] - 35 + 72 * j, Y(v) - 14, v, j ? bleu : rouge])), { s: 34 }) + rangees([2, 4, 8].map((j, i) => [X[i], 485, `${j} × ${j}`]), { s: 36 }) +
    T(60, 470, 'pieces', { ...S, s: 32 }) + T(210, 112, 'red: 1 row shared', { c: rouge, s: 32 }) + T(590, 112, 'blue: 7 rows shared', { c: bleu, s: 32 }) + T(400, 555, 'conjugate gradient, pieces of about 15 × 15 points', { c: gris, s: 29 });
}
{ // grille grossière
  const P = (i, j) => [90 + i * 80, 150 + j * 80];
  let g = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g += Bx(...P(i, j), 80, 80, ciel, bleu, 0);
  for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) g += Pt(...P(i, j), violet, 15);
  const s = lecon.schwarz;
  const l = (y, a, b, c) => [[520, y, a, encre], [610, y, b, rouge], [710, y, c, vert]];
  A['21-grossiere'] = titre('a few points that see everything') + g + T(250, 535, '9 coarse points', { c: violet, s: 34 }) + T(660, 130, 'rounds', { c: gris, s: 32 }) + T(610, 180, 'alone', { c: rouge, s: 30 }) + T(715, 180, '+ coarse', { c: vert, s: 30 }) +
    rangees(s.flatMap((q, i) => l(260 + i * 80, `${[2, 4, 8][i]} × ${[2, 4, 8][i]}`, q.seuls[0], q.avec_grille[0])), { s: 38 }) + T(610, 535, '1 row shared', { c: gris, s: 32 });
}
{ // parallèle
  const c = (x, t) => Bx(x, 150, 140, 110, ciel, bleu) + T(x + 70, 217, t, { c: bleu, s: 32 });
  A['22-parallele'] = titre('one piece per processor') + [25, 228, 431, 634].map((x, i) => c(x, `piece ${i + 1}`)).join('') + [165, 368, 571].map((x) => Fl(x + 4, 185, x + 59, 185, gris, 5) + Fl(x + 59, 225, x + 4, 225, gris, 5)).join('') + T(400, 310, 'neighbours swap only their shared rows', { c: gris, s: 34 }) +
    [95, 298, 501, 704].map((x) => Lg(x, 335, 400, 420, violet, 4)).join('') + Bx(270, 415, 260, 75, lilas, violet) + T(400, 464, 'coarse grid', { c: violet, s: 36 }) + T(400, 555, 'everyone waits for this one', { c: rouge, s: 36 });
}
{ // où s’arrêter
  const R = repereLog(1, 2, 1e-6, 100, { lx: false, z: { x: 130, y: 95, l: 450, h: 375 } }), X = (k) => 130 + (450 * k) / 12.5;
  const tot = grands.total.map((v) => v * grands.erreur_grille);
  A['23-arret'] = titre('after cycle 11, nothing more to gain', 40) + R.grille + R.axes + Lg(130, R.Y(1.33e-5), 580, R.Y(1.33e-5), rouge, 5, '12 10') + Ch(tot.map((v, i) => [X(i + 1), R.Y(v)]), bleu, 6) + tot.map((v, i) => Pt(X(i + 1), R.Y(v), bleu, 9)).join('') +
    rangees([[2, '100'], [0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴'], [-6, '10⁻⁶']].map(([p, t]) => [115, R.Y(10 ** p) + 11, t]), { ...G, s: 30 }) + rangees([1, 5, 11].map((k) => [X(k), 508, k])) + T(355, 562, 'number of V-cycles', { s: 34 }) +
    T(595, R.Y(1.33e-5) - 2, 'error of', { ...S, c: rouge, s: 32 }) + T(595, R.Y(1.33e-5) + 34, 'the grid', { ...S, c: rouge, s: 32 }) + T(330, 190, 'total error, °C', { ...S, c: bleu, s: 34 });
}
{ // multigrille complet
  const n = (k) => 160 + (3 - k) * 105, pts = [[70, 0]], t = [];
  let x = 70;
  for (let g = 1; g <= 3; g++) { x += 34; pts.push([x, g]); t.push(pts.length - 1); for (let v = 0; v < (g === 3 ? 3 : 3); v++) { for (let k = g - 1; k >= 0; k--) { x += 15; pts.push([x, k]); } for (let k = 1; k <= g; k++) { x += 15; pts.push([x, k]); } } }
  const e = 620 / (x - 70), p = pts.map(([a, k]) => [70 + (a - 70) * e, n(k)]);
  A['24-complet'] = titre('full multigrid: start from the bottom', 40) + suite(0, 3, 3, (k) => Lg(60, n(k), 700, n(k), clair, 3)).join('') + rangees([1, 3, 7, 15].map((v, k) => [745, n(k) + 12, v, k === 3 ? bleu : violet]), { s: 38 }) + T(735, 112, 'points', { c: gris, s: 30 }) + Ch(p, violet, 5) + t.map((i) => Ch([p[i - 1], p[i]], vert, 9)).join('') + p.map(([a, b]) => Pt(a, b, violet, 6)).join('') +
    T(400, 540, 'green: a good start for the finer grid', { c: vert, s: 34 }) + T(400, 583, 'then three V-cycles', { c: violet, s: 34 });
}
{ // comparaison
  const l = [['conjugate gradient', '2,177', '43', '55', rouge], ['+ incomplete Cholesky', '677', '21', '75', rouge], ['+ one V-cycle', '5', '0.50', '1.0'], ['direct, good order', '–', '32', '9.5'], ['V-cycles', '11', '0.98', '1.5'], ['full multigrid', '–', '0.37', '0.6', vert], ['sine transform', '–', '–', '0.07', bleu]].map((v, i) => [196 + 53 * i, ...v]);
  A['25-comparer'] = titre('one million points, same error') + rangees([[470, 125, 'rounds'], [625, 125, 'billion op.'], [765, 125, 'seconds']], { ...G, c: gris, s: 28 }) + Lg(30, 145, 770, 145, gris, 4) +
    rangees(l.map(([y, n, , , , c = encre]) => [30, y, n, c]), { ...S, s: 29 }) + rangees(l.flatMap(([y, , t, o, s, c = encre]) => [[470, y, t, c], [605, y, o, c], [755, y, s, c]]), { ...G, s: 34 }) + T(400, 572, 'median times, one computer, one thread', { c: gris, s: 32 });
}
{ // programme et algorithme
  const b = (y, n, v, c, f) => T(60, y - 16, n, { ...S, s: 34 }) + Bx(60, y, v * 260, 62, f, c, 8) + T(60 + v * 260 + 22, y + 45, `${v.toFixed(1)} s`, { ...S, c, s: 42 });
  A['26-programme'] = titre('same algorithm, two programs') + b(170, 'shifted NumPy arrays: easy to read', 1.6, rouge, peche) + b(320, 'sparse matrices, compiled products', 0.6, vert, menthe) + T(400, 470, 'same rounds, same answer', { s: 40 }) + T(400, 535, 'only the program changed', { c: vert, s: 40 });
}
{ // réponse
  const R = repereLog(1e4, 1e7, 0.01, 10, { z: { x: 130, y: 95, l: 440, h: 340 } }), m = [[65025, 0.021, 0.066], [261121, 0.125, 0.276], [1046529, 0.586, 1.258], [4190209, 2.398, 4.407]];
  const trait = (k, c) => Ch(m.map((v) => R.p(v[0], v[k])), c, 5) + m.map((v) => Pt(...R.p(v[0], v[k]), c, 11)).join('');
  A['27-reponse'] = titre('four times the points: about 4 times longer', 36) + R.grille + R.axes + Ch([R.p(5e4, 0.01), R.p(8e6, 1.6)], gris, 4, '12 10') + trait(1, vert) + trait(2, bleu) + rangees(['10 s', '1 s', '0.1 s', '0.01 s'].map((t, i) => [118, R.Y(10 ** (1 - i)) + 11, t]), { ...G, s: 30 }) +
    rangees(['10⁴', '10⁵', '10⁶', '10⁷'].map((t, i) => [R.X(10 ** (4 + i)), 475, t])) + T(350, 520, 'number of points', { s: 34 }) + rangees([[595, 130, 'all included', bleu], [595, 175, 'solving only', vert], [595, 250, 'dashes:', gris], [595, 288, 'linear time', gris]], { ...S, s: 30 }) + T(400, 575, 'full multigrid, smooth uniform plate', { c: vert, s: 34 });
}
export default A;
