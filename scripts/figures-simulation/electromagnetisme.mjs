import { bleu, Bx, Ch, ciel, clair, encre, Fl, gris, Lg, lilas, menthe, peche, Pt, repere, rouge, suite, T, vert, violet } from './outils.mjs';
import { bosse, C, yee } from '../../src/lib/simulateurs/lecons/electromagnetisme.ts';

// Couleurs : champ électrique en rouge, champ magnétique en bleu, courant et charges en encre, force en violet, surfaces et boucles en vert.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const tirets = '14 12';
const titre = (t, s = 40) => T(400, 56, t, { s });
const pied = (t, y = 575, s = 34, c = gris) => T(400, y, t, { c, s });
const Cc = (x, y, k, c, e = 5, f = 'none', d = '') => `<circle cx="${x}" cy="${y}" r="${k}" fill="${f}" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
const El = (x, y, a, b, c, e = 5, f = 'none', d = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
const pointe = (x, y, a, c, k = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M14 0L-14 -15V15Z" fill="${c}"/>`;
/** Charge : disque et signe. */
const charge = (x, y, s = '+', k = 28) => Cc(x, y, k, encre, 5, '#fff') + Lg(x - k / 2, y, x + k / 2, y, encre, 6) + (s === '+' ? Lg(x, y - k / 2, x, y + k / 2, encre, 6) : '');
/** Courant ou champ qui sort de l’image, puis qui y entre. */
const sort = (x, y, c = encre, k = 20) => Cc(x, y, k, c, 5, '#fff') + Pt(x, y, c, k / 3);
const entre = (x, y, c = encre, k = 20) => Cc(x, y, k, c, 5, '#fff') + Lg(x - k * 0.6, y - k * 0.6, x + k * 0.6, y + k * 0.6, c, 5) + Lg(x - k * 0.6, y + k * 0.6, x + k * 0.6, y - k * 0.6, c, 5);
/** Flèche fine à petite pointe. */
const fin = (x1, y1, x2, y2, c, e = 6) => { const a = Math.atan2(y2 - y1, x2 - x1); return Lg(x1, y1, x2 - 12 * Math.cos(a), y2 - 12 * Math.sin(a), c, e) + pointe(x2 - 7 * Math.cos(a), y2 - 7 * Math.sin(a), (a * 180) / Math.PI, c, 0.62); };
const rad = (d) => (d * Math.PI) / 180;

