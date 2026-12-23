import { bleu, boite, Bx, Ch, ciel, clair, Code, coche, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';

// Couleurs : le vrai ballon en bleu, la maquette en rouge, le fluide et sa viscosité en violet, ce qui n’a pas d’unité en vert.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const disque = (x, y, k, c = bleu, f = ciel) => `<circle cx="${x}" cy="${y}" r="${k}" fill="${f}" stroke="${c}" stroke-width="6"/>`;
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 160, (x) => R.p(x, f(x))), c, e, d);
const D = 0.22, NU = 0.000015, G0 = 9.81, CD = 0.25;

/** Coefficient de traînée d’une sphère lisse : formules de Clift, Grace et Weber, ajustées sur des mesures (notes de Clarkson). */
export function sphere(Re) {
  const w = Math.log10(Re);
  if (Re < 260) return (24 / Re) * (1 + 0.1935 * Re ** 0.6305); // de 20 à 260
  if (Re < 1500) return 10 ** (1.6435 - 1.1242 * w + 0.1558 * w * w);
  if (Re < 12000) return 10 ** (-2.4571 + 2.5558 * w - 0.9295 * w * w + 0.1049 * w ** 3);
  if (Re < 44000) return 10 ** (-1.9181 + 0.637 * w - 0.0636 * w * w);
  if (Re < 338000) return 10 ** (-4.339 + 1.5809 * w - 0.1546 * w * w);
  if (Re < 400000) return 29.78 - 5.3 * w;
  if (Re < 1e6) return 0.1 * w - 0.49;
  return 0.19 - 80000 / Re;
}
const limite = (m, d) => Math.sqrt((8 * m * G0) / (1.2 * CD * Math.PI * d * d));
/** Tir sous 40° avec traînée au carré de la vitesse : positions en mètres. */
function tir(m, v0) {
  const k = G0 / limite(m, D) ** 2, dt = 0.002, pts = [[0, 0]];
  let [x, y, u, v] = [0, 0, v0 * Math.cos((40 * Math.PI) / 180), v0 * Math.sin((40 * Math.PI) / 180)];
  const pente = (a, b) => [-k * Math.hypot(a, b) * a, -G0 - k * Math.hypot(a, b) * b];
  while (y >= 0) {
    const [a, b] = pente(u, v), [c, d] = pente(u + (a * dt) / 2, v + (b * dt) / 2);
    x += (u + (a * dt) / 2) * dt; y += (v + (b * dt) / 2) * dt; u += c * dt; v += d * dt;
    pts.push([x, y]);
  }
  return pts;
}

F['01-maquette'] = titre('a scale model, 100 times smaller') + disque(210, 250, 125) + T(210, 262, '22 cm', { c: bleu, s: 44 }) + Pt(610, 250, rouge, 3) + Lg(610, 165, 610, 238, rouge, 4) + T(610, 145, '2.2 mm', { c: rouge, s: 44 }) +
  [190, 250, 310].map((y) => Fl(20, y, 72, y, violet, 6) + Fl(480, y, 560, y, violet, 6)).join('') + T(210, 430, 'air at 25 m/s', { c: violet, s: 38 }) + T(610, 430, 'air at 25 m/s', { c: violet, s: 38 }) + T(400, 525, 'real force = model force × 10,000?', { s: 42 });

F['02-liste'] = titre('what sets the drag F?') + disque(400, 300, 95) + [230, 300, 370].map((y) => Fl(60, y, 285, y, violet, 7)).join('') + Fl(505, 300, 690, 300, rouge, 14) + T(600, 265, 'F, in N', { c: rouge, s: 42 }) +
  Lg(305, 180, 495, 180, bleu, 5) + Lg(305, 168, 305, 192, bleu, 5) + Lg(495, 168, 495, 192, bleu, 5) + T(400, 155, 'size D, in m', { c: bleu }) + T(170, 200, 'speed v, in m/s', { c: violet }) + T(400, 475, 'fluid: ρ, in kg/m³, and η, in Pa·s', { c: violet, s: 40 }) + T(400, 555, 'not on the list: the mass of the ball', { c: gris, s: 36 });

