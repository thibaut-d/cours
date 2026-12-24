// Schémas de la leçon « Volumes finis, lois de conservation et chocs ». Les profils sortent des calculs du simulateur ; les
// erreurs, du script de référence. Couleurs : calcul de Godunov en bleu, Rusanov en vert, Lax-Friedrichs et ce qui est faux
// en rouge, pentes limitées en violet, solution exacte en gris tireté.
import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, Lg, lilas, menthe, peche, Pt, r, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { avancer, centres, debit, exacte, godunov, laxFriedrichs, marche, minmod, nonConservatif, onde, PLEINE, rusanov, saut } from '../../src/lib/simulateurs/lecons/volumes-finis-et-chocs.ts';
import python from '../../src/lib/simulateurs/references/volumes-finis-et-chocs.json' with { type: 'json' };

const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 578, s = 32, c = gris) => T(400, y, t, { c, s });
const courbe = (R, x, y, c, e = 6, d = '') => Ch(x.map((v, i) => [v, y[i]]).filter(([v]) => v >= R.a && v <= R.b).map(([v, w]) => R.p(v, w)), c, e, d);
const rep = (a, b, y0, y1, z) => ({ ...repere(a, b, y0, y1, z), a, b });
const blocs = (R, a, dx, y, f, b) => y.map((v, i) => Bx(R.X(a + i * dx), R.Y(v), R.X(dx) - R.X(0), R.Y(0) - R.Y(v), f, b, 0)).join('');
const voiture = (x, y, c = bleu, k = 1) => `<rect x="${r(x)}" y="${r(y)}" width="${44 * k}" height="${24 * k}" rx="${8 * k}" fill="${c}"/>`;
const gradX = (R, y, v, s = 30) => lot(v.map((k) => [R.X(k), y, `${k}`.replace('-', '−')]), { c: gris, s });

