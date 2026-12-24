// Schémas de la leçon « Méthodes spectrales ». Les courbes viennent du simulateur, des références Python ou de calculs faits ici.
import { readFileSync } from 'node:fs';
import { T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, Code, encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas } from './outils.mjs';
import { goutte, raccord, triangle, erreur, penteSpectrale, penteCentree } from '../../src/lib/simulateurs/lecons/methodes-spectrales.ts';

const { lecon, images } = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/methodes-spectrales.json', import.meta.url), 'utf8'));
const titre = (t) => T(400, 52, t, { s: 36 });
const P2 = 2 * Math.PI;
const rang = (a, b, pas = 1) => Array.from({ length: Math.floor((b - a) / pas) + 1 }, (_, i) => a + i * pas);
const barre = (x, y0, y1, c, e = 16) => Lg(x, y0, x, y1, c, e).replace('round', 'butt');
const cercle = (x, y, r, c, e, f = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${e}"/>`;
const ordre4 = (u) => u.map((_, j) => { const N = u.length, a = (d) => u[(j + d + N) % N]; return ((8 * (a(1) - a(-1)) - (a(2) - a(-2))) * N) / 12; });
const puis = (n) => `10<tspan dy="-12" font-size="28">${String(n).replace('-', '−')}</tspan>`;

// Doses d’une forme, par la définition de la TFD, avec 512 points.
const dose = (f, k, M = 512) => {
  let a = 0, b = 0;
  for (let m = 0; m < M; m++) { const u = f(m / M)[0]; a += u * Math.cos((P2 * k * m) / M); b -= u * Math.sin((P2 * k * m) / M); }
  return Math.hypot(a, b) / M;
};

const F = {};

F['01-anneau'] = () => {
  const cx = 400, cy = 335, R = 165;
  let s = cercle(cx, cy, R, clair, 74);
  s += cercle(cx, cy, R + 37, gris, 4) + cercle(cx, cy, R - 37, gris, 4);
  // encre : 72 morceaux, opacité donnée par la vraie goutte ; angle 0 en haut, sens des aiguilles
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * P2 - Math.PI / 2, b = ((i + 1.15) / 180) * P2 - Math.PI / 2, o = goutte((i + 0.5) / 180)[0];
    if (o < 0.01) continue;
    s += `<path d="M${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}A${R} ${R} 0 0 1 ${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)}" stroke="${vert}" stroke-width="70" opacity="${o.toFixed(2)}" fill="none"/>`;
  }
  const arc = suite(-0.75, 0.55, 40, (a) => [cx + (R + 72) * Math.cos(a), cy + (R + 72) * Math.sin(a)]);
  s += Ch(arc, encre, 6) + Fl(...arc[38], ...arc[40], encre, 6);
  return titre('ink in a ring of water') + s + T(400, 325, 'once around:', { s: 30, g: 600 }) + T(400, 368, '1 m') + T(652, 300, '3 cm/s', { a: 'start', s: 32 }) + T(196, 556, 'ink drop', { c: vert, a: 'end' }) + Lg(206, 545, 335, 512, vert, 4);
};

F['02-modes'] = () => {
  const ligne = (y, k, c, t) => {
    const f = (x) => y - 42 * Math.sin(P2 * k * x);
    return Lg(90, y, 530, y, clair, 3) + Ch(suite(0, 1, 160, (x) => [90 + 440 * x, f(x)]), c, 6) + T(570, y + 11, t, { c, a: 'start', s: 32 });
  };
  return titre('only whole turns close up') + ligne(140, 1, bleu, '1 turn') + ligne(255, 2, bleu, '2 turns') + ligne(370, 3, bleu, '3 turns')
    + ligne(490, 1.25, rouge, '1.25 turns') + Lg(90, 85, 90, 540, gris, 4, '10 10') + Lg(530, 85, 530, 540, gris, 4, '10 10') + Pt(90, 490, rouge) + Pt(530, 448, rouge)
    + T(310, 580, 'start and end: the same place', { s: 30, g: 600 });
};

