// Schémas de la leçon « Solveur physique contre modèle neuronal ». Toutes les valeurs viennent des références Python et du relevé des essais.
import { readFileSync } from 'node:fs';
import { T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, croix, coche, encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas } from './outils.mjs';

const ref = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/projet-physique-contre-neuronal.json', import.meta.url), 'utf8'));
const { methodes: M, courbes: K, juge: J } = ref;
const titre = (t) => T(400, 52, t, { s: 36 }), pied = (t, c = encre) => T(400, 580, t, { s: 32, c });
const grad = (l, a = 'middle') => `<text font-size="30" font-weight="600" fill="${encre}" text-anchor="${a}">${l.map(([x, y, t]) => `<tspan x="${x.toFixed(1)}" y="${y.toFixed(1)}">${t}</tspan>`).join('')}</text>`;
const ferme = (c) => [...c, c[0]];
const tireCible = (R, x0, x1, y, t, a = 'end', xt = x1) => Lg(R.X(x0), R.Y(y), R.X(x1), R.Y(y), gris, 4, '12 12') + T(R.X(xt), R.Y(y) + 36, t, { c: gris, s: 30, a });
const med = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
/** Barres horizontales : [libellé, valeur, couleur, texte]. */
const barres = (l, max, y0 = 105, pas = 105) => l.map(([n, v, c, t], i) => T(50, y0 + i * pas + 26, n, { a: 'start', s: 32, c }) + Bx(50, y0 + i * pas + 38, Math.max(8, (v / max) * 540), 36, c, 'none', 4) + T(62 + Math.max(8, (v / max) * 540), y0 + i * pas + 67, t, { a: 'start', s: 32, c })).join('');
const journee = (y0, y1, z) => { const R = repere(0, 24, y0, y1, z); return [R, (c, col, e = 7, d = '') => Ch(ferme(c).map((v, h) => R.p(h, v)), col, e, d)]; };
const F = {};

F['01-mur'] = () => titre('a hot day, a wall full of wax') + Bx(330, 110, 140, 380, peche, gris, 4)
  + [[360, 160], [430, 200], [380, 260], [440, 320], [365, 370], [425, 440], [400, 130], [445, 260], [350, 315], [385, 465]].map(([x, y]) => Pt(x, y, '#d99a2b', 13)).join('')
  + T(160, 150, 'outdoors', { c: rouge }) + T(160, 200, 'hot by day,', { s: 30 }) + T(160, 240, 'cool at night', { s: 30 }) + Fl(60, 320, 310, 320, rouge, 10)
  + T(640, 150, 'room', { c: bleu }) + T(640, 200, '24 °C', { s: 30 }) + Fl(490, 320, 600, 320, rouge, 6) + T(640, 420, 'how warm is', { s: 32 }) + T(640, 462, 'this face?', { s: 32 }) + Lg(470, 110, 470, 490, bleu, 9)
  + T(400, 530, '12 cm', { s: 30 }) + pied('10,000 days to try');

F['02-cire'] = () => {
  const R = repere(20, 32, 20, 42, { x: 110, y: 100, l: 620, h: 370 }), f = (t) => t + 5 * (1 + Math.tanh(t - 26));
  return titre('melting stores heat') + R.axes + Ch(suite(20, 32, 60, (t) => R.p(t, t)), gris, 5, '14 12') + Ch(suite(20, 32, 120, (t) => R.p(t, f(t))), '#b9770e', 9)
    + T(R.X(23.4), R.Y(33), 'with wax', { c: '#8a5600', s: 34 }) + T(R.X(30), R.Y(26.5), 'without', { c: gris, s: 32 }) + grad([20, 23, 26, 29, 32].map((v) => [R.X(v), 508, v])) + grad([20, 30, 40].map((v) => [95, R.Y(v) + 10, v]), 'end')
    + T(420, 556, 'temperature (°C); up: heat stored', { s: 30, g: 600 });
};