F['03-matrice'] = titre('one column per quantity') + Bx(95, 105, 610, 300, '#f1f5fb', clair) + Lg(190, 175, 690, 175, gris, 4) + Lg(190, 120, 190, 390, gris, 4) +
  Code(120, 155, '     F   D   v   ρ   η', { s: 44, c: bleu }) + Code(120, 230, 'kg   1   0   0   1   1', { s: 44 }) + Code(120, 300, 'm    1   1   1  −3  −1', { s: 44 }) + Code(120, 370, 's   −2   0  −1   0  −1', { s: 44 }) +
  T(400, 475, 'speed v: m/s = kg⁰ · m¹ · s⁻¹', { c: bleu, s: 42 }) + T(400, 550, 'the cells hold the exponents', { c: gris, s: 38 });

{
  const R = repere(0, 27, 0, 4.2, { x: 100, y: 110, l: 640, h: 380 }), k = 0.5 * 1.2 * CD * Math.PI * 0.11 ** 2;
  F['04-oubli'] = titre('forget the size D, and…') + R.axes + courbe(R, 0, 25, (v) => k * v * v, bleu) + Lg(...R.p(0, 1.6), ...R.p(26, 1.6), rouge, 8, tirets) +
    T(R.X(1), R.Y(1.6) - 22, 'without D: constant', { ...S, c: rouge, s: 38 }) + T(R.X(20), R.Y(3.1), 'drag of the ball', { ...G, c: bleu, s: 40 }) + T(R.X(26), R.Y(0) + 42, 'speed', { ...G, c: gris }) + T(R.X(0) + 15, 105, 'drag', { ...S, c: gris }) + T(400, 580, 'same drag at 0 and at 25 m/s: absurd', { c: rouge, s: 38 });
}

F['05-groupe'] = titre('the units cancel out') + T(180, 175, 'F', { c: rouge, s: 64 }) + Lg(65, 200, 295, 200, encre, 6) + T(180, 265, 'ρ · v² · D²', { c: bleu, s: 52 }) + T(345, 218, '=', { s: 56 }) + T(560, 175, '3.56 N', { c: rouge, s: 54 }) + Lg(400, 200, 720, 200, encre, 6) + T(560, 265, '36.3 N', { c: bleu, s: 54 }) + Fl(400, 300, 400, 375, encre, 7) + boite(200, 390, 400, 95, '0.098', vert, menthe, 58) + T(400, 550, 'no unit left: a pure number', { c: vert, s: 42 });

F['06-theoreme'] = titre('count, then subtract') + boite(40, 150, 210, 150, '5', bleu, ciel, 90) + T(295, 245, '−', { s: 70 }) + boite(340, 150, 170, 150, '3', violet, lilas, 90) + T(545, 243, '=', { s: 60 }) + boite(580, 150, 180, 150, '2', vert, menthe, 90) +
  T(145, 355, 'quantities', { c: bleu, s: 40 }) + T(425, 355, 'rank', { c: violet, s: 40 }) + T(670, 355, 'groups', { c: vert, s: 40 }) + T(400, 490, 'F / (ρ · v² · D²) and ρ · v · D / η', { c: vert, s: 44 });

F['07-rang'] = titre('three units in use, but rank 2') + `<path d="M170 420A150 150 0 1 1 330 420Z" fill="${ciel}" stroke="${bleu}" stroke-width="6"/>` + Lg(60, 423, 440, 423, encre, 7) + T(250, 300, 'p', { c: bleu, s: 60 }) + Fl(250, 80, 250, 138, rouge, 14) + T(290, 122, 'F', { ...S, c: rouge, s: 52 }) +
  Fl(250, 460, 330, 460, violet, 5) + Fl(250, 460, 170, 460, violet, 5) + T(250, 515, 'd', { c: violet, s: 52 }) + T(620, 190, 'Pa = N/m²', { s: 46 }) + T(620, 290, '3 − 2 = 1 group', { c: vert, s: 40 }) + boite(490, 330, 260, 100, 'F / (p · d²)', vert, menthe, 42) + T(400, 575, 'here, “minus 3” would find no group at all', { c: rouge, s: 34 });

