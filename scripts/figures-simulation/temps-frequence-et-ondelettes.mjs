import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche } from './outils.mjs';
import { CADENCE, contours, D4, doux, dur, ECART, etage, hann, HAAR, son, tranches } from '../../src/lib/simulateurs/lecons/temps-frequence-et-ondelettes.ts';

// Couleurs : première note et sons tenus en bleu, seconde note et chocs en rouge, fenêtre et ondelette en violet, vrai signal en vert.
const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/temps-frequence-et-ondelettes.json', import.meta.url), 'utf8'));
const S = {};
const E = { a: 'end' }, D = { a: 'start' }, PI = Math.PI;
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const rep0 = (x0, x1, y0, y1, z) => { const R = repere(x0, x1, y0, y1, z); return { ...R, axes: Lg(z.x, R.Y(0), z.x + z.l, R.Y(0), gris, 4) }; };
const C = (R, a, b, f, c = bleu, e = 6, d = '', n = 400) => Ch(suite(a, b, n, (t) => R.p(t, f(t))), c, e, d);
const L = (R, y, c = bleu, e = 6, x = (n) => n, d = '') => Ch(y.map((v, i) => R.p(x(i), v)), c, e, d);
const tige = (R, x, v, c, e = 7, k = 9) => Lg(R.X(x), R.Y(0), R.X(x), R.Y(v), c, e) + Pt(R.X(x), R.Y(v), c, k);
const TEINTES = ['#dfe9fa', '#a9c4ee', '#5f8fd8', '#1952ad'];
/** Carte de force : zones emboîtées, de plus en plus foncées. `z[i][j]` va de 0 à 1. */
const carte = (z, X, Y, niveaux = [0.12, 0.35, 0.6, 0.85]) => niveaux.map((n, i) => contours(z, n, X, Y)
  .map((b) => `<path d="M${b.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z" fill="${TEINTES[i]}"/>`).join('')).join('');
/** Spectrogramme d’un son, de t0 à t1 (ms) et de f0 à f1 (Hz), dans la zone z. */
function spectro(x, ms, [t0, t1], [f0, f1], z, colonnes = 120) {
  const R = repere(t0, t1, f0, f1, z), de = Math.ceil(f0 / ECART), a = Math.floor(f1 / ECART), t = suite(t0, t1, colonnes, (v) => v);
  const c = tranches(x, (ms * CADENCE) / 1000, t.map((v) => Math.round((v * CADENCE) / 1000))).map((v) => v.slice(de, a + 1));
  return { ...R, dessin: carte(c, (i) => R.X(t0 + ((t1 - t0) * i) / colonnes), (j) => R.Y((de + j) * ECART)) };
}
const x1 = son(494), t0 = 437;
const zone = (z) => Bx(z.x, z.y, z.l, z.h, '#f7f9fd', clair, 0);

