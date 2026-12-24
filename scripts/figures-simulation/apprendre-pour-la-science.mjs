import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche, r } from './outils.mjs';
import { ajuster, BRUIT, resistance } from '../../src/lib/simulateurs/lecons/apprendre-pour-la-science.ts';

// Couleurs : apprendre et erreur connue en bleu, choisir en violet, juger et erreur neuve en rouge, vraie moyenne en vert (tirets), modèle et cubes en encre.
const py = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/apprendre-pour-la-science.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 578, s = 32) => T(400, y, t, { s, c });
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y = 520, f = (v) => v) => morceaux(xs.map((v) => [R.X(f(v)), y, v]));
const gradY = (R, ys, x = 78) => morceaux(ys.map((v) => [x, R.Y(v) + 10, v]), { a: 'end' });
const Z = { x: 90, y: 100, l: 670, h: 380 };
const cadre = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const ln = Math.log, JOURS = [1, 3, 10, 30, 90];
const vraie = (R, c = vert, e = 5) => Ch(suite(0, ln(90), 100, (u) => R.p(u, resistance(0.5, Math.exp(u)))), c, e, '16 12');
const appris = (R, a, c = encre, e = 6) => Ch(a.courbe.map((p) => R.p(ln(p.x), p.y)), c, e);
const cubes = (R, a, k = 11) => a.cubes.map((p) => Pt(...R.p(ln(p.x), p.y), encre, k)).join('');
const E1 = (v) => v.toFixed(1);
const dix = py.courbes.tailles['10'];

