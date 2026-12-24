import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';

// Couleurs : air en bleu, mur en rouge (chapitres 4 et 5) ; consigne en gris, en tirets ; correcteur en violet ; bon cas en vert, mauvais cas en rouge.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/commander-un-systeme.json', import.meta.url), 'utf8'));
const S = {}, H = 1 / 12, TIRET = '14 11';
const E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n = (v, d = 1) => v.toFixed(d).replace('-', '−');
const gx = (R, xs, y, nom = (v) => v, o = {}) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris, ...o })).join('');
const gy = (R, x, ys, nom = (v) => n(v, 0)) => ys.map((v) => T(x, R.Y(v) + 10, nom(v), { ...E, s: 28, c: gris })).join('');
const ligne = (R, x0, x1, v, c = gris, e = 4, d = TIRET) => Lg(R.X(x0), R.Y(v), R.X(x1), R.Y(v), c, e, d);
const courbe = (R, y, c, e = 6, d = '', pas = H) => Ch(y.map((v, k) => R.p(k * pas, v)), c, e, d);

// La même boucle que code/boucle.py et code/pid.py : écarts à 20 °C, 600 W, 5 °C dehors.
const mul = (P, Q) => P.map((l) => Q[0].map((_, j) => l.reduce((s, v, k) => s + v * Q[k][j], 0)));
const expm = (M) => { const m = M.length, h = 2 ** -10; let P = M.map((l, i) => l.map((_, j) => +(i === j))), R = P; for (let k = 1; k < 9; k++) { P = mul(P, M.map((l) => l.map((v) => (v * h) / k))); R = R.map((l, i) => l.map((v, j) => v + P[i][j])); } for (let k = 0; k < 10; k++) R = mul(R, R); return R.slice(0, m); };
const c0 = 0.72 / 1.34;
const PIECE = { 1: expm([[-0.1, 1 / 400, 0.1], [0, 0, 0], [0, 0, 0]].map((l) => l.map((v) => v * H))), 2: expm([[-8.64, 7.2, 0.036, 1.44], [c0, -c0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]].map((l) => l.map((v) => v * H))) };
function boucle(p, dehors, loi, { bruit = () => 0, retard = 3, depart = 0, limite = true } = {}) {
  const F = PIECE[p]; let x = Array.from({ length: p }, (_, i) => (Array.isArray(depart) ? depart[i] : depart)); const u = Array(retard).fill(600), air = [], mur = [];
  dehors.forEach((d, k) => { air.push(x[0]); mur.push(x.at(-1)); const v = loi(-x[0] - bruit(k), x); u.push(limite ? Math.min(1200, Math.max(0, v)) : v); const z = [...x, u[k] - 600, d - 5]; x = x.map((_, i) => z.reduce((s, w, j) => s + F[i][j] * w, 0)); });
  return { air, mur, u: u.slice(retard) };
}
const pid = (kp, ki = 0, gel = true) => { let I = 0; const f = (e) => { const v = 600 + kp * e + I; if (!(gel && ((v < 0 && e < 0) || (v > 1200 && e > 0)))) I += ki * e * H; f.I.push(I); return v; }; f.I = []; return f; };
const relais = (h) => { let m = 0; return (e) => { if (Math.abs(e) > h) m = +(e > 0); return 1200 * m; }; };
const temps = (h, f) => Array.from({ length: Math.round(h / H) + 1 }, (_, k) => f(k * H));
const hasard = (g) => { let a = g; const u = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); };

{ const R = repere(0, 40, 8, 21, { x: 90, y: 95, l: 640, h: 380 });
  S['01-fixe'] = titre('same heating, colder outside') + R.axes + ligne(R, 0, 40, 10) + Ch(suite(0, 40, 120, (h) => R.p(h, 10 + 10 * Math.exp(-h / 10))), bleu, 8) + Pt(...R.p(10, 13.68), bleu, 13) + T(R.X(11), R.Y(14.3), '13.7 °C after 10 h', { ...G, c: bleu }) + T(R.X(39.5), R.Y(8.8), 'it will end at 10 °C', { ...E, s: 32, c: gris })
    + gy(R, 78, [10, 15, 20]) + gx(R, [10, 20], 512) + T(R.X(40), 512, '40 h', { ...E, s: 28, c: gris }) + bas('nobody looks at the thermometer', 35); }

