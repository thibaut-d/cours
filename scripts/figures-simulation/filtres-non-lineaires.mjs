import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche, doubleFleche, cercle, halo } from './outils.mjs';

// Couleurs : couloir A et particules en bleu, couloir B et EKF en rouge brique, UKF et poids en violet, balises et référence en vert, mur en gris.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/filtres-non-lineaires.json', import.meta.url), 'utf8'));
const S = {}, I = D.images, mur = '#c3ccd9';
const E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n = (v, d = 2) => v.toFixed(d).replace('-', '−');
/** Une ligne de textes (graduations, rangée de tableau) : [x, y, texte, couleur, ancre]. */
const L = (mots, z = 28, g0 = gris) => `<text font-size="${z}" font-weight="700" text-anchor="middle" fill="${g0}">${mots.map(([x, y, m, c, a]) => `<tspan x="${x.toFixed(1)}" y="${y.toFixed(1)}"${c ? ` fill="${c}"` : ''}${a ? ` text-anchor="${a}"` : ''}>${m}</tspan>`).join('')}</text>`;
const gx = (R, xs, y, nom = (v) => n(v, 0)) => L(xs.map((v) => [R.X(v), y, nom(v)]));
const gy = (R, ys, x0, nom = (v) => n(v, 0)) => L(ys.map((v) => [R.X(x0) - 12, R.Y(v) + 10, nom(v), '', 'end']));
const aire = (p, f) => `<path d="M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${f}"/>`;
const normale = (x, m, s) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
const balise = (x, y, k = 17) => Pt(x, y, vert, k) + `<circle cx="${x}" cy="${y}" r="${k + 11}" fill="none" stroke="${vert}" stroke-width="4"/>`;

S['01-deux-couloirs'] = titre('same distance, two places') + Bx(40, 262, 610, 76, mur, 'none', 4) + T(200, 312, 'wall', { s: 32 }) + Lg(40, 110, 740, 110, gris, 5) + Lg(40, 490, 740, 490, gris, 5)
  + Lg(300, 190, 690, 300, bleu, 5, '14 10') + Lg(300, 410, 690, 300, rouge, 5, '14 10') + Bx(255, 160, 80, 56, bleu) + Bx(255, 384, 80, 56, rouge) + balise(690, 300) + T(690, 250, 'beacon', { c: vert, s: 32 })
  + T(60, 200, 'corridor A', { ...G, c: bleu, s: 34 }) + T(60, 424, 'corridor B', { ...G, c: rouge, s: 34 }) + T(520, 220, 'd', { s: 38, c: bleu }) + T(520, 402, 'd', { s: 38, c: rouge }) + bas('one reading cannot choose', 36, 556);

{ const R = repere(-4, 4, 5.4, 7.4, { x: 90, y: 100, l: 650, h: 360 }), d = (c) => Math.hypot(6, c), p = d(2), t = (c) => p + (2 / p) * (c - 2);
  S['02-tangente'] = titre('distance at a = 6 m') + R.axes + Ch(suite(-4, 4, 100, (c) => R.p(c, d(c))), bleu, 7) + Ch([R.p(-1.6, 6), R.p(1.6, 6)], rouge, 6) + Ch([R.p(0.75, t(0.75)), R.p(3.9, t(3.9))], violet, 6) + Pt(...R.p(0, 6), rouge, 13) + Pt(...R.p(2, p), violet, 13)
    + T(R.X(-0.4), R.Y(5.72), 'slope 0', { c: rouge }) + T(R.X(1.35), R.Y(6.72), 'slope 0.32', { c: violet }) + gx(R, [-4, -2, 0, 2, 3.6], 500, (v) => (v > 3 ? 'c = 4 m' : n(v, 0))) + gy(R, [6, 7], -4) + bas('at c = 0, the tangent sees no side', 35, 566); }

S['03-ekf'] = titre('EKF, two paths') + boite(40, 130, 210, 100, 'estimate', bleu, ciel) + Fl(255, 180, 318, 180, bleu) + boite(325, 130, 210, 100, 'curve f, h', bleu, '#fff') + boite(40, 350, 210, 100, 'doubt P', violet, lilas) + Fl(255, 400, 318, 400, violet) + boite(325, 350, 210, 100, 'tangents F, H', violet, '#fff', 30)
  + Fl(540, 180, 640, 240, bleu) + Fl(540, 400, 640, 340, violet) + boite(595, 245, 175, 90, 'correct', vert, menthe, 36) + bas('new tangents at each step', 36, 545);

