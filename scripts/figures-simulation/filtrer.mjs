import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, cercle } from './outils.mjs';
import { butterworth, choc, convoluer, coupeBande, filtrer, fir, gain, gainFir, retard } from '../../src/lib/simulateurs/lecons/filtrer.ts';

// Couleurs : vraie valeur en vert, bourdonnement et ce qui abîme en rouge, sortie ou gain en bleu, second filtre en violet.
const S = {};
const E = { a: 'end' }, D = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const PI = Math.PI;
const rep0 = (x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, axes: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) }; };
const C = (R, a, b, f, c = bleu, e = 6, d = '', n = 400) => Ch(suite(a, b, n, (t) => R.p(t, f(t))), c, e, d);
const L = (R, y, de, a, c = bleu, e = 6, x = (n) => n, d = '') => Ch(y.slice(de, a + 1).map((v, i) => R.p(x(de + i), v)), c, e, d);

const t = Array.from({ length: 2600 }, (_, n) => n / 1000);
const lente = t.map((v) => 10 + 3 * Math.sin(2 * PI * v) + Math.sin(2 * PI * 8 * v));
const parasite = t.map((v) => 0.5 * Math.sin(2 * PI * 50 * v + 1) + 0.15 * Math.sin(2 * PI * 150 * v + 2));
const coup = t.map((v) => choc(v, 1));
const H = fir(101, 27.5), B5 = butterworth(5, 17), moy = Array(20).fill(1 / 20);
const gB = (f) => gain(B5, f);