S['02-boucle'] = titre('the output comes back to the input') + T(20, 178, 'setpoint', { ...G, s: 30, c: gris }) + Fl(20, 240, 128, 240, gris) + boite(135, 195, 165, 90, 'compare', encre, '#fff', 34) + Fl(305, 240, 352, 240, violet) + T(328, 215, 'e', { c: violet, s: 36 })
  + boite(360, 195, 180, 90, 'controller', violet, lilas, 33) + Fl(545, 240, 602, 240, violet) + T(572, 215, 'u', { c: violet, s: 36 }) + boite(610, 195, 130, 90, 'room', bleu, ciel, 36) + Fl(675, 130, 675, 188, rouge) + T(675, 115, 'weather', { c: rouge, s: 32 })
  + Lg(675, 290, 675, 430, bleu, 7) + Fl(675, 430, 552, 430, bleu) + T(695, 365, 'air', { ...G, c: bleu }) + boite(290, 385, 255, 90, 'thermometer', bleu, '#fff', 34) + Lg(285, 430, 217, 430, bleu, 7) + Fl(217, 430, 217, 292, bleu);

{ const R = repere(0, 3, -0.1, 1.6, { x: 90, y: 100, l: 640, h: 390 }), c = (a, k) => Ch(suite(0, 3, 100, (h) => R.p(h, 0.1 * Math.exp(a * h))), k, 8);
  S['03-signe'] = titre('the sign decides everything') + Lg(90, 100, 90, 490, gris, 4) + ligne(R, 0, 3, 0, gris, 4, '') + c(0.9, rouge) + c(-1.1, vert) + T(R.X(1.75), R.Y(1.0), 'wrong sign', { ...E, c: rouge, s: 38 }) + T(R.X(1.9), R.Y(0.09), 'right sign', { ...G, c: vert, s: 38 }) + gy(R, 78, [0, 0.5, 1, 1.5], (v) => n(v)) + T(730, 525, '3 h', { ...E, s: 28, c: gris }) + T(108, 125, '°C', { ...G, s: 28, c: gris }) + bas('400 W per degree, no delay', 34); }

{ const c = (x0, t1, t2, f, k) => { const R = repere(0, 1, 0, 1.2, { x: x0, y: 190, l: 290, h: 260 }); return T(x0 + 145, 125, t1, { s: 32, c: k }) + T(x0 + 145, 163, t2, { s: 32, c: k }) + R.axes + f(R) + T(x0 + 290, 485, '1 h', { ...E, s: 28, c: gris }); };
  S['04-perturbation'] = titre('two ways to create an error') + c(80, 'new setpoint', '20 → 21 °C', (R) => Ch([R.p(0, 0), R.p(0.01, 1), R.p(1, 1)], violet, 8) + T(R.X(0.55), R.Y(0.5), '1 °C at once', { c: violet, s: 32 }), violet)
    + c(460, 'outside', '10 °C colder', (R) => Ch(suite(0, 1, 50, (h) => R.p(h, 10 * (1 - Math.exp(-h / 10)))), rouge, 8) + T(R.X(1), R.Y(1.06), '0.95 °C after 1 h', { ...E, c: rouge, s: 32 }), rouge) + bas('the error over time, no correction', 34, 555); }

{ const b = (x, y, t, v, c, f) => Bx(x, y, 330, 170, f, c) + T(x + 165, y + 62, t, { s: 32, c }) + T(x + 165, y + 122, v, { s: 40 });
  S['05-limites'] = titre('the rules, the same for everyone') + b(55, 120, 'power', '0 to 1,200 W', rouge, peche) + b(415, 120, 'reading', 'every 5 min', bleu, ciel) + b(55, 330, 'delay', '15 min', violet, lilas) + b(415, 330, 'reading error', '0.2 °C', vert, menthe); }

