import { croisement, paires, tri } from '../../src/lib/simulateurs/lecons/algorithmes-et-cout.ts';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, halo, Code, Programme } from './outils.mjs';

// Couleurs de la leçon : méthode coûteuse ou piège en rouge, méthode économe en vert, donnée en bleu, résultat cherché en violet.
const F = {};
const pale = '#f1f5fb';
/** Plusieurs textes d’une même ligne dans un seul élément : [x, texte, couleur]. */
const L = (y, mots, { s = 34, a = 'middle' } = {}) =>
  `<text y="${r(y)}" font-size="${s}" text-anchor="${a}" font-weight="700">${mots.map(([x, t, c = encre]) => `<tspan x="${r(x)}" fill="${c}">${t}</tspan>`).join('')}</text>`;
/** Rangée de cases ; chaque case : [texte, trait, fond]. */
const rangee = (x, y, l, h, cases, s = 34) =>
  cases.map(([, c, f], i) => Bx(x + i * l, y, l - 6, h, f, c, 8)).join('') + L(y + h / 2 + s * 0.35, cases.map(([t, c], i) => [x + i * l + (l - 6) / 2, t, c === clair ? gris : c]), { s });
const rond = (x, y, k, c, f) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${f}" stroke="${c}" stroke-width="5"/>`;

// 1. Compter les opérations
{
  const ms = [90, 125, 88, 92, 59, 71, 90];
  F['01-operation'] = T(400, 60, 'same program, seven runs', { s: 44 }) + Lg(80, 370, 720, 370, gris, 4) +
    ms.map((v, i) => Bx(95 + i * 90, 370 - v * 1.7, 66, v * 1.7, peche, rouge, 4)).join('') + L(415, ms.map((v, i) => [128 + i * 90, v, rouge]), { s: 34 }) +
    T(400, 120, 'time in ms: it changes', { c: rouge, s: 36 }) + Bx(60, 455, 680, 100, menthe, vert) + T(400, 518, '499,500 comparisons, every time', { c: vert, s: 38 });
}
{
  const v = [20.4, 19.1, 21.5, 18.2, 19.4];
  const p = v.map((_, i) => { const u = Math.PI / 2 + (i * 2 * Math.PI) / 5; return [270 + 165 * Math.cos(u), 330 - 165 * Math.sin(u)]; });
  let traits = '';
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (!(i === 1 && j === 4)) traits += Lg(...p[i], ...p[j], gris, 4);
  F['02-paires'] = T(400, 60, 'compare every pair once', { s: 44 }) + traits + Lg(...p[1], ...p[4], violet, 12) + p.map(([x, y], i) => rond(x, y, 46, i === 1 || i === 4 ? violet : bleu, i === 1 || i === 4 ? lilas : ciel)).join('') +
    p.map(([x, y], i) => T(x, y + 12, v[i].toFixed(1), { c: i === 1 || i === 4 ? violet : bleu })).join('') +
    T(630, 260, '5 values', { s: 42 }) + T(630, 325, '10 pairs', { s: 42 }) + T(400, 565, 'closest pair: 19.1 and 19.4 °C', { c: violet, s: 38 });
}
{
  const g = (x, coul, t) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => { const [c, f] = coul(i, j); return Bx(x + j * 62, 140 + i * 62, 56, 56, f, c, 8); }).join('')).join('') + T(x + 90, 118, t, { s: 42 });
  const non = [clair, '#ffffff'];
  F['03-produit'] = T(400, 60, 'one box of the result, n = 3', { s: 42 }) + g(60, (i) => (i === 1 ? [bleu, ciel] : non), 'A') + g(310, (_, j) => (j === 2 ? [vert, menthe] : non), 'B') + g(560, (i, j) => (i === 1 && j === 2 ? [violet, lilas] : non), 'A @ B') +
    L(245, [[276, '@'], [525, '=']], { s: 48 }) + T(400, 400, '3 multiplications, 2 additions', { c: violet, s: 40 }) + T(400, 470, '9 boxes: 27 multiplications', { s: 40 }) + T(400, 530, 'and 18 additions', { s: 40 });
}
{
  const ligne = (y, k, t, c, f) => T(60, y - 16, t, { a: 'start', c, s: 36 }) + Array.from({ length: 8 }, (_, i) => Bx(60 + i * 86, y, 76, 62, i < k ? f : '#ffffff', i < k ? c : clair, 8)).join('');
  F['04-pire-cas'] = T(400, 60, 'how many boxes are read?', { s: 44 }) + ligne(150, 1, 'best case: 1', vert, menthe) + ligne(290, 8, 'worst case: 8', rouge, peche) + ligne(430, 4, 'average: 4.5', bleu, ciel) +
    Bx(60 + 4 * 86, 430, 38, 62, ciel, bleu, 8) + T(400, 560, 'one of these 8, all equally likely', { c: gris, s: 34 });
}

