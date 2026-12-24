import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';
import { ajuster, essai, JOUR, piece, SIGNAUX, simuler } from '../../src/lib/simulateurs/lecons/identifier-un-systeme.ts';

// Couleurs : chauffage en rouge, air et relevés en bleu, modèle ARX en violet, modèle physique en vert, équation simulée en rouge, repères et méthode sans calcul en gris.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/identifier-un-systeme.json', import.meta.url), 'utf8'));
const S = {}, E = { a: 'end' }, G = { a: 'start' }, TH = piece();
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const gx = (R, xs, y, nom = (v) => v) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris })).join('');
const gy = (R, x, ys, nom = (v) => v) => ys.map((v) => T(R.X(x) - 12, R.Y(v) + 10, nom(v), { ...E, s: 28, c: gris })).join('');
const moins = (v) => String(v).replace('-', '−');
const courbe = (R, y, c, e = 6, d = '', h = 1 / 6) => Ch(y.map((v, k) => R.p(k * h, v)), c, e, d);
/** Trait en marches : la valeur est tenue d’un relevé au suivant. */
const marches = (R, u, c, e = 6) => Ch(u.flatMap((v, k) => [R.p(k / 6, v), R.p((k + 1) / 6, v)]), c, e);

S['01-machine'] = titre('a machine you cannot open') + Bx(270, 150, 260, 220, encre, encre) + T(400, 300, '?', { c: '#fff', s: 130 }) + Fl(60, 260, 258, 260, rouge, 9) + Fl(542, 260, 740, 260, bleu, 9)
  + T(150, 215, 'u', { c: rouge, s: 46 }) + T(150, 320, 'heating', { c: rouge }) + T(650, 215, 'y', { c: bleu, s: 46 }) + T(650, 320, 'air', { c: bleu }) + T(400, 450, 'limits first: 17 to 23 °C, 0 to 1,200 W', { s: 34 }) + bas('then a test, then a model', 34, 530, { c: gris });

{ const R = repere(0, 42, 0, 8, { x: 90, y: 110, l: 640, h: 360 }), y = simuler(TH, SIGNAUX.echelon);
  S['02-echelon'] = titre('300 W more, held for 42 h') + Bx(R.X(0), R.Y(8), 640, R.Y(3) - R.Y(8), peche, 'none', 0) + R.axes + Lg(R.X(0), R.Y(3), R.X(42), R.Y(3), rouge, 4, '12 10') + courbe(R, y, bleu, 7) + gy(R, 0, [0, 3, 6], (v) => (v ? `+${v}` : '0')) + gx(R, [0, 20], 508) + T(R.X(42), 508, '42 h', { ...E, s: 28, c: gris })
    + T(R.X(1), R.Y(7.1), 'above the limit', { ...G, c: rouge }) + T(R.X(42) - 6, R.Y(6), '+7.3 °C', { ...E, c: bleu }) + bas('change of the air, in °C', 34, 562); }

{ const f = D.sinus_seul.f, g = D.sinus_seul.g, J = [f, g], L = repere(0, 8, -1.6, 1.6, { x: 50, y: 150, l: 320, h: 290 }), M = repere(0, 42, 0, 8, { x: 450, y: 150, l: 310, h: 290 });
  const u = suite(0, 755, 755, (k) => 0.3 * Math.sin((2 * Math.PI * k) / 24)), fin = (th) => simuler(th, u).slice(576, 625);
  S['03-sinus'] = titre('two machines, one sine wave') + L.axes + M.axes + courbe(L, fin(TH), bleu, 11) + courbe(L, fin(J), encre, 5, '4 14') + courbe(M, simuler(TH, SIGNAUX.echelon), bleu, 7) + courbe(M, simuler(J, SIGNAUX.echelon), encre, 6, '4 12')
    + T(210, 125, 'sine: same air') + T(605, 125, 'step: not at all') + T(755, 245, '+7.3 °C', { ...E, c: bleu }) + T(745, 365, '+1.4 °C', E) + T(210, 485, '8 h', { s: 28, c: gris }) + T(605, 485, '42 h', { s: 28, c: gris }) + bas('one period gives two numbers, no more', 36, 560, { c: rouge }); }

