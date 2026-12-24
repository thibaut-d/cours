import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche, cercle, r } from './outils.mjs';

// Couleurs : objet vrai en vert, mesures et projections en bleu, erreurs en rouge, fréquences en violet. Images : noir 0, gris moyen chair, blanc noyau.
const py = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/tomographie.json', import.meta.url), 'utf8'));
const S = {};
const D = { a: 'start' }, E = { a: 'end' };
const titre = (t, s = 38) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 572, o = {}) => T(400, y, t, { s, ...o });
/** Plusieurs textes du même style, en un seul élément : [x, y, texte]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t]) => `<tspan x="${r(x)}" y="${r(y)}">${t}</tspan>`).join('')}</text>`;
const fruit = [[0, 0, 4, 0.2], [-0.6, 0.5, 1.2, 0.2], [2.2, -1.2, 0.6, -0.2]];
const ombre = (s, phi) => fruit.reduce((t, [a, b, R, v]) => t + 2 * v * Math.sqrt(Math.max(R * R - (s - a * Math.cos(phi) - b * Math.sin(phi)) ** 2, 0)), 0);
const deg = Math.PI / 180;

/** Image carrée de m × m niveaux entre 0 et `haut` ; les cases voisines égales forment un seul rectangle. */
function photo(x0, y0, l, v, { haut = 200, h = l, bord = encre } = {}) {
  const par = new Map(), m = v[0].length, k = l / m, q = h / v.length;
  v.forEach((ligne, i) => {
    const g = ligne.map((w) => Math.round((Math.min(haut, Math.max(0, w)) / haut) * 60));
    for (let j = 0; j < m;) {
      let f = j;
      while (f < m && g[f] === g[j]) f++;
      par.set(g[j], `${par.get(g[j]) ?? ''}M${r(x0 + j * k)} ${r(y0 + i * q)}h${r((f - j) * k + 0.3)}v${r(q + 0.3)}h${-r((f - j) * k + 0.3)}z`);
      j = f;
    }
  });
  return `<g shape-rendering="crispEdges">${[...par].map(([c, d]) => { const g = Math.round((c / 60) * 255); return `<path d="${d}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</g>` + Bx(x0 - 2, y0 - 2, l + 4, h + 4, 'none', bord, 2);
}
const vue = (nom) => Array.from({ length: 48 }, (_, i) => py.vues[nom].slice(48 * i, 48 * i + 48));