{ const q = boucle(1, temps(84, () => 5), relais(0.5)), a = q.air.slice(576, 721).map((v) => 20 + v), u = q.u.slice(576, 721), R = repere(0, 12, 18.8, 21.2, { x: 110, y: 85, l: 620, h: 270 }), Q = repere(0, 12, 0, 1200, { x: 110, y: 410, l: 620, h: 90 });
  S['06-relais'] = titre('two thresholds, two positions') + R.axes + ligne(R, 0, 12, 20.5) + ligne(R, 0, 12, 19.5) + courbe(R, a, bleu, 7) + gy(R, 98, [19.5, 20.5], (v) => n(v)) + T(120, 88, 'air, °C', { ...G, s: 28, c: bleu }) + Q.axes + Ch(u.flatMap((v, k) => [Q.p(Math.max(0, k - 1) * H, v), Q.p(k * H, v)]), violet, 6) + gy(Q, 98, [0, 1200], (v) => (v ? '1,200' : '0 W')) + T(730, 535, '12 h', { ...E, s: 28, c: gris }) + bas('power below; no reading error', 32, 575, { c: violet }); }

{ const R = repere(0, 30, 16.6, 20.5, { x: 90, y: 95, l: 640, h: 390 }), a = (k) => boucle(1, temps(30, () => -5), pid(k)).air.map((v) => 20 + v), z = a(0).filter((v) => v > 16.7);
  S['07-proportionnel'] = titre('P alone always leaves an error') + R.axes + ligne(R, 0, 30, 20) + courbe(R, z, gris, 6) + courbe(R, a(160), bleu, 7) + courbe(R, a(800), violet, 7) + T(R.X(29.5), R.Y(19.18), 'Kp = 800: 19.5 °C', { ...E, c: violet }) + T(R.X(29.5), R.Y(17.65), 'Kp = 160: 18 °C', { ...E, c: bleu }) + T(R.X(5.2), R.Y(16.8), 'no controller: 10 °C', { ...G, c: gris, s: 32 }) + gy(R, 78, [17, 18, 19, 20]) + T(730, 520, '30 h', { ...E, s: 28, c: gris }) + bas('outside is now at −5 °C', 34); }

{ const R = repere(0, 30, 18.9, 20.15, { x: 90, y: 90, l: 640, h: 235 }), Q = repere(0, 30, 0, 440, { x: 90, y: 375, l: 640, h: 130 }), L = pid(400, 100), a = boucle(1, temps(30, () => -5), L).air.map((v) => 20 + v), b = boucle(1, temps(30, () => -5), pid(400)).air.map((v) => 20 + v);
  S['08-integral'] = titre('I pushes until nothing is missing') + R.axes + ligne(R, 0, 30, 20) + courbe(R, b, gris, 6) + courbe(R, a, bleu, 7) + T(R.X(29.5), R.Y(19.8), 'P and I: 20 °C', { ...E, c: bleu }) + T(R.X(29.5), R.Y(19.18), 'P alone: 19.1 °C', { ...E, c: gris }) + gy(R, 78, [19, 20]) + Q.axes + Ch(L.I.map((v, k) => Q.p(k * H, v)), violet, 7) + T(R.X(29.5), Q.Y(160), 'the I part: 400 W', { ...E, c: violet }) + gy(Q, 78, [0, 400]) + T(730, 545, '30 h', { ...E, s: 28, c: gris }); }

{ const f = (t) => 0.55 + 0.42 * Math.sin(1.1 * t + 0.2) - 0.06 * t, R = repere(0, 5, 0, 1.15, { x: 80, y: 110, l: 650, h: 350 }), t = 2.6, p = (f(t + 0.01) - f(t - 0.01)) / 0.02;
  S['09-derive'] = titre('three readings of the same error') + `<path d="M${[...suite(0, t, 60, (v) => R.p(v, f(v))), R.p(t, 0), R.p(0, 0)].map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${ciel}"/>` + R.axes + Ch(suite(0, t, 60, (v) => R.p(v, f(v))), encre, 8) + Lg(...R.p(t, 0), ...R.p(t, f(t)), violet, 7) + Ch([R.p(t, f(t)), R.p(t + 0.75, f(t) + 0.75 * p)], rouge, 7, TIRET) + Pt(...R.p(t, f(t)), encre, 13)
    + T(R.X(1.15), R.Y(0.35), 'I: area so far', { c: bleu, s: 36 }) + T(R.X(t), 505, 'P: height, now', { c: violet, s: 36 }) + T(R.X(t) + 45, R.Y(f(t)) - 12, 'D: slope ahead', { ...G, c: rouge, s: 36 }) + T(100, 135, 'error e', { ...G, s: 32 }) + T(730, 500, 'time', { ...E, s: 30, c: gris }); }

