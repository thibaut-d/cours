// Schémas de la leçon « Coupler plusieurs physiques et plusieurs échelles ». Les courbes sortent du script de référence et
// du simulateur. Couleurs : pièce et chaleur en rouge ; eau en bleu ; forme et fente en violet ; valeur juste en vert ; support en gris.
import { bleu, Bx, Ch, ciel, clair, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { unTour } from '../../src/lib/simulateurs/lecons/coupler-plusieurs-physiques.ts';
import python from '../../src/lib/simulateurs/references/coupler-plusieurs-physiques.json' with { type: 'json' };

const { lecon: L, images: I } = python;
const F = {};
const D = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 570, s = 36, c = gris) => T(400, y, t, { c, s });
const marques = (R, y0, xs, ys, fx = (v) => v, fy = (v) => v) =>
  xs.map((v) => T(R.X(v), R.Y(y0) + 40, fx(v), { c: gris, s: 30 })).join('') + ys.map((v) => T(R.X(0) - 14, R.Y(v) + 11, fy(v), { c: gris, s: 30, ...D })).join('');

// ——— Chapitre 1 ———
F['01-piece'] = titre('it heats, grows and opens its own tap') + Lg(50, 225, 50, 385, encre, 14) + Lg(75, 170, 500, 170, gris, 6) + Bx(500, 125, 44, 75, '#c3ccd8', gris, 4) + Bx(500, 332, 44, 78, '#c3ccd8', gris, 4) + Bx(50, 242, 390, 116, peche, rouge, 8) + Bx(440, 275, 160, 50, lilas, violet, 4) + Bx(600, 160, 40, 250, lilas, violet, 4) +
  Ch([[75, 222], [522, 222], [572, 235], [572, 200]], bleu, 10) + Fl(572, 215, 572, 128, bleu, 10) + T(245, 145, 'water in, 20 °C', { c: bleu, s: 36 }) + T(600, 104, 'water out, at T', { c: bleu, s: 34 }) + T(245, 312, 'steel, 200 mm', { c: rouge, s: 40 }) + [140, 245, 350].map((x) => Fl(x, 440, x, 368, rouge, 9)).join('') + T(245, 485, 'heating, 300 W', { c: rouge, s: 38 }) +
  Fl(655, 300, 735, 300, violet, 8) + T(700, 265, 'opens', { c: violet, s: 34 }) + T(572, 455, 'slot H', { c: violet, s: 36 }) + pied('where do we start?', 560, 40, encre);
{
  const b = (x, y, t, u, c, f) => Bx(x, y, 250, 110, f, c) + T(x + 125, y + 50, t, { c, s: 38 }) + T(x + 125, y + 92, u, { c, s: 30 });
  F['02-fleches'] = titre('three physics, one loop') + b(275, 100, 'heat', 'temperature T', rouge, peche) + b(500, 370, 'solid', 'slot H', violet, lilas) + b(50, 370, 'water', 'exchange G', bleu, ciel) +
    Fl(530, 185, 640, 360, rouge, 8) + Fl(490, 425, 310, 425, violet, 8) + Fl(160, 360, 270, 185, bleu, 8) +
    pied('follow the arrows: you come back', 555, 38, encre);
}
F['03-dilatation'] = titre('50 °C hotter, 0.12 mm longer') + Lg(80, 130, 80, 430, encre, 12) + Bx(80, 150, 480, 90, ciel, bleu, 4) + T(320, 208, '20 °C: 200 mm', { c: bleu, s: 38 }) + Bx(80, 320, 560, 90, peche, rouge, 4) + T(330, 378, '70 °C: 200.12 mm', { c: rouge, s: 38 }) +
  Lg(560, 240, 560, 440, gris, 4, tirets) + Lg(640, 410, 640, 440, gris, 4, tirets) + T(580, 292, '+ 0.12 mm', { c: violet, s: 36, ...S }) + Fl(562, 455, 638, 455, violet, 6) + pied('growth drawn much too large', 545);
{
  const R = repere(0, 0.4, 0, 14, { x: 110, y: 120, l: 620, h: 340 });
  F['04-fente'] = titre('slot twice as wide: 8 times the exchange', 38) + R.axes + marques(R, 0, [0, 0.2, 0.4], [4, 12]) + Ch(suite(0, 0.4, 80, (h) => R.p(h, 1.5 * (h / 0.2) ** 3)), bleu, 7) +
    Pt(...R.p(0.2, 1.5), bleu, 13) + Pt(...R.p(0.4, 12), bleu, 13) + T(R.X(0.2) - 10, R.Y(1.5) - 28, '1.5 W per °C', { c: bleu, s: 36, ...D }) + T(R.X(0.4) - 24, R.Y(12) + 6, '12 W per °C', { c: bleu, s: 36, ...D }) + pied('slot H, mm', 560);
}
{
  const R = repere(0, 1, 0, 240, { x: 60, y: 110, l: 680, h: 360 });
  const b = (x, v, t, u, c, f) => Bx(x, R.Y(v), 170, R.Y(0) - R.Y(v), f, c, 6) + T(x + 85, R.Y(v) - 16, t, { c, s: 40 }) + T(x + 85, 515, u, { c: encre, s: 30 });
  F['05-retour'] = titre('which feedback changes the answer?') + Lg(60, R.Y(0), 740, R.Y(0), gris, 4) + b(80, 220, '220 °C', 'no feedback', gris, '#eef1f6') + b(315, 219, '219 °C', 'surface only', gris, '#eef1f6') + b(550, 69.4, '69 °C', 'slot feedback', vert, menthe) + pied('heating 300 W, water at 20 °C', 568, 34);
}
{
  const b = (x, t, u, v, c, f, sens) => Bx(x, 110, 340, 400, f, c) + T(x + 170, 165, t, { c, s: 42 }) + Fl(x + 170, 185, x + 170, 240, encre, 6) + T(x + 170, 282, u, { c: bleu, s: 38 }) + Fl(x + 170, 300, x + 170, 355, encre, 6) + T(x + 170, 397, sens, { c: rouge, s: 38 }) + T(x + 170, 475, v, { c, s: 31 });
  F['06-signe'] = titre('the part gets hotter, and then?') + b(40, 'slot opens', 'more water', 'equilibrium at 300 W', vert, menthe, 'cooler') + b(420, 'slot closes', 'less water', 'none above 13 W', rouge, peche, 'hotter still') + pied('same bar, same water', 562);
}

