// Schémas de la leçon « Oscillateur mécanique amorti ». Courbes calculées par le simulateur de la leçon.
// Couleurs constantes : la machine et son mouvement en bleu, les ressorts en vert, les amortisseurs en rouge, le balourd en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, halo, coche, croix } from './outils.mjs';
import { balourdQuiAccelere, calculer, forceSol, lacher, mouvement } from '../../src/lib/simulateurs/lecons/projet-oscillateur.ts';

const A = {};
const titre = (t, s = 38) => T(400, 56, t, { s });
const ressort = (x, y0, y1, c = vert, l = 20) => Ch([[x, y0], ...Array.from({ length: 8 }, (_, i) => [x + (i % 2 ? l : -l), y0 + 10 + ((y1 - y0 - 20) * (i + 0.5)) / 8]), [x, y1]], c, 6);
const piston = (x, y0, y1, c = rouge) => { const m = (y0 + y1) / 2; return Lg(x, y0, x, m - 4, c, 6) + Lg(x - 18, m - 4, x + 18, m - 4, c, 7) + Ch([[x - 26, m - 24], [x - 26, m + 24], [x + 26, m + 24], [x + 26, m - 24]], c, 6) + Lg(x, m + 24, x, y1, c, 6); };
const sol = (y, x0 = 60, x1 = 740) => Lg(x0, y, x1, y, encre, 8) + suite(x0 + 20, x1 - 10, Math.round((x1 - x0) / 34), (x) => Lg(x, y + 6, x - 16, y + 24, gris, 3)).join('');
/** Machine vue de face : caisse, rotor, masse mal centrée. */
const machine = (x, y, l, h, u = -0.7) => {
  const [cx, cy, R] = [x + l / 2, y + h / 2, h * 0.34];
  return Bx(x, y, l, h, ciel, bleu, 12) + `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}" fill="#fff" stroke="${bleu}" stroke-width="5"/>` + Pt(cx, cy, bleu, 6) + Pt(cx + R * 0.72 * Math.cos(u), cy + R * 0.72 * Math.sin(u), violet, 13);
};
const cadre = { x: 100, y: 110, l: 640, h: 370 };
const trace = (R, f, a, b, c, e = 7, d = '', n = 300) => Ch(suite(a, b, n, (x) => R.p(x, f(x))), c, e, d);

A['01-machine'] = titre('two complaints, two places') + Bx(150, 90, 500, 44, '#eef1f6', gris, 8) + T(400, 123, 'pipe', { c: gris, s: 32 }) + machine(270, 175, 260, 170) + ressort(315, 349, 450) + ressort(485, 349, 450) + sol(454) + Fl(570, 300, 570, 185, bleu, 7) + T(596, 255, 'motion', { c: bleu, s: 34, a: 'start' }) + T(596, 170, 'gap: 1 mm', { c: gris, s: 30, a: 'start' }) +
  Fl(400, 360, 400, 442, encre, 9) + T(400, 526, 'force into the floor', { s: 34 }) + T(240, 270, '100 kg', { c: bleu, s: 34, a: 'end' }) + T(400, 578, 'above, it moves too far. below, it pushes too hard.', { c: gris, s: 29 });

A['02-criteres'] = titre('two numbers decide') + Bx(50, 110, 335, 360, ciel, bleu) + Bx(415, 110, 335, 360, '#eef1f6', encre) + T(217, 170, 'motion', { c: bleu, s: 38 }) + T(217, 280, '≤ 0.6 mm', { c: bleu, s: 58 }) + T(217, 370, 'from 0 to 3,000 rpm', { s: 31 }) + T(217, 420, 'start-up included', { s: 31 }) +
  T(582, 170, 'force on the floor', { s: 34 }) + T(582, 280, '≤ 500 N', { s: 58 }) + T(582, 370, '1,500 to 3,000 rpm', { s: 31 }) + T(582, 420, 'in service only', { s: 31 }) + T(400, 545, 'written before any calculation', { c: violet, s: 34 });

