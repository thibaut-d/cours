import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { ecart, K, pente, portee } from '../../src/lib/simulateurs/lecons/trouver-une-racine.ts';

// Couleurs : la portée en bleu, la cible et la racine en vert, ce qui trompe en rouge, tangente et sécante en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const f = (t) => portee(t) - 35;
const RAD = Math.PI / 180;
const zone = { x: 70, y: 100, l: 670, h: 400 };
const [BAS, HAUT] = [25.484, 57.898]; // racines de f, référence Python
const courbe = (R, g, a, b, c = bleu, e = 7, d = '') => Ch(suite(a, b, 160, (x) => R.p(x, g(x))), c, e, d);
const axe0 = (R, a, b, y = 0) => Lg(R.X(a), R.Y(y), R.X(b), R.Y(y), vert, 5);

/** Positions du ballon avec l’air ; q = angle (degrés) et vitesse. */
function vol(angle, v0, fini) {
  let [x, y, vx, vy] = [0, 0, v0 * Math.cos(angle * RAD), v0 * Math.sin(angle * RAD)];
  const pts = [[x, y]];
  for (let n = 1; !fini(n, y + vy * 0.01); n++) {
    [x, y] = [x + vx * 0.01, y + vy * 0.01];
    pts.push([x, y]);
    const v = Math.hypot(vx, vy);
    [vx, vy] = [vx - K * v * vx * 0.01, vy - (9.81 + K * v * vy) * 0.01];
  }
  return pts;
}
const tir = (angle) => vol(angle, 25, (_, y) => y < 0);

