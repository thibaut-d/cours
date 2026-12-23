import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, Code, boite, repere, repereLog, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';
import { multiplier, toit } from '../../src/lib/simulateurs/lecons/mesurer-la-performance.ts';

// Couleurs : lecture par lignes et bon choix en vert, lecture par colonnes et défauts en rouge, ligne de cache en bleu,
// bloc en violet. Les durées en ms et en s sont des mesures notées (décembre 2026), pas des calculs du script.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const rangees = (cases, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${cases.map(([x, y, v, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${v}</tspan>`).join('')}</text>`;
const case_ = (x, y, l, h, f = '#fff', b = gris) => `<rect x="${r(x)}" y="${r(y)}" width="${r(l)}" height="${r(h)}" rx="5" fill="${f}" stroke="${b}" stroke-width="3"/>`;
const grille = (x, y, n, m, p, f = () => '#fff', b = clair) => {
  let s = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += case_(x + j * p, y + i * p, p - 5, p - 5, f(i, j), b);
  return s;
};
const nb = (v) => v.toLocaleString('en');
const titre = (t, s = 44) => T(400, 60, t, { s });

{ // deux ordres
  const p = 48, y = 130, g = (x) => grille(x, y, 6, 6, p);
  const milieu = (k) => k * p + p / 2 - 2;
  A['01-deux-ordres'] = titre('same numbers, same sum') + g(65) + g(450) +
    [0, 1, 2, 3, 4, 5].map((k) => Fl(75, y + milieu(k), 342, y + milieu(k), vert, 6) + Fl(450 + milieu(k), y + 10, 450 + milieu(k), y + 277, rouge, 6)).join('') +
    T(206, 470, 'row by row', { c: vert, s: 38 }) + T(591, 470, 'column by column', { c: rouge, s: 38 }) + T(206, 545, '80 ms', { c: vert, s: 58 }) + T(591, 545, '600 ms', { c: rouge, s: 58 });
}
{ // échauffement : copie dans un tableau neuf
  const v = [108, 59, 57, 58, 55], h = (x) => x * 3;
  A['02-repeter'] = titre('five runs of the same copy') + Lg(90, 470, 720, 470, gris, 4) +
    v.map((x, i) => Bx(110 + i * 122, 470 - h(x), 86, h(x), i === 0 ? peche : i === 4 ? menthe : ciel, i === 0 ? rouge : i === 4 ? vert : bleu, 6)).join('') +
    T(153, 455 - h(v[0]), '108', { c: rouge, s: 38 }) + rangees(v.slice(1).map((x, i) => [275 + i * 122, 455 - h(x), String(x), i === 3 ? vert : bleu]), { s: 38 }) + rangees(v.map((_, i) => [153 + i * 122, 512, String(i + 1)]), { s: 32 }) +
    T(215, 215, 'warm-up, in ms', { ...S, c: rouge, s: 36 }) + T(400, 572, 'keep the shortest: 55 ms', { c: vert, s: 38 });
}
{ // taille réaliste
  const R = repere(0, 8600, 0, 8.5, { x: 95, y: 130, l: 650, h: 350 }), v = [[1000, 1.1], [2000, 3.2], [3000, 4.4], [4000, 6], [8000, 7.3]];
  A['03-taille'] = titre('how many times slower by columns?', 40) + Lg(95, R.Y(1), 745, R.Y(1), clair, 4, '10 10') + R.axes + Ch(v.map((p) => R.p(...p)), rouge, 5) + v.map((p) => Pt(...R.p(...p), rouge, 12)).join('') +
    rangees([[R.X(1000) + 42, R.Y(1.1) - 12, '× 1.1'], [R.X(4000) + 5, R.Y(6) + 48, '× 6'], [R.X(8000) - 45, R.Y(7.3) - 26, '× 7.3']], { c: rouge, s: 38, a: 'start' }) +
    rangees([2000, 4000, 8000].map((x) => [R.X(x), 520, nb(x)]), { s: 32 }) + T(80, R.Y(1) + 12, '1', { ...G, s: 32 }) + T(400, 575, 'side of the table, in numbers', { s: 34 });
}
{ // profil
  const v = [['par_colonnes', 3.77, rouge, peche], ['lire', 1.54, bleu, ciel], ['corriger', 0.854, violet, lilas]];
  A['04-profil'] = titre('where do the 6.3 s go?') + v.map(([n, x, c, f], i) => Code(50, 150 + i * 125, n, { c, s: 36 }) + Bx(50, 166 + i * 125, x * 125, 56, f, c, 6) + T(66 + x * 125, 207 + i * 125, `${x.toFixed(1)} s`, { ...S, c, s: 40 })).join('') +
    T(400, 552, 'aim at the longest bar first', { c: rouge, s: 40 });
}
{ // temps propre et cumulé
  const l = (y, n, a, b, f) => Bx(30, y, 740, 90, f, clair, 10) + Code(50, y + 57, n, { s: 34 }) + rangees([[470, y + 58, a], [670, y + 58, b]], { s: 38 });
  A['05-temps'] = titre('own time, cumulative time') + rangees([[470, 140, 'tottime', bleu], [670, 140, 'cumtime', violet]], { s: 36 }) + l(165, 'bilan', '0.14 s', '6.30 s', '#f1f5fb') + l(270, 'par_colonnes', '0.04 s', '3.77 s', peche) + l(375, 'NumPy sums', '3.68 s', '3.68 s', '#f1f5fb') + T(400, 550, 'the wait is inside the sums', { c: rouge, s: 40 });
}
{ // gain possible
  // Les deux profils n’ont pas le même reste : 6,30 − 3,77 = 2,53 s et 2,87 − 0,58 = 2,29 s.
  const u = 95, l = (y, t, a, reste, b, c, f) => T(50, y - 16, t, { ...S, s: 36 }) + Bx(50, y, reste * u, 66, ciel, bleu, 6) + (b ? Bx(50 + reste * u, y, b * u, 66, f, c, 6) : '') + T(66 + (reste + b) * u, y + 46, a, { ...S, s: 40 });
  A['06-gain'] = titre('how much can you win?') + l(160, 'by columns', '6.3 s', 2.53, 3.77, rouge, peche) + l(305, 'by rows', '2.9 s', 2.29, 0.58, vert, menthe) + l(450, 'if these sums took no time', '2.5 s', 2.53, 0) + T(400, 575, 'blue: everything else', { c: bleu, s: 34 });
}
{ // hiérarchie
  const v = [['L1', 'tens of kB', '2 ns', 380], ['L2', 'hundreds of kB', '5 ns', 450], ['L3', 'megabytes', '20 ns', 510], ['RAM', 'gigabytes', '100 ns', 570]];
  A['07-hierarchie'] = titre('bigger means further away') + v.map(([, , , l], i) => Bx(50, 100 + i * 110, l, 92, i === 3 ? '#f1f5fb' : ciel, i === 3 ? gris : bleu, 10)).join('') +
    rangees(v.map(([n], i) => [70, 160 + i * 110, n, i === 3 ? encre : bleu]), { a: 'start', s: 40 }) + rangees(v.map(([, t], i) => [185, 158 + i * 110, t]), { a: 'start', s: 30 }) + rangees(v.map(([, , t], i) => [760, 160 + i * 110, t]), { a: 'end', s: 40 }) + T(400, 575, 'time to get one number (2021)', { s: 34 });
}
{ // ligne de cache
  const p = 45, ligne = (y, c, f, d) => Array.from({ length: 8 }, (_, i) => case_(40 + (d + i) * p, y, p - 5, 52, f(i), c)).join('');
  A['08-ligne'] = titre('ask for one, get eight') + T(40, 130, 'main memory', { ...S, s: 34 }) + ligne(150, gris, () => '#fff', 0) + ligne(150, bleu, (i) => (i === 2 ? rouge : ciel), 8) + Bx(394, 140, 368, 72, 'none', bleu, 10) + Fl(578, 222, 578, 322, bleu, 9) +
    T(556, 285, 'one cache line', { ...G, c: bleu, s: 34 }) + Bx(394, 330, 368, 72, 'none', bleu, 10) + ligne(340, bleu, (i) => (i === 2 ? rouge : ciel), 8) + T(370, 380, 'cache', { ...G, s: 34 }) + T(400, 490, 'the red number was asked for', { c: rouge, s: 38 }) + T(400, 550, '8 numbers × 8 bytes = 64 bytes', { s: 38 });
}
{ // défauts : A B A C A B, deux places
  const suite = 'ABACAB', garde = [['A', ''], ['B', 'A'], ['A', 'B'], ['C', 'A'], ['A', 'C'], ['B', 'A']], ok = [0, 0, 1, 0, 1, 0], x = (i) => 240 + i * 96;
  A['09-defaut'] = titre('a cache with room for two lines', 40) + T(165, 165, 'read', { ...G, s: 36 }) + rangees([...suite].map((c, i) => [x(i), 168, c]), { s: 46 }) + T(165, 295, 'kept', { ...G, s: 36 }) +
    garde.map((g, i) => case_(x(i) - 36, 215, 72, 60, ok[i] ? menthe : peche, ok[i] ? vert : rouge) + case_(x(i) - 36, 283, 72, 60, g[1] ? ciel : '#fff', bleu)).join('') + rangees(garde.flatMap((g, i) => [[x(i), 259, g[0]], [x(i), 327, g[1]]]), { s: 38 }) +
    rangees(ok.map((k, i) => [x(i), 405, k ? 'hit' : 'miss', k ? vert : rouge]), { s: 34 }) + T(400, 495, '4 misses, 2 hits', { s: 44 }) + T(400, 555, 'the line unused for longest leaves', { s: 36 });
}
{ // localité
  const rang = (y, f) => Array.from({ length: 12 }, (_, i) => case_(70 + i * 55, y, 48, 52, f(i), gris)).join('');
  A['10-localite'] = titre('two good habits') + T(400, 135, 'in time: use it again soon', { c: violet, s: 38 }) + rang(160, (i) => (i === 4 ? lilas : '#fff')) + `<path d="M285 220C230 320 370 320 325 236" fill="none" stroke="${violet}" stroke-width="7" stroke-linecap="round"/>` + `<path d="M314 216L306 246L340 238Z" fill="${violet}"/>` +
    T(400, 385, 'in space: read its neighbours', { c: vert, s: 38 }) + rang(410, (i) => (i > 3 && i < 10 ? menthe : '#fff')) + Fl(295, 495, 615, 495, vert, 8) + T(400, 565, 'same count, fewer trips', { s: 38 });
}
{ // rangement
  const coul = [ciel, menthe, lilas], M = (x, y) => [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => case_(x + j * 62, y + i * 56, 56, 50, coul[i], gris)).join('')).join('') + rangees([0, 1, 2].flatMap((i) => [0, 1, 2, 3].map((j) => [x + j * 62 + 28, y + i * 56 + 37, String(4 * i + j)])), { s: 32 });
  const ruban = (y, v) => v.map((k, i) => case_(40 + i * 60, y, 54, 54, coul[Math.floor(k / 4)], gris)).join('') + rangees(v.map((k, i) => [67 + i * 60, y + 39, String(k)]), { s: 32 });
  A['11-rangement'] = titre('one table, two ways to line it up', 40) + M(277, 95) + T(40, 330, 'C order: row after row', { ...S, s: 36 }) + ruban(348, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) + T(40, 465, 'Fortran order: column after column', { ...S, s: 36 }) + ruban(483, [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11]) + T(400, 585, 'memory is one long ribbon', { s: 32 });
}
{ // enjambée
  A['12-enjambee'] = titre('how far is the next number?', 42) + Array.from({ length: 13 }, (_, i) => (i > 6 && i < 9 ? '' : case_(40 + i * 56, 270, 50, 60, i === 1 ? encre : i === 2 ? menthe : i === 11 ? peche : '#fff', gris))).join('') + T(490, 310, '…', { s: 44 }) +
    `<path d="M121 262C125 190 175 190 177 240" fill="none" stroke="${vert}" stroke-width="7"/><path d="M177 262L163 234H191Z" fill="${vert}"/>` + T(60, 155, 'next in the row: 8 bytes', { ...S, c: vert, s: 38 }) +
    `<path d="M121 340C200 470 610 470 678 366" fill="none" stroke="${rouge}" stroke-width="7"/><path d="M682 340L660 366L690 374Z" fill="${rouge}"/>` + T(400, 495, 'next in the column: 64,000 bytes', { c: rouge, s: 38 }) + T(400, 560, '8,000 columns, C order', { s: 36 });
}
{ // question du simulateur
  const p = 25;
  A['13-sens'] = titre('16 × 16 numbers, 8 cache lines', 42) + grille(60, 110, 16, 16, p, (i, j) => (j < 8 ? ciel : '#fff'), '#b9c6d8') + Fl(70, 95, 455, 95, vert, 7) + Fl(38, 118, 38, 505, rouge, 7) + T(625, 190, 'by rows:', { c: vert, s: 40 }) + T(625, 245, '32 misses', { c: vert, s: 44 }) + T(625, 350, 'by columns:', { c: rouge, s: 40 }) + T(625, 415, '?', { c: rouge, s: 70 }) + T(400, 570, 'stored row after row', { s: 36 });
}
{ // une colonne et le cache
  const p = 24;
  A['14-colonne'] = titre('one column touches many lines', 42) + Array.from({ length: 16 }, (_, i) => Bx(60, 110 + i * p, 190, p - 5, ciel, 'none', 4) + Bx(60, 110 + i * p, 24, p - 5, rouge, 'none', 4)).join('') + T(155, 540, '16 lines to read', { c: rouge, s: 36 }) + Fl(290, 300, 430, 300) + Array.from({ length: 8 }, (_, i) => case_(470, 200 + i * 28, 210, 23, ciel, bleu)).join('') + T(575, 175, 'cache', { c: bleu, s: 40 }) + T(575, 480, '8 places', { c: bleu, s: 40 });
}
{ // réponse
  const b = (x, v, c, f) => Bx(x, 450 - v * 38, 100, v * 38, f, c, 6);
  A['15-dix-fois'] = titre('the size decides') + Lg(80, 450, 720, 450, gris, 4) + b(120, 1, vert, menthe) + b(235, 1.1, rouge, peche) + b(470, 1, vert, menthe) + b(585, 7.3, rouge, peche) + rangees([[170, 400, '1', vert], [285, 396, '1.1', rouge], [520, 400, '1', vert]], { s: 40 }) + T(635, 160, '7.3', { c: rouge, s: 40 }) + rangees([[228, 497, '8 MB'], [578, 497, '512 MB']], { s: 40 }) + T(228, 540, 'fits in L3', { s: 34 }) + T(578, 540, 'does not fit', { s: 34 }) + T(110, 170, 'green: by rows', { ...S, c: vert, s: 34 }) + T(110, 212, 'red: by columns', { ...S, c: rouge, s: 34 }) + T(400, 588, 'time, compared with rows', { s: 32 });
}
{ // conflits
  const ens = (x, f) => Array.from({ length: 8 }, (_, i) => case_(x, 175 + i * 36, 230, 30, f(i) ? (f(i) === 2 ? peche : menthe) : '#fff', f(i) === 2 ? rouge : bleu)).join('');
  A['16-conflits'] = titre('where may a line go?') + T(200, 140, '4,096 columns', { c: rouge, s: 38 }) + T(600, 140, '4,104 columns', { c: vert, s: 38 }) + ens(85, (i) => (i === 3 ? 2 : 0)) + ens(485, () => 1) + T(200, 510, '4,800 misses', { c: rouge, s: 42 }) + T(600, 510, '600 misses', { c: vert, s: 42 }) + T(200, 555, 'all in one set', { s: 32 }) + T(600, 555, 'spread over the sets', { s: 32 });
}
{ // NumPy choisit
  A['17-numpy'] = titre('8,000 column sums, two ways', 42) + Code(50, 160, 'for j: A[:, j].sum()', { c: rouge, s: 36 }) + Bx(50, 185, 560, 80, peche, rouge, 6) + T(628, 240, '600 ms', { ...S, c: rouge, s: 40 }) + Code(50, 360, 'A.sum(axis=0)', { c: vert, s: 36 }) + Bx(50, 385, 28, 80, menthe, vert, 6) + T(98, 440, '30 ms', { ...S, c: vert, s: 40 }) + T(400, 555, 'say what you want, not the order', { s: 38 });
}
{ // transposer
  const p = 46, g = (x, f) => grille(x, 150, 6, 6, p, f, gris);
  A['18-transposer'] = titre('B is A turned over') + g(70, (i) => (i === 1 ? menthe : '#fff')) + g(455, (i, j) => (j === 1 ? peche : '#fff')) + Fl(80, 217, 335, 217, vert, 7) + Fl(522, 160, 522, 415, rouge, 7) + Fl(362, 285, 440, 285) + T(205, 480, 'read a row of A', { c: vert, s: 36 }) + T(590, 480, 'write a column of B', { c: rouge, s: 36 }) + T(400, 560, 'one of the two is always sideways', { s: 38 });
}
{ // blocs
  const p = 34, g = (x, t) => grille(x, 130, 8, 8, p, (i, j) => (t(i, j) === 0 ? lilas : t(i, j) === 1 ? ciel : '#fff'), '#b9c6d8') + [0, 1].map((i) => [0, 1].map((j) => Bx(x - 3 + j * 4 * p, 127 + i * 4 * p, 4 * p, 4 * p, 'none', violet, 4)).join('')).join('');
  const q = (i, j) => 2 * Math.floor(i / 4) + Math.floor(j / 4);
  const num = (x, v) => v.map((t, k) => [x + (k % 2) * 4 * p + 2 * p - 2, 130 + Math.floor(k / 2) * 4 * p + 2 * p + 14, t]);
  A['19-bloc'] = titre('turn it over, block by block', 42) + g(75, q) + g(450, (i, j) => q(j, i)) + Fl(365, 265, 432, 265) + rangees([...num(75, ['1', '2', '3', '4']), ...num(450, ['1', '3', '2', '4'])], { c: violet, s: 52 }) + rangees([[211, 460, 'A'], [586, 460, 'B']], { s: 44 }) + T(400, 545, 'finish one block, then move on', { c: violet, s: 40 });
}
{ // taille du bloc
  const p = 40, g = (x, f, k) => grille(x, 130, 8, 8, p, f, '#b9c6d8') + k;
  A['20-choisir-bloc'] = titre('what must stay in the cache?', 42) + g(50, (i) => (i === 2 ? menthe : i === 3 ? lilas : '#fff'), '') + g(430, () => ciel, '') + rangees([[208, 490, 'A: 1 line, then the next', vert], [588, 490, 'B: 8 lines', bleu]], { s: 32 }) + T(400, 560, '8 + 1 + 1 = 10 lines', { c: violet, s: 44 });
}
{ // mesure des blocs
  const v = [['no blocks', 556, gris, '#f1f5fb'], ['8 × 8', 1282, rouge, peche], ['16 × 16', 393, bleu, ciel], ['64 × 64', 161, vert, menthe]];
  A['21-mesure-bloc'] = titre('the same turn, timed') + v.map(([n, x, c, f], i) => Bx(235, 115 + i * 98, x * 0.26, 66, f, c, 6)).join('') + rangees(v.map(([n], i) => [215, 160 + i * 98, n]), { a: 'end', s: 36 }) + rangees(v.map(([, x, c], i) => [252 + x * 0.26, 160 + i * 98, `${nb(x)} ms`, c]), { a: 'start', s: 36 }) + T(400, 555, '8,000 × 8,000 numbers, NumPy', { s: 36 });
}
{ // produit
  const a = multiplier(64, 64, 32), b = multiplier(64, 8, 32);
  A['22-produit'] = titre('A @ B, 64 × 64 numbers') + T(50, 150, 'without blocks', { ...S, c: rouge, s: 38 }) + Bx(50, 170, 520, 80, peche, rouge, 6) + T(588, 224, nb(a), { ...S, c: rouge, s: 42 }) + T(50, 335, 'blocks of 8 × 8', { ...S, c: vert, s: 38 }) + Bx(50, 355, (520 * b) / a, 80, menthe, vert, 6) + T(85, 409, nb(b), { ...S, c: vert, s: 42 }) + T(400, 505, 'cache misses, 32 cache lines', { s: 36 }) + T(400, 560, 'same 262,144 multiplications', { s: 36 });
}
{ // intensité
  A['23-intensite'] = titre('how much work per byte?') + Array.from({ length: 8 }, (_, i) => case_(60 + i * 45, 170, 40, 60, ciel, bleu)).join('') + T(240, 280, 'one number: 8 bytes', { c: bleu, s: 34 }) + Fl(440, 200, 530, 200) + `<circle cx="620" cy="200" r="52" fill="${lilas}" stroke="${violet}" stroke-width="5"/>` + T(620, 218, '+', { c: violet, s: 56 }) + T(620, 295, '1 addition', { c: violet, s: 34 }) + T(400, 410, '1 ÷ 8 = 0.125', { s: 60 }) + T(400, 475, 'operations per byte', { s: 38 }) + T(400, 560, 'summing a big table, in order', { s: 36 });
}
// Le toit
const R = repereLog(0.01, 100, 0.1, 1000, { z: { x: 120, y: 100, l: 620, h: 385 } });
const toiture = (c = encre) => Ch([0.01, 5, 100].map((I) => R.p(I, toit(I) / 1e9)), c, 8);
const reperes = rangees([[108, R.Y(0.1) + 6, '0.1'], [108, R.Y(1) + 12, '1'], [108, R.Y(10) + 12, '10'], [108, R.Y(100) + 12, '100']], { a: 'end', s: 32 }) + rangees([0.01, 0.1, 1, 10, 100].map((x) => [R.X(x), 522, String(x)]), { s: 32 }) + T(430, 575, 'operations per byte, I', { s: 34 });
const fond = `<path d="M${[[0.01, 0.1], [0.01, 0.2], [5, 100], [100, 100], [100, 0.1]].map(([a, b]) => `${r(R.X(a))} ${r(R.Y(b))}`).join('L')}Z" fill="#f1f5fb"/>`;
A['24-toit'] = titre('billions of operations per second', 38) + fond + R.grille + R.axes + toiture() + Lg(R.X(5), R.Y(100), R.X(5), R.Y(0.1), violet, 4, '10 10') + `<g transform="rotate(-32 ${r(R.X(0.13))} ${r(R.Y(5.6))})">${T(R.X(0.13), R.Y(5.6), 'memory limit', { c: rouge, s: 34 })}</g>` + T(755, R.Y(170), 'calculation limit', { ...G, c: bleu, s: 34 }) + T(R.X(5) + 12, R.Y(0.25), 'I = 5', { ...S, c: violet, s: 34 }) + reperes;
{
  const k = [[1 / 64, rouge], [0.1125, bleu], [6, vert]];
  A['25-noyaux'] = titre('the most each one can reach', 42) + fond + R.grille + R.axes + toiture(gris) + k.map(([I, c]) => Lg(...R.p(I, 0.1), ...R.p(I, toit(I) / 1e9), c, 4, '8 9') + Pt(...R.p(I, toit(I) / 1e9), c, 15)).join('') +
    rangees([[R.X(0.1125) + 24, R.Y(2.25) + 24, 'rows, CSR', bleu], [R.X(6) + 14, R.Y(100) + 58, 'A @ B', vert]], { a: 'start', s: 36 }) + Lg(R.X(1 / 64) + 6, R.Y(0.3) - 95, R.X(1 / 64), R.Y(0.3) - 26, rouge, 4) + T(R.X(1 / 64) - 12, R.Y(0.3) - 107, 'columns', { ...S, c: rouge, s: 36 }) + reperes;
}
{ // décider
  A['26-decider'] = titre('which side of the corner?') + Ch([[60, 330], [400, 130], [740, 130]], encre, 9) + Lg(400, 130, 400, 540, violet, 4, '10 10') + T(215, 390, 'memory limits', { c: rouge, s: 38 }) + T(590, 230, 'calculation limits', { c: bleu, s: 38 }) + T(215, 445, 'move fewer bytes', { s: 34 }) + rangees([[590, 290, 'calculate less,'], [590, 335, 'or faster']], { s: 34 }) + T(215, 540, 'order, blocks, CSR', { c: rouge, s: 32 }) + T(590, 540, 'algorithm, library', { c: bleu, s: 32 });
}
{ // méthode
  const e = [['1  measure', encre, '#f1f5fb'], ['2  profile', rouge, peche], ['3  count', bleu, ciel], ['4  change one thing', violet, lilas], ['5  check the result', vert, menthe]];
  A['27-methode'] = titre('one round of speeding up', 42) + e.map(([t, c, f], i) => Bx(130, 92 + i * 86, 480, 66, f, c, 14) + T(160, 138 + i * 86, t, { ...S, c, s: 38 })).join('') + Lg(614, 469, 700, 469, encre, 7) + Lg(700, 469, 700, 125, encre, 7) + Fl(700, 125, 618, 125) + T(400, 565, 'stop when it is fast enough', { s: 38 });
}
export default A;
