// Figures de la leçon « Softmax, entropie et vraisemblance » : toutes les valeurs dessinées sont calculées ici.
//   node scripts/figures-softmax.mjs, puis node scripts/svg-en-webp.mjs contenu/superieur/mathematiques/softmax-entropie-vraisemblance
// Textes en anglais, communs aux deux langues de la leçon.
import fs from 'node:fs';
import path from 'node:path';

const dossier = 'contenu/superieur/mathematiques/softmax-entropie-vraisemblance/schemas';
const ENCRE = '#102f47', BLEU = '#1f5fae', VERT = '#006767', ROUGE = '#a13a12', GRIS = '#c9d3dc', PALE = '#eaf1f8', ORANGE = '#f4c9a8';

// --- calculs
export const mots = ['sofa', 'mat', 'roof', 'moon'];
export const scores = [3, 2, 1, -1];
export const softmax = (z, T = 1) => { const e = z.map((x) => Math.exp(x / T)); const s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };
export const p = softmax(scores);
export const usage = [0.5, 0.3, 0.15, 0.05];
export const croisee = (a, b) => -a.reduce((s, x, i) => s + (x ? x * Math.log(b[i]) : 0), 0);
export const entropie = (a) => croisee(a, a);
const texteP = [0.2, 0.5, 0.8, 0.66];
const cible = [0, 1, 0, 0];
export const gradient = p.map((x, i) => x - cible[i]);
export const scores2 = scores.map((z, i) => z - gradient[i]);

