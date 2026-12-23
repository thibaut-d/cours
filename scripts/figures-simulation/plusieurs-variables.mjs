import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, cercle, gris, clair, vert, rouge, violet, peche, menthe, lilas, halo, Code } from './outils.mjs';
import { altitude, gradient, hessienne, ligneDeNiveau, PLATS } from '../../src/lib/simulateurs/lecons/plusieurs-variables.ts';

// Couleurs : est (x) en bleu, nord (y) en vert, gradient et plus forte pente en rouge, direction choisie et rayon en violet ;
// le relief en gris et en encre. P = (2 ; 2).
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const m = (v) => String(v).replace('-', '−');
const titre = (t, s = 42) => T(400, 62, t, { s });
const aire = (pts, f, b = 'none', e = 3, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round" fill-opacity="${o}"/>`;
const angleDroit = (x, y, a, k = 24, c = encre) => {
  const u = [k * Math.cos(a), -k * Math.sin(a)], v = [k * Math.cos(a + Math.PI / 2), -k * Math.sin(a + Math.PI / 2)];
  return Ch([[x + u[0], y + u[1]], [x + u[0] + v[0], y + u[1] + v[1]], [x + v[0], y + v[1]]], c, 4);
};

/** Surface vue du sud : l’est part à droite, le nord à gauche, tous deux vers le fond. Les cases du fond sont dessinées d’abord. */
const vue = (cx, cy, k, sz, z0) => (x, y, z) => [cx + k * (0.8 * x - 0.6 * y), cy - k * (0.3 * x + 0.35 * y) - sz * (z - z0)];
const melange = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function surface(f, V, [x0, x1, y0, y1], n, [bas, haut], couleurs = ['#cdebe2', '#ffd9c2'], trait = '#7c8aa0', e = 1.5) {
  const cases = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const X = [i, i + 1, i + 1, i].map((v) => x0 + (v * (x1 - x0)) / n), Y = [j, j, j + 1, j + 1].map((v) => y0 + (v * (y1 - y0)) / n);
    const milieu = f((X[0] + X[1]) / 2, (Y[0] + Y[2]) / 2);
    cases.push([0.3 * X[0] + 0.35 * Y[0], aire(X.map((x, k) => V(x, Y[k], f(x, Y[k]))), melange(...couleurs, Math.max(0, Math.min(1, (milieu - bas) / (haut - bas)))), trait, e)]);
  }
  return cases.sort((a, b) => b[0] - a[0]).map((c) => c[1]).join('');
}
/** Carte : lignes de niveau, échelles égales. */
function carte([x0, x1, y0, y1], z, pas = 100, c = '#a9b4c4', e = 3) {
  const R = repere(x0, x1, y0, y1, z);
  let g = '';
  for (let n = 0; n <= 3000; n += pas) for (const l of ligneDeNiveau(altitude, [x0, x1, y0, y1], n, 60)) g += Ch(l.map((p) => R.p(p.x, p.y)), c, e);
  return { ...R, g };
}
const est = (x, y) => Fl(x, y, x + 90, y, bleu, 5) + T(x + 100, y + 12, 'east', { ...S, c: bleu, s: 34 });
const nord = (x, y, s = S) => Fl(x, y, x, y - 90, vert, 5) + T(x + (s === S ? 14 : -14), y - 70, 'north', { ...s, c: vert, s: 34 });

