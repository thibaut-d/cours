// Schémas de la leçon « Propager des incertitudes dans une simulation ». Courbes calculées, avec les calculs du simulateur de la leçon.
// Couleurs constantes : les entrées en bleu, le modèle en violet, la sortie en vert, ce qui échoue en rouge, les tirages en encre.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/propager-des-incertitudes.json' with { type: 'json' };
import { duree, facture, normales } from '../../src/lib/simulateurs/lecons/propager-des-incertitudes.ts';

const A = {};
const titre = (t, s = 40) => T(400, 58, t, { s });
const g = (x, y, t, c = encre, s = 34) => T(x, y, t, { c, s, a: 'start' });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const cloche = (z) => Math.exp((-z * z) / 2);
const plein = (pts, c) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}"/>`;
const barre = (x1, x2, y, c, e = 9) => Lg(x1, y, x2, y, c, e) + Lg(x1, y - 18, x1, y + 18, c, e) + Lg(x2, y - 18, x2, y + 18, c, e);
/** Les 10 000 factures de code/14-tirages.py : histogramme par tranches de 2 € et factures triées autour de la 9 750ᵉ. */
const { histogramme, rang, traits, grand } = python.tirages;
/** Texte sur un fond blanc, pour qu’aucune ligne de grille ne passe dessous. */
const fond = (x, y, l, t, c, s) => Bx(x - 6, y - s, l, s * 1.3, '#fff', 'none', 0) + g(x, y, t, c, s);