// ——— Chapitre 1 ———
{
  const R = rep(0, 4, 0, 80, { x: 70, y: 260, l: 660, h: 220 }), y = [20, 40, 60, 30], n = [2, 4, 6, 3];
  F['01-moyenne'] = titre('one number per cell: the average') + Bx(70, 130, 660, 90, '#eef1f6', 'none', 0) + [0, 1, 2, 3, 4].map((i) => Lg(R.X(i), 120, R.X(i), 480, gris, 4, i % 4 ? '10 10' : '')).join('') +
    n.map((k, i) => suite(0, k - 1, k - 1, (j) => voiture(R.X(i) + 12 + (j % 3) * 50, k > 3 ? (j < 3 ? 142 : 184) : 163)).join('')).join('') +
    blocs(R, 0, 1, y, ciel, bleu) + y.map((v, i) => T(R.X(i + 0.5), R.Y(v) - 14, `${v}`, { c: bleu, s: 38 })).join('') + T(R.X(0.5), 525, '100 m', { s: 34 }) + pied('4 cars in 0.1 km: 40 cars per km');
}
{
  F['02-bilan'] = titre('what comes in, minus what goes out') + Bx(270, 180, 260, 200, ciel, bleu, 0) + Fl(90, 280, 262, 280, vert, 12) + Fl(538, 280, 720, 280, rouge, 12) + T(150, 235, '3,600 /h', { c: vert, s: 38 }) + T(640, 235, '2,880 /h', { c: rouge, s: 38 }) + T(150, 340, '2.5 cars', { c: vert, s: 38 }) + T(640, 340, '2 cars', { c: rouge, s: 38 }) +
    T(400, 265, 'cell, 100 m', { c: bleu, s: 34 }) + T(400, 330, '+0.5 car', { s: 44 }) + T(400, 470, 'density: +5 cars per km', { s: 42 }) + pied('during one time step of 2.5 s');
}
{
  const X = (i) => 130 + i * 180;
  F['03-telescope'] = titre('what leaves a cell enters the next one', 38) + [0, 1, 2].map((i) => Bx(X(i), 200, 180, 160, i % 2 ? '#fff' : ciel, bleu, 0)).join('') + [0, 1, 2, 3].map((i) => Fl(X(i) - 50, 280, X(i) + 50, 280, i % 3 ? gris : vert, 12)).join('') +
    T(X(1), 170, '−F +F', { c: gris, s: 38 }) + T(X(2), 170, '−F +F', { c: gris, s: 38 }) + T(X(1.5), 425, 'inside: everything cancels', { c: gris, s: 36 }) + T(X(0) - 20, 170, 'in', { c: vert, s: 38 }) + T(X(3) + 20, 170, 'out', { c: vert, s: 38 }) + T(400, 500, 'total change = in − out', { s: 42 }) + pied('no car lost, even with large cells');
}
{
  const R = rep(0, 140, 0, 4600, { x: 110, y: 110, l: 620, h: 370 });
  F['04-loi'] = titre('flow for each density: a simple law') + R.axes + Ch(suite(0, PLEINE, 100, (v) => R.p(v, debit(v))), bleu, 8) + Ch([R.p(PLEINE / 2, 0), R.p(PLEINE / 2, 4000)], gris, 4, tirets) + Pt(...R.p(PLEINE / 2, 4000), bleu, 13) + T(R.X(PLEINE / 2), R.Y(4000) - 20, '66.7 cars per km, 4,000 per hour', { c: bleu, s: 34 }) +
    Pt(...R.p(40, 3360), encre, 13) + T(R.X(25), R.Y(1500), '40: 84 km/h', { ...S, s: 30 }) + Pt(...R.p(PLEINE, 0), rouge, 13) + T(R.X(122), R.Y(300), '133: stopped', { ...G, c: rouge, s: 30 }) + T(100, 100, 'cars per hour', { ...S, c: gris, s: 32 }) + T(R.X(70), 525, 'density, cars per km', { c: gris, s: 32 }) + pied('real roads carry less: this law is generous');
}
{
  const l = (y, t, c1, c2, v, q) => T(60, y - 72, t, { ...S, s: 38 }) + voiture(290, y - 24, c1, 1.6) + Fl(370, y - 4, 370 + v * 2.7, y - 4, c1, 11) + T(370 + v * 2.7 + 14, y + 8, `${v} km/h`, { ...S, c: c1, s: 34 }) + Pt(330, y + 72, c2, 15) + (q > 0 ? Fl(355, y + 72, 355 + q * 2.7, y + 72, c2, 11) + T(355 + q * 2.7 + 14, y + 84, `${q} km/h`, { ...S, c: c2, s: 34 }) : Fl(305, y + 72, 345 + q * 2.7, y + 72, c2, 11) + T(360, y + 84, `−${-q} km/h`, { ...S, c: c2, s: 34 }));
  F['05-onde'] = titre('cars and information: two speeds') + l(200, '40 cars per km', bleu, violet, 84, 48) + Lg(60, 320, 740, 320, clair, 4) + l(430, '100 cars per km', bleu, violet, 30, -60) + pied('blue: the cars; purple: a small change in density');
}

