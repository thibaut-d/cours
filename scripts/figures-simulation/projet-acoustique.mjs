// Schémas de « Propagation d’une onde acoustique ». Les niveaux et les champs viennent des calculs du simulateur ;
// le schéma instable et le tube, absents du simulateur, sont recalculés ici avec les formules de la leçon.
// Couleurs : machine en rouge, panneau A en bleu, panneau B en violet, les deux en vert.
import fs from 'node:fs';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, croix, coche } from './outils.mjs';
import { baisse, A, B, LES_DEUX } from '../../src/lib/simulateurs/lecons/projet-acoustique.ts';

const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/projet-acoustique.json', import.meta.url)));
const titre = (t, s = 38) => T(400, 52, t, { s });
const note = (t, y = 575, s = 30, c = encre) => T(400, y, t, { s, c });
const f1 = (v, n = 1) => v.toFixed(n).replace('-', '−');
const Co = 0.7;

/** Plan de la salle : `e` pixels par mètre, coin bas gauche en (x0, y0). */
function plan(x0, y0, e, { panneaux = 0, machine = [1, 1], bureau = true } = {}) {
  const X = (x) => x0 + e * x, Y = (y) => y0 - e * y;
  const mur = `<rect x="${X(0)}" y="${Y(4)}" width="${6 * e}" height="${4 * e}" fill="none" stroke="${encre}" stroke-width="7"/>`;
  return {
    X, Y,
    fond: mur
      + (panneaux & A ? Bx(X(0) - 3, Y(2), 20, 2 * e, bleu, 'none', 4) : '')
      + (panneaux & B ? Bx(X(6) - 17, Y(4), 20, 2 * e, violet, 'none', 4) : '')
      + (bureau ? `<rect x="${X(4)}" y="${Y(3.5)}" width="${e}" height="${e}" fill="none" stroke="${encre}" stroke-width="5" stroke-dasharray="12 9"/>` : '')
      + (machine ? Bx(X(machine[0]) - 17, Y(machine[1]) - 17, 34, 34, rouge, 'none', 6) : ''),
  };
}
const onde = (u) => 10 * Math.exp(-u * u) * Math.sin(2 * Math.PI * u);

function salle() {
  const { X, Y, fond } = plan(110, 505, 98, { panneaux: LES_DEUX });
  return titre('a room, a machine, a desk') + fond
    + T(X(1), Y(1) - 34, 'machine', { c: rouge }) + T(X(4.5), Y(3) + 12, 'desk')
    + T(X(0) + 34, Y(0.25), 'A', { c: bleu, s: 44, a: 'start' }) + T(X(6) - 34, Y(3) + 14, 'B', { c: violet, s: 44, a: 'end' })
    + T(X(3), Y(0) + 48, '6 m') + T(X(6) + 14, Y(1), '4 m', { a: 'start' })
    + T(X(3.1), Y(1.75), 'one panel: A or B?', { s: 36 });
}

function efficace() {
  const P = repere(0, 4, -1.3, 1.3, { x: 90, y: 90, l: 640, h: 210 });
  const Q = repere(0, 4, 0, 1.15, { x: 90, y: 340, l: 640, h: 170 });
  const s = (t) => Math.sin(2 * Math.PI * t);
  return titre('the average is zero, not the average square')
    + Lg(90, P.Y(0), 730, P.Y(0), gris, 4) + Ch(suite(0, 4, 240, (t) => P.p(t, s(t))), bleu)
    + T(105, 92, 'p', { c: bleu, a: 'start' }) + T(715, P.Y(0) - 100, 'average: 0', { a: 'end' })
    + Lg(90, Q.Y(0), 730, Q.Y(0), gris, 4)
    + `<path d="M${suite(0, 4, 240, (t) => Q.p(t, s(t) ** 2)).map((c) => c.map((z) => z.toFixed(1)).join(' ')).join('L')}L730 ${Q.Y(0)}L90 ${Q.Y(0)}Z" fill="${menthe}" stroke="${vert}" stroke-width="5"/>`
    + Lg(90, Q.Y(0.5), 730, Q.Y(0.5), rouge, 5, '14 10') + T(105, 336, 'p²', { c: vert, a: 'start' })
    + note('dashed: average of p²; its square root is p_rms', 565);
}

