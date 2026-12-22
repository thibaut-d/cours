// Schémas de la leçon « Du cercle à la sinusoïde ». Repère à échelles égales pour chaque cercle.
// Couleurs constantes : point qui tourne en bleu, cosinus (horizontal) en vert, sinus (vertical) en rouge, angle en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, doubleFleche } from './outils.mjs';

const A = {};
const PI = Math.PI, W = 10, P = (2 * PI) / W;
const x = (t, phi = 0, a = 5) => a * Math.cos(W * t + phi);
/** Cercle de centre (cx, cy) : `p(angle, rayon)` donne le point, `arc` un arc parcouru dans le sens direct. */
const cercle = (cx, cy, R) => {
  const p = (u, k = R) => [cx + k * Math.cos(u), cy - k * Math.sin(u)];
  const trait = (c = gris, e = 5) => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
  const arc = (u, v, k, c = violet, e = 7, d = '') => Ch(suite(u, v, 60, (w) => p(w, k)), c, e, d);
  const axes = (k = R + 40) => Lg(cx - k, cy, cx + k, cy, clair, 4) + Lg(cx, cy - k, cx, cy + k, clair, 4);
  return { p, trait, arc, axes };
};
/** Arc terminé par une pointe. */
const arcFleche = (C, u, v, k, c = violet, e = 7) => {
  const s = Math.sign(v - u), [a, b] = C.p(v, k), t = (-v * 180) / PI - 90 * s;
  return C.arc(u, v - (s * 18) / k, k, c, e) + `<path transform="translate(${r(a)} ${r(b)}) rotate(${r(t - (s * 9 * 180) / (PI * k))})" d="M0 0L-26 -14V14Z" fill="${c}"/>`;
};

