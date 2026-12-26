// Schémas de la leçon « Optimiser un système énergétique » (projet). Nombres : script de référence et taille.py.
// Couleurs constantes : soleil en orangé, maison en bleu, batterie en vert, réseau et achat en violet, perte et refus en rouge.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, boite, croix } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/projet-systeme-energetique.json' with { type: 'json' };

const A = {};
const ambre = '#9a5b00', sable = '#fff0cc';
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 34) => T(400, 578, t, { c, s });
/** Plusieurs textes de même taille, [x, y, texte, couleur éventuelle], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const soleil = (x, y, k = 34) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = (i * Math.PI) / 4; return Lg(x + (k + 8) * Math.cos(u), y + (k + 8) * Math.sin(u), x + (k + 24) * Math.cos(u), y + (k + 24) * Math.sin(u), ambre, 6); }).join('') + `<circle cx="${x}" cy="${y}" r="${k}" fill="#ffc94d" stroke="${ambre}" stroke-width="5"/>`;
const lune = (x, y, k = 30) => `<path d="M${x + k * 0.5} ${y - k * 0.87}A${k} ${k} 0 1 0 ${x + k * 0.5} ${y + k * 0.87}A${k * 0.9} ${k * 0.9} 0 0 1 ${x + k * 0.5} ${y - k * 0.87}Z" fill="${lilas}" stroke="${violet}" stroke-width="5" stroke-linejoin="round"/>`;
const maison = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-80 0V-90L0 -160L80 -90V0Z" fill="${ciel}" stroke="${bleu}" stroke-width="6" stroke-linejoin="round"/><rect x="-18" y="-55" width="36" height="55" fill="${bleu}"/></g>`;
/** Batterie debout, coin haut gauche (x, y), remplie à la part `e`. */
const pile = (x, y, l, h, e) => Bx(x + l * 0.3, y - 14, l * 0.4, 16, vert, 'none', 4) + Bx(x, y, l, h, '#fff', vert, 12) + (e > 0 ? Bx(x + 7, y + 7 + (h - 14) * (1 - e), l - 14, (h - 14) * e, '#7fd3b8', 'none', 6) : '');
const escalier = (v, R) => v.flatMap((w, i) => [R.p(i, w), R.p(i + 1, w)]);
const heures = (R, y) => lot([0, 6, 12, 18, 24].map((h) => [R.X(h), y, h === 24 ? '24 h' : h]), { c: gris, s: 30 });
/** Barres horizontales : [texte, valeur, couleur, fond, valeur écrite]. */
const barres = (l, max, { y = 90, pas = 70, h = 48, x = 330, larg = 360, s = 31 } = {}) => l.map(([, v, c, f], i) => Bx(x, y + i * pas, (larg * v) / max, h, f, c, 6)).join('') + lot(l.map(([t, , c], i) => [x - 16, y + i * pas + h * 0.72, t, c]), { a: 'end', s }) + lot(l.map(([, v, c, , ecrit], i) => [x + (larg * v) / max + 14, y + i * pas + h * 0.74, ecrit ?? v, c]), { a: 'start', s: 34 });
/** Barres debout posées sur y0 : [x, valeur, couleur, fond, valeur écrite]. */
const debout = (l, y0, k, larg = 110, s = 36) => l.map(([x, v, c, f]) => Bx(x - larg / 2, v >= 0 ? y0 - k * v : y0, larg, Math.abs(k * v), f, c, 6)).join('') + lot(l.map(([x, v, c, , ecrit]) => [x, v >= 0 ? y0 - k * v - 14 : y0 - k * v + 40, ecrit, c]), { s });

