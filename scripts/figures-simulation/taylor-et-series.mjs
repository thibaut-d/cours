import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, cercle } from './outils.mjs';
import { polyLog, polySinus } from '../../src/lib/simulateurs/lecons/taylor-et-series.ts';

// Couleurs : la fonction en bleu, ce qui l’approche en vert, l’erreur en rouge, les bornes en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
/** Garde les points d’une courbe qui restent dans le cadre. */
const dans = (pts, h, b) => pts.filter(([, y]) => y >= h && y <= b);
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));

{
  const part = (cx, cy, R, u, e) => {
    const C = cercle(cx, cy, R);
    const [px, py] = C.p(u);
    return `<path d="M${cx} ${cy}L${r(cx + R)} ${cy}A${R} ${R} 0 0 0 ${r(px)} ${r(py)}Z" fill="${ciel}"/>` + Lg(cx, cy, cx + R, cy, gris, 4) + Lg(cx, cy, px, py, gris, 4) + C.arc(0, u, R, rouge, e) + Lg(px, py, px, cy, bleu, e);
  };
  A['01-petit-angle'] = T(400, 55, 'small angle: arc and height merge', { s: 40 }) + part(230, 325, 230, 1, 8) + T(475, 190, 'arc 1', { ...S, c: rouge, s: 40 }) + T(354, 368, 'height 0.841', { c: bleu, s: 38 }) +
    T(268, 313, '1 rad', { ...S, s: 28 }) + part(50, 520, 690, 0.1, 6) + T(730, 435, 'arc 0.1', { ...G, c: rouge, s: 38 }) + T(730, 565, 'height 0.0998', { ...G, c: bleu, s: 38 }) + T(300, 565, 'angle 0.1 rad', { s: 34 });
}
{
  const u = (n) => 1 - 0.5 ** n;
  let R = repere(0, 6.4, 0, 1.1, { x: 90, y: 110, l: 650, h: 380 });
  A['02-suite'] = T(400, 60, 'walk half of what is left', { s: 42 }) + R.axes + Lg(...R.p(0, 1), ...R.p(6.4, 1), gris, 5, '14 12') + T(78, R.Y(1) + 12, '1', { ...G, s: 40 }) + T(78, 502, '0', { ...G, s: 40 }) +
    [1, 2, 3, 4, 5, 6].map((n) => Lg(R.X(n), 490, ...R.p(n, u(n)), ciel, 14) + Pt(...R.p(n, u(n)), bleu, 14)).join('') + [1, 2, 3].map((n) => T(R.X(n) + 20, R.Y(u(n)) + 46, ['½', '¾', '⅞'][n - 1], { ...S, c: bleu, s: 48 })).join('') +
    T(R.X(1), 540, 'u₁') + T(R.X(2), 540, 'u₂') + T(R.X(3), 540, 'u₃') + T(R.X(6), 540, 'u₆');

  R = repere(3.4, 12.6, 0.925, 1.02, { x: 130, y: 110, l: 610, h: 380 });
  A['03-convergente'] = T(400, 60, 'from n = 7 on, always inside', { s: 42 }) + Bx(130, R.Y(1.01), 610, R.Y(0.99) - R.Y(1.01), menthe, 'none', 0) + R.axes + Lg(...R.p(3.4, 1), ...R.p(12.6, 1), gris, 5, '14 12') +
    [4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => Pt(...R.p(n, u(n)), n < 7 ? rouge : vert, 14)).join('') + [['1.01', 1.01], ['1', 1], ['0.99', 0.99]].map(([t, v]) => T(118, R.Y(v) + 11, t, { ...G, s: 32 })).join('') +
    [4, 7, 12].map((n) => T(R.X(n), 540, n === 4 ? 'n = 4' : `${n}`, { c: n === 7 ? vert : encre })).join('') + T(R.X(7.2), R.Y(0.965), 'gap below 0.01', { ...S, c: vert, s: 38 });
}
{
  const a = repere(0, 6.5, 0, 64, { x: 50, y: 150, l: 310, h: 330 }), b = repere(0, 8.5, -1.5, 1.5, { x: 440, y: 150, l: 310, h: 330 });
  A['04-divergente'] = T(400, 60, 'two ways to have no limit', { s: 42 }) + a.axes + [1, 2, 3, 4, 5, 6].map((n) => Pt(...a.p(n, 2 ** n), rouge, 13)).join('') + Lg(440, 150, 440, 480, gris, 4) + Lg(...b.p(0, 0), ...b.p(8.5, 0), gris, 4) +
    Ch([1, 2, 3, 4, 5, 6, 7, 8].map((n) => b.p(n, (-1) ** n)), clair, 5) + [1, 2, 3, 4, 5, 6, 7, 8].map((n) => Pt(...b.p(n, (-1) ** n), rouge, 13)).join('') + T(428, b.Y(1) + 11, '1', { ...G }) + T(428, b.Y(-1) + 11, '−1', { ...G }) +
    T(205, 545, '2ⁿ runs away', { c: rouge, s: 38 }) + T(595, 545, '(−1)ⁿ keeps jumping', { c: rouge, s: 34 });
}
{
  const Y = (v) => 490 - v * 175;
  A['05-serie'] = T(400, 60, 'add terms, watch the total', { s: 42 }) + Lg(60, 490, 740, 490, gris, 4) + [1, 2, 3, 4].map((n) => {
    const x = 90 + (n - 1) * 165;
    const total = 2 - 0.5 ** (n - 1);
    const avant = total - 0.5 ** (n - 1);
    return (avant ? Bx(x, Y(avant), 110, 490 - Y(avant), ciel, bleu, 0) : '') + Bx(x, Y(total), 110, Y(avant) - Y(total), menthe, vert, 0) + T(x + 55, 540, ['1', '1.5', '1.75', '1.875'][n - 1], { c: bleu, s: 40 });
  }).join('') + Lg(60, Y(2), 740, Y(2), gris, 5, '14 12') + T(70, Y(2) - 16, '2', { ...S, s: 44 }) + T(145, Y(0.5) + 12, '1', { c: vert, s: 40 }) + T(310, Y(1.25) + 12, '+ ½', { c: vert, s: 40 }) + T(475, Y(1.625) + 11, '+ ¼', { c: vert, s: 32 });
}
{
  const bande = (x, y, k0) => [0, 1, 2, 3, 4, 5, 6].filter((k) => k >= k0).map((k) => {
    const w = 340 / 2 ** k, x0 = 60 + 340 * (2 - 2 / 2 ** k);
    return Bx(x0, y, w, 100, [ciel, menthe, lilas, peche][k % 4], bleu, 0) + (k < 3 ? T(x0 + w / 2, y + 64, ['1', '½', '¼'][k], { s: 40 }) : '');
  }).join('');
  A['06-geometrique'] = T(400, 60, 'shift by one term, then subtract', { s: 40 }) + T(60, 135, 'S', { ...S, c: bleu, s: 40 }) + bande(60, 150, 0) + T(400, 325, '½ · S', { ...S, c: bleu, s: 40 }) + bande(60, 340, 1) +
    Lg(60, 480, 400, 480, rouge, 8) + Lg(60, 466, 60, 494, rouge, 8) + Lg(400, 466, 400, 494, rouge, 8) + T(230, 450, 'S − ½ · S = 1', { c: rouge, s: 38 }) + T(400, 560, 'so S = 2', { c: rouge, s: 46 });
}
{
  const X = (q) => 400 + q * 170;
  const mini = (x, q, m, M, c) => {
    const R = repere(0, 6, m, M, { x, y: 330, l: 190, h: 170 });
    let s = 0;
    const pts = [0, 1, 2, 3, 4, 5, 6].map((k) => R.p(k, (s += q ** k)));
    return Lg(x, 500, x + 190, 500, gris, 4) + Lg(x, 330, x, 500, gris, 4) + Ch(pts, clair, 4) + pts.map((p) => Pt(...p, c, 9)).join('');
  };
  A['07-condition'] = T(400, 60, 'a sum exists only between −1 and 1', { s: 38 }) + Fl(40, 180, 765, 180, encre, 5) + Lg(X(-1), 180, X(1), 180, vert, 16) + [-1, 1].map((q) => `<circle cx="${X(q)}" cy="180" r="15" fill="#fff" stroke="${rouge}" stroke-width="6"/>`).join('') + [-2, 0, 2].map((q) => Lg(X(q), 165, X(q), 195, encre, 5)).join('') +
    [-1, 0, 1, 2].map((q) => T(X(q), 245, `${q}`.replace('-', '−'), { s: 38 })).join('') + T(20, 245, 'q = −2', { ...S, s: 38 }) + mini(50, -1, -0.2, 1.6, rouge) + mini(305, 0.5, 0, 2.2, vert) + mini(560, 2, 0, 127, rouge) +
    T(145, 550, 'q = −1', { c: rouge, s: 38 }) + T(400, 550, 'q = 0.5', { c: vert, s: 38 }) + T(655, 550, 'q = 2', { c: rouge, s: 38 });
}
{
  const R = repereLog(1, 1e5, 0, 13, { ly: false, z: { x: 90, y: 110, l: 640, h: 380 } });
  let s = 0;
  const H = {};
  for (let n = 1; n <= 1e5; n++) { s += 1 / n; H[n] = s; }
  const ns = suite(0, 5, 100, (u) => Math.max(1, Math.round(10 ** u)));
  A['08-harmonique'] = T(400, 60, '1 + ½ + ⅓ + ¼ + … never stops growing', { s: 36 }) + R.grille + R.axes + Ch(ns.map((n) => R.p(n, H[n])), bleu, 8) + [[11, 3], [83, 5], [12367, 10]].map(([n, v]) => Pt(...R.p(n, H[n]), rouge, 14) + halo(T(R.X(n) - 18, R.Y(v) - 20, `${v}`, { ...G, c: rouge, s: 42 }))).join('') +
    T(R.X(11), 540, '11', { c: rouge, s: 32 }) + T(R.X(83), 540, '83', { c: rouge, s: 32 }) + T(R.X(12367), 540, '12,367', { c: rouge, s: 32 }) + T(400, 582, 'number of terms (log scale)', { c: gris, s: 30 }) + T(110, 160, 'total', { ...S, c: bleu, s: 38 });
}
{
  const ligne = (y, n0, n1, f, t) => {
    const L = 560, k = n1 - n0 + 1, s = Array.from({ length: k }, (_, i) => 1 / (n0 + i));
    let x = 60;
    return s.map((v, i) => { const w = v * L * 1; const b = Bx(x, y, w, 74, f, bleu, 0) + (t[i] ? T(x + w / 2 - (t[i] === '¼' ? 24 : 0), y + 50, t[i], { s: 34 }) : ''); x += w; return b; }).join('');
  };
  A['09-paquets'] = T(400, 60, 'every packet is worth ½ or more', { s: 42 }) + ligne(110, 2, 2, ciel, ['½']) + ligne(215, 3, 4, menthe, ['⅓', '¼']) + ligne(320, 5, 8, lilas, []) + ligne(425, 9, 16, peche, []) + Lg(340, 95, 340, 515, rouge, 5, '14 12') + T(340, 560, '½', { c: rouge, s: 46 }) +
    ['1 term', '2 terms', '4 terms', '8 terms'].map((t, i) => T(500, 160 + i * 105, t, { ...S, s: 38 })).join('');
}
{
  const f = Math.exp;
  const dessin = (g, nom, titre, ecart, t2) => {
    const R = repere(-1.5, 1.5, -0.5, 4.5, { x: 70, y: 100, l: 480, h: 440 });
    const y = (v) => R.p(v[0], v[1]);
    const x0 = 1;
    return T(400, 58, titre, { s: 40 }) + Lg(70, R.Y(0), 550, R.Y(0), gris, 4) + Lg(R.X(0), 100, R.X(0), 540, clair, 4) + Ch(suite(-1.5, 1.5, 60, (x) => y([x, f(x)])), bleu, 9) + Ch(suite(-1.5, 1.5, 60, (x) => y([x, g(x)])), vert, 7, '18 14') +
      Lg(R.X(x0), R.Y(g(x0)), R.X(x0), R.Y(f(x0)), rouge, 8) + Pt(...R.p(0, 1), encre, 13) + T(R.X(0), R.Y(0) + 44, '0') + T(R.X(1), R.Y(0) + 44, '1') + T(575, 130, 'eʰ', { ...S, c: bleu, s: 52 }) + T(575, t2, nom, { ...S, c: vert, s: 38 }) + T(575, 470, 'gap at h = 1:', { ...S, c: rouge, s: 32 }) + T(575, 515, ecart, { ...S, c: rouge, s: 44 });
  };
  A['10-affine'] = dessin((h) => 1 + h, '1 + h', 'follow the tangent', '0.72', 270);
  A['11-courbure'] = dessin((h) => 1 + h + h * h / 2, '1 + h + h²/2', 'add the curvature', '0.22', 200);
}
A['12-factorielle'] = T(400, 60, 'differentiate h³ three times', { s: 42 }) + [['h³', ciel, bleu], ['3h²', ciel, bleu], ['3 × 2 · h', ciel, bleu], ['3 × 2 × 1 = 6', peche, rouge]].map(([t, f, c], i) => {
  const y = 100 + i * 112;
  return boite(90, y, 330, 78, t, c, f, 42) + (i < 3 ? Fl(255, y + 80, 255, y + 110, gris, 6) : '');
}).join('') + T(460, 215, 'a power falls', { ...S, s: 38 }) + T(460, 262, 'at each step', { ...S, s: 38 }) + T(460, 488, '= 3! so divide by 3!', { ...S, c: rouge, s: 34 }) + T(400, 570, 'h³/3! has third derivative 1', { c: vert, s: 38 });
{
  const l = [['value at 4', '2'], ['+ slope · h', '+ 0.025'], ['+ curvature · h²/2!', '− 0.00015625']];
  A['13-polynome'] = T(400, 60, '√4.1 from what we know at 4', { s: 42 }) + l.map(([a, c], i) => boite(40, 105 + i * 105, 390, 80, a, bleu, ciel, 38) + T(760, 158 + i * 105, c, { ...G, c: vert, s: 38 })).join('') + Lg(40, 425, 760, 425, gris, 5) +
    T(760, 480, 'polynomial: 2.02484375', { ...G, c: vert, s: 42 }) + T(760, 550, 'true √4.1: 2.02484567', { ...G, c: bleu, s: 42 });
}
{
  const l = [['x', '0.1', '', 1], ['x − x³/3!', '0.099833', '33333', 1], ['x − x³/3! + x⁵/5!', '0.0998334166', '7', 1], ['sin 0.1', '0.099833416', '65', 0]];
  const mono = 'Consolas, Menlo, monospace';
  A['14-sinus'] = T(400, 60, 'three terms, ten correct decimals', { s: 40 }) + l.map(([a, b, c, k], i) => {
    const y = 160 + i * 118;
    return (i === 3 ? Lg(40, y - 62, 760, y - 62, gris, 5) : '') + T(40, y, a, { ...S, c: k ? vert : bleu, s: 38 }) +
      `<text x="425" y="${y}" font-family="${mono}" font-size="44" font-weight="700" fill="${k ? vert : bleu}">${b === '0.1' ? `<tspan fill="${rouge}">0.1</tspan>` : b}<tspan fill="${k ? rouge : bleu}">${c}</tspan></text>`;
  }).join('') + T(425, 575, 'red: wrong digits', { ...S, c: rouge, s: 30 });
}
A['15-usuels'] = [['eʰ', '1 + h + h²/2! + h³/3! + …', ciel, bleu], ['sin h', 'h − h³/3! + h⁵/5! − …', menthe, vert], ['cos h', '1 − h²/2! + h⁴/4! − …', menthe, vert], ['ln(1 + h)', 'h − h²/2 + h³/3 − …', lilas, violet], ['1/(1 − h)', '1 + h + h² + h³ + …', peche, rouge]].map(([a, b, f, c], i) => boite(25, 25 + i * 113, 220, 95, a, c, f, 42) + T(275, 87 + i * 113, b, { ...S, s: 40 })).join('');
{
  const R = repere(0, 7, -2.2, 2.2, { x: 60, y: 110, l: 690, h: 410 });
  const poly = (n, c, d) => { const p = dans(suite(0, 7, 280, (x) => R.p(x, polySinus(n, x))), 105, 525); return Ch(p, c, 7, d); };
  A['16-local'] = T(400, 60, 'good near 0, lost far away', { s: 42 }) + Lg(60, R.Y(0), 750, R.Y(0), gris, 4) + Lg(60, 110, 60, 520, gris, 4) + Ch(suite(0, 7, 120, (x) => R.p(x, Math.sin(x))), bleu, 10) + poly(1, violet, '18 14') + poly(5, vert, '18 14') + poly(9, rouge, '18 14') +
    T(R.X(1.55), R.Y(2.0), 'degree 1', { ...G, c: violet, s: 34 }) + T(R.X(3.75), R.Y(1.75), 'degree 5', { ...G, c: vert, s: 34 }).replace('x="429.6"', 'x="425"') + T(R.X(5.6), R.Y(1.75), 'degree 9', { ...S, c: rouge, s: 32 }) + T(R.X(6.45), R.Y(-0.75), 'sin x', { ...S, c: bleu, s: 38 }) + T(40, R.Y(0) + 12, '0', {}) + T(R.X(6), 575, '6 rad') + Lg(R.X(6), R.Y(0) - 10, R.X(6), R.Y(0) + 10, gris, 4);
}
{
  const R = repere(1.2, 2.4, 0.2, 1.15, { x: 70, y: 100, l: 480, h: 430 });
  const [e, p] = [Math.sin(2), polySinus(3, 2)];
  A['17-reste'] = T(400, 58, 'remainder = function − polynomial', { s: 40 }) + R.axes + Ch(suite(1.2, 2.4, 60, (x) => R.p(x, Math.sin(x))), bleu, 9) + Ch(dans(suite(1.2, 2.4, 60, (x) => R.p(x, polySinus(3, x))), 0, 526), vert, 8, '18 14') + Lg(R.X(2), R.Y(p) - 14, R.X(2), R.Y(e) + 14, rouge, 9) + Pt(...R.p(2, e), bleu, 14) + Pt(...R.p(2, p), vert, 14) +
    T(565, R.Y(e) - 6, 'sin 2 = 0.9093', { ...S, c: bleu, s: 34 }) + T(565, R.Y(p) + 30, '0.6667', { ...S, c: vert, s: 40 }).replace(`y="${r(R.Y(p) + 30)}"`, `y="${r(R.Y(p) + 12)}"`) + T(565, R.Y((e + p) / 2) + 12, 'R = 0.2426', { ...S, c: rouge, s: 42 }) + T(R.X(2), 575, '2 rad') + T(R.X(1.3), R.Y(0.45), 'degree 3', { ...S, c: vert, s: 36 });
}
{
  const X = (v) => 90 + v * 620;
  const c = Math.log(2 * (Math.E - 2));
  A['18-lagrange'] = T(400, 58, 'the next term, read at a point c', { s: 42 }) + boite(60, 100, 680, 90, 'e = 1 + 1 + eᶜ/2!', bleu, ciel, 48) + T(400, 245, 'remainder: e − 2 = 0.718', { c: rouge, s: 38 }) +
    Lg(X(0), 400, X(1), 400, encre, 7) + Pt(X(0), 400, encre, 14) + Pt(X(1), 400, encre, 14) + Pt(X(c), 400, rouge, 17) + T(X(0), 455, '0', { s: 42 }) + T(X(1), 455, '1', { s: 42 }) + T(X(c), 360, 'c = 0.362', { c: rouge, s: 42 }) + T(X(0), 360, 'start a', { s: 32 }) + T(X(1) + 40, 360, 'target', { ...G, s: 32 }) + T(400, 550, 'c exists, but we do not know it in general', { s: 34 });
}
{
  const R = repere(0, 3, 0, 2.1, { x: 90, y: 110, l: 470, h: 380 });
  const err = (x) => Math.abs(polySinus(3, x) - Math.sin(x)), b = (x) => x ** 5 / 120;
  A['19-borne'] = T(400, 60, 'the bound is a ceiling, not the error', { s: 40 }) + `<path d="M${suite(0, 3, 60, (x) => R.p(x, b(x)).map(r).join(' ')).join('L')}L${r(R.X(3))} 490Z" fill="${lilas}"/>` + R.axes + Ch(suite(0, 3, 60, (x) => R.p(x, b(x))), violet, 8) + Ch(suite(0, 3, 60, (x) => R.p(x, err(x))), rouge, 8) + Pt(...R.p(3, b(3)), violet, 13) + Pt(...R.p(3, err(3)), rouge, 13) +
    T(585, R.Y(b(3)) + 6, 'bound 2.03', { ...S, c: violet, s: 38 }) + T(585, R.Y(err(3)) + 22, 'error 1.64', { ...S, c: rouge, s: 38 }) + T(330, 230, 'sin x, degree 3', { ...G, s: 34 }).replace('x="330"', 'x="380"') + T(R.X(3), 540, '3 rad') + T(90, 540, '0');
}
{
  const R = repereLog(1, 10, 1e-10, 1, { lx: false, z: { x: 120, y: 100, l: 610, h: 400 } });
  const X = (n) => 120 + (610 * n) / 10, b = (n) => (Math.PI / 4) ** (n + 2) / fact(n + 2);
  const g = [0, -2, -4, -6, -8, -10].map((e) => Lg(120, R.Y(10 ** e), 730, R.Y(10 ** e), clair, 3)).join('');
  A['20-degre'] = T(400, 58, 'raise the degree until the bound fits', { s: 40 }) + g + R.axes + Ch([1, 3, 5, 7, 9].map((n) => [X(n), R.Y(b(n))]), violet, 5) + [1, 3, 5, 7, 9].map((n) => Pt(X(n), R.Y(b(n)), n === 9 ? vert : violet, 15)).join('') + Lg(120, R.Y(1e-8), 730, R.Y(1e-8), rouge, 6, '16 12') +
    halo(T(135, R.Y(1e-8) - 16, 'wanted: 10⁻⁸', { ...S, c: rouge, s: 38 })) + T(108, 111, '1', { ...G }) + T(108, R.Y(1e-4) + 11, '10⁻⁴', { ...G }) + T(X(1), 545, '1') + T(X(5), 545, '5') + T(X(9), 545, '9', { c: vert, s: 42 }) + halo(T(X(4), R.Y(4e-2), 'bound for sin x', { ...S, c: violet, s: 38 })) + T(400, 590, 'degree', { c: gris, s: 30 });
}
{
  const t = Array.from({ length: 11 }, (_, i) => 2 * i + 1).map((k) => [k, 6 ** k / fact(k)]);
  const Y = (v) => 480 - v * 5.2;
  A['21-serie-entiere'] = T(400, 58, 'the factorial wins in the end', { s: 42 }) + Lg(50, 480, 750, 480, gris, 4) + t.map(([, v], i) => Bx(62 + i * 62, Y(v), 48, 480 - Y(v), v > 30 ? peche : ciel, v > 30 ? rouge : bleu, 0)).join('') + [[1, '6'], [5, '65'], [11, '9']].map(([k, s]) => T(86 + ((k - 1) / 2) * 62, Y(6 ** k / fact(k)) - 14, s, { s: 38, c: k === 5 ? rouge : bleu })).join('') +
    [1, 5, 11, 21].map((k) => T(86 + ((k - 1) / 2) * 62, 528, `${k}`, { s: 34 })).join('') + T(750, 190, 'size of 6ᵏ/k!', { ...G, s: 40 }) + T(400, 578, 'k', { c: gris, s: 36 });
}
{
  const R = repere(-1.3, 2.1, -2.6, 2.2, { x: 50, y: 110, l: 700, h: 400 });
  const poly = (n, c) => Ch(dans(suite(-1.02, 2.1, 400, (x) => R.p(x, polyLog(n, x))), 105, 515), c, 6, '18 13');
  A['22-rayon'] = T(400, 58, 'inside the radius, then outside', { s: 42 }) + Bx(R.X(-1), 110, R.X(1) - R.X(-1), 400, menthe, 'none', 0) + Lg(50, R.Y(0), 750, R.Y(0), gris, 4) + poly(5, violet) + poly(20, rouge) + Ch(dans(suite(-0.97, 2.1, 200, (x) => R.p(x, Math.log(1 + x))), 105, 515), bleu, 9) +
    [-1, 0, 1].map((v) => T(R.X(v), 555, `${v}`.replace('-', '−'), { s: 40 })).join('') + T(R.X(0), 175, 'converges', { c: vert, s: 40 }) + T(R.X(1.36), 475, 'diverges', { ...S, c: rouge, s: 36 }) + T(R.X(1.7), R.Y(0.16), 'ln(1 + x)', { c: bleu, s: 32 }) + T(R.X(1.66), 145, 'degree 5', { ...S, c: violet, s: 1 * 30 }) + T(R.X(1.36), R.Y(-1.0), 'degree 20', { ...S, c: rouge, s: 32 });
}
{
  const R = repereLog(0.01, 1, 1e-7, 1, { z: { x: 120, y: 100, l: 290, h: 400 } });
  const e = (h) => h - Math.sin(h);
  A['23-ordre'] = T(400, 58, 'error of sin h ≈ h, on log-log', { s: 40 }) + R.grille + R.axes + Ch([0.01, 0.05, 0.1, 0.2, 0.4, 1].map((h) => R.p(h, e(h))), rouge, 7) + [0.4, 0.2, 0.1, 0.05].map((h) => Pt(...R.p(h, e(h)), rouge, 12)).join('') + T(108, 111, '1', { ...G }) + T(108, R.Y(1e-3) + 11, '10⁻³', { ...G }) + T(108, R.Y(1e-6) + 11, '10⁻⁶', { ...G }) +
    T(126, 545, '0.01') + T(R.X(0.1), 545, '0.1') + T(R.X(1), 545, '1') + T(450, 220, 'h ÷ 2,', { ...S, s: 46 }) + T(450, 280, 'error ÷ 8', { ...S, c: rouge, s: 46 }) + T(450, 400, 'slope 3: order 3', { ...S, c: violet, s: 40 });
}
{
  const R = repere(0, 2.4, 0, 6, { x: 60, y: 110, l: 520, h: 380 });
  const e = (h) => Math.exp(h) - 1 - h;
  A['24-notation-o'] = T(400, 58, 'under K · h², but only near 0', { s: 42 }) + Bx(60, 110, R.X(1) - 60, 380, menthe, 'none', 0) + R.axes + Ch(suite(0, 2.4, 60, (h) => R.p(h, h * h)), violet, 8) + Ch(dans(suite(0, 2.4, 200, (h) => R.p(h, e(h))), 108, 495), rouge, 8) +
    `<circle cx="${r(R.X(1.793))}" cy="${r(R.Y(1.793 ** 2))}" r="24" fill="none" stroke="${encre}" stroke-width="5"/>` + T(R.X(0.5), 165, 'safe zone', { c: vert, s: 36 }) + T(R.X(1), 540, 'δ = 1', { c: vert, s: 38 }) + T(60, 540, '0') + T(R.X(2.4) + 10, R.Y(5.76) + 60, 'K · h², K = 1', { ...S, c: violet, s: 32 }) + T(R.X(1.5), 165, 'eʰ − 1 − h', { c: rouge, s: 34 }) + T(R.X(1.793) + 36, R.Y(3.2) + 44, 'they cross', { ...S, s: 34 });
}
{
  const c = 36;
  A['25-calculer'] = T(400, 58, 'h = 0.1: each power is ten times smaller', { s: 36 }) + Bx(60, 110, 360, 360, ciel, bleu, 0) + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => Lg(60 + i * c, 110, 60 + i * c, 470, '#c3d5f2', 2) + Lg(60, 110 + i * c, 420, 110 + i * c, '#c3d5f2', 2)).join('') + Bx(480, 110, c, 360, menthe, vert, 0) + Bx(590, 434, c, c, lilas, violet, 0) + Bx(690, 434, c / 10 + 2, c, rouge, 'none', 0) +
    T(240, 530, '1', { c: bleu, s: 48 }) + T(498, 530, 'h', { c: vert, s: 48 }) + T(608, 530, 'h²', { c: violet, s: 48 }) + T(700, 530, 'h³', { c: rouge, s: 48 }) + T(650, 330, 'the biggest', { s: 32 }) + T(650, 370, 'one rules', { s: 32 });
}
{
  const R = repereLog(1e-4, 1, 1e-6, 100, { z: { x: 120, y: 100, l: 430, h: 400 } });
  A['26-constante'] = T(400, 58, 'the higher order wins, but only below 0.01', { s: 34 }) + Bx(120, 100, R.X(0.01) - 120, 400, menthe, 'none', 0) + R.grille + R.axes + Ch([R.p(1e-4, 1e-4), R.p(1, 1)], bleu, 8) + Ch([R.p(1e-4, 1e-6), R.p(1, 100)], rouge, 8) + Pt(...R.p(0.01, 0.01), encre, 14) +
    T(570, R.Y(100) + 24, '100 · h²', { ...S, c: rouge, s: 42 }) + T(570, R.Y(1) + 14, 'h', { ...S, c: bleu, s: 46 }) + T(108, 111, '100', { ...G }) + T(108, R.Y(1) + 11, '1', { ...G }) + T(108, R.Y(0.01) + 11, '0.01', { ...G }) + T(R.X(0.01), 545, 'h = 0.01', { s: 36 }) + T(R.X(1), 545, '1');
}
{
  const a = repere(0, 1, 0, 1, { x: 60, y: 160, l: 290, h: 300 }), b = repere(0, 10, 0, 100, { x: 450, y: 160, l: 290, h: 300 });
  A['27-deux-sens'] = T(200, 60, 'error: h → 0', { c: rouge, s: 40 }) + T(600, 60, 'cost: n → ∞', { c: violet, s: 40 }) + a.axes + b.axes + Ch([a.p(0, 0), a.p(1, 1)], bleu, 7) + Ch(suite(0, 1, 40, (h) => a.p(h, h * h)), vert, 7) + Ch([b.p(0, 0), b.p(10, 10)], bleu, 7) + Ch(suite(0, 10, 40, (n) => b.p(n, n * n)), rouge, 7) +
    Fl(330, 490, 90, 490, encre, 5) + Fl(470, 490, 730, 490, encre, 5) + T(a.X(0.42), a.Y(0.62), 'h', { c: bleu, s: 44 }) + T(a.X(0.88), a.Y(0.32), 'h²', { c: vert, s: 44 }) + T(b.X(8.8), b.Y(17), 'n', { c: bleu, s: 44 }) + T(b.X(6), b.Y(62), 'n²', { c: rouge, s: 44 }) + T(205, 560, 'h² is better', { c: vert, s: 38 }) + T(595, 560, 'n² is worse', { c: rouge, s: 38 });
}
export default A;
