import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';
import { discret } from '../../src/lib/simulateurs/lecons/filtre-de-kalman.ts';

// Couleurs : air et relevés en bleu, mur en rouge, estimation du filtre en violet, vraie valeur en vert, modèle seul en gris.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/filtre-de-kalman.json', import.meta.url), 'utf8'));
const S = {}, J = D.journee;
const E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n1 = (v, d = 1) => v.toFixed(d).replace('-', '−');
const t = (k) => (k + 1) / 6;
const courbe = (R, y, c, e = 6, d = '', de = 0) => Ch(y.slice(de).map((v, k) => R.p(t(k + de), v)), c, e, d);
const bande = (R, y, u, f, de = 0) => { const h = y.map((v, k) => R.p(t(k), v + 1.96 * u[k])).slice(de), b = y.map((v, k) => R.p(t(k), v - 1.96 * u[k])).slice(de).reverse(); return `<path d="M${[...h, ...b].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${f}"/>`; };
const gx = (R, xs, y, nom = (v) => v) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris })).join('');
const gy = (R, ys, nom = (v) => v) => ys.map((v) => T(R.X(0) - 12, R.Y(v) + 10, nom(v), { ...E, s: 28, c: gris })).join('');
/** Ellipse de covariance [a b ; b d], agrandie `k` fois. */
const ellipse = (R, [x, y], [a, b, , d], k, c, e = 6, tiret = '') => { const g = Math.sqrt(a), l = b / g, m = Math.sqrt(d - l * l); return Ch(suite(0, 2 * Math.PI, 90, (u) => R.p(x + k * g * Math.cos(u), y + k * (l * Math.cos(u) + m * Math.sin(u)))), c, e, tiret); };
const cloche = (R, m, s, c, e = 7) => Ch(suite(m - 4 * s, m + 4 * s, 120, (v) => R.p(v, Math.exp(-(((v - m) / s) ** 2) / 2) / (s * 2.5066))), c, e);

S['01-cache'] = titre('one thermometer, two temperatures') + Bx(190, 110, 520, 350, ciel, 'none', 0) + Bx(90, 110, 100, 350, peche, rouge, 0) + T(140, 310, '?', { c: rouge, s: 90 })
  + Lg(450, 190, 450, 330, bleu, 22) + Lg(450, 260, 450, 330, '#fff', 8) + Pt(450, 345, bleu, 28) + T(500, 260, 'air: 17.9 °C', { ...G, c: bleu, s: 36 }) + T(500, 310, 'read every', { ...G, s: 30 }) + T(500, 346, '10 minutes', { ...G, s: 30 })
  + T(140, 505, 'wall', { c: rouge, s: 36 }) + bas('nobody measures the wall', 36, 560, { c: rouge });

S['02-modele'] = titre('two states, three flows of heat') + boite(70, 220, 190, 130, 'wall', rouge, peche, 40) + boite(350, 220, 190, 130, 'air', bleu, ciel, 40) + boite(620, 235, 150, 100, 'outside', gris, '#fff', 32)
  + Fl(305, 285, 345, 285) + Fl(305, 285, 265, 285) + Fl(545, 285, 612, 285) + T(305, 200, '200 W/K', { s: 32 }) + T(580, 200, '40 W/K', { s: 32 }) + Fl(445, 450, 445, 358, violet) + T(445, 490, 'heating, 0 or 600 W', { c: violet }) + T(165, 395, '1.34 MJ/K', { s: 32, c: rouge }) + T(445, 145, '0.10 MJ/K', { s: 32, c: bleu }) + bas('the wall only touches the air', 34, 560);

