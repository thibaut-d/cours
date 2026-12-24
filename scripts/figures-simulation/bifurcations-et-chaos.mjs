import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, croix, coche } from './outils.mjs';
import { deuxDeparts, H, logistique, lorenz, rk4 } from '../../src/lib/simulateurs/lecons/bifurcations-et-chaos.ts';

// Couleurs : stable en bleu (trait plein), instable en rouge (tirets), cycle en vert ; premier calcul en bleu, second en orange.
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const orange = '#c25a00';
const tirets = '16 13';
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 32) => T(400, 582, t, { c, s });
const rond = (x, y, c, k = 12) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k}" fill="#fff" stroke="${c}" stroke-width="5"/>`;
const avance = (f, u, h, n) => { const l = [u]; for (let i = 0; i < n; i++) l.push(rk4(f, l[i], h)); return l; };
/** Points carrés posés sur une grille de pixels, sans doublon : le nuage d’un diagramme de bifurcation. */
const nuage = (pts, c, k = 2) => {
  const vus = new Set(pts.map(([x, y]) => `${Math.round(x / k) * k} ${Math.round(y / k) * k}`));
  return `<path d="${[...vus].map((p) => `M${p}h${k}`).join('')}" stroke="${c}" stroke-width="${k + 0.6}" fill="none"/>`;
};

// --- 1. La lame --------------------------------------------------------------------------------------------------
{ // la lame bombée, et la poussée p
  const lame = (s, c, e, d = '') => Ch(suite(0, 1, 40, (v) => [330 + s * 120 * Math.sin(Math.PI * v) ** 1.5, 130 + 360 * v]), c, e, d);
  A['01-parametre'] = titre('one blade, one push') + Bx(250, 100, 160, 30, gris) + Bx(250, 490, 160, 30, gris) + lame(-1, clair, 9, tirets) + lame(1, bleu, 11) + Pt(450, 310, encre, 26) +
    Fl(640, 310, 490, 310, rouge, 10) + T(565, 280, 'push p', { c: rouge }) + T(120, 300, 'other side', { c: gris, s: 28 }) +
    boite(440, 395, 340, 62, 'x and v: move', bleu, ciel, 30) + boite(440, 470, 340, 62, 'p: you choose it', rouge, peche, 30) + bas('push slowly: what happens?');
}
const pDe = (x) => 2 * x ** 3 - 50 * x;
const xp = 5 / Math.sqrt(3);
const S1 = () => repere(-150, 150, -8, 8, { x: 90, y: 95, l: 660, h: 400 });
const branches = (R) => Ch(suite(-6.1, -xp, 60, (x) => R.p(pDe(x), x)), bleu, 7) + Ch(suite(xp, 6.1, 60, (x) => R.p(pDe(x), x)), bleu, 7) + Ch(suite(-xp, xp, 60, (x) => R.p(pDe(x), x)), rouge, 6, tirets);
const axesP = (R) => R.axes + [-100, 100].map((p) => Lg(R.X(p), 495, R.X(p), 503, gris, 4) + T(R.X(p), 532, String(p).replace('-', '−'), { s: 28 })).join('') + [-5, 0, 5].map((x) => T(80, R.Y(x) + 10, String(x).replace('-', '−'), { ...E, s: 28 })).join('');
{
  const R = S1();
  A['02-suivre'] = titre('where can the blade rest?') + axesP(R) + Lg(R.X(-60), 495, R.X(-60), 140, clair, 4) + branches(R) +
    [[4.23, bleu], [-5.52, bleu]].map(([x, c]) => Pt(...R.p(-60, x), c, 13)).join('') + rond(...R.p(-60, 1.28), rouge) +
    T(640, 200, 'stable', { c: bleu }) + T(R.X(-60) + 175, R.Y(0.6), 'unstable', { ...S, c: rouge }) + T(104, 120, 'rest position (cm)', { ...S, s: 28 }) + T(400, 578, 'push p (cm/s²)', { s: 30 });
}
{ // la poussée totale en fonction de x : trois zéros, puis deux qui se touchent
  const R = repere(-7, 7, -260, 260, { x: 60, y: 90, l: 700, h: 420 });
  const c = (p, col, d = '') => Ch(suite(-6.7, 6.7, 90, (x) => [x, 50 * x - 2 * x ** 3 + p]).filter(([, y]) => Math.abs(y) < 255).map((q) => R.p(...q)), col, 6, d);
  A['03-pli'] = titre('two rest points meet and vanish') + Lg(60, R.Y(0), 760, R.Y(0), gris, 4) + c(0, clair) + c(-4 * xp ** 3, violet) +
    Pt(...R.p(5, 0), bleu, 12) + rond(...R.p(0, 0), rouge) + Fl(R.X(4.75), R.Y(0) - 26, R.X(3.35), R.Y(0) - 26, bleu, 6) + Fl(R.X(0.3), R.Y(0) - 26, R.X(2.45), R.Y(0) - 26, rouge, 6) + Pt(...R.p(xp, 0), violet, 14) +
    T(330, 118, 'total push on the mass', { s: 28 }) + T(R.X(2.6), R.Y(140), 'p = 0', { c: gris }) + T(R.X(2.2), R.Y(-115), 'p = −96.2', { c: violet }) + T(740, R.Y(0) + 42, 'x', { s: 32 }) + bas('at 2.89 cm: the fold');
}
{
  const R = S1();
  const y = (x) => R.Y(x);
  A['04-hysteresis'] = titre('there and back: two paths') + axesP(R) + branches(R) + Fl(R.X(-96.2), y(xp) + 12, R.X(-96.2), y(-5.62), violet, 7) + Fl(R.X(96.2), y(-xp) - 12, R.X(96.2), y(5.62), vert, 7) +
    T(R.X(-90), y(-1.4), 'jump at −96', { ...S, c: violet, s: 30 }) + T(R.X(90), y(1), 'jump at +96', { ...E, c: vert, s: 30 }) + T(104, 120, 'rest position (cm)', { ...S, s: 28 }) + T(400, 578, 'push p (cm/s²)', { s: 30 });
}
{
  const R = repere(-25, 65, -7, 7, { x: 80, y: 95, l: 680, h: 400 });
  A['05-fourche'] = titre('one rest point becomes three') + R.axes + Ch([R.p(-25, 0), R.p(0, 0)], bleu, 8) + Ch([R.p(0, 0), R.p(65, 0)], rouge, 6, tirets) + [1, -1].map((s) => Ch(suite(0, 5.7, 50, (x) => R.p(2 * x * x, s * x)), bleu, 8)).join('') +
    [0, 50].map((k) => T(R.X(k), 532, k, { s: 28 })).join('') + [-5, 0, 5].map((x) => T(70, R.Y(x) + 10, String(x).replace('-', '−'), { ...E, s: 28 })).join('') + Pt(...R.p(50, 5), bleu, 13) + Pt(...R.p(50, -5), bleu, 13) +
    T(R.X(-12), R.Y(0.8), 'straight', { c: bleu, s: 30 }) + T(R.X(22), R.Y(4.6), 'bent', { c: bleu, s: 30 }) + T(R.X(45), R.Y(0.7), 'unstable', { c: rouge, s: 30 }) + T(400, 578, 'squeezing k (1/s²)', { s: 30 });
}

