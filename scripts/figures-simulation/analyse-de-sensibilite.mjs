// Schémas de la leçon « Analyse de sensibilité ». Nombres : référence Python.
// Couleurs constantes : pertes G en bleu, dehors T_d en rouge, chaleur gratuite Q en vert, réglage T_c en violet, capacité C en gris.
import fs from 'node:fs';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, boite } from './outils.mjs';

const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/analyse-de-sensibilite.json', import.meta.url), 'utf8'));
const F = {};
const titre = (t, k = 40) => T(400, 56, t, { s: k });
const bas = (t, k = 34, c = encre) => T(400, 570, t, { s: k, c });
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const COUL = [bleu, rouge, vert, violet, gris];
const NOMS = ['losses G', 'outside T_d', 'free heat Q', 'setting T_c', 'capacity C'];
/** Barres horizontales : [nom, valeur, texte, couleur]. */
const barres = (l, max, { x = 290, y = 120, pas = 78, l: large = 360, h = 46, s = 32 } = {}) =>
  l.map(([, v, , c], i) => Bx(x, y + i * pas, Math.max(3, (v / max) * large), h, c, 'none', 6)).join('') +
  lot(l.map(([n], i) => [x - 16, y + i * pas + 34, n]), { s, a: 'end' }) + lot(l.map(([, v, t], i) => [x + Math.max(3, (v / max) * large) + 14, y + i * pas + 34, t]), { s, a: 'start' });
/** Tableau : largeurs données par les abscisses, première colonne à gauche. */
const table = (xs, entetes, lignes, { y = 125, pas = 62, s = 32, couleurs = [] } = {}) =>
  lignes.map((_, i) => Bx(25, y + 18 + pas * i, 750, pas - 8, i % 2 ? '#fff' : '#f1f5fb', clair, 9)).join('') +
  lot(entetes.map((t, j) => [xs[j], y, t]).filter((e) => e[2]), { c: gris, s: 30 }) +
  lot(lignes.map((l, i) => [45, y + 18 + pas * i + pas / 2 + 7, l[0]]), { s, a: 'start' }) +
  lignes.map((l, i) => i).filter((i) => couleurs[i]).map((i) => Bx(28, y + 21 + pas * i, 9, pas - 14, couleurs[i], 'none', 3)).join('') +
  lot(lignes.flatMap((l, i) => l.slice(1).map((v, j) => [xs[j + 1], y + 18 + pas * i + pas / 2 + 7, v])), { s });

F['01-situation'] = titre('one measurement: which one?') +
  table([400, 400, 640], ['', 'best guess', 'spread'], [['losses G', '40 W/K', '4'], ['outside T_d', '14 °C', '1.5'], ['free heat Q', '250 W', '150 to 350'], ['setting T_c', '20 °C', '0.5'], ['capacity C', '1.44 MJ/K', '0.144']], { couleurs: COUL }) +
  T(400, 505, '100 identical rooms, next April', { s: 34 }) + bas('spread: standard deviation, or range', 30, gris);
{
  const R = repere(30, 50, 25, 90, { x: 110, y: 100, l: 580, h: 340 }), f = (G) => 0.144 * (G * 15 - 200);
  F['02-pente'] = titre('slope: move one knob a little') + R.axes + Ch([R.p(30, f(30)), R.p(50, f(50))], bleu, 7) + Pt(...R.p(40, 57.6), bleu, 14) +
    Lg(...R.p(40, 57.6), ...R.p(44, 57.6), encre, 5) + Fl(R.X(44), R.Y(57.6), R.X(44), R.Y(f(44)), encre, 6) + T(R.X(42), R.Y(57.6) + 38, '+4', { s: 34 }) + T(R.X(44) + 16, R.Y(60), '+€8.64', { s: 36, a: 'start' }) +
    T(R.X(39.6), R.Y(61), '€57.60', { s: 34, a: 'end' }) + lot([30, 40, 50].map((v) => [R.X(v), 478, v]), { c: gris, s: 30 }) + T(400, 520, 'losses G (W/K)', { c: bleu, s: 32 }) + bas('8.64 / 4 = €2.16 per W/K');
}
F['03-relative'] = titre('1% more in: how many % out?') + barres([['G', 1.5, '1.5', bleu], ['T_c', 2, '2.0', violet], ['T_d in °C', 0.5, '−0.5', rouge], ['T_d in kelvin', 2.6, '−27.8', rouge]], 2.6, { x: 300, y: 125, pas: 82, l: 330 }) +
  Lg(540, 360, 560, 428, '#fff', 9) + Lg(556, 360, 576, 428, '#fff', 9) + T(400, 500, 'same weather, two answers', { c: rouge, s: 38 }) + bas('January bill, €57.60', 32, gris);
