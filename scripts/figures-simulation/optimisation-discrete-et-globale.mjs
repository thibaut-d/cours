import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { RELIEF, FONDS } from '../../src/lib/simulateurs/lecons/optimisation-discrete-et-globale.ts';
import reference from '../../src/lib/simulateurs/references/optimisation-discrete-et-globale.json' with { type: 'json' };

// Couleurs : villes et routes en bleu, meilleur résultat ou preuve en vert, écarté ou interdit en rouge, plafond et température en violet.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const { cos, sin, PI, exp, log, hypot, atan2, sqrt } = Math;
const titre = (t, s = 42) => T(400, 58, t, { s });
const morceaux = (l, { c = encre, s = 34, a = 'start' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k, q]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}${q ? ` font-size="${q}"` : ''}>${t}</tspan>`).join('')}</text>`;
const forme = (p, f, c = 'none', e = 4) => Ch([...p, p[0]], c, e).replace('fill="none"', `fill="${f}"`);

const V = reference.exact.villes, OPT = reference.exact.trajet, FRONT = reference.exact.front;
/** Carte des vingt villes, échelle égale : 100 km = `k` pixels. */
const carte = (x, y, k) => ([a, b]) => [x + (a * k) / 100, y + k - (b * k) / 100];
const cadre = (x, y, k) => Bx(x - 14, y - 14, k + 28, k + 28, '#f6f9fd', clair, 10);
const villes = (p, k = 9) => V.map((v, i) => (i ? Pt(...p(v), bleu, k) : `<rect x="${r(p(v)[0] - k - 3)}" y="${r(p(v)[1] - k - 3)}" width="${2 * k + 6}" height="${2 * k + 6}" fill="${encre}"/>`)).join('');
const boucle = (p, t, c = vert, e = 6) => Ch([...t, t[0]].map((i) => p(V[i])), c, e);

