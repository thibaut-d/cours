import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, cercle } from './outils.mjs';

// Couleurs : la matrice et le vecteur x en bleu, la direction ou la valeur cherchée en vert, fautes en rouge, bases et outils en violet.
const A = {};
const S = { a: 'start' }, F = { a: 'end' };
const { cos, sin, PI, hypot, abs } = Math;
/** Un seul élément texte pour plusieurs cases [x, y, texte, couleur]. */
const rangees = (cases, { c = encre, s = 36, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const titre = (t, s = 44) => T(400, 58, t, { s });
const rect = (x, y, l, h, f) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" fill="${f}"/>`;
/** Matrice n × n : `teinte(i, j)` rend la couleur d’une case, ou rien. */
const motif = (x, y, cote, n, teinte) => {
  const p = cote / n;
  let s = Bx(x - 5, y - 5, cote + 10, cote + 10, '#fff', gris, 6);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = teinte(i, j); if (c) s += rect(x + j * p + 1, y + i * p + 1, p - 2, p - 2, c); }
  return s;
};
/** Mode m × n d’une toile, en bleu (vers le haut) et en rouge (vers le bas). */
const mode = (x, y, l, h, m, n) => {
  const p = 24, q = 15;
  let s = '';
  for (let i = 0; i < p; i++) for (let j = 0; j < q; j++) {
    const v = sin((m * PI * (i + 0.5)) / p) * sin((n * PI * (j + 0.5)) / q);
    s += `<rect x="${r(x + (i * l) / p)}" y="${r(y + (j * h) / q)}" width="${r(l / p + 0.6)}" height="${r(h / q + 0.6)}" fill="${v > 0 ? bleu : rouge}" fill-opacity="${r(abs(v) * 10) / 10}"/>`;
  }
  return s + Bx(x, y, l, h, 'none', encre, 4);
};
/** Tableau : largeurs de colonnes, lignes de textes [texte, couleur]. */
const grille = (y, h, xs, lignes, s = 36) =>
  lignes.map((_, i) => (i ? Lg(50, y + i * h, 750, y + i * h, clair, 3) : '')).join('') + lignes.map((l, i) => rangees(l.map((c, j) => [xs[j], y + i * h + h / 2 + s * 0.35, ...[c].flat()]), { s })).join('');

{ // la toile
  const x0 = 90, y0 = 130, l = 420, h = 262, n = 12, m = 7;
  let g = '';
  for (let i = 1; i < n; i++) g += Lg(x0 + (i * l) / n, y0, x0 + (i * l) / n, y0 + h, clair, 4);
  for (let j = 1; j < m + 1; j++) g += Lg(x0, y0 + (j * h) / (m + 1), x0 + l, y0 + (j * h) / (m + 1), clair, 4);
  for (let i = 1; i < n; i++) for (let j = 1; j < m + 1; j++) g += Pt(x0 + (i * l) / n, y0 + (j * h) / (m + 1), bleu, 7);
  A['01-toile'] = titre('a stretched canvas, held at its edges', 40) + Bx(x0, y0, l, h, '#fff', encre, 4) + g + T(300, 440, '4.01 m', { s: 36 }) + T(530, 272, '2.51 m', { ...S, s: 36 }) + T(400, 505, '400 × 250 = 100,000 points', { c: bleu, s: 40 }) + T(400, 562, 'which three sounds are the lowest?', { c: vert, s: 38 });
}
{ // polynôme sensible
  const R = repere(0, 22, -4, 4, { x: 60, y: 130, l: 690, h: 320 });
  const z = [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8.01, 0], [8.93, 0], [10.12, 0.6], [11.82, 1.6], [14.01, 2.45], [16.73, 2.73], [19.46, 1.87], [20.79, 0]];
  A['02-polynome'] = titre('one coefficient, changed by 0.0000001', 38) + Lg(60, 290, 750, 290, gris, 4) + suite(1, 20, 19, (k) => `<circle cx="${r(R.X(k))}" cy="290" r="12" fill="#fff" stroke="${vert}" stroke-width="5"/>`).join('') +
    z.flatMap(([a, b]) => (b ? [b, -b] : [0]).map((c) => Pt(R.X(a), R.Y(c), rouge, 7))).join('') + T(180, 180, 'complex roots', { c: rouge, s: 36 }) + Fl(325, 190, R.X(11.3), R.Y(1.75), rouge, 5) + T(400, 500, 'before: 1, 2, 3 … 20', { c: vert, s: 38 }) + T(400, 558, 'after: ten roots are no longer real', { c: rouge, s: 38 });
}
{ // puissance itérée sur K
  const O = [250, 330], u = 170, dir = (a, b) => { const k = hypot(a, b); return [O[0] + (u * a) / k, O[1] - (u * b) / k]; };
  const v = [[1, 0], [2, -1], [5, -4], [14, -13]];
  A['03-puissance'] = titre('multiply, shorten, start again', 42) + Lg(O[0] - 175, O[1] - 175, O[0] + 195, O[1] + 195, vert, 5, '14 12') + `<circle cx="${O[0]}" cy="${O[1]}" r="${u}" fill="none" stroke="${clair}" stroke-width="4"/>` +
    v.map(([a, b], i) => Fl(...O, ...dir(a, b), i === 3 ? bleu : '#7ea3dd', i === 3 ? 8 : 6)).join('') + T(250, 560, 'direction (1, −1)', { c: vert, s: 34 }) +
    T(620, 140, 'x, before shortening', { s: 30 }) + rangees([[620, 205, '(1, 0)'], [620, 285, '(2, −1)'], [620, 365, '(5, −4)'], [620, 445, '(14, −13)', bleu]], { s: 40 }) + [225, 305, 385].map((y) => Fl(620, y - 6, 620, y + 30, gris, 4)).join('') + T(620, 520, '× A each time', { c: bleu, s: 34 });
}
{ // doses
  const barre = (x, h, c, f) => Bx(x, 440 - h, 70, h, f, c, 6);
  const paires = [[1, 1], [3, 1], [9, 1], [27, 1]];
  A['04-doses'] = titre('two shares, two growth rates') + Lg(60, 440, 740, 440, gris, 4) + paires.map(([a, b], i) => barre(90 + i * 170, a * 12, vert, menthe) + barre(165 + i * 170, b * 12, rouge, peche)).join('') +
    rangees(paires.flatMap(([a, b], i) => [[125 + i * 170, 425 - a * 12, String(a), vert], [200 + i * 170, 425 - b * 12, String(b), rouge]]).concat([[200, 150, 'share of value 3', vert], [200, 200, 'share of value 1', rouge]]), { s: 34 }) + rangees([0, 1, 2, 3].map((i) => [162 + i * 170, 485, String(i)]), { s: 34 }) + T(400, 530, 'number of multiplications', { s: 34 });
}
{ // erreur divisée
  const e = [1, 1 / 2, 1 / 4, 1 / 8, 1 / 16];
  A['05-vitesse'] = titre('eigenvalues 10 and 5') + Lg(60, 440, 740, 440, gris, 4) + e.map((v, i) => Bx(90 + i * 130, 440 - v * 290, 90, v * 290, peche, rouge, 6)).join('') + rangees(['1', '1/2', '1/4', '1/8', '1/16'].map((t, i) => [135 + i * 130, 425 - e[i] * 290, t]).concat([[520, 170, 'what is left'], [520, 218, 'beside the winner']]), { c: rouge, s: 36 }) + rangees(e.map((_, i) => [135 + i * 130, 485, String(i)]), { s: 34 }) +
    T(400, 545, 'each round halves it: 5/10', { c: vert, s: 40 });
}
{ // trois cas sans gagnant
  const c = [145, 400, 655], y = 250, u = 95, fl = (x, a, k = bleu) => Fl(x, y, x + u * cos(a), y - u * sin(a), k, 7);
  A['06-sans-gagnant'] = titre('three cases without a winner') + c.map((x) => `<circle cx="${x}" cy="${y}" r="${u}" fill="none" stroke="${clair}" stroke-width="5"/>`).join('') +
    fl(c[0], 0.95) + fl(c[0], -0.95, rouge) + suite(0, 3, 3, (k) => fl(c[1], (k * PI) / 2 + 0.3, k % 2 ? rouge : bleu)).join('') + Bx(c[2] - u, y - u, 2 * u, 2 * u, 'none', 'none') + suite(0, 5, 5, (k) => fl(c[2], (k * PI) / 3 + 0.3, vert)).join('') +
    rangees([[c[0], 125, '10 and −10'], [c[1], 125, 'a quarter turn'], [c[2], 125, '10 and 10']], { s: 32 }) + rangees([[c[0], 415, 'x jumps', rouge], [c[1], 415, 'x turns', rouge], [c[2], 415, 'x settles', vert]], { s: 38 }) + rangees([[c[0], 465, 'for ever'], [c[1], 465, 'for ever'], [c[2], 465, 'anywhere here']], { s: 32 }) + T(400, 550, 'one size must be strictly the largest', { s: 38 });
}
{ // départ perpendiculaire
  const O = [230, 340];
  A['07-depart'] = titre('a start that misses the winner', 42) + Lg(O[0], O[1] + 120, O[0], O[1] - 210, vert, 6, '14 12') + Fl(...O, O[0] + 210, O[1], bleu, 9) + Ch([[O[0] + 32, O[1]], [O[0] + 32, O[1] - 32], [O[0], O[1] - 32]], gris, 4) + T(O[0] + 22, 160, 'v₁', { ...S, c: vert, s: 42 }) + T(395, 390, 'x', { c: bleu, s: 42 }) +
    T(620, 170, 'on paper:', { s: 36 }) + T(620, 220, 'never finds v₁', { c: rouge, s: 36 }) + T(620, 310, 'on a computer:', { s: 36 }) + T(620, 360, 'rounding may help,', { s: 34 }) + T(620, 405, 'or may not', { c: rouge, s: 34 }) + Bx(120, 490, 560, 76, menthe, vert) + T(400, 541, 'so start from random numbers', { c: vert, s: 36 });
}
{ // quotient de Rayleigh
  const O = [130, 420], k = 58, P = (a, b) => [O[0] + k * a, O[1] + -k * b];
  const x = [2, 1], y = [5, 4], m = 2.8; // le dessin prend −x₂ vers le haut
  A['08-rayleigh'] = titre('how many times x is A·x?') + Lg(...P(-0.5, -0.25), ...P(6.6, 3.3), clair, 5) + Fl(...O, ...P(...y), bleu, 8) + Lg(...P(...y), ...P(m * 2, m), rouge, 6, '12 10') + Fl(...O, ...P(m * 2, m), vert, 8) + Fl(...O, ...P(...x), encre, 9) +
    T(P(5, 4)[0] - 20, P(5, 4)[1] - 14, 'A·x', { ...F, c: bleu, s: 42 }) + T(P(2, 1)[0] + 8, P(2, 1)[1] + 48, 'x', { s: 42 }) + T(P(5.6, 2.8)[0] + 14, P(5.6, 2.8)[1] + 40, 'μ·x', { ...S, c: vert, s: 42 }) + T(P(5.3, 3.4)[0] + 26, P(5.3, 3.4)[1] - 10, 'what is left', { ...S, c: rouge, s: 32 }) + T(400, 500, 'μ makes the remainder as short as possible', { s: 36 }) + T(400, 560, 'here μ = 2.8, and the true value is 3', { c: vert, s: 36 });
}
{ // erreur au carré
  const R = repereLog(1e-3, 1e-1, 1e-6, 1e-1, { z: { x: 130, y: 100, l: 400, h: 370 } }), t = suite(-3, -1, 20, (e) => 10 ** e);
  A['09-carre'] = titre('error in μ against error in x', 42) + R.grille + R.axes + Ch(t.map((v) => R.p(v, (v - v * v) / (1 + v * v))), rouge, 8) + Ch(t.map((v) => R.p(v, (2 * v * v) / (1 + v * v))), vert, 8) +
    rangees([[115, R.Y(1e-6) + 10, '10⁻⁶'], [115, R.Y(1e-3) + 10, '10⁻³'], [115, R.Y(1e-1) + 14, '10⁻¹']], { ...F, s: 30 }) + rangees([[130, 510, '0.001'], [330, 510, '0.01'], [530, 510, '0.1']], { s: 30 }) + T(330, 560, 'gap between x and the eigenvector', { s: 30 }) +
    T(550, R.Y(0.06) + 10, 'not symmetric:', { ...S, c: rouge, s: 30 }) + T(550, R.Y(0.06) + 48, '10 × closer', { ...S, c: rouge, s: 30 }) + T(550, R.Y(0.002), 'symmetric:', { ...S, c: vert, s: 30 }) + T(550, R.Y(0.002) + 38, '100 × closer', { ...S, c: vert, s: 30 });
}
{ // inverse
  const X = (v) => 90 + v * 160, Y = (v) => 90 + (v / 4) * 640, l = [0.268, 1, 2, 3, 3.732];
  A['10-inverse'] = titre('solving turns the order around', 42) + Lg(80, 210, 740, 210, gris, 4) + l.map((v, i) => Pt(X(v), 210, i ? bleu : vert, i ? 13 : 17)).join('') + Fl(400, 255, 400, 320, gris, 6) + Lg(80, 440, 740, 440, gris, 4) + l.map((v, i) => Pt(Y(1 / v), 440, i ? violet : vert, i ? 13 : 17)).join('') + rangees([[X(0.268), 180, 'smallest', vert], [Y(3.732) - 20, 410, 'largest', vert], [480, 300, '1 / λ'], [400, 125, 'eigenvalues of A', bleu], [400, 372, 'eigenvalues of A⁻¹', violet]], { s: 34 }) + T(400, 545, 'the smallest becomes the clear winner', { c: vert, s: 38 });
}
{ // décalage
  const X = (v) => 90 + v * 162, l = [0.268, 1, 2, 3, 3.732], d = 0.9, Y = (v) => 330 - v * 19;
  const f = (a, b) => suite(a, b, 60, (v) => [X(v), Y(1 / (v - d))]).filter(([, y]) => y > 110 && y < 480);
  A['11-decalage'] = titre('aim at 0.9: the nearest one wins', 42) + Lg(80, 330, 740, 330, gris, 4) + Lg(X(d), 105, X(d), 480, violet, 5, '12 10') + Ch(f(0, d - 0.001), clair, 5) + Ch(f(d + 0.001, 4), clair, 5) + l.map((v, i) => Lg(X(v), 330, X(v), Y(1 / (v - d)), i === 1 ? vert : bleu, i === 1 ? 16 : 10)).join('') + l.map((v, i) => Pt(X(v), 330, i === 1 ? vert : bleu, 10)).join('') +
    T(X(1) + 26, 170, 'bar of height 10', { ...S, c: vert, s: 38 }) + rangees([[X(0.268), 310, '0.27'], [X(1), 378, '1'], [X(2), 378, '2'], [X(3), 378, '3'], [X(3.732), 378, '3.73']], { s: 32, c: bleu }) + T(X(d) + 14, 465, 'target d = 0.9', { ...S, c: violet, s: 34 }) + T(400, 550, 'bars: 1 / (λ − d)', { s: 38 });
}
{ // presque singulier
  const fl = (x, y, k, a, c = bleu) => Fl(x, y, x + k * cos(a), y - k * sin(a), c, 8);
  A['12-presque-singulier'] = titre('a shift almost equal to λ') + [[170, 260], [255, 420], [340, 330]].map(([y, k]) => fl(110, y + 20, k, 0.18, bleu)).join('') + rangees([[600, 170, 'length?', rouge], [600, 260, 'length?', rouge], [600, 345, 'length?', rouge]], { s: 36 }) + Fl(400, 400, 400, 455, gris, 6) + T(430, 440, 'shorten to 1', { ...S, s: 34 }) + fl(210, 540, 300, 0.18, vert) + T(540, 525, 'same direction', { ...S, c: vert, s: 32 }) + T(90, 440, 'last digit changed', { ...S, s: 30 });
}
{ // une étape QR
  const m = (x, y, c, f) => Bx(x, y, 130, 110, f, c, 8);
  A['13-qr'] = titre('one round of the QR algorithm', 42) + m(60, 120, bleu, ciel) + m(270, 120, violet, lilas) + m(415, 120, rouge, peche) + rangees([[125, 192, 'A', bleu], [230, 190, '='], [335, 192, 'Q', violet], [480, 192, 'R', rouge]], { s: 48 }) + T(665, 188, 'split', { s: 38 }) + Fl(340, 245, 470, 295, violet, 5) + Fl(475, 245, 345, 295, rouge, 5) +
    m(270, 310, rouge, peche) + m(415, 310, violet, lilas) + m(605, 310, bleu, ciel) + rangees([[335, 382, 'R', rouge], [480, 382, 'Q', violet], [575, 380, '='], [670, 380, 'new A', bleu]], { s: 38 }) + T(140, 378, 'swap', { s: 38 }) + T(400, 500, 'same eigenvalues, smaller corners', { c: vert, s: 40 }) + T(400, 558, '[2 −1 ; −1 2] becomes [2.8 0.6 ; 0.6 1.2]', { s: 32 });
}
{ // simple ou décalé
  const b = (y, n, a, d) => { const k = 480 / 1246; return rangees([[90, y + 58, `n = ${n}`]], { s: 34 }) + Bx(180, y, Math.max(10, a * k), 38, peche, rouge, 5) + Bx(180, y + 46, Math.max(10, d * k), 38, menthe, vert, 5) + rangees([[195 + a * k, y + 31, a.toLocaleString('en'), rouge], [195 + Math.max(10, d * k), y + 78, String(d), vert]], { ...S, s: 34 }); };
  A['14-decalages'] = titre('rounds to find every eigenvalue', 42) + b(105, 5, 107, 7) + b(225, 10, 358, 21) + b(345, 20, 1246, 40) + T(240, 510, 'plain rounds', { c: rouge, s: 38 }) + T(570, 510, 'with shifts', { c: vert, s: 38 }) + T(400, 565, 'about two rounds per value', { c: vert, s: 36 });
}
{ // Hessenberg
  const n = 8, c = 190;
  A['15-hessenberg'] = titre('make zeros first, then iterate', 42) + motif(60, 120, c, n, () => bleu) + Fl(265, 215, 295, 215, gris, 6) + motif(310, 120, c, n, (i, j) => (i <= j + 1 ? bleu : '')) + motif(560, 120, c, n, (i, j) => (abs(i - j) < 2 ? bleu : '')) + rangees([[155, 360, 'full'], [405, 360, 'Hessenberg'], [655, 360, 'tridiagonal']], { s: 34 }) + rangees([[405, 402, 'any matrix'], [655, 402, 'if symmetric']], { s: 30, c: gris }) +
    T(400, 460, 'cost of one QR round', { s: 34 }) + rangees([[155, 520, '~ n³', rouge], [405, 520, '~ n²', vert], [655, 520, '~ n', vert]], { s: 46 }) + T(400, 572, 'the zeros stay from round to round', { s: 34 });
}
{ // bibliothèque
  A['16-bibliotheque'] = titre('full matrix: which function?') + boite(260, 100, 280, 74, 'symmetric?', encre, '#fff', 38) + Fl(300, 178, 215, 238, vert) + Fl(500, 178, 585, 238, rouge) + T(195, 212, 'yes', { c: vert, s: 34 }) + T(615, 212, 'no', { c: rouge, s: 34 }) + boite(60, 250, 310, 84, 'eigh', vert, menthe, 46) + boite(430, 250, 310, 84, 'eig', rouge, peche, 46) +
    rangees([[215, 390, 'real values,'], [215, 435, 'in ascending order'], [585, 390, 'may be complex,'], [585, 435, 'in no set order']], { s: 36 }) + Lg(80, 475, 720, 475, clair, 4) + T(400, 530, 'v and −v are equally right', { c: bleu, s: 40 }) + T(400, 580, 'fix the sign yourself', { s: 34 });
}
{ // symétrique stable
  const X = (v) => 80 + v * 64;
  A['17-symetrique-stable'] = titre('symmetric: small change, small move', 40) + T(400, 120, 'A and A + E, both symmetric', { s: 36 }) + Lg(70, 270, 740, 270, gris, 4) + [1, 2.5, 5, 6, 9].map((v) => Bx(X(v) - 26, 235, 52, 70, menthe, vert, 8)).join('') + [1, 2.5, 5, 6, 9].map((v) => Pt(X(v), 270, bleu, 10)).join('') + [0.7, 2.75, 5.1, 5.75, 9.3].map((v) => croix(X(v), 270, 9, rouge)).join('') +
    rangees([[230, 365, 'dot: before', bleu], [560, 365, 'cross: after', rouge]], { s: 34 }) + Bx(120, 405, 560, 90, menthe, vert) + T(400, 463, 'no move is larger than ‖E‖', { c: vert, s: 40 }) + T(400, 555, 'green band: ‖E‖ on each side', { s: 34 });
}
{ // sensible
  const C = cercle(560, 275, 135);
  A['18-sensible'] = titre('not symmetric: a tiny change, a big move', 38) + motif(70, 140, 270, 10, (i, j) => (j === i + 1 ? bleu : i === 9 && !j ? rouge : '')) + T(205, 455, 'corner: 10⁻¹⁰', { c: rouge, s: 36 }) + C.axes(160) + C.trait(clair, 5) + suite(0, 9, 9, (k) => { const [a, b] = C.p((k * PI) / 5); return Pt(a, b, rouge, 13); }).join('') + Pt(560, 275, bleu, 15) + T(580, 258, '0', { ...S, c: bleu, s: 38 }) + T(560, 480, 'ten values of size 0.1', { c: rouge, s: 36 }) + T(400, 555, '0.1 is a billion times the change', { s: 38 });
}
{ // Krylov
  const col = (x, c, f) => Bx(x, 200, 62, 170, f, c, 8), noms = (x) => rangees(['x', 'Ax', 'A²x', 'A³x'].map((t, i) => [x + 31 + i * 78, 180, t]), { s: 34 });
  A['19-krylov'] = titre('same products, better use') + T(210, 115, 'powers', { c: rouge, s: 38 }) + T(590, 115, 'Krylov', { c: vert, s: 38 }) + noms(60) + noms(440) + [0, 1, 2, 3].map((i) => col(60 + i * 78, i === 3 ? rouge : gris, i === 3 ? peche : '#fff') + (i < 3 ? croix(91 + i * 78, 285, 18, gris) : '') + col(440 + i * 78, vert, menthe)).join('') + rangees([[210, 425, 'keep the last'], [590, 425, 'combine them all']], { s: 34 }) + rangees([[210, 495, 'error 0.08', rouge], [590, 495, 'error 0.0002', vert]], { s: 42 }) + T(400, 562, 'after 50 products, on a small canvas', { s: 34 });
}
{ // Lanczos
  const n = 9;
  A['20-lanczos'] = titre('symmetric: two neighbours are enough', 40) + suite(0, 4, 4, (k) => Bx(50 + k * 100, 120, 78, 78, k > 2 ? lilas : '#fff', k > 2 ? violet : gris)).join('') + rangees(suite(0, 4, 4, (k) => [89 + k * 100, 172, `q${'₁₂₃₄₅'[k]}`, k > 2 ? violet : gris]), { s: 38 }) + Fl(538, 159, 580, 159, violet) + T(590, 150, 'next', { ...S, c: violet, s: 36 }) + T(590, 192, 'vector', { ...S, c: violet, s: 36 }) + Ch([[352, 215], [352, 233], [526, 233], [526, 215]], violet, 5) + T(400, 285, 'straighten against these only', { s: 34, c: violet }) +
    motif(90, 330, 200, n, (i, j) => (i === j ? vert : abs(i - j) === 1 ? violet : '')) + T(330, 385, 'T: three diagonals', { ...S, s: 40 }) + T(330, 440, 'its eigenvalues approach', { ...S, s: 34 }) + T(330, 485, 'the ends of A’s list', { ...S, s: 34 });
}
{ // Arnoldi
  A['21-arnoldi'] = titre('not symmetric: keep every vector', 42) + suite(0, 4, 4, (k) => Bx(50 + k * 100, 120, 78, 78, peche, rouge)).join('') + rangees(suite(0, 4, 4, (k) => [89 + k * 100, 172, `q${'₁₂₃₄₅'[k]}`]), { c: rouge, s: 38 }) + Fl(550, 159, 590, 159, rouge) + T(600, 172, 'next', { ...S, c: rouge, s: 36 }) + Ch([[52, 222], [52, 240], [526, 240], [526, 222]], rouge, 5) + T(290, 285, 'straighten against all', { s: 34, c: rouge }) +
    motif(90, 330, 200, 9, (i, j) => (i === j ? vert : i <= j + 1 ? rouge : '')) + T(330, 385, 'H: a full upper half', { ...S, s: 40 }) + T(330, 440, '100 vectors kept: 80 MB', { ...S, s: 34 }) + T(330, 485, 'too many? restart', { ...S, c: vert, s: 34 });
}
{ // perte
  const ligne = (y, pts, c) => Lg(335, y, 740, y, gris, 4) + pts.map((x) => Pt(x, y, c, 13)).join('');
  A['22-perte'] = titre('400 rounds of Lanczos, 1,000 unknowns', 38) + rangees([[40, 172, 'true values'], [40, 282, 'plain'], [40, 392, 'straightened again']], { ...S, s: 30 }) + ligne(165, [360, 430, 520, 590, 700], bleu) + ligne(275, [360, 430, 520, 590], rouge) + [-30, 0, 30].map((k) => Pt(700, 275 + k, rouge, 13)).join('') + ligne(385, [360, 430, 520, 590, 700], vert) + T(620, 245, 'copies', { ...F, c: rouge, s: 34 }) + Lg(628, 236, 680, 250, rouge, 4) + T(700, 125, 'largest', { s: 32, c: bleu }) + T(400, 480, 'rounding makes ghosts:', { c: rouge, s: 40 }) + T(400, 535, 'the same value, found again (sketch)', { c: rouge, s: 34 });
}
{ // eigsh
  const b = (y, n, a) => rangees([[60, y + 62, n]], { ...S, s: 36 }) + Bx(230, y, a * 0.4, 44, peche, rouge, 5) + Bx(230, y + 52, 19, 44, menthe, vert, 5) + rangees([[245 + a * 0.4, y + 35, `about ${a}`, rouge], [262, y + 87, 'under 45', vert]], { ...S, s: 34 });
  A['23-eigsh'] = titre('three lowest values of a canvas', 42) + b(105, '40 × 25', 400) + b(255, '80 × 50', 800) + rangees([[60, 420, 'red: products by A', rouge], [60, 465, 'green: solves with A, sigma=0', vert]], { ...S, s: 34 }) + T(400, 550, 'twice as fine: red doubles, green does not', { s: 34 });
}
{ // tirages
  const m = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 8);
  A['24-tirages'] = titre('thirteen random mixtures') + m(50, 200, 330, 110, bleu, ciel) + m(435, 125, 60, 300, violet, lilas) + m(565, 200, 60, 110, vert, menthe) + rangees([[215, 270, 'A', bleu], [407, 268, '×'], [465, 290, 'Ω', violet], [530, 268, '='], [595, 270, 'Y', vert]], { s: 44 }) + T(215, 185, '240 × 1,000', { c: bleu, s: 32 }) + T(215, 350, 'instants × points', { s: 32 }) + T(465, 465, '1,000 × 13', { c: violet, s: 32 }) + T(655, 245, '240', { ...S, c: vert, s: 32 }) + T(655, 285, '× 13', { ...S, c: vert, s: 32 }) + T(400, 545, 'strong shapes show up in almost every mixture', { s: 32 });
}
{ // svd aléatoire
  const k = [['σ₁', 370.2, 369.4, 370.2], ['σ₂', 86.7, 79, 86.7], ['σ₃', 49.4, 43.5, 49.4]];
  A['25-svd-aleatoire'] = titre('three strongest shapes of the room', 42) + rangees([[350, 135, 'exact', bleu], [520, 135, '1 pass', rouge], [690, 135, '3 passes', vert]], { s: 32 }) + grille(160, 90, [110, 350, 520, 690], k.map(([n, a, b, c]) => [n, [a.toFixed(1), bleu], [b.toFixed(1), rouge], [c.toFixed(1), vert]]), 42) + T(400, 490, 'small SVD: 13 rows instead of 240', { s: 38 }) + T(400, 550, 'more passes push the noise down', { c: vert, s: 38 });
}
{ // contrôler
  A['26-controler'] = titre('how much did we miss?') + boite(60, 110, 330, 90, '3 new draws w', violet, lilas, 36) + Fl(395, 155, 445, 155) + boite(455, 110, 290, 90, 'what Q misses', rouge, peche, 34) + T(400, 265, 'error ≤ 8 × the longest remainder', { s: 40 }) + T(400, 315, 'fails at most once in 1,000', { s: 34 }) + Lg(80, 350, 720, 350, clair, 4) +
    rangees([[230, 405, '1 pass', rouge], [570, 405, '3 passes', vert]], { s: 36 }) + rangees([[230, 460, '30 to 54', rouge], [570, 460, '9', vert]], { s: 46 }) + T(400, 520, 'true error, over 20 draws (°C)', { s: 34 }) + T(400, 572, 'the check is safe, but pessimistic', { s: 34 });
}
{ // réponse
  A['27-reponse'] = titre('the three lowest modes') + mode(50, 110, 220, 138, 1, 1) + mode(290, 110, 220, 138, 2, 1) + mode(530, 110, 220, 138, 1, 2) + rangees([[160, 305, '10.51 Hz'], [400, 305, '14.27 Hz'], [640, 305, '18.67 Hz']], { c: vert, s: 42 }) + Lg(80, 335, 720, 335, clair, 4) + T(400, 385, 'blue: up; red: down', { s: 32 }) + T(400, 440, 'computing error: far below 0.001 Hz', { s: 34 }) + T(400, 490, 'grid error: under 0.001 Hz', { s: 34 }) + T(400, 552, 'the model ignores the air', { c: rouge, s: 36 });
}
export default A;
