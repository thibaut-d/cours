import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo } from './outils.mjs';
import { chauffer, corriger, gradientConjugue, operations, plaque } from '../../src/lib/simulateurs/lecons/grandes-matrices-creuses.ts';

// Couleurs : A et ses non-zéros en bleu, le facteur G en violet, remplissage et fautes en rouge, solution et bon choix en vert.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const { cos, sin, tan, sqrt, PI, hypot } = Math;
/** Un seul élément texte pour plusieurs cases [x, y, texte, couleur]. */
const rangees = (cases, { c = encre, s = 38, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const carre = (x, y, l, h, f) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" fill="${f}"/>`;
/** Dessin d’une matrice n × n : `plein(i, j)` rend la couleur d’une case, ou rien. */
const motif = (x, y, cote, n, plein) => {
  const p = cote / n;
  let s = Bx(x - 5, y - 5, cote + 10, cote + 10, '#fff', gris, 6);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = plein(i, j); if (c) s += carre(x + j * p + 1, y + i * p + 1, p - 2, p - 2, c); }
  return s;
};
const voisins = (N, i, j) => i === j || Math.abs(i - j) === N || (Math.abs(i - j) === 1 && Math.floor(i / N) === Math.floor(j / N));

{ // un point et ses voisins
  const P = (i, j) => [175 + i * 95, 140 + j * 95];
  let s = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i < 3) s += Lg(...P(i, j), ...P(i + 1, j), clair, 4); if (j < 3) s += Lg(...P(i, j), ...P(i, j + 1), clair, 4); }
  const v = [[0, 1], [2, 1], [1, 0], [1, 2]];
  s += v.map(([i, j]) => Lg(...P(1, 1), ...P(i, j), bleu, 8)).join('');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i === 1 && j === 1) && !v.some(([a, b]) => a === i && b === j)) s += Pt(...P(i, j), gris, 10);
  s += v.map(([i, j]) => Bx(P(i, j)[0] - 32, P(i, j)[1] - 27, 64, 54, ciel, bleu, 27)).join('') + rangees(v.map(([i, j]) => [P(i, j)[0], P(i, j)[1] + 12, '−1']), { c: bleu, s: 34 });
  s += `<circle cx="${P(1, 1)[0]}" cy="${P(1, 1)[1]}" r="34" fill="${peche}" stroke="${rouge}" stroke-width="5"/>` + T(P(1, 1)[0], P(1, 1)[1] + 14, '4', { c: rouge, s: 42 });
  A['01-plaque'] = T(400, 60, 'a point trades with four neighbours', { s: 40 }) + s + Fl(560, 440, 305, 260, rouge, 7) + T(572, 452, 'power bᵢ', { ...S, c: rouge, s: 36 }) + T(400, 510, '1,000 × 1,000 points', { s: 38 }) + T(400, 562, 'one million equations', { c: bleu, s: 40 });
}
{ // graphe et matrice
  const N = 4, k = 5, P = (i) => [80 + (i % 4) * 88, 170 + Math.floor(i / 4) * 88];
  let s = '';
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) if (voisins(N, i, j)) s += Lg(...P(i), ...P(j), i === k || j === k ? rouge : gris, i === k || j === k ? 7 : 4);
  for (let i = 0; i < 16; i++) s += Pt(...P(i), i === k ? rouge : voisins(N, k, i) ? violet : bleu, i === k ? 18 : 13);
  A['02-creuse'] = T(400, 60, 'the grid and its matrix', { s: 44 }) + s + carre(440, 145 + k * 20, 320, 20, peche) + motif(440, 145, 320, 16, (i, j) => (i === k && !voisins(N, i, j) ? peche : voisins(N, i, j) ? (i !== k ? bleu : j === k ? rouge : violet) : '')) + T(212, 530, 'graph', { s: 40 }) + T(600, 530, 'matrix', { s: 40 });
}
{ // CSR
  const M = [[4, -1, 0, 0], [-1, 4, 0, -1], [0, 0, 5, 0], [0, -1, 0, 3]], m = (v) => String(v).replace('-', '−');
  const ligne = (y, nom, v, fort) => T(30, y + 38, nom, { ...S, s: 32 }) + v.map((_, i) => Bx(190 + i * 72, y, 66, 54, fort(i) ? peche : ciel, fort(i) ? rouge : bleu, 8)).join('') + rangees(v.map((x, i) => [223 + i * 72, y + 39, m(x), fort(i) ? rouge : encre]), { s: 34 });
  A['03-csr'] = T(400, 60, 'three lists instead of 16 entries', { s: 42 }) + Bx(255, 85, 290, 210, '#fff', gris, 8) + Bx(262, 140, 276, 48, peche, rouge, 8) + rangees(M.flatMap((l, i) => l.map((v, j) => [295 + j * 70, 126 + i * 50, m(v), v ? (i === 1 ? rouge : encre) : '#8d99a8'])), { s: 36 }) +
    ligne(330, 'values', [4, -1, -1, 4, -1, 5, -1, 3], (i) => i > 1 && i < 5) + ligne(410, 'columns', [0, 1, 0, 1, 3, 2, 1, 3], (i) => i > 1 && i < 5) + ligne(490, 'starts', [0, 2, 5, 6, 8], (i) => i === 1 || i === 2);
}
{ // octets
  const b = (y, nom, mo) => Bx(580, y, mo * 2, 44, ciel, bleu, 6) + rangees([[415, y + 33, nom], [592 + mo * 2, y + 33, `${mo} MB`]], { a: 'start', s: 32 });
  A['04-octets'] = T(400, 60, 'the same matrix, stored two ways', { s: 42 }) + Bx(40, 110, 330, 330, peche, rouge, 8) + T(205, 265, 'full', { c: rouge, s: 44 }) + T(205, 325, '8 TB', { c: rouge, s: 52 }) + T(585, 200, 'CSR: 64 MB', { c: bleu, s: 44 }) + b(270, 'values', 40) + b(330, 'columns', 20) + b(390, 'starts', 4) + T(400, 530, '125,000 times smaller', { c: vert, s: 42 });
}
{ // produit creux
  const L = 13, x0 = 45, p = 55, v = { 1: '−1', 5: '−1', 6: '4', 7: '−1', 11: '−1' };
  const cases = Array.from({ length: L }, (_, i) => Bx(x0 + i * p, 140, p - 6, 62, v[i] ? ciel : '#fff', v[i] ? bleu : clair, 8)).join('');
  A['05-produit'] = T(400, 60, 'only the non-zeros work', { s: 44 }) + T(400, 118, 'one row of A', { c: bleu, s: 34 }) + cases + rangees(Object.entries(v).map(([i, t]) => [x0 + i * p + 24, 183, t]), { c: bleu, s: 34 }) + Object.keys(v).map((i) => Lg(x0 + i * p + 24, 212, 400, 345, bleu, 5)).join('') + Bx(350, 345, 100, 70, menthe, vert) + T(480, 393, 'one entry of A·x', { ...S, c: vert, s: 34 }) + T(400, 490, '5 products + 4 additions', { s: 40 }) + T(400, 550, '9 operations per point', { c: vert, s: 42 });
}
{ // tige
  const pts = suite(110, 690, 9, (x) => x);
  A['06-tige'] = T(400, 60, 'a rod stays sparse', { s: 44 }) + Lg(110, 125, 690, 125, bleu, 6) + pts.map((x) => Pt(x, 125, bleu, 14)).join('') + motif(110, 200, 230, 10, (i, j) => (Math.abs(i - j) < 2 ? bleu : '')) + Fl(365, 315, 445, 315) + motif(470, 200, 230, 10, (i, j) => (i === j || i === j + 1 ? violet : '')) + T(225, 480, 'A', { c: bleu, s: 44 }) + T(585, 480, 'G', { c: violet, s: 44 }) + T(400, 555, 'no zero was filled', { c: vert, s: 42 });
}
{ // élimination sur le graphe
  const c = (x) => [[x, 180], [x + 125, 305], [x, 430], [x - 125, 305]], [a, b] = [c(200), c(600)];
  const paires = b.flatMap((p, i) => b.slice(i + 1).map((q) => [p, q]));
  A['07-remplissage'] = T(400, 60, 'remove a point, link its neighbours', { s: 40 }) + a.map((p) => Lg(200, 305, ...p, gris, 6)).join('') + a.map((p) => Pt(...p, bleu, 22)).join('') + Pt(200, 305, rouge, 28) + Fl(365, 305, 440, 305) + paires.map(([p, q]) => Lg(...p, ...q, rouge, 6)).join('') + b.map((p) => Pt(...p, bleu, 22)).join('') + T(200, 505, 'before', { s: 38 }) + T(600, 505, 'after', { s: 38 }) + T(400, 565, '6 new links', { c: rouge, s: 42 });
}
{ // flèche
  const n = 10, c = 195, m = (x, y, f) => motif(x, y, c, n, f);
  const h = (i, j) => (i === j || !i || !j ? bleu : ''), g = (i, j) => (i === j || i === 9 || j === 9 ? bleu : '');
  A['08-ordre'] = T(400, 52, 'same system, two orders', { s: 44 }) + m(230, 90, h) + m(470, 90, (i, j) => (j > i ? '' : i === j || !j ? violet : rouge)) + m(230, 340, g) + m(470, 340, (i, j) => (j > i ? '' : i === j || i === 9 ? violet : '')) + T(115, 180, 'centre', { s: 36 }) + T(115, 225, 'first', { s: 36 }) + T(115, 430, 'centre', { s: 36 }) + T(115, 475, 'last', { s: 36 }) + T(738, 200, '20,100', { c: rouge, s: 32 }) + T(738, 450, '399', { c: vert, s: 38 }) + rangees([[327, 582, 'A', bleu], [567, 582, 'G', violet]], { s: 38 });
}
{ // remplissage de la plaque
  const b = (y, nom, v, c, f) => T(60, y - 14, nom, { ...S, c, s: 38 }) + Bx(60, y, (v / 27029) * 530, 56, f, c, 6) + T(75 + (v / 27029) * 530, y + 41, v.toLocaleString('en'), { ...S, c, s: 38 });
  A['09-reordonner'] = T(400, 60, 'how many numbers in G?', { s: 44 }) + T(400, 108, 'plate of 30 × 30 points', { s: 34 }) + b(190, 'A, useful half', 2640, bleu, ciel) + b(330, 'G, minimum degree', 10351, vert, menthe) + b(470, 'G, row by row', 27029, rouge, peche);
}
{ // plaque et cube
  const poly = (p, f, c) => Ch([...p, p[0]], c, 5).replace('fill="none"', `fill="${f}"`);
  A['10-cube'] = T(400, 60, 'a million points, two shapes', { s: 44 }) + poly([[50, 270], [130, 180], [360, 180], [280, 270]], ciel, bleu) + poly([[500, 190], [650, 190], [650, 340], [500, 340]], peche, rouge) + poly([[500, 190], [550, 140], [700, 140], [650, 190]], peche, rouge) + poly([[650, 190], [700, 140], [700, 290], [650, 340]], peche, rouge) +
    T(205, 395, '1,000 × 1,000', { c: bleu, s: 34 }) + T(600, 395, '100 × 100 × 100', { c: rouge, s: 34 }) + T(205, 455, 'G values: 0.31 GB', { s: 38 }) + T(600, 455, 'G values: 8.1 GB', { s: 38 }) + T(205, 515, '16 billion', { c: bleu, s: 42 }) + T(600, 515, '6,300 billion', { c: rouge, s: 42 }) + T(400, 572, 'operations to factorise', { s: 36 });
}
{ // un tour
  A['11-tour'] = T(400, 60, 'one round', { s: 44 }) + boite(170, 100, 460, 90, 'r = b − A·x', rouge, peche, 42) + Fl(400, 194, 400, 246) + boite(170, 250, 460, 90, 'solve M·z = r', violet, lilas, 42) + Fl(400, 344, 400, 396) + boite(170, 400, 460, 90, 'x ← x + z', vert, menthe, 42) + Lg(634, 445, 715, 445, encre, 7) + Lg(715, 445, 715, 145, encre, 7) + Fl(715, 145, 638, 145) + T(400, 560, 'go round until r is small', { s: 40 });
}
{ // Jacobi et Gauss-Seidel
  const l = (y, a, b, c, f) => (f ? Bx(30, y - 55, 740, 82, f, 'none', 10) : '') + T(50, y, a, { ...S, s: 34 }) + rangees([[330, y, b, bleu], [610, y, c, vert]], { s: 34 });
  A['12-jacobi'] = T(400, 60, 'old values, or fresh ones?', { s: 44 }) + rangees([[330, 150, 'Jacobi', bleu], [610, 150, 'Gauss-Seidel', vert]], { s: 38 }) + l(245, 'start', '(0, 0)', '(0, 0)', '#f1f5fb') + l(345, 'round 1', '(1.5, 0)', '(1.5, 0.75)') + l(445, 'round 2', '(1.5, 0.75)', '(1.875, 0.9375)', '#f1f5fb') + T(400, 555, 'solution: (2, 1)', { c: encre, s: 42 });
}
/** Suites de Jacobi et Gauss-Seidel pour une petite matrice pleine. */
const petite = (M, b, frais, k) => { const x = b.map(() => 0), s = [[...x]]; for (let t = 0; t < k; t++) { const lu = frais ? x : [...x]; for (let i = 0; i < b.length; i++) x[i] = (b[i] - M[i].reduce((q, v, j) => q + (j === i ? 0 : v * lu[j]), 0)) / M[i][i]; s.push([...x]); } return s; };
{ // rayon spectral
  const R = repereLog(-0.2, 6.3, 1e-4, 1, { lx: false, z: { x: 110, y: 110, l: 620, h: 380 } }), K = [[2, -1], [-1, 2]];
  const e = (f) => petite(K, [3, 0], f, 6).map(([a, b], k) => [k, hypot(2 - a, 1 - b) / hypot(2, 1)]);
  const trace = (f, c) => { const p = e(f).map(([k, v]) => R.p(k, v)); return Ch(p, c, 5) + p.map((q) => Pt(...q, c, 11)).join(''); };
  A['13-rayon'] = T(400, 60, 'ρ sets the speed', { s: 44 }) + R.grille + R.axes + trace(false, bleu) + trace(true, vert) + T(R.X(3.3), R.Y(0.28), 'Jacobi, ρ = 0.5', { ...S, c: bleu, s: 36 }) + T(R.X(0.15), 434, 'Gauss-Seidel,', { ...S, c: vert, s: 36 }) + T(R.X(0.15), 476, 'ρ = 0.25', { ...S, c: vert, s: 36 }) + rangees([[95, R.Y(1) + 12, '1'], [95, R.Y(0.01) + 12, '0.01'], [95, R.Y(1e-4) + 12, '10⁻⁴']], { s: 30, a: 'end' }) + rangees([0, 2, 4, 6].map((k) => [R.X(k), 530, String(k)]), { s: 32 }) + T(420, 580, 'rounds; error at start = 1', { s: 34 });
}
{ // divergence
  const M = [[1, 0.8, 0.8], [0.8, 1, 0.8], [0.8, 0.8, 1]], b = [2.6, 2.6, 2.6], R = repere(-0.2, 6.3, -17, 13, { x: 90, y: 100, l: 640, h: 410 });
  const t = (f, c) => { const p = petite(M, b, f, 6).map((x, k) => R.p(k, x[0])); return Ch(p, c, 6) + p.map((q) => Pt(...q, c, 11)).join(''); };
  A['14-dominance'] = T(400, 60, 'Jacobi can diverge', { s: 44 }) + R.axes + Lg(R.X(-0.2), R.Y(1), R.X(6.3), R.Y(1), gris, 4, '12 10') + t(false, rouge) + t(true, vert) + T(R.X(1.1), R.Y(9), 'Jacobi, ρ = 1.6', { ...S, c: rouge, s: 36 }) + T(R.X(0.2), R.Y(-9.5), 'Gauss-Seidel', { ...S, c: vert, s: 36 }) + T(R.X(0.2), R.Y(-12.6), 'settles near 1', { ...S, c: vert, s: 34 }) + T(80, R.Y(1) + 12, '1', { ...G, s: 34 }) + rangees([0, 2, 4, 6].map((k) => [R.X(k), 548, k === 6 ? 'round 6' : String(k)]), { s: 32 });
}
{ // bosse large et ondulations : modes propres exacts, N = 32, 20 tours
  const N = 32, h = PI / (N + 1), coupe = (y, m, c, txt, yt) => {
    const l = ((cos(m * h) + cos(h)) / 2) ** 20, f = (k) => suite(0, N + 1, 330, (u) => [70 + (u / (N + 1)) * 660, y - 75 * k * sin(m * h * u)]);
    return Lg(70, y, 730, y, clair, 4) + Ch(f(1), gris, 4, '10 9') + Ch(f(l), c, 7) + T(400, yt, txt, { c, s: 36 });
  };
  A['15-lenteur'] = T(400, 55, 'wide bumps fade slowly', { s: 44 }) + coupe(195, 10, vert, 'ripples: almost gone', 315) + coupe(440, 1, rouge, 'one wide bump: hardly changed', 490) + T(400, 560, 'dashed: before. Solid: after 20 rounds', { s: 34 });
}
// Ovales de q pour K : axes (1, 1) et (1, −1), demi-axes proportionnels à 1 et 1/√3.
const R2 = repere(-0.35, 3.05, -0.55, 1.95, { x: 60, y: 95, l: 680, h: 470 });
const ovale = (c, k1 = 1, k3 = 3) => { const a = sqrt(c / k1), b = sqrt(c / k3); return Ch(suite(0, 2 * PI, 120, (u) => R2.p(2 + (a * cos(u) + b * sin(u)) / sqrt(2), 1 + (a * cos(u) - b * sin(u)) / sqrt(2))), clair, 4); };
const ovales = [0.06, 0.28, 0.75].map((c) => ovale(c)).join('');
const zigzag = petite([[2, -1], [-1, 2]], [3, 0], false, 7); // pour K et ce départ, la plus grande pente passe par les mêmes points que Jacobi
{
  const chemin = zigzag.map((p) => R2.p(...p));
  const legende = T(R2.X(0), R2.Y(0) - 26, '(0, 0)', { s: 34 }) + T(R2.X(1.5) + 8, R2.Y(0) + 52, '(1.5, 0)', { s: 34 }) + Pt(...R2.p(2, 1), vert, 16) + halo(rangees([[R2.X(2.12), R2.Y(1.12), 'solution'], [R2.X(2.12), R2.Y(0.93), '(2, 1)']], { a: 'start', c: vert, s: 34 }));
  A['16-cuvette'] = T(400, 60, 'steepest descent zigzags', { s: 44 }) + ovales + Ch(chemin, rouge, 7) + chemin.slice(0, 3).map((p) => Pt(...p, rouge, 11)).join('') + legende + T(R2.X(1.42), R2.Y(0.72), '(1.5, 0.75)', { ...G, s: 34 });
  A['17-conjuguees'] = T(400, 60, 'the second direction aims at the bottom', { s: 37 }) + ovales + Ch(chemin.slice(1), gris, 5, '10 10') + Fl(...R2.p(0, 0), ...R2.p(1.5, 0), bleu, 9) + Fl(...R2.p(1.5, 0), ...R2.p(1.96, 0.92), violet, 9) + Pt(...R2.p(0, 0), bleu, 11) + legende + T(R2.X(0.75), R2.Y(0.1), 'p₀', { c: bleu, s: 46 }) + T(R2.X(1.92), R2.Y(0.42), 'p₁', { ...S, c: violet, s: 46 });
}
{ // Krylov
  const g = (x, d, t, n) => { let s = ''; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const m = Math.abs(i - 3) + Math.abs(j - 3); s += Pt(x + i * 34, 170 + j * 34, m <= d ? (m ? violet : rouge) : clair, m <= d ? 14 : 8); } return s + T(x + 102, 460, t, { s: 44 }) + T(x + 102, 515, n, { c: violet, s: 34 }); };
  A['18-krylov'] = T(400, 60, 'each product reaches one neighbour further', { s: 35 }) + g(40, 0, 'b', '1 point') + g(298, 1, 'A·b', '5 points') + g(556, 2, 'A·A·b', '13 points');
}
{ // un tour de CG
  const l = [['w = A·p', bleu], ['α = r·r / p·w', encre], ['x ← x + α p', vert], ['r ← r − α w', rouge], ['p ← r + β p', violet]];
  A['19-gradient'] = T(400, 60, 'one round of conjugate gradient', { s: 42 }) + Bx(170, 90, 460, 390, '#f1f5fb', clair) + rangees(l.map(([t, c], i) => [400, 150 + i * 72, t, c]), { s: 44 }) + T(400, 555, '19 operations per point, 4 vectors', { s: 38 });
}
{ // plafond en racine de κ, N = 16
  const N = 16, P = plaque(N), b = chauffer(N), c = (() => { const k = 1 / tan(PI / (2 * (N + 1))); return (k - 1) / (k + 1); })();
  const x = gradientConjugue(P, b, 'aucun', 1e-13).x;
  // ‖e‖_A² = b · x − 2 b · xₖ + xₖ · A xₖ ; avec xₖ minimal dans l’espace de Krylov, c’est b · (x − xₖ).
  const err = suite(0, 40, 40, (k) => k).map((k) => { const y = k ? gradientConjugue(P, b, 'aucun', 0, k).x : new Float64Array(N * N); return sqrt(b.reduce((s, v, i) => s + v * (x[i] - y[i]), 0)); });
  const R = repereLog(0, 42, 1e-7, 2, { lx: false, z: { x: 120, y: 125, l: 610, h: 370 } }), dec = [1, 1e-2, 1e-4, 1e-6];
  A['20-plafond'] = T(400, 55, 'a ceiling, not a forecast', { s: 44 }) + T(425, 102, '16 × 16 points, κ = 116', { s: 34 }) + dec.map((v) => Lg(120, R.Y(v), 730, R.Y(v), clair, 3)).join('') + R.axes + Ch([R.p(0, 2), R.p(40, 2 * c ** 40)], rouge, 6, '16 12') + Ch(err.map((v, k) => R.p(k, v / err[0])), bleu, 7) + T(R.X(27), R.Y(0.12), 'ceiling', { ...S, c: rouge, s: 38 }) + T(R.X(9), R.Y(0.0006), 'true error', { ...S, c: bleu, s: 38 }) + rangees(dec.map((v, i) => [105, R.Y(v) + 12, ['1', '10⁻²', '10⁻⁴', '10⁻⁶'][i]]), { s: 32, a: 'end' }) + rangees([[R.X(0), 535, '0'], [R.X(20), 535, '20'], [R.X(40), 535, '40']], { s: 32 }) + T(425, 582, 'rounds', { s: 34 });
}
{ // petit résidu, grande erreur
  const N = 100, P = plaque(N), b = new Float64Array(N * N), l = N / 2 - 1; b[l * N + l] = 100;
  const [v, j] = [gradientConjugue(P, b, 'aucun', 1e-10).x, corriger(P, b, false, 1e-2).x].map((x) => [0, ...x.slice(l * N, (l + 1) * N), 0]);
  const R = repere(0, 101, 0, 95, { x: 80, y: 110, l: 650, h: 400 }), t = (x) => x.map((w, i) => R.p(i, w));
  A['21-arret'] = T(400, 60, 'residual 1%, error 34% over the plate', { s: 38 }) + R.axes + Ch(t(v), encre, 6) + Ch(t(j), rouge, 6) + T(R.X(56), R.Y(84), 'true: 89 °C at the top', { ...S, s: 32 }) + T(R.X(4), R.Y(62), 'Jacobi:', { ...S, c: rouge, s: 34 }) + T(R.X(4), R.Y(52), '82 °C', { ...S, c: rouge, s: 34 }) + T(68, R.Y(0) + 6, '0', { ...G, s: 32 }) + T(405, 565, 'a slice through the plate', { s: 36 });
}
{ // choix du solveur
  A['22-gmres'] = T(400, 60, 'which Krylov solver?', { s: 44 }) + Bx(130, 95, 540, 120, '#f1f5fb', encre) + rangees([[400, 145, 'is A symmetric'], [400, 192, 'positive definite?']], { s: 38 }) + Fl(290, 220, 205, 312, vert) + Fl(510, 220, 595, 312, violet) + T(185, 270, 'yes', { c: vert, s: 38 }) + T(615, 270, 'no', { c: violet, s: 38 }) +
    Bx(40, 318, 330, 150, menthe, vert) + T(205, 385, 'CG', { c: vert, s: 50 }) + T(205, 438, '4 vectors', { s: 34 }) + Bx(400, 318, 370, 150, lilas, violet) + T(585, 385, 'GMRES', { c: violet, s: 50 }) + T(585, 438, '1 more vector per round', { s: 30 }) + T(400, 560, '100 rounds, a million unknowns: 0.8 GB', { c: violet, s: 34 });
}
{ // cuvette arrondie
  const o = (x, y, a, b, u) => [0.4, 0.7, 1].map((k) => `<ellipse cx="${x}" cy="${y}" rx="${r(a * k)}" ry="${r(b * k)}" transform="rotate(${u} ${x} ${y})" fill="none" stroke="${bleu}" stroke-width="5"/>`).join('') + Pt(x, y, rouge, 12);
  A['23-preconditionneur'] = T(400, 60, 'make the bowl rounder', { s: 44 }) + o(190, 280, 175, 34, -35) + o(620, 280, 130, 112, -35) + Fl(345, 300, 465, 300) + T(405, 270, 'M⁻¹', { c: violet, s: 46 }) + T(190, 480, 'A: large κ', { s: 40 }) + T(620, 480, 'M⁻¹A: small κ', { s: 40 }) + T(400, 560, 'the solution stays the same', { c: rouge, s: 40 });
}
{ // diagonale
  A['24-diagonal'] = T(400, 55, 'two materials, two scales', { s: 44 }) + Bx(60, 90, 340, 170, ciel, bleu, 4) + Bx(400, 90, 340, 170, peche, rouge, 4) + T(230, 145, 'steel', { c: bleu, s: 38 }) + T(230, 225, '4', { c: bleu, s: 60 }) + T(570, 145, 'conducts 100× less', { c: rouge, s: 34 }) + T(570, 225, '0.04', { c: rouge, s: 60 }) + Fl(90, 275, 90, 390) + T(120, 345, 'divide each row by its diagonal', { ...S, s: 38 }) + Bx(60, 400, 340, 130, menthe, vert, 4) + Bx(400, 400, 340, 130, menthe, vert, 4) + T(230, 487, '1', { c: vert, s: 60 }) + T(570, 487, '1', { c: vert, s: 60 }) + T(400, 580, 'numbers: diagonal entries', { s: 34 });
}
{ // Cholesky incomplet : surface = travail
  const P = plaque(32), b = chauffer(32), t = ['aucun', 'cholesky'].map((q) => [gradientConjugue(P, b, q).residus.length - 1, operations(P, q)]);
  const [[n0, o0], [n1, o1]] = t, k = 7.6, h = (o) => (o / P.n) * 4.3, m = (n, o) => ((n * o) / 1e6).toFixed(2);
  A['25-incomplet'] = T(400, 55, 'fewer rounds, each one dearer', { s: 42 }) + Bx(60, 110, n0 * k, h(o0), peche, rouge, 4) + T(60 + (n0 * k) / 2, 165, `${n0} rounds × ${Math.round(o0 / P.n)}`, { c: rouge, s: 40 }) + T(90 + n0 * k, 165, m(n0, o0), { ...S, c: rouge, s: 40 }) + T(60, 262, 'no preconditioner', { ...S, s: 34 }) + Bx(60, 310, n1 * k, h(o1), menthe, vert, 4) + T(290, 365, `${n1} rounds × ${Math.round(o1 / P.n)} operations per point`, { ...S, c: vert, s: 28 }) + T(290, 415, m(n1, o1), { ...S, c: vert, s: 40 }) + T(60, 500, 'incomplete Cholesky', { ...S, s: 34 }) + T(400, 570, 'area = work, in millions of operations', { s: 36 });
}
{ // tableau final
  const l = (y, a, v, c) => Bx(30, y - 68, 740, 102, '#f1f5fb', 'none', 10) + T(50, y, a, { ...S, s: 38 }) + rangees([[275, y, v[0], c[0]], [420, y, v[1], c[1]], [585, y, v[2], c[2]], [705, y, v[3], c[3]]], { s: 38 });
  A['26-choisir'] = T(400, 60, 'a million unknowns, one heating', { s: 42 }) + rangees([[345, 130, 'factorise', bleu], [645, 130, 'CG + M', violet]], { s: 40 }) + rangees([[275, 185, 'billion'], [420, 185, 'GB'], [585, 185, 'billion'], [705, 185, 'GB']], { s: 32 }) +
    l(275, 'plate', ['16', '0.47', '24', '0.14'], [vert, encre, encre, vert]) + l(390, 'cube', ['6,300', '12', '4', '0.18'], [encre, encre, vert, vert]) + T(400, 475, 'billion: operations; green: smaller', { s: 34 }) + T(400, 525, 'M: incomplete Cholesky', { c: violet, s: 34 }) + T(400, 575, 'stop at residual 10⁻⁶', { s: 34 });
}
export default A;
