import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche, halo, r } from './outils.mjs';
import { A as a, evaluer, exacte } from '../../src/lib/simulateurs/lecons/pinn.ts';

// Couleurs : réseau en bleu, solution exacte en vert (tirets), équation et résidu en violet, départ et bords en rouge, solveur en encre.
const lire = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const { poids, releve } = lire('../simulation/pinn-poids.json');
const py = lire('../../src/lib/simulateurs/references/pinn.json');
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 578, s = 32) => T(400, y, t, { s, c });
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const Z = { x: 90, y: 100, l: 670, h: 380 };
const cadre = (id, z, t) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const gradX = (R, xs, y = 520, f = (v) => v) => morceaux(xs.map((v) => [R.X(v), y, f(v)]));
const gradY = (R, ys, x = 78, f = (v) => v) => morceaux(ys.map((v) => [x, R.Y(v) + 10, f(v)]), { a: 'end' });
const courbe = (R, f, c, e = 6, d = '', n = 160) => Ch(suite(0, 1, n, (x) => R.p(x, f(x))), c, e, d);
const deux = [0, 0.1, 0.35, 1];
const EXPO = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const dix = (v) => { const e = Math.round(Math.log10(v)); return e >= -2 && e <= 3 ? String(10 ** e) : `10${e < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((c) => EXPO[c]).join('')}`; };
const mediane = (l) => { const s = [...l].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** Nuage des dix départs sur une colonne. */
const nuage = (R, x, l, c, k = 8) => l.length > 10 ? l.map((v, i) => Pt(R.X(x) + ((i * 7) % 20 - 9.5) * 3.2, R.Y(v), c, 5)).join('') : l.map((v, i) => Pt(R.X(x) + ((i % 5) - 2) * 7, R.Y(v), c, k)).join('');

{ // le mur et sa bosse
  const R = repere(0, 1, 0, 6.1, { x: 150, y: 110, l: 520, h: 370 });
  A['01-mur'] = titre('how does this bump fade?') + Bx(150, 110, 520, 370, '#f1f5fb', clair, 4) + [0, 0.25, 0.5, 1].map((t, i) => courbe(R, (x) => 5 * exacte(x, t, 1), i ? vert : encre, i ? 5 : 7)).join('') + T(410, 152, 'start: 5 °C', { s: 34 }) + T(410, R.Y(5 * exacte(0.5, 1, 1)) + 52, '1.9 °C', { s: 38, c: vert }) + T(80, 300, '0', { s: 40, c: rouge }) + T(720, 300, '0', { s: 40, c: rouge }) + legende('concrete wall, 20 cm thick', gris, 525, 34) + legende('lowest curve: 1 h 23 min later', vert, 570, 32);
}
{ // sans donnée : ce qu'on donne
  const z = { x: 220, y: 130, l: 360, h: 330 }, [x0, y0, x1, y1] = [z.x, z.y, z.x + z.l, z.y + z.h];
  A['02-sans-donnee'] = titre('what the network is told') + Bx(x0, y0, z.l, z.h, lilas, 'none', 0) + T(400, 285, 'the equation', { s: 40, c: violet }) + T(400, 335, 'no measurement', { s: 34, c: violet }) + Lg(x0, y0, x0, y1, rouge, 10) + Lg(x1, y0, x1, y1, rouge, 10) + Lg(x0, y1, x1, y1, rouge, 10) + T(105, 300, 'edge: 0', { s: 34, c: rouge }) + T(695, 300, 'edge: 0', { s: 34, c: rouge }) + T(400, 510, 'start: the bump', { s: 38, c: rouge }) + Fl(640, 450, 640, 370, gris, 5) + T(662, 430, 'time', { ...D, s: 32, c: gris }) + legende('across: depth in the wall', gris, 566, 32);
}
{ // le réseau
  const y = [190, 300, 410];
  A['03-reseau'] = titre('two inputs, one output') + [230, 370].flatMap((e) => y.map((v) => Lg(150, e, 340, v, clair, 5))).join('') + y.map((v) => Lg(430, v, 610, 300, clair, 5)).join('') + [['x', 230], ['t', 370]].map(([t, v]) => Pt(130, v, ciel, 46) + T(130, v + 14, t, { s: 44, c: bleu })).join('') + y.map((v) => Bx(335, v - 40, 100, 80, ciel, bleu, 12) + Ch(suite(-1, 1, 30, (u) => [385 + u * 34, v - 22 * Math.tanh(3 * u)]), bleu, 6)).join('') + Pt(655, 300, ciel, 52) + T(655, 315, 'û', { s: 50, c: bleu }) + T(130, 480, 'place, time', { s: 34 }) + T(385, 500, '30 soft steps', { s: 34 }) + T(655, 400, 'temperature', { s: 34 }) + legende('121 settings to turn', bleu, 564, 38);
}
{ // dérivées d'une marche
  const z = (i) => ({ x: 60, y: 105 + i * 160, l: 420, h: 110 }), h = Math.tanh, f = [(u) => h(u), (u) => 1 - h(u) ** 2, (u) => -2 * h(u) * (1 - h(u) ** 2)], b = [1, 1, 0.8];
  A['04-derivees'] = titre('one step and its two slopes') + f.map((g, i) => { const R = repere(-3, 3, i === 1 ? 0 : -b[i], b[i], z(i)); return Lg(60, R.Y(0), 480, R.Y(0), clair, 4) + Ch(suite(-3, 3, 120, (u) => R.p(u, g(u))), [bleu, violet, violet][i], 7); }).join('') + ['step h', 'slope: 1 − h²', 'bend: −2h(1 − h²)'].map((t, i) => T(505, 175 + i * 160, t, { ...D, s: 31, c: i ? violet : bleu })).join('') + legende('all three are known formulas', gris, 575, 34);
}
{ // résidu d'une courbe figée
  const R = repere(0, 1, 0, 1.15, { x: 70, y: 170, l: 300, h: 260 }), Q = repere(0, 1, 0, 1.15, { x: 450, y: 170, l: 300, h: 260 });
  A['05-residu'] = titre('a guess that breaks the equation') + courbe(R, (x) => Math.sin(Math.PI * x), bleu, 7) + R.axes + courbe(Q, (x) => a * Math.PI ** 2 * Math.sin(Math.PI * x), violet, 7) + Q.axes + T(220, 145, 'guess: never changes', { s: 32, c: bleu }) + T(600, 145, 'residual r', { s: 34, c: violet }) + T(600, R.Y(0.45), '0.99', { s: 40, c: violet }) + morceaux([[220, 480, 'depth x'], [600, 480, 'depth x']], { s: 32 }) + legende('r = 0 everywhere would mean: equation obeyed', encre, 555, 32);
}
A['06-perte'] = titre('one number to push down') + boite(70, 120, 660, 90, 'equation: mean of r²', violet, lilas, 38) + T(400, 258, '+ w ×', { s: 44 }) + boite(70, 285, 660, 90, 'start: mean of (gap)²', rouge, peche, 38) + boite(70, 390, 660, 90, 'edges: mean of (gap)²', rouge, peche, 38) + legende('= loss L', encre, 550, 46);
{ // entraînement réussi : trois instants
  const R = repere(0, 1, 0, 1.12, Z), th = poids['k1 w1'];
  A['07-entrainer'] = titre('after training: one curve hides the other', 38) + [0, 0.3, 1].map((t) => courbe(R, (x) => evaluer(th, x, t).u, bleu, 9) + courbe(R, (x) => exacte(x, t, 1), menthe, 4, '4 16')).join('') + R.axes + T(R.X(0.5), R.Y(1) + 48, 'start', { s: 34 }) + T(R.X(0.5), R.Y(exacte(0.5, 0.3, 1)) + 46, '25 min', { s: 34 }) + T(R.X(0.5), R.Y(exacte(0.5, 1, 1)) + 46, '83 min', { s: 34 }) + gradX(R, [0, 0.5, 1]) + gradY(R, [0, 0.5, 1]) + legende('blue: network; light dashes: exact', gris, 568, 34);
}
const grille = (R, n, s, c = violet, k = 7) => suite(0, n - 1, n - 1, (i) => (i + 0.5) / n).flatMap((x) => suite(0, n - 1, n - 1, (j) => ((j + 0.5) / n) ** s).map((t) => Pt(...R.p(x, t), c, k))).join('');
const bordure = (z) => Lg(z.x, z.y, z.x, z.y + z.h, rouge, 8) + Lg(z.x + z.l, z.y, z.x + z.l, z.y + z.h, rouge, 8) + Lg(z.x, z.y + z.h, z.x + z.l, z.y + z.h, rouge, 8);
{ // points de collocation
  const z = { x: 90, y: 110, l: 400, h: 380 }, R = repere(0, 1, 0, 1, z);
  A['08-collocation'] = titre('where the equation is checked') + bordure(z) + grille(R, 8, 1, violet, 9) + T(520, 200, 'violet:', { ...D, s: 36, c: violet }) + T(520, 246, 'equation, r = 0', { ...D, s: 34, c: violet }) + T(520, 350, 'red:', { ...D, s: 36, c: rouge }) + T(520, 396, 'start and edges', { ...D, s: 34, c: rouge }) + legende('across: depth x; upwards: time t', gris, 560, 34);
}
{ // seize points : résidu nul aux points, pas ailleurs
  const th = poids['k1 n4'], t = 0.125, R = repere(0, 1, -0.3, 0.3, { x: 100, y: 110, l: 670, h: 340 });
  const f = (x) => evaluer(th, x, t / 3).r;
  A['09-seize'] = titre('zero where we look') + Lg(100, R.Y(0), 770, R.Y(0), gris, 4) + cadre('p9', { x: 100, y: 110, l: 670, h: 340 }, courbe(R, (x) => evaluer(th, x, t).r, violet, 7) + courbe(R, f, rouge, 6, '16 12')) + [0.125, 0.375, 0.625, 0.875].map((x) => Pt(...R.p(x, 0), violet, 13)).join('') + gradY(R, [-0.2, 0, 0.2], 92, (v) => String(v).replace('-', '−')) + T(R.X(0.5), 492, 'solid: on a row of points', { s: 34, c: violet }) + T(R.X(0.5), 535, 'dashes: between start and first row', { s: 34, c: rouge }) + legende('residual r against depth x, 16 points in all', gris, 580, 30);
}
{ // perte et erreur, 16 et 400 points
  const l = [['k1 n4', '16 points'], ['k1 n20', '400 points']];
  const R = repereLog(1e-11, 1e-7, 1e-4, 100, { z: { x: 130, y: 100, l: 620, h: 370 } });
  A['10-controle'] = titre('smaller loss, larger error') + R.grille + R.axes + l.map(([n], i) => releve[n].perte.map((p, j) => Pt(...R.p(p, releve[n].E[j]), [rouge, bleu][i], 11)).join('')).join('') + T(R.X(2.5e-9), R.Y(12), '16 points', { ...D, s: 38, c: rouge }) + T(R.X(4e-9), R.Y(0.022), '400 points', { s: 38, c: bleu }) + gradX(R, [1e-11, 1e-9, 1e-7], 508, dix) + gradY(R, [1e-4, 0.01, 1, 100], 120, dix) + legende('across: final loss; upwards: error E (%)', gris, 560, 34);
}
{ // combien de points
  const ns = [4, 6, 8, 12, 20], R = repereLog(12, 520, 1e-3, 100, { z: { x: 130, y: 100, l: 620, h: 370 } });
  const G = suite(-3, 2, 5, (e) => Lg(130, R.Y(10 ** e), 750, R.Y(10 ** e), clair, 3)).join('');
  A['11-combien'] = titre('more points, until it levels off') + G + R.axes + [[1, bleu], [2, violet]].map(([k, c]) => Ch(ns.map((n) => R.p(n * n, mediane(releve[`k${k} n${n}`].E))), c, 7) + ns.map((n) => Pt(...R.p(n * n, mediane(releve[`k${k} n${n}`].E)), c, 11)).join('')).join('') + T(R.X(75), R.Y(8), '2 arches', { ...D, s: 38, c: violet }) + T(R.X(15), R.Y(0.05), '1 arch', { ...D, s: 38, c: bleu }) + gradX(R, [16, 36, 64, 144, 400], 508) + gradY(R, [0.001, 0.01, 0.1, 1, 10, 100], 120, (v) => v) + legende('number of points; error E (%), median of ten starts', gris, 560, 32);
}
{ // où : régulier ou serré
  const z = (i) => ({ x: 70 + i * 380, y: 150, l: 280, h: 270 }), n = ['k4 regulier', 'k4 cent'], p = (c) => `${py.series[c].echecs} fail in 100`;
  A['12-ou'] = titre('same number, another place') + [1, 2].map((s, i) => { const R = repere(0, 1, 0, 1, z(i)); return bordure(z(i)) + grille(R, 10, s, violet, 6); }).join('') + morceaux([[210, 130, 'evenly spread'], [590, 130, 'packed near the start']], { s: 34, c: encre }) + morceaux([[210, 485, p(n[0])], [590, 485, p(n[1])]], { s: 40, c: bleu }) + legende('4 arches, 400 points; fail: E above 5%', gris, 545, 32) + legende('upwards: time (one point in four drawn)', gris, 585, 28);
}
{ // plancher et plafond
  const f = py.reseaux['k2 w1'], R = repereLog(1e-4, 0.1, 0, 1, { ly: false, z: { x: 70, y: 250, l: 660, h: 60 } });
  const b = [f.plancher, f.plafond, f.pire];
  A['13-encadrer'] = titre('the error is trapped between two numbers', 38) + Bx(R.X(b[0]), 250, R.X(b[1]) - R.X(b[0]), 60, ciel, bleu, 4) + Lg(R.X(b[0]), 215, R.X(b[0]), 345, rouge, 8) + Lg(R.X(b[1]), 215, R.X(b[1]), 345, violet, 8) + Pt(R.X(b[2]) + 9, 280, vert, 15) + T(R.X(b[0]), 150, 'floor: worst gap', { s: 34, c: rouge }) + T(R.X(b[0]), 192, 'at start and edges', { s: 34, c: rouge }) + T(590, 392, 'ceiling: floor', { s: 34, c: violet }) + T(590, 434, '+ residual over time', { s: 34, c: violet }) + T(200, 392, 'true worst error', { s: 32, c: vert }) + [1e-4, 1e-3, 0.01, 0.1].map((v) => Lg(R.X(v), 480, R.X(v), 496, gris, 4)).join('') + Lg(70, 480, 730, 480, gris, 4) + gradX(R, [1e-4, 1e-3, 0.01, 0.1], 530, (v) => v === 1e-4 ? '0.0001' : v) + legende('two arches, weight 1; u without units', gris, 580, 30);
}
A['14-balance'] = titre('the weight decides who is heard') + Lg(170, 290, 630, 290, encre, 9) + `<path d="M400 290L360 400H440Z" fill="${encre}"/>` + Lg(170, 290, 170, 330, gris, 4) + Lg(630, 290, 630, 330, gris, 4) + boite(50, 195, 250, 90, 'equation', violet, lilas, 40) + boite(500, 195, 250, 90, 'start, edges', rouge, peche, 40) + T(175, 150, '× 1', { s: 44, c: violet }) + T(625, 150, '× w', { s: 44, c: rouge }) + legende('large w: start and edges matter more', rouge, 480, 36) + legende('small w: the equation matters more', violet, 535, 36);
{ // la question du simulateur
  const R = repere(0, 1, -1.2, 1.2, { x: 70, y: 110, l: 420, h: 360 }), th = poids['k4 w1'];
  A['15-question'] = titre('four arches: which weight?') + Lg(70, R.Y(0), 490, R.Y(0), clair, 4) + courbe(R, (x) => evaluer(th, x, 0).u, bleu, 7) + courbe(R, (x) => exacte(x, 0, 4), vert, 5, '14 12') + R.axes + T(640, 160, 'weight 1', { s: 40 }) + T(640, 212, 'loss: 0.022', { s: 36 }) + T(640, 260, 'error: 16%', { s: 36, c: rouge }) + Fl(640, 285, 640, 335, gris) + T(640, 385, 'weight 0.01', { s: 40 }) + T(640, 437, 'loss: 0.0025', { s: 36 }) + T(640, 485, 'error: ?', { s: 36, c: rouge }) + T(280, 515, 'the start, x from 0 to 1', { s: 32, c: gris }) + legende('blue: network; dashes: exact', gris, 570, 34);
}
{ // choisir le poids sans la solution exacte
  const ws = [1, 10, 100, 1000], R = repereLog(0.5, 2000, 0.005, 3, { z: { x: 120, y: 100, l: 640, h: 370 } }), m = (w, c) => mediane(releve[`k4 w${w}`][c]);
  A['16-choisir'] = titre('choosing w without the answer') + [0.01, 0.1, 1].map((v) => Lg(120, R.Y(v), 760, R.Y(v), clair, 3)).join('') + R.axes + Ch(ws.map((w) => R.p(w, m(w, 'plafond'))), violet, 7) + Ch(ws.map((w) => R.p(w, m(w, 'plancher'))), rouge, 7) + ws.map((w) => Pt(...R.p(w, m(w, 'plafond')), violet, 12) + Pt(...R.p(w, m(w, 'plancher')), rouge, 12)).join('') + T(R.X(4), R.Y(1.15), 'ceiling', { s: 38, c: violet }) + T(R.X(2.3), R.Y(0.037), 'floor', { s: 38, c: rouge }) + Bx(R.X(100) - 40, 160, 80, 300, 'none', encre, 20) + gradX(R, ws, 508) + gradY(R, [0.01, 0.1, 1], 110) + legende('weight w; four arches, medians of ten starts', gris, 560, 34);
}
{ // bords exacts : le facteur t x (1 - x)
  const z = (i) => ({ x: 50 + i * 262, y: 190, l: 190, h: 170 }), f = [(x) => Math.sin(Math.PI * x), (x) => 4 * x * (1 - x), (x) => 0.55 * Math.sin(5 * x + 0.6) + 0.25], c = [rouge, encre, bleu];
  A['17-exacts'] = titre('start and edges built in') + f.map((g, i) => { const R = repere(0, 1, -0.4, 1.1, z(i)); return Lg(z(i).x, R.Y(0), z(i).x + 190, R.Y(0), clair, 4) + courbe(R, g, c[i], 7); }).join('') + T(145, 155, 'start', { s: 38, c: rouge }) + T(407, 155, 't · x · (1 − x)', { s: 34 }) + T(669, 155, 'network N', { s: 38, c: bleu }) + T(276, 300, '+', { s: 60 }) + T(538, 300, '×', { s: 60 }) + T(407, 415, 'zero at the start', { s: 34 }) + T(407, 457, 'and on both edges', { s: 34 }) + legende('no weight left to choose', vert, 545, 40);
}
{ // solution triviale : profils à t = 0
  const R = repere(0, 1, -1.2, 1.2, { ...Z, h: 370 }), t = 0;
  A['18-triviale'] = titre('w = 0.01: the network flattens') + Lg(90, R.Y(0), 760, R.Y(0), clair, 4) + courbe(R, (x) => exacte(x, t, 8), vert, 5, '14 12', 300) + courbe(R, (x) => evaluer(poids['k8 w0.01'], x, t).u, bleu, 9) + R.axes + gradX(R, [0, 0.5, 1], 508) + gradY(R, [-1, 0, 1], 78, (v) => String(v).replace('-', '−')) + legende('eight arches at the start (dashes)', vert, 552, 32) + legende('network: almost flat, near zero (blue)', bleu, 590, 32);
}
{ // erreur selon le nombre d'arches, poids 100
  const R = repereLog(0.7, 11, 1e-3, 300, { z: { x: 130, y: 100, l: 620, h: 370 } });
  A['19-frequence'] = titre('more arches, more trouble') + suite(-3, 2, 5, (e) => Lg(130, R.Y(10 ** e), 750, R.Y(10 ** e), clair, 3)).join('') + Lg(130, R.Y(5), 750, R.Y(5), rouge, 5, '16 12') + R.axes + [1, 2, 4, 8].map((k) => nuage(R, k, releve[k === 4 ? 'k4 cent' : `k${k} w100`].E, bleu, 9)).join('') + T(150, R.Y(5) - 14, 'our limit: 5%', { ...D, s: 36, c: rouge }) + gradX(R, [1, 2, 4, 8], 508) + gradY(R, [0.001, 0.01, 0.1, 1, 10, 100], 120) + legende('arches k; error E (%), weight 100', gris, 552, 34) + legende('100 starts for 4 arches, ten elsewhere', gris, 590, 30);
}
{ // biais spectral : sorties du programme
  const l = readFileSync(new URL('../../contenu/superieur/simulation/pinn/code/20-spectre.txt', import.meta.url), 'utf8').trim().split('\n').map((x) => x.trim().split(/\s+/).map(Number));
  const y0 = 440, H = 260;
  A['20-spectre'] = titre('slow waves are learned first') + Lg(60, y0 - H, 750, y0 - H, gris, 4, '14 12') + l.map(([, ...v], i) => v.map((q, j) => Bx(75 + i * 232 + j * 48, y0 - H * q, 40, H * q, j === 3 ? peche : ciel, j === 3 ? rouge : bleu, 4)).join('')).join('') + Lg(60, y0, 750, y0, gris, 4) + morceaux(l.flatMap((_, i) => [1, 2, 4, 8].map((k, j) => [95 + i * 232 + j * 48, 478, k])), { s: 30 }) + morceaux(l.map(([t], i) => [168 + i * 232, 525, `round ${t}`]), { s: 34, c: encre }) + T(400, 155, 'dashed line: fully learned', { s: 32, c: gris }) + legende('part learned of each wave: 1, 2, 4, 8 arches', gris, 575, 32);
}
{ // quatre descentes
  const n = [['gradient', 'gradient'], ['adam', 'Adam'], ['bfgs', 'BFGS'], ['levenberg', 'Levenberg']], R = repereLog(1, 10, 0.01, 100, { lx: false, z: { x: 130, y: 100, l: 620, h: 370 } });
  A['21-conditionnement'] = titre('same loss, same starts, four descents', 40) + [0.01, 0.1, 1, 10, 100].map((v) => Lg(130, R.Y(v), 750, R.Y(v), clair, 3)).join('') + Lg(130, R.Y(5), 750, R.Y(5), rouge, 5, '16 12') + R.axes + n.map(([c], i) => releve.methodes[c].map((v, j) => Pt(205 + i * 157 + (j - 2) * 13, R.Y(v), [gris, gris, bleu, bleu][i], 10)).join('')).join('') + T(745, R.Y(5) - 14, 'limit: 5%', { ...F, s: 34, c: rouge }) + morceaux(n.map(([, t], i) => [205 + i * 157, 510, t]), { s: 32, c: encre }) + gradY(R, [0.01, 0.1, 1, 10, 100], 120) + legende('error E (%), five starts, two arches, weight 1', gris, 565, 34);
}
{ // agrandir le réseau
  const R = repereLog(0, 5, 0.1, 400, { lx: false, z: { x: 120, y: 100, l: 640, h: 360 } }), n = ['k4 cent', 'k4 m60', 'k8 w100', 'k8 m60'], xs = [0.8, 1.8, 3.2, 4.2];
  A['22-agrandir'] = titre('twice as many neurons') + [0.1, 1, 10, 100].map((v) => Lg(120, R.Y(v), 760, R.Y(v), clair, 3)).join('') + Lg(120, R.Y(5), 760, R.Y(5), rouge, 5, '16 12') + R.axes + n.map((c, i) => nuage(R, xs[i], releve[c].E, i % 2 ? bleu : gris, 9)).join('') + morceaux(xs.map((x, i) => [R.X(x), 498, [30, 60][i % 2]]), { s: 36, c: encre }) + morceaux([[R.X(1.3), 540, '4 arches'], [R.X(3.7), 540, '8 arches']], { s: 36, c: encre }) + T(R.X(2.5), R.Y(5) - 14, 'limit: 5%', { s: 32, c: rouge }) + gradY(R, [0.1, 1, 10, 100], 110) + legende('neurons; error E (%); 1st group: 100 starts', gris, 586, 32);
}
{ // part des échecs
  const ks = [1, 2, 4, 8], ws = ['0.01', '1', '100'], X = (j) => 300 + j * 175, Y = (i) => 175 + i * 82;
  A['23-departs'] = titre('failures out of ten starts') + ws.flatMap((w, j) => ks.map((k, i) => { const e = py.series[`k${k} w${w}`].echecs; return Bx(X(j) - 75, Y(i), 150, 70, e ? peche : menthe, e ? rouge : vert, 10); })).join('') + ws.map((w, j) => morceaux(ks.map((k, i) => { const e = py.series[`k${k} w${w}`].echecs; return [X(j), Y(i) + 48, `${e}/10`, e ? rouge : vert]; }), { s: 38 })).join('') + morceaux(ws.map((w, j) => [X(j), 150, w]), { s: 36, c: encre }) + morceaux(ks.map((k, i) => [70, Y(i) + 46, k]), { s: 40, c: encre }) + T(70, 150, 'arches', { s: 32, c: gris }) + T(475, 108, 'weight w', { s: 32, c: gris }) + legende('failure: error E above 5%', gris, 543, 32) + legende(`4 arches, weight 100: ${py.series['k4 cent'].echecs}/100 with more starts`, rouge, 585, 32);
}
{ // duel : pinn-temps.json = arches, ms du solveur, ms du réseau ; médianes de dix passages de pinn.py --temps, sur un portable
  const l = JSON.parse(readFileSync(new URL('./pinn-temps.json', import.meta.url), 'utf8')), R = repereLog(0.1, 1e4, 0, 1, { ly: false, z: { x: 190, y: 120, l: 530, h: 330 } });
  A['24-duel'] = titre('same error: how long?') + [0.1, 1, 10, 100, 1000, 1e4].map((v) => Lg(R.X(v), 120, R.X(v), 450, clair, 3)).join('') + l.map(([, s, q], i) => Bx(190, 135 + i * 108, R.X(s) - 190, 36, '#c9d3e0', encre, 4) + Bx(190, 178 + i * 108, R.X(q) - 190, 36, ciel, bleu, 4)).join('') + morceaux(l.map(([k], i) => [170, 188 + i * 108, k === 1 ? '1 arch' : `${k} arches`]), { s: 32, c: encre, a: 'end' }) + T(R.X(1.2), 163, 'solver', { ...D, s: 32 }) + T(345, 421, 'network + training', { s: 28, c: bleu }) + gradX(R, [0.1, 1, 10, 100, 1000, 1e4], 488, (v) => (v < 1000 ? v : v === 1e4 ? '10,000' : '1,000')) + legende('milliseconds, one laptop; error 0.1%, 0.1%, 5%', gris, 555, 32);
}
A['25-comparer'] = titre('four questions for a comparison') + ['same error?', 'training time counted?', 'a good solver, well set?', 'starts and failures counted?'].map((t, i) => Bx(60, 110 + i * 103, 680, 82, i % 2 ? '#f1f5fb' : ciel, i % 2 ? encre : bleu, 14) + coche(110, 152 + i * 103, i % 2 ? encre : bleu) + T(155, 164 + i * 103, t, { ...D, s: 38 })).join('') + legende('one “no” and the comparison says little', rouge, 565, 36);
{ // problème inverse : 15 mesures du premier tirage
  const y = py.inverse.releves, R = repere(0, 1.05, -0.05, 1.05, { ...Z, h: 360 }), ct = [bleu, encre, violet];
  A['26-inverse'] = titre('15 readings: what is a?') + [0.25, 0.5].map((x) => courbe(R, (t) => exacte(x, t, 1), vert, 5, '14 12')).join('') + [0.25, 0.5, 0.75].map((_, i) => [0.2, 0.4, 0.6, 0.8, 1].map((t, j) => Pt(R.X(t) + (i - 1) * 7, R.Y(y[5 * i + j]), ct[i], 11)).join('')).join('') + R.axes + T(R.X(0.55), R.Y(0.78), 'middle of the wall', { ...D, s: 34 }) + T(R.X(0.03), R.Y(0.2), '5 cm from an edge', { ...D, s: 34, c: bleu }) + gradX(R, [0, 0.5, 1], 498) + gradY(R, [0, 0.5, 1]) + legende('time t; departure u. Dashes: truth, a = 0.1', gris, 555, 34);
}
A['27-ailleurs'] = titre('where should you look first?') + [['1 or 2 dimensions, known problem', 'solver', encre, '#f1f5fb'], ['unknown number, a few readings', 'solver + fit', encre, '#f1f5fb'], ['100 dimensions: no grid possible', 'network?', bleu, ciel]].map(([t, v, c, f], i) => Bx(40, 110 + i * 140, 720, 118, f, c, 14) + T(400, 156 + i * 140, t, { s: 34 }) + T(400, 206 + i * 140, v, { s: 42, c })).join('') + legende('and always test against a known answer', gris, 570, 34);
A['28-reponse'] = titre('no measurement, but not nothing') + boite(40, 120, 340, 180, 'equation', violet, lilas, 44) + boite(420, 120, 340, 180, 'start + edges', rouge, peche, 42) + Fl(210, 310, 340, 375, encre) + Fl(590, 310, 460, 375, encre) + boite(200, 385, 400, 90, '1 or 2 arches: yes', vert, menthe, 38) + legende('4 arches: 1 in 5 fails; 8 arches: all fail', rouge, 530, 34) + legende('and here a solver is far faster', gris, 578, 34);
export default A;
