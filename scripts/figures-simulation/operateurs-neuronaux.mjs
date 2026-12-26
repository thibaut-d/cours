// Schémas de la leçon « Opérateurs neuronaux, DeepONet et FNO ». Les vagues et le petit FNO viennent du simulateur, les relevés des références Python.
import { readFileSync } from 'node:fs';
import { T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, croix, coche, encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas } from './outils.mjs';
import { depart, arrivee, fno } from '../../src/lib/simulateurs/lecons/operateurs-neuronaux.ts';

const ref = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/operateurs-neuronaux.json', import.meta.url), 'utf8'));
const { duel, duel_lineaire: droit, petit } = ref.releve, { modes_hauts_front: fronts, desaccord } = petit;
const titre = (t) => T(400, 52, t, { s: 36 });
const P2 = 2 * Math.PI, V = [5, 10, 15, 20];
const med = (l) => [...l].sort((a, b) => a - b)[(l.length - 1) / 2];
const ferme = (u) => [...u, u[0]];
/** Petite courbe d’une vague dans un cadre. */
const vague = (u, x, y, l, h, c, haut, e = 5, d = '') => Ch(ferme(u).map((v, j) => [x + (l * j) / u.length, y + h / 2 - (v / haut) * (h / 2)]), c, e, d);
const cadre = (x, y, l, h) => Bx(x, y, l, h, '#fff', clair, 10) + Lg(x, y + h / 2, x + l, y + h / 2, clair, 3);
const pied = (t, c = encre) => T(400, 572, t, { s: 32, c });

/** Graduations d’un axe : un seul élément de texte. Chaque graduation : [x, y, texte, couleur]. */
const grad = (l, a = 'middle', s = 30, g = 600) => `<text font-size="${s}" font-weight="${g}" text-anchor="${a}">${l.map(([x, y, t, c = encre]) => `<tspan x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${c}">${t}</tspan>`).join('')}</text>`;

const F = {};

F['01-vague'] = () => {
  const R = repere(0, 100, -10, 10, { x: 110, y: 100, l: 620, h: 380 });
  const tr = (u, c, e, d) => Ch(ferme(u).map((v, j) => R.p((100 * j) / u.length, v)), c, e, d);
  return titre('one start, one arrival') + Lg(110, R.Y(0), 730, R.Y(0), clair, 3) + R.axes + tr(depart(4, 10, 256), gris, 6, '16 12') + tr(arrivee(4, 10), bleu, 8)
    + [-10, 0, 10].map((v) => T(95, R.Y(v) + 11, String(v).replace('-', '−'), { a: 'end', s: 30, g: 600 })).join('') + grad([0, 50, 100].map((v) => [R.X(v), 520, v]))
    + T(420, 572, 'position (cm), speed (cm/s)', { s: 30, g: 600 }) + Lg(130, 445, 190, 445, gris, 6, '16 12') + T(205, 456, 'start', { c: gris, a: 'start', s: 32 }) + Lg(330, 445, 390, 445, bleu, 8) + T(405, 456, 'after 3 s', { c: bleu, a: 'start', s: 32 });
};

F['02-operateur'] = () => {
  const d = depart(4, 10, 128), a = arrivee(4, 10);
  return titre('a number, or a whole curve?') + T(400, 120, 'function', { s: 32, c: vert }) + boite(50, 150, 220, 100, 'x = 0.3', encre, '#fff') + Fl(280, 200, 335, 200) + boite(345, 150, 110, 100, 'u', vert, menthe, 44) + Fl(465, 200, 520, 200) + boite(530, 150, 220, 100, '3.9', encre, '#fff')
    + T(400, 330, 'operator', { s: 32, c: bleu }) + cadre(50, 360, 220, 160) + vague(d, 60, 370, 200, 140, gris, 10, 6) + Fl(280, 440, 335, 440) + boite(345, 385, 110, 110, 'G', bleu, ciel, 48) + Fl(465, 440, 520, 440) + cadre(530, 360, 220, 160) + vague(a, 540, 370, 200, 140, bleu, 10, 6);
};