{
  const X = (v) => 480 + v * 38;
  const ligne = (y, v, t) => {
    const g = X(v) - 38, n = 10, l = g - 170;
    const zig = [[150, y], ...Array.from({ length: n }, (_, i) => [160 + (l * (i + 0.5)) / n, y + (i % 2 ? 20 : -20)]), [g, y]];
    return Lg(150, y - 45, 150, y + 45, encre, 8) + Ch(zig, gris, 5) + Lg(150, y + 45, 750, y + 45, gris, 4) + Bx(g, y - 38, 76, 78, ciel, bleu, 8) + T(130, y + 12, t, { a: 'end', s: 32 });
  };
  A['01-recommence'] = Lg(X(-5), 110, X(-5), 510, clair, 5, '4 14') + Lg(X(5), 110, X(5), 510, clair, 5, '4 14') + ligne(160, 5, '0 s') + ligne(300, -5, '0.314 s') + ligne(440, 5, '0.628 s') +
    T(X(-5), 550, '−5 cm') + T(X(0), 550, 'middle', { c: gris }) + T(X(5), 550, '+5 cm') + T(400, 62, 'back to the start every 0.628 s', { s: 40 });
}
{
  const C = cercle(230, 260, 150), u = 0.85, [a, b] = C.p(u);
  A['02-ombre'] = C.trait() + C.axes(150) + Lg(230, 260, a, b, bleu, 6) + arcFleche(C, u + 0.15, u + 0.95, 180, bleu) + Lg(a, b, a, 446, vert, 5, '4 14') + Pt(a, b, bleu, 16) +
    Lg(40, 510, 420, 510, gris, 5) + Bx(a - 32, 448, 64, 60, menthe, vert, 8) + doubleFleche(80, 380, 545, vert) + T(400, 58, 'one turn, one round trip', { s: 42 }) +
    T(450, 220, 'the point turns', { a: 'start', c: bleu, s: 36 }) + T(450, 264, 'at constant speed', { a: 'start', c: bleu, s: 32 }) + T(450, 460, 'its shadow', { a: 'start', c: vert, s: 36 }) + T(450, 504, 'goes back and forth', { a: 'start', c: vert, s: 32 });
}
{
  const C = cercle(270, 330, 210), [a, b] = C.p(1);
  A['03-radian'] = `<path d="M270 330L480 330A210 210 0 0 0 ${r(a)} ${r(b)}Z" fill="${lilas}"/>` + C.trait() + Lg(270, 330, 480, 330, vert, 10) + Lg(270, 330, a, b, gris, 6) + C.arc(0, 1, 210, violet, 12) + C.arc(0, 1, 60, violet, 5) +
    T(375, 375, 'radius', { c: vert, s: 38 }) + T(500, 225, 'arc', { c: violet, s: 38, a: 'start' }) + T(350, 300, '1 rad', { c: violet, s: 32, a: 'start' }) +
    T(400, 62, 'one radian: arc as long as the radius', { s: 38 }) + T(640, 420, '1 radian', { c: violet, s: 40 }) + T(640, 475, '= 57.3°', { s: 40 });
}
{
  const C = cercle(400, 335, 190);
  A['04-tour'] = [0, 1, 2, 3, 4, 5].map((i) => C.arc(i, i + 1, 190, i % 2 ? vert : violet, 14) + Lg(400, 335, ...C.p(i), clair, 4) + T(C.p(i + 0.5, 228)[0], C.p(i + 0.5, 228)[1] + 14, `${i + 1}`, { s: 42, c: i % 2 ? vert : violet })).join('') +
    Lg(400, 335, ...C.p(6), clair, 4) + C.arc(6, 2 * PI, 190, rouge, 14) + T(C.p(6.14, 210)[0], C.p(6.14, 210)[1] + 12, '+ 0.28', { a: 'start', c: rouge, s: 38 }) +
    T(400, 60, 'one turn = 2π ≈ 6.28 radii', { s: 42 });
}
{
  const C = cercle(330, 400, 260), k = 52;
  A['05-arc'] = Lg(330, 400, ...C.p(0), gris, 5) + Lg(330, 400, ...C.p(2), gris, 5) + C.arc(0, 2, 5 * k, bleu, 12) + C.arc(0, 2, 2.5 * k, vert, 12) + C.arc(0, 2, 50, violet, 6) +
    T(350, 335, '2 rad', { c: violet }) + T(330 + 2.5 * k, 450, '2.5 cm', { c: vert }) + T(330 + 5 * k, 450, '5 cm', { c: bleu }) +
    T(395, 242, 'arc: 5 cm', { c: vert, s: 38 }) + T(560, 210, 'arc: 10 cm', { c: bleu, a: 'start', s: 40 }) + T(400, 62, 'same angle, twice the radius: twice the arc', { s: 34 }) + T(400, 550, 'arc = radius × angle', { s: 42 });
}
{
  const C = cercle(330, 320, 190);
  A['06-cercle'] = C.axes(230) + C.trait(encre, 6) + arcFleche(C, 0.12, 1.1, 225, violet) + arcFleche(C, -0.12, -1.1, 225, gris) + Fl(330, 320, 520, 320, vert, 7) + Pt(520, 320, bleu, 15) +
    T(425, 300, 'radius 1', { c: vert, s: 32 }) + T(545, 332, 'start: (1, 0)', { c: bleu, a: 'start', s: 36 }) + T(540, 175, 'positive angles', { c: violet, a: 'start' }) + T(540, 495, 'negative angles', { c: gris, a: 'start' }) + T(400, 58, 'the unit circle', { s: 42 });
}
{
  const C = cercle(400, 330, 210), [a, b] = C.p(2.5);
  A['07-cos-sin'] = C.axes(245) + C.trait() + arcFleche(C, 0, 2.5, 80) + Lg(400, 330, a, b, bleu, 6) + Lg(a, 330, a, b, rouge, 5, '4 13') + Lg(a, b, 400, b, vert, 5, '4 13') + Lg(400, 330, a, 330, vert, 11) + Lg(400, 330, 400, b, rouge, 11) + Pt(a, b, bleu, 16) +
    T(484, 292, '2.5 rad', { c: violet, a: 'start', s: 31 }) + T(300, 378, 'cos = −0.80', { c: vert, s: 31 }) + T(418, 232, 'sin = 0.60', { c: rouge, a: 'start', s: 30 }) + T(650, 330 - 12, '1', { c: gris }) + T(400, 58, 'cos: across, sin: up', { s: 42 });
}
{
  const C = cercle(400, 335, 215);
  const q = (i, f, h, v) => {
    const [a, b] = C.p(PI / 4 + (i * PI) / 2, 128);
    return `<path d="M400 335L${C.p((i * PI) / 2).map(r).join(' ')}A215 215 0 0 0 ${C.p(((i + 1) * PI) / 2).map(r).join(' ')}Z" fill="${f}"/>` + T(a, b - 14, `cos ${h}`, { c: vert, s: 38 }) + T(a, b + 34, `sin ${v}`, { c: rouge, s: 38 });
  };
  A['08-quadrants'] = q(0, '#f1f5fb', '+', '+') + q(1, '#ffffff', '−', '+') + q(2, '#f1f5fb', '−', '−') + q(3, '#ffffff', '+', '−') + C.axes(240) + C.trait(encre, 6) + T(400, 60, 'four quadrants, four pairs of signs', { s: 40 });
}
{
  const C = cercle(300, 330, 200), u = 7, [a, b] = C.p(u);
  A['09-tours'] = C.axes(212) + C.trait() + Ch(suite(0, u - 0.2, 160, (w) => C.p(w, 70 + w * 11)), violet, 7) + arcFleche(C, u - 0.24, u - 0.02, 70 + 6.88 * 11, violet) + C.arc(0, u - 2 * PI, 50, vert, 8) + Lg(300, 330, a, b, bleu, 5) + Pt(a, b, bleu, 16) +
    T(530, 180, 'same point', { c: bleu, a: 'start', s: 40 }) + T(530, 300, '7 rad', { c: violet, a: 'start', s: 40 }) + T(530, 355, '7 − 2π = 0.72 rad', { c: vert, a: 'start', s: 32 }) + T(400, 58, 'an extra turn changes nothing', { s: 42 });
}
{
  const C = cercle(400, 350, 210), y = 350 - 0.6 * 210, d = 0.8 * 210;
  A['10-identite'] = C.axes(222) + C.trait() + `<path d="M400 350H${r(400 + d)}V${r(y)}Z" fill="${ciel}"/><path d="M400 350H${r(400 - d)}V${r(y)}Z" fill="${peche}"/>` + Lg(130, y, 740, y, rouge, 4, '4 13') +
    Lg(400, 350, 400 + d, 350, vert, 9) + Lg(400, 350, 400 - d, 350, vert, 9) + Lg(400 + d, 350, 400 + d, y, rouge, 9) + Lg(400 - d, 350, 400 - d, y, rouge, 9) + Lg(400, 350, 400 + d, y, bleu, 7) + Lg(400, 350, 400 - d, y, bleu, 7) + Pt(400 + d, y, bleu, 15) + Pt(400 - d, y, bleu, 15) +
    T(484, 398, '0.8', { c: vert, s: 38 }) + T(316, 398, '−0.8', { c: vert, s: 38 }) + T(590, y - 18, 'sin = 0.6', { c: rouge, a: 'start', s: 34 }) + T(462, 272, '1', { c: bleu, s: 38 }) + T(338, 272, '1', { c: bleu, s: 38 }) +
    T(400, 62, 'cos² + sin² = 1', { s: 44 }) + T(400, 108, 'same height: two points', { s: 32, c: gris });
}
{
  const R = 88, C = cercle(110, 330, R), X = (u) => 222 + u * R, Y = (v) => 330 - v * R, [a, b] = C.p(1);
  A['11-sinus'] = C.trait() + Lg(16, 330, 204, 330, clair, 4) + Lg(X(0), 330, X(2 * PI) + 16, 330, gris, 4) + Lg(X(0), 220, X(0), 440, gris, 4) + Ch(suite(0, 2 * PI, 90, (u) => [X(u), Y(Math.sin(u))]), rouge, 8) +
    C.arc(0, 1, R, violet, 11) + Lg(X(0), 330, X(1), 330, violet, 11) + Lg(a, b, X(1), b, gris, 4, '4 12') + Lg(a, 330, a, b, rouge, 6) + Lg(X(1), 324, X(1), b, rouge, 6) + Lg(110, 330, a, b, bleu, 5) + Pt(a, b, bleu, 13) + Pt(X(1), b, bleu, 13) +
    T(X(0.5), 374, 'θ', { c: violet, s: 38 }) + T(X(PI), 374, 'π', { s: 38 }) + T(X(2 * PI) - 14, 312, '2π', { s: 38 }) + T(X(2.6), 240, 'sin θ', { c: rouge, s: 40, a: 'start' }) +
    T(400, 70, 'unroll the circle', { s: 44 }) + T(400, 125, 'arc on the circle = distance on the axis', { s: 34, c: violet }) + T(400, 530, 'same height on both sides', { s: 36, c: rouge });
}
{
  const R = 100, X = (u) => 85 + u * R, Y = (v) => 330 - v * R;
  A['12-cosinus'] = Lg(X(0), 330, X(2 * PI) + 20, 330, gris, 4) + Lg(X(0), 200, X(0), 460, gris, 4) + Ch(suite(0, 2 * PI, 90, (u) => [X(u), Y(Math.sin(u))]), rouge, 7) + Ch(suite(0, 2 * PI, 90, (u) => [X(u), Y(Math.cos(u))]), vert, 8) +
    Lg(X(0), 160, X(0), 215, vert, 4) + Lg(X(PI / 2), 160, X(PI / 2), 215, rouge, 4) + Pt(X(0), Y(1), vert, 13) + Pt(X(PI / 2), Y(1), rouge, 13) + doubleFleche(X(0), X(PI / 2), 175, violet) + T(X(PI / 4), 150, 'π/2', { c: violet, s: 38 }) +
    T(X(2.35), 235, 'sin', { c: rouge, s: 40, a: 'start' }) + T(X(5.15), 235, 'cos', { c: vert, s: 40, a: 'end' }) + T(X(PI), 378, 'π', { s: 36 }) + T(X(2 * PI), 312, '2π', { s: 36 }) + T(400, 62, 'same curve, a quarter turn earlier', { s: 40 }) + T(50, Y(1) + 12, '1', { s: 36 });
}
{
  const C = cercle(330, 330, 205), u = 0.8, [a, b] = C.p(u), d = 660 - b;
  A['13-symetries'] = C.axes(235) + C.trait() + arcFleche(C, 0, u, 95) + arcFleche(C, 0, -u, 95) + Lg(330, 330, a, b, bleu, 5) + Lg(330, 330, a, d, bleu, 5) + Lg(330, 330, a, 330, vert, 10) + Lg(a, 330, a, b, rouge, 8) + Lg(a, 330, a, d, rouge, 8, '3 15') + Pt(a, b, bleu, 15) + Pt(a, d, bleu, 15) +
    T(a + 28, b, 'θ', { c: violet, a: 'start', s: 42 }) + T(a + 28, d + 24, '−θ', { c: violet, a: 'start', s: 42 }) + T(575, 260, 'opposite sin', { c: rouge, a: 'start', s: 36 }) + T(575, 425, 'same cos', { c: vert, a: 'start', s: 36 }) + T(400, 58, 'a mirror across the axis', { s: 42 });
}
{
  const C = cercle(170, 530, 420), a = 0.65, b = 0.45, M = C.p(a + b), H = C.p(b, 420 * Math.cos(a)), u = [Math.cos(b), -Math.sin(b)], v = [-Math.sin(b), -Math.cos(b)];
  A['14-addition'] = Lg(150, 530, 640, 530, clair, 5) + Lg(170, 540, 170, 90, clair, 5) + C.arc(0, PI / 2, 420, gris, 5) + Lg(170, 530, ...C.p(b), gris, 4, '4 13') + Lg(170, 530, ...H, vert, 11) + Lg(...H, ...M, rouge, 11) + Lg(170, 530, ...M, bleu, 6) +
    Ch([[H[0] - 24 * u[0], H[1] - 24 * u[1]], [H[0] - 24 * u[0] + 24 * v[0], H[1] - 24 * u[1] + 24 * v[1]], [H[0] + 24 * v[0], H[1] + 24 * v[1]]], gris, 4) + C.arc(0, b, 130, violet, 6) + C.arc(b, a + b, 160, violet, 6) + Pt(...M, bleu, 16) +
    T(C.p(b / 2, 160)[0], C.p(b / 2, 160)[1] + 12, 'b', { c: violet, s: 38 }) + T(C.p(b + a / 2, 192)[0], C.p(b + a / 2, 192)[1] + 10, 'a', { c: violet, s: 38 }) + T(400, 462, 'cos a', { c: vert, s: 38, a: 'start' }) + T(H[0] * 0.65 + M[0] * 0.35 - 22, H[1] * 0.65 + M[1] * 0.35 + 2, 'sin a', { c: rouge, s: 38, a: 'end' }) +
    T(M[0] + 22, M[1] - 12, 'angle a + b', { c: bleu, s: 38, a: 'start' }) + T(430, 62, 'turn the triangle a by the angle b', { s: 38 });
}
{
  const R = repere(0, 1.3, -5, 5, { x: 150, y: 150, l: 600, h: 320 });
  A['15-amplitude'] = Lg(150, R.Y(0), 760, R.Y(0), gris, 4) + Lg(150, 130, 150, 490, gris, 4) + Lg(150, R.Y(5), 750, R.Y(5), clair, 4) + Lg(150, R.Y(-5), 750, R.Y(-5), clair, 4) + Ch(suite(0, 1.3, 130, (t) => R.p(t, x(t))), vert, 8) +
    Fl(R.X(P), R.Y(0), R.X(P), R.Y(5), bleu, 9) + T(R.X(P), R.Y(0) + 84, 'A = 5 cm', { c: bleu, s: 32 }) + T(135, R.Y(5) + 12, '+5', { a: 'end' }) + T(135, R.Y(0) + 12, '0', { a: 'end' }) + T(135, R.Y(-5) + 12, '−5', { a: 'end' }) +
    T(400, 62, 'amplitude: from the middle to the edge', { s: 38 }) + T(740, R.Y(0) + 42, 'time', { c: gris, a: 'end' }) + T(400, 560, 'end to end: 10 cm, twice A', { s: 36, c: gris });
}
{
  const C = cercle(400, 335, 180);
  A['16-pulsation'] = C.trait() + [0, 1, 2, 3, 4, 5, 6].map((i) => Lg(400, 335, ...C.p(i), clair, 4)).join('') + C.arc(0, 1, 70, violet, 7) + [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const [a, b] = C.p(i, 212), c = Math.cos(i);
    return Pt(...C.p(i), bleu, 14) + T(a, b + 12 + (i === 0 ? -14 : i === 6 ? 14 : i === 5 ? 14 : 0), `${i ? (i / 10).toFixed(1) : 0} s`, { a: c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle', c: bleu, s: 36 });
  }).join('') + T(478, 290, '1 rad', { c: violet, a: 'start', s: 32 }) + T(400, 58, '10 rad/s: one radian every 0.1 s', { s: 40 });
}
{
  const R = repere(0, 1.4, -5, 5, { x: 70, y: 210, l: 680, h: 260 });
  A['17-periode'] = Lg(70, R.Y(0), 765, R.Y(0), gris, 4) + Lg(70, 190, 70, 490, gris, 4) + Ch(suite(0, 1.4, 140, (t) => R.p(t, x(t))), vert, 8) + [0, P, 2 * P].map((t) => Lg(R.X(t), 160, R.X(t), 210, bleu, 4) + Pt(...R.p(t, 5), bleu, 13)).join('') +
    doubleFleche(R.X(0), R.X(P), 170, bleu) + doubleFleche(R.X(P), R.X(2 * P), 170, bleu) + T(R.X(P / 2), 145, '0.628 s', { c: bleu, s: 38 }) + T(R.X(1.5 * P), 145, '0.628 s', { c: bleu, s: 38 }) + T(400, 62, 'period: from one peak to the next', { s: 40 }) +
    T(400, 550, '1 ÷ 0.628 = 1.59 round trips per second', { s: 34 });
}
{
  const k = 42, C = cercle(330, 330, 5 * k), [a, b] = C.p(PI / 3);
  A['18-phase'] = C.axes(235) + C.trait() + arcFleche(C, 0, PI / 3, 85) + Lg(330, 330, a, b, bleu, 6) + Lg(a, b, a, 330, vert, 5, '4 13') + Lg(330, 330, a, 330, vert, 11) + Pt(a, b, bleu, 16) + Pt(a, 330, vert, 13) +
    T(a + 26, b - 4, 'point at t = 0', { c: bleu, a: 'start', s: 38 }) + T(560, 235, 'φ = π/3', { c: violet, a: 'start', s: 36 }) + T(340, 378, '2.5 cm', { c: vert, s: 36, a: 'start' }) + T(565, 378, '5 cm', { c: gris, a: 'start' }) + T(400, 58, 'phase φ: the starting angle', { s: 42 });
}
{
  const R = repere(-0.2, 0.8, -5, 5, { x: 50, y: 220, l: 700, h: 260 }), h = R.X(0), g = R.X(-PI / 30);
  A['19-avance'] = Lg(40, R.Y(0), 765, R.Y(0), gris, 4) + Lg(h, 170, h, 500, gris, 4) + Ch(suite(-0.2, 0.8, 120, (t) => R.p(t, x(t))), gris, 6, '12 13') + Ch(suite(-0.2, 0.8, 120, (t) => R.p(t, x(t, PI / 3))), bleu, 8) + Pt(h, R.Y(5), gris, 12) + Pt(g, R.Y(5), bleu, 13) + Pt(h, R.Y(2.5), bleu, 12) +
    Fl(h, 185, g, 185, violet, 7) + T(h + 22, 160, '0.105 s earlier', { c: violet, a: 'start', s: 38 }) + T(h, 540, 't = 0') + T(R.X(0.7), 180, 'φ = 0', { c: gris, s: 36 }) + T(R.X(0.265), 290, 'φ = +π/3', { c: bleu, s: 34 }) + T(400, 62, 'positive phase: ahead, so shifted left', { s: 38 });
}
{
  const R = repere(0, 0.9, -5, 5, { x: 130, y: 160, l: 620, h: 320 }), m = 0.15;
  A['20-lire'] = Lg(130, R.Y(0), 765, R.Y(0), gris, 4) + Lg(130, 150, 130, 490, gris, 4) + Ch(suite(0, 0.9, 120, (t) => R.p(t, x(t, -1.5, 4))), vert, 8) + Lg(130, R.Y(4), R.X(m), R.Y(4), bleu, 4, '4 12') + Pt(R.X(m), R.Y(4), bleu, 13) + Pt(R.X(m + P), R.Y(4), bleu, 13) +
    Lg(R.X(m), R.Y(4), R.X(m), R.Y(0), violet, 4, '4 12') + doubleFleche(R.X(m), R.X(m + P), 160, bleu) + T(R.X(m + P / 2), 140, '2: T = 0.628 s', { c: bleu, s: 36 }) + T(115, R.Y(4) + 12, '4 cm', { c: bleu, a: 'end' }) + T(R.X(m) + 6, R.Y(0) + 46, '0.15 s', { c: violet, s: 36 }) +
    T(R.X(0.24), R.Y(4) + 24, '1: A = 4 cm', { c: bleu, a: 'start', s: 32 }) + T(400, 62, 'read the first peak', { s: 42 }) + T(400, 560, '3: φ = −10 × 0.15 = −1.5 rad', { c: violet, s: 38 });
}
const quatre = (k, cx = 400, cy = 335) => ({ C: cercle(cx, cy, 5 * k), q: (a, b) => [cx + a * k, cy - b * k] });
{
  const { C, q } = quatre(42, 400, 320), M = q(-3, 4), N = q(-4, -3), u = Math.atan2(4, -3);
  A['21-deux-mesures'] = C.axes(235) + C.trait() + arcFleche(C, u + 0.1, u + PI / 2 - 0.1, 245) + Lg(400, 320, ...M, bleu, 6) + Lg(400, 320, ...N, bleu, 5, '4 13') + Lg(...M, M[0], 320, vert, 5, '4 12') + Lg(...N, N[0], 320, vert, 5, '4 12') + Pt(...M, bleu, 16) + Pt(...N, bleu, 16) + Pt(M[0], 320, vert, 12) + Pt(N[0], 320, vert, 12) +
    T(M[0] + 6, M[1] - 32, 't = 0', { c: bleu, s: 36 }) + T(N[0] - 14, N[1] + 56, 'T/4 later', { c: bleu, s: 36, a: 'end' }) + T(M[0] + 14, 304, '−3', { c: vert, a: 'start', s: 36 }) + T(N[0] + 14, 304, '−4', { c: vert, a: 'end', s: 36 }) + T(140, 330, '¼ turn', { c: violet, a: 'end', s: 34 }) +
    T(400, 56, 'two photos give the point', { s: 42 }) + T(650, 300, 'x, in cm', { c: vert, a: 'start', s: 32 });
}
{
  const { C, q } = quatre(42, 330, 330), M = q(3, 4);
  A['22-arctangente'] = `<path d="M330 120A210 210 0 0 1 330 540Z" fill="${ciel}"/>` + C.axes(230) + C.trait() + C.arc(0, Math.atan2(4, 3), 70, violet, 7) + Lg(330, 330, M[0], 330, vert, 9) + Lg(M[0], 330, ...M, rouge, 9) + Lg(330, 330, ...M, bleu, 6) + Pt(...M, bleu, 15) +
    T(394, 376, '3', { c: vert, s: 40 }) + T(478, 262, '4', { c: rouge, s: 40, a: 'start' }) + T(560, 200, 'slope 4/3', { a: 'start', s: 36 }) + T(560, 250, 'angle 53.1°', { a: 'start', c: violet, s: 36 }) + T(240, 440, 'never', { c: gris, s: 34 }) + T(415, 440, 'answers', { c: bleu, s: 34 }) + T(400, 58, 'arctan only answers on the right', { s: 40 });
}
{
  const { C, q } = quatre(42), M = q(-3, 4), N = q(3, -4);
  A['23-piege'] = C.axes(230) + C.trait() + Lg(...q(-3.5, 14 / 3), ...q(3.5, -14 / 3), clair, 7) + arcFleche(C, 0, Math.atan2(4, -3), 65) + arcFleche(C, 0, Math.atan2(-4, 3), 95, rouge) + Lg(400, 335, ...M, bleu, 7) + Lg(400, 335, ...N, rouge, 7) + Pt(...M, bleu, 16) + Pt(...N, rouge, 16) +
    T(232, 140, '(−3, 4)', { c: bleu, a: 'end', s: 36 }) + T(556, 545, '(3, −4)', { c: rouge, a: 'start', s: 36 }) + T(425, 255, '126.9°', { c: violet, a: 'start', s: 36 }) + T(492, 388, '−53.1°', { c: rouge, a: 'start', s: 31 }) + T(400, 58, 'two opposite points, one ratio: −4/3', { s: 38 });
}
{
  const { C, q } = quatre(40, 400, 330), pts = [[3, 4, '53.1°'], [-3, 4, '126.9°'], [-3, -4, '−126.9°'], [3, -4, '−53.1°']];
  A['24-atan2'] = C.axes(200) + C.trait() + pts.map(([a, b, t]) => Lg(400, 330, ...q(a, b), bleu, 5) + Pt(...q(a, b), bleu, 15) + T(q(a, b)[0] + (a > 0 ? 26 : -26), q(a, b)[1] + (b > 0 ? -4 : 28), t, { c: violet, a: a > 0 ? 'start' : 'end', s: 38 })).join('') +
    T(618, 342, '0°', { a: 'start', s: 36 }) + T(182, 342, '±180°', { a: 'end', s: 36 }) + arcFleche(C, 0.08, 0.8, 70) + arcFleche(C, -0.08, -0.8, 70) + T(400, 60, 'atan2 reads both signs', { s: 42 }) + T(400, 580, 'four points, four angles', { s: 34, c: gris });
}
{
  const { C, q } = quatre(42, 400, 325), M = q(-3, 4), N = q(4, -3);
  A['25-ordre'] = C.axes(230) + C.trait() + Lg(...q(-4.6, -4.6), ...q(4.6, 4.6), gris, 4, '12 13') + Lg(400, 325, ...M, bleu, 7) + Lg(400, 325, ...N, rouge, 7) + Pt(...M, bleu, 16) + Pt(...N, rouge, 16) + arcFleche(C, 0, Math.atan2(4, -3), 65) + arcFleche(C, 0, Math.atan2(-3, 4), 100, rouge) +
    T(240, 116, 'atan2(4, −3)', { c: bleu, a: 'end', s: 34 }) + T(240, 160, '126.9°', { c: bleu, a: 'end', s: 36 }) + T(594, 480, 'atan2(−3, 4)', { c: rouge, a: 'start', s: 34 }) + T(594, 524, '−36.9°', { c: rouge, a: 'start', s: 36 }) + T(400, 56, 'y first, then x', { s: 44 }) + T(400, 585, 'swapped: the mirror point', { s: 34, c: rouge });
}
{
  const R = repere(0, 0.65, -5, 5, { x: 110, y: 130, l: 640, h: 330 }), u = Math.atan2(4, -3);
  A['26-reconstruire'] = Lg(110, R.Y(0), 765, R.Y(0), gris, 4) + Lg(110, 120, 110, 470, gris, 4) + Ch(suite(0, 0.65, 110, (t) => R.p(t, x(t, u - PI))), rouge, 5, '12 13') + Ch(suite(0, 0.65, 110, (t) => R.p(t, x(t, u))), vert, 8) + Pt(...R.p(0, -3), bleu, 15) + Pt(...R.p(P / 4, -4), bleu, 15) + Pt(...R.p(0.3, x(0.3, u)), violet, 15) +
    T(84, R.Y(-3) + 12, '−3', { c: bleu, a: 'end', s: 36 }) + T(R.X(P / 4) + 24, R.Y(-4) + 34, '−4', { c: bleu, a: 'start', s: 36 }) + T(R.X(0.3) - 24, R.Y(2.4) - 8, '2.4', { c: violet, a: 'end', s: 36 }) + T(R.X(0.495), R.Y(4.3), 'atan2', { c: vert, a: 'start', s: 38 }) + T(R.X(0.495), R.Y(-5.1), 'arctan', { c: rouge, a: 'start', s: 38 }) +
    T(400, 62, 'the third photo tests the model', { s: 40 }) + T(400, 550, 'x in cm, from 0 to 0.65 s', { s: 34, c: gris });
}
{
  const C = cercle(480, 325, 215);
  A['27-saut'] = `<path d="M480 325L${C.p(3).map(r).join(' ')}A215 215 0 0 0 ${C.p(-3).map(r).join(' ')}Z" fill="${menthe}"/>` + C.trait() + Lg(235, 325, 480, 325, encre, 5, '12 12') + Lg(480, 325, ...C.p(3), bleu, 6) + Lg(480, 325, ...C.p(-3), bleu, 6) + C.arc(3, 2 * PI - 3, 215, vert, 14) + arcFleche(C, 3, -3 + 0.02, 120, rouge) + Pt(...C.p(3), bleu, 15) + Pt(...C.p(-3), bleu, 15) +
    T(242, 285, '3 rad', { c: bleu, a: 'end', s: 38 }) + T(242, 390, '−3 rad', { c: bleu, a: 'end', s: 38 }) + T(480, 290, '−6 rad?', { c: rouge, s: 38, a: 'middle' }) + T(200, 480, 'real gap:', { c: vert, s: 38 }) + T(200, 528, '0.283 rad', { c: vert, s: 38 }) + T(400, 58, 'the jump at ±π', { s: 42 });
}

export default A;