// ——— Chapitre 2 ———
{
  const R = repere(0, 12, 0, 240, { x: 110, y: 110, l: 540, h: 360 });
  const c = (s, k, e) => Ch([20, ...s].map((v, n) => R.p(n, v)), k, e) + [20, ...s].map((v, n) => Pt(...R.p(n, v), k, 8)).join('');
  F['07-tour'] = titre('taking turns: one settles, one jumps') + Lg(...R.p(0, 69.4), ...R.p(12, 69.4), rouge, 3, tirets) + Lg(...R.p(0, 48), ...R.p(12, 48), bleu, 3, tirets) + R.axes + marques(R, 0, [0, 6, 12], [200]) + c(I.tours300, rouge, 5) + c(I.tours100, bleu, 6) +
    halo(T(R.X(4.2), 135, '300 W', { c: rouge, s: 40, ...S })) + T(R.X(12) + 16, R.Y(48) + 8, '100 W', { c: bleu, s: 38, ...S }) + T(110, 98, 'T, °C', { c: gris, s: 32 }) + pied('turns', 565);
}
{
  const X = (v) => 90 + (v / 1.3) * 620;
  F['08-gain'] = titre('one turn around the loop') + Bx(90, 200, X(1) - 90, 110, menthe, 'none', 0) + Bx(X(1), 200, 710 - X(1), 110, peche, 'none', 0) + Lg(90, 310, 710, 310, gris, 4) + Lg(X(1), 170, X(1), 340, encre, 6) + T(X(1) + 12, 385, 'gain 1', { s: 38, ...D }) + T(90, 350, '0', { c: gris, s: 34 }) +
    T(300, 170, 'error shrinks', { c: vert, s: 38 }) + T(660, 150, 'grows', { c: rouge, s: 38 }) + Pt(X(0.754), 255, bleu, 15) + Pt(X(1.117), 255, rouge, 15) + T(X(0.754) - 26, 268, '100 W: 0.75', { c: bleu, s: 34, ...D }) + T(X(1.117), 450, '300 W: 1.12', { c: rouge, s: 34 }) + Lg(X(1.117), 420, X(1.117), 275, rouge, 3, '6 8') + pied('gain = 3 × growth / slot', 545, 42, encre);
}
F['09-interface'] = titre('what crosses the boundary') + Bx(40, 140, 250, 300, peche, rouge, 6) + Bx(510, 140, 250, 300, ciel, bleu, 6) + T(165, 200, 'part', { c: rouge, s: 44 }) + T(165, 250, '500 J per °C', { c: rouge, s: 32 }) + T(635, 200, 'water', { c: bleu, s: 44 }) + T(635, 250, '1,000 J per °C', { c: bleu, s: 32 }) +
  Fl(300, 310, 500, 310, rouge, 9) + Fl(500, 390, 300, 390, bleu, 9) + T(400, 288, 'temperature', { c: rouge, s: 30 }) + T(400, 430, 'heat flow', { c: bleu, s: 30 }) + pied('out of one = into the other', 520, 42, encre);
{
  const R = repere(0, 60, 0, 60, { x: 100, y: 110, l: 640, h: 360 });
  F['10-essai'] = titre('six steps of 10 s') + R.axes + marques(R, 0, [0, 60], [20, 60]) + Ch([R.p(0, 20), R.p(60, 32)], vert, 6, tirets) + Ch(unTour(1000, 10, 0).slice(0, 5).map((t, n) => R.p(n * 10, t)), rouge, 6) + unTour(1000, 10, 0).slice(0, 5).map((t, n) => Pt(...R.p(n * 10, t), rouge, 10)).join('') +
    T(R.X(47), R.Y(33), 'true', { c: vert, s: 38 }) + T(R.X(33), R.Y(46), 'calculated', { c: rouge, s: 38 }) + T(R.X(52), R.Y(8), '?', { c: rouge, s: 70 }) + T(110, 98, '°C', { c: gris, s: 32 }) + pied('time, s', 562);
}
{
  const cas = (x, eau, f, c, fd, s) => T(x + 165, 120, `water ${eau}`, { c: bleu, s: 34 }) + T(x + 165, 165, 'part 500', { c: rouge, s: 34 }) + Lg(x, 330, x + 330, 330, gris, 4) +
    [0, 1, 2, 3].map((n) => { const h = s * f ** n * (n % 2 ? -1 : 1); return Bx(x + 15 + n * 80, h > 0 ? 330 - h : 330, 60, Math.abs(h), fd, c, 3); }).join('');
  F['11-rapport'] = titre('error in the heat flow, turn by turn') + cas(50, '250 J per °C', 0.5, vert, menthe, 110) + cas(420, '1,000 J per °C', 2, rouge, peche, 15) + T(215, 500, '× 0.5', { c: vert, s: 46 }) + T(585, 500, '× 2', { c: rouge, s: 46 }) + pied('and the sign flips', 560, 38);
}
{
  const b = (y, t, v, c, ok) => Bx(50, y, 700, 105, ok ? menthe : peche, c) + T(75, y + 66, t, { c, s: 38, ...S }) + T(720, y + 66, v, { c, s: 42, ...D });
  F['12-bilan'] = titre('is any heat made from nothing?') + T(720, 125, 'step 10 s, then 5 s', { c: gris, s: 36, ...D }) + b(145, 'one turn', '984 J, then 500 J', rouge) + b(265, '60 turns', '0 J, then 0 J', vert, 1) + b(385, 'loses only 90%', '621 J, then 621 J', rouge) + pied('a mistake does not shrink with the step', 552, 38, encre);
}

