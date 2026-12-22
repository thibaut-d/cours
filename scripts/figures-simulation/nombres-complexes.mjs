// Schémas de la leçon « Nombres complexes et rotations ». Repères à échelles égales pour chaque plan complexe.
// Couleurs constantes : z en bleu, partie réelle en vert, partie imaginaire en rouge, angle en violet, second nombre en gris, résultat en encre.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, halo, cercle } from './outils.mjs';
import { argument, exponentielle, module, oscillation, produit, racine } from '../../src/lib/simulateurs/lecons/nombres-complexes.ts';

const A = {};
const PI = Math.PI;
const c = (re, im) => ({ re, im });
/** Plan complexe : origine (ox, oy), `k` pixels par unité, quadrillage de x0 à x1 et de y0 à y1. */
const plan = (ox, oy, k, [x0, x1, y0, y1]) => {
  const p = (z) => [ox + k * z.re, oy - k * z.im];
  const grille = suite(x0, x1, x1 - x0, (v) => Lg(...p(c(v, y0)), ...p(c(v, y1)), clair, 3)).join('') + suite(y0, y1, y1 - y0, (v) => Lg(...p(c(x0, v)), ...p(c(x1, v)), clair, 3)).join('');
  const axes = Lg(...p(c(x0, 0)), ...p(c(x1, 0)), gris, 4) + Lg(...p(c(0, y0)), ...p(c(0, y1)), gris, 4);
  const fl = (z, col = bleu, e = 8, d = c(0, 0)) => Fl(...p(d), ...p(z), col, e);
  const C = cercle(ox, oy, k);
  return { p, k, fond: grille + axes, axes, fl, C };
};
/** e à la puissance `t`, en exposant ; le texte reprend ensuite sur la ligne. */
const ex = (t, n = 30, suite = '') => `e<tspan dx="2" dy="-17" font-size="${n}">${t}</tspan>${suite ? `<tspan dx="12" dy="17">${suite}</tspan>` : ''}`;
const titre = (t, s = 40) => T(400, 58, t, { s });

