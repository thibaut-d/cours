import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';

// Couleurs de la leçon : énergie en rouge, durée en vert, longueur en bleu, masse en violet.
const A = {};
const P = 600, M = 1440, C = 1000, DT = 10; // W, kg, J/(kg K), K
const exact = (M * C * DT) / P; // 24 000 s
const cercle = (x, y, k, f, b = 'none', e = 4) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;
const coche = (x, y, c = vert) => Ch([[x - 14, y], [x - 4, y + 12], [x + 16, y - 14]], c, 7);
const croix = (x, y, c = rouge) => Lg(x - 13, y - 13, x + 13, y + 13, c, 7) + Lg(x - 13, y + 13, x + 13, y - 13, c, 7);
/** Axe logarithmique horizontal : passe d’une valeur à un pixel. */
const axeLog = (v0, v1, x0, x1) => (v) => x0 + (Math.log(v / v0) / Math.log(v1 / v0)) * (x1 - x0);
/** Bord blanc autour d’un texte posé sur une grille. */
const halo = (t) => `<g stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${t}</g>`;
const G = (t, s) => `<tspan font-size="${s}">${t}</tspan>`;

{
  // 1. Un nombre et une unité
  let X = axeLog(1, 1e8, 60, 740);
  const barre = (y, v, g, d, fin) => halo(T(60, y, g, { a: 'start', c: rouge, s: 40 })) + Bx(60, y + 18, X(v) - 60, 46, menthe, vert, 6) + (fin ? T(X(v) - 16, y + 53, d, { a: 'end', c: vert, s: 38 }) : halo(T(X(v) + 16, y + 53, d, { a: 'start', c: vert, s: 38 })));
  A['01-quatre-mille'] = T(400, 58, 'the same 4000, at 600 W', { s: 42 }) + suite(0, 8, 8, (e) => Lg(X(10 ** e), 100, X(10 ** e), 520, clair, 3)).join('') +
    barre(150, 4000 / P, '4000 J', '7 seconds') + barre(290, (4000 * 3600) / P, '4000 Wh', '6 h 40 min') + barre(430, (4000 * 3.6e6) / P, '4000 kWh', '278 days', true) +
    T(400, 570, 'time: each grey line is × 10', { c: gris, s: 32 });

  const large = 680, wh = large / 14.4;
  A['02-grandeur'] = T(400, 78, `energy = ${G('4000', 60)} × 1 Wh`, { s: 46, c: rouge }) + T(60, 180, '4 × 1 kWh', { a: 'start', s: 38 }) +
    [0, 1, 2, 3].map((i) => Bx(60 + (i * large) / 4, 200, large / 4, 90, peche, rouge, 4)).join('') + T(60, 370, '14.4 × 1 MJ', { a: 'start', s: 38 }) +
    Array.from({ length: 15 }, (_, i) => Bx(60 + i * wh, 390, Math.min(wh, large - i * wh), 90, peche, rouge, 2)).join('') + T(400, 555, 'other unit, other number, same energy', { s: 38 });

  A['03-convertir'] = boite(230, 40, 340, 100, '4 kWh', rouge, peche, 52) + Fl(400, 146, 400, 196) + boite(90, 204, 620, 100, '4 × 1000 J/s × 3600 s', rouge, '#fff', 48) +
    Fl(400, 310, 400, 360) + boite(150, 368, 500, 100, '14 400 000 J', rouge, peche, 52) + T(430, 186, 'replace the unit', { a: 'start', s: 30, c: gris }) + T(400, 545, 'h becomes 3600 s, seconds cancel', { s: 38, c: vert });

  const pas = [['µ', '10⁻⁶'], ['m', '10⁻³'], ['no prefix', '1'], ['k', '10³'], ['M', '10⁶'], ['G', '10⁹']];
  A['04-prefixes'] = pas.map(([p, v], i) => {
    const y = 425 - i * 62;
    return Bx(40 + i * 120, y, 120, 487 - y, i === 2 ? '#f1f5fb' : ciel, bleu, 2) + (i === 2 ? T(100 + i * 120, y - 16, '1', { s: 44 }) : T(100 + i * 120, y - 16, `${G(p, 40)} ${G(v, 28)}`, { c: bleu }));
  }).join('') + T(40, 60, 'each step: × 1000', { a: 'start', s: 42 }) + T(400, 555, '1 440 000 J/K = 1.44 MJ/K', { s: 44, c: rouge });

  const Y = (km) => 480 - km * 1.45;
  A['05-mars'] = `<path d="M0 520Q400 440 800 520V600H0Z" fill="${peche}"/>` + Lg(250, Y(226), 770, Y(226), vert, 7) + Lg(250, Y(80), 770, Y(80), gris, 4, '14 10') + Lg(250, Y(57), 770, Y(57), rouge, 7) +
    T(510, Y(226) - 18, 'planned: 226 km', { c: vert, s: 38 }) + T(510, Y(80) - 16, 'too low under 80 km', { c: gris, s: 34 }) + T(510, Y(57) + 44, 'estimated: 57 km', { c: rouge, s: 38 }) +
    Fl(150, Y(218), 150, Y(64), rouge, 9) + T(400, 570, 'Mars', { s: 40, c: rouge }) + T(510, 235, 'written in lbf·s', { s: 36 }) + T(510, 281, 'read as N·s: factor 4.45', { s: 36 });
}
{
  // 2. Les unités du système international
  const u = [['s', 'time', vert], ['m', 'length', bleu], ['kg', 'mass', violet], ['A', 'current', encre], ['K', 'temperature', rouge], ['mol', 'amount', encre], ['cd', 'light', encre]];
  const dessin = [
    (x, y) => cercle(x, y, 28, '#fff', vert, 5) + Lg(x, y, x, y - 18, vert, 5) + Lg(x, y, x + 12, y + 6, vert, 5),
    (x, y) => Bx(x - 34, y - 14, 68, 28, ciel, bleu, 4) + [-17, 0, 17].map((d) => Lg(x + d, y - 12, x + d, y, bleu, 4)).join(''),
    (x, y) => `<path d="M${x - 30} ${y + 28}L${x - 18} ${y - 12}H${x + 18}L${x + 30} ${y + 28}Z" fill="${lilas}" stroke="${violet}" stroke-width="5"/>` + cercle(x, y - 20, 9, '#fff', violet, 5),
    (x, y) => `<path d="M${x + 6} ${y - 32}L${x - 18} ${y + 6}H${x}L${x - 6} ${y + 32}L${x + 18} ${y - 8}H${x}Z" fill="${encre}"/>`,
    (x, y) => Lg(x, y - 26, x, y + 12, rouge, 14) + Lg(x, y - 22, x, y + 6, '#fff', 5) + cercle(x, y + 20, 14, rouge),
    (x, y) => [[-18, -14], [6, -20], [20, 2], [-6, 4], [-22, 16], [8, 22]].map(([a, b]) => cercle(x + a, y + b, 8, encre)).join(''),
    (x, y) => cercle(x, y, 13, encre) + suite(0, 7, 7, (k) => Lg(x + 20 * Math.cos((k * Math.PI) / 4), y + 20 * Math.sin((k * Math.PI) / 4), x + 31 * Math.cos((k * Math.PI) / 4), y + 31 * Math.sin((k * Math.PI) / 4), encre, 5)).join(''),
  ];
  A['06-sept-unites'] = T(400, 58, 'seven base units', { s: 44 }) + u.map(([s, n, c], i) => {
    const col = i < 4 ? 0 : 1, lig = i % 4, x = 40 + col * 370, y = 95 + lig * 120 + (col ? 60 : 0);
    return Bx(x, y, 350, 104, '#f8fafd', clair) + dessin[i](x + 55, y + 52) + T(x + 110, y + 68, `${G(s, 48)}  ${G(n, 30)}`, { a: 'start', c });
  }).join('');

  A['07-constantes'] = T(205, 60, 'until 2019', { c: gris, s: 40 }) + T(595, 60, 'since 2019', { c: vert, s: 40 }) + Bx(30, 85, 350, 330, '#f1f5fb', clair) + Bx(420, 85, 350, 330, menthe, vert) +
    `<path d="M145 180V300A60 18 0 0 0 265 300V180" fill="#c3ccd8" stroke="${gris}" stroke-width="5"/><ellipse cx="205" cy="180" rx="60" ry="18" fill="#e6ebf1" stroke="${gris}" stroke-width="5"/>` +
    T(205, 375, 'a metal cylinder', { c: gris, s: 36 }) + T(595, 255, 'h', { c: vert, s: 130 }) + T(595, 375, 'a fixed number', { c: vert, s: 36 }) + Fl(384, 240, 416, 240) +
    T(400, 480, 'the kilogram no longer depends', { s: 38 }) + T(400, 530, 'on one object', { s: 38 });

  const etage = (x, y, s, d, c, f) => Bx(x, y, 330, 130, f, c) + T(x + 165, y + 60, s, { c, s: 48 }) + T(x + 165, y + 108, d, { c, s: 32 });
  A['08-derivees'] = etage(30, 400, 'N', 'kg·m/s²', violet, lilas) + etage(235, 230, 'J', 'N × m', rouge, peche) + etage(440, 60, 'W', 'J ÷ s', vert, menthe) +
    Fl(130, 392, 226, 300, encre) + Fl(335, 222, 431, 130, encre) + T(385, 475, 'force', { a: 'start', c: violet, s: 38 }) + T(590, 305, 'energy', { a: 'start', c: rouge, s: 38 }) + T(425, 100, 'power', { a: 'end', c: vert, s: 38 });

  const regle = [['600 W', '600W'], ['2 h', '2 hrs'], ['5 kg', '5 Kg'], ['J/(kg·K)', 'J/kg/K']];
  A['09-ecrire'] = Bx(40, 30, 350, 540, '#f3fcf9', vert) + Bx(410, 30, 350, 540, '#fff6f1', rouge) + coche(215, 80) + croix(585, 80) +
    regle.map(([a, b], i) => T(215, 190 + i * 110, a, { c: vert, s: 52 }) + T(585, 190 + i * 110, b, { c: rouge, s: 52 })).join('');

  // Même écart sur les deux échelles, zéros différents : hauteurs proportionnelles aux kelvins.
  const K = (t) => 470 - t * 1.12;
  A['10-kelvin'] = [[230, 10, 283.15], [570, 20, 293.15]].map(([x, c, k]) => Bx(x - 95, K(k), 190, 470 - K(k), peche, rouge, 4) + T(x, 520, `${c} °C`, { s: 42 }) + T(x, K(k) + 70, `${k} K`, { c: rouge, s: 36 })).join('') +
    Lg(60, 470, 740, 470, gris, 5) + T(400, 460, '0 K', { c: gris, s: 34 }) + T(400, 60, '20 °C is not twice as hot', { s: 42 }) + T(400, 575, 'only 3.5 % more, in kelvins', { s: 38, c: rouge }) + T(400, 300, '+ 10 K', { s: 40 });
}
{
  // 3. Les dimensions d’une formule
  const l = 660;
  A['11-dimension'] = T(400, 62, 'one length, three units', { s: 44 }) + Bx(70, 150, l, 60, ciel, bleu, 4) + T(70, 135, '1 m', { a: 'start', c: bleu, s: 40 }) +
    Array.from({ length: 100 }, (_, i) => Lg(70 + (i * l) / 100, 290, 70 + (i * l) / 100, i % 10 ? 322 : 350, bleu, 2)).join('') + Lg(730, 290, 730, 350, bleu, 2) + Lg(70, 290, 730, 290, bleu, 4) + T(70, 275, '100 cm', { a: 'start', c: bleu, s: 40 }) +
    [0, 1, 2, 3].map((i) => Bx(70 + i * l * 0.3048, 430, Math.min(l * 0.3048, l - i * l * 0.3048), 60, ciel, bleu, 4)).join('') + T(70, 415, '3.28 ft', { a: 'start', c: bleu, s: 40 }) +
    T(400, 560, 'one dimension: length, L', { s: 44 });

  const h = 20, g = 9.81, ch = [h / g, Math.sqrt(h / g), Math.sqrt((2 * h) / g)];
  A['12-trois-formules'] = Bx(40, 90, 130, 420, '#e6ebf1', gris, 4) + Lg(20, 510, 330, 510, gris, 5) + cercle(215, 110, 17, encre) + Fl(215, 145, 215, 500, bleu, 7) + T(240, 320, 'h = 20 m', { a: 'start', c: bleu }) +
    [['A', 'h/g', ch[0]], ['B', '√(h/g)', ch[1]], ['C', '√(2h/g)', ch[2]]].map(([n, f, t], i) => Bx(420, 90 + i * 145, 350, 125, '#f8fafd', clair) + T(445, 140 + i * 145, `${n}: ${f}`, { a: 'start', s: 38 }) + T(745, 196 + i * 145, `${t.toFixed(2)} s`, { a: 'end', c: vert, s: 42 })).join('') +
    T(400, 55, 'real fall: 2.02 s', { c: vert, s: 42 }) + T(400, 575, 'which formula can you trust?', { s: 40 });

  A['13-homogeneite'] = Bx(30, 95, 740, 170, '#fff6f1', rouge) + Bx(30, 310, 740, 170, '#f3fcf9', vert) + T(60, 145, 'h/g', { a: 'start', s: 40 }) + T(60, 360, '√(h/g)', { a: 'start', s: 40 }) +
    T(370, 215, 'm ÷ (m/s²) = s²', { s: 50, c: rouge }) + T(370, 430, '√(s²) = s', { s: 50, c: vert }) + croix(710, 180) + coche(710, 395) +
    T(400, 58, 'we want a time, in s', { s: 42 }) + T(400, 550, 'wrong units: reject the formula', { s: 40 });

  const a = (40 * Math.PI) / 180, R = 400, ox = 120, oy = 440;
  A['14-sans-dimension'] = `<path d="M${ox} ${oy}L${ox + R} ${oy}A${R} ${R} 0 0 0 ${r(ox + R * Math.cos(a))} ${r(oy - R * Math.sin(a))}Z" fill="${ciel}"/>` + Lg(ox, oy, ox + R, oy, bleu, 8) + Lg(ox, oy, ox + R * Math.cos(a), oy - R * Math.sin(a), gris, 5) +
    `<path d="M${ox + R} ${oy}A${R} ${R} 0 0 0 ${r(ox + R * Math.cos(a))} ${r(oy - R * Math.sin(a))}" fill="none" stroke="${bleu}" stroke-width="14"/>` + `<path d="M${ox + 90} ${oy}A90 90 0 0 0 ${r(ox + 90 * Math.cos(a))} ${r(oy - 90 * Math.sin(a))}" fill="none" stroke="${violet}" stroke-width="6"/>` +
    T(330, 490, 'radius: 1 m', { c: bleu, s: 38 }) + T(530, 310, 'arc: 0.698 m', { c: bleu, a: 'start', s: 38 }) + T(255, 415, '40°', { c: violet, s: 38 }) + T(400, 70, 'arc ÷ radius = 0.698', { s: 46 }) + T(400, 125, 'metres cancel: a pure number', { s: 36, c: gris }) + T(400, 565, '40° = 0.698 rad', { c: violet, s: 44 });

  const angle = (y, f, q) => Bx(30, y, 740, 125, '#f8fafd', clair) + T(60, y + 78, f, { a: 'start', s: 42 }) + coche(385, y + 62) + T(430, y + 76, q, { a: 'start', c: rouge, s: 36 });
  A['15-angles-morts'] = T(385, 58, 'units: OK', { c: vert, s: 38 }) + angle(85, '√(h/g)', '√2 is missing') + angle(230, 'h + ½ g t²', 'wrong sign') + angle(375, '30 N·m', 'energy or torque?') +
    T(400, 565, 'right units do not prove it right', { s: 38 });
}
{
  // 4. Estimer avant de calculer
  let X = axeLog(1000, 10000, 90, 710);
  const mil = X(Math.sqrt(1e7));
  A['16-ordre'] = `<rect x="90" y="250" width="${r(mil - 90)}" height="90" fill="${ciel}"/><rect x="${r(mil)}" y="250" width="${r(710 - mil)}" height="90" fill="${lilas}"/>` + Lg(90, 340, 710, 340, gris, 5) + Lg(mil, 215, mil, 375, gris, 4, '12 10') +
    [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000].map((v) => Lg(X(v), 340, X(v), 360, gris, 4)).join('') + T(90, 415, '10³', { c: bleu, s: 46 }) + T(710, 415, '10⁴', { c: violet, s: 46 }) + T(mil, 415, '3162', { c: gris }) +
    Pt(X(2400), 340, bleu, 15) + Pt(X(4000), 340, violet, 15) + T(X(2400), 305, '2400', { c: bleu, s: 40 }) + T(X(4000) + 12, 305, '4000', { c: violet, s: 40 }) + T(400, 80, 'nearest power of ten', { s: 46 }) +
    T(400, 510, '4000 ÷ 1000 = 4', { c: bleu, s: 38 }) + T(400, 560, '10 000 ÷ 4000 = 2.5, so closer', { c: violet, s: 38 });

  A['17-decouper'] = boite(290, 40, 220, 100, 'time ?', vert, menthe, 46) + boite(110, 230, 240, 100, 'energy', rouge, peche, 44) + boite(500, 230, 240, 100, 'power', encre, '#f1f5fb', 44) + T(425, 298, '÷', { s: 70 }) +
    Lg(340, 146, 240, 224, gris, 5) + Lg(460, 146, 610, 224, gris, 5) + boite(25, 430, 180, 100, 'mass', violet, lilas, 40) + boite(265, 430, 240, 100, 'J/(kg·K)', encre, '#f1f5fb', 40) + boite(565, 430, 210, 100, 'rise in K', rouge, '#fff', 40) +
    Lg(190, 336, 120, 424, gris, 5) + Lg(240, 336, 370, 424, gris, 5) + Lg(290, 336, 640, 424, gris, 5) + T(235, 500, '×', { s: 60 }) + T(535, 500, '×', { s: 60 });

  const ar = (y, a1, b, c) => T(330, y, a1, { a: 'end', c, s: 44 }) + Fl(365, y - 15, 455, y - 15, gris, 6) + T(490, y, b, { a: 'start', c, s: 50 });
  A['18-arrondir'] = T(400, 62, 'keep only powers of ten', { s: 44 }) + ar(165, '1440 kg', '10³ kg', violet) + ar(265, '1000 J/(kg·K)', '10³ J/(kg·K)', encre) + ar(365, '10 K', '10¹ K', rouge) + ar(465, '600 W', '10³ W', encre) + T(400, 560, '10³ × 10³ × 10¹ ÷ 10³ = 10⁴ s', { c: vert, s: 44 });

  X = axeLog(1, 1e7, 60, 740);
  const zones = [[1, 60, 'seconds'], [60, 3600, 'minutes'], [3600, 86400, 'hours'], [86400, 1e7, 'days']];
  A['19-comparer'] = zones.map(([a1, b, n], i) => `<rect x="${r(X(a1))}" y="250" width="${r(X(b) - X(a1))}" height="100" fill="${i === 2 ? menthe : '#f1f5fb'}" stroke="${gris}" stroke-width="3"/>` + T((X(a1) + X(b)) / 2, 312, n, { c: i === 2 ? vert : gris, s: i === 2 ? 32 : 32 })).join('') +
    Fl(X(1e4), 200, X(1e4), 246, bleu, 7) + Fl(X(exact), 400, X(exact), 354, vert, 7) + T(X(1e4), 180, 'estimate: 2.8 h', { c: bleu, s: 40 }) + T(X(exact), 445, 'calculation: 6.7 h', { c: vert, s: 40 }) + T(400, 70, 'right size, 2.4 times too short', { s: 44 }) + T(400, 555, 'a factor of 1000 would jump zones', { s: 38 });

  X = axeLog(1, 1e8, 40, 760);
  const niv = (y, v, t, n, fin) => halo(T(40, y, t, { a: 'start', s: 34 })) + Bx(40, y + 14, X(v) - 40, 42, peche, rouge, 5) + (fin ? T(X(v) - 14, y + 47, n, { a: 'end', c: rouge, s: 34 }) : halo(T(X(v) + 14, y + 47, n, { a: 'start', c: rouge, s: 34 })));
  A['20-reperes'] = suite(0, 8, 8, (e) => Lg(X(10 ** e), 95, X(10 ** e), 540, clair, 3)).join('') + Lg(X(4000), 85, X(4000), 540, bleu, 5, '14 10') + T(X(4000), 62, '4000 J is here', { c: bleu, s: 38 }) + niv(135, 9.81, 'lift 1 kg by 1 m', '10 J') +
    niv(247, 4184, 'warm 1 L of water', '4.2 kJ for 1 °C') + niv(359, 3.6e6, 'run 1 kW for 1 h', '3.6 MJ') + niv(471, 14.4e6, 'warm the room', '14.4 MJ', true) + T(400, 583, 'energy: each grey line is × 10', { c: gris, s: 32 });

  A['21-diagnostic'] = boite(40, 40, 340, 110, 'expected 10⁷ J', vert, menthe, 40) + boite(420, 40, 340, 110, 'printed 4000', rouge, peche, 40) + Fl(210, 156, 340, 226) + Fl(590, 156, 460, 226) + boite(200, 232, 400, 100, '2500 times less', encre, '#f1f5fb', 42) +
    Fl(400, 338, 400, 388) + boite(120, 394, 560, 90, 'close to 3600 s in 1 h', violet, lilas, 42) + T(400, 555, 'it was 4000 Wh', { s: 48, c: rouge });
}
{
  // 5. Combien de chiffres garder
  const chiffre = (y, s, n, c = vert) => T(60, y, s, { a: 'start', s: 60, c: gris }) + T(740, y - 4, n, { a: 'end', s: 38, c });
  const V = (t) => `<tspan fill="${vert}">${t}</tspan>`;
  A['22-chiffres'] = chiffre(110, `${V('1.44')} MJ`, '3 digits') + chiffre(230, `0.0${V('60')} MJ`, '2 digits') + chiffre(350, `<tspan fill="${rouge}">4000</tspan> Wh`, '1 to 4 digits?', rouge) + chiffre(470, `${V('4.0')} × 10³ Wh`, '2 digits') +
    [140, 260, 380].map((y) => Lg(50, y, 750, y, clair, 3)).join('') + T(400, 565, 'green digits are known', { s: 38, c: vert });

  const W = (v) => 90 + (v - 13.5) * 620;
  A['23-produit'] = T(400, 65, '1.44 × 9.5 = 13.68', { s: 54 }) + T(400, 118, '3 digits × 2 digits', { s: 36, c: gris }) + Bx(W(1.435 * 9.45), 205, W(1.445 * 9.55) - W(1.435 * 9.45), 60, menthe, vert, 6) + Pt(W(13.68), 235, encre, 11) +
    T(W(1.445 * 9.55) + 20, 247, 'true product', { a: 'start', c: vert, s: 36 }) + Bx(W(13.5), 305, W(14.5) - W(13.5), 60, peche, rouge, 6) + T(W(14), 347, 'what “14” says', { c: rouge, s: 36 }) + Lg(60, 390, 740, 390, gris, 5) +
    [13.5, 14, 14.5].map((v) => Lg(W(v), 378, W(v), 406, gris, 5) + T(W(v), 448, `${v}`, { c: gris, s: 38 })).join('') + T(400, 545, 'keep 2 digits: 14 MJ', { s: 48, c: rouge });

  const S = (v) => 70 + ((v - 1374) / 12) * 660;
  A['24-somme'] = T(400, 70, '1380 kg + 0.4 kg', { s: 54, c: violet }) + Bx(S(1375), 220, S(1385) - S(1375), 110, lilas, violet, 6) + Lg(60, 360, 740, 360, gris, 5) + Lg(S(1380), 220, S(1380), 360, violet, 6) + Lg(S(1380.4), 220, S(1380.4), 360, rouge, 6) +
    [1375, 1380, 1385].map((v) => T(S(v), 415, `${v}`, { c: gris, s: 38 })).join('') + T(S(1377.4), 285, '± 5 kg', { c: violet, s: 38 }) + T(S(1380.4) + 14, 285, '+ 0.4 kg', { c: rouge, a: 'start', s: 38 }) + T(400, 520, 'the sum stays 1380 kg', { s: 48 });

  A['25-fin'] = boite(270, 40, 260, 90, '13.68 MJ', rouge, peche, 44) + Fl(330, 136, 210, 206) + Fl(470, 136, 590, 206) + boite(50, 212, 300, 90, '13.68 MJ', rouge, peche, 44) + boite(450, 212, 300, 90, '14 MJ', rouge, peche, 44) + T(400, 268, '≠', { s: 50 }) +
    Fl(200, 308, 200, 368, gris) + Fl(600, 308, 600, 368, gris) + boite(50, 374, 300, 90, '6.3 h', vert, menthe, 50) + boite(450, 374, 300, 90, '6.5 h', vert, menthe, 50) + T(200, 515, 'round last', { c: vert, s: 38 }) + T(600, 515, 'round too early', { c: rouge, s: 38 }) + T(400, 570, '9 minutes apart', { s: 38 });

  const H = (v) => 60 + ((v - 5.5) / 2.5) * 680;
  A['26-reponse'] = T(400, 80, '6.666666666666667 h', { s: 52, c: gris }) + croix(715, 62) + T(400, 140, 'printed by the program', { s: 34, c: gris }) + Bx(H(6), 250, H(22 / 3) - H(6), 80, menthe, vert, 6) + Pt(H(20 / 3), 290, vert, 13) + Lg(50, 360, 750, 360, gris, 5) +
    [6, 7].map((v) => Lg(H(v), 348, H(v), 376, gris, 5) + T(H(v), 420, `${v} h`, { c: gris, s: 40 })).join('') + T(H(20 / 3), 230, '6 h to 7 h 20 min', { c: vert, s: 40 }) + T(400, 530, 'answer: about 7 hours', { s: 50 });
}

export default A;