F['04-part-locale'] = titre('same slope, not the same doubt') + Bx(30, 95, 360, 330, peche, rouge) + Bx(410, 95, 360, 330, lilas, violet) +
  lot([[210, 145, 'outside T_d'], [210, 205, '€5.76 per °C'], [210, 260, '× 1.5 °C'], [210, 320, '= €8.64']], { s: 36 }) + lot([[590, 145, 'setting T_c'], [590, 205, '€5.76 per °C'], [590, 260, '× 0.5 °C'], [590, 320, '= €2.88']], { s: 36 }) +
  T(210, 395, '33%', { c: rouge, s: 60 }) + T(590, 395, '4%', { c: violet, s: 60 }) + T(400, 490, 'share of the squares, January', { s: 34 }) + bas('3 times less spread, 9 times less share');
{
  const R = repere(9.5, 18.5, 0, 27, { x: 90, y: 110, l: 640, h: 340 }), f = (t) => 0.144 * Math.max(0, 40 * (20 - t) - 250), g = (t) => 18 * Math.exp(-(((t - 14) / 1.5) ** 2) / 2);
  F['05-avril'] = titre('April: flat here, steep next door') + `<path d="M${suite(9.5, 18.5, 80, (t) => R.p(t, g(t)).map(r).join(' ')).join('L')}Z" fill="${peche}"/>` + R.axes + Ch(suite(9.5, 18.5, 180, (t) => R.p(t, f(t))), encre, 8) + Pt(...R.p(14, 0), rouge, 15) +
    T(R.X(11.1), R.Y(21.6), 'bill (€)', { s: 34, a: 'start' }) + T(R.X(15.2), R.Y(15), 'possible weather', { c: rouge, s: 32, a: 'start' }) + lot([10, 12, 14, 16, 18].map((v) => [R.X(v), 488, v]), { c: gris, s: 30 }) + lot([10, 20].map((v) => [78, R.Y(v) + 10, v]), { c: gris, s: 30, a: 'end' }) +
    T(400, 527, 'temperature outside T_d (°C)', { c: rouge, s: 32 }) + bas('at 14 °C: bill €0, slope 0');
}
F['06-effet'] = titre('same move, two starting points') + Bx(30, 95, 360, 350, '#f1f5fb', gris) + Bx(410, 95, 360, 350, menthe, vert) +
  lot([[210, 145, 'free heat 350 W'], [590, 145, 'free heat 150 W']], { s: 34 }) + lot([[210, 205, 'G: 32 → 42.7'], [590, 205, 'G: 32 → 42.7']], { c: bleu, s: 34 }) + lot([[210, 270, '€0 → €0'], [590, 270, '€9.12 → €19.36']], { s: 36 }) + lot([[210, 360, 'effect'], [590, 360, 'effect']], { c: gris, s: 30 }) + lot([[210, 415, '0'], [590, 415, '€15.4']], { s: 50 }) +
  T(400, 505, 'outside 13 °C, setting 19.7 °C', { s: 32 }) + bas('effect: change ÷ 2/3 of the range', 32);
{
  const p = [0, 0, 9.76, 17.95, 17.95, 0], n = ['start', 'G ↑', 'Q ↓', 'T_c ↑', 'C ↑', 'T_d ↑'], c = [encre, bleu, vert, violet, gris, rouge], R = repere(-0.4, 5.4, 0, 21, { x: 80, y: 120, l: 670, h: 300 });
  F['07-trajectoire'] = titre('6 simulations, 5 effects') + R.axes + p.slice(1).map((v, i) => Lg(...R.p(i, p[i]), ...R.p(i + 1, v), c[i + 1], 8)).join('') + p.map((v, i) => Pt(...R.p(i, v), encre, 12)).join('') +
    [1, 2, 3, 4, 5].map((i) => T(R.X(i), 465, n[i], { c: c[i], s: 34 })).join('') + lot([[R.X(1.55), R.Y(11), '€9.76'], [R.X(3.5), R.Y(19.3), '€17.95']], { s: 32 }) + T(75, 100, 'April bill (€)', { c: gris, s: 30, a: 'start' }) + T(400, 520, 'one knob at a time, each one once', { s: 34 }) + bas('then a new random start');
}
F['08-deux-nombres'] = titre('why absolute values?') + [[90, 5, vert], [210, -5, rouge], [330, 5, vert], [450, -5, rouge]].map(([x, v, c]) => Fl(x + 80, 230, x + 80, 230 - v * 17, c, 12)).join('') + Lg(110, 230, 610, 230, gris, 4) +
  lot([[170, 128, '+6'], [410, 128, '+6'], [290, 358, '−6'], [530, 358, '−6']], { s: 38 }) + lot([[400, 435, 'plain mean: 0'], ], { c: rouge, s: 38 }) + T(400, 490, 'mean of |effects|: m* = 6', { c: vert, s: 38 }) + bas('spread of the effects: s', 36);
{
  const cent = [[8.6, 8.8], [16.8, 14.7], [14.5, 12.9], [4.7, 5.7], [0, 0]], noms = ['G', 'T_d', 'Q', 'T_c', 'C'], R = repere(0, 21, 0, 18, { x: 100, y: 105, l: 610, h: 330 });
  F['09-plan-morris'] = titre('a hundred paths, April') + R.axes + cent.map(([a, b], i) => Pt(...R.p(a, b), COUL[i], 15) + T(R.X(a) + 24, R.Y(b) + (i === 4 ? -14 : 12), noms[i], { c: COUL[i], s: 38, a: 'start' })).join('') +
    lot([5, 10, 15, 20].map((v) => [R.X(v), 473, v]), { c: gris, s: 30 }) + lot([5, 10, 15].map((v) => [88, R.Y(v) + 10, v]), { c: gris, s: 30, a: 'end' }) + T(400, 520, 'across: m* (€), up: s (€)', { s: 34 }) + bas('our first ten put Q fourth: 1 run in 100', 34, vert);
}
F['10-tri'] = titre('what Morris can sort') + boite(40, 100, 720, 90, 'm* = 0: no effect seen, maybe drop', gris, '#f1f5fb', 34) + boite(40, 215, 720, 90, 'm* large, s small: acts steadily', vert, menthe, 34) + boite(40, 330, 720, 90, 'm* and s large: bend or interaction', rouge, peche, 34) + T(400, 490, 'it does not say which of the two,', { s: 34 }) + T(400, 535, 'nor what share of the variance', { s: 34 });
{
  const t = ref.avril.tranches, R = repere(0, 5, 0, 13, { x: 90, y: 110, l: 640, h: 320 });
  F['11-tranches'] = titre('slice by weather, then average') + t.map((v, i) => Bx(R.X(i) + 10, R.Y(v), 108, R.Y(0) - R.Y(v), rouge, 'none', 4)).join('') + R.axes + Lg(R.X(0), R.Y(4.49), R.X(5), R.Y(4.49), encre, 5, '14 12') + t.map((v, i) => T(R.X(i) + 64, i === 2 ? R.Y(v) + 42 : R.Y(v) - 12, v.toFixed(1), { s: 34, c: i === 2 ? '#fff' : encre })).join('') + T(R.X(2.7), R.Y(4.49) - 60, 'overall mean €4.49', { s: 32, a: 'start' }) +
    lot([[R.X(0) + 64, 470, 'coldest'], [R.X(4) + 64, 470, 'mildest']], { c: rouge, s: 32 }) + T(400, 515, '5 slices of T_d, 20% of the draws each', { s: 32 }) + bas('mean April bill in each slice (€)', 32, gris);
}
F['12-premier-ordre'] = titre('first-order index, April') + barres(NOMS.map((n, i) => [n, [...ref.avril.S, 0][i], ['7%', '37%', '30%', '4%', '0%'][i], COUL[i]]), 45, { y: 105, pas: 70 }) + T(400, 500, 'sum: 77%', { s: 42 }) + bas('where are the other 23%?', 36, gris);
F['13-trois-boutons'] = titre('three knobs, from −1 to 1') + [['x₁', 170, bleu], ['x₂', 400, vert], ['x₃', 630, violet]].map(([t, x, c]) => `<circle cx="${x}" cy="210" r="72" fill="#fff" stroke="${c}" stroke-width="9"/>` + Lg(x, 210, x + 34, 164, c, 10) + T(x, 335, t, { c, s: 44 })).join('') + T(400, 425, 'y = x₁ + k · x₂ · x₃', { s: 54 }) + T(400, 500, 'k: strength of the interaction', { s: 34 }) + bas('which one rules when k grows?', 34, gris);
{
  const R = repere(-1, 1, -1, 1, { x: 90, y: 110, l: 440, h: 330 });
  F['14-interaction'] = titre('x₂ decides what x₃ does') + R.axes + Lg(...R.p(-1, 0), ...R.p(1, 0), gris, 5, '14 12') + Ch([R.p(-1, -1), R.p(1, 1)], vert, 8) + Ch([R.p(-1, 1), R.p(1, -1)], violet, 8) + T(550, 130, 'x₂ = 1: up', { c: vert, s: 34, a: 'start' }) + T(550, 440, 'x₂ = −1: down', { c: violet, s: 34, a: 'start' }) + T(550, 285, 'mean: flat', { c: gris, s: 34, a: 'start' }) + T(310, 490, 'x₃, from −1 to 1', { s: 32 }) + bas('the product x₂ · x₃: an interaction', 36);
}
F['15-total'] = titre('everything x₂ takes part in') + boite(30, 120, 740, 80, 'x₂ alone', vert, menthe, 38) + boite(30, 220, 360, 80, 'pair x₁, x₂', gris, '#f1f5fb', 36) + boite(410, 220, 360, 80, 'pair x₂, x₃', gris, '#f1f5fb', 36) + boite(30, 320, 740, 80, 'all three together', gris, '#f1f5fb', 36) + T(400, 470, 'first order: the green box only', { s: 36, c: vert }) + T(400, 530, 'total: all four boxes', { s: 40 });
F['16-zero'] = titre('April: alone, and in total') + table([400, 410, 620], ['', 'first order', 'total'], NOMS.map((n, i) => [n, ['7%', '37%', '30%', '4%', '0%'][i], ['14%', '56%', '48%', '7%', '0%'][i]]), { couleurs: COUL }) + T(400, 510, 'total 0: C can stay at any value', { s: 36 }) + bas('in this formula, which never reads it', 32, gris);
{
  const h = (n, rho) => { let g = 7; const a = () => ((g = (g * 16807) % 2147483647) / 2147483647), z = () => Math.sqrt(-2 * Math.log(a())) * Math.cos(2 * Math.PI * a()); return suite(1, n, n - 1, () => { const u = z(); return [u, rho * u + Math.sqrt(1 - rho * rho) * z()]; }); };
  const g = (x0, rho, c) => { const R = repere(-3, 3, -3, 3, { x: x0, y: 125, l: 280, h: 270 }); return R.axes + h(180, rho).filter((p) => p.every((v) => Math.abs(v) < 3)).map((p) => Pt(...R.p(...p), c, 6)).join(''); };
  F['17-liees'] = titre('y = x₁ + x₂: linked inputs') + g(70, 0, bleu) + g(460, 0.8, rouge) + lot([[210, 445, 'no link'], [600, 445, 'correlation 0.8']], { s: 34 }) + T(210, 505, '50% + 50%', { c: bleu, s: 42 }) + T(600, 505, '90% + 90%', { c: rouge, s: 42 }) + bas('shares only add up without a link', 34);
}
{
  const tab = (x, c, l, autre) => suite(0, 3, 3, (i) => suite(0, 4, 4, (j) => Bx(x + i * 40, 150 + j * 42, 36, 38, i === autre ? peche : c, i === autre ? rouge : l, 4)).join('')).join('');
  F['18-deux-tables'] = titre('swap one column') + tab(50, ciel, bleu) + tab(320, peche, rouge) + tab(590, ciel, bleu, 1) + lot([[130, 130, 'table 1'], [400, 130, 'table 2'], [670, 130, 'mixed']], { s: 34 }) + T(400, 420, 'table 1 and mixed: only x₂ differs', { s: 34 }) + T(400, 462, '→ total of x₂', { c: bleu, s: 36 }) + T(400, 515, 'table 2 and mixed: only x₂ in common', { s: 34 }) + T(400, 560, '→ first order of x₂', { c: rouge, s: 36 });
}
F['19-ishigami'] = titre('first, a test with a known answer', 38) + table([400, 250, 450, 670], ['', 'exact', 'first order', 'total'], [['x₁', '31% | 56%', '30.9 ± 0.6%', '55.5 ± 0.2%'], ['x₂', '44% | 44%', '44.3 ± 0.2%', '44.2 ± 0.2%'], ['x₃', '0% | 24%', '−0.2 ± 0.3%', '24.4 ± 0.2%']], { y: 145, pas: 86, s: 30 }) + T(400, 480, '8 series, N = 1,024, margins at 95%', { s: 34 }) + bas('exact: first order | total', 32, gris);
{
  const R = repere(-0.12, 0.36, 0, 4, { x: 60, y: 120, l: 680, h: 280 }), l = [[0.015, 0.101, 3, gris], [-0.002, 0.003, 1.2, vert]];
  F['20-intervalle'] = titre('first order of x₃: exactly 0') + Lg(R.X(0), 105, R.X(0), 415, encre, 4, '12 10') + l.map(([m, d, y, c]) => Lg(R.X(m - d), R.Y(y), R.X(m + d), R.Y(y), c, 16) + Pt(...R.p(m, y), encre, 9)).join('') + Lg(60, 415, 740, 415, gris, 4) + lot([[-0.1, '−0.1'], [0, '0'], [0.1, '0.1']].map(([v, t]) => [R.X(v), 455, t]), { c: gris, s: 32 }) +
    lot([[R.X(0.13), R.Y(3) - 6, 'N = 64'], [R.X(0.13), R.Y(3) + 34, '0.015 ± 0.101']], { s: 34, a: 'start' }) + lot([[R.X(0.13), R.Y(1.2) - 6, 'N = 1,024'], [R.X(0.13), R.Y(1.2) + 34, '−0.002 ± 0.003']], { c: vert, s: 34, a: 'start' }) + T(400, 515, 'a negative estimate means: about zero', { s: 34 }) + bas('margins at 95%, 8 series', 30, gris);
}
F['21-chaos'] = titre('read the shares off a polynomial', 38) + table([400, 390, 530, 670], ['', 'missing', 'T_d', 'Q'], [['January, degree 2', '0%', '33%', '30%'], ['April, degree 1', '32%', '49%', '41%'], ['April, degree 2', '7%', '32%', '27%']], { y: 135, pas: 80, s: 34 }) + T(400, 455, 'April, true shares: 37% and 30%', { s: 36 }) + T(400, 515, '60 simulations for each polynomial', { s: 32, c: gris }) + bas('what it misses, its shares miss too', 34, rouge);
F['22-heures'] = titre('same April, another model') + table([400, 420, 650], ['', 'month formula', 'hour by hour'], [['mean bill', '€4.5', '€18.2'], ['losses G', '7%', '23%'], ['outside T_d', '37%', '59%'], ['free heat Q', '30%', '9%'], ['setting T_c', '4%', '7%'], ['capacity C', '0%', '1%']], { y: 115, pas: 60, couleurs: [null, bleu, rouge, vert, violet, gris] }) + T(400, 530, 'G and Q swap places', { c: bleu, s: 38 }) + bas('first-order indices', 28, gris).replace('y="570"', 'y="578"');
F['23-mesurable'] = titre('share, and can we measure it?') + table([400, 390, 610], ['', 'share', 'before April?'], [['outside T_d', '59%', 'no: weather'], ['losses G', '23%', 'heating test'], ['free heat Q', '9%', 'plug meters'], ['setting T_c', '7%', 'thermometer'], ['capacity C', '1%', 'cooling test']], { couleurs: [rouge, bleu, vert, violet, gris], s: 33 }) + T(400, 510, 'the biggest share is out of reach', { c: rouge, s: 36 }) + bas('hour-by-hour model, April', 30, gris);
{
  const { avant, G, Q } = ref.mesure.intervalles, R = repere(0, 40, 0, 4, { x: 60, y: 110, l: 680, h: 330 }), l = [[[4.6, 34.3], 3.4, encre, 'today', avant[2]], [[5, 33.6], 2.1, vert, 'Q measured', Q[2]], [[5.7, 32.6], 0.8, bleu, 'G measured', G[2]]];
  F['24-marge'] = titre('the April bill, at 95%') + l.map(([[a, b], y, c, t, d]) => Lg(R.X(a), R.Y(y), R.X(b), R.Y(y), c, 16) + T(R.X(20), R.Y(y) - 22, `${t}: €${d.toFixed(1)} wide`, { c, s: 34 })).join('') + Lg(60, 440, 740, 440, gris, 4) + lot([0, 10, 20, 30, 40].map((v) => [R.X(v), 478, v]), { c: gris, s: 30 }) + T(400, 525, 'doubt on one input cut in half', { s: 34 }) + bas('the weather keeps the bar long', 32, rouge);
}
F['25-forfait'] = titre('free heat Q: what would it change?', 38) + boite(280, 90, 240, 70, 'measure Q', vert, menthe) + Fl(330, 165, 220, 222, encre, 6) + Fl(470, 165, 580, 222, encre, 6) + Bx(40, 230, 330, 190, '#f1f5fb', gris) + Bx(430, 230, 330, 190, menthe, vert) +
  lot([[205, 275, 'low half'], [205, 325, 'meter: €20.2'], [205, 385, 'keep flat rate, €18']], { s: 32 }) + lot([[595, 275, 'high half'], [595, 325, 'meter: €16.2'], [595, 385, 'switch to meter']], { s: 32 }) + T(400, 480, '(18 + 16.2) / 2 = €17.1 instead of €18', { s: 36 }) + bas('100 rooms, before prices: Q €89, G €117', 34, vert);
