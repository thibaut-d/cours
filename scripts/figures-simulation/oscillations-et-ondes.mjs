// Schémas de la leçon « Oscillations et ondes ». Courbes calculées par le simulateur de la leçon.
// Couleurs constantes : la masse, sa position et la corde en bleu, le ressort en vert, le frottement en rouge, la poussée en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, halo, doubleFleche } from './outils.mjs';
import { amplitudeEn, etabli, libre, onde, poussee } from '../../src/lib/simulateurs/lecons/oscillations-et-ondes.ts';

const A = {};
const PI = Math.PI;
/** F_T, avec son indice ; le texte reprend ensuite sur la ligne. */
const FT = (suite = '') => `F<tspan dy="9" font-size="28">T</tspan>${suite && `<tspan dy="-9">${suite}</tspan>`}`;
const titre = (t, s = 40) => T(400, 58, t, { s });
const ressort = (x0, x1, y, c = vert, h = 24) => Ch([[x0, y], ...Array.from({ length: 12 }, (_, i) => [x0 + 12 + ((x1 - x0 - 24) * (i + 0.5)) / 12, y + (i % 2 ? h : -h)]), [x1, y]], c, 6);
/** Repère dont l’axe horizontal passe par y = 0. */
const plan0 = (x0, x1, y0, y1, z) => {
  const R = repere(x0, x1, y0, y1, z);
  return { ...R, fond: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4), trace: (f, c, e = 7, n = 300, a = x0, b = x1, d = '') => Ch(suite(a, b, n, (x) => R.p(x, f(x))), c, e, d) };
};

