import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, croix, coche, Code, Programme } from './outils.mjs';
import fs from 'node:fs';
import { attraction, auPlusLoin, avancer, CERCLE, ELLIPSE, ecartEnergie, euler, rk4, verlet, tourner } from '../../src/lib/simulateurs/lecons/integrateurs-geometriques.ts';

// Couleurs : vrai mouvement en gris, Euler en rouge, Verlet en bleu, RK4 en violet, étoile en orange.
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const orange = '#d97a00';
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 32) => T(400, 580, t, { c, s });
/** Repère à échelles égales, centré en (cx ; cy) de la page ; `k` pixels par unité. */
const plan = (cx, cy, k) => ({ X: (x) => cx + k * x, Y: (y) => cy - k * y, p: (x, y) => [cx + k * x, cy - k * y], k });
const rond = (R, r, c = gris, e = 5, d = '14 12', x = 0, y = 0) => Ch(suite(0, 2 * Math.PI, 90, (u) => R.p(x + r * Math.cos(u), y + r * Math.sin(u))), c, e, d);
const etoile = (R, k = 17, x = 0, y = 0) => Pt(...R.p(x, y), orange, k);
const ellipse = (R, e = 0.5, c = gris, w = 5, d = '14 12') => Ch(suite(0, 2 * Math.PI, 120, (u) => R.p(e + Math.cos(u), Math.sqrt(1 - e * e) * Math.sin(u))), c, w, d);
const trace = (R, l, c, e = 6, saut = 1, d = '') => Ch(l.filter((_, i) => i % saut === 0 || i === l.length - 1).map((u) => R.p(u[0], u[1])), c, e, d);
const poly = (pts, f, c, o = 1) => `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${f}" stroke="${c}" stroke-width="5" stroke-linejoin="round" fill-opacity="${o}"/>`;