{ let g = 2026; const u = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }, z = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), X = (a) => 150 + a * 44, Y = (c) => 300 - c * 44;
  const pts = Array.from({ length: 200 }, () => { const t = (z() * 20 * Math.PI) / 180, r = 10 + 0.1 * z(); return [r * Math.cos(t), r * Math.sin(t)]; }).filter(([, c]) => Math.abs(c) < 5);
  S['04-cap'] = titre('10 m, heading 0° ± 20° (std)') + pts.map(([a, c]) => Pt(X(a), Y(c), '#7fa3dc', 6)).join('') + Pt(X(0), 300, encre, 16) + T(X(0) - 20, 352, 'start', { s: 32 }) + Lg(X(0) + 22, 300, X(9.1), 300, clair, 5, '14 10') + Pt(X(10), 300, rouge, 13) + Pt(X(9.41), 300, violet, 13)
    + T(470, 230, 'true mean 9.41 m', { ...E, c: violet, s: 32 }) + Lg(478, 233, X(9.41) - 8, 286, violet, 4) + T(470, 392, 'EKF 10.00 m', { ...E, c: rouge, s: 32 }) + Lg(478, 380, X(10) - 8, 314, rouge, 4) + bas('every turn shortens the way', 36, 572); }

{ const c = D.cap, h = (v) => 480 - v * 3.5;
  S['05-trop-sur'] = titre('how often is the truth inside?') + Lg(70, 480, 750, 480, gris, 4) + c.map((q, i) => Bx(95 + i * 130, h(q.couv_ekf), 90, q.couv_ekf * 3.5, rouge, 'none', 6)).join('') + L(c.map((q, i) => [140 + i * 130, h(q.couv_ekf) + (q.couv_ekf > 85 ? 48 : -14), q.couv_ekf, q.couv_ekf > 85 ? '#fff' : rouge]), 34) + L(c.map((q, i) => [140 + i * 130, 516, `${q.deg}°`]), 30) + Lg(70, h(95), 750, h(95), vert, 6, '16 12') + T(745, h(95) - 18, 'promised 95%', { ...E, c: vert }) + bas('heading doubt (std), EKF margin', 34, 570); }

{ const C = cercle(400, 300, 170), g = Math.PI / 180, a = 176 * g, b = -176 * g;
  S['06-angle'] = titre('2° apart, not 358°') + C.trait() + Fl(400, 300, ...C.p(a, 170), bleu, 6) + Fl(400, 300, ...C.p(b, 170), vert, 6) + Fl(400, 300, ...C.p(0, 170), rouge, 6) + croix(690, 300) + T(215, 235, 'expected', { ...E, c: bleu, s: 32 }) + T(215, 272, '179°', { ...E, c: bleu, s: 32 }) + T(215, 345, 'read', { ...E, c: vert, s: 32 }) + T(215, 382, '−179°', { ...E, c: vert, s: 32 }) + T(588, 368, 'plain', { ...G, c: rouge, s: 32 }) + T(588, 406, 'subtraction', { ...G, c: rouge, s: 32 }) + T(590, 312, '0°', { ...G, c: rouge, s: 36 }) + bas('wrap every angle gap', 36, 556); }

{ const R = repere(-3.4, 3.4, 0, 0.42, { x: 70, y: 90, l: 660, h: 260 }), s3 = Math.sqrt(3);
  S['07-points'] = titre('three points stand for a bell') + Ch(suite(-3.4, 3.4, 120, (v) => R.p(v, normale(v, 0, 1))), bleu, 7) + Lg(70, 350, 730, 350, gris, 4) + [[-s3, 13], [0, 26], [s3, 13]].map(([v, k]) => Pt(R.X(v), 400, violet, k)).join('') + T(R.X(-s3), 455, '1/6', { c: violet }) + T(R.X(0), 465, '2/3', { c: violet }) + T(R.X(s3), 455, '1/6', { c: violet }) + doubleFleche(R.X(0) + 4, R.X(s3) - 4, 325, encre) + halo(T(R.X(s3 / 2) - 8, 295, '1.73 σ', { s: 32 })) + bas('same mean, same spread', 36, 556); }

