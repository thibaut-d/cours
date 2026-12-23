import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { COURBES, MORCEAUX, erreur } from '../../src/lib/simulateurs/lecons/integrer-numeriquement.ts';
import { interpoler } from '../../src/lib/simulateurs/lecons/interpoler-et-approcher.ts';

// Couleurs : vraie puissance en vert, aire calculée en bleu, relevés en sombre, points de Gauss en violet, défaut en rouge.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const f = COURBES[1].f;
const four = (t) => 2000 / (1 + (t - 5) ** 2);
const demarrage = (t) => 300 + 1500 * Math.exp(-4 * t);
const Z = { x: 70, y: 100, l: 660, h: 400 };
const courbe = (R, g, a, b, c = vert, e = 6, d = '') => Ch(suite(a, b, 300, (t) => R.p(t, g(t))), c, e, d);
const plein = (pts, c, b = 'none') => Ch(pts, b, b === 'none' ? 0 : 3).replace('fill="none"', `fill="${c}"`).replace(/L([^L]*)" fill/, 'L$1Z" fill');
const sous = (R, g, a, b, c, bord = 'none') => plein([R.p(a, 0), ...suite(a, b, 80, (t) => R.p(t, g(t))), R.p(b, 0)], c, bord);
const rect = (R, a, b, v, c = ciel, bord = bleu) => Bx(R.X(a), R.Y(v), R.X(b) - R.X(a), R.Y(0) - R.Y(v), c, bord, 0);
const bas = (R, l, y = 545, s = 32) => l.map(([v, t]) => T(R.X(v), y, t, { s })).join('');
const pts = (R, l, g, c = encre, k = 13) => l.map((t) => Pt(...R.p(t, g(t)), c, k)).join('');
const titre = (t, s = 40) => T(400, 60, t, { s });
/** Texte posé sur un fond de la couleur de l’aire, pour qu’aucun trait ne le barre. */
const fond = (x, y, l, t, c, F, s) => Bx(x - l / 2, y - s, l, s * 1.4, F, 'none', 6) + T(x, y, t, { c, s });
const heures = [[0, '0'], [5, '5 h'], [10, '10 h']];

{ // énergie = aire
  const R = repere(0, 3, 0, 800, Z);
  A['01-energie-aire'] = titre('energy = area under the power') + rect(R, 0, 2, 600) + R.axes + T(R.X(1), R.Y(330), '600 W × 2 h', { s: 44 }) + T(R.X(1), R.Y(190), '= 1.2 kWh', { s: 48, c: bleu }) + T(R.X(1), R.Y(640), '600 W', { s: 36 }) + bas(R, [[0, '0'], [1, '1 h'], [2, '2 h']]) + T(R.X(2.52), R.Y(330), '= 4.32 MJ', { s: 34, c: bleu });
}
{ // gauche, droite
  const z = (x) => ({ x, y: 130, l: 320, h: 360 });
  const un = (x, d, t, v, c) => {
    const R = repere(0, 10, 0, 680, z(x));
    return rect(R, 0, 5, f(d), c === rouge ? peche : ciel, c) + rect(R, 5, 10, f(5 + d), c === rouge ? peche : ciel, c) + courbe(R, f, 0, 10) + R.axes + pts(R, [d, 5 + d], f) + T(x + 160, 110, t, { s: 34, c }) + fond(R.X(5), R.Y(110), 190, v, encre, c === rouge ? peche : ciel, 38) + bas(R, [[5, '5 h']], 532);
  };
  A['02-gauche-droite'] = T(400, 52, 'start value: too much. End value: too little.', { s: 34 }) + un(45, 0, 'start of each part', '4,820 Wh', rouge) + un(435, 5, 'end of each part', '2,923 Wh', bleu) + T(400, 582, 'true energy: 3,793 Wh', { s: 36, c: vert });
}
{ // milieu
  const R = repere(0, 10, 0, 680, Z);
  A['03-milieu'] = titre('take the value in the middle') + rect(R, 0, 5, f(2.5)) + rect(R, 5, 10, f(7.5)) + courbe(R, f, 0, 10) + R.axes + pts(R, [2.5, 7.5], f) + T(R.X(2.7), R.Y(505), '467 W', S) + T(R.X(7.7), R.Y(320), '283 W', S) + fond(R.X(5), R.Y(120), 240, '3,754 Wh', bleu, ciel, 48) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h'], [7.5, '7 h 30'], [10, '10 h']], 545, 30);
}
{ // trapèzes
  const R = repere(0, 10, 0, 680, Z), t = [0, 5, 10];
  A['04-trapezes'] = titre('join the readings, add two trapezoids') + plein([R.p(0, 0), ...t.map((x) => R.p(x, f(x))), R.p(10, 0)], ciel, bleu) + Lg(...R.p(5, 0), ...R.p(5, f(5)), bleu, 4) + courbe(R, f, 0, 10) + R.axes + pts(R, t, f) + T(R.X(0.3), R.Y(620), '600 W', S) + T(R.X(5.1), R.Y(400), '364 W', S) + T(R.X(10), R.Y(300), '221 W', G) + fond(R.X(5), R.Y(120), 240, '3,871 Wh', bleu, ciel, 48) + bas(R, heures);
}
{ // borne : erreur d'un intervalle
  const R = repere(-0.3, 5.4, 330, 640, Z), v = f(5);
  A['05-borne'] = titre('the error is this thin sliver') + R.axes + plein([...suite(0, 5, 80, (t) => R.p(t, f(t))), R.p(0, 600)], peche) + Ch([R.p(0, 600), R.p(5, v)], bleu, 6) + courbe(R, f, 0, 5) + pts(R, [0, 5], f) + T(R.X(2.7), R.Y(530), 'trapezoid', { ...S, c: bleu, s: 36 }) + T(R.X(0.1), R.Y(430), 'true power', { ...S, c: vert, s: 36 }) + T(R.X(2.7), R.Y(585), 'at most h³/12 · M', { ...S, c: rouge, s: 40 }) + T(R.X(2.5), 552, '←  h = 5 h  →', { s: 38 });
}
{ // pente 2
  const R = repereLog(0.1, 10, 0.1, 100, { z: { x: 120, y: 100, l: 610, h: 390 } }), h = [0.625, 1.25, 2.5, 5], e = h.map((x) => [x, erreur(1, 10 / x, 2)]), m = h.map((x) => [x, erreur(1, 10 / x, 1)]);
  A['06-pente'] = titre('halve h: the error is divided by 4', 38) + R.grille + R.axes + Ch(e.map((q) => R.p(...q)), bleu, 6) + Ch(m.map((q) => R.p(...q)), violet, 6, '14 10') + e.map((q) => Pt(...R.p(...q), bleu)).join('') + m.map((q) => Pt(...R.p(...q), violet)).join('') + halo(T(R.X(1.5), R.Y(20), 'trapezoids', { ...G, c: bleu })) + halo(T(R.X(3.4), R.Y(6), 'midpoint', { ...S, c: violet })) + T(108, R.Y(100) + 12, '100', { ...G, s: 30 }) + T(108, R.Y(1) + 10, '1', { ...G, s: 30 }) + T(108, R.Y(0.1) + 4, '0.1', { ...G, s: 30 }) + T(R.X(0.1), 530, '0.1', { s: 30 }) + T(R.X(1), 530, '1', { s: 30 }) + T(R.X(10), 530, '10', { s: 30 }) + T(425, 575, 'step h (hours); error in Wh', { s: 32 });
}
{ // thermostat
  const R = repere(0, 4, 0, 2300, Z), c = Array.from({ length: 8 }, (_, k) => rect(R, k / 2 + 1 / 6, k / 2 + 1 / 3, 1800, menthe, vert)).join('');
  A['07-thermostat'] = titre('on and off, between the readings') + c + R.axes + [0, 1, 2, 3, 4].map((t) => Pt(R.X(t), R.Y(0), encre, 14)).join('') + T(R.X(2), R.Y(1960), '1,800 W, 10 minutes out of 30', { c: vert, s: 36 }) + bas(R, [[0, '0'], [1, '1 h'], [2, '2 h'], [3, '3 h'], [4, '4 h']]) + T(400, 588, 'every hourly reading says 0 W', { s: 34, c: rouge });
}
{ // parabole
  const R = repere(0, 10, 0, 680, Z), t = [0, 5, 10], p = interpoler(t, t.map(f));
  A['08-parabole'] = titre('three readings, area under a parabola', 38) + sous(R, p, 0, 10, ciel) + courbe(R, f, 0, 10, vert, 10) + courbe(R, p, 0, 10, bleu, 4) + R.axes + pts(R, t, f) + T(R.X(0.3), R.Y(620), '600 W', S) + T(R.X(5.1), R.Y(395), '364 W', S) + T(R.X(10), R.Y(300), '221 W', G) + T(R.X(5), R.Y(170), '3,794 Wh', { s: 48, c: bleu }) + T(R.X(5), R.Y(60), 'true: 3,793 Wh', { s: 38, c: vert }) + bas(R, heures);
}
{ // poids 1-4-1
  const z = (k) => ({ x: 45 + k * 250, y: 130, l: 210, h: 250 }), t = [-1, 0, 1], v = ['h/3', '4h/3', 'h/3'], c = [bleu, violet, vert], F = [ciel, lilas, menthe];
  A['09-poids'] = titre('area under each Lagrange curve') + t.map((_, k) => {
    const R = repere(-1, 1, -0.2, 1.1, z(k)), l = interpoler(t, t.map((_, j) => (j === k ? 1 : 0)));
    return sous(R, l, -1, 1, F[k]) + courbe(R, l, -1, 1, c[k]) + Lg(...R.p(-1, 0), ...R.p(1, 0), gris, 4) + t.map((x, j) => Pt(...R.p(x, j === k ? 1 : 0), encre, 9)).join('') + T(R.X(0), 435, `ℓ${'₀₁₂'[k]} : ${v[k]}`.replace(' :', ':'), { c: c[k], s: 42 });
  }).join('') + T(400, 540, 'weights 1, 4, 1, times h/3', { s: 44 });
}
{ // question
  const R = repere(0, 10, 0, 680, { x: 60, y: 130, l: 310, h: 300 }), Q = repere(0, 10, 0, 680, { x: 430, y: 130, l: 310, h: 300 });
  const un = (R, n) => { const t = suite(0, 10, n, (x) => x); let s = ''; for (let i = 0; i < n; i += 2) s += sous(R, interpoler(t.slice(i, i + 3), t.slice(i, i + 3).map(f)), t[i], t[i + 2], (i / 2) % 2 ? ciel : lilas); return s + courbe(R, f, 0, 10) + R.axes + pts(R, t, f, encre, 9); };
  A['10-doubler'] = titre('twice as many intervals') + un(R, 4) + un(Q, 8) + T(215, 490, 'n = 4', { s: 42 }) + T(585, 490, 'n = 8', { s: 42 }) + T(400, 565, 'error divided by …?', { s: 44, c: rouge });
}
{ // terme cubique
  const R = repere(-1, 1, -1.1, 1.1, { x: 90, y: 100, l: 620, h: 370 }), g = (u) => u ** 3;
  A['11-ordre-4'] = titre('the cubic part cancels out') + sous(R, g, -1, 0, peche) + sous(R, g, 0, 1, ciel) + Lg(...R.p(-1, 0), ...R.p(1, 0), gris, 4) + courbe(R, g, -1, 1, encre, 6) + pts(R, [-1, 0, 1], g) + T(R.X(0.72), R.Y(0.62) - 40, 'u³', { ...G, s: 46 }) + T(R.X(0.83), R.Y(0.14), '+', { s: 60, c: bleu }) + T(R.X(-0.83), R.Y(-0.26), '−', { s: 60, c: rouge }) + T(400, 520, 'true area: 0', { s: 38, c: vert }) + T(400, 572, 'Simpson: −1 + 4 · 0 + 1 = 0', { s: 38, c: bleu });
}
{ // poids composés
  const x = (i) => 100 + i * 150, arc = (a, b, c) => Ch(suite(a, b, 40, (v) => [x(v), 270 - 110 * (1 - ((v - (a + b) / 2) / ((b - a) / 2)) ** 2)]), c, 7);
  A['12-composite'] = titre('two parabolas side by side') + Lg(x(0), 270, x(4), 270, gris, 4) + arc(0, 2, bleu) + arc(2, 4, violet) + [0, 1, 2, 3, 4].map((i) => Pt(x(i), 270, encre, 11)).join('') + Fl(x(2), 292, x(2), 372, vert, 5) + T(x(2) + 24, 345, '1 + 1 at the join', { ...S, s: 34, c: vert }) + ['1', '4', '2', '4', '1'].map((v, i) => boite(x(i) - 42, 385, 84, 84, v, i === 2 ? vert : i < 2 ? bleu : violet, i === 2 ? menthe : i < 2 ? ciel : lilas, 44)).join('') + T(400, 545, '4 intervals: an even number', { s: 38 });
}
{ // saut
  const R = repereLog(1, 100, 1e-5, 1e4, { z: { x: 120, y: 100, l: 610, h: 390 } }), l = (c, m) => MORCEAUX.map((n) => R.p(n, erreur(c, n, m)));
  A['13-saut'] = titre('Simpson: a jump breaks the order') + [1, 10, 100].map((v) => Lg(R.X(v), 100, R.X(v), 490, clair, 3)).join('') + [1e-5, 1e-2, 10, 1e4].map((v) => Lg(120, R.Y(v), 730, R.Y(v), clair, 3)).join('') + R.axes + Ch(l(1, 3), vert) + Ch(l(2, 3), rouge) + l(1, 3).map((p) => Pt(...p, vert)).join('') + l(2, 3).map((p) => Pt(...p, rouge)).join('') + halo(T(R.X(9), R.Y(1500), 'jump at 3 h 20', { ...S, c: rouge })) + halo(T(R.X(6.5), R.Y(0.00025), 'smooth', { ...G, c: vert })) + T(108, R.Y(1e4) + 12, '10⁴', { ...G, s: 30 }) + T(108, R.Y(10) + 10, '10', { ...G, s: 30 }) + T(108, R.Y(1e-2) + 10, '0.01', { ...G, s: 30 }) + T(R.X(1), 530, '1', { s: 30 }) + T(R.X(10), 530, '10', { s: 30 }) + T(R.X(100), 530, '100', { s: 30, a: 'end' }) + T(425, 575, 'intervals n; error in Wh', { s: 32 });
}
{ // haut degré
  const t = suite(0, 10, 12, (x) => x), p = interpoler(t, t.map(four)), R = repere(0, 10, -8000, 2600, Z);
  A['14-haut-degre'] = titre('13 readings, a single polynomial') + sous(R, p, 0, 10, peche) + courbe(R, four, 0, 10) + courbe(R, p, 0, 10, rouge, 5) + Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + pts(R, t, four, encre, 9) + T(R.X(5), R.Y(-2600), 'it says −626 Wh', { c: rouge, s: 44 }) + T(R.X(5), R.Y(-4100), 'true: 5,494 Wh', { c: vert, s: 44 }) + bas(R, heures);
}
{ // choisir aussi les points
  const l = (y, x, t, c, n) => Lg(110, y, 690, y, gris, 5) + x.map((v) => Pt(400 + 290 * v, y, c, 18)).join('') + T(400, y - 45, t, { c, s: 38 }) + T(400, y + 65, n, { s: 34 });
  A['15-choisir'] = titre('both exact up to degree 3') + l(210, [-1, 0, 1], 'Simpson: 3 fixed points', bleu, 'weights 1/3, 4/3, 1/3') + l(430, [-1 / Math.sqrt(3), 1 / Math.sqrt(3)], 'Gauss: 2 chosen points', violet, 'weights 1, 1') + T(110, 495, '−1', { s: 32 }) + T(690, 495, '1', { s: 32 });
}
{ // deux points
  const R = repere(-1, 1, 0, 1.08, { x: 90, y: 100, l: 620, h: 370 }), x = 1 / Math.sqrt(3), g = (u) => u * u;
  A['16-deux-points'] = titre('the area under x² fixes the points') + rect(R, -1, 1, 1 / 3, lilas, violet) + courbe(R, g, -1, 1) + pts(R, [-x, x], g, violet, 15) + Lg(...R.p(-x, 1 / 3), R.X(-x), R.Y(0), violet, 4, '10 10') + Lg(...R.p(x, 1 / 3), R.X(x), R.Y(0), violet, 4, '10 10') + Lg(90, 470, 710, 470, gris, 4) + T(R.X(0), R.Y(0.42), '2 · x₁² = 2/3', { c: violet, s: 42 }) + T(R.X(0.72), R.Y(0.9), 'x²', { c: vert, s: 46 }) + bas(R, [[-1, '−1'], [-x, '−0.577'], [0, '0'], [x, '0.577'], [1, '1']], 515) + T(400, 572, 'curve and rectangle: same area, 2/3', { s: 34 });
}
{ // changement d'intervalle
  const a = (x) => 400 + 300 * x, x = 1 / Math.sqrt(3);
  A['17-intervalle'] = titre('stretch, then shift') + Lg(100, 200, 700, 200, gris, 6) + Lg(100, 420, 700, 420, gris, 6) + [-x, x].map((v) => Fl(a(v), 222, a(v), 396, violet, 5) + Pt(a(v), 200, violet, 16) + Pt(a(v), 420, violet, 16)).join('') + T(100, 165, '−1', { s: 34 }) + T(a(-x), 165, '−0.577', { s: 34 }) + T(a(x), 165, '0.577', { s: 34 }) + T(700, 165, '1', { s: 34 }) + T(100, 475, '0', { s: 34 }) + T(a(-x), 475, '2.11 h', { s: 36, c: violet }) + T(a(x), 475, '7.89 h', { s: 36, c: violet }) + T(700, 475, '10 h', { s: 34 }) + T(400, 318, 't = 5 + 5 · x', { s: 40 });
}
{ // comparaison des erreurs
  const e = [[1, 153.539, '154'], [2, 0.8508, '0.85'], [3, 0.001819, '0.0018'], [4, 2.0593e-6, '0.000002']], H = (v) => (Math.log10(v) + 7) * 38;
  A['18-n-points'] = titre('Gauss: error in Wh') + Lg(80, 470, 740, 470, gris, 5) + e.map(([n, v, t], i) => Bx(105 + i * 165, 470 - H(v), 110, H(v), lilas, violet, 4) + T(160 + i * 165, 470 - H(v) - 18, t, { c: violet, s: 34 }) + T(160 + i * 165, 512, String(n), { s: 36 })).join('') + T(400, 565, 'number of points (log scale for the error)', { s: 32 });
}
{ // relevés déjà pris
  const X = (t) => 90 + 62 * t, l = (y) => Lg(X(0), y, X(10), y, gris, 5);
  A['19-deja-pris'] = titre('Gauss needs values you do not have') + T(400, 160, 'hourly readings', { s: 36 }) + l(220) + Array.from({ length: 11 }, (_, k) => Pt(X(k), 220, encre, 13)).join('') + T(X(0), 275, '0', { s: 32 }) + T(X(10), 275, '10 h', { s: 32 }) + T(400, 375, 'Gauss, 2 points', { s: 36, c: violet }) + l(435) + [2.113, 7.887].map((t) => Pt(X(t), 435, violet, 16) + T(X(t), 495, `${t.toFixed(2)} h`, { s: 34, c: violet })).join('') + T(400, 565, 'nothing was recorded at these times', { s: 34, c: rouge });
}
{ // où est l'erreur
  const R = repere(0, 10, 0, 1900, Z);
  A['20-ou-est-l-erreur'] = titre('almost all the error is on the left') + Bx(R.X(0), 100, R.X(2.5) - R.X(0), 400, peche, 'none', 0) + [2.5, 5, 7.5].map((t) => Lg(R.X(t), 255, R.X(t), 500, clair, 4)).join('') + courbe(R, demarrage, 0, 10) + R.axes + T(R.X(1.35), R.Y(1000), '266.9', { s: 42, c: rouge })  + T(R.X(3.75), R.Y(820), '0.01', { s: 36 }) + T(R.X(6.25), R.Y(820), '&lt; 0.01', { s: 32 }) + T(R.X(8.75), R.Y(820), '&lt; 0.01', { s: 32 }) + T(R.X(6.25), R.Y(1300), 'error in each part (Wh)', { s: 34 }) + bas(R, [[0, '0'], [2.5, '2 h 30'], [5, '5 h'], [10, '10 h']], 545, 30);
}
{ // comparer deux calculs
  const L = (y, n, v, c, F) => { const x0 = 60, w = 300; return Lg(x0, y, x0 + w, y, gris, 5) + Array.from({ length: n + 1 }, (_, k) => Pt(x0 + (w * k) / n, y, c, 12)).join('') + boite(420, y - 45, 330, 90, v, c, F, 38); };
  A['21-comparer'] = titre('compute twice, compare') + L(165, 2, '3,794.002 Wh', bleu, ciel) + L(290, 4, '3,792.805 Wh', violet, lilas) + T(400, 400, 'gap: 1.197 Wh', { s: 40 }) + T(400, 465, '÷ 15 = 0.080 Wh, estimated', { s: 40, c: rouge }) + T(400, 540, 'true error: 0.082 Wh', { s: 40, c: vert });
}
{ // couper
  const b = [0, 0.3125, 0.625, 1.25, 2.5, 5, 10], R = repere(0, 10, 0, 1900, { x: 70, y: 100, l: 660, h: 330 });
  A['22-couper'] = titre('small parts only where it bends') + b.slice(1).map((v, i) => sous(R, demarrage, b[i], v, i % 2 ? lilas : ciel)).join('') + b.slice(1).map((v) => Lg(R.X(v), 430, R.X(v), 455, encre, 4)).join('') + courbe(R, demarrage, 0, 10) + R.axes + T(R.X(6), R.Y(1300), '6 parts, 25 readings', { s: 40, c: bleu }) + T(R.X(6), R.Y(900), 'error 0.07 Wh', { s: 40 }) + bas(R, [[1.25, '1 h 15'], [2.5, ''], [5, '5 h'], [10, '10 h']].filter((x) => x[1]), 490, 30) + T(400, 560, '25 evenly spaced: error 12 Wh', { s: 36, c: rouge });
}
{ // épisode manqué ; les 21 points de Gauss-Kronrod sur 0-10 h
  const k = [0.9956571630258081, 0.9739065285171717, 0.9301574913557082, 0.8650633666889845, 0.7808177265864169, 0.6794095682990244, 0.5627571346686047, 0.4333953941292472, 0.2943928627014602, 0.14887433898163122], x = [...k.map((v) => 5 - 5 * v), 5, ...k.map((v) => 5 + 5 * v)], R = repere(0, 10, 0, 700, Z);
  A['23-episode'] = titre('21 points, none during the heating') + rect(R, 5 + 1 / 6, 5 + 2 / 3, 600, menthe, vert) + R.axes + x.map((t) => Pt(R.X(t), R.Y(0), encre, 10)).join('') + T(R.X(5), R.Y(480), '5 h 10 to 5 h 40', { ...G, c: vert, s: 34 }) + T(R.X(5), R.Y(400), '300 Wh', { ...G, c: vert, s: 40 }) + T(R.X(5), R.Y(210), 'quad: 0 Wh', { ...G, c: rouge, s: 40 }) + T(R.X(5), R.Y(110), 'err: 0 Wh', { ...G, c: rouge, s: 40 }) + bas(R, heures);
}
{ // grille
  const p = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const un = p.map((i) => Pt(40 + i * 20, 300, bleu, 6)).join(''), deux = p.flatMap((i) => p.map((j) => Pt(290 + i * 20, 210 + j * 20, bleu, 6))).join('');
  const trois = p.toReversed().flatMap((k) => p.flatMap((i) => p.filter((j) => k === 0 || i === 9 || j === 0).map((j) => Pt(530 + i * 15 + k * 9, 255 + j * 15 - k * 7, k ? '#8fb0e0' : bleu, 4)))).join('');
  A['24-grille'] = titre('10 values per quantity') + un + deux + trois + T(130, 450, '10', { s: 46, c: bleu }) + T(380, 450, '100', { s: 46, c: bleu }) + T(645, 450, '1,000', { s: 46, c: bleu }) + T(130, 505, 'd = 1', { s: 36 }) + T(380, 505, 'd = 2', { s: 36 }) + T(645, 505, 'd = 3', { s: 36 }) + T(400, 570, 'd = 10: ten billion', { s: 40, c: rouge });
}
{ // prix d'une erreur 4 fois plus petite
  const l = [['1', '2'], ['2', '4'], ['4', '16'], ['10', '1,024']];
  A['25-malediction'] = titre('points needed: error 4 times smaller', 38) + T(210, 140, 'dimension d', { s: 36 }) + l.map(([d, v], i) => boite(130, 170 + i * 95, 160, 78, d, encre, '#f1f5fb', 40) + Fl(310, 209 + i * 95, 420, 209 + i * 95, gris, 6) + boite(440, 170 + i * 95, 240, 78, `× ${v}`, i === 3 ? rouge : bleu, i === 3 ? peche : ciel, 42)).join('');
}
{ // hasard
  const R = repere(1, 10, 0, 10, { x: 110, y: 100, l: 620, h: 390 }), d = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  A['26-hasard'] = titre('points needed, error 4 times smaller', 38) + [0, 2, 4, 6, 8, 10].map((v) => Lg(110, R.Y(v), 730, R.Y(v), clair, 3)).join('') + R.axes + Lg(R.X(1), R.Y(4), R.X(10), R.Y(4), violet, 7) + Ch(d.map((v) => R.p(v, v)), bleu, 6) + d.map((v) => Pt(...R.p(v, v), bleu, 10)).join('') + halo(T(R.X(6), R.Y(7.4), 'trapezoid grid', { ...G, c: bleu })) + halo(T(R.X(10), R.Y(3), 'random points', { ...G, c: violet })) + T(98, R.Y(10) + 10, '1,024', { ...G, s: 30 }) + T(98, R.Y(4) + 10, '16', { ...G, s: 30 }) + T(98, R.Y(0) + 4, '1', { ...G, s: 30 }) + T(R.X(1), 530, '1', { s: 30 }) + T(R.X(4), 530, '4', { s: 30 }) + T(R.X(10), 530, '10', { s: 30 }) + T(420, 575, 'dimension d', { s: 34 });
}
{ // répondre
  const l = (y, q, t, c, F) => Bx(30, y, 350, 120, '#f1f5fb', clair) + T(205, y + 72, q, { s: 32 }) + Fl(385, y + 60, 435, y + 60, gris, 6) + Bx(440, y, 330, 120, F, c) + t.map((x, i) => T(605, y + (t.length > 1 ? 50 + i * 44 : 72), x, { c, s: 32 })).join('');
  A['27-repondre'] = titre('one reading per hour: what can I say?', 38) + l(105, 'energy meter', ['subtract'], vert, menthe) + l(255, 'smooth power', ['trapezoids,', 'Simpson'], bleu, ciel) + l(405, 'on and off', ['no answer', 'from these readings'], rouge, peche);
}
export default A;
