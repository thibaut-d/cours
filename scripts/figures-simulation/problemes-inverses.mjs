import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, r } from './outils.mjs';
import { A as M, appliquer, EXACT, LIGNE, marches, moindresCarres, moins, montee, RELEVES, rms, tikhonov, VRAI } from '../../src/lib/simulateurs/lecons/problemes-inverses.ts';

// Couleurs : relevés en encre, vrai chauffage en vert, réponse calculée en bleu, bruit en rouge, préférence « lisse » en violet.
const py = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/problemes-inverses.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 578, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y = 520) => morceaux(xs.map((v) => [R.X(v), y, v]));
const gradY = (R, ys, x = 78) => morceaux(ys.map((v) => [x, R.Y(v) + 10, String(v).replace('-', '−')]), { a: 'end' });
const Z = { x: 90, y: 100, l: 670, h: 380 };
const HEURES = [0, 4, 8, 12, 16, 20, 24];
const trace = (R, pts, c = bleu, e = 6, d = '') => Ch(pts.map((p) => R.p(p.x, p.y)), c, e, d);
const points = (R, y = RELEVES, c = encre, k = 7) => y.map((v, i) => Pt(...R.p((i + 1) / 2, v), c, k)).join('');
const cadre = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const petit = tikhonov(py.petit.beta, RELEVES), lisse = tikhonov(py.lisse.beta, RELEVES, true);

