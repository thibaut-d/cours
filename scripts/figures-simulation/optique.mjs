import { bleu, Bx, Ch, ciel, clair, encre, Fl, gris, Lg, lilas, menthe, peche, Pt, repere, repereLog, rouge, suite, T, vert, violet } from './outils.mjs';
import { airy, demiFente, demiTache, flou, profil, tache } from '../../src/lib/simulateurs/lecons/optique.ts';

// Couleurs : rayons en rouge, onde et diffraction en bleu, lentille et ouverture en vert, vrai calcul en encre, repères en gris.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 58, t, { s });
const pied = (t, y = 575, s = 34) => T(400, y, t, { c: gris, s });
const lentille = (x, y, h, l = 26) => `<path d="M${x} ${y - h}Q${x + l} ${y} ${x} ${y + h}Q${x - l} ${y} ${x} ${y - h}Z" fill="${menthe}" stroke="${vert}" stroke-width="5"/>`;
/** Cote horizontale avec son texte au-dessous (ou au-dessus si `h` est vrai). */
const cote = (x1, x2, y, t, c = encre, h = false, s = 34) => Fl((x1 + x2) / 2, y, x1, y, c, 4) + Fl((x1 + x2) / 2, y, x2, y, c, 4) + T((x1 + x2) / 2, h ? y - 18 : y + 42, t, { c, s });

