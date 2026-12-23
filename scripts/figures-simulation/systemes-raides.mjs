import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { avancer, exacte, FACTEURS, matrice, valeursPropres } from '../../src/lib/simulateurs/lecons/systemes-raides.ts';

// Couleurs : air et vraie température en vert, murs en sombre, Euler explicite en rouge, Euler implicite en bleu,
// trapèzes en violet, zone stable en menthe.
const S = {};
const E = { a: 'end' }, D = { a: 'start' };
const Z = { x: 100, y: 100, l: 630, h: 380 };
const A = matrice(), [RAPIDE] = valeursPropres(A);
const titre = (t, s = 40) => T(400, 58, t, { s });
const bas = (t, s = 34, y = 572) => T(400, y, t, { s });
const air = (t, u0) => exacte(A, t, u0)[0] + 5, murs = (t, u0) => exacte(A, t, u0)[1] + 5;
const gx = (R, l) => l.map(([v, t]) => T(R.X(v), Z.y + Z.h + 38, t, { s: 30 })).join('');
const gy = (R, l) => l.map((v) => T(Z.x - 12, R.Y(v) + 10, String(v).replace('-', '−'), { ...E, s: 30 })).join('');
const pts = (l, c, k = 10) => l.map((p) => Pt(...p, c, k)).join('');
const vrai = (R, a, b, f = air, c = vert, d = '') => Ch(suite(a, b, 300, (t) => R.p(t, f(t))), c, 6, d);
const serie = (R, m, h, n, c, u0) => { const l = avancer(m, A, h, n * h, u0).map((u, i) => R.p(i * h, u[0] + 5)); return Ch(l, c, 5) + pts(l, c); };
/** Tracé coupé au cadre du repère. */
const coupe = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const forme = (l, f, c, e = 5) => `<path d="M${l.map((p) => p.map((v) => Math.round(v * 10) / 10).join(' ')).join('L')}Z" fill="${f}" stroke="${c}" stroke-width="${e}"/>`;

