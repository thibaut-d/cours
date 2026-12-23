// Schémas de la leçon « Échantillonnage, TFD et FFT ». Courbes calculées ; la fréquence fantôme vient du simulateur de la leçon.
// Couleurs constantes : le vrai signal en bleu, les points en encre, le fantôme en rouge, le spectre en violet, le résultat voulu en vert.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, doubleFleche, cercle, croix, coche, Code } from './outils.mjs';
import { fantome } from '../../src/lib/simulateurs/lecons/echantillonner-et-fft.ts';

const A = {};
const PI = Math.PI;
const titre = (t, s = 40) => T(400, 58, t, { s });
const plan = (x0, x1, y0, y1, z) => {
  const R = repere(x0, x1, y0, y1, z);
  return {
    ...R, fond: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4),
    trace: (f, c, e = 7, d = '', n = 500, a = x0, b = x1) => Ch(suite(a, b, n, (x) => R.p(x, f(x))), c, e, d),
    points: (l, c = encre, k = 11) => l.map((p) => Pt(...R.p(...p), c, k)).join(''),
    barre: (x, y, c, e = 14) => Lg(R.X(x), R.Y(0), R.X(x), R.Y(y), c, e),
  };
};
const rangs = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Textes régulièrement espacés, écrits en un seul élément. */
const rangee = (x, pas, y, l, c, s = 42) => `<text y="${y}" font-size="${s}" fill="${c}" text-anchor="middle" font-weight="700">${l.map((t, i) => `<tspan x="${r(x + pas * i)}">${t}</tspan>`).join('')}</text>`;
/** Roue à 8 rayons ; `tour` part du haut, dans le sens des aiguilles d’une montre. */
const roue = (cx, cy, R, tour, { c = bleu, e = 6, d = '', peint = false, bord = true } = {}) =>
  (bord ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${encre}" stroke-width="8"/>` : '') +
  suite(0, 7, 7, (k) => { const a = 2 * PI * (tour + k / 8); return Lg(cx, cy, cx + (R - 8) * Math.sin(a), cy - (R - 8) * Math.cos(a), peint && k === 0 ? rouge : c, peint && k === 0 ? 14 : e, d); }).join('');
/** Module de la TFD de `x` à la case (ou fraction de case) `k`. */
const tfd = (x, k) => { let a = 0, b = 0; const w = (2 * PI * k) / x.length; x.forEach((v, m) => { a += v * Math.cos(w * m); b -= v * Math.sin(w * m); }); return Math.hypot(a, b); };
const hann = (N) => Array.from({ length: N }, (_, m) => 0.5 - 0.5 * Math.cos((2 * PI * m) / N));
/** Tirages normaux à graine fixe (générateur mulberry32, puis Box-Muller). */
const normales = (n, graine = 2026) => {
  let s = graine;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * PI * u()));
};