{
  const V = vue(400, 380, 82, 0.13, 900), p = V(2, 2, 780), o = V(-2.6, -2.6, altitude(-2.6, -2.6));
  F['01-relief'] = titre('one place, one altitude') + surface(altitude, V, [-2.6, 2.6, -2.6, 2.6], 26, [500, 1450]) +
    Lg(p[0], p[1], p[0] - 60, p[1] - 105, encre, 4) + Pt(...p, encre, 12) + halo(T(p[0] - 66, p[1] - 122, 'P = (2, 2): 780 m', { ...G, a: 'middle', s: 42 })) +
    Fl(o[0] + 20, o[1] + 45, o[0] + 125, o[1] + 6, bleu, 6) + Fl(o[0] - 20, o[1] + 45, o[0] - 100, o[1] - 2, vert, 6) + T(o[0] + 140, o[1] + 40, 'x, east', { ...S, c: bleu, s: 38 }) + T(o[0] - 115, o[1] + 40, 'y, north', { ...G, c: vert, s: 38 });
}
const CADRE = { x: 160, y: 90, l: 480, h: 480 };
{
  const C = carte([-3, 3, -3, 3], { x: 170, y: 90, l: 460, h: 460 });
  const et = (x, y, t) => halo(T(C.X(x), C.Y(y) + 12, t, { s: 34, c: gris }));
  F['02-niveau'] = titre('same line, same altitude') + C.g + ligneDeNiveau(altitude, [-3, 3, -3, 3], 1000, 60).map((l) => Ch(l.map((p) => C.p(p.x, p.y)), violet, 7)).join('') +
    Pt(...C.p(2, 2), encre, 12) + halo(T(C.X(2) - 20, C.Y(2) + 46, 'P', { s: 44 })) + T(C.X(3) + 12, C.Y(-0.9) + 12, '1,000 m', { ...S, c: violet, s: 36 }) + T(C.X(-3) - 10, C.Y(-0.195) + 12, '1,200', { ...G, c: gris, s: 34 }) + et(1, 0.6, '800') +
    Fl(30, 535, 120, 535, bleu, 5) + T(75, 577, 'east', { c: bleu, s: 34 }) + nord(30, 520) + T(724, 250, 'close', { c: gris, s: 36 }) + T(724, 292, 'lines:', { c: gris, s: 36 }) + T(724, 334, 'steep', { c: gris, s: 36 });
}
{
  const R = repere(0.9, 3.1, 680, 960, { x: 130, y: 100, l: 620, h: 400 }), f = (x) => altitude(x, 2);
  F['03-derivee-partielle'] = titre('freeze y = 2, walk east') + R.axes + Lg(...R.p(1.15, 780 - 0.85 * 90), ...R.p(2.95, 780 + 0.95 * 90), bleu, 5, '12 12') + Ch(suite(0.95, 3, 60, (x) => R.p(x, f(x))), encre, 8) + Pt(...R.p(2, 780), encre, 14) +
    T(R.X(2) - 14, R.Y(780) - 30, 'P, 780 m', { ...G, s: 42 }) + T(R.X(2.5), R.Y(722), 'slope: +90 m per km', { a: 'middle', c: bleu, s: 42 }) + [1, 2, 3].map((x) => T(R.X(x), 545, x, { c: gris, s: 38 })).join('') + T(440, 588, 'x, in km', { c: gris, s: 38 }) + T(150, 128, 'altitude', { ...S, c: gris, s: 36 });
}
{
  const tri = (y, h, c, f, t, d) => aire([[70, y], [470, y], [470, y - h]], f, c, 5) + T(270, y + 42, '1 km', { s: 38 }) + T(488, y - h / 2 + 13, `${d} m`, { ...S, c, s: 44 }) + T(640, y - h / 2 + 13, `${d / 10} %`, { ...S, c, s: 50 }) + T(85, y - h + 26, t, { ...S, c, s: 42 });
  F['04-pente'] = titre('at P: two slopes') + tri(265, 144, bleu, ciel, 'east', 90) + tri(500, 192, vert, menthe, 'north', 120) + T(400, 586, 'heights drawn 4 times too large', { c: gris, s: 36 });
}
{
  const plan = (x, y) => 780 + 90 * (x - 2) + 120 * (y - 2), V0 = vue(430, 350, 200, 0.6, 800), V = (x, y, z) => V0(x - 2, y - 2, z), c = [1.2, 2.6, 1.2, 2.6], p = V(2, 2, 780);
  F['05-plan-tangent'] = surface(altitude, V, c, 16, [650, 1100]) + aire([[1.35, 1.35], [2.65, 1.35], [2.65, 2.65], [1.35, 2.65]].map(([x, y]) => V(x, y, plan(x, y))), bleu, bleu, 5, 0.35) + Pt(...p, encre, 13) + halo(titre('near P, the ground follows a plane', 40)) + halo(T(p[0] + 22, p[1] + 34, 'P', { ...S, s: 46 })) +
    halo(T(60, 540, 'tangent plane', { ...S, c: bleu, s: 42 })) + T(740, 540, 'ground', { ...G, s: 42 });
}
{
  const [x, y, k] = [130, 420, 260];
  F['06-differentielle'] = titre('add the two small climbs') + Lg(x, y, x + k, y - k, violet, 5, '12 12') + Fl(x, y, x + k, y, bleu, 9) + Fl(x + k, y, x + k, y - k, vert, 9) + Pt(x, y, encre, 14) + T(x - 26, y + 14, 'P', { ...G, s: 46 }) +
    T(x + k / 2, y + 48, '0.1 km', { c: bleu, s: 38 }) + T(x + k + 24, y + 12, '+9 m', { ...S, c: bleu, s: 48 }) + T(x + k + 24, y - k / 2 - 10, '0.1 km', { ...S, c: vert, s: 38 }) + T(x + k + 24, y - k + 14, '+12 m', { ...S, c: vert, s: 48 }) +
    T(400, 530, 'estimate: 9 + 12 = 21 m', { s: 46 }) + T(400, 584, 'real climb: 23.44 m', { c: gris, s: 42 });
}
{
  const C = cercle(330, 340, 210), t = Math.atan2(0.6, 0.8), b = C.p(t);
  F['07-direction'] = titre('a direction: an arrow of length 1') + C.trait(clair, 5) + Lg(330, 340, 600, 340, gris, 4) + Lg(330, 340, 330, 100, gris, 4) + Lg(330, 340, b[0], 340, bleu, 9) + Lg(b[0], 340, ...b, vert, 9) + Fl(330, 340, ...b, violet, 10) + Pt(330, 340, encre, 13) + C.arc(0, t, 70, encre, 5) +
    T(306, 392, 'P', { s: 46 }) + T(442, 326, '37°', { s: 36 }) + T(330 + 84, 388, '0.8', { c: bleu, s: 44 }) + T(b[0] + 20, 290, '0.6', { ...S, c: vert, s: 44 }) + T(b[0] + 18, b[1] - 12, 'u = (0.8, 0.6)', { ...S, c: violet, s: 42 }) + T(620, 352, 'east', { ...S, c: gris, s: 36 }) + T(346, 126, 'north', { ...S, c: gris, s: 36 });
}
{
  const [x, y, k] = [150, 500, 3.1];
  F['08-gradient'] = titre('two slopes, one arrow') + Fl(x, y, x + 90 * k, y, bleu, 9) + Lg(x + 90 * k, y, x + 90 * k, y - 120 * k, vert, 5, '12 12') + Fl(x, y, x, y - 120 * k, vert, 9) + Lg(x, y - 120 * k, x + 90 * k, y - 120 * k, bleu, 5, '12 12') + Fl(x, y, x + 90 * k, y - 120 * k, rouge, 13) + Pt(x, y, encre, 14) +
    T(x - 24, y + 48, 'P', { s: 46 }) + T(x + 45 * k, y + 50, '90 to the east', { c: bleu, s: 40 }) + T(x + 90 * k + 26, y - 120 * k + 40, '∇f(P)', { ...S, c: rouge, s: 52 }) + T(x + 90 * k + 26, y - 120 * k + 96, '= (90, 120)', { ...S, c: rouge, s: 48 }) + T(x + 14, y - 120 * k - 18, '120 to the north', { ...S, c: vert, s: 40 }) + T(x + 90 * k + 26, y - 40, 'in m/km', { ...S, c: gris, s: 40 });
}
{
  const R = repere(0, 360, -170, 190, { x: 110, y: 100, l: 640, h: 400 }), v = (a) => 150 * Math.cos((a - 53.13) * Math.PI / 180);
  F['09-plus-forte-pente'] = titre('the slope at P, all the way round') + Lg(...R.p(0, 0), ...R.p(360, 0), gris, 4) + Lg(...R.p(0, -170), ...R.p(0, 190), gris, 4) + Ch(suite(0, 360, 120, (a) => R.p(a, v(a))), encre, 7) + Pt(...R.p(53.13, 150), rouge, 15) + Pt(...R.p(233.13, -150), violet, 15) + Pt(...R.p(143.13, 0), gris, 13) + Pt(...R.p(323.13, 0), gris, 13) + Pt(...R.p(0, 90), bleu, 12) + Pt(...R.p(90, 120), vert, 12) +
    T(R.X(75), R.Y(150) - 4, '53°: +150 m/km', { ...S, c: rouge, s: 42 }) + T(R.X(233), R.Y(-150) + 52, '233°: −150 m/km', { c: violet, s: 42 }) + T(R.X(150), R.Y(0) - 18, '0, level', { ...S, c: gris, s: 38 }) + T(92, R.Y(90) + 13, '90', { ...G, c: bleu, s: 38 }) + T(R.X(90) + 28, R.Y(120) + 26, '120', { ...S, c: vert, s: 38 }) +
    [0, 90, 180, 270, 360].slice(1).map((a) => Lg(R.X(a), R.Y(0) - 8, R.X(a), R.Y(0) + 8, gris, 4)).join('') + T(430, 584, 'direction from east, 0° to 360°', { c: gris, s: 36 });
}
{
  const C = carte([1, 3, 1.25, 2.75], { x: 80, y: 90, l: 640, h: 480 }, 25), a = Math.atan2(4, 3), p = C.p(2, 2), q = (t, l) => [p[0] + l * Math.cos(t), p[1] - l * Math.sin(t)];
  F['10-perpendiculaire'] = titre('steepest and level: a right angle') + C.g + ligneDeNiveau(altitude, [1, 3, 1.25, 2.75], 780, 60).map((l) => Ch(l.map((w) => C.p(w.x, w.y)), violet, 7)).join('') + angleDroit(...p, a, 34) + Fl(...p, ...q(a, 190), rouge, 12) + Fl(...p, ...q(a + Math.PI / 2, 170), encre, 9) + Pt(...p, encre, 14) +
    halo(T(q(a, 190)[0] + 20, q(a, 190)[1] - 14, '∇f: 150 m/km', { a: 'middle', c: rouge, s: 42 })) + halo(T(q(a + Math.PI / 2, 170)[0] - 4, q(a + Math.PI / 2, 170)[1] - 24, 'level: 0', { s: 42 })) + halo(T(p[0] - 26, p[1] + 44, 'P', { s: 44 })) + halo(T(C.X(2.42), C.Y(1.55), '780 m line', { ...S, c: violet, s: 40 }));
}
{
  const C = carte([-3, 3, -3, 3], CADRE);
  let g = '';
  for (let x = -2.5; x <= 2.6; x++) for (let y = -2.5; y <= 2.6; y++) { const [a, b] = gradient(x, y), l = Math.hypot(a, b), k = 0.34; if (l > 25 && !(x > 2 && y > 1 && y < 3)) g += Fl(...C.p(x - (k * a) / l, y - (k * b) / l), ...C.p(x + (k * a) / l, y + (k * b) / l), '#c98a72', 4); }
  F['11-pas-le-sommet'] = titre('uphill from P: away from the dome') + C.g + g + Lg(...C.p(2, 2), ...C.p(-2, -1), encre, 5, '12 12') + Fl(...C.p(2, 2), ...C.p(2.72, 2.96), rouge, 12) + Pt(...C.p(2, 2), encre, 13) + Pt(...C.p(-2, -1), encre, 13) +
    halo(T(C.X(2) + 20, C.Y(2) + 40, 'P', { ...S, s: 46 })) + halo(T(C.X(-2), C.Y(-1) + 54, 'dome', { s: 42 })) + T(724, 130, 'steepest', { c: rouge, s: 34 }) + T(724, 170, 'climb', { c: rouge, s: 34 });
}
{
  const [ox, oy, k] = [440, 480, 130], p = [ox + 2 * k, oy - 2 * k];
  F['12-plusieurs-sorties'] = titre('two inputs, two outputs') + boite(40, 130, 270, 90, 'r = 2.83 km', violet, lilas, 40) + boite(40, 240, 270, 90, 'θ = 45°', violet, lilas, 40) + boite(40, 400, 125, 90, 'x = 2', bleu, ciel, 38) + boite(185, 400, 125, 90, 'y = 2', vert, menthe, 38) + Fl(175, 340, 175, 392, encre, 7) +
    Fl(ox, oy, ox + 330, oy, gris, 4) + Fl(ox, oy, ox, oy - 350, gris, 4) + Lg(p[0], oy, ...p, vert, 7) + Lg(ox, oy, p[0], oy, bleu, 9) + Lg(ox, oy, ...p, violet, 9) + Ch(suite(0, Math.PI / 4, 30, (a) => [ox + 80 * Math.cos(a), oy - 80 * Math.sin(a)]), violet, 6) + Pt(...p, encre, 14) + Pt(ox, oy, encre, 11) +
    T(p[0] + 18, p[1] - 12, 'P', { ...S, s: 46 }) + T(ox + k - 26, oy - k - 20, 'r', { c: violet, s: 48 }) + T(ox + 108, oy - 26, 'θ', { c: violet, s: 44 }) + T(ox + k, oy + 48, 'x', { c: bleu, s: 44 }) + T(p[0] + 24, oy - k + 10, 'y', { ...S, c: vert, s: 44 });
}
/** Tableau 2 × 2 avec un titre par colonne et par ligne. */
const table = (x, y, l, h, v, col, lig, c, f, s = 52) => v.map((q, i) => { const [a, b] = [x + (i % 2) * (l + 16), y + Math.floor(i / 2) * (h + 16)]; return Bx(a, b, l, h, f[i], c[i]) + T(a + l / 2, b + h / 2 + s * 0.35, q, { s, c: encre }); }).join('') +
  col.map(([t, k], i) => T(x + i * (l + 16) + l / 2, y - 24, t, { c: k, s: 40 })).join('') + lig.map(([t, k], i) => T(x - 24, y + i * (h + 16) + h / 2 + 14, t, { ...G, c: k, s: 40 })).join('');