// --- 2. Le cycle -------------------------------------------------------------------------------------------------
const vent = (a, q = 0.001, s = 0) => ([x, v]) => [v, -100 * x + a * v - q * v ** 3 - s * v ** 5];
{ // poussée du vent moins freinage, selon la vitesse
  const R = repere(-27, 27, -5, 5, { x: 60, y: 90, l: 680, h: 420 }), f = (v) => 0.3 * v - 0.001 * v ** 3, z = Math.sqrt(300);
  const aire = (l, c) => `<path d="M${l.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z" fill="${c}"/>`;
  const pousse = (s) => aire(suite(0, s * z, 40, (v) => R.p(v, f(v))), menthe), freine = (s) => aire([...suite(s * z, s * 22.6, 30, (v) => R.p(v, Math.max(-5, Math.min(5, f(v))))), R.p(s * 22.6, 0)], peche);
  A['06-vent'] = titre('slow: pushed; fast: braked') + pousse(1) + pousse(-1) + freine(1) + freine(-1) + Lg(60, R.Y(0), 740, R.Y(0), gris, 4) + Lg(R.X(0), 100, R.X(0), 505, gris, 4) + Ch(suite(-22.6, 22.6, 100, (v) => R.p(v, f(v))), encre, 7) +
    T(R.X(10), R.Y(2.6), 'pushed', { c: vert }) + T(R.X(13.5), R.Y(-3.4), 'braked', { c: rouge }) + T(R.X(17.3) + 8, R.Y(0) - 16, '17', { ...S, s: 28 }) + T(R.X(0) + 14, 112, 'wind minus friction (cm/s²)', { ...S, s: 28 }) + bas('speed v (cm/s), with a = 0.3', encre, 30);
}
{
  const R = repere(-0.6, 0.6, -13, 13, { x: 60, y: 90, l: 680, h: 420 });
  const paire = (a, c, k = 13) => Pt(...R.p(a / 2, 10), c, k) + Pt(...R.p(a / 2, -10), c, k);
  A['07-hopf'] = titre('a pair crosses the line') + Bx(60, 90, 340, 420, ciel, 'none', 0) + Bx(400, 90, 340, 420, peche, 'none', 0) + Lg(60, R.Y(0), 740, R.Y(0), gris, 3) + Lg(400, 90, 400, 510, encre, 6) +
    [10, -10].map((y) => Fl(R.X(-0.25), R.Y(y), R.X(-0.05), R.Y(y), gris, 5) + Fl(R.X(0.05), R.Y(y), R.X(0.25), R.Y(y), gris, 5)).join('') + paire(-0.6, bleu) + paire(0, encre) + paire(0.6, rouge) +
    T(225, 230, 'a &lt; 0: comes', { c: bleu }) + T(225, 270, 'back to rest', { c: bleu }) + T(575, 230, 'a > 0: moves', { c: rouge }) + T(575, 270, 'away from rest', { c: rouge }) + T(R.X(0) + 24, R.Y(10) + 48, '+10i', { ...S, s: 30 }) + T(R.X(0) + 24, R.Y(-10) - 28, '−10i', { ...S, s: 30 }) + bas('real part of the eigenvalues: a/2', encre, 30);
}
{ // a = 3 : un départ dedans, un dehors
  const k = 25, c = [400, 312], p = ([x, v]) => [c[0] + k * x, c[1] - (k * v) / 10];
  const l1 = avance(vent(3), [0.5, 0], 0.005, 700), l2 = avance(vent(3), [9.6, 0], 0.005, 700), fin = avance(vent(3), l1.at(-1), 0.005, 130);
  A['08-cycle-limite'] = titre('two starts, one loop') + Lg(110, c[1], 690, c[1], clair, 4) + Lg(c[0], 90, c[0], 535, clair, 4) + Ch(l1.slice(0, 520).map(p), bleu, 4) + Ch(l2.slice(0, 260).map(p), orange, 4) + Ch(fin.map(p), vert, 10) + Pt(...p([0.5, 0]), bleu, 12) + Pt(...p([9.6, 0]), orange, 12) +
    T(792, 270, 'from outside', { ...E, c: orange, s: 28 }) + T(90, 150, 'limit', { ...S, c: vert }) + T(90, 188, 'cycle', { ...S, c: vert }) + T(700, 352, 'x', { s: 30 }) + T(c[0] + 14, 108, 'v / 10', { ...S, s: 30 }) + T(60, 490, 'from inside', { ...S, c: bleu, s: 30 }) + bas('drawn with a = 3', gris, 30);
}
const tailleCycle = (a) => { const l = avance(vent(a), [Math.sqrt((4 * a) / 0.003) / 10, 0], 0.005, 6000).slice(-300); return Math.max(...l.map(([x]) => Math.abs(x))); };
{
  const R = repere(-1.5, 10.5, 0, 14, { x: 90, y: 95, l: 660, h: 400 });
  A['09-taille'] = titre('the cycle starts tiny') + R.axes + Ch([R.p(-1.5, 0), R.p(0, 0)], bleu, 9) + Ch(suite(0, 1, 60, (s) => R.p(10.4 * s * s, Math.sqrt((4 * 10.4 * s * s) / 0.003) / 10)), vert, 6) + [0.3, 1.2, 3, 6, 10].map((a) => rond(...R.p(a, tailleCycle(a)), encre)).join('') +
    [0, 5, 10].map((a) => T(R.X(a), 532, a, { s: 28 })).join('') + [2, 4].map((a) => T(80, R.Y(a) + 10, a, { ...E, s: 28 })).join('') + T(R.X(5.2), R.Y(5.4), 'line: formula', { ...S, c: vert, s: 30 }) + T(R.X(5.2), R.Y(3.8), 'rings: simulation', { ...S, s: 30 }) + T(20, 85, 'cycle size (cm)', { ...S, s: 28 }) + T(400, 578, 'wind a (1/s)', { s: 30 });
}
{ // naissance brutale : a·W − … : W = V²
  const R = repere(-0.17, 0.07, 0, 3.2, { x: 80, y: 95, l: 680, h: 400 }), q = 0.001, s = 2e-6;
  const W = (a, sg) => (0.75 * q + sg * Math.sqrt(0.5625 * q * q + 2.5 * s * a)) / (1.25 * s), t = (a, sg) => Math.sqrt(Math.max(0, W(a, sg))) / 10;
  A['10-brutale'] = titre('the other birth: a sudden one') + R.axes + Ch([R.p(-0.17, 0), R.p(0, 0)], bleu, 9) + Ch([R.p(0, 0), R.p(0.07, 0)], rouge, 7, tirets) + Ch(suite(0, 1, 60, (v) => R.p(-0.1125 + 0.1795 * v * v, t(-0.1125 + 0.1795 * v * v, 1))), vert, 8) + Ch(suite(0, 1, 60, (v) => R.p(-0.1125 * (1 - v * v), t(-0.1125 * (1 - v * v), -1))), rouge, 6, tirets) +
    Fl(R.X(0), R.Y(0.1), R.X(0), R.Y(2.35), violet, 6) + Fl(R.X(-0.1125), R.Y(1.6), R.X(-0.1125), R.Y(0.1), violet, 6) + T(R.X(0) + 14, R.Y(1.3), 'jump', { ...S, c: violet }) + T(R.X(-0.12), R.Y(0.7), 'drop', { ...E, c: violet }) + T(R.X(-0.05), R.Y(2.62), 'big cycle', { c: vert }) + T(R.X(-0.14), R.Y(0.18), 'rest', { c: bleu }) +
    [-0.1, 0].map((a) => T(R.X(a), 532, String(a).replace('-', '−'), { s: 28 })).join('') + T(20, 85, 'size (cm)', { ...S, s: 28 }) + T(400, 578, 'wind a (1/s)', { s: 30 });
}
{ // dans le plan, une spirale se piège elle-même
  const c = [205, 300], sp = suite(0, 6 * Math.PI, 240, (u) => { const k = 75 + 95 * Math.exp(-u / 6); return [c[0] + k * Math.cos(u), c[1] - k * Math.sin(u)]; });
  const boucle = suite(0, 2 * Math.PI, 80, (u) => [c[0] + 72 * Math.cos(u), c[1] - 72 * Math.sin(u)]);
  A['11-plan'] = titre('no room for chaos in a plane') + Bx(20, 95, 370, 420, '#f5f9ff', clair) + Bx(410, 95, 370, 420, '#fbf6ff', clair) + Ch(sp, bleu, 5) + Ch(boucle, vert, 8) + T(205, 145, 'two numbers', { s: 32 }) + T(205, 497, 'no crossing: a loop', { s: 30, c: bleu }) +
    Ch([[450, 400], [740, 210]], violet, 9) + `<path d="M450 210L740 400" stroke="#fbf6ff" stroke-width="34"/>` + Ch([[450, 210], [740, 400]], orange, 9) + T(595, 145, 'three numbers', { s: 32 }) + T(595, 497, 'it can pass over', { s: 30, c: orange }) + bas('smooth equation, no clock in it', gris, 30);
}