// ——— Chapitre 2 ———
{
  F['06-interface'] = titre('two averages, one flux') + Bx(100, 330, 300, 90, ciel, bleu, 0) + Bx(400, 195, 300, 225, ciel, bleu, 0) + Lg(400, 120, 400, 420, rouge, 7) + T(250, 390, 'left: 40', { c: bleu, s: 40 }) + T(570, 320, 'right: 100', { c: bleu, s: 40 }) + Fl(330, 155, 470, 155, rouge, 11) + T(400, 112, 'F = ?', { c: rouge, s: 40 }) + T(250, 485, '3,360 /h', { s: 38 }) + T(550, 485, '3,000 /h', { s: 38 }) + pied('the average, 3,180 /h, looks natural, but it blows up', 555);
}
{
  const R = rep(0, 4, -1000, 3600, { x: 60, y: 120, l: 680, h: 360 }), b = (x, v, c, f, t, n) => Bx(R.X(x) - 75, Math.min(R.Y(v), R.Y(0)), 150, Math.abs(R.Y(0) - R.Y(v)), f, c, 0) + T(R.X(x), v > 0 ? R.Y(v) - 16 : R.Y(v) + 42, t, { c, s: 38 }) + T(R.X(x), v > 0 ? R.Y(0) + 42 : R.Y(0) - 18, n, { c, s: 34 });
  F['07-rusanov'] = titre('the same interface, three fluxes') + b(0.7, 3180, gris, '#eef1f6', '3,180', 'average') + b(2, 1380, vert, menthe, '1,380', 'Rusanov') + b(3.3, -820, rouge, peche, '−820', 'Lax-Friedrichs') + Lg(60, R.Y(0), 740, R.Y(0), gris, 5) + pied('cars per hour; left 40, right 100; Δx = 100 m, Δt = 2.7 s', 578, 30);
}
{
  const X = (k) => 400 + k * 230; // une case de 100 m : 230 pixels
  const l = (y, t, w, c, f, ok) => Bx(50, y, 700, 150, f, c) + T(75, y + 48, t, { ...S, c, s: 36 }) + Lg(X(-1), y + 108, X(1), y + 108, gris, 5) + [-1, 0, 1].map((k) => Lg(X(k), y + 92, X(k), y + 124, gris, 5)).join('') + (ok ? coche(700, y + 45) : croix(700, y + 45)) + w;
  F['08-pas'] = titre('the waves set the time step, not the cars', 38) + l(95, 'Δt = 2.4 s: 80 m', Fl(X(0), 203, X(-0.8), 203, violet, 12), vert, menthe, true) + l(270, 'Δt = 12 s: 400 m, 4 cells away …', Fl(X(0), 378, X(-1.45), 378, violet, 12), rouge, peche, false) + T(400, 470, 'full queue: cars at 0 km/h, information at −120 km/h', { s: 28 }) + T(400, 522, 'cells of 100 m: 3 s at most', { s: 38 }) + pied('12 s gives −737.5 and 945.8 cars per km', 575, 32, rouge);
}
{
  const R = rep(-1.5, 1.5, 0, 133, { x: 70, y: 110, l: 660, h: 350 }), x = centres(-6, 6, 0.1), d = marche(x, 30, 110);
  const choc = python.flux.find((v) => v.g === 30 && v.dx === 0.1);
  F['09-prix'] = titre('same grid, same steps: a sharp edge, 2 min later', 34) + R.axes + Ch([R.p(-1.5, 30), R.p(-0.2, 30), R.p(-0.2, 110), R.p(1.5, 110)], gris, 5, tirets) + courbe(R, x, avancer(d, laxFriedrichs, 120, 0.1, { co: 1 }), rouge, 7) + courbe(R, x, avancer(d, rusanov, 120, 0.1, { co: 1 }), vert, 7) +
    T(R.X(-0.05), R.Y(48), `Lax-Friedrichs: ${choc.lax.toFixed(1)} cars`, { ...S, c: rouge, s: 32 }) + T(R.X(-0.05), R.Y(20), `Rusanov: ${choc.rusanov.toFixed(1)} cars`, { ...S, c: vert, s: 32 }) + T(R.X(-1.45), R.Y(95), 'dashed: exact', { ...S, c: gris, s: 32 }) + T(400, 510, 'cars in the wrong place', { s: 38 }) + pied('density along 3 km, cells of 100 m, steps of 4.6 s', 565);
}

