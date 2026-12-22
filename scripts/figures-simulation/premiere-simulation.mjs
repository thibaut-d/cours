import { volPasAPas, volPrecis } from '../../src/lib/simulateurs/calculs.ts';
import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, doubleFleche, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';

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

export default A;