{ const R = repere(0, 14, -0.42, 0.42, { x: 60, y: 330, l: 690, h: 150 }), c = (i) => 150 + i * 84;
  S['04-suite'] = titre('six cells make the sequence') + [1, 1, 1, 1, 1, 1].map((v, i) => Bx(c(i), 130, 76, 76, i > 3 ? peche : '#f1f5fb', i > 3 ? rouge : gris, 8) + T(c(i) + 38, 184, v, { s: 42 })).join('') + Fl(c(5) + 80, 168, 735, 168, rouge)
    + Ch([[c(4) + 38, 212], [c(4) + 38, 262], [100, 262], [100, 168]], encre, 5) + Lg(c(5) + 38, 212, c(5) + 38, 262, encre, 5) + Lg(c(4) + 38, 262, c(5) + 38, 262, encre, 5) + Fl(100, 168, 144, 168, encre, 5) + T(330, 300, 'different: 1, same: 0', { s: 30 })
    + marches(R, SIGNAUX.suite.slice(0, 84), rouge, 6) + T(400, 520, 'heating: 900 or 300 W, first 14 h', { c: rouge }) + bas('it looks random, yet it repeats exactly', 32, 572, { c: gris }); }

{ const R = repereLog(0.4, 25, 0, 0.22, { ly: false, z: { x: 100, y: 110, l: 630, h: 350 } }), q = D.carres.map((v) => [v.h, v.meme_excursion]);
  S['05-reglages'] = titre('how long should each level last?') + R.axes + Lg(R.X(0.4), R.Y(D.signaux.suite.meme_excursion), R.X(25), R.Y(D.signaux.suite.meme_excursion), rouge, 4, '12 10') + Ch(q.map((p) => R.p(...p)), bleu, 6) + q.map((p) => Pt(...R.p(...p), bleu)).join('')
    + gy(R, 0.4, [0, 0.2]) + gx(R, [0.5, 4, 21], 498, (v) => `${v} h`) + T(R.X(0.62), R.Y(0.185), 'too fast', { ...G, s: 32 }) + T(R.X(25), R.Y(0.125), 'too slow', { ...E, s: 32 }) + T(R.X(0.45), R.Y(0.02), 'binary sequence', { ...G, s: 30, c: rouge }) + bas('doubt on a new day (°C), square wave', 34, 560); }

{ const L = [['step', D.signaux.echelon], ['sine, 4 h', D.signaux.sinus], ['binary', D.signaux.suite]];
  S['06-comparer'] = titre('same 42 h, air within ±3 °C') + T(400, 118, 'typical doubt on a new day', { s: 32, c: gris }) + L.map(([n, q], i) => { const y = 160 + i * 105, w = q.meme_excursion * 1450; return T(250, y + 48, n, { ...E, s: 36 }) + Bx(275, y, w, 70, i === 2 ? menthe : ciel, i === 2 ? vert : bleu, 6) + T(290 + w, y + 48, `${q.meme_excursion.toFixed(2)} °C`, { ...G, s: 34 }); }).join('') + bas('computed afterwards, with the true room', 34, 530, { c: gris }); }

{ const X = (i) => 130 + i * 180, y = [215, 185, 160], u = [420, 380, 420];
  S['07-equation'] = titre('the next value, from the last ones') + T(60, 195, 'y', { s: 44, c: bleu }) + T(60, 415, 'u', { s: 44, c: rouge }) + [0, 1].map((i) => Fl(X(i) + 16, y[i], X(2) + 160, 178 + (1 - i) * 10, clair, 6) + Fl(X(i) + 16, u[i] - 6, X(2) + 160, 215, clair, 6)).join('') + [0, 1].map((i) => Pt(X(i), y[i], bleu, 17) + Pt(X(i), u[i], rouge, 17)).join('') + Pt(X(2) + 190, 185, violet, 24)
    + T(X(0), 500, 'k−2', { c: gris }) + T(X(1), 500, 'k−1', { c: gris }) + T(X(2) + 190, 500, 'k', { c: gris }) + T(X(2) + 190, 130, 'y[k]', { c: violet, s: 40 }) + bas('order 2: two past values of each', 36, 566); }

{ S['08-exact'] = titre('two masses, so two past values') + boite(60, 120, 180, 100, 'air', bleu, ciel, 38) + boite(60, 260, 180, 100, 'wall', rouge, peche, 38) + Fl(265, 240, 385, 240, encre, 8) + T(325, 210, '10 min', { s: 30, c: gris })
    + boite(410, 120, 320, 100, 'y[k−1], y[k−2]', bleu, ciel, 36) + boite(410, 260, 320, 100, 'u[k−1], u[k−2]', rouge, peche, 36) + T(400, 440, 'the wall is gone from the equation', { s: 36 }) + bas('the past values stand in for it', 34, 505, { c: gris }); }