{ const R = repere(-52, 52, 5.6, 10.6, { x: 90, y: 90, l: 650, h: 380 }), f = (t) => 10 * Math.cos((t * Math.PI) / 180), a = 34.64;
  S['08-a-la-main'] = titre('send the points through the curve') + R.axes + Ch(suite(-52, 52, 120, (t) => R.p(t, f(t))), bleu, 7) + Lg(R.X(-46), R.Y(9.41), R.X(46), R.Y(9.41), violet, 5, '14 10') + Pt(...R.p(0, 10), violet, 20) + Pt(...R.p(a, f(a)), violet, 12) + Pt(...R.p(-a, f(a)), violet, 12)
    + T(R.X(6), R.Y(10.15), '10.00', { ...G, c: violet, s: 32 }) + L([[R.X(-a) + 24, R.Y(8), '8.23', '', 'start'], [R.X(a) - 24, R.Y(8), '8.23', '', 'end']], 32, violet) + T(R.X(0), R.Y(8.9), 'mean 9.41', { c: violet, s: 32 }) + T(R.X(0), R.Y(6.6), '10 cos θ', { c: bleu }) + gx(R, [-a, 0, a], 507, (v) => (v ? `${n(v, 1)}°` : 'θ = 0°')) + gy(R, [6, 8, 10], -52) + bas('three tries, no derivative', 35, 568); }

{ const [cx, cy] = [400, 290], g1 = [170, 85], g2 = [0, 95], e = (k, c, w, d = '') => Ch(suite(0, 2 * Math.PI, 100, (u) => [cx + k * (g1[0] * Math.cos(u) + g2[0] * Math.sin(u)), cy - k * (g1[1] * Math.cos(u) + g2[1] * Math.sin(u))]), c, w, d), q = Math.sqrt(3);
  const p = [g1, g2].flatMap(([a, b]) => [[cx + q * a, cy - q * b], [cx - q * a, cy + q * b]]);
  S['09-plusieurs'] = titre('two numbers, five points') + e(1, bleu, 6) + p.map(([a, b]) => Lg(cx, cy, a, b, violet, 4)).join('') + p.map(([a, b]) => Pt(a, b, violet, 13)).join('') + Pt(cx, cy, violet, 22) + T(cx + 26, cy + 40, '1/3', { ...G, c: violet, s: 30 }) + T(p[0][0] + 28, p[0][1] + 12, '1/6', { ...G, c: violet }) + T(p[1][0] - 28, p[1][1] + 12, '1/6', { ...E, c: violet }) + T(p[2][0] + 28, p[2][1] + 12, '1/6', { ...G, c: violet }) + T(p[3][0] - 28, p[3][1] + 12, '1/6', { ...E, c: violet }) + T(190, 215, 'doubt P', { c: bleu, s: 36 }) + bas('2n + 1 points for n numbers', 36, 556); }

S['10-ukf'] = titre('one turn of the UKF') + boite(60, 130, 280, 110, 'bell, x̂ and P', bleu, ciel) + Fl(345, 185, 450, 185) + boite(460, 130, 280, 110, '5 points', violet, lilas) + Fl(600, 245, 600, 345) + boite(460, 355, 280, 110, 'true curve h', bleu, '#fff') + Fl(455, 410, 350, 410)
  + Bx(60, 355, 280, 110, menthe, vert) + T(200, 400, 'mean, spread,', { c: vert, s: 32 }) + T(200, 440, 'gain', { c: vert, s: 32 }) + Fl(200, 350, 200, 250) + T(220, 308, 'new bell', { ...G, s: 32 }) + bas('no tangent anywhere', 36, 550);