// 1. Cahier des charges
A['01-maison'] = titre('keep the noon sun for the evening?') + soleil(120, 150) + `<path d="M60 330L190 330L220 250L90 250Z" fill="${sable}" stroke="${ambre}" stroke-width="5"/>` + T(135, 375, 'panels', { c: ambre, s: 34 }) + maison(400, 340, 1.05) + T(400, 385, 'house', { c: bleu, s: 34 }) + Fl(228, 285, 305, 285, ambre) + Lg(680, 340, 680, 180, violet, 7) + Lg(640, 210, 720, 210, violet, 7) + Lg(650, 250, 710, 250, violet, 7) + T(680, 385, 'grid', { c: violet, s: 34 }) + Fl(620, 260, 495, 260, violet) + Fl(495, 310, 620, 310, violet) + Fl(380, 400, 380, 440, vert) + Fl(425, 440, 425, 400, vert) + `<g transform="translate(300 445)">${Bx(0, 0, 200, 80, menthe, vert, 12)}${Bx(200, 24, 14, 32, vert, 'none', 4)}</g>` + T(400, 497, 'battery?', { c: vert, s: 38 }) + bas('an invented house');
{
  const R = repere(0, 24, 0, 1.6, { x: 70, y: 100, l: 660, h: 370 });
  A['02-journee'] = titre('same total, different hours') + R.axes + Ch(escalier(python.temoin.soleil, R), ambre, 8) + Ch(escalier(python.temoin.maison, R), bleu, 8) + T(90, 108, 'kW', { a: 'start', c: gris, s: 30 }) + T(570, 130, 'sun 10.8 kWh', { c: ambre, s: 36 }) + T(610, 190, 'house 10.65 kWh', { c: bleu, s: 34 }) + heures(R, 510) + bas('6.4 kWh to buy, 6.55 to sell');
}
{
  const R = repere(0, 24, 0, 45, { x: 70, y: 90, l: 660, h: 385 });
  const p = Array.from({ length: 24 }, (_, h) => (h < 6 ? 15 : h >= 18 && h < 22 ? 40 : 25));
  A['03-tarif'] = titre('four prices') + R.axes + Ch(escalier(p, R), violet, 9) + Ch([R.p(0, 8), R.p(24, 8)], vert, 7, '4 16') + lot([[R.X(3), R.Y(15) - 18, 15], [R.X(12), R.Y(25) - 18, 25], [R.X(20), R.Y(40) - 18, 40], [R.X(23.3), R.Y(25) - 18, 25]], { c: violet, s: 44 }) + T(R.X(12), R.Y(8) - 18, 'selling: 8', { c: vert, s: 38 }) + heures(R, 516) + bas('cents per kWh, invented');
}
A['04-batterie'] = titre('four sizes, four prices') + [[130, 2.5, '€2,250'], [310, 5, '€3,500'], [490, 7.5, '€4,750'], [670, 10, '€6,000']].map(([x, B]) => pile(x - 50, 430 - 32 * B, 100, 32 * B, 1)).join('') + lot([[130, 475, '2.5 kWh'], [310, 475, '5 kWh'], [490, 475, '7.5 kWh'], [670, 475, '10 kWh']], { c: vert, s: 34 }) + lot([[130, 520, '€2,250'], [310, 520, '€3,500'], [490, 520, '€4,750'], [670, 520, '€6,000']], { s: 34 }) + bas('15 years, or 6,000 cycles');
A['05-regle'] = titre('the decision rule') + boite(40, 85, 470, 78, 'smallest yearly cost', bleu, ciel, 38) + boite(40, 200, 470, 78, 'saves €30 a year?', encre, '#f1f5fb', 38) + boite(40, 315, 470, 78, 'in 9 years out of 10?', encre, '#f1f5fb', 38) + boite(40, 430, 470, 78, 'buy', vert, menthe, 42) + Fl(275, 165, 275, 196) + Fl(275, 280, 275, 311, vert) + Fl(275, 395, 275, 426, vert) + Bx(590, 200, 180, 193, peche, rouge) + lot([[680, 287, 'no'], [680, 327, 'battery']], { c: rouge, s: 38 }) + Fl(515, 239, 585, 239, rouge) + Fl(515, 354, 585, 354, rouge) + bas('cost = bill + price ÷ lifetime', bleu, 38);
A['06-protocole'] = titre('same weather for everyone') + Bx(40, 95, 310, 130, sable, ambre) + lot([[195, 150, '4 years to tune'], [195, 195, '12 settings each']], { c: ambre, s: 34 }) + Fl(360, 160, 440, 160) + Bx(450, 95, 310, 130, ciel, bleu) + lot([[605, 150, '10 new years'], [605, 195, 'to judge']], { c: bleu, s: 34 }) + [[40, 270, '2 simple rules'], [410, 270, 'rule + forecast'], [40, 365, 'day-ahead plan'], [410, 365, 'hourly plan']].map(([x, y, t]) => boite(x, y, 350, 78, t, vert, menthe, 36)).join('') + boite(40, 460, 720, 78, 'knows the future: a bound', gris, '#f1f3f7', 36);