F['03-courbes'] = () => {
  const [R, tr] = journee(16, 40, { x: 100, y: 95, l: 640, h: 385 });
  return titre('24 numbers in, 24 numbers out') + R.axes + tr(K.dehors, rouge, 6, '16 12') + tr(K.vrai, bleu, 8) + T(R.X(9.2), R.Y(33.5), 'outdoors', { c: rouge, a: 'start', s: 32 }) + T(R.X(7.3), R.Y(28.6), 'room-side face', { c: bleu, a: 'start', s: 32 })
    + grad([0, 6, 12, 18, 24].map((v) => [R.X(v), 518, v])) + grad([20, 30, 40].map((v) => [85, R.Y(v) + 10, v]), 'end') + pied('hour of the day; temperature in °C');
};

F['04-erreur'] = () => {
  const [R, tr] = journee(24, 29, { x: 100, y: 95, l: 640, h: 340 }), c = K['solveur 1'], e = c.map((v, h) => Math.abs(v - K.vrai[h])), h = e.indexOf(Math.max(...e));
  return titre('one day, one number: the worst gap') + R.axes + tr(K.vrai, encre, 6) + tr(c, bleu, 6, '14 12') + Lg(R.X(h), R.Y(c[h]), R.X(h), R.Y(K.vrai[h]), rouge, 12)
    + T(R.X(h) + 20, R.Y(28.35), `E = ${e[h].toFixed(2)} °C`, { c: rouge, a: 'start' }) + T(R.X(13.2), R.Y(27.2), 'coarse method', { c: bleu, s: 30, a: 'start' }) + grad([0, 6, 12, 18, 24].map((v) => [R.X(v), 473, v])) + grad([24, 26, 28].map((v) => [85, R.Y(v) + 10, v]), 'end')
    + T(400, 530, 'a method passes if E ≤ 0.1 °C', { c: vert, s: 34 }) + T(400, 578, 'on at least 95 days out of 100', { c: vert, s: 34 });
};

F['05-lots'] = () => titre('three sets of days, never mixed')
  + [[40, 'learn: 800', vert, menthe], [290, 'choose: 200', violet, lilas], [540, 'judge: 1,000', rouge, peche]].map(([x, a, c, f]) => boite(x, 115, 220, 120, a, c, f, 32)).join('')
  + Fl(262, 175, 288, 175) + Fl(512, 175, 538, 175) + T(400, 320, 'to choose, aim for 0.08 °C', { c: violet }) + T(400, 372, '(one fifth of margin)', { c: violet, s: 32 })
  + T(400, 460, 'hidden until the end:', { s: 32 }) + boite(130, 485, 250, 70, 'heatwave', rouge, '#fff', 32) + boite(420, 485, 250, 70, 'storm', rouge, '#fff', 32);

F['06-facture'] = () => titre('the full bill') + boite(50, 105, 200, 90, 'data', vert, menthe) + T(280, 162, '+', { s: 44 }) + boite(310, 105, 200, 90, 'all tries', violet, lilas) + T(540, 162, '=', { s: 44 }) + T(575, 162, 'preparation', { a: 'start', s: 32 })
  + T(400, 268, 'then, for each day:', { s: 32 }) + suite(0, 6, 6, (i) => Bx(90 + i * 90, 295, 70, 60, ciel, bleu, 8)).join('') + T(400, 410, 'one call, one call, one call …', { c: bleu, s: 32 })
  + Bx(60, 450, 680, 100, '#fff', encre) + T(400, 512, 'total = preparation + n × call', { s: 36 });

F['07-nouveau'] = () => titre('what changes in this duel')
  + ['every try is counted', 'the solver is tuned too', 'the target is set first', 'a cost curve, not one point', 'two hard tests chosen in advance'].map((t, i) => coche(80, 122 + i * 82) + T(125, 133 + i * 82, t, { a: 'start', s: 34 })).join('')
  + Bx(60, 502, 680, 74, peche, rouge) + T(400, 550, 'the network can win: we said how', { c: rouge, s: 34 });

F['08-cases'] = () => {
  const x = (i) => 130 + i * 67.5, R = (t) => 440 - (t - 24) * 42, t = [30.2, 28.9, 27.8, 26.9, 26.3, 25.9, 25.6, 25.3, 25.1];
  return titre('8 cells, 9 temperatures') + Bx(130, 130, 540, 330, '#fbf6ee', gris, 4) + suite(1, 7, 6, (i) => Lg(x(i), 130, x(i), 460, clair, 4)).join('') + Ch(t.map((v, i) => [x(i), R(v)]), bleu, 6) + t.map((v, i) => Pt(x(i), R(v), bleu, 12)).join('')
    + T(68, 300, 'out', { c: rouge, s: 32 }) + T(735, 300, 'room', { c: bleu, s: 32 }) + T(400, 505, '12 cm of wall', { s: 32 }) + pied('48 steps a day: one every half hour');
};

