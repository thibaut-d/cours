import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche } from './outils.mjs';
import { conditionnement, croisement } from '../../src/lib/simulateurs/lecons/resoudre-un-systeme.ts';

// Couleurs : A et b en encre, L en violet, U et G en bleu, pivot en vert, ce qui se perd ou échoue en rouge.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 42) => T(400, 60, t, { s });
const m = (v) => String(v).replace('-', '−');
/** Une ligne de nombres : un seul texte, une colonne tous les `pas` pixels. */
const rangee = (x, y, v, { c = encre, s = 42, pas = 70, cs = [] } = {}) =>
  `<text y="${r(y)}" font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${v.map((n, i) => `<tspan x="${r(x + i * pas)}"${cs[i] ? ` fill="${cs[i]}"` : ''}>${m(n)}</tspan>`).join('')}</text>`;
/** Matrice entre crochets, centre du premier nombre en (x, y) ; un seul texte. `cs[i][j]` colore une case. */
const matrice = (x, y, M, { c = encre, s = 42, pas = 70, h = 68, marge = 40, cs = [] } = {}) => {
  const [g, d, a, b] = [x - marge, x + (M[0].length - 1) * pas + marge, y - s * 1.05, y + (M.length - 1) * h + s * 0.45];
  return `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${M.map((l, i) => l.map((n, j) => `<tspan x="${r(x + j * pas)}" y="${r(y + i * h)}"${cs[i]?.[j] ? ` fill="${cs[i][j]}"` : ''}>${m(n)}</tspan>`).join('')).join('')}</text>` +
    Ch([[g + 14, a], [g, a], [g, b], [g + 14, b]], c, 5) + Ch([[d - 14, a], [d, a], [d, b], [d - 14, b]], c, 5);
};
const rond = (x, y, c = vert, k = 32) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="none" stroke="${c}" stroke-width="6"/>`;
const poly = (pts, f, b = 'none') => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="4" stroke-linejoin="round"/>`;
const A = [[2, 1, 1], [4, 5, 3], [2, 7, 8]], L = [[1, 0, 0], [2, 1, 0], [1, 2, 1]], U = [[2, 1, 1], [0, 3, 1], [0, 0, 5]];
const pale = '#a3aebd';