// ——— Chapitre 3 ———
{
  const R = repere(0, 6, 0, 240, { x: 110, y: 110, l: 500, h: 360 });
  const c = (s, k, d = '') => Ch([20, ...s].map((v, n) => R.p(n, v)), k, 6, d) + [20, ...s].map((v, n) => Pt(...R.p(n, v), k, 9)).join('');
  F['13-allers-retours'] = titre('go only half of the way') + R.axes + marques(R, 0, [0, 3, 6], [200]) + Lg(...R.p(0, 69.4), ...R.p(6, 69.4), vert, 3, tirets) + c(I.tours300.slice(0, 6), rouge) + c(L.demi, vert) + halo(T(R.X(3.3), 170, 'whole way', { c: rouge, s: 38, ...S })) + T(R.X(6) + 16, R.Y(69.4) + 10, 'half way', { c: vert, s: 36, ...S }) + T(110, 98, 'T, °C', { c: gris, s: 32 }) + pied('turns, 300 W', 562);
}
{
  F['14-arret'] = titre('small move, larger error') + Lg(80, 330, 720, 330, gris, 4) + Pt(690, 330, vert, 14) + T(680, 290, '69.44 °C', { c: vert, s: 36 }) + Pt(150, 330, rouge, 14) + Fl(150, 330, 222, 330, rouge, 9) + T(150, 235, 'last move', { c: rouge, s: 36 }) + T(150, 282, '0.01 °C', { c: rouge, s: 36 }) +
    Lg(222, 360, 222, 420, gris, 3) + Lg(690, 360, 690, 420, gris, 3) + Fl(456, 400, 224, 400, violet, 6) + Fl(456, 400, 688, 400, violet, 6) + T(456, 455, 'error left: 0.08 °C', { c: violet, s: 40 }) + T(400, 150, 'only 5% of the way each turn', { s: 38 }) + pied('check the balance: 1 W is missing', 545, 38, encre);
}
{
  const c = (x, y, t, k, f) => Bx(x, y, 220, 100, f, k, 6) + T(x + 110, y + 64, t, { c: k, s: 42 });
  F['15-bloc'] = titre('one table for both unknowns') + T(400, 135, 'T', { c: rouge, s: 44 }) + T(640, 135, 'H', { c: violet, s: 44 }) + T(260, 225, 'heat', { c: rouge, s: 40, ...D }) + T(260, 345, 'solid', { c: violet, s: 40, ...D }) +
    Bx(290, 160, 220, 100, '#eef1f6', gris, 6) + c(530, 160, 'coupling', violet, lilas) + c(290, 280, 'coupling', rouge, peche) + Bx(530, 280, 220, 100, '#eef1f6', gris, 6) + T(400, 460, 'taking turns: the slot sees an old T', { s: 40 }) + pied('the block keeps both, and solves once per turn', 540, 32);
}
{
  const l = (y, a, d, c) => T(60, y, a, { c, s: 38, ...S }) + T(730, y, d, { c, s: 42, ...D });
  F['16-cout'] = titre('same part, same 15 s step') + T(730, 140, 'worst gap', { c: gris, s: 34, ...D }) + Lg(50, 165, 750, 165, clair, 4) + l(235, 'one turn: 20 passes', '0.29 °C', bleu) + l(325, 'turns: 94 passes', '1.56 °C', rouge) + l(415, 'one block: 53 passes', '1.56 °C', violet) + pied('here the cheapest wins: not a rule', 530, 38, encre);
}