F['09-tours'] = () => titre('correct once, or twice?') + barres([['one round', 1.11, rouge, '1.1 °C'], ['two rounds', 0.07, vert, '0.07 °C']], 1.3, 130, 130)
  + T(400, 440, '8 cells, 48 steps, 200 days', { s: 32 }) + T(400, 490, 'error met by 95% of the days', { s: 32 }) + pied('the wax changes while the step runs', rouge);

F['10-demarrage'] = () => titre('repeat the day until it settles') + barres([['1 day', 3.34, rouge, '3.3 °C'], ['2 days', 0.12, bleu, '0.12 °C'], ['3 days', 0.07, vert, '0.07 °C'], ['4 days', 0.07, vert, '0.07 °C']], 3.9, 95, 108) + pied('error met by 95% of the days');

F['11-verite'] = () => titre('who checks the reference?') + boite(60, 105, 310, 110, 'our fine solver', bleu, ciel, 32) + boite(430, 105, 310, 110, 'another program', vert, menthe, 32)
  + T(215, 260, '48 cells', { s: 32 }) + T(215, 302, '720 steps a day', { s: 32 }) + T(585, 260, '240 cells', { s: 32 }) + T(585, 302, 'steps set by SciPy', { s: 32 }) + Fl(215, 330, 330, 405, bleu) + Fl(585, 330, 470, 405, vert)
  + Bx(150, 415, 500, 110, '#fff', encre) + T(400, 482, 'gap: 0.001 °C at most', { s: 36 }) + pied('on four days of the choosing set');

const nuage = (R, nom, c, k = 11) => M[nom].essais.map(([o, e]) => Pt(...R.p(o, e), c, k)).join('');
const axesCout = (R, xs, ys, y = 520, xt = 98) => R.grille + R.axes + grad(xs.map(([v, t]) => [R.X(v), y, t])) + grad(ys.map((v) => [xt, R.Y(v) + 10, v]), 'end');
F['12-solveurs'] = () => {
  const R = repereLog(1e3, 1e6, 0.01, 1, { z: { x: 115, y: 95, l: 620, h: 385 } });
  return titre('twelve ways to run the solver') + axesCout(R, [[1e3, '1,000'], [1e4, '10,000'], [1e5, '100,000']], [0.01, 0.1, 1]) + tireCible(R, 1e3, 1e6, 0.08, '0.08 °C', 'start', 1.15e3) + nuage(R, 'solveur', bleu)
    + `<circle cx="${R.X(99936).toFixed(1)}" cy="${R.Y(0.074).toFixed(1)}" r="22" fill="none" stroke="${rouge}" stroke-width="6"/>` + T(R.X(1.35e5), R.Y(0.1), 'chosen', { c: rouge, a: 'start', s: 32 }) + pied('operations per day; up: error in °C');
};

F['13-simples'] = () => titre('the simple rivals') + barres([['linear regression', M.lineaire.meilleure, gris, '1.8 °C'], ['kernel, 50 known days', 1.29, vert, '1.3 °C'], ['kernel, 400 known days', M.noyau.meilleure, vert, '0.58 °C'], ['target', 0.1, rouge, '0.1 °C']], 2.2, 95, 112) + pied('error met by 95% of the choosing days');

F['14-reduit'] = () => titre('nine temperatures, four shapes') + suite(0, 8, 8, (i) => Bx(75 + i * 34, 130, 26, 180, ciel, bleu, 5)).join('') + T(225, 360, '9 numbers', { c: bleu }) + Fl(400, 220, 480, 220)
  + suite(0, 3, 3, (i) => Bx(520 + i * 50, 130, 34, 180, menthe, vert, 5)).join('') + T(612, 360, '4 numbers', { c: vert }) + T(400, 450, '4 shapes: 0.05 °C', { c: vert }) + T(400, 500, '3 shapes: 0.3 °C', { c: vert }) + pied('the equations are kept');

