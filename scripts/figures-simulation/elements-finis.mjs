import fs from 'node:fs';
import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche, doubleFleche } from './outils.mjs';
import { mailler, resoudre } from '../../src/lib/simulateurs/lecons/elements-finis.ts';

// Couleurs : maillage et solution calculée en bleu, solution exacte en vert, fonction de pesée et tentes en violet,
// chaud et erreurs en rouge. Nombres : src/lib/simulateurs/references/elements-finis.json.
const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/elements-finis.json', import.meta.url)));
const L = ref.lecon, F = {};
const S = { a: 'start' }, D = { a: 'end' };
const titre = (t, s = 40) => T(400, 58, t, { s });
const Pg = (pts, f, b = 'none', e = 3) => `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
/** Un seul élément texte pour plusieurs cases [x, y, texte, couleur]. */
const cases = (l, s = 38, c = encre) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${l.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const cercle = (x, y, R, f, b, e = 5) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;

/** Le mur en L, en épaisseurs de mur : (x0 ; y0) est le coin intérieur à l’écran, u l’épaisseur en pixels. */
const plan = (x0, y0, u) => (x, y) => [x0 + x * u, y0 - y * u];
const contour = [[-1, -1], [2, -1], [2, 0], [0, 0], [0, 2], [-1, 2]];
const mur = (p, f = ciel) => Pg(contour.map((c) => p(...c)), f) + Ch([p(2, 0), p(0, 0), p(0, 2)], rouge, 8) + Ch([p(-1, 2), p(-1, -1), p(2, -1)], bleu, 8);
const maille = (p, P, Tr, f = '#fff', b = bleu, e = 1.8) => Tr.map((t) => Pg(t.map((i) => p(...P[i])), f, b, e)).join('');
const trios = (l) => Array.from({ length: l.length / 3 }, (_, i) => l.slice(3 * i, 3 * i + 3));
const paires = (l, k) => Array.from({ length: l.length / 2 }, (_, i) => [l[2 * i] / k, l[2 * i + 1] / k]);
/** Triangulation de Delaunay, point après point (Bowyer et Watson). Les références ne gardent que les nœuds. */
function relier(P) {
  const Q = [...P, [-90, -80], [91, -79], [1, 95]], n = P.length;
  let S = [[n, n + 1, n + 2]];
  const dans = ([a, b, c], p) => {
    const [x, y, z, u, v, w] = [a, b, c].flatMap((i) => [Q[i][0] - p[0], Q[i][1] - p[1]]);
    return (x * x + y * y) * (z * w - v * u) - (z * z + u * u) * (x * w - v * y) + (v * v + w * w) * (x * u - z * y) > 1e-12;
  };
  P.forEach((p, k) => {
    const pris = S.filter((s) => dans(s, p)), cotes = pris.flatMap(([a, b, c]) => [[a, b], [b, c], [c, a]]);
    S = S.filter((s) => !pris.includes(s)).concat(cotes.filter(([a, b]) => !cotes.some(([c, d]) => c === b && d === a)).map(([a, b]) => [a, b, k]));
  });
  return S.filter((s) => s.every((i) => i < n));
}
/** Garde les triangles dont le centre est dans la pièce, et dont l’aire n’est pas nulle. */
const garder = (P, dedans) => ({ P, T: relier(P).filter((s) => { const [a, b, c] = s.map((i) => P[i]); return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) > 1e-6 && dedans((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3); }) });
const gaine = garder(paires(ref.images.gaine, 2000), (x, y) => Math.min(x, y) < 0 && Math.hypot(x - 1, y + 0.5) > 0.25);
const anneau = garder(paires(ref.images.anneau, 2000), (x, y) => Math.hypot(x, y) > 2);
const adapte = { P: paires(ref.images.adapte.P, 4096), T: trios(ref.images.adapte.T) };

{ // la pièce
  const p = plan(330, 335, 118), [cx, cy] = p(1, -0.5);
  F['01-piece'] = titre('a wall corner with a round duct') + mur(p) + cercle(cx, cy, 29.5, '#fff', encre) + T(470, 230, 'room', { ...S, c: rouge }) + T(470, 272, '20 °C', { ...S, c: rouge, s: 40 }) +
    T(180, 330, '5 °C', { ...D, c: bleu, s: 40 }) + T(395, 520, 'outside', { c: bleu }) + Fl(690, 330, cx + 40, cy - 12, encre, 5) + T(790, 300, 'duct, 10 cm', { ...D, s: 32 }) + T(400, 575, 'no square grid fits the circle', { s: 34 });
}
{ // ligne brisée
  const R = repere(0, 20, 0, 4.6, { x: 90, y: 100, l: 640, h: 340 }), u = (x) => 0.04 * x * (20 - x);
  F['02-ligne-brisee'] = titre('a broken line has no curvature') + R.axes + Ch(suite(0, 20, 60, (x) => R.p(x, u(x))), vert, 5, '14 10') + Ch([0, 5, 10, 15, 20].map((x) => R.p(x, u(x))), bleu, 7) +
    [5, 10, 15].map((x) => Pt(...R.p(x, u(x)), rouge, 13)).join('') + T(R.X(0), 482, '0') + T(R.X(10), 482, '10 cm') + T(R.X(20), 482, '20 cm') + T(410, 330, 'straight pieces: zero', { c: bleu, s: 32 }) + T(400, 535, 'at the kinks: not defined', { c: rouge }) + T(400, 580, 'dashed: exact temperature', { c: vert, s: 30 });
}
{ // peser
  const R = repere(0, 20, 0, 1.25, { x: 90, y: 330, l: 640, h: 170 }), Q = repere(0, 20, 0, 1500, { x: 90, y: 110, l: 640, h: 150 });
  F['03-peser'] = titre('weigh the equation with v') + Pg([Q.p(0, 0), Q.p(0, 1280), Q.p(20, 1280), Q.p(20, 0)], peche, rouge, 4) + Q.axes + T(410, 200, 'source p = 1,280 W/m³', { c: rouge }) +
    Pg([R.p(5, 0), R.p(10, 1), R.p(15, 0)], lilas, violet, 6) + R.axes + T(410, 460, 'v', { c: violet, s: 44 }) + T(R.X(5), 540, '5 cm', { s: 30 }) + T(R.X(15), 540, '15 cm', { s: 30 }) + T(400, 585, 'weighed source: 64 W/m²', { c: violet, s: 36 }) + T(120, 372, '1', { s: 30 }) + Lg(80, R.Y(1), 100, R.Y(1), gris, 4);
}
{ // par parties
  F['04-parties'] = titre('move one derivative onto v') + boite(60, 130, 300, 110, '−λ u″ · v', rouge, peche, 44) + T(210, 285, 'two on u, none on v', { s: 28 }) + Fl(380, 185, 440, 185) + boite(460, 130, 290, 110, 'λ u′ · v′', vert, menthe, 44) + T(605, 285, 'one on each', { s: 28 }) +
    Lg(100, 430, 700, 430, gris, 4) + Ch([[100, 430], [400, 340], [700, 430]], violet, 7) + Pt(100, 430, violet, 14) + Pt(700, 430, violet, 14) + T(400, 400, 'v', { c: violet, s: 42 }) + T(400, 500, 'v = 0 on both faces', { c: violet }) + T(400, 555, 'so the bracket disappears', { s: 34 });
}
{ // fonctions permises
  const cadre = (x, y, pts, ok, t, c) => Bx(x, y, 330, 205, '#fff', clair) + Lg(x + 30, y + 130, x + 300, y + 130, gris, 4) + pts.map((q) => Ch(q.map(([a, b]) => [x + 30 + a * 270, y + 130 - b * 90]), c, 7)).join('') + (ok ? coche(x + 295, y + 35) : croix(x + 295, y + 35, 14)) + T(x + 165, y + 185, t, { s: 30, c });
  F['05-forme-faible'] = titre('which v are allowed?') + cadre(50, 90, [suite(0, 1, 40, (a) => [a, 4 * a * (1 - a)])], 1, 'smooth', vert) + cadre(420, 90, [[[0, 0], [0.3, 1], [0.6, 0.35], [1, 0]]], 1, 'with kinks', vert) +
    cadre(50, 320, [[[0, 0], [0.45, 0.9]], [[0.45, 0.25], [1, 0]]], 0, 'with a jump', rouge) + cadre(420, 320, [[[0, 0.7], [0.5, 1], [1, 0]]], 0, 'not 0 on a held face', rouge) + T(400, 575, 'both faces are held at 20 °C here', { s: 32 });
}
{ // bords
  const c = (x, t1, t2, col, f) => Bx(x, 110, 340, 370, f, col) + T(x + 170, 160, t1, { c: col, s: 36 }) + T(x + 170, 450, t2, { c: col, s: 30 });
  const g = (x, y1, y2, y3, col, d = '') => Ch([[x + 50, y1], [x + 160, y2], [x + 270, y3]], col, 7, d) + [[50, y1], [160, y2], [270, y3]].map(([a, b]) => Pt(x + a, b, col, 10)).join('');
  F['06-bords'] = titre('two kinds of boundary') + c(40, 'held value', 'v = 0 there', violet, lilas) + c(420, 'given flux', 'v stays free there', vert, menthe) + g(40, 390, 300, 270, bleu) + g(420, 390, 300, 270, bleu) +
    Lg(90, 200, 90, 400, violet, 8) + Lg(690, 200, 690, 400, vert, 8) + Fl(745, 235, 698, 235, vert, 7) + T(122, 408, '0', { c: violet, ...S, s: 36 }) + T(668, 245, 'g', { ...D, c: vert, s: 42 }) + T(400, 530, 'insulated: g = 0,', { s: 34 }) + T(400, 575, 'so there is nothing to add', { s: 34 });
}
{ // tentes
  const R = repere(0, 20, 0, 1.2, { x: 90, y: 140, l: 640, h: 260 });
  const c = [violet, bleu, vert], f = [lilas, ciel, menthe];
  F['07-tente'] = titre('three nodes, three tents') + [0, 1, 2].map((i) => Pg([R.p(5 * i, 0), R.p(5 * i + 5, 1), R.p(5 * i + 10, 0)], f[i] + '99')).join('') + [0, 1, 2].map((i) => Ch([R.p(0, 0), R.p(5 * i, 0), R.p(5 * i + 5, 1), R.p(5 * i + 10, 0), R.p(20, 0)], c[i], 7)).join('') + R.axes +
    [0, 1, 2].map((i) => T(R.X(5 * i + 5), 165, `φ${'₁₂₃'[i]}`, { c: c[i], s: 44 })).join('') + T(60, R.Y(1) + 12, '1', { s: 34 }) + [0, 5, 10, 15, 20].map((x) => Pt(...R.p(x, 0), encre, 9)).join('') +
    T(R.X(0), 450, '0', { s: 32 }) + T(R.X(20), 450, '20 cm', { s: 32 }) + T(400, 520, '1 at its own node, 0 at the others', { s: 36 }) + T(400, 570, 'node spacing h = 5 cm', { s: 32 });
}
{ // somme
  const R = repere(0, 20, 0, 4.8, { x: 90, y: 110, l: 640, h: 330 }), U = [3, 4, 3], c = [violet, bleu, vert], f = [lilas, ciel, menthe];
  F['08-somme'] = titre('stretch the tents, then add') + U.map((v, i) => Pg([R.p(5 * i, 0), R.p(5 * i + 5, v), R.p(5 * i + 10, 0)], f[i] + '99', c[i], 4)).join('') + R.axes + Ch([0, 3, 4, 3, 0].map((v, i) => R.p(5 * i, v)), encre, 8) + U.map((v, i) => Pt(...R.p(5 * i + 5, v), encre, 12) + T(R.X(5 * i + 5) + (i - 1) * 42, R.Y(v) - 20, `${v}`, { s: 42 })).join('') +
    T(400, 500, 'u = 3 φ₁ + 4 φ₂ + 3 φ₃', { s: 40 }) + T(400, 560, 'heights are node values, in °C', { s: 32 });
}
{ // galerkin
  const M = [[64, -32, 0], [-32, 64, -32], [0, -32, 64]], X = (j) => 125 + j * 110, Y = (i) => 200 + i * 85;
  F['09-galerkin'] = titre('one tent, one equation') + Bx(60, 140, 350, 260, ciel, bleu) + cases(M.flatMap((l, i) => l.map((v, j) => [X(j), Y(i), String(v).replace('-', '−'), v ? bleu : gris])), 42) + T(445, 285, '·', { s: 50 }) + Bx(480, 140, 100, 260, menthe, vert) + cases([3, 4, 3].map((v, i) => [530, Y(i), v, vert]), 42) +
    T(615, 285, '=', { s: 46 }) + Bx(650, 140, 100, 260, peche, rouge) + cases([0, 1, 2].map((i) => [700, Y(i), 64, rouge]), 42) + T(235, 450, 'K', { c: bleu, s: 44 }) + T(530, 450, 'U', { c: vert, s: 44 }) + T(700, 450, 'b', { c: rouge, s: 44 }) + T(400, 545, 'check: 64 × 3 − 32 × 4 = 64', { s: 38 });
}
{ // projection
  F['10-meilleure'] = titre('the closest reachable function') + Pg([[60, 430], [560, 430], [740, 300], [240, 300]], ciel, bleu, 4) + Lg(200, 390, 480, 355, bleu, 8) + Lg(480, 355, 480, 130, rouge, 7) + Lg(200, 390, 480, 130, vert, 7) + Lg(200, 390, 330, 330, gris, 4) + Lg(480, 130, 330, 330, gris, 5, '12 10') +
    Ch([[455, 358], [455, 332], [480, 329]], encre, 4) + Pt(480, 130, vert, 14) + Pt(480, 355, bleu, 14) + Pt(330, 330, gris, 11) + T(505, 140, 'exact u', { ...S, c: vert }) + T(500, 250, 'error', { ...S, c: rouge }) + T(505, 372, 'uₕ', { ...S, c: bleu, s: 42 }) + T(362, 345, 'w', { c: gris, s: 36 }) + T(400, 490, 'plane: all broken lines on the mesh', { s: 34, c: bleu }) + T(400, 550, 'length: the energy norm', { s: 34 });
}
{ // entre les nœuds
  const R = repere(0, 20, 0, 4.6, { x: 90, y: 100, l: 640, h: 330 }), u = (x) => 0.04 * x * (20 - x), n = [0, 5, 10, 15, 20];
  F['11-moitie'] = titre('exact at the nodes, not between') + Pg([...suite(0, 20, 80, (x) => R.p(x, u(x))), ...n.toReversed().map((x) => R.p(x, u(x)))], peche) + R.axes + Ch(suite(0, 20, 80, (x) => R.p(x, u(x))), vert, 5) + Ch(n.map((x) => R.p(x, u(x))), bleu, 5) + n.map((x) => Pt(...R.p(x, u(x)), bleu, 11)).join('') +
    T(410, 330, 'largest gap: 0.25 °C', { c: rouge }) + T(400, 490, 'relative error, energy norm', { s: 32 }) + T(400, 550, '25% → 12.5% → 6.25%', { s: 44, c: rouge });
}
{ // élément
  F['12-element'] = titre('one segment, four numbers') + Lg(140, 190, 660, 190, bleu, 10) + Pt(140, 190, bleu, 18) + Pt(660, 190, bleu, 18) + T(140, 140, 'left', { s: 34 }) + T(660, 140, 'right', { s: 34 }) + doubleFleche(160, 640, 235, gris) + T(400, 285, 'h = 5 cm') + T(215, 420, 'λ / h ×', { s: 46 }) + Bx(330, 325, 300, 165, ciel, bleu) +
    [[1, -1], [-1, 1]].map((l, i) => l.map((v, j) => T(405 + j * 150, 392 + i * 75, String(v).replace('-', '−'), { c: bleu, s: 48 })).join('')).join('') + T(400, 550, 'here λ / h = 32 W/(m²·K)', { s: 36 });
}
{ // assemblage
  const c = 76, x0 = 90, y0 = 110, col = [violet, bleu, vert, rouge], f = [lilas, ciel, menthe, peche];
  let s = Bx(x0 - 6, y0 - 6, 5 * c + 12, 5 * c + 12, '#fff', gris, 8);
  for (let k = 0; k < 4; k++) s += `<rect x="${x0 + k * c}" y="${y0 + k * c}" width="${2 * c}" height="${2 * c}" fill="${f[k]}" fill-opacity=".75" stroke="${col[k]}" stroke-width="5"/>`;
  s += cases([0, 1, 2, 3, 4].map((i) => [x0 + (i + 0.5) * c, y0 + (i + 0.5) * c + 12, i % 4 ? 2 : 1]), 36);
  F['13-assemblage'] = titre('add each block at its node numbers') + s + T(520, 170, '4 segments', S) + T(520, 220, '4 blocks', S) + Fl(700, 390, 400, 390, encre, 5) + T(520, 335, 'overlap:', S) + T(520, 375, '1 + 1 = 2', { ...S, s: 38 }) + T(400, 560, 'diagonal shown in units of λ / h', { s: 34 });
}
{ // raideur
  const t = [['symmetric', 'Kᵢⱼ = Kⱼᵢ'], ['sparse', 'neighbours only'], ['rows sum to 0', 'before the boundary'], ['positive definite', 'once a value is held']];
  F['14-raideur'] = titre('the stiffness matrix K') + t.map(([a, b], i) => Bx(60, 105 + i * 115, 680, 95, i % 2 ? menthe : ciel, i % 2 ? vert : bleu) + T(90, 164 + i * 115, a, { ...S, c: i % 2 ? vert : bleu, s: 38 }) + T(715, 164 + i * 115, b, { ...D, s: 32 })).join('');
}
{ // second membre
  const R = repere(0, 5, 0, 1700, { x: 180, y: 130, l: 440, h: 230 });
  F['15-second-membre'] = titre('share the heat of one segment') + Pg([R.p(0, 0), R.p(0, 1280), R.p(5, 1280), R.p(5, 0)], peche, rouge, 4) + T(400, 128, 'p, taken at the Gauss point', { s: 32, c: rouge }) + Lg(400, R.Y(1280), 400, R.Y(0), rouge, 4, '12 10') + Pt(400, R.Y(1280), rouge, 13) + T(290, 285, '64 W/m²', { s: 38 }) + Lg(180, 360, 620, 360, bleu, 9) + Pt(180, 360, bleu, 16) + Pt(620, 360, bleu, 16) +
    Fl(300, 385, 200, 450, encre) + Fl(500, 385, 600, 450, encre) + T(180, 500, '32', { s: 46, c: rouge }) + T(620, 500, '32', { s: 46, c: rouge }) + T(400, 565, 'half to each node, nothing lost', { s: 36 });
}
{ // masse
  const M = [[2, 1], [1, 2]];
  const barre = (y, t, v, c, f) => Bx(230, y, (v - 60) * 9, 46, f, c, 8) + T(250 + (v - 60) * 9, y + 36, `${v} ${t}`, { ...S, c, s: 32 });
  F['16-masse'] = titre('the mass matrix stores heat') + T(235, 198, 'ρc h / 6 ×', { s: 42 }) + Bx(380, 105, 260, 155, lilas, violet) + cases(M.flatMap((l, i) => l.map((v, j) => [445 + j * 130, 168 + i * 70, v, violet])), 46) + T(400, 325, 'cooling time of the slab, in minutes', { s: 32 }) +
    barre(350, 'full M', L.masse['4'][0], violet, lilas) + barre(415, 'exact', 84.4, vert, menthe) + barre(480, 'lumped M', L.masse['4'][1], bleu, ciel) + T(400, 575, '4 segments; bars start at 60', { s: 30 });
}
{ // maillage conforme
  const A = [[70, 440], [230, 470], [330, 380], [310, 200], [150, 160], [60, 290], [190, 320]], t = [[0, 1, 6], [1, 2, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6]];
  const x = 440, B = [[x, 440], [x + 300, 440], [x + 150, 300], [x + 150, 160]], m = [x + 150, 440];
  F['17-maillage'] = titre('triangles that fit together') + maille((a, b) => [a, b], A, t, ciel, bleu, 5) + A.map((p) => Pt(...p, bleu, 11)).join('') + coche(195, 520) + Pg([B[0], B[1], B[2]], ciel, bleu, 5) + Pg([[x, 440], m, [x + 75, 540]], menthe, vert, 5) + Pg([m, [x + 300, 440], [x + 225, 540]], menthe, vert, 5) + Pt(...m, rouge, 16) +
    Fl(x + 150, 225, x + 150, 418, rouge, 5) + T(x + 150, 165, 'hanging node', { c: rouge }) + T(x + 150, 205, 'on a side', { c: rouge, s: 32 }) + T(195, 575, 'whole sides match', { c: vert, s: 32 }) + croix(x + 150, 520, 14) + T(x + 150, 575, 'forbidden here', { c: rouge, s: 32 });
}
{ // pyramide
  const P = (x, y, z) => [400 + x * 190 + y * 95, 400 - y * 75 - z * 230], h = suite(0, 5, 5, (k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3) * 1.15]);
  const bas = h.map(([x, y]) => P(x, y, 0)), haut = P(0, 0, 1), ordre = [1, 2, 0, 3, 5, 4];
  F['18-pyramide'] = titre('in the plane, the tent is a pyramid') + Pg(bas, '#fff', gris, 4) + bas.map((b) => Lg(...P(0, 0, 0), ...b, clair, 4)).join('') + ordre.map((k) => Pg([haut, bas[k], bas[(k + 1) % 6]], (k === 4 ? peche : lilas) + 'cc', violet, 4)).join('') + bas.map((b) => Pt(...b, encre, 10)).join('') + Pt(...haut, violet, 14) +
    T(haut[0] + 30, haut[1] + 5, '1', { ...S, c: violet, s: 44 }) + T(130, 330, '0 on the rim', { s: 32 }) + T(400, 545, 'each face is flat:', { s: 34 }) + T(400, 585, 'one constant slope per triangle', { s: 34 });
}
{ // triangle de référence
  const M = [['1', '−½', '−½'], ['−½', '½', '0'], ['−½', '0', '½']];
  const t = (x, y, u, c, f, n) => Pg([[x, y], [x + u, y], [x, y - u]], f, c, 6) + cases([[x - 12, y + 34, n[0]], [x + u + 10, y + 34, n[1]], [x - 28, y - u + 5, n[2]]], 32);
  F['19-triangle'] = titre('one triangle, nine numbers') + t(90, 330, 120, bleu, ciel, ['1', '2', '3']) + t(330, 330, 200, bleu, ciel, ['1', '2', '3']) + Fl(235, 290, 300, 290, encre) + T(150, 410, '1 cm', { s: 32 }) + T(430, 410, '10 cm', { s: 32 }) + T(665, 200, 'same K', { s: 40, c: vert }) + T(665, 245, 'whatever', { s: 32 }) + T(665, 285, 'the size', { s: 32 }) +
    T(265, 520, 'K = λ ×', { s: 42 }) + Bx(360, 430, 330, 155, ciel, bleu) + cases(M.flatMap((l, i) => l.map((v, j) => [415 + j * 110, 472 + i * 46, v, bleu])), 36);
}
{ // essais
  const X = [365, 530, 690], Y = [190, 290, 390, 490], noms = ['correct K', 'one bad entry', 'K twice too big'], cols = ['rows', 'plane', 'source'];
  const v = [[1, 1, 1], [0, 0, 0], [1, 1, 0]];
  F['20-essais'] = titre('which test sees which fault?') + cols.map((t, j) => T(X[j], 130, t, { s: 34 })).join('') + noms.map((t, i) => Bx(35, Y[i] - 40, 730, 85, i === 2 ? peche : '#fff', i === 2 ? rouge : clair) + T(60, Y[i] + 14, t, { ...S, s: 32 }) + v[i].map((o, j) => (o ? coche(X[j], Y[i] + 2, i ? rouge : vert) : croix(X[j], Y[i] + 2, 15, encre))).join('')).join('') +
    T(400, 490, 'tick: the test passes', { s: 32 }) + T(400, 550, 'a source or a known heat flow reveals it', { s: 34, c: rouge });
}
{ // bords dans le plan
  const p = plan(250, 330, 120), q = p(1, -0.5);
  F['21-bords-plan'] = titre('what each side adds') + Pg(contour.map((k) => p(...k)), ciel) + Ch([p(2, 0), p(0, 0), p(0, 2)], rouge, 9) + Ch([p(-1, 2), p(-1, -1), p(2, -1)], bleu, 9) + Ch([p(-1, 2), p(0, 2)], vert, 9) + Ch([p(2, -1), p(2, 0)], vert, 9) + cercle(...q, 30, '#fff', vert, 8) +
    T(310, 170, 'held at 20 °C', { ...S, c: rouge }) + T(310, 210, 'values imposed', { ...S, c: rouge, s: 30 }) + T(60, 510, 'held at 5 °C: values imposed', { ...S, c: bleu, s: 34 }) + T(530, 345, 'cut ends', { ...S, c: vert }) + T(530, 385, 'and duct: no flux,', { ...S, c: vert, s: 30 }) + T(530, 425, 'nothing to write', { ...S, c: vert, s: 30 }) + T(400, 575, 'given flux g: g × length / 2 to each end', { s: 34 });
}
{ // angle calculé
  const p = plan(210, 330, 120), m = mailler(4, 'regulier'), R = (n) => resoudre(mailler(n, 'regulier')).flux;
  const l = [[40, R(2)], [160, R(4)], [640, R(8)]];
  F['22-angle'] = titre('heat lost by the corner') + maille(p, m.P.map(({ x, y }) => [x, y]), m.T) + T(300, 230, '20 °C', { ...S, c: rouge, s: 36 }) + T(270, 500, '5 °C', { c: bleu, s: 36 }) + T(625, 130, 'triangles, W/m', { s: 32 }) + cases(l.flatMap(([n, f], i) => [[540, 185 + i * 55, n], [680, 185 + i * 55, f.toFixed(2)]]), 38, bleu) +
    T(645, 370, `exact: ${L.exact}`, { s: 38, c: vert }) + T(400, 575, 'more triangles: closer, always from above', { s: 34 });
}
{ // aplatis
  const Q = repere(3, 7, 0, 60, { x: 110, y: 120, l: 380, h: 330 });
  const s = (k, c) => Ch(L.plats.map((v) => Q.p(Math.log2(v.rangees), v[k][1])), c, 7) + L.plats.map((v) => Pt(...Q.p(Math.log2(v.rangees), v[k][1]), c, 11)).join('');
  F['23-aplatis'] = titre('more triangles, larger error', 40) + Q.axes + s('decale', rouge) + s('droit', bleu) + T(300, 505, 'rows of triangles, 8 to 128', { s: 32 }) + T(60, 105, 'error, %', { ...S, s: 30 }) + T(95, Q.Y(50) + 10, '50', { ...D, s: 30 }) + T(95, Q.Y(0) + 10, '0', { ...D, s: 30 }) + Lg(100, Q.Y(50), 120, Q.Y(50), gris, 4) +
    Pg([[535, 230], [765, 230], [650, 208]], peche, rouge, 5) + T(650, 280, 'angle up to 173°', { c: rouge, s: 30 }) + Pg([[535, 420], [765, 420], [535, 398]], ciel, bleu, 5) + T(650, 470, 'right angle', { c: bleu, s: 30 }) + T(400, 570, 'flat is fine, a very wide angle is not', { s: 36 });
}
{ // question du simulateur
  const p = plan(320, 340, 130), m = mailler(8, 'regulier');
  F['24-ou'] = titre('640 triangles: where is the error?') + maille(p, m.P.map(({ x, y }) => [x, y]), m.T, '#fff', bleu, 1.5) + T(420, 200, 'room, 20 °C', { ...S, c: rouge }) + T(385, 525, 'outside, 5 °C', { c: bleu }) + T(690, 320, '?', { s: 90, c: violet }) + T(90, 520, '?', { s: 90, c: violet }) + T(100, 230, '?', { s: 90, c: violet }) + T(400, 580, 'predict, then try', { s: 36 });
}
{ // ordre
  const X = (i) => 160 + i * 85, Y = (v) => 480 - (Math.log10(v) + 1.3) * 115;
  const c = (k, col) => Ch(L.ordre.map((v, i) => [X(i), Y(v[k])]), col, 6) + L.ordre.map((v, i) => Pt(X(i), Y(v[k]), col, 11)).join('');
  F['25-ordre'] = titre('sides halved four times') + Lg(120, 480, 540, 480, gris, 4) + Lg(120, 100, 120, 480, gris, 4) + [0.1, 1, 10].map((v) => Lg(120, Y(v), 540, Y(v), clair, 3) + T(108, Y(v) + 11, `${v}%`, { ...D, s: 30 })).join('') + c('energie', rouge) + c('moyenne', bleu) + T(560, 195, 'energy: ÷ 2', { ...S, c: rouge, s: 34 }) + T(560, 235, '38% → 2.6%', { ...S, c: rouge, s: 30 }) + T(560, 380, 'values: ÷ 4', { ...S, c: bleu, s: 34 }) + T(560, 420, '16% → 0.075%', { ...S, c: bleu, s: 30 }) +
    T(330, 525, 'smaller triangles →', { s: 32 }) + T(400, 580, 'smooth solution, no very wide angle', { s: 34 });
}
{ // coin rentrant
  const x = 240, y = 300, R = 175, a = (k) => [x + R * Math.cos(k), y - R * Math.sin(k)], arc = suite(-1.5 * Math.PI, 0, 60, a);
  const Q = repere(0, 10, 0, 5, { x: 520, y: 150, l: 230, h: 240 });
  F['26-coin'] = titre('a corner that enters the wall') + Pg([[x, y], ...arc], ciel) + Ch([a(0), [x, y], a(Math.PI / 2)], rouge, 8) + [30, 70, 115].map((d) => { const q = (R / d) ** (2 / 3), k0 = 1.5 * Math.asin(1 / q); return Ch(suite(k0, 1.5 * Math.PI - k0, 60, (k) => { const e = d / Math.sin((2 / 3) * k) ** 1.5; return [x + e * Math.cos(k), y + e * Math.sin(k)]; }), bleu, 4); }).join('') + Pt(x, y, rouge, 13) +
    T(300, 230, 'room', { ...S, c: rouge }) + T(90, 150, '270°', { s: 38 }) + Q.axes + Ch(suite(0.09, 10, 80, (d) => Q.p(d, Math.min(5, 1.7 * d ** (-1 / 3)))), rouge, 7) + T(635, 130, 'slope of T', { c: rouge, s: 32 }) + T(635, 430, 'distance to the corner', { s: 28 }) + T(400, 525, 'halved sides: flux error ÷ 2.5,', { s: 36 }) + T(400, 572, 'not ÷ 4', { s: 36, c: rouge });
}
{ // indice
  const A = [330, 130], B = [470, 440], C = [90, 330], E = [710, 250];
  F['27-indice'] = titre('look at the jump across a side') + Pg([A, B, C], ciel, bleu, 5) + Pg([A, B, E], menthe, vert, 5) + Lg(...A, ...B, rouge, 10) + Fl(190, 290, 300, 290, bleu, 9) + Fl(480, 270, 640, 270, vert, 9) + T(245, 345, '30 W/m²', { c: bleu, s: 32 }) + T(535, 325, '45 W/m²', { c: vert, s: 32 }) + T(400, 505, 'jump: 15 W/m²', { c: rouge, s: 42 }) + T(400, 565, 'in the true solution: 0', { s: 36 });
}
{ // adaptatif
  const p = plan(210, 320, 120), v = L.uniforme.at(-1), a = L.adaptatif.find((k) => k.ecart === v.ecart);
  F['28-adapter'] = titre('cut only where the index is high', 38) + maille(p, adapte.P, adapte.T, '#fff', bleu, 1.4) + T(265, 490, '287 unknowns', { c: bleu, s: 32 }) + T(630, 130, 'same flux error,', { s: 32 }) + T(630, 172, `${v.ecart.toFixed(2)} W/m`, { s: 38 }) + T(630, 260, v.inconnues.toLocaleString('en'), { s: 56, c: rouge }) + T(630, 300, 'cut everywhere', { s: 30, c: rouge }) + T(630, 385, `${a.inconnues}`, { s: 56, c: vert }) + T(630, 425, 'cut where needed', { s: 30, c: vert }) + T(400, 545, 'unknowns in the last mesh', { s: 34 }) + T(400, 588, 'whole loop, 14 meshes: 1,445', { s: 32, c: vert });
}
{ // comparaison
  const l = L.anneau[1], libre = L.anneau_libre[1], n = 8, m = 31, P = [], Tr = [];
  for (let a = 0; a <= m; a++) for (let k = 0; k <= n; k++) { const w = (a * Math.PI) / 2 / m, d = 2 + k / n; P.push([d * Math.cos(w), d * Math.sin(w)]); }
  for (let a = 0; a < m; a++) for (let k = 0; k < n; k++) { const q = a * (n + 1) + k; Tr.push([q, q + 1, q + n + 2], [q, q + n + 2, q + n + 1]); }
  const dessin = (x, M) => maille((a, b) => [x + a * 95, 385 - b * 95], M.P, M.T, '#fff', bleu, 1.4);
  F['29-comparer'] = titre('a curved wall: largest error') + dessin(65, anneau) + dessin(455, { P, T: Tr }) + T(205, 430, 'ordinary triangles', { s: 32 }) + T(205, 472, `${libre.erreurs[0]} to ${libre.erreurs[1]} °C`, { s: 38, c: bleu }) + T(600, 430, 'lined up on circles', { s: 32 }) + T(600, 472, `${l.elements[1].toFixed(4)} °C`, { s: 38, c: bleu }) +
    T(400, 530, `grid, true distances: ${l.corrige[1].toFixed(4)} °C`, { s: 34, c: vert }) + T(400, 578, `grid, staircase face: ${l.escalier[1].toFixed(1)} °C`, { s: 34, c: rouge });
}
{ // réponse
  const p = plan(200, 335, 115);
  F['30-reponse'] = titre('the answer for our part') + maille(p, gaine.P, gaine.T, '#fff', bleu, 1.8) + T(420, 160, '101.6 W/m', { ...S, s: 56, c: vert }) + T(420, 210, 'within about 0.1', { ...S, s: 34 }) + T(420, 262, 'per metre of height', { ...S, s: 32 }) + T(350, 525, 'faces held at 20 and 5 °C', { s: 34 }) + T(400, 575, `with air on both faces: ${L.gaine_air} W/m`, { s: 34, c: rouge });
}
export default F;
