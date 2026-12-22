// Schémas du parcours « Simulation et calcul scientifique ». Les courbes viennent des mêmes calculs que les simulateurs.
//   node scripts/figures-simulation.mjs     (Node 24 : lit directement le TypeScript)
// écrit <leçon>/schemas/NN-mot.svg ; convertir ensuite avec node scripts/svg-en-webp.mjs <leçon>.
import fs from 'node:fs';
import path from 'node:path';
import { avancerMur, murAuDepart, murExact, nombreDeMaille, volPasAPas, volPrecis } from '../src/lib/simulateurs/calculs.ts';

const encre = '#142d47', gris = '#66758a', clair = '#dbe2ec';
const bleu = '#1952ad', vert = '#006b61', rouge = '#ad3a14', violet = '#6b2f91';
const ciel = '#e4efff', menthe = '#d7f6ec', peche = '#ffe8d9', lilas = '#eadcf5';

const r = (n) => Math.round(n * 10) / 10;
const T = (x, y, t, { c = encre, s = 34, a = 'middle', g = 700 } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="${g}">${t}</text>`;
const Lg = (x1, y1, x2, y2, c = encre, e = 5, d = '') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${c}" stroke-width="${e}" stroke-linecap="round"${d && ` stroke-dasharray="${d}"`}/>`;
const Bx = (x, y, l, h, f, b = 'none', rx = 16) =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="${rx}" fill="${f}" stroke="${b}" stroke-width="4"/>`;
const Pt = (x, y, c = bleu, k = 11) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${c}"/>`;
const Ch = (pts, c = bleu, e = 6, d = '') =>
  `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join('L')}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"${d && ` stroke-dasharray="${d}"`}/>`;
function Fl(x1, y1, x2, y2, c = encre, e = 7) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return Lg(x1, y1, x2 - 18 * Math.cos(a), y2 - 18 * Math.sin(a), c, e) +
    `<path transform="translate(${r(x2)} ${r(y2)}) rotate(${r((a * 180) / Math.PI)})" d="M0 0L-28 -15V15Z" fill="${c}"/>`;
}
const boite = (x, y, l, h, t, c, f, s = 34) => Bx(x, y, l, h, f, c) + T(x + l / 2, y + h / 2 + s * 0.35, t, { c, s });
/** Repère : passage des valeurs aux pixels, et axes. */
function repere(x0, x1, y0, y1, z = { x: 70, y: 100, l: 660, h: 400 }) {
  const X = (v) => z.x + ((v - x0) / (x1 - x0)) * z.l;
  const Y = (v) => z.y + z.h - ((v - y0) / (y1 - y0)) * z.h;
  return { X, Y, p: (v, w) => [X(v), Y(w)], axes: Lg(z.x, z.y + z.h, z.x + z.l, z.y + z.h, gris, 4) + Lg(z.x, z.y, z.x, z.y + z.h, gris, 4) };
}
const suite = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const doubleFleche = (x1, x2, y, c = encre) => {
  const m = (x1 + x2) / 2;
  return Fl(m, y, x1, y, c, 5) + Fl(m, y, x2, y, c, 5);
};

// ================================================================ « Une première simulation »
const A = {};
const E4 = volPasAPas(0.4, 0), P0 = volPrecis(0), P25 = volPrecis(0.25), P50 = volPrecis(0.5);
const ballon = (x, y, k = 26) =>
  `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="#fff" stroke="${encre}" stroke-width="5"/>` +
  `<path d="M${r(x)} ${r(y - k * 0.45)}l${r(k * 0.43)} ${r(k * 0.31)}l${r(-k * 0.16)} ${r(k * 0.5)}h${r(-k * 0.54)}l${r(-k * 0.16)} ${r(-k * 0.5)}z" fill="${encre}"/>`;