// --- 3. La suite logistique --------------------------------------------------------------------------------------
{
  const R = repere(0, 14, 0, 1, { x: 90, y: 100, l: 660, h: 390 }), l = logistique(2.8, 0.05, 15);
  A['12-suite'] = titre('one rule, every year (r = 2.8)') + R.axes + Lg(R.X(0), R.Y(1 - 1 / 2.8), R.X(14), R.Y(1 - 1 / 2.8), clair, 5, tirets) + Ch(l.map((x, n) => R.p(n, x)), clair, 4) + l.map((x, n) => Pt(...R.p(n, x), bleu, 12)).join('') +
    [0, 1].map((v) => T(78, R.Y(v) + 10, v, { ...E, s: 28 })).join('') + [0, 5, 10].map((n) => T(R.X(n), 528, n, { s: 28 })).join('') + T(R.X(0.3), 135, 'full pond: 1', { ...S, c: gris, s: 28 }) + T(R.X(10), R.Y(0.76), 'settles: 0.643', { c: bleu, s: 30 }) + T(R.X(2.6), R.Y(0.12), 'few fish: grows', { ...S, s: 30 }) + T(400, 575, 'year n', { s: 30 });
}
{
  const R = repere(0, 1, 0, 1, { x: 190, y: 90, l: 430, h: 430 }), f = (x) => 2.8 * x * (1 - x), l = logistique(2.8, 0.1, 14);
  const t = [R.p(l[0], 0)];
  for (let i = 0; i + 1 < l.length; i++) t.push(R.p(l[i], l[i + 1]), R.p(l[i + 1], l[i + 1]));
  A['13-toile'] = titre('up to the curve, across to the line') + R.axes + Ch([R.p(0, 0), R.p(1, 1)], gris, 5) + Ch(suite(0, 1, 60, (x) => R.p(x, f(x))), encre, 7) + Ch(t, bleu, 4) + Pt(...R.p(0.1, 0), bleu, 12) + Pt(...R.p(1 - 1 / 2.8, 1 - 1 / 2.8), vert, 14) +
    T(R.X(0.1), 555, '0.1', { c: bleu, s: 28 }) + T(R.X(0.7), R.Y(0.86), 'next = this', { ...E, c: gris, s: 28 }) + T(635, R.Y(0.64) + 10, 'fixed: 0.643', { ...S, c: vert, s: 26 + 2 }) + T(180, R.Y(0.95), 'next', { ...E, s: 30 }) + T(180, R.Y(0.95) + 34, 'year', { ...E, s: 30 }) + T(R.X(0.72), 555, 'this year', { s: 30 });
}
{
  const p = (r, y, c) => { const R = repere(0, 19, 0.2, 1, { x: 210, y, l: 560, h: 180 }), l = logistique(r, 0.2, 20, 5000); return Lg(210, y + 180, 770, y + 180, gris, 4) + Ch(l.map((x, n) => R.p(n, x)), clair, 4) + l.map((x, n) => Pt(...R.p(n, x), c, 9)).join(''); };
  A['14-doublement'] = titre('two values, then four') + p(3.2, 95, bleu) + p(3.5, 325, violet) + T(20, 170, 'r = 3.2', { ...S, c: bleu }) + T(20, 212, '2 values', { ...S, c: bleu, s: 30 }) + T(20, 400, 'r = 3.5', { ...S, c: violet }) + T(20, 442, '4 values', { ...S, c: violet, s: 30 }) + bas('years, long after the start', gris, 30);
}
/** Valeurs visitées pour chaque r, le début jeté. */
const colonnes = (R, r0, r1, n, garder) => suite(r0, r1, n, (r) => logistique(r, 0.2, garder, 2000).map((x) => R.p(r, x))).flat();
{
  const R = repere(2.8, 4, 0, 1, { x: 80, y: 95, l: 690, h: 400 });
  A['15-diagramme'] = titre('what remains, for each r') + R.axes + nuage(colonnes(R, 2.8, 4, 345, 120), encre) + [3, 3.45, 4].map((r) => T(R.X(r), 532, r, { s: 28 })).join('') + [0, 1].map((x) => T(70, R.Y(x) + 10, x, { ...E, s: 28 })).join('') +
    T(R.X(2.92), R.Y(0.78), '1 value', { c: bleu, s: 30 }) + T(R.X(3.2), R.Y(0.93), '2', { c: bleu }) + T(R.X(3.3), R.Y(0.2), 'chaos starts', { c: rouge, s: 30 }) + Fl(R.X(3.48), R.Y(0.21), R.X(3.57), R.Y(0.21), rouge, 5) + T(400, 576, 'setting r', { s: 30 });
}
{
  const R = repereLog(1, 10000, 1e-4, 1, { z: { x: 130, y: 95, l: 620, h: 390 } });
  const c = (r, col) => Ch(logistique(r, 0.2, 10001).map((x, n) => [n, Math.abs(x - 1 + 1 / r)]).filter(([n, e]) => n >= 1 && e > 1e-4 && (n < 60 || n % Math.ceil(n / 60) === 0) && (r === 3 ? n % 2 === 0 || n < 3 : true)).map((q) => R.p(...q)), col, 6);
  A['16-transitoire'] = titre('how long should you wait?') + R.grille + R.axes + c(2.8, bleu) + c(3, rouge) + [[1, '1'], [100, '100'], [10000, '10,000']].map(([n, t]) => T(R.X(n) - (n > 1000 ? 25 : 0), 524, t, { s: 28 })).join('') + [[1e-4, '0.0001'], [1, '1']].map(([e, t]) => T(120, R.Y(e) + 10, t, { ...E, s: 28 })).join('') +
    halo(T(R.X(70), R.Y(0.0012), 'r = 2.8', { ...S, c: bleu })) + halo(T(R.X(250), R.Y(0.03), 'r = 3: very slow', { ...S, c: rouge, s: 30 })) + halo(T(735, 125, 'gap to the fixed value', { ...E, s: 28 })) + T(430, 572, 'years', { s: 30 });
}
{
  const R = repere(3.81, 3.87, 0, 1, { x: 80, y: 95, l: 690, h: 400 }), X = R.X(1 + Math.sqrt(8));
  A['17-fenetres'] = titre('order returns inside the chaos') + Bx(X, 95, R.X(3.8415) - X, 400, menthe, 'none', 0) + R.axes + nuage(colonnes(R, 3.81, 3.87, 345, 120), encre) + [3.82, 3.84, 3.86].map((r) => T(R.X(r), 532, r, { s: 28 })).join('') + [0, 1].map((x) => T(70, R.Y(x) + 10, x, { ...E, s: 28 })).join('') +
    halo(T((X + R.X(3.8415)) / 2, R.Y(0.71), '3 values', { c: vert, s: 32 })) + T(400, 576, 'setting r (zoom)', { s: 30 });
}

