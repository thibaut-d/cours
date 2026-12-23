import { bleu, boite, Bx, Ch, ciel, clair, encre, Fl, gris, halo, Lg, lilas, menthe, peche, Pt, r, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { tension } from '../../src/lib/simulateurs/lecons/electricite-et-circuits.ts';

// Couleurs : tension (et température) en rouge, courant (et flux) en bleu, stockage en vert, bobine en violet, résistance en gris foncé.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const ardoise = '#4a586b', pierre = '#eef1f6';
const titre = (t, s = 40) => T(400, 58, t, { s });
const courbe = (R, a, b, f, c, e = 8, d = '') => Ch(suite(a, b, 240, (x) => R.p(x, f(x))), c, e, d);

// --- Composants, posés sur un fil déjà tracé ---
const fil = (...pts) => Ch(pts, encre, 5);
const resH = (x, y, l = 120, h = 46) => Bx(x - l / 2, y - h / 2, l, h, pierre, ardoise, 4);
const resV = (x, y, l = 110, h = 46) => Bx(x - h / 2, y - l / 2, h, l, pierre, ardoise, 4);
const trou = (x, y, l, h) => `<rect x="${r(x - l / 2)}" y="${r(y - h / 2)}" width="${l}" height="${h}" fill="#fff"/>`;
/** Signe + ou − dessiné, centré en (x, y). */
const plus = (x, y, c = rouge, k = 10, e = 5) => Lg(x - k, y, x + k, y, c, e) + Lg(x, y - k, x, y + k, c, e);
const moins = (x, y, c = bleu, k = 10, e = 5) => Lg(x - k, y, x + k, y, c, e);
/** Pile sur un fil vertical : grande plaque en haut (+), petite en bas (−). */
const pile = (x, y) => trou(x, y, 90, 24) + Lg(x - 40, y - 12, x + 40, y - 12, rouge, 7) + Lg(x - 20, y + 12, x + 20, y + 12, rouge, 11) + plus(x + 34, y - 38, rouge, 9, 5);
/** Condensateur sur un fil vertical ; le + marque la plaque vers laquelle va la flèche du courant. */
const condo = (x, y) => trou(x, y, 90, 26) + Lg(x - 40, y - 13, x + 40, y - 13, vert, 9) + Lg(x - 40, y + 13, x + 40, y + 13, vert, 9) + plus(x + 34, y - 38, rouge, 9, 5);
/** Bobine sur un fil horizontal. */
const bobine = (x, y, l = 140) => trou(x, y, l, 20) + `<path d="M${x - l / 2} ${y}${Array.from({ length: 4 }, () => `a${l / 8} ${l / 8} 0 0 1 ${l / 4} 0`).join('')}" fill="none" stroke="${violet}" stroke-width="7" stroke-linecap="round"/>`;
/** Flèche de courant posée sur un fil. */
const courant = (x1, y1, x2, y2) => Fl(x1, y1, x2, y2, bleu, 8);

{
  const grille = (x, y, n, signe, c, f) => Array.from({ length: n }, (_, i) => { const [a, b] = [x + (i % 2) * 70, y + Math.floor(i / 2) * 70]; return `<circle cx="${a}" cy="${b}" r="26" fill="${f}" stroke="${c}" stroke-width="4"/>` + signe(a, b, c, 12, 6); }).join('');
  const objet = (x, n) => Bx(x, 100, 340, 300, '#fafbfd', gris) + grille(x + 55, 160, 4, plus, rouge, peche) + grille(x + 215, 160, n, moins, bleu, ciel);
  A['01-charge'] = titre('count the plus and the minus') + objet(40, 4) + objet(420, 6) + T(210, 455, '4 and 4: neutral', { s: 38 }) + T(590, 455, 'two extra: negative', { c: bleu, s: 36 }) + T(400, 550, 'charge moves, it is never lost', { s: 40 });
}
{
  const e = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="${ciel}" stroke="${bleu}" stroke-width="4"/>` + moins(x, y, bleu, 9, 5) + Lg(x - 27, y, x - 46, y, gris, 5) + `<path d="M${x - 58} ${y}L${x - 40} ${y - 9}V${y + 9}Z" fill="${gris}"/>`;
  A['02-courant'] = titre('current: charge per second') + Bx(40, 210, 720, 150, '#fdf3ea', '#c98a5a', 40) + [[150, 250], [285, 320], [345, 250], [520, 315], [600, 250], [710, 320]].map(([x, y]) => e(x, y)).join('') + Lg(425, 180, 425, 390, rouge, 7, tirets) + T(425, 432, 'count here', { c: rouge, s: 36 }) + Fl(250, 160, 560, 160, bleu, 12) + T(235, 172, 'current', { ...G, c: bleu, s: 42 }) + T(60, 415, 'electrons go', { ...S, c: ardoise, s: 34 }) + T(60, 455, 'the other way', { ...S, c: ardoise, s: 34 }) + T(400, 545, '1 A = 1 coulomb per second', { s: 46 });
}
{
  const bille = (x, y) => `<circle cx="${x}" cy="${y}" r="38" fill="${ciel}" stroke="${bleu}" stroke-width="5"/>` + T(x, y + 11, '1 C', { c: bleu, s: 32 });
  A['03-tension'] = titre('voltage: energy for each coulomb') + Lg(60, 170, 740, 170, rouge, 7) + Lg(60, 440, 740, 440, gris, 7) + T(735, 148, 'point A: 12 V', { ...G, c: rouge, s: 38 }) + T(735, 492, 'point B: 0 V', { ...G, c: ardoise, s: 38 }) + bille(170, 392) + Fl(170, 345, 170, 225, vert, 14) + T(200, 300, 'battery gives 12 J', { ...S, c: vert, s: 40 }) + bille(170, 122) + T(400, 565, '12 V = 12 J per coulomb', { s: 46 });
}
{
  const cadre = (x) => [[x, 180], [x + 280, 180], [x + 280, 400], [x, 400]];
  const tuyau = (c, e) => `<path d="M${cadre(60).map((p) => p.join(' ')).join('L')}Z" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round"/>`;
  A['04-eau'] = titre('water loop, electric loop') + tuyau('#8fb4e8', 40) + tuyau(ciel, 28) + Bx(313, 240, 54, 100, '#fff', 'none', 0) + `<path d="M320 236C320 265 332 265 332 290C332 315 320 315 320 344H360C360 315 348 315 348 290C348 265 360 265 360 236Z" fill="${ciel}" stroke="#8fb4e8" stroke-width="6"/>` +
    `<circle cx="60" cy="290" r="44" fill="#fff" stroke="${rouge}" stroke-width="7"/>` + `<path d="M60 262L84 308H36Z" fill="${rouge}"/>` + Fl(150, 180, 250, 180, bleu, 8) + T(112, 262, 'pump', { ...S, c: rouge, s: 34 }) + T(306, 345, 'narrow part', { ...G, c: ardoise, s: 34 }) +
    fil([470, 180], [740, 180], [740, 400], [470, 400], [470, 180]) + pile(470, 290) + resV(740, 290) + courant(555, 180, 660, 180) + T(525, 303, 'battery', { ...S, c: rouge, s: 34 }) + T(700, 250, 'resistor', { ...G, c: ardoise, s: 34 }) +
    T(200, 480, 'cut the pipe:', { s: 36 }) + T(200, 528, 'water spills', { c: rouge, s: 38 }) + T(605, 480, 'cut the wire:', { s: 36 }) + T(605, 528, 'current stops', { c: rouge, s: 38 });
}
{
  const R = repere(0, 1.05, 0, 12, { x: 100, y: 100, l: 630, h: 390 });
  const diode = (v) => 1e-6 * (Math.exp(v / 0.0388) - 1); // mA, modèle de diode
  const vmax = 0.0388 * Math.log(12e6);
  A['05-ohm'] = titre('a straight line, or not') + R.axes + Lg(...R.p(0, 0), ...R.p(1.05, 10.5), ardoise, 9) + courbe(R, 0, vmax, diode, violet, 9, '18 13') + Pt(...R.p(1, 10), encre, 13) + T(R.X(0.97), R.Y(10) - 16, '1 V, 10 mA', { ...G, s: 36 }) + T(R.X(1.05), R.Y(2.2), 'resistor, 100 Ω', { ...G, c: ardoise, s: 38 }) + T(R.X(0.57), R.Y(8.6), 'diode', { ...G, c: violet, s: 42 }) + T(R.X(0), 535, '0 V') + T(R.X(1), 535, '1 V') + T(415, 582, 'voltage', { c: rouge, s: 36 }) + T(R.X(0) + 14, 125, 'current', { ...S, c: bleu, s: 36 });
}
{
  const b = (x, l, t, n, c, f) => Bx(x, 330, l, 130, f, c) + T(x + l / 2, 385, t, { c, s: 48 }) + T(x + l / 2, 435, n, { c, s: 28 });
  A['06-puissance'] = titre('power = voltage × current') + Bx(220, 100, 360, 170, '#fff', ardoise, 14) + [0, 1, 2, 3, 4, 5].map((k) => Bx(245 + k * 54, 118, 40, 134, peche, rouge, 14)).join('') + Ch([[580, 230], [660, 230], [690, 200], [760, 200]], encre, 7) + b(30, 210, '230 V', 'J per coulomb', rouge, peche) + T(265, 410, '×', { s: 48 }) + b(290, 210, '2.6 A', 'C per second', bleu, ciel) + T(526, 410, '=', { s: 48 }) + b(555, 215, '600 W', 'J per second', vert, menthe) + T(400, 545, 'the heater of our room', { s: 40 });
}
{
  A['07-serie-parallele'] = titre('one path, or two') + fil([30, 235], [370, 235]) + resH(130, 235, 110, 54) + resH(275, 235, 110, 54) + T(130, 190, '1 kΩ', { c: ardoise, s: 38 }) + T(275, 190, '2 kΩ', { c: ardoise, s: 38 }) + courant(26, 235, 72, 235) + T(200, 395, 'series: more', { s: 38 }) + T(200, 460, '3 kΩ', { c: rouge, s: 54 }) +
    Lg(400, 110, 400, 490, clair, 5) + fil([430, 235], [490, 235], [490, 175], [710, 175], [710, 235], [770, 235]) + fil([490, 235], [490, 295], [710, 295], [710, 235]) + Pt(490, 235, encre, 9) + Pt(710, 235, encre, 9) + resH(600, 175, 120, 54) + resH(600, 295, 120, 54) + T(600, 135, '2 kΩ', { c: ardoise, s: 38 }) + T(600, 250, '2 kΩ', { c: ardoise, s: 38 }) + T(600, 395, 'parallel: less', { s: 38 }) + T(600, 460, '1 kΩ', { c: rouge, s: 54 }) + T(400, 560, 'like layers of a wall, or several ways out', { c: gris, s: 34 });
}
{
  A['08-noeud'] = titre('nothing piles up at a node') + fil([60, 300], [400, 300]) + fil([400, 300], [625, 170]) + fil([400, 300], [625, 430]) + Fl(130, 300, 330, 300, bleu, 15) + Fl(450, 271, 610, 179, bleu, 12) + Fl(450, 329, 610, 421, bleu, 7) + Pt(400, 300, encre, 20) + T(220, 262, '5 mA', { c: bleu, s: 52 }) + T(700, 165, '3.5 mA', { c: bleu, s: 44 }) + T(700, 465, '1.5 mA', { c: bleu, s: 44 }) + T(400, 365, 'node', { a: 'end', s: 38 }) + T(400, 560, 'in = out:  5 = 3.5 + 1.5', { s: 48 });
}
{
  const R = repere(0, 10, 0, 14, { x: 110, y: 100, l: 640, h: 360 });
  A['09-maille'] = titre('walk round the loop, end where you began', 38) + Lg(...R.p(0, 0), ...R.p(10, 0), gris, 4) + Ch([[0, 0], [1, 0], [1.6, 12], [3.2, 12], [4.6, 8], [6.2, 8], [8, 0], [10, 0]].map((q) => R.p(...q)), rouge, 10) + Pt(...R.p(0, 0), encre, 14) + Pt(...R.p(10, 0), encre, 14) + T(R.X(0.95), R.Y(6), '+12 V', { ...G, c: rouge, s: 38 }) + T(R.X(2.4), R.Y(12) - 24, 'battery', { s: 36 }) + T(R.X(4.35), R.Y(10.2), '−4 V in 1 kΩ', { ...S, c: ardoise, s: 38 }) + T(R.X(7.4), R.Y(4.6), '−8 V in 2 kΩ', { ...S, c: ardoise, s: 32 }) + T(R.X(0), 515, 'start', { s: 36 }) + T(R.X(10) + 30, 515, 'back at 0 V', { ...G, s: 36 }) + T(400, 575, '12 − 4 − 8 = 0', { s: 48 });
}
{
  A['10-sens'] = titre('draw an arrow, then trust the sign') + fil([80, 190], [720, 190]) + resH(400, 190, 150, 60) + courant(140, 190, 290, 190) + T(215, 155, 'my arrow', { c: bleu, s: 38 }) + boite(230, 260, 340, 80, 'answer: −1.5 mA', bleu, ciel, 38) + fil([80, 440], [720, 440]) + resH(400, 440, 150, 60) + Fl(660, 440, 510, 440, vert, 9) + T(585, 405, 'real current', { c: vert, s: 38 }) + T(590, 495, '1.5 mA', { c: vert, s: 38 }) + T(400, 570, 'minus means: the other way', { s: 44 });
}
/** Circuit à deux piles : nœud en haut, trois branches. */
const deuxPiles = (y0 = 130, y1 = 500) => fil([130, y1], [130, y0], [670, y0], [670, y1], [130, y1]) + fil([400, y0], [400, y1]) + pile(130, 400) + pile(670, 400) + resH(265, y0, 110, 50) + resH(535, y0, 110, 50) + resV(400, 330, 120, 50) + Pt(400, y0, encre, 13);
{
  A['11-equations'] = deuxPiles(170, 520) + courant(140, 170, 195, 170) + courant(660, 170, 605, 170) + courant(400, 200, 400, 262) + T(165, 130, 'i₁', { c: bleu, s: 44 }) + T(635, 130, 'i₂', { c: bleu, s: 44 }) + T(422, 250, 'i₃', { ...S, c: bleu, s: 44 }) + T(265, 130, '1 kΩ', { c: ardoise, s: 36 }) + T(535, 130, '2 kΩ', { c: ardoise, s: 36 }) + T(440, 342, '2 kΩ', { ...S, c: ardoise, s: 36 }) + T(185, 412, '12 V', { ...S, c: rouge, s: 42 }) + T(615, 412, '4 V', { ...G, c: rouge, s: 42 }) + titre('three arrows, three unknowns') + T(400, 575, 'loop on the left, loop on the right', { c: gris, s: 32 });
}
{
  const barre = (x, v, c, f) => Bx(x, 470 - v * 5, 130, v * 5, f, c, 0);
  A['12-controle'] = titre('power given = power received') + Lg(60, 470, 740, 470, gris, 5) + barre(130, 54, rouge, peche) + T(195, 170, '54 mW', { c: rouge, s: 46 }) + T(195, 350, '60 − 6', { c: rouge, s: 38 }) + Bx(500, 470 - 125, 130, 125, pierre, ardoise, 0) + Bx(500, 470 - 147.5, 130, 22.5, '#cfd6e0', ardoise, 0) + Bx(500, 200, 130, 122.5, pierre, ardoise, 0) + T(565, 170, '54 mW', { c: ardoise, s: 46 }) + T(645, 420, '25', { ...S, c: ardoise, s: 36 }) + T(645, 346, '4.5', { ...S, c: ardoise, s: 36 }) + T(645, 272, '24.5', { ...S, c: ardoise, s: 36 }) + T(195, 520, 'two batteries', { s: 36 }) + T(565, 520, 'three resistors', { s: 36 }) + T(400, 580, 'not equal? look for a wrong sign', { s: 38 });
}
{
  const p = [150, 205, 260, 315, 370];
  A['13-condensateur'] = titre('charge gathers, voltage rises') + fil([40, 260], [255, 260]) + fil([425, 260], [470, 260]) + Bx(255, 125, 36, 270, menthe, vert, 4) + Bx(395, 125, 36, 270, menthe, vert, 4) + p.map((y) => plus(273, y, rouge, 10, 5) + moins(413, y, bleu, 10, 5)).join('') + fil([431, 260], [640, 260]) + courant(80, 260, 200, 260) + courant(490, 260, 610, 260) + T(140, 225, 'i', { c: bleu, s: 46 }) + T(550, 225, 'i', { c: bleu, s: 46 }) + T(343, 250, 'v', { c: rouge, s: 48 }) + T(343, 440, 'insulator between', { c: vert, s: 34 }) + T(640, 330, '1 mA into', { s: 34 }) + T(640, 372, '1,000 µF:', { s: 34 }) + T(640, 420, '+1 V per second', { c: rouge, s: 34 }) + T(400, 550, 'i = C · dv/dt', { s: 56 });
}
const vs = 'v<tspan font-size="28" dy="9">s</tspan><tspan dy="-9"> </tspan>';
const rc = (y0 = 170, y1 = 440) => fil([150, y1], [150, y0], [620, y0], [620, y1], [150, y1]) + pile(150, 305) + resH(385, y0, 140, 54) + condo(620, 305);
{
  A['14-equation-rc'] = titre('what is left pushes the current') + rc() + courant(200, 170, 290, 170) + T(245, 135, 'i', { c: bleu, s: 44 }) + T(385, 130, 'R', { c: ardoise, s: 44 }) + T(555, 317, 'C', { ...G, c: vert, s: 46 }) + T(675, 317, 'v', { ...S, c: rouge, s: 48 }) + T(205, 317, `source ${vs}`, { ...S, c: rouge, s: 36 }) + T(400, 385, `R · i = ${vs} − v`, { s: 40 }) + T(400, 545, `R · C · dv/dt = ${vs} − v`, { s: 52 });
}
{
  const c = (x, a, b, t, k, f) => Bx(x, 110, 340, 300, f, k) + T(x + 170, 180, a, { c: ardoise, s: 46 }) + T(x + 170, 250, b, { c: vert, s: 46 }) + T(x + 170, 360, t, { c: rouge, s: 60 });
  A['15-temps-de-charge'] = titre('time to reach 90% of the source') + c(40, '10 kΩ', '1,000 µF', '23.0 s', gris, '#fafbfd') + c(420, '20 kΩ', '2,000 µF', '? s', bleu, ciel) + T(400, 480, 'both start empty, source: 10 V', { s: 38 }) + T(400, 555, 'twice R, twice C', { c: bleu, s: 48 });
}
{
  const R = repere(0, 52, 0, 11, { x: 120, y: 100, l: 620, h: 390 });
  const f = (t) => tension(10, 1000, 10, t);
  A['16-constante-de-temps'] = titre('τ = R · C sets the pace') + Lg(...R.p(0, 10), ...R.p(52, 10), rouge, 5, tirets) + R.axes + courbe(R, 0, 52, f, vert, 9) + [[10, '63%'], [30, '95%']].map(([t, n]) => Lg(...R.p(t, f(t)), ...R.p(t, 0), clair, 5, '6 10') + Pt(...R.p(t, f(t)), encre, 14) + T(R.X(t) + 14, R.Y(f(t)) + 50, n, { ...S, s: 44 })).join('') + T(106, R.Y(10) + 12, '10 V', { ...G, c: rouge, s: 34 }) + T(106, R.Y(0) + 6, '0 V', { ...G, c: rouge, s: 34 }) + T(R.X(10), 538, 'τ = 10 s') + T(R.X(30), 538, '3τ = 30 s') + T(R.X(52), R.Y(4.3), 'R = 10 kΩ', { ...G, c: ardoise, s: 34 }) + T(R.X(52), R.Y(3), 'C = 1,000 µF', { ...G, c: vert, s: 34 });
}
{
  const poly = (pts, f) => `<path d="M${pts.map((q) => q.map(r).join(' ')).join('L')}Z" fill="${f}"/>`;
  const R = repere(0, 11, 0, 11.5, { x: 130, y: 100, l: 600, h: 390 });
  const axesQ = R.axes + T(R.X(10), 535, '0.01 C', { c: bleu }) + T(R.X(5), 535, 'charge', { c: bleu, s: 36 }) + T(118, R.Y(10) + 12, '10 V', { ...G, c: rouge });
  A['17-energie-stockee'] = titre('stored energy: the area under the line') + poly([R.p(0, 0), R.p(10, 10), R.p(10, 0)], menthe) + axesQ + Lg(...R.p(0, 0), ...R.p(10, 10), vert, 9) + Lg(...R.p(10, 10), ...R.p(10, 0), clair, 5, tirets) + Pt(...R.p(10, 10), encre, 13) + T(R.X(6.9), R.Y(2.6), '0.05 J', { c: vert, s: 56 }) + T(R.X(0.4), R.Y(8), 'each new charge', { ...S, s: 34 }) + T(R.X(0.4), R.Y(6.8), 'is harder to add', { ...S, s: 34 }) + T(400, 585, 'half of 10 V × 0.01 C', { s: 38 });
  A['18-moitie-perdue'] = titre('half is stored, half becomes heat') + poly([R.p(0, 0), R.p(10, 10), R.p(10, 0)], menthe) + poly([R.p(0, 0), R.p(0, 10), R.p(10, 10)], peche) + axesQ + Lg(...R.p(0, 10), ...R.p(10, 10), rouge, 7) + Lg(...R.p(0, 0), ...R.p(10, 10), vert, 9) + T(R.X(6.9), R.Y(2.2), 'stored: 0.05 J', { c: vert, s: 42 }) + T(R.X(3.3), R.Y(7.6), 'heat: 0.05 J', { c: rouge, s: 42 }) + T(400, 585, 'same split for 5, 10 or 20 kΩ', { s: 38 });
}
{
  const l = (y, a, b, pente) => fil([50, y], [360, y]) + bobine(205, y, 170) + (pente ? Lg(420, y + 40, 540, y - 50, bleu, 9) : Lg(420, y, 540, y, bleu, 9)) + T(480, y + 88, a, { c: bleu, s: 34 }) + T(680, y + 14, b, { c: rouge, s: 60 });
  A['19-bobine'] = titre('a coil resists change, not flow') + l(170, 'steady current', '0 V', false) + Lg(50, 300, 750, 300, clair, 4) + l(400, '+1 A every second', '1 V', true) + T(205, 465, 'L = 1 H', { c: violet, s: 42 }) + T(400, 565, 'v = L · di/dt', { s: 56 });
}
{
  A['20-circuit-rlc'] = titre('three voltages, total zero') + fil([140, 420], [140, 170], [660, 170], [660, 420], [140, 420]) + condo(140, 295) + bobine(300, 170, 150) + resH(520, 170, 130, 54) + courant(445, 170, 390, 170) + T(195, 285, 'C', { ...S, c: vert, s: 44 }) + T(195, 335, 'q / C', { ...S, c: vert, s: 38 }) + T(300, 120, 'L', { c: violet, s: 44 }) + T(300, 230, 'L · q″', { c: violet, s: 38 }) + T(520, 120, 'R', { c: ardoise, s: 44 }) + T(520, 240, 'R · q′', { c: ardoise, s: 38 }) + T(400, 345, 'no source', { c: gris, s: 36 }) + T(400, 540, 'L · q″ + R · q′ + q / C = 0', { s: 50 });
}
{
  const l = (y, t, f, c) => Bx(40, y, 720, 72, f, 'none', 12) + T(400, y + 49, t, { c, s: 38 });
  A['21-correspondance'] = titre('same equation, new names') + T(210, 118, 'mass on a spring', { s: 34 }) + T(590, 118, 'circuit', { s: 34 }) + l(135, 'position x  ↔  charge q', menthe, vert) + l(217, 'velocity x′  ↔  current i', ciel, bleu) + l(299, 'mass m  ↔  inductance L', lilas, violet) + l(381, 'friction c  ↔  resistance R', pierre, ardoise) + l(463, 'stiffness k  ↔  1 / C', menthe, vert) + T(400, 580, 'large C = soft spring', { s: 38 });
}
const b0 = Math.sqrt(99);
/** Départ 5, sans vitesse : masse 1 kg, 2 kg/s, 100 N/m, ou circuit 1 H, 2 Ω, 0,01 F. */
const amorti = (t) => 5 * Math.exp(-t) * (Math.cos(b0 * t) + Math.sin(b0 * t) / b0);
{
  const R = repere(0, 2.2, -5.2, 6, { x: 80, y: 100, l: 680, h: 390 });
  const t = (k) => (k * 2 * Math.PI) / b0;
  A['22-memes-nombres'] = titre('one curve: volts or centimetres') + Lg(...R.p(0, 0), ...R.p(2.2, 0), gris, 4) + Lg(80, 100, 80, 490, gris, 4) + courbe(R, 0, 2.2, amorti, vert, 9) + [0, 1, 2, 3].map((k) => Pt(...R.p(t(k), amorti(t(k))), encre, 12)).join('') + T(R.X(0) + 22, R.Y(5) + 2, '5', { ...S, s: 42 }) + T(R.X(t(1)), R.Y(2.66) - 22, '2.66', { s: 42 }) + T(R.X(t(2)), R.Y(1.41) - 22, '1.41', { s: 42 }) + T(R.X(t(3)), R.Y(0.75) - 22, '0.75', { s: 42 }) + T(R.X(0.55), R.Y(-4.6), '0.631 s from top to top', { ...S, s: 36 }) + T(400, 535, '1 kg, 2 kg/s, 100 N/m', { s: 36 }) + T(400, 583, '1 H, 2 Ω, 1/C = 100', { c: vert, s: 36 });
}
{
  const l = (y, t, f, c) => Bx(40, y, 720, 76, f, 'none', 12) + T(400, y + 52, t, { c, s: 37 });
  A['23-dictionnaire'] = titre('a dictionary: room to circuit') + l(100, 'temperature T  ↔  voltage v', peche, rouge) + l(188, 'heat flow Φ  ↔  current i', ciel, bleu) + l(276, 'energy that flows  ↔  charge q', '#fafbfd', encre) + l(364, 'thermal resistance  ↔  resistance R', pierre, ardoise) + l(452, 'heat capacity  ↔  capacitance C', menthe, vert) + T(400, 578, 'nothing left over for a coil', { c: violet, s: 38 });
}
{
  A['24-piece-circuit'] = titre('our room, drawn as a circuit') + fil([130, 470], [130, 190], [670, 190], [670, 470], [130, 470]) + fil([330, 190], [330, 470]) + `<circle cx="130" cy="330" r="40" fill="#fff" stroke="${bleu}" stroke-width="6"/>` + Fl(130, 358, 130, 304, bleu, 7) + condo(330, 330) + courant(350, 190, 425, 190) + resH(520, 190, 130, 54) + pile(670, 330) + Pt(330, 190, rouge, 16) +
    T(310, 148, 'room: v', { c: rouge, s: 40 }) + T(182, 324, 'heat', { ...S, c: bleu, s: 32 }) + T(182, 358, '1.5 mA', { ...S, c: bleu, s: 28 }) + T(385, 342, 'reserve C', { ...S, c: vert, s: 34 }) + T(520, 148, 'losses R', { c: ardoise, s: 36 }) + T(615, 290, 'outside', { ...G, c: rouge, s: 32 }) + T(720, 342, '5 V', { ...S, c: rouge, s: 34 }) + T(400, 520, '0 V', { c: gris, s: 34 }) + T(400, 580, 'in the capacitor = in − out', { s: 38 });
}
{
  const R = repere(0, 12.6, 0, 22, { x: 120, y: 100, l: 620, h: 370 });
  const f = (t) => (t <= 8 ? 5 + 15 * Math.exp(-t / 10) : 20 - (20 - f(8)) * Math.exp(-(t - 8) / 10));
  A['25-nuit'] = titre('12 hours of room, 12 seconds of circuit', 38) + R.axes + Lg(...R.p(8, f(8)), ...R.p(8, 0), clair, 5, tirets) + courbe(R, 0, 8, f, bleu) + courbe(R, 8, 12, f, rouge) + [0, 8, 12].map((t) => Pt(...R.p(t, f(t)), encre, 13)).join('') + T(R.X(0) + 26, R.Y(20) + 2, '20', { ...S, s: 44 }) + T(R.X(7.7), R.Y(11.74) + 56, '11.74', { ...G, s: 44 }) + T(R.X(12) + 8, R.Y(14.46) - 24, '14.46', { ...G, s: 44 }) + T(R.X(3.6), R.Y(3), 'heating off', { c: bleu, s: 36 }) + T(R.X(10.2), R.Y(3), 'back on', { c: rouge, s: 36 }) + T(R.X(0), 518, '0') + T(R.X(8), 518, '8') + T(R.X(12), 518, '12') + T(400, 572, 'read °C and hours, or V and seconds', { s: 36 });
}
{
  const R = repere(0, 42, -9, 21.5, { x: 100, y: 95, l: 650, h: 400 });
  const w = 0.24, z = 0.1, wb = w * Math.sqrt(1 - z * z);
  const elan = (t) => 5 + 15 * Math.exp(-z * w * t) * (Math.cos(wb * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wb * t));
  A['26-pas-de-bobine'] = titre('one reserve, no coil: never goes past') + Lg(...R.p(0, 5), ...R.p(42, 5), gris, 5) + courbe(R, 0, 42, elan, violet, 6, tirets) + courbe(R, 0, 42, (t) => 5 + 15 * Math.exp(-t / 10), rouge, 10) + T(R.X(26.7), R.Y(5) + 40, 'equilibrium', { c: ardoise, s: 32 }) + T(R.X(5.2), R.Y(15.6), 'room: slides to equilibrium', { ...S, c: rouge, s: 38 }) + T(R.X(11), R.Y(-9) + 4, 'with a coil: goes past', { ...S, c: violet, s: 38 }) + T(400, 565, 'heat flow has no momentum of its own', { s: 38 });
}
{
  const c = (x, k, f, a, l) => Bx(x, 100, 350, 390, f, k) + T(x + 175, 160, a, { c: k, s: 42 }) + l.map((t, i) => T(x + 175, 245 + i * 85, t, { s: 36 })).join('');
  A['27-limites'] = titre('what the analogy keeps') + c(35, vert, menthe, 'keeps', ['the equation', 'the curves', 'the method']) + c(415, rouge, peche, 'does not keep', ['the energy', 'the time scale', 'the real room']) + T(400, 560, 'same maths, different things', { s: 42 });
}
export default A;