const vol = (R, v) => v.points.map((p) => R.p(p.x, p.y));
{
  let R = repere(0, 72, 0, 20, { x: 80, y: 130, l: 660, h: 360 });
  A['01-simulation'] = Lg(40, 490, 770, 490, gris, 5) + Ch(vol(R, P0), bleu, 6, '4 16') + ballon(80, 464) + Fl(104, 440, 196, 363, rouge) +
    T(130, 330, '25 m/s', { c: rouge }) + T(225, 470, '40°', { c: violet }) + T(R.X(62.7), 440, '?', { c: bleu, s: 90 }) + T(400, 560, 'where does it land?', { s: 40 });
  A['02-modele'] = Bx(30, 90, 350, 400, ciel, bleu) + Bx(420, 90, 350, 400, menthe, vert) + T(205, 60, 'real ball', { c: bleu, s: 40 }) + T(595, 60, 'model', { c: vert, s: 40 }) +
    ballon(205, 290, 62) + `<path d="M110 250a105 105 0 0 1 150 -48" fill="none" stroke="${violet}" stroke-width="7"/>` + Fl(250, 196, 278, 214, violet) + T(205, 160, 'spin', { c: violet }) +
    [250, 290, 330].map((y) => Fl(48, y, 122, y, gris, 5)).join('') + T(100, 390, 'wind', { c: gris }) + T(270, 440, 'air', { c: gris }) +
    Pt(595, 230, vert, 15) + Fl(595, 252, 595, 390, rouge) + T(595, 170, 'one point', { c: vert }) + T(595, 440, 'its weight', { c: rouge }) + T(400, 555, 'keep what matters here', { s: 36 });
  const ligneH = (y, t, q) => Bx(40, y, 720, 92, '#f1f5fb', clair) + T(70, y + 58, t, { a: 'start' }) + T(730, y + 58, q, { a: 'end', c: rouge, s: 32 });
  A['03-hypotheses'] = T(400, 62, 'assumptions, and their risk', { s: 40 }) + ligneH(100, 'no air', 'lands too far') + ligneH(210, 'flat ground', 'lands early or late') +
    ligneH(320, 'no wind', 'short or long') + ligneH(430, 'no spin', 'curved path');
  const k = 480 / 19.15, haut = 500 - 16.07 * k;
  A['04-composantes'] = `<path d="M110 500H590V${r(haut)}Z" fill="${ciel}"/>` +
    `<path d="M200 500A90 90 0 0 0 ${r(110 + 90 * Math.cos(0.698))} ${r(500 - 90 * Math.sin(0.698))}" fill="none" stroke="${violet}" stroke-width="6"/>` +
    Fl(110, 500, 590, 500, vert, 10) + Fl(590, 500, 590, haut, rouge, 10) + Fl(110, 500, 590, haut, bleu, 10) +
    T(270, 270, '25 m/s', { c: bleu, s: 42 }) + T(255, 475, '40°', { c: violet, s: 38 }) + T(350, 560, '19.15 m/s across', { c: vert, s: 38 }) +
    T(612, 300, '16.07', { c: rouge, s: 38, a: 'start' }) + T(612, 344, 'm/s up', { c: rouge, s: 38, a: 'start' });
  A['05-avancer'] = Lg(60, 530, 740, 530, gris, 4) + ballon(170, 496, 34) + Fl(214, 496, 520, 496, vert, 9) + Fl(530, 486, 530, 262, rouge, 9) + `<g opacity=".55">${ballon(530, 220, 34)}</g>` +
    T(365, 470, '+ 7.66 m', { c: vert, s: 42 }) + T(552, 390, '+ 6.43 m', { c: rouge, s: 42, a: 'start' }) + T(170, 575, '0 s') + T(585, 232, '0.4 s', { a: 'start' }) + Lg(200, 474, 500, 246, gris, 4, '4 14') +
    T(400, 70, 'new position = old position', { s: 40 }) + T(400, 125, '+ speed × time step', { s: 40, c: vert });
  R = repere(0, 70, 0, 20, { x: 70, y: 120, l: 680, h: 370 });
  const tops = Array.from({ length: 9 }, (_, i) => i * 0.4).map((t) => [19.1511 * t, 16.0697 * t - 4.905 * t * t]);
  A['06-pas-de-temps'] = Lg(40, 490, 770, 490, gris, 5) + Ch(vol(R, P0), clair, 8) + tops.map((p) => Pt(...R.p(...p), bleu, 13)).join('') +
    [0, 1, 2].map((i) => T(R.X(tops[i][0]) + (i ? -20 : 8), R.Y(tops[i][1]) + (i ? -16 : 50), ['0 s', '0.4 s', '0.8 s'][i], { c: bleu, a: i ? 'end' : 'middle' })).join('') +
    T(400, 60, 'one position every 0.4 s', { s: 40 }) + T(R.X(31), 400, 'nothing in between', { c: gris });
  const vy = [16.0697, 12.1457, 8.2217, 4.2977];
  A['07-gravite'] = Lg(50, 480, 750, 480, gris, 4) + vy.map((v, i) => Fl(140 + i * 175, 480, 140 + i * 175, 480 - v * 19, rouge, 12) + T(140 + i * 175, 460 - v * 19, v.toFixed(1), { c: rouge, s: 40 })).join('') +
    ['0 s', '0.4 s', '0.8 s', '1.2 s'].map((t, i) => T(140 + i * 175, 530, t)).join('') + T(780, 62, '− 3.9 m/s at each step', { a: 'end', s: 42 }) + T(780, 112, 'upward speed (m/s)', { a: 'end', c: rouge, s: 36 });
  R = repere(0, 80, -7, 20, { x: 50, y: 110, l: 700, h: 430 });
  const eu = Array.from({ length: 11 }, (_, n) => [19.1511 * 0.4 * n, 16.0697 * 0.4 * n - (9.81 * 0.16 * n * (n - 1)) / 2]);
  A['08-dix-positions'] = Lg(40, R.Y(0), 770, R.Y(0), gris, 5) + Ch(eu.map((p) => R.p(...p)), bleu, 5) + eu.map((p) => Pt(...R.p(...p), bleu, 11)).join('') +
    T(400, 60, 'ten steps by hand', { s: 42 }) + T(R.X(61.3) + 18, R.Y(7.47) - 16, '8', { c: bleu, a: 'start', s: 38 }) + T(R.X(68.9) + 18, R.Y(1.35) - 16, '9', { c: bleu, a: 'start', s: 38 }) +
    T(R.X(76.6) - 24, R.Y(-6.35) + 6, '10', { c: bleu, a: 'end', s: 38 }) + T(R.X(38), R.Y(16.44) + 60, 'top: 16.4 m', { c: bleu }) + T(R.X(28), R.Y(0) + 54, 'crosses the ground at 70.3 m', { c: rouge });
  A['09-boucle'] = boite(60, 90, 300, 110, 'move', vert, menthe, 42) + boite(440, 90, 300, 110, 'change speed', rouge, peche, 38) + boite(440, 330, 300, 110, 'add 0.4 s', bleu, ciel, 42) +
    boite(60, 330, 300, 110, 'above ground?', violet, lilas, 38) + Fl(364, 145, 434, 145) + Fl(590, 206, 590, 324) + Fl(436, 385, 366, 385) + Fl(210, 326, 210, 206) +
    T(230, 278, 'yes', { a: 'start', c: violet }) + Fl(210, 444, 210, 520, violet) + T(230, 505, 'no', { a: 'start', c: violet }) + T(210, 565, 'stop', { s: 40 });
  R = repere(0, 72, 0, 20, { x: 50, y: 100, l: 700, h: 380 });
  A['10-exacte'] = Lg(30, 480, 770, 480, gris, 5) + Ch(vol(R, P0), vert, 8) + Pt(R.X(62.74), 480, vert, 14) + T(400, 62, 'one formula, no step', { s: 42 }) +
    T(R.X(31.4), R.Y(13.16) + 60, '13.2 m high', { c: vert }) + T(R.X(62.74), 540, '62.74 m', { c: vert, s: 44 });
  R = repere(44, 76, 0, 13, { x: 40, y: 110, l: 720, h: 350 });
  const dans = (v) => v.points.filter((p) => p.x > 44).map((p) => R.p(p.x, p.y));
  A['11-erreur'] = Lg(30, 460, 770, 460, gris, 5) + Ch(dans(P0), vert, 8) + Ch(dans(E4), bleu, 6) + dans(E4).slice(0, -1).map((p) => Pt(...p, bleu)).join('') +
    Lg(R.X(62.74), 460, R.X(62.74), 520, vert, 4) + Lg(R.X(70.28), 460, R.X(70.28), 520, bleu, 4) + doubleFleche(R.X(62.74), R.X(70.28), 510, rouge) +
    T(R.X(66.5), 565, '+ 7.54 m', { c: rouge, s: 44 }) + T(R.X(62.3), 505, '62.74 m', { c: vert, a: 'end' }) + T(R.X(63), 200, '0.4 s steps', { c: bleu, a: 'start' }) +
    T(R.X(49), 400, 'exact', { c: vert }) + T(400, 60, 'calculation error', { s: 42 });
  // Un pas depuis le sommet : la vitesse du début du pas ignore la chute pendant ce pas.
  R = repere(0, 1, -5, 1.2, { x: 110, y: 120, l: 540, h: 380 });
  A['12-pourquoi'] = Ch(suite(0, 1, 30, (u) => R.p(u, -4.2 * u * u)), vert, 8) + Lg(...R.p(0, 0), ...R.p(1, 0), bleu, 7) + Pt(...R.p(0, 0), encre, 13) + Pt(...R.p(1, 0), bleu, 13) +
    Pt(...R.p(1, -4.2), vert, 13) + Lg(R.X(1) + 26, R.Y(0), R.X(1) + 26, R.Y(-4.2), rouge, 6) + T(380, 165, 'starting speed kept', { c: bleu }) + T(270, 400, 'real fall', { c: vert }) +
    T(R.X(1) + 40, R.Y(-2.1) + 10, 'gap', { c: rouge, a: 'start', s: 36 }) + T(400, 62, 'one step, seen up close', { s: 40 }) + T(380, 560, 'Δt', { s: 44 }) + doubleFleche(R.X(0), R.X(1), 510);
  A['13-moitie'] = Lg(50, 490, 750, 490, gris, 4) + [7.54, 3.78, 1.9, 0.95].map((e, i) => Bx(95 + i * 170, 490 - e * 44, 110, e * 44, ciel, bleu, 4) +
    T(150 + i * 170, 472 - e * 44, e.toFixed(2), { c: bleu, s: 38 }) + T(150 + i * 170, 538, ['0.4 s', '0.2 s', '0.1 s', '0.05 s'][i])).join('') +
    T(770, 62, 'half the step,', { a: 'end', s: 40 }) + T(770, 112, 'half the error (m)', { a: 'end', s: 40, c: bleu });
  R = repere(62.5, 65, 0, 1, { x: 60, y: 0, l: 680, h: 300 });
  A['14-deux-pas'] = Lg(40, 300, 760, 300, gris, 5) + Pt(R.X(64.65), 300, bleu, 15) + Pt(R.X(63.7), 300, bleu, 15) + Pt(R.X(62.75), 300, vert, 15) +
    T(R.X(64.65), 360, '64.65 m', { c: bleu, s: 36 }) + T(R.X(63.7), 360, '63.70 m', { c: bleu, s: 36 }) + T(R.X(62.75) + 10, 360, '62.75 m', { c: vert, s: 36 }) +
    T(R.X(64.65), 410, '0.1 s') + T(R.X(63.7), 410, '0.05 s') + T(R.X(62.75) + 10, 410, 'estimate', { c: vert }) +
    Fl(R.X(64.65), 270, R.X(63.7) + 8, 270, bleu) + Fl(R.X(63.7) - 8, 270, R.X(62.75), 270, vert) + T(R.X(64.18), 235, '0.95 m', { c: bleu }) + T(R.X(63.23), 235, '0.95 m again', { c: vert }) +
    T(400, 100, 'two steps reveal the error', { s: 42 }) + T(400, 510, 'no exact formula needed', { s: 36, c: gris });
  A['15-trainee'] = Lg(60, 480, 740, 480, clair, 5) + Fl(372, 246, 560, 140, vert, 10) + Fl(288, 294, 150, 372, rouge, 10) + Fl(330, 314, 330, 450, encre, 10) + ballon(330, 270, 40) +
    T(590, 130, 'speed', { c: vert, s: 40, a: 'start' }) + T(110, 340, 'drag', { c: rouge, s: 40 }) + T(350, 440, 'weight', { a: 'start', s: 40 }) + T(400, 560, 'drag always points backwards', { s: 38 });
  R = repere(0, 28, 0, 11, { x: 90, y: 90, l: 650, h: 400 });
  const kk = 0.0132604;
  A['16-vitesse-carre'] = R.axes + Lg(R.X(0), R.Y(9.81), R.X(28), R.Y(9.81), gris, 5, '14 10') + Ch(suite(0, 28, 40, (v) => R.p(v, kk * v * v)), rouge, 8) +
    [12.5, 25].map((v) => Pt(...R.p(v, kk * v * v), rouge, 13)).join('') + T(R.X(1), R.Y(9.81) - 18, 'gravity 9.8', { c: gris, a: 'start' }) + T(R.X(12.5) - 10, R.Y(2.07) - 26, '2.1', { c: rouge, s: 42 }) +
    T(R.X(25) - 24, R.Y(8.29) + 4, '8.3', { c: rouge, s: 42, a: 'end' }) + T(R.X(12.5), 540, '12.5 m/s') + T(R.X(25), 540, '25 m/s') + T(400, 52, 'braking (m/s²): speed × 2, drag × 4', { s: 36 });
  R = repere(0, 72, 0, 20, { x: 50, y: 100, l: 700, h: 380 });
  A['17-avec-air'] = Lg(30, 480, 770, 480, gris, 5) + Ch(vol(R, P0), gris, 6, '12 12') + Ch(vol(R, P25), rouge, 8) + T(R.X(62.7), 535, '62.7 m', { c: gris, s: 40 }) + T(R.X(40.1), 535, '40.1 m', { c: rouge, s: 40 }) +
    T(R.X(50), 230, 'no air', { c: gris, a: 'start' }) + T(R.X(22), 400, 'with air', { c: rouge, s: 38 }) + T(400, 62, 'shorter, and steeper at the end', { s: 38 });
  A['19-doubler'] = Lg(30, 480, 770, 480, gris, 5) + Ch(vol(R, P0), gris, 6, '12 12') + Ch(vol(R, P25), rouge, 7) + Ch(vol(R, P50), violet, 7) + T(R.X(62.7), 530, '62.7', { c: gris, s: 38 }) +
    T(R.X(40.1), 530, '40.1', { c: rouge, s: 38 }) + T(R.X(30.4), 530, '30.4', { c: violet, s: 38 }) + T(400, 62, 'twice the drag coefficient:', { s: 38 }) + T(400, 110, 'less than twice the loss', { s: 38, c: violet }) +
    T(400, 580, 'range in metres', { s: 30, c: gris });
  R = repere(40.05, 40.3, 0, 1, { x: 60, y: 0, l: 680, h: 300 });
  A['18-verifier-pas'] = Lg(40, 300, 760, 300, gris, 5) + [[40.261, '40.26', '0.02 s'], [40.176, '40.18', '0.01 s'], [40.134, '40.13', '0.005 s']].map(([v, t, d], i) =>
    Pt(R.X(v), 300, bleu, 14) + T(R.X(v), i === 1 ? 250 : 360, t, { c: bleu, s: 38 }) + T(R.X(v), i === 1 ? 205 : 405, d, { s: 32 })).join('') +
    T(400, 90, 'no formula with air:', { s: 40 }) + T(400, 140, 'shrink the step and watch', { s: 40, c: bleu }) + T(400, 520, 'range in metres', { c: gris });
  R = repere(39.5, 44, 0, 1, { x: 60, y: 0, l: 680, h: 300 });
  A['20-mesure'] = Lg(40, 320, 760, 320, gris, 5) + [42.6, 43, 43.4].map((v) => `<path d="M${r(R.X(v))} 320l-20 -48h40z" fill="${vert}"/>`).join('') + Pt(R.X(40.1), 320, rouge, 15) +
    T(R.X(40.1), 385, '40.1 m', { c: rouge, s: 40 }) + T(R.X(40.1), 260, 'simulation', { c: rouge }) + T(R.X(43), 385, '43.0 m', { c: vert, s: 40 }) + T(R.X(43), 235, 'three kicks', { c: vert }) +
    doubleFleche(R.X(40.1), R.X(43), 450) + T(R.X(41.55), 510, '2.9 m apart', { s: 42 }) + T(400, 100, 'simulation against measurement', { s: 40 });
  A['21-deux-erreurs'] = T(400, 62, 'where do the 2.9 m come from?', { s: 40 }) + T(60, 160, 'calculation', { a: 'start', c: bleu, s: 38 }) + Bx(60, 180, 18, 70, bleu, bleu, 2) + T(102, 229, '0.1 m', { a: 'start', c: bleu, s: 40 }) +
    T(60, 320, 'measurement spread', { a: 'start', c: vert, s: 38 }) + Bx(60, 340, 73, 70, menthe, vert, 2) + T(157, 389, '± 0.4 m', { a: 'start', c: vert, s: 40 }) +
    T(60, 480, 'gap to explain', { a: 'start', c: rouge, s: 38 }) + Bx(60, 500, 530, 70, peche, rouge, 2) + T(325, 549, '2.9 m', { c: rouge, s: 40 });
  const carte = (x, t, v, c, f) => Bx(x, 130, 350, 250, f, c) + T(x + 175, 195, t, { c, s: 36 }) + T(x + 175, 295, v, { c, s: 66 });
  A['22-deux-causes'] = T(400, 70, 'measured: 43.0 m', { c: vert, s: 44 }) + carte(30, 'less drag', '43.0 m', violet, lilas) + carte(420, 'tailwind', '42.7 m', bleu, ciel) +
    T(205, 350, 'coefficient 0.20', { c: violet, s: 32 }) + T(595, 350, '2 m/s', { c: bleu, s: 32 }) + T(400, 460, 'both fit the measurement', { s: 42 }) + T(400, 520, 'which one is true?', { s: 42, c: rouge });
  A['23-retour'] = T(400, 60, 'kick the other way', { s: 44 }) + T(60, 150, 'less drag', { a: 'start', c: violet, s: 36 }) + Fl(60, 210, 60 + 43 * 13, 210, violet, 12) + T(735, 222, '43.0', { c: violet, s: 40 }) +
    Fl(60 + 43 * 13, 270, 60, 270, violet, 12) + T(735, 282, '43.0', { c: violet, s: 40 }) + T(60, 370, 'wind', { a: 'start', c: bleu, s: 36 }) + Fl(60, 430, 60 + 42.7 * 13, 430, bleu, 12) +
    T(735, 442, '42.7', { c: bleu, s: 40 }) + Fl(60 + 42.7 * 13, 490, 60 + (42.7 - 37.4) * 13, 490, bleu, 12) + T(735, 502, '37.4', { c: rouge, s: 40 }) + T(400, 575, 'only wind gives two ranges', { s: 38 });
  const et = ['1 question', '2 model', '3 calculate', '4 check the step', '5 compare', '6 conclude'];
  A['24-six-etapes'] = et.map((t, i) => {
    const col = i % 2, lig = (i - col) / 2;
    const suivante = col ? (lig < 2 ? Fl(500, 155 + lig * 165, 330, 210 + lig * 165, gris, 5) : '') : Fl(384, 100 + lig * 165, 414, 100 + lig * 165, gris, 5);
    return boite(40 + col * 380, 50 + lig * 165, 340, 100, t, [bleu, vert, violet][lig], [ciel, menthe, lilas][lig], 36) + suivante;
  }).join('') + Ch([[210, 484], [210, 545], [14, 545], [14, 265]], rouge, 5, '12 10') + Fl(14, 265, 38, 265, rouge, 5) + Ch([[14, 265], [14, 180], [590, 180]], rouge, 5, '12 10') + Fl(590, 180, 590, 154, rouge, 5) + T(230, 555, 'gap too large: back to 3 or 2', { c: rouge, s: 32, a: 'start' });
}

