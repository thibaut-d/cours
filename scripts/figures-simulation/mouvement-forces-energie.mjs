import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { acceleration, cinetique, MASSE, potentielle, trainee, vitesse, vitesseChute, vitesseLimite, vol } from '../../src/lib/simulateurs/lecons/mouvement-forces-energie.ts';

// Couleurs : trajectoire en bleu, vitesse en vert, accélération en violet, traînée et frottement en rouge, poids en bleu nuit.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const poly = (pts, f, b = 'none', e = 3) => `<path d="M${pts.map((q) => q.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const rond = (x, y, k, f = '#fff', b = encre, e = 5) => `<circle cx="${x}" cy="${y}" r="${k}" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;
const vide = vol(0), air = vol(0.25), freine = vol(0.5);
const a = (etats, t) => etats.reduce((p, q) => (Math.abs(q.t - t) < Math.abs(p.t - t) ? q : p));
/** Plan du vol, à échelles égales : k pixels par mètre, départ en (x0, y0). */
const plan = (x0, y0, k) => {
  const p = (e) => [x0 + k * e.x, y0 - k * e.y];
  return { p, sol: Lg(x0 - 20, y0, 780, y0, gris, 4), trace: (etats, c = bleu, e = 7, d = '') => Ch(etats.filter((_, i) => i % 6 === 0 || i === etats.length - 1).map(p), c, e, d) };
};
const fleche = ([x, y], [u, v], k, c, e = 7) => Fl(x, y, x + k * u, y - k * v, c, e);