// 2. Classer les coûts
{
  const R = repere(0, 50, 0, 200, { x: 90, y: 100, l: 640, h: 380 });
  F['05-grand-o'] = Bx(R.X(20), 100, R.X(50) - R.X(20), 380, menthe, 'none', 0) + R.axes + Lg(...R.p(0, 0), ...R.p(50, 200), encre, 6, '16 12') + Lg(...R.p(0, 20), ...R.p(50, 170), rouge, 8) +
    Lg(R.X(20), 100, R.X(20), 480, vert, 4, '6 10') + T(400, 60, 'under the ceiling, from 20 on', { s: 42 }) + T(R.X(18), R.Y(150), 'ceiling: 4 · n', { a: 'end', s: 36 }) + T(R.X(49.5), R.Y(60), 'cost: 3 · n + 20', { c: rouge, a: 'end', s: 36 }) + L(525, [[R.X(0), '0'], [R.X(20), '20', vert], [R.X(50), '50']]) + T(400, 575, 'size n', { s: 36 });
}
{
  const ligne = (y, k) => Array.from({ length: 16 }, (_, i) => Bx(110 + i * 42, y, 37, 56, i >= 16 - k ? (k === 1 ? lilas : ciel) : '#ffffff', i >= 16 - k ? (k === 1 ? violet : bleu) : clair, 6)).join('') + T(85, y + 40, `${k}`, { a: 'end', c: k === 1 ? violet : bleu, s: 38 });
  F['06-recursivite'] = T(400, 60, 'half is thrown away each time', { s: 42 }) + [16, 8, 4, 2, 1].map((k, i) => ligne(100 + i * 80, k)).join('') + T(400, 545, '16 boxes: 4 comparisons', { s: 40 });
}
{
  const base = [5, 2, 8, 1, 7, 3, 6, 4];
  const niveaux = [1, 2, 4, 8].map((k) => { const s = []; for (let i = 0; i < 8; i += k) s.push(...base.slice(i, i + k).sort((a, b) => a - b)); return [k, s]; });
  F['07-tri-fusion'] = T(400, 60, 'merge sorted groups, two by two', { s: 42 }) + niveaux.map(([k, s], n) => {
    const y = 100 + n * 112, [c, f] = [[gris, pale], [bleu, ciel], [bleu, ciel], [vert, menthe]][n];
    return s.map((_, i) => Bx(90 + i * 66 + Math.floor(i / k) * 13, y, 60, 60, f, c, 8)).join('') + L(y + 43, s.map((t, i) => [120 + i * 66 + Math.floor(i / k) * 13, t, c]), { s: 38 }) + (n < 3 ? Fl(360, y + 66, 360, y + 106, gris, 5) : '');
  }).join('') + T(400, 560, '3 rounds, because 8 = 2 × 2 × 2', { s: 38 });
}
{
  const g = (10 * Math.log2(10000)) / Math.log2(1000);
  const l = [['n', 10, '10 s', vert, menthe], ['n · log₂ n', g, '13 s', vert, menthe], ['n²', 100, '1 min 40 s', rouge, peche], ['n³', 1000, '16 min 40 s', rouge, peche]];
  F['08-dix-fois'] = T(400, 60, 'from 1,000 to 10,000 values', { s: 42 }) + L(120, [[130, 'cost'], [400, 'factor'], [640, '1 s becomes']], { s: 34 }) +
    l.map(([, , , c, f], i) => Bx(30, 145 + i * 100, 740, 84, f, c, 12)).join('') + l.map(([n, k, t, c], i) => L(200 + i * 100, [[130, n], [400, `× ${Math.round(k).toLocaleString('en')}`, c], [640, t, c]], { s: 38 })).join('') + T(400, 580, 'bigger power, bigger jump', { c: gris, s: 34 });
}
{
  const x = [90, 190, 290, 390, 490, 590, 690];
  const arcs = x.flatMap((a, i) => x.slice(i + 1).map((b) => `<path d="M${a} 270Q${(a + b) / 2} ${270 - (b - a) * 0.55} ${b} 270" fill="none" stroke="${rouge}" stroke-width="4"/>`)).join('');
  F['09-croisement'] = T(400, 60, 'two ways to find the closest pair', { s: 40 }) + arcs + x.map((a) => Pt(a, 270, encre, 13)).join('') + T(400, 330, 'compare all pairs', { c: rouge, s: 38 }) +
    x.slice(1).map((b, i) => `<path d="M${x[i]} 460Q${(x[i] + b) / 2} 405 ${b} 460" fill="none" stroke="${vert}" stroke-width="6"/>`).join('') + x.map((a) => Pt(a, 460, encre, 13)).join('') + T(400, 520, 'sort, then compare neighbours', { c: vert, s: 38 }) + T(400, 575, 'which is cheaper for 100 values?', { s: 36 });
}
{
  const R = repereLog(10, 1e4, 10, 1e8, { z: { x: 100, y: 90, l: 630, h: 390 } });
  const n0 = croisement(20), k = suite(1, 4, 60, (e) => 10 ** e);
  F['10-constante'] = Bx(R.X(n0), 90, R.X(1e4) - R.X(n0), 390, menthe, 'none', 0) + R.grille + R.axes + Ch(k.map((n) => R.p(n, paires(n))), rouge, 8) + Ch(k.map((n) => R.p(n, tri(n, 20))), vert, 8) + Pt(...R.p(n0, paires(n0)), encre, 14) +
    T(400, 56, 'the lower curve wins', { s: 42 }) + T(R.X(280), R.Y(1.6e7), 'all pairs', { c: rouge, s: 38, a: 'end' }) + Lg(R.X(290), R.Y(2e7), R.X(1900), R.Y(3e6), rouge, 3) + T(R.X(9500), R.Y(1.6e4), 'sort first', { c: vert, s: 38, a: 'end' }) + T(R.X(n0) + 24, R.Y(1.7e3), 'n ≈ 337', { s: 38, a: 'start' }) +
    L(525, [[R.X(10), '10'], [R.X(100), '100'], [R.X(1000), '1,000'], [R.X(1e4) - 20, '10,000']]) + T(400, 580, 'number of values n', { s: 36 }) + `<text font-size="34" font-weight="700" text-anchor="end" fill="${encre}"><tspan x="90" y="${r(R.Y(1e2) + 12)}">10²</tspan><tspan x="90" y="${r(R.Y(1e5) + 12)}">10⁵</tspan><tspan x="90" y="${r(R.Y(1e8) + 22)}">10⁸</tspan></text>`;
}
{
  // Arbre des appels de F(5) : chaque feuille reçoit sa place, chaque nœud le milieu de ses enfants.
  let place = 0;
  const arbre = (n, p) => {
    if (n < 2) return { n, p, x: 45 + 101 * place++, e: [] };
    const e = [arbre(n - 1, p + 1), arbre(n - 2, p + 1)];
    return { n, p, x: (e[0].x + e[1].x) / 2, e };
  };
  const a = arbre(5, 0), Y = (p) => 130 + p * 92, tous = [];
  const parcours = (q) => { tous.push(q); q.e.forEach(parcours); };
  parcours(a);
  F['11-appels'] = T(400, 60, 'F(5) calls F(4) and F(3), and so on', { s: 40 }) + tous.flatMap((q) => q.e.map((z) => Lg(q.x, Y(q.p), z.x, Y(z.p), gris, 4))).join('') + tous.map((q) => rond(q.x, Y(q.p), 32, q.n === 2 ? rouge : bleu, q.n === 2 ? peche : ciel)).join('') +
    [0, 1, 2, 3, 4].map((p) => L(Y(p) + 13, tous.filter((q) => q.p === p).map((q) => [q.x, q.n, q.n === 2 ? rouge : bleu]), { s: 38 })).join('') + T(560, 580, '15 calls; F(2) three times', { c: rouge, s: 36 });
}