{ const R = repere(0, 1, 15.5, 20.4, { x: 90, y: 110, l: 650, h: 350 }), y = (h) => { const { F, b } = discret(Math.max(h, 1e-6)); return [0, 1].map((i) => F[i][0] * 20 + F[i][1] * 20 + b[i] * 200); };
  const c = (i, k) => Ch(suite(0, 1, 120, (h) => R.p(h, y(h)[i])), k, 5), p = (i, k) => suite(0, 6, 6, (q) => Pt(...R.p(q / 6, y(q / 6)[i]), k, 12)).join('');
  S['03-pas'] = titre('jump from one reading to the next') + R.axes + c(0, bleu) + c(1, rouge) + p(0, bleu) + p(1, rouge) + T(R.X(0.62), R.Y(19.95), 'wall', { c: rouge }) + T(R.X(0.62), R.Y(16.45), 'air', { c: bleu }) + gy(R, [16, 18, 20], (v) => v) + T(R.X(1 / 6), 497, '10', { s: 28, c: gris }) + T(R.X(1), 497, '60 min', { s: 28, c: gris, a: 'end' }) + bas('each jump: new state = F × state + heat', 35, 565); }

{ const g = D.tirages.slice(0, 9).map((q) => q[0]);
  S['04-bruit'] = titre('same start, ten minutes later') + Pt(130, 280, encre, 14) + T(130, 335, 'now', { s: 32 }) + Fl(160, 280, 370, 280, gris) + T(265, 255, 'F', { c: gris, s: 40 }) + g.map((v, i) => Pt(430, 280 + v * 75, bleu, 10)).join('') + Ch(suite(-2.5, 2.5, 80, (u) => [470 + 110 * Math.exp(-u * u / 2), 280 - u * 75]), bleu, 6)
    + T(600, 220, 'air: 0.28 °C', { ...G, s: 30, c: bleu }) + T(600, 270, 'wall: 0.06 °C', { ...G, s: 30, c: rouge }) + T(600, 320, 'std dev, √Q', { ...G, s: 30 }) + T(400, 520, 'doors, people, sun: heat the model ignores', { s: 34 }) + bas('a random kick at each step', 32, 568, { c: gris }); }

{ const R = repere(0, 1, 0, 0.62, { x: 90, y: 110, l: 640, h: 340 }), s = (i) => Ch(suite(0.002, 1, 120, (h) => R.p(h, Math.sqrt(discret(h).Q[i][i]))), i ? rouge : bleu, 7), v = suite(0.0002, 0.262, 60, (h) => R.p(h, 1.2 * Math.sqrt(h)));
  S['05-q-du-pas'] = titre('the noise added in one step') + R.axes + Ch(v, gris, 5, '12 10') + s(0) + s(1) + T(R.X(0.3), R.Y(0.56), 'if the air forgot nothing: √h', { ...G, s: 30, c: gris }) + T(R.X(0.7), R.Y(0.345), 'air: 0.32 °C', { s: 32, c: bleu }) + T(R.X(0.72), R.Y(0.055), 'wall: 0.15 °C', { s: 32, c: rouge }) + gy(R, [0, 0.3, 0.6]) + T(R.X(1 / 6), 487, '10', { s: 28, c: gris }) + T(R.X(1), 487, '60 min', { ...E, s: 28, c: gris }) + bas('standard deviation, against the step', 34, 555); }

S['06-mesure'] = titre('what the thermometer sees') + boite(60, 150, 190, 90, 'air', bleu, ciel, 38) + boite(60, 300, 190, 90, 'wall', rouge, peche, 38) + Fl(255, 195, 415, 195, bleu) + T(335, 170, '× 1', { s: 36, c: bleu }) + Lg(255, 345, 385, 345, clair, 7) + croix(400, 345, 15) + T(325, 395, '× 0', { s: 36, c: rouge })
  + boite(430, 150, 300, 90, 'reading z', encre, '#fff', 38) + Fl(580, 330, 580, 250, gris) + T(580, 372, 'noise', { c: gris }) + T(580, 416, 'std dev 0.2 °C', { s: 32, c: gris }) + bas('H = [1 0],  R = 0.2² = 0.04 °C²', 38, 530);

