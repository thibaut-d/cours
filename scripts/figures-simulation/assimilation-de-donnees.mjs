import fs from 'node:fs';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, halo } from './outils.mjs';
import { avance, essai, normales, verite } from '../../src/lib/simulateurs/lecons/assimilation-de-donnees.ts';

// Couleurs : vérité en noir, mesures en vert, modèle seul ou ébauche en orange, analyse ou ensemble en bleu, B et variationnel en violet.
const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/assimilation-de-donnees.json', import.meta.url), 'utf8'));
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const orange = '#c25a00', tirets = '14 12';
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 32) => T(400, 582, t, { c, s });
const rond = (x, y, c, k = 11) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k}" fill="#fff" stroke="${c}" stroke-width="5"/>`;
const lance = (u, n) => { const l = [u]; for (let i = 0; i < n; i++) l.push(avance(l[i])); return l; };
/** Barres horizontales : [nom, valeur, texte, couleur, fond]. */
const barres = (l, max, { y = 110, pas = 78, x = 330, large = 330, h = 48 } = {}) =>
  l.map(([nom, v, t, c, f], i) => T(x - 18, y + i * pas + 35, nom, { ...E, s: 30, c }) + Bx(x, y + i * pas, Math.max(5, (large * v) / max), h, f, c, 6) + T(x + (large * v) / max + 16, y + i * pas + 35, t, { ...S, s: 30, c })).join('');

const { v: vrai, mesures } = verite(1);

{ // le modèle seul s’écarte ; les mesures ne donnent que x, à des instants isolés
  const R = repere(0, 6, -21, 21, { x: 60, y: 110, l: 690, h: 370 });
  const seul = lance([vrai[0][0] + 1, vrai[0][1], vrai[0][2]], 600);
  const courbe = (l, c, e, d) => Ch(l.filter((_, i) => i % 4 === 0).map((u, i) => R.p(i * 0.04, u[0])), c, e, d);
  A['01-deux-avis'] = titre('two imperfect opinions') + R.axes + courbe(vrai.slice(0, 601), encre, 6) + courbe(seul, orange, 6, tirets) + mesures.slice(0, 61).filter((_, k) => k % 2 === 0).map((m, k) => Pt(...R.p(k * 0.2, m), vert, 9)).join('') +
    T(40, 98, 'x', { ...S, s: 32 }) + T(R.X(6), 520, 'time 6', { ...E, s: 28 }) + T(R.X(0), 520, '0', { s: 28 }) + T(70, 575, 'truth', { ...S, s: 30 }) + T(220, 575, 'model alone', { ...S, c: orange, s: 30 }) + T(470, 575, 'measurements of x', { ...S, c: vert, s: 30 });
}
A['02-cycle'] = titre('forecast, correct, start again') + boite(60, 210, 280, 130, 'model', orange, peche, 38) + boite(460, 210, 280, 130, 'correction', bleu, ciel, 38) +
  Fl(345, 245, 455, 245, orange) + Fl(455, 310, 345, 310, bleu) + T(400, 172, 'background', { c: orange, s: 34 }) + T(400, 392, 'analysis', { c: bleu, s: 34 }) + Fl(600, 138, 600, 205, vert, 8) + T(600, 118, 'measurements', { c: vert, s: 32 }) + bas('the analysis is the next start');