{ // la mesure et la vraie force
  const z = { x: 80, y: 95, l: 670, h: 330 }, R = repere(1, 1.5, 7, 15, z);
  const mes = t.map((_, n) => lente[n] + parasite[n]);
  S['01-bourdonnement'] = titre('a slow force, and the mains on top') + R.axes + L(R, mes, 1000, 1500, rouge, 4, (n) => n / 1000) + L(R, lente, 1000, 1500, vert, 7, (n) => n / 1000)
    + T(750, 130, 'measured', { ...E, c: rouge }) + T(110, 400, 'true force', { ...D, c: vert }) + T(68, 122, '15 N', { ...E, s: 28 }).replace('x="68"', 'x="74"') + T(74, 428, '7', { ...E, s: 28 }) + T(750, 465, '0.5 s', { ...E, s: 30 })
    + T(400, 520, 'hum: ±0.5 N at 50 Hz, ±0.15 N at 150 Hz', { c: rouge, s: 33 }) + bas('sometimes, a shock of 6 N comes too', 32);
}
{ // repliement de 50 Hz vers 10 Hz
  const z = { x: 60, y: 100, l: 690, h: 300 }, R = rep0(0, 0.3, -1.25, 1.25, z);
  S['02-avant'] = titre('40 points per second: 50 Hz becomes 10 Hz', 36) + R.axes + C(R, 0, 0.3, (v) => Math.sin(2 * PI * 50 * v + 0.6), rouge, 3, '', 900) + C(R, 0, 0.3, (v) => Math.sin(2 * PI * 10 * v + 0.6), bleu, 6)
    + suite(0, 12, 12, (n) => Pt(...R.p(n / 40, Math.sin(2 * PI * 10 * n / 40 + 0.6)), encre, 10)).join('') + T(750, 440, '0.3 s', { ...E, s: 30 })
    + T(60, 445, 'thin: true hum, 50 Hz', { ...D, c: rouge, s: 32 }) + T(60, 490, 'thick: what the points show, 10 Hz', { ...D, c: bleu, s: 32 }) + bas('so filter before taking the points', 36, 560);
}
{ // passe-bas et coupe-bande
  const vue = (y, f, c, nom, garde) => { const R = repere(0, 100, 0, 1.15, { x: 90, y, l: 400, h: 150 }); return R.axes + Lg(R.X(50), y, R.X(50), y + 150, rouge, 4, '10 9') + C(R, 0, 100, f, c, 7) + T(520, y + 60, nom, { ...D, c, s: 38 }) + T(520, y + 110, garde, { ...D, s: 30 }) + T(80, R.Y(1) + 10, '1', { ...E, s: 30 }) + T(80, y + 156, '0', { ...E, s: 30 }); };
  const cb = [coupeBande(50, 5)];
  S['03-types'] = titre('gain: how much of each frequency stays') + vue(100, gB, bleu, 'low-pass', 'keeps the slow') + vue(330, (f) => gain(cb, f), violet, 'band-stop', 'removes one band') + T(290, 535, 'hum: 50 Hz', { c: rouge, s: 32 });
}
{ // gabarit
  const z = { x: 90, y: 120, l: 650, h: 330 }, R = repere(0, 70, 0, 1.15, z);
  S['04-gabarit'] = titre('the specification comes before the filter') + Bx(R.X(0), 120, R.X(10) - R.X(0), R.Y(1.03) - 120, peche, 'none', 0) + Bx(R.X(0), R.Y(0.97), R.X(10) - R.X(0), R.Y(0) - R.Y(0.97), peche, 'none', 0) + Bx(R.X(45), 120, R.X(70) - R.X(45), R.Y(0.03) - 120, peche, 'none', 0)
    + R.axes + C(R, 0, 70, (f) => gainFir(H, f), bleu, 7) + T(R.X(5) + 2, 300, 'pass', { s: 32, c: vert }) + T(R.X(5) + 2, 340, '± 1 %', { s: 30, c: vert }) + T(R.X(57.5), 260, 'stop', { s: 34, c: vert }) + T(R.X(57.5), 305, 'at most 0.01', { s: 32, c: vert }) + T(R.X(33), 180, 'transition', { s: 32, c: gris })
    + [[0, '0'], [10, '10'], [45, '45 Hz']].map(([v, s]) => T(R.X(v), 490, s, { s: 30 })).join('') + bas('orange: the gain must not go there', 34, 555, { c: rouge });
}
{ // mesurer le dégât
  const mes = t.map((_, n) => lente[n] + parasite[n]), vue = (y0, y, c, e) => { const R = repere(1, 1.4, 7, 14.5, { x: 60, y: y0, l: 330, h: 170 }); return R.axes + L(R, y, 1000, 1400, c, e, (n) => n / 1000) + L(R, lente, 1000, 1400, vert, 4, (n) => n / 1000, '12 9'); };
  const y = convoluer(H, mes);
  S['05-erreur'] = titre('is it damaged? compare with the known truth', 35) + vue(110, mes, rouge, 4) + vue(330, y.slice(50), '#8fb0e0', 13) + T(420, 170, 'before the filter', { ...D, c: rouge }) + T(420, 218, 'typical gap: 0.37 N', { ...D, s: 32 }) + T(420, 390, 'after a filter', { ...D, c: bleu }) + T(420, 438, 'typical gap: ?', { ...D, s: 32 }) + bas('dashed: the true force, known in this test', 34, 556, { c: vert });
}
{ // moyenne sur un tour
  const z = { x: 70, y: 110, l: 670, h: 270 }, R = rep0(0, 40, -1.2, 1.2, z), f = (n) => Math.sin((2 * PI * n) / 20 + 0.4);
  S['06-moyenne'] = titre('average the last 20 points: one turn of 50 Hz', 35) + Bx(R.X(9.5), 110, R.X(29.5) - R.X(9.5), 270, lilas, violet, 0) + R.axes + C(R, 0, 40, f, rouge, 4) + suite(0, 40, 40, (n) => Pt(...R.p(n, f(n)), n >= 10 && n < 30 ? violet : gris, 8)).join('')
    + T(R.X(19.5), 425, '20 ms', { c: violet, s: 36 }) + T(740, 425, '40 ms', { ...E, s: 30 }) + T(400, 490, 'as much above as below: the average is 0', { s: 34 }) + bas('100 Hz: 2 whole turns.  150 Hz: 3 whole turns', 33, 550);
}
{ // la moyenne : gain et choc
  const R = repere(0, 200, 0, 1.1, { x: 80, y: 110, l: 290, h: 300 }), Q = repere(960, 1060, 0, 6.5, { x: 460, y: 110, l: 290, h: 300 }), y = convoluer(moy, coup);
  S['07-trop'] = titre('20 ms average: the hum goes, and more') + R.axes + C(R, 0, 200, (f) => gainFir(moy, f), bleu, 5) + [50, 100, 150].map((f) => Pt(...R.p(f, 0), rouge, 10)).join('') + T(95, 455, '10 Hz: 0.94 stays', { ...D, s: 30, c: bleu }) + T(225, 500, 'red: 50, 100, 150 Hz', { s: 30, c: rouge }) + T(68, R.Y(1) + 10, '1', { ...E, s: 30 }) + T(230, 160, 'gain', { ...D, c: bleu })
    + Q.axes + L(Q, coup, 960, 1060, vert, 6) + L(Q, y, 960, 1060, bleu, 6) + T(Q.X(1006), 150, '6 N', { ...D, c: vert }) + T(Q.X(1022), 260, '3.6 N', { ...D, c: bleu }) + T(605, 455, 'the shock, 100 ms', { s: 30 }) + bas('it fails our specification', 34, 560);
}
{ // sinus cardinal coupé
  const c = 27.5, s = (k) => (k === 0 ? (2 * c) / 1000 : Math.sin((2 * PI * c * k) / 1000) / (PI * k));
  const R = rep0(-110, 110, -0.015, 0.06, { x: 40, y: 95, l: 720, h: 200 }), Q = repere(0, 70, 0, 1.15, { x: 80, y: 360, l: 420, h: 150 }), h0 = fir(101, c, false);
  S['08-sinc'] = titre('the ideal filter never ends, so we cut it') + Bx(R.X(-50), 95, R.X(50) - R.X(-50), 200, lilas, 'none', 0) + Lg(40, R.Y(0), 760, R.Y(0), gris, 3) + C(R, -110, 110, s, bleu, 5) + T(R.X(18), 135, 'keep 101', { ...D, c: violet, s: 32 })
    + T(400, 335, 'its gain, once cut:', { s: 32 }).replace('x="400"', 'x="225"') + Q.axes + C(Q, 0, 70, (f) => gainFir(h0, f), rouge, 6) + T(530, 420, 'ripples: 10 %', { ...D, c: rouge }) + T(530, 468, 'at 45 Hz: 27 dB', { ...D, c: rouge, s: 30 }) + T(68, Q.Y(1) + 10, '1', { ...E, s: 30 }) + T(500, 550, '70 Hz', { ...E, s: 30 });
}
{ // fenêtre
  const R = rep0(0, 100, -0.012, 0.06, { x: 50, y: 110, l: 300, h: 190 }), h0 = fir(101, 27.5, false), w = (k) => 0.54 - 0.46 * Math.cos((2 * PI * k) / 100);
  const z = { x: 90, y: 350, l: 420, h: 170 }, Q = repere(0, 100, -80, 5, z), dB = (h) => (f) => Math.max(-79, 20 * Math.log10(gainFir(h, f)));
  const P = rep0(0, 100, -0.012, 0.06, { x: 440, y: 110, l: 300, h: 190 });
  S['09-fenetre'] = titre('fade the ends gently: a window') + R.axes + L(R, h0, 0, 100, rouge, 5) + C(R, 0, 100, (k) => 0.055 * w(k), violet, 5, '12 9') + T(395, 215, '→', { s: 50 }) + P.axes + L(P, H, 0, 100, bleu, 6) + T(60, 330, 'dashed: window', { ...D, c: violet, s: 30 })
    + Q.axes + C(Q, 0, 100, dB(h0), rouge, 4, '', 700) + C(Q, 0, 100, dB(H), bleu, 5, '', 700) + T(530, 400, 'cut: 27 dB', { ...D, c: rouge, s: 32 }) + T(530, 450, 'Hamming: 52 dB', { ...D, c: bleu, s: 32 }) + T(80, 362, '0 dB', { ...E, s: 28 }) + T(80, 520, '−80', { ...E, s: 28 }) + T(510, 558, '100 Hz', { ...E, s: 28 }) + T(530, 500, 'weakening', { ...D, s: 30, c: gris });
}
{ // longueur
  const z = { x: 90, y: 110, l: 650, h: 330 }, R = repere(0, 70, 0, 1.15, z);
  S['10-longueur'] = titre('more points, a steeper fall') + R.axes + Lg(R.X(10), 110, R.X(10), 440, clair, 5) + Lg(R.X(45), 110, R.X(45), 440, clair, 5) + [[41, rouge], [101, bleu], [301, vert]].map(([N, c]) => { const h = fir(N, 27.5); return C(R, 0, 70, (f) => gainFir(h, f), c, 6); }).join('')
    + T(R.X(46.5), 190, '41 points: fails', { ...D, c: rouge, s: 32 }) + T(R.X(46.5), 240, '101: passes', { ...D, c: bleu, s: 32 }) + T(R.X(46.5), 290, '301: passes', { ...D, c: vert, s: 32 }) + T(78, R.Y(1) + 10, '1', { ...E, s: 30 }) + T(R.X(10), 480, '10 Hz', { s: 30 }) + T(R.X(45), 480, '45 Hz', { s: 30 }) + bas('N ≈ 3 × 1000 / 35 = 86, then check', 36, 555);
}
{ // symétrie et retard
  const R = rep0(0, 100, -0.012, 0.06, { x: 70, y: 100, l: 660, h: 190 }), Q = repere(900, 1200, 7, 15, { x: 70, y: 350, l: 660, h: 140 }), y = convoluer(H, lente);
  S['11-symetrie'] = titre('same weights left and right: one delay for all', 35) + R.axes + Lg(R.X(50), 95, R.X(50), 290, violet, 4, '10 9') + H.map((v, k) => (k % 2 ? '' : Pt(...R.p(k, v), bleu, 6))).join('') + T(R.X(62), 150, 'middle: 50', { ...D, c: violet, s: 32 }) + T(70, 325, '0', { s: 30 }) + T(730, 325, '100', { s: 30 })
    + Q.axes + L(Q, lente, 900, 1200, vert, 5) + L(Q, y, 900, 1200, bleu, 6) + T(110, 385, 'force', { ...D, c: vert, s: 32 }) + T(735, 478, 'output, 50 ms later', { ...E, c: bleu, s: 30 }) + bas('(101 − 1) / 2 = 50 points', 36, 556);
}
{ // récurrence : boucle
  const h = suite(0, 14, 14, (n) => 0.2 * 0.8 ** n), R = repere(-0.5, 14.5, 0, 0.22, { x: 90, y: 340, l: 620, h: 150 });
  S['12-recursif'] = titre('the output is used again') + Fl(40, 160, 150, 160, vert) + boite(160, 110, 300, 100, '0.2 x + 0.8 y', encre, ciel, 38) + Fl(470, 160, 760, 160, bleu) + T(95, 140, 'x', { c: vert, s: 38 }) + T(720, 140, 'y', { c: bleu, s: 38 })
    + Ch([[600, 160], [600, 265], [310, 265]], bleu, 6) + Fl(310, 265, 310, 216, bleu) + T(455, 250, 'one point later', { s: 30, c: bleu }) + R.axes + h.map((v, n) => Lg(R.X(n), R.Y(0), R.X(n), R.Y(v), bleu, 6) + Pt(R.X(n), R.Y(v), bleu, 9)).join('') + T(420, 380, 'after one blow: × 0.8 each time', { s: 32 }) + bas('never quite zero: an infinite response', 34, 556);
}
{ // Butterworth, quatre ordres
  const z = { x: 90, y: 105, l: 650, h: 350 }, R = repere(0, 70, 0, 1.1, z), l = [[1, gris], [2, vert], [4, violet], [8, bleu]];
  S['13-butterworth'] = titre('Butterworth, cut-off 20 Hz: flat, then falling', 35) + R.axes + Lg(R.X(20), 105, R.X(20), 455, clair, 5) + Lg(R.X(50), 105, R.X(50), 455, rouge, 4, '10 9') + l.map(([m, c]) => C(R, 0, 70, (f) => gain(butterworth(m, 20), f), c, 6)).join('') + Pt(...R.p(20, 0.7071), encre, 11)
    + T(R.X(21.5), R.Y(0.75), '0.71 for all', { ...D, s: 32 }) + halo(T(R.X(62), R.Y(0.4), 'order 1', { c: gris, s: 30 })) + halo(T(R.X(62), R.Y(0.18), 'order 2', { c: vert, s: 30 })) + T(R.X(11), R.Y(0.45), 'order 8', { c: bleu, s: 30 }) + T(R.X(20), 495, '20 Hz', { s: 30 }) + T(R.X(50), 495, 'hum, 50 Hz', { s: 30, c: rouge }) + T(78, R.Y(1) + 10, '1', { ...E, s: 30 }) + bas('purple: order 4.  steeper, but at what price?', 34, 558);
}
{ // sections
  const y = filtrer(butterworth(12, 5), Array(1000).fill(1)), R = repere(0, 1000, 0, 1.4, { x: 80, y: 370, l: 400, h: 130 });
  S['14-sections'] = titre('order 12, cut-off 5 Hz: two ways to write it', 35) + boite(50, 110, 520, 90, 'one big fraction', rouge, peche, 38) + T(600, 150, 'more than', { ...D, c: rouge, s: 32 }) + T(600, 190, '1,000,000 N', { ...D, c: rouge, s: 32 })
    + suite(0, 5, 5, (i) => Bx(50 + i * 88, 275, 80, 50, menthe, vert, 10)).join('') + T(310, 257, 'six sections of order 2', { c: vert, s: 34 }) + T(600, 312, '1.000 N', { ...D, c: vert, s: 38 }) + R.axes + L(R, y, 0, 1000, vert, 6) + T(500, 420, 'input: 1 N', { ...D, s: 32 }) + T(500, 465, 'output: 1 N', { ...D, s: 32, c: vert }) + T(480, 540, '1 s', { ...E, s: 30 });
}
{ // coupe-bande : plan z et gain
  const U = cercle(200, 290, 140), a = (18 * PI) / 180, P = (m, s) => U.p(s * a, 140 * m), rond = ([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${vert}" stroke-width="6"/>`;
  const R = repere(40, 60, 0, 1.1, { x: 460, y: 130, l: 290, h: 290 });
  S['15-coupe-bande'] = titre('a band-stop: narrow or wide?') + U.axes(165) + U.trait(gris, 5) + [1, -1].map((s) => rond(P(1, s)) + croix(...P(0.8, s), 11)).join('') + T(200, 485, 'o zero: 50 Hz gives 0', { s: 30, c: vert }) + T(200, 528, '× pole, just inside', { s: 30, c: rouge })
    + R.axes + C(R, 40, 60, (f) => gain([coupeBande(50, 30)], f), bleu, 6) + C(R, 40, 60, (f) => gain([coupeBande(50, 5)], f), violet, 6) + T(605, 112, 'gain, 40 to 60 Hz', { s: 30 }) + T(605, 465, 'Q = 30: 1.7 Hz wide', { c: bleu, s: 30 }) + T(605, 508, 'Q = 5: 10 Hz wide', { c: violet, s: 30 }) + bas('left: pole drawn too far in, to be seen', 28, 578, { c: gris });
}
{ // traînée
  const vue = (y0, Q, c, a) => { const y = filtrer([coupeBande(50, Q)], coup), R = rep0(950, 1300, -1, 1, { x: 60, y: y0, l: 440, h: 170 }); const dessin = L(R, y, 950, 1300, c, 4); return `<clipPath id="k${Q}"><rect x="60" y="${y0}" width="440" height="170"/></clipPath>` + R.axes + `<g clip-path="url(#k${Q})">${dessin}</g>` + T(520, y0 + 50, a[0], { ...D, c, s: 34 }) + T(520, y0 + 95, a[1], { ...D, s: 30 }) + T(520, y0 + 137, a[2], { ...D, s: 30 }); };
  S['16-trainee'] = titre('after a shock, the filter keeps ringing') + vue(105, 30, bleu, ['narrow, Q = 30', '±0.14 N', 'after 100 ms']) + vue(320, 5, violet, ['wide, Q = 5', 'dips to −0.74 N', 'then fades']) + T(500, 535, '0.35 s', { ...E, s: 30 }) + bas('zoom: from −1 to 1 N. the true force is back to 0', 32, 580);
}
{ // retard de groupe
  const z = { x: 100, y: 110, l: 640, h: 330 }, R = repere(0, 30, 0, 60, z);
  S['17-groupe'] = titre('group delay: how late, at each frequency') + Bx(R.X(0), 110, R.X(10) - R.X(0), 330, menthe, 'none', 0) + R.axes + Lg(R.X(0), R.Y(50), R.X(30), R.Y(50), violet, 7) + C(R, 0.2, 30, (f) => retard(B5, f), bleu, 7)
    + T(R.X(30), R.Y(50) - 16, 'FIR, 101 points: 50 ms', { ...E, c: violet, s: 32 }) + T(R.X(18.6), R.Y(12), 'Butterworth 5', { ...E, c: bleu, s: 32 }) + T(R.X(1), R.Y(30) + 42, '30 ms', { ...D, c: bleu, s: 32 }) + T(88, 450, '0', { ...E, s: 30 }) + T(R.X(10), 482, '10', { s: 30 }) + T(740, 482, '30 Hz', { ...E, s: 30 }) + bas('green: the pass band, 0 to 10 Hz', 34, 555, { c: vert });
}
{ // forme du choc
  const a = convoluer(H, coup), b = filtrer(B5, coup), R = rep0(900, 1200, -1.2, 6.4, { x: 70, y: 100, l: 680, h: 370 });
  S['18-forme'] = titre('the same shock, through two filters') + R.axes + L(R, coup, 900, 1200, vert, 5) + L(R, a, 900, 1200, violet, 6) + L(R, b, 900, 1200, bleu, 6) + T(R.X(1012), 130, 'true, 6 N', { ...D, c: vert }) + T(R.X(1068), 235, 'FIR: 3.6 N, symmetric', { ...D, c: violet, s: 31 }) + T(735, 325, 'Butterworth: 2.7 N,', { ...E, c: bleu, s: 31 }) + T(735, 365, 'then a dip', { ...E, c: bleu, s: 31 }) + T(750, 510, '0.3 s', { ...E, s: 30 }) + bas('Butterworth: its frequencies come out at different times', 28, 564);
}
{ // deux sens
  const un = filtrer(B5, coup), deux = filtrer(B5, [...un].reverse()).reverse(), R = rep0(860, 1200, -1.2, 6.4, { x: 70, y: 100, l: 680, h: 370 });
  S['19-deux-sens'] = titre('forward, then backward: no delay, but…') + R.axes + Lg(R.X(1000), 100, R.X(1000), 470, clair, 4) + L(R, coup, 860, 1200, vert, 5) + L(R, un, 860, 1200, gris, 4, (n) => n, '12 10') + L(R, deux, 860, 1200, bleu, 7) + T(R.X(1012), 130, 'true, 6 N', { ...D, c: vert }) + T(R.X(1015), 270, 'both ways: 2.5 N', { ...D, c: bleu, s: 32 }) + T(735, 350, 'one way: late', { ...E, c: gris, s: 32 })
    + T(80, 340, 'moves before', { ...D, c: rouge, s: 30 }) + T(80, 376, 'the shock', { ...D, c: rouge, s: 30 }) + Fl(220, 385, R.X(955), R.Y(-0.3) - 14, rouge, 5) + T(750, 510, '0.34 s', { ...E, s: 30 }) + bas('it uses the future: never in real time', 34, 564);
}
{ // départ
  const y = filtrer(B5, Array(300).fill(10)), R = repere(0, 250, 0, 13, { x: 100, y: 100, l: 640, h: 370 });
  S['20-depart'] = titre('constant force of 10 N, filter just switched on', 35) + R.axes + Lg(R.X(0), R.Y(10), R.X(250), R.Y(10), vert, 5, '14 10') + L(R, y, 0, 250, bleu, 7) + T(740, R.Y(10) + 45, 'true: 10 N', { ...E, c: vert }) + T(R.X(66), R.Y(11.5), 'up to 11.3 N', { ...D, c: bleu }) + T(R.X(40), R.Y(2), 'starts from 0', { ...D, c: bleu }) + T(88, R.Y(10) + 10, '10', { ...E, s: 30 }) + T(88, 480, '0', { ...E, s: 30 }) + T(740, 510, '250 ms', { ...E, s: 30 }) + bas('settled within 0.1 N after 130 ms', 34, 564);
}
{ // réponse : deux cas
  S['21-reponse'] = titre('which filter? it depends on the force') + Bx(40, 95, 345, 390, menthe, vert) + Bx(415, 95, 345, 390, ciel, bleu) + T(212, 150, 'slow force only', { c: vert }) + T(588, 150, 'with a shock', { c: bleu }) + T(212, 225, 'low-pass FIR', { s: 38 }) + T(588, 225, 'two band-stops', { s: 38 }) + T(212, 300, 'gap 0.37 → 0.011 N', { s: 31 }) + T(588, 300, 'peak 6 → 5.89 N', { s: 31 }) + T(212, 370, 'price: 50 ms late', { s: 32, c: rouge }) + T(588, 370, 'price: a trail', { s: 32, c: rouge })
    + (() => { const R = repere(1000, 1400, 7, 14.5, { x: 80, y: 395, l: 265, h: 75 }), Q = rep0(960, 1200, -1, 6.2, { x: 455, y: 392, l: 265, h: 82 }); return L(R, convoluer(H, lente).slice(50), 1000, 1400, bleu, 5) + L(Q, filtrer([coupeBande(50, 30), coupeBande(150, 90)], coup), 960, 1200, bleu, 4); })() + bas('protect the cables, and filter before sampling', 33, 550);
}
/** Image en carreaux de gris : `f(x, y)` entre 0 et 255, un chemin par niveau. */
function carreaux(x0, y0, c, n, m, f) {
  const l = new Map();
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const g = Math.max(0, Math.min(255, Math.round(f(x, y) / 15) * 15)); if (!l.has(g)) l.set(g, []); l.get(g).push(`M${+(x0 + x * c).toFixed(2)} ${+(y0 + y * c).toFixed(2)}h${c + 0.3}v${c + 0.3}h-${c + 0.3}z`); }
  return [...l].map(([g, d]) => `<path fill="rgb(${g},${g},${g})" d="${d.join('')}"/>`).join('');
}
const piece = (x, y) => 50 + 100 * Math.min(1, Math.max(0, 60.5 - Math.hypot(x - 128, y - 128)));
const trame = (x, y) => 20 * Math.cos((2 * PI * (40.3 * x + 24.4 * y)) / 256);
{ // FFT 2D
  S['22-fft2'] = titre('a woven pattern: one pair of points') + carreaux(50, 105, 6.6, 50, 50, (x, y) => piece(x + 60, y + 60) + trame(x + 60, y + 60)) + T(215, 475, 'part of the image', { s: 32 })
    + Bx(430, 105, 330, 330, '#f1f5fb', gris, 0) + Lg(430, 270, 760, 270, clair, 4) + Lg(595, 105, 595, 435, clair, 4) + Pt(595, 270, encre, 13) + Pt(595 + 40 * 2.6, 270 + 24 * 2.6, rouge, 13) + Pt(595 - 40 * 2.6, 270 - 24 * 2.6, rouge, 13)
    + T(735, 380, '(40, 24)', { ...E, c: rouge, s: 32 }) + T(445, 170, '(−40, −24)', { ...D, c: rouge, s: 32 }) + T(610, 250, 'mean', { ...D, s: 30 }) + T(595, 475, 'its frequencies', { s: 32 }) + bas('turns across the width, turns down the height', 33, 550);
}
{ // écart selon le rayon effacé (valeurs de scripts/simulation/filtrer.py)
  const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/filtrer.json', import.meta.url), 'utf8'));
  const v = ref.trame.slice(1).map((q) => [q.rayon, q.ecart]), w = ref.trame.slice(1).map((q) => [q.rayon, q.milieu]), R = repere(0, 32, 0, 8, { x: 100, y: 110, l: 640, h: 330 });
  S['23-trame'] = titre('how large a hole around each point?') + R.axes + Ch(v.map((p) => R.p(...p)), bleu, 6) + v.map((p) => Pt(...R.p(...p), bleu, 11)).join('') + Ch(w.map((p) => R.p(...p)), vert, 6) + w.map((p) => Pt(...R.p(...p), vert, 11)).join('') + T(R.X(2.5), 140, 'too small: some pattern stays', { ...D, c: rouge, s: 32 }) + T(745, 210, 'too large: the edge goes', { ...E, c: rouge, s: 32 }) + T(R.X(7.5), 285, 'whole image: best 16', { ...D, c: bleu, s: 30 }) + T(R.X(4), 427, 'without its border: best 8', { ...D, c: vert, s: 28 }) + T(90, R.Y(8) + 10, '8', { ...E, s: 30 }) + T(90, 450, '0', { ...E, s: 30 }) + T(R.X(16), 480, '16', { s: 30 }) + T(R.X(30), 480, '30', { s: 30 }) + bas('gap in grey levels, by radius of the hole', 33, 545);
}
{ // coupure brutale ou douce : ligne du milieu, calculée par sommes de sinusoïdes en deux dimensions
  const n = 256, c = (a) => { // spectre du disque, seulement les fréquences utiles
    const K = 60, F = []; const lx = []; for (let y = 0; y < n; y++) lx.push(Array.from({ length: n }, (_, x) => piece(x, y)));
    const cosi = Array.from({ length: n }, (_, i) => Math.cos((2 * PI * i) / n)), sini = Array.from({ length: n }, (_, i) => Math.sin((2 * PI * i) / n));
    const lignes = lx.map((l) => Array.from({ length: K + 1 }, (_, u) => l.reduce(([p, q], v, x) => [p + v * cosi[(u * x) % n], q - v * sini[(u * x) % n]], [0, 0])));
    for (let u = 0; u <= K; u++) for (let v = -K; v <= K; v++) { let p = 0, q = 0; for (let y = 0; y < n; y++) { const [e, f] = lignes[y][u], k = (((v * y) % n) + n) % n; p += e * cosi[k] + f * sini[k]; q += f * cosi[k] - e * sini[k]; } F.push([u, v, p, q]); }
    return (x) => { const s = (g) => F.reduce((r, [u, v, p, q]) => { const w = g(Math.hypot(u, v)); if (!w) return r; const k = (((u * x + v * 128) % n) + n) % n; return r + ((u ? 2 : 1) * w * (p * cosi[k] - q * sini[k])) / (n * n); }, 0); return [s(a[0]), s(a[1])]; };
  };
  const f = c([(d) => (d <= 20 ? 1 : 0), (d) => Math.exp(-Math.LN2 * (d / 20) ** 2)]), R = repere(150, 226, 30, 175, { x: 90, y: 100, l: 650, h: 370 }), xs = suite(150, 226, 76, (x) => x), v = xs.map((x) => f(Math.round(x)));
  S['24-rebonds'] = titre('an abrupt cut leaves waves near the edge') + Bx(R.X(150), 100, R.X(188) - R.X(150), 370, '#f1f5fb', 'none', 0) + R.axes + Ch(suite(150, 226, 760, (x) => R.p(x, piece(x, 128))), vert, 5) + Ch(xs.map((x, i) => R.p(x, v[i][0])), rouge, 5) + Ch(xs.map((x, i) => R.p(x, v[i][1])), bleu, 6)
    + T(R.X(190), 150, 'abrupt: 41 to 163', { ...D, c: rouge, s: 32 }) + T(R.X(192), 200, 'gentle: 50 to 150', { ...D, c: bleu, s: 32 }) + T(R.X(192), 250, 'true part', { ...D, c: vert, s: 32 }) + T(R.X(160), 330, 'inside', { s: 30 }).replace(/x="[^"]*"/, 'x="190"') + T(78, R.Y(150) + 10, '150', { ...E, s: 28 }) + T(78, R.Y(50) + 10, '50', { ...E, s: 28 }) + T(R.X(188), 510, 'edge', { s: 32 }) + bas('grey level on one line. numbers: whole image', 32, 564);
}
{ // séparable
  const g = suite(0, 14, 14, (i) => Math.exp(-((i - 7) ** 2) / 18)), gr = (v) => 255 - 215 * v;
  S['25-separable'] = titre('one table, or one row then one column') + carreaux(60, 130, 18, 15, 15, (x, y) => gr(g[x] * g[y])) + T(195, 450, '15 × 15 = 225', { c: rouge, s: 36 }) + T(400, 280, '=', { s: 56 }) + carreaux(460, 255, 18, 15, 1, (x) => gr(g[x])) + carreaux(746, 130, 18, 1, 15, (_, y) => gr(g[y])).replaceAll('M746', 'M742') + T(595, 340, 'row, then column', { s: 32 }) + T(600, 450, '15 + 15 = 30', { c: vert, s: 36 }) + T(400, 510, 'products for each pixel, same result', { s: 34 }) + bas('dark: large weight', 30, 565, { c: gris });
}
{ // bords
  const e = (q) => { const y = Array.from({ length: 24 }, (_, x) => { let s = 0, w = 0; for (let k = -12; k <= 12; k++) { const p = Math.exp(-(k * k) / 18); w += p; s += p * (x + k < 0 ? q : 100); } return s / w; }); return y; };
  const R = repere(0, 23, 0, 115, { x: 110, y: 110, l: 630, h: 350 }), a = e(0), b = e(100);
  S['26-bords'] = titre('a uniform image, 100 everywhere, then smoothed', 32) + R.axes + Ch(b.map((v, x) => R.p(x, v)), vert, 7) + Ch(a.map((v, x) => R.p(x, v)), rouge, 7) + Pt(...R.p(0, a[0]), rouge, 12) + T(R.X(1.2), R.Y(a[0]) + 34, '57 at the edge', { ...D, c: rouge }) + T(740, R.Y(100) - 18, 'mirror outside: stays 100', { ...E, c: vert }) + T(740, R.Y(75), 'zeros outside: too dark', { ...E, c: rouge }) + T(98, R.Y(100) + 10, '100', { ...E, s: 30 }) + T(98, 470, '0', { ...E, s: 30 }) + T(740, 500, '23 pixels from the edge', { ...E, s: 30 }) + bas('smoothing: 3 pixels wide (standard deviation)', 32, 560);
}
{ // vérifier : corrélation, puis autre jour
  const jour = (y, f, c, a, b) => { const R = rep0(0, 0.2, -0.6, 0.6, { x: 60, y, l: 330, h: 110 }), g = gain([coupeBande(49.8, 30)], f); return R.axes + C(R, 0, 0.2, (v) => 0.5 * g * Math.sin(2 * PI * f * v), c, 4) + T(420, y + 50, a, { ...D, s: 32 }) + T(420, y + 92, b, { ...D, c, s: 32 }); };
  S['27-verifier'] = titre('tuned on day 1, judged on day 2') + T(400, 108, 'narrow band-stop set at 49.8 Hz', { s: 33, c: gris }) + jour(135, 49.8, vert, 'day 1, mains at 49.8 Hz', 'hum left: 0 N') + jour(275, 50.1, rouge, 'day 2, mains at 50.1 Hz', 'hum left: ±0.17 N') + Bx(50, 415, 700, 130, lilas, violet) + T(400, 467, '100 filtered points', { s: 34 }) + T(400, 515, 'are not 100 independent measurements', { s: 33, c: violet });
}
export default S;