F['13-jacobienne'] = titre('one row per output') + table(250, 200, 220, 130, ['0.707', '−2', '0.707', '2'], [['r changes', violet], ['θ changes', violet]], [['x', bleu], ['y', vert]], [bleu, bleu, vert, vert], [ciel, ciel, menthe, menthe]) +
  T(400, 535, 'right column: in km per radian', { c: gris, s: 38 });
{
  const n = (x, y, t, c, f) => `<circle cx="${x}" cy="${y}" r="56" fill="${f}" stroke="${c}" stroke-width="5"/>` + T(x, y + 17, t, { c, s: 50 });
  F['14-chaine'] = titre('two paths: multiply, then add') + Fl(170, 268, 336, 182, bleu, 7) + Fl(170, 322, 336, 408, vert, 7) + Fl(456, 182, 622, 268, bleu, 7) + Fl(456, 408, 622, 322, vert, 7) + n(120, 295, 't', encre, '#f1f5fb') + n(396, 160, 'x', bleu, ciel) + n(396, 430, 'y', vert, menthe) + n(676, 295, 'f', encre, '#f1f5fb') +
    T(228, 192, '2 km/h', { c: bleu, s: 38 }) + T(228, 422, '1 km/h', { c: vert, s: 38 }) + T(572, 192, '90 m/km', { ...S, a: 'middle', c: bleu, s: 38 }) + T(578, 422, '120 m/km', { c: vert, s: 38 }) + T(400, 565, '90 × 2 + 120 × 1 = 300 m/h', { s: 48 });
}
{
  // Une ligne de matrice : un seul texte, une case par nombre.
  const ligne = (x, y, l, t, c, f) => t.map((_, i) => Bx(x + i * (l + 8), y, l, 88, f, c)).join('') + `<text x="${x + l / 2}" y="${y + 58}" font-size="40" font-weight="700" text-anchor="middle" fill="${encre}">${t.map((v, i) => `<tspan x="${x + l / 2 + i * (l + 8)}">${v}</tspan>`).join('')}</text>`;
  F['15-produit'] = titre('multiply the tables, in this order') + ligne(24, 250, 90, ['90', '120'], rouge, peche) + Pt(236, 292, encre, 7) + ligne(254, 202, 118, ['0.707', '−2'], violet, lilas) + ligne(254, 298, 118, ['0.707', '2'], violet, lilas) +
    T(24, 182, 'f, from x and y', { ...S, c: rouge, s: 34 }) + T(376, 440, 'x and y, from r and θ', { c: violet, s: 36 }) + T(530, 310, '=', { s: 56 }) + ligne(560, 250, 104, ['148.5', '60'], encre, '#f1f5fb') + T(668, 182, 'f, from r and θ', { s: 34 }) + T(400, 545, '(1 × 2) · (2 × 2) = (1 × 2)', { c: gris, s: 42 });
}
{
  const C = carte([-3, 3, -3, 3], CADRE, 100, clair), hyp = (s) => suite(2 / 3, 3, 60, (x) => C.p(s * x, (s * 2) / x));
  F['16-point-critique'] = titre('flat where the two curves cross') + C.g + Ch(suite(0, 2 * Math.PI, 90, (a) => C.p(Math.sqrt(5) * Math.cos(a), Math.sqrt(5) * Math.sin(a))), bleu, 7) + Ch(hyp(1), vert, 7) + Ch(hyp(-1), vert, 7) + PLATS.map(([x, y]) => Pt(...C.p(x, y), encre, 14)).join('') +
    [[2, 1, 24, -14, S], [1, 2, 20, -22, S], [-2, -1, -24, 40, G], [-1, -2, -18, 46, G]].map(([x, y, a, b, s]) => halo(T(C.X(x) + a, C.Y(y) + b, `(${m(x)}, ${m(y)})`, { ...s, s: 38 }))).join('') +
    T(20, 130, 'blue:', { ...S, c: bleu, s: 34 }) + T(20, 172, 'east 0', { ...S, c: bleu, s: 34 }) + T(660, 510, 'green:', { ...S, c: vert, s: 34 }) + T(660, 552, 'north 0', { ...S, c: vert, s: 34 });
}
F['17-hessienne'] = titre('how does each slope change?') + table(300, 210, 200, 130, ['60', '120', '120', '60'], [['go east', bleu], ['go north', vert]], [['east slope', bleu], ['north slope', vert]], [gris, violet, violet, gris], ['#f1f5fb', lilas, lilas, '#f1f5fb'], 56) + T(400, 560, 'at (1, 2), in m/km per km', { c: gris, s: 38 });
F['18-schwarz'] = titre('either order, same result') + boite(330, 100, 140, 80, 'f', encre, '#f1f5fb', 48) + boite(20, 270, 360, 90, '30x² + 30y² − 150', bleu, ciel, 36) + boite(440, 270, 330, 90, '60xy − 120', vert, menthe, 40) + boite(320, 460, 160, 90, '60y', violet, lilas, 50) +
  Fl(330, 185, 215, 262, bleu, 7) + Fl(470, 185, 590, 262, vert, 7) + Fl(215, 368, 330, 452, vert, 7) + Fl(590, 368, 470, 452, bleu, 7) + T(238, 205, 'east', { ...G, c: bleu, s: 40 }) + T(562, 205, 'north', { ...S, c: vert, s: 40 }) + T(240, 446, 'north', { ...G, c: vert, s: 40 }) + T(562, 446, 'east', { ...S, c: bleu, s: 40 });
{
  const R = repere(-1.3, 1.1, 640, 1100, { x: 90, y: 90, l: 660, h: 430 }), v = (s) => altitude(2 + s * Math.SQRT1_2, 2 + s * Math.SQRT1_2), k = 105 * Math.SQRT2;
  F['19-taylor'] = titre('first a line, then a curve') + R.axes + Ch(suite(-0.95, 1.1, 60, (s) => R.p(s, 780 + k * s)), bleu, 6) + Ch(suite(-1.3, 1, 60, (s) => R.p(s, v(s))), encre, 9) + Ch(suite(-1.3, 1, 60, (s) => R.p(s, 780 + k * s + 120 * s * s)), rouge, 6, '14 12') + Pt(...R.p(0, 780), encre, 14) +
    T(R.X(0) - 10, R.Y(780) - 30, 'P', { ...G, s: 46 }) + T(R.X(-1.25), R.Y(1000), 'ground', { ...S, s: 42 }) + T(R.X(-1.25), R.Y(950), 'dashes: order 2', { ...S, c: rouge, s: 42 }) + T(R.X(0.5), R.Y(712), 'tangent: order 1', { a: 'middle', c: bleu, s: 42 }) + T(420, 572, 'distance from P towards north-east, −1.3 to 1.1 km', { c: gris, s: 30 });
}
{
  const C = carte([-3, 3, -3, 3], CADRE), p = (x, y) => C.p(x, y);
  const et = (x, y, dx, dy, t, s, c, a) => Pt(...p(x, y), c, 15) + halo(T(p(x, y)[0] + dx, p(x, y)[1] + dy, t, { a, c, s: 38 }));
  F['20-classer'] = titre('read the signs at each flat point', 40) + C.g + et(2, 1, 0, 52, 'bowl: 60, 180', 0, bleu, 'middle') + et(1, 2, 0, -26, 'saddle: −60, 180', 0, violet, 'middle') + et(-2, -1, 0, -26, 'dome: −180, −60', 0, rouge, 'middle') + et(-1, -2, 0, 52, 'saddle: −180, 60', 0, violet, 'middle');
}
{
  const f = (s) => (x, y) => x * x + s * y ** 4, V = (cx, cy) => vue(cx, cy, 128, 88, 0), un = (s, cx, cy, t) => surface(f(s), V(cx, cy), [-1, 1, -1, 1], 16, [-1, 1.6], ['#e4d3f1', '#ffe1cf']) + Pt(...V(cx, cy)(0, 0, 0), encre, 11) + T(cx, 494, t, { s: 42 }) + T(cx, 534, s > 0 ? 'like a bowl' : 'like a saddle', { s: 38 });
  F['21-degenere'] = titre('same table, two landscapes') + un(1, 205, 350, 'x² + y⁴') + un(-1, 595, 305, 'x² − y⁴') + T(400, 584, 'eigenvalues at the dot: 2 and 0', { c: violet, s: 42 });
}
{
  const L = Math.hypot(5, 2), q = (s) => altitude(-2 + (5 * s) / L, -1 - (2 * s) / L), R = repere(-0.9, L, 900, 2050, { x: 70, y: 90, l: 660, h: 440 });
  F['22-local'] = titre('a dome, not the highest place') + R.axes + Ch(suite(-0.9, L, 90, (s) => R.p(s, q(s))), encre, 8) + Pt(...R.p(0, 1280), rouge, 15) + Pt(...R.p(L, 1990), bleu, 15) + T(R.X(0), R.Y(1280) - 80, 'dome', { c: rouge, s: 42 }) + T(R.X(0), R.Y(1280) - 32, '1,280 m', { c: rouge, s: 42 }) + T(R.X(L) - 28, R.Y(1990) + 14, 'corner of the map: 1,990 m', { ...G, c: bleu, s: 40 }) + T(400, 578, 'straight walk from the dome, 5.4 km', { c: gris, s: 36 });
}
{
  const V = vue(405, 520, 165, 0.29, 0), n = 8, pas = 2 / n;
  let g = '';
  const cols = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cols.push([i, j]);
  cols.sort((a, b) => 0.3 * (b[0] - a[0]) + 0.35 * (b[1] - a[1]));
  for (const [i, j] of cols) {
    const [x, y, X, Y] = [i * pas, j * pas, (i + 1) * pas, (j + 1) * pas], z = altitude(x + pas / 2, y + pas / 2), f = i === 3 && j === 0;
    g += aire([V(x, y, 0), V(X, y, 0), V(X, y, z), V(x, y, z)], f ? '#f0a584' : '#c9dcf7', f ? rouge : bleu, 2) + aire([V(x, y, 0), V(x, Y, 0), V(x, Y, z), V(x, y, z)], f ? '#f0a584' : '#a9c6ef', f ? rouge : bleu, 2) + aire([V(x, y, z), V(X, y, z), V(X, Y, z), V(x, Y, z)], f ? peche : '#eef5ff', f ? rouge : bleu, 2);
  }
  const t = V(0.875, 0, 380);
  F['23-integrale-double'] = titre('volume: add thin columns') + g + Lg(560, 505, t[0] + 6, t[1] + 20, rouge, 5) + T(570, 528, 'one column:', { ...S, c: rouge, s: 36 }) + T(570, 570, 'altitude × area', { ...S, c: rouge, s: 30 }) + T(40, 528, '2 km by 2 km', { ...S, c: gris, s: 36 }) + T(40, 570, '64 columns', { ...S, c: gris, s: 36 });
}
{
  const [x, y, k] = [70, 470, 140], R = repere(0, 2, 0, 2000, { x: 460, y: 190, l: 280, h: 280 }), A = (w) => 1740 + 60 * w * w - 240 * w;
  F['24-ordre'] = titre('one direction, then the other') + Bx(x, y - 2 * k, 2 * k, 2 * k, '#f1f5fb', gris, 0) + Bx(x, y - 1.15 * k, 2 * k, 0.15 * k, ciel, bleu, 0) + Fl(x + 20, y - 1.075 * k, x + 2 * k - 16, y - 1.075 * k, bleu, 6) + T(x + k, y - 1.35 * k, '1. along x', { c: bleu, s: 40 }) + T(x + k, y + 46, 'x, 0 to 2 km', { c: gris, s: 34 }) + T(x + k, 160, 'one strip: 1,560 m·km', { c: bleu, s: 34 }) +
    aire([R.p(0, 0), ...suite(0, 2, 40, (w) => R.p(w, A(w))), R.p(2, 0)], menthe) + Lg(...R.p(1, 0), ...R.p(1, A(1)), bleu, 9) + Ch(suite(0, 2, 40, (w) => R.p(w, A(w))), vert, 8) + R.axes + T(R.X(1), 160, 'all the strips', { c: vert, s: 38 }) + T(R.X(1), y + 46, 'y, 0 to 2 km', { c: gris, s: 34 }) + halo(T(R.X(1), R.Y(1050), '2. along y', { c: vert, s: 40 })) + T(400, 580, 'total: 3,160 m·km²', { s: 46 });
}
{
  const n = 5, V = (x, y, z) => [230 + 130 * x - 70 * y, 170 + 60 * y + 300 * z];
  let g = '';
  for (let i = n - 1; i >= 0; i--) {
    const [a, b] = [i / n, (i + 1) / n], c = melange('#f3f8ff', '#8db0e3', i / (n - 1));
    g += aire([V(-1, 1, a), V(1.6, 1, a), V(1.6, 1, b), V(-1, 1, b)], c, bleu, 3) + aire([V(1.6, 1, a), V(1.6, -1, a), V(1.6, -1, b), V(1.6, 1, b)], c, bleu, 3);
  }
  F['25-integrale-triple'] = titre('snow is denser deeper down') + g + aire([V(-1, 1, 0), V(1.6, 1, 0), V(1.6, -1, 0), V(-1, -1, 0)], '#ffffff', bleu, 3) + T(560, 170, 'top:', { ...S, c: gris, s: 38 }) + T(560, 218, '100 kg/m³', { ...S, s: 40 }) + T(560, 420, 'bottom:', { ...S, c: gris, s: 38 }) + T(560, 468, '300 kg/m³', { ...S, s: 40 }) + T(400, 585, '2 m × 2 m × 1 m: 800 kg', { s: 44 });
}
{
  const [x, y, l, h] = [70, 470, 250, 300], C = cercle(445, 470, 300);
  let g = '', p = '';
  const patch = (a, b, s, t) => [...suite(s, t, 12, (u) => C.p(u, b * 300)), ...suite(t, s, 12, (u) => C.p(u, a * 300))], D = Math.PI / 2;
  for (const [i, c, f] of [[0, violet, lilas], [3, rouge, peche]]) { g += Bx(x + (i * l) / 4, y - (3 * h) / 4, l / 4, h / 4, f, c, 0); p += aire(patch(i / 4, (i + 1) / 4, D / 2, (3 * D) / 4), f, c, 4); }
  for (let i = 0; i <= 4; i++) { g += Lg(x + (i * l) / 4, y, x + (i * l) / 4, y - h, gris, 3) + Lg(x, y - (i * h) / 4, x + l, y - (i * h) / 4, gris, 3); p += Lg(445, 470, ...C.p((i * D) / 4), gris, 3) + (i ? C.arc(0, D, i * 75, gris, 3) : ''); }
  F['26-changement'] = titre('equal cells, unequal patches') + g + p + T(x + l / 2, y + 46, 'r', { c: violet, s: 44 }) + T(x - 18, y - h / 2 + 14, 'θ', { ...G, c: violet, s: 44 }) + T(595, y + 46, 'on the ground', { c: gris, s: 38 }) + T(400, 580, 'real area ≈ r · dr · dθ', { s: 46 }) + Fl(338, 150, 428, 150, encre, 7);
}
{
  const c = [270, 330], k = 215, a = 0.62, b = 0.72;
  const rond = (q, f, s, e) => `<circle cx="${c[0]}" cy="${c[1]}" r="${q * k}" fill="${f}" stroke="${s}" stroke-width="${e}"/>`;
  F['27-polaires'] = titre('a thin ring: its length grows with r') + rond(1, ciel, bleu, 5) + rond(b, '#f0a584', rouge, 4) + rond(a, ciel, rouge, 4) + Lg(...c, c[0] + a * k * Math.cos(0.5), c[1] - a * k * Math.sin(0.5), violet, 7) + Pt(...c, encre, 10) + T(c[0] + 34, c[1] - 50, 'r', { c: violet, s: 48 }) +
    T(520, 200, 'one ring:', { ...S, c: rouge, s: 42 }) + T(520, 255, '2πr · dr', { ...S, c: rouge, s: 52 }) + T(520, 385, 'all the rings:', { ...S, c: bleu, s: 42 }) + T(520, 440, 'πR²', { ...S, c: bleu, s: 52 }) + T(400, 588, 'R = 100 m: 31,416 m²', { s: 42 });
}
export default F;