F['03-points'] = () => {
  const lire = (N, y, c) => { const u = depart(4, 10, N); return cadre(50, y, 360, 180) + vague(depart(4, 10, 128), 60, y + 10, 340, 160, clair, 10, 5) + u.map((v, j) => Pt(60 + (340 * j) / N, y + 90 - v * 8, c, N > 20 ? 5 : 9)).join(''); };
  return titre('same wave, two grids') + T(230, 112, '16 points', { s: 32, c: vert }) + lire(16, 130, vert) + T(230, 362, '64 points', { s: 32, c: bleu }) + lire(64, 380, bleu)
    + T(600, 190, 'ordinary network:', { s: 30 }) + T(600, 236, 'rebuild', { s: 36, c: rouge }) + T(600, 420, 'neural operator:', { s: 30 }) + T(600, 466, 'same settings', { s: 36, c: vert });
};

F['04-exemples'] = () => {
  const cas = [[1, 5], [2, 8], [4, 10]];
  return titre('one example is a pair of curves') + T(190, 110, 'start', { s: 32, c: gris }) + T(610, 110, 'after 3 s', { s: 32, c: bleu })
    + cas.map(([K, A], i) => { const y = 130 + i * 122; return cadre(60, y, 260, 108) + vague(depart(K, A, 128), 70, y + 6, 240, 96, gris, 10) + Fl(345, y + 54, 455, y + 54) + cadre(480, y, 260, 108) + vague(arrivee(K, A), 490, y + 6, 240, 96, bleu, 10); }).join('')
    + T(150, 555, '200 to learn', { s: 32, c: vert }) + T(405, 555, '50 to choose', { s: 32, c: violet }) + T(660, 555, '400 to judge', { s: 32, c: rouge });
};

F['05-droite'] = () => {
  const X = (e) => 60 + e * 16, barre = (y, e, c) => Bx(60, y, Math.max(6, X(e) - 60), 50, c, 'none', 4);
  const l = med(duel.lin.mediane), f = med(droit.FNO.mediane);
  return titre('try the linear method first') + T(60, 120, 'linear problem', { a: 'start' }) + barre(145, 0, vert) + T(85, 182, 'linear regression: under 0.01%', { a: 'start', s: 32, c: vert }) + barre(215, f, bleu) + T(85, 252, `FNO: ${f.toFixed(2)}%`, { a: 'start', s: 32, c: bleu })
    + T(60, 365, 'our wave', { a: 'start' }) + barre(390, l, rouge) + T(60, 485, `linear regression: ${l.toFixed(0)}%`, { a: 'start', s: 32, c: rouge }) + pied('median error');
};

F['06-theoreme'] = () => titre('it exists; now find it')
  + T(210, 118, 'conditions', { s: 32, c: vert }) + boite(20, 140, 372, 76, 'continuous operator', vert, menthe, 30) + boite(20, 232, 372, 76, 'compact family', vert, menthe, 30) + boite(20, 324, 372, 76, 'closed, bounded domain', vert, menthe, 30)
  + Fl(402, 270, 474, 270) + Bx(484, 195, 280, 150, ciel, bleu) + T(624, 260, 'a good enough', { s: 32, c: bleu }) + T(624, 304, 'network exists', { s: 32, c: bleu })
  + croix(95, 470) + T(130, 481, 'how many examples?', { a: 'start', s: 32 }) + croix(95, 540) + T(130, 551, 'will training find it?', { a: 'start', s: 32 });