function niveau() {
  const Y = (d) => 520 - d * 4.2;
  const l = [[0, '0.00002 Pa'], [60, '0.02 Pa'], [80, '0.2 Pa'], [94, '1 Pa']];
  return titre('pressure × 10 is + 20 dB') + Lg(250, Y(0) + 5, 250, Y(100), encre, 8)
    + l.map(([d, p]) => Lg(232, Y(d), 268, Y(d), encre, 6) + T(215, Y(d) + 12, `${d} dB`, { a: 'end' }) + T(290, Y(d) + 12, p, { a: 'start', c: bleu })).join('')
    + Fl(480, Y(62), 480, Y(78), rouge, 6) + T(500, Y(70) + 10, '× 10', { a: 'start', c: rouge, s: 32 });
}

function critere() {
  const pts = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => Pt(110 + 110 * i, 165 + 110 * j, encre, 12))).join('');
  return titre('decided before computing')
    + `<rect x="110" y="165" width="220" height="220" fill="none" stroke="${encre}" stroke-width="5" stroke-dasharray="12 9"/>` + pts
    + T(220, 440, 'nine points') + T(220, 482, 'at the desk')
    + [125, 250, 500].map((f, k) => boite(430, 110 + 88 * k, 290, 68, `burst ${f} Hz`, bleu, ciel)).join('')
    + T(575, 420, 'keep the smallest', { s: 32 }) + T(575, 460, 'of the three drops', { s: 32 })
    + Bx(90, 505, 620, 72, menthe, vert) + T(400, 553, 'target: at least 3 dB, half the energy', { c: vert, s: 33 });
}

function petit() {
  return titre('sound is a tiny ripple on the air pressure')
    + Bx(130, 100, 190, 400, ciel, bleu) + T(225, 290, 'air', { c: bleu }) + T(225, 545, '101,325 Pa')
    + Lg(520, 500, 670, 500, rouge, 5) + T(595, 545, '0.3 Pa RMS', { c: rouge })
    + T(595, 400, 'sound at the desk', { c: rouge, s: 32 }) + T(595, 440, '(too thin to draw)', { s: 28, c: gris })
    + T(570, 200, '340,000 times', { s: 40 }) + T(570, 248, 'smaller', { s: 40 });
}

function bilans() {
  const cases = (y, x) => x.map(([a, l, c]) => Bx(a, y, l, 110, c, bleu, 6)).join('');
  return titre('two rules make the sound move')
    + T(400, 108, '1. a pressure difference pushes the air', { s: 33 })
    + cases(130, [[180, 200, '#a9c6f5'], [380, 200, ciel]]) + T(280, 197, 'high p', { c: bleu }) + T(480, 197, 'low p', { c: bleu })
    + Fl(300, 275, 470, 275, rouge) + T(490, 287, 'air speeds up', { a: 'start', c: rouge, s: 30 })
    + T(400, 360, '2. air that piles up raises the pressure', { s: 33 })
    + cases(385, [[300, 200, '#a9c6f5']]) + T(400, 452, 'p rises', { c: bleu })
    + Fl(130, 440, 280, 440, rouge) + Fl(670, 440, 520, 440, rouge) + T(400, 560, 'p is the gap from the pressure at rest', { s: 30, c: gris });
}

function equation() {
  const N = [400, 270], e = 135;
  return titre('one node pulled by its two curvatures')
    + Lg(N[0] - e, N[1], N[0] + e, N[1], bleu, 7) + Lg(N[0], N[1] - e, N[0], N[1] + e, violet, 7)
    + Pt(N[0], N[1], rouge, 20) + [[-1, 0], [1, 0]].map(([a, b]) => Pt(N[0] + a * e, N[1] + b * e, bleu, 16)).join('') + [[0, -1], [0, 1]].map(([a, b]) => Pt(N[0] + a * e, N[1] + b * e, violet, 16)).join('')
    + T(560, 281, 'curvature', { a: 'start', c: bleu, s: 32 }) + T(560, 319, 'along x', { a: 'start', c: bleu, s: 32 })
    + T(375, 125, 'curvature along y', { a: 'end', c: violet, s: 32 })
    + Bx(70, 450, 660, 80, ciel, bleu) + T(400, 502, 'acceleration of p = v² × (sum of both)', { s: 33 }) + note('v = 343 m/s in air at 20 °C', 575);
}

function bouffee() {
  const f = 250, R = repere(0, 25, -11, 11, { x: 100, y: 90, l: 630, h: 370 });
  return titre('a short burst at 250 Hz') + R.axes + Lg(100, R.Y(0), 730, R.Y(0), clair, 4)
    + Ch(suite(0, 25, 500, (t) => R.p(t, onde((f * t) / 1000 - 3))), rouge)
    + [0, 5, 10, 15, 20, 25].map((t) => T(R.X(t), 498, `${t}`, { s: 30 })).join('') + T(415, 545, 'time (ms)', { s: 32 })
    + T(120, 120, 's (Pa)', { a: 'start', c: rouge });
}