{ const h = (v) => 430 - v * 800, b = (x, v, c) => Bx(x, h(v), 110, v * 800, c, 'none', 6) + T(x + 55, h(v) - 14, n(v), { c, s: 34 }), k = D.connu, u = D.inconnu;
  S['11-gagne'] = titre('error on a, reading 7') + Lg(60, 430, 740, 430, gris, 4) + b(100, k.ekf.r7.a, rouge) + b(230, k.ukf.r7.a, violet) + b(460, u.ekf.r7.a, rouge) + b(590, u.ukf.r7.a, violet) + L([[155, 466, 'EKF', rouge], [285, 466, 'UKF', violet], [515, 466, 'EKF', rouge], [645, 466, 'UKF', violet]], 30) + T(220, 512, 'known corridor', { s: 32 }) + T(580, 512, 'unknown corridor', { s: 32 }) + bas('in metres, 500 journeys', 32, 572, { c: gris }); }

{ const R = repere(-6, 6, 0, 0.23, { x: 60, y: 100, l: 680, h: 350 });
  S['12-une-cloche'] = titre('the UKF, reading 7') + aire([R.p(-1.2, 0), R.p(-1.2, 0.23), R.p(1.2, 0.23), R.p(1.2, 0)], mur) + Lg(60, 450, 740, 450, gris, 4) + [-2, 2].map((c) => Lg(R.X(c), R.Y(0), R.X(c), R.Y(0.17), vert, 7)).join('') + Ch(suite(-6, 6, 140, (c) => R.p(c, normale(c, 0, 2.015))), violet, 8) + T(R.X(0), R.Y(0.075), 'wall') + T(R.X(0), R.Y(0.045), '45%') + T(R.X(-2) - 6, R.Y(0.182), 'B', { c: vert, s: 40 }) + T(R.X(2) + 6, R.Y(0.182), 'A', { c: vert, s: 40 }) + gx(R, [-4, -2, 0, 2, 4, 5.6], 488, (v) => (v > 5 ? 'c, m' : n(v, 0))) + bas('the most likely place is inside the wall', 34, 560); }

{ const R = repere(-4, 4, 0, 1, { x: 60, y: 100, l: 680, h: 350 }), { c, densite: d } = I.cote, m = (s) => Ch([[s * 0.95, 0], ...c.map((v, i) => [s * v, d[i]])].map(([a, b]) => R.p(a, b)), vert, 8);
  S['13-deux-bosses'] = titre('what the readings really say') + aire([R.p(-1.2, 0), R.p(-1.2, 1), R.p(1.2, 1), R.p(1.2, 0)], mur) + Lg(60, 450, 740, 450, gris, 4) + m(1) + m(-1) + T(R.X(-2), R.Y(0.93), 'B 50%', { c: vert, s: 36 }) + T(R.X(2), R.Y(0.93), 'A 50%', { c: vert, s: 36 }) + T(R.X(0), R.Y(0.88), 'wall') + Fl(R.X(0), R.Y(0.42), R.X(0), R.Y(0.02), rouge) + T(R.X(0), R.Y(0.48), 'mean', { c: rouge }) + gx(R, [-4, -2, 0, 2, 3.6], 488, (v) => (v > 3 ? 'c = 4 m' : n(v, 0))) + bas('the mean is where nobody is', 36, 560); }

const plan = (y0 = 110, k = 62, x0 = 130) => ({ X: (a) => x0 + a * 45, Y: (c) => y0 + 185 - c * k });
{ const P = plan(), pt = (q, c) => q.map(([a, b]) => Pt(P.X(a), P.Y(b), c, 5)).join('');
  S['14-particules'] = titre('a crowd of possible robots') + Bx(40, P.Y(1.2), 630, 2.4 * 62, mur, 'none', 4) + Lg(40, P.Y(2.95), 740, P.Y(2.95), gris, 5) + Lg(40, P.Y(-2.95), 740, P.Y(-2.95), gris, 5) + pt(I.nuage[1], bleu) + pt(I.nuage[7], violet) + balise(P.X(12), P.Y(0)) + T(P.X(1.1), P.Y(0) + 12, 'reading 1', { c: bleu }) + T(P.X(6.6), P.Y(0) + 12, 'reading 7', { c: violet }) + T(740, P.Y(2.4), 'A', { ...E, s: 38 }) + T(740, P.Y(-2.6), 'B', { ...E, s: 38 }) + bas('two groups, as in the reference', 35, 552); }

