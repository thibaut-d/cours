// Schémas de la leçon « Plans d’expériences ». Hauteurs vraies : modèle du simulateur. Essais : ceux des programmes, lus dans la référence.
// Couleurs constantes : température en rouge, durée en bleu, interaction en violet, ce qui est bon ou trouvé en vert.
import fs from 'node:fs';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, halo } from './outils.mjs';
import { hauteur } from '../../src/lib/simulateurs/lecons/plans-d-experiences.ts';

const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/plans-d-experiences.json', import.meta.url), 'utf8'));
const { X, milieu, effets, s, marges } = ref.plan;
const F = {};
const titre = (t, k = 40) => T(400, 56, t, { s: k });
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const vide = (x, y, c, k = 11) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="#fff" stroke="${c}" stroke-width="5"/>`;
const etoile = (x, y, c = vert, k = 19) => `<path d="M${suite(0, 9, 9, (i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? k * 0.45 : k; return `${r(x + q * Math.cos(a))} ${r(y + q * Math.sin(a))}`; }).join('L')}Z" fill="${c}" stroke="#fff" stroke-width="2"/>`;
/** Lignes de niveau d’une fonction, carreau par carreau. */
function niveaux(R, x0, x1, y0, y1, f, hs, c = gris, e = 4, n = 90) {
  const dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  const g = suite(0, n, n, (i) => suite(0, n, n, (j) => f(x0 + i * dx, y0 + j * dy)));
  let d = '';
  for (const k of hs) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], m = [];
    for (let q = 0; q < 4; q++) {
      const [a, b] = [P[q], P[(q + 1) % 4]], [u, v] = [g[a[0]][a[1]] - k, g[b[0]][b[1]] - k];
      if (u > 0 !== v > 0) { const t = u / (u - v); m.push(R.p(x0 + dx * (a[0] + t * (b[0] - a[0])), y0 + dy * (a[1] + t * (b[1] - a[1])))); }
    }
    for (let q = 0; q + 1 < m.length; q += 2) d += `M${r(m[q][0])} ${r(m[q][1])}L${r(m[q + 1][0])} ${r(m[q + 1][1])}`;
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round"/>`;
}
const grad = (R, xs, ys, x0, y0) => lot(xs.map((v) => [R.X(v), R.Y(y0) + 36, v]), { s: 30, c: rouge }) + lot(ys.map((v) => [R.X(x0) - 12, R.Y(v) + 10, v]), { s: 30, c: bleu, a: 'end' });
const signe = (v) => (v > 0 ? '+' : '−');