function deuxDim() {
  const R = repere(0, 12.2, -13, 0.5, { x: 110, y: 100, l: 610, h: 370 });
  const g = (d) => (12.2 * Math.log2(d)) / 2;
  return titre('from 1 m to 4 m, free of any echo') + R.axes
    + Ch([1, 2, 4].map((d) => R.p(g(d), -3.01 * Math.log2(d))), vert) + Ch([1, 2, 4].map((d) => R.p(g(d), -6.02 * Math.log2(d))), rouge)
    + [1, 2, 4].map((d) => T(R.X(g(d)) - (d === 4 ? 12 : 0), 508, `${d} m`, { s: 32 }) + Pt(...R.p(g(d), -3.01 * Math.log2(d)), vert) + Pt(...R.p(g(d), -6.02 * Math.log2(d)), rouge)).join('')
    + [0, -6, -12].map((d) => T(98, R.Y(d) + 11, f1(d, 0), { a: 'end', s: 32 })).join('')
    + T(730, 140, 'flat 2D room: − 6 dB', { a: 'end', c: vert, s: 33 }) + T(395, 430, 'real 3D: − 12 dB', { a: 'middle', c: rouge, s: 33 })
    + note('distance from the source; level in dB', 560, 31, gris);
}

/** Énergie de la bouffée, par fréquence : cloche de largeur f / (2π) autour de f (le terme jumeau est négligeable). */
const spectre = (f, F) => Math.exp(-2 * (Math.PI * (F / f - 1)) ** 2);
function spectres() {
  const R = repere(0, 800, 0, 1.15, { x: 70, y: 130, l: 670, h: 330 });
  const c = [[125, bleu, 171], [250, vert, 343], [500, violet, 685]];
  return titre('each burst holds a range of frequencies') + R.axes
    + c.map(([f, k, m]) => Ch(suite(0, 800, 400, (F) => R.p(F, spectre(f, F))), k) + Lg(R.X(m), R.Y(0), R.X(m), R.Y(0.42), k, 5, '12 9') + T(R.X(m), 496, `${m}`, { c: k, s: 32 }) + T(R.X(f), 146, `${f}`, { c: k, s: 32 })).join('')
    + T(400, 540, 'frequency (Hz)', { s: 32 }) + note('dashed: 99 % of the energy is on its left', 582, 32);
}

function schema() {
  const P = (i, j, k) => [180 + 130 * i + 62 * j, 485 - 45 * j - 140 * k];
  const n = [[0, 1], [2, 1], [1, 0], [1, 2]];
  const c = P(1, 1, 1), plan = (k, col) => suite(0, 2, 2, (i) => Lg(...P(i, 0, k), ...P(i, 2, k), col, 3)).join('') + suite(0, 2, 2, (j) => Lg(...P(0, j, k), ...P(2, j, k), col, 3)).join('');
  return titre('five values now, one value before')
    + plan(0, clair) + plan(1, gris) + plan(2, clair)
    + n.map(([i, j]) => Pt(...P(i, j, 1), vert, 15)).join('') + Lg(...P(1, 1, 0), ...P(1, 1, 2), rouge, 5, '10 10')
    + Pt(...c, bleu, 17) + Pt(...P(1, 1, 0), gris, 17) + Pt(...P(1, 1, 2), rouge, 20)
    + T(620, 172, 'next', { a: 'start', c: rouge }) + T(620, 312, 'now', { a: 'start', c: bleu }) + T(620, 452, 'before', { a: 'start', c: gris })
    + note('4 neighbours (green), all taken now', 560, 32);
}

