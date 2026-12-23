import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche, r } from './outils.mjs';
import { RELEVES, S, courbure, courbureGN, effet, pente, temperature } from '../../src/lib/simulateurs/lecons/newton-et-ajustement-non-lineaire.ts';

// Couleurs : mesures en noir, vraie courbe en bleu, méthode en violet, bonne réponse en vert, échec en rouge.
const { six, cent, chauffage } = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/newton-et-ajustement-non-lineaire.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const { cos, sin, sqrt, exp, PI, hypot } = Math;
const BON = six.tau;
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, y = 575, c = encre, s = 34) => T(400, y, t, { s, c });
const coupe = (id, z, contenu) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`;
const trace = (R, f, a, b, c = bleu, e = 7, d = '') => Ch(suite(a, b, 240, (x) => R.p(x, f(x))), c, e, d);
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y) => morceaux(xs.map((v) => [R.X(v), y, v]));
const gradY = (R, ys, x) => morceaux(ys.map((v) => [x, R.Y(v) + 10, String(v).replace('-', '−')]), F);
const releves = (R) => RELEVES.map((y, t) => Pt(...R.p(t, y), encre, 10)).join('');

{ // une seule courbe pour deux pièces
  const z = { x: 90, y: 90, l: 660, h: 390 }, R = repere(0, 24, 0, 22, z);
  A['01-tau'] = titre('two rooms, one curve') + R.axes + Lg(...R.p(0, 5), ...R.p(24, 5), gris, 4, '12 10') + trace(R, (t) => temperature(t, 10), 0, 24, bleu, 9) + gradY(R, [5, 20], 78) +
    T(750, 160, 'G = 40 W/K, C = 1.44 MJ/K', { ...F, c: violet, s: 34 }) + T(750, 215, 'G = 20 W/K, C = 0.72 MJ/K', { ...F, c: vert, s: 34 }) + T(750, 525, 'time, from 0 to 24 h', { ...F, s: 30, c: gris }) + T(30, 84, '°C', { ...D, s: 30, c: gris }) + legende('same τ = 10 h, same curve', 578, bleu, 38);
}
{ // somme des carrés
  const z = { x: 100, y: 95, l: 650, h: 385 }, R = repere(4, 40, 0, 80, z);
  A['02-somme'] = titre('one τ, one sum of squares') + R.axes + trace(R, S, 4, 40) + Pt(...R.p(BON, S(BON)), vert, 14) + T(R.X(13), R.Y(20), '10.1 h', { c: vert, s: 36 }) + T(R.X(6.2), R.Y(46), 'steep', { ...D, c: violet, s: 36 }) + T(R.X(31), R.Y(45), 'flat', { c: violet, s: 36 }) +
    gradY(R, [40, 80], 88) + gradX(R, [10, 20, 30, 40], 520) + T(24, 84, 'S', { ...D, s: 34, c: bleu }) + T(400, 575, 'time constant τ (h)', { s: 32, c: gris });
}
{ // parabole de Newton
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(6, 13, -0.4, 9, z), q = (x) => S(8) + pente(8) * (x - 8) + courbure(8) * (x - 8) ** 2 / 2, n = 8 - pente(8) / courbure(8);
  A['03-newton'] = titre('jump to the bottom of the parabola') + R.axes + coupe('c3', z, trace(R, q, 6, 13, violet, 6, '14 11') + trace(R, S, 6, 13)) + Pt(...R.p(8, S(8)), violet, 14) + Lg(...R.p(8, S(8)), R.X(8), R.Y(-0.4), violet, 3, '6 8') + Fl(R.X(8), R.Y(-0.05), R.X(n), R.Y(-0.05), violet, 7) + Pt(...R.p(n, q(n)), violet, 11) + Pt(...R.p(BON, S(BON)), vert, 14) +
    T(R.X(11.35), R.Y(8), 'parabola', { ...F, c: violet, s: 36 }) + T(R.X(12.4), R.Y(3), 'S', { c: bleu, s: 40 }) + T(R.X(8), 520, '8', { c: violet, s: 34 }) + T(R.X(n), 520, '9.31', { c: violet, s: 34 }) + T(R.X(BON) + 22, 520, '10.1', { c: vert, s: 34 }) + T(400, 575, 'time constant τ (h)', { s: 32, c: gris });
}
{ // convergence quadratique
  const R = repereLog(0, 4.2, 1e-6, 10, { lx: false, z: { x: 130, y: 95, l: 610, h: 385 } }), e = six.erreurs8, l = ['2.1', '0.79', '0.13', '0.0041', '0.000004'];
  A['04-quadratique'] = titre('the error falls faster and faster') + R.grille + R.axes + Ch(e.map((_, i) => R.p(i, e[0] / 2 ** i)), gris, 5, '12 10') + Ch(e.map((v, i) => R.p(i, v)), violet, 6) + e.map((v, i) => Pt(...R.p(i, v), violet, 12)).join('') +
    halo(morceaux([0, 1].map((i) => [R.X(i) + 14, R.Y(e[i]) - 22, l[i]]), { ...D, c: violet, s: 32 })) + halo(morceaux([2, 3, 4].map((i) => [R.X(i) - 20, R.Y(e[i]) + 26, l[i]]), { ...F, c: violet, s: 32 })) + T(740, R.Y(1.7), 'halved each round', { ...F, c: gris, s: 32 }) + T(24, 84, 'h', { ...D, s: 32, c: gris }) + gradX(R, [0, 1, 2, 3, 4], 520) + T(400, 575, 'Newton round, from 8 h', { s: 32, c: gris });
}
{ // courbure négative
  const z = { x: 70, y: 95, l: 680, h: 385 }, R = repere(5, 60, -2, 60, z), q = (x) => S(20) + pente(20) * (x - 20) + courbure(20) * (x - 20) ** 2 / 2, n = 20 - pente(20) / courbure(20);
  A['05-bosse'] = titre('Newton goes the wrong way') + R.axes + coupe('c5', z, trace(R, q, 5, 60, violet, 6, '14 11') + trace(R, S, 5, 60)) + Pt(...R.p(BON, S(BON)), vert, 14) + Pt(...R.p(20, S(20)), violet, 14) + Fl(R.X(20), R.Y(5), R.X(n), R.Y(5), rouge, 8) +
    T(R.X(BON) - 20, 520, 'minimum', { ...D, c: vert, s: 32 }) + T(R.X(21.5), R.Y(13.5), 'start 20 h', { ...D, c: violet, s: 32 }) + T(R.X(n) + 12, R.Y(5) + 11, '49 h', { ...D, c: rouge, s: 34 }) + T(R.X(46), R.Y(29), 'upside-down parabola', { c: violet, s: 32 }) + T(R.X(14), R.Y(54), 'S', { c: bleu, s: 40 }) + legende('negative curvature: do not jump');
}
/** Le bac de « Descendre une pente ». */
const cout = ([x, y]) => 100 * x * y + 200 / x + 400 / y, gradient = ([x, y]) => [100 * y - 200 / x ** 2, 100 * x - 400 / y ** 2];
function niveau(C) {
  const haut = [], bas = [];
  for (let x = 0.2; x < 13; x *= 1.002) { const b = C - 200 / x, d = b * b - 160000 * x; if (b > 0 && d >= 0) { haut.push([x, (b + sqrt(d)) / (200 * x)]); bas.push([x, (b - sqrt(d)) / (200 * x)]); } }
  return [...haut, ...bas.reverse()];
}
const carte = (id, R, z, couts) => coupe(id, z, couts.map((C) => { const p = niveau(C).map((q) => R.p(...q)); return Ch([...p, p[0]], gris, 4); }).join('')) + R.axes;
{ // Newton à deux variables
  const z = { x: 80, y: 90, l: 430, h: 430 }, R = repere(0.6, 1.6, 1.6, 2.6, z), a = [1.2, 2.4], g = gradient(a), n = hypot(...g);
  A['06-systeme'] = titre('the Hessian corrects the direction', 38) + carte('c6', R, z, [600.6, 604, 611, cout(a), 636]) + Fl(...R.p(...a), ...R.p(a[0] - 0.42 * g[0] / n, a[1] - 0.42 * g[1] / n), rouge, 7) + Fl(...R.p(...a), ...R.p(0.966, 1.931), violet, 8) + Pt(...R.p(1, 2), vert, 13) + Pt(...R.p(...a), encre, 13) +
    T(540, 180, 'start (1.2, 2.4)', { ...D, s: 32 }) + T(540, 270, 'steepest descent', { ...D, s: 30, c: rouge }) + T(540, 360, 'Newton', { ...D, s: 38, c: violet }) + T(540, 450, 'minimum (1, 2)', { ...D, s: 32, c: vert }) + T(510, 562, 'x (m)', { ...F, s: 30, c: gris }) + T(14, 84, 'y (m)', { ...D, s: 30, c: gris });
}
{ // hessienne modifiée
  const z = { x: 80, y: 90, l: 470, h: 430 }, R = repere(0.2, 3.48, 0, 3, z), p = [[2, 2], [0.942, 2.577], [1.019, 2.05], [1, 2]].map((q) => R.p(...q));
  A['07-modifiee'] = titre('a saddle shape at the start') + carte('c7', R, z, [610, 640, 700, 800, 950]) + Fl(...R.p(2, 2), ...R.p(3, 0), rouge, 8) + Ch(p, violet, 7) + p.slice(1, 3).map((q) => Pt(...q, violet, 9)).join('') + Pt(...p[0], encre, 13) + Pt(...R.p(1, 2), vert, 13) +
    halo(T(R.X(2.1), R.Y(2.1), 'start (2, 2)', { ...D, s: 32 })) + T(570, 330, 'pure Newton', { ...D, s: 34, c: rouge }) + T(570, 372, 'to (3, 0)', { ...D, s: 34, c: rouge }) + T(570, 200, 'modified', { ...D, s: 36, c: violet }) + T(570, 532, 'y = 0', { ...D, s: 34, c: gris }) + T(570, 440, 'minimum', { ...D, s: 34, c: vert }) + T(570, 482, '(1, 2)', { ...D, s: 34, c: vert });
}
{ // sécante
  const z = { x: 110, y: 95, l: 640, h: 385 }, R = repere(7, 11, -6, 1.6, z), [a, b] = [pente(8), pente(9)];
  A['08-secante'] = titre('two slopes measure the curvature') + Lg(...R.p(7, 0), ...R.p(11, 0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) + trace(R, pente, 7.25, 11) + Ch([R.p(8, a), R.p(9, a), R.p(9, b)], encre, 4, '10 9') + Lg(...R.p(8, a), ...R.p(9, b), violet, 7) + Pt(...R.p(8, a), violet, 13) + Pt(...R.p(9, b), violet, 13) + Pt(...R.p(BON, 0), vert, 13) +
    T(R.X(8.5), R.Y(a) + 42, '1 h', { s: 34 }) + T(R.X(9) + 16, R.Y(-2.9), '2.37', { ...D, s: 36 }) + T(R.X(8) - 20, R.Y(a) + 4, '−3.94', { ...F, s: 34, c: violet }) + T(R.X(9) - 22, R.Y(b) - 14, '−1.57', { ...F, s: 34, c: violet }) + T(R.X(BON), R.Y(0) - 26, '10.1 h', { s: 34, c: vert }) + T(R.X(10.9), R.Y(-0.9), 'slope S′', { ...F, s: 34, c: bleu }) + T(400, 565, 'average curvature: 2.37 / 1', { s: 36, c: violet });
}
A['09-bfgs'] = titre('learn the curvature while moving') + boite(50, 110, 310, 90, 'solve B d = −∇f', violet, lilas, 34) + boite(470, 110, 280, 90, 'line search', bleu, ciel, 34) + boite(430, 420, 320, 90, 'compare gradients', bleu, ciel, 32) + boite(50, 420, 310, 90, 'correct B', violet, lilas, 34) +
  Fl(366, 155, 464, 155) + Fl(610, 206, 610, 414) + Fl(424, 465, 366, 465) + Fl(205, 414, 205, 206) + T(405, 325, 'no second derivative', { s: 36, c: vert });
{ // Wolfe
  const z = { x: 70, y: 95, l: 680, h: 385 }, R = repere(5, 35, -3, 42, z), tg = (x, l, c) => Lg(...R.p(x - l, S(x) - l * pente(x)), ...R.p(x + l, S(x) + l * pente(x)), c, 7) + Pt(...R.p(x, S(x)), c, 13);
  A['10-wolfe'] = titre('has the slope become gentler?') + R.axes + trace(R, S, 5.1, 35) + tg(30, 3, encre) + tg(25, 3, rouge) + tg(11, 3, vert) + T(R.X(31.4), R.Y(22.5), 'slope 1.21', { ...D, s: 32, a: 'middle' }) + T(R.X(23.4), R.Y(30), 'steeper: 1.50', { ...F, s: 34, c: rouge }) + croix(R.X(13.2), R.Y(31.2), 14) + T(R.X(17.2), R.Y(5), 'gentler: 0.79', { ...D, s: 34, c: vert }) + coche(R.X(28.2), R.Y(6)) +
    T(R.X(30), 520, '30 h', { s: 32 }) + T(R.X(25), 520, '25 h', { s: 32, c: rouge }) + T(R.X(11), 520, '11 h', { s: 32, c: vert }) + legende('moving left from 30 h');
}
{ // compter
  const g = (x, n, v) => { const c = [[bleu, ciel], [violet, lilas], [rouge, peche]]; return v.map((k, i) => Bx(x + i * 64, 480 - k * 11, 52, k * 11, c[i][1], c[i][0], 4)).join('') + morceaux(v.map((k, i) => [x + 26 + i * 64, 466 - k * 11, k, c[i][0]]), { s: 32 }) + T(x + (v.length * 64 - 12) / 2, 525, n, { s: 34 }); };
  A['11-compter'] = titre('same tank, same stopping rule') + g(90, 'descent', [30, 11]) + g(320, 'BFGS', [9, 8]) + g(530, 'Newton', [6, 5, 4]) + Lg(60, 482, 750, 482, gris, 4) + morceaux([[420, 150, 'costs', bleu], [420, 200, 'gradients', violet], [420, 250, 'Hessians', rouge]], { ...D, s: 34 }) + legende('number of calculations before stopping');
}
{ // jacobienne
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 24, 0, 1.05, z), eb = (t) => exp(-t / 10), et = (t) => effet(t, 10);
  A['12-jacobienne'] = titre('how much each prediction moves') + R.axes + trace(R, eb, 0, 24) + trace(R, et, 0, 24, violet) + suite(0, 5, 5, (t) => Pt(...R.p(t, eb(t)), bleu, 11) + Pt(...R.p(t, et(t)), violet, 11)).join('') + Pt(...R.p(10, et(10)), violet, 8) +
    T(R.X(5.5), R.Y(0.75), '+1 °C on b', { ...D, s: 36, c: bleu }) + T(R.X(13), R.Y(0.6), '+1 h on τ', { ...D, s: 36, c: violet }) + T(R.X(10), R.Y(0.6), '0.55 °C', { s: 32, c: violet }) + gradX(R, [0, 5, 10, 24], 520) + T(78, R.Y(1) + 10, '1', { ...F, s: 30, c: gris }) + T(24, 84, '°C', { ...D, s: 30, c: gris }) + T(400, 575, 'time (h)', { s: 32, c: gris });
}
{ // Gauss-Newton
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 8, 6, 21, z), c = (b, k) => (t) => 5 + b * exp(-t / k);
  A['13-gauss-newton'] = titre('three rounds are enough') + R.axes + trace(R, c(15, 5), 0, 8, rouge, 6, '14 11') + trace(R, c(14.935, 8.083), 0, 8, violet, 6) + trace(R, c(15.075, 9.945), 0, 8, vert, 7) + releves(R) + T(R.X(0.25), R.Y(8), 'start τ = 5 h', { ...D, s: 34, c: rouge }) + T(R.X(2.6), R.Y(18.9), 'round 3: 9.95 h', { ...D, s: 34, c: vert }) + T(R.X(2.6), R.Y(20.4), 'round 1: 8.08 h', { ...D, s: 34, c: violet }) +
    gradX(R, [0, 2, 4, 6, 8], 520) + gradY(R, [10, 15, 20], 78) + T(24, 84, '°C', { ...D, s: 30, c: gris }) + T(400, 575, 'time (h)', { s: 32, c: gris });
}
{ // part négligée
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(8, 24, -0.4, 3.2, z);
  A['14-negligee'] = titre('two curvatures of S') + Lg(...R.p(8, 0), ...R.p(24, 0), gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) + trace(R, courbure, 8, 24) + trace(R, courbureGN, 8, 24, violet) + Pt(...R.p(BON, courbure(BON)), vert, 14) + Pt(...R.p(six.bascule, 0), bleu, 11) +
    T(R.X(9.6), R.Y(2.5), 'true curvature', { ...D, s: 36, c: bleu }) + T(R.X(13.4), R.Y(0.62), 'Gauss–Newton', { ...D, s: 36, c: violet }) + T(R.X(BON) + 22, R.Y(1.2), 'equal here: 10.1 h', { ...D, s: 32, c: vert }) + T(R.X(six.bascule), R.Y(0) + 46, '16.3 h', { s: 32, c: bleu }) + T(78, R.Y(0) + 10, '0', { ...F, s: 32, c: gris }) + T(400, 565, 'time constant τ, from 8 to 24 h', { s: 32, c: gris });
}
{ // simulateur : la question
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 12, 4, 21, z);
  A['15-loin'] = titre('two poor starts') + R.axes + trace(R, (t) => temperature(t, 2), 0, 12, rouge, 6, '14 11') + trace(R, (t) => temperature(t, 30), 0, 12, violet, 6, '14 11') + releves(R) + T(R.X(4.3), R.Y(8.2), 'start 2 h', { ...D, s: 36, c: rouge }) + T(R.X(7), R.Y(18.3), 'start 30 h', { ...D, s: 36, c: violet }) + T(R.X(8.5), R.Y(10.5), '?', { s: 110, c: encre }) +
    gradX(R, [0, 4, 8, 12], 520) + gradY(R, [5, 10, 15, 20], 78) + T(24, 84, '°C', { ...D, s: 30, c: gris }) + T(400, 575, 'time (h)', { s: 32, c: gris });
}
const tangente = (x) => S(20) + pente(20) * (x - 20) + courbureGN(20) * (x - 20) ** 2 / 2;
{ // région de confiance
  const z = { x: 70, y: 95, l: 680, h: 385 }, R = repere(1, 24, -1, 34, z), n = 20 - pente(20) / courbureGN(20);
  A['16-confiance'] = titre('trust the tangent only nearby') + `<rect x="${r(R.X(16.5))}" y="${z.y}" width="${r(R.X(23.5) - R.X(16.5))}" height="${z.h}" fill="${menthe}"/>` + R.axes + coupe('c16', z, trace(R, tangente, 1, 24, violet, 6, '14 11') + trace(R, S, 1.5, 24)) + Pt(...R.p(20, S(20)), encre, 13) + Pt(...R.p(n, tangente(n)), violet, 12) +
    T(R.X(20), R.Y(31), 'trust region', { s: 34, c: vert }) + T(R.X(20) + 16, R.Y(12.5), '20 h', { ...D, s: 34 }) + T(R.X(7.4), R.Y(27), 'true S', { ...D, s: 36, c: bleu }) + T(R.X(n), R.Y(0) - 26, 'promised', { ...D, s: 34, c: violet }) + T(R.X(n), 522, '2.2 h', { s: 32, c: violet }) + legende('left: S climbs, the promise does not');
}
{ // le frein raccourcit
  const X = (v) => 60 + v * 31, l = (y, x, n, c) => Fl(X(20), y, X(x), y, c, 9) + T(X(20) + 14, y + 12, n, { ...D, s: 30, c });
  A['17-levenberg'] = titre('a stronger brake, a shorter step') + Lg(X(BON), 100, X(BON), 470, vert, 6, '12 10') + l(155, 2.204, 'λ = 0', rouge) + T(X(2.2) + 20, 212, '2.2 h', { s: 34, c: rouge }) + l(275, 11.102, 'λ = 1', violet) + halo(T(X(13), 332, '11.1 h', { s: 34, c: violet })) + l(395, 20 - 17.796 / 11, 'λ = 10', bleu) + T(X(18.4) - 14, 407, '18.4 h', { ...F, s: 34, c: bleu }) + Lg(X(0), 470, X(22), 470, gris, 5) +
    T(X(BON), 515, 'target 10.1 h', { s: 34, c: vert }) + T(X(20), 515, 'start 20 h', { s: 34 }) + legende('time constant τ (h)', 575, gris, 32);
}
{ // accepter ou refuser
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 7, 0, 32, z), g = [[0, 30], [2, 25.279], [3, 8.385], [4, 9.73], [5, 10.086], [6, 10.101], [7, 10.101]].map((p) => R.p(...p));
  A['18-accepter'] = titre('keep it only if S goes down') + R.axes + Lg(...R.p(0, BON), ...R.p(7, BON), vert, 5, '12 10') + Ch(g, violet, 6) + g.map((p) => Pt(...p, violet, 12)).join('') + Lg(...R.p(0, 30), ...R.p(1, 4.034), rouge, 4, '8 9') + croix(...R.p(1, 4.034), 15) + T(R.X(1) + 30, R.Y(4) + 12, 'rejected', { ...D, s: 36, c: rouge }) + T(R.X(2.4), R.Y(23), 'kept', { ...D, s: 36, c: violet }) + T(R.X(0) + 24, R.Y(30) + 2, '30 h', { ...D, s: 34 }) + T(750, R.Y(BON) - 24, '10.1 h', { ...F, s: 34, c: vert }) +
    gradX(R, [0, 1, 2, 3, 4, 5, 6, 7], 520) + T(24, 84, 'τ (h)', { ...D, s: 30, c: gris }) + T(400, 575, 'trial', { s: 32, c: gris });
}
{ // échelles du frein
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 9, 0, 5.8, z), c = [5];
  for (const [, , C, , ok] of chauffage.par_colonne) c.push(ok ? C : c.at(-1));
  A['19-echelle'] = titre('one brake per unknown') + R.axes + Lg(...R.p(0, 1.44), ...R.p(9, 1.44), vert, 5, '12 10') + Lg(...R.p(0, 5), ...R.p(9, 5), rouge, 7) + Ch(c.map((v, i) => R.p(i, v)), violet, 6) + c.map((v, i) => Pt(...R.p(i, v), violet, 12)).join('') + T(R.X(3.2), R.Y(5) - 20, 'λ I: C stuck at 5', { ...D, s: 36, c: rouge }) + T(R.X(4.3), R.Y(2.9), 'λ D', { ...D, s: 38, c: violet }) + T(R.X(0.3), R.Y(0.75), 'true 1.44', { ...D, s: 34, c: vert }) +
    gradX(R, [0, 3, 6, 9], 520) + T(24, 84, 'C (MJ/K)', { ...D, s: 30, c: gris }) + T(400, 575, 'trial', { s: 32, c: gris });
}
{ // chauffage connu
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 20, 4, 22, z), k = 600 / chauffage.G, x = chauffage.C / chauffage.G / 0.0036;
  A['20-chauffage'] = titre('one curve, two clues') + R.axes + Lg(...R.p(0, 20), ...R.p(20, 20), vert, 6, '14 11') + Lg(...R.p(0, 5), ...R.p(10, 20), violet, 6) + chauffage.y.map((y, i) => Pt(...R.p(i / 2, y), gris, 7)).join('') + trace(R, (t) => 5 + k * (1 - exp(-t / x)), 0, 20, bleu, 6) + halo(T(R.X(19.9), R.Y(20.7), 'level 5 + P/G gives G', { ...F, s: 32, c: vert })) + T(R.X(6.6), R.Y(9.6), 'slope P/C gives C', { ...D, s: 34, c: violet }) +
    gradX(R, [0, 5, 10, 15, 20], 520) + gradY(R, [5, 20], 78) + T(24, 84, '°C', { ...D, s: 30, c: gris }) + T(400, 575, 'time (h), heating at 600 W', { s: 32, c: gris });
}
{ // covariance
  const z = { x: 80, y: 90, l: 640, h: 220 }, R = repere(9.2, 11, 0.05, 0.6, z), u = (x, c, k, f, t) => Ch(suite(-1, 1, 60, (v) => [x + 115 * v, 490 - 95 * Math.min(1, k * v * v)]), c, 7) + T(x, 568, t, { s: 32, c }) + Bx(x - f, 508, 2 * f, 14, c, 'none', 5);
  A['21-covariance'] = titre('the bottom of S sets the margin') + `<rect x="${r(R.X(9.613))}" y="${z.y}" width="${r(R.X(10.589) - R.X(9.613))}" height="${z.h}" fill="${lilas}"/>` + coupe('c21', z, trace(R, S, 9.2, 11)) + R.axes + Pt(...R.p(BON, S(BON)), vert, 13) + T(R.X(BON), 150, '10.1 ± 0.5 h', { s: 38, c: violet }) + T(R.X(9.2), 350, '9.2', { s: 30, c: gris }) + T(R.X(11), 350, '11 h', { s: 30, c: gris }) + u(210, vert, 1, 28, 'sharp: small margin') + u(590, rouge, 0.22, 60, 'flat: large margin');
}
{ // corrélation : ellipse à 95 % (F de Fisher, 2 et 97 degrés de liberté : 3,09)
  const z = { x: 90, y: 95, l: 660, h: 385 }, R = repere(0, 7, 8, 15, z), { q, type, corr } = cent.trois, k = sqrt(2 * 3.09), rho = corr[2];
  const e = suite(0, 2 * PI, 200, (v) => R.p(q[0] + k * type[0] * cos(v), q[2] + k * type[2] * (rho * cos(v) + sqrt(1 - rho * rho) * sin(v))));
  A['22-correlation'] = titre('one error hides the other') + R.axes + Ch(e, violet, 6).replace('fill="none"', `fill="${lilas}"`) + Pt(...R.p(q[0], q[2]), violet, 12) + Pt(...R.p(5, 10), vert, 14) + T(R.X(3.8), R.Y(11.7), '(3.5, 11.5)', { ...D, s: 34, c: violet }) + T(R.X(4.7), R.Y(9.1), 'truth (5, 10)', { ...F, s: 34, c: vert }) + T(R.X(4.2), R.Y(14), 'ρ = −0.99', { ...D, s: 40, c: violet }) +
    gradX(R, [0, 2, 4, 6], 520) + gradY(R, [10, 12, 14], 78) + T(24, 80, 'τ (h)', { ...D, s: 30, c: gris }) + T(400, 575, 'outside temperature a (°C)', { s: 32, c: gris });
}
{ // résidus
  const b = (y, d, c, t) => { const R = repere(0, 10, -1, 1, { x: 90, y, l: 660, h: 170 }); return Lg(R.X(0), y, R.X(0), y + 170, gris, 4) + Lg(...R.p(0, 0), ...R.p(10, 0), gris, 4) + d.residus.map((v, i) => Pt(...R.p(i / 10, v), c, 7)).join('') + T(400, y - 14, t, { s: 34, c }) + gradY(R, [-1, 0, 1], 78); };
  A['23-residus'] = titre('look at the residuals (°C)') + b(125, cent.dehors[2], rouge, 'outside set to 8 °C: arch') + b(355, cent.dehors[1], violet, 'set to 6 °C: hard to see') + legende('time, from 0 to 10 h', 578, gris, 32);
}
{ // SciPy
  const l = (y, a, b, c, f) => boite(30, y, 350, 90, a, encre, '#eef2f8', 32) + Fl(390, y + 45, 456, y + 45) + boite(466, y, 304, 90, b, c, f, 34);
  A['24-scipy'] = titre('what do you provide?') + l(110, 'model + readings', 'curve_fit', vert, menthe) + l(240, 'residuals', 'least_squares', violet, lilas) + l(370, 'any objective', 'minimize', bleu, ciel) + legende('always give a start', 555, rouge, 40);
}
A['25-reponse'] = titre('what the measurements can tell') + boite(30, 100, 260, 90, 'cooling only', bleu, ciel, 34) + Fl(296, 145, 344, 145) + boite(352, 100, 418, 90, 'τ = C/G = 10.1 ± 0.5 h', bleu, ciel, 32) + Fl(561, 196, 561, 238) + boite(400, 244, 322, 80, 'G unknown', rouge, peche, 36) +
  Bx(30, 372, 300, 110, menthe, vert) + T(180, 418, 'known heating', { s: 34, c: vert }) + T(180, 460, '600 W', { s: 34, c: vert }) + Fl(336, 427, 384, 427) + boite(392, 372, 378, 110, 'G = 39.7 ± 0.9 W/K', vert, menthe, 34) + legende('G = wall + window + air', 560, encre, 38);
export default A;