{
  const col = [130, 310, 500, 680], tot = ['€7', '€23', '€40'];
  F['01-commandes'] = titre('three totals, three unknown prices') + ['coffee', 'juice', 'sandwich', 'total'].map((t, i) => T(col[i], 150, t, { s: 36, c: i === 3 ? vert : bleu })).join('') +
    A.map((l, i) => Bx(40, 185 + i * 125, 720, 100, '#f1f5fb', clair) +
      `<text y="${252 + i * 125}" font-size="48" font-weight="700" fill="${encre}" text-anchor="middle">${[...l, tot[i]].map((n, j) => `<tspan x="${col[j]}"${j === 3 ? ` fill="${vert}"` : ''}>${n}</tspan>`).join('')}</text>`).join('');
}
{
  const o = { pas: 105, s: 50 }, x = 290;
  F['02-multiplicateur'] = titre('remove the 4') + rangee(x, 180, [4, 5, 3, 23], { ...o, cs: [rouge] }) + T(150, 300, '− 2 ×', { s: 48, c: violet }) + rangee(x, 300, [2, 1, 1, 7], { ...o, cs: [vert] }) +
    Lg(60, 350, 680, 350, encre, 6) + rangee(x, 430, [0, 3, 1, 9], { ...o, cs: [pale] }) + rond(x, 283, vert, 40) +
    T(150, 540, 'pivot: 2', { c: vert, s: 40 }) + T(530, 540, 'multiplier: 4 ÷ 2 = 2', { c: violet, s: 40 });
}
{
  const k = 66, y = 170;
  const grille = (x, plein, piv) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => Bx(x + j * k, y + i * k, k - 6, k - 6, plein(i, j) ? (i === j && piv ? menthe : ciel) : '#fff', plein(i, j) ? (i === j && piv ? vert : bleu) : clair, 6)).join('')).join('');
  F['03-triangulaire'] = titre('one column at a time') + grille(40, () => true) + grille(301, (i, j) => j > 0 || i === 0) + grille(562, (i, j) => j >= i, true) + Fl(246, y + 97, 293, y + 97) + Fl(507, y + 97, 554, y + 97) +
    U.map((l, i) => T(562 + i * k + 30, y + i * k + 44, l[i], { c: vert, s: 38 })).join('') + T(137, 440, 'A', { s: 48 }) + T(398, 440, 'after x₁', { s: 42 }) + T(659, 440, 'U', { s: 48, c: bleu }) +
    T(400, 540, 'pivots: 2, 3, 5', { c: vert, s: 42 });
}
F['04-remontee'] = titre('solve from the bottom up') +
  [['2x₁ + x₂ + x₃ = 7', 'x₁ = 1', 40], ['3x₂ + x₃ = 9', 'x₂ = 2', 130], ['5x₃ = 15', 'x₃ = 3', 270]].map(([e, v, x], i) => Bx(x, 130 + i * 140, 470 - x, 100, ciel, bleu) + T(450, 195 + i * 140, e, { ...G, s: 40 }) + T(590, 195 + i * 140, v, { s: 46, c: vert })).join('') + Fl(725, 500, 725, 140, vert, 9);
{
  // Pyramide de carrés, vue de biais : une couche par étape.
  const n = 9, k = 20, x0 = 60, y0 = 500;
  let g = '';
  const p = (a, b, h) => [x0 + k * (a + 0.55 * b), y0 - k * (0.5 * b + 1.35 * h)];
  for (let h = 0; h < n; h++) {
    const q = n - h, c = h % 2 ? '#c4d9fb' : ciel, z = h * 1;
    g += poly([p(0, 0, z), p(q, 0, z), p(q, 0, z + 1), p(0, 0, z + 1)], c, bleu) + poly([p(q, 0, z), p(q, q, z), p(q, q, z + 1), p(q, 0, z + 1)], '#a9c4ee', bleu) + poly([p(0, 0, z + 1), p(q, 0, z + 1), p(q, q, z + 1), p(0, q, z + 1)], c, bleu);
  }
  F['05-cout'] = titre('the stages shrink') + g + T(40, 215, 'last stage: 1 cell', { s: 34, ...S }) + T(40, 565, 'first stage: about n² cells', { ...S, s: 34 }) +
    T(590, 330, 'n³/3 cells in all', { s: 38, c: bleu }) + T(590, 400, '2 operations per cell', { s: 34 }) + T(590, 485, '≈ ⅔ n³', { s: 60, c: vert });
}
F['06-memoire'] = titre('L remembers every stage') + matrice(130, 220, L, { c: pale, s: 62, pas: 105, h: 105, marge: 60, cs: [[encre], [violet, encre], [violet, violet, encre]] }) +
  T(630, 340, 'multipliers', { c: violet, s: 44 }) + Fl(500, 325, 420, 325, violet) + T(400, 540, '2: row 1 was subtracted twice', { s: 38, c: gris });
F['07-lu'] = titre('A split into two triangles') + matrice(75, 240, A, { pas: 65 }) + T(275, 325, '=', { s: 48 }) + matrice(345, 240, L, { pas: 65, c: violet, cs: [[0, pale, pale], [0, 0, pale]] }) + T(540, 322, '×', { s: 44 }) + matrice(605, 240, U, { pas: 65, c: bleu, cs: [[], [pale], [pale, pale]] }) +
  T(140, 500, 'A', { s: 56 }) + T(410, 500, 'L', { s: 56, c: violet }) + T(670, 500, 'U', { s: 56, c: bleu });