{ // situation : la résistance à 28 jours de chaque gâchée
  const R = repere(0.33, 0.67, 15, 55, Z), { q, a28 } = py.exemple;
  A['01-situation'] = titre('24 mixes tested; what about the next?') + q.map((v, i) => Pt(...R.p(v, a28[i]), encre, 11)).join('') + Lg(R.X(0.52), R.Y(17), R.X(0.52), R.Y(53), rouge, 5, '14 12') + T(R.X(0.53), R.Y(50), 'next mix:', { ...D, s: 36, c: rouge }) + T(R.X(0.53), R.Y(50) + 44, 'what strength?', { ...D, s: 36, c: rouge }) + R.axes + gradX(R, [0.35, 0.45, 0.55, 0.65]) + gradY(R, [20, 30, 40, 50]) + legende('water / cement ratio q; strength at 28 days (MPa)', gris, 572, 30);
}
A['02-exemples'] = titre('learn from examples') + morceaux([[200, 135, 'inputs: q, age'], [600, 135, 'answer: MPa']], { s: 36, c: encre }) + [['0.40', '28 days', '48'], ['0.59', '28 days', '31'], ['0.64', '28 days', '23']].map(([q, t, y], i) => Bx(60, 160 + i * 75, 290, 60, ciel, bleu, 10) + Fl(365, 190 + i * 75, 485, 190 + i * 75, gris, 5) + Bx(500, 160 + i * 75, 200, 60, ciel, bleu, 10)).join('') + morceaux([['0.40 · 28 days', '48'], ['0.59 · 28 days', '31'], ['0.64 · 28 days', '23']].flatMap(([a, y], i) => [[205, 202 + i * 75, a], [600, 202 + i * 75, y]]), { s: 34, c: encre }) + Fl(400, 390, 400, 430, encre, 5) + boite(190, 440, 420, 80, 'f(x ; θ) = ŷ', encre, '#f1f5fb', 42) + legende('turn the settings θ until ŷ is close to y', gris, 568, 34);
{ // deux erreurs, dix cubes
  const z = (i) => ({ x: 60 + i * 380, y: 130, l: 310, h: 300 });
  A['03-deux-erreurs'] = titre('same ten cubes, two models') + [3, 10].map((p, i) => { const R = repere(0, ln(90), 0, 50, z(i)), a = ajuster(p, 10); return cadre(`p3${i}`, z(i), vraie(R) + appris(R, a)) + cubes(R, a, 10) + R.axes; }).join('') + morceaux([[215, 115, '3 coefficients'], [595, 115, '10 coefficients']], { s: 34, c: encre }) + morceaux([[215, 480, `known: ${E1(dix[2].connue)} MPa`], [595, 480, `known: ${E1(dix[9].connue)} MPa`]], { s: 34, c: bleu }) + morceaux([[215, 524, `new: ${E1(dix[2].neuve)} MPa`], [595, 524, `new: ${E1(dix[9].neuve)} MPa`]], { s: 34, c: rouge }) + legende('strength against age, 1 to 90 days; dashes: true mean', gris, 575, 28);
}
{ // la question du simulateur
  const R = repere(0, ln(90), 0, 50, { x: 90, y: 100, l: 400, h: 380 }), a = ajuster(10, 10);
  A['04-question'] = titre('what if we crush four times as many?') + cadre('p4', { x: 90, y: 100, l: 400, h: 380 }, vraie(R) + appris(R, a)) + cubes(R, a) + R.axes + T(640, 170, '10 cubes', { s: 38 }) + T(640, 220, 'known: 0.0', { s: 36, c: bleu }) + T(640, 268, 'new: 7.3', { s: 36, c: rouge }) + Fl(640, 292, 640, 340, gris) + T(640, 390, '40 cubes', { s: 38 }) + T(640, 440, 'known: ?', { s: 36, c: bleu }) + T(640, 488, 'new: ?', { s: 36, c: rouge }) + gradX(R, JOURS, 520, ln) + legende('age (days); ten coefficients; errors in MPa', gris, 572, 32);
}
{ // surapprentissage : les deux erreurs selon la taille, tirage du programme
  const R = repere(1, 10, 0, 11, Z), t = (k, c) => Ch(dix.map((l) => R.p(l.p, l[k])), c, 6) + dix.map((l) => Pt(...R.p(l.p, l[k]), c, 9)).join('');
  A['05-surapprentissage'] = titre('ten cubes: the known error misleads') + t('connue', bleu) + t('neuve', rouge) + R.axes + T(R.X(5.2), R.Y(7.2), 'new cubes', { s: 38, c: rouge }) + T(R.X(4.6), R.Y(1.1), 'known cubes', { s: 38, c: bleu }) + T(R.X(9.9), R.Y(8.4), '7.3', { ...F, s: 36, c: rouge }) + T(R.X(9.9), R.Y(9.7), 'overfitting', { ...F, s: 38 }) + gradX(R, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) + gradY(R, [0, 5, 10]) + legende('number of coefficients; typical error (MPa)');
}
{ // biais et variance : huit tirages de dix cubes
  const z = (i) => ({ x: 30 + i * 255, y: 140, l: 230, h: 270 }), t = suite(0, 7, 7, (k) => BRUIT.slice(10 * Math.round(k), 10 * Math.round(k) + 10));
  A['06-biais-variance'] = titre('eight sets of ten cubes, eight curves') + [1, 3, 10].map((p, i) => { const R = repere(0, ln(90), 0, 60, z(i)); return cadre(`p6${i}`, z(i), t.map((b) => appris(R, ajuster(p, 10, b), gris, 3)).join('') + vraie(R, vert, 6)) + R.axes; }).join('') + morceaux([[145, 120, '1 coefficient'], [400, 120, '3'], [655, 120, '10']], { s: 34, c: encre }) + morceaux([[145, 460, 'bias 8.8'], [400, 460, 'bias 0.1'], [655, 460, 'bias 0.0']], { s: 34, c: violet }) + morceaux([[145, 505, 'spread 1.0'], [400, 505, 'spread 1.6'], [655, 505, 'spread 8.1']], { s: 34, c: rouge }) + legende('dashes: true mean; bias and spread in MPa', gris, 568, 32);
}
{ // la courbe en U n'est pas une loi : dessin de principe, sans échelle
  const y = (u) => (u < 4 ? 1.2 + 0.55 * (u - 2) ** 2 + 0.0 : 1.2 + 2.2 * Math.exp(-(u - 4) * 0.75) - 0.35 * (1 - Math.exp(-(u - 4)))), R = repere(0, 10, 0, 5, { x: 90, y: 110, l: 670, h: 360 });
  A['07-au-dela'] = titre('the U is not the whole story') + Ch(suite(0.1, 10, 300, (u) => R.p(u, y(u))), rouge, 7) + Lg(R.X(4), R.Y(0), R.X(4), R.Y(4.6), gris, 4, '12 12') + R.axes + T(R.X(1.9), R.Y(4.1), 'the U', { s: 38 }) + T(R.X(4.3), R.Y(4.1), 'passes through every point', { ...D, s: 32, c: gris }) + T(R.X(7.2), R.Y(3.1), 'sometimes it falls again', { s: 34, c: rouge }) + legende('model size; error on new points', gris, 520, 34) + legende('sketch, no scale', gris, 565, 30);
}
{ // trois jeux
  const g = (n, x0, c, b) => Array.from({ length: n }, (_, i) => Bx(x0 + (i % 3) * 62, 190 + Math.floor(i / 3) * 62, 50, 50, c, b, 8)).join('');
  A['08-trois-jeux'] = titre('24 mixes, three jobs') + g(12, 60, ciel, bleu) + g(6, 312, lilas, violet) + g(6, 564, peche, rouge) + morceaux([[149, 160, 'learn: 12', bleu], [401, 160, 'choose: 6', violet], [653, 160, 'judge: 6', rouge]], { s: 40 }) + morceaux([[149, 490, 'set θ'], [401, 490, 'pick the model']], { s: 34, c: encre }) + T(653, 490, 'used once', { s: 34 }) + legende('one square = one mix of 12 cubes', gris, 560, 34);
}
{ // fuite : une gâchée coupée en deux
  const cube = (x, y, c, b) => Bx(x, y, 44, 44, c, b, 6), l = (x, f) => Array.from({ length: 12 }, (_, i) => cube(x + (i % 4) * 54, 200 + Math.floor(i / 4) * 54, ...(f(i) ? [peche, rouge] : [ciel, bleu]))).join('');
  A['09-fuite'] = titre('12 cubes from one mix') + T(215, 150, 'shuffled', { s: 40 }) + l(110, (i) => [1, 6, 8, 11].includes(i)) + T(215, 420, 'judged by its twins', { s: 34, c: rouge }) + croix(215, 470) + T(585, 150, 'kept together', { s: 40 }) + l(480, () => true) + T(585, 420, 'judged by strangers', { s: 34, c: vert }) + coche(585, 470) + morceaux([[260, 545, 'blue: learned', bleu], [540, 545, 'orange: guessed', rouge]], { s: 34 });
}
{ // annoncé et vrai
  const v = [py.separer.hasard, py.separer.gachee], h = (e) => e * 44;
  A['10-separer'] = titre('reported error, real error') + v.map((s, i) => { const x = 110 + i * 350; return Bx(x, 450 - h(s.annoncee), 100, h(s.annoncee), lilas, violet, 4) + Bx(x + 130, 450 - h(s.reelle), 100, h(s.reelle), peche, rouge, 4); }).join('') + morceaux(v.flatMap((s, i) => [[160 + i * 350, 435 - h(s.annoncee), E1(s.annoncee), violet], [290 + i * 350, 435 - h(s.reelle), E1(s.reelle), rouge]]), { s: 42 }) + Lg(70, 450, 730, 450, gris, 4) + morceaux([[225, 495, 'cubes shuffled'], [575, 495, 'split by mix']], { s: 36, c: encre }) + morceaux([[250, 555, 'purple: reported', violet], [560, 555, 'orange: real', rouge]], { s: 34 }) + T(400, 115, 'typical error, MPa', { s: 34, c: gris });
}
{ // validation croisée
  A['11-croisee'] = titre('three passes, each mix guessed once') + [0, 1, 2].map((k) => T(40, 183 + k * 100, `pass ${k + 1}`, { ...D, s: 34 }) + [0, 1, 2].map((j) => { const x = 200 + j * 185; return Bx(x, 135 + k * 100, 170, 72, ...(j === k ? [lilas, violet] : [ciel, bleu]), 8); }).join('')).join('') + morceaux([0, 1, 2].map((k) => [285 + k * 185, 183 + k * 100, '6 mixes']), { s: 34, c: violet }) + T(400, 480, 'purple: guessed; blue: learned from', { s: 34, c: encre }) + legende('the 6 mixes for judging stay out of all this', rouge, 545, 34);
}
{ // préparer
  A['12-preparer'] = titre('200 useless readings, keep the best 3') + boite(60, 150, 310, 80, 'choose, then split', rouge, peche, 32) + Fl(215, 240, 215, 300, rouge) + T(215, 360, '2.4 MPa', { s: 56, c: rouge }) + T(215, 410, 'looks clever', { s: 34, c: rouge }) + boite(430, 150, 310, 80, 'split, then choose', vert, menthe, 32) + Fl(585, 240, 585, 300, vert) + T(585, 360, '3.8 MPa', { s: 56, c: vert }) + T(585, 410, 'worth nothing', { s: 34, c: vert }) + legende('the readings are pure chance', encre, 500, 36) + legende('typical error, cross-validation', gris, 555, 32);
}
{ // une seule fois
  A['13-une-fois'] = titre('ten networks, one small judging set') + Array.from({ length: 10 }, (_, i) => Bx(70 + (i % 5) * 60, 150 + Math.floor(i / 5) * 60, 46, 46, ...(i === 6 ? [peche, rouge] : ['#f1f5fb', gris]), 8)).join('') + Fl(390, 205, 470, 205, rouge) + T(610, 190, 'keep the one', { s: 34 }) + T(610, 232, 'judged best', { s: 34 }) + T(215, 350, 'it reports', { s: 36, c: violet }) + T(215, 425, '3.2 MPa', { s: 60, c: violet }) + T(585, 350, 'it is worth', { s: 36, c: rouge }) + T(585, 425, '3.5 MPa', { s: 60, c: rouge }) + legende('judging has become choosing', encre, 520, 38);
}
{ // un neurone
  const R = repere(-3, 3, -1.15, 1.15, Z), f = (a, b, c, d) => Ch(suite(-3, 3, 200, (x) => R.p(x, Math.tanh(a * x + b))), c, 7, d);
  A['14-neurone'] = titre('a neuron is a smooth S-curve') + Lg(R.X(-3), R.Y(0), R.X(3), R.Y(0), clair, 3) + f(1, 0, bleu) + f(4, 0, violet) + f(4, -6, rouge) + R.axes + T(R.X(-2.9), R.Y(0.75), 'w = 4, b = 0', { ...D, s: 34, c: violet }) + T(R.X(-2.9), R.Y(0.52), 'w = 1, b = 0', { ...D, s: 34, c: bleu }) + T(R.X(1.75), R.Y(-0.5), 'w = 4', { ...D, s: 34, c: rouge }) + T(R.X(1.75), R.Y(-0.5) + 42, 'b = −6', { ...D, s: 34, c: rouge }) + morceaux([-2, 0, 2].map((v) => [R.X(v), 520, String(v).replace('-', '−')])) + morceaux([-1, 0, 1].map((v) => [78, R.Y(v) + 10, String(v).replace('-', '−')]), { a: 'end' }) + legende('input x; output h = tanh(w x + b)');
}
{ // somme de marches
  const z = (i) => ({ x: 50 + i * 390, y: 130, l: 320, h: 300 }), h1 = (x) => Math.tanh(3 * x + 3), h2 = (x) => Math.tanh(3 * x - 3), R1 = repere(-3, 3, -1.3, 2.3, z(0)), R2 = repere(-3, 3, -1.3, 2.3, z(1)), t = (R, f, c, d) => Ch(suite(-3, 3, 160, (x) => R.p(x, f(x))), c, 7, d);
  A['15-somme'] = titre('add S-curves, get a bump') + Lg(50, R1.Y(0), 370, R1.Y(0), clair, 3) + Lg(440, R2.Y(0), 760, R2.Y(0), clair, 3) + t(R1, h1, bleu) + t(R1, h2, violet) + t(R2, (x) => h1(x) - h2(x), encre) + R1.axes + R2.axes + Fl(382, 280, 430, 280, gris) + T(105, 215, 'h₁', { ...D, s: 40, c: bleu }) + T(340, 350, 'h₂', { ...F, s: 40, c: violet }) + T(600, 480, 'ŷ = h₁ − h₂', { s: 40 }) + legende('v₁ = 1, v₂ = −1, c = 0', gris, 555, 34);
}
{ // réseau 2-4-1
  const e = [230, 370], n = [140, 250, 360, 470], L = (x1, y1, x2, y2, c) => Lg(x1, y1, x2, y2, c, 3);
  A['16-matrices'] = titre('two inputs, four neurons: 17 settings') + e.flatMap((a) => n.map((b) => L(150, a, 400, b, bleu))).join('') + n.map((b) => L(400, b, 650, 300, violet)).join('') + e.map((a) => Pt(150, a, '#f1f5fb', 42) + `<circle cx="150" cy="${a}" r="42" fill="none" stroke="${encre}" stroke-width="4"/>`).join('') + n.map((b) => `<circle cx="400" cy="${b}" r="42" fill="${ciel}" stroke="${bleu}" stroke-width="4"/>`).join('') + `<circle cx="650" cy="300" r="46" fill="${lilas}" stroke="${violet}" stroke-width="4"/>` + morceaux([[150, 242, 'x₁'], [150, 382, 'x₂'], ...n.map((b, i) => [400, b + 12, 'h' + '₁₂₃₄'[i]]), [650, 314, 'ŷ']], { s: 38, c: encre }) + morceaux([[245, 560, 'W, b: 8 + 4', bleu], [570, 560, 'v, c: 4 + 1', violet]], { s: 38 });
}
{ // approcher
  const R = repere(0, ln(90), 5, 50, Z), b = [0.4, 1.9, 3.3], s = (u) => resistance(0.5, Math.exp(u));
  const col = (u, m) => [1, ...b.slice(0, m).map((c) => Math.tanh(1.2 * (u - c)))], us = suite(0, ln(90), 60, (u) => u);
  const fit = (m) => { const S = us.map((u) => [...col(u, m), s(u)]), n = m + 1, M = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => S.reduce((t, l) => t + l[i] * l[j], 0))); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (i !== k) { const f = M[i][k] / M[k][k]; M[i] = M[i].map((v, j) => v - f * M[k][j]); } return (u) => col(u, m).reduce((t, v, i) => t + (v * M[i][n]) / M[i][i], 0); };
  const t = (m, c, d) => { const f = fit(m); return Ch(us.map((u) => R.p(u, f(u))), c, 6, d); };
  A['17-approcher'] = titre('more S-curves, closer fit') + vraie(R, vert, 10) + t(1, violet) + t(3, encre) + R.axes + T(R.X(2.5), R.Y(18), '1 S-curve', { ...D, s: 38, c: violet }) + T(R.X(2.5), R.Y(13), '3 S-curves', { ...D, s: 38, c: encre }) + T(R.X(2.5), R.Y(8), 'target', { ...D, s: 38, c: vert }) + gradX(R, JOURS, 520, ln) + gradY(R, [10, 20, 30, 40, 50]) + legende('age (days); strength (MPa); no noise here');
}
{ // la perte
  const { x, y } = { x: [1, 2], y: 1.2 }, f = (w) => (2 * Math.tanh(w - 0.5) + Math.tanh(1) - y) ** 2, R = repere(-1, 3, 0, 4.2, Z), w1 = 1, p = 2 * (2 * Math.tanh(0.5) + Math.tanh(1) - y) * 2 * (1 - Math.tanh(0.5) ** 2);
  A['18-perte'] = titre('one setting moves, the loss follows') + cadre('p18', Z, Ch(suite(-1, 3, 200, (w) => R.p(w, f(w))), bleu, 7) + Lg(...R.p(w1 - 0.7, f(w1) - 0.7 * p), ...R.p(w1 + 0.9, f(w1) + 0.9 * p), rouge, 5)) + Pt(...R.p(w1, f(w1)), encre, 13) + R.axes + T(R.X(1.15), R.Y(0.08) - 8, 'here: L = 0.236', { ...D, s: 34 }) + T(R.X(1.45), R.Y(2.6), 'slope 1.53', { ...F, s: 36, c: rouge }) + T(R.X(-0.3), R.Y(3.6), 'move back, downhill', { ...D, s: 36 }) + gradX(R, [0, 1, 2, 3]) + gradY(R, [0, 1, 2, 3, 4]) + legende('one weight, W₁₁; loss L');
}
{ // aller et retour
  const n = [['x', 60], ['z₁', 220], ['h₁', 400], ['ŷ', 580], ['L', 730]], F2 = (a, b, y, c) => Fl(a, y, b, y, c, 5);
  A['19-retour'] = titre('there and back') + n.map(([, x]) => Bx(x - 42, 235, 84, 84, '#f1f5fb', encre, 12)).join('') + morceaux(n.map(([t, x]) => [x, 290, t]), { s: 40, c: encre }) + n.slice(0, 4).map(([, x], i) => F2(x + 48, n[i + 1][1] - 48, 255, bleu) + F2(n[i + 1][1] - 48, x + 48, 302, rouge)).join('') + morceaux([[220, 210, '0.500'], [400, 210, '0.462'], [580, 210, '1.686'], [725, 210, '0.236']], { s: 32, c: bleu }) + morceaux([[220, 365, '1.528'], [400, 365, '1.943'], [580, 365, '0.972'], [725, 365, '1']], { s: 32, c: rouge }) + T(60, 130, 'forward: values', { ...D, s: 38, c: bleu }) + T(60, 440, 'backward: how much L would move', { ...D, s: 38, c: rouge }) + legende('W₁₁ = 1 receives 1.528 × x₁ = 1.528', encre, 530, 36);
}
{ // vérifier : erreurs du programme 03
  const R = repere(-3.2, -0.8, -5.6, 1.6, Z), j = [[-1, 7e-2], [-2, 7e-4], [-3, 7e-6]], f = [[-1, 10], [-2, 10], [-3, 10]], lg = Math.log10, t = (l, c) => Ch(l.map(([a, e]) => R.p(a, lg(e))), c, 7) + l.map(([a, e]) => Pt(...R.p(a, lg(e)), c, 13)).join('');
  A['20-verifier'] = titre('does the gradient pass the test?') + t(j, vert) + t(f, rouge) + R.axes + T(R.X(-2), R.Y(0.25), 'one factor forgotten: stuck', { s: 36, c: rouge }) + T(R.X(-1.9), R.Y(-3.9), 'correct: ÷ 100', { ...D, s: 36, c: vert }) + T(R.X(-1.9), R.Y(-3.9) + 42, 'each time', { ...D, s: 36, c: vert }) + morceaux([[-3, '0.001'], [-2, '0.01'], [-1, '0.1']].map(([a, s]) => [R.X(a), 520, s])) + morceaux([[-5, '10⁻⁵'], [-3, '10⁻³'], [-1, '0.1'], [1, '10']].map(([v, s]) => [82, R.Y(v) + 10, s]), { a: 'end', s: 28 }) + legende('increment of the finite difference; gap between slopes', gris, 575, 30);
}
{ // lots
  const t = [2, 9, 13, 21, 28, 34, 40, 47, 55, 60, 66, 72, 79, 85, 91, 95], c = Array.from({ length: 96 }, (_, i) => Bx(50 + (i % 12) * 30, 160 + Math.floor(i / 12) * 30, 22, 22, ...(t.includes(i) ? [lilas, violet] : ['#f1f5fb', clair]), 4)).join('');
  A['21-lots'] = titre('16 cubes at a time') + c + T(220, 442, 'a new draw', { s: 34, c: violet }) + T(220, 482, 'each iteration', { s: 34, c: violet }) + Fl(430, 280, 500, 280, violet) + boite(520, 230, 230, 100, 'slope, roughly', violet, lilas, 30) + Fl(635, 345, 635, 395, encre) + boite(520, 405, 230, 80, 'small move α', encre, '#f1f5fb', 32) + legende('right on average, wrong each time', gris, 550, 36);
}
{ // arrêt précoce
  const R = repere(0, 4000, 2, 4, Z), s = py.exemple.suivi, t = (k, c) => Ch(s.map((v, i) => R.p(100 * (i + 1), v[k])), c, 5);
  A['22-arret'] = titre('stop when the choosing error is lowest') + t(0, bleu) + t(1, violet) + Lg(R.X(1300), R.Y(2), R.X(1300), R.Y(3.45), rouge, 5, '14 12') + Pt(...R.p(1300, 2.5), rouge, 13) + R.axes + T(R.X(1300), R.Y(3.52), 'kept: iteration 1,300', { s: 36, c: rouge }) + T(R.X(2900), R.Y(3.75), 'choose', { s: 38, c: violet }) + T(R.X(3300), R.Y(2.3), 'learn', { s: 38, c: bleu }) + morceaux([[0, '0'], [1000, '1,000'], [2000, '2,000'], [3000, '3,000'], [4000, '4,000']].map(([v, t]) => [R.X(v) - (v === 4000 ? 12 : 0), 520, t])) + gradY(R, [2, 3, 4]) + legende('iterations; typical error (MPa)');
}
{ // graines
  const l = [['real error', ...py.graines.premiere[0], rouge, 200], ['judged on 6 mixes', ...py.graines.premiere[1], violet, 360]], R = repere(3, 6, 0, 1, { x: 90, y: 100, l: 620, h: 380 });
  A['23-graines'] = titre('same data, ten starting points') + [3, 4, 5, 6].map((v) => Lg(R.X(v), 110, R.X(v), 460, clair, 3)).join('') + l.map(([, a, b, c, y]) => Lg(R.X(a), y, R.X(b), y, c, 26)).join('') + l.map(([t, a, b, c, y]) => T(100, y - 38, t, { ...D, s: 36, c }) + morceaux([[R.X(a), y + 52, E1(a)], [R.X(b), y + 52, E1(b)]], { s: 36, c })).join('') + gradX(R, [3, 4, 5, 6], 505) + legende('typical error, MPa: lowest to highest of ten');
}
{ // règles du duel
  A['24-regles'] = titre('a fair duel') + [['same mixes', 'same folds, same judge'], ['same effort', 'at most six settings'], ['a simple rival', 'the best known formula'], ['same question', 'new mixes, in MPa']].map(([a, b], i) => coche(75, 158 + i * 100) + T(120, 160 + i * 100, a, { ...D, s: 40 }) + T(120, 200 + i * 100, b, { ...D, s: 32, c: gris })).join('') + legende('decided before looking at the result', vert, 565, 36);
}
// Réseau : de la plus basse à la plus haute erreur de huit graines, script de référence avec --complet.
const GRAINES = { beton: [3.58, 3.71], 100: [2.86, 3.41], 1000: [1.21, 1.29] };
{ // duel
  const X = (e) => 340 + e * 78, m = [['Gaussian process', 'gauss', violet], ['formula, 3 coeff.', 'loi', vert], ['network', 'reseau', bleu], ['polynomial', 'polynome', gris]].map(([t, k, c]) => (k === 'reseau' ? [t, GRAINES.beton[1], '3.6 to 3.7', c] : [t, py.duel[k].reelle, py.duel[k].reelle.toFixed(2), c]));
  A['25-duel'] = titre('new mixes: almost a tie') + m.map(([, e, , c], i) => Bx(340, 115 + i * 90, X(e) - 340, 56, c, 'none', 4)).join('') + morceaux(m.map(([t], i) => [325, 154 + i * 90, t]), { a: 'end', s: 34, c: encre }) + m.map(([, e, t], i) => T(X(e) + 12, 155 + i * 90, t, { ...D, s: 32 })).join("") + Lg(X(10 ** 0.5), 100, X(10 ** 0.5), 480, rouge, 5, '14 10') + T(770, 522, '3.2: scatter of the concrete', { ...F, s: 32, c: rouge }) + legende('typical error, MPa, over 40 campaigns', gris, 575, 32);
}
{ // six entrées : le classement dépend du rival
  const h = (e) => e * 76, m = [['polynome', gris], ['gauss_un', lilas], ['gauss', violet], ['reseau', bleu]], x = (i, j) => 45 + i * 375 + j * 88, v = (n, k) => (k === 'reseau' ? GRAINES[n][1] : py.six[n][k]);
  A['26-gagner'] = titre('six inputs: it depends on the rival') + ['100', '1000'].map((n, i) => m.map(([k, c], j) => Bx(x(i, j), 400 - h(v(n, k)), 74, h(v(n, k)), c, k === 'gauss_un' ? violet : 'none', 4)).join('')).join('') + morceaux(['100', '1000'].flatMap((n, i) => m.map(([k], j) => [x(i, j) + 37, 388 - h(v(n, k)), k === 'reseau' ? GRAINES[n].map(E1).join('–') : E1(v(n, k))])), { s: 32, c: encre }) + Lg(30, 400, 770, 400, gris, 4) + morceaux([[214, 438, '100 examples'], [589, 438, '1,000 examples']], { s: 34, c: encre }) + Bx(40, 466, 26, 26, gris, 'none', 4) + Bx(300, 466, 26, 26, lilas, violet, 4) + Bx(40, 508, 26, 26, bleu, 'none', 4) + Bx(300, 508, 26, 26, violet, 'none', 4) + morceaux([[76, 490, 'polynomial'], [336, 490, 'Gaussian process, one length'], [76, 532, 'network'], [336, 532, 'Gaussian process, one per input']], { a: 'start', s: 28, c: encre }) + legende('typical gap to the true answer', gris, 580, 28);
}
{ // dehors
  const R = repere(0.14, 0.86, 0, 70, Z), q = suite(0.262, 0.85, 120, (v) => v), c = py.exemple.courbe;
  A['27-dehors'] = titre('outside, nothing warns you') + Bx(R.X(0.35), 100, R.X(0.65) - R.X(0.35), 380, ciel, 'none', 0) + Ch(q.map((v) => R.p(v, resistance(v, 28))), vert, 7, '16 12') + Ch(c.map((v, i) => R.p(0.27 + i * 0.01, v)), encre, 7) + py.exemple.q.slice(0, 12).map((v, i) => Pt(...R.p(v, py.exemple.a28[i]), bleu, 9)).join('') + Fl(R.X(0.28), R.Y(56), R.X(0.28), R.Y(33), rouge, 5) + R.axes + T(R.X(0.5), R.Y(64), 'mixes seen', { s: 34, c: bleu }) + T(R.X(0.53), R.Y(48), 'network', { ...D, s: 36 }) + T(R.X(0.37), R.Y(14), 'true mean', { ...D, s: 36, c: vert }) + T(R.X(0.272), R.Y(44), '28 off', { ...F, s: 32, c: rouge }) + gradX(R, [0.2, 0.35, 0.5, 0.65, 0.8]) + gradY(R, [0, 20, 40, 60]) + legende('water / cement ratio q; strength at 28 days (MPa)', gris, 572, 30);
}
A['28-reponse'] = titre('and the next cube?') + Bx(40, 110, 365, 345, menthe, vert) + T(222, 162, 'one cube from a mix', { s: 32, c: vert }) + T(222, 202, 'drawn like the others', { s: 32, c: vert }) + T(222, 285, '± 7 MPa', { s: 60 }) + T(222, 340, 'about 94 in 100', { s: 36 }) + T(222, 415, 'near the edges: 9 in 10', { s: 30, c: encre }) + Bx(425, 110, 335, 345, peche, rouge) + T(592, 180, 'outside', { s: 40, c: rouge }) + T(592, 285, 'no promise', { s: 48 }) + T(592, 340, '28 MPa off at q = 0.28', { s: 28 }) + legende('the measured error travels only with its conditions', encre, 520, 32);

export default A;
