import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { G, K, DEPART, avancer, ballon, erreur, euler, milieu, rk4 } from '../../src/lib/simulateurs/lecons/simuler-une-equation-differentielle.ts';

// Couleurs : vraie solution en vert, Euler en rouge, point milieu en violet, RK4 et calcul en bleu.
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const Z = { x: 90, y: 100, l: 640, h: 390 };
const titre = (t, s = 40) => T(400, 58, t, { s });
const vol = (duree, k = K, u0 = DEPART) => avancer(rk4, ballon(k), u0, duree, duree / 400);
const xy = (R, l) => l.map((u) => R.p(u[0], u[1]));
const etat = (t) => (t ? vol(t).at(-1) : DEPART);
const hauteur = (t) => etat(t)[1];
const sol = (R, a, b) => Lg(R.X(a), R.Y(0), R.X(b), R.Y(0), gris, 5);
const pts = (l, c, k = 12) => l.map((p) => Pt(...p, c, k)).join('');

{ // équation : forces sur la trajectoire
  const R = repere(0, 41, 0, 24.4, { x: 60, y: 90, l: 680, h: 405 }), u = etat(0.6), [a, b] = R.p(u[0], u[1]), v = Math.hypot(u[2], u[3]), d = [u[2] / v, u[3] / v];
  A['01-equation'] = titre('the slowing down depends on the speed') + sol(R, 0, 41) + Ch(xy(R, vol(2.868)), vert) + Fl(a, b, a + 150 * d[0], b - 150 * d[1], bleu) + Fl(a, b, a - 110 * d[0], b + 110 * d[1], rouge) + Fl(a, b, a, b + 88, encre) + Pt(a, b, encre, 15) + T(a + 160 * d[0] + 10, b - 160 * d[1] + 4, 'velocity', { ...S, c: bleu }) + T(a - 70, b + 5, 'air', { ...E, c: rouge }) + T(a + 22, b + 82, 'gravity', S) + T(400, 560, 'unknown: the whole motion, from t = 0 on', { s: 34 });
}
{ // état et pente
  const l = [['x = 0 m', '19.15 m/s'], ['y = 0 m', '16.07 m/s'], ['vx = 19.15 m/s', '−6.35 m/s²'], ['vy = 16.07 m/s', '−15.14 m/s²']];
  A['02-etat'] = T(210, 70, 'state u', { s: 40, c: bleu }) + T(610, 70, 'slope f(t, u)', { s: 40, c: rouge }) + l.map(([a, b], i) => boite(40, 100 + i * 120, 340, 94, a, bleu, ciel, 38) + Fl(392, 147 + i * 120, 452, 147 + i * 120, gris, 6) + boite(465, 100 + i * 120, 295, 94, b, rouge, peche, 38)).join('');
}
{ // un départ, une courbe
  const R = repere(0, 41, 0, 24, { x: 60, y: 90, l: 680, h: 398 });
  const tir = (deg) => { const w = (deg * Math.PI) / 180, l = vol(4.2, K, [0, 0, 25 * Math.cos(w), 25 * Math.sin(w)]); return xy(R, l.filter((u) => u[1] >= 0)); };
  A['03-depart'] = titre('one equation, one curve per start') + sol(R, 0, 41) + Ch(tir(20), gris, 5, '14 12') + Ch(tir(62), gris, 5, '14 12') + Ch(tir(40), vert, 8) + Pt(...R.p(0, 0), encre, 14) + halo(T(R.X(17), R.Y(19), '62°', { c: gris })) + halo(T(R.X(20), R.Y(10.9), '40°', { c: vert })) + halo(T(R.X(16), R.Y(4.4), '20°', { c: gris })) + T(400, 560, 'the start picks the curve', { s: 38 });
}
{ // des solutions qui ne se croisent pas : chute verticale avec air
  const R = repere(0, 4, -55, 22, { x: 110, y: 90, l: 620, h: 400 }), c = (v0) => vol(4, K, [0, 0, 0, v0]).map((u, i) => R.p((4 * i) / 400, u[3]));
  A['04-unique'] = titre('vertical speed: four starts') + Lg(110, R.Y(-27.2), 730, R.Y(-27.2), gris, 4, '12 10') + R.axes + [[20, bleu], [0, vert], [-15, violet], [-50, rouge]].map(([v, k]) => Ch(c(v), k) + Pt(...R.p(0, v), k)).join('') + [20, 0, -50].map((v) => T(96, R.Y(v) + 11, String(v).replace('-', '−'), { ...E, s: 30 })).join('') + T(R.X(2.6), R.Y(-39), 'they get closer,', { s: 36 }) + T(R.X(2.6), R.Y(-47.5), 'they never meet', { s: 36 }) + T(420, 545, 'time 0 to 4 s; speed in m/s', { s: 32 });
}
{ // non-unicité
  const R = repere(0, 2, 0, 4.2, Z);
  A['05-deux-avenirs'] = titre('same start, same equation, three futures', 38) + R.axes + Ch(suite(0, 2, 100, (t) => R.p(t, t * t)), bleu, 7) + Ch([R.p(0, 0), ...suite(1, 2, 60, (t) => R.p(t, (t - 1) ** 2))], violet, 7) + Lg(...R.p(0, 0), ...R.p(2, 0), rouge, 8, '18 12') + Pt(...R.p(0, 0), encre, 15) + T(R.X(1.38), R.Y(2.5), 'leaves at once', { ...E, c: bleu }) + halo(T(R.X(1.88), R.Y(1.3), 'waits 1 s', { ...E, c: violet })) + T(R.X(1), 540, 'never moves: u = 0', { c: rouge }) + T(R.X(0), 540, 't = 0', { s: 30 }) + T(R.X(2), 540, '2 s', { s: 30 });
}
{ // explosion
  const R = repere(0, 1.35, 0, 30, Z), e = avancer(euler, (_t, u) => [u[0] ** 2], [1], 1.2, 0.1);
  A['06-explosion'] = titre('no future after t = 1 s') + R.axes + Lg(R.X(1), 100, R.X(1), 490, gris, 4, '12 10') + Ch(suite(0, 1 - 1 / 30, 200, (t) => R.p(t, 1 / (1 - t))), vert, 7) + Ch(e.map((u, i) => R.p(i / 10, u[0])), rouge, 5) + pts(e.map((u, i) => R.p(i / 10, u[0])), rouge, 10) + T(R.X(0.9), R.Y(21), 'exact solution', { ...E, c: vert }) + T(R.X(1.04), R.Y(26.5), 'Euler goes on', { ...S, c: rouge, s: 32 }) + T(R.X(0), 535, '0', { s: 30 }) + T(R.X(1), 535, '1 s', { s: 30 }) + T(78, R.Y(30) + 12, '30', { ...E, s: 30 }) + T(78, R.Y(1) + 6, '1', { ...E, s: 30 });
}
const e4 = avancer(euler, ballon(), DEPART, 1.6, 0.4);
{ // Euler, quatre pas
  const R = repere(0, 27, 0, 15.5, { x: 60, y: 95, l: 680, h: 390 });
  A['07-tangente'] = titre('follow the tangent, then start again') + sol(R, 0, 27) + Ch(xy(R, vol(1.6)), vert, 7) + Ch(xy(R, e4), rouge, 6) + pts(xy(R, e4), rouge) + pts([0.4, 0.8, 1.2, 1.6].map((t) => R.p(etat(t)[0], etat(t)[1])), vert) + T(R.X(13.4), R.Y(12.4), 'Euler, h = 0.4 s', { ...E, c: rouge }) + T(R.X(17.5), R.Y(6.8), 'true motion', { c: vert }) + T(400, 550, 'same instants, different places', { s: 36 });
}
{ // erreur locale
  const un = (x0, h, t) => { const R = repere(0, 8.4, 0, 7.4, { x: x0, y: 130, l: 340, h: 299.5 }), u = euler(ballon(), 0, DEPART, h), w = etat(h); return R.axes + Ch(xy(R, vol(h)), vert, 7) + Lg(...R.p(0, 0), ...R.p(u[0], u[1]), rouge, 6) + Lg(...R.p(u[0], u[1]), ...R.p(w[0], w[1]), encre, 5) + Pt(...R.p(u[0], u[1]), rouge) + Pt(...R.p(w[0], w[1]), vert) + T(x0 + 170, 480, `h = ${h} s`, { s: 38 }) + T(x0 + 170, 530, t, { s: 38, c: rouge }); };
  A['08-erreur-locale'] = titre('one step, from the exact start') + un(40, 0.4, 'gap 1.22 m') + un(425, 0.2, 'gap 0.32 m') + T(400, 582, 'half the step: about 4 times less', { s: 34 });
}
{ // erreur globale
  const H = (v) => v * 105, t = [0.4, 0.8, 1.2, 1.6], l = t.map((q, i) => Math.hypot(e4[i + 1][0] - etat(q)[0], e4[i + 1][1] - etat(q)[1]));
  A['09-erreur-globale'] = titre('the error after each Euler step') + Lg(80, 450, 740, 450, gris, 5) + l.map((v, i) => Bx(110 + i * 160, 450 - H(v), 110, H(v), peche, rouge, 4) + T(165 + i * 160, 450 - H(v) - 16, `${v.toFixed(2)} m`, { c: rouge, s: 36 }) + T(165 + i * 160, 495, `${t[i]} s`, { s: 36 })).join('') + T(400, 560, 'step h = 0.4 s', { s: 36 });
}
const logs = (texte, series, y0, y1, grad) => {
  const R = repereLog(0.01, 1, y0, y1, { z: { x: 130, y: 95, l: 600, h: 395 } });
  return titre(texte, 38) + [0.01, 0.1, 1].map((v) => Lg(R.X(v), 95, R.X(v), 490, clair, 3)).join('') + grad.map(([v]) => Lg(130, R.Y(v), 730, R.Y(v), clair, 3)).join('') + R.axes + series.map(([l, c]) => Ch(l.map((p) => R.p(...p)), c) + pts(l.map((p) => R.p(...p)), c, 10)).join('') + grad.map(([v, t], i) => T(118, R.Y(v) + (i ? 10 : 2), t, { ...E, s: 30 })).join('') + [[0.01, '0.01'], [0.1, '0.1'], [1, '1']].map(([v, t]) => T(R.X(v), 528, t, { s: 30 })).join('') + series.map(([, c, t, x, y, a]) => halo(T(R.X(x), R.Y(y), t, { a, c }))).join('');
};
const H = [0.8, 0.4, 0.2, 0.1, 0.05];
A['10-ordre-1'] = logs('Euler: half the step, half the error', [[H.map((h) => [h, erreur(1, h)]), rouge, 'slope 1', 0.13, 2.2, 'end']], 0.1, 10, [[0.1, '0.1 m'], [1, '1 m'], [10, '10 m']]) + T(430, 575, 'step h (s); error at 1.6 s', { s: 32 });
{ // point milieu, sur la hauteur
  const h = 0.8, R = repere(0, 0.85, 0, 14, Z), f = ballon(), m = euler(f, 0, DEPART, h / 2), p = f(0, m)[1], u = milieu(f, 0, DEPART, h);
  A['11-milieu'] = titre('use the slope from halfway') + R.axes + Ch(suite(0, h, 60, (t) => R.p(t, hauteur(t))), vert, 7) + Lg(...R.p(0, 0), ...R.p(h, h * DEPART[3]), rouge, 5) + Lg(...R.p(h / 2 - 0.1, m[1] - 0.1 * p), ...R.p(h / 2 + 0.1, m[1] + 0.1 * p), violet, 9) + Ch([R.p(0, 0), R.p(h, u[1])], violet, 6, '16 12') + Pt(...R.p(h / 2, m[1]), violet, 13) + Pt(...R.p(h, h * DEPART[3]), rouge) + Pt(...R.p(h, u[1]), violet) + Pt(...R.p(h, hauteur(h)), vert) + T(R.X(0.6), R.Y(11.8), 'Euler', { ...E, c: rouge }) + T(R.X(0.35), R.Y(7.9), 'halfway slope', { ...E, c: violet, s: 32 }) + T(R.X(0.62), R.Y(4), 'true height', { ...S, c: vert }) + T(R.X(0), 535, '0', { s: 30 }) + T(R.X(0.4), 535, '0.4 s', { s: 30 }) + T(R.X(0.8), 535, '0.8 s', { s: 30 }) + T(400, 585, 'same slope, moved to the start', { s: 32, c: violet });
}
{ // quatre pentes
  const X = [130, 400, 670], y = 210, s = (x, d, c, t, dy) => Lg(x - 55, y + dy + 55 * d, x + 55, y + dy - 55 * d, c, 9) + Pt(x, y + dy, c, 12) + T(x + 78, y + dy + 12, t, { c, s: 42 });
  A['12-quatre-pentes'] = titre('look at the slope four times') + X.map((x) => Lg(x, 100, x, 365, clair, 4)).join('') + Lg(70, 365, 730, 365, gris, 5) + s(X[0], 0.8, rouge, 'a', 60) + s(X[1], 0.5, violet, 'b', -40) + s(X[1], 0.55, bleu, 'c', 60) + s(X[2], 0.25, vert, 'd', -40) + T(X[0], 410, 'start') + T(X[1], 410, 'middle') + T(X[2], 410, 'end') + boite(130, 450, 540, 90, '(a + 2b + 2c + d) / 6', encre, '#f1f5fb', 44);
}
{ // question
  const l = (y, n, t) => Lg(90, y, 710, y, gris, 5) + suite(0, 1, n, (v) => Pt(90 + 620 * v, y, bleu, 13)).join('') + T(400, y - 45, t, { s: 38 });
  A['13-question'] = titre('twice as many steps') + l(200, 4, 'RK4, h = 0.4 s') + l(360, 8, 'RK4, h = 0.2 s') + T(90, 415, '0', { s: 32 }) + T(710, 415, '1.6 s', { s: 32 }) + T(400, 520, 'error divided by …?', { s: 48, c: rouge });
}
A['14-ordre-4'] = logs('the slope of each line is the order', [[H.map((h) => [h, erreur(1, h)]), rouge, 'Euler: 1', 0.045, 3, 'middle'], [H.map((h) => [h, erreur(2, h)]), violet, 'midpoint: 2', 0.043, 2.2e-2, 'middle'], [H.map((h) => [h, erreur(4, h)]), bleu, 'RK4: 4', 0.21, 4e-6, 'start']], 1e-8, 100, [[1e-8, '10⁻⁸'], [1, '1 m']]) + T(430, 575, 'step h (s); error at 1.6 s', { s: 32 });
{ // coût égal
  const l = [['Euler', '8 steps', erreur(1, 0.2), '1.42 m', rouge, peche], ['midpoint', '4 steps', erreur(2, 0.4), '0.114 m', violet, lilas], ['RK4', '2 steps', erreur(4, 0.8), '0.012 m', bleu, ciel]], h = (v) => 215 * v;
  A['15-cout-egal'] = titre('8 slope calculations each: error at 1.6 s', 38) + Lg(70, 440, 740, 440, gris, 5) + l.map(([n, p, e, t, c, F], i) => Bx(110 + i * 220, 440 - h(e), 140, h(e), F, c, 2) + T(180 + i * 220, 440 - h(e) - 20, t, { c, s: 40 }) + T(180 + i * 220, 490, n, { c, s: 38 }) + T(180 + i * 220, 535, p, { s: 34 })).join('');
}
{ // le sol, entre deux points
  const R = repere(33, 45, -7, 8, { x: 60, y: 95, l: 680, h: 400 }), u = avancer(rk4, ballon(), DEPART, 2.4, 0.8).at(-1), w = rk4(ballon(), 0, u, 0.8), l = suite(0, 0.8, 80, (t) => rk4(ballon(), 0, u, t || 1e-9)), x = u[0] + ((w[0] - u[0]) * u[1]) / (u[1] - w[1]), z = l.reduce((a, b) => (Math.abs(b[1]) < Math.abs(a[1]) ? b : a));
  A['16-sol'] = titre('where does it cross the ground?') + sol(R, 33, 45) + Ch(xy(R, l), vert, 7) + Lg(...R.p(u[0], u[1]), ...R.p(w[0], w[1]), rouge, 5, '16 12') + pts([R.p(u[0], u[1]), R.p(w[0], w[1])], encre, 14) + Pt(R.X(x), R.Y(0), rouge, 13) + Pt(R.X(z[0]), R.Y(0), vert, 13) + T(R.X(u[0]) + 30, R.Y(u[1]) - 12, 'last point above', S) + T(R.X(w[0]) - 28, R.Y(w[1]) + 14, 'first point below', E) + T(R.X(39.2), R.Y(-1.7), 'straight line', { ...E, c: rouge }) + T(R.X(40.8), R.Y(1.1), 'shortened step', { ...S, c: vert }) + T(400, 565, 'two points, 0.8 s apart', { s: 34 });
}
{ // vent
  const v = (t0) => (t, u) => { const w = t >= t0 ? -5 : 0, a = u[2] - w, s = Math.hypot(a, u[3]); return [u[2], u[3], -K * s * a, -G - K * s * u[3]]; };
  const m = avancer(rk4, v(9), DEPART, 0.7, 0.0005).at(-1), fin = avancer(rk4, v(-1), m, 0.9, 0.0005).at(-1), d = (u) => Math.hypot(u[0] - fin[0], u[1] - fin[1]), h = [0.1, 0.05, 0.025];
  A['17-vent'] = logs('RK4: a sudden wind breaks the order', [[h.map((x) => [x, d(avancer(rk4, v(0.7), DEPART, 1.6, x).at(-1))]), rouge, 'straight through: slope 1', 0.011, 0.12, 'start'], [h.map((x) => [x, d(avancer(rk4, v(-1), avancer(rk4, v(9), DEPART, 0.7, x).at(-1), 0.9, x).at(-1))]), bleu, 'cut at 0.7 s: slope 4', 0.07, 2.2e-8, 'start']], 1e-9, 1, [[1e-9, '10⁻⁹'], [1e-3, '1 mm'], [1, '1 m']]) + T(430, 575, 'step h (s); error at 1.6 s', { s: 32 });
}
{ // arrondi : chute avec air, comparée à sa formule
  const V = Math.sqrt(G / K), exact = (-V * V / G) * Math.log(Math.cosh((G * 1.6) / V));
  const d = (n) => { const h = 1.6 / n, p = (v) => -G - K * Math.abs(v) * v; let y = 0, v = 0; for (let i = 0; i < n; i++) { const a = p(v), b = v + (h / 2) * a, B = p(b), c = v + (h / 2) * B, C = p(c), e = v + h * C; y += (h / 6) * (v + 2 * b + 2 * c + e); v += (h / 6) * (a + 2 * B + 2 * C + p(e)); } return Math.abs(y - exact); };
  const N = Array.from({ length: 20 }, (_, i) => 2 ** (i + 1)).map((n) => [1.6 / n, d(n)]).filter((p) => p[1] > 1e-16);
  const R = repereLog(1e-6, 1, 1e-16, 1e-2, { z: { x: 130, y: 95, l: 600, h: 395 } });
  A['18-arrondi'] = titre('a smaller step stops helping') + Bx(130, 95, R.X(1e-3) - 130, 395, peche, 'none', 0) + [1e-6, 1e-3, 1].map((v) => Lg(R.X(v), 95, R.X(v), 490, clair, 3)).join('') + R.axes + pts(N.map((p) => R.p(...p)), bleu, 11) + T(R.X(3e-5), R.Y(1e-6), 'rounding', { c: rouge, s: 38 }) + T(R.X(1.5e-3), R.Y(2e-4), 'order 4', { ...S, c: bleu, s: 38 }) + [[1e-2, '1 cm'], [1e-9, '10⁻⁹'], [1e-16, '10⁻¹⁶']].map(([v, t]) => T(118, R.Y(v) + (v === 1e-2 ? 14 : 6), t, { ...E, s: 30 })).join('') + [[1e-6, '10⁻⁶'], [1e-3, '0.001'], [1, '1']].map(([v, t]) => T(R.X(v), 528, t, { s: 30 })).join('') + T(430, 575, 'step h (s); error (m)', { s: 32 });
}
// Rebond : pas adaptatif Euler-Heun, tolérance 0,01.
const rebond = (_t, u) => [u[1], -G - K * Math.abs(u[1]) * u[1] - (u[0] < 0 ? (40000 / 0.43) * u[0] : 0)];
const adaptatif = (tol) => { let t = 0, u = [2, 0], h = 0.01; const l = [[0, 2]]; while (1.2 - t > 1e-12) { h = Math.min(h, 1.2 - t); const a = rebond(t, u), b = rebond(t + h, u.map((x, i) => x + h * a[i])), e = (h / 2) * Math.max(...a.map((x, i) => Math.abs(b[i] - x))); if (e <= tol) { t += h; u = u.map((x, i) => x + (h / 2) * (a[i] + b[i])); l.push([t, u[0]]); } h *= Math.min(4, Math.max(0.2, 0.9 * Math.sqrt(tol / e))); } return l; };
{ // rebond
  const R = repere(0, 1.2, 0, 2.1, { x: 90, y: 100, l: 640, h: 330 }), l = adaptatif(0.01);
  A['19-rebond'] = titre('10 ms of contact in a 1.2 s flight') + R.axes + Ch(l.map((p) => R.p(p[0], p[1])), vert, 6) + l.map((p) => Lg(R.X(p[0]), 462, R.X(p[0]), 500, bleu, 3)).join('') + T(R.X(0.62), R.Y(1.75), 'height of the ball', { c: vert, s: 36 }) + T(78, R.Y(2) + 10, '2 m', { ...E, s: 30 }) + T(R.X(0), 540, '0', { s: 30 }) + T(R.X(0.64), 540, 'contact', { c: rouge }) + T(R.X(1.2), 540, '1.2 s', { s: 30 }) + T(400, 585, 'one bar per step: they crowd at the contact', { c: bleu, s: 32 });
}
{ // deux réponses
  const h = 0.8, R = repere(0, 0.98, 0, 14, { x: 70, y: 100, l: 660, h: 390 }), f = ballon(), a = f(0, DEPART), w = euler(f, 0, DEPART, h), b = f(h, w), y = [w[1], (h / 2) * (a[1] + b[1])];
  A['20-deux-reponses'] = titre('two answers for the same step') + R.axes + Lg(...R.p(0, 0), ...R.p(h, y[0]), rouge, 6) + Lg(...R.p(0, 0), ...R.p(h, y[1]), bleu, 6) + Pt(...R.p(h, y[0]), rouge, 14) + Pt(...R.p(h, y[1]), bleu, 14) + Fl(R.X(0.88), R.Y((y[0] + y[1]) / 2), R.X(0.88), R.Y(y[0]), encre, 5) + Fl(R.X(0.88), R.Y((y[0] + y[1]) / 2), R.X(0.88), R.Y(y[1]), encre, 5) + T(R.X(0.94), R.Y((y[0] + y[1]) / 2) + 14, 'E', { s: 46 }) + T(R.X(0.55), R.Y(11.3), 'Euler: slope a', { ...E, c: rouge }) + T(R.X(0.5), R.Y(2), 'average of a and b', { ...S, c: bleu, s: 32 }) + T(R.X(0), 540, '0', { s: 32 }) + T(R.X(h), 540, 'h', { s: 38 }) + T(400, 580, 'E: estimated error of the step', { s: 34 });
}
A['21-nouveau-pas'] = boite(230, 40, 340, 90, 'try a step h', encre, '#f1f5fb', 40) + Fl(400, 135, 400, 190, gris, 6) + boite(230, 195, 340, 90, 'E ≤ tol ?', violet, lilas, 44) + Fl(290, 290, 205, 360, vert, 6) + Fl(510, 290, 595, 360, rouge, 6) + T(180, 325, 'yes', { c: vert }) + T(620, 325, 'no', { c: rouge }) + boite(40, 370, 330, 90, 'keep it, move on', vert, menthe, 36) + boite(430, 370, 330, 90, 'throw it away', rouge, peche, 36) + T(400, 535, 'both ways: new h from E and tol', { s: 38 });
A['22-tolerance'] = titre('default solve_ivp, on the bounce') + T(230, 145, 'allowed at each step') + Bx(420, 116, 12, 44, ciel, bleu, 2) + T(455, 150, 'about 2 mm', { ...S, c: bleu }) + T(230, 250, 'final error') + Bx(420, 221, 312, 44, peche, rouge, 4) + T(576, 312, '52 mm', { c: rouge, s: 42 }) + boite(60, 370, 320, 90, 'found 1.821 m', rouge, peche, 38) + boite(420, 370, 320, 90, 'true 1.873 m', vert, menthe, 38) + T(400, 530, 'the tolerance is per step', { s: 40 });
{ // événement manqué
  const R = repere(0, 41, 0, 23, { x: 60, y: 90, l: 680, h: 381 }), p = [0, 0.063, 0.628, 1.896, 2.87].map((t) => (t ? vol(t).at(-1) : DEPART));
  A['23-evenement'] = titre('SciPy steps right over the bar') + sol(R, 0, 41) + Ch(xy(R, vol(2.868)), clair, 8) + Lg(R.X(9), R.Y(9.5), R.X(31), R.Y(9.5), rouge, 6) + pts(xy(R, p), bleu, 14) + T(R.X(20), R.Y(12.2), 'bar at 9.5 m', { c: rouge }) + T(R.X(12.4), R.Y(6), '0.63 s: below', { ...S, c: bleu, s: 32 }) + T(R.X(30.3), R.Y(9.3) - 22, '1.90 s: below', { ...S, c: bleu, s: 32 }) + T(400, 540, 'below, then below: no crossing reported', { s: 36 });
}
{ // sans air
  const R = repere(0, 34, 0, 19, { x: 60, y: 90, l: 680, h: 380 }), l = avancer(rk4, ballon(0), DEPART, 1.6, 0.4);
  A['24-sans-air'] = titre('no air: RK4 has nothing to correct') + sol(R, 0, 34) + Ch(xy(R, vol(1.6, 0)), vert, 9) + pts(xy(R, l), bleu, 15) + T(R.X(9), R.Y(14.8), 'exact formula', { c: vert }) + T(R.X(24), R.Y(7), 'RK4, h = 0.4 s', { c: bleu }) + T(R.X(24), R.Y(4.4), 'error: rounding only', { s: 36 }) + T(400, 545, 'the air has not been tested', { c: rouge, s: 40 });
}
{ // chute avec air
  const V = Math.sqrt(G / K), R = repere(0, 8, 0, 34, { x: 110, y: 100, l: 620, h: 390 });
  A['25-chute'] = titre('straight down, with air: a formula exists', 38) + Lg(110, R.Y(V), 730, R.Y(V), gris, 4, '12 10') + R.axes + Lg(...R.p(0, 0), ...R.p(34 / G, 34), gris, 5, '4 12') + Ch(suite(0, 8, 200, (t) => R.p(t, V * Math.tanh((G * t) / V))), vert, 8) + pts([0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => R.p(t, t ? -avancer(rk4, ballon(), [0, 0, 0, 0], t, 0.1).at(-1)[3] : 0)), bleu, 11) + T(R.X(8), R.Y(V) - 16, '27.2 m/s', { ...E, s: 34 }) + T(R.X(3.6), R.Y(32), 'no air', { ...S, c: gris }) + T(R.X(4.2), R.Y(18), 'curve: formula', { ...S, c: vert }) + T(R.X(4.2), R.Y(14), 'dots: RK4', { ...S, c: bleu }) + T(R.X(0), 535, '0', { s: 30 }) + T(R.X(8), 535, '8 s', { s: 30 }) + T(400, 580, 'falling speed', { s: 32 });
}
{ // tests contre fautes
  const c = [450, 580, 705], y = [215, 325, 435], ok = [[0, 1, 1], [0, 0, 1], [0, 0, 0]];
  A['26-fabriquee'] = titre('which test sees which fault?') + ['no air', 'fall', 'made up'].map((t, i) => T(c[i], 140, t, { s: 34 })).join('') + ['b forgotten in RK4', 'drag axis by axis', 'wrong C_d everywhere'].map((t, i) => Bx(30, y[i] - 48, 740, 96, i % 2 ? '#fff' : '#f1f5fb', 'none', 8) + T(45, y[i] + 11, t, { ...S, s: 32 }) + ok[i].map((v, j) => (v ? coche(c[j], y[i]) : croix(c[j], y[i], 14))).join('')).join('') + coche(170, 543) + T(200, 555, 'seen', { ...S, c: vert }) + croix(470, 543, 14) + T(500, 555, 'missed', { ...S, c: rouge });
}
{ // réponse
  const R = repere(0, 46, 0, 26, { x: 50, y: 50, l: 700, h: 395.6 }), k = (cd) => (K * cd) / 0.25, c = (cd, d) => xy(R, vol(d, k(cd)));
  A['27-reponse'] = titre('the step is settled, the drag is not') + sol(R, 0, 46) + Ch(c(0.2, 2.934), violet, 6) + Ch(c(0.3, 2.81), rouge, 6) + Ch(c(0.25, 2.869), vert, 8) + [[37.6, 34, '37.6', '0.30', rouge], [40.1, 40.1, '40.1', '0.25', vert], [43, 46, '43.0', '0.20', violet]].map(([a, b, d, q, c]) => Lg(R.X(a), R.Y(0) + 6, R.X(b), 488, c, 4) + T(R.X(b), 522, d, { c, s: 36 }) + T(R.X(b), 568, q, { c, s: 36 })).join('') + T(500, 522, 'distance (m)', { ...E, s: 34 }) + T(500, 568, 'C_d', { ...E, s: 34 });
}
export default A;