// 3. Choisir la bonne structure
F['12-chercher'] = T(400, 62, 'is 7.3 in this list?', { s: 44 }) + rangee(40, 230, 122, 92, ['20.0', '10.5', '18.2', '11.0', '7.3', '5.7'].map((t, i) => [t, i < 4 ? bleu : i === 4 ? violet : clair, i < 4 ? ciel : i === 4 ? lilas : '#ffffff']), 38) +
  [0, 1, 2, 3].map((i) => `<path d="M${98 + i * 122} 215Q${159 + i * 122} 140 ${212 + i * 122} 205" fill="none" stroke="${encre}" stroke-width="5"/><path transform="translate(${218 + i * 122} 218) rotate(58)" d="M0 0L-24 -12V12Z" fill="${encre}"/>`).join('') + T(400, 415, 'read the boxes one after another', { s: 38 }) + T(400, 480, 'here, 5 comparisons', { c: violet, s: 40 }) + T(400, 550, 'n comparisons if it is absent', { c: rouge, s: 40 });
F['13-dictionnaire'] = L(62, [[210, 'dictionary', bleu], [610, 'set', vert]], { s: 44 }) + Lg(430, 40, 430, 480, clair, 4) + [['"A"', '20.0'], ['"B"', '20.4'], ['"C"', '19.6']].map(([k, v], i) => Bx(35, 120 + i * 110, 130, 80, '#ffffff', bleu, 10) + Fl(172, 160 + i * 110, 248, 160 + i * 110, bleu, 6) + Bx(255, 120 + i * 110, 140, 80, ciel, bleu, 10) + L(173 + i * 110, [[100, k, bleu], [325, v, bleu]], { s: 40 })).join('') +
  `<ellipse cx="615" cy="285" rx="155" ry="165" fill="${menthe}" stroke="${vert}" stroke-width="5"/>` + L(230, [[560, '"A"', vert], [675, '"C"', vert]], { s: 42 }) + T(615, 340, '"B"', { c: vert, s: 42 }) + L(515, [[210, 'a name gives a value'], [610, 'is it in or not?']], { s: 34 }) + T(400, 575, 'no place is given by a number', { c: gris, s: 34 });
{
  const v = { 0: 20, 3: 63, 5: 15, 7: 47, 8: 98 };
  F['14-hachage'] = T(400, 60, 'where is 47?', { s: 44 }) + Bx(170, 95, 460, 90, lilas, violet) + Code(400, 154, '47 % 10 = 7', { s: 44, c: violet, a: 'middle' }) + Fl(30 + 7 * 75 + 34, 195, 30 + 7 * 75 + 34, 290, violet, 8) +
    rangee(30, 300, 75, 90, Array.from({ length: 10 }, (_, i) => [v[i] ?? '', i === 7 ? violet : v[i] ? bleu : clair, i === 7 ? lilas : v[i] ? ciel : '#ffffff']), 38) + L(430, Array.from({ length: 10 }, (_, i) => [64 + i * 75, i, i === 7 ? violet : gris]), { s: 34 }) + T(400, 505, 'calculate the box, go straight there', { s: 38 }) + T(400, 565, '% gives the remainder', { c: gris, s: 36 });
}
{
  const bas = (x, k) => Array.from({ length: 6 }, (_, i) => Bx(x + i * 58, 400, 52, 26, pale, gris, 4) + Array.from({ length: k(i) }, (_, j) => Bx(x + i * 58 + 4, 356 - j * 42, 44, 36, k(0) > 1 ? peche : menthe, k(0) > 1 ? rouge : vert, 6)).join('')).join('');
  F['15-collisions'] = T(400, 60, 'six values, six boxes', { s: 44 }) + Lg(400, 100, 400, 520, clair, 4) + bas(30, () => 1) + bas(430, (i) => (i ? 0 : 6)) + L(480, [[200, 'one each', vert], [600, 'all in one box', rouge]], { s: 38 }) + L(530, [[200, 'at most 1 comparison', vert], [600, 'up to 6', rouge]], { s: 34 }) + T(400, 582, 'fast on average, not guaranteed', { s: 36 });
}
{
  const b = (y, v, neuf) => rangee(90, y, 125, 80, v.map((t, i) => [t, i === neuf ? violet : bleu, i === neuf ? lilas : ciel]), 38);
  F['16-debut'] = T(400, 60, 'add 9 to a list of four values', { s: 42 }) + T(90, 125, 'at the front: all move', { a: 'start', c: rouge, s: 36 }) + b(140, [4, 7, 1, 5], -1) + [0, 1, 2, 3].map((i) => Fl(150 + i * 125, 230, 260 + i * 125, 292, rouge, 6)).join('') + b(300, [9, 4, 7, 1, 5], 0) + T(90, 440, 'at the end: nothing moves', { a: 'start', c: vert, s: 36 }) + b(458, [4, 7, 1, 5, 9], 4);
}
{
  const l = [['1,000', 0.008, '8 MB', vert, menthe], ['10,000', 0.8, '800 MB', vert, menthe], ['100,000', 80, '80 GB', rouge, peche]];
  F['17-memoire'] = T(400, 60, 'a full table of n × n numbers', { s: 42 }) + L(125, [[150, 'n'], [370, 'numbers'], [630, 'memory']], { s: 36 }) + l.map(([, , , c, f], i) => Bx(40, 150 + i * 110, 720, 92, f, c, 12)).join('') +
    l.map(([n, , m, c], i) => L(210 + i * 110, [[150, n], [370, ['10⁶', '10⁸', '10¹⁰'][i]], [630, m, c]], { s: 44 })).join('') + T(400, 530, '8 bytes per number', { s: 38 }) + T(400, 580, 'n × 10, memory × 100', { c: rouge, s: 38 });
}