F['07-deux-reseaux'] = () => titre('doses times shapes') + T(125, 112, 'start, at sensors', { s: 28 }) + cadre(30, 130, 190, 130) + vague(depart(4, 10, 128), 40, 140, 170, 110, clair, 10) + depart(4, 10, 16).map((v, j) => Pt(40 + (170 * j) / 16, 195 - v * 5.5, vert, 7)).join('')
  + Fl(230, 195, 278, 195) + boite(288, 145, 190, 100, 'branch', vert, menthe) + Fl(488, 195, 550, 262, vert) + T(560, 180, 'doses b', { c: vert, a: 'start' })
  + boite(30, 400, 190, 100, 'position x', encre, '#fff') + Fl(230, 450, 278, 450) + boite(288, 400, 190, 100, 'trunk', bleu, ciel) + Fl(488, 450, 550, 383, bleu) + T(560, 488, 'shapes t', { c: bleu, a: 'start' })
  + boite(515, 272, 150, 102, '× and +', violet, lilas) + Fl(673, 323, 712, 323) + T(756, 336, 'û(x)', { s: 32 });

F['08-a-la-main'] = () => {
  const R = repere(0, 1, -2.6, 3.4, { x: 90, y: 100, l: 480, h: 400 }), u = (x) => 2 * Math.cos(P2 * x) + Math.sin(P2 * x);
  return titre('4 sensors, answer anywhere') + Lg(90, R.Y(0), 570, R.Y(0), clair, 3) + R.axes + Ch(suite(0, 1, 120, (x) => R.p(x, u(x))), bleu, 7) + [3, 2, -1, 0].map((v, i) => Pt(...R.p(i / 4, v), vert, 13)).join('') + Pt(...R.p(0.125, u(0.125)), rouge, 14)
    + T(R.X(0.125) + 20, R.Y(u(0.125)) - 16, '2.12', { c: rouge, a: 'start' }) + [[0, '0'], [0.5, '½'], [1, '1']].map(([v, t]) => T(R.X(v), 540, t, { s: 30, g: 600 })).join('')
    + T(610, 180, 'sensors', { c: vert, a: 'start' }) + T(610, 230, 'answer', { c: bleu, a: 'start' }) + T(610, 350, 'b₁ = 2', { a: 'start' }) + T(610, 400, 'b₂ = 1', { a: 'start' }) + T(330, 582, 'x, in turns', { s: 30, g: 600 });
};

F['09-apprendre'] = () => {
  const R = repere(0, 36, 0, 1, { x: 80, y: 120, l: 650, h: 330 }), y = R.Y(0.45);
  return titre('five campaigns, five networks') + Lg(80, 450, 730, 450, gris, 4) + [0, 10, 20, 30].map((v) => Lg(R.X(v), 450, R.X(v), 464, gris, 4) + T(R.X(v), 505, v, { s: 30, g: 600 })).join('')
    + duel.DON.mediane.map((e, i) => Pt(R.X(e), 250 + i * 34, bleu, 12)).join('') + T(R.X(7), 270, 'DeepONet', { a: 'start', c: bleu }) + T(R.X(7), 316, 'from 3.6 to 5.7%', { a: 'start', c: bleu, s: 32 })
    + duel.lin.mediane.map((e, i) => Pt(R.X(e), 250 + i * 34, rouge, 12)).join('') + T(745, 190, 'linear regression: 35%', { a: 'end', c: rouge, s: 32 }) + pied('median error (%)');
};

F['10-formes'] = () => {
  const R = repereLog(5, 27, 0.01, 100, { lx: false, z: { x: 60, y: 100, l: 620, h: 380 } }), e = Object.entries(ref.formes).map(([p, v]) => [+p, v]);
  return titre('how many fixed shapes?') + R.grille + R.axes + Ch(e.map(([p, v]) => R.p(p, v)), bleu, 6) + e.map(([p, v]) => Pt(...R.p(p, v), bleu, 13)).join('')
    + halo(grad(e.map(([p, v]) => (p === 7 ? [R.X(p) - 14, R.Y(v) - 32, `${v}%`] : [R.X(p) + 18, R.Y(v) - 14, `${v}%`])), 'start', 32, 700))
    + grad(e.map(([p]) => [R.X(p), 520, p])) + pied('shapes kept, median error (log axis)');
};