{ const R = repere(0, 60, 11.5, 20.5, { x: 90, y: 100, l: 640, h: 360 }), [a, b] = D.deux_murs.map((q) => q.air), c = (y, k) => Ch(y.map((v, i) => R.p(i * 10, v)), k, 6) + y.map((v, i) => Pt(...R.p(i * 10, v), k, 11)).join('');
  S['07-deviner'] = titre('two walls, two different curves of the air', 36) + R.axes + c(b, rouge) + c(a, violet) + T(R.X(36), R.Y(16.3), 'wall at 18 °C', { c: rouge }) + T(R.X(36), R.Y(13.5), 'wall at 14 °C', { c: violet }) + gy(R, [12, 16, 20]) + T(R.X(10), 497, '10', { s: 28, c: gris }) + T(R.X(60), 497, '60 min', { ...E, s: 28, c: gris }) + bas('air in °C: both start at 20, heating off', 34, 565); }

{ const l = (y, a, b, nom) => (nom ? T(55, y, nom, { ...G, s: 34, c: gris }) : '') + T(440, y, a, { s: 42, c: bleu }) + T(610, y, b, { s: 42, c: rouge });
  S['08-observable'] = titre('one row per reading') + T(440, 130, 'air', { c: bleu }) + T(610, 130, 'wall', { c: rouge }) + l(215, '1', '0', 'H, now') + l(300, '0.258', '0.612', 'HF, 10 min later') + Lg(345, 155, 345, 330, encre, 5) + Lg(705, 155, 705, 330, encre, 5)
    + Fl(610, 420, 610, 325, rouge) + bas('0.612 is not zero: rank 2, observable', 36, 500, { c: vert }); }

{ const cas = (x, g, d) => Bx(x, 130, 70, 210, peche, rouge, 0) + Bx(x + 230, 130, 70, 210, peche, rouge, 0) + Bx(x + 72, 130, 156, 210, ciel, 'none', 0) + T(x + 35, 250, g, { s: 34, c: rouge }) + T(x + 265, 250, d, { s: 34, c: rouge }) + T(x + 150, 250, 'air', { c: bleu });
  S['09-jumeaux'] = titre('two identical walls, one thermometer') + cas(60, '22', '14') + cas(440, '18', '18') + T(400, 255, '=', { s: 60 }) + T(400, 420, 'the air follows exactly the same curve', { c: bleu, s: 36 }) + T(400, 500, 'rank 2, for 3 states: not observable', { c: rouge, s: 36 }); }

{ const L = D.jumeaux.slice(1), R = { x: 330, l: 380, m: 5.6 };
  S['10-degre'] = titre('rank 3 each time: is the answer useful?') + T(400, 122, 'standard deviation, after 24 h of readings', { s: 32, c: gris })
    + L.map((q, i) => { const y = 160 + i * 95, w = (q.difference / R.m) * R.l; return T(90, y + 44, `walls ± ${q.ecart} %`, { ...G, s: 36 }) + Bx(R.x, y, w, 62, i ? lilas : peche, i ? violet : rouge, 6) + T(i ? R.x + w + 18 : R.x + w - 18, y + 43, `${n1(q.difference)} °C`, { s: 34, a: i ? 'start' : 'end', c: i ? violet : rouge }); }).join('') + T(400, 500, 'gap between the two walls', { s: 34 }) + bas('observable is not enough: compute the doubt', 34, 562, { c: rouge }); }

{ const R = repere(15.5, 19.2, 0, 2.6, { x: 60, y: 120, l: 680, h: 320 });
  S['11-predire'] = titre('predict: the bell moves and widens') + Lg(60, 440, 740, 440, gris, 4) + cloche(R, 18.3, 0.17, violet) + cloche(R, 16.7, 0.3, bleu) + Fl(R.X(17.95), 190, R.X(17.2), 190, encre) + T(R.X(18.3) - 62, 105, 'before', { c: violet, a: 'end' }) + T(R.X(17.2) - 28, 200, '10 min later', { ...E, c: bleu, s: 32 }) + T(400, 495, 'F moves the centre and the bell', { s: 34 }) + bas('Q widens it: the model is not perfect', 34, 555, { c: rouge }); }