// --- 4. Deux départs ---------------------------------------------------------------------------------------------
{
  const R = repere(0, 34, 0, 1, { x: 80, y: 130, l: 680, h: 360 }), a = logistique(3.9, 0.35, 35), b = logistique(3.9, 0.350001, 35);
  A['18-voisins'] = titre('same rule, almost the same start') + R.axes + Ch(b.map((x, n) => R.p(n, x)), orange, 9) + Ch(a.map((x, n) => R.p(n, x)), bleu, 4) + Lg(R.X(21), 125, R.X(21), 490, violet, 4, tirets) +
    T(R.X(10), 112, 'together', { c: encre }) + T(R.X(28), 112, 'apart', { c: violet }) + [0, 10, 20, 30].map((n) => T(R.X(n), 526, n, { s: 28 })).join('') + T(300, 575, '0.350000', { c: bleu, s: 30 }) + T(510, 575, '0.350001', { c: orange, s: 30 }) + T(738, 575, 'years', { s: 28 });
}
{ // écart de la suite, 1e-6 au départ, moyenne géométrique sur 200 départs
  const R = repereLog(0, 40, 1e-6, 1, { lx: false, z: { x: 120, y: 95, l: 640, h: 395 } }), N = 200;
  const m = suite(0, 40, 40, () => 0);
  for (let k = 0; k < N; k++) { const x = 0.1 + (0.8 * k) / N, a = logistique(3.9, x, 41, 0), b = logistique(3.9, x + 1e-6, 41, 0); a.forEach((v, n) => { m[n] += Math.log(Math.max(1e-16, Math.abs(v - b[n]))) / N; }); }
  A['19-lyapunov'] = titre('a small gap grows by a factor') + R.grille + R.axes + Lg(...R.p(0, 1e-6), ...R.p(27, 1e-6 * Math.exp(0.496 * 27)), vert, 6, tirets) + m.map((v, n) => Pt(...R.p(n, Math.exp(v)), encre, 8)).join('') +
    [[1e-6, '10⁻⁶'], [1, '1']].map(([v, t]) => T(110, R.Y(v) + 10, t, { ...E, s: 28 })).join('') + [0, 20, 40].map((n) => T(R.X(n), 526, n, { s: 28 })).join('') + halo(T(R.X(14), R.Y(2e-5), 'slope λ: ×1.6 a year', { ...S, c: vert, s: 30 })) + halo(T(R.X(27), R.Y(0.015), 'then it stops', { ...S, c: rouge, s: 30 })) + halo(T(138, 125, 'typical gap', { ...S, s: 28 })) + T(440, 574, 'years', { s: 30 });
}
{
  const l = [['doubling', 0, 1, 1], ['r = 3.2', 1, 0, 0], ['r = 3.9', 1, 1, 1]], x = [350, 520, 700];
  A['20-chaos'] = titre('chaos needs all three') + ['bounded', 'sensitive', 'no cycle'].map((t, i) => T(x[i], 145, t, { s: 32 })).join('') +
    l.map(([n, ...v], i) => Bx(20, 180 + i * 115, 760, 98, i === 2 ? menthe : '#f1f5fb', i === 2 ? vert : clair) + T(45, 242 + i * 115, n, { ...S }) + v.map((o, j) => (o ? coche(x[j], 230 + i * 115) : croix(x[j], 230 + i * 115, 14))).join('')).join('') + bas('and no chance anywhere', vert);
}
{ // un rouleau d’air
  const c = [255, 310], arc = (u, v) => Ch(suite(u, v, 40, (w) => [c[0] + 150 * Math.cos(w), c[1] - 110 * Math.sin(w)]), violet, 9);
  A['21-lorenz'] = titre('air heated from below') + Bx(40, 100, 430, 48, ciel, bleu, 8) + T(255, 135, 'cold', { c: bleu }) + Bx(40, 470, 430, 48, peche, rouge, 8) + T(255, 505, 'warm', { c: rouge }) + arc(0.15, 1.5) + arc(1.75, 3.05) + arc(3.3, 4.6) + arc(4.9, 6.1) +
    `<path d="M405 345L385 300H425Z" fill="${violet}"/><path d="M105 275L85 320H125Z" fill="${violet}"/>` + T(500, 180, 'x: turning speed', { ...S, s: 30, c: violet }) + T(500, 260, 'y, z: how the', { ...S, s: 30 }) + T(500, 298, 'heat is spread', { ...S, s: 30 }) + T(500, 380, 'ρ: heating', { ...S, s: 34, c: rouge }) + T(500, 420, '(the setting)', { ...S, s: 30, c: rouge }) + bas('three numbers, no unit', gris, 30);
}
{
  const R = repere(-25, 25, 0, 50, { x: 90, y: 95, l: 660, h: 400 }), { a } = deuxDeparts(28, 0.001, [5, 5, 20], 1.6), p = R.p(5, 20);
  A['22-question'] = titre('when will they part?') + R.axes + Ch(a.map((u) => R.p(u[0], u[2])), bleu, 6) + Pt(p[0] + 7, p[1] + 5, orange, 11) + Pt(...p, bleu, 11) + T(p[0] - 24, p[1] + 60, 'two starts', { s: 30 }) + T(p[0] - 24, p[1] + 98, 'gap 0.001', { s: 30, c: orange }) + T(R.X(-15), R.Y(30), '?', { s: 120, c: violet }) + T(400, 545, 'x', { s: 30 }) + T(60, 300, 'z', { s: 30 });
}

