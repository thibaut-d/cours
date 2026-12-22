import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';

// Couleurs : culture en bleu, cuve en vert, pièce en rouge, lois puissance en violet.
const A = {};
const lg = Math.log10;
/** Culture, en millions de bactéries, à l’heure h : 0,001 au départ, doublée toutes les 20 min. */
const N = (h) => 0.001 * 2 ** (3 * h);
/** Écart (°C) entre la pièce sans chauffage et le dehors. */
const D = (h) => 15 * Math.exp(-h / 10);
const G = { a: 'end' }, S = { a: 'start' };
const horiz = (R, x0, x1, y, c = clair, e = 3) => Lg(R.X(x0), R.Y(y), R.X(x1), R.Y(y), c, e);
const verti = (R, x, y0, y1, c = clair, e = 3) => Lg(R.X(x), R.Y(y0), R.X(x), R.Y(y1), c, e);
const tirets = '4 14';
/** Texte posé sur un fond blanc, pour ne pas être barré par la grille. */
const TB = (x, y, t, o) => Bx(x - 6, y - o.s, t.length * o.s * 0.57 + 6, o.s * 1.25, '#fff', 'none', 0) + T(x, y, t, { ...S, ...o });

A['01-fonction'] = T(400, 62, 'one input, one output', { s: 42 }) + Bx(270, 120, 260, 420, ciel, bleu) + T(400, 335, 'N', { c: bleu, s: 110 }) +
  [0, 1, 2].map((h, i) => {
    const y = 180 + i * 150;
    return T(120, y + 12, `${h} h`, { s: 44 }) + Fl(180, y, 262, y, gris) + Fl(538, y, 600, y, gris) + T(612, y + 12, N(h).toFixed(3), { ...S, c: bleu, s: 44 });
  }).join('') + T(690, 585, 'million cells', { s: 28, c: gris });
{
  let R = repere(0, 2, 0, 0.07, { x: 150, y: 110, l: 590, h: 380 });
  A['02-courbe'] = R.axes + Ch(suite(0, 2, 60, (h) => R.p(h, N(h))), bleu, 8) + Ch([R.p(5 / 3, 0), R.p(5 / 3, 0.032), R.p(0, 0.032)], rouge, 5, '12 12') + Pt(...R.p(5 / 3, 0.032), rouge, 14) +
    T(R.X(5 / 3), 540, '1 h 40', { c: rouge, s: 38 }) + T(136, R.Y(0.032) + 12, '0.032', { ...G, c: rouge, s: 38 }) + T(150, 540, '0 h') + T(R.X(2) + 5, 540, '2 h') +
    T(R.X(1.72), R.Y(0.056), 'curve of N', { ...G, c: bleu, s: 38 }) + T(400, 60, 'start from the time, read N', { s: 40 });

  R = repere(6.5, 11.4, 0, 3000000, { x: 60, y: 110, l: 680, h: 380 });
  const fin = Math.log2(3e9) / 3;
  A['03-domaine'] = Bx(60, 110, R.X(10) - 60, 380, menthe, 'none', 0) + Bx(R.X(10), 110, 740 - R.X(10), 380, peche, 'none', 0) + Lg(60, 490, 740, 490, gris, 4) +
    Ch(suite(6.5, 10, 80, (h) => R.p(h, N(h))), bleu, 8) + Ch(suite(10, fin, 30, (h) => R.p(h, N(h))), gris, 6, tirets) + Pt(...R.p(10, N(10)), bleu, 14) +
    T((60 + R.X(10)) / 2 - 30, 175, 'the rule holds', { c: vert, s: 40 }) + T((R.X(10) + 740) / 2 + 24, 420, 'food', { c: rouge, s: 34 }) + T((R.X(10) + 740) / 2 + 24, 462, 'runs out', { c: rouge, s: 34 }) +
    T(R.X(10), 545, '10 h', { s: 40 }) + T(R.X(7), 545, '7 h', { s: 40 }) + T(400, 65, 'do not use a rule everywhere', { s: 40 });

  R = repere(0, 10, 0, 1100000, { x: 190, y: 120, l: 550, h: 370 });
  A['04-echelle-lineaire'] = [500000, 1000000].map((v) => horiz(R, 0, 10, v)).join('') + R.axes + Ch(suite(0, 10, 200, (h) => R.p(h, N(h))), bleu, 8) +
    T(178, R.Y(1e6) + 12, '1,000,000', { ...G, s: 32 }) + T(178, R.Y(5e5) + 12, '500,000', { ...G, s: 32 }) + T(178, R.Y(0) + 6, '0', { ...G, s: 32 }) +
    T(190, 540, '0 h') + T(R.X(7), 540, '7 h') + T(R.X(10) - 5, 540, '10 h') + Lg(R.X(7), 490, R.X(7), 505, gris, 4) +
    T(R.X(4), 380, 'looks like zero', { c: rouge, s: 40 }) + Fl(R.X(4), 398, R.X(4), 474, rouge) + T(400, 62, 'millions of cells', { c: bleu, s: 40 });

  R = repere(0, 17, 0, 11, { x: 110, y: 100, l: 630, h: 390 });
  const cuve = R.axes + Lg(...R.p(0, 2), ...R.p(16, 10), vert, 8);
  A['05-fonction-affine'] = cuve + Pt(...R.p(0, 2), vert, 14) + Pt(...R.p(16, 10), vert, 14) + T(88, R.Y(2) + 12, '2 L', { ...G, c: vert, s: 40 }) + T(R.X(15.2), R.Y(10) + 4, '10 L', { ...G, c: vert, s: 40 }) +
    T(R.X(9.6), R.Y(4.6), 'V = 2 + 0.5 · t', { ...S, a: 'start', s: 38 }) + T(110, 540, '0 min') + T(R.X(16), 540, '16 min') + T(400, 60, 'the same amount every minute', { s: 40 });
  A['06-pente'] = cuve + Fl(...R.p(4, 4), ...R.p(12, 4), encre, 7) + Fl(...R.p(12, 4), ...R.p(12, 8), rouge, 7) + Pt(...R.p(4, 4), vert, 14) + Pt(...R.p(12, 8), vert, 14) +
    T(R.X(8), R.Y(4) + 48, '+ 8 min', { s: 40 }) + T(R.X(12) + 18, R.Y(6) + 14, '+ 4 L', { ...S, c: rouge, s: 40 }) + T(R.X(0.6), R.Y(9.6), 'slope = 4 / 8', { ...S, c: vert, s: 42 }) +
    T(R.X(0.6), R.Y(8.2), '= 0.5 L/min', { ...S, c: vert, s: 42 }) + T(R.X(4), 540, '4 min') + T(R.X(12), 540, '12 min');

  R = repere(0, 3.4, 0, 36, { x: 90, y: 100, l: 650, h: 390 });
  const y = (t) => 16.0697 * t - 4.905 * t * t;
  A['07-polynome'] = R.axes + Lg(...R.p(0, 0), ...R.p(2.15, 16.0697 * 2.15), gris, 6, '14 12') + Ch(suite(0, 3.276, 60, (t) => R.p(t, y(t))), bleu, 8) +
    Fl(R.X(1.638), R.Y(16.0697 * 1.638), R.X(1.638), R.Y(y(1.638)) - 10, rouge) + T(R.X(1.2) - 22, R.Y(22.5), '16.07 · t', { ...G, c: gris, s: 38 }) +
    T(R.X(1.72), R.Y(18.6), '− 4.905 · t²', { ...S, c: rouge, s: 40 }) + T(R.X(1.638), R.Y(5), 'height of the ball', { c: bleu, s: 38 }) + T(90, 540, '0 s') + T(R.X(3.276), 540, '3.28 s') +
    T(400, 60, 'a line, minus a square', { s: 40 });
}
{
  const cube = (x, y, k, c, f) => {
    const d = k * 0.35;
    return `<path d="M${r(x)} ${r(y - k)}l${r(d)} ${r(-d)}h${k}v${k}l${r(-d)} ${r(d)}z" fill="${f}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>` + Bx(x, y - k, k, k, '#fff', c, 0) + Lg(x + k, y - k, x + k + d, y - k - d, c, 4);
  };
  A['08-loi-puissance'] = T(400, 110, 'double the side', { s: 42 }) +
    Lg(50, 330, 110, 330, violet, 10) + Lg(50, 400, 170, 400, violet, 10) + T(115, 480, 'length', { s: 38 }) + T(115, 540, '× 2', { c: violet, s: 52 }) +
    Bx(260, 340, 60, 60, lilas, violet, 0) + Bx(350, 280, 120, 120, lilas, violet, 0) + Lg(410, 280, 410, 400, violet, 3, '8 8') + Lg(350, 340, 470, 340, violet, 3, '8 8') + T(370, 480, 'area', { s: 38 }) + T(370, 540, '× 4', { c: violet, s: 52 }) +
    cube(530, 400, 60, violet, lilas) + cube(620, 400, 120, violet, lilas) + Lg(680, 280, 680, 400, violet, 3, '8 8') + Lg(620, 340, 740, 340, violet, 3, '8 8') + T(650, 480, 'volume', { s: 38 }) + T(650, 540, '× 8', { c: violet, s: 52 });
}
{
  const barres = (x, vals, c, f) => vals.map((v, i) => Bx(x + i * 54, 490 - v * 11, 42, v * 11, f, c, 2)).join('');
  const add = [1, 3, 5, 7, 9, 11], mul = [1, 2, 4, 8, 16, 32];
  A['09-meme-facteur'] = Lg(40, 490, 380, 490, gris, 4) + Lg(420, 490, 760, 490, gris, 4) + barres(50, add, vert, menthe) + barres(430, mul, bleu, ciel) +
    T(205, 545, '+ 2 each time', { c: vert, s: 38 }) + T(590, 545, '× 2 each time', { c: bleu, s: 38 }) + T(50 + 5 * 54 + 21, 490 - 121 - 14, '11', { c: vert, s: 38 }) + T(71, 465, '1', { c: vert, s: 38 }) +
    T(430 + 5 * 54 + 21, 490 - 352 - 14, '32', { c: bleu, s: 38 }) + T(451, 465, '1', { c: bleu, s: 38 }) + T(300, 60, 'five moves from 1', { s: 42 });

  let R = repere(0, 42, 0, 4.3, { x: 110, y: 110, l: 620, h: 380 });
  const q = [[0, 1, '1'], [10, Math.SQRT2, '1.41'], [20, 2, '2'], [40, 4, '4']];
  A['10-fonction-exponentielle'] = R.axes + Ch(suite(0, 42, 60, (t) => R.p(t, 2 ** (t / 20))), bleu, 8) + q.map(([t, v, n]) => Lg(R.X(t), R.Y(v), R.X(t), R.Y(0), clair, 4) + Pt(...R.p(t, v), bleu, 14) + T(R.X(t) + (t ? -20 : 26), R.Y(v) + (t ? -22 : 56), n, { ...(t ? G : S), c: bleu, s: 40 })).join('') +
    q.map(([t]) => T(R.X(t), 540, `${t}${t === 40 ? ' min' : ''}`)).join('') + T(R.X(30), R.Y(0.45), 'times the start', { c: bleu, s: 34 }) + T(400, 60, 'any time works, not only 20 min', { s: 40 });

  R = repere(0, 12, 0, 4200, { x: 70, y: 110, l: 660, h: 390 });
  A['11-exponentielle-gagne'] = R.axes + Ch(suite(0, 12, 80, (x) => R.p(x, x ** 3)), violet, 8) + Ch(suite(0, 12, 80, (x) => R.p(x, 2 ** x)), bleu, 8) + Pt(...R.p(9.9395, 9.9395 ** 3), encre, 13) + Lg(R.X(9.9395), R.Y(900), R.X(9.9395), R.Y(0), gris, 4, tirets) +
    T(R.X(11.3), R.Y(3300), '2ˣ', { ...G, c: bleu, s: 60 }) + T(R.X(7.6), R.Y(760), 'x³', { ...G, c: violet, s: 60 }) + T(R.X(9.9395), 548, 'x = 9.94', { s: 38 }) + T(R.X(4.6), R.Y(2300), 'from here on, 2ˣ wins', { s: 36 }) + Fl(R.X(6.4), R.Y(2130), R.X(9.7), R.Y(1130), encre, 5) +
    T(400, 60, 'exponential against power', { s: 40 });

  const e = [1, 2, 4, 12].map((n) => [n, (1 + 1 / n) ** n]);
  const Y = (v) => 490 - v * 125;
  A['12-nombre-e'] = Lg(50, 490, 750, 490, gris, 4) + e.map(([n, v], i) => Bx(75 + i * 150, Y(v), 100, 490 - Y(v), ciel, bleu, 3) + T(125 + i * 150, Y(v) + 48, v.toFixed(2), { c: bleu, s: 40 }) + T(125 + i * 150, 540, `n = ${n}`)).join('') +
    Lg(50, Y(Math.E), 750, Y(Math.E), rouge, 5, '14 10') + T(750, Y(Math.E) - 20, 'e ≈ 2.718', { ...G, c: rouge, s: 44 }) + T(40, 62, 'cut the growth into n parts', { ...S, s: 40 });

  R = repere(0, 34, 0, 16, { x: 90, y: 100, l: 650, h: 390 });
  A['13-decroissance'] = R.axes + Ch(suite(0, 34, 80, (h) => R.p(h, D(h))), rouge, 8) + [0, 10, 20, 30].map((h) => Lg(R.X(h), R.Y(D(h)), R.X(h), 490, clair, 4) + Pt(...R.p(h, D(h)), rouge, 14) +
    T(R.X(h) + (h ? 22 : 30), R.Y(D(h)) + (h ? -18 : 12), ['15 °C', '5.5 °C', '2.0 °C', '0.75 °C'][h / 10], { ...(h === 30 ? {} : S), c: rouge, s: 40 }) + T(R.X(h), 540, h ? `${h} h` : '0', {})).join('') +
    T(450, 170, '× 0.37 every 10 h', { s: 42 }) + T(420, 60, 'gap between room and outside', { s: 38 });
}
A['14-reciproque'] = boite(270, 170, 260, 110, '× 0.5 then + 2', vert, menthe, 32) + boite(270, 380, 260, 110, '− 2 then ÷ 0.5', violet, lilas, 32) +
  T(110, 345, '10 min', { s: 46 }) + T(690, 345, '7 L', { s: 46 }) + Ch([[110, 295], [110, 225], [262, 225]], vert, 7) + Fl(240, 225, 266, 225, vert) + Ch([[534, 225], [690, 225], [690, 270]], vert, 7) + Fl(690, 260, 690, 295, vert) +
  Ch([[690, 370], [690, 435], [560, 435]], violet, 7) + Fl(570, 435, 536, 435, violet) + Ch([[266, 435], [110, 435], [110, 400]], violet, 7) + Fl(110, 410, 110, 368, violet) +
  T(400, 140, 'V: time to volume', { c: vert, s: 36 }) + T(400, 545, 'inverse: volume to time', { c: violet, s: 36 }) + T(400, 60, 'undo, in reverse order', { s: 42 });