F['08-noyau'] = titre('the exponents must cancel out') + boite(60, 100, 680, 90, 'F¹ · D⁻² · v⁻² · ρ⁻¹ · η⁰', bleu, ciel, 50) +
  T(120, 275, 'kg', { ...S, s: 44 }) + T(230, 275, '1 − 1 = 0', { ...S, s: 44 }) + T(120, 350, 'm', { ...S, s: 44 }) + T(230, 350, '1 − 2 − 2 + 3 = 0', { ...S, s: 44 }) + T(120, 425, 's', { ...S, s: 44 }) + T(230, 425, '−2 + 2 = 0', { ...S, s: 44 }) + [260, 335, 410].map((y) => coche(670, y)).join('') + T(400, 530, 'A · x = 0: x is in the kernel', { c: vert, s: 48 });

F['09-choix'] = titre('two choices, the same law') + boite(40, 120, 330, 95, 'F / (ρ · v² · D²)', vert, menthe, 40) + boite(40, 330, 330, 95, 'F · ρ / η²', vert, menthe, 44) + boite(500, 225, 260, 95, 'ρ · v · D / η', violet, lilas, 40) +
  Fl(205, 222, 205, 322, encre, 7) + T(230, 285, '× (…)²', { ...S, s: 40 }) + Lg(376, 168, 494, 250, gris, 5) + Lg(376, 377, 494, 295, gris, 5) + T(400, 500, 'you know v: take the top one', { s: 40 }) + T(400, 560, 'you look for v: take the bottom one', { s: 40 });

{
  const R = repereLog(100, 1e6, 0, 0.5, { ly: false, z: { x: 110, y: 110, l: 630, h: 360 } }), pts = suite(2, 6, 400, (w) => R.p(10 ** w, (Math.PI / 8) * sphere(10 ** w)));
  F['10-fonction'] = titre('all sizes, all speeds: one curve') + R.grille + R.axes + Ch(pts, vert, 9) + T(R.X(100) + 15, 99, 'F / (ρ · v² · D²)', { ...S, c: vert, s: 36 }) + halo(T(R.X(1500), R.Y(0.27), 'smooth sphere, measured', { ...S, c: encre, s: 36 })) +
    [[100, '100'], [1e4, '10,000'], [1e6, '10⁶']].map(([v, t]) => T(R.X(v), 512, t, { s: 32 })).join('') + T(400, 565, 'ρ · v · D / η', { c: violet, s: 40 }) + T(98, R.Y(0.5) + 12, '0.5', { ...G, s: 30 }) + T(98, R.Y(0) + 5, '0', { ...G, s: 30 });
}

{
  const R = repere(0, 30, 5, 21, { x: 120, y: 100, l: 560, h: 330 });
  F['11-echelle'] = titre('same curve, two rulers on each axis', 38) + R.axes + Lg(680, 100, 680, 430, vert, 4) + Lg(120, 505, 680, 505, vert, 4) + courbe(R, 0, 30, (t) => 5 + 15 * Math.exp(-t / 10), rouge, 9) +
    [[20, '20 °C', '1'], [5, '5 °C', '0']].map(([v, a, b]) => T(110, R.Y(v) + 11, a, { ...G, s: 32 }) + T(700, R.Y(v) + 11, b, { ...S, c: vert, s: 36 })).join('') + 
    [[10, '10 h', '1'], [30, '30 h', '3']].map(([v, a, b]) => Lg(R.X(v), 422, R.X(v), 438, gris, 4) + T(R.X(v), 474, a, { s: 32 }) + Lg(R.X(v), 497, R.X(v), 513, vert, 4) + T(R.X(v), 552, b, { c: vert, s: 36 })).join('') + T(490, 552, 't* = t / τ', { c: vert, s: 40 });
}