// ——— Chapitre 4 ———
{
  const v = (x, a, b, t, c) => Bx(x, 330 - a * 7, 80, a * 7, peche, rouge, 4) + Bx(x + 100, 330 - b * 7, 80, Math.max(b * 7, 2), '#e3e8ef', gris, 4) + T(x + 90, 395, t, { c, s: 34 });
  F['17-separer'] = titre('one minute, starting cold') + v(50, 6.15, 4.88, 'water first', encre) + v(310, 25.66, 0, 'contact first', encre) + v(570, 13.06, 4.17, 'together', vert) + Lg(40, 330, 760, 330, gris, 4) + T(140, 455, 'part 6.2', { c: rouge, s: 34 }) + T(400, 455, 'part 25.7', { c: rouge, s: 34 }) + T(660, 455, 'part 13.1', { c: rouge, s: 34 }) + T(400, 510, 'grey: support', { c: gris, s: 34 }) + pied('°C above the water', 560, 34);
}
const ordre = (R, l) => l.map(([k, c, d]) => Ch(L.decoupage[k].map((v, i) => R.p(1 / 2 ** i, v)), c, 6, d) + L.decoupage[k].map((v, i) => Pt(...R.p(1 / 2 ** i, v), c, 10)).join('')).join('');
const minutes = (R, y) => [['1', 1], ['1/4', 0.25], ['1/8', 0.125]].map(([t, v]) => T(R.X(v), y, t, { c: gris, s: 32 })).join('');
{
  const R = repereLog(0.1, 1, 0.01, 10, { z: { x: 120, y: 110, l: 590, h: 360 } });
  F['18-erreur'] = titre('halve the step: ÷ 2 or ÷ 4') + R.grille + R.axes + ordre(R, [['simple', rouge], ['symetrique', vert]]) + halo(T(300, 185, 'simple: ÷ 2', { c: rouge, s: 38 })) + halo(T(515, 400, 'symmetric: ÷ 4', { c: vert, s: 38 })) + T(106, R.Y(0.1) + 11, '0.1', { c: gris, s: 32, ...D }) + T(106, R.Y(1) + 11, '1', { c: gris, s: 32, ...D }) + T(120, 98, 'gap at 5 min, °C', { c: gris, s: 32, ...S }) + minutes(R, 515) + pied('step, min', 565, 34);
}
{
  const l = (y, a, b, c) => Bx(50, y - 58, 700, 84, c === vert ? menthe : '#eef1f6', 'none') + T(80, y, a, { c, s: 36, ...S }) + T(720, y, b, { c, s: 40, ...D });
  F['19-comparer'] = titre('same 15 s step, worst gap in 10 min') + l(165, 'simple splitting', '2.4 °C', rouge) + l(265, 'block, implicit Euler', '1.1 °C', encre) + l(365, 'symmetric splitting', '0.34 °C', bleu) + l(465, 'block, trapezoidal', '0.24 °C', vert) + pied('splitting buys freedom, not accuracy', 555, 38, encre);
}
{
  const X = (t) => 175 + t * 265;
  F['20-sous-pas'] = titre('four small steps for one large') + T(148, 192, 'part', { c: rouge, s: 36, ...D }) + T(148, 381, 'support', { c: gris, s: 34, ...D }) + Lg(X(0), 180, X(2), 180, rouge, 5) + Lg(X(0), 370, X(2), 370, gris, 5) + suite(0, 2, 8, (t) => Pt(X(t), 180, rouge, 10)).join('') + [0, 1, 2].map((t) => Pt(X(t), 370, gris, 15)).join('') +
    [0, 1].map((k) => [0, 1, 2, 3].map((n) => Fl(X(k + (n + 0.5) / 4), 200, X(k + 0.5) + (n - 1.5) * 22, 290, rouge, 4)).join('') + T(X(k + 0.5), 335, 'sum', { c: vert, s: 40 })).join('') + T(X(0.125), 150, '15 s', { c: rouge, s: 32 }) + T(X(0.5), 425, '1 min', { c: gris, s: 34 }) + T(400, 495, 'sum: 71 kJ given, 71 received', { c: vert, s: 36 }) + pied('last flow only: 62 given, 77 received', 550, 36, rouge);
}
{
  const X = (mm) => 100 + mm * 3;
  F['21-grilles'] = titre('share a flow, do not just read it') + T(400, 120, 'water side, kW per m²', { c: bleu, s: 32 }) + L.grilles.flux.map((v, i) => Bx(X(40 * i), 140, 120, 80, ciel, bleu, 2) + (i < 3 ? T(X(40 * i + 20), 194, v, { c: bleu, s: 36 }) : '')).join('') + L.grilles.partage.map((v, i) => Bx(X(50 * i), 260, 150, 80, peche, rouge, 2) + (i < 3 ? T(X(50 * i + 25), 314, v, { c: rouge, s: 36 }) : '')).join('') +
    [50, 100, 150].map((m) => Lg(X(m), 226, X(m), 254, gris, 4)).join('') + pied('shared by overlap: 300 W stay 300 W', 450, 38, vert) + pied('read at the centres: 307 W', 525, 38, rouge);
}