F['11-deux-chemins'] = () => titre('one layer, two paths') + grad([[45, 305, 'v'], [656, 305, 'z']], 'middle', 44, 700) + Fl(70, 275, 122, 205) + Fl(70, 305, 215, 415)
  + boite(130, 145, 110, 90, 'FFT', bleu, ciel) + Fl(246, 190, 284, 190) + boite(292, 145, 110, 90, '× R', bleu, ciel) + Fl(408, 190, 446, 190) + boite(454, 145, 110, 90, 'back', bleu, ciel) + T(347, 120, 'far: the first modes', { c: bleu, s: 32 })
  + boite(225, 380, 250, 90, '× W, + b', vert, menthe) + T(350, 520, 'local: each point alone', { c: vert, s: 32 })
  + Fl(570, 205, 592, 258) + Fl(482, 415, 584, 318) + `<circle cx="608" cy="292" r="28" fill="#fff" stroke="${violet}" stroke-width="5"/>` + Lg(594, 292, 622, 292, violet, 5) + Lg(608, 278, 608, 306, violet, 5)
  + Fl(608, 326, 608, 376, violet) + boite(548, 384, 120, 80, 'tanh', violet, lilas) + Fl(674, 424, 722, 424) + T(750, 438, 'h', { s: 46 });

F['12-modes'] = () => {
  const u = arrivee(4, 10), dose = (k) => Math.hypot(u.reduce((s, v, j) => s + v * Math.cos((P2 * k * j) / 64), 0), u.reduce((s, v, j) => s + v * Math.sin((P2 * k * j) / 64), 0)) / 64;
  const R = repereLog(0, 16, 1e-4, 10, { lx: false, z: { x: 70, y: 100, l: 680, h: 390 } }), ks = suite(1, 15, 14, (k) => k);
  return titre('twelve modes kept') + R.axes + ks.map((k) => Bx(R.X(k) - 15, R.Y(dose(k)), 30, R.Y(1e-4) - R.Y(dose(k)), k < 12 ? bleu : gris, 'none', 3)).join('')
    + [1, 5, 11, 15].map((k) => T(R.X(k), 528, k, { s: 30, g: 600 })).join('') + T(745, 145, 'up to 11: kept, times Rₖ', { a: 'end', c: bleu, s: 32 }) + T(745, 195, 'from 12: set to 0', { a: 'end', c: gris, s: 32 }) + pied('mode k, dose (log axis)');
};

F['13-couche'] = () => {
  const L = [['v', ['3', '2', '1', '2'], '#fff', gris], ['far', ['2', '3', '2', '1'], ciel, bleu], ['local', ['−3', '−2', '−1', '−2'], menthe, vert], ['z', ['−1', '1', '1', '−1'], lilas, violet], ['h', ['−0.76', '0.76', '0.76', '−0.76'], peche, rouge]];
  const nb = (y, t, c) => `<text y="${y}" font-size="34" font-weight="700" text-anchor="middle" fill="${c}">${t.map((v, i) => `<tspan x="${265 + i * 140}">${v}</tspan>`).join('')}</text>`;
  return titre('one layer, 4 points') + L.map(([n, t, f, c], i) => { const y = 95 + i * 94; return t.map((_, j) => Bx(200 + j * 140, y, 130, 74, f, c, 8)).join('') + nb(y + 49, t, encre); }).join('') + grad(L.map(([n, , , c], i) => [165, 145 + i * 94, n, c]), 'end', 36, 700);
};