{ const l = (y, nom, d, w, c) => L([[50, y, nom, c, 'start'], [400, y, d, encre], [560, y, w, violet]], 34) + Pt(690, y - 12, violet, Math.max(5, 46 * Math.sqrt(+w)));
  S['15-poids'] = titre('beacon reads 6.3 m') + T(400, 130, 'distance', { s: 32, c: gris }) + T(560, 130, 'weight', { s: 32, c: gris }) + l(215, 'A, a = 6', '6.32', '0.49', bleu) + l(320, 'B, a = 6', '6.32', '0.49', rouge) + l(425, 'A, a = 5.5', '6.80', '0.02', bleu) + Lg(50, 150, 750, 150, clair, 4) + bas('close to the reading, heavy weight', 35, 540); }

S['16-logarithmes'] = titre('same two particles, two ways') + Bx(35, 100, 350, 390, peche, rouge) + Bx(415, 100, 350, 390, menthe, vert) + T(210, 170, 'exp(−800)', { s: 36 }) + T(210, 220, 'exp(−802)', { s: 36 }) + Fl(210, 245, 210, 340, rouge) + T(210, 395, '0 and 0', { c: rouge, s: 40 }) + croix(210, 440)
  + T(590, 170, '−800, −802', { s: 36 }) + Fl(590, 188, 590, 240, vert) + T(590, 275, 'minus the largest', { s: 28 }) + T(590, 322, '0, −2', { s: 36 }) + Fl(590, 338, 590, 378, vert) + T(590, 418, '0.88 and 0.12', { c: vert, s: 36 }) + coche(590, 455) + bas('subtract before the exponential', 35, 555);

{ const R = repere(0.5, 10.5, 0, 108, { x: 110, y: 90, l: 640, h: 370 }), p = [50, 49, 49, 50, 49, 50, 51, 100, 100, 100];
  S['17-programme'] = titre('weight of corridor A') + R.axes + [50, 100].map((v) => Lg(110, R.Y(v), 750, R.Y(v), clair, 4)).join('') + Lg(R.X(7.5), 100, R.X(7.5), 460, vert, 6, '14 10') + T(R.X(7.5) - 14, R.Y(76), 'side beacon', { ...E, c: vert }) + Ch(p.map((v, i) => R.p(i + 1, v)), bleu, 5) + p.map((v, i) => Pt(...R.p(i + 1, v), bleu, 12)).join('') + gy(R, [0, 50, 100], 0.5, (v) => `${v}%`) + gx(R, [1, 4, 7, 10], 497) + bas('one good landmark settles it', 36, 566); }

{ const R = repereLog(1, 40, 1, 1000, { lx: false, z: { x: 110, y: 90, l: 640, h: 370 } }), y = D.recopie.sans.ne;
  S['18-degenerescence'] = titre('particles that really count') + R.grille + R.axes + Ch(y.map((v, i) => R.p(i + 1, v)), rouge, 8) + Lg(110, R.Y(1000), 750, R.Y(1000), gris, 6, '16 12') + T(745, R.Y(1000) + 42, '1000 computed', { ...E, c: gris }) + T(R.X(16), R.Y(45), 'never copy', { ...G, c: rouge, s: 36 }) + T(R.X(2.4), R.Y(389) + 4, '389', { ...G, c: rouge }) + T(R.X(40), R.Y(2.6), '1.4', { ...E, c: rouge }) + L([1, 10, 100, 1000].map((v) => [98, R.Y(v) + 10, v, '', 'end'])) + gx(R, [1, 10, 20, 30, 40], 497) + bas('after 40 readings, one or two are left', 34, 566); }

{ const w = [0.05, 0.4, 0.1, 0.05, 0.4], f = [clair, '#a9c4f0', '#f6c3a6', clair, '#cdb0e6'], X = (v) => 60 + v * 680; let s = 0; const m = w.map((v, i) => { const a = s; s += v; return Bx(X(a), 270, v * 680, 90, f[i], '#fff', 0); }).join('') + L([0.025, 0.25, 0.5, 0.575, 0.8].map((v, i) => [X(v), 328, i + 1]), 34, encre);
  S['19-recopier'] = titre('one comb, five teeth') + m + Lg(X(0.06), 150, X(0.94), 150, encre, 9) + [0.1, 0.3, 0.5, 0.7, 0.9].map((v) => Fl(X(v), 150, X(v), 262, encre)).join('') + L([0.1, 0.3, 0.5, 0.7, 0.9].map((v) => [X(v), 128, v]), 30) + L([2, 2, 3, 5, 5].map((v, i) => [X(0.1 + 0.2 * i), 430, v]), 44, violet) + T(X(0), 396, '0', { s: 28, c: gris }) + T(X(1), 396, '1', { s: 28, c: gris }) + T(400, 485, 'copies', { c: violet }) + bas('1 and 4 are gone', 36, 556); }