F['12-piece'] = titre('G, C, 15 and 5 all disappear') + boite(60, 105, 680, 90, 'C · dT/dt = −G · (T − 5)', rouge, peche, 46) + Fl(400, 203, 400, 268, encre, 7) + T(430, 248, 'T = 5 + 15 · T*,  t = τ · t*', { ...S, s: 30 }) + boite(60, 278, 680, 90, '(15 · C / τ) · dT*/dt* = −15 · G · T*', gris, '#f1f5fb', 38) + Fl(400, 376, 400, 441, encre, 7) + T(430, 421, 'τ = C / G', { ...S, s: 36 }) + boite(60, 451, 680, 100, 'dT*/dt* = −T*', vert, menthe, 56);

{
  const etape = (x, t, u, s) => disque(x, 300, 42) + Fl(x, 345, x, 345 + 130, bleu, 12) + (u ? Fl(x, 255, x, 255 - 130 * u * u, rouge, 12) : '') + T(x, 535, t, { s: 34 }) + T(x + 30, 235 - 40 * (u > 0.9), s, { ...S, c: rouge, s: 40 });
  F['13-chute'] = titre('weight: 1. Air: from 0 to 1') + etape(130, 'v* = 0', 0, '0') + etape(370, 'v* = 0.76', Math.tanh(1), '0.58') + etape(620, 'v* near 1', 0.995, 'near 1') + T(175, 440, 'weight: 1', { ...S, c: bleu, s: 36 }) + T(400, 583, 'gain in speed: 1 − v*²', { c: vert, s: 42 });
}

{
  const g = repere(0, 12, 0, 60, { x: 60, y: 150, l: 320, h: 300 }), d = repere(0, 3, 0, 1.15, { x: 460, y: 150, l: 300, h: 300 });
  const balles = [[1.72, 0.22, bleu, ''], [0.06, 0.07, violet, '4 14'], [0.43, 0.22, rouge, '']];
  F['14-superposer'] = titre('three falls, then one curve') + g.axes + d.axes + balles.map(([m, k, c, t]) => { const v = limite(m, k); return courbe(g, 0, 12, (x) => v * Math.tanh((x * G0) / v), c, 8, t); }).join('') +
    courbe(d, 0, 3, Math.tanh, bleu, 18) + courbe(d, 0, 3, Math.tanh, rouge, 9) + courbe(d, 0, 3, Math.tanh, violet, 6, '4 14') + T(220, 130, 'v, in m/s', { s: 38 }) + T(610, 130, 'v* = v / v_lim', { c: vert, s: 38 }) + T(220, 500, 't, in s', { s: 38 }) + T(610, 500, 't* = t · g / v_lim', { c: vert, s: 36 }) +
    T(g.X(12), g.Y(54.4) - 5, 'sand ball', { ...G, c: bleu, s: 32 }) + T(g.X(12), g.Y(36), 'small ball', { ...G, c: violet, s: 32 }) + T(g.X(12), g.Y(18.5), 'football', { ...G, c: rouge, s: 32 }) + T(400, 565, 'computed with units, then divided', { c: gris, s: 36 });
}

{
  const R = repere(0, 170, 0, 97, { x: 50, y: 85, l: 700, h: 400 });
  const [a, b] = [tir(0.43, 25), tir(1.72, 50)].map((p) => p.map(([x, y]) => R.p(x, Math.max(0, y))));
  F['15-tir'] = titre('two throws, one shape') + Lg(50, R.Y(0), 750, R.Y(0), gris, 5) + Ch(b, bleu, 9) + Ch(a, rouge, 9) + T(R.X(82), R.Y(47), 'sand ball, 50 m/s', { c: bleu, s: 42 }) + T(R.X(46), R.Y(9), 'football, 25 m/s', { ...S, c: rouge, s: 38 }) + T(R.X(40.1), 530, '40.1 m', { c: rouge, s: 40 }) + T(R.X(160.4) - 20, 530, '160.4 m', { c: bleu, s: 40 }) + T(R.X(95), 583, 'every length × 4', { s: 42 });
}

