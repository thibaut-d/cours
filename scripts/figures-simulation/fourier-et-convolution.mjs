// Schémas de la leçon « Fourier et la convolution ». Courbes calculées par le simulateur de la leçon.
// Couleurs constantes : le signal x en bleu, les sinusoïdes et le spectre en violet, le noyau h en rouge, le résultat en vert.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, halo, doubleFleche, Code } from './outils.mjs';
import { gain, somme } from '../../src/lib/simulateurs/lecons/fourier-et-convolution.ts';

const A = {};
const PI = Math.PI;
/** Signe de convolution dessiné : le caractère ∗ serait trop petit. */
const etoile = (x, y, c, k = 17) => [90, 30, -30].map((d) => { const [u, v] = [k * Math.cos((d * PI) / 180), k * Math.sin((d * PI) / 180)]; return Lg(x - u, y - v, x + u, y + v, c, 5); }).join('');
const titre = (t, s = 40) => T(400, 58, t, { s });
/** Repère dont l’axe horizontal passe par y = 0. */
const plan = (x0, x1, y0, y1, z) => {
  const R = repere(x0, x1, y0, y1, z);
  return {
    ...R, fond: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4),
    trace: (f, c, e = 7, n = 400, a = x0, b = x1, d = '') => Ch(suite(a, b, n, (x) => R.p(x, f(x))), c, e, d),
    aire: (f, a, b, c, n = 200) => `<path d="M${[[a, 0], ...suite(a, b, n, (x) => [x, f(x)]), [b, 0]].map((p) => R.p(...p).map(r).join(' ')).join('L')}Z" fill="${c}"/>`,
    barre: (x, y, c, e = 14) => Lg(R.X(x), R.Y(0), R.X(x), R.Y(y), c, e),
  };
};
/** Créneau tracé avec ses sauts, de `a` à `b` périodes. */
const creneau = (P, a, b, c, e = 7, d = '', k = 1) => {
  const pts = [];
  for (let m = Math.floor(a * 2); m < b * 2; m++) { const v = m % 2 === 0 ? 1 : -1; pts.push(P.p(Math.max(a, m / 2) * k, v), P.p(Math.min(b, (m + 1) / 2) * k, v)); }
  return Ch(pts, c, e, d);
};
const sinc = (v) => (Math.abs(v) < 1e-9 ? 1 : Math.sin(PI * v) / (PI * v));