// 2. Le modèle et ses bilans
A['07-unites'] = titre('a flow fills a store') + Bx(60, 170, 130, 46, ciel, bleu, 8) + Bx(160, 170, 46, 90, ciel, bleu, 8) + Lg(183, 275, 183, 420, bleu, 16) + Lg(110, 420, 256, 420, gris, 5) + lot([[150, 118, 'power']], { c: bleu, s: 38 }) + T(183, 475, '2.5 kW', { c: bleu, s: 46 }) + Fl(300, 320, 500, 320) + T(400, 295, '2 hours', { s: 40 }) + pile(570, 160, 150, 260, 1) + T(645, 118, 'energy', { c: vert, s: 38 }) + T(645, 475, '5 kWh', { c: vert, s: 46 }) + bas('a battery has both limits');
{
  const g = (y, t, c) => T(60, y - 24, t, { a: 'start', c, s: 38 }) + Fl(60, y, 285, y, c, 8);
  const d = (y, t, c) => T(740, y - 24, t, { a: 'end', c, s: 38 }) + Fl(515, y, 740, y, c, 8);
  A['08-bilan'] = titre('in = out, every hour') + maison(400, 410, 1.25) + T(400, 455, 'house', { c: bleu, s: 36 }) + g(170, 's  sun', ambre) + g(290, 'a  buy', violet) + g(410, 'd  discharge', vert) + d(170, 'm  use', bleu) + d(290, 'v  sell', violet) + d(410, 'c  charge', vert) + bas('1.3 + 0 + 0 = 0.4 + 0 + 0.9', encre, 42);
}
A['09-stock'] = titre('ten percent lost on the way') + [[150, 1, ambre, sable, '1.00 kWh', 'in'], [400, 0.95, vert, menthe, '0.95 kWh', 'stored'], [650, 0.9025, bleu, ciel, '0.90 kWh', 'back']].map(([x, v, c, f, t, n]) => Bx(x - 65, 450 - 300 * v, 130, 300 * v, f, c, 8) + T(x, 450 - 300 * v - 16, t, { c, s: 36 }) + T(x, 498, n, { c, s: 38 })).join('') + Fl(235, 320, 315, 320) + Fl(485, 320, 565, 320) + Fl(275, 300, 275, 235, rouge) + Fl(525, 300, 525, 235, rouge) + lot([[275, 222, 'heat'], [525, 222, 'heat']], { c: rouge, s: 32 }) + bas('0.95 × 0.95 = 0.90', encre, 40);
{
  let E = 0; const stock = [[0, 0]];
  python.temoin.soleil.forEach((s, h) => { const x = s - python.temoin.maison[h]; if (x > 0) E += 0.95 * Math.min(x, 1.5, (3 - E) / 0.95); else E -= Math.min(-x, 1.5, 0.95 * E) / 0.95; stock.push([h + 1, E]); });
  const R = repere(0, 24, 0, 3.6, { x: 90, y: 150, l: 640, h: 330 });
  A['10-auto'] = lot([[400, 50, 'too much sun? charge.'], [400, 98, 'too little? discharge.']], { s: 40 }) + R.axes + Ch([R.p(0, 3), R.p(24, 3)], clair, 4) + Ch(stock.map(([a, b]) => R.p(a, b)), vert, 9) + T(80, R.Y(3) + 10, '3', { a: 'end', c: vert, s: 32 }) + T(104, 168, 'E (kWh)', { a: 'start', c: vert, s: 32 }) + T(R.X(14.5), R.Y(3) - 22, 'full: the rest is sold', { c: ambre, s: 32 }) + heures(R, 520) + bas('bill: 148.1 → 60.9 cents', encre, 38);
}
{
  const X = (h) => 60 + (680 * h) / 24;
  A['11-essai'] = titre('when will it charge?') + Bx(X(0), 250, X(6) - X(0), 90, lilas, violet, 4) + Bx(X(6), 250, X(18) - X(6), 90, sable, ambre, 4) + Bx(X(18), 250, X(22) - X(18), 90, peche, rouge, 4) + Bx(X(22), 250, X(24) - X(22), 90, sable, ambre, 4) + soleil(400, 150, 30) + lot([[X(3), 305, 'night 15']], { c: violet, s: 34 }) + lot([[X(12), 305, 'spare sun: 8']], { c: ambre, s: 36 }) + lot([[X(20), 240, 'evening 40']], { c: rouge, s: 32 }) + T(X(7.2), 240, 'morning 25', { c: ambre, s: 32 }) + lot([0, 6, 18, 24].map((h) => [X(h), 380, h === 24 ? '24 h' : h]), { c: gris, s: 30 }) + pile(80, 420, 70, 95, 0) + lot([[250, 500, '?'], [430, 500, '?'], [610, 500, '?']], { c: vert, s: 84 }) + bas('guess first, then try');
}