{
  const plaques = (x, l, y, h, c) => Bx(x, y, l, h, lilas, 'none', 0) + Lg(x, y, x + l, y, c, 12) + Lg(x, y + h, x + l, y + h, gris, 12);
  F['16-plaques'] = titre('same drawing, ten times thinner') + plaques(60, 420, 170, 220, bleu) + Fl(290, 130, 440, 130, bleu, 9) + T(170, 142, '0.01 m/s', { c: bleu, s: 40 }) + T(270, 295, '10 mm of water', { c: violet, s: 42 }) + T(270, 440, 'fixed plate', { c: gris, s: 36 }) +
    plaques(620, 90, 368, 22, rouge) + Fl(620, 330, 720, 330, rouge, 9) + T(665, 300, '? m/s', { c: rouge, s: 46 }) + T(665, 440, '1 mm', { c: violet, s: 42 }) + T(400, 545, 'which speed gives the same curve?', { s: 44 });
}

F['17-reynolds'] = titre('which one is faster, for the ball?') + boite(50, 110, 330, 100, 'carried by the air', bleu, ciel, 34) + boite(420, 110, 330, 100, 'spread by viscosity', violet, lilas, 34) + T(215, 275, 'D / v', { c: bleu, s: 50 }) + T(585, 275, 'D² / ν', { c: violet, s: 50 }) + T(215, 345, '0.0088 s', { c: bleu, s: 46 }) + T(585, 345, '3,227 s', { c: violet, s: 46 }) + boite(130, 400, 540, 100, 'Re = v · D / ν = 366,667', vert, menthe, 42) + T(400, 560, 'air wins, 366,667 times faster', { s: 40 });

{
  const R = repereLog(1e4, 1e6, 0, 0.6, { ly: false, z: { x: 100, y: 110, l: 650, h: 340 } });
  F['18-crise'] = titre('the drag coefficient can drop') + Bx(R.X(2.2e5), 110, R.X(3.3e5) - R.X(2.2e5), 340, peche, 'none', 0) + R.grille + R.axes + Ch(suite(4, 6, 400, (w) => R.p(10 ** w, sphere(10 ** w))), encre, 8) + Lg(...R.p(1.965e5, 0.25), ...R.p(366667, 0.25), bleu, 14) +
    halo(T(R.X(1.1e4), R.Y(0.5) - 5, 'smooth sphere', { ...S, s: 38 })) + halo(T(R.X(1.75e5), R.Y(0.25) + 12, 'our ball: 0.25', { ...G, c: bleu, s: 40 })) + halo(T(R.X(1.85e5), R.Y(0.06), 'real balls: already low', { ...G, c: rouge, s: 36 })) + Fl(R.X(2.03e5), R.Y(0.075), R.X(2.6e5), R.Y(0.075), rouge, 5) +
    [[1e4, '10⁴'], [1e5, '10⁵'], [1e6, '10⁶']].map(([v, t]) => T(R.X(v), 492, t, { s: 34 })).join('') + T(88, R.Y(0.6) + 14, '0.6', { ...G, s: 30 }) + T(420, 555, 'Reynolds number', { c: vert, s: 42 });
}

{
  const R = repereLog(1e-4, 10, 0.1, 1e5, { z: { x: 120, y: 105, l: 620, h: 370 } }), pe = (L) => (0.1 * L) / 0.000019;
  F['19-peclet'] = titre('air at 0.1 m/s: who carries the heat?', 38) + R.grille + Bx(120, R.Y(1), 620, R.Y(0.1) - R.Y(1), lilas, 'none', 0) + R.axes + Lg(...R.p(1e-4, pe(1e-4)), ...R.p(10, pe(10)), vert, 9) + Pt(...R.p(0.00019, 1), violet, 14) + Pt(...R.p(5, pe(5)), bleu, 14) +
    halo(T(R.X(0.0006), R.Y(0.27), '0.2 mm: about even', { ...S, c: violet, s: 38 })) + halo(T(R.X(3), R.Y(pe(5)) - 22, '5 m: 26,316', { ...G, c: bleu, s: 40 })) + halo(T(R.X(0.02), R.Y(6), 'moving air wins', { ...S, c: bleu, s: 38 })) +
    T(110, R.Y(1) + 11, '1', { ...G, s: 34 }) + T(110, R.Y(1e4) + 11, '10⁴', { ...G, s: 34 }) + T(R.X(1e-3), 515, '1 mm', { s: 34 }) + T(R.X(1), 515, '1 m', { s: 34 }) + T(400, 570, 'Pe = v · L / α', { c: vert, s: 42 });
}