F['26-renverse'] = titre('when does Q pass G?') + table([400, 480, 660], ['', 'G', 'Q'], [['our assumptions', '23%', '9%'], ['G already known to 5%', '7%', '11%'], ['Q from 50 to 450 W', '17%', '30%'], ['half of Q day and night', '17%', '23%'], ['month formula', '7%', '30%']], { s: 33 }) + bas('first-order indices, April', 32, gris) + T(400, 515, 'half day and night: the meter wins', { s: 36, c: vert });
F['27-reponse'] = titre('which one to measure better?') + [['1. does free heat come at night too?', 'one fifth is enough: take the meter', peche, rouge], ['2. if not, to know the bill better:', 'the losses G', ciel, bleu], ['3. for an €18 flat rate, at our prices:', 'the free heat Q', menthe, vert]].map(([a, b, f, c], i) => Bx(40, 90 + 140 * i, 720, 125, f, c) + T(400, 138 + 140 * i, a, { s: 34 }) + T(400, 190 + 140 * i, b, { s: i ? 42 : 36, c })).join('') + bas('at €16 or €20: neither', 36, gris);
F['28-choisir'] = titre('which method?') + [['almost straight lines', 'slopes × spread', ciel, bleu], ['many inputs, slow code', 'Morris', lilas, violet], ['shares and interactions', 'Sobol’ indices', menthe, vert], ['a choice to make', 'value of the measurement', peche, rouge]].map(([a, b, f, c], i) => Bx(30, 95 + 100 * i, 740, 86, f, c) + T(50, 148 + 100 * i, a, { s: 32, a: 'start' }) + T(750, 148 + 100 * i, b, { s: 32, c, a: 'end' })).join('') + T(400, 535, 'first ask: what can I measure?', { s: 36 });
export default F;