A['03-taille'] = titre('one state, and its covariance') + Bx(330, 100, 420, 420, lilas, violet, 6) + T(540, 300, '8 million TB', { c: violet, s: 40 }) + T(540, 350, 'n × n numbers', { c: violet, s: 32 }) + Bx(178, 100, 8, 420, bleu, 'none', 2) + T(160, 300, '8 GB', { ...E, c: bleu, s: 40 }) + T(160, 350, 'n numbers', { ...E, c: bleu, s: 30 }) + bas('n = 1 billion; not to scale');
A['04-lancers'] = titre('moving the doubt by one step') + T(60, 150, 'exact: one model run per number', { ...S, c: rouge }) + suite(0, 21, 21, (i) => Fl(70 + 32 * i, 180, 70 + 32 * i, 260, rouge, 4)).join('') + T(760, 310, '… 1 billion model runs', { ...E, c: rouge }) +
  T(60, 410, 'ensemble: one model run per member', { ...S, c: bleu }) + suite(0, 4, 4, (i) => Fl(70 + 32 * i, 440, 70 + 32 * i, 520, bleu, 4)).join('') + T(260, 495, '… 50 model runs', { ...S, c: bleu }) + bas('a model run = the whole model, once', gris);
{
  const R = repere(-1, 60, 0, 2.1, { x: 70, y: 110, l: 680, h: 380 });
  A['05-etendre'] = titre('one reading, many corrections') + R.axes + suite(0, 59, 59, (d) => Lg(R.X(d), R.Y(0), R.X(d), R.Y(1.6 * Math.exp(-Math.abs(d - 20) / 8)), violet, 6)).join('') + Pt(...R.p(20, 2), vert, 14) + T(R.X(20) + 26, R.Y(2) + 12, 'reading: +2 °C', { ...S, c: vert }) +
    T(R.X(21) + 10, R.Y(1.6) + 6, '+1.6', { ...S, c: violet, s: 30 }) + T(R.X(29), R.Y(0.59) - 10, '+0.6', { ...S, c: violet, s: 30 }) + T(400, 530, '60 stations in a line', { s: 30 }) + bas('8 stations away: still +0.6', gris, 30);
}
{ // dix membres
  const g = normales(12), R = repere(0, 3, -24, 24, { x: 60, y: 110, l: 690, h: 390 });
  const X = Array.from({ length: 10 }, () => lance([vrai[600][0] + g(), vrai[600][1] + g(), vrai[600][2] + g()], 300));
  A['06-membres'] = titre('ten members, ten possible states') + R.axes + X.map((l) => Ch(l.filter((_, i) => i % 3 === 0).map((u, i) => R.p(i * 0.03, u[0])), bleu, 3)).join('') + T(40, 98, 'x', { ...S, s: 32 }) + T(R.X(0), 540, '0', { s: 28 }) + T(R.X(3), 540, 'time 3', { ...E, s: 28 }) + halo(T(R.X(0.5), 145, 'grouped: sure', { c: bleu, s: 32 })) + halo(T(R.X(2.35), 145, 'spread: unsure', { c: bleu, s: 32 })) + bas('the same model, ten starts', gris);
}
const cinq = [[1, 2], [2, 1], [3, 4], [4, 5], [5, 8]];
const R5 = () => repere(0, 6.4, -1.5, 9.5, { x: 90, y: 95, l: 640, h: 400 });
{
  const R = R5();
  A['07-covariance'] = titre('five members instead of a matrix') + R.axes + cinq.map(([x, y]) => Lg(...R.p(3, 4), ...R.p(x, y), clair, 5)).join('') + cinq.map((q) => Pt(...R.p(...q), bleu, 14)).join('') + rond(...R.p(3, 4), encre, 14) + T(R.X(3) + 26, R.Y(4) + 36, 'mean (3, 4)', { ...S, s: 30 }) +
    T(R.X(0.3), R.Y(8.3), 'variance of x: 2.5', { ...S, c: bleu, s: 32 }) + T(R.X(0.3), R.Y(7.1), 'covariance: 4', { ...S, c: bleu, s: 32 }) + T(60, 130, 'y', { s: 32 }) + T(715, 535, 'x', { s: 32 }) + bas('x high, y high too');
}
{
  const R = R5(), tirage = [0.2, -0.9, 0.5, 1.1, -0.9], K = [2.5 / 3.5, 4 / 3.5];
  const apres = cinq.map(([x, y], i) => { const nu = 4.4 + tirage[i] - x; return [x + K[0] * nu, y + K[1] * nu]; });
  A['08-corriger'] = titre('each member moves') + R.axes + Lg(R.X(4.4), 95, R.X(4.4), 495, vert, 5, tirets) + cinq.map((q, i) => (Math.abs(apres[i][0] - q[0]) > 0.5 ? Fl(...R.p(...q), ...R.p(...apres[i]), gris, 4) : '')).join('') + cinq.map((q) => rond(...R.p(...q), orange, 12)).join('') + apres.map((q) => Pt(...R.p(...q), bleu, 12)).join('') +
    T(R.X(4.4) - 12, 470, 'x read: 4.4', { ...E, c: vert, s: 30 }) + T(R.X(0.3), R.Y(8.3), 'before: rings', { ...S, c: orange, s: 32 }) + T(R.X(0.3), R.Y(7.1), 'after: dots', { ...S, c: bleu, s: 32 }) + T(60, 130, 'y', { s: 32 }) + T(715, 535, 'x', { s: 32 }) + bas('x was read; y is corrected too');
}
A['09-perturber'] = titre('variance of x after the correction') + barres([['right value', 0.714, '0.71', encre, clair], ['noise added', 0.714, '0.71', vert, menthe], ['no noise', 0.204, '0.20', rouge, peche]], 0.8, { y: 120, pas: 82 }) +
  Bx(60, 385, 680, 130, '#f6f8fc', clair) + T(400, 435, 'Lorenz, 20 members: trials lost', { s: 32 }) + T(230, 490, 'noise: 1%', { c: vert, s: 34 }) + T(565, 490, 'no noise: 48.5%', { c: rouge, s: 34 });
{
  const e = essai(10, 0.1, 1), R = repere(0, 6, -24, 24, { x: 60, y: 110, l: 690, h: 390 });
  const l = (f, a, b, c, w, d) => Ch(suite(a, b, (b - a) / 5, (i) => R.p(i / 100, Math.max(-23.5, Math.min(23.5, f(i))))), c, w, d);
  A['10-programme'] = titre('one twin trial, ten members') + R.axes + l((i) => e.v[i][0], 0, 600, encre, 8) + l((i) => e.centre[i][0], 0, 600, bleu, 4) + T(40, 98, 'x', { ...S, s: 32 }) + T(R.X(0), 540, '0', { s: 28 }) + T(R.X(6), 540, 'time 6', { ...E, s: 28 }) + T(250, 582, 'truth', { s: 32 }) + T(500, 582, 'ensemble mean', { c: bleu, s: 32 });
}
A['11-essai'] = titre('when does the forecast lose track?') + Lg(60, 330, 740, 330, gris, 5) + suite(0, 8, 8, (i) => Pt(90 + 40 * i, 330, vert, 12)).join('') + Lg(430, 200, 430, 440, encre, 4, tirets) + Fl(440, 330, 735, 330, orange, 8) + T(235, 270, 'corrected', { c: bleu }) + T(585, 270, 'forecast', { c: orange }) + T(585, 440, '?', { c: orange, s: 90 }) + T(235, 400, 'measurements', { c: vert, s: 32 }) + bas('choose the members and the time gap');

