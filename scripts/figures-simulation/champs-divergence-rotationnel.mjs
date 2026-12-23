import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, cercle, halo } from './outils.mjs';
import { carte, cisaille, eventail, tourbillon } from '../../src/lib/simulateurs/lecons/champs-divergence-rotationnel.ts';
import { altitude, gradient, ligneDeNiveau } from '../../src/lib/simulateurs/lecons/plusieurs-variables.ts';

// Couleurs : vent en bleu, normale n et flux en vert, marche u et circulation en rouge, valeurs du point suivi en violet ;
// boucle en encre, relief en gris. A = (−50 ; 25), B = (50 ; −25).
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const pale = '#9db9e2';
const titre = (t, s = 42) => T(400, 60, t, { s });
const aire = (pts, f, b = 'none', e = 3) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
/** Flèche centrée en (x ; y), proportionnelle au vent. */
function fleche(R, champ, x, y, k, c = bleu, e = 5) {
  const [a, b] = champ(x, y), [p, q] = [R.p(x - (k * a) / 2, y - (k * b) / 2), R.p(x + (k * a) / 2, y + (k * b) / 2)];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (l < 5) return Pt(...R.p(x, y), c, 4);
  const t = Math.min(20, l * 0.6), [u, v] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  return Lg(...p, q[0] - u * t, q[1] - v * t, c, e) + aire([q, [q[0] - u * t - v * t * 0.5, q[1] - v * t + u * t * 0.5], [q[0] - u * t + v * t * 0.5, q[1] - v * t - u * t * 0.5]], c);
}
const CARTE = { x: 40, y: 90, l: 720, h: 432 };
const plan = (z = CARTE) => repere(-100, 100, -60, 60, z);
const vents = (R, champ, k, { c = bleu, e = 5, xs = suite(-90, 90, 9, (v) => v), ys = suite(-50, 50, 5, (v) => v), garde = () => true } = {}) =>
  xs.flatMap((x) => ys.filter((y) => garde(x, y)).map((y) => fleche(R, champ, x, y, k, c, e))).join('');
const carre = (R, x, y, c, coul = encre, e = 7, f = 'none') => aire([[x - c / 2, y - c / 2], [x + c / 2, y - c / 2], [x + c / 2, y + c / 2], [x - c / 2, y + c / 2]].map((p) => R.p(...p)), f, coul, e);
const et = (R, x, y, dx, dy, t, o = {}) => halo(T(R.X(x) + dx, R.Y(y) + dy, t, { s: 44, ...o }));
/** Trajet de l’air depuis (x ; y), dans le sens du temps ou à rebours. */
function trajet(x, y, sens, n = 1200, h = 0.03) {
  const pts = [[x, y]];
  for (let i = 0; i < n; i++) {
    const [a, b] = carte(x, y), [c, d] = carte(x + (sens * h * a) / 2, y + (sens * h * b) / 2);
    x += sens * h * c; y += sens * h * d;
    if (Math.abs(x) > 100 || Math.abs(y) > 60) break;
    pts.push([x, y]);
  }
  return pts;
}
const lignes = (R, pas = 100, c = '#a9b4c4') => suite(0, 3000, 3000 / pas, (n) => ligneDeNiveau(altitude, [-3, 3, -3, 3], n, 60).map((l) => Ch(l.map((p) => R.p(p.x, p.y)), c, 3)).join('')).join('');