{ const l = ['y[k−1]', 'y[k−2]', 'u[k−1]', 'u[k−2]'];
  S['09-ajuster'] = titre('one row per reading') + l.map((v, i) => Bx(45 + i * 122, 170, 114, 220, i < 2 ? ciel : peche, i < 2 ? bleu : rouge, 6) + T(102 + i * 122, 145, v, { s: 30, c: i < 2 ? bleu : rouge }) + suite(0, 6, 6, (k) => Lg(62 + i * 122, 195 + k * 28, 142 + i * 122, 195 + k * 28, '#fff', 7)).join('')).join('')
    + Bx(555, 200, 66, 160, lilas, violet, 8) + T(588, 296, 'θ', { c: violet, s: 48 }) + T(650, 296, '≈', { s: 48 }) + Bx(680, 170, 80, 220, ciel, bleu, 6) + T(720, 296, 'y', { c: bleu, s: 48 }) + T(400, 460, '252 rows, 4 unknown numbers', { s: 36 }) + bas('ordinary least squares does the rest', 34, 525, { c: gris }); }

{ const R = repere(0, 42, -0.42, 0.42, { x: 50, y: 150, l: 420, h: 130 }), M = repere(0, 24, -0.72, 0.72, { x: 530, y: 150, l: 220, h: 130 });
  S['10-essai'] = titre('learn on one test, predict another') + Bx(40, 110, 440, 320, '#f1f5fb', clair) + Bx(515, 110, 250, 320, '#f1f5fb', clair) + marches(R, SIGNAUX.suite, rouge, 4) + marches(M, JOUR, rouge, 5) + T(260, 360, 'test, 42 h', { s: 36 }) + T(640, 360, 'new day', { s: 36 }) + T(640, 408, 'air: ?', { c: violet, s: 36 }) + T(260, 408, 'air: read', { c: bleu, s: 36 }) + bas('which model will predict best?', 38, 510); }

{ S['11-biais'] = titre('the noise enters twice') + boite(60, 130, 200, 90, 'true air', bleu, ciel) + boite(60, 300, 200, 90, 'noise', gris, '#f1f5fb') + Fl(265, 175, 345, 235) + Fl(265, 345, 345, 285, gris) + boite(355, 215, 130, 90, 'z', bleu, '#fff', 44) + Fl(490, 245, 560, 190) + Fl(490, 275, 560, 330)
    + boite(570, 130, 190, 90, 'to predict', violet, lilas, 32) + boite(570, 300, 190, 90, 'to explain', rouge, peche, 32) + T(400, 470, 'a noisy z explains less:', { s: 36 }) + bas('its coefficient tends to shrink', 36, 525, { c: rouge }); }

{ const b = (x, y, a, c, f) => boite(x, y, 230, 100, a, c, f, 32);
  S['12-direct'] = titre('fit the whole curve, not one step') + b(60, 130, 'G, X, Ca, Cm', vert, menthe) + b(510, 130, 'simulate 42 h', vert, menthe) + b(510, 330, 'compare', encre, '#fff') + b(60, 330, 'correct', encre, '#fff') + Fl(296, 180, 500, 180) + Fl(625, 236, 625, 322) + Fl(504, 380, 300, 380) + Fl(175, 324, 175, 238) + T(625, 480, 'with the 252 readings', { s: 30, c: bleu }) + bas('the noise now stays in the comparison', 34, 545); }

{ const R = repere(0, 80, 0, 1.95, { x: 80, y: 110, l: 660, h: 350 }), h1 = piece(1 / 60), y = simuler(h1, suite(0, 80, 80, () => 0.3)), p = (d, c, k) => suite(0, 80, 80 / d, (m) => Pt(...R.p(m, y[Math.round(m)]), c, k)).join('');
  S['13-pas'] = titre('the first 80 minutes after +300 W') + R.axes + courbe(R, y, clair, 14, '', 1) + p(10, bleu, 10) + p(40, rouge, 17) + gy(R, 0, [1]) + gx(R, [0, 40], 505) + T(R.X(80), 505, '80 min', { ...E, s: 28, c: gris }) + T(R.X(17), R.Y(0.72), 'every 10 min: the bend is seen', { ...G, s: 30, c: bleu }) + T(R.X(17), R.Y(0.42), 'every 40 min: it is missed', { ...G, s: 30, c: rouge }) + bas('change of the air, in °C', 34, 560); }