{ const g = hasard(7), z = Array.from({ length: 74 }, () => 0.2 * g()), brut = z.slice(1).map((v, k) => (100 * (v - z[k])) / H); let f = z[0]; const doux = z.slice(1).map((v) => { const a = f; f = 0.6 * f + 0.4 * v; return (100 * (f - a)) / H; });
  const c = (y, v, nom, k) => { const R = repere(0, 6, -900, 900, { x: 60, y, l: 680, h: 190 }); return T(60, y - 8, nom, { ...G, c: k }) + ligne(R, 0, 6, 0, gris, 3, '') + courbe(R, v, k, 5); };
  S['10-bruit'] = titre('D takes noise for motion') + c(125, brut, 'raw: 339 W', rouge) + c(370, doux, 'filter of 7.5 min: 107 W', vert) + T(740, 117, '6 h of readings', { ...E, s: 30, c: gris }) + bas('the air is not moving; same scale', 33, 582); }

{ const R = repere(0, 36, 11, 24.2, { x: 90, y: 95, l: 640, h: 390 }), a = (g) => boucle(1, temps(36, () => 0), pid(400, 100, g), { depart: -8 }).air.map((v) => 20 + v);
  S['11-emballement'] = titre('I keeps counting while the radiator is flat out', 32) + R.axes + ligne(R, 0, 36, 20) + courbe(R, a(false), rouge, 7) + courbe(R, a(true), vert, 7) + T(R.X(16), R.Y(22.8), 'no freeze: 23.3 °C', { ...G, c: rouge }) + T(R.X(9.5), R.Y(18.3), 'I frozen: no overshoot', { ...G, c: vert }) + gy(R, 78, [12, 16, 20]) + T(730, 520, '36 h', { ...E, s: 28, c: gris }) + bas('0 °C outside', 34); }

{ const b = (y, t, c, v) => T(110, y + 13, t, { s: 44, c }) + Lg(160, y, 440, y, clair, 16) + Pt(160 + 280 * v, y, c, 20);
  S['12-essai'] = titre('three knobs, one delay') + b(170, 'P', violet, 0.6) + b(270, 'I', bleu, 0.4) + b(370, 'D', rouge, 0.15) + `<circle cx="620" cy="250" r="90" fill="#fff" stroke="${encre}" stroke-width="8"/>` + Lg(620, 250, 620, 185) + Lg(620, 250, 665, 275) + T(620, 395, 'delay', { s: 38 }) + T(400, 515, 'air: ?', { c: bleu, s: 56 }); }

{ const c = (y, P, nom, k) => { const R = repere(0, 4, -1, 1, { x: 60, y, l: 680, h: 140 }), f = (d, a, b) => suite(a, b, 200, (t) => R.p(t, Math.sin((2 * Math.PI * (t - d)) / P))); return T(60, y - 22, nom, { ...G, c: k }) + Ch(f(0, 0, 4), k, 6) + Ch(f(0.25, 0.25, 4), encre, 5, '12 10'); };
  S['13-retard'] = titre('same delay, different cost') + c(150, 1, '1 h period: 90° lost', rouge) + c(375, 4, '4 h period: 22.5° lost', vert) + T(740, 128, 'over 4 h', { ...E, s: 28, c: gris }) + bas('dashed: 15 min late', 34, 565); }

{ const v = (x, y, s, c) => Ch(suite(0, 1, 60, (t) => [x + 90 * t, y - s * 34 * Math.sin(2 * Math.PI * t)]), c, 6);
  S['14-un-tour'] = titre('one trip round the loop') + v(20, 200, 1, bleu) + Fl(118, 200, 150, 200) + boite(155, 155, 165, 90, 'controller', violet, lilas, 30) + Fl(322, 200, 355, 200) + boite(360, 155, 120, 90, 'delay', encre, '#fff', 32) + Fl(482, 200, 515, 200) + boite(520, 155, 120, 90, 'room', bleu, ciel, 32) + Fl(642, 200, 675, 200) + v(685, 200, -1, rouge)
    + T(730, 135, 'flipped', { c: rouge, s: 32 }) + Lg(730, 250, 730, 390, encre, 7) + Fl(730, 390, 515, 390) + boite(340, 345, 170, 90, 'minus', encre, '#fff', 34) + Fl(335, 390, 175, 390) + v(75, 390, 1, bleu) + Fl(65, 340, 65, 250) + bas('same size again: it never stops', 36, 530, { c: rouge }); }