{
  F['01-rayon'] = titre('light goes straight, and bends at glass') + Bx(300, 130, 220, 340, menthe, vert, 0) + Fl(60, 180, 300, 260, rouge, 7) + Fl(300, 260, 520, 306, rouge, 7) + Fl(520, 306, 745, 381, rouge, 7) + Lg(300, 260, 520, 333, gris, 4, tirets) +
    T(150, 160, 'air', { c: gris, s: 38 }) + T(410, 180, 'glass', { c: vert, s: 40 }) + T(640, 270, 'air', { c: gris, s: 38 }) + T(410, 425, 'bent', { c: rouge, s: 38 }) + pied('dashed: the path without the glass', 540);
}
{
  const [L, y, f, Z] = [350, 290, 120, 280], zi = 1 / (1 / f - 1 / Z), h = 120, hi = (h * zi) / Z, [xo, xi] = [L - Z, L + zi];
  F['02-lentille'] = titre('three easy rays make the image') + Lg(30, y, 770, y, gris, 3) + lentille(L, y, 190) + Fl(xo, y, xo, y - h, encre, 8) + Ch([[xo, y - h], [L, y - h], [xi, y + hi], [xi + 90, y + hi + ((h + hi) / zi) * 90]], rouge, 5) + Ch([[xo, y - h], [xi, y + hi], [xi + 90, y + hi + (h / Z) * 90]], bleu, 5) + Ch([[xo, y - h], [L, y + hi], [xi + 90, y + hi]], violet, 5) + Fl(xi, y, xi, y + hi, encre, 8) +
    Pt(L - f, y, vert, 11) + Pt(L + f, y, vert, 11) + T(L - f - 6, y + 48, 'F', { c: vert, s: 38 }) + T(L + f + 14, y - 22, 'F′', { c: vert, s: 38 }) + T(xo + 8, y + 48, 'object', { s: 36 }) + T(xi + 24, y - 22, 'image', { ...S, s: 36 }) + pied('F and F′: focal points, at distance f', 560);
}
{
  const [L, y, f, Z] = [420, 250, 130, 340], zi = 1 / (1 / f - 1 / Z), [xo, xi] = [L - Z, L + zi];
  F['03-conjugaison'] = titre('all distances start at the lens') + Lg(40, y, 760, y, gris, 3) + Ch([[xo, y], [L, y - 110], [xi, y]], rouge, 5) + Ch([[xo, y], [L, y + 110], [xi, y]], rouge, 5) + lentille(L, y, 130) + Pt(xo, y, encre, 13) + Pt(xi, y, encre, 13) + Pt(L + f, y, vert, 11) + T(L + f - 6, y + 44, 'F′', { c: vert, s: 34 }) +
    cote(xo, L, 420, 'Z = 300 mm') + cote(L, xi, 420, 'z′ = 27.3 mm') + T(400, 540, '1/25 = 1/300 + 1/27.3', { s: 44 }) + T(xo, y - 34, 'object', { s: 34 }) + T(xi + 5, y - 34, 'image', { s: 34 }) + T(760, 590, 'not to scale', { ...G, c: gris, s: 28 });
}
{
  const l = (y, z, m, t) => { const H = 110; return Lg(70, y, 730, y, gris, 3) + Fl(150, y, 150, y - H, encre, 9) + Lg(560, y, 560, y - H * m, rouge, 14) + T(320, y - 38, z, { s: 38 }) + T(610, y - 24, t, { ...S, c: rouge, s: 40 }); };
  F['04-grandissement'] = titre('further away, a smaller image (f = 25 mm)', 38) + l(230, 'Z = 50 mm', 1, '× 1') + l(380, 'Z = 100 mm', 1 / 3, '× 1/3') + l(530, 'Z = 300 mm', 1 / 11, '× 1/11') + T(150, 108, 'object', { s: 34 }) + T(560, 108, 'image', { c: rouge, s: 34 }) + T(400, 585, 'image drawn upright to compare', { c: gris, s: 28 });
}
{
  const [L, y, xs, xi] = [230, 270, 560, 690], h = 130, c = (h * (xi - xs)) / (xi - L);
  F['05-flou'] = titre('a closer point: a disc on the sensor') + Lg(30, y, 770, y, gris, 3) + Ch([[60, y], [L, y - h], [xi, y]], rouge, 5) + Ch([[60, y], [L, y + h], [xi, y]], rouge, 5) + lentille(L, y, h + 14) + Lg(xs, 120, xs, 420, encre, 8) + Lg(xs, y - c, xs, y + c, rouge, 16) + Pt(60, y, encre, 13) + Pt(xi, y, rouge, 11) +
    T(xs + 22, 150, 'sensor', { ...S, s: 36 }) + T(xs - 24, y + 12, 'c', { ...G, c: rouge, s: 48 }) + T(L + 26, y + h + 50, 'aperture D', { c: vert, s: 36 }) + T(700, y + 60, 'meets here', { c: rouge, s: 32 }) + pied('c = diameter of the disc', 520, 40);
}
{
  const R = repere(280, 320, 0, 20, { x: 100, y: 110, l: 640, h: 360 }), c = (N, k) => Ch(suite(280, 320, 200, (z) => R.p(z, flou(N, z))).filter((q) => q[1] >= 110), k, 7);
  F['06-profondeur'] = titre('disc of blur, focus at 300 mm') + R.axes + Lg(R.X(280), R.Y(7), R.X(320), R.Y(7), vert, 5, tirets) + c(8, rouge) + c(16, violet) + T(R.X(286.5), R.Y(15.6), 'f/8', { c: rouge, s: 40, ...S }) + T(R.X(280.6), R.Y(11), 'f/16', { c: violet, s: 40, ...S }) + T(R.X(300), R.Y(7) - 18, 'limit 7 µm', { c: vert, s: 36 }) +
    [280, 300, 320].map((v) => T(R.X(v), 512, v, { c: gris, s: 32 })).join('') + T(90, 100, 'c, 0 to 20 µm', { ...S, c: gris, s: 32 }) + pied('distance of the point (mm)', 562);
}
{
  const [O, y] = [250, 330], Zp = 460, zi = 170, h = 190, hi = (h * zi) / Zp;
  F['07-stenope'] = titre('pinhole: one ray per point') + Lg(40, y, 760, y, gris, 3) + `<path d="M${O - zi} ${y}V${y + hi}L${O} ${y}Z" fill="${ciel}"/><path d="M${O + Zp} ${y}V${y - h}L${O} ${y}Z" fill="${ciel}"/>` + Lg(O - zi, 180, O - zi, 480, encre, 7) + Lg(O, 160, O, y - 12, vert, 9) + Lg(O, y + 12, O, 500, vert, 9) + Lg(O + Zp, y - h, O - zi, y + hi, rouge, 6) + Pt(O + Zp, y - h, encre, 13) +
    T(O + Zp + 16, y - h / 2, 'X', { ...S, s: 44 }) + T(O - zi - 14, y + hi / 2 + 14, 'x', { ...G, s: 44 }) + T(O + 26, y + 46, 'O', { c: vert, s: 40 }) + cote(O, O + Zp, 470, 'Z') + cote(O - zi, O, 520, 'z′') + T(70, 160, 'sensor', { s: 34 }) + T(530, 575, 'same slope: x / z′ = X / Z', { s: 34 });
}
{
  const l = (y, z, t, c) => { const xs = 150 + z * 14; return Lg(60, y, xs, y, gris, 3) + lentille(150, y, 75, 20) + Lg(xs, y - 75, xs, y + 75, encre, 8) + Fl(174, y + 38, xs - 6, y + 38, c, 5) + T((150 + xs) / 2, y - 16, t, { c, s: 36 }); };
  F['08-focale'] = titre('to focus, the sensor moves back') + l(200, 25, 'f = 25 mm', vert) + l(400, 27.2727, 'z′ = 27.3 mm', rouge) + T(655, 212, 'far object', { s: 36 }) + T(660, 390, 'object', { s: 36 }) + T(660, 434, '300 mm', { s: 36 }) + pied('9% more: the camera model needs z′', 550, 36);
}
{
  const b = (y, a, t, c, f) => Bx(60, y, 680, 92, f, c) + T(85, y + 58, a, { ...S, c, s: 34 }) + T(715, y + 58, t, { ...G, s: 34 });
  F['09-projeter'] = titre('from the part to the pixel') + b(90, 'part (mm)', '(30, 20, 0)', encre, '#f1f5fb') + Fl(400, 188, 400, 250, vert, 7) + T(430, 230, 'pose T_C_P', { ...S, c: vert, s: 34 }) + b(256, 'camera (mm)', '(30, −20, 300)', vert, menthe) + Fl(400, 354, 400, 416, bleu, 7) + T(430, 396, 'matrix K, divide by Z', { ...S, c: bleu, s: 32 }) + b(422, 'pixel', '(2014.5, 497.0)', bleu, ciel) + pied('camera 300 mm away, facing the part', 568, 32);
}
{
  const g = suite(0, 12, 12, (i) => Lg(80 + i * 26, 130, 80 + i * 26, 442, clair, 3) + Lg(80, 130 + i * 26, 392, 130 + i * 26, clair, 3)).join('');
  F['10-mm-par-pixel'] = titre('one pixel covers 0.038 mm of the part') + g + `<circle cx="236" cy="286" r="118" fill="${ciel}" stroke="${bleu}" stroke-width="7"/>` + cote(118, 354, 286, '20 mm', encre, true, 40) + Bx(440, 150, 310, 110, menthe, vert) + T(595, 218, '527 pixels', { c: vert, s: 44 }) + T(595, 320, '527 × 0.03795', { s: 38 }) + T(595, 372, '= 20.0 mm', { s: 42 }) + T(236, 490, 'grid: not to scale', { c: gris, s: 28 }) + pied('part at 300 mm', 560, 38);
}
{
  const [O, y] = [120, 420], X = 210, Zb = 600, Za = 470, s = 90;
  F['11-hors-plan'] = titre('same X, but closer: another pixel') + Lg(60, y, 760, y, gris, 3) + Lg(O + Zb, y, O + Zb, 170, bleu, 8) + Lg(O + Za, y, O + Za, 170, rouge, 8) + Lg(O, y, O + Zb, y - X, bleu, 6) + Lg(O, y, O + Za, y - X, rouge, 6) + Lg(O + s, y + 20, O + s, y - 90, encre, 7) + Pt(O, y, vert, 13) + Pt(O + Zb, y - X, bleu, 14) + Pt(O + Za, y - X, rouge, 14) +
    T(O + s, y - 110, 'image', { s: 34 }) + T(O + Za, 150, '285 mm', { ...G, c: rouge, s: 36 }) + T(O + Zb, 150, '300 mm', { c: bleu, s: 36 }) + T(O, y + 48, 'O', { c: vert, s: 38 }) + T(400, 520, 'a point 30 mm from the axis is read 31.6 mm', { c: rouge, s: 34 }) + pied('drawing not to scale', 570, 30);
}
{
  const R = repere(0, 1650, -1, 1, { x: 90, y: 160, l: 620, h: 200 });
  F['12-onde'] = titre('green light: a wave, 550 nm long') + Lg(70, R.Y(0), 740, R.Y(0), gris, 3) + Ch(suite(0, 1650, 200, (x) => R.p(x, Math.cos((2 * Math.PI * x) / 550))), bleu, 8) + cote(R.X(550), R.X(1100), 410, 'λ = 550 nm', encre) + Fl(560, 115, 730, 115, vert, 8) + T(540, 126, '300,000 km/s', { ...G, c: vert, s: 38 }) + T(400, 530, 'about 6 waves in one 3.45 µm pixel', { s: 38 });
}
{
  const [x0, y1, y2, xp, yp] = [140, 220, 380, 700, 150], r1 = Math.hypot(xp - x0, yp - y1), r2 = Math.hypot(xp - x0, yp - y2), k = (r2 - r1) / r2, q = [x0 + (xp - x0) * k, y2 + (yp - y2) * k];
  F['13-marche'] = titre('two paths, one delay') + Lg(x0, 110, x0, y1 - 14, encre, 9) + Lg(x0, y1 + 14, x0, y2 - 14, encre, 9) + Lg(x0, y2 + 14, x0, 480, encre, 9) + Lg(x0, y1, xp, yp, bleu, 6) + Lg(...q, xp, yp, bleu, 6) + Lg(x0, y2, ...q, rouge, 14) + Lg(xp, 110, xp, 480, encre, 8) + Pt(xp, yp, bleu, 14) + T(x0 - 20, 312, 'd', { ...G, s: 46 }) + T(q[0] + 10, y2 + 40, 'δ: extra path', { ...S, c: rouge, s: 40 }) + T(xp, 520, 'screen', { s: 36 }) + T(x0, 520, 'two slits', { s: 36 }) + T(400, 150, 'path 1', { c: bleu, s: 36 }) + T(470, 330, 'path 2', { c: bleu, s: 36 }) + pied('not to scale', 575, 28);
}
{
  const l = (x, d, t, I, c) => { const s = (y, f, k, e) => Ch(suite(0, 2, 80, (u) => [x + u * 140, y - 34 * f(u)]), k, e); const [a, b] = [(u) => Math.cos(2 * Math.PI * u), (u) => Math.cos(2 * Math.PI * (u + d))]; return s(170, a, bleu, 6) + s(260, b, bleu, 6) + Lg(x, 310, x + 280, 310, gris, 3) + s(400, (u) => a(u) + b(u), c, 8) + T(x + 140, 125, t, { s: 36 }) + T(x + 140, 525, I, { c, s: 42 }); };
  F['14-amplitudes'] = titre('add the waves first, then square') + l(70, 0, 'in step', 'intensity 4', encre) + l(450, 0.5, 'half a wave late', 'intensity 0', rouge) + pied('one wave alone: intensity 1', 580);
}
{
  const R = repere(-5.5, 5.5, 0, 4, { x: 80, y: 120, l: 650, h: 330 });
  F['15-franges'] = titre('bright and dark fringes') + R.axes + Ch(suite(-5.5, 5.5, 400, (x) => R.p(x, 4 * Math.cos((Math.PI * x) / 2.2) ** 2)), bleu, 7) + Lg(...R.p(-5.5, 2), ...R.p(5.5, 2), gris, 4, tirets) + cote(R.X(0), R.X(2.2), 480, '2.2 mm', rouge) + T(75, 105, 'intensity, 0 to 4', { ...S, c: gris, s: 32 }) + T(R.X(-3.4), 522, 'mean: 2 (dashed)', { c: gris, s: 32 }) + pied('position on the screen, 2 m away', 580, 32);
}
{
  const p = (y, t, f, c) => { const R = repere(-5.5, 5.5, 0, 4, { x: 90, y, l: 640, h: 150 }); return R.axes + Ch(suite(-5.5, 5.5, 400, (x) => R.p(x, f(x))), c, 7) + T(400, y - 18, t, { c, s: 36 }); };
  F['16-lampes'] = titre('same average light, two pictures') + p(140, 'one source, two slits', (x) => 4 * Math.cos((Math.PI * x) / 2.2) ** 2, bleu) + p(370, 'two lamps, after 10,000 jumps', () => 2, rouge) + pied('intensity 0 to 4, position on the screen', 568);
}
{
  const [x, y] = [260, 300], pts = [-80, -40, 0, 40, 80], arc = (yc, r) => `<path d="M${x} ${yc - r}A${r} ${r} 0 0 1 ${x} ${yc + r}" fill="none" stroke="${bleu}" stroke-width="3" opacity="0.65"/>`;
  F['17-petites-ondes'] = titre('each point of the slit sends a small wave') + [60, 115, 170].map((v) => Lg(v, 180, v, 420, bleu, 6)).join('') + Lg(x, 100, x, y - 100, encre, 12) + Lg(x, y + 100, x, 500, encre, 12) + pts.map((d) => [45, 90, 135].map((r) => arc(y + d, r)).join('') + Pt(x, y + d, rouge, 9)).join('') + Lg(680, 110, 680, 490, encre, 8) + T(115, 150, 'light', { c: bleu, s: 38 }) + T(x, 545, 'slit of width a', { s: 36 }) + T(660, 545, 'screen', { s: 36 }) + Fl(440, 300, 640, 300, gris, 5) + T(540, 280, 'add up', { c: gris, s: 34 });
}
{
  F['18-essai'] = titre('close the slit: what happens to the spot?', 38) + Fl(50, 290, 180, 290, bleu, 9) + Lg(220, 110, 220, 250, encre, 14) + Lg(220, 330, 220, 470, encre, 14) + Fl(265, 175, 265, 235, rouge, 7) + Fl(265, 405, 265, 345, rouge, 7) + Lg(620, 110, 620, 470, encre, 8) + T(690, 320, '?', { s: 110, c: gris }) + T(220, 520, '0.2 mm, then 0.1 mm', { s: 36 }) + T(630, 520, 'screen, 2 m', { s: 36 }) + pied('distances not to scale', 575, 28) + T(115, 265, 'light', { c: bleu, s: 36 });
}
{
  const [x, t, m] = [230, 105, 325], u = [Math.cos(-0.32), Math.sin(-0.32)], ray = (y, c, e = 5) => Fl(x, y, x + 400 * u[0], y + 400 * u[1], c, e);
  F['19-premier-noir'] = titre('the first dark point: all cancel in pairs', 38) + Lg(x, 150, x, m - t, encre, 12) + Lg(x, m + t, x, 500, encre, 12) + ray(m - t, bleu) + ray(m, rouge) + ray(m - t + 55, bleu, 3) + ray(m + 55, rouge, 3) + Pt(x, m - t, bleu, 11) + Pt(x, m - t + 55, bleu, 11) + Pt(x, m, rouge, 11) + Pt(x, m + 55, rouge, 11) + Lg(x, m + t, x + 400 * u[0], m + t + 400 * u[1], gris, 3) + Lg(120, m - t, 120, m, encre, 5) + T(105, m - t / 2 + 14, 'a/2', { ...G, s: 38 }) +
    T(570, 440, 'each pair:', { s: 38 }) + T(570, 488, 'half a wave apart', { c: rouge, s: 38 }) + pied('top edge to bottom edge: one full wave', 560);
}
{
  const l = (y, L, t, k, c) => { const [x, h] = [110, 70]; return Lg(x, y - h, x, y + h, vert, 12) + Lg(x, y, x + L, y, gris, 4) + Lg(x, y - h, x + L, y, c, 5) + Pt(x + L, y, encre, 11) + T(x + L + 26, y - 6, t, { ...S, s: 36 }) + T(x + L + 26, y + 36, k, { ...S, c, s: 32 }); };
  F['20-champ-lointain'] = titre('how late is the edge?') + l(170, 160, 'near: edge very late', 'F large', rouge) + l(350, 400, 'far: hardly late', 'F small', bleu) + T(400, 490, 'F = delay of the edge, in half waves', { s: 38 }) + pied('a lens cancels the delay at its image point', 555, 34);
}
{
  const p = (x0, Fr, t, c) => { const R = repere(-2, 2, 0, 1, { x: x0, y: 170, l: 310, h: 290 }); return R.axes + Ch(suite(-2, 2, 200, (q) => R.p(q, q ? (Math.sin(Math.PI * q) / (Math.PI * q)) ** 2 : 1)), bleu, 6) + suite(-2, 2, 32, (q) => Pt(...R.p(q, profil(q / (4 * Fr), Fr) / (4 * Fr)), c, 7)).join('') + T(x0 + 155, 118, t, { s: 36 }); };
  F['21-fourier'] = titre('sum of waves (dots), transform (line)') + p(60, 0.0090909, '2 m away', encre) + p(440, 0.90909, '2 cm away', rouge) + T(215, 510, 'they agree', { s: 38 }) + T(595, 510, 'they do not', { c: rouge, s: 38 }) + pied('position, in units of λL/a, from −2 to 2', 570, 32);
}
{
  const [cx, cy, k] = [180, 280, 120], R = repere(0, 2, 0, 1, { x: 390, y: 130, l: 350, h: 310 });
  const bandes = suite(-5, 5, 10, (i) => { const x = i * 21, h = Math.sqrt(k * k - x * x); return Lg(cx + x, cy - h + 6, cx + x, cy + h - 6, vert, 13); }).join('');
  F['22-ronde'] = titre('a disc is a slit with shorter edges') + `<circle cx="${cx}" cy="${cy}" r="${k}" fill="${menthe}"/>` + bandes + R.axes + Ch(suite(0, 2, 150, (q) => R.p(q, q ? (Math.sin(Math.PI * q) / (Math.PI * q)) ** 2 : 1)), gris, 5, tirets) + Ch(suite(0, 2, 150, (q) => R.p(q, tache(Math.PI * q))), bleu, 7) + Pt(...R.p(1, 0), gris, 11) + Pt(...R.p(1.21967, 0), bleu, 12) + T(R.X(0.9), 490, '1', { c: gris, s: 38 }) + T(R.X(1.3), 490, '1.22', { c: bleu, s: 38 }) + T(740, 180, 'dashed: slit', { ...G, c: gris, s: 34 }) + T(740, 232, 'line: disc', { ...G, c: bleu, s: 34 }) + T(cx, 455, 'diameter D', { c: vert, s: 36 }) + pied('sin θ, in units of λ/a or λ/D', 560);
}
{
  const pas = 82, [cx, cy] = [285, 315], rayon = ((airy(8) / 3.45) * pas) / 2, n = 44;
  const g = suite(0, 5, 5, (i) => Lg(80 + i * pas, 110, 80 + i * pas, 520, gris, 3) + Lg(80, 110 + i * pas, 490, 110 + i * pas, gris, 3)).join('');
  const d = suite(n, 1, n - 1, (i) => { const r = (i / n) * rayon * 1.9, v = Math.sqrt(tache(((i - 0.5) / n) * 1.9 * Math.PI * 1.21967)); return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="rgb(${Math.round(255 - 230 * v)},${Math.round(255 - 170 * v)},${Math.round(255 - 80 * v)})"/>`; }).join('');
  F['23-airy'] = titre('the sharpest point: a spot, not a point') + `<clipPath id="c"><rect x="80" y="110" width="410" height="410"/></clipPath><g clip-path="url(#c)">${d}</g>` + g + `<circle cx="${cx}" cy="${cy}" r="${rayon.toFixed(1)}" fill="none" stroke="${rouge}" stroke-width="5" stroke-dasharray="12 10"/>` + T(640, 190, 'f/8', { s: 48 }) + T(640, 260, 'first dark ring', { c: rouge, s: 34 }) + T(640, 310, '11.7 µm', { c: rouge, s: 48 }) + T(640, 410, '3.4 pixels', { s: 42 }) + T(640, 460, 'of 3.45 µm', { s: 34 }) + pied('brightness drawn as a square root', 570, 30);
}
{
  const R = repereLog(0.01, 100, 0.1, 10, { z: { x: 110, y: 110, l: 630, h: 370 } }), v = suite(-2, 2, 110, (e) => 10 ** e);
  F['24-critere'] = titre('width of the light behind a slit') + Bx(R.X(0.01), 110, R.X(0.1) - R.X(0.01), 370, ciel, 'none', 0) + Bx(R.X(3), 110, R.X(100) - R.X(3), 370, peche, 'none', 0) + R.axes + Ch([R.p(0.01, 0.5), R.p(100, 0.5)], rouge, 5, tirets) + Ch([R.p(0.0135, 10), R.p(1.3, 0.104)], bleu, 5, tirets) + Ch(v.filter((x) => x > 0.0136).map((x) => R.p(x, demiFente(x))), encre, 7) + T(R.X(20), R.Y(0.5) - 26, 'ray', { c: rouge, s: 40 }) + T(R.X(0.1) + 12, R.Y(4), 'wave', { ...S, c: bleu, s: 40 }) + T(R.X(3) - 14, R.Y(1.3), 'full sum', { ...G, s: 34 }) + T(R.X(0.1), 520, '0.1', { s: 34 }) + T(R.X(3), 520, '3', { s: 34 }) + T(90, 98, 'width, in slit widths, 0.1 to 10', { ...S, c: gris, s: 30 }) + pied('Fresnel number F, from 0.01 to 100', 575, 32);
}
{
  const A = airy(8), z = (r) => 1 / (1 / 300 + (r * A * 1e-3) / ((25 / 8) * (300 / 11))), R = repereLog(0.1, 10, 0.1, 10, { z: { x: 110, y: 110, l: 620, h: 370 } });
  F['25-rayon-ou-tache'] = titre('half-light spot: ray, wave, full sum') + Bx(R.X(0.1), 110, R.X(0.25) - R.X(0.1), 370, ciel, 'none', 0) + Bx(R.X(8), 110, R.X(10) - R.X(8), 370, peche, 'none', 0) + R.axes + Ch([R.p(0.1425, 0.1), R.p(10, 7.07)], rouge, 5, tirets) + Ch([R.p(0.1, 0.4384), R.p(10, 0.4384)], bleu, 5, tirets) + Ch(suite(-1, 1, 60, (e) => R.p(10 ** e, demiTache(8, z(10 ** e)) / A)), encre, 7) + T(R.X(0.27), R.Y(0.14), 'ray', { ...S, c: rouge, s: 40 }) + T(R.X(4), R.Y(0.3), 'wave', { c: bleu, s: 40 }) + T(R.X(1.7), R.Y(2.2), 'full sum', { ...G, s: 36 }) + [[0.25, '1/4'], [1, '1'], [8, '8']].map(([v, t]) => T(R.X(v), 520, t, { s: 34 })).join('') + T(90, 98, 'diameter / A, 0.1 to 10', { ...S, c: gris, s: 30 }) + pied('c / A: disc of blur over Airy spot', 575, 32);
}
{
  const R = repere(4, 22, 0, 20, { x: 100, y: 120, l: 630, h: 350 });
  F['26-compromis'] = titre('a point 15 mm out of focus', 38) + Bx(R.X(8), 120, R.X(11) - R.X(8), 350, menthe, 'none', 0) + R.axes + Ch(suite(4, 22, 90, (N) => R.p(N, demiTache(N, 285))), encre, 8) + Ch(suite(4, 22, 40, (N) => R.p(N, demiTache(N, 300))), bleu, 5, tirets) + [4, 8, 11, 16, 22].map((N) => Pt(...R.p(N, demiTache(N, 285)), encre, 11) + T(R.X(N), 512, `f/${N}`, { s: 32 })).join('') + T(R.X(11.4), R.Y(17), '15 mm too close', { ...S, s: 36 }) + T(R.X(13), R.Y(4.3), 'dashed: in focus', { ...S, c: bleu, s: 34 }) + T(90, 105, 'half-light diameter, 0 to 20 µm', { ...S, c: gris, s: 32 }) + pied('closing the aperture →', 565);
}
{
  const [L, y, xs, xf] = [250, 290, 640, 520], r = (h, x, c) => [h, -h].map((d) => Ch([[50, y - d], [L, y - d], [xs, y - d + (d * (xs - L)) / (x - L)]], c, 6)).join('');
  F['27-aberrations'] = titre('a real lens: the edge misses the point') + Lg(40, y, 760, y, gris, 3) + lentille(L, y, 175, 34) + r(140, xf, rouge) + r(50, xs, bleu) + Lg(xs, 120, xs, 460, encre, 8) + Pt(xf, y, rouge, 11) + Pt(xs, y, bleu, 13) + Lg(xs, y - 54, xs, y - 24, rouge, 16) + Lg(xs, y + 24, xs, y + 54, rouge, 16) +
    T(120, 130, 'edge rays', { c: rouge, s: 36 }) + T(120, 220, 'centre rays', { c: bleu, s: 34 }) + T(xs + 20, 160, 'sensor', { ...S, s: 36 }) + T(400, 520, 'a smaller aperture blocks the edge rays', { s: 36 }) + pied('exaggerated', 572, 30);
}
{
  const b = (y, a, t, c, f) => Bx(50, y, 700, 96, f, c) + T(75, y + 60, a, { ...S, c, s: 34 }) + T(725, y + 60, t, { ...G, s: 34 });
  F['28-bilan'] = titre('the part at 300 mm, f/8, green light', 38) + b(95, 'one pixel', '0.038 mm', vert, menthe) + b(210, 'in focus, half-light', '5.1 µm → 0.056 mm', bleu, ciel) + b(325, '15 mm closer', '8.5 µm → 0.089 mm', rouge, peche) + b(440, 'real lens', 'often more: measure it', violet, lilas) + pied('sizes on the sensor → on the part', 580, 32);
}
export default F;