{
  const l = [['A', 1000], ['B', 3000], ['C', 5000], ['D', 10000]];
  A['03-catalogue'] = titre('four dampers in the catalogue') + l.map(([n, c], i) => { const y = 120 + i * 98; return T(85, y + 45, n, { c: rouge, s: 44 }) + Bx(130, y, (c / 10000) * 400, 62, peche, rouge, 10) + T(150 + (c / 10000) * 400, y + 43, `${c.toLocaleString('en')} kg/s`, { s: 34, a: 'start' }); }).join('') + T(400, 560, 'each one: guaranteed to ± 10%', { c: gris, s: 36 });
}

A['04-regle'] = titre('the rule, before the results') + boite(70, 110, 660, 96, '1. take the worst end of each margin', bleu, ciel, 33) + Fl(400, 212, 400, 250, gris, 6) + boite(70, 256, 660, 96, '2. keep a damper if both limits hold', vert, menthe, 33) + Fl(400, 358, 400, 396, gris, 6) + boite(70, 402, 660, 96, '3. several left? largest reserve wins', violet, lilas, 33) + T(400, 560, 'none left? change the supports', { c: rouge, s: 32 });

{
  const [cx, cy, R] = [230, 290, 140], u = -0.75, q = [cx + R * 0.72 * Math.cos(u), cy + R * 0.72 * Math.sin(u)];
  const P = repere(0, 3000, 0, 2100, { x: 480, y: 150, l: 270, h: 280 });
  A['05-balourd'] = titre('a little mass off centre') + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${ciel}" stroke="${bleu}" stroke-width="6"/>` + Pt(cx, cy, bleu, 9) + Lg(cx, cy, ...q, violet, 5) + Pt(...q, violet, 20) + Fl(q[0] + 14, q[1] - 14, q[0] + 92, q[1] - 87, violet, 9) +
    T(200, 365, '10 cm', { c: violet, s: 32 }) + T(130, 128, '200 g', { c: violet, s: 32 }) + Lg(180, 135, q[0] - 24, q[1] - 10, gris, 3) + P.axes + trace(P, (n) => 0.02 * ((n * Math.PI) / 30) ** 2, 0, 3000, violet, 8) + Pt(...P.p(1500, 493), encre) + Pt(...P.p(3000, 1974), encre) + T(600, 330, '493 N', { s: 32, a: 'end' }) + T(725, 165, '1,974 N', { s: 32, a: 'end' }) +
    T(P.X(1500) - 20, 470, '1,500', { c: gris, s: 28 }) + T(784, 470, '3,000 rpm', { c: gris, s: 28, a: 'end' }) + T(400, 555, 'twice the speed, four times the force', { s: 36 });
}

A['06-equation'] = titre('one mass, one direction') + machine(270, 120, 260, 170) + ressort(330, 294, 420) + piston(470, 294, 420) + sol(424, 220, 580) + Fl(610, 270, 610, 150, bleu, 7) + T(640, 220, 'x', { c: bleu, s: 44, a: 'start' }) + T(270, 370, 'springs: k', { c: vert, s: 36, a: 'end' }) + T(520, 370, 'friction: c', { c: rouge, s: 36, a: 'start' }) + T(240, 215, 'U · ω²', { c: violet, s: 40, a: 'end' }) +
  Bx(70, 480, 660, 90, '#f1f5fb', clair) + T(400, 540, 'm · x″ + c · x′ + k · x = U · ω² · cos(ωt)', { s: 34 });

{
  const X = (z) => 90 + 620 * (z / 0.7);
  const X2 = (n) => 90 + 620 * (n / 3000);
  A['07-sans-dimension'] = titre('two numbers describe the machine') + T(90, 120, 'damping ratio ζ', { c: rouge, s: 34, a: 'start' }) + Lg(90, 220, 710, 220, gris, 6) + [[0.1, 'alone: 0.10', 1], [0.15, 'A', 0], [0.25, 'B', 0], [0.35, 'C', 0], [0.6, 'D: 0.60', 1]].map(([z, n, b]) => Pt(X(z), 220, rouge, 14) + T(X(z), b ? 272 : 192, n, { s: 32 })).join('') +
    Lg(90, 440, 710, 440, gris, 6) + Bx(X2(1500), 422, X2(3000) - X2(1500), 36, ciel, bleu, 8) + Lg(X2(955), 405, X2(955), 475, violet, 8) + T(X2(955), 515, 'natural: 955 rpm', { c: violet, s: 32 }) + T(X2(2250), 390, 'work: 1,500 to 3,000', { c: bleu, s: 32 }) + T(400, 575, 'it must cross its natural speed to start', { s: 32 });
}