{ // situation
  S['01-situation'] = titre('what is inside, without opening?') + [-3, -2, -1, 0, 1, 2, 3].map((k) => Fl(150, 290 + k * 42, 566, 290 + k * 42, bleu, 4)).join('')
    + `<circle cx="350" cy="290" r="150" fill="${menthe}" stroke="${vert}" stroke-width="6"/>` + T(350, 326, '?', { s: 100, c: vert }) + Bx(40, 150, 96, 280, ciel, bleu) + T(88, 300, 'X-rays', { s: 28, c: bleu })
    + suite(0, 11, 11, (i) => Bx(580, 134 + i * 26, 34, 24, ciel, bleu, 3)).join('') + T(632, 282, 'detector', { ...D, s: 34, c: bleu }) + T(632, 324, '48 cells', { ...D, s: 32, c: bleu })
    + T(350, 490, 'a closed fruit, 8 cm wide', { s: 34, c: vert }) + bas('then turn, and measure again', 36, 556);
}
{ // atténuation
  const R = repere(0, 8, 0, 10000, { x: 150, y: 110, l: 580, h: 360 }), f = (l) => 10000 * Math.exp(-0.2 * l);
  S['02-attenuation'] = titre('each centimetre stops the same share') + R.axes + Ch(suite(0, 8, 80, (l) => R.p(l, f(l))), bleu, 7) + [0, 2, 4, 6, 8].map((l) => Pt(...R.p(l, f(l)))).join('')
    + T(R.X(0) + 22, R.Y(10000) + 6, '10,000 photons sent', { ...D, s: 32, c: bleu }) + T(R.X(4) + 16, R.Y(f(4)) - 18, '4,493', { ...D, s: 32, c: bleu }) + T(R.X(8), R.Y(f(8)) + 48, '2,019 left', { ...E, s: 32, c: bleu })
    + [0, 4, 8].map((l) => T(R.X(l), 510, l, { s: 30, c: gris })).join('') + bas('cm of flesh, attenuation 0.2 per cm', 34, 562);
}
{ // logarithme : multiplier, additionner
  const X = [80, 320, 480, 720], n = ['flesh, 3 cm', 'stone, 2 cm', 'flesh, 3 cm'], p = ['× 0.549', '× 0.449', '× 0.549'], q = ['0.6', '+ 0.8', '+ 0.6'];
  S['03-somme'] = titre('shares multiply, logarithms add') + [0, 1, 2].map((i) => Bx(X[i], 110, X[i + 1] - X[i], 130, i === 1 ? vert : menthe, vert, 2) ).join('') + morceaux(n.map((t, i) => [(X[i] + X[i + 1]) / 2, 90, t]), { s: 28, c: vert })
    + Fl(14, 175, 790, 175, bleu, 8) + morceaux(p.map((t, i) => [(X[i] + X[i + 1]) / 2, 316, t]), { s: 38, c: bleu }) + morceaux(q.map((t, i) => [(X[i] + X[i + 1]) / 2, 436, t]), { s: 42, c: violet })
    + T(400, 372, 'share that gets through: 0.135', { s: 34, c: bleu }) + T(400, 500, 'total y = 2.0', { s: 42, c: violet }) + bas('−ln(0.135) = 2.0', 36, 562, { c: violet });
}
{ // ombre d’un disque
  const k = 44, cx = 250, cy = 370, R = repere(-4.8, 4.8, 0, 1.8, { x: cx - 4.8 * k, y: 84, l: 9.6 * k, h: 90 });
  const h = 4 * k * Math.sqrt(1 - 0.25);
  S['04-ombre'] = titre('the shadow measures the length crossed') + `<circle cx="${cx}" cy="${cy}" r="${4 * k}" fill="${menthe}" stroke="${vert}" stroke-width="5"/>`
    + Ch(suite(-4, 4, 80, (s) => R.p(s, 0.4 * Math.sqrt(16 - s * s))), bleu, 7) + Lg(R.X(-4.8), R.Y(0), R.X(4.8), R.Y(0), gris, 4)
    + Lg(cx + 2 * k, cy - h, cx + 2 * k, cy + h, bleu, 9) + Lg(cx, cy, cx + 2 * k, cy, encre, 4, '10 8') + Lg(cx, cy, cx + 2 * k, cy + h, encre, 4) + Pt(cx, cy, encre, 7)
    + T(cx + 44, cy - 14, 's', { s: 36 }) + T(cx + 14, cy + 92, 'R', { s: 36 }) + T(R.X(2) + 14, cy - 60, 'ℓ', { ...D, s: 40, c: bleu })
    + T(500, 150, 'shadow y(s)', { ...D, s: 34, c: bleu }) + T(500, 290, 'ℓ = 2√(R² − s²)', { ...D, s: 34 }) + T(500, 380, 'at s = 2 cm:', { ...D, s: 34 }) + T(500, 426, 'ℓ = 6.93 cm', { ...D, s: 34 }) + T(500, 472, 'y = 1.386', { ...D, s: 34, c: bleu });
}
{ // deux énergies
  const R = repere(0, 8, 0.24, 0.31, { x: 130, y: 110, l: 600, h: 360 }), f = (l) => -Math.log((Math.exp(-0.2 * l) + Math.exp(-0.4 * l)) / 2) / l;
  S['05-energies'] = titre('two energies: thick looks less absorbing', 36) + R.axes + Lg(...R.p(0, 0.3), ...R.p(8, 0.3), vert, 6, '16 12') + Ch(suite(0.02, 8, 80, (l) => R.p(l, f(l))), rouge, 7)
    + T(R.X(8), R.Y(0.3) - 16, 'one energy: 0.300 per cm', { ...E, s: 32, c: vert }) + Pt(...R.p(1, f(1)), rouge) + Pt(...R.p(8, f(8)), rouge) + T(R.X(1), R.Y(f(1)) + 50, '0.295', { s: 32, c: rouge }) + T(R.X(8), R.Y(f(8)) + 48, '0.264', { ...E, s: 32, c: rouge })
    + T(R.X(2.4), R.Y(0.263), 'half 0.2, half 0.4', { s: 32, c: rouge }) + T(118, 478, '0.24', { ...E, s: 30, c: gris }) + [0, 4, 8].map((l) => T(R.X(l), 510, l, { s: 30, c: gris })).join('') + bas('thickness crossed, in cm', 34, 562);
}
{ // droite (φ, s)
  const k = 42, C = cercle(330, 330, 0), u = 40 * deg, s = 2.6, p = (d, t) => [330 + k * (d * Math.cos(u) - t * Math.sin(u)), 330 - k * (d * Math.sin(u) + t * Math.cos(u))];
  S['06-radon'] = titre('one line, two numbers: φ and s') + Lg(90, 330, 620, 330, gris, 4) + Lg(330, 100, 330, 520, gris, 4) + T(636, 342, 'a', { ...D, s: 36, c: gris }) + T(350, 122, 'b', { ...D, s: 36, c: gris })
    + Fl(...p(-1.2, 0), ...p(5.6, 0), encre, 4) + Lg(...p(0, 0), ...p(s, 0), violet, 11) + Lg(...p(s, -4.6), ...p(s, 4.2), bleu, 8) + C.arcFleche(0, u, 58, encre, 5)
    + T(426, 320, 'φ', { s: 38 }) + halo(T(p(1.6, 0)[0] - 26, p(1.6, 0)[1] - 20, 's', { s: 42, c: violet })) + T(530, 498, 'the ray', { ...D, s: 34, c: bleu }) + T(548, 176, 'detector', { ...D, s: 34 }) + bas('y(φ, s) = sum of x along the ray', 36, 572);
}
const lignes = (N, m, f = (y) => y) => suite(0, N - 1, N - 1, (i) => suite(-4.75, 4.75, m - 1, (s) => f(ombre(s, (i * Math.PI) / N), i, s)));
{ // sinogramme
  S['07-sinogramme'] = titre('one row for each angle: the sinogram') + photo(170, 100, 460, lignes(90, 96), { haut: 2.1, h: 360 }) + T(154, 116, '0°', { ...E, s: 32 }) + T(154, 290, '90°', { ...E, s: 32 }) + T(154, 464, '180°', { ...E, s: 32 })
    + T(170, 498, '−4.8', { s: 30, c: gris }) + T(400, 498, '0', { s: 30, c: gris }) + T(630, 498, '4.8 cm', { s: 30, c: gris }) + T(646, 176, 'dark trail:', { ...D, s: 28, c: rouge }) + T(646, 212, 'the hole', { ...D, s: 28, c: rouge }) + Fl(640, 168, 516, 168, rouge, 5)
    + bas('position s on the detector', 34, 556);
}
{ // sinusoïde d’un point
  const R = repere(-4.8, 4.8, 0, 180, { x: 330, y: 100, l: 420, h: 380 }), f = (q) => 2.2 * Math.cos(q * deg) - 1.2 * Math.sin(q * deg), Y = (q) => 100 + (380 * q) / 180;
  S['08-sinusoide'] = titre('a point draws a piece of a sinusoid') + `<circle cx="150" cy="260" r="112" fill="${menthe}" stroke="${vert}" stroke-width="5"/>` + Pt(150 + 2.2 * 28, 260 + 1.2 * 28, rouge, 13) + T(150, 420, '(2.2, −1.2)', { s: 32, c: rouge })
    + Lg(R.X(0), 100, R.X(0), 480, clair, 4) + Bx(330, 100, 420, 380, 'none', gris, 2) + Ch(suite(0, 180, 90, (q) => [R.X(f(q)), Y(q)]), rouge, 8) + [0, 90, 180].map((q) => Pt(R.X(f(q)), Y(q), rouge, 12) + T(318, Y(q) + 10, `${q}°`, { ...E, s: 28, c: gris })).join('')
    + T(R.X(2.2) - 40, 134, '2.2', { ...E, s: 32, c: rouge }) + T(R.X(-1.2) + 22, 300, '−1.2', { ...D, s: 32, c: rouge }) + T(R.X(-2.2) + 24, 470, '−2.2', { ...D, s: 32, c: rouge }) + bas('s = a cos φ + b sin φ', 38, 556);
}
{ // photons
  const R = repere(0, 4, 0, 0.08, { x: 130, y: 110, l: 600, h: 360 }), f = (y) => Math.exp(y / 2) / 100;
  S['09-photons'] = titre('the more matter, the noisier') + R.axes + Ch(suite(0, 4, 80, (y) => R.p(y, f(y))), rouge, 7) + [[0, '10,000: 0.010', 0, -38], [1.6, '2,019: 0.022', -84, 30], [4, '183: 0.074', -26, -10]].map(([y, t, dx, h], i) => Pt(...R.p(y, f(y)), rouge) + T(R.X(y) + (i ? dx : 20), R.Y(f(y)) - h, t, { a: ['start', 'middle', 'end'][i], s: i ? 32 : 28, c: rouge })).join('')
    + morceaux([0, 1, 2, 3, 4].map((y) => [R.X(y), 510, y])) + T(150, 96, 'photons counted: error on y', { ...D, s: 28, c: gris }) + bas('shadow y, for 10,000 photons sent', 34, 562);
}
{ // additionner le long du rayon
  const onde = (x, y, l, f) => photo(x, y, l, suite(0, 47, 47, (i) => suite(0, 47, 47, (j) => 100 + 80 * f(i / 48, j / 48)))), w = (v) => Math.sin(2 * Math.PI * 4 * v);
  const prof = (x, y, l, f) => Lg(x, y, x + l, y, clair, 4) + Ch(suite(0, 1, 100, (v) => [x + v * l, y - 34 * f(v)]), bleu, 6);
  S['10-ondes'] = titre('add down each column') + onde(90, 90, 270, (i, j) => w(j)) + onde(440, 90, 270, (i, j) => w((i + j))) + Fl(225, 372, 225, 416, bleu) + Fl(575, 372, 575, 416, bleu) + prof(90, 460, 270, w) + prof(440, 460, 270, () => 0)
    + T(225, 536, 'the wave stays', { s: 34, c: bleu }) + T(575, 536, 'it cancels out', { s: 34, c: rouge }) + bas('only waves constant along the ray survive', 34, 582);
}
{ // théorème
  const R = repere(-4.8, 4.8, 0, 2.1, { x: 50, y: 160, l: 300, h: 190 }), cx = 605, cy = 280, u = 40 * deg, L = 145;
  S['11-theoreme'] = titre('one shadow = one slice of the spectrum', 36) + Ch(suite(-4.8, 4.8, 120, (s) => R.p(s, ombre(s, u))), bleu, 7) + Lg(50, R.Y(0), 350, R.Y(0), gris, 4) + T(200, 132, 'shadow at 40°', { s: 34, c: bleu }) + T(200, 396, 'position s', { s: 30, c: gris })
    + Fl(370, 270, 432, 270, encre) + T(398, 236, 'Fourier', { s: 28 }) + Bx(cx - 148, cy - 148, 296, 296, lilas, violet, 4) + Lg(cx - 148, cy, cx + 148, cy, gris, 3) + Lg(cx, cy - 148, cx, cy + 148, gris, 3) + Lg(cx - L * Math.cos(u), cy + L * Math.sin(u), cx + L * Math.cos(u), cy - L * Math.sin(u), bleu, 9)
    + cercle(cx, cy, 0).arc(0, u, 56, encre, 5) + halo(T(cx + 92, cy - 18, '40°', { s: 30 })) + T(cx, 482, 'spectrum of the slice', { s: 32, c: violet }) + bas('same angle, same values', 36, 556);
}
{ // vérification
  const X = [150, 345, 560];
  S['12-verifier'] = titre('two routes, the same numbers') + T(X[0], 130, 'frequency', { s: 32, c: gris }) + T(X[1], 130, 'shadow', { s: 32, c: bleu }) + T(X[2] + 40, 130, 'image, along 40°', { s: 32, c: violet })
    + py.coupe.map(([f, a, b], i) => { const y = 200 + i * 78; return (i % 2 ? '' : Bx(50, y - 44, 700, 64, '#f1f5fb', 'none', 8)) + `<text font-size="38" font-weight="700" text-anchor="middle"><tspan x="${X[0]}" y="${y}" fill="${encre}">${f.toFixed(2)}</tspan><tspan x="${X[1]}" y="${y}" fill="${bleu}">${a.toFixed(3)}</tspan><tspan x="${X[2] + 40}" y="${y}" fill="${violet}">${b.toFixed(3)}</tspan></text>`; }).join('')
    + bas('largest difference: 0.0007', 38, 540);
}
{ // étoile
  const cx = 290, cy = 310, N = 12, R0 = 215;
  S['13-etoile'] = titre('12 shadows: 12 lines in the spectrum') + `<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${lilas}" stroke="${violet}" stroke-width="4"/>` + suite(0, N - 1, N - 1, (i) => { const u = (i * Math.PI) / N; return Lg(cx - R0 * Math.cos(u), cy + R0 * Math.sin(u), cx + R0 * Math.cos(u), cy - R0 * Math.sin(u), bleu, 3) + suite(-9, 9, 18, (k) => Pt(cx + (k * R0 * Math.cos(u)) / 9, cy - (k * R0 * Math.sin(u)) / 9, bleu, 5)).join(''); }).join('')
    + T(540, 230, 'slow waves:', { ...D, s: 34 }) + T(540, 272, 'measured often', { ...D, s: 32 }) + T(540, 400, 'fast waves:', { ...D, s: 34, c: rouge }) + T(540, 442, 'wide gaps', { ...D, s: 32, c: rouge }) + Fl(530, 260, 330, 300, encre, 5) + Fl(530, 424, 494, 402, rouge, 5) + bas('crowded centre, empty edges', 36, 572);
}
{ // rétroprojection simple
  S['14-retroprojection'] = titre('smear every shadow back, and add') + photo(60, 110, 320, vue('vrai')) + photo(420, 110, 320, vue('simple')) + T(220, 476, 'true slice', { s: 36, c: vert }) + T(580, 476, 'simple backprojection', { s: 32, c: rouge }) + bas('60 angles, no noise: still a blur', 36, 550);
}
{ // flou en 1/r
  const R = repere(0, 5, 0, 1, { x: 110, y: 110, l: 620, h: 360 }), aire = Math.PI * 0.09;
  S['15-flou'] = titre('each point spreads as 1 / distance') + R.axes + Ch(suite(aire, 5, 100, (d) => R.p(d, aire / d)), rouge, 7) + Bx(R.X(0), R.Y(1), R.X(0.3) - R.X(0), R.Y(0) - R.Y(1), menthe, vert, 2) + T(R.X(0.3) + 60, 140, 'the ball: radius 0.3 cm', { ...D, s: 32, c: vert })
    + [1, 2, 4].map((d, i) => Pt(...R.p(d, aire / d), rouge) + T(R.X(d) + 8, R.Y(aire / d) - 24, py.flou_bille.calcul[i].toFixed(2), { ...D, s: 34, c: rouge })).join('') + morceaux([0, 1, 2, 3, 4, 5].map((d) => [R.X(d), 510, d])) + bas('distance to the centre of the ball, in cm', 34, 562);
}
{ // rampe
  const R = repere(-2.5, 2.5, 0, 2.5, { x: 50, y: 130, l: 310, h: 260 }), P = repere(-5.6, 5.6, -0.14, 0.27, { x: 430, y: 130, l: 330, h: 260 });
  const h = (k) => (k ? (k % 2 ? -1 / (Math.PI * k) ** 2 : 0) : 0.25);
  S['16-rampe'] = titre('the ramp: weight each wave by |f|') + Lg(50, 390, 360, 390, gris, 4) + Ch([R.p(-2.5, 0), R.p(-2.5, 2.5), R.p(0, 0), R.p(2.5, 2.5), R.p(2.5, 0)], violet, 8) + T(205, 440, 'frequency f', { s: 32, c: violet }) + T(205, 120, '|f|', { s: 38, c: violet })
    + Lg(430, P.Y(0), 760, P.Y(0), gris, 4) + suite(-5, 5, 10, (k) => Lg(P.X(k), P.Y(0), P.X(k), P.Y(h(k)), bleu, 9) + Pt(P.X(k), P.Y(h(k)), bleu, 8)).join('') + T(P.X(0) + 20, P.Y(0.24), '0.25', { ...D, s: 32, c: bleu }) + T(P.X(1) + 12, P.Y(-0.1) + 30, '−0.10', { ...D, s: 32, c: bleu }) + T(595, 440, 'weights on the cells', { s: 32, c: bleu })
    + bas('centre up, neighbours down: edges come back', 34, 540);
}
{ // rétroprojection filtrée
  const n = 48, y = suite(0, 47, 47, (i) => ombre((i - 23.5) * 0.2, 0)), h = (k) => (k ? (k % 2 ? -1 / (Math.PI * k) ** 2 : 0) : 0.25) / 0.2;
  const q = y.map((_, i) => y.reduce((s, v, j) => s + v * h(Math.abs(i - j)), 0)), A = repere(0, 47, 0, 2.1, { x: 50, y: 130, l: 250, h: 110 }), B = repere(0, 47, Math.min(...q), Math.max(...q), { x: 50, y: 340, l: 250, h: 110 });
  if (n !== q.length) throw new Error('longueur');
  S['17-fbp'] = titre('filter each shadow, then smear back') + Lg(50, 240, 300, 240, clair, 4) + Ch(y.map((v, i) => A.p(i, v)), bleu, 6) + Lg(50, B.Y(0), 300, B.Y(0), clair, 4) + Ch(q.map((v, i) => B.p(i, v)), violet, 6) + T(175, 112, 'shadow', { s: 32, c: bleu }) + Fl(175, 254, 175, 298, encre) + T(196, 288, 'ramp', { ...D, s: 30 }) + T(175, 490, 'filtered', { s: 32, c: violet })
    + Fl(316, 290, 372, 290, encre) + photo(400, 106, 350, vue('fbp60')) + T(575, 500, 'stone, flesh, hole', { s: 34, c: vert }) + bas('60 angles, 10,000 photons for each cell', 34, 562);
}
{ // bruit
  const barre = (x, v, c, f, t) => Bx(x, 440 - v * 13, 110, v * 13, f, c, 4) + T(x + 55, 440 - v * 13 - 16, t, { s: 36, c });
  const [a, b] = py.bruit.forte, [c, d] = py.bruit.faible;
  S['18-bruit'] = titre('which filter? it depends on the noise') + Lg(60, 440, 740, 440, gris, 4) + barre(110, a, violet, lilas, a.toFixed(1)) + barre(240, b, bleu, ciel, b.toFixed(1)) + barre(450, c, violet, lilas, c.toFixed(1)) + barre(580, d, bleu, ciel, d.toFixed(1))
    + T(230, 486, '10,000 photons', { s: 32 }) + T(570, 486, '500 photons', { s: 32 }) + T(230, 120, 'full ramp', { s: 34, c: violet }) + T(230, 164, 'softened ramp', { s: 34, c: bleu }) + bas('typical error, in % of the flesh value', 34, 556);
}
{ // trois défauts
  const l = 206;
  S['19-artefacts'] = titre('three faults, three signatures') + ['anneau', 'bouge', 'metal'].map((nom, i) => photo(40 + i * 252, 110, l, vue(nom))).join('') + morceaux(['half ring', 'double edges', 'dark band'].map((t, i) => [143 + i * 252, 362, t]), { s: 32, c: rouge })
    + ['a cell reads|0.1 too high', 'the fruit|moved 0.6 cm', 'two very|dense balls'].map((t, i) => morceaux(t.split('|').map((v, j) => [143 + i * 252, 424 + 40 * j, v]), { s: 32, c: encre })).join('') + bas('60 angles, half a turn, ramp filter', 34, 550);
}
{ // essai
  const C = [400, 290], k = 34;
  S['20-essai'] = titre('one dense ball, 12 angles: what if 24?', 36) + `<circle cx="${C[0]}" cy="${C[1]}" r="${4.8 * k}" fill="none" stroke="${gris}" stroke-width="4" stroke-dasharray="12 10"/>` + suite(0, 11, 11, (i) => { const u = (i * Math.PI) / 12, p = 4.8 * k + 26; return Fl(C[0] + p * Math.cos(u), C[1] - p * Math.sin(u), C[0] + (p - 42) * Math.cos(u), C[1] - (p - 42) * Math.sin(u), bleu, 5); }).join('')
    + Pt(...C, vert, 12) + T(400, 350, 'ball: radius 0.3 cm', { s: 32, c: vert }) + T(400, 410, '?', { s: 60, c: rouge }) + T(600, 120, '12 directions', { ...D, s: 28, c: bleu }) + bas('where will the streaks start?', 38, 550);
}
{ // règle du nombre d’angles
  const L = Object.entries(py.regle.erreurs), R = repere(0, 260, 0, 15, { x: 120, y: 110, l: 610, h: 360 });
  S['21-regle'] = titre('more angles help, up to a point') + R.axes + Lg(R.X(62.8), 130, R.X(62.8), 470, violet, 5, '14 10') + Ch(L.map(([n, e]) => R.p(+n, e)), bleu, 7) + L.map(([n, e]) => Pt(...R.p(+n, e))).join('') + T(R.X(62.8) + 16, 170, 'π R / Δs = 63', { ...D, s: 34, c: violet })
    + T(R.X(12) + 18, R.Y(12.6) + 4, '12.6', { ...D, s: 32, c: bleu }) + T(R.X(30) + 4, R.Y(5.4) + 48, '5.4', { s: 32, c: bleu }) + T(R.X(240), R.Y(4.9) - 24, '4.9', { s: 32, c: bleu }) + T(R.X(120), R.Y(4.9) - 24, '4.9', { s: 32, c: bleu }) + morceaux(L.filter(([n]) => n !== '30').map(([n]) => [R.X(+n), 510, n])) + bas('number of angles; error in % of the flesh, no noise', 32, 562);
}
{ // angles manquants
  S['22-manque'] = titre('no angles from 60° to 120°') + photo(60, 110, 320, vue('vrai')) + photo(420, 110, 320, vue('manque')) + T(220, 476, 'true slice', { s: 36, c: vert }) + T(580, 476, '40 angles out of 60', { s: 34, c: rouge }) + bas('top and bottom edges fade, side edges stay', 34, 550);
}
{ // équations
  const k = 46, x0 = 70, y0 = 120, u = 30 * deg, m = 7, dir = [Math.sin(u), Math.cos(u)], c = [x0 + 3.6 * k, y0 + 3.5 * k];
  const pris = (i, j) => { const p = [x0 + (j + 0.5) * k - c[0], y0 + (i + 0.5) * k - c[1]], d = Math.abs(p[0] * Math.cos(u) - p[1] * Math.sin(u)) / k; return Math.max(0, 1 - d); };
  S['23-equations'] = titre('one cell, one angle: one equation') + suite(0, m * m - 1, m * m - 1, (q) => { const [i, j] = [Math.floor(q / m), q % m], w = pris(i, j); return `<rect x="${x0 + j * k}" y="${y0 + i * k}" width="${k}" height="${k}" fill="${bleu}" fill-opacity="${r(w * 6) / 10}" stroke="${gris}" stroke-width="2"/>`; }).join('')
    + Fl(c[0] - dir[0] * 190, c[1] - dir[1] * 190, c[0] + dir[0] * 196, c[1] + dir[1] * 196, bleu, 6) + T(430, 170, 'reading = sum of', { ...D, s: 34 }) + T(430, 214, 'weight × pixel', { ...D, s: 34, c: bleu }) + T(430, 310, '12 angles × 48 cells', { ...D, s: 34 }) + T(430, 354, '= 576 equations', { ...D, s: 34 }) + T(430, 430, '2,304 unknown pixels', { ...D, s: 34, c: rouge }) + bas('A · x ≈ y', 42, 550);
}
{ // quatre images
  const l = 192, X = [180, 428], Y = [80, 330], e = py.fruit12;
  S['24-peu'] = titre('the same fruit, the same photons') + [['fbp60', X[0], Y[0], `60 angles, ramp: ${e.filtre60.toFixed(1)}`], ['filtre', X[1], Y[0], `12 angles, ramp: ${e.filtre.toFixed(1)}`], ['carres', X[0], Y[1], `12, squares: ${e.carres.toFixed(1)}`], ['tv', X[1], Y[1], `12, TV: ${e.tv.toFixed(1)}`]].map(([n, x, y, t], i) => photo(x, y, l, vue(n)) + T(i % 2 ? x + 4 : x + l - 4, y + l + 32, t, { a: i % 2 ? 'start' : 'end', s: 28, c: i === 3 ? bleu : encre })).join('') + bas('typical error, in % of the flesh', 28, 592, { c: gris });
}
{ // crime inverse
  const [a, b] = py.crime.huit, [c, d] = py.crime.huit_carres;
  S['25-crime'] = titre('who made the test readings?') + boite(50, 110, 330, 100, 'pixels and A', rouge, peche) + boite(420, 110, 330, 100, 'exact shapes', vert, menthe) + Fl(215, 220, 215, 270, encre) + Fl(585, 220, 585, 270, encre) + boite(50, 280, 330, 100, 'solved with A', bleu, ciel) + boite(420, 280, 330, 100, 'solved with A', bleu, ciel)
    + T(215, 440, `TV ${a.toFixed(1)}, squares ${c.toFixed(1)}`, { s: 32, c: rouge }) + T(585, 440, `TV ${b.toFixed(1)}, squares ${d.toFixed(1)}`, { s: 32, c: vert }) + T(215, 490, 'misleading', { s: 34, c: rouge }) + T(585, 490, 'fair', { s: 34, c: vert }) + bas('8 fruits, 12 angles; error in % of the flesh', 32, 562);
}
{ // duel
  const noms = ['stone fruit', 'soft edges', '40 seeds'], X = [290, 460, 620], d = py.duel['12'], g = py.duel['60'];
  const bloc = (y0, t, q) => T(30, y0 + 8, t, { ...D, s: 32, c: gris }) + morceaux(['ramp filter', 'squares', 'TV'].map((t, i) => [230, y0 + 50 + i * 46, t]), { a: 'end', c: encre })
    + `<text font-size="34" font-weight="700" text-anchor="middle">${['filtre', 'carres', 'tv'].flatMap((m, i) => q[m].moyenne.map((v, j) => `<tspan x="${X[j] + 60}" y="${y0 + 50 + i * 46}" fill="${v === Math.min(...['filtre', 'carres', 'tv'].map((k) => q[k].moyenne[j])) ? bleu : encre}">${v.toFixed(1)}</tspan>`)).join('')}</text>`;
  const cadres = (y0, q) => X.map((x, j) => { const v = ['filtre', 'carres', 'tv'].map((k) => q[k].moyenne[j]); return v.map((w, i) => (w === Math.min(...v) ? Bx(x + 14, y0 + 20 + i * 46, 92, 42, ciel, bleu, 8) : '')).join(''); }).join('');
  S['26-duel'] = titre('typical error, in % of the flesh', 36) + cadres(140, d) + cadres(350, g) + morceaux(noms.map((t, i) => [X[i] + 60, 110, t]), { s: 28, c: vert }) + bloc(140, '12 angles', d) + bloc(350, '60 angles', g) + bas('x ≥ 0 everywhere, same photons, 8 of each kind', 32, 566);
}
{ // réponse
  S['27-reponse'] = titre('many shadows, one calculation') + photo(55, 100, 240, lignes(60, 48), { haut: 2.1 }) + Fl(316, 225, 384, 225, encre) + photo(405, 100, 240, vue('fbp60')) + T(175, 390, 'sinogram', { s: 34, c: bleu }) + T(525, 390, 'slice', { s: 34, c: vert })
    + coche(76, 442) + T(110, 452, 'enough angles: filtered backprojection', { ...D, s: 32 }) + coche(76, 492) + T(110, 502, 'few angles: add a preference that fits', { ...D, s: 32 }) + croix(76, 540, 12) + T(110, 552, 'too dense, or moving: do not trust it', { ...D, s: 32, c: rouge });
}
export default S;