{ const b = (x, l, a, c, f) => boite(x, 170, l, 110, a, c, f, 36);
  S['14-recursif'] = titre('one reading, one small correction') + b(30, 135, 'old θ', violet, lilas) + T(200, 240, '+', { s: 54 }) + b(232, 85, 'K', encre, '#f1f5fb') + T(352, 240, '×', { s: 50 }) + b(388, 180, 'surprise', bleu, ciel) + T(602, 240, '=', { s: 54 }) + b(635, 140, 'new θ', violet, lilas) + T(400, 380, 'surprise: reading − prediction', { c: bleu, s: 36 }) + bas('keep θ, P and the last two values', 36, 470); }

{ const l = (y, a, b) => T(230, y, a, { s: 36, c: rouge }) + T(585, y, b, { s: 36, c: violet }) + Fl(385, y - 12, 430, y - 12, gris, 5);
  S['15-kalman'] = titre('the same filter, another hidden state') + T(230, 130, 'room', { s: 38 }) + T(585, 130, 'model', { s: 38 }) + Lg(80, 155, 730, 155, clair, 5) + l(220, 'air and wall', 'the numbers θ') + l(300, 'F: heat flows', 'nothing moves') + l(380, 'H = [1 0]', 'past values') + bas('hidden, corrected by each reading', 34, 500, { c: gris }); }

{ const R = repere(0, 756, 2.4, 4.7, { x: 90, y: 110, l: 640, h: 350 }), c = (a, k) => Ch(a.slice(4).map((v, i) => R.p((i + 4) * 6, v)), k, 6), o = D.oubli;
  S['16-oubli'] = titre('the exchange drops at 42 h') + R.axes + Ch([R.p(0, o.avant), R.p(252, o.avant), R.p(252, o.apres), R.p(756, o.apres)], vert, 5, '12 10') + c(o['trace_1.0'], gris) + c(o['trace_0.98'], violet) + gy(R, 0, [3, 4]) + gx(R, [252, 504], 498, (v) => `${v / 6}`) + T(R.X(756), 498, '126 h', { ...E, s: 28, c: gris })
    + T(R.X(20), R.Y(4.35), 'true b₁', { ...G, c: vert }) + T(R.X(745), R.Y(4.55), 'forgets, λ = 0.98', { ...E, s: 32, c: violet }) + T(R.X(745), R.Y(3.35), 'keeps all, λ = 1', { ...E, s: 32, c: gris }) + bas('estimate of b₁, reading after reading', 34, 560); }

{ const u = [...SIGNAUX.suite, ...Array(288).fill(0)], y = simuler(TH, u), dernier = {};
  const marge = (lam) => { let P = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? 100 : 0))); return u.map((_, k) => { const v = (x, i) => (k < i ? 0 : x[k - i]), a = [v(y, 1), v(y, 2), v(u, 1), v(u, 2)], q = P.map((l) => l.reduce((s, p, j) => s + p * a[j], 0)), s = lam + a.reduce((t, w, j) => t + w * q[j], 0); P = P.map((l, i) => l.map((p, j) => (p - (q[i] * q[j]) / s) / lam)); return 0.1 * Math.sqrt(P[2][2]); }); };
  const R = repere(100, 540, 0, 1.25, { x: 90, y: 110, l: 640, h: 350 }), c = (lam, k) => Ch(marge(lam).slice(100).map((v, i) => R.p(100 + i, v)), k, 7);
  S['17-silence'] = titre('the heating stops moving') + Bx(R.X(252), 110, R.X(540) - R.X(252), 350, '#f1f5fb', 'none', 0) + R.axes + c(1, gris) + c(0.98, violet) + gy(R, 100, [0, 1]) + gx(R, [252, 396], 498, (v) => `${v / 6}`) + T(R.X(540), 498, '90 h', { ...E, s: 28, c: gris }) + T(R.X(262), 150, 'constant heating', { ...G, s: 30, c: rouge }) + T(R.X(440), R.Y(0.75), 'λ = 0.98', { ...E, c: violet }) + T(R.X(530), R.Y(0.1), 'λ = 1', { ...E, c: gris }) + bas('doubt on b₁ (standard deviation)', 34, 560); }

