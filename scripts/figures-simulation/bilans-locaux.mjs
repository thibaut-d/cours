import { bleu, boite, Bx, Ch, ciel, clair, coche, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { bouffee, tranches } from '../../src/lib/simulateurs/lecons/bilans-locaux.ts';

// Couleurs : chaleur qui passe et température en rouge, dehors, air et vitesse en bleu, ce qui reste (stock) en vert,
// source en violet, béton en gris. La pièce est à gauche, le dehors à droite.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12', beton = '#d5dae2';
const titre = (t, s = 40) => T(400, 58, t, { s });
const poly = (pts, f, b = 'none', e = 4) => `<path d="M${pts.map((q) => q.map((v) => Math.round(v * 10) / 10).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 160, (x) => R.p(x, f(x))), c, e, d);

{
  // Mur vu en coupe, une tranche détachée en couleur.
  F['01-volume'] = titre('choose a region, watch its faces') + Bx(180, 110, 440, 340, beton, gris, 0) + Bx(370, 110, 60, 340, menthe, vert, 0) + Fl(215, 280, 362, 280, rouge, 14) + Fl(438, 280, 585, 280, rouge, 14) +
    T(285, 245, 'in', { c: rouge, s: 44 }) + T(515, 245, 'out', { c: rouge, s: 44 }) + T(90, 290, 'room', { c: rouge, s: 40 }) + T(710, 290, 'outside', { c: bleu, s: 40 }) + T(400, 500, 'slice: 1 cm thick, 20 m²', { c: vert, s: 40 }) + T(400, 560, '500 kg of concrete', { c: vert, s: 40 });
}
{
  const c = (x, t, col, f) => Bx(x, 115, 120, 200, f, col, 6) + T(x + 60, 230, t, { c: col === gris ? encre : col, s: 38 });
  F['02-bilan'] = titre('change = in − out + source') + c(110, '20 °C', gris, beton) + c(340, '19 °C', vert, menthe) + c(570, '12 °C', gris, beton) + Fl(236, 200, 334, 200, rouge, 7) + Fl(466, 200, 564, 200, rouge, 20) +
    T(285, 370, '3,200 W', { c: rouge, s: 42 }) + T(515, 370, '22,400 W', { c: rouge, s: 42 }) + T(400, 470, '3,200 − 22,400 + 0', { s: 48 }) + T(400, 545, '= −19,200 W', { c: vert, s: 54 });
}
F['03-tranche'] = titre('from watts to degrees per second') + boite(60, 110, 680, 100, 'left in the slice: −19,200 W', vert, menthe, 42) + Fl(400, 218, 400, 278, encre, 7) + T(430, 260, '÷ 400,000 J per °C', { ...S, s: 36 }) + boite(60, 288, 680, 100, '−0.048 °C per second', rouge, peche, 48) + Fl(400, 396, 400, 456, encre, 7) + T(430, 438, '× 60 s', { ...S, s: 36 }) + boite(60, 466, 680, 100, '−2.9 °C per minute', rouge, peche, 48);
{
  F['04-predire'] = titre('as much comes in as goes out') + suite(0, 19, 19, (i) => Bx(200 + i * 20, 130, 20, 280, Math.round(i) === 0 ? peche : beton, gris, 0)).join('') + Fl(40, 270, 190, 270, rouge, 16) + Fl(610, 270, 760, 270, rouge, 16) + T(108, 225, '2,400 W', { c: rouge, s: 40 }) + T(690, 225, '2,400 W', { c: rouge, s: 40 }) +
    Lg(210, 420, 210, 462, rouge, 5) + T(210, 505, 'first slice: ?', { c: rouge, s: 44 }) + T(540, 505, 'start: 20 °C', { s: 40 }) + T(400, 572, '20 slices, no source', { c: gris, s: 36 });
}
{
  const R = repere(0, 20, 10, 30, { x: 110, y: 100, l: 620, h: 390 }), P = tranches(2400, 2400, 0);
  const t = (i) => Ch(P[i].map((y, k) => R.p(k + 0.5, y)), i === 36 ? rouge : '#dd9a80', i === 36 ? 9 : 6);
  F['05-local'] = titre('whole wall: 0 W. First slice: not 0') + R.axes + Lg(...R.p(0, 20), ...R.p(20, 20), gris, 6, tirets) + t(6) + t(36) + Pt(...R.p(0.5, P[36][0]), rouge, 13) + Pt(...R.p(19.5, P[36][19]), rouge, 13) +
    T(R.X(1.4), R.Y(27) - 4, '27.0 °C after 6 h', { ...S, c: rouge, s: 38 }) + T(R.X(18.6), R.Y(13) + 38, '13.0 °C', { ...G, c: rouge, s: 38 }) + T(R.X(1), R.Y(20) + 48, 'mean: 20 °C', { ...S, s: 38 }) + T(98, R.Y(20) + 11, '20', { ...G, s: 32 }) + T(R.X(0), 535, 'room', { ...S, c: rouge, s: 36 }) + T(R.X(20), 535, 'outside', { ...G, c: bleu, s: 36 }) + Lg(R.X(17), R.Y(21.6), R.X(17), R.Y(18.6), '#b5583a', 4) + T(R.X(17), R.Y(22), 'after 1 h', { c: '#b5583a', s: 36 });
}
{
  const g = (y, t, s, sens, c) => Bx(300, y, 200, 130, beton, gris, 0) + (sens > 0 ? Fl(150, y + 65, 650, y + 65, c, 14) : Fl(650, y + 65, 150, y + 65, c, 14)) + T(675, y + 78, s, { ...S, c, s: 50 }) + T(400, y + 172, t, { s: 36 });
  F['06-densite'] = titre('j: watts per square metre, with a sign') + g(105, '2,400 W over 20 m²: j = +120 W/m²', '+', 1, rouge) + g(320, 'the other way: j = −120 W/m²', '−', -1, bleu) + Fl(230, 570, 480, 570, encre, 6) + T(500, 581, 'x', { ...S, s: 40 });
}
{
  const R = repere(0.06, 0.16, 0, 240, { x: 90, y: 105, l: 650, h: 375 }), j = (x) => 9000 * x * x;
  const pale = [[0.14, '#c9694a'], [0.12, '#c9694a']];
  F['07-limite'] = titre('shrink the slice: a slope is left') + R.axes + pale.map(([x, c]) => Lg(...R.p(0.1, 90), ...R.p(x, j(x)), c, 6) + Pt(...R.p(x, j(x)), c, 11)).join('') + courbe(R, 0.06, 0.16, j, rouge) + Lg(...R.p(0.07, 36), ...R.p(0.15, 180), encre, 6, tirets) + Pt(...R.p(0.1, 90), encre, 14) +
    T(R.X(0.1) + 16, R.Y(90) + 40, 'x = 10 cm', { ...S, s: 36 }) + T(R.X(0.063), R.Y(205), '4 cm: 2,160 W/m³', { ...S, s: 36, c: '#b5583a' }) + T(R.X(0.063), R.Y(177), '1 cm: 1,890 W/m³', { ...S, s: 36, c: '#b5583a' }) + T(R.X(0.063), R.Y(149), 'limit: 1,800 W/m³', { ...S, s: 40 }) + T(R.X(0.146), R.Y(214), 'j', { ...G, c: rouge, s: 48 }) + T(400, 540, 'depth x →', { c: gris, s: 36 });
}
{
  // Cube en perspective cavalière, trois paires de faces.
  const [x, y, c, d] = [290, 210, 210, 80];
  const cube = poly([[x, y], [x + d, y - d], [x + c + d, y - d], [x + c, y]], '#eef7f3', vert, 5) + poly([[x + c, y], [x + c + d, y - d], [x + c + d, y + c - d], [x + c, y + c]], '#c5ebdd', vert, 5) + Bx(x, y, c, c, menthe, vert, 0);
  F['08-trois-paires'] = titre('three pairs of faces, one balance') + Fl(190, 300, 284, 300, rouge, 12) + cube + Fl(585, 285, 680, 285, rouge, 12) + Fl(395, 515, 395, 426, bleu, 12) + Fl(435, 165, 435, 80, bleu, 12) + Fl(195, 500, 283, 412, violet, 12) + Fl(566, 134, 640, 60 + 24, violet, 12) +
    T(150, 285, 'x', { c: rouge, s: 46 }) + T(430, 500, 'z', { ...S, c: bleu, s: 46 }) + T(170, 535, 'y', { c: violet, s: 46 }) + T(395, 330, 'out − in', { c: vert, s: 42 }) + T(400, 580, 'per m³, that is div j', { s: 44 });
}
{
  const grains = (x, n, k) => Array.from({ length: n }, (_, i) => Pt(x + 22 + (i % k) * 32 + ((Math.floor(i / k) % 2) * 14), 200 + Math.floor(i / k) * 40, bleu, 7)).join('');
  F['09-continuite'] = titre('mass follows the same balance') + Lg(40, 165, 760, 165, encre, 6) + Lg(40, 385, 760, 385, encre, 6) + Bx(290, 168, 220, 214, menthe, vert, 0) + grains(300, 30, 6) + Fl(70, 275, 280, 275, bleu, 16) + Fl(520, 275, 640, 275, bleu, 8) +
    T(160, 235, 'ρ · v: 2.4', { c: bleu, s: 40 }) + T(640, 235, 'ρ · v: 1.8', { c: bleu, s: 40 }) + T(400, 440, 'more comes in: ρ rises', { c: vert, s: 44 }) + T(400, 135, 'air, along a duct', { c: gris, s: 34 }) + T(400, 520, 'ρ · v in kg per m² and per s', { s: 40 });
}
{
  const R = repere(0, 1.05, 1.1, 1.5, { x: 120, y: 110, l: 600, h: 370 });
  F['10-accumuler'] = titre('if the air could not rise…') + R.axes + courbe(R, 0, 1, (t) => 1.2 * Math.exp(0.2 * t), bleu, 9) + Lg(...R.p(0, 1.2), ...R.p(1, 1.44), gris, 5, tirets) + Pt(...R.p(0, 1.2), encre, 13) + Pt(...R.p(1, 1.2 * Math.exp(0.2)), encre, 13) +
    T(100, R.Y(1.2) + 12, '1.2', { ...G, s: 36 }) + T(R.X(0.97), R.Y(1.466) - 14, '1.47 kg/m³', { ...G, c: bleu, s: 44 }) + T(R.X(0.42), R.Y(1.22), '+22% in one second', { ...S, s: 40 }) + T(R.X(0), 530, '0 s') + T(R.X(1), 530, '1 s') + T(400, 580, 'density where div v = −0.2 per s', { c: gris, s: 34 });
}
{
  const bord = (s) => Ch([[50, 280 - s * 130], [340, 280 - s * 130], [450, 280 - s * 42], [750, 280 - s * 42]], encre, 8);
  F['11-incompressible'] = titre('constant density: same flow everywhere') + `<path d="M50 150H340L450 238H750V322H450L340 410H50Z" fill="${ciel}"/>` + bord(1) + bord(-1) + Fl(110, 280, 190, 280, bleu, 14) + Fl(480, 280, 730, 280, bleu, 14) +
    T(195, 225, '0.04 m²', { s: 40 }) + T(195, 355, '0.1 m/s', { c: bleu, s: 42 }) + T(600, 215, '0.01 m²', { s: 40 }) + T(600, 380, '0.4 m/s', { c: bleu, s: 42 }) + T(400, 490, 'area ÷ 4, speed × 4', { s: 48 }) + T(400, 560, 'div v = 0', { c: vert, s: 50 });
}
{
  const spire = suite(0, 11, 11, (i) => Pt(285 + (Math.round(i) % 4) * 77, 170 + Math.floor(Math.round(i) / 4) * 95, violet, 15)).join('');
  F['12-source'] = titre('heat made inside: a source') + Bx(230, 110, 340, 300, beton, gris, 0) + spire + T(400, 455, '480 W spread in 4 m³', { s: 42 }) + T(400, 520, 'p = +120 W/m³', { c: violet, s: 50 }) + T(110, 260, 'p > 0:', { c: violet, s: 38 }) + T(110, 308, 'source', { c: violet, s: 38 }) + T(690, 260, 'p &lt; 0:', { c: bleu, s: 38 }) + T(690, 308, 'sink', { c: bleu, s: 38 }) + T(400, 575, 'heating wires in the wall', { c: gris, s: 34 });
}
{
  const l = (y, a, b, c, f) => Bx(40, y, 720, 105, f, c) + T(65, y + 66, a, { ...S, c, s: 40 }) + T(735, y + 66, b, { ...G, s: 40 });
  F['13-ingredients'] = titre('three ingredients') + l(95, 'balance', '∂e/∂t = −∂j/∂x', vert, menthe) + l(225, 'storage', 'e = ρ · c · T', bleu, ciel) + l(355, 'Fourier’s law', 'j = −λ · ∂T/∂x', rouge, peche) + T(400, 515, 'the first is a law of nature,', { s: 36 }) + T(400, 560, 'the other two describe the material', { s: 36 });
}
{
  const l = (y, t, c, f) => boite(50, y, 700, 84, t, c, f, 40), n = (y, t) => Fl(180, y, 180, y + 44, encre, 6) + T(210, y + 34, t, { ...S, s: 32, c: gris });
  F['14-equation'] = titre('put them together') + l(85, 'ρ · c · ∂T/∂t = −∂j/∂x', vert, menthe) + n(172, 'replace j') + l(220, 'ρ · c · ∂T/∂t = ∂/∂x (λ · ∂T/∂x)', rouge, peche) + n(307, 'λ constant') + l(355, 'ρ · c · ∂T/∂t = λ · ∂²T/∂x²', rouge, peche) + n(442, 'divide by ρ · c') + l(490, '∂T/∂t = α · ∂²T/∂x²', encre, '#eef1f6');
}
{
  const l = (i, a, b) => Bx(40, 105 + i * 112, 720, 90, i % 2 ? '#f1f5fb' : menthe, clair, 10) + coche(80, 152 + i * 112) + T(115, 163 + i * 112, a, { ...S, s: 36 }) + T(740, 163 + i * 112, b, { ...G, c: rouge, s: 34 });
  F['15-hypotheses'] = titre('what the short form assumes') + l(0, 'λ constant', 'else: keep ∂/∂x (λ…)') + l(1, 'ρ, c constant', 'else: melting, drying') + l(2, 'no source', 'else: + p / (ρ · c)') + l(3, 'nothing flows', 'else: + transport');
}
{
  const X = (i) => 170 + i * 230, Y = (v) => 440 - (v - 10) * 31;
  F['16-courbure'] = titre('two ways, one number') + Ch([[X(0), Y(20)], [X(1), Y(19)], [X(2), Y(12)]], rouge, 8) + Lg(X(0), Y(20), X(2), Y(12), gris, 5, tirets) + [[0, 20], [1, 19], [2, 12]].map(([i, v]) => Pt(X(i), Y(v), i === 1 ? encre : rouge, 15)).join('') + Fl(X(1), Y(19) + 20, X(1), Y(16) - 4, bleu, 8) +
    T(X(0) - 24, Y(20) + 12, '20 °C', { ...G, s: 34 }) + T(X(1) + 22, Y(19) - 8, '19 °C', { ...S, s: 38 }) + T(X(2) + 24, Y(12) + 12, '12 °C', { ...S, s: 36 }) + T(X(1) - 26, Y(15.2), 'mean of the two: 16', { ...G, c: '#4a586b', s: 34 }) + T(400, 460, 'balance: −19,200 / 400,000', { c: vert, s: 38 }) + T(400, 512, 'curvature: α × (−6) / (0.01)²', { c: rouge, s: 38 }) + T(400, 572, 'both: −0.048 °C per second', { s: 44 });
}
{
  const R = repere(0, 0.2, 0, 24, { x: 130, y: 100, l: 540, h: 250 });
  F['17-lambda'] = titre('straight profile, yet it cools') + `<defs><linearGradient id="g"><stop offset="0" stop-color="#eef1f6"/><stop offset="1" stop-color="#aeb8c7"/></linearGradient></defs><rect x="130" y="100" width="540" height="250" fill="url(#g)"/>` + Lg(...R.p(0, 20), ...R.p(0.2, 5), rouge, 9) + Fl(30, 390, 125, 390, rouge, 9) + Fl(676, 390, 771, 390, rouge, 15) +
    T(118, R.Y(20) + 12, '20 °C', { ...G, c: rouge, s: 34 }) + T(682, R.Y(5) + 12, '5 °C', { ...S, c: bleu, s: 34 }) + T(150, 330, 'λ = 1.4', { ...S, s: 38 }) + T(650, 140, 'λ = 1.8', { ...G, s: 38 }) + T(35, 450, '105 W/m² in', { ...S, c: rouge, s: 38 }) + T(765, 450, '135 W/m² out', { ...G, c: rouge, s: 38 }) + T(400, 540, '−0.27 °C per hour, everywhere', { s: 44 });
}
{
  const n = [[5, 0.0827], [10, 0.0197], [20, 0.0049]], h = (v) => v * 3800;
  F['18-accord'] = titre('thinner slices, closer to the exact') + n.map(([k, e], i) => { const x = 110 + i * 220; return Bx(x, 450 - h(e), 140, h(e), i === 2 ? menthe : peche, i === 2 ? vert : rouge, 4) + T(x + 70, 450 - h(e) - 18, `${e.toFixed(3)} °C`, { s: 38 }) + T(x + 70, 500, `${k} slices`, { s: 38 }); }).join('') + Lg(70, 453, 730, 453, gris, 5) + T(560, 180, 'slices × 2:', { s: 40 }) + T(560, 230, 'gap ÷ 4', { c: vert, s: 48 }) + T(400, 570, 'largest gap after 2 hours', { c: gris, s: 36 });
}
{
  const g = (y) => Lg(40, y, 760, y, encre, 7);
  F['19-advection'] = titre('the air moves, its heat goes with it') + `<defs><linearGradient id="h"><stop offset="0" stop-color="#e4efff"/><stop offset="1" stop-color="#ffc9ae"/></linearGradient></defs><rect x="40" y="130" width="720" height="190" fill="url(#h)"/>` + g(130) + g(320) + Bx(350, 134, 100, 182, 'none', encre, 0) + Fl(225, 225, 340, 225, bleu, 13) + Fl(460, 225, 575, 225, bleu, 13) +
    T(130, 238, '20 °C', { c: bleu, s: 42 }) + T(665, 238, '24 °C', { c: rouge, s: 42 }) + T(400, 375, 'v = 0.1 m/s', { c: bleu, s: 44 }) + T(400, 440, 'cooler air comes in, warmer air goes out', { s: 36 }) + T(400, 510, '−0.1 m/s × 4 °C per metre', { s: 42 }) + T(400, 572, '= −0.4 °C per second', { c: vert, s: 46 });
}
{
  const R = repere(0, 10, 0, 11, { x: 60, y: 110, l: 690, h: 350 }), b = (t) => (x) => bouffee(x, t, 0.1, 0);
  F['20-decalage'] = titre('it moves without changing shape') + R.axes + courbe(R, 0, 10, b(0), gris, 8, tirets) + courbe(R, 0, 10, b(50), rouge, 9) + Fl(R.X(3.1), R.Y(5), R.X(6), R.Y(5), bleu, 11) + T(R.X(4.5), R.Y(5.9), 'v · t = 5 m', { c: bleu, s: 44 }) + T(R.X(2), R.Y(10) - 16, 'start', { c: '#4a586b', s: 40 }) + T(R.X(7), R.Y(10) - 16, 'after 50 s', { c: rouge, s: 40 }) + T(R.X(2), 505, '2 m') + T(R.X(7), 505, '7 m') + T(400, 570, 'T(x, t) = T₀(x − v · t)', { s: 46 });
}
{
  const R = repere(0, 12, 0, 11, { x: 60, y: 110, l: 690, h: 350 });
  F['21-bouffee'] = titre('carried along, and spreading') + R.axes + Lg(...R.p(7, 0), ...R.p(7, 10.6), encre, 6, '4 12') + courbe(R, 0, 12, (x) => bouffee(x, 0, 0.1, 0.01), gris, 8, tirets) + courbe(R, 0, 12, (x) => bouffee(x, 50, 0.1, 0.01), rouge, 9) + T(R.X(2), R.Y(10) - 16, 'start', { c: '#4a586b', s: 40 }) + T(R.X(7) + 16, R.Y(9.6), 'sensor', { ...S, s: 40 }) + T(R.X(8.1), R.Y(3.2), '2.46 m wide', { ...S, c: rouge, s: 40 }) + T(R.X(8.1), R.Y(4.6), 'at 0.1 m/s:', { ...S, c: rouge, s: 40 }) + T(R.X(2), 505, '2 m') + T(R.X(7), 505, '7 m') + T(400, 570, 'at 0.2 m/s: ? m wide', { s: 48 });
}
{
  const p = (x, t, c, f) => Bx(x, 95, 350, 385, f, c) + T(x + 175, 150, t, { c, s: 42 });
  const z = (x) => repere(0, 10, 0, 11, { x: x + 25, y: 190, l: 300, h: 160 });
  const [a, b] = [z(35), z(415)];
  F['22-ensemble'] = titre('5 m to cross, in still or moving air') + p(35, 'transport', bleu, ciel) + p(415, 'diffusion', rouge, peche) + courbe(a, 0, 10, (x) => bouffee(x, 0, 0.1, 0), gris, 5, '10 9') + courbe(a, 0, 10, (x) => bouffee(x, 50, 0.1, 0), bleu, 7) + courbe(b, 0, 10, (x) => bouffee(x + 2 - 5, 0, 0.1, 0), gris, 5, '10 9') + courbe(b, 0, 10, (x) => bouffee(x + 2 - 5, 100, 0.0000001, 0.01), rouge, 7) +
    T(210, 405, 'L / v', { s: 44 }) + T(210, 458, '50 s', { c: bleu, s: 50 }) + T(590, 405, 'L² / α', { s: 44 }) + T(590, 458, '15 days', { c: rouge, s: 50 }) + T(400, 540, 'α = 0.000019 m²/s, air without swirls', { c: gris, s: 34 });
}
{
  const c = (x, k, n, t, col, f) => Bx(x, 330 - k, k, k, f, col, 0) + n.map(([a, b]) => Pt(x + a * k, 330 - k + b * k, col, 5)).join('') + t.map((u, i) => T(x + k / 2, 380 + i * 48, u, { s: i ? 38 : 40, c: i ? col : encre })).join('');
  const vdc = (i, b) => { let [f, r] = [1, 0]; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const nuage = (n) => Array.from({ length: n }, (_, i) => [0.05 + 0.9 * vdc(i + 1, 2), 0.05 + 0.9 * vdc(i + 1, 3)]);
  F['23-milieu'] = titre('molecules in cubes of air, not to scale') + c(80, 130, nuage(25), ['10 nm', 'about 25', '± 20%'], rouge, peche) + c(320, 170, nuage(180), ['100 nm', '25,000', '± 0.6%'], vert, menthe) + `<rect x="560" y="120" width="190" height="210" fill="${bleu}" opacity=".75"/>` + T(655, 380, '1 µm', { s: 40 }) + T(655, 428, '25 million', { s: 38, c: bleu }) + T(655, 476, '± 0.02%', { s: 38, c: bleu });
}
{
  const y0 = 400, h = 230;
  F['24-viscosite'] = titre('layers of fluid rub against each other') + Bx(60, y0 - h - 45, 680, 40, beton, gris, 0) + Bx(60, y0 + 5, 680, 40, beton, gris, 0) + [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => (f ? Fl(230, y0 - f * h, 230 + f * 300, y0 - f * h, bleu, 8) : '')).join('') + Lg(230, y0, 530, y0 - h, clair, 5, tirets) + Fl(70, y0 - h - 72, 200, y0 - h - 72, rouge, 9) + T(220, y0 - h - 60, 'plate pulled at 0.1 m/s', { ...S, c: rouge, s: 36 }) + T(138, 300, '1 mm', { ...G, s: 34 }) + Fl(160, 300, 160, 174, encre, 5) + Fl(160, 300, 160, 398, encre, 5) + T(560, 330, 'slope:', { ...S, c: bleu, s: 38 }) + T(560, 375, '100 per s', { ...S, c: bleu, s: 38 }) + T(400, 500, 'force per m² = η × slope', { s: 46 }) + T(400, 565, 'water 0.10 Pa, honey 200 to 1,000 Pa', { c: gris, s: 36 });
}
{
  const l = (y, a, b, c, col, f) => Bx(30, y, 740, 110, f, col) + T(50, y + 68, a, { ...S, c: col, s: 38 }) + T(355, y + 68, b, { s: 34 }) + T(752, y + 68, c, { ...G, s: 34 });
  F['25-cinematique'] = titre('the same story twice') + l(95, 'heat', 'j = −λ · ∂T/∂x', 'α = λ / (ρ · c)', rouge, peche) + l(225, 'motion', 'stress = η · ∂v/∂z', 'ν = η / ρ', bleu, ciel) + T(210, 430, 'air: ν = 15', { c: bleu, s: 46 }) + T(590, 430, 'water: ν = 1', { c: bleu, s: 46 }) + T(400, 510, 'in millionths of m²/s', { c: gris, s: 38 });
}
{
  F['26-navier-stokes'] = titre('same recipe, for motion') + Bx(290, 200, 220, 190, menthe, vert, 0) + T(400, 290, 'momentum', { c: vert, s: 34 }) + T(400, 335, 'of the fluid', { c: vert, s: 34 }) + Fl(90, 295, 280, 295, bleu, 12) + T(165, 255, 'carried in', { c: bleu, s: 38 }) + Fl(520, 295, 710, 295, bleu, 12) + T(630, 255, 'carried out', { c: bleu, s: 38 }) + Fl(330, 105, 330, 192, rouge, 11) + T(315, 145, 'pressure', { ...G, c: rouge, s: 38 }) + Fl(400, 150, 500, 150, violet, 11) + T(520, 162, 'viscosity', { ...S, c: violet, s: 38 }) + Fl(400, 398, 400, 480, encre, 11) + T(425, 455, 'weight', { ...S, s: 38 }) + T(400, 560, 'Navier–Stokes equations', { s: 50 });
}
export default F;