// 3. Le programme linéaire
A['12-programme'] = titre('5 unknowns × 24 hours') + ['a', 'v', 'c', 'd', 'E'].map((l, i) => Array.from({ length: 24 }, (_, h) => Bx(100 + 27 * h, 90 + 40 * i, 23, 34, [lilas, lilas, menthe, menthe, menthe][i], [violet, violet, vert, vert, vert][i], 3)).join('')).join('') + lot(['a', 'v', 'c', 'd', 'E'].map((l, i) => [70, 118 + 40 * i, l]), { s: 36 }) + boite(60, 315, 680, 62, 'smallest bill', bleu, ciel, 38) + boite(60, 390, 680, 62, '2 balances per hour', encre, '#f1f5fb', 38) + boite(60, 465, 680, 62, 'limits: size, power', rouge, peche, 38) + bas('all sums: a linear program');
A['13-seuil'] = titre('cost of 1 kWh given back (cents)', 38) + barres([['stored sun', 8.9, vert, menthe], ['stored night', 16.6, vert, menthe], ['day price', 25, rouge, peche], ['evening price', 40, rouge, peche]], 40, { y: 110, pas: 105, h: 70, x: 300, larg: 390, s: 36 }) + bas('store if the green bar is shorter');
A['14-plan'] = titre('bill for the hazy day (cents)') + Lg(70, 470, 730, 470, gris, 5) + debout([[170, 148.1, violet, lilas, '148.1'], [400, 60.9, ambre, sable, '60.9'], [630, 56, vert, menthe, '56.0']], 470, 2.3, 140, 46) + lot([[170, 515, 'no battery'], [400, 515, 'self-use'], [630, 515, 'best plan']], { s: 36 }) + bas('3 kWh battery, day known in advance');
A['15-stocke'] = titre('what is 1 stored kWh worth?') + Lg(60, 410, 740, 410, gris, 5) + debout([[150, 15.8, violet, lilas, '15.8'], [400, 8.4, ambre, sable, '8.4'], [650, 38, rouge, peche, '38']], 410, 7, 130, 46) + lot([[150, 452, 'at night'], [400, 452, 'at noon'], [650, 452, 'in the evening']], { s: 34 }) + lot([[150, 495, 'saves buying'], [150, 530, 'at 15'], [400, 495, 'sells sun'], [400, 530, 'at 8'], [650, 495, 'saves 0.95 kWh'], [650, 530, 'at 40']], { c: gris, s: 29 }) + bas('cents: same energy, three prices');
{
  const R = repere(0, 6, 0, 160, { x: 80, y: 90, l: 650, h: 390 });
  const c = python.plan.courbe.map((v, i) => R.p(0.25 * i, v));
  A['16-taille'] = titre('bill against battery size') + R.axes + Ch([R.p(3, 56), R.p(4.85, 56 - 29.58 * 1.85)], rouge, 6, '3 15') + Ch(c, bleu, 9) + Pt(...R.p(3, 56), vert, 14) + T(R.X(3) + 20, R.Y(56) - 22, '56', { a: 'start', c: vert, s: 40 }) + T(R.X(1.5), R.Y(100) - 60, '−29.6 per kWh', { a: 'start', c: bleu, s: 36 }) + lot([[R.X(5.1), R.Y(75), 'the price,'], [R.X(5.1), R.Y(75) + 38, 'stretched too far']], { c: rouge, s: 30 }) + T(95, 112, 'cents', { a: 'start', c: gris, s: 30 }) + lot([0, 1, 2, 3, 4, 5, 6].map((v) => [R.X(v), 518, v]), { c: gris, s: 30 }) + bas('battery size (kWh)');
}
A['17-ensemble'] = titre('charge and discharge at once?') + `<g transform="translate(300 190)">${Bx(0, 0, 200, 110, menthe, vert, 14)}${Bx(200, 36, 14, 38, vert, 'none', 4)}</g>` + Fl(80, 245, 290, 245, vert, 9) + Fl(520, 245, 720, 245, vert, 9) + T(180, 222, '1 kWh', { c: vert, s: 38 }) + T(625, 222, '0.90 kWh', { c: vert, s: 38 }) + Fl(400, 185, 400, 130, rouge) + T(400, 118, '0.10 kWh of heat', { c: rouge, s: 36 }) + Bx(50, 340, 700, 76, '#f1f5fb', encre) + T(90, 390, 'price 25: costs 2.4 cents', { a: 'start', s: 38 }) + croix(700, 378) + Bx(50, 436, 700, 76, peche, rouge) + T(90, 486, 'price −5: earns 0.5 cents', { a: 'start', c: rouge, s: 38 }) + T(700, 492, '!', { c: rouge, s: 56 }) + bas('a machine would do both at once: forbid it', encre, 33);

