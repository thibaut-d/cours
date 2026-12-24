import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, r } from './outils.mjs';
import { air, calibrer, heures, noyau, releves, taille, TAUS } from '../../src/lib/simulateurs/lecons/calibrer-un-modele.ts';

// Couleurs : relevés en encre, réalité en vert (tirets), modèle à une capacité en bleu, écart de modèle en violet, alerte ou deux capacités en rouge.
const py = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/calibrer-un-modele.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 578, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const Z = { x: 90, y: 100, l: 670, h: 380 };
const gradX = (R, xs, y = 520) => morceaux(xs.map((v) => [R.X(v), y, v]));
const gradY = (R, ys, x = 78) => morceaux(ys.map((v) => [x, R.Y(v) + 10, String(v).replace('-', '−')]), { a: 'end' });
const cadre = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const surface = (pts, f, c = 'none', e = 2) => `<path d="M${pts.map((q) => q.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${c}" stroke-width="${e}"/>`;
const bande = (R, p, f = ciel, c = bleu) => surface([...p.map((q) => R.p(q.t, q.m + 1.96 * q.u)), ...[...p].reverse().map((q) => R.p(q.t, q.m - 1.96 * q.u))], f, c);
const t10 = heures(10), y10 = releves(10);
if (y10.some((v, i) => Math.abs(v - py.chap1.releves[i]) > 1e-9)) throw new Error('relevés différents de Python');
const points = (R, k = 9) => t10.map((t, i) => Pt(...R.p(t, y10[i]), encre, k)).join('');
const un = (tau) => (t) => 5 + 15 * Math.exp(-t / tau);
const trace = (R, f, a, b, c, e = 6, d = '') => Ch(suite(a, b, 200, (t) => R.p(t, f(t))), c, e, d);
const loi = (genre, u0 = 1) => { const c = calibrer(t10, y10, genre, [], u0); return TAUS.map((t, i) => [t, c.p[i]]); };
const cloche = (R, pts, c, f, haut) => { const m = Math.max(...pts.map((p) => p[1])); const q = pts.filter((p) => p[1] > m / 1e3).map((p) => R.p(p[0], (p[1] / m) * haut)); return surface([[q[0][0], R.Y(0)], ...q, [q[q.length - 1][0], R.Y(0)]], f, c, 5); };
/** La loi sans écart est très étroite : elle se trace sur une grille plus fine. */
const fine = () => { const l = suite(8.7, 10.1, 280, (tau) => [tau, t10.reduce((s, t, i) => s + (y10[i] - un(tau)(t)) ** 2, 0)]), b = Math.min(...l.map((v) => v[1])); return l.map(([t, S]) => [t, Math.exp((b - S) / 0.08)]); };
const TAU1 = py.chap1.tau;