// 4. Files de priorité et graphes
F['18-file'] = T(400, 60, 'the earliest time comes out first', { s: 42 }) + `<path d="M70 150V430Q70 470 110 470H390Q430 470 430 430V150" fill="${pale}" stroke="${encre}" stroke-width="6"/>` +
  [[95, 190, '4.0'], [265, 220, '1.5'], [110, 340, '0.0'], [275, 360, '0.5']].map(([x, y, t]) => { const c = t === '0.0'; return Bx(x, y, 135, 76, c ? lilas : ciel, c ? violet : bleu) + T(x + 67, y + 51, t, { c: c ? violet : bleu, s: 42 }); }).join('') + Fl(450, 378, 545, 378, violet, 8) + Bx(560, 340, 190, 76, lilas, violet) + T(655, 392, '0.0 min', { c: violet, s: 42 }) + T(250, 530, 'any order inside', { s: 36 }) + T(650, 470, 'then 0.5, 1.5, 4.0', { c: gris, s: 32 });
{
  const n = [['0.2', 400, 140, violet, lilas], ['1.5', 220, 265, bleu, ciel], ['0.5', 580, 265, violet, lilas], ['4.0', 130, 390, bleu, ciel], ['3.0', 310, 390, bleu, ciel], ['2.0', 490, 390, bleu, ciel], ['1.0', 670, 390, violet, lilas]];
  F['19-tas'] = T(400, 60, 'each parent is before its children', { s: 40 }) + [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => Lg(n[a][1], n[a][2], n[b][1], n[b][2], b === 2 || b === 6 ? violet : gris, b === 2 || b === 6 ? 9 : 5)).join('') + n.map(([, x, y, c, f]) => rond(x, y, 44, c, f)).join('') +
    [[0], [1, 2], [3, 4, 5, 6]].map((k) => L(n[k[0]][2] + 13, k.map((i) => [n[i][1], n[i][0], n[i][3]]), { s: 38 })).join('') + T(400, 500, '0.2 came in at the bottom', { c: violet, s: 38 }) + T(400, 552, 'and climbed 2 levels', { c: violet, s: 38 });
}
{
  const e = [[0, 1], [0.5, 2], [1, 1], [1.5, 2], [3, 1], [3.5, 0], [4, 1], [4.5, 0]];
  const R = repere(0, 5, 0, 2.4, { x: 90, y: 150, l: 650, h: 300 });
  const pts = [[0, 0]]; e.forEach(([t, p], i) => { pts.push([t, i ? e[i - 1][1] : 0], [t, p]); }); pts.push([5, 0]);
  F['20-guichet'] = T(400, 60, 'jump from one event to the next', { s: 42 }) + T(90, 125, 'people at the desk', { a: 'start', s: 36 }) + [1, 2].map((p) => Lg(R.X(0), R.Y(p), R.X(5), R.Y(p), clair, 3)).join('') + R.axes + Ch(pts.map((p) => R.p(...p)), bleu, 8) + e.map(([t, p]) => Pt(...R.p(t, p), bleu, 11)).join('') +
    `<text font-size="36" font-weight="700" text-anchor="end" fill="${encre}">${[0, 1, 2].map((p) => `<tspan x="74" y="${r(R.Y(p) + 12)}">${p}</tspan>`).join('')}</text>` + L(495, [0, 1, 2, 3, 4, 5].map((t) => [R.X(t), t]), { s: 36 }) + T(740, 545, 'minutes', { a: 'end', s: 36 }) + T(330, 575, '8 events, 8 steps', { c: bleu, s: 38 });
}
const S = { A: [95, 300], B: [400, 160], C: [270, 430], D: [510, 430], E: [700, 430], F: [700, 230] };
const aretes = [['A', 'B'], ['B', 'F'], ['A', 'C'], ['C', 'D'], ['D', 'F'], ['D', 'E']];
const lignes = (coul) => aretes.map(([a, b]) => { const [c, e, d] = coul(a, b); return Lg(...S[a], ...S[b], c, e, d); }).join('');
const noeuds = (coul) => Object.entries(S).filter(([k]) => coul(k)).map(([k, [x, y]]) => { const [c, f, t] = coul(k); return rond(x, y, 44, c, f) + T(x, y + 14, t ?? k, { c, s: 42 }); }).join('');
F['21-graphe'] = T(400, 60, 'rooms and doors, nothing else', { s: 42 }) + lignes(() => [gris, 7]) + noeuds(() => [bleu, ciel]) + T(400, 530, '6 vertices: rooms', { c: bleu, s: 36 }) + T(400, 580, '6 edges: doors', { c: gris, s: 36 });
{
  const niveau = { A: 0, B: 1, C: 1, D: 2, F: 2, E: 3 }, co = [[violet, lilas], [bleu, ciel], [vert, menthe], [rouge, peche]];
  F['22-largeur'] = T(400, 60, 'fewest doors from room A', { s: 42 }) + lignes((a, b) => (niveau[b] - niveau[a] === 1 && !(a === 'D' && b === 'F') ? [encre, 8] : [gris, 5, '10 12'])) + noeuds((k) => [...co[niveau[k]], `${niveau[k]}`]) +
    T(95, 230, 'A', { s: 38 }) + T(400, 565, 'first all the 1s, then the 2s, then the 3s', { s: 36 });
}
{
  F['23-metres'] = T(400, 60, 'from A to F', { s: 44 }) + Lg(...S.A, ...S.B, violet, 9) + Lg(...S.B, ...S.F, violet, 9) + Lg(...S.A, ...S.C, vert, 9) + Lg(...S.C, ...S.D, vert, 9) + Lg(...S.D, ...S.F, vert, 9) + noeuds((k) => (k === 'E' ? null : k === 'B' ? [violet, lilas] : k === 'C' || k === 'D' ? [vert, menthe] : [encre, '#ffffff'])) +
    T(205, 200, '40 m', { c: violet, s: 36 }) + T(575, 160, '30 m', { c: violet, s: 36 }) + `<text font-size="36" font-weight="700" fill="${vert}" text-anchor="middle"><tspan x="140" y="425">10 m</tspan><tspan x="390" y="410">10 m</tspan><tspan x="545" y="330">15 m</tspan></text>` + L(560, [[210, '2 doors, 70 m', violet], [580, '3 doors, 35 m', vert]], { s: 40 });
}

