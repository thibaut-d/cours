// Schémas de la leçon « Simuler des particules ». Trajectoires, moyennes et tas sortent des calculs du simulateur ; les
// valeurs des programmes sont celles de code/*.txt et de la référence Python.
// Couleurs constantes : particule en bleu, répulsion et danger en rouge, attraction et bon choix en vert, règle ou limite en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, boite, halo, croix, coche, doubleFleche } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/simuler-des-particules.json' with { type: 'json' };
import { dynamique, tas } from '../../src/lib/simulateurs/lecons/simuler-des-particules.ts';
import { generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

const A = {};
const titre = (t, s = 40) => T(400, 55, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 575, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const rond = (x, y, k, c = bleu, b = 'none', e = 0) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(k)}" fill="${c}" stroke="${b}" stroke-width="${e}"/>`;
const anneau = (x, y, k, c = violet, e = 5, d = '') => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(k)}" fill="none" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
const cadre = (x, y, l, h, c = encre, e = 4, d = '', f = 'none') => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" fill="${f}" stroke="${c}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
const moyenne = (l) => l.reduce((s, v) => s + v, 0) / l.length;
const ecartType = (l) => { const m = moyenne(l); return Math.sqrt(l.reduce((s, v) => s + (v - m) ** 2, 0) / (l.length - 1)); };
const U = (d) => 4 * (d ** -12 - d ** -6), F = (d) => 24 * (2 * d ** -13 - d ** -7);

A['01-dynamique'] = (() => {
  const P = [[150, 190], [310, 150], [270, 330], [110, 350]];
  const [x, y] = P[2];
  return titre('one step, three moves') +
    P.map(([a, b], i) => rond(a, b, 26, i === 2 ? bleu : '#9db9e0')).join('') +
    [0, 1, 3].map((k) => { const [a, b] = P[k], d = Math.hypot(a - x, b - y); return Fl(x + ((a - x) / d) * 34, y + ((b - y) / d) * 34, x + ((a - x) / d) * 95, y + ((b - y) / d) * 95, vert, 6); }).join('') +
    T(210, 445, 'every other particle', { s: 32, c: vert }) + T(210, 485, 'pulls or pushes', { s: 32, c: vert }) +
    boite(440, 100, 320, 105, '1  add the forces', vert, menthe, 34) + Fl(600, 210, 600, 243, gris, 5) +
    boite(440, 248, 320, 105, '2  change v', violet, lilas, 34) + Fl(600, 358, 600, 391, gris, 5) +
    boite(440, 396, 320, 105, '3  move r', bleu, ciel, 34) + bas('then start again, thousands of times');
})();

A['02-potentiel'] = (() => {
  const R = repere(0.9, 2.6, -1.25, 1.5, { x: 100, y: 95, l: 640, h: 400 });
  const pts = suite(1.0 - 0.036, 2.6, 240, (d) => R.p(d, Math.min(1.5, U(d))));
  return titre('energy of a pair') + R.axes + Lg(100, R.Y(0), 740, R.Y(0), clair, 4) + Ch(pts, bleu, 7) +
    Lg(R.X(1), R.Y(0), R.X(1), 495, violet, 4, '4 10') + T(R.X(1) - 6, 535, 'σ', { c: violet, s: 38 }) +
    Pt(R.X(2 ** (1 / 6)), R.Y(-1), vert, 13) + Fl(R.X(1.62), R.Y(-0.5), R.X(1.62), R.Y(-0.02), vert, 5) + Fl(R.X(1.62), R.Y(-0.5), R.X(1.62), R.Y(-0.98), vert, 5) + Lg(R.X(1.14), R.Y(-1), R.X(1.7), R.Y(-1), vert, 4, '4 10') +
    T(R.X(1.62) + 24, R.Y(-0.62), 'depth ε', { c: vert, a: 'start', s: 38 }) + T(R.X(1.13), R.Y(1.15), 'too close: high energy', { c: rouge, a: 'start', s: 34 }) +
    T(R.X(1.75), R.Y(0.12), 'far apart: almost 0', { a: 'start', s: 32, c: gris }) + T(570, 535, 'distance d', { s: 34 }) + bas('the pair likes the bottom of the well', encre, 34);
})();

A['03-force'] = (() => {
  const R = repere(0.95, 2.6, -4, 9, { x: 100, y: 95, l: 640, h: 390 }), m = python.potentiel.attraction_max;
  const pts = suite(1.045, 2.6, 240, (d) => R.p(d, Math.min(9, F(d)))), z = 2 ** (1 / 6);
  return titre('force = minus the slope') + Bx(100, 95, 640, R.Y(0) - 95, peche, 'none', 0) + Bx(100, R.Y(0), 640, 485 - R.Y(0), menthe, 'none', 0) + R.axes + Lg(100, R.Y(0), 740, R.Y(0), gris, 4) + Ch(pts, encre, 7) +
    T(R.X(1.45), 190, 'F &gt; 0: they push apart', { c: rouge, a: 'start', s: 34 }) + T(R.X(1.75), R.Y(-3.1), 'F &lt; 0: they attract', { c: vert, s: 34, a: 'middle' }) +
    Pt(R.X(z), R.Y(0), violet, 13) + T(R.X(z) + 22, R.Y(0) - 22, 'no force at 1.12 σ', { c: violet, a: 'start', s: 34 }) + Pt(R.X(m[0]), R.Y(m[1]), vert, 11) +
    T(570, 525, 'distance d', { s: 34 }) + bas('strongest pull: 2.4 ε/σ, at 1.24 σ', encre, 36);
})();