{ // unités : un tour par an à 1 ua
  const R = plan(290, 325, 205);
  const [x, y] = R.p(Math.cos(0.5), Math.sin(0.5));
  A['01-unites'] = titre('one turn = one year') + rond(R, 1) + etoile(R, 26) + Lg(...R.p(0.14, 0.075), x - 14, y + 8, encre, 4) + Pt(x, y, bleu, 15) +
    Fl(x, y, x - 130 * Math.sin(0.5), y - 130 * Math.cos(0.5), bleu) + T(R.X(0.68), R.Y(0.08), '1 au', { s: 34 }) +
    T(505, 150, 'speed: 2π au a year', { ...S, c: bleu, s: 28 }) + T(290, 385, 'star', { c: orange }) +
    boite(530, 300, 230, 80, 'GM = 4π²', encre, ciel) + T(645, 425, 'in au³ / year²', { s: 28, c: gris }) + bas('au: the Earth–Sun distance');
}
{ // spirale d’Euler, 10 ans, pas de 0,001 an
  const R = plan(400, 318, 145), l = avancer(euler, CERCLE, 0.001, 10000), f = l.at(-1);
  A['02-derive'] = titre('Euler, ten years') + trace(R, l, rouge, 4, 20) + rond(R, 1, encre, 6) + etoile(R) + Pt(R.X(f[0]), R.Y(f[1]), rouge, 14) +
    T(20, 130, 'true orbit:', { ...S, s: 30 }) + T(20, 168, '1 au', { ...S, s: 30 }) + T(785, 130, 'computed:', { ...E, c: rouge, s: 30 }) + T(785, 168, '1.49 au', { ...E, c: rouge, s: 30 }) +
    bas('energy gap: +33%', rouge);
}
{ // la tangente sort du cercle : pas de 0,1 an
  const R = plan(240, 455, 262), l = avancer(euler, CERCLE, 0.1, 2);
  const [a, b, c] = l.map((u) => R.p(u[0], u[1]));
  const arc = Ch(suite(-0.25, 2.2, 60, (u) => R.p(Math.cos(u), Math.sin(u))), gris, 5, '14 12');
  A['03-tangente'] = titre('the tangent leaves the circle') + arc + etoile(R, 22) + Lg(...R.p(0.08, 0.05), b[0] - 6, b[1] + 4, gris, 4) + Fl(...a, ...b, rouge) + Fl(...b, ...c, rouge) + Pt(...a, encre, 13) + Pt(...b, rouge, 13) + Pt(...c, rouge, 13) +
    T(a[0] + 24, a[1] + 10, 'start: 1 au', { ...S, s: 32 }) + T(b[0] + 24, b[1] + 8, 'step 1: 1.18 au', { ...S, c: rouge, s: 32 }) + T(R.X(0), R.Y(0) + 62, 'star', { c: orange }) +
    bas('here, a long step: 0.1 year');
}
{ // Pythagore dans l’espace de phase
  const R = plan(330, 400, 260), z = 0.6, u = 0.35;
  const P = [Math.cos(u), Math.sin(u)], Q = [P[0] + z * P[1], P[1] - z * P[0]];
  const [p, q, o] = [R.p(...P), R.p(...Q), R.p(0, 0)];
  const c = 22, e1 = [-(P[0]), P[1]], e2 = [P[1], P[0]];
  A['04-facteur'] = titre('one Euler step: a right angle') + Ch(suite(-0.5, 1.75, 60, (w) => R.p(Math.cos(w), Math.sin(w))), gris, 5, '14 12') + Lg(...o, ...p, encre, 6) + Fl(...p, ...q, rouge) + Lg(...o, ...q, rouge, 4, '6 12') +
    Ch([[p[0] + c * e1[0], p[1] + c * e1[1]], [p[0] + c * (e1[0] + e2[0]), p[1] + c * (e1[1] + e2[1])], [p[0] + c * e2[0], p[1] + c * e2[1]]], encre, 4) +
    Pt(...p, encre, 13) + Pt(...q, rouge, 13) + halo(T(o[0] + 105, o[1] - 62, 'r', { s: 38 })) + T(p[0] + 60, p[1] + 60, 'ω₀h × r', { ...S, c: rouge, s: 36 }) +
    T(60, 112, 'up: v / ω₀', { ...S, s: 28, c: gris }) + T(o[0] - 20, o[1] + 45, 'rest', { ...E, s: 30, c: gris }) +
    bas('new r² = r² × (1 + (ω₀h)²)', rouge, 36);
}
{ // énergie : explicite, vraie, implicite ; h = 0,01 s
  const R = repere(0, 1, 0, 3, { x: 90, y: 110, l: 520, h: 370 });
  const c = (g, col) => Ch(suite(0, 100, 100, (n) => R.p(n / 100, g ** n)), col, 7);
  A['05-implicite'] = titre('same mass, same step, 1 second') + R.axes + Ch([R.p(0, 1), R.p(1, 1)], gris, 5, '14 12') + c(1.01, rouge) + c(1 / 1.01, vert) +
    T(622, R.Y(2.7) + 10, 'Euler: 2.7', { ...S, c: rouge, s: 28 }) + T(622, R.Y(1) + 10, 'true: 1', { ...S, c: gris, s: 28 }) + T(622, R.Y(1 / 2.7) + 10, 'implicit: 0.37', { ...S, c: vert, s: 28 }) +
    T(76, R.Y(1) + 10, '1', { ...E, s: 28, c: gris }) + T(110, 110, 'energy / start energy', { ...S, s: 28, c: gris }) + T(610, 520, '1 s', { ...E, s: 28, c: gris }) + bas('Euler gains, implicit Euler loses');
}
{ // deux pas, dix ans
  const R = repere(0, 10, 0.9, 1.6, { x: 100, y: 110, l: 480, h: 380 });
  const c = (N, col) => Ch(avancer(euler, CERCLE, 1 / N, 10 * N).filter((_, i) => i % (N / 10) === 0).map((u, i) => R.p(i / 10, Math.hypot(u[0], u[1]))), col, 7);
  A['06-petit-pas'] = titre('a smaller step drifts more slowly') + R.axes + Ch([R.p(0, 1), R.p(10, 1)], gris, 5, '14 12') + c(1000, rouge) + c(10000, orange) +
    T(592, R.Y(1.493) + 10, '1,000 steps', { ...S, c: rouge, s: 30 }) + T(592, R.Y(1.493) + 46, 'a year', { ...S, c: rouge, s: 30 }) + T(592, R.Y(1.073) - 4, '10,000 steps', { ...S, c: orange, s: 30 }) +
    T(592, R.Y(1) + 26, 'true orbit', { ...S, c: gris, s: 30 }) + T(86, R.Y(1) + 10, '1', { ...E, s: 28, c: gris }) + T(120, 112, 'distance (au)', { ...S, s: 28, c: gris }) + T(580, 530, '10 years', { ...E, s: 28, c: gris }) + bas('slower, but still outwards');
}
// Tache de départs de l’oscillateur, état (x ; v/ω₀)
const TACHE = [...suite(0, 1, 8, (t) => [0.8 + 0.5 * t, -0.2]), ...suite(0, 1, 8, (t) => [1.3, -0.2 + 0.4 * t]), ...suite(0, 1, 8, (t) => [1.3 - 0.5 * t, 0.2]), ...suite(0, 1, 8, (t) => [0.8, 0.2 - 0.4 * t])];
const tourne = (l, a) => l.map(([x, w]) => [x * Math.cos(a) + w * Math.sin(a), w * Math.cos(a) - x * Math.sin(a)]);
const axes2 = (R, a, b = a) => Lg(R.X(-a), R.Y(0), R.X(a), R.Y(0), clair, 4) + Lg(R.X(0), R.Y(-b), R.X(0), R.Y(b), clair, 4);
{ // le vrai mouvement garde l’aire
  const R = plan(400, 315, 150), g = (a) => tourne(TACHE, a).map((u) => R.p(...u));
  A['07-aire'] = titre('a patch of starts, true motion') + axes2(R, 1.45) + poly(g(0), ciel, bleu) + poly(g(1.2), menthe, vert) + poly(g(2.6), lilas, violet) +
    T(608, 290, 'start', { ...S, c: bleu, s: 32 }) + T(510, 470, '0.12 s', { ...S, c: vert, s: 32 }) + T(110, 400, '0.26 s', { ...S, c: violet, s: 32 }) +
    T(R.X(0) + 14, 118, 'v / ω₀', { ...S, s: 28, c: gris }) + T(640, 324, 'x', { ...S, s: 28, c: gris }) + bas('the patch turns, its area does not change');
}
{ // Euler gonfle l’aire : ω₀h = 0,5
  const R = plan(330, 235, 150);
  const pas = (l) => l.map(([x, w]) => [x + 0.5 * w, w - 0.5 * x]);
  const l = [TACHE]; for (let i = 0; i < 3; i++) l.push(pas(l[i]));
  const col = [[ciel, bleu], [peche, rouge], [peche, rouge], [peche, rouge]];
  const pos = l.map((t, i) => { const q = t.map((u) => R.p(...u)); return [Math.max(...q.map((u) => u[0])) + 18, q.reduce((a, u) => a + u[1], 0) / q.length + 10 + 12 * i]; }), txt = ['area 1', '1.25', '1.56', '1.95'];
  A['08-determinant'] = titre('the same patch, Euler') + axes2(R, 1.7, 0.8) + l.map((t, i) => poly(t.map((u) => R.p(...u)), ...col[i])).join('') +
    txt.map((t, i) => T(...pos[i], t, { ...S, c: col[i][1], s: 32 })).join('') + T(20, 120, 'long step:', { ...S, s: 28, c: gris }) + T(20, 154, 'ω₀h = 0.5', { ...S, s: 28, c: gris }) + bas('each step multiplies the area by 1.25', rouge);
}
{ // hamiltonien : lignes de niveau et flèches
  const R = plan(235, 320, 105);
  A['09-hamiltonien'] = titre('one function gives the motion') + axes2(R, 1.95) + [0.6, 1.15, 1.7].map((k) => rond(R, k, k === 1.15 ? bleu : gris, k === 1.15 ? 7 : 4, k === 1.15 ? '' : '10 10')).join('') +
    Fl(...R.p(-0.35, 1.16), ...R.p(0.45, 1.16), bleu) + Pt(...R.p(-0.35, 1.095), bleu, 12) + halo(T(235, 118, 'p', { s: 30, c: gris })) + T(448, 312, 'x', { s: 30, c: gris }) +
    T(235, 555, 'curves of equal H', { s: 30, c: bleu }) + boite(480, 150, 290, 80, 'H(x, p)', encre, ciel, 38) +
    Fl(555, 236, 555, 300, vert) + Fl(695, 236, 695, 300, rouge) + Bx(480, 310, 140, 120, menthe, vert) + Bx(630, 310, 140, 120, peche, rouge) +
    T(550, 356, 'x′ =', { c: vert }) + T(550, 404, '∂H/∂p', { c: vert }) + T(700, 356, 'p′ =', { c: rouge }) + T(700, 404, '−∂H/∂x', { c: rouge }) + T(625, 500, 'no time in H: H is fixed', { s: 28 });
}
{ // deux glissements
  const carre = (x, y, a, b) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, w]) => { const W = w - a * u, U = u + b * W; return [x + 145 * U, y - 145 * W]; });
  A['10-symplectique'] = titre('two slides, same area') + poly(carre(55, 385, 0, 0), ciel, bleu) + poly(carre(300, 385, 0.55, 0), peche, rouge) + poly(carre(560, 385, 0.55, 0.45), menthe, vert) +
    Fl(215, 300, 285, 300) + Fl(462, 300, 530, 300) + T(127, 190, 'patch', { c: bleu }) + T(372, 160, 'kick', { c: rouge }) + T(372, 200, 'v changes', { c: rouge, s: 28 }) + T(655, 160, 'drift', { c: vert }) + T(655, 200, 'x changes', { c: vert, s: 28 }) +
    bas('across: x, up: v', gris, 28) + T(400, 530, 'a slide changes the shape, not the area');
}
{ // une seule ligne
  A['11-une-ligne'] = titre('swap two lines') + T(400, 122, 'Euler', { c: rouge }) + Programme(130, 140, 540, 136, [[0, 'x_new = x + h * v', rouge], [0, 'v_new = v + h * a(x)', encre]], 34) +
    T(400, 340, 'symplectic Euler', { c: bleu }) + Programme(130, 358, 540, 136, [[0, 'v = v + h * a(x)', encre], [0, 'x = x + h * v', bleu]], 34) + bas('the position uses the new velocity', bleu);
}
{ // Verlet : demi-poussée, glissade, demi-poussée
  const y = 420, x0 = 130, x1 = 670;
  A['12-verlet'] = titre('one Verlet step') + Lg(x0, y, x1, y, gris, 6) + [x0, x1].map((x) => Lg(x, y - 16, x, y + 16, gris, 6)).join('') + T(x0, y + 60, 'n', { s: 36, c: gris }) + T(x1, y + 60, 'n + 1', { s: 36, c: gris }) +
    boite(25, 160, 210, 110, 'half kick', rouge, peche, 36) + boite(295, 160, 210, 110, 'full drift', vert, menthe, 36) + boite(565, 160, 210, 110, 'half kick', rouge, peche, 36) + Fl(241, 215, 288, 215) + Fl(511, 215, 558, 215) +
    T(130, 330, 'v', { c: rouge, s: 40 }) + T(400, 330, 'x', { c: vert, s: 40 }) + T(670, 330, 'v', { c: rouge, s: 40 }) + bas('one new force per step, not two', encre, 34);
}
{ // vitesses décalées
  const y = 300, X = (k) => 90 + 155 * k;
  const saut = (a, b, h, c) => Ch(suite(0, Math.PI, 30, (u) => [(a + b) / 2 - ((b - a) / 2) * Math.cos(u), h < 0 ? y - 40 + h * Math.sin(u) : y + 40 + h * Math.sin(u)]), c, 6);
  const tete = (x, yy, c, s) => `<path d="M${x} ${yy}l-14 ${-s * 26}h28Z" fill="${c}"/>`;
  A['13-saute-mouton'] = titre('leapfrog: x and v jump in turn') + Lg(50, y, 760, y, gris, 5) +
    [0, 1, 2, 3, 4].map((k) => Lg(X(k), y - 12, X(k), y + 12, gris, 5) + Pt(X(k), y - 34, vert, 14)).join('') + [0.5, 1.5, 2.5, 3.5].map((k) => Pt(X(k), y + 34, rouge, 14)).join('') +
    [0, 1, 2, 3].map((k) => saut(X(k), X(k + 1), -75, vert)).join('') + [0.5, 1.5, 2.5].map((k) => saut(X(k), X(k + 1), 75, rouge)).join('') +
    T(400, 150, 'positions: 0, 1, 2, 3, 4', { c: vert }) + T(400, 475, 'velocities: ½, 1½, 2½, 3½', { c: rouge }) + bas('same method as Verlet');
}
{ // la planète de l’essai
  const R = plan(300, 300, 185);
  A['14-question'] = titre('100 steps per turn, 100 turns') + ellipse(R, 0.5, bleu, 6, '') + etoile(R, 22) + Pt(...R.p(1.5, 0), bleu, 16) + T(300, 355, 'star', { c: orange }) + Lg(...R.p(0.13, 0), ...R.p(1.4, 0), gris, 4, '8 10') + T(R.X(0.8), 290, '1.5 au', { s: 30, c: gris }) +
    T(R.X(-0.5) - 16, 312, '0.5 au', { ...E, s: 30, c: gris }) + T(640, 200, 'Verlet', { c: bleu, s: 38 }) + T(400, 530, 'largest energy gap in turn 1: 1.0%', { s: 32 }) + bas('and over 100 turns?', rouge, 36);
}
const pasV = (z) => ([x, w]) => { const m = w - (z / 2) * x, X = x + z * m; return [X, m - (z / 2) * X]; };
const serieV = (z, n) => { const l = [[1, 0]]; for (let i = 0; i < n; i++) l.push(pasV(z)(l[i])); return l; };
{ // l’énergie voisine : ω₀h = 1,2
  const R = plan(400, 325, 188), z = 1.2, k = Math.sqrt(1 - z * z / 4), l = serieV(z, 40);
  A['15-voisine'] = titre('Verlet stays on a nearby curve') + axes2(R, 1.25, 1.1) + rond(R, 1) + Ch(suite(0, 2 * Math.PI, 90, (u) => R.p(Math.cos(u), k * Math.sin(u))), bleu, 4) + l.map((u) => Pt(...R.p(...u), bleu, 9)).join('') +
    T(140, 130, 'true energy', { s: 30, c: gris }) + Lg(230, 142, ...R.p(-0.72, 0.72), gris, 3) + halo(T(400, 270, 'Verlet: 40 steps', { c: bleu, s: 30 })) + T(414, 112, 'v / ω₀', { ...S, s: 28, c: gris }) + T(665, 320, 'x', { s: 28, c: gris }) + bas('here, a very long step: ω₀h = 1.2');
}
{ // la limite ω₀h = 2
  const g = plan(210, 300, 150), d = plan(590, 300, 1.15);
  const l = serieV(2.1, 9);
  A['16-limite'] = titre('the limit: ω₀h = 2') + axes2(g, 1.15) + serieV(1.9, 260).map((u) => Pt(...g.p(...u), bleu, 7)).join('') +
    Lg(400, 100, 400, 500, clair, 5) + axes2(d, 150) + Ch(l.map((u) => d.p(...u)), rouge, 4) + l.map((u) => Pt(...d.p(...u), rouge, 10)).join('') +
    T(210, 112, 'ω₀h = 1.9', { c: bleu }) + T(590, 112, 'ω₀h = 2.1', { c: rouge }) + T(210, 520, 'stays bounded', { c: bleu, s: 32 }) + T(590, 520, 'blows up', { c: rouge, s: 32 }) + bas(`right: 9 steps, up to ${Math.max(...l.map((u) => Math.abs(u[0]))).toFixed(0)} times the start`, gris, 28);
}
{ // conditions
  const lignes = ['no friction, H stays the same', 'motion part + position part', 'one fixed, small step', 'no close collision'];
  A['17-million'] = titre('before one million steps, check') + lignes.map((t, i) => Bx(70, 100 + i * 108, 660, 86, i % 2 ? '#f1f5fb' : ciel, clair) + coche(120, 144 + i * 108) + T(165, 155 + i * 108, t, { ...S, s: 34 })).join('') + bas('one box empty: no promise', rouge);
}
{ // n corps
  const P = [[190, 190], [400, 420], [610, 200]], M = [30, 22, 18], C = [bleu, vert, violet];
  const vers = (i, j) => { const [a, b] = [P[i], P[j]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], k = M[i] + 6; return Fl(a[0] + u[0] * k, a[1] + u[1] * k, a[0] + u[0] * (k + 95), a[1] + u[1] * (k + 95), C[i], 6); };
  A['18-n-corps'] = titre('each body feels all the others') + [[0, 1], [0, 2], [1, 2]].map(([i, j]) => Lg(...P[i], ...P[j], clair, 5, '4 14')).join('') + [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].map(([i, j]) => vers(i, j)).join('') + P.map((p, i) => Pt(...p, C[i], M[i]) + T(p[0], p[1] - 46 + (i === 1 ? 105 : 0), ['1', '2', '3'][i], { c: C[i] })).join('') +
    T(400, 525, '3 bodies: 3 pairs', { s: 32 }) + bas('1,000 bodies: 499,500 pairs', rouge, 32);
}
// Trois corps : [x, y] par corps ; même méthode que le programme 04
const G = 4 * Math.PI ** 2;
function nCorps(m, r, v, h, n, reaction = true, garde = 1) {
  const acc = () => m.map((_, i) => { const a = [0, 0]; if (!reaction && i === 0) return a; m.forEach((mj, j) => { if (i === j) return; const d = [r[j][0] - r[i][0], r[j][1] - r[i][1]], q = (G * mj) / Math.hypot(...d) ** 3; a[0] += q * d[0]; a[1] += q * d[1]; }); return a; });
  let a = acc(); const l = [r];
  for (let k = 1; k <= n; k++) {
    v = v.map((w, i) => [w[0] + (h / 2) * a[i][0], w[1] + (h / 2) * a[i][1]]); r = r.map((q, i) => [q[0] + h * v[i][0], q[1] + h * v[i][1]]); a = acc(); v = v.map((w, i) => [w[0] + (h / 2) * a[i][0], w[1] + (h / 2) * a[i][1]]);
    if (k % garde === 0) l.push(r);
  }
  return l;
}
const systeme = (m, ds) => { const s = m.reduce((a, b) => a + b), v = [0, ...ds.map((d) => Math.sqrt(G / d))], c = v.reduce((a, w, i) => a + w * m[i], 0) / s; return [[[0, 0], ...ds.map((d) => [d, 0])], v.map((w) => [0, w - c])]; };
const M3 = [1, 0.001, 0.0003];
{
  const R = plan(400, 315, 23), l = nCorps(M3, ...systeme(M3, [5.2, 9.5]), 0.05, 600), c = (i, n, col) => Ch(l.slice(0, n).filter((_, k) => k % 4 === 0).map((r) => R.p(...r[i])), col, 6);
  const f = l.at(-1);
  A['19-trois-corps'] = titre('a star and two giant planets') + c(2, 601, violet) + c(1, 241, bleu) + etoile(R, 20) + Pt(...R.p(...f[1]), bleu, 14) + Pt(...R.p(...f[2]), violet, 12) +
    T(400, 372, 'star', { c: orange, s: 32 }) + T(20, 130, '5.2 au', { ...S, c: bleu }) + T(20, 170, '12 years', { ...S, c: bleu, s: 30 }) + T(780, 130, '9.5 au', { ...E, c: violet }) + T(780, 170, '29 years', { ...E, c: violet, s: 30 }) + bas('orbits to scale, over 30 years', gris, 28);
}
{ // l’étoile part si la réaction manque
  const R = repere(0, 1000, 0, 4, { x: 90, y: 110, l: 620, h: 370 });
  const d = (x) => nCorps(M3, ...systeme(M3, [5.2, 9.5]), 0.05, 20000, x, 100).map((r, i) => R.p(5 * i, Math.hypot(...r[0])));
  A['20-invariants'] = titre('does the star stay put?') + R.axes + Ch(d(false), rouge, 7) + Ch(d(true), bleu, 7) + T(76, R.Y(0) + 10, '0', { ...E, s: 28, c: gris }) + T(76, R.Y(3) + 10, '3', { ...E, s: 28, c: gris }) + Lg(82, R.Y(3), 98, R.Y(3), gris, 4) +
    T(105, 108, 'star, distance from start (au)', { ...S, s: 28, c: gris }) + T(330, 215, 'reaction forgotten', { c: rouge }) + T(560, R.Y(0) - 24, 'correct', { c: bleu }) + T(710, 520, '1,000 years', { ...E, s: 28, c: gris }) + bas('momentum catches the mistake');
}
{ // passage à 0,01 ua
  const e = 0.99, R = plan(330, 300, 1300), l = avancer(verlet, auPlusLoin(e), 0.001, 505).filter((u) => Math.hypot(u[0], u[1]) < 0.42);
  const vraie = suite(Math.PI - 0.9, Math.PI + 0.9, 80, (u) => R.p(e + Math.cos(u), Math.sqrt(1 - e * e) * Math.sin(u))).filter((p) => p[0] < 790);
  const vus = l.filter((u) => R.X(u[0]) > 12 && R.X(u[0]) < 788 && R.Y(u[1]) > 90 && R.Y(u[1]) < 470);
  A['21-rencontre'] = titre('a comet passes too close') + Ch(vraie, gris, 5, '14 12') + Ch(vus.map((u) => R.p(u[0], u[1])), bleu, 3) + vus.map((u) => Pt(...R.p(u[0], u[1]), bleu, 10)).join('') + etoile(R, 13) +
    T(290, 310, 'star', { ...E, c: orange, s: 32 }) + T(560, 465, 'true orbit', { c: gris, s: 30 }) + T(20, 130, 'one dot per step', { ...S, c: bleu, s: 30 }) +
    T(400, 535, 'passes at 0.01 au, moves 0.09 au per step', { s: 32 }) + bas('the pull is read in the wrong places', rouge);
}
{ // force adoucie, et son prix
  const Z = { x: 60, y: 130, l: 300, h: 330 }, R = repere(0, 0.5, 0, 60, Z), f = (d, e) => d / (d * d + e * e) ** 1.5;
  const com = auPlusLoin(0.99), l = avancer(verlet, com, 0.0001, 10074, attraction(0.1)), K = plan(655, 320, 73);
  const l0 = suite(0, 2 * Math.PI, 160, (u) => K.p(0.99 + Math.cos(u), Math.sqrt(1 - 0.99 ** 2) * Math.sin(u)));
  A['22-adoucissement'] = titre('softened pull, and its price') + R.axes + Ch(suite(0.13, 0.5, 60, (d) => R.p(d, f(d, 0))), gris, 6) + Ch(suite(0, 0.5, 80, (d) => R.p(d, f(d, 0.1))), bleu, 7) + T(195, 170, 'true', { ...S, c: gris, s: 32 }) + T(90, 440, 'ε = 0.1', { ...S, c: bleu, s: 28 }) +
    T(60, 112, 'pull', { ...S, s: 28, c: gris }) + T(360, 500, 'distance: 0.5 au', { ...E, s: 28, c: gris }) + Lg(400, 100, 400, 510, clair, 5) + `<g transform="translate(-60 0)">${Ch(l0, gris, 5, '10 10')}${trace(K, l, bleu, 6, 40)}${etoile(K, 14)}</g>` +
    T(600, 130, 'after one turn', { s: 30 }) + T(620, 500, 'turned by 135°', { c: rouge, s: 32 }) + bas('no more blow-up, but another law');
}
const maxi = (l) => { let m = 0; return l.map((v) => (m = Math.max(m, Math.abs(v)))); };
const ecarts = (m, N, tours) => maxi(avancer(m, ELLIPSE, 1 / N, N * tours).map((u) => ecartEnergie(u, ELLIPSE)));
/** Un point par tour, puis de plus en plus espacés. */
const tours = (T1) => suite(0, Math.log10(T1), 60, (v) => Math.round(10 ** v)).filter((t, i, a) => i === 0 || t !== a[i - 1]);
const gradLog = (R, xs, ys, y0, x0 = 104) => xs.map((v) => T(R.X(v), y0, v.toLocaleString('en'), { s: 28, c: gris })).join('') + ys.map(([v, t]) => T(x0 - 14, R.Y(v) + 10, t, { ...E, s: 28, c: gris })).join('');
{
  const R = repereLog(1, 100, 0.001, 1, { z: { x: 130, y: 120, l: 600, h: 350 } });
  const [v, k] = [ecarts(verlet, 400, 100), ecarts(rk4, 100, 100)], t = tours(100);
  A['23-cout-egal'] = titre('same work: 400 forces per turn') + R.grille + R.axes + Ch(t.map((n) => R.p(n, v[400 * n])), bleu, 7) + Ch(t.map((n) => R.p(n, k[100 * n])), violet, 7) + gradLog(R, [1, 100], [[0.01, '0.01%'], [1, '1%']], 508, 134) +
    halo(T(260, R.Y(0.0657) - 22, 'Verlet', { c: bleu })) + halo(T(390, R.Y(0.0085), 'RK4', { c: violet })) + Lg(R.X(23), R.Y(0.001), R.X(23), R.Y(0.0657), encre, 4, '6 10') + halo(T(R.X(23) + 14, R.Y(0.0022), '23 turns', { ...S, s: 30 })) + T(145, 108, 'largest energy gap', { ...S, s: 28, c: gris }) + bas('across: number of turns', gris, 28);
}
{
  const R = repereLog(1, 1000, 0.01, 10, { z: { x: 130, y: 120, l: 600, h: 350 } });
  const varie = (sym) => { let u = ELLIPSE, t = 0, n = 0, h = 0, m = 0, k = 0; const pts = [], F = attraction(), T1 = tours(1000); while (k < T1.length) { const g = 0.005 * Math.hypot(u[0], u[1]); h = sym && n ? (g * g) / h : g; u = verlet(F, u, h); t += h; n++; m = Math.max(m, Math.abs(ecartEnergie(u, ELLIPSE))); while (k < T1.length && t >= T1[k]) pts.push([T1[k++], m]); } return pts; };
  const f = ecarts(verlet, 200, 1)[200];
  A['24-pas-variable'] = titre('step chosen from the distance') + R.grille + R.axes + Ch([R.p(1, f), R.p(1000, f)], gris, 6, '14 12') + Ch(varie(false).map((p) => R.p(...p)), rouge, 7) + Ch(varie(true).map((p) => R.p(...p)), bleu, 7) +
    gradLog(R, [1, 1000], [[0.1, '0.1%'], [1, '1%']], 508, 134) + halo(T(250, R.Y(f) - 18, 'fixed step', { c: gris })) + halo(T(560, R.Y(2.4), 'naive rule', { c: rouge })) + halo(T(560, R.Y(0.08) + 46, 'symmetric rule', { c: bleu })) +
    T(145, 108, 'largest energy gap', { ...S, s: 28, c: gris }) + bas('across: turns; 200 steps per turn', gris, 28);
}
{
  const R = plan(330, 300, 128), { etats } = tourner(1, 100, 100), d = etats.slice(-101), f = etats.at(-1);
  A['25-phase'] = titre('right energy, wrong place') + ellipse(R) + trace(R, d, bleu, 6) + etoile(R) + Pt(...R.p(1.5, 0), gris, 16) + Pt(R.X(f[0]), R.Y(f[1]), bleu, 16) +
    T(R.X(1.5) + 26, 310, 'true planet', { ...S, c: gris, s: 30 }) + T(R.X(f[0]) + 28, R.Y(f[1]) + 12, 'computed', { ...S, c: bleu, s: 30 }) + Lg(...R.p(1.4, -0.1), R.X(f[0]) + 14, R.Y(f[1]) - 14, rouge, 4, '8 10') + halo(T(R.X(0.86) + 10, R.Y(-0.7) + 40, '2.02 au', { ...S, c: rouge, s: 32 })) +
    T(775, 120, 'turn 100', { ...E, s: 32 }) + T(400, 580, 'energy gap: 1.0% at most, all along', { s: 32 });
}
{
  const m = [1, 0.01, 0.01], [r, v] = systeme(m, [1, 1.4]), r2 = r.map((q, i) => (i === 1 ? [q[0] + 1e-9, 0] : q));
  const a = nCorps(m, r, v, 0.001, 35000, true, 250), b = nCorps(m, r2, v, 0.001, 35000, true, 250);
  const R = repereLog(1, 10, 1e-9, 10, { lx: false, z: { x: 150, y: 120, l: 580, h: 370 } });
  const X = (t) => 150 + (580 * t) / 35;
  const g = [-9, -6, -3, 0].map((e) => Lg(150, R.Y(10 ** e), 730, R.Y(10 ** e), clair, 3)).join('');
  A['26-chaos'] = titre('two runs, 150 m apart at the start') + g + R.axes + Ch(a.map((q, i) => [X(i / 4), R.Y(Math.max(1e-9, ...q.map((p, j) => Math.hypot(p[0] - b[i][j][0], p[1] - b[i][j][1]))))]), rouge, 5) +
    [[1e-9, '150 m'], [1e-6, '150 km'], [1, '1 au']].map(([y, t]) => T(140, R.Y(y) + 10, t, { ...E, s: 28, c: gris })).join('') + T(165, 108, 'gap between the two runs', { ...S, s: 28, c: gris }) + [0, 10, 20, 30].map((t) => T(X(t), 524, String(t), { s: 28, c: gris })).join('') + bas('across: years; energy gap 0.1% at most', gris, 28);
}
{
  const l = [['what matters', 'choose', encre, '#f1f5fb'], ['a short, exact path', 'RK4', violet, lilas], ['energy, many turns', 'Verlet', bleu, ciel], ['close passes', 'adapted step', orange, peche]];
  A['28-reponse'] = titre('RK4 or Verlet: what must be kept?', 38) + l.map(([a, b, c, f], i) => Bx(40, 92 + i * 108, 440, 92, f, clair) + Bx(494, 92 + i * 108, 266, 92, f, clair) + T(62, 149 + i * 108, a, { ...S, c, s: i ? 34 : 30 }) + T(627, 149 + i * 108, b, { c, s: i ? 34 : 30 })).join('') +
    bas('Euler: the planet drifts away', rouge, 34);
}
{ // ordre élevé : valeurs du script de référence (DOP853 vient de SciPy)
  const { eleve } = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/integrateurs-geometriques.json', import.meta.url), 'utf8'));
  const R = repereLog(1, 1000, 1e-6, 1, { z: { x: 130, y: 120, l: 600, h: 350 } });
  const c = (n, f) => eleve.find((x) => x.methode === n && (f ? x.forces === f : x.tolerance === 1e-8)).ecarts;
  const trait = (l, col) => Ch(l.map((p) => R.p(...p)), col, 7) + l.map((p) => Pt(...R.p(...p), col, 9)).join('');
  A['27-ordre-eleve'] = titre('about 400 forces per turn') + R.grille + R.axes + trait(c('verlet', 400), bleu) + trait(c('suzuki', 400), vert) + trait(c('dop853'), orange) +
    gradLog(R, [1, 1000], [[1e-4, '0.0001%'], [1, '1%']], 508, 134) + halo(T(430, R.Y(0.066) - 20, 'Verlet', { c: bleu })) + halo(T(300, R.Y(0.003) - 20, 'symplectic, order 4', { c: vert, s: 32 })) + halo(T(520, R.Y(1.5e-5), 'DOP853', { c: orange })) +
    T(145, 108, 'largest energy gap', { ...S, s: 28, c: gris }) + bas('across: number of turns', gris, 28);
}
export default A;