{ const R = repere(15.4, 18.9, 0, 2.55, { x: 60, y: 110, l: 680, h: 330 });
  S['12-corriger'] = titre('correct: between the two, near the surer one', 35) + Lg(60, 440, 740, 440, gris, 4) + cloche(R, 17, 0.3, bleu) + cloche(R, 17.5, 0.2, vert) + cloche(R, 17.35, 0.166, violet, 9) + T(65, 250, 'prediction', { ...G, c: bleu, s: 32 }) + T(65, 290, '17.0, std 0.3', { ...G, c: bleu, s: 32 }) + T(735, 250, 'reading', { ...E, c: vert, s: 32 }) + T(735, 290, '17.5, std 0.2', { ...E, c: vert, s: 32 }) + T(R.X(17.05), 135, '17.35, std 0.17', { ...E, c: violet, s: 34 }) + T(400, 495, 'K = 0.09 / (0.09 + 0.04) = 0.69', { s: 36 }) + bas('std: standard deviation, in °C', 32, 555, { c: gris }); }

{ const R = repere(12.5, 22.5, 11.5, 23.5, { x: 100, y: 100, l: 630, h: 380 }), q = D.premier, P = [q.u[0] ** 2, q.U[1] * 0.04 / (q.U[0] + 0.04), 0, q.u[1] ** 2];
  S['13-covariance'] = titre('the air speaks for the wall') + Bx(R.X(q.z - 0.2), 100, R.X(q.z + 0.2) - R.X(q.z - 0.2), 380, ciel, 'none', 0) + R.axes + ellipse(R, q.p, q.U, 1.5, gris, 6, '14 10') + ellipse(R, q.x, P, 2, violet, 8) + Pt(...R.p(...q.p), gris, 11) + Pt(...R.p(...q.x), violet, 11) + Fl(...R.p(q.p[0] + 0.15, q.p[1] + 0.22), ...R.p(q.x[0] - 0.35, q.x[1] - 0.45), encre, 6)
    + T(R.X(12.8), R.Y(20.3), 'predicted', { ...G, c: gris, s: 32 }) + T(R.X(18.4), R.Y(18.9), 'corrected', { ...G, c: violet }) + T(R.X(18.4), R.Y(12.3), 'air read: 17.9 °C', { ...G, c: bleu, s: 32 }) + T(730, 520, 'air (°C) →', { ...E, s: 30, c: bleu }) + T(112, 135, '↑ wall (°C)', { ...G, s: 30, c: rouge }) + bas('warmer air than expected: warmer wall too', 34, 572); }

S['14-cinq-lignes'] = titre('predict, correct, start again') + boite(70, 130, 290, 110, 'predict', bleu, ciel, 42) + boite(440, 130, 290, 110, 'correct', violet, lilas, 42) + Fl(365, 165, 434, 165) + Fl(434, 210, 365, 210) + T(215, 290, 'state: F x + b Φ', { s: 32, c: bleu }) + T(215, 340, 'doubt: grows, + Q', { s: 32, c: bleu }) + T(585, 290, 'state: + K ν', { s: 32, c: violet }) + T(585, 340, 'doubt: shrinks', { s: 32, c: violet }) + Fl(585, 455, 585, 370, vert) + T(585, 495, 'reading z', { c: vert }) + bas('one turn for each reading', 34, 560);

