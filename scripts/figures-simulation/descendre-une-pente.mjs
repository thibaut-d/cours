import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { armijo, cout, descendre, glisser, gradient } from '../../src/lib/simulateurs/lecons/descendre-une-pente.ts';

// Couleurs : coût et courbes en bleu, minimum en vert, descente en violet, échec en rouge.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const { cos, sin, sqrt, log, log10, exp, PI, hypot, max } = Math;
const forme = (p, f, c = 'none', e = 4) => Ch([...p, p[0]], c, e).replace('fill="none"', `fill="${f}"`);
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur, taille]. */
const morceaux = (l, { c = encre, s = 34, a = 'start' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k, q]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}${q ? ` font-size="${q}"` : ''}>${t}</tspan>`).join('')}</text>`;
const titre = (t, s = 44) => T(400, 58, t, { s });

/** Ligne de niveau fermée du bac : pour chaque x, les deux y qui donnent le coût C. */
function niveau(C) {
  const haut = [], bas = [];
  for (let x = 0.2; x < 13; x *= 1.002) {
    const b = C - 200 / x, d = b * b - 160000 * x;
    if (b > 0 && d >= 0) { haut.push([x, (b + sqrt(d)) / (200 * x)]); bas.push([x, (b - sqrt(d)) / (200 * x)]); }
  }
  return [...haut, ...bas.reverse()];
}
/** Trait coupé aux bords du repère. */
const coupe = (id, z, contenu) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`;
const traitNiveau = (R, C, c = gris, e = 4, t = (p) => p) => { const p = niveau(C).map((q) => R.p(...t(q))); return Ch([...p, p[0]], c, e); };
/** Carte des coûts, même échelle sur les deux axes. */
function carte(id, x0, x1, y0, y1, z, couts) {
  const R = repere(x0, x1, y0, y1, z);
  return { R, fond: coupe(id, z, couts.map((C) => traitNiveau(R, C)).join('')) + R.axes };
}
const ZC = { x: 90, y: 90, l: 420, h: 420 };
const grad = (R, xs, ys) => morceaux(xs.map((v) => [R.X(v), R.Y(R.y0) + 40, v]), { s: 30, c: gris, a: 'middle' }) + morceaux(ys.map((v) => [R.X(R.x0) - 14, R.Y(v) + 10, v]), { s: 30, c: gris, a: 'end' });
const carteBac = (id, couts = [610, 640, 700, 800, 950]) => { const c = carte(id, 0.2, 3.7, 0.4, 3.9, ZC, couts); c.R.x0 = 0.2; c.R.y0 = 0.4; return { ...c, axes: grad(c.R, [1, 2, 3], [1, 2, 3]) + T(530, 550, 'x (m)', { ...S, s: 30, c: gris }) + T(24, 84, 'y (m)', { ...S, s: 30, c: gris }) }; };

{ // le bac : x largeur des vitres, y longueur, z hauteur
  const o = [150, 460], ex = [230, 0], ey = [170, -110], ez = [0, -210];
  const P = (a, b, c) => [o[0] + a * ex[0] + b * ey[0] + c * ez[0], o[1] + a * ex[1] + b * ey[1] + c * ez[1]];
  A['01-bac'] = titre('two lengths to choose') +
    forme([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], '#e9edf3', gris) + forme([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], ciel, bleu) + forme([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], '#dfe5ee', gris) +
    forme([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], '#cfd7e3', gris) + forme([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], ciel, bleu).replace('fill="#e4efff"', 'fill="#e4efff" fill-opacity="0.85"') +
    T(265, 505, 'x', { s: 44, c: violet }) + T(485, 428, 'y', { s: 44, c: violet }) + T(122, 368, 'z', { s: 44, c: gris }) + T(265, 370, 'glass', { c: bleu, s: 36 }) + T(466, 300, 'steel', { c: encre, s: 34 }) +
    T(590, 175, 'open top', { ...S, s: 32, c: gris }) + T(590, 300, '2 m³', { ...S, s: 48 }) + T(590, 360, 'of water', { ...S, s: 34 }) + T(400, 570, 'choose x and y; the volume then fixes z', { s: 34 });
}
{ // trois parts du coût en (2 ; 2)
  const l = (y, n, d, v, c, f) => T(50, y - 14, n, { ...S, s: 34, c }) + Bx(50, y, v * 0.95, 56, f, c, 6) + T(66 + v * 0.95, y + 41, `${d} = €${v}`, { ...S, s: 34, c });
  A['02-cout'] = titre('one setting, one cost') + T(400, 108, 'x = 2 m, y = 2 m', { s: 36 }) + l(180, 'steel bottom', '100 · x · y', 400, encre, '#e9edf3') + l(305, 'two steel sides', '200 / x', 100, violet, lilas) + l(430, 'two glass sides', '400 / y', 200, bleu, ciel) + T(400, 560, 'objective function: f(2, 2) = €700', { s: 38 });
}
{ // carte des coûts, sans marquer le creux
  const { R, fond, axes } = carteBac('c3', [620, 650, 700, 800, 950]);
  A['03-carte'] = titre('a map of the costs') + fond + axes + Pt(...R.p(2, 2), violet, 13) + halo(T(R.X(2) + 20, R.Y(2) + 40, '€700', { ...S, c: violet, s: 34 })) + Pt(...R.p(3, 3), rouge, 13) + halo(T(R.X(3) - 20, R.Y(3) + 42, '€1,100', { c: rouge, s: 34 })) +
    morceaux([[540, 200, 'on one line,'], [540, 244, 'the same cost']]) + morceaux([[540, 350, 'goal: the'], [540, 394, 'lowest point']], { c: vert });
}
{ // nombre d’essais
  const g = suite(0, 14, 14, (i) => suite(0, 14, 14, (j) => Pt(70 + i * 14, 150 + j * 14, bleu, 4)).join('')).join('');
  const l = (y, n, v, c) => morceaux([[330, y, n], [570, y, v, c, 40]], { s: 36 });
  A['04-tout-essayer'] = titre('251 values for each setting') + g + T(168, 400, 'every 1 cm', { s: 34, c: bleu }) + l(180, '1 setting', '251', encre) + l(260, '2 settings', '63,001', encre) + l(340, '3 settings', '16 million', violet) + l(420, '10 settings', '10²⁴', rouge) + T(400, 540, 'each new setting multiplies the work by 251', { s: 36 });
}
const k = (x) => x ** 4 - 4 * x * x + x + 6;
const [kg, ks, kd] = [-1.473, 0.126, 1.347];
const RK = repere(-2.35, 2.25, -0.6, 12, { x: 60, y: 90, l: 680, h: 420 });
const courbeK = Ch(suite(-2.32, 2.2, 200, (x) => RK.p(x, k(x))), bleu, 7);
A['05-local'] = titre('two valleys, one lowest point') + RK.axes + courbeK + Pt(...RK.p(kg, k(kg)), vert, 15) + Pt(...RK.p(kd, k(kd)), violet, 15) + T(RK.X(kg), 555, 'global minimum', { c: vert, s: 34 }) + T(RK.X(kd), RK.Y(k(kd)) + 60, 'local minimum', { c: violet, s: 34 }) + T(RK.X(kd), RK.Y(k(kd)) + 100, 'only', { c: violet, s: 34 });
{ // existence
  const R = repere(0, 21, 0, 90, { x: 90, y: 100, l: 640, h: 390 });
  const c = (f) => suite(1.18, 20.5, 200, (x) => [x, f(x)]).filter((p) => p[1] <= 89).map((p) => R.p(...p));
  A['06-existence'] = titre('is there a lowest point at all?') + R.axes + Ch(c((x) => 100 / x), rouge, 7) + Ch(c((x) => 100 / x + 4 * x), bleu, 7) + Pt(...R.p(5, 40), vert, 14) + T(R.X(5.3), R.Y(40) + 52, 'lowest: €40 at 5 cm', { ...S, c: vert, s: 32 }) + T(R.X(8.3), R.Y(74), 'heat + insulation', { c: bleu, s: 34 }) + T(R.X(14.9), R.Y(16), 'heat only: keeps falling', { c: rouge, s: 32 }) + T(730, 540, 'thickness x (cm)', { ...G, s: 32, c: gris }) + T(30, 88, '€ per year', { ...S, s: 30, c: gris });
}
{ // gradient nul au minimum
  const { R, fond, axes } = carteBac('c7');
  const f = [[2, 2], [1, 1], [2.6, 1.2], [0.75, 3], [2, 3.2]].map((p) => { const [a, b] = gradient(p), n = hypot(a, b); return Pt(...R.p(...p), violet, 8) + Fl(...R.p(...p), ...R.p(p[0] - (a / n) * 0.5, p[1] - (b / n) * 0.5), violet, 6); }).join('');
  A['07-gradient-nul'] = titre('where no arrow is left') + fond + axes + f + Pt(...R.p(1, 2), vert, 15) + morceaux([[540, 200, 'arrows:'], [540, 244, 'steepest way'], [540, 288, 'down']], { c: violet }) + morceaux([[540, 370, 'at (1, 2):'], [540, 414, 'gradient = 0'], [540, 458, 'cost: €600']], { c: vert });
}
{ // trois points plats
  const b = (x, f, t, c, F) => { const R = repere(-1.15, 1.15, -1.2, 1.2, { x, y: 160, l: 210, h: 260 }); return Bx(x - 10, 140, 230, 300, F, c) + Ch(suite(-1, 1, 60, (u) => R.p(u, f(u))), c, 7) + Lg(R.X(-0.5), R.Y(0), R.X(0.5), R.Y(0), gris, 5, '10 9') + Pt(...R.p(0, 0), encre, 12) + T(x + 105, 485, t[0], { c, s: 40 }) + T(x + 105, 530, t[1], { c, s: 32 }); };
  A['08-trois-plats'] = titre('three flat points, slope 0') + b(40, (u) => u * u, ['x²', 'a minimum'], vert, menthe) + b(295, (u) => -u * u, ['−x²', 'a maximum'], rouge, peche) + b(550, (u) => u ** 3, ['x³', 'neither'], violet, lilas) + T(400, 580, 'slope 0 alone does not decide', { s: 32 });
}
{ // condition nécessaire
  const R = repere(-1.2, 1.2, -0.75, 1.3, { x: 60, y: 100, l: 400, h: 380 });
  A['09-necessaire'] = titre('it passes the test, and fails') + T(260, 112, 'x² − y⁴, two slices', { s: 34 }) + Lg(...R.p(-1.2, 0), ...R.p(1.2, 0), clair, 4) + Ch(suite(-1.08, 1.08, 80, (u) => R.p(u, u * u)), bleu, 7) + Ch(suite(-0.9, 0.9, 80, (u) => R.p(u, -(u ** 4))), rouge, 7) + Pt(...R.p(0, 0), encre, 13) + T(R.X(-0.62), R.Y(0.86), 'along x', { c: bleu, s: 32, a: 'start' }) + T(260, 520, 'along y: it goes down', { c: rouge, s: 32 }) +
    boite(500, 150, 270, 80, 'gradient 0', vert, menthe, 34) + boite(500, 260, 270, 80, 'H: 2 and 0', vert, menthe, 34) + T(635, 385, 'no negative one', { s: 32 }) + boite(500, 420, 270, 80, 'no minimum', rouge, peche, 34) + T(400, 575, 'necessary, not sufficient', { s: 36 });
}
{ // condition suffisante : loupe sur la carte
  const c = (() => { const z = { x: 70, y: 100, l: 400, h: 400 }, R = repere(0.6, 1.4, 1.6, 2.4, z); return { R, s: coupe('c10', z, [601, 604, 609, 616].map((C) => traitNiveau(R, C, bleu, 5)).join('')) + Bx(z.x, z.y, z.l, z.h, 'none', gris, 4) }; })();
  const th = 0.5 * Math.atan2(200, 300), u = [cos(th), sin(th)], v = [-sin(th), cos(th)], m = 0.3;
  const axe = (d, l, col) => Lg(...c.R.p(1 - d[0] * l, 2 - d[1] * l), ...c.R.p(1 + d[0] * l, 2 + d[1] * l), col, 6);
  A['10-suffisante'] = titre('the cost rises in every direction', 42) + c.s + axe(u, 0.24, rouge) + axe(v, m, violet) + Pt(...c.R.p(1, 2), vert, 15) + T(500, 180, 'most curved:', { ...S, c: rouge, s: 34 }) + T(500, 226, '430 €/m²', { ...S, c: rouge, s: 40 }) + T(500, 310, 'least curved:', { ...S, c: violet, s: 34 }) + T(500, 356, '70 €/m²', { ...S, c: violet, s: 40 }) + T(500, 440, 'both positive:', { ...S, c: vert, s: 34 }) + T(500, 484, 'a local minimum', { ...S, c: vert, s: 34 }) + T(400, 560, 'close-up around x = 1 m, y = 2 m', { s: 34 });
}
{ // corde
  const g = (x, h, c, F, t) => { const R = repere(-1.7, 1.7, -0.7, 3, { x, y: 130, l: 320, h: 300 }); const [a, b] = [-1.35, 1.25], P = [R.p(a, h(a)), R.p(b, h(b))]; return Bx(x - 10, 110, 340, 340, F, c) + Ch(suite(-1.6, 1.6, 120, (u) => R.p(u, h(u))), bleu, 7) + Lg(...P[0], ...P[1], c, 6) + Pt(...P[0], c, 11) + Pt(...P[1], c, 11) + T(x + 160, 500, t[0], { c, s: 36 }) + T(x + 160, 545, t[1], { c, s: 32 }); };
  A['11-corde'] = titre('join two points of the curve') + g(50, (x) => x * x + 0.1, vert, menthe, ['convex', 'every chord is above']) + g(430, (x) => 0.8 * x ** 4 - 2 * x * x + 0.1 * x + 1.4, rouge, peche, ['not convex', 'the curve sticks out']);
}
{ // courbure partout
  const R = repere(-1.6, 1.6, -0.3, 2.7, { x: 60, y: 110, l: 420, h: 380 }), h = (x) => x * x;
  const e = (a) => 0.2 / sqrt(1 + a * a); // tangentes courtes : elles ne se touchent pas
  const tg = (a) => Lg(...R.p(a - e(a), h(a) - e(a) * 2 * a), ...R.p(a + e(a), h(a) + e(a) * 2 * a), violet, 6) + Pt(...R.p(a, h(a)), violet, 9);
  A['12-courbure'] = titre('the slope never goes back down', 42) + Ch(suite(-1.6, 1.6, 100, (x) => R.p(x, h(x))), bleu, 7) + [-1.1, -0.5, 0, 0.5, 1.1].map(tg).join('') + T(510, 200, 'one variable:', { ...S, s: 34 }) + T(510, 246, 'f″ ≥ 0', { ...S, s: 42, c: violet }) + T(510, 340, 'several:', { ...S, s: 34 }) + T(510, 386, 'eigenvalues', { ...S, s: 38, c: violet }) + T(510, 430, 'of H ≥ 0', { ...S, s: 38, c: violet }) + T(400, 560, 'at every point, not only at the bottom', { s: 36 });
}
{ // minimum local = global : la corde
  const R = repere(-2.35, 2.25, -0.6, 12, { x: 60, y: 90, l: 680, h: 400 }), a = [kd, k(kd)], b = [kg, k(kg)];
  A['13-un-creux'] = titre('a convex curve has no second valley', 40) + Ch(suite(-2.32, 2.2, 200, (x) => R.p(x, k(x))), bleu, 7) + Lg(...R.p(...a), ...R.p(...b), rouge, 7) + Pt(...R.p(...a), violet, 14) + Pt(...R.p(...b), vert, 14) + T(R.X(0.1), R.Y(k(0.12)) - 26, 'the curve is above the chord', { c: rouge, s: 32 }) + T(400, 535, 'two valleys: some chord is below the curve,', { s: 34 }) + T(400, 578, 'so this curve is not convex', { s: 34 });
}
{ // zéro, un, une infinité
  const b = (x, dessin, t, c, F) => Bx(x, 120, 235, 280, F, c) + dessin(repere(-1, 1, 0, 1, { x: x + 20, y: 145, l: 195, h: 230 })) + T(x + 117, 455, t[0], { c, s: 34 }) + T(x + 117, 498, t[1], { c, s: 34 });
  A['14-unique'] = titre('three convex functions') +
    b(25, (R) => Ch(suite(-1, 1, 60, (u) => R.p(u, u * u * 0.85 + 0.08)), bleu, 7) + Pt(...R.p(0, 0.08), vert, 13), ['one', 'lowest point'], vert, menthe) +
    b(282, (R) => Ch(suite(-1, 1, 200, (u) => R.p(u, 1.9 * max(0, Math.abs(u) - 0.42) ** 1.4 + 0.1)), bleu, 7) + Lg(...R.p(-0.42, 0.1), ...R.p(0.42, 0.1), vert, 13), ['infinitely', 'many'], violet, lilas) +
    b(540, (R) => Ch(suite(-0.9, 1, 60, (u) => R.p(u, 0.115 / (u + 1.02) + 0.02)), bleu, 7), ['none: it', 'keeps falling'], rouge, peche) + T(400, 565, 'convex does not mean one lowest point', { s: 36 });
}
{ // le bac en x, y puis en logarithmes
  const z1 = { x: 60, y: 130, l: 320, h: 320 }, z2 = { x: 440, y: 130, l: 320, h: 320 };
  const R1 = repere(0, 6, 0, 6, z1), R2 = repere(-1.35, 2.15, -0.65, 2.85, z2), ln = ([x, y]) => [log(x), log(y)];
  const v = [[1, 4], [4, 1]], n = (R, t, id, z) => coupe(id, z, [640, 720, 850, 1050].map((C) => traitNiveau(R, C, gris, 4, t)).join('')) + Bx(z.x, z.y, z.l, z.h, 'none', gris, 4);
  const corde = (R, t, m, c, txt) => Lg(...R.p(...t(v[0])), ...R.p(...t(v[1])), c, 6) + v.map((p) => Pt(...R.p(...t(p)), encre, 10)).join('') + Pt(...R.p(...m), c, 14) + halo(T(R.X(m[0]) + 16, R.Y(m[1]) - 18, txt, { ...S, c, s: 32 }));
  A['15-logarithme'] = titre('same tank, other axes') + n(R1, (p) => p, 'g15', z1) + n(R2, ln, 'd15', z2) + corde(R1, (p) => p, [2.5, 2.5], rouge, '€865') + corde(R2, ln, ln([2, 2]), vert, '€700') + T(220, 112, 'x and y', { s: 34 }) + T(600, 112, 'ln x and ln y', { s: 34 }) + T(220, 495, 'middle: above €775', { s: 32, c: rouge }) + T(600, 495, 'middle: below €775', { s: 32, c: vert }) + T(400, 565, 'ends: €700 and €850, average €775', { s: 34 });
}
{ // descente du bac
  const { R, fond, axes } = carteBac('c16'), p = descendre([2, 2], 0.001, 100).map((q) => R.p(...q));
  A['16-descente'] = titre('a short step, then look again') + fond + axes + Ch(p, violet, 5) + p.slice(0, 12).map((q) => Pt(...q, violet, 8)).join('') + Pt(...p[0], violet, 13) + Pt(...R.p(1, 2), vert, 14) + halo(T(p[0][0] + 16, p[0][1] - 18, 'start', { ...S, c: violet, s: 34 })) + morceaux([[540, 170, 'start: €700'], [540, 230, 'round 1: €670'], [540, 290, 'round 10: €604'], [540, 350, 'round 50:'], [540, 394, '€600.01', vert]]) + T(540, 480, 'α = 0.001 m²/€', { ...S, s: 32, c: violet });
}
/** Vallée modèle : lignes de niveau. */
const vallee = (R, kappa, l) => l.map((a) => Ch(suite(0, 2 * PI, 120, (u) => R.p(a * cos(u), (a / sqrt(kappa)) * sin(u))), gris, 4)).join('');
{ // simulateur : la question
  const z = { x: 40, y: 100, l: 720, h: 400 }, R = repere(-10, 8, -5, 5, z);
  A['17-vallee'] = titre('narrow valley, seen from above') + coupe('c17', z, vallee(R, 10, [7, 4.5, 2])) + Pt(...R.p(0, 0), vert, 15) + halo(T(R.X(0) + 24, R.Y(0) + 12, 'lowest point', { ...S, c: vert, s: 34 })) + Pt(...R.p(-8, 4), violet, 15) + T(R.X(-8) + 26, R.Y(4) + 12, 'start on the side', { ...S, c: violet, s: 34 }) + Pt(...R.p(-8, 0.1), violet, 15) + Lg(R.X(-8), R.Y(0.1) + 20, R.X(-8), R.Y(0.1) + 126, violet, 3) + halo(T(R.X(-9.7), R.Y(0.1) + 160, 'start almost in the middle', { ...S, c: violet, s: 34 })) + T(400, 560, 'your turn: step, valley and start', { s: 36 });
}
{ // facteur 1 − αλ pour les deux courbures du bac
  const R = repere(0, 6, -1.7, 1.15, { x: 100, y: 100, l: 640, h: 390 }), d = (l, c) => Lg(...R.p(0, 1), ...R.p(6, 1 - 0.006 * l), c, 7);
  A['18-limite'] = titre('one factor per direction') + `<rect x="100" y="${r(R.Y(1))}" width="640" height="${r(R.Y(-1) - R.Y(1))}" fill="${menthe}"/>` + Lg(...R.p(0, 0), ...R.p(6, 0), gris, 3) + Lg(...R.p(0, 1.15), ...R.p(0, -1.7), gris, 4) + d(69.7, violet) + d(430.3, rouge) + Lg(R.X(4.648), R.Y(1), R.X(4.648), R.Y(-1.7), encre, 4, '10 9') + [1, 0, -1].map((v) => T(86, R.Y(v) + 10, String(v).replace('-', '−'), { ...G, s: 32, c: gris })).join('') + T(R.X(4.55), R.Y(0.38), 'gentle: 70 €/m²', { ...G, s: 32, c: violet }) + T(R.X(0.25), R.Y(-0.62), 'steep: 430 €/m²', { ...S, s: 32, c: rouge }) + T(R.X(4.55), R.Y(-1.5), 'limit: 0.00465 m²/€', { ...G, s: 32 }) + T(740, 535, 'step α, from 0 to 0.006 m²/€', { ...G, s: 32, c: gris }) + T(400, 582, 'green band: the error shrinks', { s: 32, c: vert });
}
{ // Armijo : coût le long de la flèche depuis (2 ; 2)
  const R = repere(0, 0.0125, 380, 960, { x: 100, y: 100, l: 640, h: 390 }), h = (a) => cout([2 - 150 * a, 2 - 100 * a]);
  const seuil = (a) => 700 - 0.1 * 32500 * a;
  A['19-armijo'] = titre('halve the step until it pays') + R.axes + Ch(suite(0, 0.01045, 150, (a) => R.p(a, h(a))), bleu, 7) + Lg(...R.p(0, 700), ...R.p(0.0125, seuil(0.0125)), encre, 5, '14 10') + Pt(...R.p(0, 700), violet, 13) + croix(...R.p(0.01, h(0.01)), 14) + coche(...R.p(0.005, h(0.005))) + T(R.X(0.0092), R.Y(850) + 11, 'α = 0.01: €850, refused', { ...G, s: 32, c: rouge }) + T(R.X(0.005), R.Y(h(0.005)) + 58, 'α = 0.005: €614, accepted', { s: 32, c: vert }) + T(R.X(0.0002), R.Y(745), 'cost now: €700', { ...S, s: 32, c: violet }) + T(740, 535, 'step α (m²/€)', { ...G, s: 32, c: gris }) + T(400, 582, 'dashed line: the drop required', { s: 32 });
}
{ // deux départs, deux arrivées
  const go = (x, n) => { const p = [x]; for (let i = 0; i < n; i++) p.push(p[i] - 0.02 * (4 * p[i] ** 3 - 8 * p[i] + 1)); return p; };
  const tr = (x, c) => { const p = go(x, 60).map((q) => RK.p(q, k(q))); return p.map((q) => Pt(...q, c, 9)).join('') + Pt(...p[0], c, 15); };
  A['20-garanties'] = titre('two starts, two arrivals') + RK.axes + courbeK + tr(0, vert) + tr(0.5, violet) + T(RK.X(-0.1), RK.Y(k(0)) - 32, 'start 0', { c: vert, s: 34, a: 'end' }) + T(RK.X(0.45), RK.Y(k(0.5)) - 48, 'start 0.5', { ...S, c: violet, s: 34 }) + T(RK.X(kg), 555, 'the lowest', { c: vert, s: 34 }) + T(RK.X(kd), RK.Y(k(kd)) + 62, 'stuck higher up', { c: violet, s: 34 });
}
{ // plateau
  const R = repere(-3, 11, -0.05, 1.12, { x: 60, y: 110, l: 680, h: 370 }), h = (x) => (x * x) / (1 + x * x);
  A['21-arret'] = titre('almost flat, and far away') + Ch(suite(-3, 11, 250, (x) => R.p(x, h(x))), bleu, 7) + Pt(...R.p(0, 0), vert, 15) + Pt(...R.p(10, h(10)), rouge, 15) + T(R.X(0.8), R.Y(0) + 6, 'the minimum, x = 0', { ...S, c: vert, s: 34 }) + T(R.X(10.6), R.Y(h(10)) + 65, 'x = 10, slope 0.002', { ...G, c: rouge, s: 34 }) + T(R.X(10.6), R.Y(h(10)) + 110, 'a loose test stops here', { ...G, c: rouge, s: 34 }) + T(400, 560, 'a small slope is a clue, not a proof', { s: 36 });
}
{ // zigzag
  const z = { x: 40, y: 95, l: 720, h: 400 }, R = repere(-9.5, 9.5, -5.28, 5.28, z), p = glisser(0.18, 10, [-8, 4], 40).map((q) => R.p(...q));
  A['22-zigzag'] = titre('κ = 10, step 0.18') + coupe('c22', z, vallee(R, 10, [8.5, 5.5, 2.5])) + Ch(p, violet, 6) + p.slice(0, 14).map((q) => Pt(...q, violet, 9)).join('') + Pt(...R.p(0, 0), vert, 15) + T(R.X(-8) + 26, R.Y(4) + 14, 'start', { ...S, c: violet, s: 34 }) + T(R.X(-1.5), R.Y(3.6), 'across: × −0.8 per round', { ...S, c: rouge, s: 32 }) + T(R.X(-1.5), R.Y(-4.1), 'along: × 0.82 per round', { ...S, c: violet, s: 32 }) + T(400, 560, 'back and forth across, slowly along', { s: 36 });
}
{ // meilleur pas
  const R = repere(0, 0.215, 0, 1.25, { x: 100, y: 100, l: 640, h: 380 });
  A['23-meilleur-pas'] = titre('the best fixed step, κ = 10') + Lg(...R.p(0, 1), ...R.p(0.215, 1), clair, 4) + R.axes + Lg(...R.p(0, 1), ...R.p(0.215, 0.785), violet, 5, '12 9') + Ch(suite(0, 0.215, 300, (a) => R.p(a, Math.abs(1 - 10 * a))), rouge, 5, '12 9') + Ch(suite(0, 0.215, 300, (a) => R.p(a, max(1 - a, Math.abs(1 - 10 * a)))), encre, 8) + Pt(...R.p(2 / 11, 9 / 11), vert, 15) + T(R.X(0.1), R.Y(0.6), 'α = 0.182: × 0.818', { c: vert, s: 32 }) + T(R.X(0.004), R.Y(1.06), 'gentle direction', { ...S, c: violet, s: 32 }) + T(R.X(0.135), R.Y(0.2), 'steep direction', { ...S, c: rouge, s: 32 }) + T(86, R.Y(1) + 10, '1', { ...G, s: 32, c: gris }) + T(86, R.Y(0) + 10, '0', { ...G, s: 32, c: gris }) + T(740, 525, 'step α', { ...G, s: 32, c: gris }) + T(400, 575, 'thick line: the slower of the two', { s: 34 });
}
{ // convergence linéaire
  const R = repereLog(0, 100, 1e-6, 1, { lx: false, z: { x: 120, y: 100, l: 610, h: 390 } }), rho = (K) => (K - 1) / (K + 1);
  const d = (K, c) => { const n = Math.min(100, -6 / log10(rho(K))); return Lg(...R.p(0, 1), ...R.p(n, rho(K) ** n), c, 7); };
  const e = (v, t) => T(106, R.Y(v) + 10, t, { ...G, s: 30, c: gris });
  A['24-lineaire'] = titre('straight lines on a log axis') + R.grille + R.axes + d(3, vert) + d(10, violet) + d(100, rouge) + e(1, '1') + e(1e-2, '10⁻²') + e(1e-4, '10⁻⁴') + e(1e-6, '10⁻⁶') + halo(T(R.X(26), R.Y(2.2e-5), 'κ = 3', { ...S, c: vert, s: 36 })) + halo(T(R.X(62), R.Y(2.4e-5), 'κ = 10', { ...S, c: violet, s: 36 })) + halo(T(R.X(62), R.Y(0.028), 'κ = 100', { ...S, c: rouge, s: 36 })) + T(730, 530, 'rounds, from 0 to 100', { ...G, s: 32, c: gris }) + T(400, 580, 'error, as a fraction of the starting error', { s: 32 });
}
{ // unités et direction
  const { R, fond, axes } = carteBac('c25'), a = [2, 3], f = ([u, v], l, c) => { const n = hypot(u, v); return Fl(...R.p(...a), ...R.p(a[0] - (l * u) / n, a[1] - (l * v) / n), c, 8); }, [gx, gy] = gradient(a);
  A['25-echelle'] = titre('steepest, but in which units?') + fond + axes + f([gx, gy], 0.95, violet) + f([gx, gy / 1e4], 0.95, rouge) + Pt(...R.p(...a), encre, 13) + Pt(...R.p(1, 2), vert, 13) + morceaux([[540, 170, 'y in metres:'], [540, 214, 'κ = 6.2', violet, 40]], { c: violet, s: 32 }) + morceaux([[540, 310, 'y in centimetres:'], [540, 354, 'κ = 53,334', rouge, 38]], { c: rouge, s: 28 }) + morceaux([[540, 440, 'same tank,'], [540, 482, 'start (2, 3)']], { s: 32 });
}
{ // réponse
  const o = [90, 420], ex = [130, 0], ey = [180, -110], ez = [0, -140], P = (a, b, c) => [o[0] + a * ex[0] + b * ey[0] + c * ez[0], o[1] + a * ex[1] + b * ey[1] + c * ez[1]];
  const l = (y, d, v, c = encre) => morceaux([[436, y, d], [660, y, v]], { c, s: 32 });
  A['26-reponse'] = titre('the cheapest tank, at our prices', 42) + forme([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], ciel, bleu) + forme([P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], '#dfe5ee', gris) + forme([P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], '#cfd7e3', gris) + forme([P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], ciel, bleu) +
    morceaux([[128, 465, '1 m'], [318, 412, '2 m'], [16, 362, '1 m']], { c: violet }) + morceaux([[440, 130, 'x, y'], [660, 130, 'cost']], { s: 30, c: gris }) + Bx(425, 150, 355, 62, menthe, vert, 10) + l(193, '1 m, 2 m', '€600', vert) + l(260, '1.1 m, 2 m', '€601.8') + l(325, '1 m, 2.2 m', '€601.8') + l(390, '1.2 m, 2.4 m', '€621.3') + l(455, '2 m, 2 m', '€700') + T(400, 560, 'one length wrong by 10%: under 0.4% more', { s: 36 });
}
export default A;