A['01-propager'] = titre('a blur goes in, a blur comes out') + [0, 1, 2].map((i) => Bx(30, 125 + 105 * i, 290, 78, ciel, bleu) + Fl(328, 164 + 105 * i, 398, 205 + 64 * i, bleu, 6)).join('') + lot([[175, 176, 'G = 40 W/K'], [175, 281, 'outside: 5 °C'], [175, 386, 'free heat: 200 W']], { s: 34 }) + Bx(408, 175, 150, 190, lilas, violet) + lot([[483, 260, 'model'], [483, 305, '400 W']], { s: 36, c: violet }) + Fl(566, 270, 622, 270, vert, 7) + Bx(630, 210, 145, 120, menthe, vert) + T(702, 284, '€57.60', { c: vert, s: 38 }) + T(400, 490, 'one month, 720 h, at €0.20 per kWh', { s: 36 }) + T(400, 560, 'if G is blurred, how blurred is the bill?', { c: gris, s: 36 });
{
  const m = normales(12, 2026).map((z) => 5 + 1.5 * z), R = repere(0, 13, 0, 10, { x: 110, y: 110, l: 640, h: 350 });
  A['02-aleatoire'] = titre('January changes from year to year') + R.axes + Lg(110, R.Y(5), 750, R.Y(5), bleu, 4, '12 12') + m.map((v, i) => Pt(...R.p(i + 1, v), bleu, 13)).join('') + lot([0, 5, 10].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + g(130, 140, 'mean outside temperature (°C)', bleu, 32) + T(430, 510, 'twelve invented Januaries', { c: gris, s: 34 }) + T(400, 575, 'the next one stays unknown', { s: 38 });
}
{
  const X = (v) => 400 + (v - 40) * 38;
  const axe = (y) => Lg(70, y, 730, y, gris, 4);
  A['03-epistemique'] = titre('one room, one value of G') + T(400, 130, 'today: somewhere around 40', { s: 36 }) + barre(X(32.2), X(47.8), 200, bleu) + axe(245) + T(400, 335, 'after a week of measurements', { s: 36 }) + barre(X(40.6), X(44.4), 400, vert) + axe(445) + lot([35, 40, 45].map((v) => [X(v), 490, `${v}`])) + [35, 40, 45].map((v) => Lg(X(v), 437, X(v), 453, gris, 4) + Lg(X(v), 237, X(v), 253, gris, 4)).join('') + T(400, 535, 'losses G (W/K)', { c: gris, s: 34 }) + T(400, 585, 'G did not move, our doubt did', { s: 36 });
}
A['04-frontiere'] = titre('the same quantity can change sides') + Bx(35, 100, 350, 60, ciel, bleu) + Bx(415, 100, 350, 60, peche, rouge) + lot([[210, 143, 'chance']], { c: bleu, s: 38 }) + lot([[590, 143, 'ignorance']], { c: rouge, s: 38 }) + [0, 1].map((i) => Bx(35, 190 + 150 * i, 350, 120, '#f1f5fb', clair) + Bx(415, 190 + 150 * i, 350, 120, '#f1f5fb', clair)).join('') + lot([[210, 240, 'next January’s'], [210, 283, 'weather'], [590, 240, 'last January’s,'], [590, 283, 'not looked up yet'], [210, 390, 'G of a flat'], [210, 433, 'picked at random'], [590, 390, 'G of'], [590, 433, 'your own room']], { s: 34 }) + T(400, 560, 'ask: could I find out?', { s: 42 });
{
  const X = (v) => 470 + (v - 40) * 30, l = [['a limit', 36, 44, bleu], ['one u', 32.16, 47.84, violet], ['k = 2', 36, 44, vert]];
  A['05-dix-pour-cent'] = titre('G = 40 W/K, within 10%') + l.map(([, a, b, c], i) => Bx(30, 105 + 120 * i, 740, 105, i % 2 ? '#fff' : '#f1f5fb', clair, 12) + barre(X(a), X(b), 175 + 120 * i, c)).join('') + lot(l.map(([n], i) => [50, 170 + 120 * i, n]), { a: 'start', s: 38 }) + lot([[X(40), 150, 'always inside'], [X(40), 270, '95% inside'], [X(40), 390, '95% inside']], { s: 30, c: gris }) + lot([32, 36, 40, 44, 48].map((v) => [X(v), 510, `${v}`]), { s: 34 }) + Lg(X(31), 470, X(49), 470, gris, 4) + T(400, 575, 'same words, three readings', { s: 38 });
}
{
  const base = 400, X = (v, x0) => x0 + (v - 40) * 13;
  const cl = suite(-3, 3, 80, (z) => [X(40 + 4 * z, 590), base - 210 * cloche(z)]);
  A['06-loi'] = titre('the distribution says what you know', 38) + Bx(X(36, 200), base - 132, 104, 132, ciel, bleu, 0) + Lg(40, base, 360, base, gris, 4) + plein(cl, lilas) + Ch(cl, violet, 7) + Lg(430, base, 750, base, gris, 4) + lot([[200, 130, 'only limits'], [590, 130, 'an estimate and u']], { s: 36 }) + lot([[X(36, 200), 445, '36'], [X(44, 200), 445, '44'], [X(36, 590), 445, '36'], [X(40, 590), 445, '40'], [X(44, 590), 445, '44']]) + T(395, 500, 'losses G (W/K)', { c: gris, s: 32 }) + T(400, 570, 'G has one value: this is a choice', { s: 40 });
}
A['07-dix'] = titre('move the insulation by 10%') + Bx(60, 120, 300, 150, ciel, bleu) + lot([[210, 185, 'G: 40 → 44'], [210, 235, '+10%']], { s: 42 }) + Fl(375, 195, 445, 195, encre, 8) + Bx(460, 120, 280, 150, menthe, vert) + lot([[600, 185, 'bill'], [600, 240, '+ ? %']], { c: vert, s: 46 }) + Bx(60, 320, 680, 90, '#fff', gris) + T(400, 378, 'free heat: 0 W, 200 W or 300 W', { s: 38 }) + T(400, 500, 'does the free heat soften the blow,', { s: 38 }) + T(400, 550, 'or make it worse?', { s: 38 });
{
  const y = (w) => 470 - w * 0.5;
  A['08-levier'] = titre('10% of the losses, 15% of the bill') + Bx(120, y(600), 170, 300, lilas, violet, 0) + Bx(120, y(660), 170, 30, peche, rouge, 0) + Bx(450, y(200), 170, 100, ciel, bleu, 0) + Bx(450, y(600), 170, 200, menthe, vert, 0) + Bx(450, y(660), 170, 30, peche, rouge, 0) + lot([[205, 330, '600 W'], [535, 280, '400 W'], [535, 432, '200 W']], { s: 40 }) + lot([[305, 164, '+60 W'], [635, 164, '+60 W']], { c: rouge, s: 36, a: 'start' }) + lot([[205, 515, 'losses'], [535, 515, 'heating + free heat']], { s: 34 }) + T(400, 578, '60 / 600 = 10%   but   60 / 400 = 15%', { s: 38 });
}
{
  const l = [['G, ±4 W/K', 8.64], ['outside, ±1.5 °C', 8.64], ['free heat, ±58 W', 8.31]];
  A['09-ordre'] = titre('three doubts, one bill') + l.map(([, v], i) => Bx(360, 115 + 95 * i, v * 22, 62, ciel, bleu, 6)).join('') + Lg(50, 400, 750, 400, gris, 4) + Bx(360, 425, 14.78 * 22, 62, menthe, vert, 6) + lot(l.map(([n], i) => [340, 158 + 95 * i, n]), { a: 'end', s: 34 }) + lot(l.map(([, v], i) => [375 + v * 22, 158 + 95 * i, `€${v.toFixed(2)}`]), { a: 'start', s: 36 }) + T(340, 468, 'together', { a: 'end', c: vert, s: 38 }) + g(375 + 14.78 * 22 - 160, 468, '€14.78', vert, 38) + T(400, 565, 'bill €57.60, u<tspan font-size="28" dy="8">c</tspan><tspan dx="12" dy="-8">= €14.78</tspan>', { s: 40 });
}
{
  const X = (v) => 330 + (v - 40) * 11, l = [['a limit', 48.96, 66.24, bleu, 'always'], ['one u', 40.67, 74.53, violet, '95%'], ['k = 2', 48.96, 66.24, vert, '95%']];
  A['10-lecture'] = titre('“within 10%”: which bill?') + l.map(([, a, b, c], i) => Bx(30, 105 + 110 * i, 740, 95, i % 2 ? '#fff' : '#f1f5fb', clair, 12) + barre(X(a), X(b), 153 + 110 * i, c)).join('') + lot(l.map(([n], i) => [50, 165 + 110 * i, n]), { a: 'start', s: 38 }) + lot(l.map(([, , , , t], i) => [195, 165 + 110 * i, t]), { a: 'start', s: 32, c: gris }) + Lg(X(38), 455, X(78), 455, gris, 4) + lot([40, 50, 60, 70].map((v) => [X(v), 495, `${v}`]), { s: 34 }) + T(X(58), 535, 'bill for January (€)', { c: gris, s: 32 }) + T(400, 583, 'twice as wide, for the same words', { s: 36 });
}
{
  const R = repere(30, 48, 0, 50, { x: 100, y: 100, l: 650, h: 370 }), p = (G) => R.p(G, duree(G));
  const d = 4.458 / 4;
  A['11-courbure'] = titre('heating up: from 8 to 18 °C') + R.axes + Lg(...R.p(31, 17.92 - 9 * d), ...R.p(47.5, 17.92 + 7.5 * d), rouge, 6, '14 12') + Ch(suite(31, 46.03, 200, (G) => p(G)).filter((q) => q[1] >= 100), violet, 8) + [36, 40, 44].map((G) => Pt(...p(G), encre, 12)).join('') + lot([[R.X(36) - 8, R.Y(14.6) - 24, '14.6'], [R.X(40) - 18, R.Y(17.9) - 24, '17.9'], [R.X(44) - 45, R.Y(25.6) - 12, '25.6']], { s: 34 }) + g(130, 140, 'time (h)', encre, 34) + T(500, 160, 'beyond 46: never', { c: violet, s: 36 }) + T(560, 432, 'first-order line', { c: rouge, s: 34 }) + lot([32, 36, 40, 44].map((v) => [R.X(v), 512, `${v}`])) + lot([0, 20, 40].map((v) => [85, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(425, 570, 'losses G (W/K), heater 600 W', { c: gris, s: 34 });
}
A['12-avril'] = titre('a mild April') + Bx(50, 100, 700, 210, ciel, bleu) + lot([[400, 160, 'losses: 40 × 6 = 240 W'], [400, 215, 'free heat: 250 W'], [400, 275, 'heating: off, bill: €0']], { s: 40 }) + T(400, 385, 'first order: €0, give or take €0', { c: rouge, s: 40 }) + T(400, 460, 'G is known to within 10%', { s: 38 }) + T(400, 550, '1,000 draws: how many bills to pay?', { c: vert, s: 40 });
{
  const R = repere(28, 52, -1, 10, { x: 100, y: 110, l: 640, h: 340 }), b = R.Y(-1);
  const c = suite(28, 52, 120, (G) => [R.X(G), b - 150 * cloche((G - 40) / 4)]), s = 250 / 6;
  const droite = [[R.X(s), b], ...suite(s, 52, 60, (G) => [R.X(G), b - 150 * cloche((G - 40) / 4)]), [R.X(52), b]];
  A['13-seuil'] = titre('beyond 41.7, the heating comes back on', 38) + plein(droite, menthe) + Ch(c, bleu, 5) + Ch([R.p(28, 0), R.p(s, 0), R.p(52, facture(52, 14, 250))], violet, 8) + Lg(R.X(28), b, R.X(52), b, gris, 4) + Lg(R.X(s), 200, R.X(s), b, gris, 4, '8 10') + T(265, 240, 'bill: €0', { c: violet, s: 38 }) + T(560, 175, 'a bill to pay', { c: violet, s: 38 }) + T(508, 441, '34%', { c: vert, s: 34 }) + lot([30, 40, 50].map((v) => [R.X(v), 490, `${v}`])) + T(420, 530, 'losses G (W/K)', { c: gris, s: 34 }) + T(400, 582, 'expected 40, but known to within 10%', { s: 36 });
}
{
  const c = Array.from({ length: 30 }, (_, i) => histogramme[2 * i] + histogramme[2 * i + 1]), X = (v) => 420 + v * 2.85;
  A['14-tirages'] = titre('draw, compute, start again') + [0, 1, 2].map((i) => Bx(25, 120 + 120 * i, 315, 80, [ciel, lilas, '#f1f5fb'][i], [bleu, violet, gris][i]) + (i < 2 ? Fl(182, 203 + 120 * i, 182, 236 + 120 * i, encre, 6) : '')).join('') + lot([[182, 171, 'draw the inputs'], [182, 291, 'compute the bill'], [182, 411, '10,000 times']], { s: 34 }) + c.map((v, i) => Bx(X(i * 4), 440 - v * 0.29, 11.4, v * 0.29, vert, '#fff', 0).replace('stroke-width="4"', 'stroke-width="1"')).join('') + Lg(X(0), 440, X(120), 440, gris, 4) + lot([0, 50, 100].map((v) => [X(v), 482, `${v}`])) + T(X(60), 525, 'bill (€)', { c: gris, s: 34 }) + T(400, 582, 'mean €57.7, spread €14.7', { s: 38 });
}
{
  const c = histogramme, X = (v) => 80 + v * 5.4;
  A['15-quantile'] = titre('sort the 10,000 bills, then count') + c.map((v, i) => { const x = i * 2 + 1, d = x > 29.6 && x < 86.8; return Bx(X(i * 2), 400 - v * 0.5, 10.8, v * 0.5, d ? vert : rouge, '#fff', 0).replace('stroke-width="4"', 'stroke-width="1"'); }).join('') + Lg(X(0), 400, X(120), 400, gris, 4) + Lg(X(29.6), 200, X(29.6), 412, encre, 6) + Lg(X(86.8), 200, X(86.8), 412, encre, 6) + lot([[X(29.6), 180, '250th'], [X(86.8) + 10, 180, '9,750th']], { s: 36 }) + lot([[X(29.6), 455, '€29.6'], [X(57.3), 455, '€57.3'], [X(86.8), 455, '€86.8']], { s: 36 }) + T(X(57.3), 500, 'middle one', { c: gris, s: 32 }) + T(400, 570, '95% of the bills are in between', { c: vert, s: 40 });
}
{
  const R = repere(0, 50, 0, 1, { x: 110, y: 110, l: 620, h: 350 });
  const q = suite(-3.2, 1.52, 200, (z) => [Math.min(60, duree(40 + 4 * z)), phi(z)]).filter(([a]) => a <= 50);
  A['16-jamais'] = titre('6 draws in 100 never reach 18 °C') + R.axes + Lg(110, R.Y(0.938), 730, R.Y(0.938), rouge, 5, '14 12') + Ch(q.map(([a, b]) => R.p(a, b)), violet, 8) + Lg(R.X(0), R.Y(0.5), R.X(17.9), R.Y(0.5), vert, 5) + Lg(R.X(17.9), R.Y(0.5), R.X(17.9), R.Y(0), vert, 5) + Lg(R.X(0), R.Y(0.9), R.X(31.5), R.Y(0.9), vert, 5) + Lg(R.X(31.5), R.Y(0.9), R.X(31.5), R.Y(0), vert, 5) + g(R.X(17.9) + 15, 420, '18 h', vert, 36) + g(R.X(31.5) + 15, 420, '31 h', vert, 36) + g(R.X(31.5) + 15, 265, 'nine out of ten', encre, 32) + lot([[95, R.Y(0.5) + 11, '50%'], [95, R.Y(0.9) + 16, '90%']], { a: 'end' }) + lot([0, 20, 40].map((v) => [R.X(v), 500, `${v}`])) + T(420, 545, 'time to heat up (h)', { c: gris, s: 34 }) + T(400, 587, 'infinite mean, finite median', { s: 34 });
}
{
  const X = (v) => 400 + (v - 87) * 150, bande = [grand.rangs[0], grand.rangs[2]].map((k) => traits[k - rang]);
  A['17-erreur-quantile'] = titre('how sure is €86.8?') + T(400, 125, 'sorted bills, near the 9,750th', { s: 36 }) + Bx(X(bande[0]) - 1, 185, X(bande[1]) - X(bande[0]) + 2, 130, menthe, 'none', 0) + traits.filter((v) => v > 84.7 && v < 89.4).map((v) => Lg(X(v), 205, X(v), 295, encre, 2)).join('') + lot([[X(86), 360, '9,719th'], [X(87.7), 360, '9,781st']], { s: 34 }) + lot([[X(86), 402, '€86.0'], [X(87.7), 402, '€87.7']], { c: vert, s: 36 }) + T(400, 480, '9,750 ± 31 ranks', { s: 44 }) + T(400, 560, '100 times more draws: 10 times tighter', { c: gris, s: 36 });
}
{
  const a = normales(250, 2026), b = normales(250, 2027);
  const nuage = (x, rho, c) => { const R = repere(-3.9, 3.9, -3.9, 3.9, { x, y: 130, l: 290, h: 250 }); return Bx(x, 130, 290, 250, '#f7f9fc', clair, 6) + a.map((z, i) => [z, rho * z + Math.sqrt(1 - rho * rho) * b[i]]).map((q) => Pt(...R.p(...q), c, 5)).join(''); };
  A['18-correlees'] = titre('forget the link, and the doubt is wrong', 38) + nuage(75, 0, encre) + nuage(435, 0.9, bleu) + lot([[220, 112, 'no link'], [580, 112, 'linked, ρ = 0.9']], { s: 36 }) + T(400, 422, 'across: losses G; up: capacity C', { c: gris, s: 32 }) + T(400, 480, 'room at 8:00', { s: 36 }) + lot([[220, 535, '9.0 to 12.1 °C']], { s: 42 }) + lot([[580, 535, '10.0 to 11.0 °C']], { c: bleu, s: 42 }) + T(400, 588, '95% intervals; 250 dots drawn', { c: gris, s: 32 });
}
/** Répartition de la loi normale, par la formule d’Abramowitz et Stegun (7.1.26), assez précise pour un dessin. */
function phi(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x), e = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; }
const X3 = [-Math.sqrt(0.6), 0, Math.sqrt(0.6)], W3 = [5 / 18, 8 / 18, 5 / 18], Y3 = X3.map((x) => duree(40 + 4 * x));
const L2 = (x) => (3 * x * x - 1) / 2;
const c = [1, 3, 5].map((k, i) => k * X3.reduce((s, x, j) => s + W3[j] * Y3[j] * [1, x, L2(x)][i], 0));
{
  const R = repere(35.5, 44.5, 10, 28, { x: 110, y: 110, l: 630, h: 350 }), p = (x) => c[0] + c[1] * x + c[2] * L2(x);
  A['19-polynome'] = titre('three simulations, then a polynomial') + R.axes + Ch(suite(-1, 1, 80, (x) => R.p(40 + 4 * x, duree(40 + 4 * x))), violet, 12) + Ch(suite(-1, 1, 80, (x) => R.p(40 + 4 * x, p(x))), vert, 6, '16 12') + X3.map((x, i) => Pt(...R.p(40 + 4 * x, Y3[i]), encre, 14)).join('') + g(135, 145, 'time to heat up (h)', encre, 34) + g(140, 230, 'the simulation', violet, 36) + g(140, 280, 'the polynomial', vert, 36) + lot([36, 40, 44].map((v) => [R.X(v), 505, `${v}`])) + lot([10, 20].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(425, 545, 'losses G (W/K)', { c: gris, s: 34 }) + T(400, 587, 'the polynomial answers at once', { s: 32 });
}
{
  const vig = (x, y, f, k) => { const R = repere(-1, 1, -1.1, 1.1, { x, y, l: 190, h: 150 }); return Bx(x, y, 190, 150, '#f7f9fc', clair, 6) + Lg(x, R.Y(0), x + 190, R.Y(0), gris, 3) + Ch(suite(-1, 1, 60, (v) => R.p(v, f(v))), k, 7); };
  const X = [175, 385, 595];
  A['20-orthogonaux'] = titre('the family follows the distribution', 38) + [() => 1, (v) => v, L2].map((f, i) => vig(X[i], 105, f, bleu)).join('') + [() => 1, (v) => v, (v) => ((3 * v) ** 2 - 1) / 8].map((f, i) => vig(X[i], 335, f, violet)).join('') + Bx(45, 160, 105, 40, ciel, bleu, 0) + Ch(suite(-2.6, 2.6, 60, (z) => [97 + z * 24, 440 - 65 * cloche(z)]), violet, 6) + lot([[270, 295, '1'], [480, 295, 'x'], [690, 295, '(3x² − 1)/2']], { c: bleu, s: 34 }) + lot([[270, 525, '1'], [480, 525, 'z'], [690, 525, 'z² − 1']], { c: violet, s: 34 }) + lot([[97, 245, 'limits']], { c: bleu, s: 32 }) + lot([[97, 485, 'bell']], { c: violet, s: 32 }) + T(400, 582, 'two different ones: mean product 0', { s: 36 });
}
{
  const co = [150, 340, 530, 690], l = X3.map((x, i) => [x.toFixed(3).replace('-', '−'), (40 + 4 * x).toFixed(1), Y3[i].toFixed(2), ['5/18', '8/18', '5/18'][i]]);
  A['21-coefficients'] = titre('three chosen simulations') + l.map((_, i) => Bx(35, 150 + 76 * i, 730, 64, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot(['x', 'G (W/K)', 'time (h)', 'weight'].map((t, i) => [co[i], 130, t]), { c: gris, s: 34 }) + lot(l.flatMap((v, i) => [[co[0], 194 + 76 * i, v[0]], [co[1], 194 + 76 * i, v[1]]]), { c: bleu, s: 38 }) + lot(l.map((v, i) => [co[2], 194 + 76 * i, v[2]]), { c: violet, s: 38 }) + lot(l.map((v, i) => [co[3], 194 + 76 * i, v[3]]), { s: 38 }) + lot([[150, 460, `c₀ = ${c[0].toFixed(2)}`], [400, 460, `c₁ = ${c[1].toFixed(2)}`], [650, 460, `c₂ = ${c[2].toFixed(2)}`]], { c: vert, s: 42 }) + T(400, 550, 'c₀ is the weighted mean of the times', { s: 38 });
}
{
  A['22-lire'] = titre('read the answer on the coefficients') + [70, 310, 550].map((x, i) => Bx(x, 110, 180, 120, i ? lilas : menthe, i ? violet : vert)).join('') + lot([[160, 160, 'c₀'], [400, 160, 'c₁'], [640, 160, 'c₂']], { s: 36, c: gris }) + lot([[160, 212, '18.56'], [400, 212, '4.99'], [640, 212, '1.29']], { s: 44 }) + Fl(160, 240, 160, 320, vert, 7) + Fl(400, 240, 470, 320, violet, 7) + Fl(640, 240, 570, 320, violet, 7) + T(160, 370, 'mean', { c: vert, s: 38 }) + T(160, 420, '18.56 h', { c: vert, s: 44 }) + T(520, 370, '√(4.99²/3 + 1.29²/5)', { c: violet, s: 38 }) + T(520, 420, 'spread: 2.94 h', { c: violet, s: 44 }) + T(400, 540, 'exact values: 18.57 h and 2.97 h', { s: 38 });
}
{
  const R = repereLog(1, 1e4, 1e-5, 10, { z: { x: 130, y: 110, l: 610, h: 350 } }), P = [[2, 0.049], [3, 0.00463], [4, 0.000482], [5, 0.0000532]];
  A['23-comparer'] = titre('one variable, a smooth curve') + R.grille + R.axes + Ch([1, 1e4].map((n) => R.p(n, 2.968 / Math.sqrt(n))), encre, 7) + Ch(P.map((q) => R.p(...q)), vert, 7) + P.map((q) => Pt(...R.p(...q), vert, 11)).join('') + fond(440, 166, 244, 'random draws', encre, 36) + fond(330, 392, 210, 'polynomial', vert, 36) + fond(330, 438, 280, '2 to 5 simulations', vert, 30) + lot([[1, '1'], [100, '100'], [1e4, '10,000']].map(([v, t]) => [R.X(v), 503, t])) + lot([[1, '1'], [0.01, '0.01'], [1e-4, '0.0001']].map(([v, t]) => [118, R.Y(v) + 11, t]), { a: 'end', s: 30 }) + T(430, 543, 'number of simulations', { c: gris, s: 34 }) + T(400, 587, 'error on the mean time (h)', { s: 34 });
}
{
  const l = [['1', '4', '4'], ['3', '20', '64'], ['10', '286', '1,048,576']];
  A['24-limites'] = titre('more inputs, many more terms') + l.map((_, i) => Bx(35, 180 + 80 * i, 730, 68, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot([[130, 120, 'uncertain'], [130, 158, 'inputs'], [390, 120, 'terms,'], [390, 158, 'degree 3'], [630, 120, 'simulations,'], [630, 158, 'full grid of 4']], { c: gris, s: 32 }) + lot(l.map((v, i) => [130, 228 + 80 * i, v[0]]), { c: bleu, s: 42 }) + lot(l.map((v, i) => [390, 228 + 80 * i, v[1]]), { s: 42 }) + lot(l.map((v, i) => [630, 228 + 80 * i, v[2]]), { c: rouge, s: 42 }) + T(400, 490, 'and a kink, like April’s, ruins it:', { s: 38 }) + T(400, 545, '4 to 20 simulations: 2 to 9% wrong', { c: rouge, s: 38 });
}
{
  const X = (v) => 130 + (v - 20) * 7.9, l = [['only G, as a limit', 48.96, 66.24, bleu, '49 to 66'], ['only G, one u', 40.67, 74.53, violet, '41 to 75'], ['G, weather and free heat', 29.6, 86.8, vert, '30 to 87']];
  A['25-reponse'] = titre('and the bill?') + l.map(([, a, b, k], i) => barre(X(a), X(b), 190 + 115 * i, k, 11)).join('') + lot(l.map(([t], i) => [60, 142 + 115 * i, t]), { a: 'start', s: 34 }) + lot(l.map(([, , , , t], i) => [745, 142 + 115 * i, `€${t}`]), { a: 'end', s: 36 }) + Lg(X(20), 475, X(95), 475, gris, 4) + [[165, 218], [280, 333], [395, 475]].map(([a, b]) => Lg(X(57.6), a, X(57.6), b, gris, 3, '6 10')).join('') + lot([20, 40, 60, 80].map((v) => [X(v), 515, `${v}`]), { s: 34 }) + T(400, 575, 'January, 20 °C inside, €0.20 per kWh', { c: gris, s: 34 });
}
{
  const l = [['36', '0.2%', 0.2], ['40', '3%', 2.9], ['44', '14%', 14.3]];
  A['26-depasser'] = titre('will the bill go above €80?') + T(400, 125, 'all draws: 7 in 100', { s: 42 }) + T(400, 190, 'G is fixed, the rest changes yearly:', { c: gris, s: 36 }) + Lg(130, 450, 700, 450, gris, 5) + l.map(([, , v], i) => Bx(170 + 180 * i, 450 - v * 13, 120, Math.max(4, v * 13), i === 2 ? peche : ciel, i === 2 ? rouge : bleu, 4)).join('') + lot(l.map(([, t, v], i) => [230 + 180 * i, 435 - v * 13, t]), { s: 40 }) + lot(l.map(([t], i) => [230 + 180 * i, 495, `G = ${t}`]), { s: 34 }) + T(400, 565, 'same risk every January, not 7 in 100', { s: 36 });
}
A['27-pas-compte'] = titre('what the interval does not count') + [0, 1, 2, 3].map((i) => Bx(40, 105 + 95 * i, 720, 80, i % 2 ? '#fff' : '#f1f5fb', clair, 12)).join('') + lot(['set to 21 °C, not 20', 'price up by 10%', 'a window left ajar', 'a model that is wrong'].map((t, i) => [70, 158 + 95 * i, t]), { a: 'start', s: 38 }) + lot(['+ €5.76', '+ €5.76', '?', '?'].map((t, i) => [730, 158 + 95 * i, t]), { a: 'end', c: rouge, s: 40 }) + T(400, 555, 'write this list next to the result', { s: 38 });
A['28-choisir'] = titre('which method?') + [['small gaps, almost a line', 'first order', vert], ['a kink, a limit, big gaps', 'random draws', encre], ['smooth, few inputs, slow code', 'polynomial chaos', violet]].map(([a, b, k], i) => Bx(35, 105 + 125 * i, 730, 108, '#f7f9fc', k, 12) + g(60, 148 + 125 * i, a) + T(740, 195 + 125 * i, `→ ${b}`, { a: 'end', s: 38, c: k })).join('') + T(400, 535, 'not sure? check at ±2u,', { s: 38 }) + T(400, 582, 'then compare with draws', { s: 38 });
export default A;