F['14-canaux'] = () => titre('8 channels, 4 layers') + T(80, 150, 'u₀', { s: 38 }) + cadre(25, 240, 110, 110) + vague(depart(4, 10, 128), 32, 250, 96, 90, gris, 10) + Fl(140, 295, 166, 295) + boite(172, 235, 86, 120, 'lift', vert, menthe)
  + Array.from({ length: 8 }, (_, i) => Lg(264, 220 + i * 21.4, 640, 220 + i * 21.4, violet, 4)).join('') + [0, 1, 2, 3].map((i) => Bx(292 + i * 86, 195, 62, 200, ciel, bleu, 12)).join('') + T(452, 150, '4 layers', { c: bleu }) + T(452, 460, '8 lines: 8 channels', { c: violet })
  + Bx(644, 235, 50, 120, menthe, vert, 12) + Fl(698, 295, 720, 295) + T(669, 415, 'project', { c: vert, s: 32 }) + T(755, 308, 'û', { s: 42 }) + pied('6,457 settings, on any grid');

F['15-harmoniques'] = () => {
  const G = repere(0, 1, -3.2, 3.2, { x: 50, y: 150, l: 310, h: 330 }), f = (x) => 3 * Math.sin(P2 * x), u = suite(0, 255 / 256, 255, (x) => Math.tanh(f(x)));
  const dose = (k) => Math.hypot(u.reduce((s, v, j) => s + v * Math.cos((P2 * k * j) / 256), 0), u.reduce((s, v, j) => s + v * Math.sin((P2 * k * j) / 256), 0)) / 128;
  const D = repere(0, 8, 0, 1.3, { x: 450, y: 150, l: 310, h: 330 });
  return titre('one mode in, many out') + G.axes + Ch(suite(0, 1, 120, (x) => G.p(x, f(x))), gris, 5, '14 11') + Ch(suite(0, 1, 160, (x) => G.p(x, Math.tanh(f(x)))), bleu, 7) + T(205, 118, 'wave, and its tanh', { s: 32 })
    + D.axes + suite(1, 7, 6, (k) => k).map((k) => (dose(k) > 0.001 ? Bx(D.X(k) - 13, D.Y(dose(k)), 26, D.Y(0) - D.Y(dose(k)), bleu, 'none', 3) : '') + '').join('') + grad([1, 3, 5, 7].map((k) => [D.X(k), 520, k])) + T(605, 118, 'modes of the tanh', { s: 32 }) + pied('new modes: 3, 5, 7…', bleu);
};

F['16-decaler'] = () => {
  const d = depart(4, 10), a = fno(d), roule = (u) => [...u.slice(48), ...u.slice(0, 48)];
  const rang = (y, p, q) => cadre(60, y, 270, 160) + vague(p, 70, y + 10, 250, 140, gris, 10, 6) + Fl(345, y + 80, 455, y + 80) + cadre(470, y, 270, 160) + vague(q, 480, y + 10, 250, 140, bleu, 10, 6);
  return titre('shift the input, the answer follows') + T(400, 165, 'FNO', { s: 32, c: bleu }) + rang(120, d, a) + rang(370, roule(d), roule(fno(d))) + T(195, 335, 'start', { s: 32, c: gris }) + T(605, 335, 'answer', { s: 32, c: bleu }) + pied('the same, shifted by 25 cm');
};

F['17-grille'] = () => {
  const R = repereLog(8, 256, 0.01, 100, { z: { x: 130, y: 95, l: 610, h: 380 } }), Ns = [8, 16, 32, 64, 128, 256], e = Ns.map((N) => petit.lu_sur[N][0]);
  return titre('more points do not fix it') + R.grille.replace(/<line x1="([\d.]+)" y1="[\d.]+" x2="\1"[^>]*>/g, '') + R.axes + Ch(Ns.map((N, i) => R.p(N, e[i])), bleu, 7) + Ns.map((N, i) => Pt(...R.p(N, e[i]), bleu, 12)).join('')
    + grad([[100, '100%'], [1, '1%'], [0.01, '0.01%']].map(([v, t]) => [118, R.Y(v) + 11, t]), 'end') + grad(Ns.map((N) => [R.X(N), 515, N]))
    + halo(T(R.X(8) + 25, R.Y(11.1) - 10, '11%', { a: 'start' })) + halo(T(R.X(90), R.Y(1.9), 'small FNO: 0.9%', { c: bleu })) + pied('points, median error');
};