{ // trois tirs vers la ligne de but
  const X = (v) => 50 + (v / 42) * 700, Y = (v) => 440 - (v / 42) * 700;
  const t = (a, c, d = '') => Ch(tir(a).map(([x, y]) => [X(x), Y(y)]), c, 7, d);
  A['01-racine'] = T(400, 60, 'too short, too far, just right', { s: 42 }) + Lg(40, 440, 760, 440, gris, 5) + t(15, rouge, '14 12') + t(40, violet, '14 12') + t(BAS, vert) +
    Lg(X(35), 440, X(35), 462, vert, 8) + T(X(35), 502, '35 m', { c: vert, s: 38 }) + T(X(25.1), 502, '25.3 m', { c: rouge }) +
    T(200, 215, '40°: f = +5.2 m', { ...S, c: violet, s: 36 }) + T(60, 560, '15°: f = −9.7 m', { ...S, c: rouge, s: 36 }) + T(745, 560, '25.5°: f = 0', { ...G, c: vert, s: 36 });
}
{ // deux, un, aucun
  const R = repere(0, 90, 10, 48, { x: 90, y: 100, l: 650, h: 400 });
  const niveau = (d, c, t) => Lg(R.X(0), R.Y(d), R.X(90), R.Y(d), c, 5, '14 10') + T(R.X(1.5), R.Y(d) - 13, t, { ...S, c, s: 32 });
  A['02-trois-cas'] = T(400, 55, 'how many angles hit the target?', { s: 42 }) + R.axes + courbe(R, portee, 5, 82.7) + niveau(35, vert, '35 m: two') + niveau(40.21, violet, '40.2 m: one') + niveau(45, rouge, '45 m: none') +
    Pt(...R.p(BAS, 35), vert, 14) + Pt(...R.p(HAUT, 35), vert, 14) + Pt(...R.p(41.35, 40.21), violet, 14) + T(R.X(BAS), 540, '25.5°', { c: vert }) + T(R.X(HAUT), 540, '57.9°', { c: vert }) + T(R.X(41.35), 540, '41.4°', { c: violet }) +
    T(R.X(45), R.Y(22), 'range with air', { c: bleu, s: 36 }) + T(400, 585, 'angle', { s: 32 });
}
{ // encadrement
  const R = repere(5, 45, -20, 10, zone);
  A['03-encadrement'] = T(400, 55, 'opposite signs: a root in between', { s: 40 }) + Bx(R.X(10), 100, R.X(40) - R.X(10), 400, '#f1f5fb', 'none', 0) + R.axes + axe0(R, 5, 45) + courbe(R, f, 8.1, 45) + Pt(...R.p(10, f(10)), rouge, 15) + Pt(...R.p(40, f(40)), violet, 15) + Pt(...R.p(BAS, 0), vert, 15) +
    T(R.X(12), R.Y(f(10)) + 14, '−16.4 m', { ...S, c: rouge, s: 38 }) + T(R.X(39), R.Y(f(40)) - 30, '+5.2 m', { ...G, c: violet, s: 38 }) + T(R.X(27), R.Y(-3.6), 'f = 0 here', { ...S, c: vert, s: 38 }) + T(R.X(10), 545, 'a = 10°', { s: 36 }) + T(R.X(40), 545, 'b = 40°', { s: 36 });
}
{ // un mur : la portée saute
  const MUR = 16.908, mur = (t) => (t < MUR ? 9 : portee(t)) - 15;
  const R = repere(5, 40, -16, 27, zone);
  A['04-saut'] = T(400, 55, 'a wall at 9 m, a target at 15 m', { s: 42 }) + R.axes + axe0(R, 5, 40) + courbe(R, mur, 7, MUR - 0.001) + courbe(R, mur, MUR + 0.001, 40) + Lg(...R.p(MUR, -6), ...R.p(MUR, portee(MUR) - 15), rouge, 5, '10 12') + Pt(...R.p(MUR, -6), bleu, 13) + Pt(...R.p(MUR, portee(MUR + 0.001) - 15), bleu, 13) +
    T(R.X(7), R.Y(-6) + 48, 'stopped: f = −6 m', { ...S, c: bleu, s: 34 }) + T(R.X(19), R.Y(7), 'f = +12.5 m: over the wall', { ...S, c: bleu, s: 34 }) + T(R.X(39), R.Y(0) - 16, 'f = 0', { ...G, c: vert, s: 36 }) + T(R.X(MUR), 545, '16.9°', { c: rouge, s: 38 }) + T(400, 588, 'the sign changes, no root', { c: rouge, s: 38 });
}
{ // premières coupes
  const X = (t) => 70 + ((t - 10) / 30) * 660;
  const lig = [[10, 40], [25, 40], [25, 32.5], [25, 28.75], [25, 26.875]];
  A['05-dichotomie'] = T(400, 55, 'cut in half, keep the sign change', { s: 40 }) + Lg(X(BAS), 95, X(BAS), 510, vert, 5, '12 10') +
    lig.map(([a, b], i) => { const y = 125 + i * 80; return Lg(X(a), y, X(b), y, bleu, 20) + (i < 4 ? Lg(X((a + b) / 2), y - 24, X((a + b) / 2), y + 24, encre, 6) : ''); }).join('') +
    T(X(10), 185, '10°') + T(X(40), 185, '40°') + T(X(27.9), 457, 'from 25° to 26.9°', { ...S, c: bleu, s: 36 }) + T(X(BAS), 552, 'root', { c: vert, s: 38 }) + T(212, 420, '4 cuts:', { s: 36 }) + T(212, 465, '16 times narrower', { s: 36 });
}
{ // largeur restante, échelle log
  const R = repereLog(1, 10, 1e-3, 1e2, { lx: false, z: { x: 150, y: 100, l: 590, h: 390 } });
  const R2 = repere(0, 14, 0, 1, { x: 150, y: 100, l: 590, h: 390 });
  const w = (n) => 30 / 2 ** n;
  A['06-etapes'] = T(400, 55, 'you know the number of cuts', { s: 42 }) + [100, 1, 0.01].map((v, i) => Lg(150, R.Y(v), 740, R.Y(v), clair, 3) + T(138, R.Y(v) + 11, ['100°', '1°', '0.01°'][i], { ...G, s: 32 })).join('') + R2.axes + Lg(150, R.Y(0.01), 740, R.Y(0.01), vert, 5, '14 10') +
    suite(0, 13, 13, (n) => Pt(R2.X(n), R.Y(w(Math.round(n))), Math.round(n) === 12 ? vert : bleu, 12)).join('') + T(R2.X(0) + 24, R.Y(30) - 8, '30°', { ...S, c: bleu, s: 36 }) + T(R2.X(5), R.Y(8), 'half the width each time', { ...S, c: bleu, s: 32 }) +
    T(R2.X(12), 532, '12', { c: vert, s: 38 }) + T(R2.X(0), 532, '0', { s: 34 }) + T(440, 580, 'number of cuts', { s: 34 });
}
{ // deux racines, même signe
  const R = repere(0, 90, -36, 14, zone);
  A['07-sans-signe'] = T(400, 55, 'same sign, yet two roots', { s: 42 }) + R.axes + axe0(R, 0, 90) + courbe(R, f, 0, 90) + courbe(R, (t) => portee(t) - 40.21, 12, 75, violet, 5, '14 10') + Pt(...R.p(10, f(10)), rouge, 15) + Pt(...R.p(80, f(80)), rouge, 15) + Pt(...R.p(BAS, 0), vert, 14) + Pt(...R.p(HAUT, 0), vert, 14) + Pt(...R.p(41.35, 0), violet, 14) +
    T(R.X(41), R.Y(9), 'target 35 m', { c: bleu, s: 34 }) + T(R.X(41), R.Y(-12), 'target 40.2 m:', { c: violet, s: 34 }) + T(R.X(41), R.Y(-12) + 40, 'touches, no crossing', { c: violet, s: 34 }) + T(R.X(10), 545, 'a: f &lt; 0', { c: rouge, s: 36 }) + T(R.X(80), 545, 'b: f &lt; 0', { c: rouge, s: 36 });
}
const V = (t) => ecart(t, 35);
{ // tangente depuis 30°
  const R = repere(2, 38, -32, 32, zone), x1 = 30 - V(30) / pente(30);
  A['08-tangente'] = T(400, 55, 'follow the tangent down to zero', { s: 42 }) + R.axes + axe0(R, 2, 38) + courbe(R, V, 2, 38) + Ch([R.p(x1 - 5, -5 * pente(30)), R.p(37, V(30) + 7 * pente(30))], violet, 6, '16 12') + Pt(...R.p(30, V(30)), encre, 14) + Lg(R.X(30), R.Y(0), ...R.p(30, V(30)), gris, 4, '8 10') + Pt(...R.p(x1, 0), violet, 14) + Pt(...R.p(16.66, 0), vert, 14) +
    T(R.X(29), R.Y(V(30)) - 28, 'start 30°', { ...G, s: 38 }) + T(R.X(x1) - 14, R.Y(0) - 24, '11.9°', { ...G, c: violet, s: 38 }) + T(R.X(17.2), R.Y(0) + 48, 'root 16.7°', { ...S, c: vert, s: 38 }) + T(R.X(20.5), R.Y(-20), 'f without air', { ...S, c: bleu, s: 36 }) + T(R.X(30), 545, 'θ₀', { s: 38 }) + T(R.X(x1), 545, 'θ₁', { c: violet, s: 38 });
}
{ // erreurs de Newton
  const e = ['4.8', '0.20', '0.00045', '0.0000000023'];
  A['09-quadratique'] = T(400, 60, 'next error ≈ 0.01 × error²', { s: 42 }) + e.map((v, i) => boite(210, 100 + i * 105, 440, 82, `${v}°`, [bleu, bleu, bleu, vert][i], [ciel, ciel, ciel, menthe][i], 44) + T(185, 155 + i * 105, `step ${i + 1}`, { ...G, s: 36 })).join('') + T(400, 570, 'distance to the root, without air', { s: 36 });
}
{ // question du simulateur
  const R = repere(0, 90, -40, 36, zone);
  A['10-depart'] = T(400, 55, 'start at 40°: where will it end?', { s: 42 }) + R.axes + axe0(R, 0, 90) + courbe(R, V, 0, 90) + Pt(...R.p(40, V(40)), violet, 17) + Pt(...R.p(16.66, 0), vert, 14) + Pt(...R.p(73.34, 0), vert, 14) + T(R.X(20), R.Y(0) + 50, '16.7°?', { ...S, c: vert, s: 40 }) + T(R.X(70), R.Y(0) + 50, '73.3°?', { ...G, c: vert, s: 40 }) + T(R.X(37), R.Y(30), '40°', { ...G, c: violet, s: 40 }) + T(400, 565, 'target at 35 m, without air', { s: 36 });
}
{ // tangentes à 40°, 44° et 45°
  const R = repere(0, 90, -10, 42, zone), tg = (t, a, b, c, d) => Ch([R.p(a, V(t) + (a - t) * pente(t)), R.p(b, V(t) + (b - t) * pente(t))], c, 5, d);
  A['11-pente-nulle'] = T(400, 55, 'no air, flat top: the tangent runs away', { s: 40 }) + R.axes + axe0(R, 0, 90) + courbe(R, V, 11.6, 78.4) + tg(40, 0, 43, violet, '16 12') + tg(45, 5, 88, rouge, '4 12') + Pt(...R.p(40, V(40)), violet, 14) + Pt(...R.p(45, V(45)), rouge, 14) +
    T(R.X(45), R.Y(13), 'from 40°:', { c: violet, s: 34 }) + T(R.X(45), R.Y(8), 'to −31.8°', { c: violet, s: 34 }) + T(R.X(88), R.Y(31.5), 'from 45°: never meets f = 0', { ...G, c: rouge, s: 34 }) + T(400, 565, 'zero slope: division by zero', { c: rouge, s: 38 });
}
{ // arctangente : les rebonds grandissent
  const R = repere(-6, 3.2, -1.9, 1.9, { x: 60, y: 110, l: 680, h: 370 }), at = Math.atan;
  const L = [1.5]; for (let i = 0; i < 3; i++) L.push(L.at(-1) - at(L.at(-1)) * (1 + L.at(-1) ** 2));
  A['12-divergence'] = T(400, 60, 'each jump is bigger than the last', { s: 42 }) + axe0(R, -6, 3.2) + courbe(R, at, -6, 3.2) + L.slice(0, 3).map((x, i) => Ch([R.p(x, at(x)), R.p(L[i + 1], 0)], violet, 5, '14 10') + Lg(...R.p(x, 0), ...R.p(x, at(x)), clair, 5)).join('') + L.map((x, i) => Pt(...R.p(x, 0), i ? rouge : encre, 12)).join('') + Pt(...R.p(0, 0), vert, 13) +
    halo(T(R.X(1.4), R.Y(0) - 14, '1.5', { ...G, s: 34 })) + halo(T(R.X(L[1]) - 12, R.Y(0) + 46, '−1.69', { ...G, c: rouge, s: 36 })) + halo(T(R.X(L[2]) - 8, R.Y(0) + 46, '2.32', { ...S, c: rouge, s: 36 })) + halo(T(R.X(L[3]), R.Y(0) - 24, '−5.11', { c: rouge, s: 36 })) + T(R.X(-3.4), R.Y(-1.75), 'arctan x', { c: bleu, s: 38 }) + T(400, 560, 'start 1.5, root at 0', { s: 38 });
}
{ // cycle 0, 1, 0, 1
  const R = repere(-2.1, 1.7, -3.2, 4.2, { x: 60, y: 100, l: 680, h: 400 }), p = (x) => x ** 3 - 2 * x + 2;
  A['13-cycle'] = T(400, 55, 'going round in circles: 0, 1, 0, 1 …', { s: 40 }) + axe0(R, -2.1, 1.7) + courbe(R, p, -2.08, 1.62) + Ch([R.p(0, 2), R.p(1, 0)], violet, 6, '14 10') + Ch([R.p(1, 1), R.p(0, 0)], rouge, 6, '14 10') + Lg(...R.p(0, 0), ...R.p(0, 2), clair, 5) + Lg(...R.p(1, 0), ...R.p(1, 1), clair, 5) + [[0, 2], [0, 0]].map((q) => Pt(...R.p(...q), rouge, 13)).join('') + [[1, 1], [1, 0]].map((q) => Pt(...R.p(...q), violet, 13)).join('') + Pt(...R.p(-1.769, 0), vert, 14) +
    T(R.X(0), R.Y(0) + 50, '0', { c: rouge, s: 42 }) + T(R.X(1), R.Y(0) + 50, '1', { c: violet, s: 42 }) + T(R.X(-1.66), R.Y(0) + 50, 'root −1.77', { ...S, c: vert, s: 36 }) + T(R.X(-0.75), R.Y(3.45), 'x³ − 2x + 2', { c: bleu, s: 38 }) + T(400, 565, 'the root is never reached', { c: rouge, s: 38 });
}
{ // sécante 20, 30
  const R = repere(17, 33, -8, 5, zone), s = (f(30) - f(20)) / 10, c = 30 - f(30) / s;
  A['14-secante'] = T(400, 55, 'a line through the last two shots', { s: 42 }) + R.axes + axe0(R, 17, 33) + courbe(R, f, 17, 33) + Ch([R.p(18.5, f(20) - 1.5 * s), R.p(32.5, f(30) + 2.5 * s)], violet, 6, '16 12') + Pt(...R.p(20, f(20)), encre, 14) + Pt(...R.p(30, f(30)), encre, 14) + Pt(...R.p(c, 0), violet, 14) + Pt(...R.p(BAS, 0), vert, 14) +
    T(R.X(20.6), R.Y(f(20)) + 34, '20°: −4.4 m', { ...S, s: 36 }) + T(R.X(29.6), R.Y(f(30)) - 26, '30°: +2.6 m', { ...G, s: 36 }) + T(R.X(26.7), R.Y(0) + 48, 'next: 26.3°', { ...S, c: violet, s: 36 }) + T(R.X(25.1), R.Y(0) - 26, 'root', { ...G, c: vert, s: 36 }) + T(400, 565, 'no slope formula needed', { s: 38 });
}
{ // erreurs selon le nombre de portées calculées
  const R = repereLog(1, 10, 1e-6, 1e2, { lx: false, z: { x: 140, y: 100, l: 600, h: 380 } }), Q = repere(0, 18, 0, 1, { x: 140, y: 100, l: 600, h: 380 });
  const r0 = 25.4841746575;
  const di = []; for (let a = 20, b = 30, i = 0; i < 14; i++) { const m = (a + b) / 2; di.push([i + 3, (b - a) / 2]); if (f(m) < 0) a = m; else b = m; }
  const se = []; for (let a = 20, b = 30, i = 0; i < 5; i++) { const c = b - (f(b) * (b - a)) / (f(b) - f(a)); [a, b] = [b, c]; se.push([i + 2, Math.abs(c - r0)]); }
  const nw = []; for (let x = 25, i = 0; i < 2; i++) { x -= f(x) / ((f(x + 0.1) - f(x - 0.1)) / 0.2); nw.push([3 * (i + 1), Math.abs(x - r0)]); }
  const l = (L, c) => { const q = L.filter(([, e]) => e > 1e-6).map(([n, e]) => [Q.X(n), R.Y(e)]); return Ch(q, c, 5) + q.map((p) => Pt(...p, c, 10)).join(''); };
  A['15-ordre'] = T(400, 55, 'error for the same work', { s: 42 }) + [100, 1, 0.01, 1e-4].map((v, i) => Lg(140, R.Y(v), 740, R.Y(v), clair, 3) + T(128, R.Y(v) + 11, ['100°', '1°', '0.01°', '10⁻⁴°'][i], { ...G, s: 30 })).join('') + Q.axes + l(di, bleu) + l(se, violet) + l(nw, rouge) +
    T(Q.X(10), R.Y(2.5), 'bisection', { ...S, c: bleu, s: 36 }) + T(Q.X(6.5), R.Y(1e-5), 'Newton', { ...S, c: rouge, s: 36 }) + T(Q.X(4.5), R.Y(1e-5), 'secant', { ...G, c: violet, s: 36 }) + T(Q.X(10), 522, '10', { s: 32 }) + T(440, 575, 'ranges calculated', { s: 36 });
}
{ // Brent : garde l’encadrement
  A['16-brent'] = T(400, 60, 'fast when safe, safe when not', { s: 42 }) + boite(60, 100, 680, 80, 'keep a bracket [a, b]', vert, menthe, 38) + Fl(400, 185, 400, 235) + boite(60, 240, 680, 80, 'try a secant-like step', violet, lilas, 38) + Fl(230, 325, 230, 385, vert) + Fl(570, 325, 570, 385, rouge) + boite(60, 390, 330, 90, 'good: take it', vert, menthe, 36) + boite(410, 390, 330, 90, 'poor: cut in half', rouge, peche, 36) + T(400, 550, 'then shrink the bracket, repeat', { s: 36 });
}
const iter = (x, c, n) => suite(0, n, n, (i) => i).reduce((L, i) => (i ? [...L, L.at(-1) - c * f(L.at(-1))] : L), [x]);
{ // correction de 1° par mètre manqué
  const L = iter(20, 1, 2);
  const lig = L.slice(0, 2).map((x) => [`${x.toFixed(1)}°`, `${Math.abs(f(x)).toFixed(1)} m short: +${(-f(x)).toFixed(1)}°`]);
  A['17-point-fixe'] = T(400, 60, 'add 1° per metre missed', { s: 42 }) + lig.map(([a, b], i) => boite(60, 105 + i * 125, 200, 90, a, bleu, ciel, 46) + Fl(160, 200 + i * 125, 160, 226 + i * 125, violet) + boite(300, 105 + i * 125, 440, 90, b, rouge, peche, 40)).join('') + boite(60, 355, 200, 90, `${L[2].toFixed(1)}°`, vert, menthe, 46) + T(300, 412, 'closer every time', { ...S, c: vert, s: 42 }) + T(400, 545, 'no miss, no change: a fixed point', { s: 40 });
}
{ // trois réglages de la correction
  const R = repere(0, 6, 3, 85, { x: 100, y: 100, l: 640, h: 400 });
  const l = (L, c) => Ch(L.map((x, i) => R.p(i, x)).filter(([, y]) => y >= 100), c, 5) + L.map((x, i) => R.p(i, x)).filter(([, y]) => y >= 100).map((p) => Pt(...p, c, 11)).join('');
  A['18-contraction'] = T(400, 55, 'correct too hard, or the wrong way', { s: 40 }) + R.axes + [BAS, HAUT].map((r) => Lg(R.X(0), R.Y(r), R.X(6), R.Y(r), vert, 4, '12 10')).join('') + l(iter(20, 1, 6), bleu) + l(iter(20, 3, 6), rouge) + l(iter(60, 1, 4), violet) +
    T(88, R.Y(BAS) + 11, '25.5°', { ...G, c: vert, s: 28 }) + T(88, R.Y(HAUT) + 11, '57.9°', { ...G, c: vert, s: 28 }) + T(R.X(3.3), R.Y(76), '1°/m: runs away', { ...G, c: violet, s: 34 }) + T(R.X(6), R.Y(38), '3°/m: keeps swinging', { ...G, c: rouge, s: 34 }) + T(R.X(6), R.Y(9), '1°/m: settles', { ...G, c: bleu, s: 34 }) + T(420, 560, 'number of corrections', { s: 34 });
}
{ // tableau
  const lig = [['bisection', 16, 1], ['Newton', 9, 0], ['Brent', 7, 1], ['secant', 7, 0], ['fixed point', 7, 0]];
  A['19-tableau'] = T(400, 55, 'ranges needed for 0.001°', { s: 42 }) + lig.map(([a, n, sur], i) => Bx(60, 85 + i * 82, n * 38, 66, sur ? menthe : peche, sur ? vert : rouge, 8) + T(78, 130 + i * 82, `${a}: ${n}`, { ...S, c: sur ? vert : rouge, s: 38 }) + (sur ? coche(60 + n * 38 + 30, 116 + i * 82) : croix(60 + n * 38 + 32, 118 + i * 82, 13))).join('') +
    coche(70, 507) + T(105, 520, 'bracket kept', { ...S, c: vert, s: 36 }) + croix(445, 507, 13) + T(480, 520, 'may fail', { ...S, c: rouge, s: 36 }) + T(400, 577, 'start: 20° and 30°, or the middle, 25°', { s: 32 });
}
{ // toucher un point à l’heure
  const X = (v) => 60 + (v / 38) * 660, Y = (v) => 450 - (v / 38) * 660;
  const q = vol(30, 25, (n) => n > 200), b = vol(28.228, 25.604, (n) => n > 200);
  const [u, w] = [q.at(-1), b.at(-1)];
  A['20-deux-inconnues'] = T(400, 60, 'right place, right time', { s: 42 }) + Lg(40, 450, 760, 450, gris, 5) + Ch(q.map(([x, y]) => [X(x), Y(y)]), rouge, 5, '14 12') + Ch(b.map(([x, y]) => [X(x), Y(y)]), vert, 6) + Lg(X(35), 450, X(35), Y(2), gris, 5) + Pt(X(u[0]), Y(u[1]), rouge, 14) + Pt(X(w[0]), Y(w[1]), vert, 16) +
    T(X(35), 495, '35 m', { s: 36 }) + T(X(35) + 20, Y(2) + 10, '2 m', { ...S, s: 34 }) + T(745, Y(2) - 78, 'after 2 s', { ...G, c: vert, s: 38 }) + T(170, 300, '30° at 25 m/s', { ...S, c: rouge, s: 36 }) + T(400, 560, 'two unknowns: angle and speed', { s: 40 });
}
{ // jacobienne chiffrée
  A['21-jacobienne'] = T(400, 60, 'what each change does, near 30°, 25 m/s', { s: 36 }) + T(330, 130, '+1°', { c: violet, s: 42 }) + T(605, 130, '+1 m/s', { c: bleu, s: 42 }) + T(180, 218, 'distance', { ...G, s: 36 }) + T(180, 348, 'height', { ...G, s: 36 }) +
    boite(210, 155, 240, 105, '−0.31 m', violet, lilas, 46) + boite(485, 155, 240, 105, '+1.07 m', bleu, ciel, 46) + boite(210, 285, 240, 105, '+0.59 m', violet, lilas, 46) + boite(485, 285, 240, 105, '+0.69 m', bleu, ciel, 46) + T(400, 490, 'wanted: +1.18 m and −0.66 m', { c: vert, s: 44 });
}
{ // correction résolue
  A['22-correction'] = T(400, 60, 'solve, correct, repeat', { s: 42 }) + [['30.0°, 25.0 m/s', '1.35 m'], ['28.198°, 25.586 m/s', '3.2 cm'], ['28.228°, 25.604 m/s', '0.01 mm']].map(([a, b], i) => boite(40, 100 + i * 155, 420, 90, a, i < 2 ? bleu : vert, i < 2 ? ciel : menthe, 36) + T(485, 158 + i * 155, `off by ${b}`, { ...S, c: i < 2 ? rouge : vert, s: 34 }) + (i < 2 ? Fl(250, 195 + i * 155, 250, 250 + i * 155, violet) : '')).join('') + T(285, 236, '−1.802° and +0.586 m/s', { ...S, c: violet, s: 34 }) + T(285, 391, '+0.030° and +0.018 m/s', { ...S, c: violet, s: 34 }) + T(400, 565, 'two corrections are enough', { s: 38 });
}
{ // départs en échec
  A['23-echec'] = T(400, 60, 'two bad starts', { s: 42 }) + Bx(30, 95, 360, 425, peche, rouge) + Bx(410, 95, 360, 425, peche, rouge) + T(210, 150, '30°, 0 m/s', { s: 40 }) + T(210, 265, 'angle: no effect', { s: 36 }) + T(210, 400, 'det J = 0', { c: rouge, s: 44 }) + T(210, 470, 'no correction', { c: rouge, s: 34 }) +
    T(590, 150, '80°, 50 m/s', { s: 40 }) + T(590, 245, '−22.8°, −20.2 m/s', { c: violet, s: 32 }) + Fl(560, 265, 560, 330, violet) + Fl(620, 330, 620, 265, violet) + T(590, 372, '−84.5°, 23.2 m/s', { c: violet, s: 32 }) + T(590, 470, 'an endless cycle', { c: rouge, s: 34 }) + T(400, 572, 'and no bracket to save you', { s: 36 });
}
{ // deux signaux d’arrêt : dernière correction et écart
  const R = repere(20, 28, -5, 2.2, { x: 60, y: 90, l: 680, h: 340 }), [p, q] = [21.6, 23.6], y = -4.1;
  A['24-criteres'] = T(400, 55, 'two signals, two units', { s: 42 }) + axe0(R, 20, 28) + Lg(...R.p(p, f(p)), ...R.p(p, y), clair, 4) + Lg(...R.p(q, f(q)), ...R.p(q, y), clair, 4) + courbe(R, f, 20, 28) + Lg(...R.p(q, 0), ...R.p(q, f(q)), rouge, 7) + Lg(...R.p(p, y), ...R.p(q, y), violet, 7) + [p, q].map((x) => Lg(...R.p(x, y - 0.25), ...R.p(x, y + 0.25), violet, 6)).join('') + Pt(...R.p(p, f(p)), encre, 14) + Pt(...R.p(q, f(q)), encre, 14) + Pt(...R.p(BAS, 0), vert, 14) +
    T(R.X(q) - 18, R.Y(-0.85), 'miss, in metres', { ...G, c: rouge, s: 34 }) + T(R.X(q) + 22, R.Y(y) + 11, 'last correction, in degrees', { ...S, c: violet, s: 30 }) + T(R.X(BAS), R.Y(0) - 28, 'root?', { c: vert, s: 36 }) + boite(60, 450, 330, 80, 'correction ≤ 0.01°', violet, lilas, 32) + boite(410, 450, 330, 80, 'miss ≤ 0.1 m', rouge, peche, 32) + T(400, 580, 'ask for both', { s: 38 });
}
{ // racine mal conditionnée
  const c = (d, a, b, x) => { const R = repere(a, b, -1, 1, { x, y: 160, l: 340, h: 260 }); const [lo, hi] = d === 35 ? [25.34, 25.63] : [37.4, 38.98]; const h = (t) => portee(t) - d;
    return Bx(R.X(lo), 160, R.X(hi) - R.X(lo), 260, lilas, 'none', 0) + Lg(x, R.Y(0.1), x + 340, R.Y(0.1), rouge, 3, '8 8') + Lg(x, R.Y(-0.1), x + 340, R.Y(-0.1), rouge, 3, '8 8') + Ch(suite(a, b, 200, (t) => [t, h(t)]).filter(([, v]) => Math.abs(v) <= 1).map(([t, v]) => R.p(t, v)), bleu, 6) + Pt(...R.p(d === 35 ? BAS : 38.093, 0), vert, 12); };
  A['25-conditionnement'] = T(400, 55, 'same 10 cm, very different angles', { s: 42 }) + c(35, 23.5, 27.5, 40) + c(40, 36, 40, 420) + T(210, 125, 'target 35 m', { s: 36 }) + T(590, 125, 'target 40 m', { s: 36 }) + T(210, 470, '0.3° wide', { c: violet, s: 40 }) + T(590, 470, '1.6° wide', { c: violet, s: 40 }) + T(400, 550, 'red lines: miss of 0.1 m either way', { c: rouge, s: 34 });
}
{ // plafond
  A['26-plafond'] = T(400, 60, 'three ways out of the loop', { s: 42 }) + boite(60, 100, 680, 90, 'both small enough: answer', vert, menthe, 40) + boite(60, 225, 680, 90, 'too many steps: say so', rouge, peche, 40) + boite(60, 350, 680, 90, 'slope zero, or not a number: say so', rouge, peche, 34) + T(400, 520, 'never return the last value in silence', { s: 36 });
}
{ // la racine du modèle, le pas, C_d
  const X = (t) => 80 + ((t - 22) / 8.5) * 640;
  A['27-limite'] = T(400, 55, 'what limits the answer?', { s: 42 }) + [22, 24, 26, 28, 30].map((t) => Lg(X(t), 130, X(t), 420, clair, 3) + T(X(t), 465, `${t}°`, { s: 32 })).join('') + Lg(X(25.483), 165, X(25.491), 165, bleu, 22) + Lg(X(25.484), 265, X(25.68), 265, violet, 22) + Lg(X(23.1), 365, X(29.1), 365, rouge, 22) +
    halo(T(X(26), 176, 'bisection: 0.01°', { ...S, c: bleu, s: 34 })) + halo(T(X(26), 276, 'time step: 0.2°', { ...S, c: violet, s: 34 })) + halo(T(X(26.1), 332, 'drag 0.20 to 0.30: 6°', { c: rouge, s: 34 })) + T(400, 560, 'the root is no better than the model', { s: 38 });
}
export default A;