A['04-boite'] = (() => {
  const c = 185, H = 0.74 * c, x0 = 307, y0 = 232, P = [[0.08, 0.45], [0.92, 0.5], [0.45, 0.17]];
  let s = '';
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if (Math.abs(a) + Math.abs(b) > 1) continue;
    const m = a === 0 && b === 0;
    s += cadre(x0 + a * c, y0 + b * H, c, H, m ? encre : clair, m ? 6 : 4, '', m ? '#fff' : '#f6f8fb');
    P.forEach(([u, v], i) => { s += rond(x0 + (a + u) * c, y0 + (b + v) * H, 9, m ? bleu : '#b9cbe6'); });
  }
  s += cadre(x0, y0, c, H, encre, 6);
  const [ax, ay] = [x0 + 0.08 * c, y0 + 0.45 * H], [bx, by] = [x0 + 0.92 * c, y0 + 0.5 * H];
  return titre('leave on the right, come back on the left', 36) + s + Lg(ax + 9, ay, bx - 9, by, rouge, 4, '4 10') + Lg(ax - 9, ay, bx - c + 9, by, vert, 7) +
    T(645, 200, 'inside: 10', { c: rouge, s: 34 }) + T(640, 440, 'box side L = 12', { s: 32 }) + T(155, 440, 'image: 2', { c: vert, s: 36 }) + T(155, 480, 'the nearest', { c: vert, s: 32 }) + bas('always measure to the nearest image');
})();

A['05-coupure'] = (() => {
  const h = generateur(3), x0 = 60, y0 = 95, c = 420, k = c / 12, pts = [];
  while (pts.length < 64) { const p = [h() * 12, h() * 12]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1)) pts.push(p); }
  const i = pts.reduce((m, p, j) => (Math.hypot(p[0] - 6, p[1] - 6) < Math.hypot(pts[m][0] - 6, pts[m][1] - 6) ? j : m), 0), [px, py] = pts[i];
  return titre('beyond 2.5 σ, stop counting') + rond(x0 + px * k, y0 + py * k, 2.5 * k, menthe) + cadre(x0, y0, c, c, encre, 5) +
    pts.map(([a, b], j) => rond(x0 + a * k, y0 + b * k, 13, j === i ? bleu : Math.hypot(a - px, b - py) < 2.5 ? vert : '#c3cddb')).join('') + anneau(x0 + px * k, y0 + py * k, 2.5 * k, vert, 5) +
    lot([[640, 160, 'energy left'], [640, 205, 'at the cut:'], [640, 260, '−0.016 ε']], { s: 34, c: vert }) +
    Bx(520, 310, 240, 200, lilas, violet) + lot([[640, 365, 'cut-off'], [640, 415, '≤ L / 2'], [640, 480, '2.5 ≤ 6']], { s: 38, c: violet }) + bas('grey particles are ignored');
})();

A['06-essai'] = (() => {
  const x0 = 60, y0 = 105, c = 400, k = c / 14, f = dynamique({ L: 14, T: 0.45, h: 0.01, pas: 10, goutte: true }).film[0];
  return titre('gas, liquid or solid?', 44) + cadre(x0, y0, c, c, encre, 5) + [...f.x].map((x, i) => rond(x0 + x * k, y0 + f.y[i] * k, 13)).join('') +
    boite(500, 120, 260, 100, 'heat: × 4', rouge, peche, 38) + T(630, 270, 'and', { s: 36 }) + boite(500, 300, 260, 100, 'pull: × 4', vert, menthe, 38) + T(630, 480, '?', { s: 90, c: violet }) + bas('64 particles, all packed at the start');
})();

A['07-unites'] = (() => {
  const L = [['σ', 'length', '0.335 nm'], ['ε', 'energy', '142 K × k_B'], ['σ√(m/ε)', 'time', '1.95 ps']];
  return titre('one calculation, many gases') + Bx(40, 90, 720, 300, '#f6f8fb', clair) + L.map((_, i) => (i ? Lg(60, 110 + 90 * i + 0, 740, 110 + 90 * i, clair, 3) : '')).join('') +
    lot(L.map((l, i) => [150, 165 + 90 * i, l[0]]), { c: violet, s: 40 }) + lot(L.map((l, i) => [365, 165 + 90 * i, l[1]]), { s: 36 }) + lot(L.map((l, i) => [735, 165 + 90 * i, l[2].replace('k_B', 'k')]), { s: 36, c: bleu, a: 'end' }) +
    T(400, 455, 'T* = k·T / ε', { c: violet, s: 46 }) + T(400, 515, 'argon at 64 K:  T* = 0.45', { c: bleu, s: 38 }) + bas('right column: argon');
})();

