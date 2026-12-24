import fs from 'node:fs';
import { bleu, Bx, Ch, ciel, clair, Code, croix, encre, Fl, gris, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { aire, valeurMarche } from '../../src/lib/simulateurs/lecons/projet-controle-dimensionnel.ts';

// Couleurs : la pièce en encre, la lumière et l’image en bleu, l’erreur et le refus en rouge, l’accord en vert, le doute en violet.
const racine = new URL('../../', import.meta.url);
const lire = (f) => fs.readFileSync(new URL(f, racine), 'utf8');
const ref = JSON.parse(lire('src/lib/simulateurs/references/projet-controle-dimensionnel.json'));
const sortie = (n) => lire(`contenu/superieur/simulation/projet-controle-dimensionnel/code/${n}.txt`);
const nombres = (t) => t.match(/-?\d+(\.\d+)?/g).map(Number);

const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 570, s = 34, c = gris) => T(400, y, t, { c, s });
const rond = (x, y, k, f, c = encre, e = 6, d = '') => `<circle cx="${x}" cy="${y}" r="${k}" fill="${f}" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
const double = (x1, x2, y, c = encre, e = 5) => Fl((x1 + x2) / 2, y, x1, y, c, e) + Fl((x1 + x2) / 2, y, x2, y, c, e);
const camera = (x, y) => Bx(x - 60, y, 120, 62, encre, 'none', 10) + Bx(x - 34, y + 62, 68, 26, gris, 'none', 4);

{
  F['01-une-piece'] = titre('can this camera guarantee the hole?') + camera(200, 90) + Lg(172, 180, 96, 400, bleu, 4, tirets) + Lg(228, 180, 304, 400, bleu, 4, tirets) +
    Bx(40, 400, 56, 24, encre, 'none', 2) + Bx(304, 400, 56, 24, encre, 'none', 2) + Bx(30, 450, 340, 34, '#ffe9a8', '#c99a00', 8) + T(200, 525, 'lamp', { s: 34 }) + T(272, 130, 'camera', { ...S, s: 34, c: gris }) + T(200, 408, 'hole', { s: 34, c: gris }) +
    Bx(440, 190, 320, 240, '#c9d2de', encre) + rond(600, 310, 88, '#fff', encre, 6) + double(514, 686, 310, bleu) + T(600, 288, '20 mm', { c: bleu, s: 36 }) + T(600, 480, '20 ± 0.05 mm', { s: 42 }) + T(600, 160, 'seen from above', { c: gris, s: 32 }) + pied('the part and the tolerance are made up', 575, 30);
}
{
  const l = (y, a, t, u, c, f) => Bx(40, y, 720, 170, f, c) + T(80, y + 62, a, { ...S, c, s: 44 }) + T(150, y + 62, t, { ...S, s: 38 }) + T(150, y + 122, u, { ...S, c: gris, s: 34 });
  F['02-deux-sens'] = titre('“within 0.05 mm”: two promises') + l(100, 'A', 'the part is within ± 0.05 mm', 'good or bad? the camera must sort', vert, menthe) + l(300, 'B', 'the reading errs by 0.05 at most', 'the size, more or less well known', violet, lilas) + T(400, 540, 'this project answers A', { c: vert, s: 40 });
}
{
  const pts = suite(0, 2 * Math.PI, 160, (t) => { const k = 150 + 13 * Math.cos(2 * t) + 7 * Math.cos(5 * t + 1); return [250 + k * Math.cos(t), 310 + k * Math.sin(t)]; });
  F['03-mesurande'] = titre('no hole is a perfect circle') + Bx(50, 100, 400, 420, '#c9d2de', encre) + `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="#fff" stroke="${encre}" stroke-width="6"/>` + rond(250, 310, 150, 'none', bleu, 6, tirets) + rond(250, 310, 133, 'none', rouge, 5) +
    T(490, 210, 'mean circle', { ...S, c: bleu, s: 40 }) + T(490, 254, 'what we measure', { ...S, c: gris, s: 32 }) + T(490, 350, 'largest pin', { ...S, c: rouge, s: 40 }) + T(490, 394, 'another question', { ...S, c: gris, s: 32 }) + T(490, 480, 'at 20 °C', { ...S, s: 40 }) + pied('shape exaggerated', 566, 30);
}
{
  const X = (v) => 400 + v * 6;
  F['04-regle'] = titre('the rule, written first') + Bx(X(-50), 170, 600, 80, menthe, vert, 0) + T(400, 222, 'tolerance: ± 50 µm', { s: 38 }) + Bx(X(-12.5), 310, 150, 60, peche, rouge, 0) + T(X(12.5) + 24, 352, 'doubt U: ± 12.5 µm', { ...S, c: rouge, s: 32 }) +
    T(400, 460, 'U ≤ a quarter of 50 µm', { s: 44 }) + T(X(-50), 150, '−50', { c: gris, s: 32 }) + T(X(50), 150, '+50', { c: gris, s: 32 }) + pied('a common habit, not a law', 540);
}
{
  const g = suite(0, 7, 7, (i) => Lg(80 + i * 60, 130, 80 + i * 60, 430, clair, 3)).join('') + suite(0, 5, 5, (i) => Lg(80, 130 + i * 60, 500, 130 + i * 60, clair, 3)).join('');
  F['05-au-pixel'] = titre('one pixel is almost the whole margin', 38) + g + Bx(260, 250, 60, 60, ciel, bleu, 0) + Lg(530, 250, 530, 310, bleu, 8) + T(550, 292, 'pixel: 38 µm', { ...S, c: bleu, s: 32 }) + Lg(530, 351, 530, 430, vert, 8) + T(550, 402, 'margin: 50 µm', { ...S, c: vert, s: 32 }) +
    T(400, 500, '50 / 38 = 1.3 pixel', { s: 46 }) + pied('and a diameter has two edges', 560);
}
{
  const xb = 170, yb = 440, yf = 330; // bord côté lampe, bord côté caméra
  F['06-contre-jour'] = titre('lit from behind: two edges, one wall') + camera(560, 85) + Bx(30, yf, xb - 30, yb - yf, '#c9d2de', encre, 0) + Lg(xb, yf, xb, yb, rouge, 12) + Bx(30, 475, 700, 34, '#ffe9a8', '#c99a00', 8) +
    Lg(xb, yb, 540, 176, bleu, 5) + Lg(xb, yf, 526, 176, rouge, 4, tirets) + T(100, 398, 'part', { s: 34 }) + T(410, 350, 'far edge: the one we read', { ...S, c: bleu, s: 30 }) + T(210, 200, 'near edge', { ...G, c: rouge, s: 32, a: 'start' }) + Fl(250, 215, 182, 318, rouge, 4) + T(330, 425, 'wall: a grey rim', { ...S, c: rouge, s: 32 }) + T(385, 552, 'lamp', { s: 32 }) + pied('not to scale: the plate is 1 mm thick', 590, 28);
}
{
  const R = repere(-5, 5, 0, 1, { x: 80, y: 110, l: 640, h: 360 }), s = Math.sqrt(13 / 12);
  F['07-marche'] = titre('the sharp edge becomes a slope') + R.axes + Ch([[-5, 1], [0, 1], [0, 0.02], [5, 0.02]].map(([x, y]) => R.p(x, y)), encre, 5, tirets) + Ch(suite(-5, 5, 200, (x) => R.p(x, 0.02 + 0.98 * aire(-x / s))), bleu, 8) +
    T(R.X(0.4), 160, 'real edge', { ...S, s: 36 }) + T(R.X(1.5), 300, 'in the image', { ...S, c: bleu, s: 36 }) + T(R.X(-4.6), 440, 'hole: light', { ...S, c: gris, s: 34 }) + [-4, -2, 0, 2, 4].map((v) => T(R.X(v), 512, v === 0 ? '0' : String(v).replace('-', '−'), { c: gris, s: 32 })).join('') + pied('position, in pixels', 562);
}
{
  const g = [175, 180, 178, 175, 173, 145, 82, 28, 7, 4, 4];
  const lus = nombres(sortie('photo').split(':')[1]);
  if (String(lus) !== String(g)) throw new Error('photo.txt a changé');
  F['08-bruit'] = titre('the same light, never the same count') + suite(0, 10, 10, (i) => { const v = g[i]; return `<rect x="${50 + i * 64}" y="200" width="62" height="120" fill="rgb(${v},${v},${v})" stroke="${gris}" stroke-width="2"/>` + ([0, 5, 6, 10].includes(i) ? T(81 + i * 64, 370, v, { s: 34 }) : ''); }).join('') +
    T(50, 175, 'hole', { ...S, s: 36 }) + T(752, 175, 'metal', { ...G, s: 36 }) + T(400, 450, 'white: 7,000 ± 84 electrons', { s: 40 }) + T(400, 505, '√7,000 = 84', { c: gris, s: 36 }) + pied('11 pixels of our image, grey 0 to 255', 566, 32);
}
{
  const rang = (y, nom, g) => T(100, y - 18, nom, { ...S, s: 34 }) + g.map((v, i) => `<rect x="${100 + i * 100}" y="${y}" width="100" height="90" fill="rgb(${v},${v},${v})" stroke="${gris}" stroke-width="2"/>` + (![0, 2, 3].includes(i) ? '' : T(150 + i * 100, y + 128, v, { s: 34 }))).join('');
  F['09-image'] = titre('checked by a second drawing') + rang(140, 'formula', ref.image.formule) + rang(340, 'drawing 16 × finer', ref.image.dessin) + pied(`gap: ${ref.image.droite}% of white at most`, 545, 40, encre);
}
{
  const c = (x, t, l, k, f) => Bx(x, 100, 350, 400, f, k) + T(x + 175, 152, t, { c: k, s: 36 }) + l.map((v, i) => T(x + 28, 225 + i * 72, v, { ...S, s: 32 })).join('');
  F['10-cache'] = titre('what the program may know') + c(30, 'known', ['the image', 'ring certificate', 'height within ± 0.5'], vert, menthe) + c(420, 'hidden from it', ['true lens distance', 'height, tilt', 'wall, temperature', 'true diameter'], rouge, peche);
}
{
  const O = [90, 300], l = (z, h, c, d = '') => Lg(z, 300 - h, z, 300 + h, c, 10, d);
  F['11-hauteur'] = titre('the tray moves, the size read moves') + Lg(...O, 690, 300, clair, 4) + Lg(...O, 730, 300 - 165, bleu, 4) + Lg(...O, 730, 300 + 165, bleu, 4) + l(620, 125, encre) + l(560, 125, rouge) + Pt(...O, encre, 14) + T(100, 360, 'camera', { s: 34 }) + T(600, 480, 'same hole', { s: 34 }) + T(380, 120, 'closer: seen larger', { c: rouge, s: 36 }) + Fl(470, 135, 545, 175, rouge, 4) +
    pied('0.5 mm closer or further: ± 33 µm read', 550, 38, encre);
}
{
  const l = (y, a, v, c) => T(60, y, a, { ...S, s: 36 }) + T(740, y, v, { ...G, c, s: 38 }) + Lg(50, y + 24, 750, y + 24, clair, 3);
  F['12-petites'] = titre('smaller causes, one at a time') + T(740, 120, 'effect, µm', { ...G, c: gris, s: 32 }) + l(185, 'tilt of 1°', '−1.5', encre) + l(275, 'part 20 mm off centre', '−23', rouge) + l(365, 'wall 10% bright', '+6.4', rouge) + l(455, 'steel, 5 °C warmer', '+1.2', encre);
}
{
  const [ligne, q] = sortie('bord').trim().split('\n').map((x) => nombres(x.split(':')[1])), m = { noir: q[0], saut: q[1], place: q[2], largeur: q[3] };
  const R = repere(-6, 6, 0, 200, { x: 80, y: 100, l: 640, h: 380 });
  F['13-sous-pixel'] = titre('the edge, between two pixels') + R.axes + Lg(R.X(m.place), 110, R.X(m.place), 480, rouge, 5, tirets) + Ch(suite(-6, 6, 240, (x) => R.p(x, valeurMarche(m, x))), bleu, 6) + ligne.map((v, i) => [i - 8, v]).filter(([x]) => Math.abs(x) <= 6).map(([x, v]) => Pt(...R.p(x, v), encre, 10)).join('') +
    T(R.X(m.place) + 18, 145, 'edge: 0.41', { ...S, c: rouge, s: 40 }) + T(R.X(2.1), 290, 'fitted step', { ...S, c: bleu, s: 36 }) + T(R.X(-5.8), 210, 'grey levels read', { ...S, s: 32 }) + [-4, -2, 0, 2, 4].map((v) => T(R.X(v), 520, String(v).replace('-', '−'), { c: gris, s: 32 })).join('') + pied('position along one radius, in pixels', 568, 32);
}
{
  const l = (y, a, v) => T(70, y, a, { ...S, s: 38 }) + Lg(330, y - 12, 730, y - 12, clair, 12) + v.map((_, i) => Pt(350 + i * 180, y - 12, i === (v.d ?? 0) ? bleu : gris, 14)).join('') + T(530, y + 42, v.join('    ·    '), { c: gris, s: 32 });
  const d = (v, k) => Object.assign(v, { d: k });
  F['14-essai'] = titre('upset the station') + l(170, 'noise', d(['1%', '3%', '10%'], 0)) + l(290, 'lighting', d(['half', 'normal', 'double'], 1)) + l(410, 'distance', d(['299', '300', '301 mm'], 1)) + T(400, 535, 'diameter read: ?', { c: rouge, s: 46 });
}
{
  const c = [280, 310], k = 165, e = [18, -14, 10, 22, -20, 6, -12, 16, -8, 20, -18, 9], p = e.map((d, i) => { const a = (i * Math.PI) / 6 + 0.2; return [[c[0] + (k + d) * Math.cos(a), c[1] + (k + d) * Math.sin(a)], [c[0] + k * Math.cos(a), c[1] + k * Math.sin(a)]]; });
  F['15-cercle'] = titre('one circle for all the points') + rond(...c, k, 'none', bleu, 7) + p.map(([a, b]) => Lg(...a, ...b, rouge, 5) + Pt(...a, encre, 10)).join('') + Pt(...c, bleu, 11) + Lg(...c, c[0] + k, c[1], bleu, 4) + T(355, 296, 'R', { c: bleu, s: 42 }) + T(c[0] - 10, c[1] + 50, '(a, b)', { c: bleu, s: 36 }) + T(500, 210, 'three unknowns', { ...S, s: 36 }) + T(500, 262, 'a, b, R', { ...S, c: bleu, s: 42 }) + T(500, 360, 'gaps, squared,', { ...S, c: rouge, s: 34 }) + T(500, 404, 'then summed', { ...S, c: rouge, s: 34 }) + pied('12 points of 360, gaps exaggerated', 560, 32);
}
{
  const l = (y, t, u, c) => T(60, y, t, { ...S, s: 38 }) + T(740, y, u, { ...G, c, s: 42 }) + Lg(50, y + 26, 750, y + 26, clair, 3);
  F['16-moyenne'] = titre('independent errors shrink like 1/√n') + T(740, 130, 'share of σ left on R', { ...G, c: gris, s: 32 }) + l(205, '4 points', '1/2', encre) + l(290, '100 points', '1/10', encre) + l(375, '360 points', '1/19', bleu) + T(400, 480, 'if each point errs on its own', { s: 40 }) + pied('and if they are spread all around', 540);
}
{
  const d = (x, f, t, c) => rond(x, 290, 110, 'none', gris, 4, tirets) + suite(0, 11, 11, (i) => { const a = (i * Math.PI) / 6, k = f(i); const [p, q] = [110, 110 + k]; return Fl(x + p * Math.cos(a), 290 + p * Math.sin(a), x + q * Math.cos(a), 290 + q * Math.sin(a), c, 4); }).join('') + T(x, 480, t, { c, s: 38 });
  const e = [40, -40, 36, 44, -38, -42, 38, -36, 42, -44, 40, -40];
  F['17-communes'] = titre('two kinds of errors') + d(210, (i) => e[i], 'each its own', bleu) + d(590, () => 42, 'all together', rouge) + T(210, 528, 'noise', { c: gris, s: 34 }) + T(590, 528, 'height, lamp, scale', { c: gris, s: 34 }) + pied('the mean circle hides the second kind', 580, 32);
}
{
  const b = (y, a, t, c, f) => Bx(60, y, 680, 100, f, c) + T(90, y + 62, a, { ...S, c, s: 36 }) + T(710, y + 62, t, { ...G, s: 38 });
  F['18-bague'] = titre('a ring of known size gives the scale', 38) + b(100, 'certificate', '19.996 mm', vert, menthe) + b(225, 'mean of 10 images', '528.45 pixels', bleu, ciel) + Fl(400, 330, 400, 385, encre, 7) + T(430, 368, 'divide', { ...S, s: 34 }) + b(395, 'scale', '0.03784 mm per pixel', encre, '#f1f5fb') + pied('the theory said 0.03795', 555);
}
{
  const c = (x, t, l, k, f) => Bx(x, 100, 350, 380, f, k) + T(x + 175, 152, t, { c: k, s: 34 }) + l.map((v, i) => T(x + 28, 235 + i * 85, v, { ...S, s: 32 })).join('');
  F['19-sources'] = titre('where can the doubt come from?') + c(30, 'from the part', ['height, tilt', 'light on the wall', 'temperature'], bleu, ciel) + c(420, 'from the ring', ['height, 10 poses', 'wall, temperature', 'certificate'], violet, lilas) + pied('new for each part, or fixed for all of them', 545);
}
{
  const v = [['height of the part', 19.25], ['height of the ring', 6.09], ['light on the walls', 1.82 * Math.SQRT2], ['all the others', Math.sqrt(1 + 2 * 0.66 ** 2 + 0.64 ** 2 + 0.01)]];
  F['20-bilan'] = titre('one source weighs almost everything', 38) + v.map(([t, u], i) => T(50, 160 + i * 76, t, { ...S, s: 34 }) + Bx(380, 130 + i * 76, u * 15, 42, i ? ciel : peche, i ? bleu : rouge, 0) + T(394 + u * 15, 163 + i * 76, u.toFixed(1), { ...S, s: 34 })).join('') + Lg(50, 432, 750, 432, gris, 3) + T(400, 505, 'total 20.4 µm, so U = 41: limit 12.5', { c: rouge, s: 38 });
}
{
  const h = ref.histo[0], R = repere(-60, 60, 0, 80, { x: 70, y: 110, l: 660, h: 350 }), l = R.X(4) - R.X(0);
  F['21-tirages'] = titre('100,000 draws, tray as it is') + h.map((v, i) => (v ? Bx(R.X(-60 + 4 * i), R.Y(v), l, 460 - R.Y(v), ciel, bleu, 0) : '')).join('') + R.axes + [-41, 41].map((x) => Lg(R.X(x), 130, R.X(x), 460, violet, 5, tirets)).join('') + T(R.X(0), 170, '98.6% within ± U', { c: violet, s: 36 }) + [-50, -25, 0, 25, 50].map((v) => T(R.X(v), 500, String(v).replace('-', '−'), { c: gris, s: 32 })).join('') + pied('error of the result, µm', 548);
}
{
  const u = (h) => { const p = (1000 * 20) / 300 / Math.sqrt(3); return 2 * Math.sqrt((p * h) ** 2 * 1.1 + 2 * 1.8187 ** 2 + 1 + 2 * 0.664 ** 2 + 0.01); };
  if (Math.abs(u(0.05) - ref.bilans.cale.U) > 0.1) throw new Error('courbe de U');
  const R = repere(0, 0.55, 0, 45, { x: 90, y: 110, l: 640, h: 360 });
  F['22-caler'] = titre('hold the height, and the doubt falls') + R.axes + Lg(R.X(0), R.Y(12.5), R.X(0.55), R.Y(12.5), vert, 5, tirets) + Ch(suite(0, 0.53, 120, (h) => R.p(h, u(h))), bleu, 7) + Pt(...R.p(0.5, u(0.5)), rouge, 14) + Pt(...R.p(0.05, u(0.05)), vert, 14) +
    T(R.X(0.5) - 26, R.Y(u(0.5)) + 6, 'tray: 41', { ...G, c: rouge, s: 38 }) + T(R.X(0.05) + 24, R.Y(u(0.05)) + 32, 'stops: 7', { ...S, c: vert, s: 38 }) + T(R.X(0.54), R.Y(12.5) + 40, 'limit 12.5 µm', { ...G, c: vert, s: 34 }) + T(100, 100, 'U, in µm', { ...S, c: gris, s: 32 }) + [0.1, 0.3, 0.5].map((v) => T(R.X(v), 512, v, { c: gris, s: 32 })).join('') + pied('height known within ± … mm', 562);
}
{
  const b = (y, t, p, c, u) => T(50, y - 18, t, { ...S, s: 36 }) + Bx(50, y, p * 180, 60, ciel, bleu, 0) + Bx(50, y + 74, c * 180, 60, lilas, violet, 0) + T(66 + p * 180, y + 44, u, { ...S, c: bleu, s: 34 }) + T(66 + c * 180, y + 118, '2.3', { ...S, c: violet, s: 34 });
  F['23-commune'] = titre('the mean of 100 parts keeps the ring') + b(145, 'one part', 2.7, 2.3, '2.7') + b(355, 'mean of 100 parts', 0.27, 2.3, '0.3') + T(690, 192, 'own', { c: bleu, s: 38 }) + T(670, 266, 'common', { c: violet, s: 38 }) + pied('standard uncertainty in µm, part held by stops', 565, 32);
}
{
  const l = ['A', 'B', 'C'].map((o, j) => T(70, 205 + j * 90, o, { c: violet, s: 44 }) + suite(0, 9, 9, (i) => Bx(110 + i * 65, 160 + j * 90, 58, 70, '#f1f5fb', clair, 6) + [0, 1, 2].map((k) => Pt(125 + i * 65 + k * 14, 195 + j * 90, bleu, 6)).join('')).join('')).join('');
  F['24-poseurs'] = titre('who is the operator of a camera?') + T(430, 135, 'parts 1 to 10', { c: gris, s: 34 }) + l + T(400, 485, 'the person who sets the part down', { c: violet, s: 38 }) + pied('10 × 3 × 3 = 90 images, part lifted each time', 545, 32);
}
{
  const b = (y, t, v, c, f, n) => T(60, y - 16, t, { ...S, s: 36 }) + Bx(60, y, v * 160, 66, f, c, 0) + T(80 + v * 160, y + 47, n, { ...S, c, s: 40 });
  F['25-etude'] = titre('the study sees only part of the doubt') + b(150, 'R&amp;R study, 90 images', 1.35, bleu, ciel, '1.4 µm') + b(290, 'full budget', 3.55, violet, lilas, '3.6 µm') + T(400, 430, 'not seen: ring, walls, temperature', { c: rouge, s: 38 }) + pied('standard deviations, part held by stops', 500) + pied('8% of the tolerance is not the whole story', 555);
}
{
  const X = (v) => 400 + v * 5.4;
  const l = (y, t, U) => T(400, y - 22, t, { s: 36 }) + Bx(X(-68), y, 136 * 5.4, 70, lilas, violet, 0) + (U > 18 ? '' : Bx(X(-68), y, (18 - U) * 5.4, 70, peche, rouge, 0) + Bx(X(50 + U), y, (18 - U) * 5.4, 70, peche, rouge, 0)) + Bx(X(-50 + U), y, 2 * (50 - U) * 5.4, 70, menthe, vert, 0);
  F['26-zones'] = titre('accept, doubt, reject') + l(160, 'stops: U = 7 µm', 7.1) + l(330, 'tray: U = 41 µm', 40.8) + [-50, 50].map((v) => Lg(X(v), 150, X(v), 420, encre, 5, tirets) + T(X(v), 455, v === 50 ? '+50' : '−50', { s: 34 })).join('') + T(400, 206, 'accept', { c: vert, s: 38 }) + T(400, 505, 'green: accept', { ...G, a: 'end', c: vert, s: 32 }) + T(420, 505, 'violet: doubt', { ...S, c: violet, s: 32 }) + T(400, 545, 'red: reject', { c: rouge, s: 32 }) + pied('reading minus 20 mm, in µm', 588, 28);
}
{
  const lignes = sortie('decision').trim().split('\n').slice(1).map((x) => nombres(x)), noms = ['tray, no margin ', 'tray, margin    ', 'stops, no margin', 'stops, margin   '];
  F['27-risques'] = titre('out of 10,000 holes') + Code(50, 150, '                  bad     good   doubt', { c: gris, s: 32 }) + Code(50, 190, '                accepted rejected', { c: gris, s: 32 }) +
    lignes.map((n, i) => Code(50, 262 + i * 70, noms[i] + n.map((v, k) => v.toLocaleString('en').padStart([5, 9, 9][k])).join(''), { c: i % 2 ? vert : rouge, s: 32 }) + Lg(50, 282 + i * 70, 750, 282 + i * 70, clair, 3)).join('') + pied('124 of them are truly bad', 555);
}
{
  const l = (y, t, tele, c) => { const k = [440, 600]; return T(50, y - 105, t, { ...S, c, s: 36 }) + Bx(60, y - 70, 30, 140, encre, 'none', 6) + k.map((x, i) => Lg(x, y - 55, x, y + 55, i ? encre : rouge, 10)).join('') + [-1, 1].map((s) => (tele ? Lg(90, y + s * 55, 720, y + s * 55, c, 4) : k.map((x, i) => Lg(90, y, x, y + s * 55, i ? encre : rouge, 4)).join(''))).join(''); };
  F['28-telecentrique'] = titre('parallel rays: distance stops counting') + l(220, 'ordinary lens: closer looks larger', false, rouge) + l(430, 'telecentric lens: same size', true, vert) + pied('0.5 mm closer: 1.7 µm, instead of 33', 545, 34, encre) + pied('but a tilt of 1° takes away 11 µm', 588, 30);
}
{
  const b = (y, t, u, v, c, f) => Bx(40, y, 720, 150, f, c) + T(75, y + 62, t, { ...S, s: 40 }) + T(75, y + 116, u, { ...S, c: gris, s: 34 }) + T(660, y + 92, v, { c, s: 54 });
  F['29-reponse'] = titre('can it guarantee 20 ± 0.05 mm?') + b(100, 'height within ± 0.5 mm', 'U = 41 µm, 3 holes in 4 in doubt', 'no', rouge, peche) + b(280, 'height within ± 0.05 mm', 'U = 7 µm, accept within ± 43', 'yes', vert, menthe) + T(400, 490, 'same camera, part held better', { s: 38 }) + pied('if walls stay dark and no pixel is full', 545);
}
{
  const l = (y, t, u) => croix(70, y - 12, 13) + T(100, y, t, { ...S, s: 32 }) + T(765, y, u, { ...G, c: rouge, s: 32 });
  F['30-limites'] = titre('what would turn “yes” into “no”') + l(150, 'height beyond ± 0.14 mm', 'U > 12.5') + l(235, 'shiny walls, up to 30%', 'U = 17') + l(320, 'tolerance of ± 0.02 mm', '20 / 7 = 2.8') + l(405, 'lamp too bright, after calibration', '+34 µm') + T(400, 510, 'a real station: a real study', { s: 40 });
}
export default F;