{ // la nuit
  const R = repere(0, 10, 8, 21, Z);
  A['01-nuit'] = titre('one night, twenty readings') + points(R, 11) + R.axes + T(R.X(2.6), R.Y(18.6), 'model: 5 + 15 · e^(−t/τ)', { ...D, s: 40, c: bleu }) + T(R.X(2.6), R.Y(18.6) + 52, 'which τ?', { ...D, s: 44, c: bleu }) + gradX(R, [0, 2, 4, 6, 8, 10]) + gradY(R, [10, 15, 20]) + legende('hours since the heating stopped; °C');
}
A['02-realite'] = titre('our made-up reality') + Bx(40, 110, 330, 175, menthe, vert) + T(205, 168, 'quick part', { s: 40, c: vert }) + morceaux([[205, 216, 'air, furniture,'], [205, 254, 'wall surface']], { c: encre, s: 32 }) + Bx(430, 110, 330, 175, menthe, vert) + T(595, 168, 'slow part', { s: 40, c: vert }) + T(595, 232, 'heart of the walls', { s: 32 }) + Lg(376, 200, 424, 200, vert, 12) + Fl(205, 292, 205, 352, rouge, 7) + T(230, 336, 'losses', { ...D, s: 32, c: rouge }) + Lg(40, 380, 760, 380, clair, 4) + boite(40, 410, 330, 90, 'one block, one τ', bleu, ciel, 36) + T(430, 468, 'our model', { ...D, s: 40, c: bleu }) + legende('we know the defect; the person fitting does not', gris, 565, 32);
{ // ajustement
  const R = repere(0, 10, 8, 21, Z);
  A['03-ajuster'] = titre('the best fit') + trace(R, un(TAU1), 0, 10, bleu, 7) + points(R, 10) + R.axes + T(R.X(3.6), R.Y(18.8), 'τ = 9.4 h', { ...D, s: 48, c: bleu }) + T(R.X(3.6), R.Y(18.8) + 52, 'typical residual: 0.34 °C', { ...D, s: 36 }) + gradX(R, [0, 2, 4, 6, 8, 10]) + gradY(R, [10, 15, 20]) + legende('hours; °C');
}
{ // résidus
  const R = repere(0, 10.3, -1.1, 0.7, Z), e = t10.map((t, i) => y10[i] - un(TAU1)(t));
  A['04-residus'] = titre('the residuals tell a story') + e.map((v, i) => Lg(R.X(t10[i]), R.Y(0), ...R.p(t10[i], v), v < 0 ? rouge : bleu, 9) + Pt(...R.p(t10[i], v), v < 0 ? rouge : bleu, 10)).join('') + Lg(R.X(0), R.Y(0), R.X(10.3), R.Y(0), gris, 4) + R.axes + T(R.X(3.2), R.Y(-0.85), 'too cold for 5 hours', { ...D, s: 38, c: rouge }) + T(R.X(1.2), R.Y(0.52), 'then too warm for 5 hours', { ...D, s: 38, c: bleu }) + gradX(R, [0, 2, 4, 6, 8, 10]) + gradY(R, [-1, -0.5, 0, 0.5], 82) + legende('hours; reading − model, in °C');
}
{ // durée
  const R = repere(0, 42, 8, 10.8, Z), l = Object.entries(py.chap1.durees).map(([d, t]) => [+d, t]);
  A['05-duree'] = titre('listen longer, get another τ') + Ch(l.map(([d, t]) => R.p(d, t)), bleu, 5, '12 12') + l.map(([d, t]) => Pt(...R.p(d, t), bleu, 14)).join('') + R.axes + morceaux(l.map(([d, t], i) => [R.X(d) + (i ? 0 : 72), R.Y(t) + (i ? -28 : 14), `${t.toFixed(1)} h`]), { s: 38, c: bleu }) + gradX(R, [5, 10, 20, 40]) + gradY(R, [8, 9, 10]) + legende('listening time (h); best τ (h)');
}
{ // quel vrai τ
  const z = { x: 40, y: 170, l: 330, h: 250 }, R = repere(0, 40, 5, 21, z), z2 = { ...z, x: 430 }, R2 = repere(0, 40, Math.log(0.2), Math.log(16), z2), g = (t) => Math.log(air(t) - 5);
  A['06-vrai'] = titre('which “true τ”?') + surface([...suite(0, 40, 120, (t) => R.p(t, air(t))), R.p(40, 5), R.p(0, 5)], menthe) + trace(R, air, 0, 40, vert, 6) + R.axes + Ch(suite(0, 40, 120, (t) => R2.p(t, g(t))), vert, 6) + Ch(suite(6, 40, 10, (t) => { const [a, b] = R2.p(t, g(40) + (40 - t) / py.chap1.lent); return [a, b - 14]; }), violet, 5, '14 10') + R2.axes + morceaux([[205, 135, 'all the heat lost'], [595, 135, 'late slope']], { s: 36, c: encre }) + T(205, 480, 'C/G = 10.0 h', { s: 42, c: vert }) + T(595, 480, 'slow slope: 10.7 h', { s: 36, c: violet }) + legende('same room over 40 h; right: log scale', gris, 560, 32);
}
{ // séparer
  const ligne = (y, garde, n = 20) => Array.from({ length: n }, (_, i) => `<circle cx="${r(300 + i * 23.5)}" cy="${y}" r="9" fill="${garde(i) ? '#fff' : bleu}" stroke="${garde(i) ? rouge : bleu}" stroke-width="5"/>`).join('');
  A['07-separer'] = titre('three ways to hold data back') + morceaux([[30, 170, 'at random'], [30, 290, 'later hours'], [30, 415, 'another trial']], { s: 36, c: encre, a: 'start' }) + ligne(158, (i) => [2, 6, 11, 13, 17].includes(i)) + ligne(278, (i) => i > 13) + ligne(385, () => false) + ligne(425, () => true) + morceaux([[523, 208, 'easy: neighbours tell'], [523, 328, 'harder: must extend'], [523, 476, 'hardest: must transfer']], { s: 32 }) + `<circle cx="180" cy="548" r="10" fill="${bleu}"/><circle cx="430" cy="548" r="9" fill="#fff" stroke="${rouge}" stroke-width="5"/>` + morceaux([[202, 559, 'to fit', bleu], [452, 559, 'to check', rouge]], { s: 34, a: 'start' });
}
{ // loi a posteriori
  const R = repere(8, 11.5, 0, 1.15, Z);
  A['08-loi'] = titre('a distribution for τ') + cloche(R, fine(), bleu, ciel, 1) + Lg(R.X(8), R.Y(0), R.X(11.5), R.Y(0), gris, 4) + T(R.X(9.75), R.Y(0.75), '95%:', { ...D, s: 42, c: bleu }) + T(R.X(9.75), R.Y(0.75) + 52, 'from 9.2 to 9.6 h', { ...D, s: 42, c: bleu }) + gradX(R, [8, 9, 10, 11]) + legende('time constant τ (h); no discrepancy allowed');
}
{ // plus de relevés
  const R = repere(8.6, 11, 0, 1.25, Z), q = py.lois.aucun.serre.q, [m, s] = [q[1], (q[2] - q[0]) / 3.92];
  const fin = suite(m - 0.13, m + 0.13, 120, (t) => [t, Math.exp(-(((t - m) / s) ** 2) / 2)]);
  A['09-plus'] = titre('ten times more readings') + cadre('c09', Z, cloche(R, fine(), bleu, ciel, 0.45) + cloche(R, fin, rouge, peche, 1.1)) + Lg(R.X(10), R.Y(0), R.X(10), R.Y(0.8), vert, 6, '14 12') + Lg(R.X(10.71), R.Y(0), R.X(10.71), R.Y(0.8), violet, 6, '14 12') + Lg(R.X(8.6), R.Y(0), R.X(11), R.Y(0), gris, 4) + morceaux([[R.X(10), R.Y(0.86), 'C/G', vert], [R.X(10.71), R.Y(0.86), 'slow slope', violet]], { s: 36 }) + T(R.X(9.52), R.Y(1.04), '200 readings', { ...D, s: 36, c: rouge }) + T(R.X(8.65), R.Y(0.42), '20 readings', { ...D, s: 32, c: bleu }) + gradX(R, [9, 9.5, 10, 10.5, 11]) + legende('time constant τ (h)');
}
{ // écart
  const R = repere(0, 40, -0.9, 0.45, Z), e = (t) => air(t) - un(10)(t);
  A['11-ecart'] = titre('what the model cannot say') + surface([R.p(0, 0), ...suite(0, 40, 300, (t) => R.p(t, e(t))), R.p(40, 0)], lilas) + trace(R, e, 0, 40, violet, 7) + Lg(R.X(0), R.Y(0), R.X(40), R.Y(0), gris, 4) + R.axes + T(R.X(6), R.Y(-0.55), 'reality − model, for τ = 10 h', { ...D, s: 36, c: violet }) + T(R.X(6), R.Y(-0.55) + 48, 'at most 0.7 °C', { ...D, s: 36, c: violet }) + gradX(R, [0, 10, 20, 30, 40]) + gradY(R, [-0.8, -0.4, 0, 0.4], 82) + legende('hours; model discrepancy δ, in °C');
}
{ // processus
  const x = suite(0, 20, 60, (v) => v), G = [];
  x.forEach((a, i) => { G.push([]); for (let j = 0; j <= i; j++) { let s = noyau(1, a, x[j]) + (i === j ? 1e-6 : 0); for (let k = 0; k < j; k++) s -= G[i][k] * G[j][k]; G[i].push(i === j ? Math.sqrt(s) : s / G[j][j]); } });
  let g = 2026; const u = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = repere(0, 20, -3, 3, Z), tir = () => { const z = x.map(() => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())); return x.map((a, i) => R.p(a, G[i].reduce((s, v, k) => s + v * z[k], 0))); };
  A['12-processus'] = titre('discrepancies we find plausible') + Bx(R.X(0), R.Y(1.96), 670, R.Y(-1.96) - R.Y(1.96), lilas, 'none', 0) + Lg(R.X(0), R.Y(0), R.X(20), R.Y(0), gris, 4, '14 12') + cadre('c12', Z, [violet, bleu, rouge, vert].map((c) => Ch(tir(), c, 5)).join('')) + R.axes + T(R.X(1), R.Y(2.4), 'u₀ = 1 °C, ℓ = 3 h', { ...D, s: 38, c: violet }) + gradX(R, [0, 5, 10, 15, 20]) + gradY(R, [-2, 0, 2]) + legende('hours; δ in °C; four draws, before any reading');
}
{ // covariance
  const c = (x, y, t, f, b) => Bx(x, y, 170, 90, f, b, 8) + T(x + 85, y + 58, t, { s: 38, c: b });
  A['13-covariance'] = titre('two readings, 1 hour apart') + morceaux([[235, 135, 'at 1 h'], [415, 135, 'at 2 h']], { s: 34, c: encre }) + morceaux([[130, 212, 'at 1 h'], [130, 312, 'at 2 h']], { s: 34, c: encre, a: 'end' }) + c(150, 155, '1.04', peche, rouge) + c(330, 155, '0.95', lilas, violet) + c(150, 255, '0.95', lilas, violet) + c(330, 255, '1.04', peche, rouge) + T(530, 262, 'in °C²', { ...D, s: 36, c: gris }) + morceaux([[60, 420, 'diagonal: discrepancy 1 + noise 0.04', rouge], [60, 480, 'elsewhere: discrepancy only', violet]], { s: 34, a: 'start' }) + legende('noise is new each time; the discrepancy lasts', gris, 560, 34);
}
{ // vraisemblance
  const R = repere(4, 17, 0, 1.2, Z);
  A['14-vraisemblance'] = titre('same readings, two assumptions') + cloche(R, loi(1).filter((v) => v[0] < 17), violet, lilas, 0.45) + cloche(R, fine(), bleu, ciel, 1.05) + Lg(R.X(4), R.Y(0), R.X(17), R.Y(0), gris, 4) + morceaux([[R.X(10), R.Y(0.95), 'no discrepancy:', bleu], [R.X(10), R.Y(0.95) + 42, '9.2 to 9.6 h', bleu], [R.X(11.6), R.Y(0.55), 'free discrepancy:', violet], [R.X(11.6), R.Y(0.55) + 42, '7.2 to 13.3 h', violet]], { s: 34, a: 'start' }) + gradX(R, [4, 6, 8, 10, 12, 14, 16]) + legende('time constant τ (h), at 95%');
}
{ // taille
  const R = repere(0, 3.1, -22, 2, Z), l = Object.entries(py.taille).map(([u, v]) => [+u, v]).sort((a, b) => a[0] - b[0]);
  A['15-taille'] = titre('how large a discrepancy?') + Ch(l.map(([u, v]) => R.p(u, v)), violet, 5) + l.map(([u, v]) => Pt(...R.p(u, v), u ? violet : rouge, 13)).join('') + R.axes + T(R.X(0) + 30, R.Y(-20.8) + 6, 'none: −20.8', { ...D, s: 38, c: rouge }) + T(R.X(0.55), R.Y(-9), '0.3 to 0.5 °C: the top', { ...D, s: 36, c: violet }) + gradX(R, [0, 1, 2, 3]) + gradY(R, [-20, -10, 0]) + legende('size u₀ of the free discrepancy (°C); ln ℒ');
}
{ // confusion
  const bloc = (x, tau) => { const z = { x, y: 170, l: 320, h: 290 }, R = repere(0, 10, 6, 21, z); return surface([...suite(0, 10, 60, (t) => R.p(t, air(t))), ...suite(10, 0, 60, (t) => R.p(t, un(tau)(t)))], lilas) + trace(R, un(tau), 0, 10, bleu, 5) + trace(R, air, 0, 10, vert, 6, '14 10') + R.axes; };
  A['16-confusion'] = titre('two stories, the same readings') + bloc(50, 8) + bloc(440, 12) + morceaux([[210, 145, 'τ = 8 h, δ warms'], [600, 145, 'τ = 12 h, δ cools']], { s: 34, c: bleu }) + morceaux([[150, 512, 'blue: model', bleu], [385, 512, 'violet: δ', violet], [630, 512, 'dashes: reality', vert]], { s: 32 }) + legende('model + discrepancy = the same curve', encre, 570, 36);
}
{ // sature
  const l = [['no discrepancy', py.lois.aucun, bleu, 150], ['free discrepancy', py.lois.libre, violet, 340]], k = 70;
  A['17-sature'] = titre('width of the 95% interval for τ') + l.map(([, v, c, y]) => Bx(210, y, Math.max(8, v.nuit.largeur * k), 46, c, 'none', 4) + Bx(210, y + 66, Math.max(8, v.serre.largeur * k), 46, c, 'none', 4)).join('') + morceaux(l.flatMap(([, , , y]) => [[195, y + 34, '20'], [195, y + 100, '200']]), { s: 32, a: 'end' }) + l.map(([n, v, c, y]) => T(210, y - 14, n, { ...D, s: 34, c }) + [v.nuit.largeur, v.serre.largeur].map((w, i) => T(225 + w * k, y + 35 + 66 * i, `${w.toFixed(1)} h`, { ...D, s: 34, c })).join('')).join('') + legende('20 or 200 readings, same night; mean of 300 draws', gris, 545, 32);
}
{ // a priori physique
  const R = repere(0, 24, -2.6, 2.6, Z), h = (s) => suite(0, 24, 200, (t) => R.p(t, s * 1.96 * taille(2, t))), y = 1.96;
  A['18-physique'] = titre('a physical prior for δ') + surface([...h(1), ...h(-1).reverse()], lilas, violet, 5) + [y, -y].map((v) => Lg(R.X(0), R.Y(v), R.X(24), R.Y(v), gris, 5, '14 12')).join('') + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), gris, 4) + R.axes + morceaux([[R.X(0.3), R.Y(-2.45), '0 at the start', violet], [R.X(9), R.Y(-2.45), 'then fades away', violet]], { s: 34, a: 'start' }) + T(R.X(12.5), R.Y(2.2), 'dashes: free prior', { ...D, s: 34, c: gris }) + gradX(R, [0, 4, 8, 12, 16, 20, 24]) + gradY(R, [-2, 0, 2]) + legende('hours; 95% band for δ, in °C, before any reading');
}
A['19-derive'] = titre('listen for 10 h, then for 40 h') + Lg(60, 200, 740, 200, gris, 5) + Lg(230, 180, 230, 220, gris, 5) + Lg(740, 180, 740, 220, gris, 5) + Lg(60, 180, 60, 220, gris, 5) + morceaux([[60, 160, '0'], [230, 160, '10 h'], [730, 160, '40 h']], { s: 34 }) + T(400, 285, 'what do you allow δ to be?', { s: 38 }) + boite(60, 320, 210, 90, 'none', bleu, ciel, 38) + boite(295, 320, 210, 90, 'free', violet, lilas, 38) + boite(530, 320, 210, 90, 'physical', violet, lilas, 38) + T(400, 510, 'where will the interval for τ go?', { s: 40, c: bleu });
{ // l'a priori décide
  const R = repere(0, 40, 0, 1.25, { x: 60, y: 110, l: 680, h: 300 });
  A['20-decide'] = titre('the size the prior allows') + surface([R.p(0, 0), ...suite(0, 40, 200, (t) => R.p(t, taille(2, t))), R.p(40, 0)], lilas, violet, 5) + Lg(60, 410, 740, 410, gris, 4) + T(R.X(8.5), R.Y(1.02), 'size allowed for the physical δ', { ...D, s: 34, c: violet }) + Fl(R.X(21), R.Y(0.42), R.X(39), R.Y(0.42), violet, 7) + T(R.X(29.5), R.Y(0.55), 'almost no δ allowed here', { s: 30, c: violet }) + gradX(R, [0, 10, 20, 30, 40], 450) + legende('hours', gris, 495, 32) + T(400, 560, 'who explains these readings?', { s: 38 });
}
const P = calibrer(t10, y10, 2, suite(0.1, 30, 120, (t) => t)).prevision;
{ // dans la nuit
  const R = repere(0, 5, 13, 20.5, Z), p = calibrer(t10, y10, 2, suite(0.05, 5, 60, (t) => t)).prevision;
  A['21-posteriori'] = titre('inside the night') + cadre('c21', Z, bande(R, p, lilas, violet) + trace(R, air, 0, 5, vert, 6, '16 12') + trace(R, un(TAU1), 0, 5, bleu, 5) + points(R, 10)) + R.axes + morceaux([[R.X(1.75), R.Y(19.4), 'violet: model + δ, 95% band', violet], [R.X(1.75), R.Y(19.4) + 44, 'dashes: reality', vert], [R.X(1.75), R.Y(19.4) + 88, 'blue: best model alone', bleu]], { s: 32, a: 'start' }) + gradX(R, [0, 1, 2, 3, 4, 5]) + gradY(R, [14, 16, 18, 20]) + legende('hours; °C');
}
{ // au-delà
  const R = repere(0, 30, 4, 20.5, Z);
  A['22-apres'] = titre('after the last reading') + Bx(R.X(10), 100, R.X(30) - R.X(10), 380, '#f1f5fb', 'none', 0) + bande(R, P, lilas, violet) + trace(R, air, 0, 30, vert, 6, '16 12') + points(R, 7) + R.axes + T(R.X(20), R.Y(19), 'nothing measured', { s: 34 }) + morceaux([[R.X(11), R.Y(15.6), 'violet: model + δ, 95% band', violet], [R.X(11), R.Y(15.6) + 44, 'dashes: reality', vert]], { s: 30, a: 'start' }) + gradX(R, [0, 10, 20, 30]) + gradY(R, [5, 10, 15, 20]) + legende('hours; °C; physical prior, u₀ = 1 °C');
}
{ // mensonge
  const R = repere(0, 31, 0, 1.08, { ...Z, x: 110, l: 650 }), x = [1, 3, 6, 9, 12, 16, 20, 24, 30], v = py.chap5.prevoir, l = (n, c) => Ch(x.map((t, i) => R.p(t, v[n].couverture[i])), c, 6) + x.map((t, i) => Pt(...R.p(t, v[n].couverture[i]), c, 11)).join('');
  A['23-mensonge'] = titre('does the 95% band keep its word?') + Lg(R.X(0), R.Y(0.95), R.X(31), R.Y(0.95), gris, 4, '12 12') + Lg(R.X(10), R.Y(0), R.X(10), R.Y(1.08), clair, 5) + l('physique', violet) + l('petit', rouge) + R.axes + T(R.X(21.5), R.Y(0.84), 'u₀ = 1 °C', { ...D, s: 36, c: violet }) + T(R.X(11), R.Y(0.45), 'u₀ = 0.3 °C', { ...D, s: 36, c: rouge }) + T(R.X(10) + 12, R.Y(0.08), 'last reading: 10 h', { ...D, s: 32 }) + gradX(R, [0, 10, 20, 30]) + morceaux([0, 0.5, 1].map((w) => [100, R.Y(w) + 10, `${w * 100}%`]), { a: 'end', s: 30 }) + legende('hours; nights where the band holds the truth', gris, 578, 32);
}
const reste = (H, tau, a) => (t) => (air(t, H, tau, a) - 5) / 15;
const courte = (f) => (t) => 5 + (15 * (f(t) - f(t + 3))) / (1 - f(3));
const vraie = courte(reste(150, 10, 0.5));
{ // essai neuf
  const R = repere(0, 10, 8, 21, Z);
  A['24-neuf'] = titre('new trial: heated for only 3 hours') + trace(R, un(TAU1), 0, 10, bleu, 7) + trace(R, vraie, 0, 10, vert, 7, '16 12') + R.axes + T(R.X(3.2), R.Y(17.6), 'model: same curve as before', { ...D, s: 34, c: bleu }) + T(R.X(0.4), R.Y(9.6), 'reality: walls at 15 °C', { ...D, s: 34, c: vert }) + gradX(R, [0, 2, 4, 6, 8, 10]) + gradY(R, [10, 15, 20]) + legende('hours; °C');
}
{ // deux capacités
  const R = repere(0, 10, 8, 21, Z), [tau, a, q] = py.chap5.deux.meilleur, f = reste(q * 40, tau, a);
  A['25-deux'] = titre('the same trial, two heat stores') + trace(R, un(TAU1), 0, 10, bleu, 4) + trace(R, courte(f), 0, 10, rouge, 8) + trace(R, vraie, 0, 10, vert, 6, '16 12') + R.axes + morceaux([[R.X(3.2), R.Y(19), 'blue: one store', bleu], [R.X(3.2), R.Y(19) + 44, 'red: two stores', rouge], [R.X(3.2), R.Y(19) + 88, 'dashes: reality', vert]], { s: 36, a: 'start' }) + gradX(R, [0, 2, 4, 6, 8, 10]) + gradY(R, [10, 15, 20]) + legende('hours; °C; both fitted on the first night only');
}
{ // mur
  const n = py.chap5.nombre, l = [['20 air readings', n.air20.part, rouge, 150], ['40 air readings', n.air40.part, rouge, 275], ['20 air + 20 wall', n.mixte40.part, vert, 400]];
  A['26-mur'] = titre('one more thermometer, in the wall') + l.map(([t, w, c, y]) => T(60, y - 12, t, { ...D, s: 34, c }) + Bx(60, y, w * 850, 52, c, 'none', 4) + T(76 + w * 850, y + 39, `${Math.round(w * 100)} points`, { ...D, s: 36, c })).join('') + legende('width of the 95% interval, in percentage points', encre, 515, 30) + legende('share of heat in the quick part, mean of 60 nights', gris, 562, 30);
}
{ // comparer
  const e = py.chap5.epreuves, l = [['one store', 'aucun', bleu], ['+ physical δ', 'physique', violet], ['two stores', 'deux', rouge]];
  A['27-comparer'] = titre('typical gap to unseen readings') + Bx(620, 175, 160, 270, '#f1f5fb', 'none', 12) + morceaux([[390, 145, 'random'], [545, 145, 'later'], [700, 145, 'new trial']], { s: 34 }) + Lg(30, 165, 770, 165, clair, 5) + l.map(([n, k, c], i) => morceaux([[40, 235 + i * 90, n, c]], { s: 36, a: 'start' }) + morceaux(['hasard', 'tard', 'neuf'].map((m, j) => [390 + j * 155, 235 + i * 90, e[k][m][0].toFixed(2), c]), { s: 42 })).join('') + legende('in °C; noise alone gives 0.2', encre, 510, 36) + legende('mean of 200 made-up nights', gris, 562, 32);
}
A['28-reponse'] = titre('a small margin is not a proof') + [['residuals: any pattern?', bleu, ciel], ['longer: does τ move?', bleu, ciel], ['new trial: does it hold?', rouge, peche]].map(([t, c, f], i) => boite(110, 105 + i * 105, 580, 80, t, c, f, 38)).join('') + Fl(400, 405, 400, 455, encre, 7) + T(400, 505, 'if not: correct the physics', { s: 42 }) + T(400, 560, 'or let δ say how little you know', { s: 34, c: violet });

export default A;
