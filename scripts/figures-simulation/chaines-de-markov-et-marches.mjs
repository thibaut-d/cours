import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, halo, repere, repereLog, cercle, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';
import { densiteNormale, binomiale, generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

// Couleurs : une molécule en bleu, lois en violet, départ et valeur attendue en vert, courant et ce qui trompe en rouge.
// Météo : soleil en pêche, nuages en gris clair, pluie en bleu ciel.
const N = JSON.parse(readFileSync('src/lib/simulateurs/references/chaines-de-markov-et-marches.json', 'utf8'));
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const courbe = (R, g, a, b, c = violet, e = 7) => Ch(suite(a, b, 160, (x) => R.p(x, g(x))), c, e);
const aire = (R, g, a, b, fond) => `<path d="M${r(R.X(a))} ${r(R.Y(0))}L${suite(a, b, 80, (x) => R.p(x, g(x)).map(r).join(' ')).join('L')}L${r(R.X(b))} ${r(R.Y(0))}Z" fill="${fond}"/>`;
const [SOL, NUA, PLU] = [[rouge, peche], [gris, '#eef1f6'], [bleu, ciel]];
const rond = (x, y, k, t, [c, f], s = 34) => `<circle cx="${x}" cy="${y}" r="${k}" fill="${f}" stroke="${c}" stroke-width="5"/>` + T(x, y + s * 0.35, t, { c, s });

// --- Chapitre 1 ---
{
  const X = (v) => 200 + v * 120, y = [150, 200, 250, 300], pos = [0, 1, 2, 1, 2];
  A['01-marche'] = titre('a coin decides each jump') + Lg(X(-1) - 40, 380, X(4) + 40, 380, gris, 5) +
    [-1, 0, 1, 2, 3, 4].map((v) => Lg(X(v), 370, X(v), 390, gris, 4) + T(X(v), 430, `${v}`.replace('-', '−'), { c: v === 0 ? vert : v === 2 ? bleu : encre })).join('') +
    y.map((h, i) => Fl(X(pos[i]), h, X(pos[i + 1]), h, pos[i + 1] > pos[i] ? bleu : rouge, 8)).join('') +
    Pt(X(0), 150, vert, 14) + Lg(X(0), 172, X(0), 366, vert, 3, '8 10') + Pt(X(2), 380, bleu, 15) + T(X(0) - 30, 162, 'start', { ...G, c: vert }) +
    T(400, 500, '+1 +1 −1 +1 = 2', { c: bleu, s: 48 }) + T(400, 565, 'position, in jump lengths Δx', { c: gris });
}
{
  const R = repere(0, 1000, -75, 75, { x: 60, y: 110, l: 670, h: 370 });
  const ligne = (t) => [[0, 0], ...t.map((v, i) => [(i + 1) * 10, v])].map((q) => R.p(...q));
  A['02-processus'] = titre('one walk, two views') + N.trajets.map((t, i) => (i ? Ch(ligne(t), '#b9c6d8', 3) : '')).join('') + Ch(ligne(N.trajets[0]), bleu, 5) +
    Lg(R.X(1000), 110, R.X(1000), 480, violet, 5) + N.trajets.map((t) => Pt(R.X(1000), R.Y(t[99]), violet, 10)).join('') + Pt(R.X(0), R.Y(0), vert, 11) +
    T(60, 525, '0', { s: 32 }) + T(730, 525, '1000', { s: 32 }) + T(395, 525, 'jumps', { c: gris, s: 32 }) +
    T(40, 580, 'blue: one trajectory', { ...S, c: bleu, s: 36 }) + T(760, 580, 'purple: one instant', { ...G, c: violet, s: 36 });
}
{
  const X = (v) => 400 + v * 10;
  A['03-etalement'] = titre('same start, different places') + Lg(400, 90, 400, 435, vert, 4) + N.nuages[0].dessin.map((v, i) => Pt(X(v), 95 + i * 3.4, bleu, 6)).join('') +
    T(400, 490, '100 jumps: spread about 10', { c: bleu, s: 40 }) + T(400, 560, 'and after 400 jumps?', { c: violet, s: 46 });
}
{
  const R = repere(0, 4.4, 0, 4.4, { x: 150, y: 90, l: 520, h: 290 });
  A['04-carres'] = titre('each jump adds 1 to the mean of X²') + [1, 2, 3, 4].map((v) => Bx(R.X(v) - 40, R.Y(v), 80, R.Y(0) - R.Y(v), lilas, violet, 0) + T(R.X(v), R.Y(v) + 42, `${v}`, { c: violet, s: 38 })).join('') + Lg(150, 380, 680, 380, gris, 4) +
    T(415, 422, 'after 1, 2, 3, 4 jumps', { c: gris, s: 34 }) +
    T(400, 500, '2 jumps: −2, 0, 0, 2', { c: bleu, s: 40 }) + T(400, 560, 'squares: 4, 0, 0, 4, mean 2', { c: violet, s: 40 });
}
{
  const l = [['mean position', 0, gris], ['mean distance', 25, vert], ['spread', 32, violet], ['farthest on the way', 39, bleu]];
  A['05-distances'] = titre('a thousand jumps, four answers') + Lg(60, 95, 60, 520, gris, 4) + l.map(([t, v, c], i) => T(75, 132 + i * 106, t, { ...S, c, s: 36 }) + (v ? Bx(62, 145 + i * 106, v * 15, 44, c, 'none', 4) : Lg(62, 167 + i * 106, 62, 180 + i * 106, c, 8)) + T(78 + v * 15, 180 + i * 106, `${v}`, { ...S, c, s: 38 })).join('') + T(400, 575, 'in jump lengths', { c: gris, s: 36 });
}
{
  const R = repere(-90, 170, 0, 0.0135, { x: 50, y: 130, l: 700, h: 320 }), g = (x) => densiteNormale(x, 40, 0.9992 * Math.sqrt(1000));
  A['06-biais'] = titre('52% to the right, after 1000 jumps', 42) + aire(R, g, -90, 0, peche) + courbe(R, (x) => densiteNormale(x, 0, Math.sqrt(1000)), -90, 170, '#b9c6d8', 5) + courbe(R, g, -90, 170, rouge) + Lg(50, 450, 750, 450, gris, 4) + Lg(R.X(0), 110, R.X(0), 450, vert, 4, '10 10') + Lg(R.X(40), 110, R.X(40), 450, rouge, 4, '10 10') +
    T(R.X(0), 492, 'start', { c: vert, s: 36 }) + T(R.X(40) + 8, 492, '40', { c: rouge, s: 38 }) + T(55, 160, 'no current', { ...S, c: gris, s: 36 }) + T(745, 160, 'current', { ...G, c: rouge, s: 36 }) + T(400, 565, '10% are still left of the start', { c: rouge, s: 42 });
}
{
  const s = Math.sqrt(1000), R = repere(-110, 110, 0, 0.0135, { x: 50, y: 110, l: 700, h: 330 }), g = (x) => densiteNormale(x, 0, s);
  A['07-reponse'] = titre('after a thousand collisions: a distribution', 36) + aire(R, g, -62, 62, lilas) + courbe(R, g, -110, 110) + Lg(50, 440, 750, 440, gris, 4) + [-62, 0, 62].map((v) => Lg(R.X(v), 440, R.X(v), 455, encre, 4) + T(R.X(v), 492, `${v}`.replace('-', '−'), { c: v ? encre : vert, s: 38 })).join('') +
    T(400, 340, '95%', { c: violet, s: 68 }) + T(745, 535, 'in jump lengths', { ...G, c: gris, s: 32 }) + T(400, 582, 'the exact place stays unknown', { s: 38 });
}

// --- Chapitre 2 ---
A['08-bilan'] = titre('to be here, come from next door') + boite(70, 110, 220, 110, '0.30', bleu, ciel, 50) + boite(510, 110, 220, 110, '0.10', bleu, ciel, 50) + T(180, 262, 'left', { c: gris, s: 36 }) + T(620, 262, 'right', { c: gris, s: 36 }) +
  Fl(240, 232, 335, 345, encre) + Fl(560, 232, 465, 345, encre) + T(335, 275, '½', { s: 46 }) + T(465, 275, '½', { s: 46 }) + boite(290, 355, 220, 110, '0.20', violet, lilas, 50) + T(270, 424, 'here', { ...G, c: gris, s: 36 }) + T(400, 560, 'no random draw in this sum', { s: 42 });
{
  const l = [[1, 'Δx = 1 µm', 'Δt = 0.75 ms'], [0.5, 'Δx = 0.5 µm', 'Δt = 0.19 ms'], [0.1, 'Δx = 0.1 µm', 'Δt = 0.0075 ms']];
  A['09-coefficient'] = titre('keep D fixed, shrink both') + l.map(([k, a, b], i) => Lg(50, 150 + i * 90, 50 + 100 * k, 150 + i * 90, bleu, 14) + T(175, 163 + i * 90, a, { ...S, c: bleu, s: 40 }) + T(455, 163 + i * 90, b, { ...S, c: violet, s: 40 })).join('') +
    Bx(150, 415, 500, 85, lilas, violet) + T(400, 472, 'D = Δx² / (2Δt)', { c: violet, s: 46 }) + T(400, 560, 'half the length, a quarter of the time', { s: 38 });
}
{
  const R = repere(-31, 31, 0, 0.088, { x: 50, y: 100, l: 700, h: 370 });
  A['10-cloche'] = titre('same distribution, from jumps to curve', 39) + suite(-30, 30, 30, (x) => { const v = Math.round(x), h = binomiale(100, 0.5, (100 + v) / 2); return Bx(R.X(v) - 9, R.Y(h), 18, R.Y(0) - R.Y(h), ciel, bleu, 0); }).join('') + courbe(R, (x) => 2 * densiteNormale(x, 0, 10), -31, 31, violet, 6) + Lg(50, 470, 750, 470, gris, 4) +
    [-30, 0, 30].map((v) => T(R.X(v), 512, `${v}`.replace('-', '−'), { s: 34 })).join('') + T(60, 150, 'bars: 100', { ...S, c: bleu, s: 34 }) + T(60, 192, 'jumps, exact', { ...S, c: bleu, s: 34 }) + T(740, 150, 'curve:', { ...G, c: violet, s: 34 }) + T(740, 192, 'diffusion', { ...G, c: violet, s: 34 }) + T(400, 570, 'position, in jump lengths', { c: gris, s: 34 });
}
{
  // Marche de 200 000 sauts : vue d’ensemble (un point sur 200), puis un centième de la durée (un point sur 2).
  const h = generateur(2026), x = [0];
  for (let i = 0; i < 200000; i++) x.push(x[i] + (h() < 0.5 ? 1 : -1));
  const vue = (x0, a, n, c) => { const v = suite(a, a + n, 1000, (i) => x[Math.round(i)]), [m, M] = [Math.min(...v), Math.max(...v)]; const k = 1500 * Math.sqrt(n / 200000), mid = (m + M) / 2; return { v, mid, k, svg: Ch(v.map((w, i) => [x0 + i * 0.33, 280 - ((w - mid) / k) * 330]), c, 3) }; };
  const g = vue(40, 0, 200000, bleu), d = vue(430, 120000, 2000, violet);
  const px = 40 + 0.6 * 330, py = 280 - ((d.mid - g.mid) / g.k) * 330;
  A['11-brownien'] = titre('zoom in: it stays jagged') + Bx(30, 100, 350, 360, 'none', clair, 8) + Bx(420, 100, 350, 360, 'none', violet, 8) + g.svg + d.svg + Bx(px - 9, py - 20, 22, 40, 'none', violet, 2) + Lg(px + 14, py - 20, 418, 104, violet, 3, '8 10') + Lg(px + 14, py + 20, 418, 456, violet, 3, '8 10') +
    T(205, 512, 'all of it', { c: bleu, s: 36 }) + T(595, 512, 'inside the frame', { c: violet, s: 36 }) + T(400, 572, 'time × 100, distance × 10', { s: 40 });
}
{
  const R = repere(-130, 150, 0, 0.0135, { x: 40, y: 200, l: 720, h: 290 }), s = Math.sqrt(1000);
  A['12-limites'] = titre('after a thousand jumps, three models', 40) + courbe(R, (x) => densiteNormale(x, 0, N.elan), -130, 150, violet) + courbe(R, (x) => densiteNormale(x, 0, s), -130, 150, bleu) + courbe(R, (x) => densiteNormale(x, 40, 0.9992 * s), -130, 150, rouge) + Lg(40, 490, 760, 490, gris, 4) +
    [[-100, '−100'], [0, '0'], [40, '40'], [100, '100']].map(([v, t]) => T(R.X(v), 530, t, { s: 32 })).join('') + T(40, 120, 'independent: spread 32', { ...S, c: bleu, s: 34 }) + T(40, 170, 'keeps momentum: 55', { ...S, c: violet, s: 34 }) + T(760, 170, 'current, 52%', { ...G, c: rouge, s: 34 }) + T(400, 580, 'position, in jump lengths', { c: gris, s: 32 });
}

// --- Chapitre 3 ---
{
  const boucle = (x, c) => `<path d="M${x - 30} 232C${x - 75} 120 ${x + 75} 120 ${x + 26} 222" fill="none" stroke="${c}" stroke-width="6"/><path transform="translate(${x + 24} 234) rotate(112)" d="M0 0L-26 -13V13Z" fill="${c}"/>`;
  const aller = (x1, x2, c, t) => Fl(x1, 300, x2, 300, c, 6) + T((x1 + x2) / 2, 282, t, { c, s: 36 }), retour = (x1, x2, c, t) => Fl(x1, 350, x2, 350, c, 6) + T((x1 + x2) / 2, 398, t, { c, s: 36 });
  A['13-etats'] = titre('tomorrow’s chances depend on today') + [[130, 'sun', SOL, '0.8'], [400, 'cloud', NUA, '0.4'], [670, 'rain', PLU, '0.8']].map(([x, t, c, v]) => boucle(x, c[0]) + rond(x, 325, 92, t, c, 44) + T(x, 128, v, { c: c[0], s: 38 })).join('') +
    aller(228, 302, rouge, '0.2') + retour(302, 228, gris, '0.4') + Fl(495, 283, 575, 283, gris, 6) + Fl(575, 367, 495, 367, bleu, 6) + T(535, 338, '0.2', { s: 36 });
}
{
  const ligne = (y, t, c) => boite(40, y, 170, 95, t, c[0], c[1], 40) + Fl(218, y + 47, 272, y + 47, gris) + boite(280, y, 190, 95, 'cloud', NUA[0], NUA[1], 40) + Fl(478, y + 47, 532, y + 47, gris) + T(650, y + 62, 'rain: 0.2', { c: bleu, s: 44 });
  A['14-propriete'] = titre('only today matters for tomorrow', 44) + T(125, 135, 'yesterday', { c: gris, s: 34 }) + T(375, 135, 'today', { c: gris, s: 34 }) + ligne(165, 'sun', SOL) + ligne(315, 'rain', PLU) + T(400, 520, 'same present, same chances', { c: violet, s: 46 });
}
{
  const M = [['0.8', '0.4', '0'], ['0.2', '0.4', '0.2'], ['0', '0.2', '0.8']], n = ['sun', 'cloud', 'rain'];
  const rang = (y, l, s) => T(290, y, l.map((v, j) => `<tspan x="${290 + j * 170}">${v}</tspan>`).join(''), { s });
  A['15-matrice'] = titre('column: today, row: tomorrow', 44) + Bx(385, 105, 150, 365, lilas, violet) + rang(150, n, 38) + n.map((t, j) => T(150, 235 + j * 95, t, { ...G, s: 38 })).join('') + M.map((l, i) => rang(238 + i * 95, l, 48)).join('') +
    Ch([[205, 175], [185, 175], [185, 455], [205, 455]], gris, 5) + Ch([[715, 175], [735, 175], [735, 455], [715, 455]], gris, 5) + T(400, 545, 'each column sums to 1', { c: violet, s: 44 });
}
{
  const u = [[1, 0, 0], [0.8, 0.2, 0], [0.72, 0.24, 0.04]], C = [SOL, NUA, PLU];
  A['16-avancer'] = titre('one multiplication, one day', 44) + u.map((l, i) => { const x0 = 35 + i * 265; return Lg(x0, 400, x0 + 195, 400, gris, 4) + l.map((v, j) => (v ? Bx(x0 + 8 + j * 63, 400 - 250 * v, 54, 250 * v, C[j][1], C[j][0], 0) : '')).join('') + T(x0 + 97, 445, `day ${i}`, { s: 38 }) + (i < 2 ? Fl(x0 + 200, 270, x0 + 262, 270, violet) + T(x0 + 231, 245, '× M', { c: violet, s: 34 }) : ''); }).join('') +
    T(400, 505, '(0.72, 0.24, 0.04) on day 2', { c: violet, s: 40 }) + T(400, 565, 'sun, cloud, rain', { c: gris, s: 38 });
}
{
  const X = (v) => 70 + 660 * v;
  A['17-simuler'] = titre('after cloud, one draw decides') + [[0, 0.4, 'sun', SOL], [0.4, 0.8, 'cloud', NUA], [0.8, 1, 'rain', PLU]].map(([a, b, t, [c, f]]) => Bx(X(a), 230, X(b) - X(a), 110, f, c, 0) + T(X((a + b) / 2), 299, t, { c, s: 42 })).join('') + ['0', '0.4', '0.8', '1'].map((v) => T(X(+v), 385, v, { s: 36 })).join('') +
    T(X(0.62), 130, 'U = 0.62', { c: violet, s: 46 }) + Fl(X(0.62), 150, X(0.62), 224, violet, 8) + T(400, 500, 'tomorrow: cloud, then repeat', { s: 46 });
}

// --- Chapitre 4 ---
{
  const [a, b] = N.pluie.meteo.map((l) => l[5]);
  const l = (y, t, v, c, f) => T(60, y, t, { ...S, c, s: 40 }) + Bx(60, y + 20, 600, 70, '#f1f5fb', clair, 4) + Bx(60, y + 20, 600 * v, 70, f, c, 4) + T(680, y + 70, `${Math.round(100 * v)}%`, { ...S, c, s: 42 });
  A['18-depart'] = titre('two starts, same rules') + T(400, 115, 'chance of rain on day 5', { c: gris, s: 38 }) + l(185, 'town A: rain on day 0', a, bleu, ciel) + l(335, 'town B: sun on day 0', b, rouge, peche) + T(400, 535, 'day 30: how big a gap?', { c: violet, s: 48 });
}
{
  const ech = (x1, x2, v) => Fl(x1, 205, x2, 205, vert, 6) + T((x1 + x2) / 2, 264, v, { c: vert, s: 42 }) + Fl(x2, 295, x1, 295, vert, 6);
  const b = (x, n, t, [c, f]) => Bx(x, 160, 160, 180, f, c) + T(x + 80, 240, n, { c, s: 60 }) + T(x + 80, 305, t, { c, s: 38 });
  A['19-stationnaire'] = titre('as many leave as arrive', 46) + b(35, '50', 'sun', SOL) + b(320, '25', 'cloud', NUA) + b(605, '25', 'rain', PLU) + ech(202, 313, '10') + ech(487, 598, '5') + T(400, 480, '100 towns, on average: totals unchanged', { s: 38 });
}
{
  const K = cercle(200, 260, 105), a = (i) => Math.PI / 2 - (2 * Math.PI * i) / 3;
  const vide = (x, y, k, [c, f]) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${f}" stroke="${c}" stroke-width="5"/>`;
  const paire = (x) => vide(x, 175, 42, [vert, menthe]) + vide(x, 335, 42, [vert, menthe]) + Fl(x - 14, 222, x - 14, 288, vert, 5) + Fl(x + 14, 288, x + 14, 222, vert, 5);
  A['20-conditions'] = titre('two ways to fail to converge') + [0, 1, 2].map((i) => K.arcFleche(a(i) - 0.5, a(i + 1) + 0.46, 105, rouge, 6) + vide(...K.p(a(i)), 40, [rouge, peche])).join('') + paire(500) + paire(690) + Lg(595, 120, 595, 390, gris, 4, '10 12') +
    T(200, 440, 'periodic', { c: rouge, s: 42 }) + T(200, 490, 'turns for ever', { s: 36 }) + T(595, 440, 'not irreducible', { c: vert, s: 42 }) + T(595, 490, 'the start decides', { s: 36 }) + T(400, 565, 'both remember the start', { c: violet, s: 42 });
}
{
  const l = [[1, 'stays: this is π', violet, lilas], [0.8, 'fades slowly', bleu, ciel], [0.2, 'gone at once', gris, '#eef1f6']];
  A['21-vitesse'] = titre('each day multiplies each piece') + l.map(([v, t, c, f], i) => { const y = 235 + i * 140; return T(40, y - 38, `× ${v}`, { ...S, c, s: 48 }) + suite(0, 5, 5, (n) => { const h = 100 * v ** Math.round(n); return h > 1.5 ? Bx(190 + 52 * n, y - h, 42, h, f, c, 0) : ''; }).join('') + Lg(180, y, 505, y, gris, 4) + T(525, y - 38, t, { ...S, c, s: i ? 36 : 32 }); }).join('') + T(343, 572, 'days 0 to 5', { c: gris, s: 36 });
}
{
  const R = repereLog(10, 10000, 0, 70, { ly: false, z: { x: 110, y: 95, l: 640, h: 390 } });
  A['22-part'] = titre('one town, followed for a long time', 42) + R.grille + R.axes + Lg(R.X(10), R.Y(25), R.X(10000), R.Y(25), vert, 5, '14 12') + Ch(N.parcours.map(([n, v]) => R.p(n, 100 * v)), bleu, 6) + N.parcours.map(([n, v]) => Pt(...R.p(n, 100 * v), bleu, 7)).join('') +
    [0, 25, 60].map((v) => T(98, R.Y(v) + 12, `${v}%`, { ...G, c: v === 25 ? vert : encre, s: 32 })).join('') + [['10', 10], ['100', 100], ['1,000', 1000], ['10,000', 10000]].map(([t, v]) => T(R.X(v), 528, t, { s: 34, a: v === 10000 ? 'end' : 'middle' })).join('') + halo(T(R.X(60), R.Y(58), 'share of rainy days', { ...S, c: bleu, s: 38 })) + T(430, 580, 'days', { c: gris, s: 36 });
}
A['23-boite'] = titre('a closed box ends up even', 44) + [['4', 100, '4 jumps'], ['20', 260, '20 jumps'], ['200', 420, '200 jumps']].map(([n, y, t]) => Bx(240, y, 520, 130, '#fff', gris, 0) + N.boite[n].map((v, i) => (v > 0 ? Bx(240 + i * 52, y + 130 - 300 * v, 52, 300 * v, ciel, bleu, 0) : '')).join('') + T(222, y + 80, t, { ...G, s: 36 })).join('') + T(500, 592, '10 cells, 10% each', { c: vert, s: 34 });

// --- Chapitre 5 ---
const arrivees = (() => { const h = generateur(2026), t = []; let s = 0; while (s < 30) t.push((s += -Math.log(1 - h()) / 0.8)); return t.filter((v) => v <= 30); })();
{
  const l = arrivees.filter((v) => v <= 15), R = repere(0, 15, 0, Math.max(15, l.length + 1), { x: 90, y: 95, l: 650, h: 390 });
  const pts = [[0, 0]]; l.forEach((t, i) => pts.push([t, i], [t, i + 1])); pts.push([15, l.length]);
  A['24-poisson'] = titre('one step per customer', 46) + R.axes + Ch([R.p(0, 0), R.p(15, 12)], vert, 5, '14 12') + Ch(pts.map((q) => R.p(...q)), bleu, 6) + T(110, 150, 'N(t)', { ...S, c: bleu, s: 48 }) + T(110, 205, 'mean: 0.8 × t', { ...S, c: vert, s: 38 }) + [0, 5, 10, 15].map((v) => T(R.X(v), 528, `${v}`)).join('') + [5, 10].map((v) => T(78, R.Y(v) + 12, `${v}`, { ...G })).join('') + T(415, 580, 'time (min)', { c: gris, s: 36 });
}
{
  const h = generateur(2026), p = []; let s = 0; while (s < 30) p.push((s += -Math.log(1 - h()) / 0.4));
  const X = (t) => 50 + (700 * t) / 30;
  const axe = (y) => Lg(50, y, 750, y, gris, 5);
  A['25-dispersion'] = titre('same rate, different dispersion', 44) + T(50, 135, 'one by one', { ...S, c: bleu, s: 40 }) + T(750, 135, 'ratio 1', { ...G, c: bleu, s: 44 }) + axe(205) + arrivees.map((t) => Pt(X(t), 205, bleu, 9)).join('') + T(50, 320, 'always in pairs', { ...S, c: rouge, s: 40 }) + T(750, 320, 'ratio 2', { ...G, c: rouge, s: 44 }) + axe(400) + p.filter((t) => t <= 30).map((t) => Pt(X(t), 390, rouge, 9) + Pt(X(t), 410, rouge, 9)).join('') +
    T(50, 465, '0', { s: 34 }) + T(750, 465, '30 min', { ...G, s: 34 }) + T(400, 555, 'ratio = variance / mean', { c: violet, s: 46 });
}
{
  const t = [70, 110, 190, 215, 270, 560, 610, 640, 730];
  A['26-attente'] = titre('you mostly land in the long gaps', 42) + Lg(40, 230, 760, 230, gris, 5) + Lg(270, 230, 560, 230, violet, 12) + t.map((x) => Pt(x, 230, bleu, 12)).join('') + T(440, 130, 'you', { c: rouge, s: 46 }) + Fl(440, 145, 440, 218, rouge, 8) + T(400, 330, 'on average:', { c: gris, s: 36 }) +
    [['a gap', '1.25 min', bleu], ['your gap', '2.5 min', violet], ['your wait', '1.25 min', rouge]].map(([a, b, c], i) => T(150, 405 + i * 70, a, { ...S, c, s: 44 }) + T(650, 405 + i * 70, b, { ...G, c, s: 44 })).join('');
}
{
  const R = repere(0, 365, 0, 44, { x: 80, y: 95, l: 670, h: 380 });
  A['27-seismes'] = titre('earthquakes of magnitude 6 or more, 2011', 37) + R.axes + N.seismes.jours.map((v, i) => (v ? Lg(R.X(i + 0.5), R.Y(0), R.X(i + 0.5), R.Y(v), v === 42 ? rouge : bleu, v === 42 ? 5 : 1.8) : '')).join('') + T(R.X(69.5) + 18, R.Y(42) + 25, '42 on 11 March', { ...S, c: rouge, s: 40 }) + T(R.X(110), R.Y(27), 'variance / mean: 9.2', { ...S, c: violet, s: 40 }) + T(R.X(110), R.Y(20), 'without that day: 1.13', { ...S, c: vert, s: 40 }) +
    T(68, R.Y(5) + 10, '5', { ...G }) + T(68, R.Y(40) + 10, '40', { ...G }) + [1, 365].map((v) => T(R.X(v), 520, `${v}`, { a: v === 1 ? 'middle' : 'end' })).join('') + T(415, 570, 'day of the year', { c: gris, s: 36 });
}

export default A;