F['08-descente'] = titre('two easy passes') + boite(40, 130, 400, 90, 'b = (10, 30, 50)', encre, '#f1f5fb', 42) + boite(200, 300, 400, 90, 'c = (10, 10, 20)', violet, lilas, 42) + boite(360, 470, 400, 90, 'x = (2, 2, 4)', vert, menthe, 42) +
  Fl(320, 226, 320, 292, violet) + Fl(480, 396, 480, 462, bleu) + T(355, 272, 'L, down', { ...S, c: violet, s: 38 }) + T(515, 442, 'U, up', { ...S, c: bleu, s: 38 });
{
  const n = 1000, lu = (n * (n - 1)) / 2 + (n * (n - 1) * (2 * n - 1)) / 3, tri = 2 * n * n - n;
  const [tout, une] = [100 * (lu + tri), lu + 100 * tri].map((v) => v / 1e9), e = 700 / tout;
  F['09-reutiliser'] = titre('77 times less work') + T(50, 160, 'factorise every time', { ...S, s: 38, c: rouge }) + Bx(50, 185, tout * e, 80, peche, rouge, 4) + T(400, 240, `${tout.toFixed(0)} billion operations`, { c: rouge, s: 40 }) +
    T(50, 360, 'factorise once', { ...S, s: 38, c: vert }) + `<rect x="50" y="385" width="${r(une * e)}" height="80" fill="${vert}"/>` + T(85, 440, `${une.toFixed(2)} billion`, { ...S, c: vert, s: 40 }) + T(400, 550, 'n = 1,000 and 100 right-hand sides', { s: 36, c: gris });
}
F['10-inverse'] = titre('three times the work, no gain') + T(330, 145, 'prepare', { s: 38, c: gris }) + T(615, 145, 'then each b', { s: 38, c: gris }) +
  [['LU', '⅔ n³', vert, menthe, 180], ['A⁻¹', '2n³', rouge, peche, 340]].map(([a, b, c, f, y]) => T(110, y + 80, a, { s: 56, c }) + boite(210, y, 240, 125, b, c, f, 52) + boite(495, y, 240, 125, '2n²', encre, '#f1f5fb', 52)).join('') + T(400, 550, 'operations, for large n', { s: 36, c: gris });
F['11-pivot-nul'] = titre('swap the rows') + matrice(130, 180, [[0, 1], [1, 1]], { s: 52, pas: 90, h: 85, marge: 50, cs: [[rouge]] }) + T(360, 235, '1 ÷ 0', { ...S, c: rouge, s: 52 }) + croix(620, 217, 24) + Fl(175, 320, 175, 395, gris) +
  matrice(130, 460, [[1, 1], [0, 1]], { s: 52, pas: 90, h: 85, marge: 50, cs: [[vert]] }) + T(360, 515, '0 ÷ 1', { ...S, c: vert, s: 52 }) + coche(620, 497);
