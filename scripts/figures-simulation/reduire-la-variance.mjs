// Schémas de la leçon « Réduire la variance ». Courbes calculées avec le simulateur ; tirages montrés : ceux des programmes et du script de référence.
// Couleurs constantes : entrées en bleu, formule simple en violet, technique en vert, hasard simple en gris, ce qui échoue en rouge.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, halo } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/reduire-la-variance.json' with { type: 'json' };
import { detaille } from '../../src/lib/simulateurs/lecons/reduire-la-variance.ts';

const A = {}, { cartes: K, images: I } = python;
const titre = (t, s = 40) => T(400, 58, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 575, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const plein = (pts, c, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
const barre = (x1, x2, y, c, e = 9) => Lg(x1, y, x2, y, c, e) + Lg(x1, y - 16, x1, y + 16, c, e) + Lg(x2, y - 16, x2, y + 16, c, e);
const MOYENNE_U = 3.28; // kWh, moyenne du jour de mi-saison
const cloche = (z) => Math.exp((-z * z) / 2);

A['01-gain'] = titre('the same precision, 100 times cheaper?') + Bx(40, 105, 720, 150, '#f1f5fb', gris) + Bx(40, 300, 720, 150, menthe, vert) + lot([[60, 165, '10,000 simulations, plain draws'], [60, 225, '12.25 / √10,000 = €0.12']], { a: 'start', s: 40 }) + lot([[60, 360, '100 simulations, spread ÷ 10'], [60, 420, '1.225 / √100 = €0.12']], { a: 'start', s: 40, c: vert }) + T(400, 515, 'spread ÷ 10 = variance ÷ 100', { s: 40 }) + bas('gain wanted: 100', vert, 40);
{
  const c = (x, t, l, y, co, f) => Bx(x, 100, 340, 280, f, co) + T(x + 170, 150, t, { c: co, s: 38 }) + lot(l.map((v, i) => [x + 170, 205 + 45 * i, v]), { s: 34 }) + T(x + 170, 360, y, { c: co, s: 46 });
  A['02-opposes'] = titre('one draw, and its opposite') + c(40, 'a harsh month', ['losses 44 W/K', 'outside 3.5 °C', 'free heat 150 W'], '€83.08', rouge, peche) + c(420, 'its opposite', ['losses 36 W/K', 'outside 6.5 °C', 'free heat 250 W'], '€43.31', bleu, ciel) + Fl(210, 390, 340, 455, encre, 6) + Fl(590, 390, 460, 455, encre, 6) + T(400, 505, 'pair mean: €63.19', { c: vert, s: 44 }) + bas('true mean: €62.10', encre, 38);
}
{
  const R = repere(20, 110, 20, 110, { x: 110, y: 95, l: 400, h: 370 });
  // Couples de tirages opposés, faits avec les 100 tirages du programme 07 : la facture, et celle du mois opposé.
  A['03-paire'] = titre('high here, low there') + R.axes + I.paires.map(([a, b]) => Pt(...R.p(a, b), vert, 7)).join('') + lot([20, 60, 100].map((v) => [R.X(v), 505, `${v}`])) + lot([20, 60, 100].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(310, 545, 'bill of the draw (€)', { c: gris, s: 32 }) + lot([[530, 130, 'bill of'], [530, 170, 'the opposite (€)']], { c: gris, a: 'start', s: 32 }) + lot([[530, 270, 'ρ = −0.9845'], [530, 340, 'gain:'], [530, 385, '1 / (1 + ρ)'], [530, 430, '≈ 64']], { c: vert, a: 'start', s: 40 }) + T(400, 590, '100 pairs drawn', { s: 30 });
}
{
  const R = repere(3, 27, 0, 12, { x: 90, y: 110, l: 640, h: 330 }), e = (t) => 0.024 * Math.abs(40 * (20 - t) - 200);
  const p = (t) => R.p(t, e(t));
  A['04-en-u'] = titre('mid-season: both opposites are dear') + R.axes + Ch([p(3), p(15), p(27)], violet, 8) + [9, 21].map((t) => Pt(...p(t), rouge, 14)).join('') + Lg(...p(9), ...p(21), rouge, 5, '12 10') + Lg(...R.p(3, MOYENNE_U), ...R.p(27, MOYENNE_U), vert, 5, '4 12') + T(R.X(5.6), 330, 'heating', { c: violet, s: 34 }) + T(R.X(24.6), 330, 'cooling', { c: violet, s: 34 }) + T(R.X(15), R.Y(e(9)) - 18, 'pair: too high', { c: rouge, s: 34 }) + T(R.X(15), R.Y(MOYENNE_U) - 16, 'true mean', { c: vert, s: 32 }) + lot([5, 15, 25].map((v) => [R.X(v), 482, `${v}`])) + lot([0, 5, 10].map((v) => [75, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(410, 522, 'outside (°C)', { c: gris, s: 32 }) + T(110, 105, 'energy of the day (kWh)', { a: 'start', c: gris, s: 32 }) + bas('gain 0.51: worse than plain draws', rouge);
}
{
  const X = (v) => 690 + v * 66, [s, sm] = K.communs.essai_separes, [m, mm] = K.communs.essai;
  A['05-communs'] = titre('insulate, or lower the thermostat?') + Lg(X(-9.6), 420, X(0.9), 420, gris, 4) + lot([-9, -6, -3, 0].map((v) => [X(v), 465, v ? `−${-v}` : '0'])) + Lg(X(0), 110, X(0), 420, encre, 5, '12 10') + barre(X(s - sm), X(s + sm), 210, gris) + Pt(X(s), 210, gris, 13) + barre(X(m - mm), X(m + mm), 350, vert) + T(60, 165, 'separate draws: −5.5 ± 3.1', { c: gris, a: 'start', s: 36 }) + T(60, 310, 'the same draws: −2.99 ± 0.14', { c: vert, a: 'start', s: 36 }) + T(400, 510, 'difference between the two bills (€)', { c: gris, s: 32 }) + bas('100 draws, 95% margins');
}
A['06-controle'] = titre('a simple formula as a witness') + Bx(40, 100, 720, 165, lilas, violet) + Bx(40, 300, 720, 165, ciel, bleu) + lot([[60, 155, 'formula: exact mean €57.60'], [60, 200, 'on our 100 draws: €57.26'], [60, 245, 'these draws are €0.34 too low']], { a: 'start', s: 38, c: violet }) + lot([[60, 355, 'simulation, same 100 draws: €61.79'], [60, 400, 'probably a little low too'], [60, 445, 'corrected: €62.07']], { a: 'start', s: 38, c: bleu }) + bas('same draws, same bad luck', encre, 40);
{
  const R = repere(20, 100, 20, 100, { x: 110, y: 95, l: 620, h: 370 }), b = 0.833, my = 61.79, mm = 57.26;
  const l = (m) => my + b * (m - mm);
  A['07-pente'] = titre('the slope b says how much to correct') + R.axes + I.controle.filter(([m, y]) => m >= 20 && m <= 100 && y <= 100).map(([m, y]) => Pt(...R.p(m, y), bleu, 7)).join('') + Ch([R.p(22, l(22)), R.p(98, l(98))], vert, 6) + lot([20, 60, 100].map((v) => [R.X(v), 505, `${v}`])) + lot([20, 60, 100].map((v) => [95, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 545, 'simple formula M (€)', { c: violet, s: 34 }) + T(135, 125, 'simulation Y (€)', { a: 'start', c: bleu, s: 34 }) + T(690, 400, 'slope b = 0.833', { a: 'end', c: vert, s: 40 }) + T(400, 590, 'the 100 draws of the program', { s: 30 });
}
{
  const R = repere(0, 1, 0, 60, { x: 100, y: 100, l: 630, h: 360 }), g = (x) => 1 / (1 - x * x);
  A['08-gain-rho'] = titre('a close formula, a large gain') + R.axes + Ch(suite(0, 0.9915, 300, (x) => R.p(x, g(x))).filter((p) => p[1] >= 100), vert, 8) + [0.5, 0.9, K.rho].map((x) => Pt(...R.p(x, g(x)), encre, 12)).join('') + lot([[R.X(0.5), R.Y(g(0.5)) - 26, '1.3'], [R.X(0.9) - 25, R.Y(g(0.9)) - 24, '5.3'], [R.X(K.rho) - 100, R.Y(g(K.rho)) + 10, 'ours: 26']], { s: 36 }) + lot([[R.X(0), 500, '0'], [R.X(0.5), 500, '0.5'], [R.X(1), 500, '1']]) + lot([0, 20, 40, 60].map((v) => [85, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(415, 540, 'correlation ρ between M and Y', { c: gris, s: 32 }) + T(130, 130, 'gain', { a: 'start', c: vert, s: 38 }) + T(400, 590, 'for a gain of 100: ρ = 0.995', { s: 34 });
}
{
  const l = K.biais, y = (i) => 215 + 95 * i;
  A['09-biais'] = titre('slope found on the same draws') + lot([[150, 140, 'draws'], [380, 140, 'mean shift'], [628, 140, 'true mean inside']], { c: gris, s: 34 }) + l.map((_, i) => Bx(40, y(i) - 55, 720, 80, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot(l.flatMap(([n, b], i) => [[150, y(i), `${n}`], [380, y(i), `−€${(-b).toFixed(2)}`]]), { s: 42 }) + lot(l.slice(0, 2).map(([, , , c], i) => [640, y(i), `${c}%`]), { s: 42, c: rouge }) + T(640, y(2), `${l[2][3]}%`, { s: 42, c: vert }) + T(400, 500, '“95%” intervals, tried thousands of times', { c: gris, s: 34 }) + bas('small shift; few draws, margins too narrow');
}
{
  const X = (v) => 400 + (v - 63) * 130;
  A['10-moyenne-connue'] = titre('a wrong mean, a wrong answer') + lot([[400, 140, 'mean of the formula: 57.60']], { c: vert, s: 38 }) + barre(X(61.54), X(62.6), 190, vert) + T(765, 285, 'typed by mistake: 60.48', { a: 'end', c: rouge, s: 38 }) + barre(X(63.94), X(65), 335, rouge) + Lg(X(62.1), 160, X(62.1), 410, encre, 5, '12 10') + Lg(X(60.4), 410, X(65.6), 410, gris, 4) + lot([61, 62, 63, 64, 65].map((v) => [X(v), 455, `${v}`])) + T(400, 500, 'mean bill (€), true value: 62.10', { c: gris, s: 32 }) + bas('the margin did not move: no warning', rouge, 38);
}
{
  const R = repere(24, 62, -4, 11, { x: 90, y: 95, l: 660, h: 370 });
  const ligne = suite(900 / 24, 62, 80, (G) => R.p(G, 20 - 900 / G));
  const dans = ([G, t]) => G > 24 && G < 62 && t > -4 && t < 11;
  const axes = R.axes + lot([30, 40, 50, 60].map((v) => [R.X(v), 505, `${v}`])) + lot([0, 5, 10].map((v) => [75, R.Y(v) + 11, `${v}`]), { a: 'end' }) + T(420, 545, 'losses G (W/K)', { c: gris, s: 32 });
  const region = plein([...ligne, R.p(62, -4)], peche) + Ch(ligne, rouge, 5);
  const limite = lot([[R.X(61), R.Y(-1.6), 'over 700 W']], { c: rouge, a: 'end', s: 34 });
  A['11-rare'] = titre('10 draws out of 10,000 land there') + region + axes + I.naif.filter(dans).map((p) => Pt(...R.p(...p), gris, 5)).join('') + halo(limite) + T(110, 122, 'outside (°C)', { a: 'start', c: gris, s: 32 }) + T(400, 590, 'the first 300 draws: none beyond the limit', { s: 32 });
  A['12-importance'] = titre('aim at the zone that matters') + region + axes + I.naif.filter(dans).slice(0, 150).map((p) => Pt(...R.p(...p), clair, 5)).join('') + I.bon.filter(dans).map((p) => Pt(...R.p(...p), vert, 5)).join('') + Pt(...R.p(49, 1.6), encre, 13) + T(110, 122, 'outside (°C)', { a: 'start', c: gris, s: 32 }) + T(745, 122, 'dot: 49 W/K, 1.6 °C', { a: 'end', s: 32 }) + T(400, 590, 'about half the draws are over 700 W', { c: vert, s: 34 });
}
{
  const X = (v) => 80 + (v + 4) * 64, f = (z) => 250 * cloche(z), g = (z) => 250 * cloche(z - 3), y = 400;
  A['13-poids'] = titre('each draw carries a weight') + Lg(60, y, 750, y, gris, 4) + Ch(suite(-4, 6.4, 160, (z) => [X(z), y - f(z)]), bleu, 7) + Ch(suite(-4, 6.4, 160, (z) => [X(z), y - g(z)]), vert, 7) + T(X(0) - 40, 135, 'true density f', { c: bleu, s: 36 }) + T(X(3) + 50, 135, 'our density g', { c: vert, s: 36 }) + Lg(X(3), y - g(3), X(3), y, encre, 5, '8 8') + Pt(X(3), y - g(3), vert, 12) + Pt(X(3), y - f(3), bleu, 12) + T(400, 470, 'weight = f / g', { s: 46 }) + bas('drawn too often here, so it counts for little', encre, 34);
}
{
  const X = (v) => 400 + v * 82, y = 330, f = (z) => 86 * cloche(z), g = (z) => 215 * cloche(z / 0.4);
  A['14-trop-etroite'] = titre('drawing too narrowly') + Ch(suite(-4, 4, 160, (z) => [X(z), y - f(z)]), bleu, 7) + Ch(suite(-4, 4, 260, (z) => [X(z), y - g(z)]), rouge, 7) + Lg(60, y, 740, y, gris, 4) + lot([[X(-1.9), 250, 'needed']], { c: bleu, s: 36 }) + T(X(1.55), 140, 'drawn', { c: rouge, s: 36 }) + lot([[X(-2.7), 375, 'huge weights'], [X(2.7), 375, 'huge weights']], { c: rouge, s: 34 }) + lot([[400, 445, 'one run: 5.5 ± 0.8 (95%), truth 6.76'], [400, 495, '“95%” interval right in 61% of runs']], { s: 36 }) + bas('every miss was too low', rouge, 38);
}
{
  const p = (i, h) => Bx(70 + i * 27, 230 - h, 20, h, h > 100 ? rouge : vert, 'none', 3);
  const egaux = [38, 52, 44, 60, 35, 48, 55, 41, 50, 46, 39, 57], un = [6, 9, 4, 120, 5, 8, 6, 4, 9, 7, 5, 6];
  A['15-taille-efficace'] = titre('how many draws really count?') + egaux.map((h, i) => p(i, h)).join('') + un.map((h, i) => p(i, h).replace(`x="${r(70 + i * 27)}"`, `x="${r(430 + i * 27)}"`)).join('') + Lg(60, 232, 385, 232, gris, 4) + Lg(420, 232, 750, 232, gris, 4) + lot([[225, 275, 'balanced weights'], [588, 275, 'one dominates']], { s: 34 }) + Bx(40, 320, 720, 175, '#f1f5fb', clair) + lot([[60, 370, 'plain draws'], [60, 420, 'ours, well chosen'], [60, 470, 'ours, too narrow']], { a: 'start', s: 36 }) + lot([[740, 370, '10 of 10,000'], [740, 420, '208 of 1,000']], { a: 'end', s: 36 }) + T(740, 470, '143 of 1,000', { a: 'end', s: 36, c: rouge }) + bas('143 looks fine, yet that run was wrong', rouge);
}
{
  const X = (v) => 60 + (v + 2) * 20, y = 340, h = (m) => suite(-2, 34, 160, (t) => [X(t), y - 180 * cloche((t - m) / 4)]);
  A['16-oubliee'] = titre('two ways to be extreme') + plein([[X(-2), y], ...suite(-2, 0, 20, (t) => [X(t), y - 200]), [X(0), y]], peche) + plein([[X(30), y], ...suite(30, 34, 20, (t) => [X(t), y - 200]), [X(34), y]], peche) + Ch(h(15), bleu, 6) + Ch(h(2.2), vert, 7) + Lg(X(-2), y, X(34), y, gris, 4) + lot([0, 15, 30].map((v) => [X(v), 382, `${v}`])) + T(X(15), 420, 'outside (°C)', { c: gris, s: 32 }) + T(X(2.2) + 28, 140, 'drawn', { c: vert, s: 36 }) + T(X(15), 140, 'real days', { c: bleu, s: 36 }) + T(X(30) - 8, 215, 'forgotten', { c: rouge, s: 36 }) + lot([[400, 475, 'found: 2.7 ± 0.3 per 10,000 (95%)'], [400, 520, 'truth: 3.95']], { s: 36 }) + bas('effective size 196: no alarm', rouge);
}
{
  const q = [-3.2, -1.15035, -0.67449, -0.31864, 0, 0.31864, 0.67449, 1.15035, 3.2], X = (z) => 400 + z * 105, y = 390;
  A['17-strates'] = titre('one draw in every slice') + q.slice(0, 8).map((a, i) => plein([[X(a), y], ...suite(a, q[i + 1], 30, (z) => [X(z), y - 260 * cloche(z)]), [X(q[i + 1]), y]], i % 2 ? ciel : lilas)).join('') + Ch(suite(-3.2, 3.2, 120, (z) => [X(z), y - 260 * cloche(z)]), bleu, 6) + I.tranches.map((z) => Pt(X(z), y - 18, vert, 11)).join('') + Lg(60, y, 740, y, gris, 4) + lot([[X(-2), 440, '2'], [X(0), 440, '5'], [X(2), 440, '8']]) + T(400, 485, 'outside temperature (°C)', { c: gris, s: 34 }) + T(660, 160, '8 slices,', { s: 36 }) + T(660, 205, '12.5% each', { s: 36 }) + bas('never eight mild months in a row', vert, 38);
}
const carre = (x, y, l) => Bx(x, y, l, l, '#fff', gris, 0);
{
  const [x, y, l] = [60, 100, 400], p = I.latin;
  A['18-latin'] = titre('one point per column, one per row') + p.map(([a]) => Bx(x + Math.floor(8 * a) * l / 8, y + l + 14, l / 8 - 6, 12, vert, 'none', 2)).join('') + p.map(([, b]) => Bx(x - 26, y + l - (Math.floor(8 * b) + 1) * l / 8 + 3, 12, l / 8 - 6, vert, 'none', 2)).join('') + Array.from({ length: 9 }, (_, i) => Lg(x + i * l / 8, y, x + i * l / 8, y + l, clair, 3) + Lg(x, y + i * l / 8, x + l, y + i * l / 8, clair, 3)).join('') + p.map(([a, b]) => Pt(x + a * l, y + l - b * l, bleu, 12)).join('') + T(260, 575, 'input 1', { c: gris, s: 34 }) + lot([[500, 140, 'input 2:'], [500, 180, 'the height']], { a: 'start', c: gris, s: 34 }) + lot([[500, 280, '8 points'], [500, 325, '8 columns used'], [500, 370, '8 rows used']], { a: 'start', c: vert, s: 38 }) + lot([[500, 450, 'but 56 of 64'], [500, 490, 'boxes are empty']], { a: 'start', s: 34 });
}
{
  A['19-additive'] = titre('when does the hypercube shine?') + Bx(40, 100, 720, 200, menthe, vert) + Bx(40, 330, 720, 170, peche, rouge) + lot([[400, 155, 'the effects add up'], [400, 215, 'January bill: 99.4%']], { c: vert, s: 42 }) + T(400, 270, '100 points: gain 120', { s: 40 }) + lot([[400, 385, 'only the pair matters'], [400, 435, '(u − ½) × (v − ½)']], { c: rouge, s: 42 }) + T(400, 482, 'gain 1', { s: 40 }) + bas('the gain belongs to the problem');
}
{
  const c = (x, p, co) => carre(x, 105, 330) + p.map(([a, b]) => Pt(x + a * 330, 435 - b * 330, co, 7)).join('');
  A['20-sobol'] = titre('64 points: random, or Sobol’') + c(50, I.hasard, gris) + c(420, I.sobol, vert) + lot([[215, 480, 'clumps and holes']], { c: gris, s: 36 }) + T(585, 480, 'evenly spread', { c: vert, s: 36 }) + bas('64 = 2 × 2 × 2 × 2 × 2 × 2, keep a power of 2', encre, 34);
}
{
  const X = (v) => 400 + (v - 62.1) * 520, s = I.series;
  A['21-brouillage'] = titre('eight scrambles, eight answers') + s.map((v, i) => Lg(X(61.6), 125 + 30 * i, X(62.65), 125 + 30 * i, clair, 3) + Pt(X(v), 125 + 30 * i, vert, 11)).join('') + Lg(X(61.6), 375, X(62.65), 375, gris, 4) + lot([61.8, 62.1, 62.4].map((v) => [X(v), 415, v.toFixed(1)])) + T(400, 455, 'mean bill (€)', { c: gris, s: 32 }) + T(400, 515, '8 × 32 simulations: 62.19 ± 0.19 (95%)', { c: vert, s: 36 }) + bas('count 8 answers, not 256 points', encre, 38);
}
{
  const l = K.dimension.filter(([d]) => d !== 6), y = (i) => 205 + 65 * i;
  A['22-limites'] = titre('where the advantage shrinks') + Bx(40, 90, 720, 280, '#f1f5fb', clair) + lot([[60, 140, 'inputs'], ...l.map(([d], i) => [60, y(i), `${d}`])], { a: 'start', s: 36 }) + lot([[470, 140, 'random'], ...l.map(([, m], i) => [470, y(i), `${m.toFixed(2)}%`])], { a: 'end', s: 36, c: gris }) + lot([[735, 140, 'Sobol’'], ...l.map(([, , q], i) => [735, y(i), q < 0.005 ? 'under 0.01%' : `${q.toFixed(2)}%`])], { a: 'end', s: 36, c: vert }) + T(400, 415, 'smooth function, 4,096 points, usual error', { c: gris, s: 32 }) + lot([[400, 480, 'the pond: in or out, a sudden jump']], { s: 36 }) + T(400, 530, '62.5 m² random, 8.5 m² Sobol’', { s: 36 }) + bas('still better here, but by much less', encre, 34);
}
A['23-autre-probleme'] = titre('same techniques, another problem') + Bx(40, 100, 345, 260, menthe, vert) + Bx(415, 100, 345, 260, lilas, violet) + lot([[212, 150, 'January'], [587, 150, 'mid-season']], { s: 38 }) + Ch([[80, 330], [345, 195]], vert, 9) + Ch([[455, 195], [587, 330], [720, 195]], violet, 9) + lot([[400, 420, 'opposite draws?'], [400, 465, 'control variate?'], [400, 510, 'Latin hypercube?']], { s: 38 }) + bas('which band is narrowest in mid-season?', bleu);
{
  const R = repereLog(10, 1000, 1, 10, { ly: false, z: { x: 60, y: 100, l: 680, h: 320 } }), b = (lo, g, hi, y, c) => barre(R.X(lo), R.X(hi), y, c) + Pt(R.X(g), y, c, 14);
  A['24-repeter'] = titre('a gain has its own margin') + [10, 100, 1000].map((v) => Lg(R.X(v), 100, R.X(v), 420, clair, 4)).join('') + b(83, 101, 122, 180, vert) + b(279, 340, 413, 280, bleu) + `<path d="M${r(R.X(270))} 334l15 16l-15 16l-15 -16Z" fill="${encre}"/>` + halo(T(R.X(238), 362, '4,000 runs: 270', { a: 'end', s: 34 })) + halo(T(R.X(75), 192, 'Latin hypercube 101', { a: 'end', c: vert, s: 34 })) + halo(T(R.X(250), 292, 'Sobol’ 340', { a: 'end', c: bleu, s: 34 })) + Lg(60, 420, 740, 420, gris, 4) + lot([[R.X(10) + 10, 460, '10'], [R.X(100), 460, '100'], [R.X(1000) - 20, 460, '1,000']]) + T(400, 505, 'gain, × 10 at each line', { c: gris, s: 32 }) + bas('400 runs of 64 simulations each, 95% margins', encre, 34);
}
A['25-cout'] = titre('count everything, in simulations') + Bx(40, 100, 720, 120, '#f1f5fb', gris) + Bx(40, 245, 720, 120, menthe, vert) + Bx(40, 390, 720, 120, peche, rouge) + lot([[60, 175, 'plain draws'], [60, 320, 'one Latin hypercube'], [60, 465, 'measuring its gain']], { a: 'start', s: 38 }) + lot([[740, 175, '10,000']], { a: 'end', s: 46 }) + T(740, 320, '100', { a: 'end', s: 46, c: vert }) + T(740, 465, '400 × 64 = 25,600', { a: 'end', s: 38, c: rouge }) + bas('so measure the gain on a cheap model', encre, 38);
A['26-reponse'] = titre('January: yes, with conditions') + Bx(40, 95, 720, 115, '#f1f5fb', gris) + Bx(40, 230, 720, 115, menthe, vert) + lot([[60, 143, '10,000 simulations'], [60, 188, 'plain draws'], [60, 278, '100 simulations'], [60, 323, 'one Latin hypercube']], { a: 'start', s: 36 }) + T(740, 170, '€0.12', { a: 'end', s: 52 }) + T(740, 305, '€0.11', { a: 'end', s: 52, c: vert }) + T(400, 390, 'actual error (standard deviation)', { c: gris, s: 32 }) + lot([[400, 450, 'if: 3 inputs, no jumps,'], [400, 495, 'effects that add up']], { s: 36 }) + bas('but one hypercube alone gives no margin', rouge);
{
  const y = (i) => 215 + 105 * i, f = ['#f1f5fb', peche, menthe], c = [gris, rouge, vert];
  A['27-marge'] = titre('and with a margin?') + [0, 1, 2].map((i) => Bx(40, y(i) - 62, 720, 92, f[i], c[i], 12)).join('') + lot([[60, y(0), 'plain draws'], [60, y(1), 'Latin, 4 × 25'], [60, y(2), 'Sobol’, 8 × 32']], { a: 'start', s: 38 }) + lot([[525, y(0), '10,000'], [525, y(1), '100'], [525, y(2), '256']], { a: 'end', s: 40 }) + lot([[735, y(0), '± 0.24']], { a: 'end', s: 42 }) + T(735, y(1), '± 0.45', { a: 'end', s: 42, c: rouge }) + T(735, y(2), '± 0.19', { a: 'end', s: 42, c: vert }) + lot([[450, 128, 'simulations'], [660, 128, '95%, in €']], { c: gris, s: 32 }) + T(400, 515, 'same margin or better:', { s: 38 }) + bas('about 40 times fewer simulations', vert, 38);
}
{
  const l = [['compare two designs', 'the same draws'], ['a good simple formula', 'control variate'], ['always up, or always down', 'opposite draws'], ['effects that add up', 'Latin hypercube'], ['few inputs, smooth', 'Sobol’, scrambled'], ['a rare event', 'importance sampling']];
  A['28-choisir'] = titre('which one for me?') + l.map((_, i) => Bx(30, 92 + 72 * i, 740, 64, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot(l.map(([a], i) => [48, 136 + 72 * i, a]), { a: 'start', s: 31 }) + lot(l.map(([, b], i) => [752, 136 + 72 * i, b]), { a: 'end', s: 31, c: vert }) + bas('then check: several series, new seeds', encre, 38);
}
export default A;