F['18-repliement'] = () => {
  const R = repere(0, 1, -7.5, 7.5, { x: 70, y: 100, l: 660, h: 400 }), s = (x) => Math.sin(P2 * x);
  return titre('16 points see another wave') + Ch(suite(0, 1, 900, (x) => R.p(x, 5 * s(x) + 2 * Math.sin(P2 * 15 * x))), '#a9b5c6', 5) + Ch(suite(0, 1, 160, (x) => R.p(x, 3 * s(x))), rouge, 7) + suite(0, 15 / 16, 15, (x) => Pt(...R.p(x, 5 * s(x) + 2 * Math.sin(P2 * 15 * x)), encre, 12)).join('')
    + T(75, 435, '5 cm/s, with ripples', { a: 'start', c: gris, s: 32 }) + T(75, 485, '16 points: 3 cm/s', { a: 'start', c: rouge, s: 32 }) + T(400, 560, 'the points hide the ripples', { s: 32 });
};

F['19-finesse'] = () => {
  const X = (e) => 60 + e * 19, B = (y, a, b, c) => Bx(X(a), y, X(b) - X(a), 40, c, 'none', 4), m = petit.appris_sur_16, h = fronts;
  const mn = (l) => Math.min(...l), mx = (l) => Math.max(...l);
  return titre('fine details are guessed') + T(60, 115, 'whole wave, learned on 16', { a: 'start' }) + B(135, 0, med(m.lu_sur_64), bleu) + grad([[110, 166, 'read at 64: 0.8%', bleu], [110, 221, 'interpolated: 1.5%', gris]], 'start', 32, 700) + B(190, 0, med(m.interpole), gris)
    + T(60, 320, 'front details, modes 8 and up', { a: 'start' }) + B(345, mn(h[16]), mx(h[16]), rouge) + T(X(mn(h[16])) - 15, 376, 'learned on 16', { a: 'end', s: 32, c: rouge }) + B(410, mn(h['64, 8 modes']), mx(h['64, 8 modes']), vert) + T(X(mx(h['64, 8 modes'])) + 15, 441, 'learned on 64', { a: 'start', s: 32, c: vert })
    + Lg(60, 480, 745, 480, gris, 4) + grad([0, 10, 20, 30].map((v) => [X(v), 520, v])) + pied('error (%)');
};

F['20-essai'] = () => {
  const R = repere(0, 21, 0, 13, { x: 110, y: 95, l: 640, h: 390 }), q = [[6, 8], [13, 10], [18.5, 7], [15, 2.5]];
  return titre('what happens outside?') + Bx(R.X(2), R.Y(4.4), R.X(10) - R.X(2), R.Y(0.5) - R.Y(4.4), ciel, bleu) + grad([[R.X(6), R.Y(2.9), 'learned', bleu], [R.X(6), R.Y(1.5), 'family', bleu]], 'middle', 34, 700) + R.axes
    + q.map(([a, b]) => T(R.X(a), R.Y(b), '?', { c: rouge, s: 52 })).join('') + grad([5, 10, 15, 20].map((v) => [R.X(v), 525, v])) + grad([4, 8, 12].map((v) => [95, R.Y(v) + 11, v]), 'end') + pied('highest speed (cm/s), number of modes');
};