{ const P = plan(); let g = 7; const u = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }, z = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), pt = (s) => Array.from({ length: 25 }, () => Pt(P.X(0.5 * z()), P.Y(2 * s + 0.2 * z()), bleu, 7)).join('');
  S['20-nuage'] = titre('same distance on both sides') + Bx(40, P.Y(1.2), 630, 2.4 * 62, mur, 'none', 4) + Lg(40, P.Y(2.95), 740, P.Y(2.95), gris, 5) + Lg(40, P.Y(-2.95), 740, P.Y(-2.95), gris, 5) + pt(1) + pt(-1) + balise(P.X(12), P.Y(0)) + T(600, P.Y(0) + 12, '12 m', { ...E, c: vert, s: 36 }) + Fl(262, P.Y(2), 480, P.Y(2)) + T(500, P.Y(2) + 12, '40 readings', { ...G, s: 34 }) + Fl(262, P.Y(-2), 480, P.Y(-2)) + T(740, P.Y(2.45), 'A', { ...E, s: 38 }) + T(740, P.Y(-2.65), 'B', { ...E, s: 38 }) + bas('what will the two groups become?', 35, 552); }

{ const R = repere(0.5, 10.5, 0, 1000, { x: 120, y: 90, l: 630, h: 370 });
  S['21-seuil'] = titre('copy when the count is low') + R.axes + Lg(120, R.Y(500), 750, R.Y(500), rouge, 5, '16 12') + Ch(I.ne.map((v, i) => R.p(i + 1, v)), bleu, 5) + I.ne.map((v, i) => Pt(...R.p(i + 1, v), v < 500 ? rouge : bleu, 14)).join('') + T(R.X(2.8), R.Y(500) + 44, 'N / 2', { c: rouge }) + T(R.X(6.2), R.Y(230), 'copy', { c: rouge }) + T(R.X(4), R.Y(890), 'nₑ', { c: bleu, s: 38 }) + gy(R, [0, 500, 1000], 0.5) + gx(R, [1, 5, 8, 9], 497) + bas('four copies in ten readings', 35, 566); }

{ let g = 11; const u = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }, z = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u()), nuage = (N, x, k, c) => Array.from({ length: N }, () => [48 * z(), 48 * z()]).filter(([a, b]) => Math.hypot(a, b) < 112).map(([a, b]) => Pt(x + a, 282 + b, c, k)).join('');
  S['22-appauvrissement'] = titre('1000 particles, 40 readings') + Bx(35, 100, 350, 370, '#fff', rouge) + Bx(415, 100, 350, 370, '#fff', bleu) + nuage(12, 210, 13, rouge) + nuage(260, 590, 5, bleu) + T(210, 145, 'no kick', { c: rouge }) + T(590, 145, '2 cm kick', { c: bleu }) + T(210, 445, '67 places', { c: rouge, s: 38 }) + T(590, 445, '1000 places', { c: bleu, s: 38 }) + bas('copies need a kick to spread', 36, 550); }

{ const h = (v) => 440 - v * 3.1, q = (N, b) => D.groupes.find((g) => g.N === N && g.bruit === b)?.un_perdu ?? 0.9, l = (N, b) => (N === 500 && b === 0.3 ? '0 of 200' : n(q(N, b), 0) + '%'); // 0,9 % : 500 particules, 0,1 m, option --complet du script
  const c2 = [[0.1, rouge, 0], [0.3, bleu, 1]];
  S['23-groupe-perdu'] = titre('one group lost after 40 readings') + Lg(60, 440, 750, 440, gris, 4) + [20, 100, 500].map((N, i) => c2.map(([b, c, j]) => Bx(85 + i * 230 + j * 95, h(q(N, b)), 85, Math.max(2, q(N, b) * 3.1), c, 'none', 4)).join('') + L(c2.map(([b, c, j]) => [127 + i * 230 + j * 95 + (N === 500 ? j * 24 - 8 : 0), h(q(N, b)) - 12, l(N, b), c]), 32)).join('') + L([20, 100, 500].map((N, i) => [175 + i * 230, 480, N]), 34, encre) + T(745, 140, 'noise 0.1 m', { ...E, c: rouge }) + T(745, 185, 'noise 0.3 m', { ...E, c: bleu }) + T(400, 520, 'number of particles', { s: 30, c: gris }) + bas('more particles, fewer accidents', 35, 574); }