{ // deux réserves
  S['01-deux-reserves'] = titre('two stores of heat, one way out') + boite(40, 210, 200, 200, 'walls', encre, '#f1f5fb', 44) + boite(410, 250, 160, 120, 'air', vert, menthe, 44) + Fl(250, 310, 400, 310, encre, 16) + Fl(578, 310, 660, 310, gris, 5) + T(325, 268, '200 W/K', { s: 32 }) + T(728, 322, 'outside', { s: 32, c: gris }) + T(640, 268, '40 W/K', { s: 32, c: gris }) + T(140, 460, '1.34 MJ/K', { s: 38 }) + T(490, 430, '0.10 MJ/K', { s: 38, c: vert }) + bas('the air stores little: it reacts fast', 38);
}
{ // deux durées, deux fenêtres de temps
  const z = (x) => ({ x, y: 130, l: 300, h: 300 });
  const vue = (x, tm, a, b) => { const R = repere(0, tm, 5, 21, z(x)); return R.axes + Ch(suite(0, tm, 200, (t) => R.p(t, murs(t))), encre, 6, '16 12') + Ch(suite(0, tm, 200, (t) => R.p(t, air(t))), vert, 7) + T(x, 470, '0', { s: 30 }) + T(x + 282, 470, a, { s: 30 }) + T(x + 150, 520, b, { s: 36 }); };
  S['02-deux-durees'] = titre('two clocks in one room') + vue(80, 0.5, '30 min', 'the air: minutes') + vue(450, 24, '24 h', 'the walls: hours') + T(300, 143, 'walls', { s: 32 }) + T(250, 250, 'air', { s: 32, c: vert }) + bas('both start at 20 °C; two time windows', 34);
}
{ // explosion d’Euler
  const R = repere(0, 2.5, -10, 50, Z);
  S['03-explosion'] = titre('explicit Euler: 3 min longer, and it breaks', 37) + R.axes + coupe('c3', Z, vrai(R, 0, 2.5) + serie(R, 'euler', 0.25, 10, rouge) + serie(R, 'euler', 0.2, 12, violet)) + gy(R, [0, 40]) + gx(R, [[0, '0'], [1, '1 h'], [2, '2 h']]) + halo(T(R.X(1.28), R.Y(37), 'step 15 min', { c: rouge })) + halo(T(R.X(0.62), R.Y(-4), 'step 12 min', { c: violet })) + T(R.X(0) + 10, 92, 'air (°C)', { ...D, s: 30 }) + bas('green line: the true air');
}
{ // la question de RK4
  const barre = (y, n, h, c, t) => { const L = 620 * (h / 60); return suite(0, n - 1, n - 1, (i) => Lg(90 + i * L, y, 90 + (i + 1) * L, y, c, 6)).join('') + suite(0, n, n, (i) => Pt(90 + i * L, y, c, 12)).join('') + T(90, y - 32, t, { ...D, s: 36, c }); };
  S['04-question'] = titre('does a higher order allow a longer step?', 37) + barre(200, 4, 15, rouge, 'Euler, 15 min: it blows up') + barre(360, 3, 20, encre, 'RK4, 20 min: what happens?') + T(90, 430, '0', { s: 32 }) + T(710, 430, '1 h', { s: 32 }) + T(400, 525, '?', { s: 90, c: violet });
}
{ // système raide : air posé
  const R = repere(0, 4, -10, 50, Z), u0 = [12.6, 15];
  S['05-raide'] = titre('the true curve is calm, the step is not free', 36) + R.axes + coupe('c5', Z, vrai(R, 0, 4, (t) => air(t, u0)) + serie(R, 'euler', 0.5, 8, rouge, u0)) + gy(R, [0, 40]) + gx(R, [[0, '0'], [2, '2 h'], [4, '4 h']]) + T(R.X(0) + 10, 92, 'air (°C)', { ...D, s: 30 }) + T(R.X(1.05), R.Y(24), 'true air', { c: vert }) + T(R.X(1.35), R.Y(41), 'Euler, step 30 min', { c: rouge }) + bas('the air starts almost settled');
}
{ // la durée compte
  const n = (T) => Math.ceil(T / (2 / -RAPIDE) - 1e-9);
  const ligne = (y, t, k, l, f, c) => T(210, y + 48, t, { ...E, s: 38 }) + Bx(230, y, l, 70, f, c, 6) + T(250 + l, y + 48, k, { ...D, s: 38 });
  const L = (T) => Math.max(8, (n(T) / n(24)) * 400);
  S['06-duree'] = titre('same room, how long do you simulate?') + T(230, 125, 'fewest Euler steps that stay bounded', { ...D, s: 30 }) + ligne(160, '10 min', `${n(1 / 6)}`, L(1 / 6), menthe, vert) + ligne(280, '10 h', `${n(10)}`, L(10), peche, rouge) + ligne(400, '24 h', `${n(24)}`, L(24), peche, rouge) + bas('the matrix is the same in all three rows');
}
{ // équation test
  S['07-equation-test'] = titre('one room, two simple equations') + boite(260, 100, 280, 86, 'u′ = A · u', encre, '#f1f5fb', 44) + Fl(340, 195, 215, 265) + Fl(460, 195, 585, 265) + boite(50, 280, 330, 86, 'λ = −9.09 per h', vert, menthe, 38) + boite(420, 280, 330, 86, 'λ = −0.085 per h', encre, '#f1f5fb', 38) + T(215, 415, 'fast: 6.6 min', { c: vert, s: 36 }) + T(585, 415, 'slow: 11.8 h', { s: 36 }) + boite(210, 460, 380, 86, 'u′ = λ · u', violet, lilas, 44);
}
/** Plan complexe z, à échelles égales, bord d’une région par le changement de |G| = 1. */
const plan = (x0, x1, z, id) => { const k = z.l / (x1 - x0), R = repere(x0, x1, -z.h / k / 2, z.h / k / 2, z); return { ...R, k, croise: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(R.X(0), z.y, R.X(0), z.y + z.h, gris, 4), cadre: Bx(z.x, z.y, z.l, z.h, 'none', clair, 4), id, z }; };
const rk = ([x, y]) => { // |1 + z + z²/2 + z³/6 + z⁴/24|, par Horner
  let a = 1, b = 0;
  for (const k of [4, 3, 2, 1]) [a, b] = [1 + (a * x - b * y) / k, (a * y + b * x) / k];
  return Math.hypot(a, b);
};
/** Bord de la région de RK4, vue depuis (−1,3 ; 0) : le premier point où |G| dépasse 1. */
const bordRK = suite(0, 2 * Math.PI, 720, (w) => {
  const p = (q) => [-1.3 + q * Math.cos(w), q * Math.sin(w)];
  let q = 0; while (rk(p(q)) <= 1) q += 0.01;
  let [a, b] = [q - 0.01, q]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (rk(p(m)) <= 1) a = m; else b = m; }
  return p(a);
});
const disque = (P, c, q, f, b, e = 6) => `<circle cx="${P.X(c)}" cy="${P.Y(0)}" r="${P.k * q}" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;
{ // région d’Euler
  const P = plan(-3.2, 1.2, { x: 60, y: 90, l: 680, h: 420 }, 'c8');
  S['08-region'] = titre('explicit Euler: stay inside the disc') + disque(P, -1, 1, menthe, vert) + P.croise + pts([P.p(0.2 * RAPIDE, 0)], bleu, 14) + pts([P.p(0.25 * RAPIDE, 0)], rouge, 14) + T(P.X(-1), P.Y(0.45), 'bounded', { c: vert, s: 38 }) + T(P.X(-2.35), P.Y(0.75), 'blows up', { c: rouge, s: 38 }) + halo(T(P.X(-1.55), P.Y(-0.24), '12 min', { c: bleu })) + halo(T(P.X(-2.62), P.Y(-0.24), '15 min', { c: rouge })) + T(P.X(-1) , P.Y(0) - 14, '−1', { s: 30 }) + T(P.X(0) + 14, P.Y(0) - 14, '0', { ...D, s: 30 }) + bas('the plane of z = h · λ', 36);
}
{ // pas maximal
  const R = repere(0, 20, 0, 1, { x: 90, y: 250, l: 640, h: 60 }), l = 120 / -RAPIDE;
  S['09-pas-max'] = titre('the fastest direction sets the limit') + Bx(R.X(0), 230, R.X(l) - R.X(0), 100, menthe, vert, 4) + Bx(R.X(l), 230, R.X(20) - R.X(l), 100, peche, rouge, 4) + T((R.X(0) + R.X(l)) / 2, 292, 'bounded', { c: vert, s: 38 }) + T((R.X(l) + R.X(20)) / 2, 292, 'blows up', { c: rouge, s: 38 }) + T(R.X(l), 200, '13.2 min', { s: 44 }) + T(R.X(0), 378, '0', { s: 32 }) + T(R.X(20), 378, '20 min', { s: 32 }) + T(400, 460, 'limit = 2 / 9.09 h', { s: 44 }) + bas('the slow direction alone would allow 23.5 h', 34, 540);
}
{ // valeur propre complexe
  const P = plan(-2.3, 1.3, { x: 60, y: 90, l: 680, h: 420 }, 'c10'), q = (h) => P.p(-h, h * Math.sqrt(99));
  S['10-complexe'] = titre('an oscillator soon leaves the disc') + coupe('c10', P.z, disque(P, -1, 1, menthe, vert) + P.croise + Lg(...q(0), ...q(0.105), encre, 5, '12 10')) + Pt(...q(0.02), bleu, 14) + Pt(...q(0.05), rouge, 14) + Pt(...q(0.1), rouge, 14) + T(P.X(0.07), P.Y(0.17), 'h = 0.02 s', { ...D, c: bleu }) + T(P.X(0.07), P.Y(0.5), 'h = 0.05 s', { ...D, c: rouge }) + T(P.X(0.02), P.Y(0.95), 'h = 0.1 s', { ...D, c: rouge }) + T(P.X(-1), P.Y(-0.4), 'bounded', { c: vert, s: 38 }) + bas('λ = −1 + 9.95i per second', 36);
}
{ // régions de RK4 et d’Euler
  const P = plan(-4.6, 2.4, { x: 60, y: 90, l: 680, h: 440 }, 'c11'), b = bordRK.map((p) => P.p(...p));
  S['11-rk4'] = titre('RK4: a larger region, still finite') + coupe('c11', P.z, forme(b, menthe, encre, 6) + disque(P, -1, 1, peche, rouge, 5) + P.croise) + Pt(...P.p((RAPIDE * 20) / 60, 0), rouge, 13) + T(P.X(-1), P.Y(0.28), 'Euler', { c: rouge }) + T(P.X(-1.1), P.Y(1.6), 'RK4', { s: 38 }) + T(P.X(-3.1), P.Y(-0.62), '20 min', { ...E, c: rouge }) + halo(T(P.X(-2.72), P.Y(0.2), '−2.79', { ...E, s: 32 })) + T(P.X(0.15), P.Y(0.17), '0', { ...D, s: 30 }) + bas('the plane of z = h · λ', 36);
}
const table = (y0, pas, cols, lignes, s = 34) => lignes.map((l, i) => (i ? Lg(40, y0 + i * pas - pas * 0.62, 760, y0 + i * pas - pas * 0.62, clair, 4) : '') + l.map((c, j) => (c === '+' ? coche(cols[j], y0 + i * pas - 12) : c === '-' ? croix(cols[j], y0 + i * pas - 12) : T(cols[j], y0 + i * pas, c, { s: i ? s : 32, a: j ? 'middle' : 'start', c: i ? encre : gris }))).join('')).join('');
S['12-trois-questions'] = titre('three questions, not one') + table(150, 105, [50, 340, 510, 680], [['Euler, step', 'model calm', 'bounded', 'accurate'], ['3 min', '+', '+', '+'], ['12 min', '+', '+', '-'], ['15 min', '+', '-', '-']], 40) + bas('accurate: air within 0.5 °C of the truth', 34, 540);
{ // Euler implicite : pente à l’arrivée
  const R = repere(0, 0.36, 0, 17, Z), y0 = 15, h = 0.3, l = -6, y1 = y0 / (1 - h * l), k = l * y1;
  S['13-implicite'] = titre('use the slope of the place you land on', 38) + R.axes + Ch(suite(0, 0.36, 100, (t) => R.p(t, y0 * Math.exp(l * t))), vert, 6) + Lg(...R.p(0, y0), ...R.p(0.167, 0), rouge, 5, '14 12') + Lg(...R.p(0, y0), ...R.p(h, y1), bleu, 6) + Lg(...R.p(h - 0.045, y1 - 0.045 * k), ...R.p(h + 0.045, y1 + 0.045 * k), bleu, 11) + Pt(...R.p(0, y0), encre, 13) + Pt(...R.p(h, y1), bleu, 13) + T(R.X(0.17), R.Y(12.3), 'implicit: slope at the end', { ...D, c: bleu, s: 32 }) + T(R.X(0.018), R.Y(1.2), 'explicit', { ...D, c: rouge, s: 32 }) + T(R.X(0), 518, 'start', { s: 32 }) + T(R.X(h), 518, 'one step later', { s: 32 });
}
{ // région d’Euler implicite
  const P = plan(-2.6, 2.6, { x: 60, y: 90, l: 680, h: 420 }, 'c14');
  S['14-a-stable'] = titre('implicit Euler: stable outside the disc', 38) + coupe('c14', P.z, Bx(60, 90, 680, 420, menthe, 'none', 0) + disque(P, 1, 1, '#ffffff', bleu) + P.croise) + P.cadre + T(P.X(-1.3), P.Y(0.9), 'all of this half', { c: vert, s: 36 }) + T(P.X(-1.3), P.Y(0.6), 'is bounded', { c: vert, s: 36 }) + T(P.X(1), P.Y(0.35), 'grows', { c: rouge, s: 36 }) + T(P.X(1), P.Y(0) - 12, '1', { s: 30 }) + T(P.X(0) - 12, P.Y(0) - 12, '0', { ...E, s: 30 }) + bas('A-stable: the whole left half-plane', 36);
}
{ // stable et faux
  const R = repere(0, 10, 5, 21, Z), u = avancer('implicite', A, 10, 10), v = avancer('implicite', A, 1, 10);
  S['15-stable-faux'] = titre('stable, smooth, and wrong') + R.axes + vrai(R, 0, 10) + Lg(...R.p(0, 20), ...R.p(10, u[1][0] + 5), bleu, 5, '16 12') + pts([R.p(0, 20), R.p(10, u[1][0] + 5)], bleu, 14) + pts(v.slice(1).map((w, i) => R.p(i + 1, w[0] + 5)), encre, 8) + gy(R, [5, 20]) + gx(R, [[0, '0'], [10, '10 h']]) + T(R.X(4), R.Y(18.1), 'one 10 h step: 11.9 °C', { ...D, c: bleu, s: 32 }) + T(R.X(9.4), R.Y(7.7), 'true air: 10.4 °C', { ...E, c: vert, s: 32 }) + T(R.X(0) + 10, 92, 'air (°C)', { ...D, s: 30 }) + bas('small dark dots: 1 h steps', 34);
}
{ // trapèzes
  const R = repere(0, 1.15, 0, 17.5, Z), l = -1.5, y0 = 15, y1 = (y0 * (1 + l / 2)) / (1 - l / 2), t = (x, y, c) => { const k = l * y, d = 0.12; return Lg(...R.p(x - d * 0.6, y - d * 0.6 * k), ...R.p(x + d, y + d * k), c, 11); };
  S['16-trapezes'] = titre('half the slope here, half the slope there', 38) + R.axes + Ch(suite(0, 1.15, 100, (x) => R.p(x, y0 * Math.exp(l * x))), vert, 6) + Lg(...R.p(0, y0), ...R.p(1, y1), violet, 6) + Lg(...R.p(0, y0), ...R.p(0.13, y0 + 0.13 * l * y0), rouge, 11) + t(1, y1, bleu) + Pt(...R.p(0, y0), encre, 13) + Pt(...R.p(1, y1), violet, 13) + T(R.X(0.1), R.Y(15.4), 'slope at the start', { ...D, c: rouge }) + T(R.X(0.9), R.Y(0.9), 'slope at the end', { ...E, c: bleu }) + T(R.X(0.46), R.Y(11), 'step: their average', { ...D, c: violet, s: 32 }) + T(R.X(0), 518, 'start', { s: 32 }) + T(R.X(1), 518, 'one step later', { s: 32 });
}
{ // zigzag, pas d’une heure
  const R = repere(0, 6, 10, 21, Z);
  S['17-zigzag'] = titre('trapezoidal method, 1 h step: it zigzags', 37) + R.axes + vrai(R, 0, 6) + serie(R, 'trapezes', 1, 6, violet) + gy(R, [10, 20]) + gx(R, [[0, '0'], [3, '3 h'], [6, '6 h']]) + T(R.X(0) + 10, 92, 'air (°C)', { ...D, s: 30 }) + T(R.X(2.3), R.Y(17.4), 'calculated air', { ...D, c: violet }) + T(R.X(1.1), R.Y(12.3), 'true air: no zigzag', { ...D, c: vert }) + bas('and with a 2 h step?', 38);
}
{ // facteurs vers l’infini
  const R = repereLog(0.1, 1000, -1.25, 1.25, { ly: false, z: Z }), c = (m, k) => Ch(suite(-1, 3, 300, (e) => 10 ** e).map((x) => [x, FACTEURS[m](-x)]).filter(([, y]) => y > -1.24).map((p) => R.p(...p)), k, 7);
  S['18-l-stable'] = titre('what is left of a very fast part?') + Bx(Z.x, R.Y(1), Z.l, R.Y(-1) - R.Y(1), '#effaf6', 'none', 0) + [1, 0, -1].map((v) => Lg(Z.x, R.Y(v), Z.x + Z.l, R.Y(v), v ? vert : gris, 4, v ? '12 10' : '')).join('') + R.axes + c('euler', rouge) + c('implicite', bleu) + c('trapezes', violet) + gy(R, [1, 0, -1]) + [[0.1, '0.1'], [1000, '1000']].map(([v, t]) => T(R.X(v), 518, t, { s: 30 })).join('') + T(R.X(28), R.Y(0.16), 'implicit Euler → 0', { ...D, c: bleu, s: 32 }) + T(R.X(28), R.Y(-0.62), 'trapezoidal → −1', { ...D, c: violet, s: 32 }) + T(R.X(1.35), R.Y(-0.8), 'explicit', { ...E, c: rouge, s: 32 }) + bas('factor G of one step, against h · |λ|', 34);
}
{ // un système à chaque pas
  const M = (x, y, l, c, f) => Bx(x, y, 270, 130, f, c) + l.map((t, i) => T(x + 70 + (i % 2) * 130, y + 55 + Math.floor(i / 2) * 50, t, { c, s: 36 })).join('');
  S['19-systeme'] = titre('one step = one linear system') + M(50, 120, ['9.64', '−7.2', '−0.54', '1.54'], bleu, ciel) + boite(350, 120, 150, 130, 'next', violet, lilas, 40) + Lg(528, 175, 562, 175, encre, 7) + Lg(528, 197, 562, 197, encre, 7) + boite(590, 120, 160, 130, 'now', encre, '#f1f5fb', 40) + Fl(185, 262, 185, 330, bleu) + boite(50, 345, 270, 90, 'L · U: once', bleu, ciel, 38) + Fl(335, 390, 440, 390, bleu) + boite(455, 345, 295, 90, 'reuse each step', bleu, ciel, 36) + bas('same A, same h: the matrix never changes', 34, 525);
}
const KP = (0.9 * 5.67e-8) / 4000, fP = (v) => -KP * (v ** 4 - 293 ** 4), FP = (v) => v - 800 - 300 * fP(v), dF = (v) => 1 + 300 * 4 * KP * v ** 3;
const ITER = [800]; for (let i = 0; i < 4; i++) ITER.push(ITER[i] - FP(ITER[i]) / dF(ITER[i]));
{ // plaque : explicite absurde, équation à résoudre
  const R = repere(-800, 850, 0, 1, { x: 60, y: 300, l: 680, h: 10 });
  const m = (v, t, c, dy) => Pt(R.X(v), 300, c, 15) + T(R.X(v), dy, t, { c, s: 34 });
  S['20-non-lineaire'] = titre('a hot plate, one step of 300 s') + Bx(60, 285, R.X(0) - 60, 30, peche, 'none', 0) + Lg(60, 300, 740, 300, gris, 5) + Lg(R.X(0), 270, R.X(0), 330, encre, 5) + T(R.X(0), 375, '0 K', { s: 32 }) + m(-739, '−739 K', rouge, 250) + m(800, '800 K', encre, 250) + m(528.8, '?', bleu, 262) + Ch(suite(0, 1, 60, (w) => [R.X(800) + (R.X(-739) - R.X(800)) * w, 215 - 340 * w * (1 - w) * 0.35]), rouge, 5, '14 12') + T(235, 440, 'explicit: impossible', { c: rouge, s: 34 }) + T(590, 440, 'start', { ...D, s: 34 }) + bas('implicit: find v = 800 + 300 · f(v)', 38, 520).replace(encre, bleu);
}
{ // Newton
  const R = repere(480, 830, -200, 1650, Z);
  S['21-newton'] = titre('Newton finds the next temperature') + Lg(Z.x, R.Y(0), Z.x + Z.l, R.Y(0), gris, 4) + Ch(suite(480, 815, 100, (v) => R.p(v, FP(v))), encre, 6) + ITER.slice(0, 3).map((v, i) => Lg(...R.p(v, FP(v)), ...R.p(ITER[i + 1], 0), bleu, 5) + (i ? Lg(...R.p(v, 0), ...R.p(v, FP(v)), gris, 4, '8 8') : '') + Pt(...R.p(v, FP(v)), bleu, 11)).join('') + Lg(...R.p(800, 0), ...R.p(800, FP(800)), gris, 4, '8 8') + [[800, '800'], [625.8, '626'], [528.8, '529']].map(([v, t]) => T(R.X(v), R.Y(0) + 46, t, { s: 32 })).join('') + Pt(...R.p(528.8442, 0), vert, 13) + T(R.X(770), R.Y(1400), 'F(v), what is still wrong', { ...E, s: 34 }) + bas('v in kelvins; F = 0 is the answer', 34);
}
{ // jacobienne juste, figée
  const f = [800]; for (let i = 0; i < 12; i++) f.push(f[i] - FP(f[i]) / dF(800));
  const R = repereLog(1, 10, 0.001, 1000, { lx: false, z: Z }), X = (i) => Z.x + 30 + (i * (Z.l - 60)) / 10, V = 528.8442120095333, c = (l, k) => { const q = l.map((v, i) => [X(i), Math.abs(v - V)]).filter(([, e]) => e >= 0.001).slice(0, 11).map(([x, e]) => [x, R.Y(e)]); return Ch(q, k, 5) + pts(q, k); };
  const j = [800]; for (let i = 0; i < 8; i++) j.push(j[i] - FP(j[i]) / dF(j[i]));
  S['22-jacobienne'] = titre('an old slope still works, more slowly', 38) + [0.001, 1, 1000].map((v) => Lg(Z.x, R.Y(v), Z.x + Z.l, R.Y(v), clair, 3)).join('') + R.axes + c(f, violet) + c(j, bleu) + [[1000, '1000'], [1, '1'], [0.001, '0.001']].map(([v, t]) => T(Z.x - 10, R.Y(v) + 10, t, { ...E, s: 28 })).join('') + [0, 5, 10].map((i) => T(X(i), 518, String(i), { s: 30 })).join('') + T(X(4.4), R.Y(0.02), 'fresh slope', { ...D, c: bleu }) + T(X(3.4), R.Y(110), 'slope kept from the start', { ...D, c: violet, s: 32 }) + bas('error (K) after each Newton round', 34);
}
{ // coût
  const col = (x, c, f, l) => Bx(x, 90, 345, 390, f, c) + l.map((t, i) => T(x + 172, [145, 225, 330, 415][i], t, { c: i ? encre : c, s: i ? 34 : 40 })).join('');
  S['23-cout'] = titre('24 h of the room, what do you pay?') + col(40, rouge, peche, ['explicit Euler', '120 steps of 12 min', '120 slopes']) + col(415, bleu, ciel, ['implicit Euler', '24 steps of 1 h', '1 LU', '24 solves']) + bas('fewer steps, dearer steps', 38, 550);
}
{ // multipas
  const R = repere(-0.3, 3, 0, 1, Z), t0 = 0.4, y = (t) => 0.15 + 0.75 * Math.exp(-0.75 * t), p = [t0, t0 + 1, t0 + 2], v = p.map(y);
  const q = (t) => { const s = t - t0; return v[0] * ((s - 1) * (s - 2)) / 2 - v[1] * s * (s - 2) + (v[2] * s * (s - 1)) / 2; }, k = (3 * v[2] - 4 * v[1] + v[0]) / 2;
  S['24-multipas'] = titre('remember the past instead of starting again', 35) + Lg(Z.x, 480, Z.x + Z.l, 480, gris, 4) + Ch(suite(t0 - 0.15, t0 + 2.15, 80, (t) => R.p(t, q(t))), bleu, 6) + Lg(...R.p(p[2] - 0.45, v[2] - 0.45 * k), ...R.p(p[2] + 0.5, v[2] + 0.5 * k), rouge, 9) + p.map((t, i) => Lg(R.X(t), R.Y(v[i]), R.X(t), 480, clair, 4) + Pt(...R.p(t, v[i]), i < 2 ? encre : violet, 15)).join('') + T(R.X(p[0]), 520, 'before', { s: 34 }) + T(R.X(p[1]), 520, 'now', { s: 34 }) + T(R.X(p[2]), 520, 'next', { s: 34, c: violet }) + T(R.X(0.7), R.Y(0.86), 'curve through three points', { ...D, c: bleu, s: 34 }) + T(R.X(2.95), R.Y(0.44), 'its slope = f', { ...E, c: rouge, s: 34 }) + bas('two known points, one unknown', 34);
}
{ // régions de BDF2 et BDF4
  const bord = (k, n = 1400) => suite(0, 2 * Math.PI, n, (w) => { let [a, b] = [0, 0], [x, y] = [1, 0]; const [c, s] = [1 - Math.cos(w), Math.sin(w)]; for (let j = 1; j <= k; j++) { [x, y] = [x * c - y * s, x * s + y * c]; a += x / j; b += y / j; } return [a, b]; });
  const vue = (x, k, t, l) => { const P = plan(-6, 14, { x, y: 130, l: 340, h: 340 }, `c25${k}`); return coupe(`c25${k}`, P.z, Bx(x, 130, 340, 340, menthe, 'none', 0) + `<path d="M${bord(k).map((p) => P.p(...p).map((v) => Math.round(v * 10) / 10).join(' ')).join('L')}Z" fill="#ffffff" fill-rule="nonzero" stroke="${bleu}" stroke-width="5"/>` + P.croise) + P.cadre + T(x + 170, 110, t, { s: 36 }) + T(x + 170, 515, l, { s: 32 }); };
  S['25-bdf'] = T(400, 52, 'a higher order loses some ground', { s: 38 }) + vue(40, 2, 'BDF, order 2', 'left half: all bounded') + vue(420, 5, 'BDF, order 5', 'left half: a bite is lost') + bas('green: bounded, in the plane of z = h · λ', 32);
}
{ // solve_ivp
  const l = (y, t, k, c, f) => boite(40, y, 250, 84, t, c, f, 38) + T(320, y + 54, k, { ...D, s: 34 });
  S['26-solve-ivp'] = titre('who gets through 24 h for less?') + l(100, 'RK45', 'explicit: many short steps', rouge, peche) + l(205, 'Radau', 'implicit, order 5', bleu, ciel) + l(310, 'BDF', 'implicit, orders 1 to 5', bleu, ciel) + l(415, 'LSODA', 'switches by itself', violet, lilas) + bas('default tolerance: RK45, over 3 times the calls', 31);
}
S['27-choisir'] = titre('which solver for this problem?') + boite(220, 95, 360, 84, 'try RK45 first', encre, '#f1f5fb', 40) + Fl(400, 188, 400, 238) + boite(130, 248, 540, 84, 'steps far too small?', violet, lilas, 40) + Fl(250, 340, 190, 415) + Fl(550, 340, 610, 415) + T(165, 385, 'no', { s: 36 }) + T(640, 385, 'yes', { s: 36 }) + boite(40, 425, 310, 84, 'keep RK45', rouge, peche, 38) + boite(450, 425, 310, 84, 'Radau or BDF', bleu, ciel, 38) + bas('tighter tolerance: compare again', 36);
export default S;