// ——— Chapitre 3 ———
{
  const R = rep(-1.5, 1.5, 0, 60, { x: 80, y: 110, l: 650, h: 370 }), t = 50;
  const lignes = suite(-1, 1, 8, (x0) => { const c = onde(70 + 40 * x0) / 3600; return Ch([R.p(x0, 0), R.p(x0 + c * t, t)], violet, 5); }).join('');
  const X = 1 - (78 * 50) / 3600;
  F['10-raidir'] = titre('the lines meet: the slope becomes a wall') + R.axes + Ch([R.p(-1.4, 0), R.p(-1.4 + (66 * 48) / 3600, 48)], clair, 5) + Ch([R.p(1.4, 0), R.p(1.4 - (78 * 48) / 3600, 48)], clair, 5) + lignes + Pt(...R.p(X, 50), rouge, 16) + T(R.X(X), R.Y(50) - 26, '50 s: all at the same place', { c: rouge, s: 34 }) + T(R.X(-1), 520, '30: +66 km/h', { c: violet, s: 32 }) + T(R.X(1) - 20, 520, '110: −78 km/h', { c: violet, s: 32 }) + T(90, 100, 'time, 0 to 60 s', { ...S, c: gris, s: 30 }) + pied('straight rise from 30 to 110 cars per km over 2 km', 575);
}
{
  F['11-essai'] = titre('two densities meet: where does the edge go?', 34) + Bx(70, 200, 330, 150, '#eef1f6', 'none', 0) + Bx(400, 200, 330, 150, '#dfe5ee', 'none', 0) + [100, 270].map((x) => voiture(x, 255, bleu, 1.4)).join('') + suite(0, 4, 4, (i) => voiture(410 + i * 64, 255, bleu, 1.25)).join('') + Lg(400, 170, 400, 380, rouge, 7) + Fl(400, 145, 300, 145, rouge, 8) + Fl(400, 145, 500, 145, rouge, 8) + T(400, 122, '?', { c: rouge, s: 48 }) + T(235, 430, 'left, behind', { s: 38 }) + T(565, 430, 'right, ahead', { s: 38 }) + Fl(230, 490, 570, 490, vert, 10) + T(400, 545, 'the cars drive this way', { c: vert, s: 36 });
}
{
  const R = rep(0, 140, 0, 4600, { x: 110, y: 110, l: 620, h: 370 });
  F['12-saut'] = titre('speed of the jump = slope of the line') + R.axes + Ch(suite(0, PLEINE, 100, (v) => R.p(v, debit(v))), clair, 7) + Lg(...R.p(60, debit(60)), ...R.p(120, debit(120)), rouge, 8) + Pt(...R.p(60, debit(60)), encre, 14) + Pt(...R.p(120, debit(120)), encre, 14) + T(R.X(60) - 6, R.Y(3960) - 26, 'left: 60, 3,960 /h', { s: 34 }) + T(R.X(120) - 26, R.Y(1150), 'right: 120, 1,440 /h', { ...G, s: 34 }) +
    T(R.X(90), R.Y(2100), '−42 km/h', { ...G, c: rouge, s: 40 }) + T(100, 100, 'cars per hour', { ...S, c: gris, s: 32 }) + T(R.X(70), 525, 'density, cars per km', { c: gris, s: 32 }) + pied('(1,440 − 3,960) / (120 − 60) = −42', 578, 34, encre);
}
{
  const R = rep(0, 4, 0, 140, { x: 80, y: 150, l: 640, h: 230 });
  F['13-faible'] = titre('at the jump, count instead of differentiating', 36) + Bx(R.X(0.8), 130, R.X(3.2) - R.X(0.8), 250, ciel, bleu, 0) + R.axes + Ch([R.p(0, 40), R.p(2, 40), R.p(2, 110), R.p(4, 110)], encre, 8) + Fl(R.X(0.3), 440, R.X(1.25), 440, vert, 11) + Fl(R.X(2.75), 440, R.X(3.7), 440, rouge, 11) + T(R.X(0.75), 490, 'comes in', { c: vert, s: 36 }) + T(R.X(3.25), 490, 'goes out', { c: rouge, s: 36 }) + T(R.X(2), 118, 'cars between two points', { c: bleu, s: 34 }) + T(R.X(1.9), R.Y(75), 'no slope', { ...G, s: 32 }) + pied('change in the count = in − out, jump or no jump', 560, 34, encre);
}
{
  const R = rep(-0.5, 3.5, 0, 90, { x: 80, y: 120, l: 640, h: 310 }), x = centres(-1, 5, 0.025), d = marche(x, 20, 60);
  F['14-vitesse'] = titre('two ways to write it, two speeds') + R.axes + Ch([R.p(-0.5, 20), R.p(2.4, 20), R.p(2.4, 60), R.p(3.5, 60)], gris, 11, tirets) + courbe(R, x, avancer(d, godunov, 180, 0.025, { co: 1 }), bleu, 6) + courbe(R, x, nonConservatif(d, 180, 0.025, 1), rouge, 7) + T(R.X(1.55), R.Y(72), 'about 31 km/h', { c: rouge, s: 36 }) + T(R.X(2.95), R.Y(72), '48 km/h', { c: bleu, s: 36 }) + T(80, 105, 'density after 3 min, 25 m cells', { ...S, c: gris, s: 32 }) + T(80, 480, 'blue: counts the flux, exact speed', { ...S, c: bleu, s: 34 }) + T(80, 530, 'red: counts the slope, wrong speed', { ...S, c: rouge, s: 34 }) + pied('finer cells do not repair it', 580, 32, encre);
}
{
  const d = (x0, choc) => {
    const R = rep(-1, 1, 0, 40, { x: x0, y: 180, l: 320, h: 250 }), [g, dr] = choc ? [30, 110] : [110, 30], w = saut(g, dr);
    const place = (x, t) => x + (onde(x < 0 ? g : dr) * t) / 3600;
    const traits = suite(-0.9, 0.9, 9, (x) => { let t = 40; const s = Math.sign(x); if (choc) while (t > 0 && Math.sign(place(x, t) - (w * t) / 3600) !== s) t -= 0.5; while (Math.abs(place(x, t)) > 1) t -= 0.5; return Ch([R.p(x, 0), R.p(place(x, t), t)], violet, 4); }).join('');
    return R.axes + traits + Ch([R.p(0, 0), R.p((w * 40) / 3600, 40)], rouge, 9, choc ? '' : tirets) + (choc ? coche(x0 + 160, 455) : croix(x0 + 160, 455));
  };
  F['15-entropie'] = titre('a true jump swallows the lines') + d(50, true) + d(430, false) + T(210, 125, 'left 30, right 110', { s: 34 }) + T(590, 125, 'left 110, right 30', { s: 34 }) + T(210, 520, 'lines enter: shock', { c: vert, s: 34 }) + T(590, 520, 'lines leave: rejected', { c: rouge, s: 34 }) + pied('time goes up; both jumps satisfy the balance', 575);
}