A['12-petit'] = titre('trials that lose the truth') + barres(ref.membres.filter(([N]) => N !== 5).map(([N, , p]) => [`${N} members`, p, `${Math.round(p)}%`, p > 5 ? rouge : vert, p > 5 ? peche : menthe]), 100, { y: 105, pas: 82 }) + bas('400 trials, no inflation');
{
  const R = repere(1, 1.42, 0, 4, { x: 90, y: 100, l: 650, h: 390 }), pts = [[1, ref.membres[2][3]], ...ref.inflation.map(([g, , , t]) => [g, t])];
  A['13-inflation'] = titre('stretch the deviations a little') + R.axes + Ch(pts.map((q) => R.p(...q)), bleu, 5) + pts.map((q) => Pt(...R.p(...q), bleu, 12)).join('') + [1, 1.1, 1.2, 1.4].map((g) => T(R.X(g), 528, g, { s: 28 })).join('') + T(R.X(1.03), R.Y(3.5) + 8, '3.5: too sure', { ...S, c: rouge, s: 32 }) + T(R.X(1.09), R.Y(1.6) + 52, '1.6', { c: vert, s: 32 }) + T(R.X(1.4), R.Y(2) - 26, '2.0: too wide', { ...E, c: rouge, s: 32 }) + T(20, 88, 'typical error', { ...S, s: 28 }) + T(400, 575, 'inflation γ, with 10 members', { s: 30 });
}
const c20 = ref.imageCorrelations;
{
  const R = repere(0, 59, -0.5, 1.1, { x: 80, y: 95, l: 670, h: 400 });
  const fond = R.axes.replace(/<line[^>]*>/, '') + Lg(80, R.Y(0), 750, R.Y(0), gris, 4);
  const exacte = suite(0, 59, 59, (i) => R.p(i, Math.exp(-Math.abs(i - 10) / 8)));
  const lu = (l, c, e = 5) => Ch(l.map((y, i) => R.p(i, y)), c, e);
  const reperes = [0, 1].map((y) => T(70, R.Y(y) + 10, y, { ...E, s: 28 })).join('');
  A['14-fausses'] = titre('20 members invent links') + fond + reperes + Ch(exacte, violet, 7, tirets) + lu(c20, bleu, 6) + T(R.X(17), R.Y(0.95), 'exact correlation', { ...S, c: violet, s: 32 }) + T(R.X(17), R.Y(0.72), '20 members', { ...S, c: bleu, s: 32 }) + T(R.X(47), R.Y(0.36) - 16, 'false', { c: rouge, s: 32 }) + T(R.X(24), R.Y(-0.36) + 26, 'false', { c: rouge, s: 32 }) + bas('correlation with station 11, along the line', encre, 30);
  const W = (i) => Math.max(0, 1 - Math.abs(i - 10) / 15);
  A['15-localisation'] = titre('multiply by a weight') + fond + reperes + lu(c20, clair, 6) + Ch(suite(0, 59, 59, (i) => R.p(i, W(i))), vert, 6, tirets) + lu(c20.map((y, i) => y * W(i)), bleu, 7) + T(R.X(20), R.Y(0.85), 'weight W: 1, then 0', { ...S, c: vert, s: 32 }) + T(R.X(30), R.Y(0.36) - 12, 'before', { ...S, c: gris, s: 32 }) + T(R.X(26), R.Y(-0.42), 'after: 0 beyond 15', { ...S, c: bleu, s: 32 }) + bas('near links stay, far links go');
}
{
  const R = repere(0, 62, 0.55, 0.85, { x: 90, y: 100, l: 510, h: 390 }), c = [rouge, bleu, vert];
  A['16-portee'] = titre('how far should a reading speak?') + R.axes + ref.stations.ensembles.map(([, , , l], i) => Ch(l.map((e, k) => R.p(ref.stations.portees[k], e)), c[i], 6)).join('') + Lg(90, R.Y(0.61), 600, R.Y(0.61), violet, 4, tirets) + T(612, R.Y(0.69) + 6, '10 members', { ...S, c: rouge, s: 28 }) + T(612, R.Y(0.65) + 14, '20', { ...S, c: bleu, s: 28 }) + T(612, R.Y(0.62) + 8, '50', { ...S, c: vert, s: 28 }) + T(360, R.Y(0.61) + 38, 'exact B: 0.61', { c: violet, s: 28 }) +
    [15, 60].map((d) => T(R.X(d), 528, d, { s: 28 })).join('') + T(80, R.Y(0.78) + 10, '0.78', { ...E, s: 28 }) + T(20, 88, 'typical error (°C)', { ...S, s: 28 }) + T(380, 575, 'range D, in stations', { s: 30 });
}
{
  const R = repere(16.3, 18.1, 0, 5, { x: 70, y: 100, l: 680, h: 390 }), a = (t) => (t - 17) ** 2 / 0.18, b = (t) => (t - 17.5) ** 2 / 0.08;
  const c = (f, col, e, d) => Ch(suite(16.3, 18.1, 120, (t) => [t, f(t)]).filter(([, y]) => y < 5).map((q) => R.p(...q)), col, e, d);
  A['17-3d-var'] = titre('the cost J: two penalties') + R.axes + c(a, orange, 5, tirets) + c(b, vert, 5, tirets) + c((t) => a(t) + b(t), violet, 7) + Pt(...R.p(17.346, a(17.346) + b(17.346)), violet, 14) + T(R.X(16.36), R.Y(3.3), 'background', { ...S, c: orange, s: 30 }) + T(R.X(17.8), R.Y(0.5), 'reading', { ...S, c: vert, s: 30 }) + T(R.X(17.35), R.Y(2.4), 'sum', { c: violet, s: 32 }) +
    [17, 17.5].map((t) => T(R.X(t), 530, t.toFixed(1), { s: 28 })).join('') + bas('lowest at 17.35 °C: the analysis', violet);
}
A['18-fixe'] = titre('the doubt changes with the moment') + barres([['calm', ref.dispersionDuJour[0], '0.8', bleu, ciel], ['ordinary', ref.dispersionDuJour[1], '1.3', bleu, ciel], ['unstable', ref.dispersionDuJour[2], '2.2', bleu, ciel]], 2.6, { y: 130, pas: 82 }) + T(400, 106, 'spread of 20 members after a correction', { c: bleu, s: 28 }) + Bx(120, 400, 560, 90, lilas, violet) + T(400, 457, '3D-Var: the same B, always', { c: violet }) + bas('a fixed B cannot see the difference', encre, 32);
{ // fenêtre : ébauche, puis trajectoire ajustée
  const R = repere(0, 1.5, -16, 16, { x: 60, y: 110, l: 690, h: 370 }), o = 330, w = vrai.slice(o, o + 151);
  const ebauche = lance([w[0][0] + 2.2, w[0][1] - 1.5, w[0][2] + 1.5], 150), analyse = lance([w[0][0] + 0.15, w[0][1] - 0.1, w[0][2] - 0.2], 150);
  const max = Math.max(...[...ebauche, ...analyse].map((u) => Math.abs(u[0])), 14) + 2;
  const Q = repere(0, 1.5, -max, max, { x: 60, y: 110, l: 690, h: 370 }), c = (l, col, e, d) => Ch(l.filter((_, i) => i % 3 === 0).map((u, i) => Q.p(i * 0.03, u[0])), col, e, d);
  void R;
  A['19-4d-var'] = titre('one start for the whole window') + Q.axes + c(ebauche, orange, 5, tirets) + c(analyse, violet, 7) + suite(1, 15, 14, (k) => Pt(...Q.p(k / 10, mesures[33 + k]), vert, 10)).join('') + rond(...Q.p(0, ebauche[0][0]), orange, 13) + Pt(...Q.p(0, analyse[0][0]), violet, 14) +
    T(40, 98, 'x', { ...S, s: 32 }) + T(400, 525, 'the window', { s: 28 }) + T(70, 578, 'background', { ...S, c: orange, s: 30 }) + T(290, 578, 'adjusted path', { ...S, c: violet, s: 30 }) + T(540, 578, 'measurements', { ...S, c: vert, s: 30 });
}
A['20-adjoint'] = titre('one trip forward, one back') + [0, 1, 2, 3].map((k) => boite(60 + 185 * k, 240, 120, 80, `${['start', 't₁', 't₂', 't₃'][k]}`, bleu, ciel, 32) + (k ? Fl(60 + 185 * k - 60, 265, 60 + 185 * k - 5, 265, bleu, 6) + Fl(60 + 185 * k - 8, 300, 60 + 185 * k - 62, 300, violet, 6) + Fl(120 + 185 * k, 425, 120 + 185 * k, 330, vert, 6) : '')).join('') + T(400, 190, 'forward: the model', { c: bleu }) + T(520, 470, 'gaps to the measurements', { c: vert, s: 32 }) + T(130, 390, 'slope of J', { c: violet, s: 32 }) + T(400, 530, 'backward: the adjoint μ collects the gaps', { c: violet, s: 32 }) + bas('two trips, any number of unknowns');
{ // J le long d’une coupe : le départ varie dans une direction, le long de x et y
  const J = (s, n) => { let u = [vrai[0][0] + s, vrai[0][1] + s, vrai[0][2]], j = s * s; for (let i = 1; i <= 100 * n; i++) { u = avance(u); if (i % 10 === 0) j += (u[0] - mesures[i / 10]) ** 2 / 2; } return j; };
  const p = (n, y, c, nom) => { const l = suite(-4, 4, 320, (s) => [s, J(s, n)]), m = Math.max(...l.map((q) => q[1])), R = repere(-4, 4, 0, m, { x: 230, y, l: 530, h: 190 }); return R.axes + Ch(l.map((q) => R.p(...q)), c, 5) + T(20, y + 90, nom, { ...S, c, s: 34 }); };
  A['21-minimums'] = titre('a longer window folds the cost') + p(0.5, 95, vert, 'window 0.5') + p(3, 325, rouge, 'window 3') + bas('the cost J, when only the start moves', gris, 30);
}
{
  const l = [['3D-Var', 'fixed B', 'this instant'], ['4D-Var', 'fixed B, model', 'the window'], ['ensemble', 'N members', 'all the past']];
  A['22-comparer'] = titre('where the doubt comes from, what is used', 36) + l.map((r, i) => Bx(30, 120 + 145 * i, 740, 105, [lilas, lilas, ciel][i]) + T(130, 185 + 145 * i, r[0], { c: [violet, violet, bleu][i], s: 34 }) + T(385, 185 + 145 * i, r[1], { s: 30 }) + T(650, 185 + 145 * i, r[2], { s: 30 })).join('');
}
A['23-jumelle'] = titre('a twin experiment') + boite(40, 110, 330, 90, '1. make a truth', encre, '#f1f5fb', 32) + boite(430, 110, 330, 90, '2. blur, measure', vert, menthe, 32) + Fl(375, 155, 425, 155, encre, 6) + Fl(595, 205, 595, 275, vert, 6) + boite(430, 280, 330, 90, '3. assimilate', bleu, ciel, 32) + Fl(595, 375, 595, 440, bleu, 6) + boite(430, 445, 330, 90, '4. compare', violet, lilas, 32) + Lg(205, 205, 205, 490, encre, 7) + Lg(205, 490, 340, 490, encre, 7) + Fl(330, 490, 425, 490, encre, 7) + T(190, 350, 'hidden', { ...E, s: 32 }) + bas('the method never sees the truth');
{
  const l = [ref.membres[0], ref.membres[2], ref.membres[3]];
  A['24-dispersion'] = titre('error and spread should match') + l.map(([N, , , e, d], i) => T(200, 165 + 145 * i, `${N} members`, { ...E, s: 30 }) + Bx(225, 105 + 145 * i, (400 * e) / 18.3, 44, peche, rouge, 6) + T(240 + (400 * e) / 18.3, 138 + 145 * i, `error ${e.toFixed(1)}`, { ...S, c: rouge, s: 30 }) + Bx(225, 157 + 145 * i, (400 * d) / 18.3, 44, ciel, bleu, 6) + T(240 + (400 * d) / 18.3, 190 + 145 * i, `spread ${d.toFixed(1)}`, { ...S, c: bleu, s: 30 })).join('');
}
{
  const d = ref.duel, v = (n) => [d[n][0], d[n][0].toFixed(1)];
  A['25-duel'] = titre('typical error, 300 twin trials') + barres([['3D-Var (1)', ...v('var3'), violet, lilas], ['EKF (4)', ...v('etendu'), vert, menthe], ['4D-Var (20)', ...v('var4'), violet, lilas], ['ensemble (20)', ...v('ensemble'), bleu, ciel]], 2.5, { y: 120, pas: 100, h: 56 }) + bas('in brackets: model runs', encre, 30);
}
{
  const { duel: d, modeleFaux: { memesReglages: m } } = ref;
  const p = (nom, a, b, y) => T(200, y + 78, nom, { ...E, s: 34 }) + [[a, encre, clair], [b, rouge, peche]].map(([v, col, f], i) => Bx(225, y + i * 66, v * 125, 56, f, col, 6) + T(243 + v * 125, y + 40 + i * 66, v.toFixed(1), { ...S, c: col, s: 32 })).join('');
  A['26-modele-faux'] = titre('and if the model is wrong?') + p('4D-Var', d.var4[0], m.var4[0], 100) + p('ensemble', d.ensemble[0], m.ensemble[0], 280) + T(225, 475, 'model 28, like the truth', { ...S, s: 32 }) + T(225, 520, 'model 26, truth 28', { ...S, c: rouge, s: 32 }) + bas('typical error, same settings', gris, 30);
}
A['27-reponse'] = titre('how the weather is blended') + boite(40, 110, 330, 100, 'short forecast', orange, peche, 34) + boite(430, 110, 330, 100, 'measurements', vert, menthe, 34) + Fl(205, 215, 330, 290, orange) + Fl(595, 215, 470, 290, vert) + boite(190, 295, 420, 100, 'each weighed by its doubt', bleu, ciel, 32) + Fl(400, 400, 400, 455, bleu) + T(400, 500, 'best start for the next forecast', { c: bleu, s: 34 }) + bas('again and again, and the horizon remains', encre, 30);
export default A;