{ // situation
  const R = repere(0, 24, -0.6, 10, Z);
  A['01-situation'] = titre('who heated, when, how much?') + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), clair, 4) + R.axes + points(R) + T(R.X(1), R.Y(6.6), 'a probe, every', { ...D, s: 36 }) + T(R.X(1), R.Y(6.6) + 44, 'half-hour', { ...D, s: 36 }) + gradX(R, HEURES) + gradY(R, [0, 5, 10]) + legende('time (h); warming, in °C');
}
{ // trace d'une demi-heure
  const R = repere(0, 24, 0, 1.15, Z), f = (t) => montee(t) - montee(t - 0.5);
  A['02-direct'] = titre('one cause, its trace') + Bx(R.X(0), R.Y(1.12), R.X(0.5) - R.X(0), R.Y(0) - R.Y(1.12), menthe, vert, 3) + trace(R, suite(0, 24, 300, (t) => ({ x: t, y: f(t) })), encre, 7) + R.axes + T(R.X(1.1), R.Y(1.07), '1 kW for half an hour', { ...D, s: 36, c: vert }) + T(R.X(7), R.Y(0.86), 'the probe rises, peaks', { ...D, s: 36 }) + T(R.X(7), R.Y(0.86) + 44, 'near 3 h, then fades', { ...D, s: 36 }) + gradX(R, HEURES) + gradY(R, [0, 0.5, 1]) + legende('time (h); warming, in °C');
}
{ // matrice
  const n = 16, k = 20, x0 = 245, y0 = 130;
  const cases = Array.from({ length: n * n }, (_, q) => [Math.floor(q / n), q % n]).filter(([i, j]) => j <= i).map(([i, j]) => `<rect x="${x0 + j * k}" y="${y0 + i * k}" width="${k + 0.5}" height="${k + 0.5}" fill="${bleu}" opacity="${r(M[3 * i + 1][3 * j] * 10) / 10}"/>`).join('');
  A['03-matrice'] = titre('48 causes, 48 readings') + Bx(70, y0, 60, 320, '#f1f5fb', encre, 6) + T(185, 310, '≈', { s: 60 }) + Bx(x0 - 3, y0 - 3, 326, 326, 'none', bleu, 4) + cases + T(612, 305, '·', { s: 80 }) + Bx(660, y0, 60, 320, menthe, vert, 6) + T(100, 500, 'readings y', { s: 34 }) + T(405, 500, 'traces A', { s: 34, c: bleu }) + T(690, 500, 'powers x', { s: 34, c: vert }) + legende('one column = the trace of one half-hour', gris, 560);
}
A['04-inverse'] = titre('there, and back') + boite(40, 215, 260, 170, 'heating x', vert, menthe, 42) + boite(500, 215, 260, 170, 'readings y', encre, '#f1f5fb', 42) + Fl(300, 245, 490, 245, bleu) + Fl(500, 355, 312, 355, rouge) + T(400, 160, 'direct: multiply by A', { s: 40, c: bleu }) + T(400, 460, 'inverse: which x gives this y?', { s: 40, c: rouge }) + legende('the second road is the hard one', gris, 555, 34);
{ // deux causes
  const R = repere(0, 24, 0, 4, { x: 440, y: 170, l: 320, h: 250 }), y = appliquer(VRAI.map((_, k) => (k >= 12 && k < 18 ? 0.6 : 0)));
  A['05-deux-causes'] = titre('two causes, one reading') + boite(40, 130, 290, 120, 'radiator 0.6 kW', vert, menthe) + boite(40, 350, 290, 120, 'sun 0.6 kW', rouge, peche) + Fl(340, 190, 425, 260) + Fl(340, 410, 425, 330) + R.axes + trace(R, [{ x: 0, y: 0 }, ...y.map((v, i) => ({ x: (i + 1) / 2, y: v }))], encre, 7) + T(600, 145, 'the same curve', { s: 36 }) + T(600, 465, '24 h', { s: 30, c: gris }) + legende('the probe only sees the sum', encre, 550, 36);
}
{ // existence
  const Y = (v) => 440 - (v - 3.6) * 650;
  A['06-existence'] = titre('no program gives both') + Lg(90, Y(3.825), 710, Y(3.825), bleu, 6, '14 11') + Lg(240, Y(3.94), 240, Y(3.825), rouge, 6) + Lg(560, Y(3.71), 560, Y(3.825), rouge, 6) + T(265, Y(3.87), 'gap', { ...D, s: 34, c: rouge }) + T(535, Y(3.76), 'gap', { ...F, s: 34, c: rouge }) + Pt(240, Y(3.94), encre, 20) + Pt(560, Y(3.71), encre, 20) + T(240, Y(3.94) - 38, 'probe 1: 3.94 °C', { s: 38 }) + T(560, Y(3.71) + 62, 'probe 2: 3.71 °C', { s: 38 }) + T(720, Y(3.825) - 22, 'one forecast', { ...F, s: 36, c: bleu }) + legende('same place, same time: 10 h', gris, 550, 34);
}
{ // unicité
  const z = (x) => ({ x, y: 150, l: 300, h: 290 }), a = repere(0, 4, 0, 1.2, z(60)), b = repere(0, 4, 0, 1.2, z(440)), barres = (R, l, c, f) => l.map((v, i) => Bx(R.X(i) + 6, R.Y(v), 63, R.Y(0) - R.Y(v), f, c, 4)).join('');
  A['07-unicite'] = titre('one hour, two programs') + barres(a, [0.6, 0.6, 0.6, 0.6], vert, menthe) + barres(b, py.couple, bleu, ciel) + a.axes + b.axes + T(210, 125, 'steady 0.6 kW', { s: 36, c: vert }) + T(590, 125, '0.80, 0.07, 1.07, 0.46', { s: 32, c: bleu }) + T(400, 485, 'four quarter-hours each', { s: 32, c: gris }) + legende('exactly the same half-hour readings', encre, 555, 38);
}
{ // stabilité
  const l = [[1, '6 h', '0.006 kW'], [6, '1 h', '0.16 kW'], [30, '6 min', '16 kW']];
  A['08-stabilite'] = titre('a ripple of 0.01 °C') + l.map(([n, , ], k) => { const y = 215 + k * 130; return Ch(suite(0, 1, 600, (u) => [215 + u * 260, y - 24 * Math.sin(2 * Math.PI * n * u)]), rouge, 4) + Fl(495, y, 555, y); }).join('') + morceaux(l.map(([, p], k) => [185, 227 + k * 130, p]), { s: 38, c: rouge, a: 'end' }) + morceaux(l.map(([, , p], k) => [570, 227 + k * 130, p]), { s: 42, c: bleu, a: 'start' }) + morceaux([[185, 135, 'one wave in'], [660, 135, 'heating needed']], { s: 32 }).replace('x="185"', 'x="150"') + legende('tiny on the probe, huge in the answer', encre, 560, 36);
}
{ // conditionnement
  const R = repereLog(10, 1000, 10, 1e6, { z: { x: 130, y: 100, l: 620, h: 380 } }), l = Object.entries(py.kappa).map(([n, k]) => [Number(n), k]);
  A['09-conditionnement'] = titre('finer slots, more fragile') + R.grille + Ch(l.map(([n, k]) => R.p(n, k)), bleu, 6) + l.map(([n, k]) => Pt(...R.p(n, k), bleu, 13)).join('') + R.axes + halo(T(R.X(58), R.Y(1190) + 40, '48 slots: 1,190', { ...D, s: 36, c: bleu })) + halo(T(R.X(205), R.Y(145000) - 6, '240 slots: 145,000', { ...F, s: 36, c: bleu })) + morceaux([10, 100, 1000].map((v) => [R.X(v), 520, v.toLocaleString('en')])) + morceaux([[10, '10'], [1000, '10³'], [1e5, '10⁵']].map(([v, t]) => [118, R.Y(v) + 10, t]), { a: 'end' }) + legende('number of slots in 24 h; amplification κ');
}
{ // identifiabilité pratique
  const a = repere(0, 24, 0, 1.3, { x: 90, y: 120, l: 670, h: 180 }), b = repere(0, 24, 0, 16, { x: 90, y: 350, l: 670, h: 150 }), x = py.alterne.map((v) => 0.6 + v), y = appliquer(x), z = appliquer(x.map(() => 0.6));
  A['10-pratique'] = titre('two programs, one curve?') + trace(a, marches(x), rouge, 4) + trace(a, [{ x: 0, y: 0.6 }, { x: 24, y: 0.6 }], vert, 7) + a.axes + trace(b, z.map((v, i) => ({ x: (i + 1) / 2, y: v })), vert, 13) + trace(b, y.map((v, i) => ({ x: (i + 1) / 2, y: v })), rouge, 5, '16 14') + b.axes + T(100, 108, 'heating: steady, or up and down', { ...D, s: 32 }) + T(b.X(9), b.Y(3.2), 'readings: 0.009 °C apart', { ...D, s: 36 }) + gradY(a, [0, 0.6, 1.2]) + gradY(b, [0, 15]) + legende('24 hours; kW on top, °C below', gris, 560);
}
{ // brut
  const R = repere(0, 24, -6, 7, Z);
  A['11-brut'] = titre('the raw answer: fits, and absurd') + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), gris, 3) + trace(R, marches(py.brut.x), bleu, 5) + trace(R, LIGNE, vert, 7) + R.axes + T(R.X(0.6), R.Y(5.6), 'raw answer', { ...D, s: 38, c: bleu }) + T(R.X(0.6), R.Y(-4.4), 'true heating', { ...D, s: 38, c: vert }) + gradX(R, HEURES) + gradY(R, [-5, 0, 5]) + legende('time (h); power, in kW');
}
{ // motifs
  const l = [[1, '17.5'], [3, '6.5'], [11, '1.0'], [48, '0.015']];
  A['12-motifs'] = titre('48 patterns, 48 strengths') + l.map(([k], i) => { const y = 165 + i * 105, v = py.v[k], m = Math.max(...v.map(Math.abs)); return Lg(150, y, 520, y, clair, 3) + Ch(v.map((u, j) => [150 + (j * 370) / 47, y - (u / m) * 38]), bleu, 5); }).join('') + morceaux(l.map(([k], i) => [40, 177 + i * 105, 'no. ' + k]), { s: 34, c: bleu, a: 'start' }) + morceaux(l.map(([, s], i) => [550, 177 + i * 105, s + ' °C/kW']), { s: 38, c: encre, a: 'start' }) + legende('fast patterns hardly reach the probe', encre, 560, 36);
}
{ // division
  const R = repereLog(1, 48, 0.001, 10, { lx: false, z: { x: 130, y: 100, l: 620, h: 380 } }), f = (k) => 0.1 / py.s[k - 1];
  A['13-diviser'] = titre('the same noise, divided') + R.grille + Ch(py.s.map((_, i) => R.p(i + 1, f(i + 1))), rouge, 7) + [1, 12, 48].map((k) => Pt(...R.p(k, f(k)), rouge, 13)).join('') + R.axes + T(R.X(3), R.Y(0.003), '0.006 kW', { ...D, s: 38, c: rouge }) + T(R.X(13.5), R.Y(0.035), '0.11 kW', { ...D, s: 38, c: rouge }) + T(R.X(42), R.Y(3.5), '6.8 kW', { ...F, s: 38, c: rouge }) + gradX(R, [1, 12, 24, 36, 48]) + morceaux([0.001, 0.01, 0.1, 1, 10].map((v) => [118, R.Y(v) + 10, v]), { a: 'end' }) + legende('pattern number; noise in the answer, in kW');
}
{ // Picard
  const R = repereLog(1, 48, 0.001, 100, { lx: false, z: { x: 130, y: 100, l: 620, h: 380 } });
  A['14-picard'] = titre('where the signal drowns') + R.grille + Ch(py.s.map((v, i) => R.p(i + 1, v)), bleu, 6) + Lg(R.X(1), R.Y(0.1), R.X(48), R.Y(0.1), rouge, 5, '14 11') + py.c.map((v, i) => Pt(...R.p(i + 1, Math.max(v, 0.001)), encre, 8)).join('') + R.axes + T(R.X(8), R.Y(26), 'dots: component of the readings', { ...D, s: 32 }) + T(R.X(24), R.Y(2.6), 'noise level: 0.1 °C', { ...D, s: 34, c: rouge }) + T(R.X(2), R.Y(0.0026), 'line: strength of patterns', { ...D, s: 32, c: bleu }) + gradX(R, [1, 12, 24, 36, 48]) + morceaux([[0.001, '0.001'], [0.1, '0.1'], [10, '10']].map(([v, t]) => [118, R.Y(v) + 10, t]), { a: 'end' }) + legende('pattern number');
}
{ // SVD tronquée
  const l = [[4, 'too few'], [12, 'about right'], [30, 'too many']];
  A['15-tronquee'] = titre('how many patterns to keep?') + l.map(([k], i) => { const R = repere(0, 24, -0.45, 1.25, { x: 250, y: 100 + i * 150, l: 510, h: 130 }); return Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), gris, 3) + trace(R, LIGNE, vert, 6) + trace(R, marches(py.tronquee[k].x), bleu, 5); }).join('') + l.map(([k, t], i) => morceaux([[40, 160 + i * 150, `keep ${k}`, bleu], [40, 200 + i * 150, t]], { s: 34, a: 'start' })).join('') + legende('green: true heating, over 24 h', vert, 575);
}
A['16-critere'] = titre('two wishes, one total') + boite(40, 130, 330, 120, 'match the readings', encre, '#f1f5fb', 32) + boite(430, 130, 330, 120, 'stay small', bleu, ciel, 36) + T(205, 325, '|y − A·x|²', { s: 46 }) + T(400, 325, '+', { s: 54 }) + T(595, 325, 'β² · |x|²', { s: 46, c: bleu }) + Lg(130, 420, 670, 420, gris, 8) + Pt(290, 420, bleu, 20) + morceaux([[130, 480, 'β small: noisy'], [660, 480, 'β large: flat']], { s: 34 }).replace('x="130"', 'x="170"').replace('x="660"', 'x="640"') + legende('β is the dose', bleu, 560, 40);
{ // question du simulateur
  const R = repere(0, 24, -0.3, 1.2, Z);
  A['17-question'] = titre('same dose, quieter probe?') + trace(R, LIGNE, vert, 7) + trace(R, marches(tikhonov(0.8, RELEVES)), bleu, 6) + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), clair, 3) + R.axes + T(R.X(0.6), R.Y(1.07), 'noise 0.1 °C, dose 0.8: error 0.12 kW', { ...D, s: 34, c: bleu }) + T(R.X(0.6), R.Y(0.9), 'noise 0.01 °C, dose 0.8: error ?', { ...D, s: 34, c: rouge }) + gradX(R, HEURES) + gradY(R, [0, 0.5, 1]) + legende('time (h); power, in kW');
}
{ // facteurs de filtre
  const R = repere(1, 48, 0, 1.08, Z), f = (b) => py.s.map((s, i) => R.p(i + 1, (s * s) / (s * s + b * b)));
  A['18-filtre'] = titre('what the dose lets through') + Ch([R.p(1, 1), R.p(12.5, 1), R.p(12.5, 0), R.p(48, 0)], gris, 5, '14 11') + [[0.2, rouge], [0.67, bleu], [3.2, violet]].map(([b, c]) => Ch(f(b), c, 7)).join('') + R.axes + T(R.X(26), R.Y(0.66), 'β = 0.2', { ...D, s: 38, c: rouge }) + T(R.X(16.5), R.Y(0.44), '0.67', { ...D, s: 38, c: bleu }) + T(R.X(2), R.Y(0.12), '3.2', { ...D, s: 38, c: violet }) + T(R.X(13.5), R.Y(1.01), 'dashed: keep 12, drop the rest', { ...D, s: 32, c: gris }) + gradX(R, [1, 12, 24, 36, 48]) + gradY(R, [0, 0.5, 1]) + legende('pattern number; share kept');
}
A['19-qr'] = titre('48 more rows, then QR') + Bx(120, 120, 230, 170, ciel, bleu, 6) + Bx(120, 300, 230, 170, lilas, violet, 6) + Lg(130, 310, 340, 460, violet, 8) + T(235, 220, 'A', { s: 54, c: bleu }) + T(300, 355, 'β', { s: 48, c: violet }) + T(400, 312, '·', { s: 80 }) + Bx(440, 210, 60, 170, menthe, vert, 6) + T(470, 310, 'x', { s: 44, c: vert }) + T(555, 315, '≈', { s: 60 }) + Bx(610, 120, 80, 170, '#f1f5fb', encre, 6) + Bx(610, 300, 80, 170, '#fff', gris, 6) + morceaux([[650, 220, 'y', encre], [650, 400, '0', gris]], { s: 46 }) + legende('new rows say: each power should be near 0', gris, 555, 34);
{ // a priori
  const R = repere(-1.8, 1.8, 0, 1.12, { x: 60, y: 110, l: 680, h: 360 }), f = (u) => (v) => Math.exp(-((v / u) ** 2) / 2), c = (u, k, e) => Ch(suite(-1.8, 1.8, 200, (v) => R.p(v, f(u)(v))), k, e);
  A['20-a-priori'] = titre('a dose is a belief') + c(0.5, violet, 7) + c(0.15, bleu, 7) + R.axes + T(R.X(0.75), R.Y(0.6), 'u₀ = 0.5 kW', { ...D, s: 38, c: violet }) + T(R.X(0.75), R.Y(0.6) + 44, 'β = 0.2', { ...D, s: 38, c: violet }) + T(R.X(-0.58), R.Y(0.75), 'u₀ = 0.15 kW', { ...F, s: 34, c: bleu }) + T(R.X(-0.58), R.Y(0.75) + 44, 'β = 0.67', { ...F, s: 34, c: bleu }) + morceaux([-1, 0, 1].map((v) => [R.X(v), 510, String(v).replace('-', '−')])) + legende('power of one half-hour (kW), before measuring');
}
{ // petit ou lisse
  const R = repere(0, 24, -0.3, 1.2, Z);
  A['21-petit-ou-lisse'] = titre('prefer small, or prefer smooth?') + trace(R, LIGNE, vert, 6) + trace(R, marches(petit), bleu, 6) + trace(R, marches(lisse), violet, 6, '14 10') + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), clair, 3) + R.axes + T(R.X(0.6), R.Y(1.06), 'small', { ...D, s: 38, c: bleu }) + T(R.X(5.4), R.Y(1.06), 'smooth (dashed)', { ...D, s: 38, c: violet }) + T(R.X(0.6), R.Y(0.85), 'true', { ...D, s: 38, c: vert }) + gradX(R, HEURES) + gradY(R, [0, 0.5, 1]) + legende('time (h); power, in kW');
}
{ // courbe en U
  const R = repereLog(0.1, 10, 0, 0.4, { ly: false, z: Z }), l = py.u.filter((p) => p.b > 0.099 && p.b < 10.1), c = (k, w, e, d) => Ch(l.map((p) => R.p(p.b, p[k])), w, e, d);
  A['22-biais-bruit'] = titre('two errors that trade places') + c('bruit', rouge, 6, '14 11') + c('sans', gris, 6, '3 13') + c('erreur', bleu, 8) + R.axes + Pt(...R.p(0.45, 0.108), vert, 14) + T(R.X(0.17), R.Y(0.335), 'noise (dashed)', { ...D, s: 34, c: rouge }) + T(R.X(9.6), R.Y(0.13), 'bias (dotted)', { ...F, s: 34, c: gris }) + T(R.X(2.7), R.Y(0.25), 'total', { ...F, s: 38, c: bleu }) + T(R.X(0.45), R.Y(0.108) - 34, 'lowest', { s: 34, c: vert }) + gradX(R, [0.1, 1, 10]) + gradY(R, [0, 0.2, 0.4]) + legende('dose β (°C per kW); error, in kW');
}
{ // désaccord
  const R = repereLog(0.1, 3.2, 0, 0.3, { ly: false, z: Z }), b = py.petit.beta, f = (v) => rms(moins(RELEVES, appliquer(tikhonov(v, RELEVES))));
  A['23-desaccord'] = titre('miss the readings by the noise') + cadre('c23', Z, Ch(suite(-1, Math.log10(3.2), 60, (u) => R.p(10 ** u, f(10 ** u))), bleu, 8)) + Lg(R.X(0.1), R.Y(0.1), R.X(3.2), R.Y(0.1), rouge, 5, '14 11') + Lg(...R.p(b, 0.1), ...R.p(b, 0), vert, 5, '12 10') + R.axes + Pt(...R.p(b, 0.1), vert, 15) + T(R.X(0.115), R.Y(0.115), 'noise: 0.1 °C', { ...D, s: 36, c: rouge }) + T(R.X(1.15), R.Y(0.21), 'misfit', { ...F, s: 38, c: bleu }) + T(R.X(b) + 16, R.Y(0.03), 'β = 0.67', { ...D, s: 38, c: vert }) + gradX(R, [0.1, 0.4, 1, 3.2]) + gradY(R, [0, 0.1, 0.2, 0.3]) + legende('dose β (°C per kW); typical misfit, in °C');
}
{ // courbe en L
  const R = repereLog(0.03, 1, 1.8, 18, { z: { x: 100, y: 100, l: 660, h: 380 } }), pt = (b) => { const x = tikhonov(b, RELEVES); return R.p(rms(moins(RELEVES, appliquer(x))), Math.sqrt(x.reduce((s, v) => s + v * v, 0))); };
  const c = pt(py.coin.petit.beta), d = pt(py.petit.beta);
  A['24-courbe-en-l'] = titre('the elbow of the L') + cadre('c24', { x: 100, y: 100, l: 660, h: 380 }, Ch(suite(-2.2, 0.75, 90, (u) => pt(10 ** u)), bleu, 8)) + R.axes + Pt(...c, violet, 15) + Pt(...d, vert, 15) + T(c[0] + 26, c[1] - 26, 'elbow: β = 0.19', { ...D, s: 36, c: violet }) + T(d[0] + 4, d[1] + 52, 'noise rule: 0.67', { s: 36, c: vert }) + T(210, 160, 'noisy', { ...D, s: 36, c: gris }) + T(745, 385, 'flat', { ...F, s: 36, c: gris }) + morceaux([0.03, 0.1, 0.3, 1].map((v) => [R.X(v), 520, v])) + morceaux([2, 5, 10].map((v) => [88, R.Y(v) + 10, v]), { a: 'end' }) + legende('misfit (°C); size of the answer (kW)');
}
{ // marge trompeuse
  const R = repere(0, 24, -0.3, 1.2, Z), haut = petit.map((v, i) => v + py.petit.marge[i]), bas = petit.map((v, i) => v - py.petit.marge[i]);
  A['25-marge'] = titre('narrow band, truth outside') + `<path d="M${[...marches(haut), ...marches(bas).reverse()].map((p) => R.p(p.x, p.y).map(r).join(' ')).join('L')}Z" fill="${ciel}" stroke="${bleu}" stroke-width="2"/>` + trace(R, marches(petit), bleu, 4) + trace(R, LIGNE, vert, 6) + R.axes + T(R.X(0.6), R.Y(1.06), 'answer ± margin', { ...D, s: 38, c: bleu }) + T(R.X(0.6), R.Y(0.88), 'true heating', { ...D, s: 38, c: vert }) + T(R.X(22.9), R.Y(-0.2), 'missed', { ...F, s: 38, c: rouge }) + `<circle cx="${r(R.X(23.7))}" cy="${r(R.Y(0.2))}" r="30" fill="none" stroke="${rouge}" stroke-width="6"/>` + gradX(R, HEURES) + gradY(R, [0, 0.5, 1]) + legende('time (h); power, in kW');
}
{ // crime inverse
  const e = moins(moindresCarres(M, EXACT), VRAI), z = (y) => ({ x: 90, y, l: 670, h: 130 }), a = repere(0, 24, -0.35, 0.35, z(160)), b = repere(0, 24, -0.35, 0.35, z(370));
  A['26-crime'] = titre('no noise at all: which test is honest?', 40) + trace(a, [{ x: 0, y: 0 }, { x: 24, y: 0 }], gris, 8) + Lg(...b.p(0, 0), ...b.p(24, 0), clair, 3) + trace(b, marches(e), bleu, 5) + Lg(90, 160, 90, 290, gris, 4) + Lg(90, 370, 90, 500, gris, 4) + T(100, 140, 'data made with A itself: zero error', { ...D, s: 34, c: gris }) + T(100, 350, 'data made minute by minute', { ...D, s: 34, c: bleu }) + gradY(a, [-0.3, 0, 0.3]) + gradY(b, [-0.3, 0, 0.3]) + legende('error of the raw answer (kW), over 24 h', gris, 560);
}
{ // réponse : quand, et à quelle puissance
  const R = repere(0, 24, -0.3, 1.2, Z);
  A['27-reponse'] = titre('when, and how much?') + Bx(R.X(23), R.Y(1.2), R.X(24) - R.X(23), R.Y(-0.3) - R.Y(1.2), clair, 'none', 0) + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), clair, 3) + trace(R, marches(petit), bleu, 6) + trace(R, marches(lisse), violet, 6, '14 10') + R.axes + morceaux([[R.X(7.25), R.Y(0.82), '5:30 to 9:00'], [R.X(7.25), R.Y(0.82) + 40, 'near 0.6 kW']], { s: 34, c: encre }) + morceaux([[R.X(17.2), R.Y(1.1), 'from 16:30,'], [R.X(17.2), R.Y(1.1) + 40, 'up to 0.8 kW']], { s: 34, c: encre }) + T(R.X(23.5), R.Y(1.08), '?', { s: 40, c: rouge }) + morceaux([[R.X(10.6), R.Y(0.5), 'small', bleu], [R.X(10.6), R.Y(0.5) + 40, 'smooth', violet], [R.X(10.6), R.Y(0.5) + 80, '(dashed)', violet]], { s: 32, a: 'start' }) + gradX(R, HEURES) + gradY(R, [0, 0.5, 1]) + legende('time (h); power, in kW');
}
{ // énergies
  const h = 60, l = [['morning', [py.petit.matin, py.lisse.matin, 2.1], 190], ['evening', [py.petit.soir, py.lisse.soir, 5.2], 520]];
  A['28-energie'] = titre('energy: two preferences, one truth', 40) + Lg(60, 470, 740, 470, gris, 4) + l.map(([, v, x]) => v.map((e, i) => Bx(x - 105 + i * 72, 470 - e * h, 62, e * h, [ciel, lilas, menthe][i], [bleu, violet, vert][i], 4)).join('')).join('') + morceaux(l.flatMap(([, v, x]) => v.map((e, i) => [x - 74 + i * 72, 458 - e * h, e.toFixed(2), [bleu, violet, vert][i]])), { s: 30 }) + morceaux(l.map(([t, , x]) => [x, 515, t]), { s: 38, c: encre }) + morceaux([[60, 575, 'small', bleu], [200, 575, 'smooth', violet], [370, 575, 'true program (kWh)', vert]], { s: 34, a: 'start' });
}
export default A;
