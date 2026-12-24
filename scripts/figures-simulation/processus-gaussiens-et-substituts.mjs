import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, coche, croix, r } from './outils.mjs';
import { cholesky, espere, GRILLE, nuit, processus, RHO } from '../../src/lib/simulateurs/lecons/processus-gaussiens-et-substituts.ts';

// Couleurs : nuits en encre, vraie courbe en vert, modèle (moyenne et bande) en bleu, noyau en violet, gain et alerte en rouge.
const py = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/processus-gaussiens-et-substituts.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 578, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y = 520) => morceaux(xs.map((v) => [R.X(v), y, v]));
const gradY = (R, ys, x = 78) => morceaux(ys.map((v) => [x, R.Y(v) + 10, String(v).replace('-', '−')]), { a: 'end' });
const Z = { x: 90, y: 100, l: 670, h: 380 };
const CM = [20, 40, 60, 80, 100, 120], SIX = CM;
const courbe = (R, f, c = vert, e = 6, d = '') => Ch(GRILLE.map((x) => R.p(x, f(x))), c, e, d);
const nuits = (R, x, f = nuit, k = 12) => x.map((a) => Pt(...R.p(a, f(a)), encre, k)).join('');
const cadre = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const bande = (R, p, c = ciel) => `<path d="M${[...p.map((q) => R.p(q.x, q.m + 1.96 * q.u)), ...[...p].reverse().map((q) => R.p(q.x, q.m - 1.96 * q.u))].map((q) => q.map(r).join(' ')).join('L')}Z" fill="${c}" stroke="${bleu}" stroke-width="2"/>`;
const moyenne = (R, p, c = bleu, e = 6) => Ch(p.map((q) => R.p(q.x, q.m)), c, e);
const modele = (R, x, o, f = nuit) => { const p = processus(x, x.map(f), GRILLE, o); return bande(R, p) + moyenne(R, p); };
const cote = (y = 34) => T(20, y + 60, 'dB', { ...D, s: 30, c: gris });