{ // le son, et son spectre entier
  const R = rep0(425, 449, -1.2, 1.2, { x: 60, y: 100, l: 680, h: 160 }), Q = repere(400, 540, 0, 1, { x: 60, y: 330, l: 680, h: 160 }), X = [];
  for (let f = 400; f <= 540; f += 0.5) { let a = 0, b = 0; for (let n = 0; n < CADENCE; n++) { const w = 1 - Math.cos((2 * PI * n) / CADENCE); a += x1[n] * w * Math.cos((2 * PI * f * n) / CADENCE); b += x1[n] * w * Math.sin((2 * PI * f * n) / CADENCE); } X.push([f, Math.hypot(a, b)]); }
  const m = Math.max(...X.map((p) => p[1]));
  S['01-deux-notes'] = titre('one second of sound: which notes, and when?', 36) + R.axes + Ch(suite(3400, 3592, 192, (n) => R.p(n / 8, x1[Math.round(n)])), bleu, 5) + T(400, 300, '24 ms of the recording', { s: 30 })
    + Q.axes + Ch(X.map(([f, v]) => Q.p(f, (0.9 * v) / m)), vert, 6) + T(Q.X(440), 530, '440 Hz', { s: 32 }) + T(Q.X(494), 530, '494 Hz', { s: 32 }) + T(386, 372, 'spectrum of the', { c: vert, s: 30 }) + T(386, 410, 'whole second', { c: vert, s: 30 }) + bas('two notes found, but no instant', 34, 582);
}
{ // une fenêtre qui glisse
  const R = rep0(0, 400, -1.3, 1.3, { x: 50, y: 120, l: 700, h: 150 }), f = (n) => Math.sin(2 * PI * (n < 220 ? n / 26 : 220 / 26 + (n - 220) / 17));
  const Q = rep0(0, 400, -1.3, 1.3, { x: 50, y: 330, l: 700, h: 130 }), w = (c) => (n) => (Math.abs(n - c) < 64 ? 0.5 + 0.5 * Math.cos((PI * (n - c)) / 64) : 0);
  S['02-fenetre'] = titre('look at one short piece, then slide') + R.axes + C(R, 0, 400, f, bleu, 4) + C(R, 50, 178, w(114), violet, 7) + C(R, 160, 288, w(224), violet, 4, '12 10') + T(R.X(114), 105, 'window', { c: violet }) + Fl(R.X(150), 292, R.X(225), 292, violet, 6)
    + Q.axes + C(Q, 50, 178, (n) => f(n) * w(114)(n), bleu, 6) + T(Q.X(114), 500, 'piece × window', { s: 32 }) + Fl(Q.X(195), 395, Q.X(245), 395) + boite(Q.X(255), 350, 240, 90, 'its spectrum', bleu, ciel, 34) + bas('one spectrum per position of the window', 34, 566);
}
{ // spectrogramme de l’exemple
  const z = { x: 110, y: 95, l: 630, h: 370 }, R = spectro(x1, 64, [200, 700], [300, 650], z);
  S['03-spectrogramme'] = titre('spectrogram: time across, frequency up') + zone(z) + R.dessin + [300, 440, 494, 650].map((f) => T(100, R.Y(f) + (f === 440 ? 16 : f === 494 ? 2 : 10), f, { ...E, s: 30 })).join('') + T(R.X(200), 502, '200', { s: 30 }) + T(740, 502, '700 ms', { ...E, s: 30 }) + T(R.X(300), R.Y(520), 'first note', { c: bleu, s: 32 }) + T(R.X(580), R.Y(560), 'second note', { c: bleu, s: 32 }) + bas('darker: stronger.  one column = one window', 34, 560);
}
{ // recouvrement
  const w = (c, y, col) => { const R = repere(0, 100, 0, 1, { x: 50, y, l: 700, h: 80 }); return C(R, c - 16, c + 16, (n) => 0.5 + 0.5 * Math.cos((PI * (n - c)) / 16), col, 5); };
  S['04-recouvrement'] = titre('how far does the window move?') + Lg(50, 190, 750, 190, gris, 4) + [16, 48, 80].map((c) => w(c, 110, violet)).join('') + T(400, 235, 'hop = window: 3 columns', { s: 32 }) + T(400, 275, 'what falls between two windows is lost', { s: 30, c: rouge })
    + Lg(50, 400, 750, 400, gris, 4) + suite(16, 80, 8, (c) => w(c, 320, violet)).join('') + T(400, 445, 'hop = window / 4: 9 columns', { s: 32 }) + T(400, 487, 'every point is well seen by some window', { s: 30, c: vert }) + bas('more columns, but each one is just as blurred', 34, 560);
}
{ // question du simulateur
  const z = { x: 60, y: 110, l: 300, h: 270 }, R = spectro(x1, 64, [337, 537], [300, 650], z, 80);
  S['05-largeur'] = titre('change the width: what happens?') + zone(z) + R.dessin + T(210, 425, 'window: 64 ms', { c: violet }) + Fl(385, 245, 455, 245) + Bx(480, 110, 270, 270, lilas, violet) + T(615, 290, '?', { s: 130, c: violet }) + T(615, 425, 'window: 16 ms', { c: violet }) + T(400, 500, 'the same sound, the same two notes', { s: 34 }) + bas('predict first, then try', 34, 556);
}
{ // boîtes durée × largeur
  const R = repere(0, 320, 0, 300, { x: 90, y: 100, l: 640, h: 380 });
  const b = (t, f, ms, c, fond) => Bx(R.X(t - ms / 4), R.Y(f + 1000 / ms), R.X(ms / 2) - R.X(0), R.Y(0) - R.Y(2000 / ms), fond, c, 0);
  S['06-produit'] = titre('same area, three shapes: half-height boxes', 36) + Lg(90, 480, 730, 480, gris, 4) + Lg(90, 100, 90, 480, gris, 4) + b(40, 150, 8, rouge, peche) + b(120, 150, 32, violet, lilas) + b(245, 150, 128, bleu, ciel)
    + T(R.X(12), 510, '8 ms', { ...D, c: rouge, s: 32 }) + T(R.X(120), 228, '32 ms', { c: violet, s: 32 }) + T(R.X(245), 255, '128 ms', { c: bleu, s: 32 }) + T(R.X(50), 150, '4 ms × 250 Hz', { ...D, c: rouge, s: 30 }) + T(R.X(120), 365, '16 ms × 62.5 Hz', { c: violet, s: 30 }) + T(R.X(245), 330, '64 ms × 15.6 Hz', { c: bleu, s: 30 }) + T(730, 512, 'time', { ...E, s: 30 }) + bas('duration × width = 1, each time', 36, 566);
}
{ // écarts types
  const R = rep0(-4, 4, 0, 1.1, { x: 50, y: 130, l: 310, h: 220 }), Q = rep0(-4, 4, 0, 1.1, { x: 440, y: 130, l: 310, h: 220 }), g = (v) => Math.exp((-v * v) / 2);
  const aire = (P, c) => `<path d="M${suite(-1, 1, 40, (v) => P.p(v, g(v)).map((n) => n.toFixed(1)).join(' ')).join('L')}L${P.X(1)} ${P.Y(0)}L${P.X(-1)} ${P.Y(0)}Z" fill="${c}"/>`;
  const mesure = (P, c) => Lg(P.X(0), 375, P.X(1), 375, c, 6) + [0, 1].map((v) => Lg(P.X(v), 364, P.X(v), 386, c, 6)).join('');
  S['07-incertitude'] = titre('the best possible case: a bell') + aire(R, lilas) + aire(Q, ciel) + R.axes + Q.axes + C(R, -4, 4, g, violet) + C(Q, -4, 4, g, bleu) + T(205, 110, 'energy in time', { c: violet, s: 32 }) + T(595, 110, 'energy in frequency', { c: bleu, s: 32 }) + mesure(R, violet) + mesure(Q, bleu) + T(R.X(0.5), 420, 'σt', { c: violet, s: 38 }) + T(Q.X(0.5), 420, 'σf', { c: bleu, s: 38 })
    + boite(170, 448, 460, 74, 'σt · σf ≥ 1/(4π) = 0.0796', encre, '#f1f5fb', 34) + bas('bell: equal.  Hann window: 0.0817', 34, 572);
}
const cx = (m, zeros, f0, f1, phase = -2.7) => { // deux notes ensemble
  const w = hann(m), pas = CADENCE / zeros, s = [];
  for (let k = Math.ceil(f0 / pas); k * pas <= f1; k++) { let a = 0, b = 0; for (let n = 0; n < m; n++) { const t = n / CADENCE, v = w[n] * (Math.cos(2 * PI * 440 * t) + Math.cos(2 * PI * 494 * t + phase)), u = 2 * PI * k * pas * t; a += v * Math.cos(u); b += v * Math.sin(u); } s.push([k * pas, (4 * Math.hypot(a, b)) / m]); }
  return s;
};
{ // zéros
  const vue = (x, pts, c, t1, t2, brut) => { const m = Math.max(...pts.map((p) => p[1])), R = repere(300, 640, 0, 1.1, { x, y: 130, l: 220, h: 230 }); return R.axes + Lg(R.X(440), 130, R.X(440), 360, clair, 4) + Lg(R.X(494), 130, R.X(494), 360, clair, 4) + (brut ? pts.map(([f, v]) => Pt(...R.p(f, v / m), c, 10)).join('') : Ch(pts.map(([f, v]) => R.p(f, v / m)), c, 6)) + T(x + 110, 405, t1, { c, s: 32 }) + T(x + 110, 447, t2, { s: 30 }); };
  S['08-zeros'] = titre('two notes together: 440 and 494 Hz') + vue(30, cx(128, 128, 300, 640), rouge, '16 ms', 'a few points', 1) + vue(290, cx(128, 4096, 300, 640), rouge, '16 ms + zeros', 'still one bump') + vue(550, cx(512, 4096, 300, 640), bleu, '64 ms', 'two notes') + T(400, 105, 'grey lines: the true notes', { s: 28, c: gris }) + bas('zeros draw a finer curve, they add no fact', 34, 540);
}
{ // choisir la largeur
  const R = repere(0, 150, 0, 1, { x: 70, y: 100, l: 670, h: 330 }), X = R.X;
  S['09-choisir'] = titre('a width between two limits') + Bx(X(0), 215, X(37) - X(0), 100, peche, rouge, 0) + Bx(X(37), 215, X(100) - X(37), 100, menthe, vert, 0) + Bx(X(100), 215, X(150) - X(100), 100, peche, rouge, 0) + T(X(18.5), 277, 'too short', { c: rouge, s: 32 }) + T(X(68), 277, 'good', { c: vert, s: 38 }) + T(X(125), 277, 'too long', { c: rouge, s: 32 })
    + T(X(37), 355, '37 ms', { s: 34 }) + T(X(100), 355, '100 ms', { s: 34 }) + T(X(37), 185, 'notes 54 Hz apart', { s: 30 }) + T(X(110), 185, 'a note lasts 100 ms', { s: 30 }) + T(400, 435, 'here we take 64 ms', { c: violet, s: 38 }) + bas('stay well above the first, well below the second', 33, 530);
}
{ // dater par le modèle
  const m = 512, w = hann(m), force = (f) => (c) => { let a = 0, b = 0; for (let k = 0; k < m; k++) { const n = c - m / 2 + k, u = (2 * PI * f * n) / CADENCE; a += x1[n] * w[k] * Math.cos(u); b += x1[n] * w[k] * Math.sin(u); } return (4 * Math.hypot(a, b)) / m; };
  const R = repere(380, 494, 0, 1.15, { x: 80, y: 100, l: 660, h: 210 }), p = suite(380, 494, 114, (v) => v), Q = rep0(425, 449, -1.2, 1.2, { x: 80, y: 385, l: 660, h: 120 });
  S['10-dater'] = titre('blurred, yet well dated') + R.axes + Ch(p.map((v) => R.p(v, force(440)(Math.round(v * 8)))), bleu) + Ch(p.map((v) => R.p(v, force(494)(Math.round(v * 8)))), rouge) + Lg(R.X(t0), 100, R.X(t0), 310, encre, 4, '10 9') + T(95, 210, '440 Hz', { ...D, c: bleu, s: 34 }) + T(725, 210, '494 Hz', { ...E, c: rouge, s: 34 }) + T(400, 350, 'strength of each note, window of 64 ms', { s: 32 })
    + Q.axes + Ch(suite(3400, 3496, 96, (n) => Q.p(n / 8, x1[n])), bleu, 6) + Ch(suite(3496, 3592, 96, (n) => Q.p(n / 8, x1[n])), rouge, 6) + Lg(Q.X(t0), 380, Q.X(t0), 510, encre, 4, '10 9') + bas('the model: best cut at 437 ms, ± 1.5 ms (95%)', 34, 562);
}
// Deux sons graves tenus et deux chocs à 10 ms l’un de l’autre
const coup = (t, c) => 3 * Math.cos(2 * PI * 1500 * (t - c)) * Math.exp(-(((t - c) / 0.0005) ** 2) / 2);
const mel = (t) => Math.cos(2 * PI * 50 * t) + Math.cos(2 * PI * 100 * t + 1) + coup(t, 0.5) + coup(t, 0.51);
const signe = (x, y, ok) => (ok ? coche(x, y) : croix(x, y, 13));
{ // aucune fenêtre ne convient
  const R = rep0(0.46, 0.55, -2.6, 5, { x: 50, y: 95, l: 700, h: 170 }), q = (ms) => ref.choisir.find((v) => v.ms === ms);
  S['11-chocs'] = titre('two low sounds, two knocks 10 ms apart', 36) + C(R, 0.46, 0.55, mel, bleu, 4, '', 1800) + T(R.X(0.513), 118, 'knocks', { ...D, c: rouge }) + T(80, 330, 'window', { ...D, s: 32, c: violet }) + T(400, 330, 'knocks', { s: 32 }) + T(650, 330, '50 / 100 Hz', { s: 32 }) + [8, 32, 128].map((ms, i) => T(80, 385 + i * 52, `${ms} ms`, { ...D, s: 34, c: violet }) + signe(400, 373 + i * 52, q(ms).chocs < 0.7) + signe(650, 373 + i * 52, q(ms).graves < 0.7)).join('') + bas('tick: always apart.  no window does both', 36, 566, { c: rouge });
}
const morlet = (u) => Math.exp((-u * u) / 2) * Math.cos(6 * u);
{ // ondelette : étirer, déplacer
  const R = rep0(0, 100, -1.1, 1.1, { x: 50, y: 110, l: 700, h: 150 }), Q = rep0(0, 100, -1.1, 1.1, { x: 50, y: 330, l: 700, h: 150 }), o = (P, b, s, c, k) => C(P, b - 4 * s, b + 4 * s, (v) => k * morlet((v - b) / s), c, 5, '', 300);
  S['12-ondelette'] = titre('one small wave: move it, stretch it') + R.axes + Q.axes + o(R, 12, 2.5, violet, 1) + o(R, 50, 2.5, violet, 1) + o(R, 88, 2.5, violet, 1) + Fl(R.X(24), 130, R.X(38), 130, violet, 6) + Fl(R.X(62), 130, R.X(76), 130, violet, 6) + T(400, 300, 'move: another instant', { s: 34 })
    + o(Q, 12, 1.25, violet, 1) + o(Q, 32, 2.5, violet, Math.SQRT1_2) + o(Q, 72, 6.5, violet, Math.sqrt(1.25 / 6.5)) + T(400, 520, 'stretch: another scale', { s: 34 }) + bas('each one goes up as much as down: its sum is 0', 33, 576);
}
{ // Haar
  const R = rep0(0, 8, -1.3, 1.3, { x: 50, y: 110, l: 290, h: 220 }), Q = rep0(0, 8, 0, 6, { x: 440, y: 110, l: 310, h: 220 }), m = 1;
  S['13-haar'] = titre('Haar: left half minus right half') + Ch([[0, 0], [2, 0], [2, m], [4, m], [4, -m], [6, -m], [6, 0], [8, 0]].map((p) => R.p(...p)), violet, 7) + Lg(R.X(0), R.Y(0), R.X(8), R.Y(0), clair, 3) + T(R.X(3), 95, '+', { c: violet, s: 44 }) + T(R.X(5), 372, '−', { c: violet, s: 44 })
    + [2, 2, 2, 2, 2, 2, 5, 5].map((v, i) => tige(Q, i + 0.5, v, bleu)).join('') + Q.axes + Bx(Q.X(0) + 2, 345, Q.X(4) - Q.X(0) - 6, 12, vert, 'none', 4) + Bx(Q.X(4) + 4, 345, Q.X(4) - Q.X(0) - 6, 12, rouge, 'none', 4) + T(Q.X(2), 398, 'gives 0', { c: vert }) + T(Q.X(6), 398, 'gives −3', { c: rouge }) + T(Q.X(3), 200, '2', { s: 34, c: bleu }) + T(Q.X(6), 105, '5', { s: 34, c: bleu }) + bas('flat: nothing.  a jump: a large number', 36, 520);
}
{ // échelle et fréquence
  const R = repere(0, 300, 0, 1.1, { x: 70, y: 280, l: 680, h: 200 }), h = (f) => (Math.sin((PI * f * 0.01) / 2) ** 2 / ((PI * f * 0.01) / 2 || 1)) / 0.7246, mo = (f) => Math.exp(-((2 * PI * f * 0.01 - 6) ** 2) / 2);
  const P = rep0(-4.5, 4.5, -1.1, 1.1, { x: 450, y: 100, l: 290, h: 110 }), Q = rep0(0, 1, -1.2, 1.2, { x: 130, y: 100, l: 160, h: 110 });
  S['14-echelle'] = titre('same scale, 10 ms: not the same frequency', 36) + Ch([[-0.3, 0], [0, 0], [0, 1], [0.5, 1], [0.5, -1], [1, -1], [1, 0], [1.3, 0]].map((p) => Q.p(...p)), rouge, 6) + C(P, -4.5, 4.5, morlet, violet, 5) + T(72, 128, 'Haar', { c: rouge }) + T(400, 128, 'Morlet', { c: violet }) + R.axes + C(R, 1, 300, h, rouge) + C(R, 1, 300, mo, violet) + T(R.X(74) - 60, 272, '74 Hz', { c: rouge, s: 32 }) + T(R.X(95) + 62, 272, '95 Hz', { c: violet, s: 32 }) + T(750, 515, '300 Hz', { ...E, s: 30 }) + bas('each one hears a whole band of frequencies', 34, 566);
}
{ // carte temps-échelle
  const z = { x: 130, y: 95, l: 610, h: 370 }, R = repere(440, 570, Math.log2(30), Math.log2(4000), z), F = suite(Math.log2(30), Math.log2(4000), 110, (v) => 2 ** v), Ti = suite(440, 570, 260, (v) => v / 1000);
  const g = Ti.map((c) => F.map((f) => { const s = 6 / (2 * PI * f), M = Math.ceil(4 * s * 16000); let a = 0, b = 0, w = 0; for (let k = -M; k <= M; k += Math.max(1, Math.floor(M / 260))) { const t = k / 16000, e = Math.exp(-((t / s) ** 2) / 2), v = mel(c + t) * e, u = 2 * PI * f * t; a += v * Math.cos(u); b += v * Math.sin(u); w += e; } return Math.min(1, (2 * Math.hypot(a, b)) / w); }));
  S['15-carte'] = titre('wavelets: each frequency has its own window', 35) + zone(z) + carte(g, (i) => R.X(440 + i / 2), (j) => R.Y(Math.log2(30) + (j * Math.log2(4000 / 30)) / 110)) + [50, 100, 1500].map((f) => T(120, R.Y(Math.log2(f)) + 11, f, { ...E, s: 30 })).join('') + T(55, 130, 'Hz', { s: 30 }) + T(R.X(515), R.Y(Math.log2(2700)), 'two knocks', { ...D, c: rouge, s: 32 }) + T(R.X(505), R.Y(Math.log2(230)), 'two held sounds', { c: bleu, s: 32 }) + T(R.X(440), 500, '440', { s: 30 }) + T(740, 500, '570 ms', { ...E, s: 30 }) + bas('high up: sharp in time.  low down: sharp in pitch', 32, 560);
}
/** Une rangée de cases ; ses nombres forment un seul texte. */
const cases = (x, y, v, l, c, f, h = 58) => v.map((_, i) => Bx(x + i * l, y, l - 10, h, f, c, 8)).join('') + T(x, y + h / 2 + 12, v.map((t, i) => `<tspan x="${x + i * l + (l - 10) / 2}">${t}</tspan>`).join(''), { c, s: 34 });
{ // un étage
  S['16-etage'] = titre('two by two: sum and difference') + cases(160, 100, ['5', '3', '6', '10'], 125, bleu, ciel) + [[215, 255], [340, 255], [465, 505], [590, 505]].map(([a, b], i) => Fl(a, 170, 240 + (i > 1 ? 255 : 0) + (i % 2 ? 20 : -5), 235, gris, 4)).join('')
    + cases(150, 245, ['5.66', '11.31'], 255, vert, menthe, 66) + cases(150, 375, ['1.41', '−2.83'], 255, rouge, peche, 66) + T(75, 290, 'a: sum', { c: vert, s: 32 }) + T(75, 420, 'd: diff.', { c: rouge, s: 32 }) + T(715, 290, '÷ √2', { c: vert, s: 32 }) + T(715, 420, '÷ √2', { c: rouge, s: 32 }) + T(400, 500, '(5.66 + 1.41) / √2 = 5', { s: 34 }) + bas('nothing is lost: we can go back', 36, 560);
}
{ // pyramide
  S['17-pyramide'] = titre('start again on the sums') + cases(100, 95, ['5', '3', '6', '10'], 150, bleu, ciel) + cases(100, 210, ['5.66', '11.31'], 150, vert, menthe) + cases(400, 210, ['1.41', '−2.83'], 150, rouge, peche) + cases(100, 325, ['12'], 150, vert, menthe) + cases(250, 325, ['−4'], 150, rouge, peche) + cases(400, 325, ['1.41', '−2.83'], 150, rouge, peche)
    + T(170, 430, 'whole', { c: vert, s: 32 }) + T(460, 430, 'details, coarse to fine', { c: rouge, s: 32 }) + bas('4 numbers in, 4 numbers out', 38, 520);
}
{ // base
  const v = [[0.5, 0.5, 0.5, 0.5], [0.5, 0.5, -0.5, -0.5], [Math.SQRT1_2, -Math.SQRT1_2, 0, 0], [0, 0, Math.SQRT1_2, -Math.SQRT1_2]], k = ['12', '−4', '1.41', '−2.83'];
  S['18-base'] = titre('four shapes rebuild every 4-point signal', 36) + v.map((w, i) => { const x = 40 + i * 190, R = rep0(0, 4, -0.8, 0.8, { x, y: 150, l: 150, h: 170 }); return R.axes + w.map((u, q) => tige(R, q + 0.5, u, i ? rouge : vert, 7, 9)).join('') + T(x + 75, 125, k[i], { c: i ? rouge : vert, s: 38 }) + (i < 3 ? Lg(x + 158, 235, x + 182, 235, encre, 6) + Lg(x + 170, 223, x + 170, 247, encre, 6) : ''); }).join('')
    + T(400, 385, '= (5 ; 3 ; 6 ; 10)', { c: bleu, s: 38 }) + T(400, 465, '5² + 3² + 6² + 10² = 170', { c: bleu }) + T(400, 515, '12² + 4² + 1.41² + 2.83² = 170', { c: rouge }) + bas('same energy on both sides', 34, 572);
}
{ // Daubechies 4
  const x = suite(0, 15, 15, (n) => n), R = repere(0, 15, 0, 15, { x: 60, y: 100, l: 200, h: 180 }), d1 = etage(x, HAAR)[1].slice(0, 7), d2 = etage(x, D4)[1].slice(0, 7);
  const cad = (y) => rep0(0, 7, -1.1, 1.1, { x: 420, y, l: 320, h: 130 }), g = [0, 1, 2, 3].map((i) => (i % 2 ? -1 : 1) * D4[3 - i]), G = rep0(0, 4, -1, 1, { x: 70, y: 350, l: 190, h: 130 });
  S['19-lisse'] = titre('on a straight slope, which one stays silent?', 36) + R.axes + x.map((n) => Pt(...R.p(n, n), bleu, 7)).join('') + T(160, 325, 'the signal', { c: bleu, s: 32 }) + G.axes + g.map((v, i) => tige(G, i + 0.5, v, violet)).join('') + T(165, 520, 'the 4 weights', { c: violet, s: 32 }) + T(420, 125, 'Haar: −0.71 everywhere', { ...D, c: rouge, s: 30 }) + (() => { const P = cad(130); return P.axes + d1.map((v, i) => tige(P, i + 0.5, v, rouge)).join(''); })() + T(420, 345, '4 weights: 0', { ...D, c: vert, s: 32 }) + (() => { const P = cad(340); return P.axes + d2.map((v, i) => tige(P, i + 0.5, v, vert)).join(''); })() + bas('away from the edges', 32, 572, { c: gris });
}
{ // bords
  const x = suite(0, 15, 15, (n) => n), R = repere(0, 20, 0, 15, { x: 60, y: 100, l: 680, h: 170 }), Q = rep0(0, 20, -6, 1.5, { x: 60, y: 345, l: 680, h: 150 }), d = etage(x, D4)[1];
  S['20-bords'] = titre('at the end, the wavelet sticks out') + R.axes + x.map((n) => Pt(...R.p(n + 0.5, n), bleu, 9)).join('') + [0, 1].map((n) => Pt(...R.p(16.5 + n, n), gris, 9)).join('') + Bx(R.X(14) + 4, 90, R.X(18) - R.X(14) - 8, 188, 'none', violet, 8) + T(R.X(18.3), 185, 'start,', { ...D, s: 28, c: gris }) + T(R.X(18.3), 220, 'again', { ...D, s: 28, c: gris }) + T(R.X(5), 135, 'a plain slope', { c: bleu, s: 32 })
    + Q.axes + d.map((v, i) => tige(Q, 2 * i + 1, v, rouge)).join('') + T(R.X(6), 420, 'details: 0, 0, 0…', { c: rouge, s: 32 }) + T(Q.X(15.7), 475, '−5.66', { ...D, c: rouge, s: 34 }) + bas('a false shock, made by folding the edge', 35, 558);
}
const u = suite(380, 539, 159, (n) => Math.round(n)), vraiChoc = u.map((n) => (n >= 437 ? 6 * Math.exp(-(n - 437) / 8) : 0)), tir = ref.tirage;
{ // peu de grands coefficients
  const R = rep0(380, 540, -2, 7, { x: 50, y: 95, l: 700, h: 160 }), Q = rep0(16, 256, -8, 5, { x: 50, y: 320, l: 700, h: 170 }), k = tir.coefs.slice(16);
  S['21-rares'] = titre('a knock, among the noise') + L(R, tir.mesure, bleu, 4, (i) => 380 + i) + L(R, vraiChoc, vert, 5, (i) => 380 + i, '12 9') + T(730, 130, 'dashed: true knock', { ...E, c: vert, s: 30 }) + T(400, 300, 'its Haar details, large scales first', { s: 32 }) + Q.axes + k.map((v, i) => Lg(Q.X(16 + i), Q.Y(0), Q.X(16 + i), Q.Y(v), Math.abs(v) > tir.theta ? rouge : '#8fb0e0', Math.abs(v) > tir.theta ? 7 : 3)).join('') + T(560, 475, 'red: the few large ones', { c: rouge, s: 32 }) + bas('the noise is spread over all of them, evenly', 33, 560);
}
{ // dur et doux
  const vue = (x, f, c, n, m) => { const R = repere(-5, 5, -5, 5, { x, y: 120, l: 300, h: 300 }); return Lg(x, R.Y(0), x + 300, R.Y(0), gris, 4) + Lg(R.X(0), 120, R.X(0), 420, gris, 4) + Lg(R.X(-5), R.Y(-5), R.X(5), R.Y(5), clair, 4, '9 9') + [[-5, -1.901], [-1.9, 1.9], [1.901, 5]].map(([a, b]) => Ch([R.p(a, f(a, 1.9)), R.p(b, f(b, 1.9))], c, 8)).join('') + T(x + 150, 105, n, { c, s: 38 }) + T(R.X(1.9), R.Y(0) + 38, 'θ', { s: 34 }) + T(x + 150, 465, m, { s: 32 }); };
  S['22-seuil'] = titre('below the threshold θ: zero') + vue(60, dur, bleu, 'hard', '5 stays 5') + vue(440, doux, violet, 'soft', '5 becomes 3.1') + bas('across: detail in.  up: detail out.  θ = 1.9', 34, 545);
}
{ // seuil universel
  const g = (v) => Math.exp((-v * v) / 2), R = rep0(-5, 5, 0, 1.1, { x: 50, y: 110, l: 700, h: 270 }), k = 3.723;
  S['23-universel'] = titre('where to put the threshold?') + `<path d="M${suite(-0.6745, 0.6745, 40, (v) => R.p(v, g(v)).map((n) => n.toFixed(1)).join(' ')).join('L')}L${R.X(0.6745)} ${R.Y(0)}L${R.X(-0.6745)} ${R.Y(0)}Z" fill="${ciel}"/>` + R.axes + C(R, -5, 5, g, bleu) + [-k, k].map((v) => Lg(R.X(v), 210, R.X(v), 395, rouge, 6)).join('') + T(400, 300, 'half', { c: bleu }) + T(400, 420, '± 0.67 σ', { c: bleu, s: 32 }) + T(R.X(-k), 435, '−θ', { c: rouge, s: 38 }) + T(R.X(k), 435, 'θ', { c: rouge, s: 38 }) + T(R.X(1.35), 170, 'details of pure noise', { ...D, c: bleu, s: 30 }) + T(400, 505, '1,024 points: θ = 3.72 σ', { c: rouge, s: 38 }) + bas('the median gives σ, then σ gives θ', 34, 562);
}
{ // duel
  const q = (n) => ref.duel.find((v) => v.son === n), l = [['slow wave', 'lisse'], ['knock + wave', 'choc sur onde'], ['steps', 'paliers'], ['held note', 'tenu']], X = (v) => 270 + v * 600;
  S['24-duel'] = titre('error left, hard threshold: shorter is better', 34) + l.map(([n, c], i) => { const y = 100 + i * 100, w = q(c); return T(255, y + 52, n, { ...E, s: 34 }) + [[w.passe_bas, vert], [w.haar_dur, rouge], [w.d4_dur, violet]].map(([v, k], j) => Bx(270, y + j * 27, X(v) - 270, 22, k, 'none', 3)).join(''); }).join('') + Lg(270, 90, 270, 490, gris, 4) + Lg(X(0.5), 90, X(0.5), 490, gris, 4, '9 9') + T(X(0.5) + 14, 150, 'before: 0.5', { ...D, s: 30, c: gris }) + T(160, 550, 'low-pass', { c: vert }) + T(400, 550, 'Haar', { c: rouge }) + T(640, 550, '4 weights', { c: violet });
}
{ // choisir
  const w = (n) => ref.choisir.find((v) => v.ms === n), a = w(64), b = w(0), rang = (y, t, p, q) => T(60, y + 12, t, { ...D, s: 32 }) + signe(490, y, p) + signe(680, y, q);
  S['25-choisir'] = titre('which tool for which sound?') + T(490, 120, 'window', { c: bleu }) + T(490, 158, '64 ms', { c: bleu, s: 30 }) + T(680, 120, 'wavelet', { c: violet }) + T(680, 158, 'Morlet', { c: violet, s: 30 }) + Lg(50, 185, 750, 185, clair, 4) + rang(235, '440 and 494 Hz, held', a.accord < 0.7, b.accord < 0.7) + rang(320, '50 and 100 Hz, held', a.graves < 0.7, b.graves < 0.7) + rang(405, 'knocks 10 ms apart', a.chocs < 0.7, b.chocs < 0.7) + bas('tick: the two are seen apart', 34, 520);
}
{ // réponse
  const z = { x: 60, y: 95, l: 680, h: 220 }, R = spectro(x1, 64, [337, 537], [380, 560], z);
  S['26-reponse'] = titre('when did the note change?') + zone(z) + R.dessin + Lg(R.X(t0), 95, R.X(t0), 315, rouge, 6) + T(400, 372, 'at 437 ms, ± 1.5 ms (95%)', { c: rouge, s: 42 }) + T(400, 432, 'if: one change, clean, two steady notes', { s: 33 }) + T(400, 490, 'without this: only “inside a 64 ms window”', { s: 33, c: bleu }) + bas('if the note slides, there is no instant', 33, 556, { c: gris });
}
export default S;