A['08-depart'] = (() => {
  const Y = 210, c = 120;
  return titre('never start on top of each other', 38) + rond(170 - 30, Y, 60, bleu, '#fff', 4) + `<circle cx="200" cy="${Y}" r="60" fill="${bleu}" opacity="0.55" stroke="#fff" stroke-width="4"/>` + T(170, 320, 'd = 0.5 σ', { c: rouge, s: 38 }) + T(170, 365, 'energy 16,128 ε', { c: rouge, s: 32 }) +
    Fl(300, Y, 440, Y, encre, 6) + T(370, Y - 25, '1 step', { s: 32 }) + rond(490, Y, 26) + Fl(520, Y - 0, 520 + 90, Y, rouge, 7) + rond(720, Y, 26) + T(605, 320, '4.9 σ each', { c: rouge, s: 38 }) + T(605, 365, 'thrown apart', { c: rouge, s: 32 }) +
    [0, 1, 2, 3, 4].flatMap((i) => [0, 1].map((j) => rond(280 + 60 * i, 430 + 60 * j, 22, vert))).join('') + coche(215, 460) + bas('safe start: a regular grid', vert, 38);
})();

A['09-pas'] = (() => {
  const R = repereLog(0.002, 0.05, 1e-4, 1, { z: { x: 130, y: 100, l: 600, h: 370 } });
  const P = [[0.0025, 0.0003], [0.005, 0.0012], [0.01, 0.0048]];
  const X = (v) => 130 + (600 * Math.log(v / 0.002)) / Math.log(25), p = P.map(([a, b]) => [X(a), R.Y(b)]);
  return titre('energy error, and the step h') + [1e-4, 1e-3, 1e-2, 1e-1].map((v) => Lg(130, R.Y(v), 730, R.Y(v), clair, 3)).join('') + Bx(X(0.03), 100, 730 - X(0.03), 370, peche, 'none', 0) + Lg(130, 100, 130, 470, gris, 4) + Lg(130, 470, 730, 470, gris, 4) +
    Ch(p, bleu, 6) + p.map(([a, b]) => Pt(a, b, bleu, 13)).join('') + lot([[118, R.Y(1e-3) + 11, '0.001'], [118, R.Y(1e-2) + 11, '0.01'], [118, R.Y(1e-1) + 11, '0.1']], { a: 'end', s: 30, c: gris }) +
    lot([0.0025, 0.005, 0.01, 0.03].map((v) => [X(v), 508, `${v}`]), { s: 30 }) + halo(T(290, R.Y(0.02), 'h ÷ 2: error ÷ 4', { c: bleu, s: 36 })) + T((X(0.03) + 730) / 2, 270, 'it', { c: rouge, s: 34 }) + T((X(0.03) + 730) / 2, 310, 'blows', { c: rouge, s: 34 }) + T((X(0.03) + 730) / 2, 350, 'up', { c: rouge, s: 34 }) + bas('mean of 20 runs, 5 time units each', encre, 34);
})();

A['10-chaos'] = (() => {
  const R = repere(0, 15, -16, 2, { x: 130, y: 95, l: 610, h: 375 }), base = dynamique({ pas: 3000, photos: 60 }).film;
  const plus = (u) => u - 12 * Math.round(u / 12);
  const courbe = (b) => dynamique({ pas: 3000, photos: 60, bouge: b }).film.map((p, k) => R.p(0.25 * k, Math.log10(moyenne([...p.x].map((x, i) => Math.hypot(plus(x - base[k].x[i]), plus(p.y[i] - base[k].y[i])))))));
  return titre('two runs, one tiny difference') + [-12, -6, 0].map((v) => Lg(130, R.Y(v), 740, R.Y(v), clair, 3)).join('') + R.axes + lot([[118, R.Y(0) + 11, '1 σ'], [118, R.Y(-6) + 11, '10⁻⁶'], [118, R.Y(-12) + 11, '10⁻¹²']], { a: 'end', s: 30, c: gris }) +
    Ch(courbe(1e-6), rouge, 6) + Ch(courbe(1e-12), violet, 6) + lot([0, 5, 10, 15].map((v) => [R.X(v), 508, `${v}`]), { s: 30 }) + T(R.X(0.3), R.Y(0.75), 'moved by 10⁻⁶', { c: rouge, s: 32, a: 'start' }) + T(R.X(7.6), R.Y(-9.6), 'moved by 10⁻¹²', { c: violet, s: 32, a: 'start' }) + T(645, 545, 'time', { s: 32 }) + bas('one particle moved: mean gap', encre, 34).replace('x="400"', 'x="330"');
})();