{ const z1 = { x: 110, y: 95, l: 610, h: 165 }, z2 = { x: 110, y: 300, l: 610, h: 205 }, A = repereLog(0.1, 10, 0.1, 10, { z: z1 }), B = repereLog(0.1, 10, -300, -60, { ly: false, z: z2 });
  const w = suite(-1, 1, 200, (v) => 10 ** v), gain = (x) => Math.hypot(800, 400 / x) / (40 * Math.hypot(1, 10 * x)), ph = (th) => (x) => ((-Math.atan(400 / (800 * x)) - Math.atan(10 * x) - th * x) * 180) / Math.PI, wc = D.retard_max.w;
  const c = (f, k) => Ch(w.filter((x) => f(x) > -299).map((x) => B.p(x, f(x))), k, 6);
  S['15-phase'] = titre('how much phase is left?') + Lg(A.X(wc), 95, A.X(wc), 505, clair, 4) + A.axes + ligne(A, 0.1, 10, 1) + Ch(w.map((x) => [x, gain(x)]).filter(([, g]) => g < 10 && g > 0.1).map((q) => A.p(...q)), encre, 7) + Pt(...A.p(wc, 1), encre, 12) + T(710, 130, 'gain', { ...E, s: 32 }) + gy(A, 98, [1], () => '1')
    + B.axes + Lg(110, B.Y(-180), 720, B.Y(-180), gris, 4, TIRET) + c(ph(0.25), vert) + c(ph(1), rouge) + Pt(...B.p(wc, ph(0.25)(wc)), vert, 12) + Pt(...B.p(wc, ph(1)(wc)), rouge, 12) + gy(B, 98, [-180], () => '−180°') + T(A.X(wc) - 12, B.Y(-88), '15 min: 50° left', { ...E, c: vert, s: 32 }) + T(A.X(wc) - 45, B.Y(-245), '1 h: 39° too far', { ...E, c: rouge, s: 32 }) + T(A.X(wc), 540, '2.1 rad/h', { s: 28, c: gris }) + T(125, 326, 'phase', { ...G, s: 32 }) + bas('delay of 15 min or 1 h, same gain', 32, 580); }

{ const L = D.limite_gain.filter((q) => q.piece === 1), m = 2539;
  S['16-gain'] = titre('more delay, less gain allowed') + T(400, 115, 'largest Kp with P alone, in W/°C', { s: 32, c: gris }) + L.map((q, i) => { const y = 150 + i * 110, l = (q.kp / m) * 430; return T(60, y + 52, `${q.retard * 60} min`, { ...G, s: 36, c: violet }) + Bx(210, y, l, 74, i ? peche : menthe, i ? rouge : vert, 6) + T(210 + l + 14, y + 50, q.kp.toLocaleString('en-GB'), { ...G, s: 34 }); }).join('') + bas('one-mass room, continuous reading, no limit', 32, 545); }

{ const R = repere(0, 7, -2, 1.6, { x: 90, y: 95, l: 640, h: 390 }), a = Math.exp(-0.1), c = (k) => { const p = a - (1 - a) * (k / 40), z = []; let x = 0.1; for (let h = 0; h < 7; h++) { const x1 = p * x, vise = (-k * x) / 40; z.push(...suite(0, 1, 12, (s) => [h + s, vise + (x - vise) * Math.exp(-s / 10)])); x = x1; } return z; };
  const z = c(1000);
  S['17-lecture'] = titre('one reading per hour, no delay') + R.axes + ligne(R, 0, 7, 0, gris, 3, '') + Ch(z.map((q) => R.p(...q)), rouge, 6) + z.filter((_, i) => i % 13 === 0 || i === z.length - 1).map((q) => Pt(...R.p(...q), rouge, 10)).join('') + Ch(c(400).map((q) => R.p(...q)), vert, 7) + T(R.X(0.4), R.Y(1.15), 'Kp = 1,000: it grows', { ...G, c: rouge }) + T(R.X(0.4), R.Y(-1.35), 'Kp = 400: it dies out', { ...G, c: vert }) + gy(R, 78, [-1, 0, 1]) + T(730, 520, '7 h', { ...E, s: 28, c: gris }) + bas('limit: 801 W/°C', 36); }