{ const g = (y) => { const R = repere(-4, 4, 0, 1.9, { x: 60, y, l: 680, h: 160 }); return { R, l: Lg(60, y + 160, 740, y + 160, gris, 4), c: (m, s, w, c) => Ch(suite(m - 4 * s, m + 4 * s, 120, (v) => R.p(v, w * normale(v, m, s))), c, 7) }; }, a = g(110), b = g(320), s7 = 0.46 / 1.96, s8 = 0.33 / 1.96;
  S['24-plusieurs-cloches'] = titre('one bell per corridor') + a.l + a.c(-1.98, s7, 0.5, rouge) + a.c(1.98, s7, 0.5, bleu) + b.l + b.c(1.85, s8, 0.79, bleu) + T(400, 150, 'reading 7', { s: 32 }) + T(400, 390, 'reading 8', { s: 32 }) + T(a.R.X(-1.98), 180, 'B 50%', { c: rouge }) + T(a.R.X(1.98), 180, 'A 50%', { c: bleu }) + T(b.R.X(2.4), 400, 'A 100%', { ...G, c: bleu }) + gx(a.R, [-2, 0, 2], 304) + gx(b.R, [-2, 0, 2], 516, (v) => (v > 1 ? 'c = 2 m' : n(v, 0))) + bas('two small EKFs, no random draw', 35, 572); }

{ const q = D.inconnu, l = (y, nom, k, d, c) => L([[60, y, nom, c, 'start'], [380, y, n(q[k].r7.a)], [525, y, n(q[k].r10.c)], [745, y, d, '', 'end']], 33, encre), g = (y, t) => Bx(35, y - 34, 730, 46, clair, 'none', 6) + T(50, y, t, { ...G, s: 30 });
  S['25-duel'] = titre('errors in metres, 500 journeys') + L([[380, 108, 'a, before'], [525, 108, 'c, after'], [750, 108, 'distances', '', 'end']], 30) + g(168, 'start: one wide bell') + l(222, 'EKF', 'ekf', 1, rouge) + l(272, 'UKF', 'ukf', 5, violet) + l(322, '1000 particles', 'part1000_large', 1000, bleu) + g(392, 'start: two corridors known') + l(446, '2 bells', 'deux', 2, encre) + l(496, '1000 particles', 'part1000', 1000, bleu) + l(546, 'grid', 'grille', 6966, vert); }

{ const h = (v) => 450 - v * 0.52, q = D.dimension.lignes;
  S['26-dimension'] = titre('useful particles out of 1000') + Lg(60, 450, 740, 450, gris, 4) + q.map((g, i) => Bx(95 + i * 165, h(g.tire), 110, g.tire * 0.52, bleu, 'none', 5)).join('') + L(q.map((g, i) => [150 + i * 165, h(g.tire) - 14, g.tire]), 36, bleu) + L(q.map((g, i) => [150 + i * 165, 492, g.m]), 34, encre) + bas('numbers in the state', 35, 555); }

{ const l = (y, a, b, c, f) => T(45, y + 12, a, { ...G, s: 34 }) + Fl(400, y, 470, y, c) + boite(485, y - 38, 275, 76, b, c, f, 32);
  S['27-reponse'] = titre('how many bumps?') + l(145, 'one, nearly straight', 'EKF', rouge, peche) + l(245, 'one, curved', 'UKF', violet, lilas) + l(345, 'several, listed', 'one bell each', vert, menthe) + l(445, 'several, too many', 'particles', bleu, ciel) + bas('few numbers in the state? a grid works too', 34, 560); }

export default S;
