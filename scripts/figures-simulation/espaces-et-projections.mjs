import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche, Code } from './outils.mjs';
import { B, lectures, projection } from '../../src/lib/simulateurs/lecons/espaces-et-projections.ts';

// Couleurs : colis 1 et a₁ en bleu, colis 2 et a₂ en vert, colis 3 et a₃ en violet ; ce qu’on atteint sur fond bleu clair,
// ce qui est perdu ou reste (noyau, erreur) en rouge.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const COL = [[bleu, ciel], [vert, menthe], [violet, lilas]];
const X0 = [5, 8, 7];
const m = (v) => String(v).replace('-', '−');
const v3 = (x) => `(${x.map(m).join(', ')})`;
const aire = (pts, f, b = 'none') => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="4" stroke-linejoin="round"/>`;
const colis = (i, x, y, k = 84) => Bx(x, y, k, k, COL[i][1], COL[i][0], 8) + T(x + k / 2, y + k / 2 + 15, i + 1, { c: COL[i][0], s: 44 });
/** Marque d’angle droit en `o`, entre les directions `u` et `v` (pixels). */
const droit = (o, u, v, k = 26) => {
  const n = ([a, b]) => { const d = Math.hypot(a, b); return [(a / d) * k, (b / d) * k]; };
  const [a, b] = [n(u), n(v)];
  return Ch([[o[0] + a[0], o[1] + a[1]], [o[0] + a[0] + b[0], o[1] + a[1] + b[1]], [o[0] + b[0], o[1] + b[1]]], encre, 4);
};
/** Vue en perspective de l’espace des trois lectures ; le plan des lectures possibles porte s·a₁ + t·a₂. */
const espace = (cx, cy, k) => {
  const p = ([a, b, c]) => [cx + k * (0.5 * a + 0.9 * b), cy - k * (-0.4 * a + 0.2 * b + c)];
  return { p, plan: (s, t) => p([s + t, t, s]) };
};
const plan = (E, s0, s1, t0, t1) => aire([E.plan(s0, t0), E.plan(s1, t0), E.plan(s1, t1), E.plan(s0, t1)], ciel, bleu);

{
  const plateau = (x, y, l) => Bx(x, y, l, 22, clair, gris, 6) + Lg(x + l / 2, y + 22, x + l / 2, y + 62, gris, 10) + Lg(x + l / 2 - 60, y + 62, x + l / 2 + 60, y + 62, gris, 10);
  const lu = (x, t) => Bx(x - 90, 420, 180, 84, '#fff', encre) + T(x, 477, t, { s: 44 });
  const [cx, cy, a] = [665, 292, 0.12], bout = (s) => [cx + s * 78 * Math.cos(a), cy + s * 78 * Math.sin(a)];
  F['01-pesees'] = T(400, 64, 'two sums, then a difference', { s: 42 }) +
    colis(0, 48, 216) + colis(1, 138, 216) + plateau(30, 304, 210) + colis(1, 313, 216) + colis(2, 403, 216) + plateau(295, 304, 210) +
    Lg(...bout(-1), ...bout(1), gris, 10) + Lg(cx, cy, cx, 366, gris, 10) + Lg(cx - 60, 366, cx + 60, 366, gris, 10) +
    colis(0, bout(-1)[0] - 36, bout(-1)[1] - 80, 74) + colis(2, bout(1)[0] - 38, bout(1)[1] - 80, 74) +
    lu(135, '13 kg') + lu(400, '15 kg') + lu(665, '−2 kg');
}
{
  const k = 30, x0 = 190, b = lectures(X0);
  const seg = (i, a, y) => Bx(x0 + a * k, y, X0[i] * k, 76, COL[i][1], COL[i][0], 6) + T(x0 + (a + X0[i] / 2) * k, y + 53, X0[i], { c: COL[i][0], s: 42 });
  F['02-combinaison'] = Lg(x0, 90, x0, 580, gris, 4) + seg(0, 0, 110) + seg(1, 5, 110) + seg(1, 0, 240) + seg(2, 8, 240) + seg(0, 0, 370) + seg(2, -2, 476) +
    Fl(x0 + 5 * k + 14, 408, x0 + 5 * k + 14, 470, violet, 5) + T(680, 163, `= ${b[0]}`, { ...S, s: 46 }) + T(680, 293, `= ${b[1]}`, { ...S, s: 46 }) + T(680, 480, `= ${m(b[2])}`, { ...S, s: 46 }) +
    T(400, 60, 'each reading mixes the masses (kg)', { s: 38 });
}
{
  let E = espace(80, 330, 20);
  const [q, h] = [E.p([13, 15, -2]), E.p([13, 15, 10])];
  F['03-atteindre'] = plan(E, -6, 6, 1, 20) + Lg(...q, ...h, rouge, 5, '4 14') + Pt(...q, bleu, 14) + Pt(...h, rouge, 14) + coche(q[0] - 262, q[1] - 10) + T(q[0] - 24, q[1] + 2, '(13, 15, −2)', { ...G, s: 38, c: bleu }) +
    croix(h[0] - 262, h[1] - 2) + T(h[0] - 24, h[1] + 12, '(13, 15, 10)', { ...G, c: rouge, s: 38 }) + T(400, 64, 'which readings can we get?', { s: 42 }) + T(400, 550, 'mixes of a₁ and a₂', { c: bleu, s: 40 });

  E = espace(150, 330, 88);
  const [o, u, v, w] = [E.plan(0, 0), E.plan(2, 0), E.plan(0, 2.6), E.plan(2, 2.6)];
  F['05-sous-espace'] = plan(E, -1.3, 3, -0.55, 4) + Ch([u, w, v], gris, 4, '10 12') + Fl(...o, ...u, bleu, 8) + Fl(...o, ...v, vert, 8) + Fl(...o, ...w, encre, 8) + Pt(...o, encre, 12) +
    T(o[0] - 22, o[1] + 34, '0', { s: 40 }) + T(u[0] - 4, u[1] - 18, 'u', { c: bleu, s: 44 }) + T(v[0] + 24, v[1] + 30, 'v', { c: vert, s: 44 }) + T(w[0] + 12, w[1] + 44, 'u + v', { s: 44, a: 'start' }) + T(400, 560, 'add or stretch: you stay in the plane', { s: 40 });

  E = espace(120, 390, 88);
  const [z, a, c] = [E.plan(0, 0), E.plan(2, 0), E.plan(2, 3)];
  let g = '';
  for (let i = -1; i <= 3; i++) g += Lg(...E.plan(i, 0), ...E.plan(i, 4), '#a9c4ee', 3);
  for (let i = 0; i <= 4; i++) g += Lg(...E.plan(-1, i), ...E.plan(3, i), '#a9c4ee', 3);
  F['06-base'] = aire([E.plan(-1, 0), E.plan(3, 0), E.plan(3, 4), E.plan(-1, 4)], ciel) + g + Fl(...z, ...a, bleu, 9) + Fl(...a, ...c, vert, 9) + Pt(...c, encre, 14) + Pt(...z, encre, 12) +
    T(z[0] - 24, z[1] + 12, '0', { ...G, s: 40 }) + T((z[0] + a[0]) / 2 - 24, (z[1] + a[1]) / 2, '2 · a₁', { ...G, c: bleu, s: 40 }) + halo(T((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 22, '3 · a₂', { c: vert, s: 42 })) +
    halo(T(c[0] + 10, c[1] + 58, '(5, 3, 2)', { s: 42 })) + T(400, 64, 'one address for each point', { s: 42 });
}
F['04-independance'] = T(400, 64, 'is the third weighing new?', { s: 42 }) +
  [['1 + 2', bleu], ['2 + 3', bleu]].map(([t], i) => boite(50, 120 + i * 100, 220, 80, t, encre, '#f1f5fb', 42)).join('') +
  boite(50, 350, 220, 80, '1 − 3', rouge, peche, 42) + boite(50, 460, 220, 80, '1 + 3', vert, menthe, 42) +
  Ch([[285, 160], [325, 160], [325, 260], [285, 260]], gris, 5) + Ch([[325, 210], [380, 210], [380, 390], [300, 390]], gris, 5) +
  T(410, 262, '(1 + 2) − (2 + 3)', { ...S, c: gris, s: 38 }) + T(410, 404, 'no: already known', { ...S, c: rouge, s: 40 }) + T(300, 514, 'yes: independent', { ...S, c: vert, s: 40 });
{
  const c = (i) => 105 + i * 197, y = 300;
  F['07-dimension'] = T(400, 70, 'how many vectors in a basis?', { s: 42 }) + Pt(c(0), y, encre, 14) + Fl(c(1), y, c(1) + 85, y - 50, bleu) + Fl(c(1), y, c(1) - 85, y + 50, bleu) +
    aire([[c(2) - 85, y + 45], [c(2) + 30, y + 45], [c(2) + 85, y - 45], [c(2) - 30, y - 45]], ciel, bleu) +
    aire([[c(3) - 70, y - 40], [c(3) + 30, y - 40], [c(3) + 30, y + 65], [c(3) - 70, y + 65]], ciel, bleu) + aire([[c(3) - 70, y - 40], [c(3) - 30, y - 80], [c(3) + 70, y - 80], [c(3) + 30, y - 40]], ciel, bleu) + aire([[c(3) + 30, y - 40], [c(3) + 70, y - 80], [c(3) + 70, y + 25], [c(3) + 30, y + 65]], ciel, bleu) +
    ['point', 'line', 'plane', 'space'].map((t, i) => T(c(i), 450, t, { s: 38, c: gris }) + T(c(i), 540, i, { s: 72, c: bleu })).join('');
}
{
  // Trois colonnes de chiffres : chaque colonne ne compte qu’un seul texte à lire.
  const bloc = (x, i, t) => Bx(x, 130, 190, 250, COL[i][1], COL[i][0]) + `<text x="${x + 95}" y="195" font-size="48" font-weight="700" fill="${COL[i][0]}" text-anchor="middle">${t.map((n, j) => `<tspan x="${x + 95}" dy="${j ? 70 : 0}">${m(n)}</tspan>`).join('')}</text>`;
  F['08-extraire'] = T(400, 64, 'remove what the others already give', { s: 40 }) + bloc(60, 0, [1, 0, 1]) + bloc(305, 1, [1, 1, 0]) + bloc(550, 2, [0, 1, -1]) +
    T(155, 440, 'a₁', { c: bleu, s: 46 }) + T(400, 440, 'a₂', { c: vert, s: 46 }) + T(645, 440, 'a₂ − a₁', { c: violet, s: 46 }) + coche(155, 500) + coche(400, 500) + croix(645, 500) +
    T(400, 570, 'basis: a₁ and a₂', { s: 42 });
}
F['09-application'] = T(400, 62, 'double the load, double the readings', { s: 40 }) + boite(40, 130, 280, 100, '(5, 8, 7)', encre, '#f1f5fb', 42) + boite(480, 130, 280, 100, '(13, 15, −2)', bleu, ciel, 42) +
  boite(40, 400, 280, 100, '(10, 16, 14)', encre, '#f1f5fb', 42) + boite(480, 400, 280, 100, '(26, 30, −4)', bleu, ciel, 42) + Fl(332, 180, 468, 180) + Fl(332, 450, 468, 450) + Fl(180, 242, 180, 388, gris) + Fl(620, 242, 620, 388, gris) +
  T(400, 160, 'A', { s: 46 }) + T(400, 430, 'A', { s: 46 }) + T(205, 330, '× 2', { ...S, c: gris, s: 44 }) + T(595, 330, '× 2', { ...G, c: gris, s: 44 });
{
  const E = espace(80, 310, 20), h = E.p([13, 15, 10]);
  const pts = [[-2, 15], [3, 12], [-4, 6], [4, 4], [1, 8], [2, 18], [-4, 12], [-1, 3]];
  F['10-image'] = plan(E, -6, 6, 0.5, 20) + pts.map(([s, t]) => Pt(...E.plan(s, t), bleu, 11)).join('') + Pt(...h, rouge, 14) + T(h[0] - 26, h[1] + 12, 'impossible', { ...G, c: rouge, s: 40 }) +
    T(400, 500, 'image of A', { c: bleu, s: 48 }) + T(400, 555, 'every reading it can give', { s: 38 }) + T(400, 64, 'the space of readings', { s: 42, c: gris });
}
F['11-ecart'] = T(400, 62, 'compare two loads', { s: 42 }) + boite(40, 120, 300, 90, '(5, 8, 7)', encre, '#f1f5fb', 42) + boite(40, 280, 300, 90, '(+1, −1, +1)', rouge, peche, 42) + boite(40, 440, 300, 90, '(6, 7, 8)', encre, '#f1f5fb', 42) +
  T(190, 257, '+', { s: 48 }) + T(190, 420, '=', { s: 48 }) + [165, 325, 485].map((y) => Fl(355, y, 495, y)).join('') + boite(510, 120, 250, 90, '(13, 15, −2)', bleu, ciel, 40) + boite(510, 280, 250, 90, '?', rouge, peche, 56) + boite(510, 440, 250, 90, '?', bleu, ciel, 56);
{
  const charges = [-5, 0, 1, 8].map((s) => [5 + s, 8 - s, 7 + s]);
  F['12-noyau'] = T(400, 58, 'different loads, same readings', { s: 42 }) + charges.map((x, j) => {
    const y = 110 + j * 118;
    let u = 40;
    return x.map((w, i) => { const l = w * 9; const t = w ? Bx(u, y, l, 74, COL[i][1], COL[i][0], 4) : ''; u += l; return t; }).join('') + T(u + 12, y + 50, v3(x), { ...S, s: 34 }) + Fl(u + 30 + v3(x).length * 17, y + 37, 545, 280 + j * 22, gris, 5);
  }).join('') + boite(555, 260, 225, 110, v3(lectures(X0)), encre, '#fff', 36) + T(667, 425, '(1, −1, 1)', { c: rouge, s: 42 }) + T(667, 470, 'is never seen', { c: rouge, s: 36 });
}
{
  const l = (y, t, c, f) => Bx(60, y, 330, 90, f, c) + Code(225, y + 58, t, { c, s: 42, a: 'middle' });
  F['13-rang'] = T(400, 64, 'keep independent rows', { s: 42 }) + l(120, '1  1  0', bleu, ciel) + l(230, '0  1  1', bleu, ciel) + l(340, '1  0 −1', gris, '#f1f5fb') +
    coche(440, 165) + coche(440, 275) + croix(440, 385) + T(480, 398, 'row 1 − row 2', { ...S, c: rouge, s: 38 }) + T(400, 530, 'rank = 2', { c: bleu, s: 64 });
}
F['14-theoreme'] = T(400, 64, 'nothing disappears from the count', { s: 40 }) + [0, 1, 2].map((i) => Bx(220 + i * 125, 110, 110, 110, '#f1f5fb', encre)).join('') + T(400, 275, '3 unknowns', { s: 42 }) +
  Fl(330, 300, 250, 350, gris) + Fl(470, 300, 560, 350, gris) + Bx(130, 365, 110, 110, ciel, bleu) + Bx(250, 365, 110, 110, ciel, bleu) + Bx(540, 365, 110, 110, peche, rouge) +
  T(245, 535, 'rank 2', { c: bleu, s: 44 }) + T(595, 535, 'kernel 1', { c: rouge, s: 44 }) + T(450, 435, '+', { s: 60 }) + T(245, 578, 'seen', { c: bleu, s: 34 }) + T(595, 578, 'one lost direction', { c: rouge, s: 34 });
{
  const X = (v) => 90 + ((Math.log10(v) + 4) / 4.5) * 640;
  F['15-seuil'] = Bx(60, 130, X(0.01) - 60, 330, peche, 'none', 0) + Bx(X(0.01), 130, 745 - X(0.01), 330, ciel, 'none', 0) + Lg(X(0.01), 110, X(0.01), 480, encre, 6) + Lg(60, 380, 745, 380, gris, 4) +
    Pt(X(1.001 - 1), 380, rouge, 18) + T(X(1.001 - 1), 340, '0.001', { c: rouge, s: 46 }) +
    T(210, 195, 'counts as 0', { c: rouge, s: 38 }) + T(560, 195, 'counts', { c: bleu, s: 38 }) + T(X(0.01), 525, 'threshold 0.01', { s: 38 }) + T(400, 64, 'what is left of row 3', { s: 40 }) + T(400, 575, 'numerical rank: 2', { c: bleu, s: 40 });
}
{
  const R = repere(0, 12, 0, 9, { x: 90, y: 90, l: 600, h: 450 });
  let g = '';
  for (let i = 0; i <= 12; i++) g += Lg(...R.p(i, 0), ...R.p(i, 9), clair, 2);
  for (let i = 0; i <= 9; i++) g += Lg(...R.p(0, i), ...R.p(12, i), clair, 2);
  F['16-coordonnees'] = g + R.axes + Fl(...R.p(0, 0), ...R.p(2, 1), bleu, 9) + Fl(...R.p(2, 1), ...R.p(4, 2), bleu, 9) + Fl(...R.p(4, 2), ...R.p(6, 3), bleu, 9) + Fl(...R.p(6, 3), ...R.p(7, 5), vert, 9) + Fl(...R.p(7, 5), ...R.p(8, 7), vert, 9) + Pt(...R.p(8, 7), encre, 13) +
    halo(T(R.X(3) - 10, R.Y(3) + 0, '3 kits p₁', { c: bleu, s: 38 }) + T(R.X(7.3), R.Y(4), '2 kits p₂', { ...S, c: vert, s: 38 }) + T(R.X(8), R.Y(7.6), '(8, 7)', { s: 42 })) + T(400, 588, 'small boxes', { s: 34, c: gris }) + T(90, 62, 'large boxes', { ...S, s: 34, c: gris });
}
{
  const mat = (x, y) => Bx(x, y, 230, 190, '#fff', encre) + Bx(x + 18, y + 18, 90, 154, ciel, 'none', 8) + Bx(x + 122, y + 18, 90, 154, menthe, 'none', 8) +
    [['2', '1', bleu, 63], ['1', '2', vert, 167]].map(([a, b, c, d]) => `<text x="${x + d}" y="${y + 78}" font-size="50" font-weight="700" fill="${c}" text-anchor="middle"><tspan x="${x + d}">${a}</tspan><tspan x="${x + d}" dy="72">${b}</tspan></text>`).join('');
  F['17-passage'] = T(400, 64, 'P turns kits into boxes', { s: 44 }) + boite(40, 230, 160, 110, '(3, 2)', bleu, ciel, 44) + Fl(212, 285, 272, 285) + mat(285, 190) + Fl(527, 285, 587, 285) + boite(600, 230, 160, 110, '(8, 7)', encre, '#f1f5fb', 44) +
    T(120, 400, 'kits (new)', { c: bleu, s: 34 }) + T(680, 400, 'boxes (old)', { s: 34 }) + T(400, 440, 'P', { s: 50 }) + T(400, 520, 'column 1 = contents of one kit p₁', { c: bleu, s: 34 }) + T(400, 565, 'column 2 = contents of one kit p₂', { c: vert, s: 34 });
  F['18-retour'] = T(400, 64, 'two directions, two matrices', { s: 42 }) + boite(40, 230, 230, 130, '(3, 2)', bleu, ciel, 52) + boite(530, 230, 230, 130, '(8, 7)', encre, '#f1f5fb', 52) + Fl(285, 265, 515, 265) + Fl(515, 325, 285, 325, violet) +
    T(400, 240, 'P', { s: 50 }) + T(400, 385, 'P⁻¹', { c: violet, s: 50 }) + T(155, 415, 'kits (new)', { c: bleu, s: 38 }) + T(645, 415, 'boxes (old)', { s: 38 }) + T(400, 520, 'there and back: P⁻¹ · P = I', { s: 42 });
}
{
  const bloc = (x, c, f, t) => Bx(x, 130, 150, 270, f, c) + `<text x="${x + 75}" y="200" font-size="50" font-weight="700" fill="${c}" text-anchor="middle">${t.map((n, j) => `<tspan x="${x + 75}" dy="${j ? 78 : 0}">${n}</tspan>`).join('')}</text>`;
  F['19-invisible'] = T(400, 64, 'readings in the new basis', { s: 42 }) + T(130, 282, 'A · P =', { s: 50 }) + bloc(260, bleu, ciel, [1, 0, 1]) + bloc(430, vert, menthe, [1, 1, 0]) + bloc(600, rouge, peche, [0, 0, 0]) +
    T(335, 455, 'y₁', { c: bleu, s: 46 }) + T(505, 455, 'y₂', { c: vert, s: 46 }) + T(675, 455, 'y₃', { c: rouge, s: 46 }) + T(420, 530, 'seen', { c: bleu, s: 42 }) + T(675, 530, 'not seen', { c: rouge, s: 42 });
}
{
  const R = repere(-1, 7, -0.5, 5.5, { x: 40, y: 50, l: 680, h: 510 });
  const [o, u, w] = [R.p(0, 0), R.p(4, 2), R.p(3, 4)];
  F['20-orthogonalite'] = Fl(...o, ...u, bleu, 9) + Fl(...u, ...w, rouge, 9) + Fl(...o, ...w, encre, 9) + droit(u, [o[0] - u[0], o[1] - u[1]], [w[0] - u[0], w[1] - u[1]], 32) +
    T((o[0] + u[0]) / 2 + 20, (o[1] + u[1]) / 2 + 52, 'u = (4, 2)', { ...S, c: bleu, s: 42 }) + T((u[0] + w[0]) / 2 + 24, (u[1] + w[1]) / 2, 'v = (−1, 2)', { ...S, c: rouge, s: 42 }) + T((o[0] + w[0]) / 2 - 30, (o[1] + w[1]) / 2 - 16, 'u + v', { ...G, s: 42 }) +
    T(60, 66, 'u · v = −4 + 4 = 0', { ...S, s: 44 });
}
{
  const R = repere(-3.4, 12.6, -2, 10, { x: 0, y: 0, l: 800, h: 600 });
  const s = projection(45, 0), L = (t) => R.p(t * s.u.x, t * s.u.y), b = R.p(B.x, B.y), o = R.p(0, 0);
  F['21-droite'] = Lg(...L(-1.5), ...L(12.4), bleu, 7) + [4, 7.07, 10].map((t) => Lg(...L(t), ...b, rouge, 4, '4 13')).join('') + [4, 7.07, 10].map((t) => Pt(...L(t), bleu, 14)).join('') + Fl(...o, ...b, encre, 8) + Pt(...o, encre, 11) +
    T(b[0] + 14, b[1] - 14, 'b', { ...S, s: 50 }) + T(o[0] - 18, o[1] - 22, '0', { s: 42 }) + T(440, 565, 'which point is closest to b?', { ...S, a: 'middle', s: 42 });
  const q = R.p(s.p.x, s.p.y), k = L(10.6);
  F['23-erreur'] = aire([q, k, b], peche) + Lg(...L(-1.5), ...L(12.4), bleu, 7) + Lg(...q, ...b, rouge, 9) + Lg(...k, ...b, gris, 7, '12 13') + droit(q, [k[0] - q[0], k[1] - q[1]], [b[0] - q[0], b[1] - q[1]], 32) + Pt(...q, bleu, 15) + Pt(...k, bleu, 15) + Pt(...b, encre, 15) +
    T(b[0] + 6, b[1] - 24, 'b', { s: 50 }) + T(q[0] - 10, q[1] + 52, 'p', { c: bleu, s: 50 }) + T(k[0] + 8, k[1] + 54, 'q', { c: bleu, s: 50 }) + T((q[0] + b[0]) / 2 - 22, (q[1] + b[1]) / 2 + 12, 'e', { ...G, c: rouge, s: 50 }) + T((k[0] + b[0]) / 2 + 24, (k[1] + b[1]) / 2 - 8, 'longer', { ...S, c: gris, s: 42 }) +
    T(400, 575, 'any other point q is farther', { s: 42 });
}
{
  const R = repere(9.2, 17.2, 20, 26, { x: 0, y: 0, l: 800, h: 600 });
  const [p, b] = [R.p(12, 24), R.p(14, 23)], bord = (x) => R.p(x, 2 * x);
  F['22-projection'] = Lg(...bord(10.15), ...bord(12.85), bleu, 8) + Fl(...p, ...b, rouge, 9) + droit(p, [bord(11)[0] - p[0], bord(11)[1] - p[1]], [b[0] - p[0], b[1] - p[1]], 34) + Pt(...p, bleu, 15) + Pt(...b, encre, 15) +
    T(p[0] - 34, p[1] + 2, 'p = (12, 24)', { ...G, c: bleu, s: 40 }) + T(b[0] + 26, b[1] + 14, 'b = (14, 23)', { ...S, s: 40 }) + T((p[0] + b[0]) / 2 + 24, (p[1] + b[1]) / 2 - 20, 'e = (2, −1)', { ...S, c: rouge, s: 40 }) +
    T(R.X(10.4) + 34, R.Y(20.6), 'line of t · (1, 2)', { ...S, c: bleu, s: 40 });
}
{
  const E = espace(155, 380, 80);
  const [o, p] = [E.plan(0, 0), E.plan(0.7, 3)], b = [p[0] + 0.4 * 115, p[1] - 1.6 * 115];
  F['24-plan'] = plan(E, -1.1, 1.9, -0.8, 4.1) + droit(p, [90, 13], [b[0] - p[0], b[1] - p[1]], 30) + Lg(...b, ...p, rouge, 9) + Pt(...b, encre, 15) + Pt(...p, bleu, 15) + Pt(...o, encre, 11) + T(o[0], o[1] - 22, '0', { s: 40 }) +
    T(b[0] - 26, b[1] + 12, 'read: (13.3, 15, −2)', { ...G, s: 38 }) + T(p[0] - 24, p[1] + 14, '(13.2, 15.1, −1.9)', { ...G, c: bleu, s: 38 }) + T(b[0] + 10, (b[1] + p[1]) / 2 + 10, 'e', { ...S, c: rouge, s: 48 }) + T(400, 575, 'nearest possible readings (not to scale)', { s: 34, c: gris });
}
F['25-limite'] = T(400, 60, 'nearest readings, same doubt', { s: 42 }) + boite(260, 110, 280, 84, '(13.3, 15, −2)', encre, '#fff', 38) + Fl(400, 206, 400, 266, rouge) + boite(240, 280, 320, 84, '(13.2, 15.1, −1.9)', bleu, ciel, 34) +
  Fl(330, 376, 200, 446, gris) + Fl(470, 376, 600, 446, gris) + boite(40, 460, 290, 84, '(5.2, 8, 7.1)', encre, '#f1f5fb', 38) + boite(470, 460, 290, 84, '(6.2, 7, 8.1)', encre, '#f1f5fb', 38) + T(400, 520, 'or?', { c: rouge, s: 48 }) + T(425, 246, 'project', { ...S, c: rouge, s: 38 });
F['26-reconstruire'] = T(400, 62, 'three independent weighings', { s: 42 }) + boite(50, 120, 330, 90, '1 + 2 = 13', encre, '#f1f5fb', 46) + boite(50, 230, 330, 90, '2 + 3 = 15', encre, '#f1f5fb', 46) + boite(50, 340, 330, 90, '1 + 3 = 12', vert, menthe, 46) +
  Fl(400, 275, 500, 275) + boite(520, 220, 230, 110, '(5, 8, 7)', vert, menthe, 46) + T(635, 385, 'only answer', { c: vert, s: 38 }) + T(400, 530, '3 unknowns, rank 3', { s: 48, c: bleu });
export default F;