const longue = dynamique({ pas: 200000 }), chaud = longue.mouvement.map((k) => k / 63);
A['11-temperature'] = (() => {
  const c = [0, 0, 0, 0];
  let n = 0;
  for (let g = 1; g <= 100; g++) { const q = dynamique({ pas: 2000, graine: g }), k = q.mouvement.at(-1) / 63; for (let i = 0; i < 64; i++, n++) { const e = (q.vx[i] ** 2 + q.vy[i] ** 2) / 2 / k; for (const j of [1, 2, 3]) if (e > j) c[j]++; } }
  const R = repere(0, 3, 0, 45, { x: 90, y: 110, l: 660, h: 340 });
  return titre('who is faster than average?') + [1, 2, 3].map((j) => { const x = 200 + (j - 1) * 215, m = (100 * c[j]) / n; return Bx(x - 70, R.Y(m), 62, 450 - R.Y(m), bleu, 'none', 0) + Bx(x + 4, R.Y(python.vitesses.infini[j - 1]), 62, 450 - R.Y(python.vitesses.infini[j - 1]), violet, 'none', 0) + ''; }).join('') + Lg(90, 450, 750, 450, gris, 4) +
    [1, 2, 3].map((j) => T(200 + (j - 1) * 215, R.Y(python.vitesses.infini[j - 1]) - 18, `${python.vitesses.infini[j - 1].toFixed(1)}%`, { c: violet, s: 36 })).join('') + lot([[200, 492, '&gt; k·T'], [415, 492, '&gt; 2 k·T'], [630, 492, '&gt; 3 k·T']], { s: 34 }) +
    Bx(390, 105, 34, 34, bleu, 'none', 4) + T(440, 134, '64 particles, 100 runs', { a: 'start', s: 28, c: bleu }) + Bx(390, 155, 34, 34, violet, 'none', 4) + T(440, 184, 'theory', { a: 'start', s: 28, c: violet }) + bas('share of particles, by energy of motion', encre, 34);
})();

A['12-equilibre'] = (() => {
  const R = repere(0, 10, 0, 1.8, { x: 100, y: 95, l: 640, h: 375 }), t = chaud.slice(0, 2001).filter((_, i) => i % 5 === 0).map((v, i) => R.p(i * 0.025, v));
  return titre('T settles, then keeps trembling') + Bx(R.X(0), 95, R.X(4) - R.X(0), 375, peche, 'none', 0) + R.axes + Ch(t, bleu, 4) + Lg(R.X(4), R.Y(1.36), R.X(10), R.Y(1.36), violet, 5, '12 10') + T(R.X(2), 430, 'throw away', { c: rouge, s: 36 }) + T(R.X(7), R.Y(1.36) + 100, 'mean: 1.36', { c: violet, s: 38 }) +
    lot([[88, R.Y(1) + 11, '1'], [88, R.Y(0) + 5, '0']], { a: 'end', s: 32 }) + lot([[R.X(0), 508, '0'], [R.X(4), 508, '4'], [R.X(7), 508, 'time'], [R.X(10) - 10, 508, '10']], { s: 32 }) + bas('nobody heated the box: total energy is fixed', encre, 34);
})();

A['13-blocs'] = (() => {
  const Q = dynamique({ pas: 200000, graine: 1 }).mouvement.map((k) => k / 63).slice(2000), vrai = moyenne(Q), W = 235, m = 0.062, S = [];
  for (let s = 0; s < 24; s++) { const C = Q.slice(s * 8000, (s + 1) * 8000), bloc = (n, t) => (t * ecartType(Array.from({ length: n }, (_, i) => moyenne(C.slice((i * 8000) / n, ((i + 1) * 8000) / n))))) / Math.sqrt(n); S.push([moyenne(C), (1.96 * ecartType(C)) / Math.sqrt(8000), bloc(20, 2.093), bloc(5, 2.776)]); }
  const X = (x0, v) => x0 + (Math.max(-m, Math.min(m, v - vrai)) / m) * (W / 2);
  const dessin = (x0, j) => Lg(x0, 160, x0, 490, violet, 4) + S.map((s, i) => { const y = 170 + i * 13.6, c = Math.abs(s[0] - vrai) < s[j] ? vert : rouge; return Lg(X(x0, s[0] - s[j]), y, X(x0, s[0] + s[j]), y, c, 5) + rond(X(x0, s[0]), y, 5, c); }).join('');
  return titre('does the margin hit the mean?') + [[140, 1, 'every step', '19 of 120', rouge], [400, 2, 'blocks of 2', '101 of 120', rouge], [660, 3, 'blocks of 8', '114 of 120', vert]].map(([x, j, a, b, c]) => dessin(x, j) + T(x, 125, a, { c, s: 36 }) + T(x, 530, b, { c, s: 38 })).join('') + bas('drawn: 24 of the 120 slices (violet: the mean)', violet, 32).replace('y="575"', 'y="582"');
})();