/** Plus grande pression après k pas, partie d’un seul nœud à 1 Pa, murs rigides, grille de 60 × 40 cases. */
function croissance(co, n) {
  const [nx, ny] = [61, 41];
  let q = new Float64Array(nx * ny), p = new Float64Array(nx * ny);
  p[10 * ny + 10] = 1;
  const sortie = [1];
  for (let k = 0; k < n; k++) {
    const s = p.map((c, i) => {
      const [a, b] = [Math.floor(i / ny), i % ny];
      const lu = (x, y) => p[(x < 0 ? 1 : x === nx ? nx - 2 : x) * ny + (y < 0 ? 1 : y === ny ? ny - 2 : y)];
      return 2 * c - q[i] + co * co * (lu(a - 1, b) + lu(a + 1, b) + lu(a, b - 1) + lu(a, b + 1) - 4 * c);
    });
    [q, p] = [p, s];
    sortie.push(Math.max(...p.map(Math.abs)));
  }
  return sortie;
}
function cfl() {
  const R = repereLog(0, 200, 0.01, 1e10, { lx: false, z: { x: 130, y: 110, l: 600, h: 370 } });
  const [bon, faux] = [croissance(0.7, 200), croissance(0.71, 200)];
  return titre('a hair above the limit, it blows up') + R.axes
    + [[1, '1'], [1e5, '10⁵'], [1e10, '10¹⁰']].map(([y, t]) => T(118, R.Y(y) + 11, t, { a: 'end', s: 32 }) + Lg(130, R.Y(y), 730, R.Y(y), clair, 3)).join('')
    + Ch(faux.map((y, k) => [k, y]).filter(([, y]) => y < 1e10).map((c) => R.p(...c)), rouge) + Ch(bon.map((y, k) => R.p(k, y)), vert)
    + T(430, 215, 'Co = 0.71', { c: rouge, a: 'end' }) + T(720, 392, 'Co = 0.70', { c: vert, a: 'end' })
    + T(R.X(0), 520, '0', { s: 32 }) + T(R.X(200) - 8, 520, '200', { s: 32 }) + T(430, 520, 'number of steps', { s: 32 })
    + note('largest pressure (Pa); the limit is 1/√2 = 0.7071', 572, 30);
}

const allure = (N, b) => {
  const k = (2 * Math.PI) / N;
  return (2 * Math.asin(Co * Math.hypot(Math.sin((k * Math.cos(b)) / 2), Math.sin((k * Math.sin(b)) / 2)))) / (Co * k);
};
function direction() {
  const R = repere(5, 25, 96, 100.3, { x: 120, y: 100, l: 610, h: 370 });
  const c = (b, k) => Ch(suite(5, 25, 100, (N) => R.p(N, 100 * allure(N, b))), k);
  return titre('waves along the grid lines are late') + R.axes
    + c(0, rouge) + c(Math.PI / 4, vert)
    + [96, 100].map((y) => T(110, R.Y(y) + 11, `${y} %`, { a: 'end', s: 30 })).join('')
    + [10, 20].map((N) => T(R.X(N), 508, `${N}`, { s: 32 })).join('')
    + T(730, 108, 'diagonal', { c: vert, a: 'end' }) + T(300, 330, 'along x or y', { c: rouge, a: 'start' })
    + Pt(...R.p(10, 100 * allure(10, 0)), rouge) + T(R.X(10) + 10, R.Y(100 * allure(10, 0)) + 42, '99.1 %', { c: rouge, a: 'start', s: 32 })
    + note('speed in the grid, by points per wavelength', 562, 32);
}

function mode() {
  const X = (x) => 100 + 100 * x, Y = (y) => 500 - 100 * y;
  let c = '';
  for (let i = 0; i < 24; i++) for (let j = 0; j < 16; j++) {
    const p = Math.cos((2 * Math.PI * (i + 0.5)) / 24) * Math.cos((Math.PI * (j + 0.5)) / 16);
    c += `<rect x="${X(i / 4)}" y="${Y((j + 1) / 4)}" width="25.5" height="25.5" fill="${p > 0 ? rouge : bleu}" fill-opacity="${(0.75 * Math.abs(p)).toFixed(2)}"/>`;
  }
  return titre('a vibration of the room, known exactly') + c + `<rect x="100" y="100" width="600" height="400" fill="none" stroke="${encre}" stroke-width="7"/>`
    + [[0.45, 3.4, '−'], [3, 3.4, '+'], [5.55, 3.4, '−'], [0.45, 0.4, '+'], [3, 0.4, '−'], [5.55, 0.4, '+']].map(([x, y, t]) => T(X(x), Y(y) + 20, t, { s: 60 })).join('')
    + note('+ and − swap 71.46 times back and forth per second', 560, 30);
}

function ordre() {
  const e = [[20, 0.001294], [10, 0.000322], [5, 0.0000805], [2.5, 0.0000201]];
  const R = repereLog(1, 100, 1e-5, 1e-2, { z: { x: 150, y: 100, l: 560, h: 370 } });
  return titre('halve the squares, divide the error by 4') + R.grille + R.axes + Ch(e.map((q) => R.p(...q)), vert) + e.map((q) => Pt(...R.p(...q), vert, 13)).join('')
    + [[1e-4, '10⁻⁴'], [1e-3, '10⁻³'], [1e-2, '10⁻²']].map(([y, t]) => T(140, R.Y(y) + 11, t, { a: 'end', s: 30 })).join('')
    + [1, 10, 100].map((x) => T(R.X(x), 508, `${x}`, { s: 32 })).join('')
    + halo(T(640, 420, 'observed order: 2', { c: vert, a: 'end' })) + T(165, 135, 'error (Pa)', { a: 'start', s: 32 }) + note('side of a square (cm)', 555, 32);
}