F['03-methode'] = () => {
  const G = repere(0, 1, 0, 1.1, { x: 50, y: 170, l: 290, h: 250 }), D = repere(-8.5, 7.5, 0, 0.2, { x: 460, y: 170, l: 300, h: 250 });
  return titre('16 points or 16 doses') + G.axes + Ch(suite(0, 1, 150, (x) => G.p(x, goutte(x)[0])), clair, 6) + rang(0, 15).map((m) => Pt(...G.p(m / 16, goutte(m / 16)[0]), vert, 9)).join('')
    + D.axes + rang(-8, 7).map((k) => barre(D.X(k), D.Y(0), D.Y(dose(goutte, Math.abs(k))) - 1, bleu, 12)).join('')
    + T(195, 130, 'ink at the points', { c: vert, s: 32 }) + T(610, 130, 'dose of each mode', { c: bleu, s: 32 })
    + T(195, 462, 'position', { s: 28, g: 600, c: gris }) + T(610, 462, 'k, from −8 to 7', { s: 28, g: 600, c: gris })
    + Fl(230, 510, 570, 510, encre, 6) + T(400, 498, 'FFT', { s: 30 }) + Fl(570, 545, 230, 545, encre, 6) + T(400, 584, 'inverse FFT', { s: 30 });
};