F['15-liens'] = () => {
  const n = 9, a = 28, g = (x, y, m, plein, c, f) => suite(0, m - 1, m - 1, (i) => suite(0, m - 1, m - 1, (j) => Bx(x + j * a, y + i * a, a - 4, a - 4, plein || Math.abs(i - j) < 2 ? c : f, 'none', 3)).join('')).join('');
  return titre('fewer unknowns, more links') + g(90, 110, n, false, bleu, '#eef3fa') + g(520, 180, 4, true, vert, menthe) + T(215, 415, 'solver, 8 cells', { c: bleu, s: 32 }) + T(215, 465, '694', { c: bleu, s: 44 }) + T(580, 415, 'reduced, 4 shapes', { c: vert, s: 32 }) + T(580, 465, '1,315', { c: vert, s: 44 })
    + T(400, 520, 'operations for one step', { s: 32 }) + pied('coloured square: two unknowns linked');
};

F['16-pinn'] = () => {
  const l = J.pinn_jour, R = repereLog(0.01, 100, 0.1, 1, { ly: false, z: { x: 70, y: 100, l: 660, h: 310 } });
  return titre('a PINN trained for one single day') + R.grille + Lg(70, 410, 730, 410, gris, 4) + Lg(R.X(0.1), 100, R.X(0.1), 410, gris, 4, '12 12') + T(R.X(0.1) - 12, 135, 'target', { a: 'end', c: gris, s: 30 })
    + l.map(([, [m, q, p]], i) => { const y = 160 + i * 52; return Lg(R.X(m), y, R.X(p), y, rouge, 5) + Pt(R.X(m), y, rouge, 11) + Pt(R.X(q), y, encre, 11) + Lg(R.X(p), y - 12, R.X(p), y + 12, rouge, 5); }).join('')
    + grad([[R.X(0.01), 448, '0.01'], [R.X(0.1), 448, '0.1'], [R.X(1), 448, '1'], [R.X(10), 448, '10'], [R.X(100), 448, '100']]) + T(400, 492, 'error in °C, five series of 40 days', { s: 30 }) + T(400, 538, 'red dot: median; black: 95% of the days', { s: 30 }) + T(400, 584, 'bar end: worst day', { s: 30 });
};

F['17-famille'] = () => titre('one network for all days') + boite(30, 110, 262, 70, 'depth, hour', encre, '#fff', 30) + boite(30, 200, 262, 70, 'day: 4 numbers', encre, '#fff', 30) + Fl(300, 190, 375, 190) + boite(385, 130, 160, 120, 'network', rouge, peche, 32) + Fl(555, 190, 625, 190) + T(690, 202, '°C', { s: 40 })
  + T(400, 335, 'no simulation needed to train it', { c: vert, s: 32 }) + T(400, 405, `best of 12 tries: ${Math.min(...M.pinn_famille.essais.map((e) => e[1])).toFixed(1)} °C`, { c: rouge, s: 36 }) + T(400, 455, 'linear regression: 1.8 °C', { c: gris, s: 32 }) + T(400, 505, 'target: 0.1 °C', { s: 32 }) + pied('error met by 95% of the choosing days');

F['18-fno'] = () => {
  const R = repereLog(1e3, 1e5, 0.01, 10, { z: { x: 115, y: 95, l: 620, h: 385 } });
  return titre('twelve FNOs') + axesCout(R, [[1e3, '1,000'], [1e4, '10,000'], [1e5, '100,000']], [0.01, 0.1, 1, 10]) + tireCible(R, 1e3, 1e5, 0.08, '0.08 °C', 'start', 1.1e3) + nuage(R, 'fno', violet) + T(R.X(1.3e4), R.Y(2.2), 'one layer', { c: violet, s: 32 }) + T(R.X(4.6e4), R.Y(0.28), 'two or three', { c: violet, s: 32 }) + pied('operations per call; up: error in °C');
};