// 4. Une météo incertaine
{
  const k = 1.15, y0 = 420;
  A['18-erreurs'] = titre('the forecast was wrong') + Lg(40, y0, 760, y0, gris, 5) + debout([[95, 171, violet, lilas, '171.0'], [210, 212.4, ambre, sable, '212.4'], [325, 117.3, gris, '#eef1f6', '117.3']], y0, k, 96, 34) + debout([[475, 10.7, violet, lilas, '10.7'], [590, -24.4, ambre, sable, '−24.4'], [705, -28.3, gris, '#eef1f6', '−28.3']], y0, k, 96, 34) + T(210, 120, 'promised sun, got grey', { s: 31 }) + T(590, 340, 'promised grey, got sun', { s: 31 }) + T(95, 535, 'plan', { c: violet, s: 36 }) + T(330, 535, 'simple rule', { c: ambre, s: 36 }) + T(610, 535, 'knew it all', { c: gris, s: 36 }) + bas('cents for the day; below zero, it earns', encre, 32);
}
{
  const X = (h) => 60 + (680 * h) / 14;
  A['19-glissant'] = titre('seen at 7 am, too late to buy at 15', 37) + Bx(X(0), 160, X(6) - X(0), 80, lilas, violet, 4) + Bx(X(6), 160, X(14) - X(6), 80, sable, ambre, 4) + T(X(3), 213, '15 cents', { c: violet, s: 36 }) + T(X(11), 213, '25 cents', { c: ambre, s: 36 }) + `<path d="M${X(7) - 30} 200Q${X(7)} 165 ${X(7) + 30} 200Q${X(7)} 235 ${X(7) - 30} 200Z" fill="#fff" stroke="${encre}" stroke-width="5"/>` + Pt(X(7), 200, encre, 9) + T(X(8), 130, 'the sky is grey!', { c: encre, s: 38 }) + barres([['plan kept', 171, violet, lilas, '171.0'], ['plan redone', 164.9, vert, menthe, '164.9'], ['knew it all', 117.3, gris, '#eef1f6']], 171, { y: 290, pas: 78, h: 56, x: 290, larg: 350, s: 36 }) + bas('cents for the day, 5 kWh');
}
A['20-rivaux'] = titre('leave room for the sun') + pile(150, 130, 150, 290, 0.9) + pile(500, 130, 150, 290, 0.2) + Lg(400, 100, 400, 480, clair, 4) + lot([[225, 470, 'grey day'], [225, 510, 'ahead'], [575, 470, 'clear day'], [575, 510, 'ahead']], { s: 36 }) + lot([[575, 220, 'room'], [575, 258, 'for the'], [575, 296, 'sun']], { c: ambre, s: 34 }) + bas('size − 75% of expected surplus, at least 0', vert, 35);
A['21-bilan'] = titre('bill per year, 5 kWh battery (€)', 38) + barres([['no battery', 573, violet, lilas], ['self-use', 305, ambre, sable], ['day-ahead plan', 255, bleu, ciel], ['tariff rule', 224, bleu, ciel], ['rule + forecast', 209, bleu, ciel], ['hourly plan', 198, vert, menthe], ['knows the future', 164, gris, '#eef1f6']], 573, { y: 86, pas: 65, h: 48, x: 320, larg: 370, s: 33 }) + bas('mean of 10 years');
A['22-quart'] = titre('same plan, two ways to act (€ per year)', 36) + barres([['no battery', 597, violet, lilas], ['power fixed for 1 h', 364, rouge, peche], ['self-use', 328, ambre, sable], ['rule + forecast', 242, bleu, ciel], ['adjusts every 15 min', 227, vert, menthe]], 597, { y: 95, pas: 88, h: 60, x: 365, larg: 320, s: 33 }) + bas('5 kWh, quarter-hour simulation');