F['12-pivot-minuscule'] = titre('same system, two orders') + T(150, 135, 'pivot', { s: 36, c: gris }) + T(400, 135, 'multiplier', { s: 36, c: gris }) + T(630, 135, 'answer', { s: 36, c: gris }) +
  [['10⁻²⁰', '10²⁰', '(0, 1)', rouge, peche, 170], ['1', '10⁻²⁰', '(1, 1)', vert, menthe, 370]].map(([p, k, x, c, f, y]) => Bx(40, y, 720, 150, f, c) + T(150, y + 95, p, { s: 56 }) + T(400, y + 95, k, { s: 56 }) + T(615, y + 95, x, { s: 56, c })).join('') + croix(722, 245, 16) + coche(720, 445);
{
  const B = [A[1], A[0], A[2]];
  F['13-pivot-partiel'] = titre('the largest goes first') + matrice(110, 220, A, { s: 52, pas: 85, h: 90, marge: 55, cs: [[], [vert]] }) + rond(110, 292, vert, 38) + Fl(355, 295, 450, 295) +
    matrice(530, 220, B, { s: 52, pas: 85, h: 90, marge: 55, cs: [[vert]] }) + T(400, 530, 'multipliers: ½ and ½', { s: 44, c: violet });
}
{
  const y = (i) => 170 + i * 130, c = [bleu, vert, violet], f = [ciel, menthe, lilas], ordre = [1, 2, 0];
  const l = (x, i, k) => boite(x, y(i), 230, 90, A[k].join('  '), c[k], f[k], 46);
  F['14-palu'] = titre('P sorts the rows') + [0, 1, 2].map((i) => l(80, i, i) + l(490, i, ordre[i])).join('') +
    ordre.map((k, i) => Fl(322, y(k) + 45, 478, y(i) + 45, c[k])).join('') + T(400, 150, 'P', { s: 52 }) + T(400, 570, 'order 1, 2, 3 becomes 2, 3, 1', { s: 38, c: gris });
}
{
  const bloc = (y, h1, h2, c, x1, ok, cercle) => matrice(130, y, [[h1, h2], [1, 1]], { s: 48, pas: 150, h: 78, marge: 75 }) + rond(130, y + (cercle ? 62 : -16), c, 40) + T(480, y + 52, `x₁ = ${x1}`, { ...S, s: 50, c }) + (ok ? coche(700, y + 36) : croix(700, y + 36, 20));
  F['15-limites'] = titre('scale the rows first') + bloc(175, '10', '10²¹', rouge, 0, false, false) + Fl(205, 300, 205, 372, gris) + T(235, 350, 'row 1 ÷ 10²¹', { ...S, s: 38, c: gris }) + bloc(445, '10⁻²⁰', '1', vert, 1, true, true) + T(400, 580, 'circle: the pivot chosen', { s: 32, c: gris });
}
F['16-cholesky'] = titre('one triangle, used twice') + matrice(90, 260, [[4, 2], [2, 10]], { s: 52, pas: 90, h: 90, marge: 50 }) + T(275, 320, '=', { s: 52 }) + matrice(365, 260, [[2, 0], [1, 3]], { s: 52, pas: 80, h: 90, marge: 45, c: bleu, cs: [[0, pale]] }) + T(520, 320, '×', { s: 48 }) + matrice(600, 260, [[2, 1], [0, 3]], { s: 52, pas: 80, h: 90, marge: 45, c: bleu, cs: [[], [pale]] }) +
  T(135, 490, 'A', { s: 56 }) + T(405, 490, 'G', { s: 56, c: bleu }) + T(640, 490, 'Gᵀ', { s: 56, c: bleu });
{
  const e = 470 / 666, y = [140, 350];
  F['17-moitie'] = titre('half the work') + poly([[60, y[0]], [200, y[0]], [200, y[0] + 140], [60, y[0] + 140]], peche, rouge) + poly([[60, y[1]], [200, y[1] + 140], [60, y[1] + 140]], menthe, vert) + Lg(60, y[1], 200, y[1], clair, 4) + Lg(200, y[1], 200, y[1] + 140, clair, 4) +
    [['LU', 666, rouge, peche], ['Cholesky', 334, vert, menthe]].map(([t, v, c, f], i) => T(260, y[i] + 42, `${t}: ${v} million`, { ...S, s: 40, c }) + Bx(260, y[i] + 66, v * e, 70, f, c, 4)).join('') + T(400, 560, 'operations, for n = 1,000', { s: 36, c: gris });
}
{
  const col = (x, M, l, c, ok) => matrice(x - 45, 160, M, { s: 46, pas: 90, h: 72, marge: 50 }) + l.map((t, i) => T(x, 330 + i * 70, t, { s: 42, c: i === 2 ? c : encre })).join('') + (ok ? coche(x, 540) : croix(x, 540, 20));
  F['18-test'] = titre('does a root fail?') + col(210, [[4, 2], [2, 10]], ['√4 = 2', '2 ÷ 2 = 1', '√(10 − 1²) = 3'], vert, true) + col(590, [[4, 6], [6, 5]], ['√4 = 2', '6 ÷ 2 = 3', '√(5 − 3²) = √−4'], rouge, false) + Lg(400, 110, 400, 570, clair, 4);
}
F['19-symetrie'] = titre('which factorisation?') + boite(60, 110, 300, 90, 'A = Aᵀ?', encre, '#f1f5fb', 44) + boite(60, 300, 300, 90, 'try Cholesky', bleu, ciel, 40) + boite(60, 490, 300, 90, 'keep G', vert, menthe, 44) +
  boite(530, 270, 230, 150, 'pivoted LU', violet, lilas, 40) + Fl(210, 206, 210, 292) + Fl(210, 396, 210, 482) + Fl(366, 155, 560, 262) + Fl(366, 345, 522, 345) +
  T(235, 262, 'yes', { ...S, s: 36, c: vert }) + T(235, 452, 'it finishes', { ...S, s: 36, c: vert }) + T(500, 185, 'no', { s: 36, c: rouge }) + T(443, 395, 'it fails', { s: 36, c: rouge });
{
  const b = [430, 190], s1 = [130, 480], s2 = [560, 480], pr = (s, k) => [s[0] + (b[0] - s[0]) * k, s[1] + (b[1] - s[1]) * k];
  const a1 = Math.atan2(s1[1] - b[1], s1[0] - b[0]), a2 = Math.atan2(s2[1] - b[1], s2[0] - b[0]);
  F['20-croisement'] = titre('the boat is where the lines cross', 40) + `<rect x="0" y="500" width="800" height="100" fill="${peche}"/>` + Lg(...s1, ...pr(s1, 1.3), bleu, 6) + Lg(...s2, ...pr(s2, 1.3), violet, 6) + Ch(suite(a1, a2, 30, (u) => [b[0] + 80 * Math.cos(u), b[1] + 80 * Math.sin(u)]), encre, 5) + T(420, 320, 'θ', { s: 46 }) +
    Bx(s1[0] - 26, 474, 52, 52, bleu) + Bx(s2[0] - 26, 474, 52, 52, violet) + poly([[b[0] - 48, b[1] - 10], [b[0] + 48, b[1] - 10], [b[0] + 28, b[1] + 20], [b[0] - 28, b[1] + 20]], encre) + T(130, 572, 'station 1', { s: 36, c: bleu }) + T(560, 572, 'station 2', { s: 36, c: violet }) + T(500, 200, 'boat', { ...S, s: 40 });
}
{
  const R = repere(-4, 4, -3, 3, { x: 80, y: 80, l: 640, h: 480 }), K = ([a, b]) => [2 * a - b, -a + 2 * b], q = Math.SQRT1_2;
  const cercle = suite(0, 2 * Math.PI, 120, (u) => [Math.cos(u), Math.sin(u)]);
  const [g, p] = [K([-q, q]), K([q, q])];
  F['21-norme'] = titre('the largest stretch is the norm', 40) + Lg(...R.p(-4, 0), ...R.p(4, 0), clair, 4) + Lg(...R.p(0, -3), ...R.p(0, 3), clair, 4) + poly(cercle.map(K).map((v) => R.p(...v)), 'none', bleu) + Ch(cercle.map((v) => R.p(...v)), gris, 5, '10 10') +
    Fl(...R.p(0, 0), ...R.p(...g), rouge, 8) + Fl(...R.p(0, 0), ...R.p(...p), vert, 8) + T(12, 215, 'longest: 3', { ...S, c: rouge, s: 42 }) + T(500, 230, 'shortest: 1', { ...S, c: vert, s: 42 }) + T(660, 540, 'K · circle', { c: bleu, s: 38 }) + T(60, 480, 'circle, radius 1', { ...S, c: gris, s: 34 }) + Lg(300, 460, 350, 375, gris, 3);
}
{
  const vue = (cx, cy, angle, k) => {
    const u = (angle * Math.PI) / 360, t = Math.tan(u), l = angle === 90 ? 120 : 330;
    const [a, b] = [croisement(angle, -1, 1).x, croisement(angle, 1, 1).y];
    return poly([[cx - a * k, cy], [cx, cy - b * k], [cx + a * k, cy], [cx, cy + b * k]], peche, rouge) + Lg(cx - l, cy + l * t, cx + l, cy - l * t, bleu, 4) + Lg(cx - l, cy - l * t, cx + l, cy + l * t, violet, 4);
  };
  F['22-conditionnement'] = titre('the shape of the doubt') + vue(400, 230, 90, 24) + vue(400, 460, 10, 24) + T(150, 240, '90°', { s: 48 }) + T(650, 240, `κ = ${conditionnement(90).toFixed(0)}`, { s: 48, c: rouge }) + T(150, 560, '10°', { s: 48 }) + T(650, 560, `κ = ${conditionnement(10).toFixed(1)}`, { s: 48, c: rouge });
}
F['23-borne'] = titre('small change, large effect') + [['change in b', 0.353, '0.353%', bleu, bleu], ['change in x', 100, '100%', rouge, peche], ['ceiling: κ × 0.353%', 142, '142%', gris, '#f1f5fb']].map(([t, v, e, c, f], i) =>
  T(50, 145 + i * 160, t, { ...S, s: 38, c }) + `<rect x="50" y="${165 + i * 160}" width="${r(v * 4)}" height="70" fill="${f}" stroke="${c}" stroke-width="4"${i === 2 ? ' stroke-dasharray="12 8"' : ''}/>` + T(70 + v * 4, 215 + i * 160, e, { ...S, s: 44, c })).join('');