{
  const P = plan(400, 460, 95, [-4, 4, 0, 3]);
  A['01-quart-de-tour'] = Lg(20, 460, 780, 460, gris, 4) + [-3, -2, -1, 0, 1, 2, 3].map((v) => Lg(400 + 95 * v, 450, 400 + 95 * v, 470, gris, 4)).join('') +
    P.C.arcFleche(0.05, PI - 0.05, 310, gris, 5) + P.C.arcFleche(0.08, PI / 2 - 0.03, 210, violet, 8) + P.fl(c(3, 0)) + P.fl(c(-3, 0), gris) + P.fl(c(0, 3), rouge) +
    T(685, 515, '3', { c: bleu, s: 40 }) + T(115, 515, '−3', { c: gris, s: 40 }) + T(355, 200, '?', { c: rouge, s: 48 }) +
    T(110, 145, 'half turn', { c: gris, s: 34 }) + T(110, 187, '× (−1)', { c: gris, s: 34 }) + T(490, 345, 'quarter', { c: violet, s: 32 }) + T(490, 385, 'turn', { c: violet, s: 32 }) + titre('half of a half turn: leave the line');
}
{
  const P = plan(480, 480, 82, [-5, 3, -1, 4]), z = P.p(c(-3, 4));
  A['02-nombre-complexe'] = P.fond + Lg(...z, ...P.p(c(-3, 0)), rouge, 7, '4 14') + Lg(...P.p(c(0, 0)), ...P.p(c(-3, 0)), vert, 11) + Pt(...z, bleu, 16) + Pt(...P.p(c(0, 1)), rouge, 11) + Pt(...P.p(c(1, 0)), vert, 11) +
    halo(T(z[0] + 30, z[1] + 14, '−3 + 4i', { c: bleu, a: 'start', s: 42 }) + T(358, 526, 'real part −3', { c: vert, s: 34 }) + T(z[0] - 16, 320, 'imaginary', { c: rouge, a: 'end', s: 32 }) + T(z[0] - 16, 358, 'part 4', { c: rouge, a: 'end', s: 32 }) + T(500, 412, 'i', { c: rouge, a: 'start', s: 38 }) + T(562, 526, '1', { c: vert, s: 38 })) + titre('two coordinates, one number');
}
{
  const P = plan(330, 480, 105, [-2, 4, 0, 3]), a = c(3, 1), b = c(-1, 2), s = c(2, 3);
  A['03-additionner'] = P.fond + P.fl(a) + P.fl(s, gris, 8, a) + P.fl(b, gris, 5) + P.fl(s, encre, 9) +
    halo(T(560, 462, '3 + i', { c: bleu, s: 38 }) + T(610, 270, '−1 + 2i', { c: gris, a: 'start', s: 38 }) + T(395, 235, '2 + 3i', { c: encre, a: 'end', s: 42 })) + titre('add complex numbers like arrows');
}
{
  const P = plan(500, 330, 50, [-7, 4, -5, 5]), z = P.p(c(-3, 4)), w = P.p(c(-3, -4));
  A['04-conjugue'] = P.fond + Lg(...z, ...w, violet, 5, '4 14') + P.fl(c(-3, 4)) + P.fl(c(-3, -4), gris) + Pt(...P.p(c(-6, 0)), vert, 14) +
    halo(T(z[0] - 22, z[1] + 12, 'z = −3 + 4i', { c: bleu, a: 'end', s: 36 }) + T(w[0] - 22, w[1] + 8, 'z̄ = −3 − 4i', { c: gris, a: 'end', s: 36 }) + T(150, 300, 'z + z̄ = −6', { c: vert, s: 36 }) + T(610, 318, 'mirror', { c: violet, s: 34 })) + titre('the conjugate: a mirror image');
}
{
  const P = plan(500, 490, 88, [-4, 2, 0, 4]), z = P.p(c(-3, 4)), pied = P.p(c(-3, 0));
  A['05-module'] = `<path d="M500 490L${pied.join(' ')}L${z.join(' ')}Z" fill="${ciel}"/>` + P.fond + Lg(500, 490, ...pied, vert, 11) + Lg(...pied, ...z, rouge, 11) + P.fl(c(-3, 4), bleu, 10) + Pt(500, 490, encre, 10) +
    halo(T(368, 536, '3', { c: vert, s: 42 }) + T(200, 330, '4', { c: rouge, s: 42 }) + T(385, 300, '|z|', { c: bleu, a: 'start', s: 46 })) + halo(T(516, 385, '|z| = √(3² + 4²)', { a: 'start', s: 32 }) + T(516, 435, '= 5', { a: 'start', s: 32 })) + titre('the modulus: how far from 0');
}
{
  const P = plan(400, 330, 45, [-6, 6, -5, 5]), t = argument(c(-3, 4));
  A['06-argument'] = P.fond + P.C.arcFleche(0, t, 90, violet, 8) + P.fl(c(-3, 4)) + Lg(400, 330, ...P.p(c(3, -4)), rouge, 7, '14 14') + Pt(...P.p(c(3, -4)), rouge, 12) +
    halo(T(250, 130, '−3 + 4i', { c: bleu, a: 'end', s: 36 }) + T(490, 262, '126.9°', { c: violet, a: 'start', s: 40 }) + T(555, 480, 'arctan(4 / −3)', { c: rouge, a: 'start', s: 32 }) + T(555, 520, '= −53.1°', { c: rouge, a: 'start', s: 32 }) + T(130, 500, 'use both signs', { s: 32 })) + titre('the argument: which direction');
}
{
  const u = 0.8, R = 440, C = cercle(150, 490, R), [x, y] = C.p(u);
  A['07-forme'] = Lg(110, 490, 640, 490, gris, 4) + Lg(150, 530, 150, 120, gris, 4) + `<path d="M150 490H${r(x)}V${r(y)}Z" fill="${ciel}"/>` + Lg(150, 490, x, 490, vert, 11) + Lg(x, 490, x, y, rouge, 11) + Fl(150, 490, x, y, bleu, 10) + C.arc(0, u, 90, violet, 7) +
    T(262, 455, 'θ', { c: violet, s: 44 }) + T(270, 310, 'r', { c: bleu, s: 48 }) + T(305, 545, 'r cos θ', { c: vert, s: 40 }) + T(x + 24, 345, 'r sin θ', { c: rouge, a: 'start', s: 40 }) + T(x + 24, y + 12, 'z', { c: bleu, a: 'start', s: 46 }) + titre('length and angle give both parts');
}
{
  const C = cercle(270, 300, 185), u = argument(c(-3, 4)), [x, y] = C.p(u);
  A['08-amplitude-complexe'] = C.axes(205) + C.trait() + C.arcFleche(0, u, 62, violet, 7) + C.arcFleche(u + 0.12, u + 0.85, 215, bleu, 7) + Lg(x, y, x, 512, vert, 5, '4 14') + Fl(270, 300, x, y, bleu, 9) + Lg(70, 530, 470, 530, gris, 5) + Bx(x - 27, 484, 54, 44, menthe, vert, 8) +
    T(130, 578, '−3 cm', { c: vert, s: 34 }) + halo(T(345, 262, 'φ', { c: violet, s: 44 })) + T(510, 190, 'Z = −3 + 4i', { c: bleu, a: 'start', s: 42 }) + T(500, 290, 'length A = 5 cm', { c: bleu, a: 'start', s: 31 }) + T(500, 350, 'angle φ = 2.214 rad', { c: violet, a: 'start', s: 29 }) + T(510, 500, 'shadow: the mass', { c: vert, a: 'start', s: 32 }) + titre('one number: amplitude and phase');
}
{
  const P = plan(40, 440, 62, [0, 5, 0, 4]), R = repere(0, 0.8, -6, 6, { x: 420, y: 120, l: 350, h: 360 }), S = argument(c(4, 3));
  const f = (a, q) => suite(0, 0.8, 90, (t) => R.p(t, a * Math.cos(10 * t + q)));
  A['09-somme'] = P.fond + P.fl(c(4, 0)) + P.fl(c(4, 3), gris, 8, c(4, 0)) + P.fl(c(4, 3), encre, 9) + Lg(420, 300, 770, 300, gris, 4) + Lg(420, 120, 420, 480, gris, 4) + Ch(f(4, 0), bleu, 5) + Ch(f(3, PI / 2), gris, 5, '10 12') + Ch(f(5, S), encre, 9) +
    T(165, 485, '4', { c: bleu, s: 42 }) + T(312, 355, '3i', { c: gris, s: 42 }) + T(140, 322, '5', { s: 46 }) + T(180, 555, 'add the arrows', { s: 34 }) + T(595, 555, 'add the vibrations', { s: 34 }) + T(755, 508, 't', { c: gris, s: 34 }) + titre('4 mm and 3 mm make 5 mm');
}
{
  const k = (x, y, f, t, col) => Bx(x, y, 210, 130, f, col, 8) + T(x + 105, y + 82, t, { c: col, s: 46 });
  A['10-developper'] = T(325, 145, '2', { s: 46 }) + T(545, 145, 'i', { s: 46 }) + T(180, 250, '3', { s: 46 }) + T(180, 390, '4i', { s: 46 }) + k(220, 170, menthe, '6', vert) + k(440, 170, peche, '3i', rouge) + k(220, 310, peche, '8i', rouge) + k(440, 310, menthe, '4i² = −4', vert).replace('font-size="46"', 'font-size="40"') +
    T(400, 535, '6 − 4 + (3 + 8)i = 2 + 11i', { s: 44 }) + titre('(3 + 4i) × (2 + i): four products');
}
{
  const P = plan(420, 480, 78, [-5, 4, 0, 5]), z = c(3, 4), q = produit(z, c(0, 1)), u = argument(z);
  const m = (a, b) => P.p({ re: 0.55 * (a * 0.6 - b * 0.8), im: 0.55 * (a * 0.8 + b * 0.6) });
  A['11-fois-i'] = P.fond + P.C.arcFleche(u + 0.08, u + PI / 2 - 0.05, 250, violet, 7) + Ch([m(1, 0), m(1, 1), m(0, 1)], violet, 5) + P.fl(z) + P.fl(q, encre, 9) +
    halo(T(672, 190, '3 + 4i', { c: bleu, a: 'start', s: 38 }) + T(90, 215, '−4 + 3i', { s: 38 }) + T(400, 200, '× i', { c: violet, s: 46 })) + T(400, 545, 'same length, quarter turn', { s: 36 }) + titre('multiplying by i turns the arrow');
}
{
  const z = c(2, 1), w = c(1, 1), q = produit(z, w), P = plan(70, 480, 115, [0, 3, 0, 3]), a = argument(z), b = argument(q);
  A['12-regle'] = P.fond + P.C.arc(0, a, 105, bleu, 7) + P.C.arc(a, b, 105, gris, 9) + P.fl(w, gris, 7) + P.fl(z) + P.fl(q, encre, 9) +
    halo(T(310, 378, 'z', { c: bleu, a: 'start', s: 40 }) + T(196, 350, 'w', { c: gris, a: 'start', s: 40 }) + T(210, 160, 'z · w', { a: 'start', s: 40 })) +
    T(455, 190, 'lengths multiply', { a: 'start', s: 36 }) + T(455, 240, `${module(z).toFixed(2)} × ${module(w).toFixed(2)} = ${module(q).toFixed(2)}`, { a: 'start', c: bleu, s: 32 }) + T(455, 350, 'angles add', { a: 'start', s: 36 }) + T(455, 400, '26.6° + 45° = 71.6°', { a: 'start', c: violet, s: 32 }) + titre('the rule of the product');
}
{
  const P = plan(400, 340, 70, [-5, 5, -3, 3]), t = 2 * PI / 3, q = c(Math.cos(t), Math.sin(t));
  const F = [[1, 0.3], [1, 2.7], [2.6, 2.7], [2.6, 2.2], [1.5, 2.2], [1.5, 1.7], [2.2, 1.7], [2.2, 1.2], [1.5, 1.2], [1.5, 0.3]].map(([x, y]) => c(x + 1, y - 0.3));
  const poly = (l, f, col) => `<path d="M${l.map((z) => P.p(z).map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${col}" stroke-width="6" stroke-linejoin="round"/>`;
  A['13-rotation'] = P.fond + poly(F, ciel, bleu) + poly(F.map((z) => produit(z, q)), '#eef1f5', encre) + P.C.arcFleche(0.08, t - 0.05, 105, violet, 8) + Pt(400, 340, encre, 11) + halo(T(425, 215, '120°', { c: violet, s: 38 })) + T(400, 590 - 6, 'multiply every corner by cos 120° + i sin 120°', { s: 30 }) + titre('a rotation is one multiplication');
}
{
  const l = (y, t, col) => Bx(90, y, 620, 120, '#f1f5fb', clair) + T(400, y + 77, t, { c: col, s: 46 });
  A['14-diviser'] = l(200, '√125 ÷ √5 = 5', bleu) + l(370, '79.7° − 26.6° = 53.1°', violet) + T(400, 150, '(2 + 11i) / (2 + i) = 3 + 4i', { s: 42 }) + T(400, 555, 'divide lengths, subtract angles', { s: 36 }) + titre('division undoes the product', 38);
}
{
  const C = cercle(300, 350, 200), u = 0.75, [x, y] = C.p(u), v = [x - 170 * Math.sin(u), y - 170 * Math.cos(u)];
  const q = (d, n) => [x - d * Math.cos(u) - n * Math.sin(u), y + d * Math.sin(u) - n * Math.cos(u)];
  A['15-vitesse'] = C.axes(225) + C.trait() + C.arcFleche(0, u, 70, violet, 7) + Ch([q(30, 0), q(30, 30), q(0, 30)], violet, 5) + Fl(300, 350, x, y, bleu, 9) + Fl(x, y, ...v, rouge, 9) + Pt(x, y, bleu, 14) +
    halo(T(412, 324, 't', { c: violet, s: 40 })) + T(x + 26, y + 14, 'position z', { c: bleu, a: 'start', s: 38 }) + T(x - 18, y - 74, 'velocity z′ = i · z', { c: rouge, a: 'start', s: 38 }) + T(545, 440, 'a quarter turn', { c: violet, a: 'start', s: 34 }) + T(545, 484, 'ahead', { c: violet, a: 'start', s: 34 }) + titre('turning: velocity at a right angle');
}
{
  const C = cercle(300, 330, 210), u = 1, [x, y] = C.p(u);
  A['16-euler'] = C.axes(225) + C.trait() + Lg(300, 330, x, 330, vert, 11) + Lg(x, 330, x, y, rouge, 11) + Fl(300, 330, x, y, bleu, 9) + C.arc(0, u, 60, violet, 7) + Pt(...C.p(0), gris, 11) + Pt(...C.p(PI), gris, 11) + Pt(...C.p(PI / 2), gris, 11) +
    T(x + 24, y + 6, ex('iθ', 34), { c: bleu, a: 'start', s: 46 }) + T(355, 376, 'cos θ', { c: vert, s: 34 }) + T(x + 12, 285, 'sin θ', { c: rouge, a: 'start', s: 28 }) + T(530, 344, '1', { c: gris, a: 'start', s: 38 }) + T(48, 344, '−1', { c: gris, s: 38 }) + T(300, 104, 'i', { c: gris, s: 38 }) + T(560, 500, ex('iπ', 30, '= −1'), { s: 40 }) + titre(ex('iθ', 28, 'is at distance 1 and angle θ'), 38);
}
{
  A['17-deux-ecritures'] = titre('one point, two ways to write it') + Bx(40, 130, 330, 250, menthe, vert) + Bx(430, 130, 330, 250, lilas, violet) + T(205, 215, '−3 + 4i', { s: 50 }) + T(595, 215, `5 · ${ex('2.214i')}`, { s: 48 }) +
    T(205, 295, 'across, then up', { c: vert, s: 32 }) + T(595, 295, 'length, then angle', { c: violet, s: 32 }) + T(205, 345, 'easy to add', { s: 32 }) + T(595, 345, 'easy to multiply', { s: 32 }) + T(400, 470, ex('iα', 30, `· ${ex('iβ', 30, `= ${ex('i(α + β)')}`)}`), { s: 48 }) + T(400, 530, 'exponents add, so angles add', { c: violet, s: 34 });
}
{
  const C = cercle(230, 390, 120);
  A['18-exposant'] = titre('one exponent, two settings') + T(400, 160, ex('(a + ib)t', 40), { s: 68 }) + C.axes(140) + C.trait(gris, 4) + Fl(230, 390, 350, 390, bleu, 9) + Pt(350, 390, bleu, 13) + T(395, 372, '1', { c: bleu, s: 40 }) + T(230, 560, 'start, at t = 0', { c: bleu, s: 34 }) +
    boite(470, 270, 290, 90, 'a: real part', vert, menthe, 36) + boite(470, 400, 290, 90, 'b: imaginary part', rouge, peche, 32) + T(615, 550, 'where does it go?', { s: 32 });
}
{
  const g = (x, a, t, col) => {
    const k = 62, p = (s) => { const z = exponentielle(a, 10, s); return [x + k * z.re, 300 - k * z.im]; };
    return cercle(x, 300, k).trait(clair, 4) + Ch(suite(0, 1.4, 400, p), col, 6) + Pt(...p(0), bleu, 10) + Pt(...p(1.4), encre, 10) + T(x, 475, t, { c: col, s: 38 });
  };
  A['19-croissance'] = g(135, -1, 'a &lt; 0', bleu) + g(385, 0, 'a = 0', violet) + g(655, 0.4, 'a > 0', rouge) + T(135, 525, 'closes in', { s: 34 }) + T(385, 525, 'circle', { s: 34 }) + T(655, 525, 'opens out', { s: 34 }) + T(400, 125, 'b = 10 rad/s in all three', { c: gris, s: 34 }) + titre('a sets the distance, b the turning', 38);
}
{
  const k = 28, P = (t) => { const z = exponentielle(-1, 10, t); return [165 + 5 * k * z.re, 300 - 5 * k * z.im]; }, R = repere(0, 3, -5.4, 5.4, { x: 370, y: 120, l: 400, h: 360 });
  A['20-amortie'] = Lg(15, 300, 315, 300, clair, 4) + Lg(165, 150, 165, 450, clair, 4) + Ch(suite(0, 3, 700, P), bleu, 5) + Pt(...P(0), bleu, 11) + R.axes.replace(/y1="480" x2="770" y2="480"/, 'y1="300" x2="770" y2="300"') + Ch(suite(0, 3, 80, (t) => R.p(t, 5 * Math.exp(-t))), violet, 5, '12 12') + Ch(suite(0, 3, 80, (t) => R.p(t, -5 * Math.exp(-t))), violet, 5, '12 12') + Ch(suite(0, 3, 400, (t) => R.p(t, 5 * exponentielle(-1, 10, t).re)), vert, 7) +
    T(165, 530, 'spiral', { c: bleu, s: 38 }) + T(570, 530, 'its real part', { c: vert, s: 38 }) + T(500, 170, `envelope 5 ${ex('−t', 28)}`, { c: violet, a: 'start', s: 32 }) + T(748, 345, 't', { c: gris, s: 34 }) + titre('the shadow of a spiral fades away', 38);
}
{
  const y = 300, g = 400, zig = [[80, y], ...Array.from({ length: 12 }, (_, i) => [95 + (285 * (i + 0.5)) / 12, y + (i % 2 ? 24 : -24)]), [g, y]];
  A['21-equation'] = Lg(80, 220, 80, 380, encre, 9) + Ch(zig, gris, 6) + Lg(80, 380, 770, 380, gris, 5) + Bx(g, 235, 150, 143, ciel, bleu, 10) + T(g + 75, 320, 'm', { c: bleu, s: 50 }) + Fl(g + 75, 205, g + 235, 205, bleu, 7) + T(g + 255, 216, 'x′', { c: bleu, a: 'start', s: 40 }) + Fl(g - 10, 420, g - 170, 420, vert, 8) + Fl(g + 160, 420, g + 70, 420, rouge, 8) +
    T(g - 90, 470, 'spring: −k · x', { c: vert, s: 34 }) + T(g + 190, 470, 'friction: −c · x′', { c: rouge, s: 34 }) + T(400, 555, 'm · x″ + c · x′ + k · x = 0', { s: 44 }) + titre('two forces, one equation');
}
{
  const l = (y, a, b) => T(190, y, a, { s: 42, a: 'end', c: gris }) + T(220, y, b, { s: 42, a: 'start' });
  A['22-polynome'] = titre(`try z = ${ex('st')}`) + l(150, 'z =', ex('st')) + l(215, 'z′ =', `s · ${ex('st')}`) + l(280, 'z″ =', `s² · ${ex('st')}`) + T(590, 190, 'each derivative:', { c: violet, s: 32 }) + T(590, 235, 'one more s', { c: violet, s: 32 }) + Fl(400, 320, 400, 400, violet, 8) + Bx(130, 420, 540, 110, ciel, bleu) + T(400, 490, 'm · s² + c · s + k = 0', { s: 46 });
}
const parabole = (f, x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, trace: Ch(suite(x0, x1, 120, (s) => R.p(s, f(s))), bleu, 8) }; };
{
  const R = parabole((s) => s * s + 2 * s - 3, -5, 3, -5, 12, { x: 70, y: 100, l: 660, h: 430 }), y = R.Y(0);
  A['23-discriminant'] = Lg(70, y, 730, y, gris, 4) + Lg(R.X(0), 100, R.X(0), 530, gris, 4) + R.trace + Pt(R.X(-3), y, rouge, 15) + Pt(R.X(1), y, rouge, 15) + halo(T(R.X(-3) + 38, y - 18, '−3', { c: rouge, s: 42 }) + T(R.X(1) - 26, y - 18, '1', { c: rouge, s: 42 })) + T(345, 200, 's² + 2s − 3', { c: bleu, s: 40 }) + T(R.X(-1), 580, 'Δ = 16: two real roots', { s: 38 }) + titre('roots: where the curve meets 0');
}
{
  const R = parabole((s) => s * s + 2 * s + 100, -12, 10, 0, 230, { x: 70, y: 110, l: 660, h: 390 });
  A['24-negatif'] = Lg(70, 500, 730, 500, gris, 5) + Lg(R.X(0), 110, R.X(0), 500, gris, 4) + R.trace + Lg(R.X(-1), R.Y(99) + 14, R.X(-1), 494, violet, 6, '10 12') + Pt(R.X(-1), R.Y(99), violet, 14) + halo(T(R.X(-1) - 22, 435, 'gap: 99', { c: violet, a: 'end', s: 38 })) + T(R.X(-1), 180, 's² + 2s + 100', { c: bleu, s: 40 }).replace('<text', '<text stroke="#fff" stroke-width="12" paint-order="stroke"') + T(400, 565, 'Δ = −396: no real root', { s: 40 }) + titre('the curve never reaches 0');
}
{
  const s = racine(1, 2, 100), k = 21, C = cercle(330, 325, 10 * k), P = plan(330, 325, k, [0, 0, 0, 0]), h = P.p(s), b = P.p(c(s.re, -s.im));
  A['25-conjuguees'] = C.axes(235) + `<circle cx="330" cy="325" r="210" fill="none" stroke="${gris}" stroke-width="4" stroke-dasharray="8 12"/>` + Fl(330, 325, ...C.p(0.45), gris, 6) + Lg(h[0], 325, ...h, rouge, 8) + Pt(...h, bleu, 15) + Pt(...b, bleu, 15) +
    T(h[0] - 28, h[1] - 4, '−1 + 9.95i', { c: bleu, a: 'end', s: 36 }) + T(b[0] - 30, b[1] + 30, '−1 − 9.95i', { c: bleu, a: 'end', s: 36 }) + T(292, 235, 'b = 9.95', { c: rouge, a: 'end', s: 30 }) + T(555, 210, 'radius ω₀ = 10', { c: gris, a: 'start', s: 32 }) + T(565, 430, 'height b:', { c: rouge, a: 'start', s: 32 }) + T(565, 470, 'a little less', { c: rouge, a: 'start', s: 32 }) + titre('two mirror roots, at distance 10', 38);
}
{
  const C = cercle(400, 330, 190);
  A['26-theoreme'] = C.axes(225) + C.trait(gris, 4) + [0, 1, 2].map((i) => Lg(400, 330, ...C.p((2 * PI * i) / 3), clair, 5) + Pt(...C.p((2 * PI * i) / 3), bleu, 17)).join('') + C.arc(0, (2 * PI) / 3, 60, violet, 7) +
    T(625, 316, '2', { c: bleu, a: 'start', s: 44 }) + T(278, 152, '−1 + 1.73i', { c: bleu, a: 'end', s: 36 }) + T(278, 532, '−1 − 1.73i', { c: bleu, a: 'end', s: 36 }) + halo(T(452, 262, '120°', { c: violet, a: 'start', s: 34 })) + T(660, 540, 'degree 3, 3 roots', { s: 32 }) + titre('s³ = 8 has three solutions');
}
{
  const s = racine(1, 2, 100), Z = module(c(5, (5 * s.re) / s.im)), T1 = (2 * PI) / s.im, R = repere(0, 2.6, -5.6, 5.6, { x: 90, y: 100, l: 660, h: 400 });
  A['27-mouvement'] = Lg(90, 300, 750, 300, gris, 4) + Lg(90, 100, 90, 500, gris, 4) + [1, -1].map((q) => Ch(suite(0, 2.6, 80, (t) => R.p(t, q * Z * Math.exp(-t))), violet, 5, '12 12')).join('') + Ch(suite(0, 2.6, 400, (t) => R.p(t, oscillation(5, s, t))), vert, 8) + [0, 1, 2].map((i) => Pt(...R.p(i * T1, oscillation(5, s, i * T1)), encre, 13)).join('') +
    T(112, 104, '5 cm', { a: 'start', s: 34 }) + T(R.X(T1), 180, `${oscillation(5, s, T1).toFixed(2)} cm`, { s: 34, a: 'start' }) + T(R.X(2 * T1), 228, `${oscillation(5, s, 2 * T1).toFixed(2)} cm`, { s: 34, a: 'start' }) + T(740, 345, 't', { c: gris, s: 34 }) + T(420, 555, 'every 0.631 s, only 53% is left', { s: 38 }) + titre('released from 5 cm, with friction');
}
export default A;