F['21-dehors'] = () => {
  const R = repereLog(3, 22, 0.1, 100, { lx: false, z: { x: 130, y: 95, l: 610, h: 385 } });
  return titre('outside, the error takes off') + Bx(R.X(3), 95, R.X(10) - R.X(3), 385, ciel, 'none', 0) + R.grille + R.axes + Ch(V.map((A) => R.p(A, med(petit.regimes[`${A}-4`]))), bleu, 5) + V.flatMap((A) => petit.regimes[`${A}-4`].map((e) => Pt(...R.p(A, e), bleu, 9))).join('')
    + grad([[0.1, '0.1%'], [1, '1%'], [10, '10%'], [100, '100%']].map(([v, t]) => [118, R.Y(v) + 11, t]), 'end') + grad(V.map((v) => [R.X(v), 520, v])) + T(R.X(6.5), 440, 'learned', { c: bleu }) + pied('highest speed (cm/s), 4 modes');
};

F['22-alerte'] = () => {
  const R = repere(0, 4, 0, 36, { x: 60, y: 130, l: 680, h: 350 });
  return titre('disagreement warns, but reads low') + R.axes + V.map((A, i) => { const d = desaccord[`${A}-4`], e = med(petit.regimes[`${A}-4`]), x = R.X(i + 0.5), n = (v) => (v < 9.9 ? v.toFixed(1) : v.toFixed(0));
    return Bx(x - 62, R.Y(d), 58, 480 - R.Y(d), violet, 'none', 3) + Bx(x + 4, R.Y(e), 58, 480 - R.Y(e), rouge, 'none', 3) + grad([[x - 33, R.Y(d) - 12, n(d), violet], [x + 33, R.Y(e) - 12, n(e), rouge]], 'middle', 30, 700); }).join('') + grad(V.map((A, i) => [R.X(i + 0.5), 520, A]))
    + T(90, 170, 'disagreement (%)', { a: 'start', c: violet, s: 32 }) + T(90, 220, 'true error (%)', { a: 'start', c: rouge, s: 32 }) + pied('highest speed (cm/s), 4 modes');
};

F['23-duel'] = () => {
  const R = repereLog(0.1, 100, 0, 1, { ly: false, z: { x: 60, y: 90, l: 680, h: 400 } });
  const rg = [['linear', duel.lin, rouge, 'end', '35%'], ['DeepONet', duel.DON, violet, 'end', '3.6 to 5.7%'], ['kernel', duel.noy, vert, 'start', '1.5 to 1.7%'], ['FNO', duel.FNO, bleu, 'start', '0.36 to 0.55%']];
  return titre('same budget, five campaigns') + R.grille + Lg(60, 490, 740, 490, gris, 4) + rg.map(([n, d, c, a, t], i) => { const y = 135 + i * 96, x = a === 'end' ? R.X(Math.min(...d.mediane)) - 25 : R.X(Math.max(...d.mediane)) + 25; return d.mediane.map((e) => Pt(R.X(e), y, c, 12)).join('') + halo(T(x, y + 11, `${n}: ${t}`, { a, c, s: 32 })); }).join('')
    + [[0.1, '0.1%'], [1, '1%'], [10, '10%'], [100, '100%']].map(([v, t]) => T(R.X(v), 528, t, { s: 30, g: 600 })).join('') + pied('median error (log axis)');
};

F['24-solveur'] = () => {
  const R = repereLog(1000, 1e6, 0.01, 10, { z: { x: 120, y: 95, l: 610, h: 380 } }), f = med(duel.FNO.mediane), S = ref.solveurs.filter((s) => [5520, 12960, 43200].includes(s.operations));
  const p = (n) => `10<tspan dy="-12" font-size="28">${n}</tspan>`;
  return titre('coarsen the solver first') + R.grille + R.axes + Ch(S.map((s) => R.p(s.operations, s.erreur[0])), vert, 5) + S.map((s) => Pt(...R.p(s.operations, s.erreur[0]), vert, 13)).join('') + Pt(...R.p(ref.couts.reseau, f), bleu, 16)
    + grad([[10, '10%'], [1, '1%'], [0.1, '0.1%'], [0.01, '0.01%']].map(([v, t]) => [110, R.Y(v) + 11, t]), 'end') + grad([3, 4, 5, 6].map((n) => [R.X(10 ** n), 520, p(n)]))
    + halo(T(R.X(ref.couts.reseau), R.Y(f) - 30, 'FNO: 0.43%', { c: bleu })) + halo(T(R.X(12960) - 25, R.Y(0.11) + 12, '0.11%', { c: vert, a: 'end' })) + halo(T(R.X(5520) + 25, R.Y(1.67) - 14, 'coarse solvers', { c: vert, a: 'start' })) + pied('operations per call, median error');
};