A['14-pression'] = (() => {
  const R = repere(0, 0.075, 0, 5, { x: 110, y: 100, l: 620, h: 370 }), M = [[64 / 1024, 3.8, 0.3], [64 / 2025, 1.8, 0.2]];
  const theorie = (x, trois) => 100 * (python.gaz.B2 * x * (63 / 64) + trois * python.gaz.B3 * x * x * ((63 * 62) / 64 ** 2));
  return titre('pressure: extra over the ideal gas', 38) + [1, 2, 3, 4].map((v) => Lg(110, R.Y(v), 730, R.Y(v), clair, 3)).join('') + R.axes + Ch([R.p(0, 0), R.p(0.074, theorie(0.074, 0))], violet, 6, '14 10') + Ch(suite(0, 0.074, 40, (x) => R.p(x, theorie(x, 1))), vert, 6) +
    M.map(([x, y, m]) => Lg(R.X(x), R.Y(y - m), R.X(x), R.Y(y + m), bleu, 6) + Pt(R.X(x), R.Y(y), bleu, 13)).join('') + lot([[98, R.Y(2) + 11, '2%'], [98, R.Y(4) + 11, '4%'], [98, R.Y(0) + 5, '0']], { a: 'end', s: 32 }) + lot([[R.X(0.0316), 508, '0.03'], [R.X(0.0625), 508, '0.06']], { s: 32 }) +
    T(R.X(0.02), R.Y(4.3), 'our boxes', { c: bleu, s: 36 }) + T(R.X(0.027), R.Y(3.2), 'pairs and threes', { c: vert, s: 34 }) + T(R.X(0.057), R.Y(1.5), 'pairs only', { c: violet, s: 36 }) + bas('particles per unit area, in 1/σ²', encre, 34);
})();

A['15-thermostat'] = (() => {
  const R = repere(0, 8, 1.05, 1.7, { x: 70, y: 105, l: 660, h: 170 }), a = chaud.slice(4000, 5601).filter((_, i) => i % 8 === 0).map((v, i) => R.p(i * 0.04, v));
  return titre('two ways to run') + Ch(a, bleu, 5) + T(400, 312, 'isolated box: energy fixed, T trembles', { c: bleu, s: 34 }) + Lg(70, 385, 730, 385, rouge, 6) + T(400, 435, 'speeds reset at every step: T frozen', { c: rouge, s: 34 }) + Bx(60, 465, 680, 60, menthe, vert) + T(400, 506, 'real thermostat: T trembles as it should', { c: vert, s: 33 }) + bas('use a reset only to prepare the start', encre, 34);
})();

A['16-utiles'] = (() => {
  const h = generateur(8), k = 27, x0 = 50, y0 = 100, c = 16, pts = [];
  while (pts.length < 150) { const p = [h() * c, h() * c]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.95)) pts.push(p); }
  const i = pts.reduce((m, p, j) => (Math.hypot(p[0] - 8, p[1] - 8) < Math.hypot(pts[m][0] - 8, pts[m][1] - 8) ? j : m), 0), [a, b] = pts[i], pres = (p) => Math.hypot(p[0] - a, p[1] - b) < 2.5;
  return titre('most tests are wasted') + pts.map((p, j) => (j === i || pres(p) ? '' : Lg(x0 + a * k, y0 + b * k, x0 + p[0] * k, y0 + p[1] * k, '#e6d5cf', 2))).join('') + rond(x0 + a * k, y0 + b * k, 2.5 * k, menthe) + pts.map((p, j) => rond(x0 + p[0] * k, y0 + p[1] * k, 9, j === i ? bleu : pres(p) ? vert : '#b0bccb')).join('') + anneau(x0 + a * k, y0 + b * k, 2.5 * k, vert, 5) +
    lot([[640, 175, 'n = 16,000'], [640, 225, 'pairs tested:'], [640, 275, '128 million']], { c: rouge, s: 36 }) + lot([[640, 385, 'pairs in reach:'], [640, 435, '94,719']], { c: vert, s: 36 }) + bas('about 12 neighbours each, whatever n');
})();

const grille = (x0, y0, k, n, f = () => '#fff') => suite(0, n * n - 1, n * n - 1, (q) => { const i = Math.round(q); return `<rect x="${r(x0 + (i % n) * k)}" y="${r(y0 + Math.floor(i / n) * k)}" width="${r(k)}" height="${r(k)}" fill="${f(i % n, Math.floor(i / n))}" stroke="${clair}" stroke-width="4"/>`; }).join('');
A['17-cases'] = (() => {
  const h = generateur(12), k = 80, x0 = 45, y0 = 105, pts = [];
  while (pts.length < 85) { const p = [h() * 5, h() * 5]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.33)) pts.push(p); }
  const centre = pts.reduce((m, p) => (Math.hypot(p[0] - 2.6, p[1] - 2.4) < Math.hypot(m[0] - 2.6, m[1] - 2.4) ? p : m)), proche = ([a, b]) => a >= 1 && a < 4 && b >= 1 && b < 4;
  return titre('look in 9 squares, not everywhere') + grille(x0, y0, k, 5, (a, b) => (a > 0 && a < 4 && b > 0 && b < 4 ? lilas : '#fff')) + pts.map((p) => rond(x0 + p[0] * k, y0 + p[1] * k, 10, p === centre ? bleu : Math.hypot(p[0] - centre[0], p[1] - centre[1]) < 1 ? vert : proche(p) ? violet : '#b0bccb')).join('') + anneau(x0 + centre[0] * k, y0 + centre[1] * k, k, vert, 5) + cadre(x0 + k, y0 + k, 3 * k, 3 * k, violet, 6) +
    lot([[625, 165, 'side of a square'], [625, 210, '≥ cut-off']], { c: violet, s: 34 }) + lot([[625, 305, 'n = 16,000'], [625, 355, '273,334 tests']], { c: violet, s: 36 }) + T(625, 450, 'not 128 million', { c: rouge, s: 34 }) + bas('n × 4: tests × 4, not × 16', vert, 38);
})();