{
  const Y = (t) => 440 - ((t - 5) / 15) * 280;
  const mur = (x, e, c, tf) => Bx(x, 120, e, 330, '#d5dae2', gris, 0) + Ch([[x - 150, Y(20)], [x - 60, Y(20)], [x, Y(tf)], [x + e, Y(5)], [x + e + 60, Y(5)]], c, 9);
  F['20-biot'] = titre('where does the temperature drop?') + mur(210, 120, rouge, 12.5) + mur(610, 14, bleu, 5 + 15 * 0.0001) + T(270, 500, 'concrete, 20 cm', { s: 36 }) + T(610, 500, 'steel, 1 mm', { s: 36 }) + T(270, 560, 'Bi = 1', { c: rouge, s: 46 }) + T(610, 560, 'Bi = 0.0001', { c: bleu, s: 46 }) + T(80, 145, '20 °C', { s: 32 }) + T(375, 410, '5 °C', { s: 32 }) + T(195, 335, '12.5 °C', { ...G, c: rouge, s: 34 });
}

F['21-piece'] = titre('inside exchange against losses') + boite(40, 160, 230, 130, 'walls', bleu, ciel, 42) + boite(400, 160, 130, 130, 'air', rouge, peche, 42) + Fl(275, 225, 392, 225, encre, 14) + Fl(535, 225, 640, 225, encre, 5) + T(715, 238, 'outside', { c: gris, s: 36 }) + T(333, 140, '200 W/K', { s: 36 }) + T(590, 140, '40 W/K', { s: 36 }) + T(400, 370, '40 / 200 = 0.2: a little above 0.1', { c: vert, s: 44 }) + boite(40, 410, 340, 130, 'after 1 h: 1.9 °C off', rouge, peche, 32) + boite(420, 410, 340, 130, 'after 10 h: 0.1 °C off', vert, menthe, 32);

{
  const u = (z) => 1 - Math.exp(-((z / 0.42) ** 1.2));
  const fl = suite(0.06, 0.96, 6, (z) => Fl(150, 450 - z * 330, 150 + 60 + 390 * u(z), 450 - z * 330, bleu, 6)).join('');
  F['22-negliger'] = titre('close to the ball, the air slows down') + Lg(60, 453, 740, 453, encre, 12) + fl + Lg(150, 120, 150, 450, gris, 4) + T(630, 150, '25 m/s', { ...S, c: bleu, s: 38 }) + T(560, 425, '0 m/s on the surface', { c: encre, s: 36 }) + T(400, 515, 'thin layer: viscosity still counts', { c: violet, s: 42 }) + T(400, 575, 'not to scale', { c: gris, s: 34 });
}

F['23-similitude'] = titre('same shape, same Reynolds number') + disque(200, 215, 110) + disque(600, 215, 27.5, rouge, peche) + T(200, 228, '22 cm', { c: bleu, s: 42 }) + T(660, 228, '5.5 cm', { ...S, c: rouge, s: 38 }) + T(200, 375, '25 m/s', { c: bleu, s: 46 }) + T(600, 375, '100 m/s', { c: rouge, s: 46 }) + boite(130, 405, 540, 85, 'Re = 366,667 for both', vert, menthe, 42) + T(400, 555, 'in the same air: 3.56 N for both', { s: 44 });