// 5. Mesurer pour vérifier
F['24-chronometre'] = T(400, 60, 'time it, several times', { s: 44 }) + Programme(40, 95, 720, 330, [[0, 'essais = []'], [0, 'for k in range(7):'], [1, 'debut = perf_counter()', vert], [1, 'paires(v)'], [1, 'fin = perf_counter()', vert], [1, 'essais.append(fin - debut)']], 34, 50) + Code(400, 490, 'min(essais)', { a: 'middle', c: violet, s: 46 }) + T(400, 560, 'keep the shortest: least disturbed', { s: 36 });
{
  const R = repereLog(100, 1e5, 100, 1e10, { z: { x: 110, y: 95, l: 620, h: 385 } });
  const n = [1000, 10000, 100000], c = [8718, 120489, 1536284], q = n.map(paires);
  F['25-pente'] = R.grille + R.axes + T(400, 56, 'one mark across, how many up?', { s: 40 }) + Ch(n.map((x, i) => R.p(x, q[i])), rouge, 7) + Ch(n.map((x, i) => R.p(x, c[i])), vert, 7) + n.map((x, i) => Pt(...R.p(x, q[i]), rouge, 13) + Pt(...R.p(x, c[i]), vert, 13)).join('') +
    halo(T(R.X(115), R.Y(2.5e8), 'all pairs: slope 2', { c: rouge, a: 'start', s: 34 }) + T(R.X(9e4), R.Y(4e3), 'merge sort: slope 1.1', { c: vert, a: 'end', s: 34 })) + L(525, [[R.X(100), '100'], [R.X(1000), '1,000'], [R.X(1e4), '10⁴'], [R.X(1e5), '10⁵']]) + T(420, 580, 'number of values n', { s: 36 }) +
    `<text font-size="34" font-weight="700" text-anchor="end" fill="${encre}">${[[1e2, '10²'], [1e6, '10⁶'], [1e10, '10¹⁰']].map(([v, t]) => `<tspan x="98" y="${r(R.Y(v) + 12)}">${t}</tspan>`).join('')}</text>`;
}
{
  const R = repereLog(10, 1000, 100, 1e6, { z: { x: 120, y: 100, l: 560, h: 370 } });
  F['26-deux-mesures'] = T(400, 60, 'two measurements, one slope', { s: 42 }) + R.grille + R.axes + Lg(...R.p(31.6, 1000), ...R.p(316, 1000), gris, 6, '12 12') + Lg(...R.p(316, 1000), ...R.p(316, 1e5), gris, 6, '12 12') + Lg(...R.p(31.6, 1000), ...R.p(316, 1e5), bleu, 9) + Pt(...R.p(31.6, 1000), bleu, 16) + Pt(...R.p(316, 1e5), bleu, 16) +
    halo(T(R.X(100), R.Y(1000) + 45, 'size × 10', { s: 36 }) + T(R.X(316) + 16, R.Y(1e4) + 12, 'cost × 100', { a: 'start', s: 32 })) + T(400, 530, '2 marks up for 1 across: slope 2', { c: bleu, s: 38 }) + T(400, 582, 'true between these two points', { c: gris, s: 34 });
}
{
  const R = repereLog(1000, 1e6, 1e3, 1e8, { z: { x: 110, y: 95, l: 620, h: 385 } });
  const k = suite(3, 6, 60, (e) => 10 ** e), a = 1000 * Math.log2(1000) / 1000 ** 1.1;
  F['27-ressemblance'] = R.grille + R.axes + Ch(k.map((n) => R.p(n, n * Math.log2(n))), vert, 15) + Ch(k.map((n) => R.p(n, a * n ** 1.1)), encre, 5, '16 12') + T(400, 56, 'two laws, almost one line', { s: 42 }) + halo(T(R.X(1.2e4), R.Y(4e6), 'n · log₂ n', { c: vert, s: 38 }) + T(R.X(2e5), R.Y(1.5e5), '4.99 · n<tspan dy="-14" font-size="28">1.1</tspan>', { s: 38 }) + T(R.X(3.2e4), R.Y(3.2e3), 'never more than 7% apart', { c: rouge, s: 36 })) +
    L(525, [[R.X(1000), '1,000'], [R.X(1e4), '10⁴'], [R.X(1e5), '10⁵'], [R.X(1e6), '10⁶']]) + T(420, 580, 'number of values n', { s: 36 }) + `<text font-size="34" font-weight="700" text-anchor="end" fill="${encre}">${[[1e3, '10³'], [1e8, '10⁸']].map(([v, t]) => `<tspan x="98" y="${r(R.Y(v) + 12)}">${t}</tspan>`).join('')}</text>`;
}
export default F;
