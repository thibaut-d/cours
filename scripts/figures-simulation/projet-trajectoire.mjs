import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche, doubleFleche } from './outils.mjs';
import { auPlan, etat, juger, marges, BARRE, BUT, HAUT_MUR, MAX_BUT, MIN_MUR, MUR, RAYON } from '../../src/lib/simulateurs/lecons/projet-trajectoire.ts';

const reference = JSON.parse(fs.readFileSync('src/lib/simulateurs/references/projet-trajectoire.json', 'utf8'));

// Couleurs : mur en rouge, but en noir, chemin du ballon en bleu, ce qui convient en vert, doute en violet.
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, s = 34, c = encre) => T(400, 568, t, { s, c });
/** Vue de côté, même échelle dans les deux sens. */
const cote = (y = 400, x1 = 21) => repere(0, x1, 0, x1 * (300 / 700), { x: 50, y: y - 300, l: 700, h: 300 });
const terrain = (R) => Lg(30, R.Y(0), 775, R.Y(0), gris, 5) + Bx(R.X(MUR), R.Y(HAUT_MUR), 14, R.Y(0) - R.Y(HAUT_MUR), rouge, 'none', 2) + Lg(R.X(BUT), R.Y(0), R.X(BUT), R.Y(BARRE), encre, 9);
const ballon = (R, x, y, c = bleu) => Pt(R.X(x), R.Y(y), c, Math.max(9, R.X(RAYON) - R.X(0)));
const chemin = (R, angle, v0, air = {}, fin = auPlan(angle, v0, BUT, air).t) => suite(0, fin, 60, (t) => { const p = etat(angle, v0, t, air); return R.p(p.x, p.y); });
const cases = (l, y0 = 105, pas = 112, h = 92) => l.map(([a, b, c, f], i) => Bx(50, y0 + i * pas, 700, h, f, c) + T(75, y0 + i * pas + h / 2 + 12, a, { ...S, s: 34 }) + T(725, y0 + i * pas + h / 2 + 12, b, { ...E, s: 34, c })).join('');