// ——— Chapitre 4 ———
{
  const c = (x0, g, d, n, coul) => { const R = rep(-2.6, 2.6, 0, 140, { x: x0, y: 190, l: 220, h: 220 }), p = suite(-2.6, 2.6, 520, (x) => R.p(x, exacte(x, 70, g, d))); return R.axes + Ch([R.p(-2.6, g), R.p(0, g), R.p(0, d), R.p(2.6, d)], gris, 4, '8 9') + Ch(p, coul, 7) + T(x0 + 110, 470, n, { c: coul, s: 36 }); };
  F['16-riemann'] = titre('two constant densities, three outcomes', 38) + c(40, 30, 125, 'shock', rouge) + c(290, 125, 30, 'rarefaction', bleu) + c(540, 80, 80, 'nothing', gris) + T(150, 150, 'left &lt; right', { s: 34 }) + T(400, 150, 'left &gt; right', { s: 34 }) + T(650, 150, 'equal', { s: 34 }) + pied('dashed: start; full line: later', 545);
}
{
  const R = rep(-2.4, 2.4, 0, 150, { x: 70, y: 120, l: 660, h: 320 }), e = (t, c, w) => Ch([R.p(-2.4, PLEINE), ...suite(-2.39, 2.39, 478, (x) => R.p(x, exacte(x, t, PLEINE, 0)))], c, w);
  F['17-feu-vert'] = titre('green light: the density slopes down') + R.axes + Ch([R.p(-2.4, PLEINE), R.p(0, PLEINE), R.p(0, 0)], gris, 5, tirets) + e(30, vert, 7) + e(60, bleu, 7) + Pt(...R.p(0, PLEINE / 2), encre, 15) + T(R.X(0.15), R.Y(80), '66.7 per km, always', { ...S, s: 34 }) + T(R.X(-1.25), R.Y(72), '60 s', { c: bleu, s: 36 }) + T(R.X(0.1), R.Y(6), '30 s', { ...S, c: vert, s: 36 }) + gradX(R, 480, [-2, -1, 0, 1, 2]) + T(400, 522, 'distance from the light, km', { c: gris, s: 32 }) + pied('at the light: 4,000 cars per hour', 575, 34, encre);
}
{
  const R = rep(0, 140, 0, 4600, { x: 70, y: 180, l: 290, h: 240 }), Z = rep(0, 140, 0, 4600, { x: 440, y: 180, l: 290, h: 240 }), m = PLEINE / 2;
  const f = (P) => P.axes + Ch(suite(0, PLEINE, 80, (v) => P.p(v, debit(v))), clair, 6);
  F['18-godunov'] = titre('the flux: the smaller of two wishes') + f(R) + Ch([...suite(0, m, 40, (v) => R.p(v, debit(v))), R.p(PLEINE, 4000)], bleu, 8) + f(Z) + Ch([Z.p(0, 4000), ...suite(m, PLEINE, 40, (v) => Z.p(v, debit(v)))], vert, 8) + T(215, 130, 'demand, left cell', { c: bleu, s: 34 }) + T(585, 130, 'supply, right cell', { c: vert, s: 34 }) + Pt(...R.p(40, 3360), bleu, 13) + Pt(...Z.p(100, 3000), vert, 13) + T(R.X(44), R.Y(900), '40: 3,360', { ...S, c: bleu, s: 32 }) + T(Z.X(94), Z.Y(900), '100: 3,000', { ...G, c: vert, s: 32 }) + T(215, 465, 'wants to leave', { s: 32 }) + T(585, 465, 'can get in', { s: 32 }) + T(400, 545, 'F = min(3,360 ; 3,000) = 3,000 /h'.replace(' ;', ','), { s: 40 });
}
{
  const l = (y, pas, c, t, n) => { const R = rep(-2.4, 2.4, 0, 150, { x: 70, y, l: 660, h: 130 }), x = centres(-6, 6, 0.1); return R.axes + courbe(R, x, pas ? avancer(marche(x, PLEINE, 0), godunov, 60, 0.1) : marche(x, PLEINE, 0), c, 8) + Lg(R.X(0), y - 8, R.X(0), y + 130, vert, 5, '8 10') + T(R.X(0.25), y + 28, t, { ...S, c, s: 34 }) + T(R.X(0.75), y + 76, n, { ...S, c, s: 36 }); };
  F['19-faux-choc'] = titre('green for one minute: who has left?') + l(120, true, bleu, 'Godunov', '66.7 cars') + l(330, false, rouge, 'always a jump', '0 cars') + T(400, 520, 'both conserve every car', { s: 38 }) + pied('density along the road; dashed: the light', 570);
}
{
  const cas = [python.flux.find((f) => f.g === 30 && f.dx === 0.1), python.flux.find((f) => f.g === 20 && f.dx === 0.1), python.flux.find((f) => f.g === 110 && f.dx === 0.1)];
  const h = (v) => (v / 14) * 260;
  const g = (x, c) => [['lax', rouge], ['rusanov', vert], ['godunov', bleu]].map(([k, co], i) => Bx(x + i * 70, 440 - h(c[k]), 62, h(c[k]), co, 'none', 0)).join('') + lot([['lax', rouge], ['rusanov', vert], ['godunov', bleu]].map(([k, co], i) => [x + i * 70 + 31, 428 - h(c[k]), c[k].toFixed(1), co]), { s: 30 });
  F['20-comparer'] = `${titre('cars in the wrong place after 2 min', 38)}${Lg(50, 440, 750, 440, gris, 4)}${lot([[165, 480, 'shock'], [165, 516, '30 | 110'], [400, 480, 'shock'], [400, 516, '20 | 60'], [635, 480, 'rarefaction'], [635, 516, '110 | 30']])}${cas.map((c, i) => g(60 + i * 235, c)).join('')}` + `<text x="70" y="112" font-size="32" font-weight="700"><tspan fill="${rouge}">Lax-Friedrichs</tspan><tspan x="320" fill="${vert}">Rusanov</tspan><tspan x="470" fill="${bleu}">Godunov</tspan></text>` + pied('same grid (100 m), largest step allowed (Co = 1)', 570);
}
function lot(l, { c = encre, s = 32, a = 'middle' } = {}) { return `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v, f]) => `<tspan x="${r(x)}" y="${r(y)}"${f ? ` fill="${f}"` : ''}>${v}</tspan>`).join('')}</text>`; }

