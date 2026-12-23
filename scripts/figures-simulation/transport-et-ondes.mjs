import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { allure, AMONT, avancer, bosse, bouffee, CENTRE, corde, erreurDepart, facteur, FIXE, LAX, LIBRE, module, SORTANT } from '../../src/lib/simulateurs/lecons/transport-et-ondes.ts';

// Couleurs : schéma amont en bleu, centré en rouge, Lax-Wendroff en violet, corde en vert, solution exacte en gris tireté.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 578, s = 34) => T(400, y, t, { c: gris, s });
const nœuds = (R, y, c, e = 6, dx = 0.1, de = 0) => Ch(y.map((v, i) => R.p(i * dx, v)).slice(de), c, e);
/** Créneau exact, dessiné avec ses deux sauts. */
const creneau = (R, a, b, c = gris, e = 5, d = tirets, x0 = 0, x1 = 12) => Ch([R.p(x0, 0), R.p(a, 0), R.p(a, 10), R.p(b, 10), R.p(b, 0), R.p(x1, 0)], c, e, d);

{
  const R = repere(0, 12, 0, 60, { x: 90, y: 100, l: 640, h: 390 });
  const poly = `<path d="M${[R.p(1, 0), R.p(4, 0), R.p(10, 60), R.p(7, 60)].map((q) => q.join(' ')).join('L')}Z" fill="${peche}"/>`;
  F['01-caracteristique'] = titre('follow the air: its value stays') + poly + R.axes + Ch([R.p(1, 0), R.p(7, 60)], rouge, 7) + Ch([R.p(4, 0), R.p(10, 60)], rouge, 7) + Ch([R.p(2, 0), R.p(8, 60)], encre, 5, tirets) + Pt(...R.p(2, 0), encre, 13) + Pt(...R.p(7, 50), encre, 13) +
    T(R.X(5.3), R.Y(50) + 4, '10 °C at 7 m, 50 s', { ...G, s: 34 }) + Lg(R.X(5.45), R.Y(50) - 8, R.X(6.7), R.Y(50) - 2, encre, 3) + T(R.X(5.6), R.Y(5), '10 °C at 2 m, 0 s', { ...S, s: 34 }) + Lg(R.X(5.45), R.Y(6.5), R.X(2.35), R.Y(1.2), encre, 3) + T(R.X(9.2), R.Y(26), '0 °C', { c: gris, s: 36 }) + T(R.X(2.1), R.Y(26), '0 °C', { c: gris, s: 36 }) + T(R.X(6), 540, 'position in the duct, 0 to 12 m', { c: gris, s: 32 }) + T(80, 92, 'time, 0 to 60 s', { ...S, c: gris, s: 32 });
}
{
  const R = repere(0, 12, 0, 60, { x: 90, y: 100, l: 640, h: 390 });
  F['02-remonter'] = titre('go back along the line: where was this air?', 36) + R.axes + Lg(R.X(0), R.Y(0), R.X(0), R.Y(60), bleu, 12) + Ch([R.p(7, 50), R.p(2, 0)], encre, 6) + Ch([R.p(3, 50), R.p(0, 20)], bleu, 6) + Pt(...R.p(7, 50), encre, 14) + Pt(...R.p(3, 50), bleu, 14) + Pt(...R.p(2, 0), encre, 14) + Pt(...R.p(0, 20), bleu, 14) +
    T(R.X(7.4), R.Y(48.5), '7 m, 50 s', { ...S, s: 34 }) + T(R.X(3), R.Y(50) - 24, '3 m, 50 s', { c: bleu, s: 34 }) + T(R.X(3.6), R.Y(4), 'at the start, at 2 m', { ...S, s: 34 }) + T(R.X(1.25), R.Y(24), 'inlet, 20 s', { ...S, c: bleu, s: 34 }) + T(R.X(6), 540, 'position in the duct, 0 to 12 m', { c: gris, s: 32 }) + T(80, 92, 'time, 0 to 60 s', { ...S, c: gris, s: 32 });
}
{
  const R = repere(0, 12, 0, 50, { x: 90, y: 230, l: 640, h: 270 }), t = (x0) => { const u = (5 - x0) / 0.1; return u >= 50 ? [R.p(x0, 0), R.p(x0 + 5, 50)] : [R.p(x0, 0), R.p(5, u), R.p(Math.min(12, 5 + 0.2 * (50 - u)), Math.min(50, u + 35))]; };
  const paroi = `<path d="M90 100H${R.X(5)}V120H730V180H${R.X(5)}V200H90Z" fill="${ciel}" stroke="${gris}" stroke-width="4"/>`;
  F['03-vitesse-variable'] = titre('a narrower duct: the lines bend') + paroi + T(220, 162, '0.1 m/s', { c: bleu, s: 38 }) + T(545, 162, '0.2 m/s', { c: bleu, s: 34 }) + R.axes + Lg(R.X(5), 200, R.X(5), R.Y(0), clair, 4, '8 10') + Ch(t(1), rouge, 7) + Ch(t(4), rouge, 7) +
    Lg(...R.p(5, 40), ...R.p(11, 40), encre, 5) + Lg(...R.p(1, 0), ...R.p(4, 0), encre, 10) + T(R.X(8.2), R.Y(40) - 16, '6 m', { s: 36 }) + T(R.X(2.5), R.Y(0) - 18, '3 m', { s: 36 }) + T(R.X(6), 545, 'position in the duct, 0 to 12 m', { c: gris, s: 32 }) + T(R.X(0.2), R.Y(46), 'time, 0 to 50 s', { ...S, c: gris, s: 32 });
}
{
  const X = (i) => 130 + i * 180, y = 330;
  F['04-courant'] = titre('in one step, half a cell') + Lg(70, y, 730, y, gris, 5) + [0, 1, 2, 3].map((i) => Pt(X(i), y, encre, 15)).join('') + Fl(X(1), y - 60, X(1) + 90, y - 60, bleu, 12) + Lg(X(1), y - 85, X(1), y - 20, bleu, 4) + Lg(X(1) + 90, y - 85, X(1) + 90, y - 20, bleu, 4) +
    T(X(1) + 45, y - 105, 'v · Δt = 0.05 m', { c: bleu, s: 38 }) + Fl(X(1) + 90, y + 60, X(1), y + 60, encre, 5) + Fl(X(1) + 90, y + 60, X(2), y + 60, encre, 5) + T(X(1) + 90, y + 108, 'Δx = 0.1 m', { s: 38 }) + T(400, 535, 'Co = 0.05 / 0.1 = 0.5', { c: bleu, s: 48 }) + T(400, 140, 'air speed 0.1 m/s, time step 0.5 s', { c: gris, s: 34 });
}
{
  const X = (i) => 190 + i * 260, [b, h] = [440, 180], pied2 = X(1) - 130;
  F['05-amont'] = titre('land between two nodes, read there') + Lg(80, b, 760, b, gris, 5) + Lg(80, h, 760, h, gris, 5) + [0, 1, 2].map((i) => Pt(X(i), b, i < 2 ? bleu : gris, 17) + Pt(X(i), h, i === 1 ? bleu : gris, 17)).join('') + Fl(X(1), h, pied2, b - 6, encre, 7) + Pt(pied2, b, encre, 11) +
    T(X(0), b + 58, '50 %', { c: bleu, s: 42 }) + T(X(1), b + 58, '50 %', { c: bleu, s: 42 }) + T(X(0) - 6, b - 36, 'T_g', { c: bleu, s: 40 }) + T(X(1) + 46, b - 36, 'T_i', { c: bleu, s: 40 }) + T(X(1), h - 40, 'new T_i', { c: bleu, s: 40 }) + T(770, h + 60, 'next step', { ...G, c: gris, s: 32 }) + T(770, b - 36, 'now', { ...G, c: gris, s: 32 }) + T(400, 560, 'Co = 0.5', { s: 40 });
}
{
  const l = (y, sens) => { const X = (i) => 190 + i * 210, k = sens > 0 ? 0 : 2; return Lg(110, y, 690, y, gris, 5) + [0, 1, 2].map((i) => Pt(X(i), y, i === k || i === 1 ? bleu : gris, 18)).join('') + Bx(Math.min(X(k), X(1)) - 38, y - 38, 286, 76, 'none', bleu, 38) + (sens > 0 ? Fl(290, y - 88, 510, y - 88, vert, 12) : Fl(510, y - 88, 290, y - 88, vert, 12)); };
  F['06-cote'] = titre('look where the air comes from') + l(230, 1) + l(440, -1) + T(530, 152, 'v > 0', { ...S, c: vert, s: 40 }) + T(530, 362, 'v &lt; 0', { ...S, c: vert, s: 40 }) + T(190, 315, 'left', { c: bleu, s: 34 }) + T(610, 525, 'right', { c: bleu, s: 34 }) + pied('wrong side: unstable for any time step');
}
{
  const R = repere(0, 12, -1, 12, { x: 70, y: 110, l: 660, h: 300 });
  F['07-essai'] = titre('what does the scheme do to the puff?') + Lg(R.X(0), R.Y(0), R.X(12), R.Y(0), gris, 4) + creneau(R, 1, 4, encre, 8, '') + Bx(R.X(5.8), R.Y(11.4), R.X(9.4) - R.X(5.8), R.Y(0.4) - R.Y(11.4), '#fff', gris) + T(R.X(7.6), R.Y(4.2), '?', { s: 120, c: gris }) + Fl(R.X(4.3), R.Y(5), R.X(5.6), R.Y(5), encre, 7) + T(R.X(2.5), R.Y(0) + 48, 'start', { s: 36 }) + T(R.X(7.6), R.Y(0) + 48, '50 s later', { s: 36 }) + boite(60, 490, 200, 74, 'upwind', bleu, ciel) + boite(300, 490, 200, 74, 'centred', rouge, peche) + boite(520, 490, 230, 74, 'Lax-Wendroff', violet, lilas, 32);
}
{
  const X = (i) => 690 - (5 - i) * 118, Y = (n) => 460 - n * 82;
  let g = '';
  for (let n = 0; n <= 4; n++) for (let i = 0; i <= 5; i++) g += Pt(X(i), Y(n), i >= 1 + n ? bleu : clair, i >= 1 + n ? 11 : 9);
  F['08-dependance'] = titre('Co = 1.25: the true source is out of reach', 36) + `<path d="M${X(5)} ${Y(4)}L${X(1)} ${Y(0)}H${X(5)}Z" fill="${ciel}"/>` + g + Ch([[X(5), Y(4)], [X(0), Y(0)]], rouge, 7) + Pt(X(0), Y(0), rouge, 17) + Pt(X(5), Y(4), encre, 16) + halo(T(230, 190, 'path of the air', { c: rouge, s: 36 })) + T(X(0) + 5, Y(0) + 52, 'true source', { c: rouge, s: 34 }) + T(X(3.2), Y(0) + 52, 'what the scheme reads', { c: bleu, s: 34 }) + pied('four steps, from bottom to top');
}
{
  const l = (y, co, t, c, f, ok) => Bx(50, y, 700, 120, f, c) + T(80, y + 76, co, { ...S, c, s: 44 }) + T(610, y + 74, t, { ...G, s: 36 }) + (ok ? coche(685, y + 60) : croix(685, y + 60));
  F['09-cfl'] = titre('CFL: never more than one cell per step') + l(105, 'Δt = 0.5 s', 'half a cell', vert, menthe, true) + l(250, 'Δt = 1 s', 'one cell', vert, menthe, true) + l(395, 'Δt = 1.25 s', 'too far', rouge, peche, false) + pied('v = 0.1 m/s, Δx = 0.1 m');
}
{
  const R = repere(0, 180, 0, 1.7, { x: 110, y: 100, l: 620, h: 370 }), c = (co, k, d) => Ch(suite(0, 180, 180, (a) => R.p(a, module(facteur(AMONT, co, (a * Math.PI) / 180)))), k, 8, d);
  F['10-von-neumann'] = titre('upwind: size factor of each sine wave') + Bx(R.X(0), R.Y(1), 620, R.Y(0) - R.Y(1), menthe, 'none', 0) + R.axes + c(0.5, bleu) + c(1.25, rouge) + Lg(...R.p(0, 1), ...R.p(180, 1), vert, 5, tirets) + T(R.X(0) - 14, R.Y(1) + 12, '1', { ...G, s: 36 }) + T(R.X(0) - 14, R.Y(0) + 6, '0', { ...G, s: 36 }) + T(R.X(100), R.Y(1.47), 'Co = 1.25: grows', { ...G, c: rouge, s: 38 }) + T(R.X(100), R.Y(0.42), 'Co = 0.5: shrinks', { ...G, c: bleu, s: 38 }) + T(R.X(0), 520, 'long waves', { ...S, c: gris }) + T(R.X(180), 520, 'sawtooth', { ...G, c: gris }) + T(R.X(90), 572, 'angle θ from one node to the next, 0 to 180°', { c: gris, s: 30 });
}
{
  const R = repere(0, 12, -10, 22, { x: 60, y: 160, l: 680, h: 330 }), Tc = avancer(bouffee(), 0.25, CENTRE, 60);
  F['11-centre'] = titre('centred + Euler: Co = 0.25, and still unstable', 36) + Lg(R.X(0), R.Y(0), R.X(12), R.Y(0), gris, 4) + creneau(R, 2.5, 5.5) + nœuds(R, Tc, rouge, 6) + T(400, 128, 'after 15 s, the ripples are already growing', { c: rouge, s: 34 }) + T(R.X(12), R.Y(5), 'dashed: exact', { ...G, c: gris, s: 34 }) + T(400, 535, 'grid of 0.1 m, time step 0.25 s', { s: 34 }) + pied('later: more than 100 °C');
}
{
  const b = (x, y, h, c, t) => Bx(x, y - h, 90, h, c, 'none', 6) + T(x + 45, y - h - 16, t, { c, s: 40 });
  F['12-cout'] = titre('cells twice as small: how many more steps?', 36) + Lg(60, 440, 740, 440, gris, 4) + b(110, 440, 70, bleu, '× 1') + b(220, 440, 140, bleu, '× 2') + b(480, 440, 70, rouge, '× 1') + b(590, 440, 280, rouge, '× 4') + T(210, 490, 'transport', { c: bleu, s: 38 }) + T(580, 490, 'diffusion', { c: rouge, s: 38 }) + T(210, 540, 'Δt ≤ Δx / v', { s: 36 }) + T(580, 540, 'Δt ≤ Δx² / (2α)', { s: 36 });
}
{
  const l = (y, a, b, w, c) => T(50, y, a, { ...S, s: 34 }) + Bx(50, y + 18, w, 52, c, 'none', 8) + T(50 + w + 20, y + 57, b, { ...S, c, s: 38 });
  F['13-diffusion-numerique'] = titre('a diffusion that comes from the grid') + l(140, 'still air (real)', '0.000019 m²/s', 6, gris) + l(265, 'upwind, Co = 0.5, Δx = 0.1 m', '0.0025 m²/s', 400, bleu) + l(390, 'upwind, Co = 0.5, Δx = 0.05 m', '0.00125 m²/s', 200, bleu) + T(400, 540, 'α_num = v · Δx / 2 · (1 − Co)', { c: bleu, s: 44 });
}
{
  const R = repere(6.5, 11.5, 0, 11, { x: 90, y: 110, l: 640, h: 340 });
  const fin = avancer(bouffee(241, 0.05), 0.5, AMONT, 200), gros = avancer(bouffee(), 0.5, AMONT, 100);
  F['14-etalement'] = titre('the front after 5 m of travel') + R.axes + Ch([R.p(6.5, 10), R.p(9, 10), R.p(9, 0), R.p(11.5, 0)], gris, 5, tirets) + nœuds(R, gros.slice(0, 116), bleu, 8, 0.1, 65) + nœuds(R, fin.slice(0, 231), vert, 6, 0.05, 130) +
    T(R.X(9.45), R.Y(6.2), 'Δx = 0.1 m: 1.28 m', { ...S, c: bleu, s: 34 }) + T(R.X(9.45), R.Y(8), 'Δx = 0.05 m: 0.91 m', { ...S, c: vert, s: 32 }) + T(R.X(6.7), R.Y(4.5), 'dashed: exact', { ...S, c: gris, s: 34 }) + T(400, 510, 'distance from 9 °C to 1 °C, upwind, Co = 0.5', { s: 34 }) + pied('position, 6.5 to 11.5 m', 562, 32);
}
{
  const x = Array.from({ length: 121 }, (_, i) => i / 10), co = x.map((q) => (q <= 5.0001 ? 0.5 : 1)), R = repere(0, 12, 0, 12, { x: 60, y: 200, l: 680, h: 260 });
  F['15-courant-un'] = titre('Co = 1 in one half only') + `<path d="M60 90H${R.X(5)}V105H740V155H${R.X(5)}V170H60Z" fill="${ciel}" stroke="${gris}" stroke-width="4"/>` + T(R.X(2.5), 142, 'Co = 0.5', { c: bleu, s: 36 }) + T(R.X(8.5), 142, 'Co = 1', { c: bleu, s: 36 }) + Lg(R.X(0), R.Y(0), R.X(12), R.Y(0), gris, 4) + creneau(R, 5, 11) + nœuds(R, avancer(bouffee(), co, AMONT, 80), bleu, 8) + T(R.X(8.2), R.Y(4.6), 'exact: dashed', { c: gris, s: 34 }) + T(400, 512, 'upwind, Δt = 0.5 s, after 40 s', { s: 34 }) + pied('Δt = 1 s: Co = 2 on the right, it blows up', 565);
}
{
  const p = (s, y) => { const R = repere(0, 3, -10, 10, { x: 60, y, l: 680, h: 150 }), th = Math.PI / 5, a = module(facteur(s, 0.5, th)) ** 100, d = 5 * (1 - allure(s, 0.5, th)); return Lg(R.X(0), R.Y(0), R.X(3), R.Y(0), clair, 4) + Ch(suite(0, 3, 200, (x) => R.p(x, 10 * Math.sin(2 * Math.PI * x))), gris, 5, tirets) + Ch(suite(0, 3, 200, (x) => R.p(x, 10 * a * Math.sin(2 * Math.PI * (x + d)))), s === AMONT ? bleu : violet, 8); };
  F['16-amortir-decaler'] = titre('two faults: shrink, or lag') + p(AMONT, 145) + p(LAX, 375) + T(60, 125, 'upwind: 0.7 % left, no lag', { ...S, c: bleu, s: 36 }) + T(60, 355, 'Lax-Wendroff: 71 % left, 0.24 m late', { ...S, c: violet, s: 36 }) + pied('wavelength 1 m, 10 nodes, after 5 m; dashed: exact', 575, 30);
}
{
  const R = repere(4, 40, 0.7, 1.05, { x: 120, y: 110, l: 600, h: 340 }), v = (n) => allure(LAX, 0.5, (2 * Math.PI) / n);
  F['17-points-par-onde'] = titre('short waves travel too slowly') + R.axes + Lg(...R.p(4, 1), ...R.p(40, 1), gris, 5, tirets) + Ch(suite(4, 40, 200, (n) => R.p(n, v(n))), violet, 8) + [4, 10, 20].map((n) => Pt(...R.p(n, v(n)), violet, 13)).join('') + T(R.X(5.2), R.Y(v(4)) + 10, '4 nodes: 75 %', { ...S, c: violet, s: 36 }) + T(R.X(11), R.Y(v(10)) + 85, '10 nodes: 95 %', { ...S, c: violet, s: 36 }) + T(R.X(21), R.Y(v(20)) + 55, '20 nodes: 99 %', { ...S, c: violet, s: 36 }) + T(R.X(40), R.Y(1) - 18, 'true speed', { ...G, c: gris, s: 34 }) + T(R.X(22), 505, 'nodes per wavelength, 4 to 40', { c: gris, s: 34 }) + pied('Lax-Wendroff, Co = 0.5', 562);
}
{
  const p = (s, y, c) => { const R = repere(4, 11, -3, 13, { x: 60, y, l: 680, h: 180 }); return Lg(R.X(4), R.Y(0), R.X(11), R.Y(0), clair, 4) + creneau(R, 6, 9, gris, 5, tirets, 4, 11) + nœuds(R, avancer(bouffee(), 0.5, s, 100).slice(0, 111), c, 8, 0.1, 40); };
  F['18-etaler-onduler'] = titre('same front, two faults') + p(AMONT, 110, bleu) + p(LAX, 330, violet) + T(66, 135, 'upwind:', { ...S, c: bleu, s: 34 }) + T(66, 175, 'it spreads', { ...S, c: bleu, s: 34 }) + T(66, 365, 'Lax-W.:', { ...S, c: violet, s: 34 }) + T(66, 405, 'it ripples', { ...S, c: violet, s: 34 }) + pied('Co = 0.5, Δx = 0.1 m, after 5 m; dashed: exact', 570, 32);
}
{
  const R = repere(4.5, 9.5, 0, 11, { x: 70, y: 110, l: 660, h: 350 }), f = (dx, c, e) => nœuds(R, avancer(bosse(Math.round(9.5 / dx) + 1, dx), 0.5, AMONT, Math.round(10 / dx)), c, e, dx, Math.round(4.5 / dx));
  F['19-lisse-mais-faux'] = titre('smooth, plausible, and far too low') + R.axes + Ch(suite(4.5, 9.5, 200, (x) => R.p(x, 10 * Math.exp(-((x - 7) ** 2) / 0.18))), gris, 5, tirets) + f(0.1, bleu, 9) + f(0.025, vert, 6) + T(R.X(7.55), R.Y(9), 'exact: 10 °C', { ...S, c: gris, s: 34 }) + T(R.X(7.55), R.Y(7), 'Δx = 0.025 m: 7.7 °C', { ...S, c: vert, s: 30 }) + T(R.X(7.9), R.Y(4.2), 'Δx = 0.1 m: 5.1 °C', { ...S, c: bleu, s: 30 }) + T(400, 515, 'upwind, Co = 0.5, after 50 s', { s: 34 }) + pied('position, 4.5 to 9.5 m', 567, 32);
}
{
  const X = (i) => 230 + i * 150, Y = (n) => 460 - n * 145, L = (a, b, c, d) => Lg(X(a), Y(b), X(c), Y(d), vert, 6);
  F['20-saute-mouton'] = titre('leapfrog: jump over the present') + [0, 1, 2].map((n) => Lg(140, Y(n), 620, Y(n), clair, 5)).join('') + L(0, 1, 1, 2) + L(1, 1, 1, 2) + L(2, 1, 1, 2) + Ch(suite(0, 1, 40, (s) => [X(1) - 44 * Math.sin(Math.PI * s), Y(0) - (Y(0) - Y(2)) * s]), encre, 5, tirets) + Pt(X(0), Y(1), vert, 18) + Pt(X(1), Y(1), vert, 18) + Pt(X(2), Y(1), vert, 18) + Pt(X(1), Y(0), encre, 18) + Bx(X(1) - 24, Y(2) - 24, 48, 48, '#fff', vert, 24) +
    T(640, Y(2) + 12, 'next', { ...S, s: 36 }) + T(640, Y(1) + 12, 'now', { ...S, c: vert, s: 36 }) + T(640, Y(0) + 12, 'before', { ...S, s: 36 }) + pied('four known values give the new one', 560);
}
{
  const R = repereLog(30, 400, 1e-6, 0.1, { z: { x: 110, y: 110, l: 600, h: 340 } }), ns = [40, 80, 160, 320];
  const P = (naif, c) => Ch(ns.map((n) => R.p(n, erreurDepart(n, naif))), c, 7) + ns.map((n) => Pt(...R.p(n, erreurDepart(n, naif)), c, 12)).join('');
  F['21-premier-pas'] = titre('one wrong step spoils the whole run') + R.axes + P(true, rouge) + P(false, vert) + T(R.X(75), R.Y(0.05) - 6, 'copy the start: ÷ 2', { ...S, c: rouge, s: 36 }) + T(R.X(85), R.Y(4e-6) + 10, 'half term: ÷ 4', { ...G, c: vert, s: 36 }) + T(R.X(33), R.Y(1.3e-3), 'error, log scale', { ...S, c: gris, s: 32 }) + ns.map((n) => T(R.X(n), 490, String(n), { c: gris, s: 32 })).join('') + T(410, 535, 'number of cells on the string', { c: gris, s: 32 }) + pied('each time the cells are halved, Co = 0.8', 580, 32);
}
{
  const p = (x, b, c, t1, t2) => { const R = repere(0, 2, -2.4, 2.4, { x, y: 150, l: 320, h: 290 }); return Lg(R.X(0), R.Y(0), R.X(2), R.Y(0), clair, 4) + nœuds(R, corde(b, 0), gris, 5, 0.02) + nœuds(R, corde(b, 0.1), c, 8, 0.02) + (b === FIXE ? Pt(...R.p(2, 0), encre, 15) : Lg(R.X(2), R.Y(-2), R.X(2), R.Y(2.2), encre, 5) + `<circle cx="${R.X(2)}" cy="${R.Y(0)}" r="15" fill="#fff" stroke="${encre}" stroke-width="6"/>`) + T(x + 160, 125, t1, { s: 38 }) + T(x + 160, 490, t2, { c, s: 34 }); };
  F['22-bouts'] = titre('the wave comes back') + p(50, FIXE, rouge, 'fixed end', 'upside down: −2.00 cm') + p(430, LIBRE, vert, 'free end', 'upright: +2.00 cm') + pied('grey: start; colour: 0.1 s later; Co = 0.8', 565, 32);
}
{
  const R = repere(0, 2, -0.5, 2.4, { x: 70, y: 110, l: 620, h: 150 }), Q = repere(0, 2, -0.06, 0.06, { x: 70, y: 330, l: 620, h: 150 });
  F['23-sortir'] = titre('an open end: almost nothing returns') + Lg(R.X(0), R.Y(0), R.X(2), R.Y(0), clair, 4) + nœuds(R, corde(SORTANT, 0), vert, 8, 0.02) + Fl(R.X(1.35), R.Y(1.1), R.X(1.85), R.Y(1.1), vert, 8) + Lg(R.X(2), 110, R.X(2), 480, encre, 4, tirets) + T(R.X(0.05), R.Y(1.6), 'start: 2 cm', { ...S, s: 36 }) + Lg(Q.X(0), Q.Y(0), Q.X(2), Q.Y(0), clair, 4) + nœuds(Q, corde(SORTANT, 0.1), rouge, 7, 0.02) + T(Q.X(0.05), Q.Y(0.045), '0.1 s later, zoomed: 0.009 cm', { ...S, c: rouge, s: 36 }) + T(400, 530, 'returned: 0.4 % of the height', { s: 38 }) + pied('Co = 0.8, Δx = 2 cm, bump 0.4 m wide', 580, 32);
}
{
  const R = repere(0, 80, 0, 100, { x: 120, y: 110, l: 330, h: 340 }), k = (a) => (100 * (1 - Math.cos((a * Math.PI) / 180))) / (1 + Math.cos((a * Math.PI) / 180));
  const o = [690, 280], u = (a, l) => [o[0] - l * Math.cos((a * Math.PI) / 180), o[1] + l * Math.sin((a * Math.PI) / 180)];
  F['24-oblique'] = titre('in 2D, slanted waves still come back') + R.axes + Ch(suite(0, 80, 120, (a) => R.p(a, k(a))), vert, 8) + Pt(...R.p(45, k(45)), vert, 13) + Pt(...R.p(60, k(60)), vert, 13) + T(R.X(43), R.Y(k(45)) - 26, '45°: 17 %', { ...G, c: vert, s: 34 }) + T(R.X(57), R.Y(k(60)) - 22, '60°: 33 %', { ...G, c: vert, s: 34 }) + T(R.X(40), 500, 'angle φ, 0 to 80°', { c: gris, s: 32 }) + T(R.X(2), 100, 'height returned', { ...S, c: gris, s: 30 }) +
    Lg(690, 110, 690, 450, encre, 6) + Lg(...u(0, 190), ...o, gris, 4, '10 10') + Ch(suite(0, 60, 30, (a) => u(a, 62)), encre, 4) + Fl(...u(60, 185), ...o, vert, 8) + Fl(o[0], o[1], ...u(-60, 150), rouge, 5) + T(607, 342, 'φ', { s: 40 }) + T(612, 500, 'open edge', { ...S, s: 32 }) + pied('perfect only when the wave arrives head-on', 565);
}
{
  const l = (y, a, b, c, f) => Bx(40, y, 720, 104, f, c) + T(64, y + 66, a, { ...S, c, s: 38 }) + T(736, y + 65, b, { ...G, s: 32 });
  F['25-choisir'] = titre('before you trust a transport calculation', 36) + l(85, 'time step', 'Co ≤ 1, at the fastest point', bleu, ciel) + l(200, 'steep front', 'upwind: spreads, no ripples', bleu, ciel) + l(315, 'smooth wave', 'enough nodes per wave', violet, lilas) + l(430, 'open edge', 'measure what comes back', vert, menthe) + pied('then halve Δx and Δt together', 578);
}
export default F;