{ const R = repere(-0.2, 0.2, -3, 3, { x: 90, y: 110, l: 620, h: 350 }), n = D.bruit;
  S['18-boucle'] = titre('a thermostat at work') + Lg(R.X(-0.2), R.Y(0), R.X(0.2), R.Y(0), clair, 4) + Lg(R.X(0), 110, R.X(0), 460, clair, 4) + Lg(...R.p(-0.12, -3), ...R.p(0.12, 3), vert, 6, '12 10') + n.slice(0, 60).filter((v) => Math.abs(v) < 190).map((v) => Pt(...R.p(-0.1 * v / 100, v / 100), bleu, 7)).join('')
    + T(R.X(0.135), R.Y(2.3), 'the room', { ...G, c: vert }) + T(R.X(-0.19), R.Y(2.3), 'the readings', { ...G, c: bleu }) + T(715, R.Y(0) + 42, 'heating', { ...E, s: 30, c: gris }) + T(R.X(0) + 12, 455, 'air', { ...G, s: 30, c: gris }) + bas('cold air calls for heating, not the reverse', 34, 530, { c: rouge }); }

const cr = D.courbe_criteres;
{ const R = repere(1, 20, 0.16, 0.43, { x: 100, y: 110, l: 630, h: 350 });
  S['19-residu'] = titre('the gap on the test always shrinks') + R.axes + Lg(R.X(1), R.Y(0.2), R.X(20), R.Y(0.2), gris, 4, '12 10') + Ch(cr.residu.map((v, i) => R.p(i + 1, v)), violet, 5) + cr.residu.map((v, i) => Pt(...R.p(i + 1, v), violet, 9)).join('') + gy(R, 1, [0.2, 0.3, 0.4], (v) => v.toFixed(1)) + gx(R, [1, 10, 20], 498) + T(R.X(7), R.Y(0.3), 'typical gap, one step ahead (°C)', { ...G, s: 28, c: violet }) + T(R.X(20), R.Y(0.172), 'thermometer noise', { ...E, s: 28, c: gris }) + bas('order of the model', 34, 555); }

{ const p = suite(1, 20, 19, (n) => n), g = cr.residu.map((v) => 504 * Math.log(v / cr.residu[0])), pen = p.map((n) => 4 * n), R = repere(1, 20, -460, 100, { x: 110, y: 110, l: 620, h: 350 }), tot = g.map((v, i) => v + pen[i]), c = (y, k, e = 6, d = '') => Ch(y.map((v, i) => R.p(i + 1, v)), k, e, d);
  S['20-aic'] = titre('a bill for each extra number') + R.axes + c(pen, rouge, 6, '12 10') + c(g, gris, 6, '12 10') + c(tot, violet, 8) + Pt(...R.p(tot.indexOf(Math.min(...tot)) + 1, Math.min(...tot)), violet, 16) + gx(R, [1, 9, 20], 498) + T(R.X(6), R.Y(60) - 14, 'the bill: 2 per number', { ...G, s: 32, c: rouge }) + T(R.X(20), R.Y(-225), 'the sum: AIC', { ...E, s: 34, c: violet }) + T(R.X(4), R.Y(-440), 'the gap on the test', { ...G, s: 32, c: gris }) + bas('order: AIC keeps the lowest sum', 34, 560); }

{ const R = repere(1, 20, 0, 105, { x: 100, y: 110, l: 630, h: 350 }), c = (y, k) => Ch(y.map((v, i) => [i + 1, v]).filter((q) => q[1] < 105).map((q) => R.p(...q)), k, 7), m = (y) => y.indexOf(0) + 1;
  S['21-bic'] = titre('two bills, two orders') + R.axes + c(cr.bic, rouge) + c(cr.aic, violet) + Pt(...R.p(m(cr.bic), 0), rouge, 15) + Pt(...R.p(m(cr.aic), 0), violet, 15) + T(R.X(12.2), R.Y(66), 'BIC', { ...E, c: rouge, s: 40 }) + T(R.X(17.5), R.Y(24), 'AIC', { c: violet, s: 40 }) + gx(R, [1, m(cr.bic), m(cr.aic), 20], 505) + bas('order, on the test shown', 34, 560); }