F['19-essai'] = () => titre('which one would you pay for?') + boite(50, 110, 330, 90, 'target 0.2 °C', encre, '#fff') + boite(420, 110, 330, 90, 'a million days', encre, '#fff')
  + boite(50, 260, 330, 110, 'solver', bleu, ciel, 40) + boite(420, 260, 330, 110, 'FNO', violet, lilas, 40) + T(215, 420, '37,440 per day', { c: bleu, s: 32 }) + T(585, 420, '28,515 per day', { c: violet, s: 32 }) + T(400, 500, 'and the preparation?', { c: rouge, s: 38 }) + pied('guess first, then try');

F['20-front'] = () => {
  const R = repereLog(1e3, 1e6, 0.01, 10, { z: { x: 115, y: 95, l: 620, h: 385 } });
  return titre('error against cost of one call') + axesCout(R, [[1e3, '1,000'], [1e4, '10,000'], [1e5, '100,000']], [0.01, 0.1, 1, 10]) + nuage(R, 'lineaire', gris, 9) + nuage(R, 'noyau', '#b9770e', 9) + nuage(R, 'pinn_famille', rouge, 9) + nuage(R, 'reduit', vert, 9) + nuage(R, 'fno', violet, 10) + nuage(R, 'solveur', bleu, 10)
    + T(R.X(1.9e3), R.Y(5.6), 'linear', { c: gris, s: 30 }) + T(R.X(4.4e3), R.Y(2.0), 'kernel', { c: '#8a5600', s: 30 }) + T(R.X(1.15e5), R.Y(2.6), 'PINN', { c: rouge, s: 30, a: 'start' }) + T(R.X(3.6e5), R.Y(0.6), 'reduced', { c: vert, s: 30 }) + T(R.X(2.6e4), R.Y(0.055), 'FNO', { c: violet, s: 32 }) + T(R.X(9e4), R.Y(0.018), 'solver', { c: bleu, s: 32, a: 'end' }) + pied('operations per call; up: error in °C');
};

F['21-seuil'] = () => titre('a cheaper call is not enough') + Lg(90, 490, 740, 490, gris, 4) + Lg(90, 100, 90, 490, gris, 4) + Lg(90, 485, 720, 120, bleu, 8) + Lg(90, 330, 720, 170, violet, 8) + Lg(565, 215, 565, 490, encre, 4, '12 12') + Pt(565, 210, encre, 12)
  + T(300, 445, 'solver', { c: bleu, a: 'start' }) + T(130, 285, 'FNO', { c: violet, a: 'start' }) + T(100, 360, 'preparation', { c: violet, a: 'start', s: 28 }) + T(565, 530, 'n*', { s: 36 }) + pied('number of days; up: total cost');

F['22-programme'] = () => titre('same method, three programs') + barres([['Python, one day at a time', 40, rouge, '30 to 50 ms'], ['Python, 1,000 days together', 0.09, bleu, '0.07 to 0.11 ms'], ['C++, one day at a time', 0.075, vert, '0.06 to 0.09 ms']], 50, 105, 130) + T(400, 520, 'time per day', { s: 32 }) + pied('same cells, same steps');

F['23-budget'] = () => titre('same budget: who is closest?') + [['10,500', 'exp 3 96 2', 'fno 4 2 200'], ['40,000', 'exp 5 264 2', 'fno 8 3 800']].map(([b, s, f], i) => {
  const y = 105 + i * 225, a = J[`sol ${s}`].juge[0][1], v = J[f].juge.map((e) => e[1]), X = (e) => 60 + e * 1500;
  return T(60, y + 28, `about ${b} operations`, { a: 'start', s: 32 }) + Lg(60, y + 80, 700, y + 80, clair, 4) + Lg(60, y + 140, 700, y + 140, clair, 4) + Pt(X(a), y + 80, bleu, 13) + v.map((e) => Pt(X(e), y + 140, violet, 11)).join('') + T(X(a) + 28, y + 64, `solver ${a.toFixed(2)}`, { a: 'start', s: 30, c: bleu }) + T(X(Math.max(...v)) + 28, y + 126, 'FNO', { a: 'start', s: 30, c: violet });
}).join('') + T(400, 530, '0 on the left; error in °C, 95% of the days', { s: 30 }) + pied('five FNOs, one solver');