{
  const p = carte(60, 105, 440);
  A['01-carte'] = titre('one van, twenty towns, one loop') + cadre(60, 105, 440) + villes(p, 10) + `<rect x="560" y="140" width="28" height="28" fill="${encre}"/>` + T(605, 165, 'depot', { ...S, s: 34 }) + Pt(574, 215, bleu, 12) + T(605, 227, 'town', { ...S, s: 34, c: bleu }) + Lg(546, 330, 722, 330, gris, 5) + Lg(546, 320, 546, 340, gris, 5) + Lg(722, 320, 722, 340, gris, 5) + T(634, 375, '40 km', { s: 34, c: gris }) + morceaux([[634, 470, 'in what', encre, 38], [634, 515, 'order?', encre, 38]], { a: 'middle' });
}
// Quatre villes : distances 4, 5, 7, 5, 6, 11 km.
const Q = { A: [7, 3], B: [5, 7], C: [10, 7], D: [0, 3] };
const quatre = (x, y, k) => (n) => [x + Q[n][0] * k, y - Q[n][1] * k];
const noms4 = (p, s = 30) => Object.keys(Q).map((n) => `<circle cx="${r(p(n)[0])}" cy="${r(p(n)[1])}" r="21" fill="#fff" stroke="${n === 'A' ? encre : bleu}" stroke-width="5"/>`).join('') + morceaux(Object.keys(Q).map((n) => [p(n)[0], p(n)[1] + 10, n, n === 'A' ? encre : bleu]), { a: 'middle', s });
{
  const un = (x, t) => { const p = quatre(x, 375, 19); return Ch([...t, t[0]].map(p), gris, 6) + noms4(p, 28); };
  A['02-compter'] = titre('4 towns: only 3 loops') + un(55, 'ABCD') + un(305, 'ABDC') + un(555, 'ACBD') + T(400, 445, '3 × 2 × 1 = 6 orders, starting from A', { s: 34 }) + T(400, 500, 'each loop is counted twice: 6 ÷ 2 = 3', { s: 34, c: bleu }) + T(400, 560, 'the way round does not matter', { s: 32, c: gris });
}
{
  const l = (y, a, b, c, k = encre) => morceaux([[190, y, a, k], [480, y, b, k], [750, y, c, k]], { a: 'end', s: 38 });
  A['03-duree'] = titre('one million loops per second') + l(145, 'towns', 'loops', 'time', gris) + Lg(60, 168, 750, 168, clair, 5) + l(228, '10', '181,440', '0.2 s') + l(306, '15', '44 billion', '12 hours') + Bx(50, 345, 712, 80, peche, rouge) + l(398, '20', '6.1 · 10¹⁶', '1,900 years', rouge) + T(400, 500, 'one more town, the 21st:', { s: 36 }) + T(400, 552, 'twenty times longer', { s: 36, c: rouge });
}
// Atelier : x lits, y armoires.
const RA = repere(0, 6.4, 0, 6, { x: 85, y: 110, l: 480, h: 420 });
const ZONE = [[0, 0], [5, 0], [13 / 3, 8 / 3], [0, 36 / 7]];
const PLANS = suite(0, 5, 5, (x) => suite(0, 5, 5, (y) => [x, y])).flat().filter(([x, y]) => 4 * x + 7 * y <= 36 && 8 * x + 2 * y <= 40);
const grad = (R, X, Y) => morceaux(X.map((v) => [R.X(v), R.Y(0) + 34, String(v)]), { a: 'middle', s: 28, c: gris }) + morceaux(Y.map((v) => [R.X(0) - 14, R.Y(v) + 10, String(v)]), { a: 'end', s: 28, c: gris });
const atelier = RA.axes + grad(RA, [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5]);
const axesA = T(RA.X(6.4) + 14, RA.Y(0) + 10, 'x, beds', { ...S, s: 30, c: gris }) + T(20, 98, 'y, wardrobes', { ...S, s: 30, c: gris });
A['04-arrondir'] = titre('the nearest whole plan is not allowed', 40) + forme(ZONE.map((p) => RA.p(...p)), menthe, vert, 4) + atelier + axesA + PLANS.map((p) => Pt(...RA.p(...p), vert, 9)).join('') + Pt(...RA.p(13 / 3, 8 / 3), violet, 13) + croix(...RA.p(4, 3), 12) + Pt(...RA.p(2, 4), encre, 15) +
  T(RA.X(4.75), RA.Y(2.6), 'decimals: €7,900', { ...S, s: 30, c: violet }) + T(RA.X(4.35), RA.Y(3.25), '(4, 3): 1 h too long', { ...S, s: 30, c: rouge }) + T(RA.X(2.2), RA.Y(4.25), 'best whole plan: €7,800', { ...S, s: 32 }) + T(RA.X(4.75), RA.Y(1.75), '(4, 2): €6,600', { ...S, s: 30, c: vert }) + Lg(...RA.p(4.12, 1.98), RA.X(4.75) - 8, RA.Y(1.8), vert, 3);
{
  const X = (v) => 90 + ((v - 6400) / 1700) * 620;
  A['05-plafond'] = titre('the best whole plan is caught in between', 38) + Bx(X(6600), 250, X(7900) - X(6600), 70, ciel, 'none', 0) + Lg(70, 320, 740, 320, gris, 6) + Lg(X(6600), 180, X(6600), 340, vert, 8) + Lg(X(7900), 180, X(7900), 340, violet, 8) + morceaux([[X(6600), 385, '€6,600', vert], [X(7900), 385, '€7,900', violet]], { a: 'middle', s: 40 }) + T((X(6600) + X(7900)) / 2, 297, 'the best is in here', { s: 34, c: bleu }) + morceaux([[X(6600), 440, 'a plan we have:', vert], [X(6600), 480, '(4, 2)', vert]], { s: 32, a: 'middle' }) + morceaux([[X(7900), 440, 'decimals allowed:', violet], [X(7900), 480, 'nothing beats it', violet]], { s: 32, a: 'middle' }) + T(400, 560, 'floor and ceiling, without trying every plan', { s: 34 });
}
{
  const R = repere(0, 6.4, 0, 6, { x: 85, y: 110, l: 600, h: 405 });
  const g = [[0, 0], [4, 0], [4, 20 / 7], [0, 36 / 7]], d = [[5, 0]];
  A['06-couper'] = titre('cut where no whole plan is lost') + forme(ZONE.map((p) => R.p(...p)), peche, 'none', 0) + forme(g.map((p) => R.p(...p)), menthe, vert, 4) + R.axes + grad(R, [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5]) + PLANS.map((p) => Pt(...R.p(...p), vert, 9)).join('') + Lg(...R.p(4, 0), ...R.p(4, 5.4), bleu, 5, '14 12') + Lg(...R.p(5, 0), ...R.p(5, 5.4), bleu, 5, '14 12') + Pt(...R.p(13 / 3, 8 / 3), violet, 13) + T(R.X(3.9), R.Y(5), 'x ≤ 4', { ...G, s: 36, c: bleu }) + T(R.X(5.1), R.Y(5), 'x ≥ 5', { ...S, s: 36, c: bleu }) + T(R.X(5.15), R.Y(2.6), 'x = 4.33', { ...S, s: 32, c: violet }) + Lg(...R.p(4.42, 2.67), ...R.p(5.1, 2.67), violet, 3) + T(R.X(6.4), R.Y(0) + 34, 'beds', { ...S, s: 28, c: gris }) + T(20, 98, 'wardrobes', { ...S, s: 28, c: gris }) + T(400, 590, 'the orange strip holds no whole plan', { s: 32, c: rouge });
}
{
  // Position des neuf nœuds : [x, y, plafond ou gain, état].
  const N = [[470, 120, '7,900', 0], [330, 215, '7,886', 0], [170, 310, '6,600', 1], [430, 310, '7,875', 0], [300, 405, '7,843', 0], [170, 505, '7,200', 1], [400, 505, '7,800', 2], [570, 405, 'none', 3], [640, 215, '4,500', 3]];
  const L = [[0, 1, 'x ≤ 4'], [0, 8, 'x ≥ 5'], [1, 2, 'y ≤ 2'], [1, 3, 'y ≥ 3'], [3, 4, 'x ≤ 3'], [3, 7, 'x ≥ 4'], [4, 5, 'y ≤ 3'], [4, 6, 'y ≥ 4']];
  const st = [[violet, lilas], [encre, '#eef2f7'], [vert, menthe], [rouge, peche]];
  A['07-arbre'] = titre('nine boxes, and the answer is proven') + L.map(([a, b]) => Lg(N[a][0], N[a][1] + 24, N[b][0], N[b][1] - 24, gris, 4)).join('') + N.map(([x, y, , e]) => Bx(x - 62, y - 26, 124, 52, st[e][1], st[e][0], 10)).join('') + [120, 215, 310, 405, 505].map((h) => morceaux([...N.filter((q) => q[1] === h).map(([x, y, t, e]) => [x, y + 11, t, st[e][0]]), ...(h === 505 ? [[640, 490, 'red: dropped', rouge, 30], [640, 528, 'green: the best', vert, 30]] : [])], { a: 'middle', s: 32 })).join('') +
    [0, 2, 4, 6].map((i) => halo(morceaux(L.slice(i, i + 2).map(([a, b, t], j) => [(N[a][0] + N[b][0]) / 2 + (j ? 52 : -52), (N[a][1] + N[b][1]) / 2 + 6, t, gris]), { a: 'middle', s: 28 }))).join('');
}
{
  const b = (y, t, bas, haut, e, c) => T(60, y, t, { ...S, s: 34 }) + Bx(60, y + 18, (bas / 7900) * 560, 46, menthe, vert, 6) + Bx(60, y + 74, (haut / 7900) * 560, 46, lilas, violet, 6) + morceaux([[80, y + 53, `plan €${bas.toLocaleString('en')}`, vert], [80, y + 109, `ceiling €${haut.toLocaleString('en')}`, violet]], { s: 32 }) + T(700, y + 82, e, { s: 40, c });
  A['08-entiers'] = titre('the gap says what is still unknown') + T(700, 118, 'gap', { s: 32, c: gris }) + b(130, 'at the start', 6600, 7900, '€1,300', rouge) + b(320, 'at the end', 7800, 7800, '€0', vert) + T(400, 535, 'gap €0: no whole plan does better', { s: 38 });
}
{
  const p = carte(60, 110, 440);
  const E = [[7, 0], [7, 4], [8, 5], [9, 3], [10, 1], [11, 5], [11, 6], [12, 2], [12, 10], [13, 8], [14, 1], [14, 3], [15, 6], [15, 13], [16, 0], [16, 4], [17, 2], [18, 9], [19, 17], [19, 18]];
  const d = E.reduce((s, [a, b]) => s + Math.round(hypot(V[a][0] - V[b][0], V[a][1] - V[b][1])), 0);
  if (d !== 344 || V.some((_, i) => E.flat().filter((k) => k === i).length !== 2)) throw new Error('09-routes');
  const t = (s) => E.filter((e) => e.some((k) => s.includes(k)));
  const g = [[0, 7, 4, 16], [5, 6, 8, 11, 13, 15]];
  const autres = E.filter((e) => !g.flat().includes(e[0]));
  const tr = (l, c) => l.map(([a, b]) => Lg(...p(V[a]), ...p(V[b]), c, 7)).join('');
  A['09-routes'] = titre('two roads per town is not enough') + cadre(60, 110, 440) + tr(t(g[0]), rouge) + tr(t(g[1]), violet) + tr(autres, bleu) + villes(p) + morceaux([[530, 180, '344 km'], [530, 225, 'but 3 loops', rouge]], { s: 40 }) + morceaux([[530, 320, 'forbid each', encre], [530, 362, 'small loop,', encre], [530, 404, 'solve again', encre]], { s: 36 }) + morceaux([[530, 490, 'end: 1 loop,', vert], [530, 535, '363 km', vert]], { s: 40 });
}
{
  const a = [90, 330], m = [430, 330], z = [710, 330];
  const courbe = (h, c, e, d = '') => `<path d="M${a[0]} ${a[1]}Q${(a[0] + m[0]) / 2} ${a[1] + h} ${m[0]} ${m[1]}" fill="none" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`} stroke-linecap="round"/>`;
  A['10-morceaux'] = titre('a best trip is made of best pieces') + courbe(-200, vert, 9) + courbe(200, rouge, 7, '4 14') + Lg(...m, ...z, vert, 9) + [a, m, z].map((q, i) => Pt(...q, i === 1 ? bleu : encre, 18)).join('') + T(260, 195, '16 km', { s: 40, c: vert }) + T(260, 485, '20 km: never useful', { s: 36, c: rouge }) + T(570, 305, 'rest: 7 km', { s: 34, c: vert }) + morceaux([[78, 385, 'A'], [440, 385, 'D']], { s: 34 }) + T(710, 385, 'A', { s: 34 }) + morceaux([[260, 322, 'same towns,'], [260, 360, 'same end']], { a: 'middle', s: 30, c: gris }) + T(400, 560, 'the rest does not depend on the way we came', { s: 34 });
}
{
  const f = (y, g, c, t, k) => boite(50, y, 270, 96, g, bleu, ciel, 34) + Fl(330, y + 48, 520, 300, k, 7) + T(470, y + (y < 250 ? 30 : 88), c, { s: 36, c: k }) + T(185, y + 135, t, { s: 32, c: gris });
  A['11-recurrence'] = titre('arriving at D, after B and C') + f(130, '{B, C}, end B', '10 + 6 = 16', 'known: 10 km', vert) + f(375, '{B, C}, end C', '9 + 11 = 20', 'known: 9 km', rouge) + boite(530, 240, 230, 120, 'keep 16', vert, menthe, 44) + T(645, 405, '{B, C, D}, end D', { s: 30, c: gris }) + T(400, 575, 'the shorter start (9 km) does not win', { s: 34 });
}
{
  const c = (x, y, g, t, k = encre, F = '#fff', l = 112) => Bx(x, y, l, 62, F, k, 8);
  const lig = [['{B}', [4, null, null]], ['{C}', [null, 5, null]], ['{D}', [null, null, 7]], ['{B, C}', [10, 9, null]], ['{B, D}', [13, null, 10]], ['{C, D}', [null, 18, 16]], ['{B, C, D}', [22, 18, 16]]];
  const X = [330, 460, 590], Y = (i) => 108 + i * 56;
  A['12-tableau'] = titre('twelve boxes, filled from the top') + morceaux([[60, Y(0) - 10, 'visited'], ...X.map((x, i) => [x - 6, Y(0) - 10, `at ${'BCD'[i]}`])], { s: 30, c: gris }) + lig.map(([, v], i) => v.map((n, k) => (n ? Bx(X[k] - 14, Y(i) + 2, 96, 48, i === 6 ? menthe : ciel, i === 6 ? vert : bleu, 8) : '')).join('')).join('') + morceaux(lig.map(([g], i) => [60, Y(i) + 37, g]), { s: 34 }) + morceaux(lig.flatMap(([, v], i) => v.map((n, k) => n && [X[k] + 34, Y(i) + 37, String(n), i === 6 ? vert : bleu]).filter(Boolean)), { s: 34, a: 'middle' }) + morceaux([[60, 545, 'back to A:', gris], ...[[22, 4], [18, 5], [16, 7]].map(([a, b], k) => [X[k] - 14, 545, `+${b} = ${a + b}`, k ? vert : gris])], { s: 30 }) + T(400, 588, 'shortest loop: 23 km', { s: 34, c: vert });
}
{
  const p = carte(60, 110, 440);
  A['13-table'] = titre('the shortest loop: 363 km') + cadre(60, 110, 440) + boucle(p, OPT) + villes(p) + morceaux([[530, 190, '9,961,472', bleu], [530, 230, 'boxes', bleu]], { s: 40 }) + morceaux([[530, 330, '45 million', bleu], [530, 370, 'additions', bleu]], { s: 40 }) + morceaux([[530, 470, 'no loop', vert], [530, 510, 'is shorter', vert]], { s: 40 });
}
{
  const l = (y, a, b, c, d, k = encre) => morceaux([[130, y, a, k], [440, y, b, k], [760, y, c, k]], { a: 'end', s: 38 });
  A['14-cout'] = titre('the memory runs out first') + l(140, 'towns', 'boxes', 'memory', '', gris) + Lg(50, 163, 762, 163, clair, 5) + l(228, '20', '10 million', '20 MB', '', vert) + l(306, '30', '16 billion', '31 GB', '', violet) + l(384, '40', '2.1 · 10¹³', '43 TB', '', rouge) + T(400, 480, 'ten more towns: over 1,000 times more', { s: 36 }) + T(400, 540, '2 bytes per box', { s: 32, c: gris });
}
{
  const g = (x) => [[x + 30, 180], [x + 290, 200], [x + 280, 390], [x + 20, 410]];
  const arc = (p, q, h) => `<path d="M${p[0]} ${p[1]}Q${p[0] + h} ${(p[1] + q[1]) / 2} ${q[0]} ${q[1]}" fill="none" stroke="${gris}" stroke-width="7" stroke-dasharray="4 14" stroke-linecap="round"/>`;
  const un = (x, c) => { const [a, b, d, e] = g(x); return arc(a, e, -46) + arc(b, d, 46) + (c ? Lg(...a, ...d, rouge, 8) + Lg(...e, ...b, rouge, 8) : Lg(...a, ...b, vert, 8) + Lg(...e, ...d, vert, 8)) + [a, b, d, e].map((q) => Pt(...q, bleu, 14)).join(''); };
  A['15-descente'] = titre('undo a crossing') + un(45, true) + un(425, false) + Fl(358, 295, 404, 295, encre, 8) + morceaux([[205, 475, 'remove 2 roads', rouge], [595, 475, 'add 2 others', vert]], { a: 'middle', s: 36 }) + T(400, 550, '20 towns: 170 swaps to try, then stop or go on', { s: 32 });
}
{
  const R = repere(0, 15, 0, 1, { x: 100, y: 110, l: 620, h: 390 }), f = (t) => (d) => exp(-d / t);
  A['16-regle'] = titre('climb sometimes, less when it is cold', 40) + R.axes + Ch(suite(0, 15, 90, (d) => R.p(d, f(5)(d))), rouge, 8) + Ch(suite(0, 15, 90, (d) => R.p(d, f(2)(d))), bleu, 8) + Lg(...R.p(5, 0), ...R.p(5, f(5)(5)), gris, 4, '10 10') + Pt(...R.p(5, f(5)(5)), rouge, 13) + Pt(...R.p(5, f(2)(5)), bleu, 13) + T(R.X(5.4), R.Y(0.41), '37%', { ...S, s: 38, c: rouge }) + T(R.X(5.4), R.Y(0.12), '8%', { ...S, s: 38, c: bleu }) + T(R.X(9), R.Y(0.24), 'T = 5 km', { ...S, s: 34, c: rouge }) + T(R.X(1.6), R.Y(0.16), 'T = 2 km', { ...S, s: 30, c: bleu }).replace(/x="[^"]*" y="[^"]*"/, `x="${r(R.X(8))}" y="${r(R.Y(0.05))}"`) + morceaux([[88, R.Y(1) + 10, '100%'], [88, R.Y(0.5) + 10, '50%']], { a: 'end', s: 28, c: gris }) + T(R.X(5), 536, '5', { s: 32, c: gris }) + T(R.X(10), 536, '10', { s: 32, c: gris }) + T(720, 580, 'kilometres added', { ...G, s: 32, c: gris }) + T(120, 105, 'chance of accepting', { ...S, s: 30, c: gris });
}
const RR = repere(0, 60, 0, 46, { x: 70, y: 110, l: 670, h: 390 });
const relief = forme([...RELIEF.map((h, x) => RR.p(x, h)), RR.p(60, 0), RR.p(0, 0)], '#eef2f7') + Ch(RELIEF.map((h, x) => RR.p(x, h)), encre, 7);
A['17-puits'] = titre('three dips: where does it stop?') + relief + Pt(...RR.p(7, 21), bleu, 13) + Pt(...RR.p(7, 24.4), bleu, 13) + Pt(...RR.p(7, 27.8), bleu, 13) + morceaux([[RR.X(7), RR.Y(12), 'start', bleu], [RR.X(7), RR.Y(7), '18 m', encre], [RR.X(41), RR.Y(7), '12 m', encre], [RR.X(23), RR.Y(3), '0 m', encre]], { a: 'middle', s: 34 }) + T(RR.X(41), RR.Y(22), 'wide', { s: 38 }) + T(RR.X(18), RR.Y(39.5), 'narrow', { s: 38 }) + T(400, 560, 'one step left or right at each try', { s: 34, c: gris });
{
  const R = repereLog(1, 1e12, 0, 12, { ly: false, z: { x: 90, y: 120, l: 630, h: 350 } });
  const C = (t) => 24 / log(t);
  A['18-refroidir'] = titre('the cooling that comes with a proof', 40) + R.grille + R.axes + Ch(suite(log(9), log(1e12), 100, (u) => R.p(exp(u), C(exp(u)))), violet, 8) + Pt(...R.p(exp(12), 2), encre, 13) + Pt(...R.p(exp(24), 1), rouge, 14) + T(R.X(exp(12)) - 4, R.Y(2) - 26, '2 m', { ...S, s: 34 }) + T(R.X(exp(24)) + 4, R.Y(1) - 24, '1 m: 26 billion', { ...S, s: 34, c: rouge }).replace('text-anchor="start"', 'text-anchor="middle"') + T(R.X(3e3), R.Y(8), 'T = 24 m ÷ ln(tries)', { ...S, s: 36, c: violet }) + morceaux([[82, R.Y(10) + 10, '10'], [82, R.Y(5) + 10, '5']], { a: 'end', s: 28, c: gris }) + morceaux([[R.X(1), 506, '1'], [R.X(1e6), 506, '10⁶'], [R.X(1e12), 506, '10¹²']], { a: 'middle', s: 28, c: gris }) + T(90, 105, 'temperature (m)', { ...S, s: 30, c: gris }) + T(400, 540, 'tries', { s: 30, c: gris }) + T(400, 585, 'visiting all 61 positions: 61 tries', { s: 34, c: vert });
}
{
  const b = (x, y, a, t, c, F) => Bx(x, y, 345, 130, F, c) + morceaux([[x + 172, y + 54, a, c, 36], [x + 172, y + 98, t, encre, 28]], { a: 'middle' });
  A['19-evolution'] = titre('one generation, four steps') + b(20, 120, '1. choose', 'short loops, more often', bleu, ciel) + Fl(371, 185, 429, 185, encre, 8) + b(435, 120, '2. cross', '3 children out of 10', violet, lilas) + Fl(600, 258, 600, 332, encre, 8) + b(435, 340, '3. mutate', 'change two roads', rouge, peche) + Fl(429, 405, 371, 405, encre, 8) + b(20, 340, '4. sort', 'keep the 20 shortest', vert, menthe) + Fl(200, 332, 200, 258, encre, 8) + T(400, 545, 'parents and children compete for 20 places', { s: 34 });
}
{
  // Ellipses d’un passage (graine [2026, 0]) : centre et covariance aux tours 0, 8 et 16 ; vallée inclinée de 30 degrés.
  const R = repere(-4.2, 9.8, -3.5, 6.3, { x: 50, y: 95, l: 640, h: 448 });
  const E = [[[4, 4], [1, 0, 1], bleu, 'start'], [[5.417, 2.754], [1.441956, 0.639005, 1.119198], violet, 'round 8'], [[-0.004, -0.257], [6.739299, 3.852844, 2.607688], vert, 'round 16']];
  const ell = ([m, [a, b, d], c]) => { const t = (a + d) / 2, q = sqrt(((a - d) / 2) ** 2 + b * b), u = atan2(2 * b, a - d) / 2; return Ch(suite(0, 2 * PI, 60, (w) => { const [p, s] = [sqrt(t + q) * cos(w), sqrt(Math.max(t - q, 0)) * sin(w)]; return R.p(m[0] + p * cos(u) - s * sin(u), m[1] + p * sin(u) + s * cos(u)); }), c, 7) + Pt(...R.p(...m), c, 9); };
  const niveau = (k) => Ch(suite(0, 2 * PI, 90, (w) => { const [p, s] = [k * cos(w), (k / 10) * sin(w)]; return R.p(p * cos(PI / 6) - s * sin(PI / 6), p * sin(PI / 6) + s * cos(PI / 6)); }), clair, 4);
  A['20-cma'] = titre('the cloud turns towards the valley') + `<clipPath id="c20"><rect x="50" y="95" width="700" height="448"/></clipPath><g clip-path="url(#c20)">${[2, 4, 7, 11, 16].map(niveau).join('')}</g>` + E.map(ell).join('') + croix(...R.p(0, 0), 10, encre) + T(...R.p(2.1, 5.35), 'start', { s: 34, c: bleu }) + T(R.X(6.9), R.Y(2.2), 'round 8', { ...S, s: 34, c: violet }) + T(R.X(-3.9), R.Y(1.6), 'round 16', { ...S, s: 34, c: vert }) + T(R.X(1), R.Y(-1.7), 'cross: lowest point', { ...S, s: 32 }) + T(400, 585, 'grey: lines of equal cost', { s: 30, c: gris });
}
{
  const v = reference.recherche.vingt;
  const l = [['restarted descent', v.descente, vert, menthe], ['annealing', v.recuit, bleu, ciel], ['evolutionary', v.evolution, violet, lilas], ['pure chance', v.hasard, rouge, peche]];
  const Y = (i) => 150 + 82 * i;
  A['21-duel'] = titre('20 towns, 5,000 loops for everyone', 40) + T(330, 125, 'found the shortest loop:', { ...S, s: 32, c: gris }) + l.map(([, q, c, F], i) => Bx(330, Y(i), Math.max(3.2 * q.optimum, 4), 52, F, c, 4)).join('') + morceaux(l.map(([n], i) => [310, Y(i) + 38, n]), { a: 'end', s: 34 }) + morceaux(l.map(([, q, c], i) => [345 + 3.2 * q.optimum, Y(i) + 38, `${q.optimum}%`, c]), { s: 36 }) + T(400, 515, '100 runs each, same number of loops', { s: 34 }) + T(400, 565, 'on this map only', { s: 34, c: gris });
}
{
  const { vingt: a, soixante: b } = reference.recherche;
  const e = 26, bar = (x, q, c, F) => { const h = q.moyen * e; return Bx(x, 430 - h, 84, h, F, c, 4) + Lg(x + 42, 430 - (q.moyen + q.marge) * e, x + 42, 430 - Math.max(q.moyen - q.marge, 0) * e, encre, 5); };
  const trois = (x, q) => { const l = [[q.descente, vert, menthe], [q.recuit, bleu, ciel], [q.evolution, violet, lilas]]; return l.map(([m, c, F], i) => bar(x + 105 * i, m, c, F)).join('') + morceaux(l.map(([m, c], i) => [x + 105 * i + 42, 430 - (m.moyen + m.marge) * e - 14, `${m.moyen.toFixed(1)}%`, c]), { a: 'middle', s: 32 }); };
  A['22-soixante'] = titre('bigger map, the other one wins') + trois(60, a) + trois(445, b) + Lg(45, 430, 370, 430, gris, 5) + Lg(430, 430, 755, 430, gris, 5) + morceaux([[207, 475, '20 towns'], [592, 475, '60 towns']], { a: 'middle', s: 38 }) + T(45, 140, 'average excess length', { ...S, s: 32, c: gris }) + morceaux([[45, 530, 'restarted descent', vert], [370, 530, 'annealing', bleu], [560, 530, 'evolutionary', violet]], { s: 32 }) + T(400, 580, '5,000 loops for 20 towns; 10,000 for 60', { s: 30, c: gris });
}
{
  const f = suite(0, 7, 7, (k) => [(k >> 2) & 1, (k >> 1) & 1, k & 1]);
  const c = (x, y, [a, b, d]) => [a, b, d].map((v, i) => Bx(x + i * 48, y, 44, 44, v ? '#eef2f7' : menthe, i < 2 ? encre : clair, 6)).join('');
  A['23-repas'] = titre('two tries among three boxes') + f.map((q, k) => c(60 + (k % 4) * 178, 140 + (k >> 2) * 130, q)).join('') + [0, 1].map((h) => morceaux(f.flatMap((q, k) => (k >> 2 === h ? q.map((v, i) => [60 + (k % 4) * 178 + i * 48 + 22, 174 + h * 130, String(v), v ? gris : vert]) : [])), { a: 'middle', s: 34 }) + morceaux(f.flatMap((q, k) => (k >> 2 === h ? [[60 + (k % 4) * 178 + 70, 220 + h * 130, q[0] && q[1] ? 'missed' : 'found 0', q[0] && q[1] ? rouge : vert]] : [])), { a: 'middle', s: 30 })).join('') + T(400, 430, '8 possible cost tables, dark boxes opened', { s: 34 }) + T(400, 490, 'any strategy finds a 0 in 6 out of 8', { s: 38, c: vert }) + T(400, 550, 'if all 8 count the same', { s: 34, c: gris });
}
/** Front : villes servies en abscisse, kilomètres en ordonnée. */
const RF = repere(0, 21, 0, 430, { x: 100, y: 110, l: 630, h: 390 });
const axesF = RF.axes + morceaux([5, 10, 15, 20].map((v) => [RF.X(v), 536, String(v)]), { a: 'middle', s: 30, c: gris }) + morceaux([100, 200, 300, 400].map((v) => [88, RF.Y(v) + 10, String(v)]), { a: 'end', s: 28, c: gris }) + T(730, 578, 'towns served', { ...G, s: 32, c: gris }) + T(20, 98, 'kilometres', { ...S, s: 30, c: gris });
const pf = (k) => RF.p(k + 1, FRONT[k]);
A['24-dominance'] = titre('better on both counts') + axesF + Bx(RF.X(0), 110, RF.X(12) - RF.X(0), RF.Y(215) - 110, '#fdf1ea', 'none', 0) + Lg(RF.X(12), 110, RF.X(12), RF.Y(215), rouge, 4, '10 10') + Lg(RF.X(0), RF.Y(215), RF.X(12), RF.Y(215), rouge, 4, '10 10') + Pt(...RF.p(12, 215), vert, 16) + Pt(...RF.p(10, 260), rouge, 14) + Pt(...RF.p(15, 265), bleu, 14) + T(RF.X(12.3), RF.Y(170), 'P: 12 towns, 215 km', { ...S, s: 32, c: vert }).replace('text-anchor="start"', 'text-anchor="middle"') + T(RF.X(9.4), RF.Y(268), 'Q: 10, 260 km', { ...G, s: 30, c: rouge }) + T(RF.X(15.4), RF.Y(285), 'R: 15, 265 km', { ...S, s: 30, c: bleu }) + T(RF.X(6), RF.Y(352), 'P beats all this area', { s: 32, c: rouge });
A['25-front'] = titre('twenty plans, none beats another', 40) + axesF + FRONT.map((_, k) => Pt(...pf(k), vert, 12)).join('') + T(RF.X(2), RF.Y(320), 'dominated: longer', { ...S, s: 34, c: rouge }) + T(RF.X(11.5), RF.Y(70), 'below: impossible', { ...S, s: 34, c: gris }) + T(RF.X(9.6), RF.Y(172) - 24, '10 towns, 172 km', { ...G, s: 32 });
A['26-prix'] = titre('a price only finds the corners') + axesF + Ch([0, 17, 18, 19].map(pf), violet, 6) + FRONT.map((_, k) => ([0, 17, 18, 19].includes(k) ? Pt(...pf(k), violet, 16) : `<circle cx="${r(pf(k)[0])}" cy="${r(pf(k)[1])}" r="10" fill="#fff" stroke="${rouge}" stroke-width="5"/>`)).join('') + T(RF.X(1.5), RF.Y(330), '4 plans found', { ...S, s: 36, c: violet }) + T(RF.X(1.5), RF.Y(285), '16 never found', { ...S, s: 36, c: rouge }) + T(RF.X(13), RF.Y(90), '17.5 km per town', { ...S, s: 32, c: violet }) + Lg(RF.X(13.6), RF.Y(118), RF.X(12.6), RF.Y(200), violet, 3);
A['27-choix'] = titre('set a limit, read the answer') + axesF + [[200, 9, bleu], [260, 13, vert]].map(([l, k, c]) => Lg(RF.X(0), RF.Y(l), RF.X(k + 1), RF.Y(l), c, 5, '12 10') + Lg(RF.X(k + 1), RF.Y(l), RF.X(k + 1), RF.Y(0), c, 5, '12 10')).join('') + FRONT.map((_, k) => Pt(...pf(k), k === 9 ? bleu : k === 13 ? vert : gris, k === 9 || k === 13 ? 16 : 9)).join('') + T(RF.X(0.6), RF.Y(275), '260 km: 14 towns', { ...S, s: 34, c: vert }) + T(RF.X(0.6), RF.Y(213), '200 km: 10', { ...S, s: 34, c: bleu }) + T(RF.X(1), RF.Y(372), 'the limit is your choice', { ...S, s: 36 });
{
  const l = (y, a, b, c, F, t) => Bx(45, y, 710, 100, F, c) + morceaux([[70, y + 43, a, c, 34], [70, y + 82, b, encre, 30]]) + T(735, y + 63, t, { ...G, s: 38, c });
  A['28-reponse'] = titre('twenty towns: solved, without trying all', 38) + l(95, 'assumed speed', 'try all, 1 million per second', rouge, peche, '1,900 years') + l(210, 'proven', 'table of groups of towns', vert, menthe, '363 km') + l(325, 'proven again', 'higher and higher floors', vert, menthe, '363 km') + l(440, 'found, no proof', 'descent or annealing', bleu, ciel, 'a good loop') + T(400, 585, 'what matters is what you do not try', { s: 32, c: gris });
}
export default A;