{
  const P = plan(0, 2.4, -1.3, 1.3, { x: 90, y: 200, l: 640, h: 260 });
  A['01-son'] = titre('the same pattern, 110 times a second') + P.fond + creneau(P, 0, 2.4, bleu, 8) + doubleFleche(P.X(0), P.X(1), 170, violet) + T(P.X(0.5), 142, 'T = 9.09 ms', { c: violet, s: 38 }) +
    T(75, P.Y(1) + 11, '1', { c: bleu, a: 'end' }) + T(75, P.Y(-1) + 11, '−1', { c: bleu, a: 'end' }) + T(735, P.Y(0) - 16, 't', { c: gris }) + T(400, 530, 'x(t): signal sent to the loudspeaker', { c: bleu, s: 36 });
}
{
  const ligne = (n, y) => { const P = plan(0, 1, -1, 1, { x: 60, y, l: 420, h: 84 }); return P.fond + P.trace((t) => Math.sin(2 * PI * n * t), violet, 6) + T(515, y + 54, `n = ${n}: ${110 * n} Hz`, { c: violet, s: 36, a: 'start' }); };
  A['02-harmoniques'] = titre('they all start again after T') + Lg(60, 90, 60, 510, clair, 5) + Lg(480, 90, 480, 510, clair, 5) + [1, 2, 3, 4].map((n, i) => ligne(n, 95 + i * 105)).join('') + doubleFleche(60, 480, 530, encre) + T(270, 578, 'T = 9.09 ms', { s: 36 });
}
{
  const ligne = (N, y, t, u) => { const P = plan(0, 1, -1.35, 1.35, { x: 60, y, l: 400, h: 140 }); return creneau(P, 0, 1, bleu, 4, '4 11') + P.trace((v) => somme('creneau', N, v), vert, 7) + T(495, y + 65, t, { c: violet, s: 34, a: 'start' }) + (u ? T(495, y + 106, u, { c: violet, s: 34, a: 'start' }) : ''); };
  A['03-somme'] = titre('add sine waves, get closer to the square') + ligne(1, 85, '110 Hz') + ligne(2, 235, '110 + 330 Hz') + ligne(5, 385, '110 + 330 + 550', '+ 770 + 990 Hz') + T(400, 575, 'dots: the target. green: the sum.', { s: 34 });
}
{
  const P = plan(-0.06, 0.4, -1.4, 1.5, { x: 70, y: 100, l: 660, h: 400 });
  A['04-essai'] = titre('and with more sine waves?') + P.fond + Ch([P.p(-0.06, -1), P.p(0, -1), P.p(0, 1), P.p(0.4, 1)], bleu, 5, '4 13') + P.trace((v) => somme('creneau', 5, v), vert, 8) + Fl(P.X(0.17), 110, P.X(0.062), P.Y(1.24), rouge, 7) + T(P.X(0.18), 122, 'too high here', { c: rouge, s: 38, a: 'start' }) + T(P.X(0.2), P.Y(0.5), '5 sine waves', { c: vert, s: 38, a: 'start' }) + T(400, 560, 'dots: the square wave we want', { c: bleu, s: 34 });
}
{
  const P = plan(0, 0.5, 0, 1.35, { x: 120, y: 95, l: 610, h: 380 }), t = 1000 / 110;
  A['05-gibbs'] = titre('the bump gets thinner, not lower') + P.fond + Lg(120, P.Y(1), 730, P.Y(1), bleu, 5, '4 13') + Lg(120, P.Y(1.179), 730, P.Y(1.179), rouge, 4, '16 12') +
    P.trace((v) => somme('creneau', 5, v / t), gris, 7) + P.trace((v) => somme('creneau', 50, v / t), vert, 7, 900) + T(105, P.Y(1) + 14, '1', { c: bleu, a: 'end' }) + T(105, P.Y(1.179) + 4, '1.18', { c: rouge, a: 'end' }) + halo(T(P.X(0.16), P.Y(0.28), 'grey: 5 sine waves', { c: gris, s: 34, a: 'start' }) + T(P.X(0.16), P.Y(0.46), 'green: 50 sine waves', { c: vert, s: 34, a: 'start' })) +
    T(120, 515, '0', { c: gris, s: 32 }) + T(700, 515, '0.5 ms', { c: gris, s: 32 }) + T(400, 570, 'about 9% of the jump, from −1 to 1', { c: rouge, s: 36 });
}
{
  const P = plan(-1, 1, -1.4, 1.4, { x: 70, y: 100, l: 660, h: 380 });
  const rond = (x, y) => `<circle cx="${r(P.X(x))}" cy="${r(P.Y(y))}" r="13" fill="#fff" stroke="${bleu}" stroke-width="7"/>`;
  A['06-convergence'] = titre('at the jump, the sum goes halfway') + P.fond + Lg(70, P.Y(-1), P.X(0), P.Y(-1), bleu, 9) + Lg(P.X(0), P.Y(1), 730, P.Y(1), bleu, 9) + Lg(P.X(0), P.Y(-0.85), P.X(0), P.Y(0.85), clair, 6) + rond(0, -1) + rond(0, 1) + Pt(...P.p(0, 0), vert, 17) +
    T(P.X(-0.08), P.Y(1) + 12, 'right side: 1', { c: bleu, s: 34, a: 'end' }) + T(P.X(0.08), P.Y(-1) + 12, 'left side: −1', { c: bleu, s: 34, a: 'start' }) + T(P.X(0.08), P.Y(0) - 26, 'series: 0', { c: vert, s: 40, a: 'start' }) + T(400, 560, '0 = (1 + (−1)) / 2', { c: vert, s: 42 });
}
{
  const ligne = (y, f, t, u) => { const P = plan(0, 1, -1.05, 1.05, { x: 60, y, l: 400, h: 170 }); return P.aire((v) => Math.max(0, f(v)), 0, 1, '#bfe8dc') + P.aire((v) => Math.min(0, f(v)), 0, 1, '#ffd0b5') + P.fond + P.trace(f, encre, 6) + T(495, y + 60, t, { s: 34, a: 'start' }) + T(495, y + 118, u, { c: violet, s: 40, a: 'start' }); };
  const s = (n) => (v) => Math.sin(2 * PI * n * v);
  A['07-moyenner'] = titre('multiply, then take the mean over T') + ligne(100, (v) => s(1)(v) ** 2, '110 Hz × 110 Hz', 'mean = 1/2') + ligne(320, (v) => s(1)(v) * s(2)(v), '110 Hz × 220 Hz', 'mean = 0') + T(400, 560, 'green counts +, orange counts −', { s: 36 });
}
{
  const f = (v) => (v < 0.5 ? 1 : -1) * Math.sin(6 * PI * v);
  const P = plan(0, 1, -1.05, 1.05, { x: 60, y: 110, l: 680, h: 250 });
  A['08-coefficient'] = titre('square × sine at 330 Hz', 42) + P.aire((v) => Math.max(0, f(v)), 0, 1, '#bfe8dc', 600) + P.aire((v) => Math.min(0, f(v)), 0, 1, '#ffd0b5', 600) + P.fond + P.trace(f, encre, 6, 600) + T(400, 415, '4 green bumps − 2 orange ones', { s: 36 }) + boite(60, 450, 310, 100, 'mean = 0.212', encre, '#f1f5fb', 38) + Fl(380, 500, 440, 500, encre, 7) + boite(450, 450, 290, 100, '× 2: 0.424', violet, lilas, 40);
}
{
  const c = [330, 320], k = 170, u = 0.7, p = (s) => [c[0] + k * Math.cos(u), c[1] - s * k * Math.sin(u)];
  A['09-complexe'] = titre('one complex number: dose and phase') + Lg(90, c[1], 720, c[1], gris, 4) + Lg(c[0], 110, c[0], 530, gris, 4) + Lg(...p(1), c[0] + 2 * k * Math.cos(u), c[1], clair, 5, '10 10') + Lg(...p(-1), c[0] + 2 * k * Math.cos(u), c[1], clair, 5, '10 10') + Fl(...c, ...p(1), violet, 9) + Fl(...c, ...p(-1), rouge, 9) + Pt(c[0] + 2 * k * Math.cos(u), c[1], vert, 14) + Pt(...c, encre, 9) +
    Ch(suite(0, u, 20, (a) => [c[0] + 75 * Math.cos(a), c[1] - 75 * Math.sin(a)]), encre, 5) + T(c[0] + 98, c[1] - 24, 'φ', { s: 38 }) + T(p(1)[0] + 20, p(1)[1] - 14, 'Xₙ, length Cₙ/2', { c: violet, s: 38, a: 'start' }) + T(p(-1)[0] + 20, p(-1)[1] + 40, 'X₋ₙ, its mirror', { c: rouge, s: 38, a: 'start' }) + T(c[0] + 2 * k * Math.cos(u) + 4, c[1] - 26, 'their sum', { c: vert, s: 34, a: 'start' }) + T(80, 160, 'imaginary', { c: gris, s: 30, a: 'start' }) + T(105, 305, 'real', { c: gris, s: 30, a: 'start' });
}
{
  const P = plan(0, 880, 0, 1.5, { x: 70, y: 120, l: 680, h: 340 });
  A['10-spectre'] = titre('the notes hidden in the sound') + P.fond + [1, 3, 5, 7].map((n) => P.barre(110 * n, 4 / PI / n, violet, 26)).join('') + [[1, 'A', '1.27'], [3, 'E', '0.42'], [5, '≈ C♯', '0.25'], [7, '≈ G', '0.18']].map(([n, t, d]) => T(P.X(110 * n), P.Y(4 / PI / n) - 18, `${t}: ${d}`, { c: violet, s: 34 }) + T(P.X(110 * n), 505, `${110 * n}`, { c: gris, s: 34 })).join('') + T(400, 565, 'frequency (Hz), first four lines', { c: gris, s: 34 });
}
{
  const f = (v) => (Math.sin(4 * PI * v) + Math.sin(6 * PI * v) + Math.sin(8 * PI * v)) / 2.6;
  const P = plan(0, 550, 0, 1.2, { x: 70, y: 110, l: 660, h: 130 }), Q = plan(0, 2.2, -1.1, 1.1, { x: 70, y: 330, l: 660, h: 160 });
  A['11-hauteur'] = titre('110 Hz is absent, the period stays') + P.fond + [2, 3, 4].map((n) => P.barre(110 * n, 0.85, violet, 24) + T(P.X(110 * n), 280, `${110 * n} Hz`, { c: violet, s: 32 })).join('') + Bx(P.X(110) - 13, P.Y(0.85), 26, P.Y(0) - P.Y(0.85), '#fff', gris, 4) + T(P.X(110), 280, 'none', { c: gris, s: 32 }) + Q.fond + Q.trace(f, vert, 7) + [0, 1, 2].map((v) => Lg(Q.X(v), 325, Q.X(v), 500, clair, 4, '8 10')).join('') + doubleFleche(Q.X(0), Q.X(1), 520, encre) + T(Q.X(0.5), 570, 'T = 9.09 ms', { s: 36 }) + T(Q.X(1.63), 570, 'often heard as 110 Hz', { c: vert, s: 34 });
}
{
  const parts = [81.1, 9, 3.2, 6.7], cols = [violet, bleu, vert, clair]; let x = 60;
  A['12-parseval'] = titre('where the power of the square goes') + parts.map((p, i) => { const l = 6.8 * p, s = Bx(x, 170, l, 130, cols[i], 'none', 0); x += l; return s; }).join('') + T(335, 250, '110 Hz: 81%', { c: '#fff', s: 46 }) + Lg(642, 305, 560, 370, bleu, 5) + T(470, 402, '330 Hz: 9%', { c: bleu, s: 36 }) + Lg(683, 305, 683, 420, vert, 5) + T(702, 455, '550 Hz: 3%', { c: vert, s: 36, a: 'end' }) + Lg(722, 305, 722, 475, gris, 5) + T(745, 512, 'all the others: 7%', { c: gris, s: 36, a: 'end' }) + T(400, 575, 'rounded parts; the total is 100%', { s: 36 });
}
{
  const w = 10 / 3, D = (4 * PI) / w, P = plan(0, D, -1.3, 1.3, { x: 90, y: 110, l: 660, h: 140 }), Q = plan(0, D, -4, 4, { x: 90, y: 310, l: 660, h: 210 });
  const x = (t) => { let s = 0; for (let n = 1; n < 60; n += 2) { const v = n * w, F = 4 / (PI * n); s += (100 * F * ((100 - v * v) * Math.sin(v * t) - 2 * v * Math.cos(v * t))) / ((100 - v * v) ** 2 + 4 * v * v); } return s; };
  A['13-poussee'] = titre('one push, three swings') + P.fond + creneau(P, 0, 2, rouge, 7, '', D / 2) + Lg(P.X(D / 2), 325, P.X(D / 2), 525, clair, 5) + Q.fond + Q.trace(x, bleu, 8) + T(420, 290, 'push: +1 N, then −1 N, every 1.88 s', { c: rouge, s: 32 }) + T(400, 565, 'position of the mass, steady state', { c: bleu, s: 34 }) + T(80, 125, '1 N', { c: rouge, s: 28, a: 'end' });
}
{
  const ligne = (Tt, y, t) => { const P = plan(-12, 12, -0.05, 0.21, { x: 60, y, l: 520, h: 130 }), m = Math.floor(12 * Tt); return P.fond + P.trace((f) => 0.2 * sinc(0.2 * f), clair, 6) + suite(-m, m, 2 * m, (n) => { const f = Math.round(n) / Tt, v = 0.2 * sinc(0.2 * f); return Lg(P.X(f), P.Y(0), P.X(f), P.Y(v), violet, 6) + Pt(P.X(f), P.Y(v), violet, 7); }).join('') + T(610, y + 75, t, { s: 36, a: 'start' }); };
  A['14-periode'] = titre('longer period, closer lines') + ligne(0.4, 90, 'T = 0.4 s') + ligne(1, 235, 'T = 1 s') + ligne(2, 380, 'T = 2 s') + T(320, 560, 'frequency, −12 to 12 Hz', { c: gris, s: 34 });
}
{
  A['15-transformee'] = titre('two ways to write the same signal') + boite(50, 210, 250, 170, 'x(t)', bleu, ciel, 60) + boite(500, 210, 250, 170, 'X(f)', violet, lilas, 60) + Fl(315, 255, 485, 255, encre, 8) + Fl(485, 335, 315, 335, encre, 8) + T(400, 175, 'e^(−i2πft), sum over t', { s: 36 }) + T(400, 435, 'e^(+i2πft), sum over f', { s: 36 }) + T(175, 515, 't in seconds', { c: bleu, s: 34 }) + T(625, 515, 'f in hertz', { c: violet, s: 34 });
}
{
  const col = (x, D, t, z) => { const P = plan(-0.15, 0.15, 0, 1.2, { x, y: 100, l: 310, h: 130 }), Q = plan(-25, 25, -0.3, 1.1, { x, y: 310, l: 310, h: 190 }); return P.fond + Ch([P.p(-0.15, 0), P.p(-D / 2, 0), P.p(-D / 2, 1), P.p(D / 2, 1), P.p(D / 2, 0), P.p(0.15, 0)], bleu, 8) + Q.fond + Q.trace((f) => sinc(f * D), violet, 7) + Pt(...Q.p(1 / D, 0), rouge, 13) + T(x + 155, 278, t, { c: bleu, s: 36 }) + T(x + 155, 540, z, { c: rouge, s: 34 }); };
  A['16-porte'] = titre('short in time, wide in frequency') + col(55, 0.2, 'D = 0.2 s', 'first zero: 5 Hz') + col(435, 0.05, 'D = 0.05 s', 'first zero: 20 Hz') + T(400, 586, 'each spectrum is divided by its peak', { c: gris, s: 30 });
}
{
  const X = (f, c) => { const w = 2 * PI * f, d = [100 - w * w, c * w]; return (5 * Math.hypot(c, w)) / Math.hypot(...d); };
  const P = plan(0, 3.2, 0, 2.8, { x: 90, y: 100, l: 660, h: 370 });
  const larg = (a, b, y, c) => doubleFleche(P.X(a), P.X(b), P.Y(y), c);
  A['17-amortie'] = titre('dies faster, spreads wider') + P.fond + Lg(90, 100, 90, 470, gris, 4) + P.trace((f) => X(f, 4), rouge, 6, 400, 0, 3.2, '16 12') + P.trace((f) => X(f, 2), bleu, 8) + larg(1.439, 1.757, 1.803, encre) + larg(1.287, 1.924, 0.952, rouge) +
    T(P.X(1.83), P.Y(2.5), 'solid: 2 kg/s', { c: bleu, s: 34, a: 'start' }) + T(P.X(1.83), P.Y(2.2), '0.32 Hz wide', { c: bleu, s: 34, a: 'start' }) + T(P.X(2.03), P.Y(1.6), 'dashes: 4 kg/s', { c: rouge, s: 34, a: 'start' }) + T(P.X(2.03), P.Y(1.3), '0.64 Hz wide', { c: rouge, s: 34, a: 'start' }) + T(P.X(1.59), 512, '1.59 Hz', { s: 34 }) + T(90, 512, '0', { c: gris, s: 32 }) + T(400, 570, 'spectrum |X(f)| of the released mass', { c: violet, s: 34 });
}
{
  const P = plan(-0.3, 0.3, 0, 11, { x: 50, y: 110, l: 330, h: 350 }), Q = plan(-25, 25, -0.3, 1.1, { x: 440, y: 235, l: 310, h: 225 });
  const porte = (e, c, k) => Ch([P.p(-e / 2, 0), P.p(-e / 2, 1 / e), P.p(e / 2, 1 / e), P.p(e / 2, 0)], c, k);
  A['18-dirac'] = titre('narrower, higher, always area 1') + P.fond + porte(0.4, gris, 5) + porte(0.2, vert, 6) + porte(0.1, bleu, 8) + T(215, 510, 'pulses in time', { s: 34 }) + Q.fond + Q.trace((f) => sinc(0.4 * f), gris, 5) + Q.trace((f) => sinc(0.2 * f), vert, 6) + Q.trace((f) => sinc(0.1 * f), bleu, 8) + Lg(440, Q.Y(1), 750, Q.Y(1), rouge, 6, '14 12') + T(595, 200, 'limit: flat, at 1', { c: rouge, s: 34 }) + T(595, 510, 'their spectra', { s: 34 }) + T(400, 570, 'width 0.4 s, 0.2 s, 0.1 s', { c: gris, s: 34 });
}
{
  const l = (y, t, c, d) => Code(410, y, t, { c, s: 44 }) + T(380, y, d, { c, s: 34, a: 'end' });
  A['19-echo'] = titre('each clap leaves a trail') + T(400, 125, 'clap 4, then 0, then 2. Trail: 1, 0.5, 0.25', { s: 34 }) + l(230, '4  2  1', bleu, 'trail of clap 4') + l(310, '      2  1  0.5', violet, 'trail of clap 2') + Lg(400, 345, 750, 345, gris, 5) + l(410, '4  2  3  1  0.5', vert, 'what you hear') + T(400, 520, 'trails overlap and add up', { c: vert, s: 38 });
}
{
  const l = (y, t, c, d) => Code(400, y, t, { c, s: 46 }) + T(370, y, d, { c, s: 36, a: 'end' });
  A['20-formule'] = titre('what is heard at instant 2') + l(160, '4     0    2', bleu, 'claps x') + l(250, '0.25  0.5  1', rouge, 'trail h, flipped') + Lg(385, 285, 750, 285, gris, 5) + l(350, '1   + 0  + 2', encre, 'products') + Fl(570, 375, 570, 425, encre, 7) + T(570, 480, 'y = 3', { c: vert, s: 52 }) + T(400, 560, 'oldest clap, weakest echo', { c: rouge, s: 36 });
}
{
  const ligne = (y, h, sortie, t) => { const P = plan(-0.05, 0.4, 0, 1.15, { x: 60, y, l: 660, h: 170 }); return P.fond + Ch(h.map((p) => P.p(...p)), bleu, 6, '14 11') + Ch(sortie.map((p) => P.p(...p)), vert, 9) + T(t[0], y + t[1], t[2], { c: vert, s: 36 }); };
  A['21-etaler'] = titre('a mean over 0.1 s spreads everything') + ligne(100, [[-0.05, 0], [0, 0], [0, 1], [0.4, 1]], [[-0.05, 0], [0, 0], [0.1, 1], [0.4, 1]], [510, 105, 'a jump becomes a slope']) + ligne(320, [[-0.05, 0], [0, 0], [0, 1], [0.2, 1], [0.2, 0], [0.4, 0]], [[-0.05, 0], [0, 0], [0.1, 1], [0.2, 1], [0.3, 0], [0.4, 0]], [620, 65, '0.2 s → 0.3 s']) + T(400, 560, 'blue dashes: true. green: displayed.', { s: 36 });
}
{
  const f = (t) => (t < 0 || t > 1 ? 0 : 6.75 * t * (1 - t) ** 2);
  const P = plan(0, 1, 0, 1.2, { x: 50, y: 160, l: 190, h: 200 }), Q = plan(0, 1, 0, 1.2, { x: 310, y: 160, l: 160, h: 200 }), R = plan(0, 1.6, 0, 1.2, { x: 480 + 60, y: 160, l: 220, h: 200 });
  A['22-copier'] = titre('a single spike copies the signal') + P.fond + P.trace(f, bleu, 8) + T(145, 415, 'signal x', { c: bleu, s: 34 }) + etoile(275, 270, encre, 22) + Q.fond + Fl(Q.X(0.6), Q.Y(0), Q.X(0.6), Q.Y(1.1), rouge, 9) + T(Q.X(0.6), 415, 'a', { c: rouge, s: 38 }) + T(505, 285, '=', { s: 50 }) + R.fond + R.trace((t) => f(t - 0.6), vert, 8) + Lg(R.X(0.6), R.Y(0) + 14, R.X(0.6), R.Y(0) - 14, rouge, 6) + T(650, 415, 'same, later by a', { c: vert, s: 32 }) + T(400, 520, 'at a = 0, nothing changes', { s: 38 });
}
{
  const v = [0.3, -0.2, 0.1, 0.5, 0.2, -0.5, 2, -0.3, -0.2], P = plan(-0.6, 8.6, -0.7, 2.3, { x: 70, y: 110, l: 670, h: 340 });
  A['23-correlation'] = titre('slide the pattern, find the echo') + P.fond + v.map((y, d) => P.barre(d, y, d === 6 ? vert : gris, 30)).join('') + T(P.X(5.6), P.Y(1.75), 'best match: 6 ms', { c: vert, s: 38, a: 'end' }) + T(P.X(0), 500, '0', { c: gris, s: 34 }) + T(P.X(6), 500, '6', { c: vert, s: 38 }) + T(P.X(8), 500, '8', { c: gris, s: 34 }) + T(400, 560, 'shift d of the pattern (ms)', { c: gris, s: 34 });
}
{
  const P = plan(0, 1.5, -6, 6, { x: 80, y: 110, l: 660, h: 340 }), x = (t) => 5 * Math.cos(10 * t);
  A['24-capteur'] = titre('the sensor shows a mean over D') + P.aire(x, 0.55, 0.75, '#ffd9c2') + P.fond + P.trace(x, bleu, 8) + doubleFleche(P.X(0.55), P.X(0.75), 470, rouge) + T(P.X(0.65), 526, 'D', { c: rouge, s: 42 }) + T(P.X(0) - 10, P.Y(5) + 12, '5', { c: bleu, s: 34, a: 'end' }) + T(730, 520, '1.5 s', { c: gris, s: 32 }) + T(400, 575, 'what if D gets longer?', { c: rouge, s: 36 });
}
{
  const P = plan(0, 3, 0, 1.12, { x: 100, y: 100, l: 640, h: 350 }), g = (u) => gain(2 * PI, Math.max(u, 1e-6));
  A['25-gain'] = titre('what is left of a sine wave') + P.fond + Lg(100, 100, 100, 450, gris, 4) + P.trace(g, violet, 8, 600) + [0.5, 1, 1.5, 2].map((u) => Pt(...P.p(u, g(u)), rouge, 14)).join('') + T(P.X(0.5) + 24, P.Y(g(0.5)) - 6, 'half a period: 0.64', { c: rouge, s: 34, a: 'start' }) + T(P.X(1), 500, '1', { c: rouge, s: 36 }) + T(P.X(2), 500, '2', { c: rouge, s: 36 }) + T(P.X(1.5), P.Y(0.29), '0.21', { c: rouge, s: 34 }) + T(82, P.Y(1) + 12, '1', { c: violet, a: 'end' }) + T(420, 560, 'number of periods inside D', { c: gris, s: 36 });
}
{
  A['26-theoreme'] = titre('two roads to the same result') + boite(40, 130, 250, 110, 'x and h', bleu, ciel, 44) + Bx(510, 130, 250, 110, menthe, vert) + T(638, 200, 'y = x', { c: vert, s: 44, a: 'end' }) + etoile(668, 187, vert) + T(698, 200, 'h', { c: vert, s: 44, a: 'start' }) + Fl(305, 185, 495, 185, rouge, 9) + T(400, 155, 'convolve', { c: rouge, s: 36 }) + boite(40, 420, 250, 110, 'X and H', violet, lilas, 44) + boite(510, 420, 250, 110, 'Y = X · H', vert, menthe, 44) + Fl(305, 475, 495, 475, violet, 9) + T(400, 445, 'multiply', { c: violet, s: 36 }) + Fl(165, 250, 165, 410, encre, 7) + Fl(635, 410, 635, 250, encre, 7) + T(185, 342, 'transform', { s: 34, a: 'start' }) + T(615, 342, 'go back', { s: 34, a: 'end' });
}
{
  const P = plan(0, 1.5, -2, 6, { x: 50, y: 120, l: 340, h: 310 }), Q = plan(0, 1.5, -2, 6, { x: 530, y: 120, l: 220, h: 310 });
  A['27-perdu'] = titre('two motions, one display') + P.fond + P.trace((t) => 2 + 3 * Math.cos(10 * t), rouge, 7, 300, 0, 1.5, '16 11') + P.trace(() => 2, bleu, 8) + Fl(410, P.Y(2), 510, P.Y(2), encre, 8) + Q.fond + Q.trace(() => 2, vert, 9) + T(640, Q.Y(2) - 24, '2 cm', { c: vert, s: 38 }) + T(220, 480, 'still, or oscillating', { s: 36 }) + T(640, 480, 'sensor display', { c: vert, s: 34 }) + T(400, 560, 'D = 0.628 s: which one was it?', { c: rouge, s: 38 });
}
export default A;