A['18-liste'] = (() => {
  const x = 250, y = 300, k = 62, V = [[0.9, 0.5, vert], [-1.1, 0.7, vert], [0.3, -1.6, vert], [-0.8, -1.3, vert], [1.9, -0.9, vert], [-2.1, 0.2, vert], [0.7, 2.1, vert], [2.6, 0.75, violet], [-1.9, -1.95, violet], [-2.1, 1.75, violet]];
  return titre('keep a list, with a reserve') + rond(x, y, 2.9 * k, lilas) + rond(x, y, 2.5 * k, menthe) + anneau(x, y, 2.9 * k, violet, 5, '12 10') + anneau(x, y, 2.5 * k, vert, 5) + V.map(([a, b, c]) => rond(x + a * k, y + b * k, 14, c)).join('') + rond(x, y, 16) + rond(x + 2.6 * k, y - 2.3 * k, 14, '#b0bccb') +
    lot([[620, 160, 'cut-off: 2.5'], [620, 205, 'they act now']], { c: vert, s: 36 }) + lot([[620, 300, 'reserve: + 0.4'], [620, 345, 'they may come']], { c: violet, s: 36 }) + lot([[620, 440, 'one moved by 0.2?'], [620, 485, 'new list']], { c: rouge, s: 36 }) + bas('here: a new list every 12 steps or so', encre, 36);
})();

A['19-perimee'] = (() => {
  const v = dynamique({ pas: 2000, oubli: 0 }), k = 27, x0 = 50, y0 = 105, plie = (u) => u - 12 * Math.floor(u / 12), P = [...v.x].map((x, i) => [plie(x), plie(v.y[i])]);
  const trop = P.map((p, i) => P.some((q, j) => { if (i === j) return false; const a = p[0] - q[0], b = p[1] - q[1]; return Math.hypot(a - 12 * Math.round(a / 12), b - 12 * Math.round(b / 12)) < 0.8; }));
  return titre('an old list: nothing complains') + cadre(x0, y0, 12 * k + 0, 12 * k, encre, 5) + P.map(([a, b], i) => `<circle cx="${r(x0 + a * k)}" cy="${r(y0 + b * k)}" r="13" fill="${trop[i] ? rouge : bleu}" opacity="0.7"/>`).join('') + T(x0 + 6 * k, 475, '25 pairs overlap', { c: rouge, s: 36 }) +
    Bx(430, 115, 335, 210, menthe, vert) + lot([[495, 175, 'energy'], [495, 235, 'momentum'], [495, 295, '(both perfect)']], { a: 'start', s: 34, c: vert }) + coche(460, 165) + coche(460, 225) +
    Bx(430, 345, 335, 130, peche, rouge) + T(495, 397, 'closest distance', { a: 'start', s: 30, c: rouge }) + T(495, 445, 'far too small', { a: 'start', s: 32, c: rouge }) + croix(460, 410, 13) + bas('test against all pairs, now and then');
})();

A['20-lointain'] = (() => {
  const x = 230, y = 310, h = generateur(5), pts = [];
  while (pts.length < 130) { const a = h() * 2 - 1, b = h() * 2 - 1, d = Math.hypot(a, b); if (d < 1 && d > 0.1) pts.push([a, b, d]); }
  const dans = (d, a, b) => d > a && d < b;
  return titre('gravity: far away still counts') + anneau(x, y, 185, rouge, 26).replace('stroke=', 'opacity="0.25" stroke=') + anneau(x, y, 92, vert, 26).replace('stroke=', 'opacity="0.3" stroke=') + pts.map(([a, b, d]) => rond(x + a * 200, y + b * 200, 6, dans(d, 0.86, 0.99) ? rouge : dans(d, 0.395, 0.525) ? vert : '#a9b6c8')).join('') + rond(x, y, 14) +
    lot([[610, 165, 'shell at distance 1:'], [610, 210, '1 share of stars'], [610, 255, 'each pulls 1']], { c: vert, s: 33 }) + lot([[610, 345, 'shell at distance 2:'], [610, 390, '4 times more stars'], [610, 435, 'each pulls 1/4']], { c: rouge, s: 33 }) + bas('4 × 1/4 = 1: no safe place to cut', encre, 38);
})();