// ——— Chapitre 5 ———
const segments = (R, y, p, c, e = 7) => y.map((v, i) => (p[i] === null ? '' : Ch([R.p(i, v - p[i] / 2), R.p(i + 1, v + p[i] / 2)], c, e))).join('');
{
  const y = [40, 44, 52, 64, 78], p = [null, 6, 10, 13, null];
  const d = (x0, q) => { const R = rep(1, 4, 30, 80, { x: x0, y: 170, l: 310, h: 230 }); return R.axes + segments({ ...R, p: (a, b) => R.p(a, b) }, y.map((v, i) => (i < 1 || i > 3 ? 0 : v)), y.map((v, i) => (i < 1 || i > 3 ? null : q ? p[i] : 0)), q ? violet : bleu, 8) + [1, 2, 3].map((i) => Pt(...R.p(i + 0.5, y[i]), encre, 9)).join(''); };
  F['21-pente'] = titre('give each cell a slope, keep its average', 38) + d(60, false) + d(430, true) + T(215, 130, 'one level per cell', { c: bleu, s: 34 }) + T(585, 130, 'one line per cell', { c: violet, s: 34 }) + T(215, 450, 'big gaps at the edges', { s: 30 }) + T(585, 450, 'small gaps: better flux', { s: 30 }) + T(400, 515, 'but near a stopped queue: 162 cars per km!', { c: rouge, s: 34 }) + pied('dots: the averages, the same on both sides', 570);
}
{
  const c = (x0, y, t, col, n) => { const R = rep(0, 3, 30, 72, { x: x0, y: 200, l: 310, h: 210 }), p = minmod(y[1] - y[0], y[2] - y[1]); return R.axes + segments(R, y, [0, p, 0], gris, 7) + Ch([R.p(1, y[1] - p / 2), R.p(2, y[1] + p / 2)], violet, 10) + lot(y.map((v, i) => [R.X(i + 0.5), R.Y(v) - 20, `${v}`, i === 1 ? violet : gris]), { s: 34 }) + lot([[x0 + 155, 125, t], [x0 + 155, 168, n, gris]], { s: 34 }) + T(x0 + 155, 465, col, { c: violet, s: 38 }); };
  F['22-limiteur'] = titre('the limiter: the smaller slope, or none') + c(60, [40, 44, 60], 'same direction', 'slope 4', '+4, then +16') + c(430, [40, 60, 50], 'a peak', 'slope 0', '+20, then −10') + pied('no new peak, no new trough', 545, 38, encre);
}
{
  const X = [150, 400, 650];
  F['23-heun'] = titre('Heun: two steps forward, then the average', 38) + boite(X[0] - 95, 220, 190, 100, 'start', encre, '#eef1f6', 38) + boite(X[1] - 95, 220, 190, 100, '1 step', bleu, ciel, 38) + boite(X[2] - 95, 220, 190, 100, '2 steps', bleu, ciel, 38) + Fl(X[0] + 98, 270, X[1] - 100, 270, bleu, 8) + Fl(X[1] + 98, 270, X[2] - 100, 270, bleu, 8) + T(275, 190, 'slopes, flux', { c: bleu, s: 32 }) + T(525, 190, 'slopes, flux', { c: bleu, s: 32 }) + Fl(X[0], 325, 330, 425, violet, 7) + Fl(X[2], 325, 470, 425, violet, 7) + boite(270, 430, 260, 90, 'average', violet, lilas, 40) + T(180, 400, '½', { c: violet, s: 44 }) + T(620, 400, '½', { c: violet, s: 44 }) + pied('the average is the state one step later', 570);
}
{
  const R = repereLog(35, 370, 0.005, 3, { z: { x: 130, y: 110, l: 600, h: 370 } }), o = python.ordres;
  const f = (k, c) => Ch(o.map((v) => R.p(v.N, v[k])), c, 7) + o.map((v) => Pt(...R.p(v.N, v[k]), c, 11)).join('');
  F['24-ordre'] = titre('smooth traffic: error against number of cells', 36) + R.axes + [0.01, 0.1, 1].map((v) => Lg(130, R.Y(v), 730, R.Y(v), clair, 3)).join('') + lot([0.01, 0.1, 1].map((v) => [120, R.Y(v) + 10, `${v}`]), { ...G, c: gris, s: 30 }) + f('godunov', bleu) + f('limitee', violet) + T(R.X(110), R.Y(1.2), 'constant cells: ÷ 2', { ...S, c: bleu, s: 34 }) + T(R.X(42), R.Y(0.0125), 'limited slopes: ÷ 3.6', { ...S, c: violet, s: 34 }) + lot(o.map((v) => [R.X(v.N), 520, `${v.N}`]), { c: gris, s: 30 }) + pied('cars in the wrong place, each time the cells are halved', 572, 30);
}
{
  // Solution exacte, sans grille de calcul (Lax et Hopf) : en x arrive la caractéristique partie du pied y qui rend minimal
  // M0(y) + t·0,9·ρ². M0 est le nombre de voitures, compté négativement ; les sommets écrits viennent de Python.
  const R = rep(0, 14, 0, 50, { x: 70, y: 120, l: 660, h: 330 }), n = 9000, pas = 6 / n, y = suite(-1.5, 4.5, n, (v) => v), r0 = y.map((v) => 20 + 20 * Math.exp(-(((v - 1.5) / 0.3) ** 2)));
  const M0 = [0];
  for (let i = 1; i <= n; i++) M0.push(M0[i - 1] - ((r0[i] + r0[i - 1]) / 2) * pas);
  const exact = (x, t) => {
    let [mini, k] = [Infinity, 0];
    for (let i = 0; i <= n; i++) {
      const c = (120 - (x - y[i]) / t) / 1.8, m = M0[i] + t * 0.9 * c * c;
      if (c >= 0 && c <= PLEINE && m < mini) [mini, k] = [m, i];
    }
    return r0[k];
  };
  const trace = (s, dec, c) => {
    const x = suite(0, 6.5, 325, (v) => 1.5 - 1 + (84 * s) / 3600 - (s > 100 ? 2.4 : 0.6) + v), v = x.map((q) => (s ? exact(q, s / 3600) : 20 + 20 * Math.exp(-(((q - 1.5) / 0.3) ** 2)))), k = v.indexOf(Math.max(...v));
    return Ch(x.map((q, i) => [dec + q - x[k], v[i]]).filter(([q]) => Math.abs(q - dec) <= 2.3).map((p) => R.p(...p)), c, 7);
  };
  const [un, cinq] = [python.bosse_exacte[1].toFixed(1), python.bosse_exacte[2].toFixed(1)];
  F['25-bosse'] = titre('a bump on a quiet road never grows') + R.axes + Lg(R.X(0), R.Y(40), R.X(14), R.Y(40), clair, 4, tirets) + Lg(R.X(0), R.Y(20), R.X(14), R.Y(20), clair, 4) + trace(0, 2.4, encre) + trace(60, 7, vert) + trace(300, 11.6, bleu) + T(R.X(2.4), R.Y(40) - 20, 'start: 40', { s: 34 }) + T(R.X(7), R.Y(40) - 20, `1 min: ${un}`, { c: vert, s: 34 }) + T(R.X(11.5), R.Y(40) - 20, `5 min: ${cinq}`, { c: bleu, s: 34 }) + T(400, R.Y(8), 'uniform road: 20 cars per km', { c: gris, s: 34 }) + T(400, 505, 'exact solution, the three bumps side by side', { c: gris, s: 32 }) + pied('in this equation, no jam grows from a bump', 565, 34, encre);
}
{
  const R = rep(-1, 1, 0, 130, { x: 70, y: 130, l: 660, h: 280 }), x = centres(-3, 3, 0.05), y = avancer(x.map(() => 40), godunov, 300, 0.05, { dt: 2.5, plafond: { case: 60, q: 3000 } });
  F['26-goulot'] = titre('one narrow place, and a jam is born') + R.axes + Lg(R.X(-1), R.Y(40), R.X(1), R.Y(40), gris, 5, tirets) + courbe(R, x, y, bleu, 8) + Lg(R.X(0), 110, R.X(0), 410, rouge, 6, '10 10') + T(R.X(0) + 16, 140, '3,000 /h at most', { ...S, c: rouge, s: 34 }) + T(R.X(-0.27), R.Y(107), '100', { c: bleu, s: 38 }) + T(R.X(0.5), R.Y(17), '33.3', { c: bleu, s: 38 }) + T(R.X(-0.98), R.Y(70), '3,360 /h in', { ...S, s: 28 }) + T(R.X(-0.98), R.Y(17), 'dashed: start, 40', { ...S, c: gris, s: 30 }) + gradX(R, 450, [-1, -0.5, 0, 0.5, 1]) + pied('after 5 min: 0.5 km of dense traffic; distance in km', 540, 32, encre);
}
{
  const b = (y, c, f, t, u) => Bx(50, y, 700, 128, f, c) + T(75, y + 52, t, { ...S, c, s: 36 }) + T(75, y + 102, u, { ...S, s: 32 });
  F['27-reponse'] = titre('how is a jam born?') + b(95, bleu, ciel, 'a narrow place', 'the equation sees it: a queue grows') + b(245, violet, lilas, 'an unstable road', 'this equation misses it; the agents show it') + b(395, rouge, peche, 'then: a sharp edge', 'rising density steepens into a shock') + pied('uniform road, no obstacle: here, nothing ever happens', 572, 30);
}

export default F;