function rigide() {
  const X = [130, 290, 450, 610], h = [0, 95, 60, 95];
  return titre('a rigid wall: the ghost copies the inside') + Bx(450, 105, 300, 330, '#f1f5fb', 'none', 0) + Lg(450, 105, 450, 435, encre, 10)
    + Ch([[X[1], 330 - h[1]], [X[2], 330 - h[2]], [X[3], 330 - h[3]]], bleu, 5) + Ch([[X[0], 330 - 70], [X[1], 330 - h[1]]], bleu, 5)
    + Lg(80, 330, 730, 330, gris, 3) + Pt(X[0], 260, bleu, 15) + Pt(X[1], 330 - h[1], bleu, 17) + Pt(X[2], 330 - h[2], rouge, 17)
    + `<circle cx="${X[3]}" cy="${330 - h[3]}" r="16" fill="#fff" stroke="${bleu}" stroke-width="6"/>`
    + T(X[1], 200, 'inside', { c: bleu }) + T(X[3], 200, 'ghost', { c: bleu }) + T(465, 140, 'wall', { a: 'start' }) + T(432, 385, 'on the wall', { c: rouge, a: 'end', s: 30 })
    + Fl(X[1], 470, X[3], 470, bleu, 6) + T(450, 520, 'same value', { c: bleu }) + note('the slope at the wall is zero', 572, 31);
}

function impedance() {
  const bosse = (c, a, y0) => suite(80, 560, 200, (x) => [x, y0 - a * Math.exp(-(((x - c) / 55) ** 2))]);
  return titre('the wall gives way a little') + Bx(565, 100, 45, 380, bleu, 'none', 4) + T(690, 280, 'panel', { c: bleu }) + T(690, 322, 'z = 3', { c: bleu })
    + Ch(bosse(300, 130, 260), rouge) + Fl(380, 190, 480, 190, rouge) + T(120, 112, 'arrives: 1 Pa', { c: rouge, a: 'start' })
    + Ch(bosse(300, 65, 460), vert) + Fl(220, 420, 120, 420, vert) + T(380, 420, '0.5 Pa', { c: vert, a: 'start' }) + T(300, 505, 'comes back', { c: vert })
    + note('R = (z − 1) / (z + 1) = 2 / 4 = 0.5', 565, 34);
}

function alpha() {
  const R = repereLog(0.1, 100, 0, 1.25, { ly: false, z: { x: 120, y: 100, l: 610, h: 370 } });
  const a = (z) => (4 * z) / (z + 1) ** 2;
  return titre('energy absorbed, sound arriving head-on') + R.axes + Ch(suite(-1, 2, 200, (u) => R.p(10 ** u, a(10 ** u))), bleu)
    + [[0.5, '0.5'], [1, '1']].map(([y, t]) => T(108, R.Y(y) + 11, t, { a: 'end', s: 32 })).join('')
    + [1, 10, 100].map((z) => T(R.X(z), 508, `${z}`, { s: 32 })).join('')
    + Pt(...R.p(1, 1), vert, 14) + T(R.X(1), 140, 'z = 1: all of it', { c: vert, s: 32 })
    + Pt(...R.p(3, 0.75), bleu, 14) + T(R.X(3) + 24, R.Y(0.75), 'panel, z = 3: 0.75', { c: bleu, s: 32, a: 'start' })
    + Pt(...R.p(39, a(39)), gris, 14) + T(R.X(15), R.Y(0.4), 'wall: 0.10', { c: gris, s: 32, a: 'start' })
    + note('α against z, the impedance without unit', 558, 32);
}