{
  const P = plan(80, 430, 16), e = a(air, 1), [x, y] = P.p(e);
  A['01-position'] = titre('where is the ball at t = 1 s?') + P.sol + P.trace(air, bleu, 5, '4 14') + Lg(x, y, x, 430, gris, 4, tirets) + Lg(x, y, 80, y, gris, 4, tirets) + Fl(80, 430, x, y, bleu, 9) + Pt(x, y, encre, 14) + Lg(80, 440, 80, 230, gris, 4) +
    T(x + 5, 485, 'x = 16.7 m', { c: bleu, s: 40 }) + T(96, y - 26, 'y = 9.5 m', { ...S, c: bleu, s: 40 }) + T(x + 30, y - 28, '(16.7, 9.5)', { ...S, s: 40 }) + T(80, 485, 'start') + T(640, 300, 'its path', { ...S, c: bleu, s: 34 });
}
{
  const P = plan(60, 460, 15.5);
  A['02-vitesse'] = titre('velocity follows the path') + P.sol + P.trace(air, bleu, 5, '4 14') + [0, 1, 2, 2.87].map((t) => { const e = a(air, t); return fleche(P.p(e), [e.vx, e.vy], 7, vert, 9) + Pt(...P.p(e), encre, 12); }).join('') +
    T(40, 300, '25 m/s', { ...S, c: vert, s: 38 }) + T(440, 250, '15.3 m/s', { ...S, c: vert, s: 38 }) + T(630, 360, '13.7', { ...S, c: vert, s: 36 }) + T(560, 548, '16.5 m/s', { ...G, c: vert, s: 38 }) + T(290, 380, 't = 1 s', { s: 36 });
}
{
  const [e, f] = [a(air, 1), a(air, 1.5)], k = 40, o = [70, 330];
  const bout = (q) => [o[0] + k * q.vx, o[1] - k * q.vy];
  const [b1, b2] = [bout(e), bout(f)];
  A['03-acceleration'] = titre('acceleration: how velocity changes') + Fl(...o, ...b1, vert, 9) + Fl(...o, ...b2, vert, 9) + Fl(...b1, ...b2, violet, 10) + Pt(...o, encre, 13) + T(300, 210, 'velocity at 1 s', { c: vert, s: 38 }) + T(290, 440, 'velocity at 1.5 s', { c: vert, s: 38 }) + T(640, 345, 'change', { ...S, c: violet, s: 36 }) +
    T(400, 520, 'change ÷ 0.5 s = (−2.7, −10.0) m/s²', { c: violet, s: 40 });
}
{
  const [cx, cy, R] = [330, 340, 190];
  const q = (u) => [cx + R * Math.cos(u), cy - R * Math.sin(u)];
  const un = (u) => { const [x, y] = q(u); return Fl(x, y, x - 130 * Math.sin(u), y - 130 * Math.cos(u), vert, 9) + Fl(x, y, x - 95 * Math.cos(u), y + 95 * Math.sin(u), violet, 9) + Pt(x, y, encre, 14); };
  A['04-virage'] = titre('steady speed, yet it accelerates') + rond(cx, cy, R, 'none', clair, 8) + un(0.15) + un(Math.PI * 0.62) + un(Math.PI * 1.25) + Pt(cx, cy, gris, 8) + T(560, 210, '10 m/s', { ...S, c: vert, s: 42 }) + T(560, 350, '5 m/s²', { ...S, c: violet, s: 42 }) + T(560, 400, 'to the centre', { ...S, c: violet, s: 32 }) + T(590, 520, 'radius 20 m', { s: 38 });
}
{
  const P = plan(70, 420, 10.5);
  A['05-parabole'] = titre('same acceleration everywhere: a parabola', 37) + P.sol + P.trace(vide) + [0.2, 0.9, 1.638, 2.38, 3.0].map((t) => { const e = a(vide, t); return fleche(P.p(e), [0, -9.81], 8, violet, 8) + Pt(...P.p(e), encre, 11); }).join('') + T(400, 240, '9.81 m/s² down', { c: violet, s: 42 }) + T(70, 510, '0') + T(729, 510, '62.7 m', { ...G, a: 'middle', c: bleu, s: 38 });
}
{
  const bus = (x, y) => Bx(x, y, 330, 120, ciel, bleu, 18) + rond(x + 70, y + 125, 22, '#fff', encre) + rond(x + 260, y + 125, 22, '#fff', encre);
  A['06-galileen'] = titre('the bus brakes, the ball does not', 40) + bus(60, 130) + Pt(200, 232, rouge, 17) + Fl(222, 232, 330, 232, vert, 7) + T(420, 205, 'both at 10 m/s', { ...S, c: vert, s: 42 }) + bus(336, 350) + Pt(545, 452, rouge, 17) + Lg(200, 260, 200, 545, gris, 3, tirets) + Lg(545, 480, 545, 545, gris, 3, tirets) + Fl(210, 535, 535, 535, rouge, 6) +
    T(370, 580, 'the ball still goes 10 m/s', { c: rouge, s: 36 }) + T(30, 425, '1 s later', { ...S, s: 36 });
}
{
  const l = (y, k, m, F, ac, L) => rond(130, y, k, ciel, bleu) + T(130, y + 12, m, { s: 30 }) + Fl(130 + k + 8, y, 440, y, rouge, 11) + T(305, y - 26, F, { c: rouge, s: 38 }) + Fl(490, y, 490 + L, y, violet, 11) + T(490, y - 26, ac, { ...S, c: violet, s: 38 });
  A['07-deuxieme-loi'] = titre('same force, twice the mass') + T(285, 130, 'force', { c: rouge, s: 38 }) + T(600, 130, 'acceleration', { c: violet, s: 38 }) + l(245, 62, '0.43 kg', '1,075 N', '2,500 m/s²', 270) + l(420, 78, '0.86 kg', '1,075 N', '1,250 m/s²', 135) + T(400, 560, 'force = mass × acceleration', { s: 44 });
}
A['08-troisieme-loi'] = titre('two forces, two different bodies') + boite(215, 210, 180, 150, 'foot', encre, '#f1f5fb', 44) + rond(475, 285, 78, ciel, bleu, 6) + T(475, 298, 'ball', { c: bleu, s: 42 }) + Fl(560, 285, 760, 285, rouge, 13) + Fl(208, 285, 40, 285, rouge, 13) + T(665, 245, '1,075 N', { c: rouge, s: 40 }) + T(115, 245, '1,075 N', { c: rouge, s: 40 }) + T(665, 345, 'on the ball', { s: 32 }) + T(104, 345, 'on the foot', { s: 32 }) + T(400, 500, 'same size, opposite directions', { s: 42 });
{
  const l = (y, x2, t, f, k) => rond(110, y, 48, ciel, bleu) + T(110, y + 13, 'M', { c: bleu, s: 40 }) + rond(x2, y, 26, menthe, vert) + T(x2, y - 42, 'm', { c: vert, s: 38 }) + Fl(x2 - 30, y, x2 - 30 - k, y, rouge, 10) + Lg(110, y + 75, x2, y + 75, gris, 4) + Lg(110, y + 60, 110, y + 90, gris, 4) + Lg(x2, y + 60, x2, y + 90, gris, 4) + T((110 + x2) / 2, y + 118, t, { s: 36 }) + T(x2 + 45, y + 13, f, { ...S, c: rouge, s: 38 });
  A['09-gravitation'] = titre('twice as far, four times weaker') + l(200, 370, 'distance d', 'force F', 160) + l(430, 630, 'distance 2d', 'F ÷ 4', 40);
}
{
  const l = (x, n, f, k, c) => T(x, 130, n, { s: 44 }) + rond(x, 215, 45, ciel, bleu) + T(x + 65, 200, '0.43 kg', { ...S, c: bleu, s: 36 }) + Fl(x, 262, x, 262 + k, c, 12) + T(x + 30, 262 + Math.max(k / 2, 42) + 10, f, { ...S, s: 44 });
  A['10-poids'] = titre('same mass, another weight') + l(190, 'Earth', '4.2 N', 210, encre) + l(560, 'Moon', '0.7 N', 0.6966 * 210 / 4.2183, encre) + T(190, 540, 'g = 9.81 m/s²', { c: violet, s: 38 }) + T(560, 540, 'g = 1.62 m/s²', { c: violet, s: 38 });
}
A['11-equation'] = titre('from the forces to the motion') + [['1', 'choose: the ball, seen from the ground', ciel, bleu], ['2', 'list the forces: weight only', peche, rouge], ['3', 'write F = m · a: (0, −m·g) = m · a', lilas, violet], ['4', 'divide by m: a = (0, −9.81) m/s²', lilas, violet]].map(([n, t, f, c], i) => Bx(40, 105 + i * 115, 720, 88, f, c) + T(85, 162 + i * 115, n, { c, s: 42 }) + T(130, 161 + i * 115, t, { ...S, s: 34 })).join('');
{
  A['12-frottement-statique'] = titre('push 60 N: it does not move') + Lg(40, 380, 760, 380, gris, 6) + Bx(290, 230, 220, 150, peche, rouge, 6) + T(400, 320, '20 kg', { s: 46 }) + Fl(90, 290, 282, 290, bleu, 13) + T(180, 250, 'push 60 N', { c: bleu, s: 38 }) + Fl(710, 350, 518, 350, rouge, 13) + T(640, 310, 'friction 60 N', { c: rouge, s: 38 }) +
    Bx(120, 440, 560, 46, '#fff', gris, 8) + Bx(120, 440, 560 * 60 / 98.1, 46, peche, rouge, 8) + T(120 + 280 * 60 / 98.1, 475, '60 N', { c: rouge, s: 32 }) + T(680, 545, 'limit 98 N', { ...G, s: 40 });
}
{
  const R = repere(0, 160, 0, 120, { x: 130, y: 110, l: 600, h: 370 });
  A['13-frottement-cinetique'] = titre('it gives way, then resists less') + R.axes + Lg(...R.p(0, 0), ...R.p(98.1, 98.1), rouge, 9) + Lg(...R.p(98.1, 98.1), ...R.p(98.1, 58.9), rouge, 5, tirets) + Lg(...R.p(98.1, 58.9), ...R.p(158, 58.9), rouge, 9) + Pt(...R.p(98.1, 98.1), encre, 13) + T(118, R.Y(98.1) + 12, '98 N', { ...G, c: rouge, s: 36 }) + T(118, R.Y(58.9) + 12, '59 N', { ...G, c: rouge, s: 36 }) + Lg(...R.p(0, 58.9), ...R.p(52, 58.9), clair, 4, tirets) + Lg(...R.p(0, 98.1), ...R.p(94, 98.1), clair, 4, tirets) +
    T(R.X(76), R.Y(26), 'still', { s: 42 }) + T(R.X(130), R.Y(26), 'sliding', { s: 42 }) + T(R.X(98.1), 530, 'push 98 N', { c: bleu, s: 38 }) + T(R.X(5), 142, 'friction', { ...S, c: rouge, s: 36 });
}
{
  const R = repere(0, 30, 0, 5.4, { x: 130, y: 110, l: 610, h: 380 }), P = MASSE * 9.81;
  A['14-trainee'] = titre('speed × 2, drag × 4') + R.axes + Lg(...R.p(0, P), ...R.p(30, P), encre, 5, tirets) + Ch(suite(0, 30, 80, (v) => R.p(v, trainee(v, 0.25))), rouge, 9) + [12.5, 25].map((v) => Lg(...R.p(v, 0), ...R.p(v, trainee(v, 0.25)), clair, 4, tirets) + Pt(...R.p(v, trainee(v, 0.25)), rouge, 14)).join('') + T(R.X(12.5) - 14, R.Y(0.89) - 24, '0.89 N', { ...G, c: rouge, s: 42 }) + T(R.X(25) + 22, R.Y(3.3), '3.56 N', { ...S, a: 'start', c: rouge, s: 38 }) +
    T(R.X(1), R.Y(P) - 18, 'weight 4.22 N', { ...S, s: 38 }) + T(R.X(12.5), 540, '12.5 m/s', { c: vert, s: 38 }) + T(R.X(25), 540, '25 m/s', { c: vert, s: 38 }) + T(118, 505, '0', G);
}
{
  const e = vide[0], k = 17, o = [250, 440], b = [o[0] + k * e.vx, o[1] - k * e.vy], w = [b[0] - 5 * k, b[1]], n = Math.hypot(e.vx - 5, e.vy);
  A['15-vent'] = titre('drag opposes the speed through the air', 38) + Fl(...o, ...b, vert, 9) + Fl(...b, ...w, bleu, 9) + Fl(...o, ...w, encre, 9) + Fl(...o, o[0] - ((e.vx - 5) / n) * 130, o[1] + (e.vy / n) * 130, rouge, 11) + Pt(...o, encre, 16) + T(455, 335, 'over the ground, 25 m/s', { ...S, c: vert, s: 28 }) + T(535, 140, 'minus the wind, 5 m/s', { c: bleu, s: 34 }) + T(330, 250, 'through the air', { ...G, s: 36 }) + T(330, 295, '21.4 m/s', { ...G, s: 40 }) + T(225, 545, 'drag', { ...S, c: rouge, s: 42 }) + Fl(480, 500, 620, 500, bleu, 7) + T(640, 512, 'wind', { ...S, c: bleu, s: 38 });
}
{
  const P = plan(80, 430, 10.5);
  A['16-pas-une-parabole'] = titre('the acceleration changes: no parabola', 38) + P.sol + P.trace(vide, gris, 5, tirets) + P.trace(air) + [0, 1.3624, 2.87].map((t) => { const e = a(air, t); return fleche(P.p(e), acceleration(e.vx, e.vy, 0.25), 8, violet, 9) + Pt(...P.p(e), encre, 12); }).join('') + T(75, 580, '16.4 m/s²', { ...S, a: 'start', c: violet, s: 38 }) + T(326, 396, '10.1', { ...S, c: violet, s: 38 }) + T(500, 515, '7.4', { ...S, c: violet, s: 38 }) +
    T(620, 240, 'no air', { ...S, c: gris, s: 36 }) + T(560, 480, 'with air: 40.1 m', { ...S, a: 'start', c: bleu, s: 30 });
}
{
  const L = [['no spin', 'a spinning ball curves'], ['constant coefficient', 'it grows when slower'], ['no wind', '33 m or 46 m, not 40'], ['never goes out of shape', 'its front area changes']];
  A['17-hypotheses'] = T(210, 70, 'we assume', { c: bleu, s: 42 }) + T(590, 70, 'in reality', { c: rouge, s: 42 }) + L.map(([p, q], i) => { const y = 105 + i * 118; return Bx(25, y, 365, 92, ciel, bleu) + T(207, y + 57, p, { s: 30 }) + Bx(410, y, 365, 92, peche, rouge) + T(592, y + 57, q, { s: 30 }); }).join('');
}
{
  const vl = vitesseLimite(MASSE, 0.25), k = 150;
  const un = (x, t, n) => { const v = vitesseChute(t, MASSE, 0.25), d = k * (v / vl) ** 2; return Fl(x, 330, x, 330 + k, encre, 12) + Fl(x, 270, x, 270 - d, rouge, 12) + rond(x, 300, 32, ciel, bleu) + T(x, 550, n, { c: vert, s: 38 }); };
  A['18-vitesse-limite'] = titre('drag grows until it equals the weight', 38) + un(150, 1.5, '13.4 m/s') + un(400, 2.5, '19.5 m/s') + un(650, 12, '27.2 m/s') + T(180, 235, 'drag', { ...S, c: rouge, s: 38 }) + T(180, 420, 'weight', { ...S, s: 38 }) + T(690, 310, 'even', { ...S, s: 38 });
}
{
  const L = [['0.43 kg', '0.25', vitesseLimite(0.43, 0.25)], ['1.72 kg', '0.25', vitesseLimite(1.72, 0.25)], ['0.43 kg', '1.00', vitesseLimite(0.43, 1)]];
  A['19-calculer-la-limite'] = titre('mass × 4: twice the terminal speed', 40) + T(180, 130, 'mass, C<tspan dy="8" font-size="28">d</tspan>', { s: 36 }) + L.map(([m, c, v], i) => { const y = 160 + i * 135; return T(180, y + 57, `${m}, ${c}`, { s: 38 }) + Bx(340, y, v * 7.4, 85, menthe, vert, 6) + T(352, y + 56, `${v.toFixed(1)}${i === 2 ? '' : ' m/s'}`, { ...S, c: vert, s: 38 }); }).join('');
}
{
  const un = (x, dx, dy, n, c, t) => Lg(x - 105, 330, x + 105, 330, gris, 5) + Bx(x - 45, 250, 90, 80, ciel, bleu, 6) + Fl(x, 290, x + dx, 290 + dy, c, 12) + Fl(x - 70, 405, x + 70, 405, vert, 8) + T(x, 470, n, { c, s: 46 }) + T(x, 170, t, { c, s: 36 });
  A['20-travail'] = titre('work: does the force help the move?', 40) + un(140, 115, 0, '+ 300 J', bleu, 'push') + un(400, 0, 88, '0 J', encre, 'weight') + un(660, -112, 0, '− 177 J', rouge, 'friction') + T(400, 555, 'the box slides 3 m to the right', { c: vert, s: 38 });
}
{
  const R = repere(0, 3, 0, 100, { x: 130, y: 110, l: 610, h: 380 }), p = (e) => trainee(vitesse(e), 0.25) * vitesse(e);
  const pts = air.filter((_, i) => i % 6 === 0 || i === air.length - 1).map((e) => R.p(e.t, p(e)));
  A['21-puissance'] = titre('what the air takes each second') + poly([R.p(0, 0), ...pts, R.p(2.87, 0)], peche) + R.axes + Ch(pts, rouge, 9) + T(118, R.Y(89.1) + 12, '89 W', { ...G, c: rouge, s: 36 }) + T(R.X(1.15), R.Y(36), 'total taken: 76 J', { ...S, c: rouge, s: 44 }) + Fl(R.X(1.1), R.Y(34), R.X(0.55), R.Y(10), rouge, 5) + T(R.X(0), 535, '0') + T(R.X(2.87), 535, '2.87 s') + T(R.X(1.4), 535, 'time', { c: gris });
}
{
  const R = repere(0, 28, 0, 170, { x: 130, y: 110, l: 610, h: 380 }), f = (v) => 0.5 * MASSE * v * v;
  A['22-energie-cinetique'] = titre('speed × 2, kinetic energy × 4') + R.axes + Ch(suite(0, 28, 80, (v) => R.p(v, f(v))), vert, 9) + [12.5, 25].map((v) => Lg(...R.p(v, 0), ...R.p(v, f(v)), clair, 5, tirets) + Pt(...R.p(v, f(v)), vert, 14)).join('') + T(R.X(12.5) - 16, R.Y(33.6) - 20, '33.6 J', { ...G, c: vert, s: 44 }) + T(R.X(25) - 28, R.Y(134.4) - 6, '134.4 J', { ...G, c: vert, s: 44 }) + T(R.X(12.5), 540, '12.5 m/s', { s: 38 }) + T(R.X(25), 540, '25 m/s', { s: 38 }) + T(118, 505, '0', G);
}
{
  const [x0, y0, h] = [90, 450, 300];
  const P = Ch([[x0, y0], [250, y0 - 40], [330, y0 - 210], [430, y0 - 150], [640, y0 - h]], bleu, 7), D = Lg(x0, y0, 640, y0 - h, vert, 7);
  A['23-energie-potentielle'] = titre('three paths, same work of the weight', 39) + Lg(50, y0, 750, y0, gris, 4) + Lg(520, y0 - h, 750, y0 - h, clair, 4, tirets) + D + P + Ch([[x0, y0], [x0, y0 - h], [640, y0 - h]], rouge, 7) + Pt(x0, y0, encre, 15) + Pt(640, y0 - h, encre, 15) + Fl(715, y0 - h / 2, 715, y0 - h + 6, encre, 5) + Fl(715, y0 - h / 2, 715, y0 - 6, encre, 5) + T(700, y0 - 120, '10.17 m', { ...G, s: 38 }) + T(400, 530, 'going up: −42.9 J each time', { s: 42 });
}
const energie = (etats, tmax) => {
  const R = repere(0, tmax, 0, 160, { x: 130, y: 110, l: 610, h: 380 });
  const s = etats.filter((_, i) => i % 6 === 0 || i === etats.length - 1);
  return { R, s, em: s.map((e) => R.p(e.t, cinetique(e) + potentielle(e))), ep: s.map((e) => R.p(e.t, potentielle(e))) };
};
{
  const { R, em, ep } = energie(vide, 3.4);
  A['24-conservation'] = titre('no air: the total never changes') + poly([...ep, ...[...em].reverse()], menthe) + poly([...ep, R.p(3.276, 0), R.p(0, 0)], ciel) + R.axes + Ch(ep, bleu, 6) + Ch(em, encre, 9) + T(R.X(1.64), R.Y(20), 'potential', { c: bleu, s: 42 }) + T(R.X(1.64), R.Y(90), 'kinetic', { c: vert, s: 42 }) + T(R.X(1.64), R.Y(134.4) - 18, 'mechanical = 134.4 J', { s: 40 }) + T(R.X(0), 535, '0') + T(R.X(3.276) - 10, 535, '3.28 s') + T(118, R.Y(134.4) + 12, '134 J', { ...G, s: 32 });
}
{
  const { R, em } = energie(air, 3.4);
  A['25-ce-que-l-air-prend'] = titre('mechanical energy, with air') + poly([R.p(0, 134.375), ...em, R.p(2.87, 134.375)], peche) + R.axes + Lg(...R.p(0, 134.4), ...R.p(3.3, 134.4), gris, 5, tirets) + Ch(em, encre, 9) + Pt(...em.at(-1), encre, 13) + T(R.X(1.75), R.Y(102), 'taken by the air', { c: rouge, s: 40 }) + T(R.X(3.3), R.Y(134.4) - 18, 'no air: 134.4 J', { ...G, c: gris, s: 38 }) + T(R.X(2.87) - 10, R.Y(58.4) + 54, '58.4 J', { s: 42 }) + T(R.X(0), 535, '0') + T(R.X(2.87), 535, '2.87 s');
}
{
  const L = [['step 0.01 s', '0.72 J', true], ['step 0.001 s', '0.07 J', true], ['÷ m forgotten', '65.11 J', false]];
  A['26-controle'] = titre('energy lost = work of the drag?') + T(560, 135, 'gap', { s: 38 }) + L.map(([n, e, ok], i) => { const y = 160 + i * 120, c = ok ? vert : rouge; return Bx(50, y, 700, 95, ok ? menthe : peche, c) + T(85, y + 60, n, { ...S, s: 38 }) + T(560, y + 61, e, { c, s: 42 }) + (ok ? coche(700, y + 48) : croix(700, y + 48)); }).join('') + T(400, 575, 'smaller step, smaller gap', { s: 38 });
}
{
  const P = plan(50, 360, 16);
  A['27-angle-mort'] = titre('two answers, both pass the check', 40) + P.sol + P.trace(air) + P.trace(freine, rouge) + Pt(...P.p(air.at(-1)), bleu, 12) + Pt(...P.p(freine.at(-1)), rouge, 12) + T(690, 405, '40 m', { c: bleu, s: 38 }) + T(505, 405, '30 m', { c: rouge, s: 38 }) + T(180, 480, 'C<tspan dy="8" font-size="28">d</tspan><tspan dy="-8"> = 0.25</tspan>', { c: bleu, s: 40 }) + T(420, 480, 'gap 0.07 J', { s: 40 }) + coche(600, 468) + T(180, 555, 'C<tspan dy="8" font-size="28">d</tspan><tspan dy="-8"> = 0.50</tspan>', { c: rouge, s: 40 }) + T(420, 555, 'gap 0.08 J', { s: 40 }) + coche(600, 543);
}
{
  const g = (x, y) => Bx(x, y, 120, 130, lilas, violet, 20) + T(x + 60, y + 77, '75 kg', { s: 34 });
  A['28-quantite-de-mouvement'] = titre('the total momentum stays the same', 40) + T(40, 130, 'before', { ...S, s: 38 }) + rond(140, 225, 34, ciel, bleu) + Fl(180, 225, 440, 225, vert, 10) + T(310, 195, '20 m/s', { c: vert, s: 38 }) + g(560, 160) + T(140, 305, '0.43 kg', { s: 34 }) + Lg(40, 335, 760, 335, clair, 4) + T(40, 390, 'after', { ...S, s: 38 }) + g(290, 400) + rond(253, 465, 34, ciel, bleu) + Fl(425, 465, 500, 465, vert, 9) + T(520, 478, '0.114 m/s', { ...S, c: vert, s: 38 }) + T(400, 582, '8.6 kg·m/s in both', { s: 38 });
}
{
  const [cx, cy, R] = [270, 330, 175];
  A['29-moment-cinetique'] = titre('a turning motion has a momentum too', 38) + rond(cx, cy, R, 'none', clair, 6) + Lg(cx, cy, cx + R, cy, gris, 6) + Fl(cx + R, cy, cx + R, cy - 165, vert, 10) + Pt(cx, cy, encre, 13) + rond(cx + R, cy, 28, ciel, bleu) + T(cx + R / 2 - 5, cy + 48, 'r = 1 m', { s: 36 }) + T(cx + R + 25, cy - 95, 'p = 0.86 kg·m/s', { ...S, c: vert, s: 36 }) + T(cx - 20, cy - 20, 'centre', { ...G, s: 34 }) + T(500, 395, 'L = 1 × 0.86', { ...S, c: violet, s: 40 }) + T(400, 570, 'L = 0.86 kg·m²/s', { c: violet, s: 44 });
}
{
  // Orbite très allongée pour la lisibilité : excentricité 0,4 au lieu de 0,017.
  const [cx, cy, b1, ex] = [400, 320, 220, 0.4], b2 = b1 * Math.sqrt(1 - ex * ex), sx = cx - b1 * ex;
  A['30-force-centrale'] = titre('closer means faster') + Ch(suite(0, 2 * Math.PI, 120, (u) => [cx + b1 * Math.cos(u), cy + b2 * Math.sin(u)]), clair, 6) + Lg(cx - b1, cy, cx + b1, cy, gris, 3, tirets) + rond(sx, cy, 34, '#ffe08a', '#b87800') + T(sx, cy + 80, 'Sun', { s: 36 }) + Fl(cx - b1, cy, cx - b1, cy + 185, vert, 10) + Fl(cx + b1, cy, cx + b1, cy - 105, vert, 10) + Fl(cx + b1 - 20, cy, cx + b1 - 100, cy, rouge, 8) + rond(cx - b1, cy, 20, ciel, bleu) + rond(cx + b1, cy, 20, ciel, bleu) +
    T(20, 330, 'January', { ...S, s: 30 }) + T(20, 545, '30.29 km/s', { ...S, c: vert, s: 36 }) + T(652, 332, 'July', { ...S, s: 32 }) + T(785, 190, '29.29 km/s', { ...G, c: vert, s: 36 }) + T(500, 582, 'orbit drawn much too long', { c: gris, s: 30 });
}
export default A;