{
  const R = repere(-1.1, 1.1, -1.1, 1.1, { x: 40, y: 100, l: 410, h: 410 });
  const sp = (c, n) => suite(0, n * 0.0632, 500, (t) => { const q = lacher(c, 1, t); return R.p(q.x, q.v / 100); });
  A['08-portrait'] = titre('after a knock: two spirals') + Lg(R.X(-1.1), R.Y(0), R.X(1.1), R.Y(0), gris, 3) + Lg(R.X(0), R.Y(-1.1), R.X(0), R.Y(1.1), gris, 3) + Ch(sp(2000, 6), bleu, 5) + Ch(sp(5000, 4), rouge, 6, '14 11') + Pt(...R.p(1, 0), encre, 12) + T(470, 295, '1 mm', { s: 30, a: 'start' }) + T(R.X(0) + 14, 112, 'v / ω₀', { c: gris, s: 28, a: 'start' }) + T(455, 345, 'x', { c: gris, s: 32, a: 'start' }) +
    T(480, 175, 'one turn: 63 ms', { c: gris, s: 32, a: 'start' }) + T(480, 430, 'alone: keeps 53%', { c: bleu, s: 32, a: 'start' }) + T(480, 485, 'with B: keeps 20%', { c: rouge, s: 32, a: 'start' }) + T(400, 565, 'each turn, the shaking shrinks', { s: 34 });
}

A['09-sol'] = titre('what does the floor feel?') + machine(270, 105, 260, 170) + ressort(330, 279, 420) + piston(470, 279, 420) + sol(424, 180, 620) + Fl(330, 445, 330, 520, vert, 8) + Fl(470, 445, 470, 520, rouge, 8) + T(300, 500, 'k · x', { c: vert, s: 38, a: 'end' }) + T(500, 500, 'c · x′', { c: rouge, s: 38, a: 'start' }) + T(650, 215, '3,000 rpm', { c: violet, s: 34 }) + T(400, 572, 'add damper D: less force, or more?', { s: 34 });

