// Schémas de la leçon « Mécanique des fluides ». Les courbes sortent du script de référence et des calculs du simulateur ;
// les filets d’eau dessinés à main levée (cartes 1, 24, 28, 29) ne sont que des croquis. Couleurs : eau, transport et v₁ en bleu ;
// v₂ et frottement en vert ; pression en rouge ; pile et parois en gris ; ce que l’on modélise en violet.
import { bleu, boite, Bx, Ch, ciel, clair, coche, croix, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, r, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { coucheLimite, EAU } from '../../src/lib/simulateurs/lecons/mecanique-des-fluides.ts';
import python from '../../src/lib/simulateurs/references/mecanique-des-fluides.json' with { type: 'json' };

const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12', roche = '#c3ccd8';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 574, s = 34, c = gris) => T(400, y, t, { c, s });
const rond = (x, y, k, f = roche, b = gris) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${f}" stroke="${b}" stroke-width="4"/>`;
const aire = (pts, f, b = 'none', e = 4) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const spirale = (x, y, k, c = bleu, e = 6, sens = 1, tours = 1.9) => Ch(suite(0, 1, 70, (t) => [x + sens * k * t * Math.cos(2 * Math.PI * tours * t), y + k * t * Math.sin(2 * Math.PI * tours * t)]), c, e);
/** Petite flèche d’un champ, centrée. */
const brin = (x, y, a, b, c = '#8fa3bd', e = 4) => {
  const l = Math.hypot(a, b), [u, v] = [a / l, b / l], [p, q] = [x + a / 2, y + b / 2];
  return Lg(x - a / 2, y - b / 2, p - u * 9, q - v * 9, c, e) + aire([[p, q], [p - u * 14 - v * 7, q - v * 14 + u * 7], [p - u * 14 + v * 7, q - v * 14 - u * 7]], c);
};

// ——— Chapitre 1 ———
{
  // Eau sans frottement autour d’un rond : formule exacte, prise comme croquis.
  const [cx, cy, R] = [250, 330, 80];
  let g = '';
  for (let x = 60; x <= 760; x += 70) for (let y = 130; y <= 530; y += 66) {
    const [a, b] = [(x - cx) / R, (cy - y) / R], d = a * a + b * b;
    if (d < 1.6 || (x > 330 && y > 180 && y < 420)) continue;
    g += brin(x, y, 46 * (1 - (a * a - b * b) / d ** 2), 46 * ((2 * a * b) / d ** 2));
  }
  F['01-vitesse'] = titre('one arrow at each point') + g + rond(cx, cy, R) + T(cx, cy + 12, 'pier', { c: gris }) +
    Fl(440, 370, 680, 370, clair, 6) + Fl(680, 370, 680, 284, clair, 6) + Fl(440, 370, 676, 282, bleu, 10) + Pt(440, 370, bleu, 14) +
    halo(T(560, 412, '0.8', { c: bleu, s: 38 })) + T(694, 338, '0.3', { c: vert, s: 38, ...S }) + T(530, 262, 'v', { c: bleu, s: 48 }) + pied('metres per second, seen from above');
}
{
  const haut = suite(0, 1, 40, (t) => [90 + 620 * t, 300 - 130 / (1 + t)]), bas = suite(0, 1, 40, (t) => [90 + 620 * t, 300 + 130 / (1 + t)]);
  F['02-suivre'] = titre('the channel narrows, the leaf speeds up') + aire([...haut, ...bas.slice().reverse()], ciel) + Ch(haut, gris, 8) + Ch(bas, gris, 8) +
    Fl(100, 300, 190, 300, bleu, 9) + Fl(530, 300, 710, 300, bleu, 9) + T(150, 262, '1 m/s', { c: bleu, s: 38 }) + T(630, 272, '2 m/s', { c: bleu, s: 38 }) +
    `<ellipse cx="400" cy="300" rx="34" ry="16" fill="${vert}"/>` + T(400, 148, '1.5 m/s', { c: vert, s: 40 }) + Lg(400, 164, 400, 272, vert, 3, '8 8') + T(400, 470, 'acceleration: 1.5 × 1 = 1.5 m/s²', { c: vert, s: 40 }) + Fl(400, 505, 90, 505, gris, 4) + Fl(400, 505, 710, 505, gris, 4) + T(150, 545, '1 metre', { c: gris, s: 32 }) + T(530, 552, 'at a fixed point: no change', { c: gris, s: 34 });
}
F['03-pression'] = titre('only the difference pushes') + Bx(270, 160, 260, 240, ciel, bleu, 0) + [190, 250, 310, 370].map((y) => Fl(90, y, 262, y, rouge, 10) + Fl(660, y, 538, y, rouge, 7)).join('') +
  T(400, 270, '1 m³', { s: 44 }) + T(400, 325, '1,000 kg', { s: 40 }) + T(165, 145, 'pressure', { c: rouge }) + T(640, 145, '1,500 Pa less', { c: rouge }) + Fl(270, 445, 530, 445, encre, 12) + T(400, 505, '1,500 N', { s: 42 }) + pied('1,500 / 1,000 = 1.5 m/s²', 562, 42, encre);
F['04-incompressible'] = titre('as much leaves as enters') + Bx(280, 170, 240, 220, ciel, bleu, 0) + Fl(160, 280, 272, 280, bleu, 11) + Fl(528, 280, 740, 280, bleu, 11) + Fl(400, 90, 400, 162, vert, 11) + Fl(400, 470, 400, 398, vert, 11) +
  T(180, 235, 'in', { c: bleu, s: 40 }) + T(640, 235, 'out, faster', { c: bleu, s: 40 }) + T(440, 130, 'in', { c: vert, s: 40, ...S }) + T(440, 450, 'in', { c: vert, s: 40, ...S }) + T(400, 294, '+1 − 1 = 0', { s: 42 }) + pied('water is squeezed, neither made nor lost', 545, 36);

// ——— Chapitre 2 ———
{
  const b = (x, l, t, u, v, c, f) => Bx(x, 170, l, 200, f, c) + T(x + l / 2, u ? 260 : 281, t, { c, s: 32 }) + (u ? T(x + l / 2, 302, u, { c, s: 32 }) : '') + T(x + l / 2, 440, v, { c, s: 34 });
  F['05-bilan'] = titre('for each cubic metre of water') + b(40, 240, 'mass ×', 'acceleration', '1,500 Pa/m', bleu, ciel) + T(308, 285, '=', { s: 56 }) + b(338, 190, 'pressure', '', '1,500 Pa/m', rouge, peche) + T(552, 285, '+', { s: 56 }) + b(578, 190, 'friction', '', 'almost 0', vert, menthe);
}
{
  const couche = (x, y, v, c, f) => Bx(x, y, 60 + 80 * v, 62, f, c, 8) + T(x + 14, y + 42, `${v} cm/s`, { c, s: 32, ...S });
  const pile = (x, m, t) => couche(x, 150, 3, encre, '#eef1f6') + couche(x, 222, m, vert, menthe) + couche(x, 294, 1, encre, '#eef1f6') + T(x + 150, 440, t, { s: 40, c: vert });
  F['06-frottement'] = titre('layers pull each other along') + pile(60, 2, 'no net force') + pile(440, 1.5, 'sped up') + Lg(400, 130, 400, 500, clair, 4) + pied('friction pulls towards the average', 560, 36);
}
{
  const b = (x, y, l, t, u, c, f) => Bx(x, y, l, 120, f, c) + T(x + l / 2, y + 56, t, { c, s: 42 }) + T(x + l / 2, y + 100, u, { c, s: 28 });
  const plus = (x, y) => Lg(x - 14, y, x + 14, y) + Lg(x, y - 14, x, y + 14);
  F['07-navier-stokes'] = titre('four terms, all in Pa/m') + b(40, 110, 330, 'ρ ∂v/∂t', 'change in place', encre, '#eef1f6') + plus(400, 170) + b(430, 110, 330, 'ρ (v·∇)v', 'transport', bleu, ciel) +
    Lg(30, 303, 60, 303) + Lg(30, 317, 60, 317) + b(80, 250, 290, '−∇p', 'pressure', rouge, peche) + plus(400, 310) + b(430, 250, 330, 'η ∇²v', 'friction', vert, menthe) + Lg(60, 412, 740, 412, clair, 4) + T(400, 500, 'div v = 0: no water made or lost', { s: 42 });
}
F['08-bords'] = titre('what happens at the edges?') + Bx(130, 160, 540, 290, ciel, 'none', 0) + Lg(130, 160, 670, 160, gris, 6, tirets) + Lg(130, 450, 670, 450, gris, 6, tirets) + Lg(130, 160, 130, 450, bleu, 8) + Lg(670, 160, 670, 450, rouge, 8) +
  [210, 305, 400].map((y) => Fl(50, y, 122, y, bleu, 8) + Fl(680, y, 756, y, bleu, 8)).join('') + rond(360, 305, 62) + T(360, 317, 'v = 0', { s: 34 }) + T(400, 136, 'water slides', { c: gris }) + T(400, 494, 'water slides', { c: gris }) +
  T(30, 545, 'inlet: speed given', { c: bleu, s: 36, ...S }) + T(770, 545, 'outlet: pressure fixed', { c: rouge, s: 36, ...G });
{
  const Y = (y) => 440 - 300 * y, V = (y) => 4 * y * (1 - y);
  F['09-poiseuille'] = titre('friction balances pressure') + Bx(200, 100, 520, 40, roche, 'none', 0) + Bx(200, 440, 520, 40, roche, 'none', 0) + [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((y) => Fl(260, Y(y), 260 + 380 * V(y), Y(y), y === 0.5 ? encre : bleu, 6)).join('') + Ch(suite(0, 1, 50, (y) => [260 + 380 * V(y), Y(y)]), bleu, 6) +
    [200, 290, 380].map((y) => Fl(60, y, 180, y, rouge, 9)).join('') + T(115, 160, 'pressure', { c: rouge, s: 32 }) + T(700, 210, '0.1 m/s', { s: 38, ...G }) + T(460, 132, 'speed 0', { c: gris, s: 30 }) + T(460, 471, 'speed 0', { c: gris, s: 30 }) + pied('two plates, 2 mm apart: a parabola', 548, 36);
}

// ——— Chapitre 3 ———
F['10-reynolds'] = titre('5 mm rod in a stream of 1 cm/s') + T(60, 150, 'transport: 20 Pa/m', { c: bleu, s: 40, ...S }) + Bx(60, 170, 680, 90, bleu, 'none', 6) + T(60, 340, 'friction: 0.4 Pa/m', { c: vert, s: 40, ...S }) + Bx(60, 360, 13.6, 90, vert, 'none', 2) + T(400, 530, 'ratio: 20 / 0.4 = 50 = Re', { s: 48 });
{
  const ligne = (y, a, c, col) => T(40, y, a, { ...S, s: 38 }) + T(760, y, c, { ...G, s: 42, c: col });
  F['11-longueur'] = titre('Re = U × D / ν, in water') + Bx(300, 105, 90, 130, roche, gris, 0) + [125, 170, 215].map((y) => Fl(90, y, 230, y, bleu, 8)).join('') + Lg(430, 105, 430, 235, rouge, 6) + Lg(415, 105, 445, 105, rouge, 6) + Lg(415, 235, 445, 235, rouge, 6) + T(465, 183, 'D faces the stream', { c: rouge, s: 32, ...S }) +
    ligne(330, 'rod 5 mm, 1 cm/s', '50', encre) + Lg(40, 360, 760, 360, clair, 3) + ligne(420, 'pier 1 m, 1 cm/s', '10,000', encre) + Lg(40, 450, 760, 450, clair, 3) + ligne(510, 'pier 1 m, 1 m/s', '1,000,000', encre);
}
{
  const R = repere(0, 0.45, 0, 5, { x: 60, y: 130, l: 680, h: 330 }), d = (x) => coucheLimite(x, 1, EAU) * 1000;
  const prof = (x) => { // profil de Blasius : hauteur jusqu’à 8 unités de x/√Re
    const pas = d(x) / 4.91; let s = '';
    for (const k of [2, 4, 6, 8]) s += Fl(R.X(x), R.Y(k * 0.5 * pas), R.X(x) + 25 + 70 * python.blasius.profil[k], R.Y(k * 0.5 * pas), bleu, 4);
    return s + Pt(R.X(x), R.Y(0), bleu, 8) + T(R.X(x) - 22, R.Y(0) - 10, '0', { c: bleu, s: 32 });
  };
  const c = suite(0, 0.45, 80, (x) => R.p(x, x ? d(x) : 0));
  F['12-couche-limite'] = titre('the slowed layer thickens like √x') + aire([...c, R.p(0.45, 0)], ciel) + Ch(c, bleu, 7) + Bx(60, 460, 680, 22, roche, 'none', 0) + prof(0.2) + [0.1, 0.4].map((x) => Lg(...R.p(x, 0), ...R.p(x, d(x)), rouge, 6)).join('') +
    T(R.X(0.1) - 40, R.Y(d(0.1)) - 34, '1.6 mm', { c: rouge, s: 38 }) + T(R.X(0.4) - 6, R.Y(d(0.4)) - 24, '3.1 mm', { c: rouge, s: 38 }) + T(R.X(0.1), 522, '10 cm') + T(R.X(0.4), 522, '40 cm') + Fl(70, 160, 190, 160, bleu, 9) + T(205, 172, 'water, 1 m/s', { c: bleu, ...S }) + pied('height greatly enlarged', 574, 32);
}
F['13-essai'] = titre('one small sideways push, then nothing') + Bx(40, 130, 720, 360, ciel, 'none', 0) + Lg(40, 130, 760, 130, gris, 6) + Lg(40, 490, 760, 490, gris, 6) + Bx(238, 288, 45, 45, roche, gris, 0) + [180, 245, 375, 440].map((y) => Fl(55, y, 150, y, bleu, 7)).join('') +
  Pt(193, 297, bleu, 9) + Pt(193, 324, encre, 9) + T(193, 272, 'dye', { s: 30 }) + Fl(328, 350, 328, 272, rouge, 10) + T(328, 395, 'push', { c: rouge, s: 34 }) + Lg(396, 260, 396, 360, gris, 4, '10 8') + T(396, 240, 'P', { s: 38 }) + T(585, 350, '?', { s: 120 }) + pied('square of side D, channel 8 D wide', 550, 36);

// ——— Chapitre 4 ———
const bilan = (n, coul, t) => Bx(290, 170, 220, 200, ciel, bleu, 0) + Fl(140, 270, 282, 270, bleu, 11) + Fl(518, 270, 670, 270, bleu, 11) + Fl(400, 450, 400, 378, vert, 11) + Fl(400, 162, 400, 92, vert, 11) +
  T(190, 235, n[0], { c: bleu, s: 44 }) + T(615, 235, n[1], { c: bleu, s: 44 }) + T(424, 432, n[2], { c: vert, s: 44, ...S }) + T(424, 138, n[3], { c: vert, s: 44, ...S }) + T(400, 288, t, { c: coul, s: 46 });
F['14-provisoire'] = titre('without pressure', 36) + bilan(['10', '12', '1', '2'], rouge, '+3') + T(400, 510, '14 out, 11 in: 3 too many', { c: rouge, s: 44 }) + pied('speeds in cm/s', 562);
F['15-projection'] = titre('correct each face by 0.75', 36) + bilan(['10.75', '11.25', '1.75', '1.25'], vert, '0') + T(400, 510, '12.5 out, 12.5 in: balanced', { c: vert, s: 44 }) + pied('speeds in cm/s', 562);
{
  // Bloc 8 × 8 du tirage de 16-projection.py, autour du plus grand défaut.
  const s = [[-0.2, 1.0, -0.6, -0.2, 1.7, -3.9, -0.3, 2.4], [-0.3, -2.0, -0.4, 0.3, 1.9, 1.4, -0.6, 3.6], [1.1, 1.1, -1.3, 3.0, 2.6, 1.4, 0.2, -1.7], [6.3, -3.5, 3.1, -3.6, -1.9, 1.1, 0.3, -5.3], [-2.6, -0.7, 1.0, 0.4, -2.2, 1.3, -1.1, 3.3], [2.0, -0.1, 0.0, 2.6, -1.1, -0.5, -2.1, 1.2], [-1.9, 0.7, -2.5, -2.2, -0.9, -0.8, 1.4, -0.8], [-1.1, 2.6, 0.2, 2.4, 1.0, -0.6, -0.6, -0.2]];
  const grille = (x, f) => s.map((l, i) => l.map((v, j) => Bx(x + 36 * i, 160 + 36 * j, 34, 34, f(v), clair, 0).replace('stroke-width="4"', 'stroke-width="1"')).join('')).join('');
  const teinte = (v) => { const k = Math.min(1, Math.abs(v) / 6.33), m = (a) => Math.round(255 + (a - 255) * k); return v > 0 ? `rgb(${m(173)},${m(58)},${m(20)})` : `rgb(${m(25)},${m(82)},${m(173)})`; };
  F['16-programme'] = titre('water made (red) or lost (blue)', 38) + grille(40, teinte) + grille(476, () => '#ffffff') + Bx(474, 158, 290, 290, 'none', gris, 0) + Fl(344, 303, 460, 303, encre, 10) + T(400, 132, 'projection', { s: 30 }) +
    T(184, 500, 'before', { s: 38 }) + T(184, 550, 'up to 6.33', { c: rouge, s: 40 }) + T(620, 500, 'after', { s: 38 }) + T(620, 550, 'below 10⁻¹²', { c: vert, s: 40 });
}
{
  const p = [100, 0, 100, 0, 100], X = (i) => 60 + 136 * i;
  F['17-damier'] = titre('pressure jumps, computed slope is zero') + p.map((v, i) => boite(X(i), 230, 128, 120, `${v}`, rouge, v ? peche : '#fff', 46)).join('') + T(400, 400, 'pressure, in Pa', { c: rouge }) +
    [1, 2, 3].map((i) => { const [a, b] = [X(i - 1) + 72, X(i + 1) + 56], y = i === 2 ? 440 : 205, k = i === 2 ? 28 : -28, c = i === 2 ? vert : bleu; return Ch([[a, y], [a, y + k], [b, y + k], [b, y]], c, 6) + T((a + b) / 2, i === 2 ? y + 68 : y - 46, i === 2 ? '0 − 0 = 0' : '100 − 100 = 0', { c, s: 34 }); }).join('');
}
{
  const v1 = (x) => Fl(x - 48, 270, x + 48, 270, bleu, 11), v2 = (x, y) => Fl(x, y + 40, x, y - 40, vert, 11);
  F['18-decalee'] = titre('pressure inside, velocity on the faces') + Bx(140, 150, 260, 240, ciel, gris, 0) + Bx(400, 150, 260, 240, ciel, gris, 0) + [140, 400, 660].map(v1).join('') + [270, 530].map((x) => v2(x, 150) + v2(x, 390)).join('') + Pt(270, 270, rouge, 13) + Pt(530, 270, rouge, 13) +
    T(270, 322, 'p = 100', { c: rouge }) + T(530, 322, 'p = 0', { c: rouge }) + T(64, 330, 'v₁', { c: bleu, s: 42 }) + T(320, 128, 'v₂', { c: vert, s: 42 }) + T(400, 500, '0 − 100: the jump is seen', { s: 42 }) + pied('slope at the shared face', 552, 36);
}
{
  const R = repere(0, 0.05, 0, 0.04, { x: 120, y: 110, l: 620, h: 360 }), k = 0.02, bord = Math.sqrt(0.0008);
  F['19-stabilite'] = titre('two limits, the smaller one decides') + aire([R.p(0, 0), ...suite(0, bord, 40, (x) => R.p(x, 25 * x * x)), R.p(0.05, k), R.p(0.05, 0)], menthe) + R.axes + Ch(suite(0, 0.04, 50, (x) => R.p(x, 25 * x * x)), vert, 7) + Lg(...R.p(0, k), ...R.p(0.05, k), bleu, 7) +
    Lg(R.X(1 / 32), R.Y(0), R.X(1 / 32), R.Y(0.0244), gris, 4, '10 10') + Pt(...R.p(1 / 32, 0.0244), vert, 12) + Pt(...R.p(1 / 32, k), bleu, 12) + T(R.X(1 / 32) - 18, R.Y(0.0244) - 16, '0.024 s', { c: vert, ...G }) + T(R.X(0.001), R.Y(k) - 16, 'transport: 0.020 s', { c: bleu, ...S }) + T(R.X(0.04) - 20, 134, 'friction', { c: vert, ...G }) +
    T(R.X(0.04), R.Y(0.008), 'stable', { s: 42 }) + T(R.X(1 / 32), 510, '1/32 m') + T(740, 562, 'cell size', { c: gris, ...G }) + T(120, 96, 'time step', { c: gris, s: 32 });
}
{
  const e = python.tourbillons.espace, R = repereLog(12, 85, 0.0007, 0.04, { z: { x: 120, y: 110, l: 420, h: 360 } });
  const m = (x, y, c) => rond(x, y, 38, c === rouge ? peche : ciel, c) + spirale(x, y, 26, c, 5, c === rouge ? 1 : -1, 1.4);
  F['20-ordre'] = titre('half the cell size, a quarter of the error', 38) + R.axes + Lg(...R.p(13, e[0] * (16 / 13) ** 2), ...R.p(80, e[0] * (16 / 80) ** 2), gris, 4, tirets) + e.map((v, i) => { const n = 16 * 2 ** i; return Pt(...R.p(n, v), bleu, 14) + T(R.X(n) + 20, R.Y(v) - 16, ['0.0187', '0.0047', '0.0012'][i], { c: bleu, ...S }) + T(R.X(n), 512, `${n}`); }).join('') + T(330, 562, 'cells per side', { c: gris }) + T(120, 96, 'error, m/s', { c: gris, s: 32 }) +
    [0, 1].flatMap((i) => [0, 1].map((j) => m(640 + 90 * i, 200 + 90 * j, (i + j) % 2 ? rouge : bleu))).join('') + T(300, 440, 'slope 2', { c: gris });
}
{
  const l = (y, t) => T(30, y + 28, t, { s: 38, ...S }), cel = (x, y, t, c, f) => boite(x, y - 34, 210, 100, t, c, f, 40);
  F['21-angle-mort'] = titre('vortices: does the test see the fault?') + T(425, 145, 'correct', { c: vert, s: 36 }) + T(655, 145, 'no transport', { c: rouge, s: 36 }) + l(230, 'in place') + cel(320, 230, '0.00013', vert, menthe) + cel(550, 230, '0.00013', rouge, peche) + croix(655, 332, 18) +
    l(430, 'carried along') + cel(320, 430, '0.005', vert, menthe) + cel(550, 430, '0.456', rouge, peche) + coche(655, 534).replace('stroke-width="7"', 'stroke-width="9"') + T(30, 575, 'error, in m/s', { c: gris, ...S });
}
{
  const R = repere(-0.3, 1, 0, 1, { x: 90, y: 110, l: 640, h: 370 });
  const ghia = [[0.9688, 0.78871], [0.9531, 0.68717], [0.8516, 0.23151], [0.7344, 0.00332], [0.6172, -0.13641], [0.5, -0.20581], [0.2813, -0.15662], [0.1719, -0.1015], [0.0625, -0.04192]];
  F['22-cavite'] = titre('our curve, and points published in 1982', 38) + Lg(R.X(0), 110, R.X(0), 480, clair, 4) + Lg(90, 480, 730, 480, gris, 4) + Lg(90, 110, 730, 110, roche, 10) + Fl(560, 110, 730, 110, encre, 8) + T(700, 158, 'lid', { s: 34 }) + Ch(python.cavite.profil.map((v, i) => R.p(v, i / 40)), bleu, 7) + ghia.map(([y, v]) => Pt(...R.p(v, y), '#e07a1f', 11)).join('') +
    T(R.X(-0.21), 520, '−0.21', { c: bleu }) + T(R.X(0), 520, '0') + T(R.X(1), 520, 'U') + T(410, 566, 'horizontal speed, at mid-width', { c: gris }) + T(480, 330, 'Re = 100, 32 × 32 cells', { s: 32, ...S, a: 'middle' }) + T(480, 385, 'points: Ghia', { c: '#b85c0e', s: 34 });
}

// ——— Chapitre 5 ———
{
  const R = repere(0, 48, -0.35, 0.35, { x: 110, y: 110, l: 640, h: 380 }), s = (re) => python.sillages.find((q) => q.Re === re).P;
  /** Courbe lisse par les points tous les 0,4 D/U. */
  const lisse = (y) => y.flatMap((v, i) => (i === y.length - 1 ? [[i * 0.4, v]] : [0, 0.25, 0.5, 0.75].map((t) => { const [a, b, c] = [y[i - 1] ?? v, y[i + 1], y[i + 2] ?? y[i + 1]]; return [(i + t) * 0.4, 0.5 * (2 * v + (b - a) * t + (2 * a - 5 * v + 4 * b - c) * t * t + (3 * v - a - 3 * b + c) * t ** 3)]; })));
  F['23-detachement'] = titre('after one push, two outcomes') + Lg(110, R.Y(0), 750, R.Y(0), clair, 4) + Lg(110, 110, 110, 490, gris, 4) + Ch(lisse(s(60)).map((p) => R.p(...p)), bleu, 6) + Ch(lisse(s(40)).map((p) => R.p(...p)), vert, 6) +
    T(96, R.Y(0.3) + 12, '0.3', { ...G }) + T(96, R.Y(0) + 12, '0', { ...G }) + T(96, R.Y(-0.3) + 12, '−0.3', { ...G }) + T(250, 140, 'Re = 60: grows', { c: bleu, s: 36 }) + T(270, 470, 'Re = 40: fades', { c: vert, s: 36 }) + T(750, 528, '48', { ...G }) + T(110, 528, '0') + T(400, 528, 'time, in D/U', { c: gris }) + pied('sideways speed at P, as a fraction of U', 576, 32);
}
{
  const o = (x) => rond(x, 250, 24), X = [100, 290, 485, 690], L = (pts, e = 5) => Ch(pts, bleu, e);
  const contour = (x, s) => L(suite(-75, 85, 40, (t) => [x + t, 250 + s * (14 + 26 * Math.exp(-((t / 32) ** 2)))]));
  const gros = suite(0, 6, 6, (i) => i);
  F['24-regimes'] = titre('long, isolated round cylinder') + '<g transform="translate(0 45)">' + o(X[0]) + contour(X[0], 1) + contour(X[0], -1) + o(X[1] - 40) + spirale(X[1] + 12, 234, 13, bleu, 4, -1, 1.4) + spirale(X[1] + 12, 266, 13, bleu, 4, 1, 1.4) + L([[X[1] - 85, 226], [X[1] - 40, 214], [X[1] + 10, 212], [X[1] + 65, 244]]) + L([[X[1] - 85, 274], [X[1] - 40, 286], [X[1] + 10, 288], [X[1] + 65, 256]]) +
    o(X[2] - 65) + spirale(X[2] - 14, 228, 18, bleu, 5) + spirale(X[2] + 28, 272, 18, bleu, 5, -1) + spirale(X[2] + 70, 228, 18, bleu, 5) + o(X[3] - 65) + gros.map((i) => spirale(X[3] - 25 + 18 * i, 250 + [-22, 18, -6, 30, -32, 8, -14][i], [15, 19, 10, 13, 16, 20, 11][i], i % 2 ? violet : bleu, 4, i % 2 ? 1 : -1, 1.5)).join('') +
    Fl(30, 380, 775, 380, gris, 5) + [[195, '4'], [390, '47'], [592, '180']].map(([x, t]) => Lg(x, 130, x, 395, clair, 4) + T(x, 432, t, { s: 42 })).join('') + T(740, 432, 'Re', { c: gris, s: 38 }) + T(X[0], 165, 'hugs', { s: 32 }) + T(X[1] + 2, 165, 'attached', { s: 32 }) + T(X[2] + 5, 165, 'in turn', { s: 32 }) + T(X[3] - 2, 165, '3D, then', { s: 32 }) + T(X[3] - 2, 345, 'turbulent', { s: 32 }) + '</g>';
}
F['25-turbulence'] = titre('large whirls break into smaller ones') + spirale(170, 270, 105, bleu, 9, 1, 2.6) + Fl(290, 270, 350, 270, gris, 6) + [[395, 215], [420, 320]].map(([x, y]) => spirale(x, y, 45, bleu, 6, -1, 2.2)).join('') + Fl(480, 270, 540, 270, gris, 6) + [[580, 205], [600, 275], [572, 335]].map(([x, y]) => spirale(x, y, 20, bleu, 4, 1, 1.7)).join('') + Fl(640, 270, 700, 270, gris, 6) + [[730, 225], [745, 265], [728, 305], [752, 335]].map(([x, y]) => Pt(x, y, bleu, 5)).join('') +
  T(170, 430, '1 m', { s: 42 }) + T(760, 430, '0.03 mm', { s: 42, ...G }) + T(40, 500, 'energy goes in', { c: vert, s: 36, ...S }) + T(760, 500, 'turned into heat', { c: rouge, s: 36, ...G }) + pied('1 m pier, Re = 1,000,000: rough sizes', 566);
{
  const R = repereLog(300, 3e6, 1e5, 1e15, { z: { x: 110, y: 110, l: 640, h: 370 } }), n = (x) => x ** 2.25;
  F['26-cout'] = titre('cells needed to see every whirl') + R.axes + Ch([R.p(300, n(300)), R.p(3e6, n(3e6))], bleu, 7) + [[1e3, '6 million', 1], [1e4, '1 billion', 1], [1e6, '32,000 billion', -1]].map(([x, t, s], i) => Pt(...R.p(x, n(x)), i === 2 ? rouge : bleu, 14) + T(R.X(x) + 24 * s, R.Y(n(x)) + (s > 0 ? 30 : -14), t, { c: i === 2 ? rouge : bleu, s: 38, ...(s > 0 ? S : G) })).join('') + T(R.X(1e6) + 0, R.Y(1e6), '1 m pier', { c: rouge, s: 36 }) + Lg(R.X(1e6), R.Y(n(1e6)) + 20, R.X(1e6), R.Y(1e6) - 40, rouge, 3, '8 8') +
    [[1e3, '1,000'], [1e4, '10,000'], [1e6, '1,000,000']].map(([x, t]) => T(R.X(x), 520, t, { s: 32 })).join('') + T(430, 570, 'Re, logarithmic scales', { c: gris }) + '';
}
{
  const X = [50, 105, 160, 215, 270, 325, 380], Y = (v) => 460 - 160 * v;
  F['27-moyenne'] = titre('the mean hides part of the push') + Lg(50, 460, 390, 460, gris, 4) + Lg(50, 120, 50, 460, gris, 4) + Ch(X.slice(0, -1).flatMap((x, i) => { const v = i % 2 ? 0.5 : 1.5; return [[x, Y(v)], [X[i + 1], Y(v)]]; }), bleu, 7) + Lg(50, Y(1), 390, Y(1), rouge, 5, tirets) + halo(T(290, Y(1.5) - 16, '1.5', { c: bleu, s: 36 })) + T(132, Y(0.5) + 44, '0.5', { c: bleu, s: 36 }) + T(410, Y(1) + 12, '1', { c: rouge, s: 40 }) + T(220, 508, 'speed, m/s', { c: gris }) +
    T(610, 185, 'mean, squared: 1', { c: rouge, s: 34 }) + T(610, 245, 'mean of the squares:', { c: bleu, s: 32 }) + T(610, 295, '1.25', { c: bleu, s: 46 }) + Bx(460, 375, 300, 110, lilas, violet) + T(610, 422, 'missing: 0.25', { c: violet, s: 38 }) + T(610, 466, '250 Pa in water', { c: violet, s: 32 });
}
{
  const l = (y, n, k, b) => T(30, y + 52, n, { s: 42, ...S }) + (k > 0 ? Bx(170, y, 590 * k, 74, ciel, bleu, 0) : '') + (k < 1 ? Bx(170 + 590 * k, y, 590 * (1 - k), 74, lilas, violet, 0) : '') + T(465, y + 112, b, { c: gris, s: 32 });
  F['28-choisir'] = T(175, 58, 'computed', { c: bleu, s: 42 }) + T(560, 58, 'or modelled?', { c: violet, s: 42 }) + T(170, 116, 'large whirls', { ...S, s: 30 }) + T(760, 116, 'small whirls', { ...G, s: 30 }) + l(132, 'DNS', 1, 'huge cost') + l(282, 'LES', 0.6, 'high cost') + l(432, 'RANS', 0, 'averages only, lowest cost');
}
{
  const R = repereLog(1e-5, 10, 0.1, 1, { ly: false, z: { x: 50, y: 100, l: 700, h: 300 } }), s = 47e-6;
  F['29-reponse'] = titre('pier 1 m wide, alone in deep water') + Bx(R.X(s), 385, 750 - R.X(s), 30, ciel, 'none', 0) + Fl(50, 400, 765, 400, gris, 5) + Lg(R.X(s), 300, R.X(s), 425, rouge, 7) + Lg(R.X(1), 350, R.X(1), 425, bleu, 7) + T(R.X(s) + 14, 215, 'threshold', { c: rouge, s: 38, }) + T(R.X(s) + 14, 260, 'Re = 47', { c: rouge, s: 38 }) + T(30, 470, '17 cm per hour', { c: rouge, s: 38, ...S }) + T(R.X(1), 470, '1 m/s', { c: bleu, s: 38 }) + T(R.X(1) - 30, 300, 'Re = 1,000,000', { c: bleu, s: 38 }) +
    rond(420, 180, 34) + [[485, 160, 24], [515, 205, 20], [560, 150, 28], [600, 200, 24], [650, 165, 32], [700, 205, 18], [715, 140, 14]].map(([x, y, k], i) => spirale(x, y, k, i % 2 ? violet : bleu, 5, i % 2 ? 1 : -1, 1.7)).join('') + pied('speed of the stream, logarithmic scale', 550, 34);
}

export default F;