A['01-images'] = titre('a film is a list of images') + [0, 1, 2].map((m) => { const x = 150 + 250 * m; return Bx(x - 112, 130, 224, 224, ciel, encre, 10) + roue(x, 242, 92, m / 24, { peint: true }) + T(x, 405, m ? `${m}/24 s` : '0 s', { s: 38 }); }).join('') + doubleFleche(150, 400, 440, violet) + T(275, 495, 'Tₛ = 1/24 s', { c: violet, s: 38 }) + T(400, 565, 'between two images: nothing is recorded', { s: 36 });
{
  const P = plan(0, 1, -1.2, 1.2, { x: 60, y: 110, l: 680, h: 360 });
  A['02-entre'] = titre('same points, two different curves') + P.fond + P.trace((t) => Math.cos(18 * PI * t), rouge, 5, '14 11', 900) + P.trace((t) => Math.cos(2 * PI * t), bleu, 8) + P.points(suite(0, 1, 8, (t) => [t, Math.cos(2 * PI * t)]), encre, 15) + T(250, 535, 'solid: 1 Hz', { c: bleu, s: 38 }) + T(550, 535, 'dashes: 9 Hz', { c: rouge, s: 38 }) + T(400, 582, '8 points per second', { s: 34 });
}
{
  const l = (y, f, t) => { const P = plan(0, 1, -1.1, 1.1, { x: 50, y, l: 440, h: 170 }); return P.fond + P.trace(f, bleu, 6) + P.points(suite(0, 1, 8, (v) => [v, f(v)]), encre, 13) + t.map((s, i) => T(520, y + 75 + 46 * i, s, { s: 34, a: 'start', c: i ? encre : bleu })).join(''); };
  A['03-egalite'] = titre('exactly 2 points per period') + l(110, (t) => Math.cos(8 * PI * t), ['cosine, 4 Hz', 'points at ±1']) + l(330, (t) => Math.sin(8 * PI * t), ['sine, 4 Hz', 'every point at 0']) + T(400, 565, 'the same rhythm can be seen or missed', { s: 36 });
}
{
  const l = (y, fm, c, t) => { const X = (v) => 80 + 260 * v; return Lg(80, y, 720, y, gris, 4) + `<path d="M${X(0)} ${y}V${y - 110}Q${X(fm * 0.6)} ${y - 110} ${r(X(fm))} ${y}Z" fill="${c === vert ? menthe : peche}" stroke="${c}" stroke-width="6"/>` + Lg(X(1), y - 130, X(1), y + 12, encre, 5, '10 10') + Lg(X(2), y - 30, X(2), y + 12, encre, 5) + T(X(1) + 14, y - 95, t, { c, s: 34, a: 'start' }); };
  A['04-shannon'] = titre('is the spectrum empty from fₛ/2 on?') + l(250, 0.75, vert, 'yes: enough points') + l(450, 1.4, rouge, 'no: not enough') + T(340, 505, 'fₛ/2', { s: 38 }) + T(600, 505, 'fₛ', { s: 38 }) + T(80, 505, '0', { s: 36, c: gris }) + T(400, 565, 'frequency in the true signal', { c: violet, s: 36 });
}
{
  const X = (f) => { const w = 2 * PI * f; return (5 * Math.hypot(2, w)) / Math.hypot(100 - w * w, 2 * w); };
  const P = repereLog(0, 60, 0.01, 10, { lx: false, z: { x: 120, y: 100, l: 630, h: 370 } });
  A['05-marge'] = titre('the spectrum never quite ends') + P.grille + P.axes + Ch(suite(0, 60, 900, (f) => P.p(f, X(f))), violet, 7) + Lg(P.X(5), 105, P.X(5), 470, rouge, 5, '12 10') + Lg(P.X(50), 105, P.X(50), 470, vert, 5, '12 10') + halo(T(P.X(5) + 16, 150, 'energy beyond 5 Hz: 4.2%', { c: rouge, s: 32, a: 'start' }) + T(P.X(50) - 16, 225, 'beyond 50 Hz: 0.4%', { c: vert, s: 32, a: 'end' })) + T(105, 112, '10', { c: gris, s: 28, a: 'end' }) + T(105, 478, '0.01', { c: gris, s: 28, a: 'end' }) + T(P.X(5), 512, '5', { c: rouge, s: 34 }) + T(P.X(50), 512, '50 Hz', { c: vert, s: 34 }) + T(400, 572, 'mass released: |X(f)|, log scale', { c: violet, s: 34 });
}
{
  const C = cercle(270, 330, 200);
  A['06-motif'] = titre('after 1/8 turn: the same image') + `<path d="M270 330L270 138A192 192 0 0 1 ${r(270 + 192 * Math.SQRT1_2)} ${r(330 - 192 * Math.SQRT1_2)}Z" fill="${lilas}"/>` + roue(270, 330, 200, 0) + C.arcFleche(PI / 2, PI / 4 + 0.03, 230, violet, 8) + T(445, 122, '1/8 turn', { c: violet, s: 38, a: 'start' }) + T(520, 290, '1 turn', { s: 40, a: 'start' }) + T(520, 345, '= 8 times', { s: 40, a: 'start' }) + T(520, 400, 'the pattern', { s: 40, a: 'start' }) + T(400, 583, '8 identical spokes', { c: bleu, s: 34 });
}
{
  const C = cercle(230, 310, 150);
  A['07-film'] = titre('faster wheel, same camera') + roue(230, 310, 150, 0.03) + C.arcFleche(PI * 0.8, PI * 0.25, 190, bleu, 9) + T(230, 530, '3.25 turns per second', { c: bleu, s: 36 }) + Fl(420, 310, 500, 310, encre, 8) + Bx(520, 200, 230, 220, ciel, encre, 10) + T(635, 345, '?', { c: rouge, s: 110 }) + T(635, 470, '24 images', { s: 36 }) + T(635, 512, 'per second', { s: 36 }) + T(400, 583, 'what does the film show?', { c: rouge, s: 36 });
}
{
  const [cx, cy, R] = [290, 500, 350], p = (d, k = R) => [cx + k * Math.sin((d * PI) / 180), cy - k * Math.cos((d * PI) / 180)], C = cercle(cx, cy, R), a = (d) => PI / 2 - (d * PI) / 180;
  A['08-envers'] = titre('two readings of the same two images') + C.arc(a(-14), a(70), R, encre, 7) + [0, 45].map((d) => Lg(cx, cy, ...p(d), gris, 7, '14 13')).join('') + Lg(cx, cy, ...p(41.25), bleu, 9) + Pt(cx, cy, encre, 12) + C.arcFleche(a(0), a(40.6), 210, violet, 8) + halo(T(...p(19, 262), '41.25°', { c: violet, s: 36 })) + C.arcFleche(a(64), a(46), 380, rouge, 8) + T(560, 160, 'back 3.75°', { c: rouge, s: 38, a: 'start' }) + T(560, 204, 'the nearest', { c: rouge, s: 34, a: 'start' }) + T(470, 465, 'dashes: image before', { c: gris, s: 32, a: 'start' }) + T(470, 510, 'solid: this image', { c: bleu, s: 32, a: 'start' }) + T(400, 575, '2.75 turns per second, 24 images per second', { s: 34 });
}
{
  const P = plan(0, 100, -1.2, 1.2, { x: 60, y: 110, l: 680, h: 330 }), f = (h) => (t) => Math.sin((2 * PI * h * t) / 1000);
  A['09-cadence'] = titre('60 points per second') + P.fond + P.trace(f(50), bleu, 5, '14 11', 800) + P.trace(f(fantome(50, 60)), rouge, 8) + P.points(suite(0, 6, 6, (m) => [(1000 * m) / 60, f(50)((1000 * m) / 60)]), encre, 14) + T(220, 500, 'dashes: 50 Hz, true', { c: bleu, s: 34 }) + T(590, 500, 'solid: 10 Hz, false', { c: rouge, s: 34 }) + T(400, 570, 'and with 80 points per second?', { s: 38 });
}
{
  const P = plan(0, 60, 0, 14, { x: 110, y: 110, l: 640, h: 340 }), g = (f) => Math.abs(fantome(f, 24));
  const m = (f, dx) => Lg(P.X(f), P.Y(0), P.X(f), P.Y(2), rouge, 5, '9 9') + Pt(...P.p(f, 2), rouge, 14) + T(P.X(f) + dx, 497, `${f}`, { c: rouge, s: 36 });
  A['10-repliement'] = titre('frequency seen, with 24 images per second', 36) + P.axes + Ch(suite(0, 12, 2, (f) => P.p(f, g(f))), vert, 9) + Ch(suite(12, 60, 200, (f) => P.p(f, g(f))), rouge, 7) + m(22, 0) + m(46, 0) + T(P.X(12), 497, '12', { s: 36 }) + Lg(P.X(12), P.Y(12), P.X(12), P.Y(0), encre, 4, '9 9') + T(95, P.Y(12) + 12, '12', { s: 34, a: 'end' }) + T(95, P.Y(2) + 12, '2', { c: rouge, s: 34, a: 'end' }) + Lg(110, P.Y(2), P.X(46), P.Y(2), clair, 4) + halo(T(P.X(1), 142, 'true', { c: vert, s: 34, a: 'start' }) + T(P.X(29), 142, 'folded back', { c: rouge, s: 34 })) + T(430, 560, 'true frequency (Hz)', { c: gris, s: 36 });
}
{
  const l = (y, w, c, t) => { const X = (v) => 400 + 200 * v, tri = (m, k) => `<path d="M${X(m - w)} ${y}L${X(m)} ${y - 110}L${X(m + w)} ${y}Z" fill="${k ? c : lilas}" fill-opacity="${k ? 0.22 : 1}" stroke="${k ? c : violet}" stroke-width="5"/>`; return Lg(60, y, 740, y, gris, 4) + tri(-1, 1) + tri(1, 1) + tri(0, 0) + (w > 0.5 ? [-1, 1].map((s) => `<path d="M${X(s * w)} ${y}L${X(s * 0.5)} ${y - 110 * (1 - 0.5 / w)}L${X(s * (1 - w))} ${y}Z" fill="${rouge}"/>`).join('') : '') + T(400, y - 135, t, { c, s: 36 }); };
  A['11-copies'] = titre('taking points copies the spectrum') + l(270, 0.36, vert, 'copies apart') + l(490, 0.72, rouge, 'copies overlap: ghosts') + [[-1, '−fₛ'], [0, '0'], [1, 'fₛ']].map(([v, t]) => T(400 + 200 * v, 535, t, { s: 36 })).join('') + T(400, 583, 'middle: the true spectrum', { c: violet, s: 34 });
}
A['12-avant'] = titre('filter first, or never') + T(400, 122, 'sound at 30 kHz, fₛ = 44.1 kHz', { c: bleu, s: 36 }) + boite(60, 165, 200, 90, 'filter', vert, menthe, 38) + Fl(270, 210, 330, 210) + boite(340, 165, 200, 90, 'sample', encre, '#f1f5fb', 38) + Fl(550, 210, 605, 210) + T(615, 224, 'no ghost', { c: vert, s: 36, a: 'start' }) + boite(60, 345, 200, 90, 'sample', encre, '#f1f5fb', 38) + Fl(270, 390, 330, 390) + Bx(340, 345, 400, 90, peche, rouge) + T(540, 402, 'ghost at 14.1 kHz', { c: rouge, s: 38 }) + T(400, 505, 'a true 14.1 kHz sound', { s: 36 }) + T(400, 552, 'would give the same kind of points', { s: 36 });
{
  const c = (y, l, b, f) => rangs(4, (i) => Bx(270 + 122 * i, y, 110, 90, f, b, 10)).join('') + rangee(325, 122, y + 60, l, b, 44);
  A['13-tfd'] = titre('4 points in, 4 bins out') + c(130, ['1', '0', '−1', '0'], bleu, ciel) + T(245, 190, 'points x[m]', { c: bleu, s: 34, a: 'end' }) + Fl(510, 240, 510, 335, encre, 8) + T(485, 300, 'compare with 0, 1, 2, 3 turns', { s: 32, a: 'end' }) + c(355, ['0', '2', '0', '2'], violet, lilas) + T(245, 415, 'bins X[k]', { c: violet, s: 34, a: 'end' }) + T(400, 530, '1 turn found, in bins 1 and 3', { c: violet, s: 40 });
}
{
  const X = (k) => 80 + 80 * k;
  A['14-case'] = titre('4 seconds: one bin every 0.25 Hz') + suite(0, 8, 8, (k) => Lg(X(k), 330, X(k), 260, violet, 10)).join('') + Lg(60, 330, 760, 330, gris, 5) + [[0, '0'], [4, '1 Hz'], [8, '2 Hz']].map(([k, t]) => T(X(k), 380, t, { s: 36 })).join('') + Lg(X(6.366), 235, X(6.366), 345, bleu, 8) + T(X(6.366), 215, 'mass: 1.59 Hz', { c: bleu, s: 38 }) + T(X(6) - 12, 425, 'bin 6: 1.50', { c: violet, s: 34 }) + Lg(X(6), 342, X(6), 392, violet, 4) + T(X(7) + 10, 470, 'bin 7: 1.75', { c: violet, s: 34 }) + Lg(X(7), 342, X(7), 436, violet, 4) + T(400, 560, 'the mass falls between two bins', { s: 38 });
}
{
  const X = (k) => 215 + 72 * k, rang = (y, l, c) => l.map((t, k) => `<tspan x="${X(k)}">${t}</tspan>`).join('');
  const ligne = (y, l, c) => `<text y="${y}" font-size="42" fill="${c}" text-anchor="middle" font-weight="700">${rang(y, l, c)}</text>`;
  A['15-negatives'] = titre('8 points in 1 second') + suite(0, 7, 7, (k) => Bx(X(k) - 33, 150, 66, 80, k > 3.5 ? peche : lilas, k > 3.5 ? rouge : violet, 8)).join('') + ligne(205, [0, 1, 2, 3, 4, 5, 6, 7], encre) + T(165, 205, 'bin k', { s: 36, a: 'end' }) + T(165, 315, 'hertz', { s: 36, a: 'end' }) + ligne(315, ['0', '1', '2', '3', '−4', '−3', '−2', '−1'], violet) + doubleFleche(X(4) - 30, X(7) + 30, 365, rouge) + T(X(5.5), 420, 'minus 8', { c: rouge, s: 38 }) + T(400, 510, '7 turns per second, 8 points per second:', { s: 34 }) + T(400, 555, 'looks like 1 turn backwards', { c: rouge, s: 36 });
}
{
  const N = 32, x = Array.from({ length: N }, (_, m) => 3 + 2 * Math.cos((4 * PI * m) / 16) + Math.sin((10 * PI * m) / 16)), P = plan(-8, 8, 0, 100, { x: 60, y: 110, l: 680, h: 330 });
  A['16-doses'] = titre('from |X[k]| to amplitudes, N = 32') + P.fond + suite(-16, 15, 31, (k) => { const v = tfd(x, k); return v > 1e-6 ? P.barre(k / 2, v, violet, 16) : Pt(P.X(k / 2), P.Y(0), violet, 5); }).join('') + T(P.X(0) + 24, 150, '96: mean 96/32 = 3', { c: violet, s: 34, a: 'start' }) + T(P.X(2) + 14, P.Y(32) - 40, '32: amplitude 2', { c: violet, s: 34, a: 'start' }) + T(645, P.Y(16) - 20, '16: amplitude 1', { c: violet, s: 30 }) + [-5, -2, 0, 2, 5].map((f) => T(P.X(f), 485, `${f}`.replace('-', '−'), { c: gris, s: 34 })).join('') + T(400, 560, 'frequency (Hz): each line has a twin', { c: gris, s: 34 });
}
{
  const c = 38, g = (x, y, n, m, f) => rangs(n, (i) => rangs(m, (j) => `<rect x="${x + c * Math.round(j)}" y="${y + c * Math.round(i)}" width="${c - 4}" height="${c - 4}" fill="${f}"/>`).join('')).join('');
  A['17-direct'] = titre('direct way: N × N products') + g(60, 120, 8, 1, violet) + T(125, 285, '=', { s: 50 }) + g(165, 120, 8, 8, '#9db7df') + T(500, 285, '×', { s: 50 }) + g(535, 120, 8, 1, bleu) + T(77, 470, 'X', { c: violet, s: 38 }) + T(315, 470, 'sine waves', { c: gris, s: 36 }) + T(552, 470, 'x', { c: bleu, s: 38 }) + T(600, 250, '8 points:', { s: 34, a: 'start' }) + T(600, 295, '64 products', { s: 32, a: 'start' }) + T(400, 555, '1,024 points: 1,048,576 products', { c: rouge, s: 40 });
}
A['18-moities'] = titre('two halves instead of one whole') + boite(200, 90, 400, 75, 'x: 0 1 2 3 4 5 6 7', bleu, ciel, 38) + Fl(320, 172, 220, 222) + Fl(480, 172, 580, 222) + boite(60, 230, 310, 75, 'even: 0 2 4 6', bleu, ciel, 36) + boite(430, 230, 310, 75, 'odd: 1 3 5 7', bleu, ciel, 36) + Fl(215, 312, 215, 362) + Fl(585, 312, 585, 362) + boite(60, 370, 310, 75, 'P, 4 bins', violet, lilas, 36) + boite(430, 370, 310, 75, 'Q, 4 bins', violet, lilas, 36) + Fl(280, 452, 340, 492) + Fl(520, 452, 460, 492) + T(400, 530, 'P + r·Q: bins 0 to 3', { c: vert, s: 38 }) + T(400, 580, 'P − r·Q: bins 4 to 7', { c: vert, s: 38 });
{
  const l = (y, n) => rangs(n, (i) => { const L = 480 / n; return Bx(60 + L * i + 4, y, L - 8, 72, lilas, violet, 8); }).join('') + T(565, y + 48, '4 products', { c: violet, s: 38, a: 'start' });
  A['19-recursif'] = titre('8 points: 3 levels of halves') + l(110, 1) + l(205, 2) + l(300, 4) + Lg(560, 395, 760, 395, gris, 4) + T(565, 440, '12, not 64', { c: vert, s: 38, a: 'start' }) + T(400, 515, '1,024 points: 10 levels of 512', { s: 38 }) + T(400, 568, '5,120 products, not 1,048,576', { c: vert, s: 38 });
}
{
  const c = (x, y, l, b, f) => l.map((t, i) => Bx(x + 74 * i, y, 68, 66, f, b, 8)).join('') + `<text y="${y + 46}" font-size="36" fill="${b}" text-anchor="middle" font-weight="700">${l.map((t, i) => `<tspan x="${x + 74 * i + 34}">${t}</tspan>`).join('')}</text>`;
  A['20-convoluer'] = titre('leave room for the trail') + T(100, 125, 'expected', { s: 34, a: 'start' }) + c(100, 140, ['4', '2', '3', '1', '0.5'], encre, '#f1f5fb') + T(100, 268, '3 bins: the end falls on the start', { c: rouge, s: 34, a: 'start' }) + c(100, 283, ['5', '2.5', '3'], rouge, peche) + croix(375, 316) + T(100, 412, '8 bins: zeros added first', { c: vert, s: 34, a: 'start' }) + c(100, 427, ['4', '2', '3', '1', '0.5', '0', '0', '0'], vert, menthe) + coche(730, 460) + T(400, 565, '4 + 1 = 5 and 2 + 0.5 = 2.5', { c: rouge, s: 36 });
}
const NM = 128, FM = 32, H = hann(NM), masse = Array.from({ length: NM }, (_, m) => 5 * Math.cos((10 * m) / FM));
{
  const P = plan(0, 16, 0, 5.3, { x: 100, y: 100, l: 640, h: 350 });
  A['21-fuite'] = titre('one sine wave, many bins') + P.axes + suite(0, 16, 16, (k) => P.barre(k, (2 * tfd(masse, Math.round(k))) / NM, violet, 20)).join('') + Lg(P.X(6.366), P.Y(5), P.X(6.366), P.Y(0), bleu, 6, '12 10') + T(P.X(6.366) + 22, 128, 'true: 5 cm at 1.59 Hz', { c: bleu, s: 34, a: 'start' }) + T(P.X(5.3), P.Y(3.9) + 6, '3.92', { c: violet, s: 34, a: 'end' }) + T(P.X(7.5), P.Y(2.34) + 4, '2.34', { c: violet, s: 34, a: 'start' }) + T(P.X(11.5), P.Y(1.05), 'leakage', { c: rouge, s: 38 }) + T(P.X(6), 492, '6', { c: gris, s: 34 }) + T(P.X(12), 492, '12', { c: gris, s: 34 }) + T(420, 560, 'bin k, for a 4 s recording', { c: gris, s: 36 });
}
{
  const x = masse.map((v, m) => v + 0.05 * Math.cos((2 * PI * 6 * m) / FM)), xh = x.map((v, m) => v * H[m]);
  const P = repereLog(0, 8, 0.0001, 10, { lx: false, z: { x: 125, y: 100, l: 620, h: 370 } });
  const tr = (s, d, c, e, t = '') => Ch(suite(0, 32, 32, (k) => P.p(k / 4, (2 * tfd(s, Math.round(k))) / d)), c, e, t);
  A['22-hann'] = titre('a weak line comes out of hiding') + P.grille + P.axes + tr(x, NM, violet, 7, '15 11') + tr(xh, NM / 2, vert, 8) + halo(T(P.X(4.2), 150, 'dashes: no window', { c: violet, s: 34, a: 'start' }) + T(P.X(4.35), 420, 'solid: Hann', { c: vert, s: 34, a: 'end' })) + halo(T(P.X(6.42), 302, '0.05 cm', { c: vert, s: 34, a: 'start' })) + T(110, 112, '10', { c: gris, s: 30, a: 'end' }) + T(110, 480, '10⁻⁴', { c: gris, s: 30, a: 'end' }) + T(P.X(1.59), 512, '1.59', { s: 34 }) + T(P.X(6), 512, '6 Hz', { c: vert, s: 34 }) + T(400, 572, 'amplitude (cm), log scale', { c: gris, s: 34 });
}
{
  const s = (D) => Array.from({ length: 32 * D }, (_, m) => Math.cos((4 * PI * m) / 32) + Math.cos((4.6 * PI * m) / 32));
  const l = (y, D, pas, t, c) => { const x = s(D), P = plan(1, 3.4, 0, 1.1, { x: 60, y, l: 380, h: 115 }), g = (f) => tfd(x, f * D) / tfd(x, 2.15 * D), hh = Math.max(...suite(1, 3.4, 300, g)); return P.fond + P.trace((f) => g(f) / hh, clair, 5) + suite(1, 1 + pas * Math.floor(2.4 / pas), Math.floor(2.4 / pas), (f) => Pt(...P.p(f, g(f) / hh), c, pas > 0.2 ? 12 : 7)).join('') + [2, 2.3].map((f) => Lg(P.X(f), y + 118, P.X(f), y + 134, bleu, 7)).join('') + t.map((v, i) => T(470, y + 50 + 44 * i, v, { c: i ? c : encre, s: 34, a: 'start' })).join(''); };
  A['23-separer'] = titre('two lines: 2 Hz and 2.3 Hz') + l(95, 2, 0.5, ['2 s of signal', 'one bump'], rouge) + l(255, 2, 0.125, ['2 s + 6 s of zeros', 'still one bump'], rouge) + l(415, 8, 0.125, ['8 s of signal', 'two bumps'], vert) + T(400, 588, 'blue marks: the true frequencies', { c: bleu, s: 32 });
}
{
  A['24-densite'] = titre('noise power, spread over frequencies') + Bx(110, 250, 600, 180, lilas, violet, 2) + T(410, 325, 'area = 0.04 cm²', { c: violet, s: 44 }) + T(410, 385, 'power of the noise', { c: violet, s: 36 }) + Lg(110, 120, 110, 430, gris, 4) + Lg(110, 430, 750, 430, gris, 4) + T(125, 222, '0.0008 cm² per hertz', { c: violet, s: 36, a: 'start' }) + T(110, 475, '0', { c: gris, s: 34 }) + T(710, 475, '50 Hz', { c: gris, s: 34 }) + T(400, 555, '50 × 0.0008 = 0.04 = 0.2²', { s: 42 });
}
const bruit = normales(100000).map((v) => 0.2 * v), NIV = (2 * 0.04) / 100;
const perio = (n, F) => { const x = bruit.slice(0, n), pas = 100 / n; return suite(pas, F, Math.round(F / pas) - 1, (f) => [f, (2 * tfd(x, f / pas) ** 2) / (100 * n)]); };
{
  const l = (y, n, t) => { const P = plan(0, 5, 0, 7.5 * NIV, { x: 70, y, l: 670, h: 170 }); return P.fond + Ch(perio(n, 5).map((p) => P.p(...p)), violet, n > 5000 ? 3 : 5) + Lg(70, P.Y(NIV), 740, P.Y(NIV), vert, 6) + T(740, y - 12, t, { c: violet, s: 34, a: 'end' }); };
  A['25-dispersion'] = titre('longer does not mean smoother') + l(130, 1000, '10 s') + l(350, 10000, '100 s') + T(70, 565, 'green: true level', { c: vert, s: 34, a: 'start' }) + T(740, 565, '0 to 5 Hz', { c: gris, s: 34, a: 'end' });
}
{
  const L = 1000, w = hann(L), sw = w.reduce((a, b) => a + b * b, 0), K = 199, cases = suite(1, 50, 49, Math.round);
  const S = cases.map((k) => { let s = 0; for (let j = 0; j < K; j++) s += (2 * tfd(bruit.slice(500 * j, 500 * j + L).map((v, m) => v * w[m]), k) ** 2) / (100 * sw); return [k / 10, s / K]; });
  const P = plan(0, 5, 0, 5.5 * NIV, { x: 70, y: 110, l: 670, h: 340 });
  A['26-welch'] = titre('average many short spectra') + P.fond + Ch(perio(1000, 5).map((p) => P.p(...p)), violet, 5) + Ch(S.map((p) => P.p(...p)), vert, 9) + T(400, 505, 'violet: 1 piece of 10 s', { c: violet, s: 34 }) + T(400, 552, 'green: mean of 199 pieces of 10 s', { c: vert, s: 34 }) + T(740, 480, '5 Hz', { c: gris, s: 30, a: 'end' });
}
{
  const l = (i, a, b, c, f) => Bx(50, 95 + 112 * i, 700, 98, f, c) + T(80, 95 + 112 * i + 61, `${i + 1}. ${a}`, { c, s: 36, a: 'start' }) + T(725, 95 + 112 * i + 61, b, { s: 32, a: 'end' });
  A['27-recette'] = titre('four choices, in this order') + l(0, 'filter, then fₛ', 'no ghost', rouge, peche) + l(1, 'duration D', 'lines apart', bleu, ciel) + l(2, 'window', 'weak lines', violet, lilas) + l(3, 'average', 'noise level', vert, menthe) + T(400, 580, 'then change fₛ a little: do lines move?', { s: 34 });
}
export default A;
