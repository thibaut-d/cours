import { r, encre, bleu, ciel, gris, clair, vert, rouge, violet, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite } from './outils.mjs';

// Couleurs : processeur en bleu, carte graphique en vert, trajets et attente en rouge, un fil en violet.
// Les durées sont des mesures notées (31 décembre 2026), pas des calculs du script.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const titre = (t, s = 44) => T(400, 60, t, { s });
const net = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const case_ = (x, y, l, h, f = '#fff', b = gris, e = 3) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="4" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;
/** Plusieurs textes de même style, comptés comme un seul. */
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${net(v)}</tspan>`).join('')}</text>`;
/** Programme : un seul bloc de texte, une ligne par entrée [retraits, texte, couleur]. */
const prog = (x, y, l, h, lignes, s = 28, pas = 40) => Bx(x, y, l, h, '#f1f5fb', clair) +
  `<text font-family="Consolas, Menlo, monospace" font-size="${s}" font-weight="700" fill="${encre}" xml:space="preserve">${lignes.map(([d, t, c], i) => `<tspan x="${r(x + 14 + d * s * 0.95)}" y="${r(y + 20 + s * 0.75 + i * pas)}"${c ? ` fill="${c}"` : ''}>${net(t)}</tspan>`).join('')}</text>`;
const barre = (x, y, l, h, c, f) => Bx(x, y, l, h, f, c, 6);
const roue = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="${encre}"/>`;

A['01-attente'] = titre('one fast, or many together') + T(40, 130, 'CPU', { ...S, c: bleu, s: 42 }) + Bx(170, 105, 110, 62, ciel, bleu, 8) + Bx(284, 125, 46, 42, bleu, bleu, 8) + roue(200, 172) + roue(306, 172) + rangees([[370, 152, '1 parcel in 1 min']], { ...S, c: bleu, s: 38 }) +
  T(40, 270, 'GPU', { ...S, c: vert, s: 42 }) + Array.from({ length: 8 }, (_, i) => Bx(170 + i * 72, 235, 64, 62, i === 7 ? vert : menthe, vert, 8) + roue(188 + i * 72, 302) + roue(216 + i * 72, 302)).join('') + T(170, 365, '10,000 parcels in 60 min', { ...S, c: vert, s: 38 }) + Lg(40, 405, 760, 405, clair, 4) +
  T(400, 460, '10,000 parcels:', { s: 38 }) + rangees([[210, 530, 'truck 10,000 min', bleu], [600, 530, 'train 60 min', vert]], { s: 40 });
{
  const cpu = Array.from({ length: 8 }, (_, i) => { const x = 40 + (i % 2) * 135, y = 145 + Math.floor(i / 2) * 78; return case_(x, y, 125, 66, ciel, bleu) + Array.from({ length: 8 }, (_, k) => `<rect x="${x + 9 + k * 13.6}" y="${y + 14}" width="9" height="38" fill="${bleu}"/>`).join(''); }).join('');
  const gpu = Array.from({ length: 30 }, (_, i) => { const x = 360 + (i % 6) * 68, y = 145 + Math.floor(i / 6) * 62; return case_(x, y, 62, 54, menthe, vert) + `<path d="${Array.from({ length: 128 }, (_, k) => `M${r(x + 5 + (k % 16) * 3.3)} ${r(y + 5 + Math.floor(k / 16) * 5.6)}h2.1v3.6h-2.1z`).join('')}" fill="${vert}"/>`; }).join('');
  A['02-coeurs'] = titre('what are we counting?') + rangees([[170, 125, 'CPU', bleu], [562, 125, 'GPU', vert]], { s: 40 }) + cpu + gpu + rangees([[170, 505, '8 cores × 8'], [170, 553, '= 64 lanes', bleu]], { s: 36 }) + rangees([[562, 505, '30 SMs × 128'], [562, 553, '= 3,840 lanes', vert]], { s: 36 });
}
{
  const l = (y, f) => Array.from({ length: 32 }, (_, i) => case_(40 + i * 22.6, y, 18, 58, f(i) ? menthe : '#fff', f(i) ? vert : clair)).join('');
  A['03-paquet'] = titre('one packet, one instruction') + [['same work', () => true, vert], ['if branch', (i) => i < 16, encre], ['else branch', (i) => i >= 16, encre]].map(([n, f, c], k) => T(40, 135 + k * 135, n, { ...S, c, s: 38 }) + l(150 + k * 135, f)).join('') + rangees([[762, 270, '16 wait', gris], [762, 405, '16 wait', gris]], { ...G, s: 34 }) + Lg(40, 505, 760, 505, clair, 4) + T(400, 560, 'two branches: twice the time', { c: rouge, s: 42 });
}
{
  let g = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) g += `M${r(42 + x * 8.4)} ${r(222 + y * 17)}h5.4v12h-5.4z`;
  A['04-grille'] = titre('thread, block, grid') + rangees([[175, 130, 'one block'], [175, 175, '32 × 8 threads', violet]], { s: 38 }) + Bx(34, 212, 282, 148, lilas, violet, 6) + `<path d="${g}" fill="${violet}"/>` + Fl(330, 286, 420, 286, encre, 6) +
    T(600, 130, 'the plate', { c: vert, s: 38 }) + `<path d="${Array.from({ length: 33 }, (_, i) => `M${r(450 + i * 9.4)} 150V450`).join('')}${Array.from({ length: 126 }, (_, i) => `M450 ${r(150 + i * 2.4)}H750.8`).join('')}" stroke="${vert}" stroke-width="0.7" fill="none"/>` + Bx(450, 150, 300.8, 300, 'none', vert, 2) +
    rangees([[600, 495, '32 × 125 blocks', vert]], { s: 38 }) + T(400, 565, '4,000 blocks for 30 SMs', { s: 42 });
}
A['06-noyau'] = titre('the work of one thread') + prog(20, 90, 760, 492, [
  [0, 'extern "C" __global__', violet], [0, 'void pas(const double* T, double* N,'], [0, '         double r, int m, int n) {'],
  [1, 'int i = blockIdx.y * blockDim.y + threadIdx.y;', violet], [1, 'int j = blockIdx.x * blockDim.x + threadIdx.x;', violet],
  [1, 'if (i == 0 || i >= m-1 || j == 0 || j >= n-1)', rouge], [2, 'return;', rouge], [1, 'int k = i * n + j;'],
  [1, 'N[k] = T[k] + r * (T[k-1] + T[k+1]', vert], [1, '     + T[k-n] + T[k+n] - 4 * T[k]);', vert], [0, '}'],
], 28, 43);
{
  const x0 = 40, u = 720 / 128;
  A['07-numero'] = titre('which node is mine?') + rangees([0, 1, 2, 3].map((b) => [x0 + (b * 32 + 16) * u, 145, `block ${b}`, b === 2 ? violet : gris]), { s: 36 }) + [0, 1, 2, 3].map((b) => Bx(x0 + b * 32 * u + 2, 165, 32 * u - 4, 100, b === 2 ? lilas : '#fff', b === 2 ? violet : clair, 6)).join('') +
    Pt(x0 + 69.5 * u, 215, violet, 13) + rangees([0, 32, 64, 96].map((c) => [x0 + c * u + 4, 305, c]), { ...S, s: 34 }) + T(760, 350, 'column', { ...G, c: gris, s: 34 }) + T(x0 + 69.5 * u + 20, 225, 'thread 5', { ...S, c: violet, s: 28 }) + T(400, 480, '2 × 32 + 5 = 69', { s: 66 });
}
{
  const u = 76, x0 = 96, y0 = 112, v = { '2,2': 4, '1,2': 24, '3,2': 24, '2,1': 24, '2,3': 24 };
  let c = '', t = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const d = i < 5 && j < 6; c += d ? case_(x0 + j * u, y0 + i * u * 0.9, u - 4, u * 0.9 - 4, v[`${i},${j}`] ? peche : '#fff', gris, 2) : `<rect x="${x0 + j * u}" y="${r(y0 + i * u * 0.9)}" width="${u - 4}" height="${r(u * 0.9 - 4)}" fill="none" stroke="${clair}" stroke-width="3" stroke-dasharray="8 8"/>`; if (d) t.push([x0 + j * u + 36, y0 + i * u * 0.9 + 43, v[`${i},${j}`] ?? 0, v[`${i},${j}`] ? rouge : gris]); }
  const b = Array.from({ length: 6 }, (_, k) => { const x = x0 + (k % 2) * 4 * u - 3, y = y0 + Math.floor(k / 2) * 2 * u * 0.9 - 3; return `<rect x="${r(x)}" y="${r(y)}" width="${4 * u + 1}" height="${r(1.8 * u + 1)}" rx="6" fill="none" stroke="${violet}" stroke-width="5"/>`; }).join('');
  A['08-memes-nombres'] = titre('reversed order, same plate') + c + b + rangees(t, { s: 34 }) + Array.from({ length: 6 }, (_, k) => T(k % 2 ? 728 : 68, y0 + Math.floor(k / 2) * 2 * u * 0.9 + 80, k, { c: violet, s: 40 })).join('') + T(400, 570, 'block 5 goes first, block 0 last', { c: violet, s: 40 });
}
A['09-lancer'] = titre('one copy, 1,000 steps, one copy') + prog(20, 95, 760, 400, [
  [0, 'noyau = cp.RawKernel(source, "pas")'], [0, 'T = cp.asarray(plaque)      # outward', rouge], [0, 'N = T.copy()'], [0, 'for k in range(1000):'],
  [1, 'noyau((32, 125), (32, 8),', vert], [1, '      (T, N, r, m, n))', vert], [1, 'T, N = N, T'], [0, 'final = cp.asnumpy(T)       # return', rouge],
], 30, 46) + T(400, 555, 'run on our machine', { c: gris, s: 38 });
// Durées notées, en ms par pas : plaque n × n, g carte, c processeur, 8 et 4 octets.
const M = {g8: {100: 0.0099, 1000: 0.066, 4000: 0.87}, g8h: {1000: 0.119, 4000: 1.78}, g4: {4000: 0.42}, c8: {100: 0.0028, 1000: 0.064, 4000: 17.6}, c4: {4000: 8.1}, aller: 19.9, retour: 20, allerE: 6.6, retourE: 6.5, lancer: 0.01, triade: 318, triadeC: 22, op4: 6500, op8: 113, bloc: 3.04};
const ms = (v, d) => v.toFixed(d);
/** Barres horizontales : [y, valeur, nom, contour, fond, décimales], noms alignés à droite de `x`. */
const barres = (l, u, x) => l.map(([y, v, , c, f]) => Bx(x + 15, y, v * u, 52, f, c, 4)).join('') + rangees(l.map(([y, , t]) => [x, y + 38, t]), { ...G, s: 34 }) + rangees(l.map(([y, v, , c, , d]) => [x + 29 + v * u, y + 38, ms(v, d), c]), { ...S, s: 36 });
const traj = M.aller + M.retour;
A['05-memoires'] = titre('two memories, two widths') + boite(30, 100, 330, 90, 'processor', bleu, ciel, 40) + boite(440, 100, 330, 90, 'card', vert, menthe, 40) + rangees([[195, 235, 'cache 24 MB', gris], [605, 235, 'cache 3 MB', gris]], { s: 34 }) + Bx(195 - M.triadeC * 0.47, 255, M.triadeC * 0.94, 145, bleu, 'none', 0) + Bx(605 - M.triade * 0.47, 255, M.triade * 0.94, 145, vert, 'none', 0) +
  T(225, 340, `${M.triadeC} GB/s`, { ...S, c: bleu, s: 40 }) + T(605, 340, `${M.triade} GB/s`, { c: '#fff', s: 40 }) + boite(30, 405, 330, 90, '32 GB', bleu, ciel, 40) + boite(440, 405, 330, 90, '6 GB', vert, menthe, 40) + T(400, 560, 'the wider the pipe, the faster', { c: gris, s: 36 });
{
  const u = 430 / Math.max(M.aller, M.retour);
  A['10-trajet'] = titre('128 MB, out and back, in ms', 42) + T(40, 118, 'ordinary memory', { ...S, c: gris, s: 34 }) + T(40, 302, 'pinned memory', { ...S, c: gris, s: 34 }) + Lg(40, 460, 760, 460, clair, 4) +
    barres([[135, M.aller, 'out', rouge, peche, 0], [195, M.retour, 'back', rouge, peche, 0]], u, 250) + barres([[320, M.allerE, 'out', violet, lilas, 1], [380, M.retourE, 'back', violet, lilas, 1]], u, 250) + barres([[490, M.g8[4000], 'one step', vert, vert, 1]], u, 250);
}
A['11-chronometre'] = titre('wait before you stop') + T(40, 150, 'Python', { ...S, s: 36 }) + Bx(200, 110, 70, 60, ciel, bleu, 6) + T(290, 151, 'orders', { ...S, c: bleu, s: 34 }) + T(40, 290, 'card', { ...S, s: 36 }) + Bx(212, 250, 463, 60, menthe, vert, 6) + T(530, 291, 'computing', { c: vert, s: 34 }) +
  Lg(270, 90, 270, 390, rouge, 5, '12 10') + Lg(675, 90, 675, 390, vert, 5) + rangees([[270, 430, 'too early', rouge], [270, 478, `${ms(M.lancer, 3)} ms`, rouge]], { s: 36 }) + rangees([[660, 430, 'after waiting', vert], [660, 478, `${ms(M.g8[1000], 3)} ms`, vert]], { s: 36 }) + T(400, 560, 'one step, 1,000 × 1,000 nodes', { c: gris, s: 34 });
A['12-premier-appel'] = titre('the first time, it compiles') + T(40, 160, 'first step', { ...S, s: 38 }) + barre(40, 185, 720, 90, rouge, peche) + T(400, 243, 'compile, then compute', { c: rouge, s: 42 }) + T(40, 360, 'next steps', { ...S, s: 38 }) + Bx(40, 385, 6, 90, vert, 'none', 0) + T(65, 443, 'compute', { ...S, c: vert, s: 42 }) + T(400, 560, 'time it separately', { s: 42 });
A['13-prediction'] = titre('who wins?') + boite(40, 110, 260, 130, 'processor', bleu, ciel, 38) + boite(500, 110, 260, 130, 'card', vert, menthe, 38) + Fl(312, 150, 488, 150, rouge, 7) + Fl(488, 205, 312, 205, rouge, 7) + T(400, 290, 'trips', { c: rouge, s: 38 }) +
  [[130, 40], [300, 90], [530, 170]].map(([x, c]) => Bx(x - c / 2, 520 - c, c, c, peche, encre, 6)).join('') + T(690, 485, '?', { c: violet, s: 130 }) + T(330, 572, 'size of the plate', { c: gris, s: 36 });
{
  const f = (k) => traj / k + M.g8[4000], g = repere(0, 20, 0, 50, { x: 100, y: 100, l: 650, h: 370 }), sx = traj / (M.c8[4000] - M.g8[4000]);
  A['14-seuil'] = titre('one trip, how many steps?') + g.axes + Lg(g.X(0), g.Y(M.c8[4000]), g.X(20), g.Y(M.c8[4000]), bleu, 6) + Ch(suite(1, 20, 120, (k) => [g.X(k), g.Y(f(k))]), vert, 7) + Pt(g.X(1), g.Y(f(1)), vert, 11) + Pt(g.X(sx), g.Y(M.c8[4000]), violet, 13) +
    T(g.X(1) + 24, g.Y(f(1)) + 12, `card: ${ms(f(1), 0)} ms`, { ...S, c: vert, s: 36 }) + T(745, g.Y(M.c8[4000]) - 18, `processor: ${ms(M.c8[4000], 0)} ms`, { ...G, c: bleu, s: 36 }) + T(g.X(sx) + 20, g.Y(M.c8[4000]) - 70, `K = ${ms(sx, 1)}`, { ...S, c: violet, s: 36 }) +
    rangees([[90, 482, 0], [90, g.Y(40) + 12, 40]], { ...G, c: gris, s: 30 }) + rangees([[g.X(10), 510, 10], [g.X(20), 510, 20]], { c: gris, s: 30 }) + T(420, 568, 'steps between round trips, K', { c: gris, s: 34 }) + T(30, 100, 'ms', { ...S, c: gris, s: 30 });
}
{
  const u = (v) => (Math.log10(v) + 3) * 92, cas = [[100, '100²'], [1000, '1,000²'], [4000, '4,000²']], y = (k) => 110 + k * 160;
  A['15-taille'] = titre('one step, data in place, best runs (ms, log)', 36) + cas.map(([n], k) => barre(200, y(k), u(M.c8[n]), 54, bleu, ciel) + barre(200, y(k) + 62, u(M.g8[n]), 54, vert, menthe)).join('') + rangees(cas.map(([, t], k) => [180, y(k) + 72, t]), { ...G, s: 38 }) +
    cas.map(([n], k) => T(216 + u(M.c8[n]), y(k) + 40, ms(M.c8[n], n > 2000 ? 0 : 3), { ...S, c: bleu, s: 36 })).join('') + cas.map(([n], k) => T(216 + u(M.g8[n]), y(k) + 102, ms(M.g8[n], n > 2000 ? 1 : 3), { ...S, c: vert, s: 36 })).join('') + T(790, 150, 'processor', { ...G, c: bleu, s: 36 }) + T(790, 212, 'card', { ...G, c: vert, s: 36 });
}
{
  const u = 540 / M.op4;
  A['17-rapport'] = titre('billion operations per second, hot card', 38) + T(40, 135, 'float32', { ...S, c: violet, s: 40 }) + barre(40, 155, M.op4 * u, 80, violet, lilas) + T(M.op4 * u + 54, 208, ms(M.op4, 0).replace(/(\d)(\d{3})$/, '$1,$2'), { ...S, c: violet, s: 40 }) + T(40, 295, 'float64', { ...S, c: bleu, s: 40 }) + barre(40, 315, M.op8 * u, 80, bleu, bleu) + T(M.op8 * u + 54, 368, ms(M.op8, 0), { ...S, c: bleu, s: 40 }) +
    Lg(40, 430, 760, 430, clair, 4) + T(400, 490, 'units in each SM', { s: 38 }) + rangees([[230, 555, '128 for float32', violet], [600, 555, '2 for float64', bleu]], { s: 38 });
}
{
  const u = 440 / Math.max(M.c8[4000], M.c4[4000]);
  A['18-moitie'] = titre('one step, 4,000 × 4,000 nodes, in ms', 40) + T(40, 130, 'processor', { ...S, c: bleu, s: 36 }) + T(40, 335, 'card', { ...S, c: vert, s: 36 }) + T(400, 560, 'half the bytes', { s: 42 }) +
    barres([[150, M.c8[4000], 'float64', bleu, bleu, 1], [214, M.c4[4000], 'float32', bleu, ciel, 1]], u, 225) + barres([[355, M.g8[4000], 'float64', vert, vert, 1], [419, M.g4[4000], 'float32', vert, menthe, 1]], u, 225);
}
{
  const x = (k) => 60 + k * 19;
  A['19-derive'] = titre('one step against the rounding') + Lg(50, 250, 750, 250, encre, 5) + `<path d="${Array.from({ length: 36 }, (_, k) => `M${x(k)} 235V265`).join('')}" stroke="${encre}" stroke-width="4"/>` + Fl(x(0), 180, x(31), 180, rouge, 7) + T(x(15.5), 150, 'one step: 0.00024 °C', { c: rouge, s: 38 }) + T(400, 320, 'neighbours: 0.000008 °C apart', { s: 36 }) +
    Lg(40, 365, 760, 365, clair, 4) + rangees([[80, 425, 'exact'], [80, 485, 'float64', bleu], [80, 545, 'float32', rouge]], { ...S, s: 40 }) + rangees([[700, 425, '90.96 °C'], [700, 485, '90.96 °C', bleu], [700, 545, '91.00 °C', rouge]], { ...G, s: 40 });
}
A['20-raffinement'] = titre('fast first, then correct') + Bx(40, 105, 720, 100, lilas, violet) + T(400, 168, 'LU in float32, once', { c: violet, s: 42 }) + Fl(200, 212, 200, 268, encre, 7) + Bx(40, 275, 330, 110, ciel, bleu) + rangees([[205, 322, 'residual r'], [205, 366, 'float64']], { c: bleu, s: 36 }) + Fl(380, 330, 450, 330, encre, 7) +
  Bx(460, 275, 300, 110, lilas, violet) + rangees([[610, 322, 'correction d'], [610, 366, 'float32']], { c: violet, s: 36 }) + Fl(610, 392, 610, 448, encre, 7) + Bx(360, 455, 400, 110, ciel, bleu) + rangees([[560, 502, 'add d to x̂'], [560, 546, 'float64']], { c: bleu, s: 36 }) + Ch([[350, 510], [200, 510], [200, 420]], encre, 7) + Fl(200, 440, 200, 394, encre, 7);
{
  const E = {2: [0.0000032, 1.8e-12, 3.3e-15, 4e-15, 3.6e-15], 4: [0.00012, 1e-10, 1.8e-13, 1.4e-13, 3.2e-13], 6: [0.0031, 1.9e-7, 3.5e-11, 3.3e-11, 1.8e-11], 8: [0.86, 0.0046, 0.000013, 7.3e-8, 2e-9], 10: [32, 470, 5600, 65000, 770000]}, X = (k) => 110 + k * 125, Y = (e) => 480 - ((Math.log10(Math.max(e, 1e-16)) + 16) / 22) * 380, co = { 2: vert, 4: bleu, 6: violet, 8: encre, 10: rouge };
  A['21-limite'] = titre('each correction helps, unless κ is too big', 36) + Lg(110, 100, 110, 480, encre, 5) + Lg(110, 480, 650, 480, encre, 5) + Lg(110, Y(1e-6), 650, Y(1e-6), gris, 4, '14 10') +
    Object.entries(E).map(([p, v]) => Ch(v.map((e, k) => [X(k), Y(e)]), co[p], 6) + v.map((e, k) => Pt(X(k), Y(e), co[p], 8)).join('')).join('') +
    `<text font-size="32" font-weight="700">${Object.entries(E).map(([p, v]) => `<tspan x="665" y="${r(Y(v[4]) + 11 + ({ 2: 10, 4: 3, 6: -3, 8: -10 }[p] ?? 0))}" fill="${co[p]}">κ=10${{ 2: '²', 4: '⁴', 6: '⁶', 8: '⁸', 10: '¹⁰' }[p]}</tspan>`).join('')}</text>` +
    rangees([[100, Y(1) + 11, '1'], [100, Y(1e-6) + 11, '10⁻⁶'], [100, Y(1e-16) + 2, '10⁻¹⁶']], { ...G, c: gris, s: 28 }) + rangees([0, 1, 2, 3, 4].map((k) => [X(k), 515, k]), { c: gris, s: 30 }) + T(380, 568, 'number of corrections', { c: gris, s: 34 });
}
A['22-gain'] = titre('8,000 unknowns') + T(40, 130, 'LU in float32, billion operations', { ...S, c: violet, s: 36 }) + barre(40, 150, 720, 70, violet, lilas) + T(400, 200, '341', { c: violet, s: 42 }) + T(40, 275, '3 corrections', { ...S, c: bleu, s: 36 }) + Bx(40, 295, 4, 70, bleu, 'none', 0) + T(60, 345, '0.8', { ...S, c: bleu, s: 42 }) + Lg(40, 395, 760, 395, clair, 4) +
  rangees([[40, 450, 'error before'], [40, 505, 'after 3 corrections', vert], [40, 560, 'all in float64', bleu]], { ...S, s: 36 }) + rangees([[760, 450, '3 × 10⁻³'], [760, 505, '7 × 10⁻¹²', vert], [760, 560, '5 × 10⁻¹²', bleu]], { ...G, s: 36 });
{
  const l = [['CUDA', 'NVIDIA', 1], ['CuPy', 'NVIDIA, AMD (trial)', 1], ['Kokkos', 'NVIDIA, AMD, Intel, CPU', 0], ['SYCL', 'depends on compiler', 0], ['OpenMP', 'depends on compiler', 0]];
  A['23-couches'] = titre('one source, several machines') + l.map(([, , e], k) => Bx(30, 95 + k * 88, 740, 76, e ? menthe : '#fff', e ? vert : clair, 10)).join('') + rangees(l.map(([a], k) => [50, 145 + k * 88, a]), { ...S, s: 38 }) + rangees(l.map(([, b], k) => [220, 145 + k * 88, b, gris]), { ...S, s: 34 }) + rangees([[700, 145, 'tried'], [700, 233, 'tried']], { c: vert, s: 32 }) + T(400, 580, 'white rows: not tried here', { c: gris, s: 32 });
}
A['24-directive'] = titre('the plain loop, plus one directive', 42) + prog(20, 100, 760, 395, [
  [0, '#pragma omp target teams \\', vert], [1, 'distribute parallel for collapse(2) \\', vert], [1, 'map(to: T[0:s]) map(tofrom: N[0:s])', rouge], [0, 'for (int i = 1; i < m - 1; ++i)'], [1, 'for (int j = 1; j < n - 1; ++j)'], [2, 'N[i*n + j] = T[i*n + j] + r * (...);'],
], 30, 58) + T(400, 560, 'one step only; shown, not tried', { c: gris, s: 38 });
{
  const u = 190;
  A['25-portabilite'] = titre('same numbers, two shapes of block', 42) + `<path d="${Array.from({ length: 8 }, (_, y) => Array.from({ length: 32 }, (_, x) => `M${40 + x * 8} ${115 + y * 12}h6v9h-6z`).join('')).join('')}" fill="${vert}"/>` + T(320, 175, '32 × 8 threads', { ...S, c: vert, s: 38 }) + barre(40, 225, u, 70, vert, menthe) + T(54 + u, 273, 'one step', { ...S, c: vert, s: 40 }) +
    Lg(40, 325, 760, 325, clair, 4) + `<path d="${Array.from({ length: 34 }, (_, y) => `M40 ${345 + y * 5}h6v3.6h-6z`).join('')}" fill="${rouge}"/>` + T(80, 440, '1 × 256 threads', { ...S, c: rouge, s: 38 }) + barre(80, 465, 3 * u, 70, rouge, peche) + T(365, 513, 'about 3 times longer', { c: rouge, s: 40 });
}
{
  const mem = (o) => (16e6 * o) / M.triade / 1e6, u = 440 / Math.max(M.g8[4000], mem(16));
  A['16-toit'] = titre('moving the bytes, and the best step, in ms', 38) + Lg(40, 305, 760, 305, clair, 4) + T(40, 130, 'float64, 16 bytes per node', { ...S, s: 36 }) + T(40, 360, 'float32, 8 bytes per node', { ...S, s: 36 }) + T(400, 565, '4,000 × 4,000 nodes', { c: gris, s: 34 }) +
    barres([[150, mem(16), 'memory', gris, clair, 2], [218, M.g8[4000], 'best run', vert, menthe, 2]], u, 215) + barres([[380, mem(8), 'memory', gris, clair, 2], [448, M.g4[4000], 'best run', vert, menthe, 2]], u, 215);
}
{
  const l = [['100 × 100 nodes', 'processor', bleu, ciel], ['ordinary trip at every step', 'processor', bleu, ciel], ['big plate, data stays', 'card, × 10 to 20', vert, menthe], ['the same, in float32', 'card, about × 20', vert, menthe]];
  A['26-reponse'] = titre('who wins? it depends') + l.map(([, , c, f], k) => Bx(30, 100 + k * 118, 740, 100, f, c)).join('') + rangees(l.map(([a], k) => [50, 162 + k * 118, a]), { ...S, s: 33 }) + rangees(l.map(([, b, c], k) => [750, 162 + k * 118, b, c]), { ...G, s: 36 });
}
export default A;