// ================================================================ « Différences finies pour la diffusion »
const B = {};
const mur = (dt, n, theta = 0, cases = 20) => {
  let t = murAuDepart(cases);
  for (let i = 0; i < n; i++) t = avancerMur(t, nombreDeMaille(cases, dt), theta);
  return t;
};
const profil = (R, t) => t.map((v, i) => R.p((20 * i) / (t.length - 1), v));
const exact = (R, s) => suite(0, 20, 60, (x) => R.p(x, murExact(x / 100, s)));
{
  let R = repere(0, 20, 0, 22, { x: 200, y: 90, l: 400, h: 400 });
  B['01-mur'] = Bx(200, 90, 400, 400, peche, 'none', 0) + Lg(200, 90, 200, 490, encre, 6) + Lg(600, 90, 600, 490, encre, 6) + Lg(200, R.Y(20), 600, R.Y(20), rouge, 8) + Pt(200, R.Y(5), bleu, 15) + Pt(600, R.Y(20), rouge, 15) +
    T(100, 300, 'night', { c: bleu }) + T(100, R.Y(5) + 12, '5 °C', { c: bleu, s: 42 }) + T(700, 210, 'room', { c: rouge }) + T(700, R.Y(20) + 14, '20 °C', { c: rouge, s: 42 }) + T(400, 180, 'wall at 20 °C', { c: rouge }) +
    doubleFleche(200, 600, 525) + T(400, 580, '20 cm', { s: 40 }) + T(400, 55, 'the cold arrives on the left', { s: 38 }) + Fl(225, R.Y(5), 330, R.Y(5), bleu, 10);
  B['02-equation'] = Ch(suite(0, 1, 40, (u) => [50 + 320 * u, 390 - 170 * Math.sin(Math.PI * u)]), rouge, 9) + Fl(210, 235, 210, 330, bleu, 10) +
    Ch(suite(0, 1, 40, (u) => [430 + 320 * u, 220 + 170 * Math.sin(Math.PI * u)]), bleu, 9) + Fl(590, 375, 590, 280, rouge, 10) +
    T(210, 460, 'bump: cools', { c: bleu, s: 40 }) + T(590, 460, 'dip: warms', { c: rouge, s: 40 }) + T(400, 80, 'diffusion flattens curves', { s: 42 }) + T(400, 550, 'straight line: nothing changes', { s: 36, c: gris });
  const xs = (i) => 60 + i * 34;
  B['03-maillage'] = Bx(60, 200, 680, 170, peche, 'none', 0) + Array.from({ length: 21 }, (_, i) => Lg(xs(i), 200, xs(i), 370, '#d9a98f', 3) + Pt(xs(i), 285, i % 20 ? bleu : rouge, 9)).join('') +
    T(70, 170, '5 °C', { c: rouge }) + T(730, 170, '20 °C', { c: rouge }) + T(400, 80, '19 unknown temperatures', { c: bleu, s: 42 }) + T(80, 430, 'node 0', { c: rouge }) + T(720, 430, 'node 20', { c: rouge }) +
    Lg(xs(9), 400, xs(10), 400, encre, 7) + Lg(xs(9), 388, xs(9), 412) + Lg(xs(10), 388, xs(10), 412) + T(400, 470, 'Δx = 1 cm', { s: 40 }) + T(400, 520, 'between two nodes', { s: 36 });
  R = repere(-1.3, 1.3, 10, 22, { x: 90, y: 100, l: 620, h: 360 });
  B['04-trois-points'] = Ch([R.p(-1, 12), R.p(0, 19), R.p(1, 20)], clair, 5) + Lg(...R.p(-1, 12), ...R.p(1, 20), gris, 5, '12 10') + Pt(...R.p(-1, 12), bleu, 16) + Pt(...R.p(0, 19), rouge, 16) + Pt(...R.p(1, 20), bleu, 16) +
    Pt(...R.p(0, 16), gris, 12) + Fl(R.X(0), R.Y(18.4), R.X(0), R.Y(16.6), rouge, 8) + T(R.X(-1), R.Y(12) + 60, '12 °C', { c: bleu, s: 40 }) + T(R.X(0), R.Y(19) - 34, '19 °C', { c: rouge, s: 40 }) + T(R.X(1), R.Y(20) - 34, '20 °C', { c: bleu, s: 40 }) +
    T(R.X(0) + 24, R.Y(16) + 44, 'average 16 °C', { c: gris, a: 'start' }) + T(400, 560, 'above its neighbours’ average: it cools', { s: 36 });
  const grille = (x0, y0, n, t, [diag, cote]) => Array.from({ length: n * n }, (_, k) => {
    const i = Math.floor(k / n), j = k % n, d = Math.abs(i - j);
    return Bx(x0 + j * t, y0 + i * t, t - 6, t - 6, d === 0 ? diag : d === 1 ? cote : '#eef2f8', 'none', 6);
  }).join('');
  B['05-lignes'] = grille(40, 110, 7, 58, [rouge, bleu]) + T(240, 75, 'node and neighbours', { s: 36 }) + T(470, 180, 'the node: −2', { c: rouge, a: 'start', s: 38 }) + T(470, 250, 'neighbours: 1', { c: bleu, a: 'start', s: 38 }) +
    T(470, 320, 'the rest: 0', { c: gris, a: 'start', s: 38 }) + T(470, 430, '19 equations', { a: 'start', s: 40 }) + T(470, 480, 'in time', { a: 'start', s: 40 }) + T(400, 575, 'each row is one node', { c: gris });
  R = repere(0, 20, 0, 34, { x: 90, y: 90, l: 620, h: 410 });
  B['06-equilibre'] = R.axes + Ch([R.p(0, 5), R.p(20, 20)], bleu, 8) + Ch(suite(0, 20, 40, (x) => R.p(x, 5 + 0.75 * x + 0.16 * x * (20 - x))), rouge, 8) + [0, 20].map((x) => Pt(...R.p(x, 5 + 0.75 * x), encre, 13)).join('') +
    T(R.X(13), R.Y(9), 'no source: a line', { c: bleu }) + T(R.X(8.5), R.Y(30.5), 'heated wall: a hump', { c: rouge }) + T(R.X(0) + 26, R.Y(5) + 44, '5 °C', { a: 'start' }) + T(R.X(20) + 40, R.Y(20) + 54, '20 °C', { a: 'end' }) +
    T(400, 55, 'once nothing changes any more', { s: 38 }) + T(400, 555, 'depth', { c: gris });
  // Molécules de calcul : colonnes gauche, nœud, droite ; ligne du bas, instant connu ; ligne du haut, instant suivant.
  const molecule = (bas, haut) => {
    const X = [200, 400, 600], yb = 410, yh = 210;
    let s = Lg(110, yb, 690, yb, clair, 5) + Lg(110, yh, 690, yh, clair, 5);
    for (const i of bas) s += Lg(X[i], yb, X[1], yh, gris, 6);
    for (const i of haut) if (i !== 1) s += Lg(X[i], yh, X[1], yh, gris, 6);
    s += [0, 1, 2].map((i) => Pt(X[i], yb, bas.includes(i) ? bleu : clair, 20) + Pt(X[i], yh, haut.includes(i) ? rouge : clair, 20)).join('');
    return s + T(200, 480, 'left', { c: gris }) + T(400, 480, 'node', { c: gris }) + T(600, 480, 'right', { c: gris }) + T(785, yb + 11, 'now', { a: 'end', c: bleu }) + T(785, yh + 11, 'next', { a: 'end', c: rouge });
  };
  B['07-explicite'] = molecule([0, 1, 2], [1]) + T(400, 70, 'three known values', { c: bleu, s: 40 }) + T(400, 125, 'give one new value', { c: rouge, s: 40 }) + T(400, 565, 'explicit scheme', { s: 40 });
  B['08-melange'] = T(400, 70, 'new value = a mix', { s: 42 }) + [['left', 0.48, bleu, ciel], ['node', 0.04, rouge, peche], ['right', 0.48, bleu, ciel]].map(([n, v, c, f], i) =>
    Bx(90 + i * 230, 420 - v * 520, 160, v * 520, f, c, 4) + T(170 + i * 230, 400 - v * 520, `${Math.round(v * 100)} %`, { c, s: 46 }) + T(170 + i * 230, 470, n, { c })).join('') + Lg(60, 420, 740, 420, gris, 4) + T(400, 560, 'r = 0.48', { s: 46 });
  R = repere(0, 5, 0, 22, { x: 110, y: 90, l: 610, h: 400 });
  const couleurs = [gris, bleu, violet, rouge];
  B['09-a-la-main'] = R.axes + [0, 1, 2, 3].map((n) => { const t = mur(60, n).slice(0, 6); return Ch(t.map((v, i) => R.p(i, v)), couleurs[n], 6, n ? '' : '12 10') + (n ? t.map((v, i) => Pt(...R.p(i, v), couleurs[n], 9)).join('') : ''); }).join('') +
    T(R.X(1.75), R.Y(20) - 18, '12.80 after 1 min', { c: bleu, a: 'start', s: 32 }) + Lg(R.X(1.7), R.Y(20) - 10, R.X(1) + 8, R.Y(12.8) - 14, bleu, 3) + T(R.X(1) + 20, R.Y(9.3), '10.84 after 3 min', { c: rouge, a: 'start' }) + T(R.X(2) + 34, R.Y(15.2), '16.27 after 3 min', { c: rouge, a: 'start' }) + T(400, 52, 'the first three minutes', { s: 40 }) +
    ['1', '3', '5'].map((t) => T(R.X(+t), 535, t)).join('') + T(400, 580, 'depth (cm)', { c: gris, s: 32 }) + T(R.X(0) + 14, R.Y(5) + 45, '5 °C', { a: 'start' });
  R = repere(0, 20, 0, 22, { x: 90, y: 90, l: 640, h: 400 });
  B['10-profils'] = R.axes + Ch([R.p(0, 5), R.p(0, 20), R.p(20, 20)], gris, 7, '12 10') + [[3600, bleu], [7200, violet], [21600, rouge]].map(([s, c]) => Ch(exact(R, s), c, 7)).join('') +
    T(R.X(3), R.Y(20) - 14, 'start', { c: gris }) + T(R.X(5), R.Y(14.8), '1 h', { c: bleu, s: 38, a: 'end' }) + T(R.X(9.6), R.Y(9.6), '6 h', { c: rouge, s: 38 }) + T(R.X(15), R.Y(5), '2 h: in between', { c: violet }) + T(400, 52, 'the cold moves in', { s: 40 }) +
    ['0', '10', '20'].map((t) => T(R.X(+t), 535, t)).join('') + T(400, 580, 'depth (cm)', { c: gris, s: 32 });
  const flux = (h) => 1 + 2 * Array.from({ length: 60 }, (_, i) => i + 1).reduce((s, n) => s + (-1) ** n * Math.exp((-n * n * Math.PI ** 2 * 8e-7 * h * 3600) / 0.04), 0);
  R = repere(0, 15, 0, 1.1, { x: 90, y: 100, l: 650, h: 380 });
  B['11-reponse'] = R.axes + Ch(suite(0.1, 15, 150, (h) => R.p(h, flux(h))), rouge, 8) + [[1.93, 0.5, '50 % at 1.9 h'], [4.22, 0.9, '90 % at 4.2 h']].map(([h, v, t]) =>
    Lg(R.X(h), 480, ...R.p(h, v), gris, 4, '10 8') + Pt(...R.p(h, v), rouge, 13) + T(R.X(h) + (v < 0.6 ? 125 : 24), R.Y(v) + (v < 0.6 ? 12 : 44), t, { a: 'start', c: rouge, s: 36 })).join('') + Lg(R.X(13.9), 480, R.X(13.9), 330, bleu, 5, '10 8') +
    T(R.X(13.9), 312, '13.9 h', { c: bleu, s: 36 }) + T(R.X(13.6), 455, 'L²/α', { c: bleu, a: 'end' }) + T(400, 55, 'heat drawn from the room', { s: 40 }) + ['0', '5', '10'].map((t) => T(R.X(+t), 525, t)).join('') + T(400, 575, 'hours', { c: gris });

  R = repere(0, 20, -4, 34, { x: 90, y: 90, l: 640, h: 420 });
  B['12-dents'] = R.axes + Ch(exact(R, 75 * 65), gris, 6, '12 10') + Ch(profil(R, mur(65, 75)), rouge, 6) + profil(R, mur(65, 75)).map((p) => Pt(...p, rouge, 7)).join('') + T(400, 52, '65 s step, after 1 h 21', { s: 40 }) +
    T(R.X(15), R.Y(4), 'dashes: exact solution', { c: gris }) + T(R.X(14), R.Y(28), 'sawteeth', { c: rouge, s: 40 }) + T(400, 565, 'one node too hot, the next too cold', { s: 36 });
  const dent = (y, g, c, n) => { let a = 1, s = ''; for (let i = 0; i < n; i++) { s += Lg(110 + i * 72, y, 110 + i * 72, y - a * 52, c, 20); a *= g; } return Lg(60, y, 740, y, gris, 4) + s; };
  B['13-facteur'] = T(400, 60, 'one tooth, step after step', { s: 40 }) + dent(180, -0.92, vert, 9) + T(400, 300, 'r = 0.48: × (−0.92), fades', { c: vert, s: 36 }) + dent(430, -1.08, rouge, 9) + T(400, 575, 'r = 0.52: × (−1.08), grows', { c: rouge, s: 36 });
  R = repere(0, 180, -1.5, 1.2, { x: 110, y: 90, l: 620, h: 420 });
  const G = (q) => suite(0, 180, 60, (d) => R.p(d, 1 - 4 * q * Math.sin((d * Math.PI) / 360) ** 2));
  const bande = Bx(110, R.Y(1), 620, R.Y(-1) - R.Y(1), menthe, 'none', 0) + T(96, R.Y(1) + 11, '1', { a: 'end' }) + T(96, R.Y(0) + 11, '0', { a: 'end' }) + T(96, R.Y(-1) + 11, '−1', { a: 'end' });
  B['14-von-neumann'] = bande + Ch(G(0.25), vert, 7) + Ch(G(0.5), bleu, 7) + Ch(G(0.6), rouge, 7) + T(720, R.Y(0.2), 'r = 0.25', { c: vert, a: 'end' }) + T(R.X(88), R.Y(-0.62), 'r = 0.5', { c: bleu, a: 'end' }) + T(R.X(135), R.Y(-1.4), 'r = 0.6: out', { c: rouge, a: 'end' }) +
    T(400, 55, 'factor G of each wave', { s: 40 }) + T(110, 565, 'long waves', { a: 'start', c: gris }) + T(730, 565, 'sawteeth', { a: 'end', c: gris });
  B['15-pas-maximal'] = [[2, 250, '250 s'], [1, 62.5, '62.5 s'], [0.5, 15.625, '15.6 s']].map(([d, v, t], i) => Bx(100 + i * 220, 460 - v * 1.2, 150, v * 1.2, ciel, bleu, 4) + T(175 + i * 220, 440 - v * 1.2, t, { c: bleu, s: 42 }) + T(175 + i * 220, 510, `${d} cm`, { s: 38 })).join('') +
    Lg(60, 460, 740, 460, gris, 4) + T(780, 50, 'half the cell,', { a: 'end', s: 40 }) + T(780, 100, 'a step 4 times smaller', { a: 'end', s: 40, c: bleu }) + T(400, 570, 'cell width', { c: gris });
  B['16-lax'] = boite(40, 90, 330, 110, 'consistent', bleu, ciel, 42) + T(205, 245, 'right equation') + T(400, 165, '+', { s: 60 }) + boite(430, 90, 330, 110, 'stable', vert, menthe, 42) + T(595, 245, 'errors stay bounded') + Fl(400, 280, 400, 380, encre, 9) +
    boite(180, 395, 440, 110, 'converges', violet, lilas, 46) + T(400, 560, 'to the exact solution');
  B['17-implicite'] = molecule([1], [0, 1, 2]) + T(400, 70, 'three new values, all unknown', { c: rouge, s: 38 }) + T(400, 125, 'linked to one known value', { c: bleu, s: 38 }) + T(400, 565, 'implicit scheme', { s: 40 });
  B['18-tridiagonal'] = grille(230, 110, 6, 58, [rouge, bleu]) + Fl(190, 120, 190, 440, violet, 10) + Fl(612, 440, 612, 120, vert, 10) + T(170, 290, 'eliminate', { a: 'end', c: violet, s: 32 }) + T(636, 290, 'deduce', { a: 'start', c: vert, s: 36 }) +
    T(400, 62, 'one sweep down, one sweep up', { s: 40 }) + T(400, 540, 'cost: a few operations per node', { s: 36 });
  B['19-crank'] = molecule([0, 1, 2], [0, 1, 2]) + T(400, 80, 'half now, half next', { s: 42 }) + T(400, 565, 'Crank–Nicolson', { s: 40 });
  R = repere(0, 12, -1.5, 1.2, { x: 110, y: 90, l: 620, h: 420 });
  B['20-facteurs'] = bande + Lg(110, R.Y(0), 730, R.Y(0), gris, 3) + Ch(suite(0, 2.5, 10, (z) => R.p(z, 1 - z)), rouge, 8) + Ch(suite(0, 12, 60, (z) => R.p(z, 1 / (1 + z))), vert, 8) + Ch(suite(0, 12, 60, (z) => R.p(z, (1 - z / 2) / (1 + z / 2))), bleu, 8) +
    T(R.X(2.9), R.Y(-1.38), 'explicit: leaves', { c: rouge, a: 'start' }) + T(720, R.Y(0.32), 'implicit Euler: near 0', { c: vert, a: 'end' }) + T(720, R.Y(-0.2), 'Crank–Nicolson: near −1', { c: bleu, a: 'end', s: 32 }) +
    T(400, 55, 'factor G at each step', { s: 40 }) + T(730, 565, 'larger time step →', { a: 'end', c: gris });
  R = repere(0, 20, -5, 22, { x: 90, y: 90, l: 640, h: 420 });
  const cn = mur(3600, 1, 0.5), im = mur(3600, 1, 1);
  B['21-oscille'] = Lg(90, R.Y(5), 730, R.Y(5), gris, 4, '6 10') + Ch(exact(R, 3600), gris, 6, '14 10') + Ch(profil(R, im), vert, 6) + Ch(profil(R, cn), rouge, 6) + profil(R, cn).map((p) => Pt(...p, rouge, 7)).join('') + T(R.X(1.7), R.Y(-3.8), '−3.1 °C', { c: rouge, a: 'start', s: 40 }) +
    T(R.X(14), R.Y(5) + 44, '5 °C outside', { c: gris }) + T(R.X(5.2), R.Y(9), 'Crank–Nicolson', { c: rouge, a: 'start' }) + T(R.X(1), R.Y(19.4), 'exact', { c: gris, a: 'start' }) + T(R.X(9.4), R.Y(14.4), 'implicit Euler', { c: vert, a: 'start' }) +
    T(400, 52, 'one single step of 1 h', { s: 40 }) + T(400, 565, 'depth: 20 cm', { c: gris });
  const lig = (y, n, s1, s2, c, f) => Bx(30, y, 740, 120, f, c) + T(50, y + 72, n, { a: 'start', c, s: 36 }) + T(470, y + 72, s1, { s: 36 }) + T(675, y + 72, s2, { s: 36 });
  B['22-comparer'] = T(570, 62, 'stable?  ·  time error', { s: 36 }) + lig(90, 'explicit', 'r ≤ ½', '∝ Δt', rouge, peche) + lig(235, 'implicit Euler', 'always', '∝ Δt', vert, menthe) + lig(380, 'Crank–Nicolson', 'always', '∝ Δt²', bleu, ciel);
  B['23-inventer'] = boite(40, 70, 330, 110, '1 choose u', bleu, ciel, 40) + boite(430, 70, 330, 110, '2 get source f', violet, lilas, 38) + boite(430, 320, 330, 110, '3 calculate', rouge, peche, 40) + boite(40, 320, 330, 110, '4 compare', vert, menthe, 40) +
    Fl(374, 125, 424, 125) + Fl(595, 186, 595, 314) + Fl(426, 375, 376, 375) + Fl(205, 314, 205, 186, vert) + T(228, 262, 'u is the answer', { a: 'start', c: vert, s: 32 }) + T(400, 530, 'start from the answer', { s: 42 });
  R = repere(0, 1, 0, 1.15, { x: 90, y: 90, l: 640, h: 400 });
  B['24-solution-inventee'] = R.axes + [[0, bleu], [0.5, violet], [1, rouge]].map(([t, c]) => Ch(suite(0, 1, 40, (x) => R.p(x, Math.cos(t) * Math.sin(Math.PI * x))), c, 7)).join('') + suite(0, 1, 10, (x) => Pt(...R.p(x, Math.cos(1) * Math.sin(Math.PI * x)), rouge, 10)).join('') +
    T(R.X(0.5), R.Y(1) - 16, 't = 0', { c: bleu, s: 38 }) + T(R.X(0.5), R.Y(0.88) + 46, 't = 0.5', { c: violet, s: 38 }) + T(R.X(0.5), R.Y(0.54) + 52, 't = 1', { c: rouge, s: 38 }) + T(400, 52, 'u = cos t × sin πx', { s: 42 }) +
    T(R.X(0), 535, '0') + T(R.X(1), 535, '1') + T(400, 560, 'x, from edge to edge', { c: gris });
  R = repere(Math.log10(8), Math.log10(100), -4.4, -1, { x: 110, y: 90, l: 600, h: 400 });
  const Ns = [10, 20, 40, 80];
  const lg = (e) => Ns.map((n, i) => R.p(Math.log10(n), Math.log10(e[i])));
  const [juste, bug] = [lg([5.2e-3, 1.3e-3, 3.2e-4, 8.1e-5]), lg([4.8e-2, 2.2e-2, 1.1e-2, 5.3e-3])];
  B['25-ordre'] = R.axes + Ch(juste, vert, 7) + juste.map((p) => Pt(...p, vert)).join('') + Ch(bug, rouge, 7) + bug.map((p) => Pt(...p, rouge)).join('') + T(R.X(1.72), R.Y(-1.45), 'order 1: a bug', { c: rouge, s: 36 }) + T(R.X(1.25), R.Y(-3.8), 'order 2: as promised', { c: vert, s: 36 }) +
    Ns.map((n) => T(R.X(Math.log10(n)), 535, n)).join('') + T(400, 580, 'number of cells', { c: gris, s: 32 }) + T(400, 52, 'error, log scales', { s: 40 });
  B['26-panne'] = [[90, 'right', vert, menthe], [350, 'wrong', rouge, peche]].map(([y, n, c, f], k) => Bx(30, y, 740, 210, f, c) + T(60, y + 60, n, { a: 'start', c, s: 40 }) + Lg(130, y + 125, 690, y + 125, gris, 5) + Pt(180, y + 125, c, 16) + Pt(640, y + 125, k ? clair : c, 16) +
    T(180, y + 185, 'now') + T(640, y + 185, 'next') + T(420, y + 95, k ? 'source read once' : 'average of both', { c, s: 36 })).join('') + T(400, 58, 'when is the source read?', { s: 40 });
  B['27-verifier-valider'] = Bx(30, 110, 355, 350, ciel, bleu) + Bx(415, 110, 355, 350, menthe, vert) + T(207, 175, 'verification', { c: bleu, s: 42 }) + T(592, 175, 'validation', { c: vert, s: 42 }) + T(207, 280, 'equations') + T(207, 325, 'solved right?') +
    T(592, 280, 'right') + T(592, 325, 'equations?') + T(207, 420, 'mathematics', { c: bleu, s: 32 }) + T(592, 420, 'measurements', { c: vert, s: 32 }) + T(400, 545, 'the first before the second', { s: 40 });
}

for (const [lecon, figures] of [['premiere-simulation', A], ['differences-finies-et-diffusion', B]]) {
  const dossier = path.join('contenu/superieur/simulation', lecon, 'schemas');
  fs.mkdirSync(dossier, { recursive: true });
  for (const [nom, corps] of Object.entries(figures))
    fs.writeFileSync(path.join(dossier, `${nom}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Segoe UI, Arial, sans-serif"><rect width="800" height="600" fill="#ffffff"/>${corps}</svg>\n`);
  console.log(`${lecon} : ${Object.keys(figures).length} schémas`);
}