{ // situation
  A['01-situation'] = titre('how long should the chamber be?') + Bx(40, 262, 150, 56, '#f1f5fb', encre, 4) + Bx(190, 180, 420, 220, ciel, bleu, 10) + Bx(610, 262, 150, 56, '#f1f5fb', encre, 4) + Fl(60, 290, 170, 290, rouge) + Fl(630, 290, 740, 290, vert, 5) + T(400, 300, 'chamber', { s: 40, c: bleu }) + Fl(400, 440, 192, 440, encre, 5) + Fl(400, 440, 608, 440, encre, 5) + T(400, 490, 'x = 20 to 120 cm', { s: 40 }) + T(50, 150, 'engine noise in', { ...D, s: 34, c: rouge }) + T(750, 150, 'noise out, in dB', { ...F, s: 34, c: vert }) + legende('one length = one night of computing', gris, 560, 36);
}
{ // mille nuits
  const pt = (n, x0, y0, col, c, k) => Array.from({ length: n }, (_, i) => `<rect x="${r(x0 + (i % col) * k)}" y="${r(y0 + Math.floor(i / col) * k)}" width="${r(k * 0.7)}" height="${r(k * 0.7)}" fill="${c}"/>`).join('');
  A['02-mille-nuits'] = titre('a fast stand-in for a slow code') + pt(1000, 50, 170, 40, encre, 8.6) + T(222, 145, '1,000 nights', { s: 38 }) + T(222, 440, '2 years, 9 months', { s: 38 }) + pt(50, 470, 170, 10, bleu, 16) + T(600, 145, '50 nights', { s: 38, c: bleu }) + Fl(550, 265, 550, 325, bleu) + boite(450, 335, 300, 90, 'surrogate', bleu, ciel, 42) + T(600, 480, '1,000 answers', { s: 38, c: bleu }) + T(600, 520, 'in under a second', { s: 32, c: bleu }) + legende('fast, but approximate', gris, 575, 36);
}
{ // parabole et spline
  const R = repere(20, 120, 88, 101, Z), n = 6, M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => SIX.reduce((s, x) => s + ((x - 70) / 50) ** (i + j), 0))), b = [0, 1, 2].map((i) => SIX.reduce((s, x) => s + nuit(x) * ((x - 70) / 50) ** i, 0));
  const G = cholesky(M), w = []; for (let i = 0; i < 3; i++) w.push((b[i] - w.reduce((s, v, k) => s + v * G[i][k], 0)) / G[i][i]);
  const t = []; for (let i = 2; i >= 0; i--) t[i] = (w[i] - [0, 1, 2].filter((k) => k > i).reduce((s, k) => s + G[k][i] * t[k], 0)) / G[i][i];
  const q = (x) => t[0] + (t[1] * (x - 70)) / 50 + t[2] * ((x - 70) / 50) ** 2;
  // Spline cubique « sans nœud » : même système que CubicSpline de SciPy, en base de puissances tronquées aux deux nœuds intérieurs restants, plus deux.
  const base = (x) => { const u = (x - 20) / 20; return [1, u, u * u, u ** 3, Math.max(0, u - 2) ** 3, Math.max(0, u - 3) ** 3]; };
  const S = SIX.map((x) => [...base(x), nuit(x)]);
  for (let k = 0; k < n; k++) { const m = S.slice(k).reduce((a, l, i) => (Math.abs(l[k]) > Math.abs(S[a][k]) ? i + k : a), k); [S[k], S[m]] = [S[m], S[k]]; for (let i = 0; i < n; i++) if (i !== k) { const f = S[i][k] / S[k][k]; S[i] = S[i].map((v, j) => v - f * S[k][j]); } }
  const sp = (x) => base(x).reduce((s, v, k) => s + (v * S[k][n]) / S[k][k], 0);
  const pire = (f) => Math.max(...GRILLE.map((x) => Math.abs(f(x) - nuit(x)))).toFixed(1);
  if (pire(q) !== py.chap1.parabole.pire.toFixed(1) || pire(sp) !== py.chap1.spline.pire.toFixed(1)) throw new Error(`courbes : ${pire(q)}, ${pire(sp)}`);
  A['03-parabole'] = titre('six nights, two simple curves') + courbe(R, q, violet, 6, '18 14') + courbe(R, sp, bleu, 6) + nuits(R, SIX) + R.axes + T(R.X(33), R.Y(99.3), 'parabola: 2.6 dB off at worst', { ...D, s: 34, c: violet }) + T(R.X(33), R.Y(99.3) + 46, 'spline: 1.5 dB off at worst', { ...D, s: 34, c: bleu }) + gradX(R, CM) + gradY(R, [90, 95, 100]) + legende('length (cm); noise, in dB');
}
A['04-utile'] = titre('is it worth it? count the nights') + T(60, 160, 'questions to answer', { ...D, s: 38 }) + Bx(60, 180, 680, 60, '#f1f5fb', encre, 6) + T(400, 222, '1,000', { s: 38 }) + T(60, 310, 'nights to learn and check', { ...D, s: 38, c: bleu }) + Bx(60, 330, 34, 60, ciel, bleu, 4) + T(115, 372, '40 + 10', { ...D, s: 38, c: bleu }) + T(400, 480, 'only 30 questions?', { s: 40, c: rouge }) + T(400, 530, 'run the slow code itself', { s: 40, c: rouge });
{ // deux nuits liées
  const R = repere(86, 102, 86, 102, { x: 230, y: 100, l: 390, h: 390 }), h = RHO.se(0.5), e = (k) => Ch(suite(0, 2 * Math.PI, 90, (t) => R.p(94 + 3 * k * Math.cos(t), 94 + 3 * k * (h * Math.cos(t) + Math.sqrt(1 - h * h) * Math.sin(t)))), bleu, 5);
  A['05-deux-nuits'] = titre('two lengths, 10 cm apart') + `<path d="M${suite(0, 2 * Math.PI, 90, (t) => R.p(94 + 7.34 * Math.cos(t), 94 + 7.34 * (h * Math.cos(t) + Math.sqrt(1 - h * h) * Math.sin(t))).map(r).join(' ')).join('L')}Z" fill="${ciel}"/>` + e(2.447) + e(1) + Lg(R.X(94), R.Y(86), R.X(94), R.Y(102), clair, 3) + Lg(R.X(86), R.Y(94), R.X(102), R.Y(94), clair, 3) + R.axes + morceaux([90, 94, 98].map((v) => [R.X(v), 528, v])) + morceaux([90, 98].map((v) => [215, R.Y(v) + 10, v]), { a: 'end' }) + T(110, 290, 'noise', { s: 32 }) + T(100, 340, 'at 50 cm', { s: 32 }) + T(425, 578, 'noise at 40 cm (dB)', { s: 32 }) + T(R.X(98.5), R.Y(88), 'ρ = 0.88', { s: 40, c: violet }) + T(725, 200, '95%', { s: 34, c: bleu }) + Lg(690, 190, R.X(100.6), R.Y(99.3), bleu, 3);
}
{ // conditionner
  const R = repere(85, 103, 0, 0.3, { x: 60, y: 120, l: 680, h: 330 }), g = (m, u) => (v) => Math.exp(-(((v - m) / u) ** 2) / 2) / u / Math.sqrt(2 * Math.PI), t = (f, c, e) => Ch(suite(85, 103, 240, (v) => R.p(v, f(v))), c, e);
  A['06-conditionner'] = titre('one night at 40 cm: 91.9 dB') + `<path d="M${suite(85, 103, 240, (v) => R.p(v, g(92.15, 1.41)(v)).map(r).join(' ')).join('L')}Z" fill="${ciel}"/>` + t(g(94, 3), gris, 6) + t(g(92.15, 1.41), bleu, 8) + Lg(60, 450, 740, 450, gris, 4) + T(R.X(95.2), R.Y(0.15), 'before: 94 dB, sd 3', { ...D, s: 32, c: gris }) + T(R.X(93.7), R.Y(0.235), 'after: 92.15 dB, sd 1.41', { ...D, s: 32, c: bleu }) + morceaux([88, 91, 94, 97, 100].map((v) => [R.X(v), 490, v])) + legende('noise at 50 cm, in dB', encre, 550, 36);
}
{ // noyau
  const R = repere(0, 80, 0, 1.05, Z), pts = [[10, '0.88'], [20, '0.61'], [40, '0.14']];
  A['07-noyau'] = titre('close lengths, similar noise') + Ch(suite(0, 80, 160, (d) => R.p(d, RHO.se(d / 20))), violet, 8) + pts.map(([d]) => Pt(...R.p(d, RHO.se(d / 20)), violet, 13)).join('') + R.axes + morceaux(pts.map(([d, t]) => [R.X(d) + 24, R.Y(RHO.se(d / 20)) - 8, t]), { s: 38, c: violet, a: 'start' }) + T(R.X(42), R.Y(0.85), 'length ℓ = 20 cm', { ...D, s: 40, c: violet }) + gradX(R, [0, 20, 40, 60, 80]) + gradY(R, [0, 0.5, 1]) + legende('distance d (cm); correlation ρ');
}
{ // processus : tirages a priori
  const R = repere(20, 120, 84, 104, Z), x = GRILLE.filter((_, i) => i % 2 === 0), G = cholesky(x.map((a, i) => x.map((b, j) => 9 * RHO.se((a - b) / 20) + (i === j ? 1e-5 : 0))));
  let g = 2026; const u = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tir = () => { const z = x.map(() => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())); return x.map((a, i) => R.p(a, 94 + G[i].reduce((s, v, k) => s + v * z[k], 0))); };
  A['08-processus'] = titre('five functions drawn at random') + Bx(R.X(20), R.Y(99.88), 670, R.Y(88.12) - R.Y(99.88), ciel, 'none', 0) + Lg(R.X(20), R.Y(94), R.X(120), R.Y(94), gris, 4, '14 12') + cadre('p8', Z, [bleu, vert, rouge, violet, encre].map((c) => Ch(tir(), c, 5)).join('')) + R.axes + gradX(R, CM) + gradY(R, [88, 94, 100]) + legende('length (cm); noise (dB), before any night');
}
{ // deux nuits
  const R = repere(20, 120, 84, 107, Z), y = { 40: 91.9, 60: 90 };
  A['09-ensemble'] = titre('two nights: they work together') + modele(R, [40, 60], { l: 20, pepite: 0 }, (a) => y[a]) + Lg(...R.p(50, 85), ...R.p(50, 90.1), rouge, 5) + nuits(R, [40, 60], (a) => y[a]) + R.axes + T(R.X(48), R.Y(105), 'at 50 cm: 90.65 dB', { ...D, s: 36, c: bleu }) + T(R.X(48), R.Y(105) + 46, 'sd 0.52 instead of 1.41', { ...D, s: 36, c: bleu }) + gradX(R, CM) + gradY(R, [86, 90, 94, 98]) + legende('length (cm); noise, in dB');
}
{ // bande qui ment
  const R = repere(20, 120, 88, 101, Z);
  A['10-bande'] = titre('a fine band… and the truth') + modele(R, SIX, { l: 20 }) + courbe(R, nuit, vert, 6, '16 12') + nuits(R, SIX) + R.axes + T(R.X(33), R.Y(99.4), 'blue: model, 95% band', { ...D, s: 34, c: bleu }) + T(R.X(33), R.Y(99.4) + 44, 'dashes: true curve', { ...D, s: 34, c: vert }) + T(R.X(33), R.Y(99.4) + 88, 'inside the band: 37%', { ...D, s: 34, c: rouge }) + gradX(R, CM) + gradY(R, [90, 95, 100]) + legende('length (cm); noise, in dB; ℓ = 20 cm');
}
{ // loin
  const x = suite(20, 220, 200, (v) => v), R = repere(20, 220, 84, 111, Z), p = processus(SIX, SIX.map(nuit), x, { l: 20 });
  A['11-loin'] = titre('far from the nights: only the prior') + Bx(R.X(120), 100, R.X(220) - R.X(120), 380, '#f1f5fb', 'none', 0) + bande(R, p) + moyenne(R, p) + nuits(R, SIX) + R.axes + T(R.X(200), R.Y(94) - 16, '94 dB', { s: 38, c: bleu }) + T(R.X(170), R.Y(108.5), 'nothing computed', { s: 34 }) + T(R.X(70), R.Y(108.5), 'six nights', { s: 34 }) + gradX(R, [20, 70, 120, 170, 220]) + gradY(R, [88, 94, 100]) + legende('length (cm); noise, in dB; ℓ = 20 cm');
}
{ // trois longueurs
  const l = [[5], [10], [30]];
  A['12-longueur'] = titre('same six nights, three lengths') + l.map(([k], i) => { const z = { x: 40 + i * 250, y: 170, l: 220, h: 270 }, R = repere(20, 120, 86, 101, z); return cadre(`p12${i}`, z, modele(R, SIX, { l: k }) + courbe(R, nuit, vert, 4, '10 8')) + nuits(R, SIX, nuit, 8) + R.axes; }).join('') + morceaux(l.map(([k], i) => [150 + i * 250, 145, `ℓ = ${k} cm`]), { s: 38, c: violet }) + morceaux([[150, 495, 'covers 100%'], [400, 495, 'covers 100%'], [650, 495, 'covers 7%', rouge]], { s: 34, c: bleu }) + legende('green dashes: the true curve', vert, 560, 36);
}
{ // régularité
  const l = [['m12', 'broken'], ['m52', 'smooth'], ['se', 'very smooth']], x = suite(0, 100, 200, (v) => v);
  A['13-regularite'] = titre('how smooth is the answer?') + l.map(([n], i) => {
    const R = repere(0, 100, -3, 3, { x: 250, y: 100 + i * 150, l: 510, h: 130 }), G = cholesky(x.map((a, p) => x.map((b, q) => RHO[n]((a - b) / 20) + (p === q ? 1e-6 : 0))));
    let g = 7; const u = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const z = x.map(() => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()));
    return Lg(250, R.Y(0), 760, R.Y(0), clair, 3) + Ch(x.map((a, p) => R.p(a, G[p].reduce((s, v, k) => s + v * z[k], 0))), [rouge, bleu, violet][i], 5);
  }).join('') + morceaux([[30, 160, 'exponential', rouge], [30, 310, 'Matérn 5/2', bleu], [30, 460, 'squared', violet], [30, 498, 'exponential', violet]], { s: 34, a: 'start' }) + legende('one random draw each, same length ℓ', gris, 572, 34);
}
{ // vraisemblance
  const L = suite(Math.log(3), Math.log(100), 80, Math.exp), v = (n, l) => {
    const x = suite(20, 120, n - 1, (a) => a), G = cholesky(x.map((a, i) => x.map((b, j) => RHO.m52((a - b) / l) + (i === j ? 1e-6 : 0)))), c = [];
    x.forEach((a, i) => c.push((nuit(a) - 94 - c.reduce((s, q, k) => s + q * G[i][k], 0)) / G[i][i]));
    return (-n / 2) * (Math.log((2 * Math.PI * c.reduce((s, q) => s + q * q, 0)) / n) + 1) - G.reduce((s, q, i) => s + Math.log(q[i]), 0);
  }, R = repere(Math.log(3), Math.log(100), -31, -13, Z), t = (n, c) => Ch(L.map((l) => R.p(Math.log(l), v(n, l))), c, 7);
  A['14-vraisemblance'] = titre('which length is most plausible?') + cadre('p14', Z, t(6, gris) + t(11, violet)) + Lg(R.X(Math.log(19)), R.Y(v(11, 19)), R.X(Math.log(19)), R.Y(-31), violet, 4, '10 10') + Pt(R.X(Math.log(19)), R.Y(v(11, 19)), violet, 14) + R.axes + T(110, R.Y(-28.2), '11 nights:', { ...D, s: 34, c: violet }) + T(110, R.Y(-30.2), 'summit at 19 cm', { ...D, s: 34, c: violet }) + T(R.X(Math.log(5)), R.Y(-14.3), '6 nights: no summit', { ...D, s: 34, c: gris }) + morceaux([3, 10, 30, 100].map((l) => [R.X(Math.log(l)), 520, l])) + gradY(R, [-30, -25, -20, -15]) + legende('length ℓ (cm, log scale); ln ℒ');
}
{ // pièges
  const z = (i) => ({ x: 40 + i * 250, y: 190, l: 220, h: 200 }), prof = (x, l) => { const G = cholesky(x.map((a, i) => x.map((b, j) => RHO.se((a - b) / l) + (i === j ? 1e-6 : 0)))), c = []; x.forEach((a, i) => c.push((nuit(a) - 94 - c.reduce((s, q, k) => s + q * G[i][k], 0)) / G[i][i])); return (-x.length / 2) * (Math.log((2 * Math.PI * c.reduce((s, q) => s + q * q, 0)) / x.length) + 1) - G.reduce((s, q, i) => s + Math.log(q[i]), 0); };
  const L = suite(Math.log(3), Math.log(150), 90, (a) => a), huit = suite(20, 120, 7, (a) => a), dess = (i, x) => { const v = L.map((l) => prof(x, Math.exp(l))), haut = Math.max(...v), R = repere(L[0], L.at(-1), haut - 9, haut + 1, z(i)); return cadre(`p15${i}`, z(i), Ch(L.map((l, k) => R.p(l, v[k])), violet, 6)) + R.axes; };
  const zq = z(0), Rq = repere(20, 120, 86, 101, zq), q = [30, 45, 60, 110];
  A['15-pieges'] = titre('three traps') + cadre('p15q', zq, modele(Rq, q, { l: 30 }) + courbe(Rq, nuit, vert, 4, '10 8')) + nuits(Rq, q, nuit, 8) + Rq.axes + dess(1, SIX) + dess(2, huit) + morceaux([[150, 150, 'too few nights'], [400, 150, 'at the edge'], [650, 150, 'two summits']], { s: 34, c: rouge }) + morceaux([[150, 440, '4 nights'], [400, 440, '6 nights'], [650, 440, '8 nights']], { s: 34, c: encre }) + morceaux([[150, 485, 'covers 49%'], [400, 485, 'ln ℒ against ℓ'], [650, 485, 'ln ℒ against ℓ']], { s: 28 }) + legende('always look at the curve of ln ℒ', encre, 560, 36);
}
{ // pépite
  const K = (e, x, t) => morceaux([[x, 230, '1'], [x + 190, 230, '0.9999875'], [x, 300, '0.9999875'], [x + 190, 300, '1']], { s: 34, c: encre });
  A['16-pepite'] = titre('two nights 1 mm apart') + Bx(60, 170, 420, 170, '#f1f5fb', encre, 10) + K(0, 160) + T(510, 245, 'nearly equal rows', { ...D, s: 30, c: rouge }) + T(510, 290, 'κ = 160,000', { ...D, s: 36, c: rouge }) + T(400, 420, '101 nights, one per cm:', { s: 38 }) + morceaux([[215, 485, 'plain: Cholesky fails', rouge], [590, 485, 'with a nugget: it works', vert]], { s: 32 }) + legende('nugget: a tiny number added to the diagonal', gris, 560, 34);
}
{ // bruit
  const z = (i) => ({ x: 60 + i * 380, y: 170, l: 310, h: 280 }), y = { 40: 91.9 };
  A['17-bruit'] = titre('through the point, or near it?') + [0.003, 0.5].map((s, i) => { const R = repere(20, 60, 86, 100, z(i)), p = processus([40], [91.9], suite(20, 60, 80, (a) => a), { l: 20, pepite: s }); return cadre(`p17${i}`, z(i), bande(R, p) + moyenne(R, p)) + (i ? Lg(...R.p(40, 90.92), ...R.p(40, 92.88), rouge, 6) : '') + Pt(...R.p(40, y[40]), encre, 12) + R.axes; }).join('') + morceaux([[215, 145, 'nugget: 0.003 dB'], [595, 145, 'noise: σ = 0.5 dB', rouge]], { s: 36, c: bleu }) + morceaux([[215, 500, 'rerun: same answer'], [595, 500, 'rerun: another answer']], { s: 32, c: encre }) + legende('noise at 40 cm: 91.9 dB', gris, 560, 34);
}
{ // mis de côté
  const R = repere(0, 7, -4, 4, { x: 110, y: 120, l: 640, h: 340 }), pts = (l, c, d) => l.map((v, i) => Pt(R.X(i + 1) + d, R.Y(v), c, 13)).join('');
  A['18-mis-de-cote'] = titre('guess each night without it') + Bx(110, R.Y(1.96), 640, R.Y(-1.96) - R.Y(1.96), menthe, 'none', 0) + Lg(110, R.Y(0), 750, R.Y(0), gris, 3) + pts(py.chap3.z20, rouge, -12) + pts(py.chap3.z10, bleu, 12) + R.axes + morceaux(CM.map((v, i) => [R.X(i + 1), 500, v])) + morceaux([[98, R.Y(1.96) + 10, '1.96'], [98, R.Y(-1.96) + 10, '−1.96'], [98, R.Y(0) + 10, '0']], { a: 'end' }) + T(130, 108, 'red, ℓ = 20 cm: 4 out of 6 outside', { ...D, s: 34, c: rouge }) + T(130, 555, 'blue, ℓ = 10 cm: all inside', { ...D, s: 34, c: bleu }) + T(760, 555, 'cm', { ...F, s: 30, c: gris });
}
{ // fente
  const R = repere(20, 120, 89, 96.5, Z), v = py.chap3.fente.courbe, x = [20, 35, 50, 80, 95, 110], f = (a) => v[a - 20], p = processus(x, x.map(f), GRILLE, { l: 18, u0: 0.04, m0: 93.76, rho: RHO.m52, pepite: 0.0001 });
  A['19-fente'] = titre('six quiet nights, a hidden dip') + bande(R, p) + moyenne(R, p) + courbe(R, f, vert, 6, '16 12') + nuits(R, x, f) + R.axes + T(R.X(48), R.Y(90.1), '42 cm: 89.7 dB, unseen', { ...D, s: 36, c: vert }) + T(R.X(66), R.Y(95.4), 'band: 93.7 to 93.9 dB', { ...D, s: 34, c: bleu }) + gradX(R, CM) + gradY(R, [90, 92, 94, 96]) + legende('length of the side tube (cm); noise, in dB');
}
const carre = { x: 90, y: 100, l: 400, h: 400 };
{ // plan
  const R = repere(20, 90, 20, 90, carre), h = 400 / 40;
  A['20-plan'] = titre('40 nights, two chambers') + Array.from({ length: 41 }, (_, i) => Lg(90 + i * h, 100, 90 + i * h, 500, '#eef2f8', 2) + Lg(90, 100 + i * h, 490, 100 + i * h, '#eef2f8', 2)).join('') + py.chap45.plan_brut.map((q) => Pt(...R.p(...q), encre, 7)).join('') + R.axes + gradX(R, [20, 55, 90], 540) + gradY(R, [20, 55, 90]) + T(290, 582, 'chamber 1 (cm)', { s: 32, c: gris }) + T(520, 180, 'up: chamber 2', { ...D, s: 32, c: gris }) + T(520, 290, 'one night in', { ...D, s: 36 }) + T(520, 334, 'each column,', { ...D, s: 36 }) + T(520, 378, 'one in each row', { ...D, s: 36 });
}
{ // validation
  const R = repere(90, 102, 90, 102, { x: 110, y: 100, l: 400, h: 400 });
  A['21-validation'] = titre('ten new nights judge the model') + Lg(...R.p(90, 90), ...R.p(102, 102), gris, 4, '14 12') + py.chap45.points.map(([, , v, m, u]) => { const c = Math.abs(v - m) <= u ? bleu : rouge; return Lg(...R.p(v, m - u), ...R.p(v, m + u), c, 5) + Pt(...R.p(v, m), c, 9); }).join('') + R.axes + gradX(R, [90, 94, 98, 102], 540) + gradY(R, [90, 94, 98, 102], 98) + T(310, 582, 'computed noise (dB)', { s: 32, c: gris }) + T(540, 170, 'up: guessed', { ...D, s: 32, c: gris }) + T(530, 280, '9 bands out', { ...D, s: 38, c: bleu }) + T(530, 324, 'of 10 hold', { ...D, s: 38, c: bleu }) + T(540, 400, '1 does not', { ...D, s: 38, c: rouge });
}
{ // prochain essai : sans réponse
  const R = repere(20, 120, 88, 100, Z), q = [30, 45, 60, 110];
  A['22-prochain'] = titre('where should the next night go?') + nuits(R, q) + R.axes + T(R.X(60), R.Y(88.8), 'best so far', { s: 34, c: vert }) + T(R.X(85), R.Y(92.6), '?', { s: 90, c: rouge }) + T(R.X(24), R.Y(89.4), '?', { s: 90, c: rouge }) + T(R.X(66), R.Y(97.6), 'near the best, or in the gap?', { s: 38 }) + gradX(R, CM) + gradY(R, [90, 95, 100]) + legende('length (cm); noise, in dB');
}
{ // amélioration espérée : deux paris, chaque cloche dessinée à sa propre hauteur
  if (espere(92, 2, 90).toFixed(3) !== '0.167' || espere(90.5, 0.3, 90).toFixed(3) !== '0.006') throw new Error('exemple');
  const cloche = (m, u, y, c, f) => {
    const R = repere(85, 99, 0, 1.05, { x: 60, y, l: 680, h: 150 }), g = (v) => Math.exp(-(((v - m) / u) ** 2) / 2);
    return `<path d="M${[...suite(85, 90, 200, (v) => R.p(v, g(v))), R.p(90, 0), R.p(85, 0)].map((q) => q.map(r).join(' ')).join('L')}Z" fill="${f}"/>` + Ch(suite(85, 99, 700, (v) => R.p(v, g(v))), c, 6) + Lg(60, y + 150, 740, y + 150, gris, 4);
  };
  const R = repere(85, 99, 0, 1, { x: 60, y: 130, l: 680, h: 150 });
  A['23-amelioration'] = titre('safe bet or bold bet?') + cloche(90.5, 0.3, 130, bleu, '#9cc2f5') + cloche(92, 2, 315, violet, '#d5b3ea') + Lg(R.X(90), 112, R.X(90), 465, rouge, 5, '14 10') + T(R.X(89.8), 126, 'best: 90 dB', { ...F, s: 34, c: rouge }) + morceaux([[430, 170, 'safe: 90.5 dB, sd 0.3', bleu], [430, 214, 'gain 0.006 dB', bleu], [538, 332, '92 dB, sd 2', violet], [538, 374, 'gain 0.167 dB', violet], [70, 370, 'bold:', violet]], { s: 34, a: 'start' }) + morceaux([86, 88, 90, 92, 94, 96, 98].map((v) => [R.X(v), 502, v])) + legende('the bold bet wins this time', encre, 565, 36);
}
{ // boucle
  const l = py.boucle, dep = [[30, nuit(30)], [50, nuit(50)], [90, nuit(90)], [110, nuit(110)]], R = repere(20, 120, 88.5, 96.5, Z);
  A['24-boucle'] = titre('one night after another') + cadre('p24', Z, courbe(R, nuit, vert, 5, '14 12')) + dep.map((q) => Pt(...R.p(...q), encre, 13)).join('') + l.slice(0, 3).map((q) => Pt(...R.p(q[0], nuit(q[0])), rouge, 15)).join('') + R.axes + morceaux([[R.X(65), R.Y(nuit(65)) + 46, '5'], [R.X(59), R.Y(nuit(60)) + 46, '6'], [R.X(79.5), R.Y(nuit(75)) + 34, '7']], { s: 40, c: rouge }) + T(R.X(38), R.Y(95.6), 'black: the first 4 nights', { ...D, s: 34 }) + T(R.X(38), R.Y(95.6) + 44, 'red: chosen by the model', { ...D, s: 34, c: rouge }) + gradX(R, CM) + gradY(R, [90, 92, 94, 96]) + legende('length (cm); noise, in dB; ℓ = 15 cm');
}
{ // duel
  const l = [['latin', encre, 13, '20 nights spread out'], ['latin_puis_creux', violet, 32, '19 spread out + the model’s dip'], ['descente15', gris, 39, '8 spread out + plain descent'], ['ei', bleu, 40, '8 spread out + 12 chosen by gain']];
  l.forEach(([k, , n]) => { if (py.chap45.duel[k].pres !== n) throw new Error('duel'); });
  const y = (i) => 160 + i * 103;
  A['25-duel'] = titre('20 nights each, 40 repeats') + l.map(([, c, n], i) => Bx(60, y(i), 680, 38, '#f1f5fb', 'none', 6) + Bx(60, y(i), 17 * n, 38, c, 'none', 6)).join('') + morceaux(l.map(([, c, , t], i) => [60, y(i) - 14, t, c]), { s: 34, a: 'start' }) + morceaux(l.map(([, c, n], i) => [740, y(i) - 14, `${n}/40`, c]), { s: 38, a: 'end' }) + legende('how often: within 0.1 dB of the best', gris, 570, 36);
}
{ // aucune garantie
  A['26-garantie'] = titre('the rule says stop. Too early!') + boite(50, 140, 320, 130, '6 nights, flat', bleu, ciel, 38) + Fl(375, 205, 435, 205) + boite(440, 140, 310, 130, 'gain: 0.00 dB', bleu, ciel, 38) + Fl(595, 275, 595, 330) + boite(440, 335, 310, 110, 'stop?', rouge, peche, 44) + T(210, 370, 'yet at 42 cm:', { s: 38, c: vert }) + T(210, 425, '4 dB quieter', { s: 42, c: vert }) + legende('the model cannot want what it cannot imagine', encre, 540, 34);
}
{ // mille
  const R = repere(20, 90, 20, 90, carre), k = 400 / 14, v = py.chap45.carte, t = (x) => Math.max(0, Math.min(1, (x - 90.5) / 9));
  const cell = v.map((m, i) => { const [a, b] = [20 + 5 * Math.floor(i / 15), 20 + 5 * (i % 15)], q = t(m), c = [0, 1, 2].map((j) => Math.round([25, 82, 173][j] + ([240, 245, 252][j] - [25, 82, 173][j]) * q)); return `<rect x="${r(Math.max(90, R.X(a) - k / 2))}" y="${r(Math.max(100, R.Y(b) - k / 2))}" width="${r(Math.min(R.X(a) + k / 2, 490) - Math.max(90, R.X(a) - k / 2) + 0.4)}" height="${r(Math.min(R.Y(b) + k / 2, 500) - Math.max(100, R.Y(b) - k / 2) + 0.4)}" fill="rgb(${c})"/>`; }).join('');
  A['27-mille'] = titre('1,000 answers from 50 nights') + cell + R.axes + gradX(R, [20, 55, 90], 540) + gradY(R, [20, 55, 90]) + T(290, 582, 'chamber 1 (cm)', { s: 32, c: gris }) + T(520, 160, 'up: chamber 2', { ...D, s: 32, c: gris }) + T(520, 230, 'dark: quiet', { ...D, s: 36, c: bleu }) + morceaux([[520, 310, '9 checks in 10:', encre], [520, 350, 'under 0.4 dB', encre], [520, 400, 'worst: 1.8 dB', encre], [520, 460, '95% bands:', rouge], [520, 500, 'too narrow', rouge]], { s: 34, a: 'start' });
}
A['28-choisir'] = titre('which surrogate?') + [['one bump, narrow range', 'parabola', vert, menthe], ['one input, many nights', 'spline', vert, menthe], ['few nights, few inputs', 'Gaussian process', bleu, ciel], ['jump or hidden dip', 'none is safe', rouge, peche]].map(([, b, c, f], i) => Fl(395, 158 + i * 108, 440, 158 + i * 108, gris, 5) + Bx(450, 118 + i * 108, 310, 80, f, c, 12)).join('') + morceaux([[385, 170, 'one bump, narrow range'], [385, 278, 'one input, many nights'], [385, 386, 'few nights, few inputs'], [385, 494, 'a jump, a hidden dip']], { s: 31, c: encre, a: 'end' }) + morceaux([[605, 170, 'parabola', vert], [605, 278, 'spline', vert], [605, 386, 'Gaussian process', bleu], [605, 494, 'none is safe', rouge]], { s: 34 }) + legende('then keep a few nights to check', gris, 570, 34);

export default A;