const semis = () => [[0.27, 0.3], [0.2, 0.71], [0.77, 0.79], [0.61, 0.09], [0.9, 0.16], [0.66, 0.4], [0.83, 0.33]];
const quart = (p, x, y, c, niveau = 0) => {
  const d = p.filter(([a, b]) => a >= x && a < x + c && b >= y && b < y + c);
  if (d.length < 2) return [];
  return [[x + c / 2, y, x + c / 2, y + c, niveau], [x, y + c / 2, x + c, y + c / 2, niveau], ...[0, 1, 2, 3].flatMap((k) => quart(d, x + ((k % 2) * c) / 2, y + (Math.floor(k / 2) * c) / 2, c / 2, niveau + 1))];
};
A['21-arbre'] = (() => {
  const p = semis(), k = 400, x0 = 50, y0 = 100;
  return titre('cut in four, and again if needed') + quart(p, 0, 0, 1).map(([a, b, c, d, n]) => Lg(x0 + a * k, y0 + b * k, x0 + c * k, y0 + d * k, violet, Math.max(2, 6 - n * 1.3))).join('') + cadre(x0, y0, k, k, violet, 7) + p.map(([a, b]) => rond(x0 + a * k, y0 + b * k, 14)).join('') +
    [[625, 140]].map(([x, y]) => Lg(x, y, 520, 260, violet, 5) + Lg(x, y, 590, 260, violet, 5) + Lg(x, y, 660, 260, violet, 5) + Lg(x, y, 730, 260, violet, 5) + [520, 590, 660, 730].map((a) => Bx(a - 22, 245, 44, 44, lilas, violet, 6) + (a === 590 ? '' : rond(a, 267, 12))).join('') + Bx(x - 30, y - 30, 60, 60, lilas, violet, 6) + [[590, 540], [590, 580], [590, 620], [590, 660]].map(([a, b]) => Lg(a, 289, b, 365, violet, 4) + rond(b, 372, 12)).join('')).join('') +
    lot([[615, 440, 'each square keeps'], [615, 480, 'its number of stars'], [615, 520, 'and their centre']], { s: 32 }) + bas('stop when a square holds one star');
})();

A['22-critere'] = (() => {
  const h = generateur(4), y = 270, bloc = (x, c, n) => suite(1, n, n - 1, () => rond(x + 12 + h() * (c - 24), y - c / 2 + 12 + h() * (c - 24), 8, '#5f87c4')).join('');
  return titre('small and far: one term is enough') + rond(90, y, 16) + T(90, y + 60, 'me', { c: bleu, s: 34 }) + cadre(560, y - 75, 150, 150, violet, 6, '', lilas) + bloc(560, 150, 14) + Pt(635, y, vert, 15) + Lg(108, y, 618, y, vert, 5, '14 10') + doubleFleche(562, 708, y - 100, violet) + T(635, y - 122, 'side ℓ', { c: violet, s: 38 }) + T(340, y - 25, 'distance d', { c: vert, s: 38 }) +
    T(635, y + 118, '14 stars, 1 term', { c: vert, s: 32 }) + boite(80, 420, 310, 90, 'ℓ / d &lt; θ: group', vert, menthe, 34) + boite(410, 420, 310, 90, 'if not: open it', rouge, peche, 34) + bas('θ: the tolerance you choose, for example 0.5', encre, 34);
})();

A['23-nlogn'] = (() => {
  const L = [['1,000', '999', '90'], ['4,000', '3,999', '126'], ['16,000', '15,999', '163']];
  return titre('terms to add, for one star') + Bx(40, 95, 720, 280, '#f6f8fb', clair) + lot([[160, 145, 'stars n'], [395, 145, 'all the others'], [645, 145, 'tree, θ = 0.5']], { s: 32, c: gris }) + lot(L.map((l, i) => [160, 215 + 65 * i, l[0]]), { s: 42 }) + lot(L.map((l, i) => [395, 215 + 65 * i, l[1]]), { s: 42, c: rouge }) + lot(L.map((l, i) => [645, 215 + 65 * i, l[2]]), { s: 42, c: vert }) +
    T(400, 435, 'n × 4:  about 37 terms more', { c: vert, s: 38 }) + T(400, 500, 'typical error of the pull: 1%', { c: violet, s: 38 }) + bas('total cost: n log n, instead of n²', encre, 38);
})();

A['24-contact'] = (() => {
  const x = 210, y = 200;
  const ressort = (a, b, yy) => Ch([[a, yy], ...suite(0, 7, 7, (i) => [a + 20 + ((b - a - 40) * i) / 7, yy + (Math.round(i) % 2 ? 16 : -16)]), [b, yy]], violet, 5);
  return titre('a contact: a spring and a brake') + rond(x - 62, y, 85, ciel, bleu, 6) + `<circle cx="${x + 62}" cy="${y}" r="85" fill="${ciel}" fill-opacity="0.6" stroke="${bleu}" stroke-width="6"/>` + doubleFleche(x - 22, x + 22, y + 118, rouge) + T(x, y + 165, 'overlap', { c: rouge, s: 34 }) +
    ressort(440, 740, 150) + T(590, 205, 'spring: pushes back', { c: violet, s: 32 }) + Lg(440, 270, 560, 270, encre, 5) + Lg(560, 245, 560, 295, encre, 7) + Ch([[545, 238], [630, 238], [630, 302], [545, 302]], encre, 5) + Lg(630, 270, 740, 270, encre, 5) + T(590, 350, 'brake: eats energy', { s: 32 }) +
    Lg(80, 510, 720, 510, gris, 6) + Fl(200, 420, 200, 495, bleu, 7) + rond(400, 482, 24, bleu) + Fl(600, 500, 600, 465, bleu, 7) + T(245, 450, 'speed 1', { a: 'start', s: 32, c: bleu }) + T(640, 470, '0.4', { a: 'start', s: 34, c: bleu }) + bas('after the bounce, 40% of the speed is left', encre, 34);
})();