{ const R = repere(0, 5, 0, 1.15, { x: 60, y: 130, l: 360, h: 280 }), d = 0.7;
  S['18-regler'] = titre('from the test to the gains') + ligne(R, 0, 5, 1) + R.axes + Ch([R.p(0, 0), ...suite(d, 5, 80, (t) => R.p(t, 1 - Math.exp(-(t - d) / 1)))], bleu, 8) + T(R.X(2.6), R.Y(1) - 14, 'plateau 1/G', { s: 32 }) + T(R.X(d / 2), 450, 'θ', { c: violet, s: 40 }) + T(R.X(d + 0.5), 450, 'τ', { c: rouge, s: 40 }) + Lg(R.X(0), 412, R.X(d), 412, violet, 10) + Lg(R.X(d), 412, R.X(d + 1), 412, rouge, 10) + Lg(...R.p(d + 1, 0), ...R.p(d + 1, 0.632), rouge, 4, TIRET)
    + Fl(435, 270, 490, 270) + Bx(500, 150, 270, 100, lilas, violet) + T(635, 213, 'Kp = 800 W/°C', { c: violet, s: 32 }) + Bx(500, 290, 270, 100, ciel, bleu) + T(635, 335, 'Ki = 400', { c: bleu, s: 32 }) + T(635, 374, 'W/(°C·h)', { c: bleu, s: 30 }) + bas('θ: delay, τ: time constant, G: losses', 34, 540); }

{ const R = repere(0, 24, 16.2, 23.2, { x: 90, y: 95, l: 640, h: 390 }), a = (p) => boucle(p, temps(24, () => 5), pid(400, 100), { depart: -3 }).air.map((v) => 20 + v);
  S['19-deux-pieces'] = titre('same gains, two rooms') + R.axes + ligne(R, 0, 24, 20) + courbe(R, a(2), rouge, 5) + courbe(R, a(1), vert, 7) + T(R.X(23.5), R.Y(22.65), 'room B, air and wall: it swings', { ...E, c: rouge, s: 32 }) + T(R.X(23.5), R.Y(16.55), 'room A, one temperature: it settles', { ...E, c: vert, s: 32 }) + gy(R, 78, [17, 20, 22]) + T(730, 520, '24 h', { ...E, s: 28, c: gris }) + bas('Kp = 400, Ki = 100, delay 15 min', 34); }

S['20-etat'] = titre('the state, what enters, what we read') + T(90, 200, 'u', { c: violet, s: 44 }) + Fl(125, 188, 285, 188, violet) + T(205, 165, 'B', { c: violet, s: 38 }) + boite(290, 130, 220, 115, 'air', bleu, ciel, 42) + boite(290, 370, 220, 115, 'wall', rouge, peche, 42) + Fl(365, 252, 365, 362) + Fl(435, 362, 435, 252) + T(460, 322, 'A', { ...G, s: 40 }) + Fl(515, 188, 675, 188, bleu) + T(595, 165, 'H', { c: bleu, s: 38 }) + T(710, 200, 'y', { c: bleu, s: 44 }) + bas('nothing enters the wall directly', 36, 555, { c: rouge });

