import { bleu, boite, Bx, Ch, ciel, clair, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { partPerdue, temperature } from '../../src/lib/simulateurs/lecons/chaleur-et-diffusion.ts';

// Couleurs : chaud et chaleur qui passe en rouge, dehors en bleu, isolant et stockage en vert, béton en gris, sucre et encre en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 160, (x) => R.p(x, f(x))), c, e, d);
const beton = '#d5dae2';
const sigma = 5.67e-8;
const poly = (pts, f) => `<path d="M${pts.map((q) => q.join(' ')).join('L')}Z" fill="${f}"/>`;
/** Petite flèche de vitesse : longueur k, angle u. */
const fleche = (x, y, k, u, c) => Lg(x, y, x + (k - 12) * Math.cos(u), y - (k - 12) * Math.sin(u), c, 5) + `<path transform="translate(${Math.round(x + k * Math.cos(u))} ${Math.round(y - k * Math.sin(u))}) rotate(${Math.round((-u * 180) / Math.PI)})" d="M0 0L-18 -10V10Z" fill="${c}"/>`;

{
  const grains = [[60, 60, 0.4], [170, 90, 2.5], [280, 50, 4.4], [80, 180, 5.5], [190, 210, 1.2], [290, 170, 3.3], [110, 290, 3.9], [240, 300, 0.2]];
  const boiteA = (x, c, f, k, n) => Bx(x, 100, 340, 350, f, c) + grains.map(([a, b, u]) => fleche(x + a, 100 + b, k, u, c) + Pt(x + a, 100 + b, c, 12)).join('') + T(x + 170, 515, n, { c, s: 48 });
  A['01-temperature'] = titre('hotter = faster jiggling, on average') + boiteA(40, bleu, ciel, 44, '20 °C') + boiteA(420, rouge, peche, 62, '40 °C') + T(400, 572, 'same material, close up', { c: gris, s: 32 });
}
{
  A['02-energie-stockee'] = titre('same temperature, not the same energy') + Ch([[95, 330], [105, 430], [195, 430], [205, 330]], encre, 6) + `<path d="M99 350L106 427H194L201 350Z" fill="${peche}"/>` + Ch([[204, 350], [235, 355], [232, 395], [200, 400]], encre, 5) +
    `<path d="M330 260H750L715 430H365Z" fill="${peche}"/>` + Ch([[320, 220], [365, 432], [715, 432], [760, 220]], encre, 7) + T(150, 300, '40 °C', { c: rouge, s: 42 }) + T(540, 360, '40 °C', { c: rouge, s: 60 }) +
    T(150, 485, '0.2 kg', { s: 36 }) + T(540, 485, '150 kg', { s: 36 }) + T(150, 545, '0.017 MJ', { c: vert, s: 42 }) + T(540, 545, '12.6 MJ', { c: vert, s: 42 }) + T(400, 130, 'energy above 20 °C', { c: vert, s: 38 });
}
A['03-chaleur'] = titre('heat: energy that passes across') + boite(40, 200, 240, 200, '40 °C', rouge, peche, 56) + boite(520, 200, 240, 200, '20 °C', bleu, ciel, 56) + Fl(295, 300, 505, 300, rouge, 14) + T(400, 265, 'heat', { c: rouge, s: 44 }) + T(160, 165, 'cools down', { c: rouge, s: 38 }) + T(640, 165, 'warms up', { c: bleu, s: 38 }) + T(400, 500, 'it stops when both are equal', { s: 42 });
{
  A['04-froid'] = T(200, 62, 'room 20 °C', { c: rouge, s: 42 }) + T(600, 62, 'outside 5 °C', { c: bleu, s: 42 }) + Bx(30, 90, 345, 380, peche, 'none', 0) + Bx(425, 90, 345, 380, ciel, 'none', 0) + Bx(375, 90, 50, 380, beton, gris, 0) +
    Fl(230, 200, 590, 200, rouge, 14) + T(220, 170, 'heat goes out', { c: rouge, s: 38 }) + Lg(222, 372, 570, 372, gris, 8, tirets) + `<path d="M210 372L238 357V387Z" fill="${gris}"/>` + T(585, 345, '“cold comes in”', { c: gris, s: 36 }) + croix(400, 372, 42) + T(400, 545, 'only energy crosses the wall', { s: 42 });
}
{
  A['05-flux'] = titre('heat flow: energy per second') + Bx(330, 110, 140, 250, beton, gris, 6) + Fl(110, 235, 690, 235, rouge, 16) + T(200, 200, '600 W', { c: rouge, s: 54 }) + T(590, 200, '600 J/s', { c: rouge, s: 48 }) +
    [['1 s', '600 J', 150], ['1 min', '36 kJ', 400], ['1 h', '2.16 MJ', 650]].map(([a, b, x]) => boite(x - 100, 470, 200, 80, b, vert, menthe, 42) + T(x, 445, `in ${a}`, { s: 36 })).join('');
}
{
  const mat = [['air', 0.023], ['polystyrene', 0.035], ['wood', 0.16], ['concrete brick', 0.84], ['copper', 390]];
  const X = (v) => 50 + (Math.log10(v / 0.01) / 5) * 700;
  A['06-conduction'] = titre('thermal conductivity, W/(m·K)') + [0.01, 0.1, 1, 10, 100, 1000].map((v) => Lg(X(v), 95, X(v), 520, clair, 4)).join('') + mat.map(([n, v], i) => Bx(50, 105 + i * 84, X(v) - 50, 56, i < 2 ? menthe : i < 4 ? '#eef1f6' : peche, i < 2 ? vert : i < 4 ? gris : rouge, 4) + (i < 4 ? halo(T(X(v) + 14, 145 + i * 84, `${n}: ${v}`, { ...S, s: 36 })) : T(X(v) - 18, 145 + i * 84, `${n}: ${v}`, { ...G, s: 36, c: rouge }))).join('') + T(400, 565, 'one grey line to the next: × 10', { c: gris, s: 32 });
}
{
  const R = repere(-0.05, 0.25, 0, 24, { x: 110, y: 100, l: 600, h: 380 });
  A['07-fourier'] = titre('heat runs down the temperature slope') + Bx(R.X(0), 100, R.X(0.2) - R.X(0), 380, '#eef1f6', gris, 0) + R.axes + Lg(...R.p(-0.05, 20), ...R.p(0, 20), rouge, 9) + Lg(...R.p(0, 20), ...R.p(0.2, 5), encre, 9) + Lg(...R.p(0.2, 5), ...R.p(0.25, 5), bleu, 9) + T(98, R.Y(20) + 12, '20 °C', { ...G, c: rouge, s: 32 }) + T(R.X(0.25) + 4, R.Y(5) - 22, '5 °C', { ...G, c: bleu, s: 34 }) +
    T(R.X(0.068), R.Y(18), '−75 °C per metre', { ...S, s: 32 }) + Fl(R.X(0.015), R.Y(3.6), R.X(0.155), R.Y(3.6), rouge, 14) + T(R.X(0.015), R.Y(5.6), 'heat 2400 W', { ...S, c: rouge, s: 38 }) + T(R.X(0), 535, 'x = 0') + T(R.X(0.2), 535, '0.20 m') + T(400, 585, 'concrete wall, 20 m²', { c: gris, s: 32 });
}
{
  const tasse = (x) => Bx(x, 290, 130, 150, peche, encre, 12) + Ch([[x + 132, 320], [x + 172, 330], [x + 170, 395], [x + 132, 405]], encre, 6) + T(x + 65, 380, '60 °C', { c: rouge, s: 36 });
  const onde = (x, c) => Ch(suite(0, 90, 30, (t) => [x + 9 * Math.sin(t / 12), 265 - t]), c, 6);
  A['08-convection'] = titre('moving air carries the heat away') + tasse(110) + onde(145, rouge) + onde(205, rouge) + tasse(510) + [215, 262, 310, 358, 405].map((y) => Fl(415, y, 495, y, bleu, 6)).join('') + T(190, 130, 'calm air', { s: 40 }) + T(590, 130, 'fan', { s: 40 }) + T(190, 510, '6 W', { c: rouge, s: 60 }) + T(590, 510, '36 W', { c: rouge, s: 60 }) + T(400, 572, 'air at 20 °C on both sides', { c: gris, s: 34 });
}
{
  const R = repere(0, 640, 0, 7500, { x: 90, y: 100, l: 650, h: 390 });
  const e = (t) => 0.9 * sigma * t ** 4;
  const [a, b] = [293.15, 586.3];
  A['09-rayonnement'] = titre('twice the kelvins: 16 times more') + R.axes + courbe(R, 0, 612, e, rouge) + Pt(...R.p(a, e(a)), encre, 14) + Pt(...R.p(b, e(b)), encre, 14) + T(R.X(a) - 10, R.Y(e(a)) - 32, '377 W', { ...G, s: 42 }) + T(R.X(b) - 26, R.Y(e(b)) + 6, '6030 W', { ...G, s: 42 }) + T(R.X(a), 540, '293 K') + T(R.X(b), 540, '586 K') + T(R.X(0), 540, '0 K') + T(R.X(a), 582, '20 °C', { c: gris, s: 32 }) + T(R.X(b), 582, '313 °C', { c: gris, s: 32 }) + T(110, 135, 'radiated by 1 m²', { ...S, c: rouge, s: 38 });
}
{
  const R = repere(0, 105, 0, 900, { x: 90, y: 100, l: 640, h: 390 });
  const net = (d) => 0.9 * sigma * ((288.15 + d) ** 4 - 288.15 ** 4);
  A['10-petits-ecarts'] = titre('small gap: a straight line is enough') + R.axes + courbe(R, 0, 105, net, rouge) + Lg(...R.p(0, 0), ...R.p(105, 525), encre, 7, tirets) + Bx(R.X(0) + 3, R.Y(200), R.X(20) - R.X(0), R.Y(0) - R.Y(200) - 3, 'none', vert, 6) + T(R.X(1), R.Y(300), 'close together', { ...S, c: vert, s: 36 }) + T(R.X(73), R.Y(650), 'net radiation', { ...G, c: rouge, s: 38 }) + T(R.X(104), R.Y(210), '5 W per °C', { ...G, s: 38 }) + T(R.X(20), 540, '20 °C') + T(R.X(100), 540, '100 °C') + T(400, 585, 'gap with the surroundings at 15 °C', { c: gris, s: 32 });
}
{
  const p = (y, c, f, a, b, d) => Bx(30, y, 740, 145, f, c) + T(55, y + 62, a, { ...S, c, s: 42 }) + T(55, y + 112, b, { ...S, s: 34 }) + d;
  A['11-dominant'] = titre('what is between hot and cold?') + p(90, encre, '#eef1f6', 'solid', 'conduction', Bx(480, 115, 110, 95, beton, gris, 4) + Fl(430, 162, 650, 162, rouge, 12)) + p(255, bleu, ciel, 'air', 'convection + radiation', Ch(suite(0, 180, 60, (t) => [480 + t, 322 + 24 * Math.sin((t * 2.5 * Math.PI) / 180)]), rouge, 10) + Fl(660, 346, 715, 346, rouge, 10)) + p(420, violet, lilas, 'empty space', 'radiation, alone', [0, 45, 90].map((d) => Lg(490, 448 + d, 680, 448 + d, rouge, 7, '22 16') + `<path d="M712 ${448 + d}L682 ${435 + d}V${461 + d}Z" fill="${rouge}"/>`).join(''));
}
{
  const l = (y, e, c, f, n, R0, W) => T(60, y + 80, '20 °C', { ...S, c: rouge, s: 36 }) + Bx(200, y, e, 140, f, c, 4) + T(360 + 30, y + 58, n, { ...S, c, s: 36 }) + T(390, y + 112, `R = ${R0}`, { ...S, s: 38 });
  A['12-resistance'] = titre('for the same 15 °C gap') + l(110, 160, gris, beton, 'concrete, 20 cm', '0.00625 K/W') + l(340, 56, vert, menthe, 'insulation, 7 cm', '0.0875 K/W') + poly([[130, 262], [480, 262], [480, 250], [522, 275], [480, 300], [480, 288], [130, 288]], rouge) + T(545, 290, '2400 W', { ...S, c: rouge, s: 46 }) + Fl(130, 510, 520, 510, rouge, 6) + T(545, 525, '171 W', { ...S, c: rouge, s: 46 }) + T(400, 580, '20 m², outer face at 5 °C', { c: gris, s: 32 });
}
{
  const Y = (v) => 440 - (v - 3) * 18.5;
  const x = [60, 160, 260, 420, 640, 740];
  A['13-serie'] = titre('the largest resistance takes the drop') + Bx(x[1], 100, 100, 385, '#f6f8fb', clair, 0) + Bx(x[2], 100, 160, 385, menthe, vert, 0) + Bx(x[3], 100, 220, 385, beton, gris, 0) + Ch([[x[0], Y(20)], [x[1], Y(20)], [x[2], Y(19.0625)], [x[3], Y(5.9375)], [x[4], Y(5)], [x[5], Y(5)]], rouge, 9) +
    T(105, Y(20) - 20, '20 °C', { c: rouge, s: 32 }) + T(x[3] + 14, Y(5.94) - 18, '5.9 °C', { ...S, c: rouge, s: 34 }) + T(700, Y(5) - 20, '5 °C', { c: rouge, s: 32 }) + T(203, 530, 'air layer', { s: 28 }) + T(343, 530, 'insulation', { c: vert, s: 28 }) + T(530, 530, 'concrete', { s: 28 }) + T(400, 580, '0.00625 + 0.0875 + 0.00625 = 0.1 K/W', { s: 34 });
}
{
  const l = (y, n, g, c, f, e) => boite(330, y, 200, 82, n, c, f, 36) + Fl(262, y + 41, 322, y + 41, rouge, e) + Fl(538, y + 41, 605, y + 41, rouge, e) + T(622, y + 55, `${g} W/K`, { ...S, c: rouge, s: 38 });
  A['14-parallele'] = titre('three ways out: add them up') + Bx(40, 110, 215, 330, peche, rouge) + T(147, 285, 'room', { c: rouge, s: 46 }) + l(115, 'wall', 10, encre, beton, 8) + l(235, 'window', 10, bleu, ciel, 8) + l(355, 'fresh air', 20, vert, menthe, 13) + T(400, 540, 'G = 10 + 10 + 20 = 40 W/K', { s: 50 });
}
{
  const m = [['water', 4186, bleu, ciel], ['wood', 1700, vert, menthe], ['concrete', 840, gris, beton], ['copper', 387, rouge, peche]];
  A['15-capacite'] = titre('energy to warm 1 kg by 1 °C') + m.map(([n, v, c, f], i) => Bx(210, 110 + i * 100, v * 0.095, 66, f, c, 4) + T(195, 155 + i * 100, n, { ...G, c: c === gris ? encre : c, s: 38 }) + T(210 + v * 0.095 + 16, 156 + i * 100, `${v} J`, { ...S, s: 40 })).join('') + T(400, 560, 'our room: 1.44 MJ for 1 °C', { s: 42 });
}
A['16-bilan'] = titre('stored = in − out') + Bx(260, 120, 290, 290, peche, rouge) + T(405, 225, 'room at T', { c: rouge, s: 44 }) + T(405, 285, 'C = 1.44', { c: vert, s: 40 }) + T(405, 332, 'MJ/K', { c: vert, s: 40 }) + Fl(50, 265, 248, 265, rouge, 16) + T(140, 225, 'in: P', { c: rouge, s: 44 }) + Fl(562, 265, 760, 265, bleu, 16) + T(660, 225, 'out', { c: bleu, s: 44 }) + T(663, 330, '40 × (T − 5)', { c: bleu, s: 34 }) + T(400, 520, 'C · dT/dt = P − G · (T − 5)', { s: 50 });
{
  const R = repere(5, 27, 0, 900, { x: 100, y: 100, l: 640, h: 390 });
  A['17-equilibre'] = titre('equilibrium: losses = heating') + R.axes + Lg(...R.p(5, 600), ...R.p(27, 600), rouge, 8) + Lg(...R.p(5, 0), ...R.p(13.1, 891), gris, 8) + Lg(...R.p(5, 0), ...R.p(27, 880), vert, 8) + Lg(...R.p(20, 600), ...R.p(20, 0), clair, 5, tirets) + Lg(...R.p(10.45, 600), ...R.p(10.45, 0), clair, 5, tirets) + Pt(...R.p(20, 600), encre, 14) + Pt(...R.p(10.45, 600), encre, 14) +
    T(R.X(14), R.Y(790), '110 W/K', { ...S, s: 38, c: '#4a586b' }) + T(R.X(26.7), R.Y(380), '40 W/K', { ...G, c: vert, s: 38 }) + T(R.X(27), R.Y(600) + 44, '600 W', { ...G, c: rouge, s: 38 }) + T(R.X(5), 540, '5 °C', { c: bleu }) + T(R.X(10.45), 540, '10.5 °C') + T(R.X(20), 540, '20 °C') + T(400, 585, 'temperature of the room', { c: gris, s: 32 });
}
{
  const c = (x, t, u, f, k) => Bx(x, 130, 330, 300, f, k) + T(x + 165, 195, t, { c: k, s: 36 }) + T(x + 165, 280, u[0], { s: 42 }) + T(x + 165, 340, u[1], { s: 42 }) + T(x + 165, 402, x < 100 ? '14.10 °C' : '? °C', { c: rouge, s: 46 });
  A['18-isoler-ou-alourdir'] = titre('heating off: 10 hours later') + c(45, 'half the losses', ['20 W/K', '1.44 MJ/K'], menthe, vert) + c(425, 'twice the capacity', ['40 W/K', '2.88 MJ/K'], '#eef1f6', '#4a586b') + T(400, 520, 'start: 20 °C, outside: 5 °C', { c: gris, s: 38 });
}
{
  const R = repere(0, 40, 0, 20, { x: 110, y: 100, l: 620, h: 390 });
  const f = (C) => (t) => temperature(40, C, 0, t);
  A['19-constante-de-temps'] = titre('after τ, 37% of the gap is left') + Lg(...R.p(0, 5), ...R.p(40, 5), bleu, 5, tirets) + Lg(...R.p(0, 10.52), ...R.p(20, 10.52), gris, 4, '4 12') + R.axes + courbe(R, 0, 40, f(0.72), gris) + courbe(R, 0, 40, f(1.44), rouge) + courbe(R, 0, 40, f(2.88), vert) + [[5, gris], [10, rouge], [20, vert]].map(([t, c]) => Lg(...R.p(t, 10.52), ...R.p(t, 0), c, 4, '6 10') + Pt(...R.p(t, 10.52), c, 14) + T(R.X(t), 540, `${t} h`, { c })).join('') +
    T(98, R.Y(20) + 14, '20 °C', { ...G, s: 32 }) + T(98, R.Y(5) + 12, '5 °C', { ...G, c: bleu, s: 32 }) + T(R.X(17), R.Y(16.3), 'C = 2.88 MJ/K', { ...S, c: vert, s: 36 }) + T(R.X(22), R.Y(2), 'all: G = 40 W/K', { ...S, s: 36 });
}
{
  const R = repere(0, 13, 0, 21.5, { x: 120, y: 100, l: 610, h: 390 });
  const f = (t) => temperature(40, 1.44, 0, t);
  A['20-demain-matin'] = titre('heating off at 22:00') + Lg(...R.p(0, 5), ...R.p(13, 5), bleu, 5, tirets) + R.axes + courbe(R, 0, 13, f, rouge) + [[0, '22:00'], [5, '03:00'], [10, '08:00']].map(([t, h]) => (t ? Lg(...R.p(t, f(t)), ...R.p(t, 0), clair, 5, tirets) : '') + Pt(...R.p(t, f(t)), encre, 14) + T(R.X(t), 540, h, { s: 38 })).join('') + T(R.X(0) + 26, R.Y(20) - 4, '20 °C', { ...S, s: 40 }) + T(R.X(5) + 18, R.Y(f(5)) - 18, '14.10 °C', { ...S, s: 40 }) + T(R.X(10) - 26, R.Y(f(10)) - 34, '10.52 °C', { ...S, s: 46, c: rouge }) + T(106, R.Y(5) + 12, '5 °C', { ...G, c: bleu, s: 32 });
}
{
  // Pièce en deux parties : air et objets légers (0,1 MJ/K), murs et meubles (1,34 MJ/K), 200 W/K entre les deux, 40 W/K vers le dehors.
  const air = [[0, 20]];
  let [a, m] = [20, 20];
  for (let i = 1; i <= 3600; i++) { const q = 200 * (m - a); a += ((q - 40 * (a - 5)) * 10) / 1e5; m -= (q * 10) / 1.34e6; if (i % 20 === 0) air.push([i / 360, a]); }
  const R = repere(0, 10.3, 8, 20.5, { x: 120, y: 100, l: 620, h: 390 });
  A['21-une-seule-temperature'] = titre('one temperature, or two?') + R.axes + courbe(R, 0, 10, (t) => temperature(40, 1.44, 0, t), rouge) + Ch(air.map(([t, v]) => R.p(t, v)), bleu, 8, tirets) + T(R.X(3.3), R.Y(17.4), 'one temperature', { ...S, c: rouge, s: 38 }) + T(R.X(0.6), R.Y(10.3), 'air, when walls lag', { ...S, c: bleu, s: 38 }) + Fl(R.X(2.2), R.Y(11.3), R.X(2.2), R.Y(air[39][1]) + 12, bleu, 5) + T(106, R.Y(20) + 14, '20 °C', { ...G, s: 32 }) + T(R.X(0), 540, '0 h') + T(R.X(5), 540, '5 h') + T(R.X(10), 540, '10 h');
  if (process.env.VOIR) console.log('deux parties : 0,5 h', air[9], '1 h', air[18], '10 h', air.at(-1));
}
{
  const nuage = (x, n, c) => Array.from({ length: n }, (_, i) => Pt(x + 28 + ((i % (n / 10)) + 0.3) * (2800 / n) + 8 * Math.sin(i * 7), 135 + Math.floor(i / (n / 10)) * 26 + 6 * Math.cos(i * 5), c, 7)).join('');
  A['22-diffusion'] = titre('1 in 10 jumps, on each side') + Bx(40, 105, 320, 285, lilas, violet, 6) + Bx(440, 105, 320, 285, '#f7f1fb', violet, 6) + nuage(40, 100, violet) + nuage(440, 60, violet) + T(200, 440, '100', { c: violet, s: 48 }) + T(600, 440, '60', { c: violet, s: 48 }) + Fl(300, 485, 500, 485, violet, 14) + T(285, 499, '10', { ...G, c: violet, s: 44 }) + Fl(480, 530, 300, 530, gris, 8) + T(515, 544, '6', { ...S, s: 44, c: gris }) + T(400, 588, 'balance: 4 to the right', { s: 38 });
}
{
  const m = (x, l, n, h) => Bx(x, 130, l, 270, beton, gris, 0) + T(x + l / 2, 450, n, { s: 40 }) + T(x + l / 2, 275, h, { c: rouge, s: h === '?' ? 90 : 38 });
  A['23-mur-plus-epais'] = titre('when is half of the loss reached?') + m(80, 150, '20 cm', '1.9 h') + m(400, 300, '40 cm', '?') + Fl(300, 195, 235, 195, rouge, 9) + Fl(775, 195, 705, 195, rouge, 9) + T(400, 530, 'outer face: suddenly 5 °C', { c: bleu, s: 38 }) + T(400, 580, 'room side: held at 20 °C', { c: rouge, s: 38 });
}
{
  const m = [[10, 3.5], [20, 13.9], [40, 55.6]];
  A['24-temps-de-diffusion'] = titre('twice as thick: four times longer') + m.map(([l, t], i) => Bx(60, 120 + i * 135, l * 3, 90, beton, gris, 0) + T(60 + l * 3 + 12, 178 + i * 135, `${l} cm`, { ...S, s: 36 }) + Bx(330, 120 + i * 135, t * 5.2, 90, peche, rouge, 0) + T(330 + t * 5.2 + 14, 178 + i * 135, `${t} h`, { ...S, c: rouge, s: 42 })).join('') + T(400, 565, 'L² / α, concrete', { s: 42 });
}
{
  const R = repere(0, 15.5, 0, 112, { x: 120, y: 100, l: 620, h: 390 });
  const f = (h) => 100 * partPerdue(8e-7, 0.2, h * 3600);
  A['25-ordre-de-grandeur'] = titre('L²/α says “hours”, not which one') + R.axes + courbe(R, 0, 15.5, f, rouge) + [[0.918, 10, '10%: 0.9 h'], [1.928, 50, '50%: 1.9 h'], [4.216, 90, '90%: 4.2 h']].map(([t, p, n]) => Pt(...R.p(t, p), encre, 13) + T(R.X(t) + 28, R.Y(p) + (p > 60 ? 28 : 6), n, { ...S, s: 38 })).join('') + Lg(R.X(13.9), R.Y(0), R.X(13.9), R.Y(92), violet, 6, tirets) + T(R.X(13.6), R.Y(24), 'L²/α = 13.9 h', { ...G, c: violet, s: 38 }) + T(R.X(0), 540, '0') + T(R.X(13.9), 540, '13.9 h', { c: violet }) + T(420, 585, 'loss from the room, % of the final loss', { c: gris, s: 30 });
}
{
  const l = (y, a, b) => T(430, y, a, { ...G, s: 44 }) + Fl(450, y - 14, 520, y - 14, violet, 6) + T(540, y, b, { ...S, c: violet, s: 44 });
  A['26-encre'] = titre('calm water, no stirring') + `<path d="M55 200L75 480H205L225 200Z" fill="${ciel}"/>` + Ch([[45, 140], [75, 482], [205, 482], [235, 140]], encre, 7) + `<circle cx="140" cy="235" r="46" fill="${lilas}"/>` + Pt(140, 235, violet, 22) + l(210, '0.1 mm', '15 s') + l(330, '3 mm', '3.7 h') + l(450, '3 cm', '16 days') + T(400, 560, 'in a real cup, the water moves', { c: gris, s: 40 });
}
{
  const c = (x, k, f, a, b, d, e) => Bx(x, 110, 350, 420, f, k) + T(x + 175, 170, a, { c: k, s: 42 }) + T(x + 175, 270, b, { s: 60 }) + T(x + 175, 385, d, { s: 36 }) + T(x + 175, 465, e, { c: rouge, s: 46 });
  A['27-deux-temps'] = titre('two different clocks') + c(35, vert, menthe, 'whole room', 'τ = C / G', 'capacity × 2', 'time × 2') + c(415, '#4a586b', '#eef1f6', 'across a wall', 'L² / α', 'thickness × 2', 'time × 4');
}
export default A;