F['26-chiffres'] = titre('how many digits survive?') + [[4, '10⁴'], [10, '10¹⁰'], [13, '10¹³']].map(([k, t], i) => T(50, 145 + i * 160, `κ = ${t}`, { ...S, s: 40 }) + T(750, 145 + i * 160, `about ${16 - k}`, { ...G, s: 40, c: vert }) +
  suite(0, 15, 15, (j) => Bx(50 + Math.round(j) * 44, 165 + i * 160, 38, 60, Math.round(j) < 16 - k ? vert : '#d5dbe4', 'none', 4)).join('')).join('') + T(400, 588, '16 digits at the start', { s: 34, c: gris });
{
  const R = repere(-0.3, 2.7, -0.4, 2.2, { x: 60, y: 90, l: 690, h: 480 });
  F['24-residu'] = titre('almost on both lines') + Lg(...R.p(-0.3, 0), ...R.p(2.7, 0), gris, 4) + Lg(...R.p(0, -0.4), ...R.p(0, 2.2), gris, 4) + Lg(...R.p(-0.2, 2.2), ...R.p(2.4, -0.4), bleu, 5) + Lg(...R.p(2.01 - 1.01 * 2.2, 2.2), ...R.p(2.01 + 1.01 * 0.4, -0.4), violet, 5) +
    Pt(...R.p(1, 1), vert, 15) + Pt(...R.p(2, 0), rouge, 15) + T(R.X(1) + 28, R.Y(1) - 12, 'true x = (1, 1)', { ...S, c: vert, s: 42 }) + T(R.X(2) - 5, R.Y(0) - 60, 'x̂ = (2, 0)', { ...S, c: rouge, s: 42 }) + T(R.X(0) + 70, R.Y(2) + 0, 'two lines, almost one', { ...S, s: 36, c: bleu });
}
F['25-erreur-inverse'] = titre('the right answer to nearby data', 40) + T(190, 130, 'data', { c: gris, s: 38 }) + T(610, 130, 'answer', { c: gris, s: 38 }) + Fl(225, 250, 545, 190) + Fl(225, 320, 545, 460) +
  Pt(190, 256, bleu, 15) + Pt(190, 314, bleu, 15) + T(150, 262, 'b', { ...G, c: bleu, s: 46 }) + T(150, 334, 'b̂', { ...G, c: bleu, s: 46 }) + Pt(570, 186, vert, 15) + Pt(570, 470, rouge, 15) + T(605, 200, 'x', { ...S, c: vert, s: 46 }) + T(605, 486, 'x̂', { ...S, c: rouge, s: 46 }) + Lg(570, 210, 570, 446, rouge, 5, '10 12') +
  T(595, 340, 'error: 100%', { ...S, c: rouge, s: 34 }) + T(40, 440, 'backward error:', { ...S, c: bleu, s: 36 }) + T(40, 490, '0.353%', { ...S, c: bleu, s: 44 });