{ const R = repere(0, 24, 9.5, 21, { x: 80, y: 95, l: 660, h: 380 });
  S['15-programme'] = titre('24 hours: the wall found from the air') + bande(R, J.x_mur, J.u_mur, '#d9c2ea', 2) + R.axes + J.z.map((v, k) => (k % 3 ? '' : Pt(...R.p(t(k), v), '#7ea2dc', 5))).join('') + courbe(R, J.x_mur, violet, 5, '', 1) + courbe(R, J.mur, vert, 5, '10 9') + gy(R, [10, 15, 20]) + Lg(R.X(8), 95, R.X(8), 475, clair, 4) + gx(R, [8], 510) + T(R.X(24), 510, '24 h', { ...E, s: 28, c: gris }) + T(R.X(8.6), R.Y(18.6), 'wall, filter', { ...G, c: violet, s: 32 }) + T(R.X(17.2), R.Y(13.3), 'wall, true', { ...G, c: vert, s: 32 }) + T(R.X(8.6), R.Y(10.8), 'dots: air readings', { ...G, c: bleu, s: 30 }) + bas('°C; heating off for 8 h, then 600 W', 32, 565); }

{ const b = (y, v, nom, c, f) => T(60, y + 45, nom, { ...G, s: 34, c }) + Bx(400, y, 330 * v, 62, f, c, 6) + T(400 + 330 * v + 15, y + 44, n1(v, 2), { ...G, s: 34, c });
  S['16-joseph'] = titre('a gain set by hand to 0.9 instead of 0.5', 36) + T(60, 120, 'variance after the correction', { ...G, s: 32, c: gris }) + b(150, 0.1, 'short form', rouge, peche) + b(250, 0.82, 'Joseph form', vert, menthe) + b(350, 0.82, 'true value', encre, clair) + T(400, 490, 'the short form is eight times too sure', { c: rouge, s: 35 }) + bas('before: variance 1; thermometer: variance 1', 32, 555); }

S['17-optimal'] = titre('the best filter: under which conditions?', 36) + [['linear model', 130], ['zero-mean noise, no memory', 195], ['Q and R known', 260]].map(([q, y]) => coche(90, y - 10) + T(130, y, q, { ...G, s: 35 })).join('') + Fl(400, 290, 400, 345) + boite(60, 360, 325, 90, 'best linear one', violet, lilas, 34) + boite(415, 360, 325, 90, 'best of all', vert, menthe, 34) + T(222, 495, 'any noise', { c: violet, s: 32 }) + T(577, 495, 'normal noise', { c: vert, s: 32 }) + bas('smallest mean squared error', 32, 560, { c: gris });

{ const c = (y, nom, k, f) => T(60, y + 5, nom, { ...G, s: 34, c: k }) + Lg(360, y - 5, 720, y - 5, clair, 14) + [360, 540, 720].map((x) => Pt(x, y - 5, k, 14)).join('') + T(360, y + 52, f[0], { s: 30 }) + T(540, y + 52, f[1], { s: 30 }) + T(720, y + 52, f[2], { s: 30 });
  S['18-essai'] = titre('multiply both noises by ten: what happens?', 36) + c(220, 'model noise', bleu, ['÷ 10', 'true', '× 10']) + c(400, 'thermometer', vert, ['0.02', '0.2', '2 °C']); }

{ const pts = [[0.1, 2], [0.1, 0.2], [1, 0.2], [10, 0.2], [10, 0.02]].map(([m, z]) => [Math.round(Math.log10(m / z * 0.2)), D.simulateur.find((q) => q.modele === m && q.mesure === z).K[0]]);
  const Q = repere(-2, 2, 0, 1.1, { x: 90, y: 110, l: 640, h: 320 });
  S['19-rapport'] = titre('five model noises, one gain for each') + Q.axes + Ch(pts.map((p) => Q.p(...p)), violet, 5) + pts.map((p) => Pt(...Q.p(...p), violet, 14)).join('') + T(Q.X(0), 470, 'true', { s: 30 }) + T(Q.X(-1), 470, '÷ 10', { s: 30 }) + T(Q.X(1), 470, '× 10', { s: 30 }) + gy({ X: () => Q.X(-2), Y: Q.Y }, [0, 1]) + T(735, 395, 'near 0: model', { ...E, c: bleu, s: 32 }) + T(735, 290, 'near 1: readings', { ...E, c: vert, s: 32 }) + T(110, 145, 'gain K for the air', { ...G, c: violet, s: 32 }) + bas('model noise alone', 34, 535); }