/** Plus grande pression, panneau z = 3 sur les quatre murs, départ d’un nœud à 1 Pa ; règle centrée ou en retard. */
function bordEssai(centre, n) {
  const [nx, ny] = [61, 41], k3 = Co / 3;
  let q = new Float64Array(nx * ny), p = new Float64Array(nx * ny);
  q[10 * ny + 2] = p[10 * ny + 2] = 1;
  const sortie = [1];
  for (let k = 0; k < n; k++) {
    const s = p.map((c, i) => {
      const [x, y] = [Math.floor(i / ny), i % ny];
      const lu = (u, w) => p[(u < 0 ? 1 : u === nx ? nx - 2 : u) * ny + (w < 0 ? 1 : w === ny ? ny - 2 : w)];
      const a = k3 * ((x === 0) + (x === nx - 1) + (y === 0) + (y === ny - 1));
      const libre = Co * Co * (lu(x - 1, y) + lu(x + 1, y) + lu(x, y - 1) + lu(x, y + 1) - 4 * c);
      return centre ? (2 * c - (1 - a) * q[i] + libre) / (1 + a) : 2 * c - q[i] + libre - 2 * a * (c - q[i]);
    });
    [q, p] = [p, s];
    sortie.push(Math.max(...p.map(Math.abs)));
  }
  return sortie;
}
function coder() {
  const R = repereLog(0, 40, 0.01, 1e8, { lx: false, z: { x: 130, y: 110, l: 600, h: 370 } });
  return titre('same wall, two ways of coding it') + R.axes
    + [[1, '1'], [1e4, '10⁴'], [1e8, '10⁸']].map(([y, t]) => T(118, R.Y(y) + 11, t, { a: 'end', s: 32 }) + Lg(130, R.Y(y), 730, R.Y(y), clair, 3)).join('')
    + Ch(bordEssai(false, 40).map((y, k) => [k, y]).filter(([, y]) => y < 1e8).map((c) => R.p(...c)), rouge) + Ch(bordEssai(true, 40).map((y, k) => R.p(k, y)), vert)
    + T(330, 190, 'half a step late', { c: rouge, a: 'middle' }) + T(720, 372, 'centred', { c: vert, a: 'end' })
    + T(R.X(0), 520, '0', { s: 32 }) + T(R.X(40) - 6, 520, '40', { s: 32 }) + T(430, 520, 'number of steps', { s: 32 })
    + note('largest pressure (Pa), z = 3, Co = 0.7', 572, 30);
}

/** Bosse de 1 Pa dans un tube de 12 m ; état après n pas. */
function tube(z, n) {
  const [dx, N] = [0.05, 241], a = Co / z;
  const b = (x) => Math.exp(-(((x - 6) / 0.6) ** 2));
  let q = Array.from({ length: N }, (_, i) => b(i * dx)), p = q.map((_, i) => b(i * dx - Co * dx));
  for (let k = 0; k < n; k++) {
    const s = p.map((c, i) => {
      const e = i === N - 1 ? a : 0;
      return (2 * c - (1 - e) * q[i] + Co * Co * ((p[i - 1] ?? p[1]) + (p[i + 1] ?? p[N - 2]) - 2 * c)) / (1 + e);
    });
    [q, p] = [p, s];
  }
  return p;
}
function tubes() {
  const l = [[39, 'wall, z = 39', gris], [3, 'panel, z = 3', bleu], [1, 'z = 1', vert], [1 / 3, 'z = 1/3', violet]];
  return titre('what comes back, for a bump of 1 Pa') + l.map(([z, t, c], k) => {
    const y = 155 + 108 * k, p = tube(z, 342), R = p.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
    return Lg(270, y, 630, y, clair, 4) + Ch(p.map((h, i) => [270 + i * 1.5, y - 52 * h]), c) + Lg(633, y - 45, 633, y + 45, c, 10)
      + T(250, y + 12, t, { a: 'end', c, s: 30 }) + T(655, y + 12, Math.abs(R) < 0.005 ? '0.00' : f1(R, 2), { a: 'start', c, s: 32 });
  }).join('') + note('a negative value: the bump comes back upside down', 580, 30);
}

function essai() {
  const { X, Y, fond } = plan(60, 500, 95, { panneaux: A });
  return titre('put up panel A: how many dB less at the desk?', 34) + fond + T(X(1), Y(1) + 56, 'machine', { c: rouge })
    + T(X(4.5), Y(3) + 26, '?', { s: 76, c: rouge }) + T(X(0) + 32, Y(1.7), 'A', { c: bleu, s: 44, a: 'start' })
    + [0.9, 1.5, 2.1].map((r) => Ch(suite(-0.15, 0.95, 30, (u) => [X(1 + r * Math.cos(u)), Y(1 + r * Math.sin(u))]), rouge, 5)).join('')
    + note('it absorbs 75 % of the energy arriving head-on', 560, 32);
}

