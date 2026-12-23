import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche } from './outils.mjs';
import { decomposer, image } from '../../src/lib/simulateurs/lecons/svd-et-acp.ts';

// Couleurs : départ (V) en violet, étirements (D) en bleu, arrivée (U) en vert, bruit et ce qu’on jette en gris, faute en rouge.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const { cos, sin, sqrt, PI } = Math;
const plein = (t, f) => t.replace('fill="none"', `fill="${f}"`);
/** Un seul élément texte pour plusieurs cases [x, y, texte, couleur]. */
const rangees = (cases, { c = encre, s = 38, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const matrice = (xs, y0, pas, lignes, l, c = encre, s = 36) => {
  const [g, d, h, b] = [xs[0] - l, xs.at(-1) + l, y0 - pas * 0.75, y0 + pas * (lignes.length - 1) + pas * 0.4];
  return Ch([[g + 14, h], [g, h], [g, b], [g + 14, b]], c, 5) + Ch([[d - 14, h], [d, h], [d, b], [d - 14, b]], c, 5) + rangees(lignes.flatMap((q, i) => q.map((v, j) => [xs[j], y0 + i * pas, v])), { c, s });
};
// La matrice du chapitre 1 : A · v₁ = 2 · u₁ et A · v₂ = 0,5 · u₂.
const v1 = [0.8, 0.6], v2 = [-0.6, 0.8], u1 = [0.6, 0.8], u2 = [-0.8, 0.6];
/** Courbe a · cos + b · sin autour d’un centre, échelle k. */
const ovale = (cx, cy, k, a, b, c, f, e = 6) => plein(Ch(suite(0, 2 * PI, 120, (w) => [cx + k * (a[0] * cos(w) + b[0] * sin(w)), cy - k * (a[1] * cos(w) + b[1] * sin(w))]), c, e), f);
const fl = (cx, cy, k, a, c, e = 7) => Fl(cx, cy, cx + k * a[0], cy - k * a[1], c, e);
const fois = (a, m) => a.map((x) => x * m);
/** Valeurs singulières du programme 02-salle.py, en °C. */
const SALLE = [370.19, 86.73, 49.37, 9.25, 9.21, 9.17, 9.11, 9.08, 9.0, 8.99, 8.93, 8.87];
/** Composantes 1 à 3 du même programme, moyennes par carrés de 2 m, de −99 à 99 (signe : la plus grande coordonnée est positive). */
const CARTES = [[[97,88,80,72,66,59,54,51,46,43,40,37,35,33,31,30,28,27,26,26],[99,89,81,74,67,62,56,52,48,44,41,39,37,35,33,31,30,29,28,27],[95,85,76,69,63,57,52,47,43,40,37,35,33,30,29,27,25,23,21,20],[88,78,69,62,55,49,44,40,36,33,30,27,26,23,21,20,18,15,13,11],[82,73,64,57,51,44,39,35,30,28,24,22,20,18,16,15,11,8,3,2],[80,69,60,54,48,42,37,32,29,25,22,20,17,16,13,11,7,2,-1,-4],[79,69,61,53,46,41,35,32,28,25,21,18,16,14,13,9,6,2,-4,-7],[78,69,60,53,46,40,35,31,27,23,21,18,17,14,12,10,7,2,-2,-4],[78,69,60,52,46,40,36,30,27,24,21,18,16,14,12,10,8,5,2,-1],[78,69,60,52,46,41,36,31,28,24,21,19,16,14,12,10,9,6,4,3],[78,69,60,53,46,40,36,32,27,24,21,18,16,14,12,11,8,8,6,5],[79,68,60,53,45,41,36,31,27,24,20,18,16,14,12,11,10,8,7,7]],[[29,37,42,49,54,59,65,70,75,78,77,77,81,85,83,87,89,88,90,93],[36,42,51,59,64,66,71,74,81,83,85,88,91,91,96,96,97,99,99,98],[11,24,30,37,38,44,52,57,61,65,65,67,68,71,72,72,75,78,73,77],[-24,-13,-6,0,7,10,13,21,27,24,29,32,30,36,38,36,44,42,47,49],[-52,-39,-32,-26,-21,-15,-10,-8,-3,-4,3,2,7,6,7,12,15,20,25,27],[-62,-56,-46,-40,-33,-29,-24,-21,-17,-16,-12,-6,-8,-9,-3,-4,3,10,12,19],[-69,-62,-52,-45,-39,-34,-28,-22,-22,-22,-18,-16,-11,-11,-8,-7,-2,4,9,13],[-72,-62,-54,-47,-38,-35,-32,-27,-24,-18,-19,-16,-14,-11,-10,-8,-5,-1,8,9],[-68,-62,-55,-47,-42,-35,-31,-28,-22,-21,-18,-17,-14,-11,-10,-7,-5,-3,2,3],[-71,-63,-55,-44,-38,-34,-32,-26,-25,-20,-20,-16,-12,-12,-9,-9,-6,-4,0,-2],[-71,-62,-52,-49,-43,-37,-32,-28,-25,-20,-17,-16,-13,-10,-12,-9,-7,-5,-7,-4],[-73,-61,-56,-44,-38,-35,-33,-31,-22,-19,-18,-17,-14,-15,-12,-11,-7,-8,-9,-4]],[[-3,-1,-2,-4,-1,-3,-3,-2,-3,-3,-4,-3,-4,-4,-3,-4,-2,-6,-4,-2],[-2,-2,-3,-4,-2,-5,-3,-2,-3,-3,-5,-3,-5,-3,-6,-3,-2,-1,0,0],[-2,0,-3,-4,-3,-3,-1,-2,-3,-4,-4,-3,-5,-2,-2,-3,2,6,11,12],[1,0,-2,-1,-2,0,-1,-1,-1,0,-1,0,0,-3,-1,0,7,18,27,36],[2,0,1,2,0,0,1,1,0,-1,1,0,-2,0,1,6,16,35,54,65],[3,0,2,1,2,0,1,-1,1,1,1,1,-1,3,3,10,22,50,78,95],[1,2,2,1,3,3,-1,0,0,0,1,1,0,1,3,10,24,50,84,99],[1,1,2,1,1,-1,3,2,-1,3,2,1,1,3,2,9,20,45,68,83],[3,1,2,2,0,2,0,3,-1,1,0,-1,-2,0,1,7,15,27,44,53],[1,3,3,3,-1,1,2,1,1,2,1,2,-1,0,3,1,7,13,23,26],[3,2,1,1,1,2,1,1,1,0,1,0,-2,1,1,2,3,6,8,8],[4,1,3,0,1,2,0,2,0,0,-1,2,1,1,1,0,0,2,2,2]]];
/** Nuage de deux capteurs : tirage à graine fixe (générateur congruentiel, Box-Muller). */
const tirer = (() => { let g = 2026; const u = () => (g = (g * 48271) % 2147483647) / 2147483647; return () => { const [a, b] = [u(), u()]; return [sqrt(-2 * Math.log(a)) * cos(2 * PI * b), sqrt(-2 * Math.log(a)) * sin(2 * PI * b)]; }; })();
const NUAGE = (() => {
  // Le tirage est recentré, décorrélé et remis à l’échelle : ses variances sont exactement 0,064 et 0,016 °C² sur les deux axes.
  const n = 110, t = Array.from({ length: n }, tirer), moy = (f) => t.reduce((s, p) => s + f(p), 0) / n;
  const [ma, mb] = [moy((p) => p[0]), moy((p) => p[1])], a = t.map((p) => p[0] - ma), va = a.reduce((s, x) => s + x * x, 0);
  const g = a.reduce((s, x, i) => s + x * (t[i][1] - mb), 0) / va, b = t.map((p, i) => p[1] - mb - g * a[i]), vb = b.reduce((s, x) => s + x * x, 0);
  return a.map((x, i) => { const [p, q] = [x * sqrt((0.064 * (n - 1)) / va), b[i] * sqrt((0.016 * (n - 1)) / vb)]; return [(p + q) / sqrt(2), (p - q) / sqrt(2)]; });
})();

{ // la salle
  const k = 13.5, x0 = 130, y0 = 460, X = (x) => x0 + k * x, Y = (y) => y0 - k * y;
  let pts = ''; for (let i = 0; i < 40; i++) for (let j = 0; j < 25; j++) pts += `M${r(X(i))} ${r(Y(j))}h.1`;
  A['01-tableau'] = T(400, 55, '1000 thermometers in one hall', { s: 42 }) + Bx(X(-1), Y(25), 41 * k, 26 * k, '#ffffff', gris, 4) + `<path d="${pts}" stroke="${encre}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    Lg(X(-1), Y(-0.5), X(-1), Y(24.5), rouge, 16) + Lg(X(4), Y(-1), X(35), Y(-1), '#c98a00', 14) + Lg(X(40), Y(9), X(40), Y(15), bleu, 18) + `<g stroke="#fff" stroke-width="10" paint-order="stroke">${Bx(X(18.6), Y(16.4), 38, 38, violet, violet, 6)}</g>` +
    `<g transform="translate(85 290) rotate(-90)">${T(0, 0, 'heating', { c: rouge, s: 36 })}</g>` + T(X(19.5), 512, 'sunny windows', { c: '#8a5c00', s: 36 }) + `<g transform="translate(728 290) rotate(90)">${T(0, 0, 'door', { c: bleu, s: 36 })}</g>` + T(400, 572, 'a machine in the middle; 240 readings', { s: 36 });
}
{ // cercle, ovale
  const k = 105, [cx, dx, cy] = [170, 555, 300];
  A['02-cercle'] = T(400, 60, 'right angle in, right angle out', { s: 44 }) + ovale(cx, cy, k, v1, v2, gris, '#f1f5fb', 5) + fl(cx, cy, k, v1, violet) + fl(cx, cy, k, v2, violet) + Fl(300, cy + 130, 390, cy + 130, encre, 7) + T(345, cy + 110, 'A', { s: 42 }) +
    ovale(dx, cy, k, fois(u1, 2), fois(u2, 0.5), bleu, ciel, 5) + fl(dx, cy, k, fois(u1, 2), vert) + fl(dx, cy, k, fois(u2, 0.5), vert) + T(cx, 500, 'length 1 and 1', { c: violet, s: 38 }) + T(585, 555, 'length 2 and 0.5', { c: vert, s: 38 }) + T(cx + 112, cy - 78, 'v₁', { ...S, c: violet, s: 40 }) + T(cx - 78, cy - 100, 'v₂', { ...G, c: violet, s: 40 });
}
{ // A · v = σ · u
  const k = 105, p = (y, v, u, s, nv, nu, tv, tu) => fl(150, y, k, v, violet, 8) + T(270, y + 45, nv, { ...S, c: violet, s: 36 }) + Fl(440, y - 20, 540, y - 20, encre, 7) + T(480, y - 45, tv, { c: bleu, s: 40 }) + fl(620, y, k, fois(u, s), vert, 8) + T(620, y + 45, nu, { c: vert, s: 36 });
  A['03-valeurs'] = T(400, 60, 'two inputs, two stretches', { s: 44 }) + p(290, v1, u1, 2, 'v₁ = (0.8, 0.6)', '(1.2, 1.6)', 'σ₁ = 2').replace('x="270"', 'x="60"') + Lg(40, 365, 760, 365, clair, 5) + p(500, v2, u2, 0.5, 'v₂ = (−0.6, 0.8)', '(−0.4, 0.3)', 'σ₂ = 0.5').replace('x="270"', 'x="60"');
}
{ // trois gestes
  const k = 52, c = [[110, 215], [300, 215], [500, 215], [700, 215]], e1 = [1, 0], e2 = [0, 1];
  const n = (i, a, b, m, f, q) => ovale(...c[i], k, a, b, m, f, 5) + fl(...c[i], k, a, q, 6) + fl(...c[i], k, b, q, 6);
  A['04-svd'] = T(400, 60, 'turn, stretch, turn', { s: 48 }) + n(0, v1, v2, gris, '#f1f5fb', violet) + n(1, e1, e2, gris, '#f1f5fb', violet) + n(2, fois(e1, 2), fois(e2, 0.5), bleu, ciel, vert) + n(3, fois(u1, 2), fois(u2, 0.5), bleu, ciel, vert) +
    [[205, 'Vᵀ', violet], [392, 'D', bleu], [600, 'U', vert]].map(([x, t, q]) => Fl(x - 30, 350, x + 30, 350, q, 7) + T(x, 405, t, { c: q, s: 46 })).join('') + T(400, 490, 'A = U · D · Vᵀ', { s: 52 }) + T(400, 555, 'read it from right to left', { s: 36 });
}
{ // formes
  const k = 0.3, y = 170, b = (x, l, h, t, c, f, s = 44) => Bx(x, y, l, h, f, c, 4) + T(x + l / 2, y + h / 2 + 15, t, { c, s });
  A['05-rectangle'] = T(400, 60, 'any table, any shape', { s: 46 }) + b(20, 215, 90, 'A', encre, '#f1f5fb') + T(256, y + 60, '=', { s: 48 }) + b(280, 118, 90, 'U', vert, menthe) + b(412, 118, 90, 'D', bleu, ciel) + b(544, 236, 90, 'Vᵀ', violet, lilas) +
    rangees([[127, 310, '240 × 1000'], [405, 310, '240 × 240 each'], [662, 310, '240 × 1000', violet]], { s: 28 }) + boite(70, 375, 660, 76, 'at most 240 stretches', bleu, ciel, 42) + T(400, 530, 'D: zeros off the diagonal', { s: 38 });
}
{ // signes
  const k = 105, p = (x, y, a, c, d) => (d ? Lg(x, y, x + (k - 24) * a[0], y - (k - 24) * a[1], c, 6, '12 12') + Fl(x + (k - 14) * a[0], y - (k - 14) * a[1], x + k * a[0], y - k * a[1], c, 6) + Pt(x, y, encre, 9) : fl(x, y, k, a, c, 8));
  A['06-signe'] = T(400, 60, 'flip both arrows: same matrix A', { s: 44 }) + p(200, 260, v1, violet) + p(200, 260, fois(v1, -1), violet, 1) + p(560, 260, fois(u1, 1.4), vert) + p(560, 260, fois(u1, -1.4), vert, 1) + T(300, 190, 'v₁', { ...S, c: violet, s: 42 }) + T(125, 375, '−v₁', { ...G, c: violet, s: 42 }) + T(670, 150, 'u₁', { ...S, c: vert, s: 42 }) + T(455, 410, '−u₁', { ...G, c: vert, s: 42 }) +
    boite(60, 450, 680, 110, 'A·v₁ = 2·u₁ and A·(−v₁) = 2·(−u₁)', encre, '#f1f5fb', 35);
}
{ // deux couches
  A['07-couche'] = T(400, 60, 'a matrix is a sum of layers', { s: 44 }) + matrice([90, 200], 200, 80, [['0.96', '0.72'], ['1.28', '0.96']], 60, bleu, 38) + T(292, 245, '+', { s: 52 }) + matrice([385, 505], 200, 80, [['0.24', '−0.32'], ['−0.18', '0.24']], 66, gris, 38) + T(604, 245, '=', { s: 52 }) + matrice([672, 740], 200, 80, [['1.2', '0.4'], ['1.1', '1.2']], 36, encre, 34) +
    rangees([[145, 360, 'layer 1', bleu], [445, 360, 'layer 2', gris], [705, 360, 'A']], { s: 40 }) + T(400, 450, 'in each layer, the rows are parallel', { s: 38 }) + T(400, 530, '1.28 / 0.96 = 0.96 / 0.72', { c: bleu, s: 42 });
}
{ // l'image de départ
  const k = 13.2, x0 = (800 - 44 * k) / 2, y0 = 95;
  A['08-plaque'] = T(400, 60, '28 rows, 44 columns', { s: 44 }) + image(0).map((l, i) => l.map((v, j) => (v > 0 ? `<rect x="${r(x0 + j * k)}" y="${r(y0 + i * k)}" width="${k + 0.3}" height="${k + 0.3}" fill="${encre}" fill-opacity="${Math.round(v * 100) / 100}"/>` : '')).join('')).join('') + Bx(x0, y0, 44 * k, 28 * k, 'none', gris, 2) + T(400, 530, '0 is white, 1 is black', { s: 38 }) + T(400, 580, 'how many layers does it need?', { c: bleu, s: 38 });
}
{ // le premier abandonné
  const s = decomposer(0).s.slice(0, 10), h = (v) => v * 19, X = (i) => 85 + i * 65;
  A['09-meilleure'] = T(400, 60, 'keep 3 layers of the picture', { s: 44 }) + Lg(60, 470, 740, 470, gris, 5) + s.map((v, i) => Bx(X(i), 470 - h(v), 46, h(v), i < 3 ? bleu : '#c3ccd8', 'none', 3)).join('') + Bx(X(3), 470 - h(s[3]), 46, h(s[3]), peche, rouge, 3) +
    T(X(0) + 60, 180, 'σ₁ = 17.1', { ...S, c: bleu, s: 38 }) + T(X(3) - 6, 330, 'first one dropped: 4.25', { ...S, c: rouge, s: 38 }) + T(X(0) + 90, 520, 'kept', { c: bleu, s: 38 }) + T(X(6), 520, 'dropped', { c: gris, s: 38 }) + T(400, 580, 'largest error, over all inputs: 4.25', { c: rouge, s: 36 });
}
{ // choisir k
  const l = (y, t, u, c, f) => Bx(50, y, 700, 128, f, c) + T(400, y + 54, t, { c, s: 42 }) + T(400, y + 104, u, { s: 36 });
  A['10-combien'] = T(400, 60, 'how many layers? three questions', { s: 44 }) + l(100, 'allowed error', 'stop when the next σ is below it', bleu, ciel) + l(255, 'task', 'try it: is the answer still right?', vert, menthe) + l(410, 'noise', 'drop what noise alone could make', violet, lilas) + T(400, 585, 'no magic percentage', { c: rouge, s: 38 });
}
{ // centrer
  const o = [90, 500], m = [470, 235], P = Array.from({ length: 90 }, () => { const [a, b] = tirer(); return [m[0] + 62 * a - 14 * b, m[1] + 40 * a + 21 * b]; }).filter((p) => p[1] > 110), n = Math.hypot(m[0] - o[0], m[1] - o[1]);
  const mm = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length);
  A['11-centrer'] = T(400, 60, 'subtract the mean first', { s: 46 }) + Lg(o[0], 540, o[0], 100, gris, 4) + Lg(50, o[1], 740, o[1], gris, 4) + P.map((p) => Pt(...p, encre, 5)).join('') + Fl(...o, ...mm, rouge, 8) + Fl(mm[0], mm[1], mm[0] + 150, mm[1] + 97, bleu, 9) + Pt(...mm, violet, 13) +
    T(275, 440, 'not centred:', { ...S, c: rouge, s: 36 }) + T(275, 482, 'points at the mean', { ...S, c: rouge, s: 36 }) + T(740, 390, 'centred: along the cloud', { ...G, c: bleu, s: 36 }) + T(740, 545, 'sensor 1', { ...G, s: 34 }) + T(110, 130, 'sensor 2', { ...S, s: 34 }) + T(75, 545, '0', { s: 34 });
}
const nuage = (cx, cy, k, c = 5) => NUAGE.map(([a, b]) => Pt(cx + k * a, cy - k * b, encre, c)).join('');
const e = [1 / sqrt(2), 1 / sqrt(2)], f = [1 / sqrt(2), -1 / sqrt(2)];
{ // composantes
  const [cx, cy, k] = [270, 300, 280];
  A['12-composante'] = T(400, 60, 'the direction that varies most', { s: 44 }) + Lg(40, 500, 500, 500, gris, 4) + Lg(40, 500, 40, 100, gris, 4) + nuage(cx, cy, k) + fl(cx, cy, k, fois(e, 0.75), bleu, 9) + fl(cx, cy, k, fois(f, 0.42), vert, 9) +
    T(780, 170, 'component 1', { ...G, c: bleu, s: 40 }) + T(780, 222, '80 % of variance', { ...G, c: bleu, s: 34 }) + T(780, 390, 'component 2', { ...G, c: vert, s: 40 }) + T(780, 442, '20 %', { ...G, c: vert, s: 38 }) + T(270, 550, 'sensor A', { s: 36 }) + T(60, 115, 'sensor B', { ...S, s: 36 });
}
{ // score
  const [cx, cy, k] = [300, 330, 330], p = [0.5, 0.18], z = (p[0] + p[1]) / sqrt(2), q = fois(e, z), H = (a) => [cx + k * a[0], cy - k * a[1]];
  A['13-score'] = T(400, 60, 'one number instead of two', { s: 46 }) + Ch([H(fois(e, -0.85)), H(fois(e, 0.95))], bleu, 6) + nuage(cx, cy, k, 4).replaceAll(encre, '#a9b4c2') + Lg(...H(p), ...H(q), rouge, 6, '12 10') + Lg(...H([0, 0]), ...H(q), vert, 11) + Pt(...H(p), encre, 13) + Pt(...H(q), vert, 13) + Pt(...H([0, 0]), violet, 13) +
    T(500, 262, '(0.50, 0.18) °C', { ...S, s: 38 }) + T(330, 150, 'z = 0.48 °C', { ...G, c: vert, s: 40 }) + T(H([0, 0])[0] + 22, H([0, 0])[1] + 38, 'mean', { ...S, c: violet, s: 38 }) + T(520, 400, 'lost: 0.23 °C', { ...S, c: rouge, s: 38 }) + T(400, 575, 'z: position along component 1', { c: vert, s: 38 });
}
{ // unités
  const l = (y, t, a, b, c, fd) => T(40, y + 45, t, { ...S, s: 34 }) + Bx(330, y, 420, 64, '#f1f5fb', clair, 6) + Bx(330, y, 420 * a, 64, fd, c, 6) + T(345, y + 45, b, { ...S, c: c, s: 34 });
  A['14-reduire'] = T(400, 55, 'what fills component 1?', { s: 44 }) + T(540, 112, 'share of variance', { s: 34 }) + l(135, 'pressure in hPa', 0.795, 'humidity 80 %', bleu, ciel) + l(235, 'pressure in Pa', 0.9996, 'pressure 99.96 %', rouge, peche) + l(335, 'standardised', 0.6, 'T and H 60 %', vert, menthe) + T(400, 480, 'same weather, other units', { c: rouge, s: 40 }) + T(400, 550, 'divide each column by its s', { c: vert, s: 40 });
}
{ // valeurs singulières de la salle
  const h = (v) => v * 0.9, X = (i) => 95 + i * 130;
  A['15-salle'] = T(400, 60, 'the stretches of the hall, in °C', { s: 44 }) + Lg(60, 480, 740, 480, gris, 5) + SALLE.slice(0, 5).map((v, i) => Bx(X(i), 480 - h(v), 80, h(v), i < 3 ? bleu : '#c3ccd8', 'none', 3) + T(X(i) + 40, 480 - h(v) - 16, v.toFixed(1), { c: i < 3 ? bleu : gris, s: 38 })).join('') + T(X(0) + 105, 200, '87.6 % of the variance', { ...S, c: bleu, s: 40 }) + T(400, 550, '3 components: 94 %', { c: bleu, s: 42 });
}
{ // cartes
  const k = 11.6, carte = (x0, m) => m.map((l, j) => l.map((v, i) => `<rect x="${r(x0 + i * k)}" y="${r(210 + (11 - j) * k)}" width="${k + 0.4}" height="${r(k + 0.4)}" fill="${v >= 0 ? bleu : rouge}" fill-opacity="${r(Math.min(1, Math.abs(v) / 99) * 100) / 100}"/>`).join('')).join('') + Bx(x0, 210, 20 * k, 12 * k, 'none', gris, 2);
  A['16-interpreter'] = T(400, 60, 'three patterns seen from above', { s: 44 }) + [15, 284, 553].map((x, i) => carte(x, CARTES[i]) + T(x + 116, 180, `component ${i + 1}`, { s: 34 })).join('') + T(131, 400, 'heating…', { c: rouge, s: 36 }).replace(rouge, encre) + T(400, 400, 'sun…', { s: 36 }) + T(669, 400, 'door…', { s: 36 }) + T(400, 480, 'no map is one pure cause', { c: rouge, s: 38 }) + T(400, 550, 'blue: +, orange: −', { s: 34 });
}
{ // cercle
  const [cx, cy, R] = [260, 310, 165], n = 24;
  A['17-courbe'] = T(400, 60, 'one angle, two components', { s: 46 }) + Lg(50, cy, 480, cy, clair, 5) + Lg(cx, 110, cx, 520, clair, 5) + Array.from({ length: n }, (_, i) => Pt(cx + R * cos((2 * PI * i) / n), cy - R * sin((2 * PI * i) / n), encre, 9)).join('') + fl(cx, cy, 1, [110, 0], bleu, 8) + fl(cx, cy, 1, [0, 110], vert, 8) +
    T(488, 210, 'component 1: 50 %', { ...S, c: bleu, s: 32 }) + T(488, 280, 'component 2: 50 %', { ...S, c: vert, s: 32 }) + T(500, 390, 'yet one angle', { ...S, c: rouge, s: 38 }) + T(500, 440, 'says it all', { ...S, c: rouge, s: 38 }) + T(400, 575, 'PCA only knows straight axes', { s: 40 });
}
{ // noyau
  A['18-noyau'] = T(400, 60, 'two loads, one set of readings', { s: 44 }) + boite(40, 130, 300, 90, '(5, 8, 7) kg', violet, lilas, 40) + boite(40, 300, 300, 90, '(6, 7, 8) kg', violet, lilas, 40) + Fl(350, 180, 455, 240, encre, 7) + Fl(350, 340, 455, 280, encre, 7) + boite(465, 215, 300, 90, '(13, 15, −2)', vert, menthe, 40) + T(400, 470, 'stretches: 1.73, 1.73 and 0', { c: bleu, s: 42 }) + T(400, 545, 'direction (1, −1, 1) is crushed', { c: rouge, s: 40 });
}
{ // pseudo-inverse
  const l = (y, a, b, c, f) => boite(110, y, 220, 76, a, bleu, ciel, 42) + Fl(350, y + 38, 450, y + 38, encre, 7) + boite(470, y, 220, 76, b, c, f, 42);
  A['19-pseudo-inverse'] = T(400, 60, 'undo each stretch, except zero', { s: 44 }) + rangees([[220, 125, 'in A', bleu], [580, 125, 'in A⁺', vert]]) + l(145, '× 1.73', '÷ 1.73', vert, menthe) + l(245, '× 1.73', '÷ 1.73', vert, menthe) + l(345, '× 0', '× 0', rouge, peche) + T(400, 510, 'A⁺ = V · D⁺ · Uᵀ', { s: 50 }) + T(400, 570, 'the lost direction stays at 0', { c: rouge, s: 36 });
}
{ // plus petite norme, à l'échelle dans le plan de x⁺ et (1, −1, 1)
  const k = 27, n = sqrt(3), X = (t) => 230 + t * n * k, Y = 150, o = [230, Y + 11.631 * k];
  A['20-petite-norme'] = T(400, 60, 'the shortest of all the answers', { s: 44 }) + Lg(60, Y, 760, Y, violet, 6) + Fl(...o, 230, Y + 8, vert, 9) + Lg(...o, X(4), Y, gris, 5, '14 12') + Lg(...o, X(8), Y, gris, 5, '14 12') + Ch([[230, Y + 28], [258, Y + 28], [258, Y]], vert, 4) + Pt(230, Y, vert, 13) + Pt(X(4), Y, violet, 11) + Pt(X(8), Y, violet, 11) + Pt(...o, encre, 12) +
    T(745, 125, 'same readings all along this line', { ...G, c: violet, s: 34 }) + T(210, 320, '11.6', { ...G, c: vert, s: 42 }) + T(o[0] + 24, o[1] + 30, '0', { ...S, s: 40 }) + T(300, 270, '13.5', { ...S, s: 38 }).replace('x="300"', 'x="365"') + T(535, 270, '18.1', { ...S, s: 38 }) + T(400, 575, 'x⁺ = (3.77, 9.43, 5.67) kg', { c: vert, s: 42 });
}
const barres = (x0, base, v, c, k = 13) => v.map((w, i) => Bx(x0 + i * 72, w >= 0 ? base - w * k : base, 52, Math.abs(w) * k, c, 'none', 3)).join('') + rangees(v.map((w, i) => [x0 + i * 72 + 26, w >= 0 ? base - w * k - 12 : base - 12, String(w).replace('-', '−')]), { s: 32 });
{ // 10 grammes
  A['21-petite'] = T(400, 60, '10 grams more on one reading', { s: 46 }) + Lg(60, 420, 340, 420, gris, 4) + Lg(460, 420, 740, 420, gris, 4) + barres(95, 420, [5, 8, 7], bleu) + barres(495, 420, [15, -2, 17], rouge) + Fl(355, 330, 450, 330, encre, 8) + T(200, 500, 'before', { c: bleu, s: 40 }) + T(600, 500, 'after', { c: rouge, s: 40 }) + T(400, 570, 'masses in kg; 1 / 0.00033 ≈ 3000', { s: 38 });
}
{ // couper
  A['22-couper'] = T(400, 60, 'smallest stretch set to 0', { s: 46 }) + Lg(60, 380, 340, 380, gris, 4) + Lg(460, 380, 740, 380, gris, 4) + barres(95, 380, [3.67, 9.33, 5.67], vert, 20) + barres(495, 380, [3.67, 9.33, 5.66], vert, 20) + Fl(355, 280, 450, 280, encre, 8) + T(200, 440, 'before', { c: vert, s: 40 }) + T(600, 440, '10 g more', { c: vert, s: 40 }) + T(400, 515, 'stable, but not the true (5, 8, 7)', { c: rouge, s: 40 }) + T(400, 575, 'we gave up one direction', { s: 38 });
}
{ // seuils
  const X = (e10) => 110 + ((e10 + 16) / 17) * 600, y = 290;
  A['23-rang'] = T(400, 60, 'how small counts as zero?', { s: 46 }) + Lg(60, y, 750, y, gris, 6) + Pt(X(0.2386), y, bleu, 15) + Pt(X(Math.log10(0.00033)), y, bleu, 15) + T(X(0.2386) + 60, 180, '1.73 (twice)', { ...G, c: bleu, s: 36 }) + Lg(X(0.2386), 196, X(0.2386), y - 18, bleu, 4) + T(X(-3.48) + 22, y - 40, '0.00033', { ...G, c: bleu, s: 36 }) +
    Lg(X(-14.94), y - 50, X(-14.94), y + 60, encre, 6) + Lg(X(-1.76), y - 50, X(-1.76), y + 60, rouge, 6) + T(100, y + 105, 'NumPy: 10⁻¹⁵', { ...S, s: 34 }) + T(100, y + 160, 'rank 3', { ...S, s: 42 }) + T(745, y + 105, 'scales, 1 %: 0.017', { ...G, c: rouge, s: 34 }) + T(745, y + 160, 'rank 2', { ...G, c: rouge, s: 42 }) + T(400, 555, 'above the threshold, it counts', { s: 38 });
}
{ // carré
  const l = (y, a, b, c, f, m, t) => Bx(40, y, 720, 120, f, c) + T(70, y + 77, a, { ...S, c, s: 48 }) + T(250, y + 77, b, { ...S, s: 42 }) + m(700, y + 60);
  A['24-carre'] = T(400, 60, 'squaring erases the small one', { s: 44 }) + l(110, 'A', '1.41 and 10⁻⁸', bleu, ciel, coche) + Fl(400, 240, 400, 290, encre, 8) + T(430, 275, 'square', { ...S, s: 36 }) + l(300, 'Aᵀ·A', '2 and 10⁻¹⁶', rouge, peche, croix) + T(400, 490, '1 + 10⁻¹⁶ is stored as 1', { c: rouge, s: 42 }) + T(400, 560, 'so work on A itself', { s: 40 });
}
{ // seuil du bruit
  const R = repereLog(0.4, 12.6, 3, 500, { lx: false, z: { x: 110, y: 100, l: 630, h: 370 } });
  A['25-bruit'] = T(400, 55, 'what could noise alone make?', { s: 44 }) + Lg(110, R.Y(100), 740, R.Y(100), clair, 3) + R.axes + SALLE.map((v, i) => Bx(R.X(i + 1) - 16, R.Y(v), 32, 470 - R.Y(v), i < 3 ? bleu : '#a9b4c2', 'none', 2)).join('') + Ch([R.p(0.4, 10.02), R.p(12.6, 10.02)], rouge, 4) + T(R.X(12.4), R.Y(12.5), 'noise limit: 10 °C', { ...G, c: rouge, s: 38 }) + T(R.X(4), R.Y(130), '3 above the limit', { ...S, c: bleu, s: 40 }) +
    [10, 100].map((v) => T(100, R.Y(v) + 11, String(v), { ...G, s: 32 })).join('') + T(400, 520, 'stretches 1 to 12, in °C', { s: 36 }) + T(400, 575, 'the grey ones could be noise', { c: gris, s: 36 });
}
{ // réponse
  const l = (y, t, u, c, fd, m) => Bx(40, y, 720, 88, fd, c) + T(70, y + 58, t, { ...S, c, s: 40 }) + T(650, y + 58, u, { ...G, s: 36 }) + m(710, y + 44);
  A['26-reponse'] = T(400, 60, '1000 sensors, 3 visible patterns', { s: 44 }) + l(100, 'component 1', '370 °C', bleu, ciel, coche) + l(200, 'component 2', '87 °C', bleu, ciel, coche) + l(300, 'component 3', '49 °C', bleu, ciel, coche) + l(400, 'the machine, alone', '4 °C', rouge, peche, croix) + T(400, 545, 'below 10 °C: hidden, not absent', { c: rouge, s: 40 });
}
export default A;