{ const R = repere(0, 24, -3.4, 3.4, { x: 80, y: 110, l: 660, h: 330 });
  S['20-innovation'] = titre('innovations, divided by their std deviation', 35) + Bx(80, R.Y(1.96), 660, R.Y(-1.96) - R.Y(1.96), menthe, 'none', 0) + Lg(80, R.Y(0), 740, R.Y(0), gris, 4) + Lg(80, 110, 80, 440, gris, 4) + J.e.map((v, k) => Pt(...R.p(t(k), v), encre, 6)).join('') + gy(R, [-1.96, 0, 1.96], (v) => (v ? (v > 0 ? '2' : '−2') : '0')) + T(740, 478, '24 h', { ...E, s: 28, c: gris }) + T(400, 515, 'centred on 0, right size, no pattern', { s: 35, c: vert }) + bas('green: about 95 % of the points', 32, 568); }

{ const X = (v) => 90 + (Math.log10(v / 10) / Math.log10(100)) * 620, [a, b] = D.bornes, m = (v, nom, c, y) => Pt(X(v), 290, c, 15) + T(X(v), y, nom, { s: 32, c });
  S['21-khi-deux'] = titre('add up the 144 squares') + Bx(X(a), 250, X(b) - X(a), 80, menthe, vert, 8) + Lg(90, 290, 710, 290, gris, 4) + m(22.9, '22.9', rouge, 235) + m(151.9, '151.9', vert, 235) + m(402.8, '402.8', rouge, 235) + T(X(22.9), 385, 'Q × 10', { c: rouge }) + T(X(151.9), 385, 'true Q', { c: vert }) + T(X(402.8), 385, 'Q ÷ 10', { c: rouge }) + T(400, 145, 'expected: 144, one per reading', { s: 34 }) + T(400, 475, '95 % of healthy days: 113 to 179', { s: 35, c: vert }) + bas('too small: too careful; too big: too sure', 34, 550); }

{ const pts = [[0.1, -123], [0.5, -73.8], [1, -64.9], [2, -71.3], [10, -138.7]], R = repere(-1, 1, -145, -55, { x: 110, y: 110, l: 610, h: 320 });
  S['22-vraisemblance'] = titre('turn the knob Q until ln ℒ is highest', 36) + R.axes + Ch(D.courbe_vraisemblance.map(([a, l]) => R.p(Math.log10(a), l)), violet, 6) + pts.map(([a, l]) => Pt(...R.p(Math.log10(a), l), violet, 13)).join('') + pts.filter(([a]) => a !== 0.5 && a !== 2).map(([a]) => T(R.X(Math.log10(a)), 470, a === 1 ? '× 1' : a < 1 ? '÷ 10' : '× 10', { s: 32 })).join('') + gy({ X: () => R.X(-1), Y: R.Y }, [-120, -80], (v) => n1(v, 0)) + T(R.X(0), R.Y(-105), 'best: the true Q', { c: vert }) + bas('one day of readings, no need for the truth', 34, 550); }

{ const f = (k) => D.fautes.find((q) => q.cas === k), L = [['thermometer: +0.5 °C', f('thermometre'), '95 %'], ['exchange: 150, not 200 W/K', f('echange150'), '68.5 %']];
  S['23-angle-mort'] = titre('one day: happy check, wrong wall') + L.map(([q, v, k], i) => { const y = 150 + i * 190; return T(60, y - 18, q, { ...G, s: 34 }) + Bx(60, y, v.khi2 * 5.6, 50, menthe, vert, 4) + T(60 + v.khi2 * 5.6 + 14, y + 37, k, { ...G, s: 32, c: vert }) + Bx(60, y + 60, v.couv[1] * 5.6, 50, peche, rouge, 4) + T(60 + v.couv[1] * 5.6 + 14, y + 97, `${Math.round(v.couv[1])} %`, { ...G, s: 32, c: rouge }); }).join('')
    + T(60, 500, 'green: days that pass the sum of squares', { ...G, c: vert, s: 32 }) + T(60, 550, 'red: true wall inside the 95 % band', { ...G, c: rouge, s: 32 }); }