function pourquoi() {
  const { X, Y, fond } = plan(110, 500, 97, { panneaux: A });
  const t = (pts, c) => pts.slice(1).map((q, i) => (i === pts.length - 2 ? Fl : Lg)(X(pts[i][0]), Y(pts[i][1]), X(q[0]), Y(q[1]), c, 5)).join('');
  // Échos par les images de la machine dans les murs du haut (y = 7), du bas (y = −1) et de droite (x = 11).
  const haut = 1 + (3.5 * 3) / 4, bas = 1 + 3.5 / 4, droite = 1 + (2 * 5) / 6.5;
  return titre('the panel covers 2 m of wall out of 20') + fond
    + t([[1, 1], [4.5, 3]], encre) + t([[1, 1], [haut, 4], [4.5, 3]], vert) + t([[1, 1], [bas, 0], [4.5, 3]], vert) + t([[1, 1], [6, droite], [4.5, 3]], vert)
    + t([[1, 1], [0, 1 + 2 / 5.5], [4.5, 3]], bleu)
    + note('green: three echoes with one bounce miss it', 545, 32, vert) + note('blue: the only one-bounce echo that hits it', 585, 30, bleu);
}

const CAS = [[125, 10], [250, 10], [500, 20]];
const base = CAS.map(([f, m]) => [A, B, LES_DEUX].map((panneaux) => baisse({ x: 1, panneaux, f, m })));
function programme() {
  const n = [['A', bleu], ['B', violet], ['A + B', vert]], Y = (d) => 470 - 85 * d;
  const pires = [0, 1, 2].map((k) => Math.min(...base.map((b) => b[k])));
  return titre('drop at the desk, machine on the left') + Lg(90, Y(0), 740, Y(0), gris, 4)
    + CAS.map(([f], i) => n.map(([, c], k) => Bx(105 + 215 * i + 64 * k, Y(base[i][k]), 56, Y(0) - Y(base[i][k]), c, 'none', 4) + (base[i][k] === pires[k] && k ? T(133 + 215 * i + 64 * k, Y(base[i][k]) - 10, f1(base[i][k]), { c, s: 30 }) : '')).join('') + T(197 + 215 * i, 512, `${f} Hz`, { s: 32 })).join('')
    + Lg(90, Y(3), 740, Y(3), rouge, 5, '14 10') + T(95, Y(3) - 14, '3 dB', { c: rouge, a: 'start', s: 32 })
    + n.map(([t, c], k) => Bx(190 + 160 * k, 540, 30, 30, c, 'none', 4) + T(230 + 160 * k, 566, t, { c, a: 'start', s: 32 })).join('');
}

function marge() {
  const l = [['10 cm', base[0][2]], ['5 cm', ref.fines[0].baisses[2]], ['2.5 cm', 3.804]]; // 3,804 : grille de 2,5 cm, hors référence
  return titre('125 Hz, both panels: refine the grid') + l.map(([a, c], k) => Bx(120, 115 + 112 * k, 560, 92, k % 2 ? '#f1f5fb' : ciel, 'none') + T(330, 173 + 112 * k, a, { a: 'end', s: 38 }) + T(620, 173 + 112 * k, `${c.toFixed(2)} dB`, { c: vert, a: 'end', s: 38 })).join('')
    + T(400, 505, 'the drop moves by 0.05, then by 0.02 dB') + note('margin kept for every drop: 0.13 dB', 558, 34, rouge);
}

function deplacer() {
  const { X, Y, fond } = plan(110, 505, 97, { panneaux: LES_DEUX, machine: null });
  return titre('push the machine to the middle: A or B?', 36) + fond
    + `<rect x="${X(1) - 17}" y="${Y(1) - 17}" width="34" height="34" rx="6" fill="none" stroke="${rouge}" stroke-width="4" stroke-dasharray="7 6"/>`
    + Fl(X(1) + 34, Y(1), X(3) - 28, Y(1), rouge, 6) + Bx(X(3) - 17, Y(1) - 17, 34, 34, rouge, 'none', 6)
    + T(X(3), Y(1) + 56, 'machine', { c: rouge }) + T(X(4.5), Y(3) + 26, '?', { s: 72 })
    + T(X(0) + 32, Y(1.6), 'A', { c: bleu, s: 44, a: 'start' }) + T(X(6) - 32, Y(2.2), 'B', { c: violet, s: 44, a: 'end' }) + note('same room, same desk, same panels', 565, 32);
}

function frequences() {
  const F = [80, 90, 100, 110, 120, 140, 160, 180, 200, 220, 250, 280, 320, 360, 400, 450, 500];
  const R = repere(60, 510, -0.5, 2.6, { x: 100, y: 100, l: 630, h: 370 });
  const c = (p, k) => Ch(F.map((f) => R.p(f, baisse({ x: 1, panneaux: p, f, m: f > 250 ? 20 : 10 }))), k);
  return titre('machine on the left: it depends on the pitch') + R.axes
    + [0, 2].map((y) => T(90, R.Y(y) + 11, `${y}`, { a: 'end', s: 32 })).join('') + [125, 250, 500].map((f) => T(R.X(f), 508, `${f}`, { s: 32 })).join('')
    + Lg(100, R.Y(0), 730, R.Y(0), gris, 3) + [125, 250, 500].map((f) => Lg(R.X(f), R.Y(-0.5), R.X(f), R.Y(2.6), clair, 5)).join('') + c(A, bleu) + c(B, violet)
    + T(R.X(275), R.Y(2.25), 'panel A', { c: bleu, a: 'start' }) + T(R.X(265), R.Y(1.2), 'panel B', { c: violet, a: 'start' })
    + note('drop (dB) against the frequency of the burst (Hz)', 550, 31) + note('grey lines: the three bursts of our criterion', 588, 28, gris);
}