{
  const R = repereLog(1, 100, 10, 1e4, { z: { x: 130, y: 105, l: 600, h: 370 } });
  F['24-vitesse'] = titre('smaller model, faster wind') + R.grille + Bx(130, 105, 600, R.Y(343) - 105, peche, 'none', 0) + R.axes + Lg(...R.p(1, 343), ...R.p(100, 343), rouge, 5, tirets) + Lg(...R.p(1, 25), ...R.p(100, 2500), bleu, 9) + [[1, 25], [4, 100], [10, 250], [100, 2500]].map(([x, y]) => Pt(...R.p(x, y), bleu, 13)).join('') +
    T(R.X(1) + 20, R.Y(343) - 16, 'sound: 343 m/s', { ...S, c: rouge, s: 36 }) + T(R.X(1) + 22, R.Y(25) + 38, '25 m/s', { ...S, c: bleu, s: 38 }) + halo(T(R.X(4) + 20, R.Y(100) + 50, '100 m/s', { ...S, c: bleu, s: 38 })) + T(R.X(100) - 26, R.Y(2500) - 8, '2,500 m/s', { ...G, c: bleu, s: 42 }) +
    [[1, 'full size'], [4, '1/4'], [10, '1/10'], [100, '1/100']].map(([v, t]) => T(R.X(v), 517, t, { s: 34 })).join('') + T(430, 572, 'wind needed to keep Re, same air', { s: 38 });
}

{
  const ligne = (y, nom, v, t, c, f) => T(50, y + 45, nom, { ...S, s: 38 }) + Bx(290, y, v * 1.28, 70, f, c, 6) + T(290 + v * 1.28 + 15, y + 47, t, { ...S, c, s: 38 });
  F['25-fluides'] = titre('a model at 1/10: change the fluid') + T(50, 180, 'ordinary air', { ...S, s: 38 }) + Bx(290, 135, 320, 70, peche, rouge, 6) + T(625, 182, '250 m/s', { ...S, c: rouge, s: 38 }) + ligne(255, 'air, 10 bar', 25, '25 m/s', bleu, ciel) + ligne(375, 'water', 16.7, '16.7 m/s', violet, lilas) + T(400, 520, 'same Reynolds number each time', { c: vert, s: 44 }) + T(400, 575, 'ordinary air: 0.73 of the speed of sound', { c: rouge, s: 34 });
}

{
  const X = (v) => 90 + (Math.log10(v) / 4) * 620;
  F['26-contraires'] = titre('two demands on the 2.2 mm model') + Lg(X(1), 320, X(10000), 320, gris, 6) + [1, 10, 100, 1000, 10000].map((v) => Lg(X(v), 308, X(v), 332, gris, 4)).join('') + Pt(X(25), 320, encre, 13) + Pt(X(2.5), 320, bleu, 17) + Pt(X(2500), 320, rouge, 17) + Fl(X(25) - 18, 270, X(2.5), 270, bleu, 9) + Fl(X(25) + 18, 270, X(2500), 270, rouge, 9) +
    T(X(25), 385, 'ball: 25 m/s', { s: 34 }) + T(X(2.5), 440, '2.5 m/s', { c: bleu, s: 44 }) + T(X(2500), 385, '2,500 m/s', { c: rouge, s: 44 }) + T(X(2.5) + 40, 180, 'gravity', { c: bleu, s: 44 }) + T(X(700), 180, 'viscosity', { c: rouge, s: 44 }) + T(400, 540, '1,000 times apart: choose one', { s: 46 });
}

F['27-reponse'] = titre('what the model proves') + Bx(40, 95, 350, 385, peche, rouge) + Bx(410, 95, 350, 385, menthe, vert) + T(215, 155, 'same speed', { c: rouge, s: 42 }) + T(585, 155, 'same Reynolds', { c: vert, s: 42 }) + T(215, 235, 'Re = 3,667', { s: 40 }) + T(585, 235, 'Re = 366,667', { s: 40 }) + T(215, 325, '5.6 N', { c: rouge, s: 60 }) + T(585, 325, '3.56 N', { c: vert, s: 60 }) + croix(215, 415, 26) + coche(585, 415) + T(400, 550, 'force predicted for the real ball', { s: 42 });

export default F;