const axeN = (R, y = 0, dernier = '3,000 rpm') => [0, 1000, 2000].map((n) => T(R.X(n), R.Y(y) + 38, n.toLocaleString('en'), { c: gris, s: 28 })).join('') + T(R.X(3000) + 10, R.Y(y) + 38, dernier, { c: gris, s: 28, a: 'end' });
{
  const R = repere(0, 3000, 0, 1.1, cadre), f = (n) => mouvement(2000, n);
  A['10-formule'] = titre('exact formula: motion of the bare machine', 34) + R.axes + Lg(...R.p(0, 0.2), ...R.p(3000, 0.2), gris, 4, '12 12') + trace(R, f, 0, 3000, bleu, 8) + [[965, '1.01 mm'], [1500, '0.33 mm'], [3000, '0.22 mm']].map(([n, t], i) => Pt(...R.p(n, f(n)), encre, 12) + T(R.X(n) + (i === 2 ? 0 : 24), R.Y(f(n)) - (i === 2 ? 22 : i ? 14 : -10), t, { s: 34, a: i === 2 ? 'end' : 'start' })).join('') + axeN(R) + T(R.X(520), R.Y(0.2) - 14, 'U / m', { c: gris, s: 30, a: 'end' }) + T(400, 575, 'peak near 965 rpm, then it levels off', { s: 34 });
}
{
  const e = 0.42, tri = (x, y, a, b, t, u) => { const [l, h] = [a * e, b * e]; return Lg(x, y, x + l, y, vert, 9) + Lg(x + l, y, x + l, y - h, rouge, 9) + Lg(x, y, x + l, y - h, encre, 8) + T(x + l / 2, y + 40, `${a} N`, { c: vert, s: 32 }) + T(x + l + 14, y - h / 2 + 12, `${b} N`, { c: rouge, s: 32, a: 'start' }) + T(x + l / 2 - 24, y - h / 2 - (u ? 0 : 14), t, { s: 40, a: 'end' }); };
  A['11-chemins'] = titre('two paths into the floor, at 3,000 rpm', 36) + tri(190, 460, 222, 139, '262 N', 0) + tri(540, 460, 205, 772, '799 N', 1) + T(230, 555, 'bare machine', { s: 34 }) + T(590, 555, 'with damper D', { s: 34 }) + T(60, 140, 'green: springs. red: friction.', { c: gris, s: 32, a: 'start' });
}
const F1500 = (t) => 0.02 * (50 * Math.PI) ** 2 * Math.cos(50 * Math.PI * t);
{
  const R = repere(0, 0.25, -0.62, 0.62, { x: 90, y: 100, l: 660, h: 330 }), p = calculer(2000, F1500, 0.25).map((q) => R.p(q.x, q.y));
  A['12-rk4'] = titre('RK4: from rest, step by step') + Lg(R.X(0), R.Y(0), R.X(0.25), R.Y(0), gris, 4) + R.axes.slice(R.axes.indexOf('/>') + 2) + Ch(p, bleu, 6) + Pt(...R.p(0.1, 0.233283), encre, 13) + halo(T(R.X(0.104), 118, '0.2333 mm at 0.1 s', { s: 34, a: 'start' })) + T(R.X(0.25), 470, '0.25 s', { c: gris, s: 30, a: 'end' }) + T(400, 520, 'step 4 ms: error 0.51 µm', { s: 34 }) + T(400, 568, 'step 2 ms: error 0.033 µm', { c: vert, s: 34 });
}
{
  const R = repere(0, 0.4, -0.11, 0.11, { x: 60, y: 120, l: 300, h: 260 }), S = repere(0, 3000, 0, 1.1, { x: 470, y: 120, l: 280, h: 260 });
  // Réponse à un choc de 1 N·s : e^(−at) · sin(bt) / (m·b), en mm.
  const b = Math.sqrt(1e4 - 100), choc = suite(0, 0.4, 400, (t) => R.p(t, (1000 * Math.exp(-10 * t) * Math.sin(b * t)) / (100 * b)));
  A['13-spectre'] = titre('one knock gives every speed') + Lg(R.X(0), R.Y(0), R.X(0.4), R.Y(0), gris, 4) + Lg(R.X(0), 120, R.X(0), 380, gris, 4) + Ch(choc, bleu, 6) + T(210, 430, 'motion after a knock', { c: bleu, s: 29 }) + Fl(378, 250, 452, 250, violet, 8) + T(415, 225, 'FFT', { c: violet, s: 32 }) + S.axes + trace(S, (n) => mouvement(2000, n), 0, 3000, bleu, 6) + [960, 1500, 3000].map((n, i) => Pt(...S.p(n, [1.0039, 0.3292, 0.2236][i]), violet, 12)).join('') + T(610, 430, 'motion at each speed', { c: bleu, s: 29 }) + T(400, 510, 'dots: from the knock', { c: violet, s: 34 }) + T(400, 560, 'curve: exact formula', { c: bleu, s: 34 });
}
A['14-accord'] = titre('what agreement can show, and cannot') + ['formula', 'RK4', 'spectrum'].map((t, i) => boite(60 + i * 235, 110, 210, 80, t, bleu, ciel, 34)).join('') + T(400, 255, '0.329 mm for all three', { c: vert, s: 40 }) + coche(400, 300) + Lg(80, 350, 720, 350, clair, 5) + T(400, 415, 'same mistake in all three', { c: rouge, s: 36 }) + T(400, 475, '0.16 mm for all three', { c: rouge, s: 40 }) + croix(400, 520, 15) + T(400, 580, 'they agree, and they are wrong', { s: 32 });
{
  const [u, v] = [[2000, 90], [5000, 330]].map(([c, y]) => { const R = repere(0, 3000, -1.05, 1.05, { x: 90, y, l: 660, h: 210 }); return { R, p: calculer(c, balourdQuiAccelere(2), 2).filter((_, i) => i % 2 === 0).map((q) => R.p(q.x * 1500, q.y)), bord: (s) => Ch(suite(0, 3000, 300, (n) => R.p(n, s * mouvement(c, n))), encre, 3, '9 8') }; });
  A['15-demarrage'] = titre('start-up in 2 s: not the constant-speed curve', 33) + [u, v].map((z, i) => Lg(90, z.R.Y(0), 750, z.R.Y(0), clair, 3) + Ch(z.p, i ? rouge : bleu, 3) + z.bord(1) + z.bord(-1)).join('') + T(745, 130, 'alone: 0.94, not 1.01 mm', { c: bleu, s: 29, a: 'end' }) + T(745, 370, 'with B: 0.44, not 0.41 mm', { c: rouge, s: 29, a: 'end' }) + T(90, 578, '0', { c: gris, s: 28 }) + T(420, 578, 'dashes: constant speed', { s: 30 }) + T(755, 578, '3,000 rpm', { c: gris, s: 28, a: 'end' });
}