// 5. Choisir la batterie
A['23-saisons'] = titre('one battery, two jobs') + Lg(60, 440, 740, 440, gris, 5) + debout([[150, 4.2, violet, lilas, '4.2'], [300, 1.7, ambre, sable, '1.7'], [500, 0.8, violet, lilas, '0.8'], [650, 3.7, ambre, sable, '3.7']], 440, 70, 120, 44) + lot([[150, 482, 'night', violet], [300, 482, 'day', ambre], [500, 482, 'night', violet], [650, 482, 'day', ambre]], { s: 34 }) + lot([[225, 527, 'autumn, winter'], [575, 527, 'spring, summer']], { s: 36 }) + bas('kWh charged per day, 5 kWh battery', gris, 32);
{
  const k = 0.62, l = [[110, 573, 0, 'none'], [255, 337, 150, '2.5 kWh'], [400, 198, 233, '5 kWh'], [545, 163, 317, '7.5 kWh'], [690, 149, 400, '10 kWh']];
  A['24-tailles'] = titre('bill + battery, per year (€)') + Lg(40, 480, 760, 480, gris, 5) + l.map(([x, f, b]) => Bx(x - 50, 480 - k * f, 100, k * f, ciel, bleu, 4) + (b ? Bx(x - 50, 480 - k * (f + b), 100, k * b, menthe, vert, 4) : '')).join('') + Bx(335, 145, 130, 390, 'none', rouge, 20) + lot([[110, 480 - k * 573 - 14, 573], [255, 480 - k * 487 - 14, 487], [400, 480 - k * 431 - 14, 431], [545, 480 - k * 480 - 14, 480], [690, 480 - k * 549 - 14, 549]], { s: 40 }) + lot(l.map(([x, , , t]) => [x, 520, t]), { s: 32 }) + bas('blue: bill, green: battery ÷ 15 years', encre, 34);
}
{
  const R = repere(400, 720, 30, 70, { x: 90, y: 90, l: 640, h: 400 });
  const tous = python.tailles.filter((t) => t.mode !== 'parfait');
  const front = tous.filter((t) => !tous.some((u) => u.total <= t.total && u.autonomie >= t.autonomie && (u.total < t.total || u.autonomie > t.autonomie))).sort((a, b) => a.total - b.total);
  const q = (t) => R.p(t.total, t.autonomie);
  A['25-front'] = titre('cheaper or more self-sufficient?') + R.axes + tous.filter((t) => !front.includes(t)).map((t) => Pt(...q(t), '#9aa6b6', 11)).join('') + Ch(front.map(q), vert, 5) + front.map((t) => Pt(...q(t), vert, 14)).join('') + Pt(...R.p(573, 33.9), rouge, 14) + T(R.X(573) + 22, R.Y(33.9) + 10, 'no battery', { a: 'start', c: rouge, s: 32 }) + T(R.X(538) - 20, R.Y(61) - 22, '5 kWh, self-use', { a: 'end', c: vert, s: 32 }) + Lg(R.X(431), R.Y(51.5), R.X(431), R.Y(43.5), vert, 3) + T(R.X(431) - 20, R.Y(40.8), '5 kWh, hourly plan', { a: 'start', c: vert, s: 32 }) + T(105, 112, 'self-sufficiency (%)', { a: 'start', c: gris, s: 30 }) + lot([[80, R.Y(40) + 10, 40], [80, R.Y(50) + 10, 50], [80, R.Y(60) + 10, 60]], { c: gris, s: 30, a: 'end' }) + lot([400, 500, 600, 700].map((v) => [R.X(v), 528, v]), { c: gris, s: 30 }) + bas('yearly cost (€)');
}
{
  const l = [['our case', 142], ['sun −20%', 132], ['worn battery', 103], ['3% loan', 82], ['self-use only', 35], ['10-year life', 25], ['upkeep 4%', 2], ['one price all day', -66]], x0 = 440, k = 1.75;
  const teinte = (v) => (v === 35 ? [sable, ambre] : v >= 30 ? [menthe, vert] : [peche, rouge]);
  A['26-renverser'] = titre('change one thing at a time') + l.map(([, v], i) => Bx(v >= 0 ? x0 : x0 + k * v, 86 + 55 * i, Math.abs(k * v), 40, ...teinte(v), 4)).join('') + Lg(x0, 78, x0, 522, gris, 4) + Lg(x0 + 30 * k, 78, x0 + 30 * k, 522, encre, 5, '3 13') + lot(l.map(([t], i) => [310, 117 + 55 * i, t]), { a: 'end', s: 33 }) + lot(l.map(([, v], i) => [x0 + k * Math.max(v, 30) + 16, 119 + 55 * i, String(v).replace('-', '−')]), { a: 'start', s: 36 }) + bas('€ saved per year; the rule asks for 30');
}
A['27-limites'] = titre('before a real decision') + [[110, 'invented house', 'one year of', 'measurements'], [255, 'invented tariff', 'the real', 'contract'], [400, 'invented price', 'a real', 'quote']].map(([y, a, b, c]) => boite(40, y, 310, 110, a, gris, '#f1f3f7', 36) + Fl(360, y + 55, 435, y + 55) + Bx(445, y, 315, 110, menthe, vert) + lot([[602, y + 48, b], [602, y + 90, c]], { c: vert, s: 36 })).join('') + bas('same method, new numbers');
A['28-reponse'] = titre('the answer, for this house') + Bx(30, 95, 740, 125, sable, ambre) + soleil(90, 157, 22) + lune(712, 157, 26) + T(150, 145, 'charge', { a: 'start', c: ambre, s: 38 }) + T(150, 193, 'spare sun first, then cheap night', { a: 'start', s: 32 }) + Bx(30, 240, 740, 125, lilas, violet) + Fl(60, 302, 125, 302, violet) + T(150, 290, 'sell', { a: 'start', c: violet, s: 38 }) + T(150, 338, 'when there is no room left', { a: 'start', s: 34 }) + Bx(30, 385, 740, 125, menthe, vert) + pile(68, 415, 46, 75, 0.7) + T(150, 435, 'buy', { a: 'start', c: vert, s: 38 }) + T(150, 483, '5 kWh, if prices vary and it lasts 15 years', { a: 'start', s: 30 }) + bas('flat price? no battery', rouge, 40);

export default A;
