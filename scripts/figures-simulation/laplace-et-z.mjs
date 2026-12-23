import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, cercle } from './outils.mjs';
import { coup, frequence, passage, pole } from '../../src/lib/simulateurs/lecons/laplace-et-z.ts';

// Couleurs : entrée (force) en violet, sortie et réponse en bleu, ce qui s’éteint ou est stable en vert, ce qui grandit en rouge.
const S = {};
const E = { a: 'end' }, D = { a: 'start' };
const titre = (t, s = 38) => T(400, 56, t, { s });
const bas = (t, s = 34, y = 572) => T(400, y, t, { s });
const h = (t) => coup(2, t);
const courbe = (R, a, b, f, c = bleu, e = 6, d = '') => Ch(suite(a, b, 400, (t) => R.p(t, f(t))), c, e, d);
/** Repère dont l’axe horizontal passe par zéro. */
const rep0 = (x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, axes: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) }; };
/** Plan complexe : axes, sans graduation. */
const plan = (x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, axes: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(R.X(0), z.y, R.X(0), z.y + z.h, gris, 4) }; };
const X = (x, y, c = rouge) => croix(x, y, 13, c);
const rond = (x, y, c = vert, k = 14) => `<circle cx="${x}" cy="${y}" r="${k}" fill="#fff" stroke="${c}" stroke-width="7"/>`;
/** La lame de code/02-limites.py, par RK4 : [temps, position en cm]. */
const lame = (v0) => { let y = 5, v = v0; const s = [[0, y]], dt = 0.002, a = (y, v) => 50 * y - 2 * y ** 3 - 2 * v;
    for (let i = 1; i <= 2000; i++) { const k1 = [v, a(y, v)], k2 = [v + dt / 2 * k1[1], a(y + dt / 2 * k1[0], v + dt / 2 * k1[1])], k3 = [v + dt / 2 * k2[1], a(y + dt / 2 * k2[0], v + dt / 2 * k2[1])], k4 = [v + dt * k3[1], a(y + dt * k3[0], v + dt * k3[1])];
      y += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); s.push([i * dt, y]); } return s; };
/** Suite de valeurs, en bâtons. */
const batons = (R, l, c) => l.map((v, n) => Lg(R.X(n), R.Y(0), R.X(n), R.Y(v), c, 6) + Pt(R.X(n), R.Y(v), c, 10)).join('');

