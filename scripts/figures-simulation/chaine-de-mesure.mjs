// Schémas de la leçon « La chaîne de mesure ». Courbes calculées, avec les calculs du simulateur de la leçon.
// Couleurs constantes : la vraie température en bleu, la tension en violet, les lectures en encre, l’erreur en rouge, le résultat voulu en vert.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, halo, doubleFleche } from './outils.mjs';
import { afficher, mesurer, normales, pas, sonde, vraie } from '../../src/lib/simulateurs/lecons/chaine-de-mesure.ts';

const A = {};
const PI = Math.PI;
const titre = (t, s = 40) => T(400, 58, t, { s });
const g = (x, y, t, c = encre, s = 34) => T(x, y, t, { c, s, a: 'start' });
const vFleche = (x, y1, y2, c) => { const m = (y1 + y2) / 2; return Fl(x, m, x, y1, c, 5) + Fl(x, m, x, y2, c, 5); };
const q = pas(10);
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;

{
  const l = [['air', '20.30 °C', bleu, ciel], ['sensor', '0.703 V', violet, lilas], ['converter', '218', encre, '#f1f5fb'], ['screen', '20.3 °C', vert, menthe]];
  A['01-chaine'] = titre('from the air to the screen') + l.map(([n, v, c, f], i) => { const y = 95 + 112 * i; return Bx(90, y, 270, 78, f, c) + T(225, y + 51, n, { c, s: 38 }) + g(520, y + 52, v, c, 42) + (i < 3 ? Fl(225, y + 80, 225, y + 110, encre, 6) : '') + Lg(375, y + 39, 495, y + 39, clair, 4, '4 12'); }).join('') + T(400, 580, 'one path, four different things', { s: 34, c: gris });
}
{
  const R = repere(-50, 150, 0, 2.1, { x: 110, y: 110, l: 620, h: 360 });
  A['02-capteur'] = titre('a temperature becomes a voltage') + R.axes + Lg(R.X(-40), R.Y(0.1), R.X(100), R.Y(1.5), violet, 9) + Lg(R.X(0), R.Y(0), R.X(0), R.Y(0.5), gris, 4, '9 9') + Lg(R.X(20.3), R.Y(0), R.X(20.3), R.Y(0.703), bleu, 5, '9 9') + Pt(...R.p(0, 0.5), violet, 12) + Pt(...R.p(20.3, 0.703), bleu, 14) + T(R.X(0) - 18, R.Y(0.5) - 14, '0.5 V', { c: violet, s: 34, a: 'end' }) + g(R.X(20.3) + 26, R.Y(0.703) + 24, '20.30 °C: 0.703 V', bleu) + T(R.X(0), 512, '0', { s: 32 }) + T(R.X(100), 512, '100 °C', { s: 32 }) + T(95, R.Y(1.5) + 10, '1.5 V', { s: 30, a: 'end' }) + Lg(R.X(-50), R.Y(1.5), R.X(100), R.Y(1.5), clair, 4) + g(R.X(52), R.Y(1.25) + 60, '10 mV per °C', violet, 36).replace(`x="${r(R.X(52))}"`, `x="${r(R.X(76))}"`) + T(420, 570, 'temperature of the sensor', { c: gris, s: 34 });
}
{
  const res = (y, c, f, t) => Bx(150, y, 80, 130, f, c, 8) + t.map((s, i) => g(255, y + 55 + 46 * i, s, c, 34)).join('');
  A['03-diviseur'] = titre('two resistors share 3.3 V') + Lg(190, 110, 190, 480, encre, 6) + Lg(130, 110, 250, 110, encre, 8) + g(265, 122, '3.3 V') + res(145, encre, '#f1f5fb', ['1000 Ω', 'fixed']) + res(325, violet, lilas, ['platinum', '1078 Ω at 20 °C']) + Pt(190, 300, violet, 13) + Lg(190, 300, 540, 300, violet, 6) + Lg(130, 480, 250, 480, encre, 8) + g(265, 492, '0 V') + vFleche(590, 300, 480, violet) + Lg(540, 300, 630, 300, violet, 4) + Lg(540, 480, 630, 480, gris, 4, '8 9') + g(620, 402, '1.712 V', violet, 38) + T(400, 570, 'warmer: 3 mV more per °C', { s: 36 });
}
{
  A['04-influence'] = titre('the sensor only feels itself') + Bx(60, 110, 110, 370, '#e6e9ee', gris, 4) + T(115, 305, 'wall', { s: 34, c: gris }) + T(115, 350, '16.0 °C', { s: 28 }) + Bx(172, 250, 110, 90, lilas, violet, 8) + T(255, 385, 'sensor', { c: violet, s: 34 }) + T(520, 200, 'air: 20.3 °C', { c: bleu, s: 44 }) + Fl(430, 295, 300, 295, bleu, 9) + g(455, 307, '80%, from the air', bleu, 32) + Fl(130, 215, 215, 248, rouge, 9) + g(230, 225, '20%', rouge) + T(400, 460, 'reads 19.4 °C', { c: rouge, s: 44, a: 'start' }).replace('x="400"', 'x="330"') + T(400, 565, '0.8 × 20.3 + 0.2 × 16.0 = 19.4 °C', { s: 38 });
}
{
  const X = (t) => 90 + ((t - 19.95) / 0.75) * 620, ts = [20.1, 20.2, 20.3, 20.4, 20.5];
  const c0 = 217.5 * q - 50, c1 = 218.5 * q - 50;
  A['05-nombre'] = titre('four temperatures, one number') + Bx(X(c0), 215, X(c1) - X(c0), 150, menthe, vert, 4) + Bx(X(c1), 215, 730 - X(c1), 150, peche, rouge, 4) + Lg(70, 215, 730, 215, encre, 5) + ts.map((t) => Pt(X(t), 215, bleu, 14)).join('') + lot(ts.map((t) => [X(t), 178, t.toFixed(1)]), { c: bleu, s: 34 }) + T(400, 125, 'temperature of the sensor (°C)', { c: bleu, s: 34 }) + T((X(c0) + X(c1)) / 2, 305, 'code 218', { c: vert, s: 40 }) + T((X(c1) + 730) / 2, 305, 'code 219', { c: rouge, s: 40 }) + Fl((X(c0) + X(c1)) / 2, 375, (X(c0) + X(c1)) / 2, 430, vert, 7) + Fl((X(c1) + 730) / 2, 375, (X(c1) + 730) / 2, 430, rouge, 7) + T((X(c0) + X(c1)) / 2, 485, '20.3 °C', { c: vert, s: 48 }) + T((X(c1) + 730) / 2, 485, '20.6 °C', { c: rouge, s: 48 }) + T(400, 565, 'what the screen shows', { s: 34, c: gris });
}
{
  const R = repere(15, 26, 0, 120, { x: 90, y: 110, l: 500, h: 350 });
  A['06-sensibilite'] = titre('1 °C more: how many millivolts?') + R.axes + Ch([R.p(15, 0), R.p(26, 110)], violet, 9) + Ch([R.p(15, 0), R.p(26, 32.7)], encre, 7, '16 12') + [15, 20, 25].map((v) => T(R.X(v), 505, `${v}`, { s: 32 })).join('') + g(605, R.Y(110) + 14, '10 mV/°C', violet, 36) + g(605, R.Y(32.7) + 4, '3 mV/°C', encre, 36) + g(605, R.Y(110) + 58, 'chip', violet, 32) + g(605, R.Y(32.7) + 48, 'platinum', encre, 32) + g(105, 135, 'extra voltage since 15 °C', gris, 32) + T(340, 565, 'temperature (°C)', { c: gris, s: 34 });
}
{
  const R = repere(0, 100, 0, 90, { x: 100, y: 110, l: 640, h: 360 }), v = (t) => 25 + 50 * Math.sin((PI * t) / 100);
  A['07-etendue'] = titre('amplified 3 times: flat above 60 °C') + R.axes + Lg(R.X(0), R.Y(60), R.X(100), R.Y(60), rouge, 4, '6 12') + Ch(suite(0, 100, 200, (t) => R.p(t, v(t))), bleu, 6, '14 12') + Ch(suite(0, 100, 400, (t) => R.p(t, Math.min(59.9, v(t)))), encre, 9) + T(420, R.Y(75) - 14, 'true temperature: 75 °C', { c: bleu, s: 34 }) + T(420, R.Y(60) + 52, 'displayed: 59.9 °C', { s: 36 }) + T(85, R.Y(60) + 12, '60', { c: rouge, s: 32, a: 'end' }) + T(85, R.Y(25) + 12, '25', { s: 32, a: 'end' }) + T(85, R.Y(0) + 4, '0', { s: 32, a: 'end' }) + T(420, 530, 'time', { c: gris, s: 34 }) + T(400, 580, 'a flat top at the limit: saturation', { c: rouge, s: 36 });
}
{
  const R = repere(20, 21.4, 19.8, 21.6, { x: 130, y: 100, l: 600, h: 380 });
  const p = []; let c = null; for (const t of suite(20, 21.4, 1400, (v) => v)) { const y = afficher(t, 10); if (c !== null && y !== c) p.push(R.p(t, c)); p.push(R.p(t, y)); c = y; }
  const [a, b] = [218.5 * q - 50, 219.5 * q - 50];
  A['08-resolution'] = titre('the display climbs a staircase') + R.axes + Ch([R.p(20, 20), R.p(21.4, 21.4)], bleu, 5, '14 12') + Ch(p, encre, 9) + Lg(R.X(a), R.Y(219 * q - 50), R.X(a), 440, rouge, 4, '8 9') + Lg(R.X(b), R.Y(219 * q - 50), R.X(b), 440, rouge, 4, '8 9') + doubleFleche(R.X(a), R.X(b), 440, rouge) + g(R.X(b) + 14, 452, '0.32 °C', rouge, 38) + [20, 20.5, 21].map((v) => T(R.X(v), 518, v.toFixed(1), { s: 32 })).join('') + lot([20, 20.5, 21].map((v) => [115, R.Y(v) + 11, v.toFixed(1)]), { a: 'end' }) + g(150, 135, 'displayed (°C)', encre) + T(430, 570, 'temperature of the sensor (°C)', { c: bleu, s: 34 });
}
{
  const X = (v) => 400 + (v - 20.3125) * 150;
  A['09-exactitude'] = titre('many decimals prove nothing') + Bx(210, 95, 380, 95, '#f1f5fb', encre) + T(400, 162, '20.3125 °C', { s: 56 }) + Bx(X(18.3125), 290, 600, 60, peche, rouge, 4) + suite(18.3125, 22.3125, 64, (v) => Lg(X(v), 292, X(v), 348, '#e3a98e', 2)).join('') + Lg(X(20.3125), 270, X(20.3125), 370, encre, 7) + T(400, 250, 'one step: 0.0625 °C', { s: 36 }) + doubleFleche(X(18.3125), X(22.3125), 400, rouge) + T(400, 455, 'the true value: up to 2 °C away', { c: rouge, s: 40 }) + T(X(18.3125), 505, '18.3', { s: 34 }) + T(X(22.3125), 505, '22.3', { s: 34 }) + T(400, 575, 'fine steps, wide doubt', { s: 38 });
}
{
  const G = repere(0, 12, 19.9, 20.4, { x: 60, y: 130, l: 310, h: 290 }), D = repere(0, 100, 0, 100, { x: 450, y: 130, l: 300, h: 290 });
  const bruit = normales(25, 2026);
  const m = suite(0, 100, 50, (x) => D.p(x, x + 9 * Math.sin((PI * x) / 100))), d = suite(100, 0, 50, (x) => D.p(x, x - 9 * Math.sin((PI * x) / 100)));
  // La boucle est agrandie : ±0,2 °C sur 100 °C ne se verrait pas.
  A['10-derive'] = titre('two slow faults, two shapes') + lot([[215, 112, 'drift'], [600, 112, 'hysteresis']], { c: rouge, s: 38 }) + G.axes + Lg(G.X(0), G.Y(20), G.X(12), G.Y(20), bleu, 5, '12 10') + bruit.map((b, i) => Pt(...G.p(i / 2, 20 + 0.025 * (i / 2) + 0.012 * b), encre, 6)).join('') + g(80, 390, 'true: constant', bleu, 30) + D.axes + Ch(d, encre, 8) + Ch(m, encre, 8, '14 11') + Fl(D.X(40), D.Y(40 - 9 * Math.sin(0.4 * PI)), D.X(47), D.Y(47 - 9 * Math.sin(0.47 * PI)), encre, 6) + lot([[D.X(25), D.Y(70), 'cooling'], [D.X(77), D.Y(32), 'warming']], { s: 30 }) + lot([[215, 470, '12 months'], [600, 470, 'true temperature']], { c: gris }) + lot([[215, 530, 'it slides'], [600, 530, 'two paths (enlarged)']], { s: 34 }) + T(400, 583, 'averaging removes neither', { c: rouge, s: 34 });
}
{
  const l = [['range', '−40 to 150 °C', 'where it works', bleu], ['sensitivity', '10 mV/°C', 'volts per degree', violet], ['accuracy', '±1 °C, 0 to 70 °C', 'worst error', rouge], ['response', '63% in 1.3 s, liquid', 'time to reach 63%', vert]];
  A['11-fiche'] = titre('four lines of a real data sheet') + l.map(([n, v, , c], i) => { const y = 95 + 113 * i; return Bx(40, y, 720, 96, i % 2 ? '#fff' : '#f1f5fb', c, 12) + g(65, y + 61, n, c, 38) + g(320, y + 61, v, encre, 40); }).join('') + T(400, 582, 'resolution? it belongs to the converter', { s: 34 });
}
{
  const n = normales(60, 2026), R = repere(0, 60, 19.95, 20.65, { x: 100, y: 110, l: 500, h: 360 });
  const s = Math.sqrt(n.reduce((a, b) => a + (b - n.reduce((x, y) => x + y, 0) / 60) ** 2, 0) / 59);
  if (s < 0.85 || s > 1.15) throw new Error(`écart type du tirage : ${s}`);
  A['12-bruit'] = titre('the temperature is still, the readings are not', 34) + R.axes + Bx(100, R.Y(20.4), 500, R.Y(20.2) - R.Y(20.4), ciel, 'none', 0) + Lg(100, R.Y(20.3), 600, R.Y(20.3), bleu, 6, '14 12') + n.map((b, i) => Pt(...R.p(i + 0.5, 20.3 + 0.1 * b), encre, 7)).join('') + Lg(630, R.Y(20.3), 630, R.Y(20.4), violet, 6) + Lg(618, R.Y(20.3), 642, R.Y(20.3), violet, 6) + Lg(618, R.Y(20.4), 642, R.Y(20.4), violet, 6) + g(652, R.Y(20.35) + 12, 'σ = 0.1', violet, 32) + [20.1, 20.3, 20.5].map((v) => T(88, R.Y(v) + 11, v.toFixed(1), { s: 32, a: 'end' })).join('') + T(350, 520, '60 readings', { c: gris, s: 34 }) + T(400, 575, 'about 2 out of 3 fall in the band', { s: 36 });
}
{
  const boule = (x, y, c) => Pt(x, y, c, 11);
  const l = (y, n, t, c, f, d) => Bx(40, y, 720, 140, f, c, 14) + d + g(290, y + 60, n, c, 38) + g(290, y + 108, t, encre, 32);
  A['13-origines'] = titre('three places where noise is born') + l(90, 'thermal', 'charges jostle in a resistor', rouge, peche, [[80, 30], [130, 80], [180, 40], [225, 95], [100, 110]].map(([x, y]) => boule(x, 90 + y, rouge) + Lg(x - 18, 90 + y - 12, x - 30, 90 + y - 20, rouge, 4) + Lg(x + 16, 90 + y + 12, x + 28, 90 + y + 20, rouge, 4)).join('')) + l(245, 'shot', 'light, current: tiny grains', violet, lilas, [70, 92, 135, 190, 205, 255].map((x) => Lg(x, 285, x, 345, violet, 7)).join('')) + l(400, 'pickup', 'a nearby wire, at 50 Hz', bleu, ciel, Ch(suite(0, 1, 90, (u) => [65 + 195 * u, 470 - 38 * Math.sin(6 * PI * u)]), bleu, 7)) + T(400, 583, 'two are random, one is a regular wave', { s: 34 });
}
{
  const S = (f) => 1 + 3 / f, R = repereLog(0.1, 1000, 0.1, 1000, { z: { x: 100, y: 100, l: 640, h: 370 } });
  A['14-spectre'] = titre('each noise has its own shape') + R.grille + R.axes + Ch(suite(-1, 3, 300, (u) => R.p(10 ** u, S(10 ** u))), encre, 8) + Lg(R.X(50), R.Y(S(50)), R.X(50), R.Y(400), bleu, 10) + halo(g(R.X(0.13), R.Y(60), '1/f: climbs', rouge) + T(R.X(9), R.Y(0.35), 'white: flat', { c: encre, s: 36 }) + g(R.X(65), R.Y(200), '50 Hz: line', bleu) + g(112, 128, 'noise power per hertz', gris, 30)) + [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']].map(([v, t]) => T(R.X(v), 512, t, { s: 32 })).join('') + T(420, 565, 'frequency (Hz)', { c: gris, s: 34 });
}
{
  const b = (x, h, c, f, v) => Bx(x, 440 - h, 110, h, f, c, 6) + T(x + 55, 425 - h, v, { c, s: 32 });
  A['15-rapport'] = titre('one situation, two ratios') + lot([[215, 115, 'typical size'], [600, 115, 'power']], { s: 38 }) + lot([[145, 480, 'signal'], [285, 480, 'noise']]) + lot([[515, 480, 'signal'], [685, 480, 'noise']]) + b(90, 141, bleu, ciel, '0.071 °C') + b(230, 200, rouge, peche, '0.100 °C') + b(460, 100, bleu, ciel, '0.005 °C²') + b(630, 200, rouge, peche, '0.010 °C²') + Lg(410, 100, 410, 540, clair, 5) + lot([[215, 535, 'ratio 0.71'], [600, 535, 'ratio 0.5']], { s: 38 }) + T(400, 588, 'both: −3 dB', { c: vert, s: 38 });
}
{
  const R = repereLog(1, 1000, 0.01, 1, { z: { x: 120, y: 100, l: 620, h: 370 } });
  const [b, s] = [0.1, 0.3];
  A['16-moyenner'] = titre('averaging has a floor') + R.grille + R.axes + Ch([R.p(1, s), R.p(900, s / 30)], gris, 6, '14 12') + Lg(R.X(1), R.Y(b), R.X(1000), R.Y(b), rouge, 6, '6 11') + Ch(suite(0, 3, 200, (u) => R.p(10 ** u, Math.sqrt(b * b + (s * s) / 10 ** u))), encre, 9) + halo(T(R.X(120), R.Y(0.15), 'error of the mean', { s: 36 }) + T(R.X(9), R.Y(0.035) + 30, 'noise alone: σ/√n', { c: gris, s: 32, a: 'middle' }) + T(R.X(250), R.Y(0.066) + 12, 'offset: 0.1 °C', { c: rouge, s: 34 })) + lot([[1, '1'], [10, '10'], [100, '100'], [1000, '1000']].map(([v, t]) => [R.X(v) - (v === 1000 ? 14 : 0), 512, t])) + lot([[0.01, '0.01'], [0.1, '0.1'], [1, '1 °C']].map(([v, t]) => [108, R.Y(v) + 11, t]), { s: 30, a: 'end' }) + T(430, 568, 'number of independent readings', { c: gris, s: 34 });
}
{
  const c = [[8, '1.29 °C'], [10, '0.32 °C'], [12, '0.08 °C']], X = (v) => 60 + (v / 4) * 440;
  A['17-quantifier'] = titre('each extra bit halves the step') + c.map(([n, t], i) => { const y = 150 + 125 * i, p = pas(n), k = Math.round(4 / p); return T(60, y - 18, `${n} bits: ${2 ** n} codes`, { s: 34, a: 'start' }) + Lg(60, y + 25, 500, y + 25, encre, 5) + suite(0, Math.floor(4 / p), Math.floor(4 / p), (j) => Lg(X(j * p), y + 5, X(j * p), y + 45, k > 20 ? violet : encre, k > 20 ? 3 : 6)).join('') + g(540, y + 38, `q = ${t}`, violet, 38); }).join('') + T(280, 500, '4 °C', { c: bleu, s: 36 }) + Lg(60, 455, 60, 475, bleu, 5) + Lg(500, 455, 500, 475, bleu, 5) + doubleFleche(60, 500, 465, bleu) + T(400, 570, 'range: 3.3 V, or 330 °C at 10 mV/°C', { s: 36 });
}
{
  const R = repere(0, 120, 20.05, 20.55, { x: 110, y: 110, l: 630, h: 340 }), m = mesurer(10, 0, 1);
  A['18-detail'] = titre('10 bits, no noise') + R.axes + Ch(suite(0, 120, 240, (t) => R.p(t, vraie(t))), bleu, 7) + m.points.filter((_, i) => i % 3 === 0).map((p) => Pt(...R.p(p.x, p.y), encre, 7)).join('') + T(R.X(45), R.Y(20.45), 'true: ±0.1 °C', { c: bleu, s: 36 }) + T(R.X(60), R.Y(20.13), 'displayed: 20.25 °C', { s: 36 }) + [20.1, 20.3, 20.5].map((v) => T(96, R.Y(v) + 11, v.toFixed(1), { s: 32, a: 'end' })).join('') + T(R.X(60), 495, '60', { s: 32 }) + T(R.X(119), 495, '120 s', { s: 32 }) + T(400, 570, 'add noise, average 100 readings: then?', { c: rouge, s: 38 });
}
{
  const X = (v) => 400 + 420 * v;
  A['19-racine'] = titre('where the rounding error falls') + Bx(X(-0.5), 160, 420, 120, ciel, bleu, 2) + T(400, 233, 'signal crossing many steps', { c: bleu, s: 32 }) + Lg(120, 280, 680, 280, encre, 5) + Lg(120, 440, 680, 440, encre, 5) + Lg(X(-0.3), 440, X(-0.3), 335, rouge, 12) + g(X(-0.3) + 24, 385, 'constant signal: one value', rouge, 32) + [-0.5, 0, 0.5].map((v) => T(X(v), 482, ['−q/2', '0', 'q/2'][v * 2 + 1], { s: 34 }) + Lg(X(v), 272, X(v), 288, encre, 5) + Lg(X(v), 432, X(v), 448, encre, 5)).join('') + doubleFleche(X(-0.2887), X(0.2887), 135, violet) + T(400, 118, 'q/√12 on each side', { c: violet, s: 32 }) + T(400, 560, 'spread: 0.29 q above, 0 below', { s: 38 });
}
{
  // Erreur de la moyenne d’un très grand nombre de lectures, au pire sur la position dans le pas.
  const Phi = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp((-x * x) / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  const biais = (f, s) => { let m = 0; for (let k = -8; k <= 9; k++) m += k * (Phi((k + 0.5 - f) / s) - Phi((k - 0.5 - f) / s)); return m - f; };
  const pire = (s) => Math.max(...suite(0, 0.499, 100, (f) => Math.abs(biais(f, s))));
  const R = repere(0, 1, 0, 0.5, { x: 120, y: 110, l: 610, h: 350 });
  A['20-utile'] = titre('error left by a very long average') + R.axes + Ch(suite(0.012, 1, 120, (s) => R.p(s, pire(s))), encre, 9) + lot([0, 0.25, 0.5].map((v) => [106, R.Y(v) + 11, v ? `${v} q` : '0']), { a: 'end' }) + [0.33, 0.5, 1].map((v) => T(R.X(v) - (v === 1 ? 10 : 0), 502, `${v === 0.33 ? 'q/3' : v === 0.5 ? 'q/2' : 'q'}`, { s: 34 })).join('') + Lg(R.X(1 / 3), R.Y(0), R.X(1 / 3), R.Y(0.2), vert, 5, '9 9') + Lg(R.X(0.5), R.Y(0), R.X(0.5), R.Y(0.2), vert, 5, '9 9') + T(R.X(0.42), R.Y(0.3), 'good dose', { c: vert, s: 36 }) + T(R.X(0.52), R.Y(0.235), 'for 100 to 10,000 readings', { c: vert, s: 30 }) + T(R.X(0.77), R.Y(0.06), 'more readings needed', { c: gris, s: 28 }) + T(420, 565, 'noise before the converter, σ', { c: gris, s: 34 });
}
{
  const bits = [8, 10, 12, 14, 16], tot = bits.map((b) => Math.hypot(0.1, pas(b) / Math.sqrt(12)));
  A['21-choisir'] = titre('more bits than the noise deserves') + bits.map((_, i) => { const x = 95 + 130 * i, h = tot[i] * 800; return Bx(x, 460 - h, 90, h, i < 2 ? peche : i === 2 ? menthe : '#f1f5fb', i < 2 ? rouge : i === 2 ? vert : gris, 6); }).join('') + [0, 1].map((i) => T(140 + 130 * i, 445 - tot[i] * 800, tot[i].toFixed(3), { s: 32 })).join('') + lot([2, 3, 4].map((i) => [140 + 130 * i, 445 - tot[2] * 800, tot[i].toFixed(3)])) + lot(bits.map((b, i) => [140 + 130 * i, 500, `${b}`]), { s: 36 }) + Lg(75, 380, 740, 380, violet, 5, '12 10') + g(395, 260, 'noise alone: 0.1 °C', violet, 34) + g(395, 160, 'total scatter (°C),', encre, 34) + g(395, 202, 'many steps crossed', encre, 30) + T(400, 560, 'number of bits of the converter', { c: gris, s: 34 });
}
{
  const R = repere(0, 50, 20, 31, { x: 100, y: 110, l: 640, h: 350 }), y = (t) => 30 - 10 * Math.exp(-t / 10);
  A['22-reponse'] = titre('the water jumps, the probe follows') + R.axes + Ch([R.p(0, 20), R.p(0, 30), R.p(50, 30)], bleu, 6, '14 12') + Ch(suite(0, 50, 200, (t) => R.p(t, y(t))), encre, 9) + [[10, '63%', 26.32], [30, '95%', 29.5]].map(([t, l, v]) => Lg(R.X(t), R.Y(20), R.X(t), R.Y(v), violet, 4, '9 9') + Pt(...R.p(t, v), violet, 14) + T(R.X(t) + 22, R.Y(v) + 42, l, { c: violet, s: 38, a: 'start' })).join('') + [[10, 'τ = 10 s'], [30, '3τ = 30 s']].map(([t, l]) => T(R.X(t), 502, l, { c: violet, s: 34 })).join('') + T(88, R.Y(20) + 5, '20', { s: 32, a: 'end' }) + T(88, R.Y(30) + 11, '30', { s: 32, a: 'end' }) + T(420, 565, 'time after the dip', { c: gris, s: 34 });
}
{
  const R = repere(0, 34, 20, 22.4, { x: 100, y: 110, l: 640, h: 350 });
  A['23-retard'] = titre('water warming by 0.10 °C per second') + R.axes + Ch([R.p(0, 20), R.p(20, 22)], bleu, 7, '14 12') + Ch(suite(0, 20, 100, (t) => R.p(t, sonde(t, 10, 0.1))), encre, 9) + vFleche(R.X(20) + 14, R.Y(22), R.Y(sonde(20, 10, 0.1)), rouge) + g(R.X(20) + 36, R.Y(21.6) + 12, '0.86 °C', rouge, 40) + T(R.X(11), R.Y(21.75), 'water', { c: bleu, s: 36 }) + T(R.X(17.5), R.Y(20.28), 'probe', { s: 36 }) + T(R.X(20), 502, '20 s', { s: 34 }) + T(88, R.Y(20) + 5, '20', { s: 32, a: 'end' }) + T(88, R.Y(22) + 11, '22', { s: 32, a: 'end' }) + T(400, 570, 'and after 100 s?', { c: rouge, s: 42 });
}
{
  A['24-pente'] = titre('choose the probe from the need') + boite(50, 120, 330, 90, 'error allowed', rouge, peche, 36) + T(580, 178, '0.1 °C', { c: rouge, s: 44 }) + boite(50, 250, 330, 90, 'speed of change', bleu, ciel, 36) + T(580, 308, '0.02 °C/s', { c: bleu, s: 44 }) + Lg(440, 235, 720, 235, encre, 6) + Fl(580, 350, 580, 405, encre, 8) + Bx(420, 415, 320, 95, menthe, vert) + T(580, 478, 'τ ≤ 5 s', { c: vert, s: 50 }) + T(215, 475, 'divide', { s: 40 }) + T(400, 575, 'a design rule, for a steady rise', { c: gris, s: 34 });
}
{
  const gain = (f) => 1 / Math.sqrt(1 + (2 * PI * 10 * f) ** 2), R = repereLog(0.001, 1, 0, 1.1, { ly: false, z: { x: 110, y: 100, l: 630, h: 370 } }), fc = 1 / (20 * PI);
  A['25-bande'] = titre('a slow probe shrinks fast changes') + R.grille + R.axes + Ch(suite(-3, 0, 200, (u) => R.p(10 ** u, gain(10 ** u))), encre, 9) + Lg(R.X(fc), R.Y(0), R.X(fc), R.Y(gain(fc)), rouge, 5, '10 10') + Pt(...R.p(fc, gain(fc)), rouge, 13) + halo(g(R.X(fc) + 24, R.Y(0.71) - 4, '71% at 0.016 Hz', rouge, 36) + g(R.X(0.0012), R.Y(0.45), 'slow: kept', vert, 36) + g(R.X(0.13), R.Y(0.3), 'fast: lost', gris, 36)) + lot([[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1']].map(([v, t]) => [R.X(v), 512, t])) + lot([[0, '0'], [0.5, '50%'], [1, '100%']].map(([v, t]) => [98, R.Y(v) + 11, t]), { s: 30, a: 'end' }) + T(425, 568, 'frequency (Hz), probe with τ = 10 s', { c: gris, s: 34 });
}
{
  const n = normales(2000, 2026);
  // Même bruit blanc, passé dans deux chaînes du premier ordre, cent fois plus rapide pour la seconde ; pas de temps bien plus court que les deux constantes.
  const passe = (tau) => { let y = 0; const k = 1 - Math.exp(-1 / tau); return n.map((b) => (y += k * (b - y))); };
  const l = (y, tau, c, t) => { const s = passe(tau); return Lg(60, y, 740, y, clair, 4) + Ch(s.map((v, i) => [60 + 0.34 * i, y - 48 * v]).filter((_, i) => i % 5 === 0), c, 4) + g(60, y - 80, t, c, 34); };
  A['26-rapide'] = titre('same noise, two chains') + l(220, 300, vert, 'slow: little noise, but it lags') + l(430, 3, rouge, '100 times faster: 10 times more noise') + T(400, 565, 'pass the signal, and no more', { s: 40 });
}
{
  const l = [['sensor', 1, rouge], ['noise, 2σ', 0.2, encre], ['converter, q/2', 0.161, encre], ['lag', 0.025, encre]];
  A['27-maillon'] = titre('which link limits the measurement?') + l.map(([, v, c], i) => { const y = 105 + 95 * i; return Bx(350, y, Math.max(8, 290 * v), 62, c === rouge ? peche : '#e8edf5', c, 4); }).join('') + lot(l.map(([n], i) => [330, 150 + 95 * i, n]), { s: 36, a: 'end' }) + lot(l.map(([, v], i) => [350 + 290 * Math.max(v, 0.03) + 18, 149 + 95 * i, v === 0.025 || v === 0.161 ? `${v}` : v.toFixed(2)]), { s: 38, a: 'start' }) + T(400, 520, 'how far each can push, in °C', { c: gris, s: 34 }) + T(400, 580, 'more bits would not help much', { c: rouge, s: 38 });
}
export default A;