// --- 5. Ce qui reste ---------------------------------------------------------------------------------------------
{
  const R = repereLog(0, 24, 1e-8, 100, { lx: false, z: { x: 120, y: 95, l: 640, h: 395 } }), l = 0.906;
  A['23-horizon'] = titre('100 times better, 5 more') + R.grille + R.axes + Lg(R.X(0), R.Y(5), R.X(24), R.Y(5), rouge, 5, tirets) + [[1e-4, bleu, 12], [1e-6, violet, 17], [1e-8, vert, 22]].map(([d, c, t]) => Lg(...R.p(0, d), ...R.p(Math.log(5 / d) / l, 5), c, 7) + Pt(...R.p(Math.log(5 / d) / l, 5), c, 12) + T(R.X(Math.log(5 / d) / l), R.Y(5) - 26, t, { c })).join('') +
    [[1e-8, '10⁻⁸'], [1e-6, '10⁻⁶'], [1e-4, '10⁻⁴']].map(([v, t]) => T(110, R.Y(v) + 10, t, { ...E, s: 28 })).join('') + T(R.X(0.4), R.Y(5) - 14, 'tolerance: 5', { ...S, c: rouge, s: 28 }) + T(R.X(12), 528, 'time', { s: 30 }) + bas('starting gap on the left, ρ = 28', gris, 30);
}
const etats = (n, pas = 100, rho = 28) => { let u = [5, 5, 20]; const l = [], f = lorenz(rho); for (let i = 0; i < 3000 + n * pas; i++) { if (i >= 3000 && (i - 3000) % pas === 0) l.push(u); u = rk4(f, u, H); } return l; };
{
  const t = etats(501, 150).map((u) => deuxDeparts(28, 1e-4, u, 30).separation * H), h = Array(25).fill(0);
  for (const v of t) h[Math.floor(v)]++;
  const m = Math.max(...h), R = repere(4, 25, 0, m, { x: 60, y: 130, l: 690, h: 350 });
  console.log('24-loterie : part entre 8 et 15 :', t.filter((v) => v > 8 && v < 15).length / t.length, 'min', Math.min(...t), 'max', Math.max(...t));
  A['24-variable'] = titre('same gap, 501 starting states') + h.map((n, i) => (n ? Bx(R.X(i) + 2, R.Y(n), R.X(1) - R.X(0) - 4, R.Y(0) - R.Y(n), i >= 8 && i < 15 ? bleu : '#9db8dd', 'none', 3) : '')).join('') + Lg(60, 480, 750, 480, gris, 4) + [5, 10, 15, 20].map((v) => T(R.X(v), 518, v, { s: 28 })).join('') +
    T(R.X(11.5), 112, 'nine out of ten: 8 to 15', { c: bleu, s: 30 }) + T(R.X(19.5), R.Y(m * 0.3), 'a few: later', { c: gris, s: 28 }) + bas('time when the gap reaches 5', encre, 30);
}
{
  const R = repere(-22, 22, 0, 50, { x: 60, y: 85, l: 680, h: 440 }), l = avance(lorenz(28), etats(1)[0], H, 4500);
  A['25-attracteur'] = titre('it stays here, never the same way') + Ch(l.map((u) => R.p(u[0], u[2])), bleu, 2) + T(400, 575, 'x', { s: 30 }) + T(40, 320, 'z', { s: 30 }) + T(400, 118, 'ρ = 28', { s: 32, c: gris });
}
{
  const b = (y, v, t, c, f, e = v) => T(30, y - 14, t, { ...S, s: 32 }) + Bx(30, y, v * 15, 58, f, c, 8) + T(30 + v * 15 + 18, y + 42, e, { ...S, c, s: 36 });
  A['26-erreurs'] = titre('three small errors, one effect') + b(140, 8.5, 'start moved by 0.001', bleu, ciel, '8 to 9') + b(275, 12, 'time step halved', violet, lilas) + b(410, 35, 'same sums, other order', rouge, peche, 'about 35') + bas('median time before the runs part', encre, 30);
}
{ // 24 départs : la valeur de z à la fin, et sa moyenne
  const R = repere(0, 1, 0, 50, { x: 90, y: 100, l: 660, h: 400 }), f = lorenz(28);
  const pts = etats(24, 170).map((u) => { let s = 0; for (let i = 0; i < 10000; i++) { u = rk4(f, u, H); s += u[2]; } return [u[2], s / 10000]; });
  console.log('27-moyennes : fin', Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), 'moyenne', Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1])));
  A['27-moyennes'] = titre('one value, or an average?') + R.axes + pts.map(([z, m], i) => Pt(R.X(0.06 + (0.36 * i) / 23), R.Y(z), orange, 9) + Pt(R.X(0.58 + (0.36 * i) / 23), R.Y(m), bleu, 9)).join('') + [0, 25, 50].map((v) => T(80, R.Y(v) + 10, v, { ...E, s: 28 })).join('') +
    T(R.X(0.24), 540, 'z at time 100', { c: orange, s: 32 }) + T(R.X(0.76), 540, 'average of z', { c: bleu, s: 32 }) + T(R.X(0.76), R.Y(30), 'between 23 and 24', { c: bleu, s: 30 }) + T(30, 85, 'z', { s: 32 }) + bas('24 starting states', gris, 28);
}
{
  const l = (x, y, t, o) => (o ? coche(x, y - 10) : croix(x, y - 10, 13)) + T(x + 34, y, t, { ...S, s: 30 });
  A['28-reponse'] = titre('no chance, yet unpredictable') + Bx(20, 95, 370, 420, peche, rouge) + Bx(410, 95, 370, 420, menthe, vert) + T(205, 155, 'lost with time', { c: rouge }) + T(595, 155, 'kept', { c: vert }) +
    l(55, 260, 'the exact state', 0) + l(55, 350, 'the exact dates', 0) + l(445, 260, 'the zone visited', 1) + l(445, 350, 'long averages', 1) + l(445, 440, 'how often', 1) + bas('better data only delays the loss', encre, 32);
}

export default A;
