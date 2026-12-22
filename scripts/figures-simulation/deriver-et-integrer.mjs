import { bleu, boite, Bx, Ch, ciel, clair, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { position as p, vitesse as v } from '../../src/lib/simulateurs/lecons/deriver-et-integrer.ts';

// Couleurs : position en bleu, vitesse en vert, tangentes et pentes en violet, pièce en rouge.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const poly = (pts, f, b = 'none', e = 3) => `<path d="M${pts.map((q) => q.map((n) => Math.round(n * 10) / 10).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 120, (x) => R.p(x, f(x))), c, e, d);
/** Tangente en a, de a − k à a + k. */
const tang = (R, a, y, m, k, e = 7, d = '') => Lg(...R.p(a - k, y - m * k), ...R.p(a + k, y + m * k), violet, e, d);
const titre = (t, s = 40) => T(400, 58, t, { s });
const aire = (R, a, b, f, c) => poly([R.p(a, 0), ...suite(a, b, 80, (x) => R.p(x, f(x))), R.p(b, 0)], c);
const rect = (R, a, b, h, f = menthe, c = vert) => poly([R.p(a, 0), R.p(a, h), R.p(b, h), R.p(b, 0)], f, c);

{
  const R = repere(0, 20, 0, 210, { x: 80, y: 100, l: 660, h: 390 });
  const c = R.axes + courbe(R, 0, 20, p, bleu);
  A['01-vitesse-moyenne'] = titre('average speed = slope of the line') + c + Lg(...R.p(5, p(5)), ...R.p(10, p(5)), encre, 5, tirets) + Lg(...R.p(10, p(5)), ...R.p(10, p(10)), encre, 5, tirets) + Lg(...R.p(5, p(5)), ...R.p(10, p(10)), violet, 9) + Pt(...R.p(5, p(5)), bleu, 14) + Pt(...R.p(10, p(10)), bleu, 14) +
    T(R.X(7.5), R.Y(p(5)) + 42, '5 s', { s: 38 }) + T(R.X(10) + 16, R.Y(60), '68.75 m', { ...S, s: 38 }) + T(R.X(6.7), R.Y(84), '13.75 m/s', { ...G, c: violet, s: 42 }) + T(R.X(15.2), R.Y(190), 'position', { ...G, c: bleu, s: 38 }) +
    T(R.X(5), 540, '5 s') + T(R.X(10), 540, '10 s') + T(R.X(20) - 10, 540, '20 s');
}
{
  const R = repere(0, 5.4, 10.4, 14, { x: 150, y: 110, l: 590, h: 370 });
  const m = (h) => 11.25 + 0.75 * h - 0.05 * h * h;
  A['02-limite'] = titre('shrink h: the speed settles') + R.axes + courbe(R, 0, 5.2, m, violet, 5, '4 14') + Lg(...R.p(0, 11.25), ...R.p(5.4, 11.25), vert, 5, tirets) + [5, 2, 1, 0.5].map((h) => Pt(...R.p(h, m(h)), violet, 14)).join('') +
    `<circle cx="${R.X(0)}" cy="${R.Y(11.25)}" r="14" fill="#fff" stroke="${vert}" stroke-width="6"/>` + T(R.X(5) - 26, R.Y(m(5)) - 14, '13.75 m/s', { ...G, c: violet, s: 40 }) + T(R.X(2) - 20, R.Y(m(2)) - 16, '12.55', { ...G, c: violet, s: 40 }) +
    T(R.X(5.4), R.Y(11.25) + 44, 'limit: 11.25 m/s', { ...G, c: vert, s: 40 }) + T(R.X(0), 535, 'h = 0') + T(R.X(1), 535, '1 s') + T(R.X(2), 535, '2 s') + T(R.X(5), 535, '5 s') + Fl(R.X(4.2), 562, R.X(2.6), 562, encre, 6);
}
{
  const R = repere(0, 12, 0, 140, { x: 40, y: 130, l: 330, h: 350 });
  const Z = repere(4.5, 5.5, p(5) - 6.5, p(5) + 6.5, { x: 430, y: 130, l: 330, h: 350 });
  A['03-tangente'] = titre('zoom in: the curve looks straight') + R.axes + courbe(R, 0, 12, p, bleu) + tang(R, 5, p(5), 11.25, 4, 6) + `<circle cx="${R.X(5)}" cy="${R.Y(p(5))}" r="30" fill="none" stroke="${encre}" stroke-width="5"/>` + Fl(R.X(5) + 34, R.Y(p(5)) + 6, 424, R.Y(p(5)) + 6, encre, 5) +
    Bx(430, 130, 330, 350, '#fff', encre, 8) + courbe(Z, 4.5, 5.5, p, bleu, 16) + tang(Z, 5, p(5), 11.25, 0.5, 5, tirets) + Pt(...Z.p(5, p(5)), encre, 13) + T(R.X(9), R.Y(122), 'position', { ...G, c: bleu, s: 34 }) + T(R.X(5), 530, 't = 5 s') +
    T(620, 420, 'tangent', { ...S, a: 'middle', c: violet, s: 36 }) + T(595, 530, 'slope = 11.25 m/s', { c: violet, s: 36 });
}
{
  const R = repere(0, 20, 0, 210, { x: 150, y: 85, l: 590, h: 215 }), V = repere(0, 20, 0, 17, { x: 150, y: 345, l: 590, h: 175 });
  A['04-fonction-derivee'] = titre('each slope becomes a point', 38) + [5, 10, 15].map((t) => Lg(R.X(t), R.Y(p(t)), V.X(t), V.Y(0), clair, 4, '6 10')).join('') + R.axes + V.axes + courbe(R, 0, 20, p, bleu, 7) + courbe(V, 0, 20, v, vert, 7) +
    [5, 10, 15].map((t) => tang(R, t, p(t), v(t), 1.8, 8) + Pt(...V.p(t, v(t)), violet, 12)).join('') + T(136, 180, 'p (m)', { ...G, c: bleu, s: 36 }) + T(136, 410, 'v (m/s)', { ...G, c: vert, s: 32 }) +
    T(V.X(5) - 14, V.Y(v(5)) - 14, '11.25', { ...G, c: vert, s: 32 }) + halo(T(V.X(10), V.Y(6.5), '15', { c: vert, s: 36 })) + T(V.X(15) + 14, V.Y(v(15)) - 14, '11.25', { ...S, c: vert, s: 32 }) + T(V.X(10), 562, '10 s') + T(V.X(20) - 10, 562, '20 s');
}
{
  const R = repere(-3, 3, -0.4, 3.2, { x: 80, y: 100, l: 640, h: 384 });
  A['05-point-anguleux'] = titre('a corner: no single slope') + Lg(R.X(-3), R.Y(0), R.X(3), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(-0.3), R.X(0), R.Y(3.1), gris, 4) + Ch([R.p(-2.8, 2.8), R.p(0, 0), R.p(2.8, 2.8)], bleu, 9) + Pt(...R.p(0, 0), rouge, 16) +
    T(R.X(-1.1), R.Y(2.2), 'slope −1', { c: violet, s: 42 }) + T(R.X(1.1), R.Y(2.2), 'slope +1', { c: violet, s: 42 }) + T(R.X(2.15), R.Y(1.05), 'y = |x|', { c: bleu, s: 42 }) + T(400, 550, 'x = 0: no derivative', { c: rouge, s: 42 });
}
{
  const [x, y, k, h] = [190, 130, 300, 70];
  A['06-puissance'] = titre('a square of side x grows by h') + Bx(x, y, k, k, ciel, bleu, 0) + Bx(x + k, y, h, k, lilas, violet, 0) + Bx(x, y + k, k, h, lilas, violet, 0) + Bx(x + k, y + k, h, h, peche, rouge, 0) + T(x + k / 2, y + k / 2 + 18, 'x²', { c: bleu, s: 60 }) +
    T(x + k + h / 2, y + k / 2, 'x·h', { c: violet, s: 34 }) + T(x + k / 2, y + k + 47, 'x·h', { c: violet, s: 38 }) + T(x + k + h / 2, y + k + 47, 'h²', { c: rouge, s: 38 }) + T(x - 24, y + k / 2 + 12, 'x', { ...G, s: 46 }) + T(x - 24, y + k + 48, 'h', { ...G, s: 40 }) +
    T(590, 240, 'gain ÷ h', { ...S, s: 38 }) + T(590, 296, '= 2x + h', { ...S, s: 38 }) + T(400, 565, 'when h goes to 0: slope 2x', { c: violet, s: 42 });
}
{
  const l = (y, a, b, t) => boite(40, y, 270, 100, a, bleu, ciel, 42) + Fl(330, y + 50, 465, y + 50) + T(398, y + 28, t, { c: gris, s: 28 }) + boite(485, y, 275, 100, b, vert, menthe, 42);
  A['07-somme'] = titre('one piece at a time') + T(175, 128, 'position p', { c: bleu, s: 38 }) + T(622, 128, 'speed v', { c: vert, s: 38 }) + l(160, '1.5 · t²', '1.5 × 2t', 'slope') + l(310, '− 0.05 · t³', '− 0.05 × 3t²', 'slope') + T(400, 510, 'v = 3 · t − 0.15 · t²', { c: vert, s: 48 });
}
{
  const [x, y, L, H, dl, dh] = [150, 170, 390, 250, 75, 65];
  A['08-produit'] = titre('both sides grow: two strips') + Bx(x, y, L, H, ciel, bleu, 0) + Bx(x + L, y, dl, H, lilas, violet, 0) + Bx(x, y + H, L, dh, menthe, vert, 0) + Bx(x + L, y + H, dl, dh, '#fff', gris, 0) + T(x + L / 2, y + H / 2 + 12, 'f · g', { c: bleu, s: 56 }) + T(x + L / 2, y - 20, 'f = 6 m', { s: 38 }) + T(x - 14, y + H / 2 + 12, 'g = 4 m', { ...G, s: 32 }) +
    T(x + L + dl + 16, y + H / 2 - 6, '+ f′ · g', { ...S, c: violet, s: 38 }) + T(x + L / 2, y + H + 45, '+ f · g′', { c: vert, s: 38 }) + T(400, 560, 'corner: too small to count', { c: gris, s: 36 }) + Fl(x + L + dl / 2, 525, x + L + dl / 2, y + H + dh - 22, gris, 5);
}
{
  const c = (t) => (12 + t) / (2 + 0.5 * t);
  const R = repere(0, 16, 0, 6.6, { x: 110, y: 110, l: 630, h: 380 });
  A['09-quotient'] = titre('salt ÷ water, at each minute') + R.axes + courbe(R, 0, 16, c, bleu) + tang(R, 4, 4, -0.25, 3.6) + Lg(R.X(4), R.Y(4), R.X(4), R.Y(0), clair, 4, tirets) + Pt(...R.p(4, 4), bleu, 14) + T(96, R.Y(6) + 12, '6 g/L', { ...G, s: 30 }) + T(R.X(4) + 12, R.Y(4) - 30, '4 g/L', { ...S, c: bleu, s: 40 }) +
    T(R.X(6), R.Y(1.6), 'slope −0.25', { ...S, c: violet, s: 42 }) + T(R.X(6), R.Y(0.75), 'g/L per minute', { ...S, c: violet, s: 36 }) + T(R.X(4), 540, '4 min') + T(R.X(16) - 20, 540, '16 min') + T(R.X(0), 540, '0');
}
{
  const R = repere(-2, 2, 0, 5, { x: 90, y: 90, l: 380, h: 475 });
  A['10-exponentielle'] = T(400, 52, 'slope = height', { s: 42 }) + R.axes.replace(/<line[^>]*>$/, '') + Lg(R.X(0), R.Y(0), R.X(0), R.Y(5), gris, 4) + courbe(R, -2, Math.log(5), Math.exp, bleu) + tang(R, 0, 1, 1, 0.85) + tang(R, 1, Math.E, Math.E, 0.6) + Pt(...R.p(0, 1), bleu, 13) + Pt(...R.p(1, Math.E), bleu, 13) +
    T(R.X(1) + 50, R.Y(Math.E) + 2, 'height 2.72', { ...S, c: bleu, s: 40 }) + T(R.X(1) + 50, R.Y(Math.E) + 50, 'slope 2.72', { ...S, c: violet, s: 40 }) + T(R.X(1) + 50, R.Y(1) - 6, 'height 1', { ...S, c: bleu, s: 40 }) + T(R.X(1) + 50, R.Y(1) + 42, 'slope 1', { ...S, c: violet, s: 40 }) + Lg(R.X(0) + 24, R.Y(1), R.X(1) + 38, R.Y(1), clair, 4, '6 10') + T(R.X(-1.2), R.Y(0.75), 'eˣ', { c: bleu, s: 54 });
}
A['11-composee'] = titre('one step inside another') + boite(30, 150, 150, 110, 't', encre, '#f1f5fb', 50) + Fl(192, 205, 262, 205) + boite(275, 150, 200, 110, 'u = −t/10', violet, lilas, 36) + Fl(487, 205, 557, 205) + boite(570, 150, 200, 110, '15 · eᵘ', rouge, peche, 42) +
  T(227, 330, '× (−0.1)', { c: violet, s: 44 }) + T(522, 330, '× 15 · eᵘ', { c: rouge, s: 44 }) + Lg(227, 275, 227, 290, gris, 4) + Lg(522, 275, 522, 290, gris, 4) + T(400, 410, 'multiply the two slopes', { s: 40 }) + T(400, 510, 'D′ = −1.5 · e<tspan dy="-18" font-size="34">−t/10</tspan>', { c: rouge, s: 52 });
{
  const m = 100, X = (x) => 100 + x * 100;
  const Y1 = (y) => 190 - y * m, Y2 = (y) => 440 - y * m;
  const pts = [[0, 1, '1'], [Math.PI / 2, 0, '0'], [Math.PI, -1, '−1']];
  A['12-sinus'] = Lg(100, 190, 740, 190, gris, 4) + Lg(100, 440, 740, 440, gris, 4) + pts.map(([x]) => Lg(X(x), 200, X(x), Y2(Math.cos(x)), clair, 4, '6 10')).join('') + Ch(suite(0, 6.283, 100, (x) => [X(x), Y1(Math.sin(x))]), bleu, 8) + Ch(suite(0, 6.283, 100, (x) => [X(x), Y2(Math.cos(x))]), vert, 8) +
    pts.map(([x, s]) => { const k = 55 / Math.hypot(1, s); return Lg(X(x) - k, Y1(Math.sin(x)) + s * k, X(x) + k, Y1(Math.sin(x)) - s * k, violet, 8) + Pt(X(x), Y2(s), violet, 12); }).join('') +
    T(92, 146, '1', { ...G, c: violet, s: 38 }) + T(X(Math.PI / 2), 68, '0', { c: violet, s: 38 }) + T(X(Math.PI) + 30, 172, '−1', { ...S, c: violet, s: 38 }) + T(680, 150, 'sin x', { c: bleu, s: 44 }) + T(X(4.7), 380, 'cos x', { c: vert, s: 44 }) + T(400, 590, 'slope of sin = height of cos', { s: 36 });
}
{
  const R = repere(-1.2, 5.6, -1.2, 3.9, { x: 70, y: 90, l: 660, h: 495 });
  A['13-logarithme'] = T(400, 55, 'swap across and up', { s: 42 }) + Lg(R.X(-1.2), R.Y(0), R.X(5.6), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(-1.2), R.X(0), R.Y(3.9), gris, 4) + Lg(...R.p(-1, -1), ...R.p(3.7, 3.7), clair, 4, tirets) + courbe(R, -1.2, Math.log(3.9), Math.exp, bleu) + courbe(R, Math.exp(-1.2), 5.6, Math.log, vert) +
    tang(R, 1, Math.E, Math.E, 0.4) + tang(R, Math.E, 1, 1 / Math.E, 1.1) + Pt(...R.p(1, Math.E), bleu, 13) + Pt(...R.p(Math.E, 1), vert, 13) + T(R.X(1) - 17, R.Y(Math.E) + 2, '(1, e)', { ...G, c: bleu, s: 28 }) + T(R.X(Math.E) - 14, R.Y(1) - 18, '(e, 1)', { ...G, c: vert, s: 28 }) + T(R.X(1.5), R.Y(3.45), 'slope e', { ...S, c: violet, s: 38 }) + T(R.X(2.85), R.Y(0.35), 'slope 1/e', { ...S, c: violet, s: 38 }) + T(R.X(-0.75), R.Y(0.85), 'eˣ', { c: bleu, s: 46 }) + T(R.X(5), R.Y(1.95), 'ln x', { c: vert, s: 44 });
}
{
  const R = repere(0, 6, 0, 13, { x: 130, y: 120, l: 600, h: 370 });
  A['14-aire'] = titre('distance = area under the speed') + rect(R, 0, 5, 10) + R.axes + Lg(...R.p(0, 10), ...R.p(5, 10), vert, 9) + T(R.X(2.5), R.Y(5.2), '10 × 5 = 50 m', { c: vert, s: 50 }) + T(118, R.Y(10) + 12, '10 m/s', { ...G, c: vert, s: 32 }) + T(R.X(5), 540, '5 s') + T(R.X(0), 540, '0');
}
{
  const R = repere(0, 10, 0, 16.5, { x: 100, y: 110, l: 640, h: 380 });
  A['15-rectangles'] = titre('freeze the speed for 2 s at a time') + [2, 4, 6, 8, 10].map((t) => rect(R, t - 2, t, v(t), peche, rouge) + aire(R, t - 2, t, v, menthe) + poly([R.p(t - 2, 0), R.p(t - 2, v(t)), R.p(t, v(t)), R.p(t, 0)], 'none', rouge)).join('') + R.axes + courbe(R, 0, 10, v, vert) + T(R.X(2.8), R.Y(13.7), 'too much', { c: rouge, s: 38 }) + Fl(R.X(2.8), R.Y(13.3), R.X(2.7), R.Y(8.5), rouge, 5) +
    T(R.X(6), 545, 'total: 114 m', { c: encre, s: 44 }) + T(R.X(0), 540, '0') + T(R.X(2), 540, '2 s') + T(R.X(10) - 8, 540, '10 s');
}
{
  const un = (x, fin, c, f, n) => {
    const R = repere(0, 10, 0, 16, { x, y: 130, l: 330, h: 300 });
    return suite(0, 9, 9, (i) => rect(R, i, i + 1, v(fin ? i + 1 : i), f, c)).join('') + R.axes + courbe(R, 0, 10, v, encre, 6) + T(x + 165, 490, n, { c, s: 42 });
  };
  A['16-integrale'] = titre('the area is caught in between') + un(40, false, bleu, ciel, '92.25 m') + un(430, true, rouge, peche, '107.25 m') + T(205, 115, 'too small', { c: bleu, s: 36 }) + T(595, 115, 'too large', { c: rouge, s: 36 }) + T(400, 565, 'Δt → 0: both reach 100 m', { c: vert, s: 44 });
}
{
  const R = repere(0, 9, -7.5, 12.5, { x: 130, y: 100, l: 610, h: 420 });
  A['17-aire-signee'] = titre('reversing: the area is negative') + rect(R, 0, 4, 10) + rect(R, 4, 8, -5, peche, rouge) + Lg(R.X(0), R.Y(0), R.X(9), R.Y(0), gris, 4) + Lg(R.X(0), 100, R.X(0), 520, gris, 4) + T(R.X(2), R.Y(4.6), '+ 40 m', { c: vert, s: 48 }) + T(R.X(6), R.Y(-3.1), '− 20 m', { c: rouge, s: 48 }) + T(118, R.Y(10) + 12, '10 m/s', { ...G, c: vert, s: 32 }) + T(118, R.Y(-5) + 12, '−5 m/s', { ...G, c: rouge, s: 32 }) +
    T(R.X(4) + 14, R.Y(0) - 16, '4 s', { ...S }) + T(R.X(8) + 12, R.Y(0) - 16, '8 s', { ...S }) + T(R.X(6.6), R.Y(7), '20 m ahead', { s: 42 }) + T(435, 575, '60 m driven', { s: 42 });
}
{
  const R = repere(0, 10, 0, 16.5, { x: 90, y: 110, l: 650, h: 380 });
  A['18-theoreme'] = titre('the area grows by one thin strip') + aire(R, 0, 6, v, menthe) + rect(R, 6, 6.7, v(6), lilas, violet) + R.axes + courbe(R, 0, 10, v, vert) + T(R.X(3.9), R.Y(3.6), 'A(t)', { c: vert, s: 56 }) + T(R.X(6), 540, 't', { s: 42 }) + T(R.X(6.7) + 22, 540, 't + h', { ...S, s: 42 }) +
    T(R.X(7) + 6, R.Y(7), 'strip:', { ...S, c: violet, s: 40 }) + T(R.X(7) + 6, R.Y(5), '≈ v(t) × h', { ...S, c: violet, s: 44 }) + T(R.X(1.1), R.Y(13.4), 'speed v', { ...S, c: vert, s: 40 });
}
{
  const R = repere(0, 20, 0, 310, { x: 130, y: 100, l: 610, h: 390 });
  A['19-primitive'] = titre('same speed, other starting points') + R.axes + [0, 50, 100].map((c, i) => courbe(R, 0, 20, (t) => p(t) + c, [bleu, gris, encre][i], 7) + tang(R, 10, p(10) + c, 15, 1.7, 8) + T(118, R.Y(c) + 11, `${c} m`, { ...G })).join('') +
    T(R.X(13.4), R.Y(75), 'same slope', { ...S, c: violet, s: 42 }) + Fl(R.X(13.2), R.Y(80), R.X(10.6), R.Y(98), violet, 5) + T(R.X(10), 540, '10 s') + T(R.X(20) - 10, 540, '20 s');
}
{
  const R = repere(0, 20, 0, 17.5, { x: 70, y: 110, l: 670, h: 300 });
  A['20-calculer'] = titre('area = end value − start value') + aire(R, 5, 15, v, menthe) + R.axes + courbe(R, 0, 20, v, vert) + T(R.X(10), R.Y(5.6), '137.5 m', { c: vert, s: 52 }) + T(R.X(5), 460, '5 s') + T(R.X(15), 460, '15 s') + T(R.X(1.2), R.Y(13.6), 'speed v', { ...S, c: vert, s: 38 }) +
    T(400, 520, 'p(15) − p(5)', { c: bleu, s: 44 }) + T(400, 575, '168.75 − 31.25 = 137.5', { c: bleu, s: 42 });
}
{
  const R = repere(-1.15, 1.15, 0, 10, { x: 60, y: 110, l: 680, h: 370 });
  const f = (x) => 1 / (x * x);
  const k = 1 / Math.sqrt(9.6);
  A['21-hypothese'] = titre('no value at 0: the rule fails') + aire(R, -1, -k, f, ciel) + aire(R, k, 1, f, ciel) + poly([R.p(-k, 0), R.p(-k, 9.6), R.p(k, 9.6), R.p(k, 0)], peche) + Lg(R.X(-1.15), R.Y(0), R.X(1.15), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(0), R.X(0), R.Y(9.8), rouge, 5, tirets) + courbe(R, -1.1, -k, f, bleu) + courbe(R, k, 1.1, f, bleu) +
    T(R.X(0.52), R.Y(6.3), 'y = 1/x²', { ...S, c: bleu, s: 42 }) + T(R.X(-1), 530, '−1') + T(R.X(0), 530, '0', { c: rouge }) + T(R.X(1), 530, '1') + T(400, 582, 'wrong answer: −2', { c: rouge, s: 42 });
}
{
  const R = repere(0, Math.E, 0, 1, { x: 90, y: 120, l: 640, h: 370 });
  const c = suite(0, 1, 60, (x) => R.p(Math.exp(x), x));
  A['22-par-parties'] = titre('two areas fill one rectangle') + poly([R.p(0, 0), ...c, R.p(0, 1)], lilas) + poly([...c, R.p(Math.E, 0)], menthe) + poly([R.p(0, 0), R.p(0, 1), R.p(Math.E, 1), R.p(Math.E, 0)], 'none', encre, 6) + Ch(c, encre, 6) + T(R.X(0.72), R.Y(0.55), '∫ eˣ dx', { c: violet, s: 44 }) + T(R.X(0.72), R.Y(0.38), '1.72', { c: violet, s: 44 }) +
    T(R.X(2.05), R.Y(0.32), '∫ x · eˣ dx', { c: vert, s: 44 }) + T(R.X(2.05), R.Y(0.15), '1', { c: vert, s: 44 }) + T(74, R.Y(0.5) + 12, 'x', { ...G, s: 44 }) + T(R.X(1), 545, '1', { s: 36 }) + T(R.X(1.65), 545, 'eˣ', { s: 44 }) + T(R.X(Math.E) - 20, 545, 'e = 2.72', { s: 36 });
}
A['23-bilan'] = titre('what comes in − what goes out') + Lg(255, 220, 400, 120, rouge, 8) + Lg(400, 120, 545, 220, rouge, 8) + Bx(270, 220, 260, 230, peche, rouge, 4) + T(400, 300, 'room', { c: rouge, s: 40 }) + T(400, 360, 'at T', { c: rouge, s: 44 }) + Fl(60, 350, 258, 350, vert, 11) + T(150, 320, 'heater P', { c: vert, s: 38 }) + Fl(542, 350, 750, 350, bleu, 11) + T(655, 320, '40 W', { c: bleu, s: 42 }) + T(655, 400, 'per °C of gap', { c: bleu, s: 30 }) +
  T(400, 510, 'in − out = stored each second', { s: 40 }) + T(400, 565, '1.44 MJ to gain 1 °C', { c: rouge, s: 38 });
{
  const R = repere(0, 12, 1.5, 21.5, { x: 120, y: 95, l: 620, h: 400 });
  A['24-equation'] = titre('the temperature sets its own slope', 38) + [20, 15, 10, 5].map((y) => { const s = -0.1 * y + 0.5; return Lg(R.X(0), R.Y(y), R.X(12), R.Y(y), clair, 3) + [0.8, 3.8].map((t) => Lg(R.X(t), R.Y(y), R.X(t + 2), R.Y(y + 2 * s), violet, 9) + Pt(R.X(t), R.Y(y), rouge, 11)).join('') + T(108, R.Y(y) + 11, `${y} °C`, { ...G, c: rouge, s: 34 }) + T(R.X(6.9), R.Y(y) + 38, `${s ? s.toFixed(1).replace('-', '−') : '0'} °C/h`, { ...S, c: violet, s: 42 }); }).join('') + R.axes + T(430, 550, 'each dash: 2 hours', { c: gris, s: 36 });
}
{
  const R = repere(0, 40, 8, 32, { x: 130, y: 100, l: 600, h: 390 });
  A['25-equilibre'] = titre('600 W: every start leads to 20 °C', 38) + R.axes + Lg(...R.p(0, 20), ...R.p(40, 20), vert, 8) + [10, 15, 30].map((y0) => courbe(R, 0, 40, (t) => 20 + (y0 - 20) * Math.exp(-t / 10), rouge, 7)).join('') + [10, 15, 20, 30].map((y0) => Pt(...R.p(0, y0), y0 === 20 ? vert : rouge, 12) + T(112, R.Y(y0) + 11, `${y0} °C`, { ...G, c: y0 === 20 ? vert : rouge, s: 32 })).join('') +
    T(R.X(26), R.Y(24.6), 'equilibrium: slope 0', { c: vert, s: 42 }) + T(R.X(10), 540, '10 h') + T(R.X(40) - 10, 540, '40 h');
}
{
  const R = repere(0, 40, 0, 21.5, { x: 130, y: 100, l: 610, h: 390 });
  const f = (t) => 5 + 15 * Math.exp(-t / 10);
  const base = R.axes + Lg(...R.p(0, 5), ...R.p(40, 5), bleu, 5, tirets) + courbe(R, 0, 40, f, rouge) + T(118, R.Y(20) + 11, '20 °C', { ...G, c: rouge, s: 32 }) + T(118, R.Y(5) + 11, '5 °C', { ...G, c: bleu, s: 32 });
  A['26-solution'] = titre('heating off: the gap fades away') + base + Pt(...R.p(10, f(10)), rouge, 14) + T(R.X(10) + 20, R.Y(f(10)) - 14, '10.52 °C', { ...S, c: rouge, s: 42 }) + Lg(...R.p(10, f(10) - 0.6), ...R.p(10, 5), violet, 6) + T(R.X(10) - 12, R.Y(7), 'gap 5.52', { ...G, c: violet, s: 31 }) + T(R.X(31), R.Y(2), 'outside', { c: bleu, s: 38 }) + T(R.X(10), 540, '10 h') + T(R.X(40) - 10, 540, '40 h') + T(R.X(0), 540, '0');
  A['28-constante-de-temps'] = titre('τ: where the first slope would end', 38) + base + Lg(...R.p(0, 20), ...R.p(10, 5), violet, 7) + Lg(...R.p(10, 5), ...R.p(10, 0), violet, 4, '6 10') + Pt(...R.p(0, 20), rouge, 13) + Pt(...R.p(10, 5), violet, 13) + Pt(...R.p(10, f(10)), rouge, 13) + T(R.X(10) + 20, R.Y(f(10)) - 12, '63% of the way', { ...S, c: rouge, s: 40 }) + T(R.X(10), 545, 'τ = 10 h', { c: violet, s: 42 }) + T(R.X(30), R.Y(f(30)) - 40, '95% at 3τ', { c: rouge, s: 38 }) + Pt(...R.p(30, f(30)), rouge, 13) + T(R.X(30), 545, '30 h');
  const L = [0, 10].map((t) => [`${t} h`, f(t), (-0.1 * f(t) + 0.5)]);
  A['27-verifier'] = titre('do both sides agree?', 42) + T(270, 135, 'slope of the curve', { c: violet, s: 34 }) + T(610, 135, '−0.1 · T + 0.5', { c: rouge, s: 34 }) + L.map(([h, , s], i) => { const y = 175 + i * 165, n = s.toFixed(2).replace('-', '−'); return T(75, y + 62, h, { s: 40 }) + boite(150, y, 240, 95, n, violet, lilas, 46) + Lg(425, y + 38, 455, y + 38, encre, 7) + Lg(425, y + 58, 455, y + 58, encre, 7) + boite(490, y, 240, 95, n, rouge, peche, 46); }).join('') + T(440, 540, 'all in °C per hour', { c: gris, s: 34 });
}
export default A;