/** Pire des trois baisses pour chaque déplacement de 20 cm (valeurs de scripts/simulation/projet-acoustique.py). */
function robuste() {
  const X = (d) => 130 + 160 * d, l = [['A', bleu, 0, 190], ['B', violet, 1, 300], ['A + B', vert, 2, 410]];
  const pire = [0, 1, 2].map((k) => Math.min(...base.map((b) => b[k])));
  return titre('move the machine or the desk by 20 cm')
    + Lg(X(3), 115, X(3), 470, rouge, 5, '14 10') + T(X(3), 106, 'target: 3 dB', { c: rouge, s: 32 })
    + l.map(([t, c, k, y]) => Lg(X(0), y, X(3.7), y, clair, 5) + T(X(0) - 14, y + 12, t, { a: 'end', c, s: 32 }) + ref.deplacements.map((d) => Pt(X(d.pires[k]), y, c, 11)).join('') + Ch([[X(pire[k]), y - 34], [X(pire[k]), y + 34]], encre, 6)).join('')
    + [1, 2, 3].map((d) => T(X(d), 505, `${d}`, { s: 32 })).join('') + T(410, 540, 'smallest of the three drops (dB), over 100 ms', { s: 30 })
    + note('bar: planned positions; dots: eight moves', 582, 29, gris);
}

function reponse() {
  const l = [['A alone', '1.8 dB', croix, bleu, ciel], ['B alone', '1.6 dB', croix, violet, lilas], ['A and B', '3.3 dB', coche, vert, menthe]];
  return titre('the answer, for this room and this noise', 36)
    + l.map(([a, b, c, k, f], i) => Bx(50, 95 + 122 * i, 700, 100, f, k) + T(80, 157 + 122 * i, a, { a: 'start', c: k, s: 38 }) + T(430, 157 + 122 * i, b, { s: 40 }) + c(660, 145 + 122 * i)).join('')
    + T(400, 510, 'one panel: A, by a small margin') + note('target: 3 dB, over 100 ms of listening', 562, 32);
}

/** Les deux panneaux : plus petite baisse quand une condition change. */
function conditions() {
  const X = (d) => 330 + 95 * d;
  const l = [['as planned', base.map((b) => b[2])], ['20 cm off, worst', ref.deplacements.map((d) => d.pires[2])], ['z = 4, not 3', ref.phrases.z4], ['200 ms, not 100', ref.long.map((b) => b[2])]];
  return titre('both panels: what the answer rests on')
    + l.map(([nom, b], i) => { const d = Math.min(...b), y = 120 + 95 * i, c = d < 3 ? rouge : vert; return Bx(X(0), y, X(d) - X(0), 62, c, 'none', 4) + T(X(0) - 16, y + 42, nom, { a: 'end', s: 32 }) + T(X(0) + 16, y + 43, `${f1(d)} dB`, { a: 'start', c: '#fff', s: 34 }); }).join('')
    + Lg(X(3), 100, X(3), 490, encre, 6, '14 10') + note('smallest drop at the desk; dashed: 3 dB', 545, 32, gris);
}

export default {
  '01-salle': salle(), '02-efficace': efficace(), '03-niveau': niveau(), '04-critere': critere(), '05-petit': petit(), '06-bilans': bilans(),
  '07-equation': equation(), '08-bouffee': bouffee(), '09-deux-dimensions': deuxDim(), '10-spectre': spectres(), '11-schema': schema(), '12-cfl': cfl(),
  '13-direction': direction(), '14-mode': mode(), '15-ordre': ordre(), '16-rigide': rigide(), '17-impedance': impedance(), '18-alpha': alpha(),
  '19-coder': coder(), '20-tube': tubes(), '21-essai': essai(), '22-pourquoi': pourquoi(), '23-programme': programme(), '24-marge': marge(),
  '25-deplacer': deplacer(), '26-frequences': frequences(), '27-robuste': robuste(), '28-reponse': reponse(), '29-conditions': conditions(),
};