// ——— Chapitre 5 ———
{
  let g = '';
  for (let i = 0; i < 10; i++) g += Bx(60 + i * 30, 130, 26, 320, peche, rouge, 0).replace('stroke-width="4"', 'stroke-width="2"') + Bx(86 + i * 30, 130, 4, 320, violet, 'none', 0);
  F['22-toles'] = titre('40 sheets, 40 films of glue') + g + T(210, 500, '20 mm, 10 of 40 drawn', { c: gris, s: 32 }) + Fl(385, 290, 495, 290, encre, 8) + Bx(520, 130, 220, 320, menthe, vert, 0) + T(630, 280, 'one', { c: vert, s: 44 }) + T(630, 335, 'material', { c: vert, s: 44 }) + pied('same heat through, far fewer cells', 562, 38, encre);
}
{
  const tas = (x, y) => [0, 1, 2, 3].map((i) => Bx(x + i * 55, y, 44, 200, peche, rouge, 0) + Bx(x + 44 + i * 55, y, 11, 200, violet, 'none', 0)).join('');
  F['23-deux-moyennes'] = titre('along the sheets or across them') + tas(100, 170) + tas(480, 170) + Fl(210, 400, 210, 140, encre, 10) + Fl(450, 270, 735, 270, encre, 10) + T(210, 465, '48', { c: vert, s: 60 }) + T(590, 465, '4.6', { c: rouge, s: 60 }) + T(210, 515, 'along', { s: 38 }) + T(590, 515, 'across', { s: 38 }) + pied('W per metre and per °C', 565, 34);
}
{
  const R = repere(0, 20, 0, 12, { x: 100, y: 110, l: 640, h: 360 });
  const [x, y] = L.homogene.profil;
  F['24-verifier'] = titre('10 sheets against the mean') + R.axes + marques(R, 0, [0, 20], [4, 12]) + Ch(suite(0, 20, 80, (u) => R.p(u, (10.96 * 4 * u * (20 - u)) / 400)), vert, 6, tirets) + Ch(x.map((u, i) => R.p(u, y[i])), rouge, 6) + Ch(suite(0, 20, 40, (u) => R.p(u, (1.04 * 4 * u * (20 - u)) / 400)), gris, 5) +
    T(400, 330, 'sheets, one by one', { c: rouge, s: 34 }) + T(400, 380, 'dashed: series mean', { c: vert, s: 34 }) + T(420, 428, 'wrong mean', { c: gris, s: 32 }) + T(110, 98, '°C above the faces', { c: gris, s: 30, ...S }) + pied('depth, mm', 562, 34);
}
{
  let g = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g += Bx(70 + i * 75, 140 + j * 75, 75, 75, peche, 'none', 0) + Bx(88.75 + i * 75, 158.75 + j * 75, 37.5, 37.5, '#fff', gris, 0).replace('stroke-width="4"', 'stroke-width="2"');
  F['25-cellule'] = titre('calculate one cell, use it everywhere', 38) + g + Bx(70, 140, 300, 300, 'none', rouge, 0) + Bx(520, 170, 200, 200, peche, rouge, 0) + Bx(570, 220, 100, 100, '#fff', gris, 0) + [195, 345].map((y) => Fl(440, y, 512, y, encre, 6)).join('') + Fl(385, 270, 500, 270, gris, 7) + T(620, 282, 'air', { c: gris, s: 34 }) +
    T(220, 495, '25% holes', { s: 36 }) + T(620, 425, 'keeps 58%', { c: vert, s: 42 }) + T(620, 475, 'not 75%', { c: rouge, s: 38 }) + pied('steel 50, so about 29 W per metre and per °C', 560, 33);
}
{
  const R = repereLog(1, 100, 0.1, 10, { z: { x: 120, y: 110, l: 600, h: 350 } });
  const e = Object.entries(L.homogene.ecarts).map(([n, v]) => [Number(n), v]);
  F['26-limites'] = titre('twice as many sheets, half the gap') + R.grille + R.axes + Ch(e.map(([n, v]) => R.p(n, v)), bleu, 6) + e.map(([n, v]) => Pt(...R.p(n, v), bleu, 11)).join('') + halo(T(R.X(5) - 18, R.Y(3.46) + 40, '3.5 °C', { c: bleu, s: 36, ...D })) + halo(T(R.X(40) - 20, R.Y(0.47) + 32, '0.5 °C', { c: bleu, s: 36, ...D })) + T(106, R.Y(1) + 11, '1', { c: gris, s: 32, ...D }) + T(106, R.Y(10) + 11, '10', { c: gris, s: 32, ...D }) + [1, 10, 100].map((v) => T(R.X(v), 502, v, { c: gris, s: 32 })).join('') + T(120, 98, 'worst gap, °C', { c: gris, s: 32, ...S }) + pied('number of sheets in 20 mm', 560);
}
{
  const b = (x, y, t, c, f) => Bx(x, y, 230, 90, f, c) + T(x + 115, y + 58, t, { c, s: 42 });
  F['27-viscosite'] = titre('heat changes the water too') + b(285, 100, 'heat', rouge, peche) + b(530, 340, 'solid', violet, lilas) + b(40, 340, 'water', bleu, ciel) + Fl(520, 175, 640, 330, rouge, 8) + Fl(520, 385, 280, 385, violet, 8) + Fl(90, 330, 275, 140, bleu, 8) +
    Fl(345, 200, 215, 332, '#c26a00', 13) + T(305, 292, 'viscosity', { c: '#a35400', s: 40, ...S }) + T(400, 500, '69 °C becomes 55 °C', { c: vert, s: 46 }) + pied('gain 1.12 becomes 1.45', 560, 40, violet);
}
{
  const b = (y, n, t, c, f) => Bx(60, y, 680, 82, f, c) + T(100, y + 55, n, { c, s: 42 }) + T(150, y + 54, t, { c, s: 36, ...S });
  F['28-reponse'] = titre('start with the arrows') + b(95, 1, 'draw the loop', encre, '#eef1f6') + b(195, 2, 'gain = 3 × 0.119 / 0.319 = 1.12', violet, lilas) + b(295, 3, 'too strong: half way, or a block', rouge, peche) + b(395, 4, 'check: 300 W in, 300 W out', bleu, ciel) + T(400, 548, '69 °C at fixed viscosity', { c: vert, s: 46 });
}
export default F;