// Le premier essai du programme (graine 2026), tel qu’il est enregistré : voir scripts/simulation/projet-oscillateur.py.
import reference from '../../src/lib/simulateurs/references/projet-oscillateur.json' with { type: 'json' };
const essai = reference.essai.map((y, i) => [i / 500, y]);
{
  const R = repere(0, 0.5, -1, 1.1, cadre);
  A['16-essai'] = titre('pushed 1 mm, then released') + Lg(R.X(0), R.Y(0), R.X(0.5), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(-1), R.X(0), R.Y(1.1), gris, 4) + essai.map((q) => Pt(...R.p(...q), bleu, 5)).join('') + T(745, 150, '250 readings in 0.5 s', { c: bleu, s: 34, a: 'end' }) + T(745, 200, 'noise: 0.03 mm', { c: gris, s: 32, a: 'end' }) + T(90, 145, '1', { s: 32, a: 'end' }) + T(740, 480, '0.5 s', { c: gris, s: 30, a: 'end' }) + T(400, 560, 'how fast does it die away?', { s: 36 });
}
{
  const R = repere(0, 0.5, -1, 1.1, cadre), h = (j) => essai.filter(([t]) => Math.abs(t - j * 0.063) < 0.063 / 4).reduce((a, b) => (b[1] > a[1] ? b : a));
  A['17-decrement'] = titre('read two peaks, get the friction') + Lg(R.X(0), R.Y(0), R.X(0.5), R.Y(0), gris, 4) + essai.map((q) => Pt(...R.p(...q), clair, 5)).join('') + [0, 1, 2, 4, 6].map((j) => Pt(...R.p(...h(j)), rouge, 13)).join('') + [[0, 1], [1, 1], [2, 1], [4, 1], [6, 1]].map(([j]) => T(R.X(h(j)[0]) + 20, R.Y(h(j)[1]) - 18, h(j)[1].toFixed(2), { s: 32, a: 'start' })).join('') + T(745, 150, 'peaks 0, 1, 2, 4, 6', { c: rouge, s: 32, a: 'end' }) + T(400, 520, 'answers: 1,486 to 1,605 kg/s', { s: 36 }) + T(400, 572, 'depends on the pair you choose', { c: gris, s: 32 });
}
{
  const vrai = [1, 0.585, 0.342, 0.2, 0.117, 0.069, 0.04], lu = [1.009, 0.605, 0.365, 0.23, 0.151, 0.106, 0.082], R = repere(-0.3, 6.5, 0, 1.1, { x: 90, y: 110, l: 660, h: 350 });
  A['18-biais'] = titre('noise lifts the small peaks') + R.axes + vrai.map((v, i) => Bx(R.X(i) - 34, R.Y(v), 32, R.Y(0) - R.Y(v), menthe, vert, 3) + Bx(R.X(i) + 2, R.Y(lu[i]), 32, R.Y(0) - R.Y(lu[i]), peche, rouge, 3) + ([0, 6].includes(i) ? T(R.X(i), 498, String(i), { c: gris, s: 30 }) : '')).join('') + T(745, 165, 'left, green: true peak', { c: vert, s: 32, a: 'end' }) + T(745, 215, 'right, red: peak read', { c: rouge, s: 32, a: 'end' }) + T(R.X(6), R.Y(0.15), '× 2', { c: rouge, s: 38 }) + T(400, 498, 'peak number', { c: gris, s: 30 }) + T(400, 560, 'average of 2,000 made-up releases', { s: 34 });
}
{
  const R = repere(0, 0.5, -1, 1.1, cadre), b = Math.sqrt(1000639 / 100 - 8.85 ** 2), f = (t) => 1.005 * Math.exp(-8.85 * t) * (Math.cos(b * t) + (8.85 / b) * Math.sin(b * t));
  A['19-ajuster'] = titre('use all 250 readings at once') + Lg(R.X(0), R.Y(0), R.X(0.5), R.Y(0), gris, 4) + trace(R, f, 0, 0.5, violet, 5, '', 600) + essai.map((q) => Pt(...R.p(...q), bleu, 4)).join('') + T(745, 150, 'dots: readings', { c: bleu, s: 32, a: 'end' }) + T(745, 200, 'curve: best fit', { c: violet, s: 32, a: 'end' }) + T(400, 520, 'first release: 1,770 ± 55 kg/s (95%)', { s: 36 }) + T(400, 572, 'used to make the data: 1,700', { c: vert, s: 32 });
}
{
  const X = (c) => 90 + ((c - 1600) / 250) * 640;
  const l = [[1770, 55, 'release 1', bleu], [1694, 52, 'release 2', bleu], [1699, 51, 'release 3', bleu], [1721, 30, 'all three', violet]];
  A['20-marge'] = titre('three releases, a narrower margin') + Lg(X(1700), 95, X(1700), 510, vert, 6, '14 12') + l.map(([c, u, n, k], i) => { const y = 140 + i * 105; return Lg(X(c - u), y + 30, X(c + u), y + 30, k, i === 3 ? 14 : 9) + Pt(X(c), y + 30, k, i === 3 ? 16 : 13) + T(740, y + (i === 0 ? -8 : 40), n, { c: k, s: 32, a: 'end' }); }).join('') + T(400, 552, '1,721 ± 30 kg/s (95%)', { c: violet, s: 42 }) + T(X(1700) - 14, 118, 'true: 1,700', { c: vert, s: 30, a: 'end' });
}
{
  const R = repere(0, 3000, 0, 1100, cadre), n = 1350.5;
  A['21-croisement'] = titre('all the curves cross at one speed') + R.axes + trace(R, (q) => forceSol(2000, q), 0, 3000, bleu, 7) + trace(R, (q) => forceSol(5000, q), 0, 3000, rouge, 6, '16 11') + trace(R, (q) => forceSol(12000, q), 0, 3000, rouge, 8) + Pt(...R.p(n, 399.7), encre, 16) + Lg(R.X(n), R.Y(399), R.X(n), R.Y(0), gris, 4, '6 12') + T(R.X(n) + 6, 165, '1,350 rpm: 400 N', { s: 34, a: 'start' }) + Lg(R.X(n) + 70, 180, R.X(n) + 12, R.Y(425), gris, 3) +
    T(728, R.Y(860), 'D', { c: rouge, s: 36 }) + T(728, R.Y(440), 'B', { c: rouge, s: 36 }) + T(728, R.Y(170), 'alone', { c: bleu, s: 32, a: 'end' }) + T(R.X(0), 520, '0', { c: gris, s: 28 }) + T(750, 520, '3,000 rpm', { c: gris, s: 28, a: 'end' }) + T(400, 572, 'before it, friction helps. after it, it costs.', { s: 32 });
}
{
  const R = repere(0, 1.3, 0, 900, { x: 110, y: 135, l: 630, h: 355 }), l = [['alone', 1.06, 343], ['A', 0.77, 352], ['B', 0.49, 411], ['C', 0.36, 536], ['D', 0.22, 837]];
  A['22-tableau'] = titre('worst case of each damper') + Bx(R.X(0), R.Y(500), R.X(0.6) - R.X(0), R.Y(0) - R.Y(500), menthe, vert, 0) + R.axes + l.map(([n, x, F]) => Pt(...R.p(x, F), n === 'B' ? vert : rouge, 16) + T(R.X(x) + (n === 'B' ? -26 : 26), R.Y(F) + (n === 'C' ? 2 : 12), n, { c: n === 'B' ? vert : rouge, s: 38, a: n === 'B' ? 'end' : 'start' })).join('') + T(R.X(0.3), R.Y(110), 'both limits hold', { c: vert, s: 30 }) + T(740, 540, 'motion (limit 0.6 mm)', { c: bleu, s: 32, a: 'end' }) + T(60, 112, 'service force (limit 500 N)', { s: 32, a: 'start' });
}
{
  const X = (v) => 220 + v * 460, dem = (c) => Math.max(...calculer(c, balourdQuiAccelere(2), 2).map((q) => Math.abs(q.y))) / 0.6, F = (c) => forceSol(c, 3000) / 500;
  const l = [['motion', dem(4391), dem(5051), bleu, 110], ['force', F(5051), F(4391), bleu, 180], ['motion', dem(6191), dem(7251), rouge, 335], ['force', F(7251), F(6191), rouge, 405]];
  A['23-marge'] = titre('dark part: from the best to the worst case', 35) + l.map(([n, a, b, c, y]) => T(205, y + 36, n, { c, s: 32, a: 'end' }) + Bx(X(0), y, X(b) - X(0), 50, c === rouge ? peche : ciel, 'none', 0) + Bx(X(b), y, X(a) - X(b), 50, c, c, 0)).join('') + Lg(X(1), 90, X(1), 480, encre, 6) + T(X(1), 520, 'limit', { s: 32 }) + T(50, 182, 'B', { c: bleu, s: 56 }) + T(50, 408, 'C', { c: rouge, s: 56 }) + T(X(0), 272, '18% left at worst, on both', { c: bleu, s: 32, a: 'start' }) + T(X(0) + 14, 520, '7% over at worst', { c: rouge, s: 32, a: 'start' });
}
{
  const l = [['motion only', 'D'], ['service force only', 'none'], ['never above 2,000 rpm', 'B, but C passes'], ['half the unbalance', 'none needed']];
  A['24-critere'] = titre('change the question, change the answer', 36) + l.map(([q, a], i) => { const y = 105 + i * 112; return Bx(40, y, 400, 88, ciel, bleu, 12) + T(240, y + 55, q, { c: bleu, s: 32 }) + Fl(450, y + 44, 496, y + 44, gris, 6) + T(510, y + 56, a, { s: 32, a: 'start' }); }).join('') + T(400, 585, 'with both limits, as written: B', { c: vert, s: 34 });
}
{
  A['25-oublis'] = titre('what one mass on one line forgets', 36) + `<g transform="rotate(-9 210 200)">${machine(110, 130, 200, 140)}</g>` + ressort(150, 295, 380) + ressort(270, 268, 380) + sol(384, 60, 360) + T(210, 460, 'it also rocks', { c: bleu, s: 34 }) + machine(490, 130, 200, 140) + ressort(530, 274, 370) + ressort(650, 274, 370) + Ch(suite(430, 750, 60, (x) => [x, 384 + 16 * Math.cos(((x - 430) / 320) * 2 * Math.PI)]), encre, 8) + T(590, 460, 'the floor bends', { s: 34 }) + T(400, 525, 'real rubber: not exactly our friction law', { c: vert, s: 34 }) + T(400, 578, 'real machine: ask an engineering firm', { c: rouge, s: 32 });
}
A['26-reponse'] = titre('damper B, for these limits') + boite(60, 110, 200, 330, 'B', vert, menthe, 130) + T(300, 175, 'motion: 0.49 mm at worst', { c: bleu, s: 34, a: 'start' }) + T(300, 225, 'limit 0.6', { c: gris, s: 30, a: 'start' }) + T(300, 315, 'service force: 411 N at worst', { s: 34, a: 'start' }) + T(300, 365, 'limit 500', { c: gris, s: 30, a: 'start' }) + T(300, 432, 'reserve: 18% on each', { c: vert, s: 32, a: 'start' }) + T(400, 510, 'then fit it, and measure again', { c: violet, s: 36 }) + T(400, 565, 'after one turn: 19 to 24% should remain', { s: 32 });

export default A;