F['27-determinant'] = titre('det changes, κ does not') + T(500, 135, 'det', { s: 42, c: gris }) + T(680, 135, 'κ', { s: 48, c: gris }) +
  [['[1 1 ; 1 1.01]', '0.01', '402'], ['the same × 10', '1', '402'], ['0.1 × identity', '10⁻¹⁰', '1']].map(([t, d, k], i) => Bx(30, 165 + i * 130, 740, 105, i === 2 ? menthe : '#f1f5fb', i === 2 ? vert : clair) + T(55, 230 + i * 130, t, { ...S, s: 38 }) + `<text y="${232 + i * 130}" font-size="44" font-weight="700" text-anchor="middle"><tspan x="500" fill="${rouge}">${d}</tspan><tspan x="680" fill="${bleu}">${k}</tspan></text>`).join('') + T(400, 585, 'identity: 10 × 10', { s: 32, c: gris });
F['28-annoncer'] = titre('how many digits to announce?', 42) +
  [['1. good method', 'Cholesky or pivoted LU', bleu, ciel], ['2. small residual', '‖r‖ / ‖b‖, compared with the data', violet, lilas], ['3. subtract log₁₀ κ', 'from the digits in the data', vert, menthe]].map(([t, u, c, f], i) =>
    Bx(60, 110 + i * 140, 680, 115, f, c, 4, 14) + T(90, 158 + i * 140, t, { ...S, s: 42, c }) + T(90, 203 + i * 140, u, { ...S, s: 34 })).join('') + T(400, 572, 'boat at 10°: 1 m becomes 11.5 m', { s: 38, c: rouge });
export default F;