F['25-seuil'] = () => {
  const c = ref.couts, R = repereLog(1, 1e6, 1e8, 1e14, { z: { x: 110, y: 95, l: 630, h: 385 } }), p0 = c.donnees + c.apprentissage, n = suite(0, 6, 60, (q) => 10 ** q), p = (q) => (q ? `10<tspan dy="-12" font-size="28">${q}</tspan>` : '1');
  const l = (f, k, e) => Ch(n.filter((x) => f(x) >= 1e8).map((x) => R.p(x, f(x))), k, e);
  return titre('when is training repaid?') + R.grille + R.axes + l((x) => c.fin * x, rouge, 6) + l((x) => c.bon * x, vert, 6) + l((x) => p0 + c.reseau * x, bleu, 7) + Pt(...R.p(c.seuil, p0 + c.reseau * c.seuil), encre, 13)
    + grad([8, 10, 12, 14].map((q) => [98, R.Y(10 ** q) + 11, p(q)]), 'end') + grad([0, 2, 4, 6].map((q) => [R.X(10 ** q), 520, p(q)]))
    + halo(T(R.X(20), R.Y(9e11), 'FNO', { c: bleu })) + halo(T(R.X(300), R.Y(2.2e10), 'fine solver', { c: rouge, a: 'end', s: 32 })) + halo(T(R.X(2e4) - 12, R.Y(3e8), 'coarsened solver', { c: vert, a: 'end', s: 32 })) + halo(T(R.X(c.seuil), R.Y(2.5e12), '25,000 calls', { s: 32, a: 'end' })) + pied('number of calls, total operations');
};

F['26-rentable'] = () => {
  const R = repere(0, 600, 0, 600, { x: 110, y: 95, l: 630, h: 385 });
  return titre('a one-hour simulation: 270 calls') + R.axes + Ch([R.p(0, 0), R.p(600, 600)], rouge, 7) + Ch([R.p(0, 270), R.p(600, 270)], bleu, 7) + Lg(R.X(270), R.Y(270), R.X(270), 480, encre, 4, '10 10') + Pt(...R.p(270, 270), encre, 14)
    + grad([0, 270, 600].map((v) => [R.X(v), 520, v])) + grad([270, 600].map((v) => [98, R.Y(v) + 11, v]), 'end') + T(R.X(330), R.Y(490), 'solver', { c: rouge, a: 'end' }) + T(R.X(590), R.Y(210), 'network', { c: bleu, a: 'end' }) + T(R.X(130), R.Y(330), 'run the solver', { s: 30 }) + T(R.X(440), R.Y(60), 'learn', { s: 32 }) + pied('number of calls, total hours');
};

F['27-reponse'] = () => titre('one family, not every solution')
  + Bx(60, 100, 680, 130, menthe, vert) + coche(120, 165) + T(170, 177, 'same family: about 0.5%', { a: 'start', c: vert, s: 38 }) + Bx(60, 260, 680, 130, peche, rouge) + croix(120, 325) + T(170, 337, 'twice the speed: over 30%', { a: 'start', c: rouge, s: 38 }) + Bx(60, 420, 680, 130, ciel, bleu) + T(400, 497, 'worth the cost? if calls > n*', { c: bleu, s: 38 });

export default Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f()]));