{
  const ligne = (y, dx, col) => Lg(90, y - 60, 90, y + 50, encre, 9) + Lg(90, y + 50, 720, y + 50, gris, 4) + ressort(90, 330 + dx, y) + Bx(330 + dx, y - 48, 96, 96, ciel, bleu, 10);
  A['01-rappel'] = titre('pull it right, the spring pulls it back left', 34) + ligne(190, 0) + ligne(400, 170) + Lg(378, 245, 378, 470, gris, 4, '4 14') + T(378, 118, 'rest', { c: gris, s: 32 }) + T(378, 204, 'm', { c: bleu, s: 42 }) + T(548, 414, 'm', { c: bleu, s: 42 }) +
    Fl(378, 325, 548, 325, bleu, 6) + T(565, 336, 'x = 5 cm', { c: bleu, s: 34, a: 'start' }) + Fl(495, 505, 335, 505, vert, 9) + T(415, 562, 'spring: −k · x = −5 N', { c: vert, s: 36 });
}
{
  A['02-equation'] = titre('Newton’s law, one line') + boite(60, 140, 290, 120, 'm · x″', bleu, ciel, 50) + T(400, 218, '=', { s: 54 }) + boite(450, 140, 290, 120, '−k · x', vert, menthe, 50) +
    T(205, 310, 'mass ×', { c: bleu, s: 34 }) + T(205, 352, 'acceleration', { c: bleu, s: 34 }) + T(595, 310, 'force of', { c: vert, s: 34 }) + T(595, 352, 'the spring', { c: vert, s: 34 }) + Bx(130, 420, 540, 120, '#f1f5fb', clair) + T(400, 497, 'm · x″ + k · x = 0', { s: 50 });
}
{
  const R = (y) => plan0(0, 1.3, -1.25, 1.25, { x: 250, y, l: 510, h: 130 });
  const l = (y, f, c, t, u) => { const P = R(y); return P.fond + P.trace(f, c, 7) + T(230, y + 60, t, { c, s: 40, a: 'end' }) + T(230, y + 100, u, { c: gris, s: 28, a: 'end' }); };
  const w = 10;
  A['03-solution'] = titre('differentiate twice: the same curve, flipped', 36) + Lg(R(100).X(2 * PI / 10), 95, R(100).X(2 * PI / 10), 535, clair, 5) + l(100, (t) => Math.cos(w * t), bleu, 'x', 'position') + l(250, (t) => -Math.sin(w * t), gris, 'x′', 'velocity') + l(400, (t) => -Math.cos(w * t), vert, 'x″', 'acceleration') +
    T(505, 578, 'x″ = −ω₀² · x', { s: 38 });
}
{
  const P = plan0(0, 0.9, -5.8, 5.8, { x: 110, y: 110, l: 640, h: 370 });
  A['04-depart'] = titre('same spring, two different starts') + P.fond + P.trace((t) => 5 * Math.cos(10 * t), bleu, 8) + P.trace((t) => 5 * Math.cos(10 * t + 0.9273), encre, 6, 300, 0, 0.9, '16 12') + Pt(...P.p(0, 5), bleu, 14) + Pt(...P.p(0, 3), encre, 14) +
    halo(T(280, 150, '5 cm, released', { c: bleu, s: 34 })) + T(95, 135, '5', { c: bleu, s: 34, a: 'end' }) + T(95, 215, '3', { s: 34, a: 'end' }) + Fl(...P.p(0, 3), ...P.p(0.055, 0.8), encre, 7) + T(400, 530, 'dashes: 3 cm, pushed back at 40 cm/s', { s: 34 }) + T(735, 335, 't', { c: gris, s: 34 }) + T(400, 580, 'two numbers choose the motion', { c: violet, s: 34 });
}
{
  const P = plan0(0, 0.628, 0, 0.14, { x: 90, y: 110, l: 670, h: 340 }), ep = (t) => 0.125 * Math.cos(10 * t) ** 2, ec = (t) => 0.125 * Math.sin(10 * t) ** 2;
  A['05-energie'] = titre('energy changes form, the total stays') + P.fond + Lg(90, P.Y(0.125), 760, P.Y(0.125), encre, 7) + P.trace(ep, vert, 8) + P.trace(ec, bleu, 8, 300, 0, 0.628, '18 12') +
    T(425, 130, 'total: 0.125 J', { s: 34 }).replace('<text', '<text stroke="#fff" stroke-width="0"') + halo(T(425, 235, 'spring', { c: vert, s: 36 }) + T(258, 410, 'motion', { c: bleu, s: 36 })) + T(90, 495, '0', { c: gris, s: 32 }) + T(425, 495, '0.314 s', { c: gris, s: 32 }) + T(735, 495, '0.628 s', { c: gris, s: 32 }) + T(400, 560, 'green: spring. blue dashes: motion.', { s: 34 });
}
{
  const o = [330, 110], L = 340, u = 0.42, x = o[0] + L * Math.sin(u), y = o[1] + L * Math.cos(u);
  const arc = suite(-u, u, 40, (a) => [o[0] + L * Math.sin(a), o[1] + L * Math.cos(a)]);
  A['06-balancoire'] = titre('a swing: gravity plays the spring') + Lg(200, 110, 460, 110, encre, 10) + Ch(arc, clair, 6, '4 14') + Lg(...o, o[0], o[1] + L + 30, gris, 4, '4 14') + Lg(...o, x, y, bleu, 7) + `<g transform="rotate(${r((-u * 180) / PI)} ${r(x)} ${r(y)})">${Bx(x - 46, y - 8, 92, 26, ciel, bleu, 6)}</g>` +
    Ch(suite(0, u, 20, (a) => [o[0] + 110 * Math.sin(a), o[1] + 110 * Math.cos(a)]), violet, 7) + T(362, 265, 'θ', { c: violet, s: 44 }) + Fl(x - 60, y + 38, x - 165, y + 72, vert, 9) + T(x - 60, 548, 'pull back', { c: vert, s: 34 }) + T(450, 262, 'ℓ = 2.5 m', { c: bleu, s: 36, a: 'start' }) + T(570, 380, 'one swing:', { s: 34, a: 'start' }) + T(570, 424, '3.17 s', { s: 40, a: 'start' }) + T(570, 500, 'small angles', { c: rouge, s: 32, a: 'start' });
}
{
  const y = 270;
  A['07-frottement'] = titre('friction always opposes the velocity', 38) + Lg(90, y - 80, 90, y + 70, encre, 9) + Lg(90, y + 70, 770, y + 70, gris, 5) + ressort(90, 400, y) + Bx(400, y - 65, 140, 133, ciel, bleu, 10) + T(470, y + 16, 'm', { c: bleu, s: 50 }) + Fl(470, 170, 640, 170, bleu, 7) + T(555, 145, 'velocity x′', { c: bleu, s: 34 }) +
    Fl(395, 385, 230, 385, vert, 9) + Fl(560, 385, 460, 385, rouge, 9) + T(255, 440, 'spring −k · x', { c: vert, s: 34 }) + T(570, 440, 'friction −c · x′', { c: rouge, s: 34 }) + Bx(110, 480, 580, 90, '#f1f5fb', clair) + T(400, 540, 'm · x″ + c · x′ + k · x = 0', { s: 42 });
}
const temps = { x: 100, y: 110, l: 650, h: 370 };
{
  const P = plan0(0, 2, -5.6, 5.6, temps), T1 = (2 * PI) / Math.sqrt(99);
  A['08-pseudo'] = titre('each swing keeps 53% of the last') + P.fond + [1, -1].map((s) => P.trace((t) => (s * 50 / Math.sqrt(99)) * Math.exp(-t), rouge, 5, 80, 0, 2, '12 12')).join('') + P.trace((t) => libre(2, 5, t), bleu, 8, 400) + [0, 1, 2, 3].map((i) => Pt(...P.p(i * T1, libre(2, 5, i * T1)), encre, 13)).join('') +
    T(122, 118, '5 cm', { s: 34, a: 'start' }) + T(P.X(T1), P.Y(3.35), '2.66', { s: 34 }) + T(P.X(2 * T1), P.Y(2.05), '1.41', { s: 34 }) + T(P.X(3 * T1), P.Y(1.4), '0.75', { s: 34 }) + doubleFleche(P.X(0) + 4, P.X(T1), 515, gris) + T(P.X(T1) + 24, 526, '0.631 s', { c: gris, s: 34, a: 'start' }) + T(400, 580, 'c = 2 kg/s: it oscillates and dies away', { c: rouge, s: 34 });
}
{
  const P = plan0(0, 1.6, -0.6, 5.6, { ...temps, h: 360 });
  A['09-aperiodique'] = titre('more friction, slower return') + P.fond + P.trace((t) => libre(25, 5, t), bleu, 8) + P.trace((t) => libre(50, 5, t), encre, 7, 300, 0, 1.6, '18 12') +
    T(420, 180, 'dashes: c = 50 kg/s', { s: 34, a: 'start' }) + T(420, 230, 'solid: c = 25 kg/s', { c: bleu, s: 34, a: 'start' }) + T(85, 150, '5 cm', { s: 28, a: 'end' }) + T(740, 480, '1.6 s', { c: gris, s: 32 }) + T(400, 560, 'no swing past the middle', { c: rouge, s: 36 });
}
{
  const P = plan0(0, 1, -1.2, 5.6, { ...temps, h: 370 });
  A['10-critique'] = titre('c = 20 kg/s: the boundary') + P.fond + P.trace((t) => libre(10, 5, t), gris, 6, 300, 0, 1, '6 13') + P.trace((t) => libre(50, 5, t), encre, 6, 300, 0, 1, '18 12') + P.trace((t) => libre(20, 5, t), bleu, 9) +
    T(390, 150, 'solid: 20, fast', { c: bleu, s: 34, a: 'start' }) + T(390, 200, 'long dashes: 50, slow', { s: 34, a: 'start' }) + T(390, 505, 'dots: 10, goes past', { c: gris, s: 34, a: 'start' }) + T(85, 150, '5 cm', { s: 28, a: 'end' }) + T(735, 455, '1 s', { c: gris, s: 32 }) + T(400, 565, 'released from 5 cm, with no velocity', { s: 34 });
}
{
  const X = (z) => 90 + 620 * (z / 2);
  const mini = (x, c, col) => { const P = plan0(0, 1.6, -5.5, 5.5, { x, y: 130, l: 190, h: 170 }); return P.fond + P.trace((t) => libre(c, 5, t), col, 6, 200); };
  A['11-zeta'] = titre('one number sorts the three regimes', 38) + mini(60, 2, bleu) + mini(305, 20, violet) + mini(550, 40, rouge) + Lg(90, 390, 400, 390, bleu, 14) + Lg(400, 390, 740, 390, rouge, 14) + Pt(400, 390, violet, 20) + Pt(X(0.1), 390, encre, 16) +
    T(X(0.1) + 6, 450, '0.1: ours', { s: 32 }) + T(400, 450, 'ζ = 1', { c: violet, s: 38 }) + T(245, 510, 'below 1: swings', { c: bleu, s: 32 }) + T(400, 565, 'at 1: critical', { c: violet, s: 32 }) + T(600, 510, 'above 1: creeps back', { c: rouge, s: 32 });
}
{
  const y = 270;
  A['12-force'] = titre('now, something keeps pushing') + Lg(90, y - 80, 90, y + 70, encre, 9) + Lg(90, y + 70, 770, y + 70, gris, 5) + ressort(90, 330, y) + Bx(330, y - 65, 140, 133, ciel, bleu, 10) + T(400, y + 16, 'm', { c: bleu, s: 50 }) + doubleFleche(490, 700, y, violet) + T(595, y - 35, 'push', { c: violet, s: 40 }) +
    (() => { const P = plan0(0, 2, -1.2, 1.2, { x: 120, y: 380, l: 400, h: 140 }); return P.fond + P.trace((t) => Math.cos(2 * PI * 1.25 * t), violet, 7); })() + T(545, 440, 'F₀ · cos(ωt)', { c: violet, s: 38, a: 'start' }) + T(545, 490, 'F₀ = 1 N', { c: violet, s: 34, a: 'start' }) + T(320, 565, 'time', { c: gris, s: 32 });
}
{
  const P = plan0(0, 6, -2.4, 2.4, temps), a = etabli(2, 5).amplitude;
  A['13-regimes'] = titre('untidy at first, then steady') + `<rect x="100" y="110" width="${r(P.X(3) - 100)}" height="370" fill="${peche}"/>` + `<rect x="${r(P.X(3))}" y="110" width="${r(750 - P.X(3))}" height="370" fill="${menthe}"/>` + P.fond + [1, -1].map((s) => Lg(100, P.Y(s * a), 750, P.Y(s * a), gris, 4, '12 12')).join('') + P.trace((t) => poussee(2, 5, t), bleu, 7, 700) +
    T(262, 150, 'transient', { c: rouge, s: 36 }) + T(588, 150, 'steady state', { c: vert, s: 36 }) + T(P.X(3), 525, '3 s', { c: gris, s: 34 }) + T(730, 525, '6 s', { c: gris, s: 34 }) + T(400, 578, 'pushed at 5 rad/s, starting from rest', { c: violet, s: 34 });
}
const reponse = (c, z, ymax) => { const P = plan0(0, 20, 0, ymax, z); return P; };
{
  const P = reponse(2, temps, 5.8), f = (w) => etabli(2, w).amplitude, q = (w, t, dx, dy, a = 'start') => Pt(...P.p(w, f(w)), bleu, 14) + T(P.X(w) + dx, P.Y(f(w)) + dy, t, { c: bleu, s: 34, a });
  A['14-amplitude'] = titre('same force, very different answers') + P.fond + P.trace(f, bleu, 7, 400) + q(2, '1.04 cm', -30, -28) + q(10, '5.00 cm', 26, 14) + q(20, '0.33 cm', 8, -28, 'end') + T(P.X(2), 525, '2', { c: violet, s: 34 }) + T(P.X(10), 525, '10', { c: violet, s: 34 }) + T(P.X(20), 525, '20', { c: violet, s: 34 }) + T(400, 580, 'rhythm of the push, ω, in rad/s', { c: violet, s: 34 });
}
{
  const P = reponse(2, temps, 10.8), g = (c, col, e, d) => P.trace((w) => etabli(c, w).amplitude, col, e, 600, 0, 20, d);
  A['15-pic'] = titre('less friction, taller peak') + P.fond + Lg(P.X(10), 110, P.X(10), 480, clair, 4) + g(1, gris, 6, '16 10') + g(2, bleu, 9) + g(5, violet, 6, '6 13') + g(15, rouge, 6) +
    halo(T(P.X(10) + 30, 160, 'ζ = 0.05', { c: gris, s: 34, a: 'start' }) + T(P.X(10) + 40, 300, 'ζ = 0.1: ours', { c: bleu, s: 34, a: 'start' }) + T(P.X(7), 385, 'ζ = 0.25', { c: violet, s: 34, a: 'end' })) + T(P.X(13), 395, 'ζ = 0.75: no peak', { c: rouge, s: 30, a: 'start' }) + T(P.X(10), 525, '10 rad/s', { c: gris, s: 34 }) + T(400, 580, 'amplitude against rhythm of the push', { s: 34 });
}
{
  const l = (y, w, t, u) => { const P = plan0(0, 2, -1.3, 1.3, { x: 330, y, l: 430, h: 125 }), ph = etabli(2, w).phase; return P.fond + P.trace((k) => Math.cos(2 * PI * k + ph), bleu, 10) + P.trace((k) => Math.cos(2 * PI * k), '#fff', 9, 200, 0, 2, '16 14') + P.trace((k) => Math.cos(2 * PI * k), violet, 5, 200, 0, 2, '16 14') + T(30, y + 52, t, { s: 34, a: 'start' }) + T(30, y + 96, u, { c: bleu, s: 32, a: 'start' }); };
  A['16-phase'] = titre('how far behind the push?') + l(95, 2, '2 rad/s', 'almost together') + l(245, 10, '10 rad/s', 'a quarter turn') + l(395, 20, '20 rad/s', 'almost opposite') + T(400, 558, 'dashes: push. solid: mass.', { s: 34 }) + T(400, 592, 'heights not to scale', { c: gris, s: 30 });
}
{
  const P = plan0(0, 31, 0, 17, temps), pts = Array.from({ length: 30 }, (_, i) => [i + 1, 15 * (1 - 0.9 ** (i + 1))]);
  A['17-petites'] = titre('small pushes add up, then level off', 38) + P.fond + Lg(100, P.Y(15), 750, P.Y(15), rouge, 5, '14 12') + pts.map(([n, a]) => Pt(P.X(n), P.Y(a), bleu, 9)).join('') + T(430, 142, 'limit: 15°', { c: rouge, s: 36 }) + Lg(P.X(1) + 16, P.Y(1.5), 222, P.Y(1.5), bleu, 4) + T(235, P.Y(1.5) + 11, 'first push: 1.5°', { c: bleu, s: 32, a: 'start' }) + T(P.X(10), 525, '10', { c: gris, s: 34 }) + T(P.X(20), 525, '20', { c: gris, s: 34 }) + T(P.X(30), 525, '30', { c: gris, s: 34 }) + T(400, 580, 'number of pushes', { c: violet, s: 34 });
}
const bosse = (u) => Math.exp(-((u / 0.2) ** 2));
{
  const f = (y0, c) => { const X = (x) => 60 + 340 * x; return { X, trait: Ch(suite(0, 2, 200, (x) => [X(x), y0 - 105 * bosse(x - c)]), bleu, 8) }; };
  const a = f(250, 0.5), b = f(450, 1.3);
  A['18-onde'] = titre('the bump travels, the string stays') + a.trait + b.trait + Lg(a.X(1.3), 130, a.X(1.3), 500, clair, 4) + Pt(a.X(1.3), 250, rouge, 14) + Pt(b.X(1.3), 345, rouge, 14) + Fl(a.X(1.3) + 150, 435, a.X(1.3) + 150, 345, rouge, 7) + Fl(a.X(0.5) + 80, 165, a.X(0.5) + 210, 165, bleu, 7) +
    T(110, 130, 'first', { c: gris, s: 34 }) + T(110, 400, 'later', { c: gris, s: 34 }) + T(400, 560, 'red mark: up, then down, same place', { c: rouge, s: 34 });
}
{
  const P = plan0(-0.6, 1.7, 0, 1.6, { x: 60, y: 130, l: 690, h: 300 });
  A['19-progressive'] = titre('same shape, moved by v · t') + P.fond.replace(/<line[^>]*\/>$/, '') + P.trace(bosse, gris, 6, 200, -0.6, 1.7, '14 11') + P.trace((x) => bosse(x - 1), bleu, 9) + doubleFleche(P.X(0), P.X(1), 205, violet) + T(P.X(0.5), 180, 'v · t = 1 m', { c: violet, s: 36 }) + T(P.X(0), 480, 't = 0', { c: gris, s: 36 }) + T(P.X(1), 480, 't = 0.05 s', { c: bleu, s: 36 }) + T(400, 555, 'y(x, t) = f(x − v · t)', { s: 44 });
}
{
  const P = (y) => plan0(0, 1, -1.2, 1.2, { x: 90, y, l: 670, h: 150 }), a = P(110), b = P(355), c = (n) => (u) => Math.sin(2 * PI * n * u);
  A['20-longueur'] = titre('one period in time, one wavelength in space', 34) + a.fond + a.trace(c(2), bleu, 8) + doubleFleche(a.X(0.125), a.X(0.625), 98, violet).replaceAll('98', '92') + T(a.X(0.375), 300, 'photo of the string: λ = 4 m', { c: violet, s: 32 }).replace(/x="[\d.]+"/, 'x="425"') + b.fond + b.trace(c(2), encre, 7) + T(425, 548, 'film of one point: T = 0.2 s', { s: 32 }) + doubleFleche(b.X(0.125), b.X(0.625), 337, encre);
}
{
  const f = (x) => 250 - 120 * Math.sin(PI * x), X = (x) => 90 + 620 * x, a = 0.3, b = 0.7, p = (x) => [X(x), f(x) + 30], pente = (x) => { const u = Math.atan2(-120 * PI * Math.cos(PI * x), 620); return [Math.cos(u), Math.sin(u)]; };
  const [pa, pb] = [pente(a), pente(b)], [A0, B0] = [p(a), p(b)], L = 190;
  A['21-equation-corde'] = titre('a curved piece is pulled back') + Ch(suite(0, 1, 80, p), clair, 7) + Ch(suite(a, b, 40, p), bleu, 13) + Fl(...A0, A0[0] - L * pa[0], A0[1] - L * pa[1], vert, 8) + Fl(...B0, B0[0] + L * pb[0], B0[1] + L * pb[1], vert, 8) + T(150, 190, `pull ${FT()}`, { c: vert, s: 34 }) + T(650, 190, `pull ${FT()}`, { c: vert, s: 34 }) + Fl(400, 200, 400, 330, rouge, 10) + T(400, 372, 'net force', { c: rouge, s: 36 }) +
    T(400, 460, 'the two pulls differ in slope', { s: 36 }) + T(400, 535, 'more curved: larger force', { c: rouge, s: 36 });
}
{
  const l = (y, FT, mu, v, col, t) => boite(40, y, 270, 90, t, col, ciel, 34) + Lg(350, y + 45, 760, y + 45, clair, 6) + Fl(350, y + 45, 350 + 13 * v, y + 45, col, 10) + T(350 + 6.5 * v, y + 22, `${v.toFixed(1)} m/s`, { c: col, s: 32 });
  A['22-celerite'] = titre('tighter is faster, heavier is slower', 38) + l(125, 40, 0.1, 20, bleu, 'our string') + l(255, 80, 0.1, 800 ** 0.5, vert, 'tension × 2') + l(385, 40, 0.2, 200 ** 0.5, rouge, 'mass × 2') + T(400, 560, `v = √(${FT(' / μ)')}`, { s: 48 });
}
{
  const X = (x) => 60 + 340 * x, l = (y0, d, col) => Ch(suite(0, 2, 200, (x) => [X(x), y0 - 75 * (bosse(x - 1 + d) + bosse(x - 1 - d))]), col, 8);
  A['23-superposition'] = titre('they cross, add up, and carry on') + l(200, 0.55, bleu) + l(370, 0, encre) + l(500, 0.55, bleu) + Fl(X(0.45) + 75, 140, X(0.45) + 165, 140, bleu, 7) + Fl(X(1.55) - 75, 140, X(1.55) - 165, 140, bleu, 7) + Fl(X(0.45) - 70, 440, X(0.45) - 150, 440, bleu, 7) + Fl(X(1.55) + 70, 440, X(1.55) + 150, 440, bleu, 7) +
    T(X(1) + 90, 270, 'heights add', { s: 34, a: 'start' }) + T(95, 135, 'before', { c: gris, s: 32 }) + T(400, 480, 'after', { c: gris, s: 32 }) + T(400, 570, 'y₁ + y₂, at every point', { s: 38 });
}
{
  const X = (x) => 60 + 300 * x, l = (y0, s, c) => Ch(suite(0, 2, 200, (x) => [X(x), y0 - s * 95 * bosse(x - c)]), bleu, 8) + Lg(X(2), y0 - 100, X(2), y0 + 100, encre, 14) + Pt(X(2), y0, rouge, 13);
  A['24-reflexion'] = titre('a fixed end sends it back upside down', 38) + l(225, 1, 1.1) + l(420, -1, 1.1) + Fl(X(1.1) + 80, 160, X(1.1) + 200, 160, bleu, 7) + Fl(X(1.1) - 80, 490, X(1.1) - 200, 490, bleu, 7) + T(110, 175, 'before', { c: gris, s: 34 }) + T(110, 385, 'after', { c: gris, s: 34 }) + T(400, 572, 'red point: nailed, height always 0', { c: rouge, s: 34 });
}
{
  const l = (y, s, col, t) => { const P = plan0(0, 2, -1.2, 1.2, { x: 60, y, l: 680, h: 130 }); return P.fond.replace(/<line[^>]*\/>$/, '') + P.trace((x) => onde(1, s, 10, x, 0.01), col, 8) + (s > 0 ? Fl(330, y - 22, 480, y - 22, col, 8) : Fl(480, y - 22, 330, y - 22, col, 8)) + T(s > 0 ? 200 : 610, y - 12, t, { c: col, s: 32 }); };
  A['25-deux-ondes'] = titre('two equal waves, opposite ways') + l(145, 1, bleu, 'to the right') + T(400, 330, '+', { s: 60 }) + l(385, -1, vert, 'to the left') + T(400, 575, '= what does the string do?', { s: 38 });
}
{
  const P = plan0(0, 2, -4.6, 4.6, { x: 60, y: 120, l: 680, h: 340 }), s = (t) => (x) => onde(2, 1, 10, x, t) + onde(2, -1, 10, x, t);
  A['26-stationnaire'] = titre('it swings on the spot') + P.fond.replace(/<line[^>]*\/>$/, '') + P.trace(s(0.05), bleu, 6, 200, 0, 2, '14 11') + P.trace(s(0.017), gris, 5) + P.trace(s(0), bleu, 9) + [0, 1, 2].map((x) => Pt(...P.p(x, 0), rouge, 16)).join('') + doubleFleche(P.X(0), P.X(1), 500, violet) + T(P.X(1) + 25, 511, 'λ / 2 = 1 m', { c: violet, s: 34, a: 'start' }) + halo(T(P.X(1), 200, 'node', { c: rouge, s: 36 }) ) + T(P.X(1.5), 118, 'antinode', { c: bleu, s: 34 }) + T(400, 575, 'red points never move', { c: rouge, s: 36 });
}
{
  const l = (y, n) => { const P = plan0(0, 2, -1.1, 1.1, { x: 60, y, l: 440, h: 120 }), e = (x) => amplitudeEn(2, 5 * n, x) / 4 * Math.sign(Math.sin((n * PI * x) / 2) || 1); return Lg(60, y + 60, 500, y + 60, clair, 4) + P.trace((x) => -e(x), bleu, 5, 200, 0, 2, '10 10') + P.trace(e, bleu, 8) + Pt(60, y + 60, encre, 12) + Pt(500, y + 60, encre, 12) + T(530, y + 72, `n = ${n}: ${5 * n} Hz`, { c: bleu, s: 38, a: 'start' }); };
  A['27-modes'] = titre('only whole numbers of half-waves fit', 38) + l(110, 1) + l(260, 2) + l(410, 3) + T(280, 578, '2 m, both ends fixed', { c: gris, s: 34 });
}
export default A;