A['25-frottement'] = (() => {
  const k = 11, x0 = 275, ligne = (y, o, colle) => { const t = tas({ graine: 2026, ...o }), b = 21; return t.grains.filter((g) => Math.abs(g.x) < b).map((g) => rond(x0 + g.x * k, y - g.y * k, g.r * k, bleu, '#fff', 0.8)).join('') + (colle ? suite(-b, b, 2 * b, (q) => rond(x0 + q * k, y + 0.5 * k, 0.5 * k, '#8d99aa')).join('') : Lg(x0 - b * k, y + 3, x0 + b * k, y + 3, '#8d99aa', 6)); };
  return titre('150 grains, poured at one place') + ligne(195, { mu: 0.5 }, true) + ligne(345, { mu: 0 }, true) + ligne(490, { mu: 0, sol: 'lisse' }, false) +
    lot([[650, 140, 'rough ground'], [650, 180, 'and friction'], [650, 290, 'rough ground,'], [650, 330, 'no friction'], [650, 440, 'smooth ground,'], [650, 480, 'no friction']], { s: 32 }) + bas('friction holds a steeper slope', vert, 38);
})();

A['26-gouttes'] = (() => {
  const W = (q) => (Math.max(0, 2 - q) ** 3 - 4 * Math.max(0, 1 - q) ** 3) / 6 / 1.2, X = (i) => 90 + 62 * i, y = 345, ech = 330, n = 11;
  const cloche = (i) => Ch(suite(-2.4, 2.4, 60, (u) => [X(i + u), y - ech * W(Math.abs(u) / 1.2)]).filter(([a]) => a > 40 && a < 770), i === 5 ? vert : '#b9c6d8', i === 5 ? 6 : 3);
  const somme = (x) => suite(0, n - 1, n - 1, (j) => W(Math.abs(x - j) / 1.2)).reduce((s, v) => s + v, 0);
  return titre('a drop of fluid is spread out') + suite(0, n - 1, n - 1, (i) => cloche(Math.round(i))).join('') + cloche(5) + Ch(suite(0, n - 1, 120, (x) => [X(x), y - ech * 0.55 * somme(x)]), violet, 7) + Lg(50, y, 760, y, gris, 4) + suite(0, n - 1, n - 1, (i) => rond(X(i), y, 14, bleu)).join('') +
    T(400, 145, 'sum: the density', { c: violet, s: 36 }) + T(X(5), 400, 'one drop’s share', { c: vert, s: 34 }) + lot([[X(5), 470, 'middle: right to 0.2%'], [X(5), 515, 'edge: 22% too low']], { s: 36 }) + bas('a row of drops: a one-dimensional test', gris, 32);
})();

A['27-choisir'] = (() => {
  const L = [['molecules', 'potential', 'energy, T, P', bleu], ['grains', 'contact, friction', 'slope, height', rouge], ['fluid drops', 'pressure, viscosity', 'density', vert], ['stars', 'gravity, tree', 'energy', violet]];
  return titre('same loop, another force') + lot([[140, 120, 'a particle is'], [400, 120, 'the force'], [660, 120, 'to check']], { s: 32, c: gris }) + L.map((l, i) => Bx(30, 145 + 97 * i, 740, 82, '#f6f8fb', l[3])).join('') + lot(L.map((l, i) => [140, 198 + 97 * i, l[0]]), { s: 34 }) + lot(L.map((l, i) => [400, 198 + 97 * i, l[1]]), { s: 32 }) + lot(L.map((l, i) => [660, 198 + 97 * i, l[2]]), { s: 32 }) + bas('choose what you want to see', encre, 36);
})();

A['28-reponse'] = (() => {
  const t = tas({ graine: 2026 }), k = 17, x0 = 400, y0 = 270;
  return titre('how a heap forms') + t.grains.filter((g) => Math.abs(g.x) < 21).map((g) => rond(x0 + g.x * k, y0 - g.y * k, g.r * k, bleu, '#fff', 1)).join('') + suite(-21, 21, 42, (q) => rond(x0 + q * k, y0 + 0.5 * k, 0.5 * k, '#8d99aa')).join('') +
    [['fall', 'gravity', gris, '#f1f5fb'], ['stop', 'collisions', rouge, peche], ['hold', 'rough ground', vert, menthe]].map(([a, b, c, f], i) => Bx(40 + 250 * i, 325, 220, 115, f, c) + T(150 + 250 * i, 372, a, { c, s: 40 }) + T(150 + 250 * i, 420, b, { s: 30 })).join('') + Fl(261, 382, 289, 382, encre, 5) + Fl(511, 382, 539, 382, encre, 5) +
    T(400, 500, 'each grain feels only what it touches', { c: violet, s: 38 }) + bas('work per step grows like n: millions are possible', encre, 32);
})();

export default A;
