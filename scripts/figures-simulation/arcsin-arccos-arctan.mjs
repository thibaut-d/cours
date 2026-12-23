import { encre, bleu, vert, rouge, violet, gris, clair, ciel, menthe, peche, lilas, T, Lg, Ch, Pt, Fl, Bx, repere, suite, halo, cercle } from './outils.mjs';

// Leçon de Mathématiques. Comme dans « Du cercle à la sinusoïde » : bras en bleu, cosinus (horizontal) en vert,
// sinus (vertical) en rouge, angle en violet. Le bras mesure 2 m.
export const matiere = 'mathematiques';
const F = {};
const S = { a: 'start' }, G = { a: 'end' };
const PI = Math.PI, rad = (d) => (d * PI) / 180;
/** Repère avec des axes passant par l’origine. */
const plan = (x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, croix: Lg(...R.p(x0, 0), ...R.p(x1, 0), gris, 4) + Lg(...R.p(0, y0), ...R.p(0, y1), gris, 4) }; };
const trace = (R, f, a, b, c, e = 8, d = '') => Ch(suite(a, b, 200, (x) => R.p(x, f(x))), c, e, d);

{
  const C = cercle(400, 350, 210), a = C.p(rad(30)), b = C.p(rad(150));
  F['01-deux-angles'] = T(400, 60, 'height 1 m, arm 2 m: two angles', { s: 42 }) + C.axes(240) + C.trait(clair, 5) + Lg(120, 245, 680, 245, rouge, 5, '14 12') +
    Fl(400, 350, ...a, bleu, 10) + Fl(400, 350, ...b, bleu, 10) + C.arcFleche(0, rad(30), 95) + C.arcFleche(0, rad(150), 60) +
    T(520, 334, '30°', { ...S, c: violet, s: 40 }) + halo(T(296, 338, '150°', { ...G, c: violet, s: 40 })) + T(604, 226, 'height 1 m', { ...S, c: rouge, s: 34 }) + Pt(400, 350, encre, 12);
}
{
  const C = cercle(210, 330, 150), R = plan(-1.25, 1.25, -PI / 2 - 0.25, PI / 2 + 0.25, { x: 440, y: 130, l: 310, h: 400 });
  F['02-arcsin'] = T(400, 60, 'arcsin answers in the right half', { s: 42 }) + `<path d="M210 180A150 150 0 0 1 210 480Z" fill="${lilas}"/>` + C.axes(170) + C.trait(gris, 5) + C.arc(-PI / 2, PI / 2, 150, violet, 11) +
    Fl(210, 330, ...C.p(rad(30)), bleu, 9) + T(230, 160, '90°', { ...S, c: violet, s: 36 }) + T(230, 526, '−90°', { ...S, c: violet, s: 36 }) +
    R.croix + trace(R, Math.asin, -1, 1, rouge) + Lg(...R.p(0.5, 0), ...R.p(0.5, PI / 6), encre, 4, '10 10') + Pt(...R.p(0.5, PI / 6), encre, 11) + Pt(...R.p(1, PI / 2), rouge, 11) + Pt(...R.p(-1, -PI / 2), rouge, 11) +
    T(R.X(1) - 22, R.Y(PI / 2) + 12, 'π/2', { ...G, c: violet, s: 36 }) + T(R.X(-1) + 24, R.Y(-PI / 2) + 12, '−π/2', { ...S, c: violet, s: 36 }) + T(R.X(0.5), R.Y(0) + 38, '0.5', { s: 34 }) + T(R.X(0.5) + 20, R.Y(PI / 6) + 22, 'π/6', { ...S, c: violet, s: 36 }) +
    T(400, 580, 'height ÷ length → angle', { s: 36 });
}
{
  const C = cercle(210, 330, 150), R = plan(-1.25, 1.25, -0.3, PI + 0.3, { x: 440, y: 130, l: 310, h: 400 });
  F['03-arccos'] = T(400, 60, 'arccos answers in the top half', { s: 42 }) + `<path d="M60 330A150 150 0 0 1 360 330Z" fill="${lilas}"/>` + C.axes(170) + C.trait(gris, 5) + C.arc(0, PI, 150, violet, 11) +
    Lg(135, 330, 135, 200, vert, 5, '12 10') + Fl(210, 330, ...C.p(rad(120)), bleu, 9) + C.arcFleche(0, rad(120), 52) + T(248, 278, '120°', { ...S, c: violet, s: 32 }) + T(135, 378, '−0.5', { c: vert, s: 36 }) +
    R.croix + trace(R, Math.acos, -1, 1, vert) + Lg(...R.p(-0.5, 0), ...R.p(-0.5, (2 * PI) / 3), encre, 4, '10 10') + Pt(...R.p(-0.5, (2 * PI) / 3), encre, 11) + Pt(...R.p(-1, PI), vert, 11) + Pt(...R.p(1, 0), vert, 11) +
    T(R.X(-1) + 24, R.Y(PI) + 8, 'π', { ...S, c: violet, s: 38 }) + T(R.X(-0.5), R.Y(0) + 38, '−0.5', { s: 34 }) + T(R.X(-0.5) - 18, R.Y((2 * PI) / 3) + 36, '2π/3', { ...G, c: violet, s: 34 }) + T(R.X(1), R.Y(0) + 38, '1', { s: 34 }) +
    T(400, 580, 'sideways ÷ length → angle', { s: 36 });
}
{
  const R = plan(-10, 10, -2, 2, { x: 50, y: 110, l: 700, h: 400 });
  F['04-arctan'] = T(400, 60, 'arctan never reaches 90°', { s: 42 }) + Lg(...R.p(-10, PI / 2), ...R.p(10, PI / 2), violet, 5, '16 12') + Lg(...R.p(-10, -PI / 2), ...R.p(10, -PI / 2), violet, 5, '16 12') + R.croix +
    trace(R, Math.atan, -10, 10, bleu) + Pt(...R.p(1, PI / 4), encre, 12) + T(R.X(1) + 24, R.Y(PI / 4) + 30, 'slope 1 → 45°', { ...S, s: 38 }) + T(R.X(-0.4), R.Y(PI / 2) - 14, 'π/2', { ...G, c: violet, s: 38 }) + T(R.X(0.4), R.Y(-PI / 2) + 40, '−π/2', { ...S, c: violet, s: 38 }) +
    T(R.X(9.9), R.Y(0) + 42, 'slope', { ...G, c: gris, s: 36 }) + T(400, 580, 'slope 10 → 84.3°, slope 100 → 89.4°', { s: 36 });
}
{
  const R = plan(-100, 460, -115, 115, { x: 50, y: 110, l: 700, h: 400 }), f = (d) => (Math.asin(Math.sin(rad(d))) * 180) / PI;
  F['05-aller-retour'] = T(400, 60, 'arcsin(sin θ) is not always θ', { s: 42 }) + `<rect x="${R.X(-90)}" y="${R.Y(100)}" width="${R.X(90) - R.X(-90)}" height="${R.Y(-100) - R.Y(100)}" fill="${lilas}"/>` + R.croix +
    Ch([-90, 90, 270, 450].map((d) => R.p(d, f(d))), rouge, 8) + Lg(...R.p(150, 0), ...R.p(150, 30), encre, 4) + Pt(...R.p(150, 30), encre, 12) +
    Lg(...R.p(0, 30), ...R.p(150, 30), encre, 4, '8 10') + T(R.X(0) - 12, R.Y(30) + 4, '30°', { ...G, s: 34 }) + T(R.X(-90) + 2, R.Y(0) + 38, '−90°', { ...S, c: violet, s: 32 }) + T(R.X(90) - 4, R.Y(0) + 38, '90°', { ...G, c: violet, s: 32 }) + T(R.X(150), R.Y(0) + 38, '150°', { s: 32 }) + T(R.X(0) - 10, R.Y(100) + 32, 'answer', { ...G, c: gris, s: 28 }) + T(R.X(270), R.Y(0) - 14, 'start angle', { c: gris, s: 30 }) + T(R.X(0), R.Y(-100) + 60, 'same as θ', { c: violet, s: 34 }) + T(400, 590, 'elsewhere: another angle, same sine', { s: 34 });
}
{
  const V = (x, d1, d2, c, t, u, l) => { const C = cercle(x, 300, 100), a = C.p(rad(d1)), b = C.p(rad(d2)), [ax, ay] = C.p(rad(d1), 134); return C.axes(112) + C.trait(gris, 4) + l(C, a, b) + Fl(x, 300, ...a, bleu, 8) + Fl(x, 300, ...b, bleu, 8) + T(x, 150, t, { c, s: 38 }) + halo(T(ax, ay + 12, 'α', { c: violet, s: 42 })) + T(x, 486, u, { s: 34 }); };
  const L = (c) => (C, a, b) => Lg(...a, ...b, c, 5, '10 10');
  F['06-toutes-les-solutions'] = T(400, 60, 'the other angle, by symmetry', { s: 42 }) + V(134, 30, 150, rouge, 'same sin', 'π − α + 2kπ', L(rouge)) + V(400, 50, -50, vert, 'same cos', '−α + 2kπ', L(vert)) + V(666, 35, 215, bleu, 'same tan', 'α + kπ', L(bleu));
}
{
  const A = [150, 470], B = [550, 470], C = [550, 170];
  F['07-triangle'] = T(400, 60, 'draw the triangle, skip the angle', { s: 42 }) + `<path d="M150 470L550 470L550 170Z" fill="${ciel}"/>` + Lg(...A, ...B, vert, 9) + Lg(...B, ...C, rouge, 9) + Lg(...A, ...C, bleu, 9) + Ch([[520, 470], [520, 440], [550, 440]], encre, 4) +
    cercle(150, 470, 1).arc(0, Math.atan(0.75), 90, violet, 7) + T(256, 446, 'α', { ...S, c: violet, s: 44 }) + T(335, 296, '1', { ...G, c: bleu, s: 44 }) + T(574, 334, 'x = 0.6', { ...S, c: rouge, s: 42 }) + T(350, 522, '√(1 − x²) = 0.8', { c: vert, s: 42 }) +
    T(400, 582, 'cos(arcsin 0.6) = 0.8', { s: 38 });
}
{
  const R = plan(-4, 4, -1.75, 1.75, { x: 60, y: 90, l: 680, h: 298 }), tg = (a, l, c) => { const m = 1 / (1 + a * a); return Lg(...R.p(a - l, Math.atan(a) - m * l), ...R.p(a + l, Math.atan(a) + m * l), c, 6) + Pt(...R.p(a, Math.atan(a)), encre, 11); };
  F['08-derivee-arctan'] = T(400, 56, 'the curve flattens', { s: 42 }) + R.croix + trace(R, Math.atan, -4, 4, bleu) + tg(0, 0.9, rouge) + tg(1, 0.9, rouge) + tg(3, 0.9, rouge) +
    T(R.X(0) - 18, R.Y(0) - 26, '1', { ...G, c: rouge, s: 40 }) + T(R.X(1) - 8, R.Y(PI / 4) - 26, '1/2', { ...G, c: rouge, s: 40 }) + T(R.X(3), R.Y(Math.atan(3)) - 24, '1/10', { c: rouge, s: 40 }) +
    T(R.X(0) + 16, R.Y(0) + 40, 'x = 0', { ...S, s: 32 }) + T(R.X(1) + 20, R.Y(PI / 4) + 48, 'x = 1', { ...S, s: 32 }) + T(R.X(3), R.Y(Math.atan(3)) + 56, 'x = 3', { s: 32 }) + Bx(180, 440, 440, 92, ciel) + T(400, 500, 'slope = 1 / (1 + x²)', { s: 42 });
}
{
  const R = plan(-1.15, 1.15, -1.75, 1.75, { x: 60, y: 100, l: 340, h: 470 });
  F['09-derivee-arcsin'] = T(400, 56, 'steeper and steeper near 1', { s: 42 }) + R.croix + trace(R, Math.asin, -1, 1, rouge) + Pt(...R.p(0, 0), encre, 11) + Pt(...R.p(0.6, Math.asin(0.6)), encre, 11) + Lg(...R.p(1, 0.75), ...R.p(1, 1.75), violet, 5, '10 10') + Pt(...R.p(1, PI / 2), rouge, 12) +
    T(440, 180, 'x = 1: vertical', { ...S, c: violet, s: 38 }) + T(440, 270, 'x = 0.6: slope 1.25', { ...S, s: 38 }) + T(440, 360, 'x = 0: slope 1', { ...S, s: 38 }) + Bx(425, 420, 350, 92, peche) + T(600, 480, '1 / √(1 − x²)', { s: 42 });
}
{
  const R = repere(0, 4.2, 0, 1.15, { x: 80, y: 110, l: 660, h: 370 }), f = (x) => 1 / (1 + x * x);
  F['10-aire'] = T(400, 60, 'an area that gives an angle', { s: 42 }) + `<path d="M${R.p(0, 0).join(' ')}L${suite(0, 1, 60, (x) => R.p(x, f(x)).join(' ')).join('L')}L${R.p(1, 0).join(' ')}Z" fill="${lilas}"/>` + R.axes + trace(R, f, 0, 4.2, bleu) + Lg(...R.p(1, 0), ...R.p(1, 0.5), violet, 5) +
    T(R.X(0.48), R.Y(0.3), 'π/4', { c: violet, s: 48 }) + T(R.X(1), R.Y(0) + 42, '1', { s: 36 }) + T(R.X(0), R.Y(0) + 42, '0', { s: 36 }) + T(R.X(1.25), R.Y(0.55), 'y = 1 / (1 + x²)', { ...S, c: bleu, s: 42 }) + T(400, 580, 'area from 0 to 1 = arctan 1', { s: 38 });
}
{
  // Même erreur de 1 cm sur la hauteur, bras de 2 m : bandes d’angles calculées.
  const C = cercle(90, 520, 400), h = (v) => Math.asin(v / 2), sect = (a, b, f) => `<path d="M90 520L${suite(a, b, 20, (u) => C.p(u).join(' ')).join('L')}Z" fill="${f}"/>`;
  F['11-erreur'] = T(400, 56, 'same 1 cm error, two very different angles', { s: 36 }) + Lg(90, 520, 530, 520, clair, 4) + Lg(90, 520, 90, 90, clair, 4) + C.arc(0, PI / 2, 400, gris, 4) +
    sect(h(1.99), h(2), peche) + Fl(90, 520, ...C.p(h(1.99)), rouge, 5) + Fl(90, 520, ...C.p(h(2)), rouge, 5) + sect(h(1), h(1.01), menthe) + Fl(90, 520, ...C.p(h(1)), vert, 6) +
    T(200, 128, '1.99 or 2.00 m: 5.7° apart', { ...S, c: rouge, s: 36 }) + T(476, 306, '1.00 or 1.01 m:', { ...S, c: vert, s: 36 }) + T(476, 352, '0.33° apart', { ...S, c: vert, s: 36 }) + T(400, 582, 'near the top, height says little', { s: 36 });
}
export default F;