{ // entrée, système, sortie
  const a = rep0(0, 2, -1.5, 1.5, { x: 40, y: 190, l: 170, h: 200 }), b = rep0(0, 2, -9, 9, { x: 590, y: 190, l: 170, h: 200 });
  S['01-systeme'] = titre('one force goes in, one motion comes out') + a.axes + Ch([a.p(0, 0), a.p(0.4, 0), a.p(0.4, 1.1), a.p(1.1, 1.1), a.p(1.1, 0), a.p(2, 0)], violet, 7) + Fl(220, 290, 262, 290) + Bx(270, 180, 250, 220, ciel, bleu)
    + T(395, 240, 'mass 1 kg', { s: 32 }) + T(395, 300, 'spring 100 N/m', { s: 30 }) + T(395, 360, 'friction 2 kg/s', { s: 30 }) + Fl(530, 290, 580, 290) + b.axes + courbe(b, 0, 2, (t) => h(t - 0.2) * 0.95)
    + T(125, 460, 'force x(t)', { c: violet }) + T(675, 460, 'position y(t)', { c: bleu }) + T(125, 505, 'in newtons', { s: 30, c: gris }) + T(675, 505, 'in metres', { s: 30, c: gris });
}
{ // linéaire et invariant
  const vue = (x, y, f, c) => { const R = rep0(0, 3, -18, 18, { x, y, l: 300, h: 170 }); return R.axes + courbe(R, 0, 3, f, c); };
  S['02-lineaire'] = titre('two tests for a system') + T(205, 125, 'twice the blow', { c: violet }) + T(595, 125, 'one second later', { c: violet })
    + vue(55, 150, h, clair.replace('dbe2ec', '8fb0e0')) + vue(55, 340, (t) => 2 * h(t), bleu) + vue(445, 150, h, '#8fb0e0') + vue(445, 340, (t) => h(t - 1), bleu)
    + T(250, 180, '× 1', { s: 32 }) + T(250, 370, '× 2', { s: 32 }) + T(640, 180, 'at 0 s', { s: 32 }) + T(660, 370, 'at 1 s', { s: 32 }) + bas('same shape: linear, and time-invariant');
}
{ // réponse impulsionnelle
  const z = { x: 100, y: 100, l: 640, h: 380 }, R = rep0(-0.3, 3, -8, 10, z);
  S['03-coup'] = titre('one blow of 1 N·s, and the mass tells its story', 34) + Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) + Ch([R.p(-0.3, 0), R.p(0, 0)], bleu, 7) + courbe(R, 0, 3, h, bleu, 7)
    + Fl(R.X(0), 480, R.X(0), R.Y(0) + 8, violet, 9) + T(R.X(0) + 16, 470, 'blow', { ...D, c: violet }) + Pt(...R.p(0.148, h(0.148)), encre) + T(R.X(0.148) + 22, R.Y(8.63) + 6, '8.6 cm at 0.15 s', { ...D })
    + [0, 1, 2, 3].map((v) => T(R.X(v), 522, `${v}${v === 3 ? ' s' : ''}`, { s: 30 })).join('') + T(88, R.Y(0) + 10, '0', { ...E, s: 30 }) + T(R.X(1.9), R.Y(-4), 'h(t), in cm', { c: bleu }) + bas('before the blow: nothing');
}
{ // découper la force en petits coups
  const z = { x: 60, y: 110, l: 680, h: 130 }, R = repere(0, 1.6, 0, 2.4, z), W = { x: 60, y: 290, l: 680, h: 220 }, Q = rep0(0, 1.6, -4, 4.6, W);

  const n = 6, du = 0.3 / n, morceau = (i, t) => 2 * du * h(t - (i + 0.5) * du), somme = (t) => suite(0, 599, 599, (i) => 2 * (0.3 / 600) * h(t - (i + 0.5) * (0.3 / 600))).reduce((a, b) => a + b, 0);
  S['04-convolution'] = titre('cut the force into small blows, add the responses', 33) + R.axes + suite(0, n - 1, n - 1, (i) => Bx(R.X(i * du) + 1, R.Y(2), du * 425 - 2, 2 * z.h / 2.4, lilas, violet, 2)).join('') + T(230, 170, 'force: 2 N during 0.3 s', { ...D, c: violet, s: 32 })
    + Q.axes + suite(0, n - 1, n - 1, (i) => courbe(Q, 0, 1.6, (t) => morceau(i, t), '#8fb0e0', 3)).join('') + courbe(Q, 0, 1.6, somme, bleu, 8) + T(340, 318, 'the sum: y(t)', { ...D, c: bleu, s: 34 }) + T(735, Q.Y(0) + 48, '1.6 s', { ...E, s: 30 }) + T(400, 572, 'thin lines: one response per small blow', { s: 32 });
}
{ // assez bref
  const z = { x: 90, y: 110, l: 650, h: 380 }, R = rep0(0, 1.5, -8, 10, z);
  const rect = (d) => (t) => suite(0, 299, 299, (i) => h(t - ((i + 0.5) * d) / 300) / 300).reduce((a, b) => a + b, 0);
  S['05-bref'] = titre('same impulse, 1 N·s: a short blow, a long push', 34) + R.axes + courbe(R, 0, 1.5, h, encre, 12, '2 20') + courbe(R, 0, 1.5, rect(0.01), bleu, 6) + courbe(R, 0, 1.5, rect(0.3), rouge, 6)
    + T(R.X(0.24), R.Y(8.2), 'during 0.01 s: 8.6 cm', { ...D, c: bleu }) + T(R.X(0.42), R.Y(5.4), 'during 0.3 s: 5.7 cm', { ...D, c: rouge }) + T(78, R.Y(0) + 10, '0', { ...E, s: 30 }) + T(735, 535, '1.5 s', { ...E, s: 30 }) + bas('dots: the perfect blow');
}
{ // la lame : coup doux, coup fort (mêmes équations que code/02-limites.py, par RK4)
  const z = { x: 100, y: 105, l: 640, h: 385 }, R = rep0(0, 4, -8, 7, z);
  S['06-limites'] = titre('a gentle blow does not foretell a hard one', 36) + R.axes + Lg(z.x, R.Y(-5), z.x + z.l, R.Y(-5), clair, 4) + Ch(lame(-1).map((p) => R.p(...p)), vert, 7) + Ch(lame(-40).map((p) => R.p(...p)), rouge, 6)
    + T(740, R.Y(5) - 20, 'gentle, 1 cm/s: it comes back', { ...E, c: vert }) + T(740, R.Y(-1.4), 'hard, 40 cm/s: it stays there', { ...E, c: rouge }) + T(88, R.Y(5) + 10, '5', { ...E, s: 30 }) + T(88, R.Y(-5) + 10, '−5', { ...E, s: 30 }) + T(88, R.Y(0) + 10, '0', { ...E, s: 30 }) + T(740, 530, '4 s', { ...E, s: 30 }) + bas('position of the two-position blade, in cm', 32);
}
{ // transformée de Laplace : l’aire sous le produit
  const vue = (x, f, c, aire) => { const R = repere(0, 2, 0, 1.1, { x, y: 170, l: 210, h: 220 }); return (aire ? `<path d="M${[R.p(0, 0), ...suite(0, 2, 100, (t) => R.p(t, f(t))), R.p(2, 0)].map((p) => p.join(' ')).join('L')}Z" fill="${menthe}"/>` : '') + R.axes + courbe(R, 0, 2, f, c); };
  S['07-laplace'] = titre('multiply by a fading curve, take the area', 36) + vue(35, (t) => Math.exp(-2 * t), bleu) + vue(295, (t) => Math.exp(-3 * t), violet) + vue(555, (t) => Math.exp(-5 * t), vert, true)
    + T(268, 290, '×', { s: 44 }) + T(530, 290, '=', { s: 44 }) + T(150, 150, 'signal', { c: bleu }) + T(405, 150, 's = 3', { c: violet }) + T(670, 150, 'product', { c: vert }) + T(150, 440, 'e^(−2t)', { c: bleu }) + T(405, 440, 'e^(−3t)', { c: violet }) + T(670, 440, 'area = 0.2', { c: vert }) + bas('one number for each s: the function X(s)', 34, 535);
}
{ // zone de convergence
  const vue = (x, p, t, c, ok) => { const z = { x, y: 170, l: 330, h: 290 }, R = plan(-5, 5, -4.4, 4.4, z); return Bx(R.X(p), 170, z.x + z.l - R.X(p), 290, ok ? menthe : peche, 'none', 0) + R.axes + Lg(R.X(p), 170, R.X(p), 460, c, 4, '12 10') + Lg(R.X(0), 170, R.X(0), 460, violet, 7) + X(R.X(p), R.Y(0)) + T(R.X(p) + (p < 0 ? -14 : 16), R.Y(-1.2) + 10, p < 0 ? '−2' : '2', { ...(p < 0 ? E : D), s: 32 }) + T(x + 165, 145, t, { s: 36 }); };
  S['08-zone'] = titre('where does the integral exist?') + vue(40, -2, 'signal e^(−2t)', vert, true) + vue(430, 2, 'signal e^(2t)', rouge, false) + T(205, 510, 'Fourier: allowed', { c: vert }) + T(595, 510, 'Fourier: no', { c: rouge }) + T(400, 566, 'coloured zone: convergence. purple: Fourier’s axis', { s: 31 });
}
{ // règle de dérivation
  S['09-derivee'] = titre('differentiating becomes multiplying') + boite(50, 130, 250, 100, 'y(t)', bleu, ciel, 44) + boite(500, 130, 250, 100, 'Y(s)', vert, menthe, 44) + Fl(310, 180, 490, 180) + T(400, 160, 'Laplace', { s: 32 })
    + boite(50, 350, 250, 100, 'y′(t)', bleu, ciel, 44) + boite(440, 350, 310, 100, 's · Y(s) − y(0)', vert, menthe, 38) + Fl(310, 400, 430, 400) + Fl(175, 240, 175, 340, bleu) + T(195, 302, 'slope', { ...D, c: bleu, s: 32 }) + Fl(625, 240, 625, 340, vert) + T(605, 302, '× s, minus the start', { ...E, c: vert, s: 32 }) + bas('the starting value stays in the formula', 36, 535);
}
{ // résoudre : trois étapes
  const R = rep0(0, 3, -5.5, 5.5, { x: 470, y: 330, l: 280, h: 190 });
  S['10-resoudre'] = titre('an equation in t becomes algebra in s', 36) + boite(40, 110, 340, 100, 'y″ + 2y′ + 100y = 0', bleu, ciel, 32) + T(210, 255, 'start: 5 cm, at rest', { s: 30 }) + Fl(390, 160, 460, 160) + boite(470, 110, 290, 100, '(s² + 2s + 100) Y', vert, menthe, 31) + T(615, 255, '= 5s + 10', { c: vert, s: 36 })
    + Fl(615, 275, 615, 322) + R.axes + courbe(R, 0, 3, (t) => 5 * Math.exp(-t) * (Math.cos(Math.sqrt(99) * t) + Math.sin(Math.sqrt(99) * t) / Math.sqrt(99)), bleu, 5) + T(240, 390, 'divide, then read', { s: 36 }) + T(240, 435, 'the table backwards', { s: 36 }) + bas('no integration to do');
}
{ // fonction de transfert
  S['11-transfert'] = titre('a convolution becomes a product') + T(400, 125, 'in time', { s: 34, c: gris }) + boite(180, 145, 440, 100, 'y = x ∗ h', bleu, ciel, 48) + Fl(400, 258, 400, 325) + T(420, 303, 'Laplace', { ...D, s: 34 }) + boite(180, 338, 440, 100, 'Y(s) = X(s) · H(s)', vert, menthe, 44) + T(400, 500, 'our mass, from rest:', { s: 34, c: gris }) + T(400, 552, 'H(s) = 1 / (s² + 2s + 100)', { s: 38 });
}
{ // pôles et zéro de la force au sol
  const z = { x: 60, y: 100, l: 680, h: 400 }, R = plan(-58, 12, -20.6, 20.6, z), [a, b] = pole(2);
  S['12-poles'] = titre('poles and zero of the force on the floor', 36) + R.axes + X(...R.p(a, b)) + X(...R.p(a, -b)) + rond(...R.p(-50, 0)) + T(R.X(-4), R.Y(b) + 4, 'pole −1 + 9.95i', { ...E, c: rouge }) + T(R.X(-4), R.Y(-b) + 22, 'pole −1 − 9.95i', { ...E, c: rouge }) + T(R.X(-50) - 20, R.Y(0) - 34, 'zero −50', { ...D, c: vert }) + T(R.X(1), 125, 'imaginary', { ...D, s: 28 }) + T(735, R.Y(0) + 38, 'real', { ...E, s: 28 }) + bas('×: H becomes huge.  o: H is 0', 36, 555);
}
{ // un terme par pôle
  const mini = (x, y, a, b, c) => { const R = rep0(0, 3, -1.15, 1.15, { x, y, l: 200, h: 110 }); return R.axes + courbe(R, 0, 3, (t) => Math.exp(a * t) * Math.cos(b * t), c, 5); };
  S['13-termes'] = titre('each pole brings its own term') + X(75, 175) + T(110, 187, '−2', { ...D, s: 36 }) + Fl(270, 175, 370, 175) + T(400, 187, 'e^(−2t)', { ...D, c: bleu, s: 36 }) + mini(560, 120, -2, 0, bleu)
    + X(75, 320) + X(75, 360) + T(110, 352, '−1 ± 8i', { ...D, s: 36 }) + Fl(270, 340, 370, 340) + T(400, 352, 'a wave', { ...D, c: bleu, s: 36 }) + mini(560, 285, -1, 8, bleu)
    + X(75, 485) + X(115, 485) + T(150, 497, 'double', { ...D, s: 36 }) + Fl(290, 485, 370, 485) + T(400, 503, '?', { ...D, c: violet, s: 60 }) + bas('two poles in the same place: try it');
}
{ // stabilité
  const z = { x: 60, y: 100, l: 680, h: 400 }, R = plan(-6, 6, -13, 13, z), p = pole(2), q = pole(-2);
  S['14-stabilite'] = titre('stable: every pole strictly on the left', 36) + Bx(60, 100, 340, 400, menthe, 'none', 0) + Bx(400, 100, 340, 400, peche, 'none', 0) + R.axes + X(...R.p(p[0], p[1]), vert) + X(...R.p(p[0], -p[1]), vert) + X(...R.p(q[0], q[1])) + X(...R.p(q[0], -q[1]))
    + T(R.X(-1.5), R.Y(p[1]) + 12, 'friction 2 kg/s', { ...E, c: vert, s: 32 }) + T(R.X(1.5), R.Y(q[1]) + 12, 'friction −2 kg/s', { ...D, c: rouge, s: 32 }) + T(230, 250, 'dies out', { c: vert, s: 40 }) + T(570, 250, 'blows up', { c: rouge, s: 40 }) + T(R.X(-1) - 22, 335, '−1', { ...E, s: 30 }) + T(R.X(1) + 22, 335, '1', { ...D, s: 30 }) + bas('real part: left negative, right positive', 34, 555);
}
{ // sans frottement : un coup, puis une poussée au bon rythme
  const vue = (y, f, t, c) => { const R = rep0(0, 3, -16, 16, { x: 90, y, l: 420, h: 180 }); return R.axes + courbe(R, 0, 3, f, c, 5) + T(530, y + 80, t[0], { ...D, c, s: 34 }) + T(530, y + 122, t[1], { ...D, c, s: 34 }); };
  S['15-bord'] = titre('simple poles on the vertical axis: ±10i', 37) + vue(110, (t) => coup(0, t), ['one blow:', 'it stays'], bleu) + vue(320, (t) => (100 * t * Math.sin(10 * t)) / 20, ['push, 10 rad/s:', 'it grows'], rouge) + T(80, 206, '0', { ...E, s: 30 }) + T(80, 416, '0', { ...E, s: 30 }) + T(510, 540, '3 s', { ...E, s: 30 }) + bas('the mass without friction', 32, 580);
}
{ // pôle caché
  const R = repere(0, 3, 0, 20, { x: 80, y: 290, l: 280, h: 190 }), Q = repere(0, 3, 0, 1.1, { x: 460, y: 290, l: 280, h: 190 });
  S['16-cache'] = titre('a calm output can hide an explosion', 37) + Fl(20, 170, 85, 170, violet) + boite(90, 120, 250, 100, 'pole 1', rouge, peche, 38) + Fl(350, 170, 440, 170) + T(395, 150, 'w', { s: 36 }) + boite(450, 120, 250, 100, 'zero 1, pole −2', vert, menthe, 32) + Fl(710, 170, 780, 170, bleu)
    + R.axes + courbe(R, 0, 2.99, (t) => Math.exp(t), rouge) + Q.axes + courbe(Q, 0, 3, (t) => Math.exp(-2 * t), bleu) + T(220, 275, 'inside: w = e^t', { c: rouge, s: 32 }) + T(600, 275, 'output: e^(−2t)', { c: bleu, s: 32 }) + T(220, 525, '3 s', { s: 30 }) + T(600, 525, '3 s', { s: 30 }) + bas('one blow, seen from outside: all is well', 34, 576);
}
{ // récurrence
  const R = repere(-0.5, 10, 0, 0.22, { x: 100, y: 200, l: 640, h: 280 }), l = suite(0, 10, 10, (n) => 0.2 * 0.8 ** n);
  S['17-recurrence'] = titre('one unit blow in a recurrence') + T(400, 125, 'y[n] = 0.8 · y[n−1] + 0.2 · x[n]', { c: bleu, s: 38 }) + R.axes + batons(R, l, bleu) + T(R.X(0) + 18, R.Y(0.2) - 2, '0.2', { ...D, s: 32 }) + T(R.X(1) + 18, R.Y(0.16), '0.16', { ...D, s: 32 }) + T(R.X(2) + 18, R.Y(0.128), '0.128', { ...D, s: 32 })
    + [0, 5, 10].map((n) => T(R.X(n), 520, `${n}`, { s: 30 })).join('') + T(400, 565, 'n: number of the point.  each one: × 0.8', { s: 34 });
}
{ // transformée en z : poids décroissants
  const l = [['1 × 1 = 1', 1], ['0.8 × 1/2 = 0.4', 0.4], ['0.64 × 1/4 = 0.16', 0.16], ['0.512 × 1/8 = 0.064', 0.064]];
  S['18-z'] = titre('one sum holds the whole sequence') + T(60, 125, 'value × weight, for z = 2', { ...D, c: violet, s: 34 }) + l.map(([t, v], i) => T(60, 195 + i * 75, t, { ...D, s: 36 }) + Bx(460, 165 + i * 75, 280 * v, 42, menthe, vert, 4)).join('') + T(400, 490, 'sum without end: X(2) = 1.667', { s: 38, c: vert }) + bas('values: 0.8 to the power n', 34, 555);
}
{ // retard d’un point
  const vue = (x, d, c) => { const R = repere(-0.5, 5, 0, 1.1, { x, y: 140, l: 290, h: 170 }); return R.axes + batons(R, [0, 0, 0, 0, 0, 0].map((_, n) => (n < d ? 0 : 0.7 ** (n - d))), c); };
  S['19-retard'] = titre('one point later: multiply by 1/z') + vue(50, 0, bleu) + vue(460, 1, violet) + Fl(355, 225, 440, 225) + T(195, 360, 'y[n] → Y(z)', { c: bleu }) + T(605, 360, 'y[n−1] → Y(z)/z', { c: violet }) + boite(130, 400, 540, 110, 'H(z) = 0.2 z / (z − 0.8)', encre, '#f1f5fb', 42) + bas('pole 0.8, zero 0', 36, 562);
}
{ // cercle unité
  const C = cercle(250, 320, 170), k = 170, P = (v) => 250 + k * v;
  const m = (y, p, c, t) => { const R = rep0(-0.3, 8, -1.7, 1.7, { x: 560, y, l: 200, h: 86 }); return R.axes + batons(R, suite(0, 7, 7, (n) => 0.75 * p ** n), c).replaceAll('r="10"', 'r="6"').replaceAll('stroke-width="6"', 'stroke-width="4"') + T(545, y + 54, t, { ...E, c, s: 32 }); };
  S['20-cercle'] = titre('stable: every pole inside the circle of radius 1', 32) + `<circle cx="250" cy="320" r="170" fill="${menthe}"/>` + C.axes(200) + C.trait(vert, 6) + X(P(0.8), 320, vert) + X(P(-0.8), 320, vert) + X(P(1), 320, encre) + X(P(-1.1), 320)
    + T(P(0.8) - 14, 292, '0.8', { c: vert, s: 28 }) + T(P(-0.8) + 14, 292, '−0.8', { c: vert, s: 28 }) + T(P(1) + 16, 292, '1', { ...D, s: 28 }) + T(P(-1.1) - 18, 292, '−1.1', { c: rouge, s: 28 }) + m(105, 0.8, vert, '0.8') + m(215, -0.8, vert, '−0.8') + m(325, 1, encre, '1') + m(435, -1.1, rouge, '−1.1') + T(650, 562, 'each point: × p', { s: 32 });
}
{ // e^(pT)
  const z = { x: 40, y: 130, l: 310, h: 340 }, R = plan(-3, 3, -13, 13, z), p = pole(2), C = cercle(600, 300, 150), e = passage(p, 0.05, 'exacte');
  S['21-passage'] = titre('from the s plane to the z plane') + Bx(40, 130, 155, 340, menthe, 'none', 0) + R.axes + X(...R.p(p[0], p[1])) + X(...R.p(p[0], -p[1])) + T(R.X(-1) - 22, 175, '−1 ± 9.95i', { ...E, s: 28 }).replace('text-anchor="end"', 'text-anchor="middle"').replace(/x="[^"]*"/, 'x="118"').replace(/y="[^"]*"/, 'y="225"') + Fl(365, 300, 430, 300) + `<circle cx="600" cy="300" r="150" fill="${menthe}"/>` + C.axes(175) + C.trait(vert, 6)
    + X(600 + 150 * e[0], 300 - 150 * e[1]) + X(600 + 150 * e[0], 300 + 150 * e[1]) + T(570, 235, '0.95, 28.5°', { s: 28 }) + T(195, 520, 's: left half', { c: vert }) + T(600, 520, 'z: inside the circle', { c: vert }) + bas('one point every 0.05 s: z = e^(s × 0.05)', 34, 576);
}
{ // Euler déplace les pôles du système stable
  const k = 330, cx = 60, cy = 480, P = ([a, b]) => [cx + k * a, cy - k * b], p = pole(2), pts = ['exacte', 'explicite', 'implicite'].map((m) => passage(p, 0.05, m));
  S['22-euler'] = titre('three calculations of the same stable mass', 35) + Lg(cx, cy, 460, cy, clair, 4) + Lg(cx, cy, cx, 110, clair, 4) + `<path d="M${cx} ${cy}L${cx + k} ${cy}A${k} ${k} 0 0 0 ${cx} ${cy - k}Z" fill="${menthe}" stroke="${vert}" stroke-width="6"/>`
    + pts.map((q, i) => X(...P(q), [encre, rouge, bleu][i])).join('') + T(160, 380, 'inside: stable', { ...D, c: vert, s: 30 }).replace('x="160"', 'x="75"') + T(480, 180, 'explicit Euler: 1.07', { ...D, c: rouge, s: 30 }) + T(480, 225, 'outside: blows up', { ...D, c: rouge, s: 30 })
    + T(300, 290, 'exact: 0.95', { ...E, s: 32 }) + T(480, 400, 'implicit Euler: 0.86', { ...D, c: bleu, s: 30 }) + Lg(470, 172, ...P(pts[1]).map((v, i) => v + (i ? -12 : 20)), rouge, 3) + Lg(308, 285, ...P(pts[0]).map((v, i) => v + (i ? -8 : -18)), encre, 3) + Lg(470, 390, ...P(pts[2]).map((v, i) => v + (i ? 10 : 16)), bleu, 3) + bas('distance from 0, for points 0.05 s apart', 34, 555);
}
{ // réponse en fréquence
  const vue = (y, w, tour) => { const { gain, phase } = frequence(2, w), R = rep0(0, tour, -6, 6, { x: 60, y, l: 380, h: 170 }); return R.axes + courbe(R, 0, tour, (t) => 1.6 * Math.cos(w * t), violet, 4, '12 10') + courbe(R, 0, tour, (t) => gain * Math.cos(w * t + (phase * Math.PI) / 180), bleu, 6) + T(440, y + 190, '2 s', { ...E, s: 28 }); };
  S['23-frequence'] = titre('a sine goes in, a sine comes out') + vue(120, 10, 2) + vue(340, 20, 2) + T(470, 180, '10 rad/s: 5 cm', { ...D, s: 36, c: bleu }) + T(470, 228, 'a quarter turn late', { ...D, s: 32 }) + T(470, 410, '20 rad/s: 0.33 cm', { ...D, s: 36, c: bleu }) + T(470, 458, 'nearly half a turn late', { ...D, s: 28 }) + T(400, 578, 'dashed: force of 1 N.  solid: position', { s: 33 });
}
{ // décibels
  const l = [['20 dB', '× 10', '× 100', encre, '#f1f5fb'], ['0 dB', '× 1', '× 1', bleu, ciel], ['−3 dB', '× 0.71', '× 0.5', vert, menthe]];
  S['24-decibel'] = titre('decibels compare with a reference') + l.map(([d, a, e, c, f], i) => { const y = 100 + i * 160; return Bx(50, y, 700, 130, f, c) + T(150, y + 80, d, { s: 44, c }) + T(270, y + 55, `amplitude ${a}`, { ...D, s: 36 }) + T(270, y + 104, `energy ${e}`, { ...D, s: 36 }); }).join('');
}
/** Diagramme de Bode : gain en dB et phase. */
const LOG = (z, y0, y1) => repereLog(1, 1000, y0, y1, { ly: false, z });
const dB = (g) => 20 * Math.log10(g);
const wlog = suite(0, 3, 400, (e) => 10 ** e);
{
  const z = { x: 130, y: 100, l: 620, h: 220 }, q = { x: 130, y: 360, l: 620, h: 130 }, G = LOG(z, -80, 20), P = LOG(q, -180, 0), f = (w) => frequence(2, w);
  S['25-bode'] = titre('Bode plot of the mass') + G.grille + P.grille + [0, -80].map((v) => T(118, G.Y(v) + 10, String(v).replace('-', '−'), { ...E, s: 28 })).join('') + [0, -180].map((v) => T(118, P.Y(v) + 10, String(v).replace('-', '−'), { ...E, s: 28 })).join('') + Lg(z.x, G.Y(0), z.x + z.l, G.Y(0), clair, 3) + Lg(q.x, P.Y(-90), q.x + q.l, P.Y(-90), clair, 3) + G.axes + P.axes
    + Ch(wlog.map((w) => G.p(w, dB(f(w).gain))), bleu, 7) + Ch(wlog.map((w) => P.p(w, f(w).phase)), rouge, 7) + T(740, 186, 'gain (dB)', { ...E, c: bleu }) + T(740, 405, 'phase (°)', { ...E, c: rouge }) + [10, 1000].map((w) => T(G.X(w), 528, w === 1000 ? '1,000' : String(w), { s: 28 })).join('') + bas('ω in rad/s, each step: × 10', 32, 574);
}
{ // pentes
  const z = { x: 120, y: 105, l: 630, h: 370 }, G = LOG(z, -80, 20), un = (w) => -10 * Math.log10(1 + (w / 10) ** 2);
  S['26-pente'] = titre('count the poles, read the slope') + [10, 100, 1000].map((w) => Lg(G.X(w), 475, G.X(w), 487, gris, 4)).join('') + Lg(z.x, G.Y(0), z.x + z.l, G.Y(0), clair, 3) + G.axes + [0, -80].map((v) => T(108, G.Y(v) + 10, String(v).replace('-', '−'), { ...E, s: 28 })).join('') + Ch(wlog.map((w) => G.p(w, un(w))), vert, 6) + Ch(wlog.map((w) => G.p(w, dB(frequence(2, w).gain))), bleu, 7)
    + Ch([G.p(1, 0), G.p(10, 0), G.p(1000, -80)], encre, 3, '10 10') + T(740, G.Y(-8), 'one pole: −20 dB', { ...E, c: vert, s: 32 }) + T(G.X(1.5), G.Y(-52), 'two poles: −40 dB', { ...D, c: bleu, s: 32 }) + [10, 100, 1000].map((w) => T(G.X(w), 515, w === 1000 ? '1,000' : String(w), { s: 28 })).join('') + bas('slope for each step of × 10 in ω', 34, 568);
}
{ // la réponse
  const R = rep0(0, 3, -7, 9, { x: 50, y: 130, l: 220, h: 170 }), v = (y, t) => boite(380, y, 370, 72, t, vert, menthe, 29);
  S['27-reponse'] = titre('what one good blow gives') + R.axes + courbe(R, 0, 3, h, bleu, 5) + T(160, 345, 'h(t)', { c: bleu }) + Fl(290, 215, 365, 215) + v(90, 'output, same points') + v(180, 'H(s) and its poles') + v(270, 'Bode, if stable too')
    + T(400, 402, 'only if:', { s: 34 }) + boite(50, 420, 700, 66, 'system: linear, time-invariant, at rest', encre, '#f1f5fb', 32) + boite(50, 500, 700, 66, 'blow: short, known, above the noise', violet, lilas, 32);
}
{ // vérifier : déplacement divisé par le coup
  const z = { x: 60, y: 110, l: 680, h: 370 }, R = rep0(0, 1, -0.32, 0.06, z), q = (v) => lame(-v).filter(([t]) => t <= 1).map(([t, y]) => R.p(t, (y - 5) / v));
  S['28-verifier'] = titre('divide by the blow, then compare') + R.axes + Ch(q(1), vert, 7) + Ch(q(40), rouge, 7) + T(740, R.Y(-0.115), 'gentle, 1 cm/s', { ...E, c: vert }) + T(740, R.Y(-0.29), 'hard, 40 cm/s', { ...E, c: rouge }) + T(48, R.Y(0) + 10, '0', { ...E, s: 30 }) + T(740, R.Y(0) + 36, '1 s', { ...E, s: 30 }) + T(400, 530, 'blade: displacement ÷ impulse', { s: 32, c: gris }) + bas('two curves: not linear', 36, 576);
}
export default S;