A['15-log10'] = T(400, 60, '10 to what power?', { s: 42 }) + [['0.001', '−3'], ['1', '0'], ['1,000', '3'], ['1,000,000', '6']].map(([n, e], i) => {
  const y = 105 + i * 118;
  return Bx(50, y, 700, 94, i % 3 ? '#f1f5fb' : ciel, i % 3 ? clair : bleu) + T(360, y + 62, n, { ...G, s: 44 }) + Fl(400, y + 47, 520, y + 47, gris) + T(620, y + 64, e, { c: violet, s: 52 });
}).join('');
{
  const R = repere(-4, 5.333, -3, 4, { x: 70, y: 90, l: 660, h: 495 });
  A['16-ln'] = Lg(70, R.Y(0), 730, R.Y(0), gris, 4) + Lg(R.X(0), 90, R.X(0), 585, gris, 4) + Lg(...R.p(-3, -3), ...R.p(4, 4), gris, 5, '12 12') +
    Ch(suite(-4, Math.log(4), 60, (x) => R.p(x, Math.exp(x))), bleu, 8) + Ch(suite(-3, Math.log(5.333), 60, (v) => R.p(Math.exp(v), v)), violet, 8) +
    Pt(...R.p(1, Math.E), bleu, 13) + Pt(...R.p(Math.E, 1), violet, 13) + Pt(...R.p(0, 1), bleu, 13) + Pt(...R.p(1, 0), violet, 13) +
    T(R.X(1) + 24, R.Y(2.88), '(1, e)', { ...S, c: bleu, s: 32 }) + T(R.X(Math.E) + 6, R.Y(1) + 52, '(e, 1)', { ...S, c: violet, s: 36 }) + T(R.X(-2.6), R.Y(0.55), 'eˣ', { c: bleu, s: 50 }) + T(R.X(4.6), R.Y(1.95), 'ln x', { c: violet, s: 44 }) +
    T(R.X(3.3), R.Y(3.75), 'mirror', { ...G, c: gris, s: 34 }) + T(400, 58, 'two mirror curves', { s: 42 });
}
{
  const X = (v) => 60 + 680 * lg(v);
  A['17-produit-somme'] = Bx(X(1), 150, X(2) - X(1), 90, ciel, bleu, 4) + Bx(X(2), 150, X(6) - X(2), 90, lilas, violet, 4) + Bx(X(1), 260, X(6) - X(1), 90, menthe, vert, 4) +
    T((X(1) + X(2)) / 2, 208, '0.301', { c: bleu, s: 40 }) + T((X(2) + X(6)) / 2, 208, '0.477', { c: violet, s: 40 }) + T((X(1) + X(6)) / 2, 318, '0.778', { c: vert, s: 40 }) +
    Lg(X(1), 440, X(10), 440, encre, 5) + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => Lg(X(v), 440, X(v), [1, 2, 3, 6, 10].includes(v) ? 410 : 424, encre, 5)).join('') + [1, 2, 3, 6, 10].map((v) => T(X(v), 490, `${v}`, { s: 40 })).join('') +
    Lg(X(6), 352, X(6), 400, vert, 4, '8 10') + T(400, 75, '2 × 3 = 6, by adding lengths', { s: 42 }) + T(400, 565, 'position = log₁₀', { c: gris, s: 34 });
}
A['18-trouver-exposant'] = T(400, 62, 'how many doublings to reach × 1,000?', { s: 36 }) + boite(200, 95, 400, 80, '2ⁿ = 1,000', bleu, ciel, 42) + Fl(400, 180, 400, 236) + T(425, 220, 'take ln', { ...S, c: violet, s: 34 }) +
  boite(200, 242, 400, 80, 'n × 0.693 = 6.908', violet, lilas, 38) + Fl(400, 327, 400, 383) + T(425, 367, 'divide', { ...S, s: 34 }) + boite(200, 389, 400, 80, 'n = 9.97', vert, menthe, 42) + T(400, 545, '9.97 × 20 min = 3 h 19', { c: rouge, s: 42 });
{
  const X = (v) => 60 + (680 * (v + 3)) / 9;
  const Z = (v) => 100 + 600 * lg(v);
  A['19-echelle-log'] = T(400, 55, 'each mark: ten times more', { s: 40 }) + Lg(X(-3), 180, X(6), 180, encre, 5) + Array.from({ length: 10 }, (_, i) => Lg(X(i - 3), 162, X(i - 3), 198, encre, 5)).join('') +
    T(X(-3) + 10, 245, '0.001') + T(X(0), 245, '1') + T(X(3), 245, '1,000') + T(X(6) - 45, 245, '1,000,000') + `<path d="M${r(X(0))} 262L100 440H700L${r(X(1))} 262Z" fill="${ciel}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => Ch(suite(0, Math.PI, 16, (u) => [X(i - 3) + 37.8 * (1 - Math.cos(u)), 156 - 34 * Math.sin(u)]), rouge, 4)).join('') +
    Lg(100, 475, 700, 475, bleu, 6) + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => Lg(Z(v), [1, 2, 3, 5, 10].includes(v) ? 442 : 457, Z(v), 475, bleu, 5)).join('') + [1, 2, 3, 5, 10].map((v) => T(Z(v), 530, `${v}`, { c: bleu, s: 40 })).join('');
  const deca = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const papier = (x, lx, ly, c) => {
    const [y0, k] = [460, 236];
    const pos = (log) => (log ? [0, 1].flatMap((d) => deca.map((v) => [(d + lg(v)) / 2, v === 1])).concat([[1, true]]) : Array.from({ length: 6 }, (_, i) => [i / 5, true]));
    return [false, true].map((fort) => pos(lx).filter((p) => p[1] === fort).map(([u]) => Lg(x + u * k, y0, x + u * k, y0 - k, fort ? c : clair, fort ? 4 : 2)).join('') +
      pos(ly).filter((p) => p[1] === fort).map(([u]) => Lg(x, y0 - u * k, x + k, y0 - u * k, fort ? c : clair, fort ? 4 : 2)).join('')).join('');
  };
  A['20-trois-graphiques'] = papier(20, false, false, gris) + papier(282, false, true, bleu) + papier(544, true, true, violet) + T(135, 195, 'ordinary', { c: gris, s: 40 }) + T(400, 195, 'semi-log', { c: bleu, s: 40 }) + T(662, 195, 'log-log', { c: violet, s: 40 }) +
    T(138, 520, 'no × 10', { c: gris }) + T(400, 520, 'y by × 10', { c: bleu }) + T(662, 520, 'x and y by × 10', { c: violet, s: 32 }) + T(400, 80, 'three kinds of graph paper', { s: 42 });
}
{
  let R = repere(0, 10, -3, 6, { x: 190, y: 110, l: 550, h: 380 });
  const t1 = lg(1000) / lg(2) / 3;
  A['21-droite-semi-log'] = Array.from({ length: 10 }, (_, i) => horiz(R, 0, 10, i - 3)).join('') + R.axes + Lg(...R.p(0, -3), ...R.p(10, lg(N(10))), bleu, 8) + Ch([R.p(t1, -3), R.p(t1, 0), R.p(0, 0)], rouge, 5, '12 12') + Pt(...R.p(t1, 0), rouge, 14) +
    [['0.001', -3], ['1', 0], ['1,000', 3], ['1,000,000', 6]].map(([n, v]) => T(178, R.Y(v) + 11, n, { ...G, s: 32, c: v === 0 ? rouge : encre })).join('') + T(R.X(t1), 540, '3 h 19', { c: rouge, s: 36 }) + T(R.X(10) - 5, 540, '10 h') + T(190, 540, '0 h') +
    T(R.X(5.4), R.Y(3.4), 'N', { c: bleu, s: 52 }) + T(400, 60, 'same data, now a straight line', { s: 40 });

  R = repere(0, 60, -2, 2, { x: 120, y: 110, l: 620, h: 380 });
  const d = 10 * Math.log(10);
  A['22-descente-semi-log'] = [-2, -1, 0, 1, 2].map((v) => horiz(R, 0, 60, v)).join('') + R.axes + Lg(...R.p(0, lg(15)), ...R.p(60, lg(D(60))), rouge, 8) + Fl(...R.p(10, lg(D(10))), ...R.p(10 + d, lg(D(10))), encre, 6) + Fl(...R.p(10 + d, lg(D(10))), ...R.p(10 + d, lg(D(10)) - 1), encre, 6) +
    [['100', 2], ['1', 0], ['0.01', -2]].map(([n, v]) => T(108, R.Y(v) + 11, n, { ...G })).join('') + T(R.X(10 + d / 2), R.Y(lg(D(10))) - 18, '23 h', { s: 40 }) + T(R.X(10 + d) + 16, R.Y(0.42), '÷ 10', { ...S, s: 40 }) + T(R.X(60) - 10, 540, '60 h') + T(120, 540, '0') +
    T(R.X(17), R.Y(-0.78), 'gap (°C)', { c: rouge, s: 38 }) + T(400, 60, 'exponential decay: a line going down', { s: 38 });

  // Un cran a la même longueur sur les deux axes : la pente se voit telle qu’elle est.
  R = repere(0, 3, 0, 4, { x: 110, y: 100, l: 292.5, h: 390 });
  const grille = [0, 1, 2, 3].map((v) => verti(R, v, 0, 4)).join('') + [0, 1, 2, 3, 4].map((v) => horiz(R, 0, 3, v)).join('');
  A['23-droite-log-log'] = grille + R.axes + Lg(...R.p(0, 0), ...R.p(3, 3), vert, 8) + Lg(...R.p(0, 0), ...R.p(2, 4), violet, 8) + Fl(...R.p(1, 2), ...R.p(2, 2), encre, 6) + Fl(...R.p(2, 2), ...R.p(2, 4), encre, 6) + Pt(...R.p(1, 2), violet, 12) +
    T(98, R.Y(0) + 4, '1', { ...G }) + T(98, R.Y(4) + 11, '10⁴', { ...G }) + T(110, 540, '1') + T(R.X(3), 540, '10³') + T(R.X(3) + 16, R.Y(3) + 12, 'y = x: slope 1', { ...S, c: vert, s: 38 }) + TB(R.X(2) + 22, R.Y(4) + 18, 'y = x²: slope 2', { c: violet, s: 38 }) +
    T(R.X(3) + 30, 360, '1 mark across,', { ...S, s: 36 }) + T(R.X(3) + 30, 406, '2 marks up', { ...S, s: 36 }) + T(400, 55, 'the slope is the exponent', { s: 42 });

  R = repere(-2, 0, -1, 1.5, { x: 110, y: 105, l: 308, h: 385 });
  const E = [[0.4, 7.54], [0.2, 3.78], [0.1, 1.9], [0.05, 0.95]];
  A['24-ordre'] = [-2, -1, 0].map((v) => verti(R, v, -1, 1.5)).join('') + [-1, 0, 1].map((v) => horiz(R, -2, 0, v)).join('') + R.axes + Lg(...R.p(lg(0.4), lg(7.6)), ...R.p(-2, lg(0.19)), violet, 6, '14 12') + E.map(([h, e]) => Pt(...R.p(lg(h), lg(e)), violet, 13)).join('') +
    [['10', 1], ['1', 0], ['0.1', -1]].map(([n, v]) => T(98, R.Y(v) + 11, n, { ...G })).join('') + [['0.01', -2], ['0.1', -1], ['1', 0]].map(([n, v]) => T(R.X(v) + (v === -2 ? 14 : 0), 535, n)).join('') +
    T(460, 230, 'step ÷ 10,', { ...S, s: 42 }) + T(460, 285, 'error ÷ 10', { ...S, s: 42 }) + T(460, 385, 'slope 1: order 1', { ...S, c: violet, s: 40 }) + T(400, 60, 'error (m) against time step (s)', { s: 38 });
}
{
  const R = repere(-1, 2, -1, 3, { x: 150, y: 80, l: 337.5, h: 450 });
  const P = [[0.387, 0.241], [0.723, 0.615], [1, 1], [1.52, 1.88], [5.2, 11.9], [9.57, 29.4], [19.17, 83.7], [30.18, 163.7]];
  const nom = (i, t, dy = 12) => TB(R.X(lg(P[i][0])) + 24, R.Y(lg(P[i][1])) + dy, t, { c: violet, s: 34 });
  A['25-planetes'] = [-1, 0, 1, 2].map((v) => verti(R, v, -1, 3)).join('') + [-1, 0, 1, 2, 3].map((v) => horiz(R, -1, 2, v)).join('') + R.axes + Lg(...R.p(-0.6, -0.9), ...R.p(1.8, 2.7), violet, 5) + P.map(([a, t]) => Pt(...R.p(lg(a), lg(t)), violet, 12)).join('') +
    nom(0, 'Mercury', 14) + nom(2, 'Earth', 30) + nom(7, 'Neptune', 30) + T(138, R.Y(3) + 11, '1,000', { ...G }) + T(138, R.Y(-1) + 4, '0.1', { ...G }) + T(R.X(2), 580, '100') + T(R.X(-1) + 5, 580, '0.1') +
    T(530, 370, 'slope 1.5', { ...S, c: violet, s: 44 }) + T(530, 430, 'T = a<tspan dy="-16" font-size="32">1.5</tspan>', { ...S, s: 44 }) + T(400, 50, 'length of the year, by distance', { s: 36 });
}
{
  const R = repere(-2, 2, -1, 2.2, { x: 90, y: 130, l: 475, h: 380 });
  const c = (u) => R.p(u, lg(1 + 10 ** u));
  const [zx, zy] = c(1.5);
  A['26-pieges'] = [-1, 0, 1, 2].map((v) => horiz(R, -2, 2, v)).join('') + R.axes + Ch(suite(-2, 2, 80, c), violet, 8) + Ch(suite(1.25, 1.75, 10, c), rouge, 14) + `<circle cx="${r(zx)}" cy="${r(zy)}" r="58" fill="none" stroke="${rouge}" stroke-width="5"/>` +
    T(R.X(2) + 20, zy - 4, 'looks', { ...S, c: rouge, s: 38 }) + T(R.X(2) + 20, zy + 40, 'straight', { ...S, c: rouge, s: 38 }) + T(R.X(-0.6), R.Y(0) + 56, 'but it bends', { c: violet, s: 38 }) +
    [['100', 2], ['1', 0]].map(([n, v]) => T(80, R.Y(v) + 11, n, { ...G })).join('') + T(100, 555, '0.01') + T(R.X(0), 555, '1') + T(R.X(2), 555, '100') + T(400, 65, 'a short piece proves nothing', { s: 42 });
}
export default A;