{ const R = repere(0, 12, 0, 3.2, { x: 90, y: 95, l: 640, h: 390 }), q = boucle(2, temps(12, () => 5), () => 600, { depart: [3, 1] });
  const l = [-9.092, -0.085], v = l.map((a) => (a + c0) / c0), k0 = (3 - v[1] * 1) / (v[0] - v[1]), k1 = 1 - k0, f = (t) => [v[0] * k0 * Math.exp(l[0] * t) + v[1] * k1 * Math.exp(l[1] * t), k0 * Math.exp(l[0] * t) + k1 * Math.exp(l[1] * t)], t = [...suite(0, 1, 100, (z) => z), ...suite(1, 12, 60, (z) => z)];
  if (Math.abs(f(6)[0] - q.air[72]) > 0.01) throw new Error('modes et boucle en désaccord');
  S['21-valeurs'] = titre('two paces in one room') + R.axes + Ch(t.map((z) => R.p(z, f(z)[0])), bleu, 7) + Ch(t.map((z) => R.p(z, f(z)[1])), rouge, 7) + T(R.X(0.55), R.Y(2.6), 'air joins wall: 6.6 min', { ...G, c: bleu }) + T(R.X(3.2), R.Y(1.25), 'then both, slowly: 11.8 h', { ...G }) + T(R.X(11.8), R.Y(0.56), 'wall', { ...E, c: rouge }) + gy(R, 78, [0, 1, 2, 3]) + T(730, 520, '12 h', { ...E, s: 28, c: gris }) + bas('°C above equilibrium', 34); }

{ const c = (x, m) => T(x + 165, 120, 'u', { c: violet, s: 42 }) + Fl(x + 165, 132, x + 165, 180, violet) + boite(x + 80, 185, 170, 85, 'air', bleu, ciel, 38) + m;
  S['22-commandable'] = titre('does u reach every state?') + c(35, Fl(200, 275, 200, 335) + boite(115, 340, 170, 85, 'wall', rouge, peche, 38) + coche(200, 480) + T(200, 545, 'yes: rank 2 of 2', { c: vert })) + Lg(400, 95, 400, 555, clair, 4) + c(435, Fl(565, 275, 525, 335) + Fl(635, 275, 675, 335) + boite(440, 340, 150, 85, 'wall', rouge, peche, 36) + boite(610, 340, 150, 85, 'wall', rouge, peche, 36) + croix(600, 480) + T(600, 545, 'no: rank 2 of 3', { c: rouge })); }

{ const R = repere(-10, 0, 0, 1, { x: 60, y: 100, l: 680, h: 400 }), a = (y, p, t, c, d) => T(60, y - 60, t, { ...G, c }) + Lg(60, y, 740, y, gris, 4) + p.map((v, i) => Pt(R.X(v), y, c, 15) + T(R.X(v) + (i ? -26 : 0) * +(v > -0.5), y + 52, d[i], { s: 32, c })).join('');
  S['23-retour'] = titre('choose where the poles go') + a(195, [-9.092, -0.085], 'without control', gris, ['−9.09', '−0.085']) + a(385, [-9, -1], 'with K = [23 402]', vert, ['−9', '−1']) + Fl(R.X(-0.085), 268, R.X(-0.92), 355, violet) + bas('slow pole: 11.8 h becomes 1 h', 36, 520, { c: violet }) + T(400, 570, 'eigenvalues, in 1/h', { s: 30, c: gris }); }

{ const R = repere(0, 8, 0, 1.8, { x: 90, y: 95, l: 640, h: 390 }), q = { air: [], mur: [] }; let a = 0, m = 0; for (let k = 0; k <= 8000; k++) { if (k % 20 === 0) { q.air.push(a); q.mur.push(m); } const u = 465 - 22.85 * a - 402.35 * m, da = 7.2 * m - 8.64 * a + 0.036 * u; m += 0.001 * c0 * (a - m); a += 0.001 * da; }
  if (Math.abs(Math.max(...q.air) - D.retour.pic_continu.air) > 0.01) throw new Error('le sommet ne tient plus');
  S['24-consigne'] = titre('ask for one more degree') + R.axes + ligne(R, 0, 8, 1) + courbe(R, q.mur, rouge, 7, '', 0.02) + courbe(R, q.air, bleu, 7, '', 0.02) + T(R.X(0.75), R.Y(1.62), 'air: up to +1.60 °C', { ...G, c: bleu }) + T(R.X(2.2), R.Y(0.62), 'wall: slow', { ...G, c: rouge }) + gy(R, 78, [0, 1], (v) => (v ? '+1' : '0')) + T(730, 520, '8 h', { ...E, s: 28, c: gris }) + bas('known state, no delay, no limit', 34); }