{
  const R = repere(-3, 3, -3, 3, { x: 170, y: 90, l: 460, h: 460 }), un = (x, y, t, dy = -24) => Pt(...R.p(x, y), encre, 13) + et(R, x, y, 0, dy, t);
  F['01-champ-scalaire'] = titre('one number at each point') + lignes(R) + un(2, 2, '780 m') + un(0, 0, '1,000 m') + un(-2, -1, '1,280 m') + un(1, -2, '1,220 m', 52) +
    Fl(30, 535, 120, 535, gris, 5) + T(75, 577, 'east', { c: gris }) + Fl(30, 535, 30, 445, gris, 5) + T(44, 465, 'north', { ...S, c: gris });
}
{
  const R = plan();
  F['02-champ-vectoriel'] = titre('one arrow at each point') + Bx(40, 90, 720, 432, 'none', clair, 0) + vents(R, carte, 1.35) + Pt(...R.p(-50, 25), encre, 12) + Pt(...R.p(50, -25), encre, 12) + et(R, -50, 25, 24, 0, 'A', S) + et(R, 50, -25, -24, 26, 'B', G) + T(400, 575, 'a map of 200 m by 120 m, invented wind', { c: gris, s: 36 });
}
{
  const R = plan();
  const lg = [];
  for (const i of [0, 1, 2, 3, 4]) { const a = 0.3 + (i * 2 * Math.PI) / 5; lg.push(trajet(50 + 2 * Math.cos(a), -25 + 2 * Math.sin(a), 1), trajet(-50 + 2 * Math.cos(a), 25 + 2 * Math.sin(a), -1).reverse()); }
  const bout = (l) => { const k = l.findIndex((q, i) => i + 6 < l.length && Math.abs(Math.hypot(q[0] - (q[0] > 0 ? 50 : -50), q[1] - (q[0] > 0 ? -25 : 25)) - 26) < 1.2), a = R.p(...l[k]), b = R.p(...l[k + 6]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Fl(...a, a[0] + (30 * (b[0] - a[0])) / d, a[1] + (30 * (b[1] - a[1])) / d, bleu, 5); };
  F['03-points-calmes'] = titre('two calm spots, two stories') + Bx(40, 90, 720, 432, 'none', clair, 0) + lg.map((l) => Ch(l.map((p) => R.p(...p)), bleu, 5) + bout(l)).join('') + Pt(...R.p(-50, 25), encre, 15) + Pt(...R.p(50, -25), encre, 15) +
    et(R, -50, 25, -26, -22, 'A', { ...G, s: 50 }) + et(R, 50, -25, 28, 40, 'B', { ...S, s: 50 }) + T(190, 575, 'A: air arrives', { s: 42 }) + T(610, 575, 'B: air leaves', { s: 42 });
}
{
  const R = repere(-3, 3, -3, 3, { x: 170, y: 90, l: 460, h: 460 });
  let g = '';
  for (let x = -2.5; x <= 2.6; x++) for (let y = -2.5; y <= 2.6; y++) g += fleche(R, gradient, x, y, 0.0021, rouge, 4);
  F['04-champ-gradient'] = titre('from one number to one arrow') + lignes(R) + g + T(400, 588, 'arrows: slope and steepest way up', { c: rouge, s: 36 });
}
{
  // Côté vertical de 20 m, n vers l’est, vent à 60° de n.
  const [x, y] = [330, 330], c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3), k = 200;
  F['05-flux-cote'] = titre('only the part along n goes through') + Lg(x, 130, x, 500, encre, 10) + Fl(x, y, x + k * c, y - k * s, bleu, 10) + Fl(x, y, x + 250, y, vert, 8) + Lg(x + k * c, y - k * s, x + k * c, y, gris, 4, '10 10') + Ch(suite(0, Math.PI / 3, 30, (a) => [x + 62 * Math.cos(a), y - 62 * Math.sin(a)]), encre, 5) +
    T(x + k * c + 20, y - k * s + 18, 'wind v: 4 m/s', { ...S, c: bleu, s: 44 }) + T(x + 270, y + 14, 'n', { ...S, c: vert, s: 50 }) + T(x + 114, y - 24, '60°', { ...S, s: 36 }) + T(x + 14, y + 62, 'v · n = 2 m/s', { ...S, c: vert, s: 44 }) + T(x - 26, y - 60, 'side:', { ...G, s: 42 }) + T(x - 26, y - 12, '20 m', { ...G, s: 42 }) + T(400, 575, 'flux = 2 × 20 = 40 m²/s', { s: 48 });
}
/** Boucle de 20 m autour de A, agrandie, avec le vent au milieu et aux coins des côtés. */
const loupe = () => {
  const R = repere(-66, -34, 9, 41, { x: 210, y: 105, l: 380, h: 380 }), q = [-60, -50, -40], w = [15, 25, 35];
  return { R, g: carre(R, -50, 25, 20, encre, 7, '#f6f8fc') + q.flatMap((x) => w.filter((y) => x !== -50 || y !== 25).map((y) => fleche(R, carte, x, y, 2.6))).join('') + Pt(...R.p(-50, 25), encre, 12) + T(R.X(-50) + 22, R.Y(25) + 14, 'A', { ...S, s: 46 }) };
};
{
  const { R, g } = loupe();
  F['06-flux-boucle'] = titre('overall, air enters on every side') + g + T(400, 122, 'north: −20', { c: vert, s: 42 }) + T(400, 500, 'south: −20', { c: vert, s: 42 }) + T(720, 290, 'east:', { c: vert, s: 42 }) + T(720, 338, '−20.7', { c: vert, s: 42 }) + T(80, 290, 'west:', { c: vert, s: 42 }) + T(80, 338, '−19.3', { c: vert, s: 42 }) + T(400, 575, 'outward flux: −80 m²/s', { s: 48 });
}
{
  const R = plan();
  F['07-eventail'] = titre('air fans out: what flux in B?') + vents(R, eventail, 2.2, { garde: (x, y) => Math.hypot(x, y) > 5 }) + Pt(...R.p(0, 0), encre, 13) + carre(R, 50, -25, 20, encre, 8, 'none') + et(R, 50, -25, 0, 18, '?', { s: 56, c: vert }) + T(400, 575, 'speed: 200/r, at distance r from the centre', { c: gris, s: 36 });
}
{
  const R = repere(-53, -7, 22, 68, { x: 50, y: 95, l: 430, h: 430 });
  const un = (c, f, t, i) => aire([[-50, 25], [-50 + c, 25], [-50 + c, 25 + c], [-50, 25 + c]].map((p) => R.p(...p)), f, vert, 5) + T(520, 170 + i * 75, t, { ...S, c: vert, s: 40 });
  F['08-divergence'] = titre('shrink the loop, divide by area') + un(40, '#eefaf6', '40 m: −0.120', 0) + un(20, menthe, '20 m: −0.160', 1) + un(10, '#a5e3d2', '10 m: −0.180', 2) + un(2, vert, '2 m: −0.196', 3) + Pt(...R.p(-50, 25), encre, 11) + T(R.X(-50) + 6, R.Y(25) + 46, 'A', { s: 44 }) +
    T(520, 480, '→ −0.2 at A', { ...S, s: 46 }) + T(400, 580, 'flux / area, in 1/s', { c: gris, s: 38 });
}
{
  const R = plan(), [m, h] = [R.X(0), R.Y(60)];
  F['09-formule'] = titre('where does the air build up?') + Bx(40, h, m - 40, 432, menthe, 'none', 0) + Bx(m, h, 760 - m, 432, peche, 'none', 0) + vents(R, carte, 1.35, { c: pale, e: 4 }) + Lg(m, h, m, h + 432, encre, 5) + halo(T(220, 270, 'builds up', { c: vert, s: 48 })) + halo(T(580, 270, 'thins out', { c: rouge, s: 48 })) + halo(T(220, 335, 'div v &lt; 0', { c: vert, s: 44 })) + halo(T(580, 335, 'div v &gt; 0', { c: rouge, s: 44 })) + T(400, 575, 'div v = x / 250', { s: 46 });
}
{
  const sol = 470;
  F['10-air-reel'] = titre('squeezed at the sides, air goes up') + Bx(60, sol, 680, 16, '#b8a48a', 'none', 0) + [190, 290, 390].map((y) => Fl(90, y, 270, y, bleu, 8) + Fl(710, y, 530, y, bleu, 8)).join('') + aire([[310, 170], [490, 170], [490, sol], [310, sol]], menthe, vert, 4) + Fl(400, 440, 400, 410, vert, 9) + Fl(400, 350, 400, 270, vert, 11) + Fl(400, 220, 400, 100, vert, 13) +
    T(508, 150, '2 m/s, 10 m up', { ...S, c: vert, s: 38 }) + T(400, 535, 'ground: no vertical wind', { c: gris, s: 38 }) + T(400, 585, '−0.2 + 0.2 = 0', { s: 44 });
}
{
  const { R, g } = loupe(), [a, b, c, d] = [R.X(-60), R.X(-40), R.Y(15), R.Y(35)], m = 30;
  F['11-circulation'] = titre('once around, anticlockwise') + g + Fl(a, c + m, b, c + m, rouge, 6) + Fl(b + m, c, b + m, d, rouge, 6) + Fl(b, d - m, a, d - m, rouge, 6) + Fl(a - m, d, a - m, c, rouge, 6) + T(400, d - m - 20, 'north: +47.3', { c: rouge, s: 42 }) + T(400, c + m + 52, 'south: +32.7', { c: rouge, s: 42 }) + T(b + m + 24, 290, 'east:', { ...S, c: rouge, s: 42 }) + T(b + m + 24, 338, '+10', { ...S, c: rouge, s: 42 }) + T(a - m - 24, 290, 'west:', { ...G, c: rouge, s: 42 }) + T(a - m - 24, 338, '+10', { ...G, c: rouge, s: 42 }) + T(400, 580, 'circulation: +100 m²/s', { s: 48 });
}
{
  const R = plan();
  F['12-tout-droit'] = titre('straight wind: does it turn?') + vents(R, cisaille, 2, { xs: [-80, -55, 55, 80] }) + vents(R, cisaille, 2, { xs: [-28, 0, 28], garde: (x, y) => Math.abs(y) > 40 }) + aire([[-20, -20], [20, -20], [20, 20], [-20, 20]].map((p) => R.p(...p)), '#f6f8fc', encre, 7) + Fl(R.X(20) + 28, R.Y(-15), R.X(20) + 28, R.Y(15), rouge, 6) + T(400, R.Y(0) + 20, '?', { c: rouge, s: 64 }) + T(400, 575, '8 m/s at the top, 2 m/s at the bottom', { c: gris, s: 36 });
}
{
  const R = plan(), y = R.Y(0), C = (cx, cy, s) => { const c = cercle(cx, cy, 46); return c.arcFleche(s > 0 ? -2.4 : -0.7, s > 0 ? 2.4 : -5.5, 46, rouge, 8); };
  F['13-rotationnel'] = titre('which way does the air turn?') + Bx(40, 90, 720, y - 90, peche, 'none', 0) + Bx(40, y, 720, 522 - y, lilas, 'none', 0) + vents(R, carte, 1.35, { c: pale, e: 4 }) + Lg(40, y, 760, y, encre, 5) + C(630, 195, 1) + C(170, 415, -1) + halo(T(340, 205, 'curl v &gt; 0', { c: rouge, s: 46 })) + halo(T(460, 430, 'curl v &lt; 0', { c: violet, s: 46 })) + T(400, 575, 'curl v = y / 100', { s: 46 });
}
{
  const roue = (x, y, k = 58) => [0, 1, 2, 3].map((i) => { const a = 0.4 + (i * Math.PI) / 2; return Lg(x, y, x + k * Math.cos(a), y + k * Math.sin(a), encre, 9); }).join('') + Pt(x, y, encre, 12);
  const C = cercle(205, 300, 160), D = cercle(595, 300, 82);
  F['14-moulinet'] = titre('put a tiny paddle wheel in it') + [150, 95].map((k) => C.arcFleche(0.2, 1.9, k, bleu, k > 100 ? 8 : 5) + C.arcFleche(0.2 + Math.PI, 1.9 + Math.PI, k, bleu, k > 100 ? 8 : 5)).join('') + roue(205, 300) + T(205, 515, 'rigid turn', { s: 42 }) + T(205, 565, 'wheel turns', { c: rouge, s: 40 }) +
    [[165, 180], [435, 70]].map(([y, l]) => Fl(595 - l, y, 595 + l, y, bleu, 7)).join('') + D.arcFleche(1.2, -1.2, 88, rouge, 7) + roue(595, 300) + Lg(400, 110, 400, 570, clair, 4) + T(595, 515, 'straight wind', { s: 42 }) + T(595, 565, 'wheel turns too', { c: rouge, s: 40 });
}
{
  const R = plan(), c = R.p(0, 0), k = 3.6;
  F['15-tourbillon'] = titre('swirl in 200/r: only the centre counts', 40) + vents(R, tourbillon, 2.2, { c: pale, e: 4, garde: (x, y) => (y !== 30 || Math.abs(x) > 80) && Math.hypot(x, y) > 22 && Math.hypot(x - 50, y + 25) > 14 }) + [[0, 0, 20], [50, -25, 20]].map(([x, y, q]) => `<circle cx="${r(R.X(x))}" cy="${r(R.Y(y))}" r="${q * k}" fill="none" stroke="${encre}" stroke-width="8"/>`).join('') + Pt(...c, encre, 13) + halo(T(c[0], R.Y(20) - 22, 'around the centre: 1,257 m²/s', { c: rouge, s: 42 })) + halo(T(R.X(50), R.Y(-25) + 15, '0', { c: rouge, s: 56 })) + T(400, 580, 'circulation around each circle', { c: gris, s: 38 });
}
{
  const [x, y] = [270, 380], el = (a, k = 1) => [x + 170 * k * Math.cos(a), y - 55 * k * Math.sin(a)];
  F['16-rotationnel-3d'] = titre('an axis, a sense, a rate') + `<ellipse cx="${x}" cy="${y}" rx="170" ry="55" fill="${ciel}" stroke="${bleu}" stroke-width="5"/>` + [-2.2, -0.9, 0.9, 2.4].map((a) => { const p = el(a), q = el(a + 0.12), d = Math.hypot(q[0] - p[0], q[1] - p[1]); return Fl(...p, p[0] + (34 * (q[0] - p[0])) / d, p[1] + (34 * (q[1] - p[1])) / d, bleu, 5); }).join('') + Fl(x, y, x, 120, rouge, 12) + Pt(x, y, encre, 11) +
    T(x + 28, 165, 'curl v', { ...S, c: rouge, s: 50 }) + T(500, 280, 'fingers: air', { a: 'start', c: bleu, s: 42 }) + T(500, 340, 'thumb: axis', { a: 'start', c: rouge, s: 42 }) + T(270, 490, 'air turns', { c: bleu, s: 42 }) + T(400, 575, 'right hand, one component per axis', { c: gris, s: 38 });
}
{
  const R = repere(-1, 3, -1, 3, { x: 180, y: 95, l: 440, h: 440 }), n = (x, y, t, o, dx, dy) => Pt(...R.p(x, y), encre, 13) + et(R, x, y, dx, dy, t, { ...o, s: 40 });
  F['17-rot-grad'] = titre('back to the start: total climb 0') + suite(500, 1500, 20, (k) => ligneDeNiveau(altitude, [-1, 3, -1, 3], k, 60).map((l) => Ch(l.map((p) => R.p(p.x, p.y)), clair, 3)).join('')).join('') + [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[2, 2], [0, 2]], [[0, 2], [0, 0]]].map(([a, b]) => Fl(...R.p(...a), ...R.p(...b), rouge, 8)).join('') +
    n(0, 0, 'hut', G, -24, 44) + Pt(...R.p(2, 0), encre, 13) + n(2, 2, 'P', S, 22, -14) + Pt(...R.p(0, 2), encre, 13) + et(R, 1, 0, 0, 52, '−220 m', { c: rouge }) + et(R, 2, 1, 24, 14, '0 m', { ...S, c: rouge }) + et(R, 1, 2, 0, -24, '−20 m', { c: rouge }) + et(R, 0, 1, -24, 14, '+240 m', { ...G, c: rouge }) + T(400, 582, '−220 + 0 − 20 + 240 = 0', { s: 46 });
}
{
  const o = [270, 210], a = [250, 0], h = [0, 240], d = [130, -90], P = (i, j, k) => [o[0] + i * a[0] + j * h[0] + k * d[0], o[1] + i * a[1] + j * h[1] + k * d[1]];
  const vers = (p, q, c, dx, dy) => Fl(p[0] + dx, p[1] + dy, q[0] + dx, q[1] + dy, c, 7);
  F['18-div-rot'] = titre('each edge is walked both ways') + aire([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], ciel, encre, 5) + aire([P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)], peche, encre, 5) + aire([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], '#f6f8fc', encre, 5) +
    vers(P(1, 0.88, 0), P(1, 0.12, 0), bleu, -26, 0) + vers(P(1, 0.12, 0), P(1, 0.88, 0), rouge, 26, -12) + T(P(0.4, 0, 0)[0], 340, 'front', { c: bleu, s: 42 }) + T(P(1, 0, 0.5)[0] + 95, 330, 'side', { ...S, c: rouge, s: 42 }) + T(400, 535, 'all six faces together: 0', { s: 46 }) + T(400, 585, 'so the curl never builds up', { c: gris, s: 38 });
}
{
  const [x, y, k] = [400, 300, 150], b = (a, c, t, f, co) => Bx(a - 100, c - 38, 200, 76, f, co) + T(a, c + 15, t, { s: 42 });
  F['19-voisins'] = titre('compare P with its four neighbours', 40) + Lg(x - 230, y, x + 230, y, gris, 5) + Lg(x, y - k, x, y + k, gris, 5) + b(x, y, '780', lilas, violet) + b(x - 250, y, '771.59', '#f1f5fb', gris) + b(x + 250, y, '789.61', '#f1f5fb', gris) + b(x, y - k, '792.60', '#f1f5fb', gris) + b(x, y + k, '768.60', '#f1f5fb', gris) + T(160, 190, 'altitudes, m', { c: gris, s: 36 }) + T(640, 190, '100 m apart', { c: gris, s: 36 }) + T(400, 570, 'mean of the four: 780.6, so +0.6', { s: 44 });
}
{
  const b = (y, t, u, c, f) => Bx(60, y, 680, 96, f, c) + T(90, y + 62, t, { ...S, c, s: 44 }) + T(710, y + 62, u, { ...G, s: 40 });
  F['20-laplacien'] = titre('number, arrows, number') + b(95, 'f', '780 m', encre, '#f1f5fb') + Fl(200, 200, 200, 250, encre, 7) + T(230, 236, 'gradient', { ...S, s: 38 }) + b(260, '∇f', '(90, 120) m/km', rouge, peche) + Fl(200, 365, 200, 415, encre, 7) + T(230, 401, 'divergence', { ...S, s: 38 }) + b(425, '∇²f', '240 m/km²', violet, lilas) + T(400, 575, 'values at P = (2, 2)', { c: gris, s: 38 });
}
{
  const [x, y, k] = [280, 310, 140], n = (a, c, t, f, co, q = 48) => `<circle cx="${a}" cy="${c}" r="${q}" fill="${f}" stroke="${co}" stroke-width="5"/>` + T(a, c + 17, t, { s: 48 });
  F['21-cinq-points'] = titre('five points are enough') + [-1, 0, 1].map((i) => Lg(x + i * k, y - 200, x + i * k, y + 200, clair, 4) + Lg(x - 200, y + i * k, x + 200, y + i * k, clair, 4)).join('') + Lg(x - k, y, x + k, y, gris, 7) + Lg(x, y - k, x, y + k, gris, 7) + n(x, y, '−4', lilas, violet) + [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([i, j]) => n(x + i * k, y + j * k, '1', ciel, bleu)).join('') + T(x + k / 2, y - 18, 'h', { s: 42 }) + T(520, 295, 'add them up,', { ...S, s: 40 }) + T(520, 350, 'divide by h²', { ...S, s: 40 }) + T(400, 575, 'result ≈ ∇²f at the middle point', { c: violet, s: 42 });
}
{
  const R1 = repere(-1, 1, -1.2, 1.2, { x: 60, y: 130, l: 300, h: 280 }), R2 = repere(-1, 1, -1.2, 1.2, { x: 440, y: 130, l: 300, h: 280 });
  F['22-equilibre'] = titre('balance: neither top nor bottom') + Ch(suite(-1, 1, 40, (v) => R1.p(v, v * v)), rouge, 9) + Ch(suite(-1, 1, 40, (v) => R2.p(v, -v * v)), bleu, 9) + Pt(...R1.p(0, 0), encre, 15) + Pt(...R2.p(0, 0), encre, 15) + T(210, 432, 'east–west: +2', { c: rouge, s: 40 }) + T(590, 210, 'north–south: −2', { c: bleu, s: 40 }) + T(400, 510, '2 − 2 = 0', { s: 56 }) + T(400, 575, 'the point equals the mean around it', { c: gris, s: 38 });
}
{
  const [y, k] = [150, 250], b = (x, f) => Bx(x, y, k, k, f, encre, 0);
  F['23-faces'] = titre('the shared side cancels out') + b(150, menthe) + b(400, ciel) + Fl(330, 285, 475, 285, bleu, 11) + T(300, 302, '+5', { ...G, c: vert, s: 56 }) + T(500, 302, '−5', { ...S, c: vert, s: 56 }) + T(200, 205, '1', { s: 48 }) + T(600, 205, '2', { s: 48 }) + T(400, 460, 'leaves loop 1, enters loop 2', { s: 42 }) + T(400, 560, 'only the outer border is left', { c: vert, s: 46 });
}
{
  const Q = repere(-100, 0, -60, 60, { x: 225, y: 130, l: 325, h: 390 });
  F['24-theoreme'] = titre('count at the border, or inside') + Bx(225, 130, 325, 390, menthe, vert, 0) + suite(-90, -10, 4, (a) => suite(-50, 50, 5, (b) => fleche(Q, carte, a, b, 1.3, pale, 4)).join('')).join('') + T(387, 112, 'north: −350', { c: vert, s: 38 }) + T(387, 560, 'south: −850', { c: vert, s: 38 }) + T(110, 310, 'west:', { c: vert, s: 38 }) + T(110, 355, '−624', { c: vert, s: 38 }) + T(660, 210, 'east:', { c: vert, s: 38 }) + T(660, 255, '−576', { c: vert, s: 38 }) + T(675, 400, 'total', { s: 42 }) + T(675, 450, '−2,400', { s: 46 }) + halo(T(387, 340, 'inside: −2,400', { s: 42 }));
}
{
  const g = suite(0, 6, 6, (i) => Lg(80 + i * 50, 150, 80 + i * 50, 450, vert, 2) + Lg(80, 150 + i * 50, 380, 150 + i * 50, vert, 2)).join('');
  F['25-global-local'] = titre('true for every piece, true at each point', 38) + Bx(80, 150, 300, 300, menthe, vert, 0) + g + Bx(230, 250, 50, 50, vert, encre, 0) + Fl(300, 275, 500, 275, encre, 7) + Bx(510, 185, 180, 180, menthe, encre, 0) + Pt(600, 275, encre, 12) + T(230, 510, 'whole: border', { s: 40 }) + T(600, 425, 'point: div v', { s: 40 }) + T(400, 580, 'global balance → local balance', { c: vert, s: 44 });
}
{
  const Q = repere(-100, 100, 0, 60, { x: 170, y: 175, l: 460, h: 230 }), [a, b, c, d] = [170, 630, 405, 175], m = 26;
  F['26-stokes'] = titre('walk the border, or add the curls') + Bx(170, 175, 460, 230, peche, encre, 0) + suite(-90, 90, 6, (x) => suite(10, 50, 2, (y) => fleche(Q, carte, x, y, 1.4, pale, 4)).join('')).join('') + Fl(a, c + m, b, c + m, rouge, 7) + Fl(b + m, c, b + m, d, rouge, 7) + Fl(b, d - m, a, d - m, rouge, 7) + Fl(a - m, d, a - m, c, rouge, 7) +
    T(400, 125, '+2,213', { c: rouge, s: 42 }) + T(400, 480, '+667', { c: rouge, s: 42 }) + T(674, 300, '+510', { ...S, c: rouge, s: 42 }) + T(126, 300, '+210', { ...G, c: rouge, s: 42 }) + halo(T(400, 305, 'curls inside: 3,600', { s: 42 })) + T(400, 565, 'border: 3,600 m²/s', { s: 48 });
}
{
  const cx = 250, cy = 310, C = cercle(cx, cy, 180), D = cercle(cx, cy, 62);
  F['27-hypothese'] = titre('one bad point spoils the theorem') + `<circle cx="${cx}" cy="${cy}" r="180" fill="${ciel}"/><circle cx="${cx}" cy="${cy}" r="62" fill="#fff"/>` + C.arcFleche(0, 6.1, 180, rouge, 8) + D.arcFleche(6.1, 0, 62, violet, 7) + Pt(cx, cy, encre, 13) + T(cx, cy - 105, 'curl 0', { c: bleu, s: 44 }) +
    T(480, 190, 'outside:', { ...S, c: rouge, s: 42 }) + T(480, 242, '+1,257', { ...S, c: rouge, s: 48 }) + T(480, 330, 'hole, other way:', { ...S, c: violet, s: 38 }) + T(480, 382, '−1,257', { ...S, c: violet, s: 48 }) + T(400, 575, 'without the centre: total 0', { s: 46 });
}
export default F;