{
  const f = [115, 270, 345, 480].map((y) => Fl(60, y, 740, y, '#e0a48f', 4)).join('');
  F['01-champ'] = titre('a field: so much force per coulomb') + f + charge(250, 200, '+') + Fl(284, 200, 440, 200, violet, 11) + charge(550, 410, '−') + Fl(516, 410, 360, 410, violet, 11) +
    T(208, 212, '+1 nC', { ...G, s: 36 }) + T(592, 422, '−1 nC', { ...S, s: 36 }) + T(455, 212, '0.9 µN', { ...S, c: violet, s: 38 }) + T(345, 422, '0.9 µN', { ...G, c: violet, s: 38 }) + T(735, 320, 'field E = 900 V/m', { ...G, c: rouge, s: 38 }) + pied('a negative charge is pushed the other way', 540);
}
{
  const etoile = (x, s) => suite(0, 315, 7, (a) => { const [u, v] = [Math.cos(rad(a)), Math.sin(rad(a))], l = (r0, L) => { const [p, q] = s > 0 ? [r0, r0 + L] : [r0 + L, r0]; return fin(x + p * u, 290 + p * v, x + q * u, 290 + q * v, rouge, L > 40 ? 8 : 5); }; return l(42, 80) + l(134, 36); }).join('');
  F['02-charge'] = titre('twice as far, four times weaker') + etoile(205, 1) + etoile(595, -1) + charge(205, 290, '+') + charge(595, 290, '−') + T(205, 98, 'away from +', { s: 36 }) + T(595, 98, 'towards −', { s: 36 }) +
    T(400, 510, '1 nC, at 10 cm: 899 V/m', { c: rouge, s: 38 }) + T(400, 560, 'at 20 cm: 225 V/m', { c: rouge, s: 38 });
}
{
  const [x, y, d, l] = [420, 330, 200, 130];
  F['03-somme'] = titre('add the arrows') + Lg(x - d, y, x, y, clair, 5) + Lg(x, y + d, x, y, clair, 5) + charge(x - d, y, '+') + charge(x, y + d - 20, '+') + Lg(x + l, y, x + l, y - l, gris, 4, tirets) + Lg(x, y - l, x + l, y - l, gris, 4, tirets) + Fl(x, y, x + l, y, rouge, 7) + Fl(x, y, x, y - l, rouge, 7) + Fl(x, y, x + l, y - l, encre, 11) + Pt(x, y, encre, 12) +
    T(x + l + 18, y + 12, '899 V/m', { ...S, c: rouge, s: 36 }) + T(x - 18, y - l + 20, '899 V/m', { ...G, c: rouge, s: 36 }) + T(x + l + 18, y - l + 6, '1,271 V/m', { ...S, s: 42 }) + T(x - 22, y + 50, 'P', { ...G, s: 40 }) + T(x - d, y - 46, '+1 nC', { s: 34 }) + T(x + 46, y + d - 8, '+1 nC', { ...S, s: 34 }) + T(140, 480, 'each 10 cm', { s: 34, c: gris }) + T(140, 522, 'from P', { s: 34, c: gris });
}
{
  F['04-essai'] = titre('two opposite charges: which way at P?') + Lg(220, 420, 400, 180, gris, 4, tirets) + Lg(580, 420, 400, 180, gris, 4, tirets) + Lg(220, 420, 580, 420, clair, 5) + charge(220, 420, '+', 34) + charge(580, 420, '−', 34) + Pt(400, 180, encre, 14) + T(400, 150, 'P', { s: 44 }) + T(475, 200, '?', { s: 90, c: rouge }) + T(280, 280, '5 cm', { ...G, s: 36 }) + T(520, 280, '5 cm', { ...S, s: 36 }) + T(400, 470, '6 cm', { s: 36 }) + T(220, 505, '+1 nC', { s: 38 }) + T(580, 505, '−1 nC', { s: 38 });
}
{
  const [x, y] = [270, 310], a = (k, L) => suite(22, 337, 7, (d) => fin(x + k * Math.cos(rad(d)), y + k * Math.sin(rad(d)), x + (k + L) * Math.cos(rad(d)), y + (k + L) * Math.sin(rad(d)), rouge, 6)).join('');
  F['05-sphere'] = titre('through any sphere, the same flux') + Cc(x, y, 90, vert, 6, menthe) + Cc(x, y, 180, vert, 6) + a(90, 72) + a(180, 34) + charge(x, y, '+') + T(505, 170, 'sphere 1: 10 cm', { ...S, c: vert, s: 34 }) + T(505, 215, '113 V·m', { ...S, s: 40 }) + T(505, 300, 'sphere 2: 20 cm', { ...S, c: vert, s: 34 }) + T(505, 345, '113 V·m', { ...S, s: 40 }) + T(505, 430, 'area × 4', { ...S, c: vert, s: 36 }) + T(505, 475, 'field ÷ 4', { ...S, c: rouge, s: 36 }) + pied('charge at the centre: +1 nC', 565);
}
{
  const p = (x) => `<path transform="translate(${x} 290)" d="M-110 -60C-90 -150 20 -130 60 -110C130 -80 140 30 100 90C60 140 -40 130 -90 100C-140 70 -130 0 -110 -60Z" fill="${menthe}" stroke="${vert}" stroke-width="6"/>`;
  F['06-gauss'] = titre('only the charge inside counts') + p(200) + p(560) + charge(170, 320, '+') + [[215, 285, 330, 200], [140, 285, 70, 170], [200, 355, 290, 450], [130, 345, 45, 420]].map((v) => Fl(...v, rouge, 6)).join('') + charge(745, 290, '+') + [[712, 270, 420, 190], [712, 290, 410, 295], [712, 310, 440, 420]].map((v) => Fl(...v, rouge, 6)).join('') +
    T(200, 515, '113 V·m', { s: 42 }) + T(560, 515, 'total 0', { s: 42 }) + T(200, 115, 'charge inside', { c: vert, s: 36 }) + T(585, 115, 'charge outside', { c: vert, s: 36 }) + pied('what enters comes out again', 570);
}
{
  const x = 270;
  const tour = (a, b, y) => Ch(suite(Math.PI, 0, 60, (u) => [x + a * Math.cos(u), y - b * Math.sin(u)]), bleu, 5, '4 13') + Ch(suite(Math.PI, 2 * Math.PI, 60, (u) => [x + a * Math.cos(u), y - b * Math.sin(u)]), bleu, 8) + pointe(x + a / 2, y + b * 0.866, (-Math.atan((b * 0.5) / (a * 0.866)) * 180) / Math.PI, bleu, 1.2);
  F['07-fil'] = titre('thumb: current. fingers: field') + Lg(x, 290, x, 110, encre, 12) + tour(80, 26, 300) + tour(180, 58, 300) + Lg(x, 500, x, 300, encre, 12) + Fl(x, 200, x, 105, encre, 12) + T(x + 34, 140, 'current 10 A', { ...S, s: 38 }) + T(480, 270, 'field B', { ...S, c: bleu, s: 44 }) + T(480, 330, 'at 10 cm: 20 µT', { ...S, c: bleu, s: 36 }) + T(480, 380, 'at 20 cm: 10 µT', { ...S, c: bleu, s: 36 }) + pied('right hand around the wire', 560, 36);
}
{
  const [x, y] = [330, 330];
  F['08-force'] = titre('force: at right angles to v and B') + `<path d="M${x} ${y}H${x + 200}V${y - 190}H${x}Z" fill="${ciel}"/>` + Fl(x, y, x + 240, y, encre, 10) + Fl(x, y, x, y - 230, bleu, 10) + Fl(x, y, x - 150, y + 130, violet, 12) + charge(x, y, '+', 24) + Ch(suite(0, 70, 30, (a) => [x + 100 * Math.cos(rad(a)), y - 100 * Math.sin(rad(a))]), gris, 5) + pointe(x + 26, y - 98, 190, gris, 0.9) +
    T(x + 255, y + 14, 'v', { ...S, s: 50 }) + T(x - 24, y - 200, 'B', { ...G, c: bleu, s: 50 }) + T(x - 165, y + 150, 'F', { ...G, c: violet, s: 50 }) + T(780, 440, 'fingers along v,', { ...G, s: 36 }) + T(780, 484, 'bend them towards B:', { ...G, s: 36 }) + T(780, 528, 'the thumb shows F', { ...G, c: violet, s: 36 }) + T(250, 575, 'F comes out towards you', { s: 32, c: gris });
}
{
  const [x, y] = [250, 290], tour = (k) => Cc(x, y, k, vert, 7) + pointe(x, y - k, 180, vert, 1.2) + pointe(x, y + k, 0, vert, 1.2);
  F['09-ampere'] = titre('around the wire, the same total') + tour(85) + tour(170) + sort(x, y, encre, 26) + Cc(600, 200, 62, vert, 7) + pointe(600, 138, 180, vert, 1.2) + T(600, 310, 'wire outside: 0', { s: 38 }) + T(620, 390, '10 cm: 12.6 µT·m', { s: 36 }) + T(620, 440, '20 cm: 12.6 µT·m', { s: 36 }) + T(x, 510, 'current towards you, 10 A', { s: 34 }) + pied('twice as long, half the field', 568, 36);
}
{
  const aim = (x, y, l) => Bx(x, y, l / 2, 70, ciel, encre, 0) + Bx(x + l / 2, y, l / 2, 70, peche, encre, 0) + T(x + l / 4, y + 47, 'S', { s: 38 }) + T(x + (3 * l) / 4, y + 47, 'N', { s: 38 });
  F['10-aimant'] = titre('cut a magnet: two magnets') + aim(270, 95, 260) + Fl(400, 178, 400, 226, gris, 7) + aim(170, 240, 200) + aim(430, 240, 200) + El(400, 440, 90, 62, vert, 6, menthe) + [410, 440, 470].map((y) => Fl(200, y, 600, y, bleu, 6)).join('') + T(620, 452, 'comes out', { ...S, c: bleu, s: 32 }) + T(185, 452, 'goes in', { ...G, c: bleu, s: 32 }) + pied('flux of B through a closed surface: 0', 565, 36, encre);
}
{
  const p = (y, f, c) => { const R = repere(0, 0.2, 0, 1, { x: 330, y, l: 400, h: 130 }); return R.axes + Ch(f.map(([a, b]) => R.p(a, b)), c, 8); };
  F['11-faraday'] = titre('a changing flux gives a voltage') + p(125, [[0, 0], [0.05, 0], [0.15, 1], [0.2, 1]], bleu) + p(350, [[0, 0], [0.05, 0], [0.05, 0.8], [0.15, 0.8], [0.15, 0], [0.2, 0]], rouge) + T(345, 115, 'field, 0 to 0.2 T', { ...S, c: bleu, s: 34 }) + T(345, 338, 'voltage, without sign', { ...S, c: rouge, s: 34 }) + T(530, 440, '1 V', { c: rouge, s: 46 }) + Lg(430, 500, 630, 500, gris, 3) + T(530, 540, '0.1 s', { s: 38 }) +
    [0, 26, 52].map((d) => El(150, 300 + d, 95, 34, encre, 7)).join('') + [100, 150, 200].map((x) => Fl(x, 420, x, 190, bleu, 7)).join('') + T(150, 480, '50 turns', { s: 38 }) + T(150, 525, '100 cm² each', { s: 34 });
}
{
  const l = (y, s, t, c1) => { const a = s > 0; return Bx(60, y - 38, 85, 76, ciel, encre, 0) + Bx(145, y - 38, 85, 76, peche, encre, 0) + T(102, y + 14, 'S', { s: 38 }) + T(187, y + 14, 'N', { s: 38 }) + (a ? Fl(80, y - 62, 220, y - 62, gris, 8) : Fl(220, y - 62, 80, y - 62, gris, 8)) + El(430, y, 32, 78, encre, 8) + (a ? Fl(420, y, 300, y, vert, 10) : Fl(440, y, 535, y, vert, 10)) + T(785, y - 18, t, { ...G, s: 34 }) + T(785, y + 34, c1, { ...G, c: vert, s: 34 }); };
  F['12-lenz'] = titre('the loop fights the change') + l(205, 1, 'magnet comes', 'loop repels') + l(400, -1, 'magnet leaves', 'loop attracts') + pied('green: field made by the loop’s own current', 545, 34, vert);
}
{
  const tours = suite(0, 9, 9, (i) => El(170 + i * 50, 260, 26, 90, encre, 7)).join('');
  F['13-bobine'] = titre('a coil sits in its own field') + tours + Fl(90, 260, 740, 260, bleu, 9) + T(400, 145, 'its own flux grows with the current', { c: bleu, s: 34 }) + T(400, 420, '1,000 turns, 10 cm long, 10 cm²: 12.6 mH', { s: 34 }) + T(400, 480, '1 A more in 1 ms: 12.6 V', { c: rouge, s: 42 }) + pied('steady current: 0 V', 550, 38);
}
const plaques = (x1, x2, y, h) => Lg(x1, y - h, x1, y + h, encre, 12) + Lg(x2, y - h, x2, y + h, encre, 12);
{
  const y = 300;
  F['14-condensateur'] = titre('one loop, two surfaces, two answers?') + `<path d="M210 ${y - 105}C330 ${y - 175} 520 ${y - 175} 520 ${y}C520 ${y + 175} 330 ${y + 175} 210 ${y + 105}" fill="${lilas}" stroke="${violet}" stroke-width="6" stroke-dasharray="${tirets}"/>` + El(210, y, 34, 105, vert, 9, menthe) + Lg(40, y, 176, y, encre, 9) + Fl(210, y, 330, y, encre, 9) + Lg(330, y, 430, y, encre, 9) + Lg(610, y, 760, y, encre, 9) + plaques(430, 610, y, 95) + Pt(210, y, encre, 11) +
    T(90, y - 26, 'i', { s: 46 }) + T(140, 490, 'flat disc:', { c: vert, s: 36 }) + T(140, 534, 'current i', { c: vert, s: 36 }) + T(470, 510, 'bag, between', { c: violet, s: 36 }) + T(470, 554, 'the plates: none', { c: violet, s: 36 }) + T(130, 190, 'loop', { c: vert, s: 38 });
}
{
  const c = (x, L, t) => plaques(x, x + 200, 250, 110) + Lg(x - 70, 250, x, 250, encre, 8) + Lg(x + 200, 250, x + 270, 250, encre, 8) + [170, 210, 250, 290, 330].map((y) => Fl(x + 100 - L / 2, y, x + 100 + L / 2, y, rouge, 6)).join('') + T(x + 100, 415, t, { s: 38 });
  F['15-terme'] = titre('no current here, but a field that grows') + c(110, 60, 'now') + c(490, 160, 'later') + T(400, 128, 'E', { c: rouge, s: 46 }) + T(400, 490, 'ε₀ × (growth of the flux of E, per second)', { c: rouge, s: 34 }) + T(400, 548, '= i = 1 mA, exactly what the wire brings', { s: 34 });
}
const bandeau = (a, b, c) => T(400, 505, a, { s: 40, c }) + T(400, 562, b, { s: 40 });
{
  const [x, y] = [400, 275];
  F['16-flux-e'] = titre('charges are where E starts and ends') + Cc(x, y, 125, vert, 7, menthe) + suite(0, 315, 7, (a) => Fl(x + 45 * Math.cos(rad(a + 22)), y + 45 * Math.sin(rad(a + 22)), x + 185 * Math.cos(rad(a + 22)), y + 185 * Math.sin(rad(a + 22)), rouge, 7)).join('') + charge(x, y, '+', 32) + T(140, 285, 'charge Q', { s: 38 }) + T(660, 285, 'surface', { c: vert, s: 38 }) + bandeau('flux of E = Q / ε₀', 'at a point: div E = ρ / ε₀', rouge);
}
{
  const [x, y] = [400, 270], l = [[-125, -50], [-75, -30], [-25, -10], [25, 10], [75, 30], [125, 50]];
  F['17-flux-b'] = titre('B never starts, never ends') + Cc(x, y, 125, vert, 7, menthe) + l.map(([d, e]) => Ch(suite(-1, 1, 60, (u) => [x + 300 * u, y + d * (0.55 + 0.45 * u * u)]), bleu, 7) + pointe(x + 300, y + d, Math.sign(e) * Math.min(20, Math.abs(e) / 2.6), bleu, 1.1)).join('') + T(60, 112, 'goes in', { ...S, c: bleu, s: 36 }) + T(740, 105, 'comes out', { ...G, c: bleu, s: 36 }) + bandeau('flux of B = 0', 'at a point: div B = 0', bleu);
}
const boucle = (c1, c2, s, milieu) => { const [x, y] = [400, 280]; return El(x, y, 210, 75, c2, 8) + (s > 0 ? pointe(x + 20, y + 75, 0, c2, 1.5) + pointe(x - 20, y - 75, 180, c2, 1.1) : pointe(x - 20, y + 75, 180, c2, 1.5) + pointe(x + 48, y - 73, 3, c2, 1.1)) + milieu.map((u) => Fl(x + u, y + 30, x + u, y - 150, c1, 9)).join(''); };
F['18-tour-e'] = titre('B grows: E runs around it') + boucle(bleu, rouge, -1, [-90, 0, 90]) + T(400, 115, 'B, growing', { c: bleu, s: 38 }) + T(690, 290, 'E', { c: rouge, s: 50 }) + T(150, 420, 'seen from above: clockwise', { ...S, c: gris, s: 34 }) + bandeau('circulation of E = −d(flux of B)/dt', 'at a point: curl E = −∂B/∂t', rouge);
F['19-tour-b'] = titre('current, or E growing: B runs around') + boucle(rouge, bleu, 1, [90]) + Fl(310, 330, 310, 130, encre, 12) + T(310, 115, 'current i', { s: 38 }) + T(530, 115, 'E, growing', { c: rouge, s: 38 }) + T(690, 290, 'B', { c: bleu, s: 50 }) + T(130, 420, 'seen from above: anticlockwise', { ...S, c: gris, s: 34 }) + bandeau('circulation = μ₀ (i + ε₀ d(flux of E)/dt)', 'curl B = μ₀ J + μ₀ ε₀ ∂E/∂t', bleu);
{
  const l = (y, g, d, c1, c2, f1, f2, eq) => Bx(25, y, 320, 100, f1, c1) + Bx(455, y, 320, 100, f2, c2) + Fl(400, y + 50, 353, y + 50, encre, 8) + Fl(400, y + 50, 447, y + 50, encre, 8) + T(185, y + 62, `${g} in time`, { c: c1, s: 33 }) + T(615, y + 62, `${d} around it`, { c: c2, s: 33 }) + T(400, y + 165, eq, { s: 42 });
  F['20-vide'] = titre('no charge, no current: still alive') + l(105, 'E changes', 'B curls', rouge, bleu, peche, ciel, 'curl B = μ₀ ε₀ ∂E/∂t') + l(350, 'B changes', 'E curls', bleu, rouge, ciel, peche, 'curl E = −∂B/∂t');
}
{
  const [x1, x2, y1, y2] = [300, 440, 170, 400];
  F['21-tranche'] = titre('a thin loop in the vacuum') + Fl(60, 460, 740, 460, gris, 5) + `<path d="M${x1} ${y1}H${x2}V${y2}H${x1}Z" fill="${menthe}" stroke="${vert}" stroke-width="7"/>` + Fl(x1 - 34, y2, x1 - 34, y2 - 110, rouge, 9) + Fl(x2 + 34, y2, x2 + 34, y2 - 200, rouge, 9) + sort(370, 285, bleu, 26) + T(x1 - 60, 330, 'E', { ...G, c: rouge, s: 46 }) + T(x2 + 64, 330, 'E, stronger', { ...S, c: rouge, s: 40 }) + T(370, 360, 'B', { c: bleu, s: 42 }) + T(370, 510, 'Δx', { s: 40 }) + T(745, 440, 'x', { s: 40, c: gris }) + T(400, 568, 'where E changes along x, B changes in time', { s: 34 });
}
{
  F['22-celerite'] = titre('two constants give one speed') + Bx(50, 110, 335, 130, peche, rouge) + Bx(415, 110, 335, 130, ciel, bleu) + T(217, 162, 'ε₀', { c: rouge, s: 44 }) + T(217, 215, '8.854 × 10⁻¹² F/m', { s: 34 }) + T(582, 162, 'μ₀', { c: bleu, s: 44 }) + T(582, 215, '1.2566 × 10⁻⁶ H/m', { s: 34 }) + Fl(217, 250, 330, 320, encre, 7) + Fl(582, 250, 470, 320, encre, 7) + T(400, 375, 'c = 1 / √(ε₀ μ₀)', { s: 52 }) + T(400, 460, '299,792,458 m/s', { c: vert, s: 58 }) + pied('the speed of light', 540, 40);
}
{
  const X = (i) => 130 + i * 90, l = (y, d, n, c, f) => suite(0, n - 1, n - 1, (i) => f(X(i + d), y, c)).join('');
  const rond = (x, y, c) => Pt(x, y, c, 15), carre = (x, y, c) => Bx(x - 14, y - 14, 28, 28, c, 'none', 3);
  F['23-yee'] = titre('E and B take turns') + l(470, 0, 6, rouge, rond) + l(330, 0.5, 5, bleu, carre) + l(190, 0, 6, rouge, rond) + Fl(X(1), 450, X(1.5) - 8, 352, encre, 5) + Fl(X(2), 450, X(1.5) + 8, 352, encre, 5) + Fl(X(3.5), 310, X(4) - 8, 212, encre, 5) + Fl(X(4.5), 310, X(4) + 8, 212, encre, 5) +
    T(620, 482, 'E, now', { ...S, c: rouge, s: 36 }) + T(620, 326, 'B, half', { ...S, c: bleu, s: 36 }) + T(620, 366, 'a step later', { ...S, c: bleu, s: 30 }) + T(620, 202, 'E, next', { ...S, c: rouge, s: 36 }) + Fl(60, 490, 60, 170, gris, 5) + T(60, 145, 'time', { c: gris, s: 34 }) + T(355, 545, 'place x', { c: gris, s: 36 }) + Fl(430, 533, 560, 533, gris, 5);
}
const film = (Co, w, pas) => { const dt = (Co * 0.01) / C, o = bosse(1001, 0.01, dt, 2, w); yee(o.E, o.B, 0.01, dt, pas); return o; };
{
  const p = (y, Co, pas, t, c) => { const R = repere(7.4, 8.3, -0.4, 1, { x: 60, y, l: 680, h: 170 }), { E } = film(Co, 0.03, pas); return Lg(60, R.Y(0), 740, R.Y(0), gris, 3) + Lg(R.X(7.996), y - 14, R.X(7.996), y + 180, vert, 4, tirets) + Ch(suite(740, 830, 90, (i) => R.p(i * 0.01, E[Math.round(i)])), c, 6) + T(80, y + 20, t, { ...S, c, s: 40 }); };
  F['24-dispersion'] = titre('same pulse, 6 m further on') + p(115, 1, 600, 'Co = 1: exact', rouge) + p(330, 0.5, 1199, 'Co = 0.5: late, wavy', violet) + pied('dashed: where the top should be', 555, 36, vert);
}
{
  const p = (y, pas, t, s) => { const R = repere(5, 10, -1.1, 2.1, { x: 60, y, l: 620, h: 135 }), { E, B } = film(1, 0.25, pas); return Lg(60, R.Y(0), 680, R.Y(0), gris, 3) + Bx(680, y - 6, 60, 146, clair, gris, 0) + Ch(suite(500, 999, 499, (i) => R.p((Math.round(i) + 0.5) * 0.01, C * B[Math.round(i)])), '#7da7e8', 13) + Ch(suite(500, 1000, 500, (i) => R.p(i * 0.01, E[Math.round(i)])), rouge, 6) + T(75, y + 24, t, { ...S, s: 34 }) + (s ? (s > 0 ? Fl(500, y + 18, 600, y + 18, gris, 6) : Fl(600, y + 18, 500, y + 18, gris, 6)) : ''); };
  F['25-metal'] = titre('metal sends E back upside down') + p(95, 500, 'before', 1) + p(250, 800, 'at the wall: E = 0', 0) + p(405, 1120, 'after', -1) + T(200, 585, 'red: E', { c: rouge, s: 36 }) + T(430, 585, 'blue: c × B', { c: bleu, s: 36 }) + T(710, 585, 'metal', { c: gris, s: 34 });
}
{
  const dt = 0.01 / C, K = (t) => [1, 0, 1, 1].reduce((s, m, k) => s + m * Math.exp(-((t * 1e9 - 3 * k - 3) ** 2)), 0);
  const E = new Array(1001).fill(0), B = new Array(1000).fill(0), vu = [];
  for (let n = 0; n < 720; n++) { vu.push([n * dt * 1e9, -E[800] / 188.365]); yee(E, B, 0.01, dt, 1, () => K((n + 0.5) * dt), 500); }
  const R1 = repere(0, 24, 0, 1, { x: 60, y: 150, l: 680, h: 110 }), R2 = repere(0, 24, 0, 1, { x: 60, y: 370, l: 680, h: 110 });
  F['26-antenne'] = titre('the message, 10 ns later') + Lg(60, 260, 740, 260, gris, 4) + Lg(60, 480, 740, 480, gris, 4) + Ch(suite(0, 24, 300, (t) => R1.p(t, K(t * 1e-9))), encre, 7) + Ch(vu.map(([t, v]) => R2.p(t, v)), rouge, 7) + T(740, 130, 'current in the sheet', { ...G, s: 36 }) + T(70, 345, 'field 3 m away (sign flipped)', { ...S, c: rouge, s: 36 }) + [1, 0, 1, 1].map((m, k) => T(R1.X(3 + 3 * k), 300, m, { s: 38 })).join('') + Fl(R1.X(3), 530, R1.X(13), 530, vert, 5) + Lg(R1.X(3), 512, R1.X(3), 548, vert, 5) + T(R1.X(13.6), 542, '10 ns, for 3 m', { ...S, c: vert, s: 34 });
}
{
  const R = repere(0, 1, -2, 0, { x: 170, y: 110, l: 520, h: 330 });
  F['27-distance'] = titre('ten times further away') + R.axes + [-1, -2].map((v) => Lg(R.X(0), R.Y(v), R.X(1), R.Y(v), clair, 4)).join('') + Lg(...R.p(0, 0), ...R.p(1, -1), rouge, 8) + Lg(...R.p(0, 0), ...R.p(1, -2), violet, 8, tirets) + T(R.X(1) - 5, R.Y(-1) - 110, 'wave: ÷ 10', { ...G, c: rouge, s: 42 }) + T(R.X(0) + 25, R.Y(-1) + 100, 'still charge: ÷ 100', { ...S, c: violet, s: 34 }) + T(155, R.Y(0) + 12, '1', { ...G, s: 34 }) + T(155, R.Y(-1) + 12, '0.1', { ...G, s: 34 }) + T(155, R.Y(-2) + 12, '0.01', { ...G, s: 34 }) + T(170, 490, 'r', { s: 38 }) + T(690, 490, '10 r', { s: 38 }) + pied('both set to 1 at distance r (log scales)', 560, 32);
}
{
  const R = repere(190, 610, -1, 1, { x: 190, y: 210, l: 420, h: 130 });
  F['28-reponse'] = titre('from antenna to antenna') + Lg(110, 180, 110, 268, encre, 13) + Lg(110, 282, 110, 370, encre, 13) + Lg(690, 180, 690, 268, encre, 13) + Lg(690, 282, 690, 370, encre, 13) + Fl(70, 275, 70, 185, encre, 6) + Fl(70, 275, 70, 365, encre, 6) + Lg(170, 275, 630, 275, clair, 4) + Ch(suite(190, 610, 200, (x) => R.p(x, Math.sin((x - 190) / 22.3))), rouge, 7) + Fl(300, 385, 500, 385, vert, 8) + T(400, 430, 'speed c', { c: vert, s: 38 }) + T(150, 130, 'current changes', { s: 34 }) + T(660, 130, 'charges pushed', { s: 34 }) + T(400, 180, 'E, and B with it', { c: rouge, s: 36 }) + T(400, 505, '300 km of vacuum: 1 ms', { s: 44 }) + pied('not to scale; the wave weakens on the way', 560, 30);
}
export default F;