S['25-non-mesure'] = titre('the wall is not measured') + boite(60, 150, 200, 110, 'room', bleu, ciel, 40) + Fl(265, 205, 455, 205, bleu) + T(360, 180, 'air read', { c: bleu, s: 32 }) + boite(460, 150, 290, 110, 'Kalman filter', vert, menthe, 38) + Fl(605, 265, 605, 385, vert) + T(590, 335, 'air and wall, estimated', { ...E, c: vert, s: 32 }) + boite(505, 390, 200, 100, 'K', violet, lilas, 44) + Lg(500, 440, 160, 440, violet, 7) + Fl(160, 440, 160, 268, violet) + T(330, 425, 'u', { c: violet, s: 40 }) + Lg(705, 440, 770, 440, violet, 5) + Lg(770, 440, 770, 205, violet, 5) + Fl(770, 205, 752, 205, violet, 5);

{ const L = [['do nothing', 'rien'], ['on-off', 'tor'], ['P', 'p'], ['PI', 'pi'], ['PID', 'pid']];
  S['26-duel'] = titre('time outside 19 to 21 °C') + L.map(([q, k], i) => { const y = 82 + i * 91, v = [1, 2].map((p) => D.duel[k][`piece${p}`].hors), z = (w) => (w < 10 ? n(w) : n(w, 0)); return T(60, y + 27, `${q}: ${z(v[0])} and ${z(v[1])}%`, { ...G, s: 32 }) + v.map((w, j) => Bx(60, y + 38 + j * 23, Math.max(5, w * 8), 20, j ? rouge : bleu, 'none', 3)).join(''); }).join('') + T(560, 330, 'blue: room A', { ...G, c: bleu, s: 32 }) + T(560, 375, 'red: room B', { ...G, c: rouge, s: 32 }) + bas('12 start times, 40 noise draws', 32, 575); }

{ const c = (y, p, h, nom, k, g) => { const b = hasard(g), R = repere(0, 12, 17, 23, { x: 90, y, l: 640, h: 180 }), a = boucle(p, temps(60, () => 5), relais(h), { bruit: () => 0.2 * b() }).air.slice(576).map((v) => 20 + v); return T(90, y - 10, nom, { ...G, c: k, s: 32 }) + Bx(90, R.Y(21), 640, R.Y(19) - R.Y(21), menthe, 'none', 0) + R.axes + courbe(R, a, k, 5) + gy(R, 78, [19, 21]); };
  S['27-simple'] = titre('on-off, in two rooms') + c(120, 1, 0.2, 'room A, thresholds ±0.2 °C', bleu, 3) + c(345, 2, 0.5, 'room B, thresholds ±0.5 °C', rouge, 4) + T(730, 110, '12 h', { ...E, s: 28, c: gris }) + bas('green: from 19 to 21 °C', 33, 575, { c: vert }); }

{ const d = temps(71.9, (t) => 5 + 3 * Math.cos((2 * Math.PI * (t - 15)) / 24) - 8 * Math.min(1, Math.max(0, (t - 38) / 12))), b = hasard(5), bruit = d.map(() => 0.2 * b()), a = (l) => boucle(1, d, l, { bruit: (k) => bruit[k] }).air.map((v) => 20 + v), P = a(pid(130, 60)), Z = a(() => 600);
  if (Math.max(...P.map((v) => Math.abs(v - 20))) > 1.2 || Math.min(...Z) > 13) throw new Error('le titre ne tient plus');
  const Q = repere(0, 72, -7, 9, { x: 90, y: 90, l: 640, h: 130 }), R = repere(0, 72, 12, 22, { x: 90, y: 260, l: 640, h: 245 });
  S['28-reponse'] = titre('the outside changes, the room holds') + Q.axes + courbe(Q, d, encre, 6) + gy(Q, 78, [-6, 8]) + T(725, 115, 'outside, °C', { ...E, s: 30 }) + Bx(90, R.Y(21.2), 640, R.Y(18.8) - R.Y(21.2), menthe, 'none', 0) + R.axes + courbe(R, Z, gris, 6) + courbe(R, P, bleu, 6) + gy(R, 78, [13, 20]) + T(R.X(3), R.Y(17.3), 'with the PI: ±1.2 °C', { ...G, c: bleu, s: 32 }) + T(R.X(3), R.Y(13.6), 'with 600 W, fixed', { ...G, c: gris }) + bas('room A, 72 h, cold from 38 h, one noise draw', 32, 560); }

export default S;