{ const z = (x, l, t, d, c, f) => Bx(x, 160, l, 120, f, c, 8) + T(x + l / 2, 210, t, { c, s: 34 }) + T(x + l / 2, 256, d, { c, s: 30 });
  S['22-choisir'] = titre('three uses, three pieces of data') + z(50, 320, 'fit', '28 h', violet, lilas) + z(376, 170, 'choose', '14 h', rouge, peche) + z(590, 170, 'judge', '24 h', vert, menthe) + T(298, 340, 'one test, cut in two', { s: 32, c: gris }) + T(675, 340, 'another test', { s: 32, c: gris }) + bas('what has chosen can no longer judge', 36, 450, { c: rouge }); }

{ const s = D.ordres.suite, L = [['as before', D.naif, gris, '#f1f5fb'], ['order 1', s[0].un_pas, violet, lilas], ['order 2', s[1].un_pas, violet, lilas]], X = (v) => 270 + v * 620;
  S['23-un-pas'] = titre('predicting the next reading only') + L.map(([n, v, c, f], i) => { const y = 120 + i * 105; return T(250, y + 48, n, { ...E, s: 36, c }) + Bx(270, y, v * 620, 70, f, c, 6) + T(X(v) + 14, y + 48, `${v.toFixed(2)} °C`, { ...G, s: 34, c }); }).join('') + Lg(X(0.2), 105, X(0.2), 430, bleu, 5, '12 10') + T(X(0.2), 470, 'thermometer alone: 0.2 °C', { c: bleu, s: 30 }) + bas('order 2 looks good', 36, 545); }

{ const R = repere(0, 24, 15.5, 24.2, { x: 90, y: 110, l: 640, h: 360 }), v = simuler(TH, JOUR).map((x) => 20 + x), q = essai('suite', 2), p = q.prevu.map((x) => 20 + x);
  S['24-libre'] = titre('the same order 2, left on its own') + R.axes + courbe(R, v, bleu, 7) + courbe(R, p, violet, 7, '14 10') + gy(R, 0, [16, 20]) + gx(R, [0, 12], 508) + T(R.X(24), 508, '24 h', { ...E, s: 28, c: gris }) + T(R.X(12), R.Y(16.2), 'true air (°C)', { c: bleu }) + T(R.X(16.5), R.Y(23.3), 'order 2, no reading', { c: violet, s: 32 }) + bas(`typical error, test shown: ${q.erreur.toFixed(2)} °C`, 36, 565, { c: rouge }); }

{ const d = (m) => D.duel.find((q) => q.monde === m), X = (v) => 60 + v * 1300, M = [['physique', vert, menthe], ['simulee', rouge, peche], ['validation', violet, lilas]];
  const l = (y, n, q) => T(60, y, n, { ...G, s: 34 }) + M.map(([k, c, f], i) => Bx(X(0), y + 16 + i * 46, q[k][0] * 1300, 40, f, c, 5)).join('');
  S['25-duel'] = titre('who predicts the new day better?') + [0, 0.2, 0.4].map((v) => (v < 0.3 ? Lg(X(v), 130, X(v), 272, clair, 4) : '') + Lg(X(v), 330, X(v), 472, clair, 4) + T(X(v), 505, v ? `${v} °C` : '0', { s: 28, c: gris })).join('') + l(118, 'right form', d('juste')) + l(318, 'a 30 min delay forgotten', d('retard'))
    + T(745, 165, 'physics', { ...E, s: 32, c: vert }) + T(745, 211, 'simulated equation', { ...E, s: 32, c: rouge }) + T(745, 257, 'ARX, least squares', { ...E, s: 32, c: violet }) + bas('typical error over 24 h, 100 tests', 32, 560, { c: gris }); }

{ const l = (y, n, t, c, f) => Bx(60, y, 680, 84, f, c, 12) + T(105, y + 56, n, { s: 40, c }) + T(150, y + 55, t, { ...G, s: 34, c });
  S['26-reponse'] = titre('which test for an unknown machine?') + l(95, '1', 'limits, an alarm, a small start', rouge, peche) + l(195, '2', 'move often, at several paces', encre, '#f1f5fb') + l(295, '3', 'fit, watch what is left', violet, lilas) + l(395, '4', 'predict another test, alone', vert, menthe) + bas('no reading allowed in step 4', 34, 550, { c: gris }); }

export default S;