{ const L = [['model alone', D.modele_seul.erreur[1], gris, clair], ['formula + line', D.simple.droite_mur.erreur, bleu, ciel], ['wall fed by the air', D.mene.mur.erreur, bleu, ciel], ['Kalman filter', D.filtre.erreur[1], violet, lilas]];
  S['24-duel'] = titre('typical error on the wall') + L.map(([q, v, c, f], i) => { const y = 115 + i * 92, w = (v / 1.36) * 290; return T(50, y + 44, q, { ...G, s: 33, c }) + Bx(355, y, w, 62, f, c, 6) + T(355 + w + 12, y + 43, `${n1(v, 2)} °C`, { ...G, s: 32, c }); }).join('') + bas('over 2,000 days, without the first hour', 32, 545, { c: gris }); }

{ const R = repere(0, 3, 16, 21, { x: 80, y: 100, l: 660, h: 350 }), k = (y) => y.slice(0, 18);
  S['25-lissage'] = titre('the wall during the first three hours') + bande(R, k(J.x_mur), J.u_mur, '#dfd0ec') + bande(R, k(J.l_mur), J.ul_mur, '#f3bfa6') + R.axes + courbe(R, k(J.x_mur), violet, 6) + courbe(R, k(J.l_mur), rouge, 6) + courbe(R, k(J.mur), vert, 5, '10 9') + gy(R, [16, 18, 20]) + T(740, 488, '3 h', { ...E, s: 28, c: gris }) + T(R.X(0.75), R.Y(20.4), 'dashed: true wall', { ...G, c: vert, s: 32 }) + T(R.X(0.3), R.Y(17.1), 'filter: past only', { ...G, c: violet, s: 32 }) + T(R.X(0.3), R.Y(16.4), 'smoother: whole day', { ...G, c: rouge, s: 32 }) + bas('later readings correct the beginning', 34, 555); }

{ const f = (k) => D.fautes.find((q) => q.cas === k), L = [['right model', f('juste')], ['150, not 200 W/K', f('echange150')]];
  S['26-couverture'] = titre('does the 95 % band hold the wall?') + L.map(([q, v], i) => { const y = 140 + i * 180, w = (p) => Math.max(4, p * 3.1); return T(50, y + 60, q, { ...G, s: 32 }) + Bx(355, y, w(v.couv[1]), 44, lilas, violet, 4) + Bx(355, y + 52, w(v.couv_lisse_mur), 44, peche, rouge, 4) + T(355 + w(v.couv[1]) + 12, y + 34, `${Math.round(v.couv[1])} %`, { ...G, s: 30, c: violet }) + T(355 + w(v.couv_lisse_mur) + 12, y + 86, v.couv_lisse_mur < 1 ? '0.3 %' : `${Math.round(v.couv_lisse_mur)} %`, { ...G, s: 30, c: rouge }); }).join('') + T(230, 530, 'top: filter', { c: violet, s: 33 }) + T(560, 530, 'bottom: smoother', { c: rouge, s: 33 }); }

S['27-reponse'] = titre('the wall, from the air alone?') + boite(150, 90, 500, 84, 'yes: ± 0.27 °C, at 95 %', vert, menthe, 38) + T(400, 222, 'after about four hours, in our made-up room', { s: 32 }) + [['the air reacts to the wall', 290], ['heating and outside are known', 345], ['the exchange, 200 W/K, is right', 400], ['the thermometer is not shifted', 455]].map(([q, y]) => coche(95, y - 10) + T(135, y, q, { ...G, s: 34 })).join('') + bas('one condition fails: sure, but wrong', 36, 545, { c: rouge });

export default S;