F['24-publications'] = () => titre('what a review of 76 papers found') + suite(0, 75, 75, (i) => { const c = i % 19, l = Math.floor(i / 19); return Bx(68 + c * 35.5, 110 + l * 50, 27, 38, i < 60 ? rouge : menthe, i < 60 ? 'none' : vert, 4); }).join('')
  + T(400, 365, '60 compared with a weak rival', { c: rouge, s: 36 }) + T(400, 440, '10 were tried again with a better one:', { s: 32 }) + T(400, 490, 'it beat the network 7 times', { c: bleu, s: 36 }) + pied('McGreivy and Hakim, 2024');

F['25-epreuves'] = () => {
  const [R, tr] = journee(10, 50, { x: 90, y: 100, l: 650, h: 380 }), o = K.dehors.map((v, h) => v - 10 * Math.max(0, 1 - Math.max(0, h - 17) / 8) * (h >= 17));
  return titre('two tests, chosen in advance') + R.axes + tr(K.canicule[0], rouge, 7) + tr(K.dehors, gris, 5, '14 12') + Ch([R.p(0, K.dehors[0] - 1.25), ...suite(1, 16, 15, (h) => R.p(h, K.dehors[h])), R.p(16.98, K.dehors[17]), R.p(17, K.dehors[17] - 10), ...suite(18, 23, 5, (h) => R.p(h, o[h])), R.p(24, K.dehors[0] - 1.25)], bleu, 7)
    + T(R.X(6.2), R.Y(45), 'heatwave', { c: rouge, a: 'start' }) + T(R.X(17.6), R.Y(12.5), 'storm', { c: bleu, a: 'start' }) + T(R.X(8), R.Y(12.3), 'an ordinary day', { c: gris, s: 30, a: 'middle' }) + grad([0, 6, 12, 18, 24].map((v) => [R.X(v), 518, v])) + grad([10, 30, 50].map((v) => [78, R.Y(v) + 10, v]), 'end') + pied('outdoor temperature (°C), by hour');
};

F['26-canicule'] = () => {
  const [R, tr] = journee(25, 34, { x: 90, y: 100, l: 650, h: 380 });
  return titre('heatwave: a plausible wrong curve') + R.axes + tr(K.canicule[1], encre, 7) + tr(K.canicule[2], violet, 7) + tr(K.canicule[3], bleu, 5, '4 18') + T(R.X(11.3), R.Y(32.9), 'reference, and solver on it', { a: 'start', s: 30, c: encre }) + T(R.X(9), R.Y(29.3), 'FNO', { a: 'end', c: violet })
    + grad([0, 6, 12, 18, 24].map((v) => [R.X(v), 518, v])) + grad([26, 30, 34].map((v) => [78, R.Y(v) + 10, v]), 'end') + pied('room-side face (°C), by hour');
};

F['27-orage'] = () => titre('storm: who sees the drop?') + barres([['solver, 48 readings a day', 0.30, bleu, '0.30 °C'], ['solver, 192 readings a day', 0.07, bleu, '0.07 °C'], ['solver, 24 readings a day', J['sol24 imp 8 192 3'].orage[0][1], bleu, `${J['sol24 imp 8 192 3'].orage[0][1].toFixed(2)} °C`], ['FNO, 24 readings a day', med(J['fno 8 2 800'].orage.map((e) => e[1])), violet, `${med(J['fno 8 2 800'].orage.map((e) => e[1])).toFixed(1)} °C`]], 2.8, 95, 112) + pied('error met by 95% of the storm days');

F['28-reponse'] = () => titre('at 0.1 °C, for this wall') + boite(60, 105, 680, 100, '10,000 days: reduced model', vert, menthe, 40) + coche(105, 262) + T(145, 273, 'reduced model: 2.5 billion operations', { a: 'start', s: 32, c: vert }) + coche(105, 332) + T(145, 343, 'solver: 5.5 billion, 1.2 with 12 tries', { a: 'start', s: 32, c: bleu })
  + croix(105, 402) + T(145, 413, 'FNO: just missed; PINN, kernel: by far', { a: 'start', s: 32 }) + Bx(60, 460, 680, 84, ciel, bleu) + T(400, 514, 'after 44,000 days: the solver', { c: bleu, s: 36 }) + T(400, 584, 'at 0.2 °C: FNO after 5 to 130 million days', { s: 30, c: violet });

export default Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f()]));
