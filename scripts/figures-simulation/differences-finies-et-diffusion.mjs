import { avancerMur, murAuDepart, murExact, nombreDeMaille } from '../../src/lib/simulateurs/calculs.ts';
import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, doubleFleche, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';

const B = {};
const mur = (dt, n, theta = 0, cases = 20) => {
  let t = murAuDepart(cases);
  for (let i = 0; i < n; i++) t = avancerMur(t, nombreDeMaille(cases, dt), theta);
  return t;
};
const profil = (R, t) => t.map((v, i) => R.p((20 * i) / (t.length - 1), v));
const exact = (R, s) => suite(0, 20, 60, (x) => R.p(x, murExact(x / 100, s)));
{
  let R = repere(0, 20, 0, 22, { x: 200, y: 90, l: 400, h: 400 });
  B['01-mur'] = Bx(200, 90, 400, 400, peche, 'none', 0) + Lg(200, 90, 200, 490, encre, 6) + Lg(600, 90, 600, 490, encre, 6) + Lg(200, R.Y(20), 600, R.Y(20), rouge, 8) + Pt(200, R.Y(5), bleu, 15) + Pt(600, R.Y(20), rouge, 15) +
    T(100, 300, 'night', { c: bleu }) + T(100, R.Y(5) + 12, '5 °C', { c: bleu, s: 42 }) + T(700, 210, 'room', { c: rouge }) + T(700, R.Y(20) + 14, '20 °C', { c: rouge, s: 42 }) + T(400, 180, 'wall at 20 °C', { c: rouge }) +
    doubleFleche(200, 600, 525) + T(400, 580, '20 cm', { s: 40 }) + T(400, 55, 'the cold arrives on the left', { s: 38 }) + Fl(225, R.Y(5), 330, R.Y(5), bleu, 10);
  B['02-equation'] = Ch(suite(0, 1, 40, (u) => [50 + 320 * u, 390 - 170 * Math.sin(Math.PI * u)]), rouge, 9) + Fl(210, 235, 210, 330, bleu, 10) +
    Ch(suite(0, 1, 40, (u) => [430 + 320 * u, 220 + 170 * Math.sin(Math.PI * u)]), bleu, 9) + Fl(590, 375, 590, 280, rouge, 10) +
    T(210, 460, 'bump: cools', { c: bleu, s: 40 }) + T(590, 460, 'dip: warms', { c: rouge, s: 40 }) + T(400, 80, 'diffusion flattens curves', { s: 42 }) + T(400, 550, 'straight line: nothing changes', { s: 36, c: gris });
  const xs = (i) => 60 + i * 34;
  B['03-maillage'] = Bx(60, 200, 680, 170, peche, 'none', 0) + Array.from({ length: 21 }, (_, i) => Lg(xs(i), 200, xs(i), 370, '#d9a98f', 3) + Pt(xs(i), 285, i % 20 ? bleu : rouge, 9)).join('') +
    T(70, 170, '5 °C', { c: rouge }) + T(730, 170, '20 °C', { c: rouge }) + T(400, 80, '19 unknown temperatures', { c: bleu, s: 42 }) + T(80, 430, 'node 0', { c: rouge }) + T(720, 430, 'node 20', { c: rouge }) +
    Lg(xs(9), 400, xs(10), 400, encre, 7) + Lg(xs(9), 388, xs(9), 412) + Lg(xs(10), 388, xs(10), 412) + T(400, 470, 'Δx = 1 cm', { s: 40 }) + T(400, 520, 'between two nodes', { s: 36 });
  R = repere(-1.3, 1.3, 10, 22, { x: 90, y: 100, l: 620, h: 360 });
  B['04-trois-points'] = Ch([R.p(-1, 12), R.p(0, 19), R.p(1, 20)], clair, 5) + Lg(...R.p(-1, 12), ...R.p(1, 20), gris, 5, '12 10') + Pt(...R.p(-1, 12), bleu, 16) + Pt(...R.p(0, 19), rouge, 16) + Pt(...R.p(1, 20), bleu, 16) +
    Pt(...R.p(0, 16), gris, 12) + Fl(R.X(0), R.Y(18.4), R.X(0), R.Y(16.6), rouge, 8) + T(R.X(-1), R.Y(12) + 60, '12 °C', { c: bleu, s: 40 }) + T(R.X(0), R.Y(19) - 34, '19 °C', { c: rouge, s: 40 }) + T(R.X(1), R.Y(20) - 34, '20 °C', { c: bleu, s: 40 }) +
    T(R.X(0) + 24, R.Y(16) + 44, 'average 16 °C', { c: gris, a: 'start' }) + T(400, 560, 'above its neighbours’ average: it cools', { s: 36 });
  const grille = (x0, y0, n, t, [diag, cote]) => Array.from({ length: n * n }, (_, k) => {
    const i = Math.floor(k / n), j = k % n, d = Math.abs(i - j);
    return Bx(x0 + j * t, y0 + i * t, t - 6, t - 6, d === 0 ? diag : d === 1 ? cote : '#eef2f8', 'none', 6);
  }).join('');
  B['05-lignes'] = grille(40, 110, 7, 58, [rouge, bleu]) + T(240, 75, 'node and neighbours', { s: 36 }) + T(470, 180, 'the node: −2', { c: rouge, a: 'start', s: 38 }) + T(470, 250, 'neighbours: 1', { c: bleu, a: 'start', s: 38 }) +
    T(470, 320, 'the rest: 0', { c: gris, a: 'start', s: 38 }) + T(470, 430, '19 equations', { a: 'start', s: 40 }) + T(470, 480, 'in time', { a: 'start', s: 40 }) + T(400, 575, 'each row is one node', { c: gris });
  R = repere(0, 20, 0, 34, { x: 90, y: 90, l: 620, h: 410 });
  B['06-equilibre'] = R.axes + Ch([R.p(0, 5), R.p(20, 20)], bleu, 8) + Ch(suite(0, 20, 40, (x) => R.p(x, 5 + 0.75 * x + 0.16 * x * (20 - x))), rouge, 8) + [0, 20].map((x) => Pt(...R.p(x, 5 + 0.75 * x), encre, 13)).join('') +
    T(R.X(13), R.Y(9), 'no source: a line', { c: bleu }) + T(R.X(8.5), R.Y(30.5), 'heated wall: a hump', { c: rouge }) + T(R.X(0) + 26, R.Y(5) + 44, '5 °C', { a: 'start' }) + T(R.X(20) + 40, R.Y(20) + 54, '20 °C', { a: 'end' }) +
    T(400, 55, 'once nothing changes any more', { s: 38 }) + T(400, 555, 'depth', { c: gris });
  // Molécules de calcul : colonnes gauche, nœud, droite ; ligne du bas, instant connu ; ligne du haut, instant suivant.
  const molecule = (bas, haut) => {
    const X = [200, 400, 600], yb = 410, yh = 210;
    let s = Lg(110, yb, 690, yb, clair, 5) + Lg(110, yh, 690, yh, clair, 5);
    for (const i of bas) s += Lg(X[i], yb, X[1], yh, gris, 6);
    for (const i of haut) if (i !== 1) s += Lg(X[i], yh, X[1], yh, gris, 6);
    s += [0, 1, 2].map((i) => Pt(X[i], yb, bas.includes(i) ? bleu : clair, 20) + Pt(X[i], yh, haut.includes(i) ? rouge : clair, 20)).join('');
    return s + T(200, 480, 'left', { c: gris }) + T(400, 480, 'node', { c: gris }) + T(600, 480, 'right', { c: gris }) + T(785, yb + 11, 'now', { a: 'end', c: bleu }) + T(785, yh + 11, 'next', { a: 'end', c: rouge });
  };
  B['07-explicite'] = molecule([0, 1, 2], [1]) + T(400, 70, 'three known values', { c: bleu, s: 40 }) + T(400, 125, 'give one new value', { c: rouge, s: 40 }) + T(400, 565, 'explicit scheme', { s: 40 });
  B['08-melange'] = T(400, 70, 'new value = a mix', { s: 42 }) + [['left', 0.48, bleu, ciel], ['node', 0.04, rouge, peche], ['right', 0.48, bleu, ciel]].map(([n, v, c, f], i) =>
    Bx(90 + i * 230, 420 - v * 520, 160, v * 520, f, c, 4) + T(170 + i * 230, 400 - v * 520, `${Math.round(v * 100)} %`, { c, s: 46 }) + T(170 + i * 230, 470, n, { c })).join('') + Lg(60, 420, 740, 420, gris, 4) + T(400, 560, 'r = 0.48', { s: 46 });
  R = repere(0, 5, 0, 22, { x: 110, y: 90, l: 610, h: 400 });
  const couleurs = [gris, bleu, violet, rouge];
  B['09-a-la-main'] = R.axes + [0, 1, 2, 3].map((n) => { const t = mur(60, n).slice(0, 6); return Ch(t.map((v, i) => R.p(i, v)), couleurs[n], 6, n ? '' : '12 10') + (n ? t.map((v, i) => Pt(...R.p(i, v), couleurs[n], 9)).join('') : ''); }).join('') +
    T(R.X(1.75), R.Y(20) - 18, '12.80 after 1 min', { c: bleu, a: 'start', s: 32 }) + Lg(R.X(1.7), R.Y(20) - 10, R.X(1) + 8, R.Y(12.8) - 14, bleu, 3) + T(R.X(1) + 20, R.Y(9.3), '10.84 after 3 min', { c: rouge, a: 'start' }) + T(R.X(2) + 34, R.Y(15.2), '16.27 after 3 min', { c: rouge, a: 'start' }) + T(400, 52, 'the first three minutes', { s: 40 }) +
    ['1', '3', '5'].map((t) => T(R.X(+t), 535, t)).join('') + T(400, 580, 'depth (cm)', { c: gris, s: 32 }) + T(R.X(0) + 14, R.Y(5) + 45, '5 °C', { a: 'start' });
  R = repere(0, 20, 0, 22, { x: 90, y: 90, l: 640, h: 400 });
  B['10-profils'] = R.axes + Ch([R.p(0, 5), R.p(0, 20), R.p(20, 20)], gris, 7, '12 10') + [[3600, bleu], [7200, violet], [21600, rouge]].map(([s, c]) => Ch(exact(R, s), c, 7)).join('') +
    T(R.X(3), R.Y(20) - 14, 'start', { c: gris }) + T(R.X(5), R.Y(14.8), '1 h', { c: bleu, s: 38, a: 'end' }) + T(R.X(9.6), R.Y(9.6), '6 h', { c: rouge, s: 38 }) + T(R.X(15), R.Y(5), '2 h: in between', { c: violet }) + T(400, 52, 'the cold moves in', { s: 40 }) +
    ['0', '10', '20'].map((t) => T(R.X(+t), 535, t)).join('') + T(400, 580, 'depth (cm)', { c: gris, s: 32 });
  const flux = (h) => 1 + 2 * Array.from({ length: 60 }, (_, i) => i + 1).reduce((s, n) => s + (-1) ** n * Math.exp((-n * n * Math.PI ** 2 * 8e-7 * h * 3600) / 0.04), 0);
  R = repere(0, 15, 0, 1.1, { x: 90, y: 100, l: 650, h: 380 });
  B['11-reponse'] = R.axes + Ch(suite(0.1, 15, 150, (h) => R.p(h, flux(h))), rouge, 8) + [[1.93, 0.5, '50 % at 1.9 h'], [4.22, 0.9, '90 % at 4.2 h']].map(([h, v, t]) =>
    Lg(R.X(h), 480, ...R.p(h, v), gris, 4, '10 8') + Pt(...R.p(h, v), rouge, 13) + T(R.X(h) + (v < 0.6 ? 125 : 24), R.Y(v) + (v < 0.6 ? 12 : 44), t, { a: 'start', c: rouge, s: 36 })).join('') + Lg(R.X(13.9), 480, R.X(13.9), 330, bleu, 5, '10 8') +
    T(R.X(13.9), 312, '13.9 h', { c: bleu, s: 36 }) + T(R.X(13.6), 455, 'L²/α', { c: bleu, a: 'end' }) + T(400, 55, 'heat drawn from the room', { s: 40 }) + ['0', '5', '10'].map((t) => T(R.X(+t), 525, t)).join('') + T(400, 575, 'hours', { c: gris });

  R = repere(0, 20, -4, 34, { x: 90, y: 90, l: 640, h: 420 });
  B['12-dents'] = R.axes + Ch(exact(R, 75 * 65), gris, 6, '12 10') + Ch(profil(R, mur(65, 75)), rouge, 6) + profil(R, mur(65, 75)).map((p) => Pt(...p, rouge, 7)).join('') + T(400, 52, '65 s step, after 1 h 21', { s: 40 }) +
    T(R.X(15), R.Y(4), 'dashes: exact solution', { c: gris }) + T(R.X(14), R.Y(28), 'sawteeth', { c: rouge, s: 40 }) + T(400, 565, 'one node too hot, the next too cold', { s: 36 });
  const dent = (y, g, c, n) => { let a = 1, s = ''; for (let i = 0; i < n; i++) { s += Lg(110 + i * 72, y, 110 + i * 72, y - a * 52, c, 20); a *= g; } return Lg(60, y, 740, y, gris, 4) + s; };
  B['13-facteur'] = T(400, 60, 'one tooth, step after step', { s: 40 }) + dent(180, -0.92, vert, 9) + T(400, 300, 'r = 0.48: × (−0.92), fades', { c: vert, s: 36 }) + dent(430, -1.08, rouge, 9) + T(400, 575, 'r = 0.52: × (−1.08), grows', { c: rouge, s: 36 });
  R = repere(0, 180, -1.5, 1.2, { x: 110, y: 90, l: 620, h: 420 });
  const G = (q) => suite(0, 180, 60, (d) => R.p(d, 1 - 4 * q * Math.sin((d * Math.PI) / 360) ** 2));
  const bande = Bx(110, R.Y(1), 620, R.Y(-1) - R.Y(1), menthe, 'none', 0) + T(96, R.Y(1) + 11, '1', { a: 'end' }) + T(96, R.Y(0) + 11, '0', { a: 'end' }) + T(96, R.Y(-1) + 11, '−1', { a: 'end' });
  B['14-von-neumann'] = bande + Ch(G(0.25), vert, 7) + Ch(G(0.5), bleu, 7) + Ch(G(0.6), rouge, 7) + T(720, R.Y(0.2), 'r = 0.25', { c: vert, a: 'end' }) + T(R.X(88), R.Y(-0.62), 'r = 0.5', { c: bleu, a: 'end' }) + T(R.X(135), R.Y(-1.4), 'r = 0.6: out', { c: rouge, a: 'end' }) +
    T(400, 55, 'factor G of each wave', { s: 40 }) + T(110, 565, 'long waves', { a: 'start', c: gris }) + T(730, 565, 'sawteeth', { a: 'end', c: gris });
  B['15-pas-maximal'] = [[2, 250, '250 s'], [1, 62.5, '62.5 s'], [0.5, 15.625, '15.6 s']].map(([d, v, t], i) => Bx(100 + i * 220, 460 - v * 1.2, 150, v * 1.2, ciel, bleu, 4) + T(175 + i * 220, 440 - v * 1.2, t, { c: bleu, s: 42 }) + T(175 + i * 220, 510, `${d} cm`, { s: 38 })).join('') +
    Lg(60, 460, 740, 460, gris, 4) + T(780, 50, 'half the cell,', { a: 'end', s: 40 }) + T(780, 100, 'a step 4 times smaller', { a: 'end', s: 40, c: bleu }) + T(400, 570, 'cell width', { c: gris });
  B['16-lax'] = boite(40, 90, 330, 110, 'consistent', bleu, ciel, 42) + T(205, 245, 'right equation') + T(400, 165, '+', { s: 60 }) + boite(430, 90, 330, 110, 'stable', vert, menthe, 42) + T(595, 245, 'errors stay bounded') + Fl(400, 280, 400, 380, encre, 9) +
    boite(180, 395, 440, 110, 'converges', violet, lilas, 46) + T(400, 560, 'to the exact solution');
  B['17-implicite'] = molecule([1], [0, 1, 2]) + T(400, 70, 'three new values, all unknown', { c: rouge, s: 38 }) + T(400, 125, 'linked to one known value', { c: bleu, s: 38 }) + T(400, 565, 'implicit scheme', { s: 40 });
  B['18-tridiagonal'] = grille(230, 110, 6, 58, [rouge, bleu]) + Fl(190, 120, 190, 440, violet, 10) + Fl(612, 440, 612, 120, vert, 10) + T(170, 290, 'eliminate', { a: 'end', c: violet, s: 32 }) + T(636, 290, 'deduce', { a: 'start', c: vert, s: 36 }) +
    T(400, 62, 'one sweep down, one sweep up', { s: 40 }) + T(400, 540, 'cost: a few operations per node', { s: 36 });
  B['19-crank'] = molecule([0, 1, 2], [0, 1, 2]) + T(400, 80, 'half now, half next', { s: 42 }) + T(400, 565, 'Crank–Nicolson', { s: 40 });
  R = repere(0, 12, -1.5, 1.2, { x: 110, y: 90, l: 620, h: 420 });
  B['20-facteurs'] = bande + Lg(110, R.Y(0), 730, R.Y(0), gris, 3) + Ch(suite(0, 2.5, 10, (z) => R.p(z, 1 - z)), rouge, 8) + Ch(suite(0, 12, 60, (z) => R.p(z, 1 / (1 + z))), vert, 8) + Ch(suite(0, 12, 60, (z) => R.p(z, (1 - z / 2) / (1 + z / 2))), bleu, 8) +
    T(R.X(2.9), R.Y(-1.38), 'explicit: leaves', { c: rouge, a: 'start' }) + T(720, R.Y(0.32), 'implicit Euler: near 0', { c: vert, a: 'end' }) + T(720, R.Y(-0.2), 'Crank–Nicolson: near −1', { c: bleu, a: 'end', s: 32 }) +
    T(400, 55, 'factor G at each step', { s: 40 }) + T(730, 565, 'larger time step →', { a: 'end', c: gris });
  R = repere(0, 20, -5, 22, { x: 90, y: 90, l: 640, h: 420 });
  const cn = mur(3600, 1, 0.5), im = mur(3600, 1, 1);
  B['21-oscille'] = Lg(90, R.Y(5), 730, R.Y(5), gris, 4, '6 10') + Ch(exact(R, 3600), gris, 6, '14 10') + Ch(profil(R, im), vert, 6) + Ch(profil(R, cn), rouge, 6) + profil(R, cn).map((p) => Pt(...p, rouge, 7)).join('') + T(R.X(1.7), R.Y(-3.8), '−3.1 °C', { c: rouge, a: 'start', s: 40 }) +
    T(R.X(14), R.Y(5) + 44, '5 °C outside', { c: gris }) + T(R.X(5.2), R.Y(9), 'Crank–Nicolson', { c: rouge, a: 'start' }) + T(R.X(1), R.Y(19.4), 'exact', { c: gris, a: 'start' }) + T(R.X(9.4), R.Y(14.4), 'implicit Euler', { c: vert, a: 'start' }) +
    T(400, 52, 'one single step of 1 h', { s: 40 }) + T(400, 565, 'depth: 20 cm', { c: gris });
  const lig = (y, n, s1, s2, c, f) => Bx(30, y, 740, 120, f, c) + T(50, y + 72, n, { a: 'start', c, s: 36 }) + T(470, y + 72, s1, { s: 36 }) + T(675, y + 72, s2, { s: 36 });
  B['22-comparer'] = T(570, 62, 'stable?  ·  time error', { s: 36 }) + lig(90, 'explicit', 'r ≤ ½', '∝ Δt', rouge, peche) + lig(235, 'implicit Euler', 'always', '∝ Δt', vert, menthe) + lig(380, 'Crank–Nicolson', 'always', '∝ Δt²', bleu, ciel);
  B['23-inventer'] = boite(40, 70, 330, 110, '1 choose u', bleu, ciel, 40) + boite(430, 70, 330, 110, '2 get source f', violet, lilas, 38) + boite(430, 320, 330, 110, '3 calculate', rouge, peche, 40) + boite(40, 320, 330, 110, '4 compare', vert, menthe, 40) +
    Fl(374, 125, 424, 125) + Fl(595, 186, 595, 314) + Fl(426, 375, 376, 375) + Fl(205, 314, 205, 186, vert) + T(228, 262, 'u is the answer', { a: 'start', c: vert, s: 32 }) + T(400, 530, 'start from the answer', { s: 42 });
  R = repere(0, 1, 0, 1.15, { x: 90, y: 90, l: 640, h: 400 });
  B['24-solution-inventee'] = R.axes + [[0, bleu], [0.5, violet], [1, rouge]].map(([t, c]) => Ch(suite(0, 1, 40, (x) => R.p(x, Math.cos(t) * Math.sin(Math.PI * x))), c, 7)).join('') + suite(0, 1, 10, (x) => Pt(...R.p(x, Math.cos(1) * Math.sin(Math.PI * x)), rouge, 10)).join('') +
    T(R.X(0.5), R.Y(1) - 16, 't = 0', { c: bleu, s: 38 }) + T(R.X(0.5), R.Y(0.88) + 46, 't = 0.5', { c: violet, s: 38 }) + T(R.X(0.5), R.Y(0.54) + 52, 't = 1', { c: rouge, s: 38 }) + T(400, 52, 'u = cos t × sin πx', { s: 42 }) +
    T(R.X(0), 535, '0') + T(R.X(1), 535, '1') + T(400, 560, 'x, from edge to edge', { c: gris });
  R = repere(Math.log10(8), Math.log10(100), -4.4, -1, { x: 110, y: 90, l: 600, h: 400 });
  const Ns = [10, 20, 40, 80];
  const lg = (e) => Ns.map((n, i) => R.p(Math.log10(n), Math.log10(e[i])));
  const [juste, bug] = [lg([5.2e-3, 1.3e-3, 3.2e-4, 8.1e-5]), lg([4.8e-2, 2.2e-2, 1.1e-2, 5.3e-3])];
  B['25-ordre'] = R.axes + Ch(juste, vert, 7) + juste.map((p) => Pt(...p, vert)).join('') + Ch(bug, rouge, 7) + bug.map((p) => Pt(...p, rouge)).join('') + T(R.X(1.72), R.Y(-1.45), 'order 1: a bug', { c: rouge, s: 36 }) + T(R.X(1.25), R.Y(-3.8), 'order 2: as promised', { c: vert, s: 36 }) +
    Ns.map((n) => T(R.X(Math.log10(n)), 535, n)).join('') + T(400, 580, 'number of cells', { c: gris, s: 32 }) + T(400, 52, 'error, log scales', { s: 40 });
  B['26-panne'] = [[90, 'right', vert, menthe], [350, 'wrong', rouge, peche]].map(([y, n, c, f], k) => Bx(30, y, 740, 210, f, c) + T(60, y + 60, n, { a: 'start', c, s: 40 }) + Lg(130, y + 125, 690, y + 125, gris, 5) + Pt(180, y + 125, c, 16) + Pt(640, y + 125, k ? clair : c, 16) +
    T(180, y + 185, 'now') + T(640, y + 185, 'next') + T(420, y + 95, k ? 'source read once' : 'average of both', { c, s: 36 })).join('') + T(400, 58, 'when is the source read?', { s: 40 });
  B['27-verifier-valider'] = Bx(30, 110, 355, 350, ciel, bleu) + Bx(415, 110, 355, 350, menthe, vert) + T(207, 175, 'verification', { c: bleu, s: 42 }) + T(592, 175, 'validation', { c: vert, s: 42 }) + T(207, 280, 'equations') + T(207, 325, 'solved right?') +
    T(592, 280, 'right') + T(592, 325, 'equations?') + T(207, 420, 'mathematics', { c: bleu, s: 32 }) + T(592, 420, 'measurements', { c: vert, s: 32 }) + T(400, 545, 'the first before the second', { s: 40 });
}

export default B;