// --- dessin
const n = (x) => Number(x.toFixed(2));
const T = (x, y, t, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="${o.a ?? 'middle'}">${String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
// Une colonne ou une rangée de mots compte pour un seul texte.
const col = (x, y, pas, l, o = {}) => `<text font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="${o.a ?? 'middle'}">${l.map((t, i) => `<tspan x="${n(x)}" y="${n(y + i * pas)}"${o.cs ? ` fill="${o.cs[i]}"` : ''}>${t}</tspan>`).join('')}</text>`;
const rang = (xs, y, l, o = {}) => `<text font-size="${o.s ?? 32}" fill="${o.c ?? ENCRE}" text-anchor="middle">${l.map((t, i) => `<tspan x="${n(xs[i])}" y="${n(Array.isArray(y) ? y[i] : y)}"${o.cs ? ` fill="${o.cs[i]}"` : ''}>${t}</tspan>`).join('')}</text>`;
const R = (x, y, w, h, f, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(w, 0))}" height="${n(Math.max(h, 0))}" fill="${f}" stroke="${o.t ?? 'none'}" stroke-width="${o.e ?? 3}" rx="${o.r ?? 0}"/>`;
const L = (a, b, c, d, o = {}) => `<line x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}" stroke="${o.c ?? ENCRE}" stroke-width="${o.e ?? 4}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
const F = (a, b, c, d, k = ENCRE) => { const t = Math.atan2(d - b, c - a), q = (s) => `${n(c - 18 * Math.cos(t + s))},${n(d - 18 * Math.sin(t + s))}`; return L(a, b, c - 12 * Math.cos(t), d - 12 * Math.sin(t), { c: k, e: 5 }) + `<polygon points="${n(c)},${n(d)} ${q(0.45)} ${q(-0.45)}" fill="${k}"/>`; };
const P = (x, y, r = 11, f = ROUGE) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"/>`;
const courbe = (f, a, b, X, Y, c = BLEU) => `<path d="${Array.from({ length: 161 }, (_, i) => { const x = a + ((b - a) * i) / 160; return `${i ? 'L' : 'M'}${n(X(x))} ${n(Y(f(x)))}`; }).join('')}" fill="none" stroke="${c}" stroke-width="7"/>`;
const pc = (x, d = 0) => `${(100 * x).toFixed(d)}%`;
const f2 = (x, d = 2) => x.toFixed(d).replace('-', '−');
// Barres verticales : rangée de noms, rangée de valeurs.
const barres = (v, { x = 130, y = 460, w = 110, pas = 170, u = 420, c = VERT, cs, val = (z) => pc(z), noms = mots, s = 32 } = {}) => {
  const xs = v.map((_, i) => x + i * pas + w / 2);
  return v.map((z, i) => R(x + i * pas, y - z * u, w, z * u, cs?.[i] ?? c)).join('') + L(x - 20, y, x + (v.length - 1) * pas + w + 20, y) + rang(xs, v.map((z) => y - z * u - 12), v.map(val), { s }) + (noms ? rang(xs, y + 42, noms, { s }) : '');
};

const fig = [];
// 1. Des scores aux probabilités
fig.push(['score', T(400, 70, 'The cat sleeps on the ___', { s: 44 }) + scores.map((z, i) => R(z < 0 ? 370 + z * 100 : 370, 130 + i * 105, Math.abs(z) * 100, 66, z < 0 ? ROUGE : BLEU)).join('') + L(370, 115, 370, 530) + col(150, 176, 105, mots, { s: 38 }) + col(730, 176, 105, scores.map((z) => String(z).replace('-', '−')), { s: 42 }) + T(370, 575, '0', { s: 30 })]);
fig.push(['loi', R(40, 60, 340, 470, PALE, { r: 16 }) + R(420, 60, 340, 470, PALE, { r: 16 }) + T(210, 115, 'scores', { s: 38 }) + T(590, 115, 'probabilities', { s: 38, c: VERT }) + col(130, 190, 65, mots, { s: 34 }) + col(290, 190, 65, scores.map((z) => String(z).replace('-', '−')), { s: 38 }) + col(510, 190, 65, mots, { s: 34 }) + col(670, 190, 65, p.map((x) => pc(x)), { s: 38 }) + T(210, 490, 'sum: 5', { c: ROUGE, s: 36 }) + T(590, 490, 'sum: 100%', { c: VERT, s: 36 })]);
const e = scores.map(Math.exp), se = e.reduce((a, b) => a + b);
fig.push(['softmax', T(260, 80, 'score', { s: 34 }) + T(450, 80, 'exp', { s: 34 }) + T(660, 80, 'share', { s: 34, c: VERT }) + col(100, 165, 85, mots, { s: 36 }) + col(260, 165, 85, scores.map((z) => String(z).replace('-', '−')), { s: 38 }) + col(450, 165, 85, e.map((x) => f2(x)), { s: 38, c: BLEU }) + col(660, 165, 85, p.map((x) => pc(x)), { s: 38, c: VERT }) + L(40, 455, 760, 455) + T(450, 510, `total ${f2(se)}`, { s: 36, c: BLEU }) + T(660, 510, '100%', { s: 36, c: VERT }) + F(300, 152, 370, 152, GRIS) + F(530, 152, 600, 152, GRIS)]);
fig.push(['ecarts', R(50, 60, 330, 330, PALE, { r: 16 }) + R(420, 60, 330, 330, PALE, { r: 16 }) + T(215, 115, 'scores', { s: 34 }) + T(585, 115, 'scores + 10', { s: 34 }) + col(140, 185, 58, mots, { s: 32 }) + col(290, 185, 58, scores.map((z) => String(z).replace('-', '−')), { s: 36, c: BLEU }) + col(510, 185, 58, mots, { s: 32 }) + col(660, 185, 58, scores.map((z) => z + 10), { s: 36, c: BLEU }) + F(215, 400, 330, 470) + F(585, 400, 470, 470) + T(400, 520, '66%  24%  9%  1%', { s: 42, c: VERT }) + T(400, 572, 'same gaps, same probabilities', { s: 32 })]);
fig.push(['temperature', [0.5, 1, 2].map((t, k) => { const v = softmax(scores, t), x = 50 + k * 250; return v.map((z, i) => R(x + i * 50, 430 - z * 330, 42, z * 330, [ROUGE, VERT, BLEU][k])).join('') + L(x - 8, 430, x + 204, 430) + T(x + 21, 415 - v[0] * 330, pc(v[0]), { s: 30 }) + T(x + 96, 485, `T = ${t}`, { s: 38 }); }).join('') + rang([146, 646], 545, ['sharper', 'flatter'], { s: 34, cs: [ROUGE, BLEU] }) + T(400, 45, 'share of “sofa” on top', { s: 30 })]);
{
  const X = (x) => 400 + x * 60, Y = (y) => 480 - y * 380, s = (x) => 1 / (1 + Math.exp(-x));
  fig.push(['sigmoide', L(90, 480, 710, 480) + L(400, 60, 400, 480, { c: GRIS }) + L(90, 100, 710, 100, { c: GRIS, d: '10 10' }) + courbe(s, -5, 5, X, Y) + P(X(1), Y(s(1))) + T(X(1) + 20, Y(s(1)) + 40, `gap 1: ${pc(s(1))}`, { a: 'start', c: ROUGE, s: 34 }) + P(X(0), Y(0.5), 11, VERT) + T(X(0) - 20, Y(0.5) - 10, 'gap 0: 50%', { a: 'end', c: VERT, s: 34 }) + rang([X(-4), X(0), X(4)], 525, ['−4', '0', '4']) + T(400, 575, 'score of A − score of B', { s: 34 }) + T(80, 112, '1', { a: 'end' }) + T(100, 50, 'probability of A', { a: 'start', s: 34 })]);
}
fig.push(['calcul-stable', R(40, 60, 720, 200, ORANGE, { r: 16 }) + T(400, 120, 'scores 1000, 999, 998', { s: 38 }) + T(400, 180, 'exp(1000) → inf', { s: 38, c: ROUGE }) + T(400, 235, 'inf ÷ inf → nan', { s: 38, c: ROUGE }) + F(400, 272, 400, 325) + T(430, 310, 'subtract the largest', { a: 'start', s: 32 }) + R(40, 335, 720, 200, '#dff1ee', { r: 16 }) + T(400, 395, 'scores 0, −1, −2', { s: 38 }) + T(400, 455, 'exp: 1, 0.37, 0.14', { s: 38, c: VERT }) + T(400, 510, softmax([0, -1, -2]).map((x) => pc(x)).join('  '), { s: 38, c: VERT })]);
// 2. Mesurer la surprise
const suite = ['sleeps', 'on', 'the', 'sofa'];
fig.push(['vraisemblance', T(400, 75, 'The cat …', { s: 42 }) + suite.map((m, i) => R(40 + i * 185, 130, 165, 90, PALE, { r: 12, t: BLEU }) + (i < 3 ? '' : '')).join('') + rang([0, 1, 2, 3].map((i) => 122 + i * 185), 188, suite, { s: 36 }) + rang([0, 1, 2, 3].map((i) => 122 + i * 185), 285, texteP.map((x) => f2(x)), { s: 40, c: VERT }) + rang([0, 1, 2].map((i) => 215 + i * 185), 285, ['×', '×', '×'], { s: 40 }) + F(400, 320, 400, 390) + T(400, 455, f2(texteP.reduce((a, b) => a * b), 4), { s: 60, c: VERT }) + T(400, 525, 'likelihood of the four words', { s: 36 })]);
const lp = texteP.map(Math.log), slp = lp.reduce((a, b) => a + b);
fig.push(['log-probabilite', rang([0, 1, 2, 3].map((i) => 122 + i * 185), 80, suite, { s: 36 }) + rang([0, 1, 2, 3].map((i) => 122 + i * 185), 160, texteP.map((x) => f2(x)), { s: 40, c: VERT }) + [0, 1, 2, 3].map((i) => F(122 + i * 185, 185, 122 + i * 185, 260, GRIS)).join('') + T(400, 235, 'ln', { s: 34 }) + rang([0, 1, 2, 3].map((i) => 122 + i * 185), 315, lp.map((x) => f2(x)), { s: 40, c: BLEU }) + rang([0, 1, 2].map((i) => 215 + i * 185), 315, ['+', '+', '+'], { s: 40 }) + T(400, 420, `sum: ${f2(slp)}`, { s: 54, c: BLEU }) + T(400, 520, 'a product becomes a sum', { s: 38 })]);
{
  const X = (x) => 120 + x * 600, Y = (y) => 490 - y * 85;
  fig.push(['surprise', L(120, 490, 740, 490) + L(120, 50, 120, 490) + courbe((x) => -Math.log(x), 0.0085, 1, X, Y) + [[0.01, 'p = 1%: 4.61', 25, 12], [p[1], `p = 24.2%: ${f2(-Math.log(p[1]))}`, 22, -12], [0.66, 'p = 66%: 0.42', -30, -45]].map(([q, t, dx, dy]) => P(X(q), Y(-Math.log(q))) + T(X(q) + dx, Y(-Math.log(q)) + dy, t, { a: 'start', c: ROUGE, s: 34 })).join('') + P(X(1), Y(0), 11, VERT) + rang([X(0), X(0.5), X(1)], 535, ['0', '0.5', '1']) + T(420, 580, 'probability given to the word that came', { s: 32 }) + T(320, 45, 'surprise = −ln p', { a: 'start', s: 36, c: BLEU })]);
}
{
  const m = -slp / 4;
  fig.push(['perte-moyenne', barres(lp.map((x) => -x), { u: 200, y: 440, c: BLEU, val: () => '', noms: suite }) + rang(lp.map((_, i) => 185 + i * 170), lp.map((x) => 440 + x * 200 + 36), lp.map((x) => f2(-x)), { s: 34, c: '#ffffff' }) + L(100, 440 - m * 200, 770, 440 - m * 200, { c: ROUGE, d: '14 10' }) + T(560, 440 - m * 200 - 60, `mean ${f2(m)}`, { c: ROUGE, s: 38 }) + T(400, 560, 'one surprise per word', { s: 36 }) + T(400, 60, `(1.61 + 0.69 + 0.22 + 0.42) ÷ 4`, { s: 36 })]);
  fig.push(['perplexite', T(400, 70, 'as hesitant as a fair choice among…', { s: 36 }) + [0, 1].map((i) => R(130 + i * 90, 130, 70, 70, VERT, { r: 10 })).join('') + R(310, 130, 70 * (Math.exp(m) - 2), 70, VERT) + T(560, 180, `${f2(Math.exp(m), 1)} words`, { s: 42, c: VERT }) + T(560, 225, 'our model', { s: 32 }) + [0, 1, 2, 3].map((i) => R(130 + i * 90, 280, 70, 70, BLEU, { r: 10 })).join('') + T(620, 330, '4 words', { s: 42, c: BLEU }) + T(620, 375, '25% each', { s: 32 }) + R(130, 430, 70, 70, GRIS, { r: 10 }) + T(500, 480, '1 word: never surprised', { s: 40 }) + T(400, 565, `perplexity = exp(mean loss)`, { s: 36 })]);
}
{
  const f = (x) => x ** 7 * (1 - x) ** 3, X = (x) => 100 + x * 620, Y = (y) => 480 - y * 165000;
  fig.push(['maximum', L(100, 480, 740, 480) + courbe(f, 0, 1, X, Y) + L(X(0.7), Y(f(0.7)), X(0.7), 480, { c: ROUGE, d: '10 8' }) + [0.5, 0.7, 0.9].map((q) => P(X(q), Y(f(q)), 11, q === 0.7 ? ROUGE : VERT)).join('') + T(X(0.7), 90, 'highest at 0.7', { c: ROUGE, s: 38 }) + rang([0, 0.5, 0.7, 0.9].map(X), 522, ['0', '0.5', '0.7', '0.9'], { s: 30 }) + T(400, 575, 'probability we give to “sofa”', { s: 34 }) + T(110, 200, '“sofa”: 7 times', { a: 'start', s: 32 }) + T(110, 245, 'others: 3 times', { a: 'start', s: 32 }) + T(110, 50, 'likelihood', { a: 'start', c: BLEU, s: 34 })]);
}
// 3. Comparer deux lois
const sur = p.map((x) => -Math.log(x)), part = p.map((x, i) => x * sur[i]);
fig.push(['entropie', rang([270, 450, 660], 70, ['how often', 'surprise', 'product'], { s: 34 }) + col(110, 150, 80, mots, { s: 36 }) + col(270, 150, 80, p.map((x) => f2(x, 3)), { s: 36, c: VERT }) + col(365, 150, 80, ['×', '×', '×', '×'], { s: 34 }) + col(450, 150, 80, sur.map((x) => f2(x)), { s: 36, c: BLEU }) + col(555, 150, 80, ['=', '=', '=', '='], { s: 34 }) + col(660, 150, 80, part.map((x) => f2(x)), { s: 36 }) + L(40, 425, 760, 425) + T(400, 500, `entropy: ${f2(entropie(p))}`, { s: 52, c: ROUGE }) + T(400, 565, 'average surprise to expect', { s: 34 })]);
fig.push(['extremes', [[[1, 0, 0, 0], 'certain', '0', ROUGE], [p, 'our model', f2(entropie(p)), VERT], [[0.25, 0.25, 0.25, 0.25], 'uniform', f2(Math.log(4)), BLEU]].map(([v, t, h, c], k) => { const x = 50 + k * 250; return v.map((z, i) => R(x + i * 50, 380 - z * 270, 42, z * 270, c)).join('') + L(x - 8, 380, x + 204, 380) + T(x + 96, 435, t, { s: 36 }) + T(x + 96, 505, h, { s: 50, c }); }).join('') + T(400, 60, 'entropy of a choice among four words', { s: 36 }) + T(400, 570, 'from 0 to ln 4', { s: 34 })]);
fig.push(['entropie-croisee', mots.map((_, i) => R(75 + i * 180, 400 - usage[i] * 420, 62, usage[i] * 420, BLEU) + R(140 + i * 180, 400 - p[i] * 420, 62, p[i] * 420, VERT)).join('') + L(55, 400, 760, 400) + rang(usage.map((_, i) => 106 + i * 180), usage.map((x) => 388 - x * 420), usage.map((x) => pc(x)), { s: 28 }) + rang(p.map((_, i) => 171 + i * 180), p.map((x) => 388 - x * 420), p.map((x) => pc(x)), { s: 28 }) + rang(mots.map((_, i) => 139 + i * 180), 440, mots, { s: 34 }) + R(330, 60, 30, 30, BLEU) + T(375, 87, 'q: real use', { a: 'start' }) + R(560, 60, 30, 30, VERT) + T(605, 87, 'p: model', { a: 'start' }) + T(400, 510, `cross-entropy: ${f2(croisee(usage, p))}`, { s: 46, c: ROUGE }) + T(400, 568, 'model surprise, weighted by real use', { s: 32 })]);
{
  const h = entropie(usage), c = croisee(usage, p), u = 540;
  fig.push(['divergence-kl', T(60, 90, 'cross-entropy', { a: 'start', s: 36 }) + R(60, 110, c * u, 90, ROUGE) + T(60 + (c * u) / 2, 168, f2(c), { s: 42, c: '#ffffff' }) + T(60, 285, 'entropy of real use', { a: 'start', s: 36 }) + R(60, 305, h * u, 90, BLEU) + T(60 + (h * u) / 2, 363, f2(h), { s: 42, c: '#ffffff' }) + R(60 + h * u, 305, (c - h) * u, 90, ORANGE, { t: ROUGE }) + F(660, 480, 60 + h * u + ((c - h) * u) / 2, 402, ROUGE) + T(560, 525, `KL divergence: ${f2(c - h)}`, { s: 40, c: ROUGE }) + T(400, 580, 'the extra surprise caused by the model', { s: 32 })]);
}
{
  const A = [0.5, 0.5], B = [0.99, 0.01], kl = (a, b) => croisee(a, b) - entropie(a);
  fig.push(['asymetrie', [[A, 'A', 110, BLEU], [B, 'B', 490, VERT]].map(([v, t, x, c]) => v.map((z, i) => R(x + i * 110, 290 - z * 200, 80, z * 200, c)).join('') + L(x - 15, 290, x + 205, 290) + rang([x + 40, x + 150], v.map((z) => 278 - z * 200), v.map((z) => pc(z)), { s: 32 }) + T(x + 95, 345, t, { s: 44, c })).join('') + T(400, 430, `KL(A ‖ B) = ${f2(kl(A, B))}`, { s: 46, c: ROUGE }) + T(400, 500, `KL(B ‖ A) = ${f2(kl(B, A))}`, { s: 46, c: ROUGE }) + T(400, 565, 'swapping the two changes the result', { s: 34 })]);
}
fig.push(['une-seule-bonne', rang([270, 420, 640], 75, ['target', 'model', 'target × surprise'], { s: 34 }) + R(30, 183, 740, 68, '#dff1ee', { r: 10 }) + col(110, 150, 80, mots, { s: 36 }) + col(270, 150, 80, cible, { s: 38, c: BLEU }) + col(420, 150, 80, p.map((x) => pc(x)), { s: 38, c: VERT }) + col(640, 150, 80, ['0', f2(sur[1]), '0', '0'], { s: 38 }) + L(40, 425, 760, 425) + T(400, 500, `loss = −ln 0.242 = ${f2(sur[1])}`, { s: 48, c: ROUGE }) + T(400, 565, 'only the right word counts', { s: 34 })]);
// 4. Apprendre, puis lire
const signe = (x, d = 2) => (x > 0 ? '+' : '') + f2(x, d);
fig.push(['gradient', rang([250, 400, 640], 75, ['model', 'target', 'gradient'], { s: 34 }) + col(100, 155, 80, mots, { s: 36 }) + col(250, 155, 80, p.map((x) => f2(x)), { s: 38, c: VERT }) + col(325, 155, 80, ['−', '−', '−', '−'], { s: 34 }) + col(400, 155, 80, cible, { s: 38, c: BLEU }) + col(490, 155, 80, ['=', '=', '=', '='], { s: 34 }) + col(640, 155, 80, gradient.map((x) => signe(x)), { s: 40, cs: gradient.map((x) => (x < 0 ? VERT : ROUGE)) }) + L(40, 430, 760, 430) + T(400, 495, 'negative: raise this score', { s: 38, c: VERT }) + T(400, 555, 'positive: lower this score', { s: 38, c: ROUGE })]);
{
  const p2 = softmax(scores2);
  fig.push(['un-pas', mots.map((_, i) => R(75 + i * 180, 400 - p[i] * 420, 62, p[i] * 420, GRIS) + R(140 + i * 180, 400 - p2[i] * 420, 62, p2[i] * 420, VERT)).join('') + L(55, 400, 760, 400) + rang(p.map((_, i) => 106 + i * 180), p.map((x) => 388 - x * 420), p.map((x) => pc(x)), { s: 28 }) + rang(p2.map((_, i) => 171 + i * 180), p2.map((x) => 388 - x * 420), p2.map((x) => pc(x)), { s: 28 }) + rang(mots.map((_, i) => 139 + i * 180), 440, mots, { s: 34 }) + R(440, 60, 30, 30, GRIS) + T(485, 87, 'before', { a: 'start' }) + R(610, 60, 30, 30, VERT) + T(655, 87, 'after', { a: 'start' }) + T(400, 520, `loss: ${f2(-Math.log(p[1]))} → ${f2(-Math.log(p2[1]))}`, { s: 50, c: ROUGE })]);
  const pp = softmax(p);
  fig.push(['double-softmax', [[p, 'softmax once', 70, VERT], [pp, 'softmax twice', 450, ROUGE]].map(([v, t, x, c]) => v.map((z, i) => R(x + i * 72, 400 - z * 400, 60, z * 400, c)).join('') + L(x - 12, 400, x + 290, 400) + rang(v.map((_, i) => x + 30 + i * 72), v.map((z) => 388 - z * 400), v.map((z) => pc(z)), { s: 28 }) + T(x + 138, 65, t, { s: 38, c }) + T(x + 138, 465, `loss “sofa”: ${f2(-Math.log(v[0]))}`, { s: 34 })).join('') + T(400, 550, 'with 4 words, it can never go below 0.74', { s: 36, c: ROUGE })]);
}
fig.push(['perplexites', T(400, 65, 'same text, same total: −12', { s: 40 }) + [[4, 160, BLEU], [6, 370, VERT]].map(([k, y, c]) => Array.from({ length: k }, (_, i) => R(60 + (i * 680) / k, y, 680 / k - 10, 70, c, { r: 8 })).join('') + T(60, y - 14, `${k} tokens`, { s: 34, c, a: 'start' }) + T(400, y + 120, `loss per token ${12 / k}, perplexity ${f2(Math.exp(12 / k), 1)}`, { s: 36, c })).join('') + T(400, 565, 'different split, different perplexity', { s: 36, c: ROUGE })]);
fig.push(['confiance', T(400, 65, '100 answers given at 80%', { s: 42 }) + Array.from({ length: 100 }, (_, i) => `<circle cx="${70 + (i % 20) * 35}" cy="${130 + Math.floor(i / 20) * 48}" r="13" fill="${i < 60 ? VERT : ROUGE}"/>`).join('') + T(230, 420, '60 right', { s: 44, c: VERT }) + T(570, 420, '40 wrong', { s: 44, c: ROUGE }) + T(400, 500, 'expected: 80 right', { s: 40 }) + T(400, 560, 'this model is overconfident', { s: 38, c: ROUGE })]);
{
  const r = Math.log(3), l = -Math.log(1 / (1 + Math.exp(-0.1 * r)));
  fig.push(['lire-dpo', rang([330, 610], 75, ['better answer', 'worse answer'], { s: 34 }) + R(200, 110, 260, 190, '#dff1ee', { r: 14 }) + R(480, 110, 260, 190, ORANGE, { r: 14 }) + col(100, 165, 90, ['ratio', 'ln ratio'], { s: 34 }) + col(330, 165, 90, ['× 3', f2(r)], { s: 44, c: VERT }) + col(610, 165, 90, ['× 1', '0'], { s: 44, c: ROUGE }) + F(400, 312, 400, 365) + T(400, 415, `Δ = ${f2(r)} − 0 = ${f2(r)}`, { s: 42 }) + T(400, 485, `loss = −ln σ(0.1 × ${f2(r)}) = ${f2(l)}`, { s: 40, c: BLEU }) + T(400, 555, `before training: ${f2(Math.log(2))}`, { s: 36 })]);
}

fs.rmSync(dossier, { recursive: true, force: true });
fs.mkdirSync(dossier, { recursive: true });
fig.forEach(([nom, corps], i) => fs.writeFileSync(path.join(dossier, `${String(i + 1).padStart(2, '0')}-${nom}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">\n<rect x="0" y="0" width="800" height="600" fill="#ffffff"/>\n<g font-family="Segoe UI, Arial, sans-serif" font-weight="700">${corps}</g>\n</svg>\n`));
console.log(fig.length);