F['04-doses'] = () => {
  const R = repereLog(1, 2, 1e-6, 1, { lx: false, z: { x: 130, y: 100, l: 620, h: 390 } });
  const X = (k) => 170 + k * 56;
  return titre('the doses fall very fast') + R.grille + R.axes + rang(0, 10).map((k) => barre(X(k), R.Y(1e-6), R.Y(dose(goutte, k)), k < 8 ? bleu : gris, 34)).join('')
    + [[1, '1'], [1e-2, puis(-2)], [1e-4, puis(-4)], [1e-6, puis(-6)]].map(([v, t]) => T(115, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + T(X(0), 530, '0', { s: 30 }) + T(X(5), 530, '5', { s: 30 }) + T(X(10), 530, '10', { s: 30 })
    + T(450, 580, 'k, whole turns around the ring', { s: 30, g: 600 }) + T(640, 170, 'dose (g/L)', { c: bleu, s: 32 });
};

F['05-deriver'] = () => {
  const A = (y, h, f) => suite(0, 1, 240, (x) => [90 + 620 * x, y - h * f(x)]);
  const k = 3;
  return titre('the slope of a mode is a mode') + Lg(90, 190, 710, 190, clair, 3) + Lg(90, 420, 710, 420, clair, 3)
    + rang(0, 2).map((q) => Lg(90 + 620 * ((q + 0) / 3), 100, 90 + 620 * (q / 3), 515, violet, 3, '6 12')).join('')
    + Ch(A(190, 38, (x) => Math.cos(P2 * k * x)), vert) + Ch(A(420, 95, (x) => -Math.sin(P2 * k * x)), bleu)
    + Bx(180, 88, 440, 44, '#fff', 'none') + T(400, 120, 'the mode: 3 turns, height 1', { c: vert, s: 32 }) + Bx(200, 266, 400, 46, '#fff', 'none') + T(400, 300, 'its slope: still 3 turns', { c: bleu, s: 32 })
    + T(400, 560, '2πk times as high, a quarter turn ahead', { s: 32 });
};

F['06-ordre'] = () => {
  const l = 80, x0 = 90, X = (i) => x0 + i * l;
  const rangee = (y, f, b) => rang(0, 7).map((i) => Bx(X(i) + 4, y, l - 8, 74, f(i), b, 8)).join('');
  const nombres = (y, t, c) => rang(0, 7).map((i) => `<tspan x="${X(i) + l / 2}">${t[i]}</tspan>`).join('').replace(/^/, `<text y="${y}" font-size="34" font-weight="700" text-anchor="middle" fill="${c}">`) + '</text>';
  return titre('the FFT puts negative k last') + T(90, 135, 'box number', { a: 'start', s: 32 }) + rangee(155, () => ciel, bleu) + nombres(204, rang(0, 7), bleu)
    + T(90, 310, 'its k, for 8 points', { a: 'start', s: 32 }) + rangee(330, (i) => (i < 4 ? menthe : i === 4 ? lilas : peche), gris) + nombres(379, ['0', '1', '2', '3', '−4', '−3', '−2', '−1'], encre)
    + T(250, 455, 'turns one way', { c: vert, s: 30 }) + T(590, 455, 'the other way', { c: rouge, s: 30 }) + T(400, 540, 'box 7 is k = −1, not k = 7', { s: 34 });
};

F['07-haute'] = () => {
  const y = 300, h = 120, X = (x) => 80 + 640 * x;
  return titre('N/2 turns: flat at every point') + Lg(80, y, 720, y, clair, 3) + Ch(suite(0, 1, 400, (x) => [X(x), y - h * Math.cos(P2 * 4 * x)]), bleu, 6)
    + rang(0, 7).map((m) => Lg(X(m / 8) - 32, y - h * (m % 2 ? -1 : 1), X(m / 8) + 32, y - h * (m % 2 ? -1 : 1), rouge, 6) + Pt(X(m / 8), y - h * (m % 2 ? -1 : 1), encre, 12)).join('')
    + T(400, 130, '8 points, 4 turns', { s: 32, c: bleu }) + T(400, 500, 'slope at the points: 0', { c: rouge }) + T(400, 555, 'so this dose is set to 0', { s: 32 });
};

F['08-collocation'] = () => titre('the slope, in three moves')
  + boite(60, 110, 300, 90, 'u at N points', vert, menthe, 32) + Fl(370, 155, 490, 155, encre) + T(430, 135, 'FFT', { s: 30 }) + boite(500, 110, 240, 90, 'N doses', bleu, ciel, 32)
  + Fl(620, 212, 620, 338, violet) + T(596, 285, '× i2πk/L', { c: violet, a: 'end', s: 34 })
  + boite(500, 350, 240, 90, 'new doses', bleu, ciel, 32) + Fl(490, 395, 370, 395, encre) + T(430, 335, 'inverse FFT', { s: 28 }) + boite(60, 350, 300, 90, 'slope at N points', vert, menthe, 32)
  + T(400, 520, 'products: at the points', { c: vert, s: 32 }) + T(400, 568, 'slopes: on the doses', { c: bleu, s: 32 });

F['09-formes'] = () => {
  const R = repere(0, 1, 0, 1.1, { x: 80, y: 110, l: 640, h: 360 });
  return titre('two shapes that look alike') + R.axes + Ch(suite(0, 1, 300, (x) => R.p(x, raccord(x)[0])), bleu, 7) + Ch(suite(0, 1, 300, (x) => R.p(x, goutte(x)[0])), vert, 6, '16 14')
    + T(480, 180, 'cut bump, solid', { c: bleu, a: 'start', s: 32 }) + T(480, 225, 'drop, dashed', { c: vert, a: 'start', s: 32 })
    + T(400, 515, 'position on the ring', { s: 30, g: 600, c: gris }) + T(400, 570, 'which slope is easier to compute?', { s: 34 });
};

F['10-precision'] = () => {
  const R = repereLog(8, 64, 1e-14, 1, { lx: false, z: { x: 140, y: 95, l: 600, h: 390 } }), Ns = rang(8, 64, 2);
  const e = (m, N) => Math.max(2e-15, erreur(m, 0, N));
  return titre('error in the slope of the drop') + R.grille.replace(/<line[^>]*x1="(?!140)[^>]*>/g, '') + R.axes
    + Ch(Ns.map((N) => R.p(N, e(penteCentree, N))), rouge, 5, '14 12') + Ch(Ns.map((N) => R.p(N, e(ordre4, N))), rouge, 6)
    + Ch(rang(8, 32, 2).map((N) => R.p(N, e(penteSpectrale, N))), bleu, 7) + [16, 32].map((N) => Pt(...R.p(N, e(penteSpectrale, N)), bleu, 12)).join('')
    + [[1, '1'], [1e-6, puis(-6)], [1e-12, puis(-12)]].map(([v, t]) => T(125, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + [16, 32, 64].map((N) => T(R.X(N), 525, N, { s: 30 })).join('') + T(440, 575, 'number of points N', { s: 30, g: 600 })
    + T(500, 235, 'order 2, order 4', { c: rouge, s: 32 }) + T(440, 400, 'sinusoids', { c: bleu, s: 34, a: 'start' });
};

F['11-exact'] = () => {
  const R = repere(0, 1, 0, 1.1, { x: 80, y: 110, l: 640, h: 340 });
  const g = (x, s, c) => rang(-2, 2).reduce((q, i) => q + Math.exp(-((x - c - i) ** 2) / (2 * s * s)), 0);
  return titre('one jump of 50 s, no small steps') + R.axes + Ch(suite(0, 1, 300, (x) => R.p(x, g(x, 0.075, 0.47))), gris, 6, '14 12') + Ch(suite(0, 1, 300, (x) => R.p(x, 0.6 * g(x, 0.125, 0.97))), vert, 7)
    + T(R.X(0.47), 92, 'start: 1 g/L', { c: gris, s: 30 }) + T(640, 215, '50 s: 0.6 g/L', { c: vert, s: 30 })
    + T(400, 495, 'position on the ring', { s: 30, g: 600, c: gris }) + T(400, 560, 'each dose turns and shrinks', { c: bleu });
};

F['12-pas'] = () => {
  const R = repereLog(10, 1000, 0.01, 10, { z: { x: 120, y: 95, l: 620, h: 380 } });
  const tr = (N) => 2.828427 / (P2 * 0.03 * (N / 2 - 1)), di = (N) => 2.785294 / (1e-4 * (Math.PI * N) ** 2);
  const c = (f) => suite(1.2, 2.72, 60, (q) => R.p(10 ** q, f(10 ** q)));
  return titre('longest step of RK4, in seconds') + R.grille + R.axes + Ch(c(tr), bleu, 7) + Ch(c(di), rouge, 7)
    + [[10, '10'], [1, '1'], [0.1, '0.1']].map(([v, t]) => T(105, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + [10, 100, 1000].map((v) => T(R.X(v), 512, v, { s: 30 })).join('')
    + T(430, 562, 'number of points N', { s: 30, g: 600 }) + halo(T(510, 215, 'transport: 1/N', { c: bleu, s: 32, a: 'start' })) + halo(T(330, 425, 'diffusion: 1/N²', { c: rouge, s: 32 }));
};

const ail = (x) => (60 * Math.sinh(2 - 10 * x) + 20 * Math.sinh(10 * x)) / Math.sinh(2);
F['13-raccord'] = () => {
  const R = repere(0, 0.6, 0, 66, { x: 90, y: 130, l: 640, h: 330 });
  let s = '';
  for (const q of [0, 1, 2]) s += Ch(suite(0, 0.2, 60, (x) => R.p(x + 0.2 * q, ail(x))), q === 1 ? vert : gris, q === 1 ? 8 : 5, q === 1 ? '' : '12 12');
  for (const q of [1, 2]) s += Lg(R.X(0.2 * q), R.Y(20), R.X(0.2 * q), R.Y(60), rouge, 6);
  return titre('repeated, the rod makes a jump') + R.axes + s + T(75, R.Y(60) + 11, '60', { a: 'end', s: 30 }) + T(75, R.Y(20) + 11, '20', { a: 'end', s: 30 })
    + T(90, 108, '°C above the air', { a: 'start', s: 30, g: 600 }) + T(R.X(0.3), 500, 'the rod, 20 cm', { c: vert, s: 32 }) + T(R.X(0.455), R.Y(50), '40 °C jump', { c: rouge, s: 32, a: 'start' })
    + T(410, 560, 'the FFT sees all three', { s: 32 });
};

F['14-points'] = () => {
  const X = (x) => 100 + 3000 * x, y = 430, R = 300;
  const pts = rang(0, 8).map((j) => [400 - R * Math.cos((Math.PI * j) / 8), y - R * Math.sin((Math.PI * j) / 8)]);
  return titre('Chebyshev points crowd the ends') + Ch(suite(0, Math.PI, 90, (a) => [400 - R * Math.cos(a), y - R * Math.sin(a)]), clair, 6) + Lg(X(0), y, X(0.2), y, encre, 7)
    + pts.map(([a, b]) => Lg(a, b, a, y, gris, 3, '8 8') + Pt(a, b, gris, 9) + Pt(a, y, bleu, 12)).join('')
    + T(100, 485, '0', { s: 32 }) + T(700, 485, '20 cm', { s: 32 }) + T(400, 485, '9 points', { c: bleu, s: 32 }) + halo(T(400, 330, 'equal arcs', { c: gris, s: 32 })) + T(400, 560, 'gaps: 0.8 cm at the ends, 3.8 cm inside', { s: 32 });
};

F['15-matrice'] = () => {
  const R = repere(-1.35, 1.35, -0.5, 1.7, { x: 40, y: 100, l: 340, h: 330 });
  const tan = (x, p) => Lg(...R.p(x - 0.45 / Math.hypot(1, p), x * x - (0.45 * p) / Math.hypot(1, p)), ...R.p(x + 0.45 / Math.hypot(1, p), x * x + (0.45 * p) / Math.hypot(1, p)), rouge, 6);
  return titre('three values in, three slopes out') + Ch(suite(-1.25, 1.25, 80, (x) => R.p(x, x * x)), bleu, 6) + [[-1, -2], [0, 0], [1, 2]].map(([x, p]) => tan(x, p) + Pt(...R.p(x, x * x), encre, 12)).join('')
    + T(210, 480, 'values: 1, 0, 1', { s: 32 }) + T(210, 530, 'slopes: −2, 0, 2', { s: 32, c: rouge })
    + Bx(430, 150, 335, 230, '#f1f5fb', gris) + Code(452, 212, '−3/2  2  −1/2', { s: 34 }) + Code(452, 277, '−1/2  0   1/2', { s: 34 }) + Code(452, 342, ' 1/2 −2   3/2', { s: 34 })
    + T(597, 430, 'matrix D', { s: 34 }) + T(597, 480, 'points −1, 0 and 1', { s: 30, g: 600 });
};

F['16-bords'] = () => {
  const c = 58, x0 = 60, y0 = 120;
  let s = '';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const bord = i === 0 || i === 5, un = (i === 0 && j === 0) || (i === 5 && j === 5);
    s += Bx(x0 + j * c, y0 + i * c, c - 6, c - 6, bord ? (un ? rouge : peche) : ciel, 'none', 6);
  }
  for (let i = 0; i < 6; i++) s += Bx(455, y0 + i * c, c - 6, c - 6, i === 0 || i === 5 ? rouge : ciel, 'none', 6);
  return titre('two rows give way to the ends') + s + T(430, y0 + 3 * c + 6, '=', { s: 44 }) + T(530, y0 + 38, 'u = 60 at the left', { c: rouge, a: 'start', s: 28 }) + T(530, y0 + 5 * c + 38, 'u = 20 at the right', { c: rouge, a: 'start', s: 28 })
    + T(530, y0 + 3 * c - 14, 'u″ − 100 u = 0', { c: bleu, a: 'start', s: 30 }) + T(530, y0 + 3 * c + 26, 'at 4 points', { c: bleu, a: 'start', s: 30 }) + T(400, 540, 'every blue row uses all the points', { s: 32 });
};

F['17-arrondi'] = () => {
  const R = repereLog(1, 1000, 1e-14, 1, { z: { x: 140, y: 95, l: 600, h: 380 } }), l = [...lecon.derivee_seconde, [12, 4.5e-12]]; // à n = 12, 4 ou 5 × 10⁻¹² selon la machine : point fixé ici
  // Bande fixe : elle entoure les essais faits en Python et en JavaScript, sans montrer un tirage particulier de l’arrondi.
  const bande = [[16, 1e-13], [512, 1e-7], [512, 1e-5], [16, 1e-11]].map(([n, e]) => R.p(n, e).map((v) => v.toFixed(1)).join(' '));
  return titre('error in u″: down, then up again') + R.grille + R.axes + `<path d="M${bande.join('L')}Z" fill="${gris}" opacity="0.45"/>` + Ch(l.map(([n, e]) => R.p(n, e)), bleu, 6) + l.map(([n, e]) => Pt(...R.p(n, e), bleu, 9)).join('')
    + [[1, '1'], [1e-6, puis(-6)], [1e-12, puis(-12)]].map(([v, t]) => T(125, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + [10, 100, 1000].map((v) => T(R.X(v), 512, v, { s: 30 })).join('') + T(440, 562, 'number of gaps n', { s: 30, g: 600 }) + halo(T(320, 180, 'method error', { s: 32, a: 'start', c: bleu })) + halo(T(732, 412, 'rounding:<tspan x="732" dy="38">varies by machine</tspan>', { s: 28, a: 'end' }));
};

F['18-produit'] = () => {
  const X = (k) => 60 + (k + 8) * 34, y = 380;
  const tige = (k, h, c) => Lg(X(k), y, X(k), y - h, c, 9) + Pt(X(k), y - h, c, 12);
  return titre('on 16 points, 11 turns look like −5') + Bx(X(-8) - 12, 110, 16 * 34, 300, '#f1f5fb', 'none', 10) + Lg(40, y, 770, y, gris, 5)
    + tige(1, 130, vert) + tige(11, 130, rouge) + tige(-5, 130, rouge).replaceAll('<line', '<line stroke-dasharray="10 12"')
    + Ch(suite(0, 1, 40, (q) => [X(11) + (X(-5) - X(11)) * q, 236 - 60 * Math.sin(Math.PI * q)]), rouge, 5, '4 12') + Fl(X(-5) + 14, 226, X(-5) + 4, 240, rouge, 5)
    + T(X(-5), 425, '−5', { s: 32, c: rouge }) + T(X(1), 425, '1', { s: 32, c: vert }) + T(X(11), 425, '11', { s: 32, c: rouge }) + T(X(0) - 17, 145, 'room for k from −8 to 7', { s: 30, g: 600 })
    + T(400, 500, '5 turns × 6 turns', { s: 34 }) + T(400, 552, 'gives 1 turn and 11 turns', { s: 34 });
};

F['19-deux-tiers'] = () => {
  const X = (q) => 400 + 660 * q, y = 250; // q = k/N
  return titre('keep two thirds of the modes') + Bx(X(-0.5), y - 60, 110, 120, peche, rouge, 6) + Bx(X(1 / 3), y - 60, 110, 120, peche, rouge, 6) + Bx(X(-1 / 3), y - 60, 440, 120, menthe, vert, 6)
    + T(400, y + 12, 'kept', { c: vert }) + T(X(-5 / 12), y + 14, '0', { c: rouge, s: 40 }) + T(X(5 / 12), y + 14, '0', { c: rouge, s: 40 })
    + T(X(-0.5), 170, '−N/2', { s: 30, a: 'start' }) + T(X(-1 / 3), 355, '−N/3', { s: 30 }) + T(X(1 / 3), 355, 'N/3', { s: 30 }) + T(X(0.5), 170, 'N/2', { s: 30, a: 'end' })
    + T(400, 450, 'products fold back only into the red', { s: 32, c: rouge }) + T(400, 520, 'the same mask then clears it', { s: 32 });
};

F['20-vague'] = () => {
  const R = repere(0, 1, -0.11, 0.11, { x: 90, y: 100, l: 640, h: 370 });
  const fin = (l) => l.map((u, j) => R.p(j / 64, u));
  return titre('each slice moves at its own speed') + Lg(90, R.Y(0), 730, R.Y(0), clair, 4) + Lg(90, 100, 90, 470, gris, 4)
    + Ch(suite(0, 1, 100, (x) => R.p(x, 0.1 * Math.sin(P2 * x))), gris, 6, '14 12') + Ch(fin(images.vague[0]), violet, 6) + Ch(fin(images.vague[1]), bleu, 7)
    + T(75, R.Y(0.1) + 11, '10', { a: 'end', s: 30 }) + T(78, R.Y(-0.1) + 11, '−10', { a: 'end', s: 30 }) + T(105, 90, 'speed (cm/s)', { a: 'start', s: 28, g: 600 })
    + T(560, 175, '3 s: a steep front', { c: bleu, s: 32 }) + T(560, 220, 'dashed: the start', { c: gris, s: 30 }) + T(240, 420, '1.5 s, in between', { c: violet, s: 30 }) + T(410, 560, 'fast water catches up with slow water', { s: 32 });
};

F['21-masque'] = () => {
  const R = repere(0, 1, -0.06, 0.06, { x: 60, y: 110, l: 680, h: 330 });
  return titre('64 points, a front too thin') + Lg(60, R.Y(0), 740, R.Y(0), clair, 4) + Ch(images.masque.concat(images.masque[0]).map((u, j) => R.p(j / 64, u)), bleu, 5) + Ch(images.vague_fine.map((u, j) => R.p(j / 128, u)), encre, 5, '12 12')
    + T(80, 400, 'dashed: exact, 10 s', { a: 'start', s: 30 }) + T(720, 160, 'with the mask', { c: bleu, a: 'end', s: 32 }) + T(720, 200, 'it holds, but ripples', { c: bleu, a: 'end', s: 30 })
    + T(400, 510, 'without the mask', { c: rouge }) + T(400, 558, 'the run blows up at 3 s', { c: rouge });
};

F['22-erreurs'] = () => {
  const R = repereLog(0.01, 1, 1e-7, 0.1, { z: { x: 140, y: 95, l: 480, h: 380 } }), dt = [0.1, 0.05, 0.025, 0.0125], c = [rouge, violet, bleu];
  return titre('two errors, two settings') + R.grille.replace(/<line[^>]*x1="620"[^>]*>/, '') + R.axes
    + lecon.burgers_temps.slice(0, 3).map((l, i) => Ch(l.map((e, j) => R.p(dt[j], e)), c[i], 6) + l.map((e, j) => Pt(...R.p(dt[j], e), c[i], 10)).join('') + T(R.X(0.1) + 25, R.Y(l[0]) + 11, ['32 points', '64 points', '128 points'][i], { c: c[i], a: 'start', s: 30 })).join('')
    + [[0.1, puis(-1)], [1e-4, puis(-4)], [1e-7, puis(-7)]].map(([v, t]) => T(125, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + T(R.X(0.01), 512, '0.01', { s: 30 }) + T(R.X(0.1), 512, '0.1', { s: 30 }) + T(400, 562, 'time step (s); the flat parts come from space', { s: 30, g: 600 });
};

F['23-regularite'] = () => {
  const R = repereLog(1, 100, 1e-10, 1, { z: { x: 140, y: 95, l: 600, h: 380 } }), ks = rang(1, 90);
  const l = (f, c) => Ch(ks.map((k) => R.p(k, Math.max(1e-10, dose(f, k)))).filter((_, i, a) => i === 0 || a[i - 1][1] < R.Y(1e-10) - 0.1), c, 5);
  return titre('the rougher, the slower the fall') + R.grille + R.axes + l(triangle, rouge) + l(raccord, violet) + l(goutte, vert)
    + [[1, '1'], [1e-10, puis(-10)]].map(([v, t]) => T(125, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + [1, 10, 100].map((v) => T(R.X(v), 512, v, { s: 30 })).join('')
    + T(560, 145, 'triangle', { c: rouge, s: 32, a: 'start' }) + halo(T(482, 414, 'cut bump', { c: violet, s: 28, a: 'start' })) + halo(T(300, 400, 'drop', { c: vert, s: 32 })) + T(440, 562, 'k, whole turns around the ring', { s: 30, g: 600 });
};

F['24-gibbs'] = () => {
  const R = repere(0, 1, -0.2, 1.2, { x: 70, y: 100, l: 670, h: 350 }), [s, w] = images.front, l = (q) => q.map((v, j) => R.p((j + 0.5) / 64, v));
  const d = lecon.front[0].tours, a = R.X(0.2 + d), b = R.X(0.5 + d);
  return titre('a sharp puff, carried along') + Lg(70, R.Y(0), 740, R.Y(0), clair, 4) + Lg(70, R.Y(1), 740, R.Y(1), clair, 4)
    + Ch([[70, R.Y(0)], [a, R.Y(0)], [a, R.Y(1)], [b, R.Y(1)], [b, R.Y(0)], [740, R.Y(0)]], encre, 4, '10 10') + Ch(l(w), rouge, 6) + Ch(l(s), bleu, 5)
    + T(130, 128, 'sinusoids:', { c: bleu, a: 'start', s: 32 }) + T(130, 190, 'max 1.13, min −0.14', { c: bleu, a: 'start', s: 30 }) + T(130, 255, 'finite volumes:', { c: rouge, a: 'start', s: 32 }) + T(130, 297, 'rounded, no ripples', { c: rouge, a: 'start', s: 30 })
    + T(400, 505, 'dashed: exact; 64 values each', { s: 30, g: 600 }) + T(400, 560, 'the ripples run all round the ring', { s: 32 });
};

F['25-travail'] = () => {
  const R = repereLog(1e-8, 1e-2, 100, 1e6, { z: { x: 140, y: 95, l: 600, h: 380 } }), X = (t) => 880 - R.X(t);
  const tol = ['1e-02', '1e-04', '1e-06', '1e-08'], l = (n, c, d = '') => Ch(tol.map((t) => [X(Number(t)), R.Y(lecon.travail[t][n][1])]), c, 6, d) + tol.map((t) => Pt(X(Number(t)), R.Y(lecon.travail[t][n][1]), c, 10)).join('');
  return titre('operations for one slope, drop') + R.grille + R.axes + l('ordre2', rouge, '14 12') + l('ordre4', rouge) + l('spectrale', bleu)
    + [[1e2, puis(2)], [1e4, puis(4)], [1e6, puis(6)]].map(([v, t]) => T(125, R.Y(v) + 11, t, { a: 'end', s: 30, g: 600 })).join('')
    + T(X(1e-2) + 30, 520, puis(-2), { s: 30 }) + T(X(1e-8) - 10, 520, puis(-8), { s: 30 }) + T(440, 562, 'error allowed', { s: 30, g: 600 })
    + halo(T(470, 190, 'order 2', { c: rouge, s: 32, a: 'end' })) + halo(T(700, 288, 'order 4', { c: rouge, s: 32, a: 'end' })) + halo(T(640, 425, 'sinusoids', { c: bleu, s: 32 }));
};

F['26-choisir'] = () => titre('one point feels all the others')
  + (() => {
    const X = (j) => 80 + j * 21.3, poids = rang(0, 30).map((j) => { const d = j - 15; return d ? ((d % 2 ? -1 : 1) * Math.PI) / Math.tan((Math.PI * d) / 32) : 0; }), y = 210, z = 440;
    return Lg(60, y, 740, y, clair, 4) + rang(0, 30).map((j) => (j === 15 ? '' : Lg(X(j), y, X(j), y + 2.4 * poids[j], bleu, 9))).join('') + Pt(X(15), y, encre, 11)
      + Lg(60, z, 740, z, clair, 4) + rang(0, 30).map((j) => (Math.abs(j - 15) === 1 ? Lg(X(j), z, X(j), z - (j - 15) * 60, rouge, 9) : Pt(X(j), z, j === 15 ? encre : gris, j === 15 ? 11 : 4))).join('');
  })()
  + T(400, 105, 'sinusoids: weight of each point', { c: bleu, s: 32 }) + T(400, 350, 'centred differences: two neighbours', { c: rouge, s: 32 }) + T(400, 560, 'black: the point whose slope we want', { s: 30, g: 600 });

F['27-reponse'] = () => {
  const noms = ['7.5 cm drop', '6 cm drop', 'ordinary smooth', 'cut bump'], c = [vert, bleu, violet, rouge];
  return titre('digits gained, from 16 to 32 points') + Lg(310, 105, 310, 545, gris, 4) + lecon.chiffres_gagnes.map((v, i) => Bx(312, 125 + 105 * i, 38 * v, 76, c[i], 'none', 6) + T(292, 174 + 105 * i, noms[i], { a: 'end', s: 32, c: c[i] }) + T(330 + 38 * v, 176 + 105 * i, v.toFixed(1), { a: 'start', s: 36 })).join('');
};

export default Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f()]));