{ // dimensions
  const R = cote(330);
  A['01-dimensions'] = titre('the free kick, seen from the side') + terrain(R) + ballon(R, 0, RAYON) + T(R.X(MUR) + 7, 245, '2.00 m*', { c: rouge }) + T(R.X(BUT) + 10, 232, '2.44 m', { ...E }) + doubleFleche(R.X(0), R.X(MUR), 375) + T((R.X(0) + R.X(MUR)) / 2, 420, '9.15 m') + doubleFleche(R.X(0), R.X(BUT), 460) + T((R.X(0) + R.X(BUT)) / 2, 505, '20 m*') + pied('* our assumptions; the rest: Laws of the Game', 32, violet);
}
{ // rayon
  const k = 520, rond = (x, y) => `<circle cx="${x}" cy="${y}" r="${RAYON * k}" fill="${ciel}" stroke="${bleu}" stroke-width="5"/>` + Pt(x, y, bleu, 8);
  A['02-rayon'] = titre('the ball has a radius: 0.11 m') + Bx(120, 330, 160, 170, peche, rouge, 4) + rond(200, 330 - RAYON * k) + T(200, 425, 'wall', { c: rouge }) + T(200, 470, '2.00 m', { c: rouge }) + T(200, 185, 'centre: 2.11 m or more', { s: 32, c: bleu }) + Bx(560, 215, 60, 60, '#e8ebf0', encre, 4) + rond(590, 275 + RAYON * k) + T(545, 256, 'bar, 2.44 m', { ...E, s: 32 }) + T(590, 440, 'centre: 2.33 m or less', { s: 32, c: bleu }) + pied('follow the centre, move the limits by one radius', 32);
}
A['03-criteres'] = titre('four conditions, written first') + cases([['at the wall', 'centre ≥ 2.11 m', rouge, peche], ['at the goal', 'centre ≤ 2.33 m', encre, '#f1f5fb'], ['no bounce', 'centre ≥ 0.11 m', bleu, ciel], ['flight time', '≤ 1.2 s*', violet, lilas]]) + pied('* our assumption, for the goalkeeper', 32, violet);
A['04-regle'] = titre('decide before you calculate') + cases([['calculation error', '1 cm at most', bleu, ciel], ['the kicker’s angle', '1°*', violet, lilas], ['the kicker’s speed', '0.5 m/s*', violet, lilas], ['which shot to pick', 'the largest margin', vert, menthe]]) + pied('* standard uncertainties, assumed', 32, violet);
{ // forces
  const l = [['weight', 4.22, '4.22 N', encre, '#e8ebf0'], ['drag', 3.56, '3.56 N', rouge, peche], ['buoyancy', 0.066, '0.07 N', bleu, ciel], ['side force', 0, '0 if no spin', violet, lilas]];
  A['05-forces'] = titre('forces at the start, 25 m/s') + l.map(([n, v, t, c, f], i) => T(245, 163 + i * 105, n, { ...E, c }) + (v ? Bx(265, 120 + i * 105, Math.max(6, v * 82), 64, f, c, v < 1 ? 1 : 6) : '') + T(v > 1 ? 285 : 290, 163 + i * 105, t, { ...S, c })).join('') + Lg(265, 105, 265, 515, gris, 4) + pied('keep the two big ones, write down the others', 34);
}
{ // équation
  const R = repere(0, 21, 0, 9, { x: 60, y: 100, l: 680, h: 291.4 }), t = 0.45, p = etat(20, 25, t), [a, b] = R.p(p.x, p.y), [c, d] = ((q) => [q.x - p.x, q.y - p.y])(etat(20, 25, t + 0.01)), n = Math.hypot(c, d);
  A['06-equation'] = titre('two forces, one start') + Lg(40, R.Y(0), 765, R.Y(0), gris, 5) + Ch(chemin(R, 20, 25), bleu) + Fl(a, b, a - (120 * c) / n, b + (120 * d) / n, rouge) + Fl(a, b, a, b + 72, encre) + Pt(a, b, bleu, 14) + T(a - 105, b + 5, 'air', { ...E, c: rouge }) + T(a + 20, b + 62, 'gravity', S) + T(60, 450, 'start: x = 0, y = 0.11 m', { ...S, s: 34 }) + T(60, 500, '25 m/s at 20°', { ...S, s: 34 }) + pied('drag points against the motion', 34, rouge);
}
{ // sans air
  const R = cote(440);
  A['07-sans-air'] = titre('first estimate: no air') + terrain(R) + Ch(chemin(R, 20, 25, { cd: 0 }), gris, 6, '14 12') + Lg(R.X(BUT), R.Y(3.834), R.X(BUT) , R.Y(BARRE) - 6, violet, 5, '8 10') + ballon(R, BUT, 3.834, gris) + T(R.X(BUT) - 5, R.Y(3.834) - 28, '3.83 m', { c: gris, ...E }) + T(R.X(BUT) - 25, R.Y(0.9), 'allowed: 2.33 m', { ...E, s: 32 }) + T(400, 150, '25 m/s at 20°', { c: bleu }) + pied('a formula gives it: far too high');
}
{ // domaine du coefficient
  const X = (v) => 90 + ((v - 5) / 25) * 640, Y = (c) => 480 - c * 620;
  A['08-coefficient'] = titre('one assumed number: C_d = 0.25').replace('C_d', 'C<tspan font-size="28" dy="8">d</tspan><tspan dy="-8"> </tspan>') + Bx(X(22.5), Y(0.18), X(29) - X(22.5), Y(0.12) - Y(0.18), menthe, vert, 4) + Bx(X(5), Y(0.47), X(10) - X(5), Y(0.44) - Y(0.47), peche, rouge, 4) + Lg(X(5), Y(0.25), X(30), Y(0.25), bleu, 7) + Lg(90, 480, 740, 480, gris, 4) + Lg(90, 130, 90, 480, gris, 4) + T(X(29.5), Y(0.12) + 40, 'measured, fast: 0.12 to 0.18', { ...E, c: vert, s: 32 }) + Ch([[X(10), Y(0.44)], [X(22.5), Y(0.15)]], violet, 5, '10 12') + T(X(17), Y(0.33), 'somewhere here, a drop', { ...S, c: violet, s: 32 }) + T(X(5) + 15, Y(0.47) - 16, 'measured, slow: 0.44 to 0.47', { ...S, c: rouge, s: 32 }) + T(X(5) + 15, Y(0.25) - 16, 'ours', { ...S, c: bleu }) + [10, 20, 30].map((v) => T(X(v), 517, String(v), { s: 30 })).join('') + pied('speed (m/s); so we will try 0.15 to 0.5', 34);
}
{ // vol pas à pas
  const R = cote(440), l = suite(0, 1, 10, (t) => etat(20, 25, t));
  A['09-vol'] = titre('one point every 0.1 s') + terrain(R) + Ch(l.map((p) => R.p(p.x, p.y)), clair, 5) + l.map((p) => Pt(...R.p(p.x, p.y), bleu, 9)).join('') + T(R.X(17.6), R.Y(3.3) - 45, '0.9 s', { c: bleu, s: 32 }) + T(R.X(20.7), R.Y(3.3) - 45, '1.0 s', { c: bleu, s: 32 }) + T(300, 170, '25 m/s at 20°', { c: bleu }) + pied('no point falls exactly on the goal line');
}
{ // lecture entre deux points
  const R = repere(18.3, 20.7, 2.98, 3.25, { x: 90, y: 110, l: 640, h: 350 }), a = etat(20, 25, 0.9), b = etat(20, 25, 1);
  A['10-plan'] = titre('read the height at 20 m') + Lg(R.X(20), 105, R.X(20), 465, encre, 5, '12 10') + Lg(...R.p(a.x, a.y), ...R.p(b.x, b.y), rouge, 6, '14 12') + Ch(suite(0.9, 1, 40, (t) => { const p = etat(20, 25, t); return R.p(p.x, p.y); }), bleu, 7) + Pt(...R.p(a.x, a.y), encre, 14) + Pt(...R.p(b.x, b.y), encre, 14) + T(R.X(a.x) + 25, R.Y(a.y) - 18, '0.9 s', S) + T(R.X(b.x) + 22, R.Y(b.y) - 22, '1.0 s') + T(R.X(20) + 15, 135, 'goal line', { ...S, s: 32 }) + T(R.X(19.05), 400, 'shorter step: 3.0827 m', { c: bleu, s: 32 }) + T(R.X(19.05), 445, 'straight line: 3.0746 m', { c: rouge, s: 32 }) + T(400, 515, 'gap: 8 mm', { s: 40 }) + pied('heights are stretched here', 32, gris);
}
{ // ordre
  A['11-ordre'] = titre('halve the step, watch the gap') + ['0.20 s', '0.10 s', '0.05 s'].map((h, i) => T(60, 160 + i * 110, h, { ...S, s: 36 }) + T(230, 160 + i * 110, ['3.08267289 m', '3.08269027 m', '3.08269133 m'][i], { ...S, s: 38, c: bleu })).join('') + ['17.4 µm', '1.1 µm'].map((e, i) => Ch([[505, 148 + i * 110], [530, 148 + i * 110], [530, 252 + i * 110 - 12], [505, 252 + i * 110 - 12]], gris, 4) + T(555, 210 + i * 110, e, { ...S, s: 38, c: rouge })).join('') + boite(130, 455, 540, 92, '17.4 / 1.1 ≈ 16: order 4', vert, menthe, 38);
}
A['12-second-avis'] = titre('two programs, one answer') + Bx(50, 110, 335, 270, ciel, bleu) + Bx(415, 110, 335, 270, lilas, violet) + T(217, 165, 'our RK4', { c: bleu, s: 38 }) + T(582, 165, 'solve_ivp', { c: violet, s: 38 }) + T(217, 225, 'last step shortened', { s: 30 }) + T(582, 225, 'event at 20 m', { s: 30 }) + T(217, 320, '3.0827 m', { c: bleu, s: 50 }) + T(582, 320, '3.0827 m', { c: violet, s: 50 }) + T(400, 460, 'at 20 m, for 25 m/s at 20°', { s: 34 }) + pied('they could still share a wrong equation', 34, rouge);
{ // fautes
  const X = [420, 550, 680], l = [['start at y = 0', 1, 0, 1], ['drag, axis by axis', 0, 0, 1], ['wrong C, twice', 0, 0, 0]];
  A['13-fautes'] = titre('which check sees which fault?') + ['no air', 'step', 'second'].map((t, i) => T(X[i], 140, t, { s: 32 })).join('') + l.map(([n, ...v], i) => Bx(40, 175 + i * 110, 720, 90, i % 2 ? '#fff' : '#f1f5fb', clair) + T(60, 231 + i * 110, n, { ...S, s: 32 }) + v.map((q, j) => (q ? coche(X[j], 220 + i * 110) : croix(X[j], 220 + i * 110, 13))).join('')).join('') + pied('tick: seen; cross: missed');
}
{ // essais
  const R = cote(420);
  A['14-essais'] = titre('change one thing') + terrain(R) + Ch(chemin(R, 20, 25), bleu, 6) + ballon(R, BUT, juger(20, 25).but.y) + T(R.X(BUT) - 5, R.Y(3.08) - 30, 'over the bar', { ...E, c: bleu }) + ['lower?', 'slower?', 'headwind?'].map((t, i) => boite(45 + i * 245, 460, 220, 70, t, violet, lilas, 34)).join('') + T(400, 582, 'which one sends it in?', { s: 34 });
}
{ // deux hauteurs selon l’angle
  const R = repere(14, 21, 1, 3.6, { x: 100, y: 100, l: 630, h: 390 }), c = (X) => suite(14, 21, 40, (a) => R.p(a, auPlan(a, 25, X).y)), [a, b] = [16.91, 17.76];
  A['15-fenetre'] = titre('at 25 m/s, a very narrow window') + Bx(R.X(a), 100, R.X(b) - R.X(a), 390, menthe, 'none', 0) + R.axes + Lg(100, R.Y(2.11), 730, R.Y(2.11), rouge, 4, '12 10') + Lg(100, R.Y(2.33), 730, R.Y(2.33), encre, 4, '12 10') + Ch(c(MUR), rouge) + Ch(c(BUT), bleu) + T(88, R.Y(2.11) + 22, '2.11', { ...E, s: 28, c: rouge }) + T(88, R.Y(2.33) - 2, '2.33', { ...E, s: 28 }) + T(R.X(20.9), R.Y(3.42), 'goal', { ...E, c: bleu, s: 32 }) + T(R.X(20.95), R.Y(2.33) - 12, 'wall', { ...E, c: rouge, s: 32 }) + T(R.X((a + b) / 2), 460, '0.85°', { c: vert }) + [16, 18, 20].map((v) => T(R.X(v), 527, `${v}°`, { s: 30 })).join('') + pied('angle; height of the centre at each place (m)', 30);
}
const F = [[20, 19.62, 25.49], [21, 18.91, 23.32], [22, 18.3, 21.55], [23, 17.77, 20.08], [24, 17.31, 18.83], [25, 16.91, 17.76], [26, 16.56, 16.83]];
{ // fenêtres
  const R = repere(16, 26, 0, 1, { x: 190, y: 100, l: 300, h: 400 });
  A['16-bornes'] = titre('the slower the ball, the wider the window', 37) + F.filter(([v]) => [21, 22, 24, 26].includes(v)).map(([v, a, b], i) => T(170, 158 + i * 92, `${v} m/s`, { ...E }) + Bx(R.X(a), 118 + i * 92, Math.max(8, R.X(b) - R.X(a)), 56, menthe, vert, 4) + T(515, 158 + i * 92, `${a.toFixed(1)}° to ${b.toFixed(1)}°`, { ...S, c: vert })).join('') + Lg(190, 100, 190, 465, gris, 4) + pied('27 m/s: no angle works', 38, rouge).replace('y="568"', 'y="530"');
}
/** Bord d’une condition : angle où `f(angle, v)` change de signe. */
const bord = (f, v, a = 10, b = 40) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m, v) < 0) a = m; else b = m; } return (a + b) / 2; };
const fMur = (a, v) => auPlan(a, v, MUR).y - MIN_MUR, fBut = (a, v) => auPlan(a, v, BUT).y - MAX_BUT, fT = (a, v) => auPlan(a, v, BUT).t - 1.2;
const V0 = 20.27, V1 = 26.53;
const zone = (R) => {
  const bas = suite(V0, V1, 60, (v) => R.p(v, bord(fMur, v))), haut = suite(V0, V1, 60, (v) => R.p(v, Math.max(bord(fMur, v), Math.min(bord(fBut, v), bord(fT, v, 5, 45)))));
  return `<path d="M${[...bas, ...haut.reverse()].map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')}Z" fill="${menthe}"/>`;
};
const plan = () => repere(19, 27, 15, 26, { x: 105, y: 95, l: 630, h: 390 });
const axesZone = (R) => R.axes + [20, 24].map((v) => T(R.X(v), 522, String(v), { s: 30 })).join('') + [16, 24].map((v) => T(94, R.Y(v) + 10, `${v}°`, { ...E, s: 30 })).join('');
const courbe = (R, f, a, b, c) => Ch(suite(a, b, 50, (v) => R.p(v, bord(f, v, 5, 45))), c, 6);
{
  const R = plan();
  A['17-zone'] = titre('every shot that works') + zone(R) + axesZone(R) + courbe(R, fMur, 19, 27, rouge) + courbe(R, fBut, 20.92, 26.53, encre) + courbe(R, fT, V0, 20.92, violet) + T(R.X(19.15), R.Y(17.3), 'hits the wall', { ...S, c: rouge }) + T(R.X(26.8), R.Y(22.5), 'over the bar', { ...E }) + T(R.X(19.1), R.Y(24.3), 'too slow', { ...S, c: violet, s: 32 }) + T(R.X(21.95), R.Y(19.5), 'works', { c: vert }) + pied('speed (m/s) and angle, no wind, drag 0.25', 32);
}
{ // cloche
  const R = repere(0, 21, 0, 21 * (430 / 700), { x: 50, y: 80, l: 700, h: 430 }), haut = Math.max(...suite(0, 3.4, 60, (t) => etat(70, 21.5, t).y));
  const Q = repere(0, 24, 0, 16.5, { x: 70, y: 90, l: 611, h: 420 });
  A['18-cloche'] = titre('another answer: the high lob') + terrain(Q) + Ch(chemin(Q, 70, 21.5), violet, 6) + Ch(chemin(Q, 20.5, 21.5), bleu, 6) + T(Q.X(4), Q.Y(14.2), '70°', { ...E, c: violet, s: 38 }) + T(Q.X(10.5), Q.Y(haut) + 200, '3.5 s in the air', { c: violet }) + T(Q.X(11), Q.Y(3.4), '20.5°: 1.1 s', { c: bleu, s: 32 }) + pied('21.5 m/s both times; the lob is too slow');
}
{ // sensibilités
  A['19-tireur'] = titre('a small change in the kick') + T(250, 150, '1° more', { c: violet, s: 38 }) + T(560, 150, '0.5 m/s more', { c: violet, s: 38 }) + [['wall', 0.167, 0.051, 'm'], ['goal', 0.317, 0.271, 'm']].map(([n, a, b], i) => T(60, 255 + i * 145, n, { ...S, s: 36 }) + Bx(170, 220 + i * 145, a * 500, 56, lilas, violet, 4) + T(170 + a * 500 + 12, 260 + i * 145, `+${(a * 100).toFixed(0)} cm`, { ...S }) + Bx(480, 220 + i * 145, b * 500, 56, lilas, violet, 4) + T(480 + b * 500 + 12, 260 + i * 145, `+${(b * 100).toFixed(0)} cm`, { ...S })).join('') + T(400, 535, 'together: √(32² + 27²) = 42 cm at the goal', { s: 34 });
}
{ // marge
  const l = [['wall', 1.81, '32 / 17.5', rouge, peche], ['bar', 1.44, '60 / 41.7', encre, '#e8ebf0'], ['time', 2.12, '0.059 / 0.028', violet, lilas]];
  A['20-marge'] = titre('room left, divided by the spread') + l.map(([n, v, t, c, f], i) => T(140, 175 + i * 120, n, { ...E, c }) + Bx(165, 130 + i * 120, v * 200, 70, f, c, 6) + T(165 + v * 200 + 16, 177 + i * 120, v.toFixed(2), { ...S, s: 42, c })).join('') + Lg(165, 105, 165, 465, gris, 4) + T(400, 515, 'the smallest one decides: 1.44', { s: 38 }) + pied('21.5 m/s at 20.5°', 32, bleu);
}
{ // choix
  const vs = [20.5, 21, 21.5, 22, 22.5], as = [21.5, 21, 20.5, 20, 19.5], [x0, y0, l, h] = [175, 145, 115, 70];
  // Au plus dix textes : seule la meilleure case de chaque ligne porte son nombre.
  A['21-choix'] = titre('smallest margin of each shot') + as.map((a, i) => vs.map((v, j) => { const m = marges(a, v).min, best = a === 20.5 && v === 21.5; return Bx(x0 + j * l, y0 + i * h, l - 6, h - 6, m <= 0 ? '#f1f5fb' : `rgba(0,107,97,${(0.08 + (0.5 * Math.max(0, m)) / 1.44).toFixed(2)})`, best ? encre : 'none', 8) + (best ? T(x0 + j * l + 55, y0 + i * h + 46, m.toFixed(2)) : ''); }).join('')).join('') + [0, 2, 4].map((i) => T(160, y0 + i * h + 45, `${as[i].toFixed(1)}°`, { ...E, s: 32 })).join('') + [0, 2, 4].map((j) => T(x0 + j * l + 55, 535, vs[j].toFixed(1), { s: 32 })).join('') + T(400, 120, 'darker: more room', { c: vert, s: 32 }) + pied('speed (m/s) and angle', 32).replace('y="568"', 'y="580"');
}
{ // tirages : les 220 premiers du programme 05-marge.py
  const nuage = (x0, a, v) => { const R = repere(-3.9, 3.9, -3.9, 3.9, { x: x0, y: 120, l: 320, h: 320 }); return Bx(x0, 120, 320, 320, '#fff', clair, 6) + reference.tirages.map(([q, p]) => { const ok = juger(a + q, v + 0.5 * p).issue === 'passe'; return (ok ? Pt(R.X(p), R.Y(q), vert, 5) : croix(R.X(p), R.Y(q), 4, rouge).replaceAll('stroke-width="8"', 'stroke-width="3"')); }).join(''); };
  A['22-tirages'] = titre('same kicker, two choices') + T(400, 102, 'across: speed; up: angle', { s: 30 }) + nuage(60, 20.5, 21.5) + nuage(420, 17.35, 25) + T(220, 485, '21.5 m/s, 20.5°', { s: 32, c: bleu }) + T(580, 485, '25 m/s, 17.35°', { s: 32, c: bleu }) + T(220, 532, '87% work', { s: 40, c: vert }) + T(580, 532, '31% work', { s: 40, c: rouge }) + pied('dot: works; cross: fails; 220 of 100,000 shown', 30).replace('y="568"', 'y="580"');
}
{ // traînée
  const R = cote(420), l = [[0.15, vert], [0.25, bleu], [0.5, rouge]];
  A['23-trainee'] = titre('same kick, another drag') + terrain(R) + l.map(([cd, c]) => Ch(chemin(R, 20.5, 21.5, { cd }), c, 5)).join('') + T(60, 160, '0.15: enters at 2.17 m', { ...S, c: vert, s: 32 }) + T(60, 205, '0.25: enters at 1.73 m', { ...S, c: bleu, s: 32 }) + T(60, 250, '0.50: at 0.38 m, too slow', { ...S, c: rouge, s: 32 }) + T(400, 480, 'from 0.12 to 0.33: all conditions met', { s: 32 }) + pied('drag coefficients; 21.5 m/s at 20.5°, no wind', 32);
}
{ // vent
  const R = cote(420);
  A['24-vent'] = titre('same kick, with wind') + terrain(R) + [[4, vert], [0, bleu], [-4, rouge]].map(([vent, c]) => Ch(chemin(R, 20.5, 21.5, { vent }), c, 5)).join('') + T(60, 160, 'tailwind 4 m/s: 2.04 m', { ...S, c: vert, s: 32 }) + T(60, 205, 'no wind: 1.73 m', { ...S, c: bleu, s: 32 }) + T(60, 250, 'headwind 4 m/s: 1.25 m, 1.23 s', { ...S, c: rouge, s: 32 }) + T(400, 480, 'the headwind makes it too slow', { s: 34, c: rouge }) + pied('height at the goal, 21.5 m/s at 20.5°', 32);
}
{ // effet, vu de dessus
  const R = repere(0, 21, -4.6, 5.6, { x: 60, y: 95, l: 680, h: 330.3 }), c = (effet, k) => Ch(suite(0, auPlan(20.5, 21.5, BUT, { effet }).t, 50, (t) => { const p = etat(20.5, 21.5, t, { effet }); return R.p(p.x, p.z); }), k, 6);
  A['25-effet'] = titre('seen from above: with side spin') + Lg(R.X(BUT), R.Y(-3.66), R.X(BUT), R.Y(3.66), encre, 9) + Bx(R.X(MUR), R.Y(0.9), 14, R.Y(-0.9) - R.Y(0.9), rouge, 'none', 2) + c(0, bleu) + c(0.1, violet) + c(0.3, rouge) + Pt(...R.p(0, 0), bleu, 11) + T(R.X(13.5), R.Y(-0.9), 'no spin', { c: bleu, s: 32 }) + T(R.X(10.2), R.Y(3.9), 'strong: 3.5 m aside', { c: rouge, s: 32 }) + T(R.X(19.5), R.Y(1.35), '1.1 m', { ...E, c: violet, s: 32 }) + T(R.X(BUT) - 14, R.Y(-3.5), 'goal: 7.32 m', { ...E, s: 32 }) + T(400, 495, 'half the goal is 3.66 m', { s: 36 }) + pied('21.5 m/s at 20.5°, aimed at the middle', 32);
}
A['26-manques'] = titre('what this study has not shown') + cases([['a wall that jumps', '2.2 m: margin 0.67', rouge, peche], ['a goalkeeper', 'only a time limit', violet, lilas], ['left and right', 'aimed at the middle', encre, '#f1f5fb'], ['a measured kick', 'none: not validated', rouge, peche]]) + pied('each line is a possible next step');
{ // réponse
  const R = plan(), [x, y] = R.p(21.5, 20.5), [a, b] = [0.5 * (R.X(1) - R.X(0)), R.Y(0) - R.Y(1)];
  A['27-reponse'] = titre('the answer: a zone, a choice, a margin', 38) + zone(R) + axesZone(R) + `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${a.toFixed(1)}" ry="${b.toFixed(1)}" fill="none" stroke="${violet}" stroke-width="5"/>` + Pt(x, y, bleu, 11) + Fl(R.X(23.35), R.Y(23.3), x + 14, y - 12, bleu, 5) + T(R.X(23.4), R.Y(23.6), '21.5 m/s at 20.5°', { ...S, c: bleu, s: 32 }) + T(R.X(26.9), R.Y(21.6), '87% in our model', { ...E, c: vert, s: 32 }) + pied('speed (m/s) and angle; ring: the kicker’s spread', 32);
}
A['28-conditions'] = titre('the answer holds only if…') + cases([['flight', '1.2 s at most*', violet, lilas], ['wall', '2.00 m, no jump*', rouge, peche], ['air', 'no wind, no spin*', bleu, ciel], ['drag 0.25*', '87%; if 0.17: 71%', encre, '#f1f5fb']]) + pied('* our assumptions; no real kick measured yet', 32, violet);
export default A;