{
  const l = [['1', 'proving temperature', '22 °C', '28 °C', rouge], ['2', 'proving time', '60 min', '120 min', bleu], ['3', 'water per 100 g flour', '62 g', '68 g', encre], ['4', 'kneading', '6 min', '12 min', encre], ['5', 'salt per 100 g flour', '1.6 g', '2.2 g', encre], ['6', 'oven', '220 °C', '240 °C', encre]];
  F['01-facteurs'] = titre('six factors, two levels each') + l.map((_, i) => Bx(25, 135 + 62 * i, 750, 54, i % 2 ? '#fff' : '#f1f5fb', clair, 9)).join('') + lot([[560, 118, 'low'], [695, 118, 'high']], { c: gris, s: 32 }) +
    [rouge, bleu, encre].map((c) => lot(l.flatMap(([n, t, , , k], i) => (k === c ? [[45, 173 + 62 * i, `${n}  ${t}`]] : [])), { c, s: 32, a: 'start' })).join('') + lot(l.flatMap(([, , a, b], i) => [[560, 173 + 62 * i, a], [695, 173 + 62 * i, b]]), { s: 32 }) + T(400, 565, 'response: height of the loaf, in mm', { s: 36, c: vert });
}
{
  const R = repere(17.5, 32.5, 15, 165, { x: 110, y: 106, l: 400, h: 384 });
  const g = [19, 22, 25, 28, 31].flatMap((a) => [30, 60, 90, 120, 150].map((b) => vide(...R.p(a, b), clair, 9))).join('');
  F['02-un-a-la-fois'] = titre('one factor at a time') + g + R.axes + Fl(R.X(22), R.Y(30), R.X(22), R.Y(164), bleu, 7) + [30, 60, 90, 120, 150].map((b) => Pt(...R.p(22, b), bleu, 13)).join('') + grad(R, [19, 22, 25, 28, 31], [30, 60, 90, 120, 150], 17.5, 15) + T(310, 572, 'temperature (°C)', { c: rouge, s: 32 }) + T(30, 84, 'time (min)', { c: bleu, s: 30, a: 'start' }) +
    lot([[540, 170, '1. try the times'], [540, 212, '2. keep the best'], [540, 254, '3. then try the'], [540, 296, 'temperatures']], { s: 32, a: 'start' }) + lot([[540, 390, 'where does'], [540, 434, 'this lead?']], { c: violet, s: 36, a: 'start' });
}
{
  const R = repere(20, 180, 35, 125, { x: 85, y: 95, l: 640, h: 380 }), t = [[22, vert, 116, 130], [25, violet, 60, 112], [28, rouge, 36, 90]];
  const top = (a) => suite(20, 180, 640, (b) => b).reduce((p, b) => (hauteur([a, b]) > hauteur([a, p]) ? b : p));
  F['03-deplace'] = titre('the best time depends on the temperature', 36) + R.axes + t.map(([a, c]) => Ch(suite(20, 180, 100, (b) => R.p(b, hauteur([a, b]))), c, 7) + Lg(R.X(top(a)), R.Y(hauteur([a, top(a)])), R.X(top(a)), R.Y(35), c, 4, '9 10') + Pt(...R.p(top(a), hauteur([a, top(a)])), c, 12)).join('') +
    T(R.X(142), R.Y(119), '22 °C', { c: vert, s: 38, a: 'start' }) + T(R.X(78), R.Y(107), '25 °C', { c: violet, s: 38 }) + T(R.X(52), R.Y(86), '28 °C', { c: rouge, s: 38 }) + lot([30, 60, 90, 120, 150, 180].map((v) => [R.X(v), 512, v]), { c: gris, s: 30 }) + lot([40, 80, 120].map((v) => [75, R.Y(v) + 10, v]), { c: gris, s: 30, a: 'end' }) + T(100, 118, 'mm', { c: gris, s: 30, a: 'start' }) + T(400, 565, 'proving time (min)', { c: bleu, s: 34 });
}
{
  const p = (x, y, c, n) => suite(0, n - 1, n - 1, (i) => `<ellipse cx="${x + i * 46}" cy="${y}" rx="20" ry="14" fill="${c}"/>`).join('');
  F['04-pains'] = titre('sixteen loaves, one factor at a time') + p(330, 130, encre, 4) + suite(1, 6, 5, (i) => p(330, 130 + 52 * i, bleu, 2)).join('') + lot([[60, 142, 'usual recipe'], ...suite(1, 6, 5, (i) => [60, 142 + 52 * i, `only factor ${i}`])], { s: 32, a: 'start' }) + lot([[480, 260, 'two loaves'], [480, 304, 'per factor,'], [480, 348, 'used only once']], { c: bleu, s: 34, a: 'start' }) + T(400, 510, 'effect of one factor: 4 loaves against 2', { s: 34 }) + T(400, 565, 'standard error: 0.87 σ', { c: rouge, s: 40 });
}
{
  const R = repere(-1, 1, -1, 1, { x: 230, y: 140, l: 340, h: 290 });
  F['05-factoriel'] = titre('2² = 4 loaves: every combination') + Bx(230, 140, 340, 290, '#f7f9fc', gris, 0) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Pt(...R.p(a, b), encre, 14)).join('') + lot([[210, 442, '62'], [592, 442, '81'], [210, 152, '119'], [592, 152, '65']], { s: 44 }).replace(/x="210"/g, 'x="168"').replace(/x="592"/g, 'x="625"') + lot([[230, 485, '−1'], [570, 485, '+1'], [400, 485, 'x₁']], { c: rouge, s: 36 }) + lot([[230, 525, '22 °C'], [570, 525, '28 °C']], { c: rouge, s: 32 }) + lot([[64, 432, '60 min'], [64, 142, '120 min']], { c: bleu, s: 30 }) + lot([[66, 474, 'x₂ = −1'], [66, 184, 'x₂ = +1']], { c: bleu, s: 30 }) + T(400, 580, 'height in mm', { s: 34 });
}
{
  F['06-effet'] = titre('effect of temperature') + Bx(150, 105, 180, 340, '#f1f5fb', encre, 24) + Bx(470, 105, 180, 340, peche, rouge, 24) + lot([[240, 185, '119'], [240, 375, '62']], { s: 54 }) + lot([[560, 185, '65'], [560, 375, '81']], { s: 54 }) + lot([[240, 278, 'mean'], [560, 278, 'mean']], { c: gris, s: 30 }) + Fl(345, 275, 455, 275, encre, 8) + lot([[240, 490, '22 °C: 90.5']], { s: 38 }) + lot([[560, 490, '28 °C: 73']], { c: rouge, s: 38 }) + T(400, 562, 'effect = 73 − 90.5 = −17.5 mm', { s: 42 });
}
{
  const R = repere(-1.35, 1.35, 68, 96, { x: 100, y: 95, l: 620, h: 340 });
  F['07-coefficient'] = titre('effect: whole drop; coefficient: half') + R.axes + Ch([R.p(-1, 90.5), R.p(1, 73)], rouge, 8) + Lg(...R.p(-1, 90.5), ...R.p(1, 90.5), gris, 3, '8 9') + Lg(...R.p(0, 81.75), R.X(0), R.Y(90.5), violet, 5) + Pt(...R.p(-1, 90.5), rouge, 13) + Pt(...R.p(1, 73), rouge, 13) + Pt(...R.p(0, 81.75), violet, 13) + Fl(R.X(1), R.Y(90.5), R.X(1), R.Y(73.9), encre, 6) +
    T(R.X(1) - 18, R.Y(81.6), '−17.5', { s: 38, a: 'end' }) + T(R.X(0) + 14, R.Y(86.5), '−8.75', { s: 36, c: violet, a: 'start' }) + lot([[R.X(-1), 475, '−1'], [R.X(0), 475, '0'], [R.X(1), 475, '+1']], { c: gris, s: 34 }) + T(R.X(0) - 16, R.Y(78.4), '81.75', { s: 34, a: 'end' }) + lot([[88, R.Y(90.5) + 10, '90'], [88, R.Y(73) + 10, '73']], { c: gris, s: 30, a: 'end' }).replace('>90<', '>90.5<') + T(400, 520, 'x₁, coded temperature', { c: rouge, s: 32 }) + T(400, 572, 'h = 81.75 − 8.75 · x₁ + …', { s: 38 });
}
{
  const l = [[-1, -1, 62], [1, -1, 81], [-1, 1, 119], [1, 1, 65]], xs = [130, 280, 430, 590];
  F['08-orthogonales'] = titre('signs that cancel out') + l.map((_, i) => Bx(40, 135 + 68 * i, 720, 58, i % 2 ? '#fff' : '#f1f5fb', clair, 9)).join('') + lot([[xs[0], 118, 'x₁']], { c: rouge, s: 38 }) + lot([[xs[1], 118, 'x₂']], { c: bleu, s: 38 }) + lot([[xs[2], 118, 'x₁x₂']], { c: violet, s: 38 }) + lot([[xs[3] + 70, 118, 'h (mm)']], { s: 34 }) + lot(l.flatMap(([a, b, k], i) => [[xs[0], 177 + 68 * i, signe(a)], [xs[1], 177 + 68 * i, signe(b)], [xs[2], 177 + 68 * i, signe(a * b)], [xs[3] + 70, 177 + 68 * i, k]]), { s: 40 }) +
    T(400, 470, 'x₁ · x₂ = 1 − 1 − 1 + 1 = 0', { s: 42 }) + T(400, 530, 'the columns are at right angles', { c: vert, s: 36 }) + T(400, 578, 'each effect is computed alone', { c: gris, s: 32 });
}
{
  const u = 310, b = (y, v, t, n, c) => Bx(60, y, v * u, 62, c, 'none', 6) + T(60, y - 16, t, { s: 34, a: 'start', c }) + T(60 + v * u + 16, y + 44, n, { s: 40, a: 'start', c });
  F['09-precision'] = titre('same 16 loaves, standard error of an effect', 34) + b(150, Math.sqrt(0.75) * 2, 'one factor at a time: 4 against 2', '1.7 mm', rouge) + b(300, 1, 'factorial plan: 8 against 8', '1.0 mm', vert) + T(400, 450, 'every loaf serves every effect', { s: 40 }) + T(400, 520, 'here σ = 2 mm for one loaf', { c: gris, s: 34 });
}
{
  const Y = (v) => 440 - (v - 70) * 7.7, x = (j, i) => 130 + j * 250 + i * 70, m = milieu.map((l) => l.reduce((a, b) => a + b) / 3);
  F['10-milieu'] = titre('the same middle recipe, six times') + [0, 1].map((j) => Bx(95 + 250 * j, 105, 215, 350, '#f7f9fc', clair, 12) + Lg(105 + 250 * j, Y(m[j]), 300 + 250 * j, Y(m[j]), vert, 4, '9 9') + milieu[j].map((v, i) => Pt(x(j, i), Y(v), vert, 13)).join('')).join('') + lot(milieu.flatMap((l, j) => l.map((v, i) => [x(j, i), Y(v) - 24, v])), { c: vert, s: 32 }) + lot([[202, 440, 'day 1'], [452, 440, 'day 2']], { c: gris, s: 32 }) + lot([[600, 170, 'mean 100.5'], [600, 212, 'at the middle']], { c: vert, s: 30, a: 'start' }).replaceAll('x="600"', 'x="575"') +
    Lg(580, Y(78.625), 770, Y(78.625), encre, 6) + lot([[575, Y(78.6) + 40, 'mean 78.6'], [575, Y(78.6) + 80, 'at the corners']], { s: 30, a: 'start' }) + T(400, 515, `noise: s = ${s.toFixed(1)} mm for one loaf`, { c: vert, s: 38 }) + T(400, 570, 'middle 22 mm higher: the surface is curved', { c: violet, s: 34 });
}
{
  const R = repere(-1.3, 1.3, 50, 128, { x: 120, y: 95, l: 420, h: 370 });
  F['11-interaction'] = titre('two lines that cross: an interaction') + R.axes + Ch([R.p(-1, 62), R.p(1, 81)], bleu, 7, '14 13') + Ch([R.p(-1, 119), R.p(1, 65)], bleu, 8) + [[-1, 62], [1, 81]].map((p) => vide(...R.p(...p), bleu, 12)).join('') + [[-1, 119], [1, 65]].map((p) => Pt(...R.p(...p), bleu, 13)).join('') + lot([[R.X(-1), R.Y(119) - 22, '119'], [R.X(1), R.Y(65) + 42, '65'], [R.X(-1), R.Y(62) + 42, '62'], [R.X(1), R.Y(81) - 22, '81']], { s: 36 }) + lot([[R.X(-1), 505, '22 °C'], [R.X(1), 505, '28 °C']], { c: rouge, s: 34 }) + lot([[545, 175, '120 min:'], [545, 220, '−54 mm']], { c: bleu, s: 38, a: 'start' }) + lot([[545, 320, '60 min,'], [545, 362, 'dashed:'], [545, 407, '+19 mm']], { c: bleu, s: 38, a: 'start' }) + T(400, 570, 'interaction: (−54 − 19) / 2 = −36.5 mm', { c: violet, s: 38 });
}
{
  const cle = new Set(X.map((v) => v.join())), n = [-1, 1], pts = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const v = [n[i & 1], n[(i >> 1) & 1], n[(i >> 2) & 1], n[j & 1], n[(j >> 1) & 1], n[(j >> 2) & 1]];
    pts.push(cle.has(v.join()) ? Pt(80 + j * 50, 135 + i * 50, vert, 17) : vide(80 + j * 50, 135 + i * 50, clair, 12));
  }
  F['12-fraction'] = titre('64 combinations, 16 loaves') + pts.join('') + lot([[500, 160, 'free columns:'], [500, 205, 'x₁, x₂, x₃, x₄']], { s: 36, a: 'start' }) + lot([[500, 300, 'computed ones:'], [500, 350, 'x₅ = x₁x₂x₃'], [500, 400, 'x₆ = x₂x₃x₄']], { s: 34, a: 'start', c: violet }) + T(400, 565, 'green: the sixteen we bake', { c: vert, s: 38 });
}
{
  const c = (a) => X.map((v) => a.reduce((p, k) => p * v[k - 1], 1)), li = [['x₁x₂', c([1, 2]), violet], ['x₃x₅', c([3, 5]), encre], ['x₁', c([1]), rouge]];
  F['13-alias'] = titre('two interactions, the same sixteen signs', 38) + li.map(([t, l, k], i) => Bx(130, 110 + 95 * i, 640, 74, i < 2 ? lilas : '#f1f5fb', clair, 9) + T(118, 160 + 95 * i, t, { c: k, s: 40, a: 'end' }) + lot(l.map((v, j) => [154 + j * 39.5, 160 + 95 * i, signe(v)]), { c: k, s: 42 })).join('') + T(400, 460, 'x₁x₂ = x₃x₅ in every loaf', { c: violet, s: 44 }) + T(400, 520, 'the data give only their sum', { s: 38 }) + T(400, 570, 'x₁ has its own signs', { c: rouge, s: 34 });
}
{
  const g = [['x₁x₂ = x₃x₅', 'x₁x₃ = x₂x₅'], ['x₁x₄ = x₅x₆', 'x₁x₆ = x₄x₅'], ['x₂x₄ = x₃x₆', 'x₂x₆ = x₃x₄']];
  F['14-resolution'] = titre('resolution IV: what is mixed') + g.map((l, i) => l.map((_, j) => Bx(35 + 370 * j, 90 + 78 * i, 360, 64, lilas, 'none', 10)).join('')).join('') + Bx(170, 324, 460, 64, lilas, 'none', 10) + lot([...g.flatMap((l, i) => l.map((t, j) => [215 + 370 * j, 134 + 78 * i, t])), [400, 368, 'x₁x₅ = x₂x₃ = x₄x₆']], { c: violet, s: 38 }) + T(400, 445, 'pairs are mixed with pairs', { c: violet, s: 38 }) + T(400, 505, 'x₁ … x₆ never with a pair', { c: vert, s: 38 }) + T(400, 560, 'only with products of three or more', { c: gris, s: 34 });
}
{
  const n = [['12', 'x₁x₂ = x₃x₅', violet], ['2', 'time', bleu], ['1', 'temperature', rouge], ['3', 'water', vert], ['4', 'kneading', encre], ['13', 'x₁x₃ = x₂x₅', gris], ['14', 'x₁x₄ = x₅x₆', gris]], Z = 560, k = 5.6, Y = (i) => 100 + i * 52;
  F['15-lecture'] = titre('what the sixteen loaves say') + Bx(Z - marges[1] * k, 82, 2 * marges[1] * k, 372, '#f0f2f6', 'none', 0) + n.map(([e, , c], i) => { const v = effets[e] * k; return Bx(v < 0 ? Z + v : Z, Y(i), Math.abs(v), 34, c, 'none', 3); }).join('') + Lg(Z, 82, Z, 454, gris, 4) + lot(n.slice(1).map(([, t], i) => [30, Y(i + 1) + 28, t]), { s: 32, a: 'start' }) + lot([[30, Y(0) + 28, 'x₁x₂ = x₃x₅']], { s: 32, a: 'start', c: violet }).replace('x₁x₂ = x₃x₅', 'x₁x₂ = x₃x₅') +
    lot([[Z + 45, Y(0) + 28, '−35.75'], [Z + 20.75 * k + 12, Y(1) + 28, '+20.75'], [Z + 45, Y(2) + 28, '−16.25'], [Z + 52, Y(3) + 28, '+6.00'], [Z + 45, Y(4) + 28, '+2.25'], [Z + 45, Y(5) + 28, '−1.50'], [Z + 45, Y(6) + 28, '−1.25']], { s: 30, a: 'start' }) + T(400, 500, 'mm; the others: 1 at most, day set aside', { c: gris, s: 32 }) + T(400, 552, 'grey band: ±4.9 mm, limit for 14 tests', { s: 34 });
}
{
  const R = repere(-6, 6, 0, 1, { x: 270, y: 90, l: 490, h: 330 }), l = [['kneading', 2.25, 165], ['salt', 0, 255], ['oven', -0.5, 345]];
  F['16-pas-nul'] = titre('not seen does not mean zero') + Lg(R.X(0), 100, R.X(0), 420, gris, 4, '10 10') + Lg(270, 420, 760, 420, gris, 4) + l.map(([, v, y]) => Lg(R.X(v - marges[0]), y, R.X(v + marges[0]), y, bleu, 9) + Lg(R.X(v - marges[0]), y - 17, R.X(v - marges[0]), y + 17, bleu, 7) + Lg(R.X(v + marges[0]), y - 17, R.X(v + marges[0]), y + 17, bleu, 7) + Pt(R.X(v), y, bleu, 13)).join('') + lot(l.map(([t, , y]) => [40, y + 12, t]), { s: 38, a: 'start' }) + lot([-4, -2, 0, 2, 4].map((v) => [R.X(v), 458, `${v}`.replace('-', '−')]), { c: gris, s: 32 }) + T(515, 500, 'effect (mm), with its 95% interval', { c: gris, s: 29 }) + T(400, 560, 'salt: anything from −2.2 to +2.2 mm still fits', { s: 34 });
}
{
  const Y = (v) => 430 - v * 2.35, b = (x, v, c, f) => Bx(x, Y(v), 110, 430 - Y(v), f, c, 5);
  F['17-separer'] = titre('change only the salt') + b(70, 122, vert, menthe) + b(200, 124, vert, menthe) + lot([[125, Y(122) - 16, '122'], [255, Y(124) - 16, '124']], { s: 40, c: vert }) + Lg(40, 430, 340, 430, gris, 4) + lot([[125, 470, 'salt low'], [255, 470, 'salt high']], { s: 30 }) + lot([[390, 150, 'if it is x₁x₂:'], [390, 194, 'nothing moves']], { c: violet, s: 36, a: 'start' }) + lot([[390, 280, 'if it is x₃x₅:'], [390, 324, 'about 36 mm lower']], { c: rouge, s: 36, a: 'start' }) + Lg(200, Y(86.25), 310, Y(86.25), rouge, 7, '12 11') + T(195, 555, 'height in mm', { c: gris, s: 32 }) + lot([[390, 415, 'two loaves settle it:'], [390, 464, 'it is x₁x₂']], { s: 36, a: 'start' });
}
const escalier = (y0, ordre, t, c, bas) => {
  const n = [0, 0];
  return Bx(30, y0, 740, 200, '#f7f9fc', clair, 12) + ordre.map((o, i) => { const x = 65 + i * 25, y = y0 + 170 - i * 6.3; n[o] += i; return o ? Pt(x, y, encre, 11) : vide(x, y, encre, 9); }).join('') + lot([[60, y0 + 45, t]], { s: 34, a: 'start' }) + lot(bas.map((v, i) => [485, y0 + 85 + 46 * i, v]), { s: 36, a: 'start', c });
};
{
  F['18-derive'] = titre('the kitchen warms up: +0.6 mm per loaf') + escalier(85, suite(0, 15, 15, (i) => (i > 7 ? 1 : 0)), 'standard order', rouge, ['false effect:', '4.8 mm']) + T(400, 335, 'empty: short kneading; full: long kneading', { s: 32, c: gris }) + lot([[400, 405, 'every long kneading came later,'], [400, 450, 'in a warmer kitchen']], { s: 38 }) + T(400, 540, 'kneading gets the credit for the heat', { c: rouge, s: 38 });
}
{
  const [o, m] = ref.derive.tirages, [e, f] = ref.derive.faux;
  const deux = (v) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(2)} mm`;
  F['19-hasard'] = titre('same drift, order drawn at random') + escalier(85, o, 'one draw', vert, ['false effect:', deux(e)]) + escalier(300, m, 'another draw', vert, ['false effect:', deux(f)]) + T(400, 545, 'zero on average, spread 1.4 mm', { c: vert, s: 40 }) + T(400, 588, 'empty: short kneading; full: long', { s: 28, c: gris });
}
{
  const j = ref.plan.jour2, ord = ref.ordres;
  if (ord.some((l, d) => l.some((i) => j[i] !== d))) throw new Error('jours');
  const y = [175, 340];
  F['20-blocs'] = titre('two days, two blocks') + ord.map((l, d) => Bx(30, y[d] - 65, 740, 135, d ? peche : ciel, 'none', 14) + [0, 5, 10].map((p) => Bx(170 + p * 54, y[d] - 22, 44, 44, vert, 'none', 6)).join('') + l.map((_, q) => { const p = q + (q < 4 ? 1 : 2); return vide(192 + p * 54, y[d], encre, 21); }).join('')).join('') + lot([[50, y[0] + 12, 'day 1'], [50, y[1] + 12, 'day 2']], { s: 38, a: 'start' }) + lot(ord.flatMap((l, d) => l.map((n, q) => [192 + (q + (q < 4 ? 1 : 2)) * 54, y[d] + 10, n + 1])), { s: 28 }) + T(400, 455, 'numbers: settings of the plan, shuffled', { c: gris, s: 32 }) + T(400, 503, 'green squares: middle recipe', { c: vert, s: 34 }) + T(400, 565, 'day = x₁x₂x₄: those two stay mixed', { c: violet, s: 38 });
}
const Zp = [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]];
{
  const R = repere(18, 26, 80, 160, { x: 100, y: 108, l: 420, h: 387 }), q = ([a, b]) => R.p(22 + 2 * a, 120 + 20 * b);
  F['21-composite'] = titre('central composite design: 11 loaves', 38) + R.axes + Ch([...[Zp[0], Zp[1], Zp[3], Zp[2], Zp[0]].map(q)], clair, 5) + Lg(...q(Zp[4]), ...q(Zp[5]), clair, 5) + Lg(...q(Zp[6]), ...q(Zp[7]), clair, 5) + Zp.slice(0, 4).map((z) => Pt(...q(z), encre, 14)).join('') + Zp.slice(4).map((z) => Pt(...q(z), violet, 14)).join('') + Pt(...q([0, 0]), vert, 20) + grad(R, [20, 22, 24], [100, 120, 140], 18, 80) + T(310, 572, 'temperature (°C)', { c: rouge, s: 32 }) + T(20, 88, 'time (min)', { c: bleu, s: 30, a: 'start' }) + lot([[545, 180, '4 corners']], { s: 36, a: 'start' }) + lot([[545, 280, '4 star points']], { s: 36, a: 'start', c: violet }) + lot([[545, 380, '3 loaves'], [545, 422, 'at the centre']], { s: 36, a: 'start', c: vert });
}
const quad = (p, T0, t0) => (a, b) => { const x = (a - T0) / 2, y = (b - t0) / 20, c = p.theta; return c[0] + c[1] * x + c[2] * y + c[3] * x * y + c[4] * x * x + c[5] * y * y; };
const bon = ref.plans['22-120'], loin = ref.plans['22-90'], col = ref.plans['30-90'];
{
  const R = repere(18, 26, 80, 160, { x: 100, y: 108, l: 420, h: 387 }), q = ([a, b]) => R.p(22 + 2 * a, 120 + 20 * b);
  const y = [...bon.essais.slice(0, 8)], dec = (i) => (i === 6 ? [0, 42] : [0, -22]);
  F['22-surface'] = titre('a smooth surface through 11 loaves', 38) + niveaux(R, 18, 26, 80, 160, quad(bon, 22, 120), [70, 85, 100, 110, 118], clair, 5) + R.axes + Zp.map((z) => Pt(...q(z), encre, 11)).join('') + Pt(...q([0, 0]), vert, 13) + halo(lot(y.map((v, i) => { const [x, w] = q(Zp[i]); return [x + dec(i)[0], w + dec(i)[1], v]; }), { s: 32 })) + halo(lot([[R.X(22) + 2, R.Y(120) + 44, '120, 120, 121']], { s: 28, c: vert })) + grad(R, [20, 22, 24], [100, 120, 140], 18, 80) + T(310, 572, 'temperature (°C)', { c: rouge, s: 32 }) + T(20, 88, 'time (min)', { c: bleu, s: 30, a: 'start' }) + lot([[545, 190, 'numbers:'], [545, 232, 'measured, mm']], { s: 34, a: 'start' }) + lot([[545, 330, 'lines: same'], [545, 372, 'fitted height']], { s: 34, a: 'start', c: gris });
}
{
  const R = repere(18, 26, 80, 160, { x: 100, y: 108, l: 420, h: 387 }), P = R.p(20.9, 130.5);
  const c = bon.theta, A = Math.atan2(c[3], 2 * c[4] - 2 * c[5]) / 2, dir = (a, k) => [k * Math.cos(a), k * Math.sin(a)], q = (a, k) => { const [x, y] = dir(a, k); return R.p(20.9 + 2 * x, 130.5 + 20 * y); };
  const lam = (a) => { const [x, y] = dir(a, 1); return 2 * c[4] * x * x + 2 * c[3] * x * y + 2 * c[5] * y * y; };
  const [fort, faible] = lam(A) < lam(A + Math.PI / 2) ? [A, A + Math.PI / 2] : [A + Math.PI / 2, A];
  if (Math.abs(lam(fort) - bon.lambda[0]) > 0.05 || Math.abs(lam(faible) - bon.lambda[1]) > 0.05) throw new Error('axes propres');
  F['23-hessienne'] = titre('the top, and its two curvatures') + niveaux(R, 18, 26, 80, 160, quad(bon, 22, 120), [70, 85, 100, 110, 118], clair, 5) + R.axes + Lg(...q(faible, 1.35), ...q(faible, -1.35), bleu, 7) + Lg(...q(fort, 0.8), ...q(fort, -0.8), rouge, 7) + etoile(...P, vert, 24) + grad(R, [20, 22, 24], [100, 120, 140], 18, 80) + T(310, 572, 'temperature (°C)', { c: rouge, s: 32 }) + T(20, 88, 'time (min)', { c: bleu, s: 30, a: 'start' }) + lot([[540, 165, '20.9 °C, 131 min'], [540, 207, '121.4 mm fitted']], { s: 30, a: 'start', c: vert }) + lot([[540, 300, 'λ = −29.2'], [540, 342, 'drops fast']], { s: 36, a: 'start', c: rouge }) + lot([[540, 425, 'λ = −3.6'], [540, 467, 'drops slowly']], { s: 36, a: 'start', c: bleu });
}
{
  const R = repere(24, 46, 0, 150, { x: 100, y: 108, l: 420, h: 387 });
  F['24-col'] = titre('another place: a saddle') + niveaux(R, 24, 46, 0, 150, quad(col, 30, 90), [30, 38, 43, 47.2, 52, 60, 75, 95], clair, 5) + R.axes + Bx(R.X(27.2), R.Y(118), R.X(32.8) - R.X(27.2), R.Y(62) - R.Y(118), 'none', encre, 0) + Fl(R.X(37.8), R.Y(37), R.X(43.6), R.Y(37), rouge, 6) + Fl(R.X(37.8), R.Y(37), R.X(32), R.Y(37), rouge, 6) + Fl(R.X(37.8), R.Y(37), R.X(37.8), R.Y(82), bleu, 6) + Fl(R.X(37.8), R.Y(37), R.X(37.8), R.Y(4), bleu, 6) + Pt(...R.p(37.8, 37), encre, 13) + grad(R, [25, 30, 35, 40, 45], [30, 60, 90, 120], 24, 0) + T(310, 572, 'temperature (°C)', { c: rouge, s: 32 }) + T(20, 88, 'time (min)', { c: bleu, s: 30, a: 'start' }) + lot([[540, 170, 'box: where'], [540, 212, 'we baked']], { s: 34, a: 'start' }) + lot([[540, 300, 'λ = +3.7: rises']], { s: 32, a: 'start', c: rouge }) + lot([[540, 360, 'λ = −2.4: drops']], { s: 32, a: 'start', c: bleu }) + lot([[540, 440, 'flat point,'], [540, 482, 'but no top']], { s: 36, a: 'start' });
}
{
  const R = repere(50, 215, 40, 155, { x: 90, y: 95, l: 660, h: 370 }), f = quad(loin, 22, 90);
  F['25-dehors'] = titre('far outside, the formula invents') + Bx(R.X(62), 95, R.X(118) - R.X(62), 370, ciel, 'none', 0) + R.axes + Ch(suite(62, 118, 40, (t) => R.p(t, f(21.8, t))), bleu, 8) + Ch(suite(118, 212, 60, (t) => R.p(t, f(21.8, t))), bleu, 6, '14 13') + Ch(suite(55, 212, 100, (t) => R.p(t, hauteur([21.8, t]) + 3)), rouge, 6) + Pt(...R.p(197, 144.5), bleu, 13) + Pt(...R.p(197, 58.9), rouge, 13) + T(R.X(197) - 8, R.Y(144.5) + 50, '144.5', { c: bleu, s: 40 }) + T(R.X(197), R.Y(58.9) - 24, '59', { c: rouge, s: 40 }) + T(R.X(90), 435, 'we baked here', { s: 30 }) + T(R.X(122), R.Y(143), 'fitted formula', { c: bleu, s: 34, a: 'start' }).replace(`x="${r(R.X(122))}"`, 'x="330"') + T(R.X(152), R.Y(80), 'real loaf', { c: rouge, s: 34 }).replace(`x="${r(R.X(152))}"`, 'x="465"') + lot([60, 90, 120, 150, 180, 210].map((v) => [R.X(v), 502, v]), { c: gris, s: 30 }) + T(400, 560, 'proving time (min), at 21.8 °C; heights in mm', { s: 32 });
}
{
  const c = ref.confirmation, R = repere(116, 128, 0, 1, { x: 60, y: 100, l: 680, h: 300 }), m = c.essais.reduce((a, b) => a + b) / 3;
  F['26-confirmation'] = titre('three new loaves at 21 °C, 131 min', 38) + Lg(60, 400, 740, 400, gris, 5) + Bx(R.X(c.prevu - c.marge), 165, R.X(c.prevu + c.marge) - R.X(c.prevu - c.marge), 50, ciel, bleu, 8) + Lg(R.X(c.prevu), 165, R.X(c.prevu), 215, bleu, 7) + T(R.X(c.prevu), 145, 'promised: 121.3 ± 2.0 mm', { c: bleu, s: 36 }) + c.essais.map((v) => vide(R.X(v), 362, vert, 14)).join('') + etoile(R.X(m), 312, vert, 24) + T(R.X(m), 274, 'found: 122.3 on average', { c: vert, s: 36 }) + lot([116, 118, 120, 122, 124, 126, 128].map((v) => [R.X(v), 442, v]), { c: gris, s: 32 }) + T(400, 500, 'the mean falls inside the 95% interval', { s: 36 }) + T(400, 556, 'but our margin is flattering: usually ± 3.6', { c: rouge, s: 34 });
}
{
  const { jour2 } = ref.plan, jours = [0, 1].map((j) => X.map((x, i) => [i + 1, x]).filter((_, i) => jour2[i] === j)), x0 = [20, 410], cx = (j, k) => x0[j] + 95 + k * 48, cy = (i) => 189 + i * 40;
  F['27-seize'] = titre('the sixteen loaves to bake') + jours.map((_, j) => Bx(x0[j], 78, 370, 412, j ? peche : ciel, 'none', 14)).join('') + lot([[205, 112, 'day 1'], [595, 112, 'day 2']], { s: 32 }) +
    [rouge, bleu, encre].map((c, q) => lot([0, 1].flatMap((j) => (q < 2 ? [q] : [2, 3, 4, 5]).map((k) => [cx(j, k), 150, `x${'₁₂₃₄₅₆'[k]}`])), { c, s: 30 })).join('') +
    lot(jours.flatMap((l, j) => l.map(([n], i) => [x0[j] + 36, cy(i), n])), { c: gris, s: 28 }) + lot(jours.flatMap((l, j) => l.flatMap(([, x], i) => x.map((v, k) => [cx(j, k), cy(i), signe(v)]))), { s: 34 }) +
    T(400, 530, 'plus three middle loaves each day', { c: vert, s: 34 }) + T(400, 574, 'then draw the order of each day at random', { s: 34 });
}
{
  const l = [['16', 'the fraction of 64', encre], ['+ 6', 'middle recipe: the noise', vert], ['+ 2', 'salt: which interaction?', violet], ['+ 11', 'around the best corner', bleu], ['+ 3', 'to confirm', vert]];
  F['28-suite'] = titre('sixteen loaves, then the questions they raise', 34) + l.map((_, i) => Bx(60, 95 + 70 * i, 680, 60, i % 2 ? '#fff' : '#f1f5fb', clair, 10)).join('') + lot(l.map(([n], i) => [190, 137 + 70 * i, n]), { s: 40, a: 'end' }) + lot(l.map(([, t], i) => [225, 136 + 70 * i, t]), { s: 34, a: 'start' }) + T(400, 505, '38 loaves: 21 °C, 131 min, 68 g of water', { c: vert, s: 36 }) + T(400, 565, 'all 64 would still not show the top', { c: gris, s: 34 });
}
export default F;
