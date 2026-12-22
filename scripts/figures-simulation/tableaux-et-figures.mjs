import reference from '../../src/lib/simulateurs/references/tableaux-et-figures.json' with { type: 'json' };
import { comparer, ecrire } from '../../src/lib/simulateurs/lecons/tableaux-et-figures.ts';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, croix, Code, Programme } from './outils.mjs';

// Couleurs de la leçon : capteur A en bleu, B en vert, C en violet, erreur ou piège en rouge.
const F = {};
const D = reference.T;
const H = [0, 10, 20, 30];
const modele = (t) => 5 + 15 * Math.exp(-t / 10);
const capteurs = [[bleu, ciel, 'A'], [vert, menthe, 'B'], [violet, lilas, 'C']];
const f1 = (v) => v.toFixed(1).replace(/^-(?=0\.0$)/, '').replace('-', '−');
/** Une ligne de textes à des abscisses choisies, dans un seul élément : [x, texte, couleur]. */
const L = (y, mots, { s = 32, a = 'middle', mono = true } = {}) =>
  `<text y="${r(y)}" ${mono ? 'font-family="Consolas, Menlo, monospace" ' : ''}font-size="${s}" text-anchor="${a}" font-weight="700">${mots.map(([x, t, c = encre]) => `<tspan x="${r(x)}" fill="${c}">${t}</tspan>`).join('')}</text>`;
/** Grille de nombres ; `coul(i, j)` donne [trait, fond]. Une ligne = un seul texte. */
const grille = (x, y, l, h, v, coul, { s = 32, avant } = {}) =>
  v.map((ligne, i) => ligne.map((_, j) => Bx(x + j * l, y + i * h, l - 6, h - 6, coul(i, j)[1], coul(i, j)[0], 8)).join('') +
    L(y + i * h + (h - 6) / 2 + s * 0.35, [...(avant ? [avant(i)] : []), ...ligne.map((t, j) => [x + j * l + (l - 6) / 2, typeof t === 'number' ? f1(t) : t, coul(i, j)[2] ?? coul(i, j)[0]])], { s })).join('');
const parCapteur = (_, j) => capteurs[j].slice(0, 2);
const pale = () => [clair, '#ffffff', gris];

// 1. Un tableau et sa forme
F['01-tableau'] = T(400, 60, 'two ways to keep four numbers', { s: 42 }) + T(60, 150, 'list', { a: 'start', s: 38, c: gris }) +
  [0, 1, 2, 3].map((i) => Bx(200 + i * 60, 110, 54, 60, '#ffffff', gris, 6) + Fl(227 + i * 60, 142, [130, 330, 480, 690][i], 246, gris, 4) + Bx([80, 280, 430, 640][i], 252, 110, 60, '#f1f5fb', gris, 8)).join('') +
  L(293, [[135, '20.0'], [335, '10.5'], [485, '7.0'], [695, '5.7']]) + T(400, 370, 'each number sits somewhere else', { c: gris, s: 34 }) +
  T(60, 485, 'array', { a: 'start', s: 38, c: bleu }) + grille(200, 435, 130, 86, [D.map((l) => l[0])], () => [bleu, ciel], { s: 38 }) + T(460, 570, 'side by side, all of one type', { c: bleu, s: 34 });
F['02-forme'] = C2(400, 66, 'T.shape is (4, 3)', 46) + L(140, [[295, 'A', bleu], [425, 'B', vert], [555, 'C', violet]], { s: 38, mono: false }) + grille(230, 160, 130, 76, D, parCapteur, { avant: (i) => [150, `${H[i]} h`, gris], s: 34 }) +
  Lg(660, 165, 660, 450, encre, 5) + T(680, 320, '4 rows', { a: 'start', s: 36 }) + Lg(232, 480, 612, 480, encre, 5) + T(422, 528, '3 columns', { s: 36 }) + T(400, 580, 'rows first, then columns', { s: 34, c: gris });
function C2(x, y, t, s, c = encre) { return Code(x, y, t, { s, c, a: 'middle' }); }
F['03-choisir'] = L(66, [[325, '0', gris], [455, '1', gris], [585, '2', gris]], { s: 36 }) + grille(260, 86, 130, 76, D, (i, j) => (i === 2 && j === 1 ? [rouge, peche] : j === 1 ? [vert, menthe] : pale()), { avant: (i) => [215, `${i}`, gris], s: 34 }) +
  T(195, 160, 'row', { a: 'end', c: gris }) + T(195, 200, 'number', { a: 'end', c: gris }) + C2(400, 460, 'T[2, 1]  is 7.3', 44, rouge) + C2(400, 525, 'T[:, 1]  is all of sensor B', 40, vert) + T(400, 582, 'counting starts at 0', { s: 34 });
F['04-axes'] = Fl(75, 125, 75, 420, encre, 9) + Fl(150, 62, 520, 62, encre, 9) + T(590, 74, 'axis 1', { s: 34 }) + grille(130, 100, 130, 76, D, parCapteur, { s: 34 }) +
  Bx(130, 440, 384, 74, '#ffffff', encre, 8) + `<text font-size="34" text-anchor="middle" font-weight="700" fill="${encre}"><tspan x="66" y="456">axis 0</tspan>${[[192, '10.80', bleu], [322, '11.25', vert], [452, '10.45', violet]].map(([x, t, c]) => `<tspan x="${x}" y="488" font-family="Consolas, Menlo, monospace" fill="${c}">${t}</tspan>`).join('')}</text>` + Code(130, 560, 'T.mean(axis=0)', { s: 34 }) + T(420, 560, 'one per sensor', { a: 'start', s: 34 }) +
  Bx(605, 100, 130, 298, '#ffffff', gris, 8) + `<text font-family="Consolas, Menlo, monospace" font-size="34" text-anchor="middle" font-weight="700" fill="${gris}">${['20.00', '10.60', '7.00', '5.73'].map((t, i) => `<tspan x="670" y="${149 + i * 76}">${t}</tspan>`).join('')}</text>` + Fl(530, 250, 590, 250, gris, 6) +
  `<text font-size="34" font-weight="700" fill="${gris}" text-anchor="end"><tspan x="780" y="440" font-family="Consolas, Menlo, monospace">axis=1</tspan><tspan x="780" y="484">one per instant</tspan></text>`;
F['05-type'] = C2(400, 64, 'a[0] = 18.6', 46) + T(40, 130, 'whole numbers: int64', { a: 'start', c: rouge, s: 36 }) + grille(40, 150, 110, 80, [['20', '19', '17']], () => [rouge, peche], { s: 38 }) + Fl(385, 200, 440, 200, rouge) + grille(455, 150, 110, 80, [['18', '19', '17']], (_, j) => (j ? pale() : [rouge, peche]), { s: 38 }) +
  T(400, 285, 'the .6 is gone, with no message', { c: rouge, s: 36 }) + T(40, 390, 'decimal numbers: float64', { a: 'start', c: vert, s: 36 }) + grille(40, 410, 110, 80, [['20.0', '19.0', '17.0']], () => [vert, menthe]) + Fl(385, 460, 440, 460, vert) + grille(455, 410, 110, 80, [['18.6', '19.0', '17.0']], (_, j) => (j ? pale() : [vert, menthe])) + T(400, 550, 'the value is kept', { c: vert, s: 36 });

// 2. Calculer sur tout le tableau
const cols = (y, v, c, f) => v.map((_, i) => Bx(140 + i * 150, y, 130, 76, f, c, 8)).join('') + L(y + 50, v.map((t, i) => [205 + i * 150, t, c]), { s: 36 });
F['06-vectoriser'] = T(400, 62, 'one line, every value', { s: 44 }) + T(90, 165, 't', { s: 44, c: gris }) + cols(115, ['0', '10', '20', '30'], gris, '#f1f5fb') + [0, 1, 2, 3].map((i) => Fl(205 + i * 150, 200, 205 + i * 150, 252, bleu, 6) + Fl(205 + i * 150, 352, 205 + i * 150, 404, bleu, 6)).join('') +
  Bx(60, 260, 680, 86, ciel, bleu) + C2(400, 316, '5 + 15 * np.exp(-t / 10)', 42, bleu) + T(90, 465, 'T', { s: 44, c: vert }) + cols(415, H.map((h) => modele(h).toFixed(2)), vert, menthe) + T(400, 560, 'no loop to write', { s: 40 });
{
  // Deux lignes de trois petites grilles : une seule ligne de texte par rangée.
  const nu = (y, signe, res, c, f, note) => [[50, [['1', '2'], ['3', '4']], gris, '#f1f5fb'], [245, [['2', '0'], ['0', '2']], gris, '#f1f5fb'], [440, res, c, f]].map(([x, , t, fond]) => [0, 1].flatMap((i) => [0, 1].map((j) => Bx(x + j * 66, y + i * 66, 60, 60, fond, t, 8))).join('')).join('') +
    `<text font-family="Consolas, Menlo, monospace" font-size="36" text-anchor="middle" font-weight="700" fill="${encre}">${[0, 1].map((i) => [[80, [1, 3][i]], [146, [2, 4][i]], [275, ['2', '0'][i]], [341, ['0', '2'][i]], [470, res[i][0], c], [536, res[i][1], c]].map(([x, t, k = encre]) => `<tspan x="${x}" y="${y + i * 66 + 43}" fill="${k}">${t}</tspan>`).join('')).join('')}<tspan x="212" y="${y + 80}" font-size="52" fill="${c}">${signe}</tspan><tspan x="408" y="${y + 80}" font-size="52">=</tspan></text>` +
    `<text font-size="34" font-weight="700" fill="${c}"><tspan x="585" y="${y + 52}">${note[0]}</tspan><tspan x="585" y="${y + 96}">${note[1]}</tspan></text>`;
  F['07-etoile'] = T(400, 62, 'two products, two answers', { s: 42 }) + nu(130, '*', [['2', '0'], ['0', '8']], bleu, ciel, ['box', 'by box']) + nu(360, '@', [['2', '4'], ['6', '8']], violet, lilas, ['matrix', 'product']) + T(400, 560, '* is not @', { s: 40, c: rouge });
}
{
  const b = (v) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : `+${v.toFixed(2)}`);
  const run = (y, t, c, f) => Bx(40, y, 260, 90, f, c) + Bx(400, y, 360, 90, '#ffffff', c) + Fl(312, y + 45, 390, y + 45, c) + L(y + 57, [[170, `seed ${t.graine}`, c], [465, b(t.bruit[0]), c], [580, b(t.bruit[1]), c], [695, b(t.bruit[2]), c]], { s: 34 });
  F['08-bruit'] = T(400, 62, 'invented noise, in °C', { s: 42 }) + run(110, reference.tirages[0], bleu, ciel) + run(225, reference.tirages[1], bleu, ciel) + T(400, 370, 'same seed, same noise', { c: bleu, s: 38 }) + run(410, reference.tirages[2], violet, lilas) + T(400, 560, 'new seed, new noise', { c: violet, s: 38 });
}
{
  const R = repere(0, 30, 0, 22, { x: 90, y: 100, l: 650, h: 330 });
  const s = 10 * Math.log(3);
  F['09-condition'] = Bx(R.X(s), 100, R.X(30) - R.X(s), 330, ciel, 'none', 0) + R.axes + Lg(R.X(0), R.Y(10), R.X(30), R.Y(10), rouge, 5, '14 12') + Ch(suite(0, 30, 80, (t) => R.p(t, modele(t))), encre, 8) +
    T(R.X(3.6), R.Y(modele(3.6)) - 20, 'T', { s: 42 }) + T(R.X(29.5), R.Y(10) - 16, '10 °C', { c: rouge, a: 'end', s: 36 }) + C2(R.X(s / 2), 480, 'False', 38, gris) + C2(R.X((s + 30) / 2), 480, 'True', 38, bleu) + T(400, 62, 'is T below 10? a million answers', { s: 38 }) + T(R.X(30), 535, '30 h', { a: 'end' }) + T(R.X(0), 535, '0 h') + T(R.X((s + 30) / 2) + 20, 160, '63.4% are True', { c: bleu, s: 38 }) + C2(400, 580, 'froid = T < 10', 36);
  const Y = (v) => 470 - v * 2.2;
  F['10-vitesse'] = T(400, 60, 'a million cooling values', { s: 42 }) + Lg(100, 470, 700, 470, gris, 5) + Bx(170, Y(150), 180, 150 * 2.2, peche, rouge, 4) + Bx(450, Y(15), 180, 15 * 2.2, menthe, vert, 4) + T(260, Y(150) - 18, 'about 150 ms', { c: rouge, s: 36 }) + T(540, Y(15) - 18, 'about 15 ms', { c: vert, s: 36 }) +
    T(260, 515, 'Python loop', { s: 36 }) + T(540, 515, 'NumPy', { s: 36 }) + T(400, 575, 'one computer, December 2026', { c: gris, s: 34 });
}
const bande = (x, y, v, c, f) => grille(x, y, 130, 84, [v], c ? () => [c, f] : pale, { s: 38 });
F['11-tranche'] = T(400, 62, 'b is the slice a[0:2]', { s: 44 }) + C2(120, 170, 'a', 50) + bande(200, 115, ['20.0', '10.5', '7.0'], bleu, ciel) + `<rect x="190" y="103" width="268" height="102" rx="14" fill="none" stroke="${violet}" stroke-width="6"/>` + Fl(326, 212, 326, 286, violet) + C2(120, 354, 'b', 50, violet) + bande(200, 300, ['20.0', '10.5'], violet, lilas) +
  C2(400, 470, 'b[0] = 0.0', 46, rouge) + T(400, 550, 'and a[0]?', { s: 46 });
F['12-copie'] = L(60, [[200, 'a[0:2]', rouge], [600, 'a[0:2].copy()', vert]], { s: 40 }) + Lg(400, 30, 400, 480, clair, 4) +
  grille(35, 170, 110, 84, [['0.0', '10.5', '7.0']], (_, j) => (j === 0 ? [rouge, peche] : [bleu, ciel]), { s: 36 }) + `<rect x="25" y="158" width="228" height="102" rx="14" fill="none" stroke="${violet}" stroke-width="6"/>` + L(140, [[140, 'b', violet], [310, 'a', bleu], [600, 'a', bleu]], { s: 42 }) +
  grille(435, 170, 110, 84, [['20.0', '10.5', '7.0']], () => [bleu, ciel], { s: 36 }) + grille(435, 320, 110, 84, [['0.0', '10.5']], (_, j) => (j ? [violet, lilas] : [rouge, peche]), { s: 36 }) + Code(675, 375, 'b', { s: 42, c: violet }) + T(200, 330, 'the same boxes', { s: 38 }) + T(600, 460, 'new boxes', { s: 38 }) + T(400, 560, 'after b[0] = 0.0, on both sides', { c: rouge, s: 36 });

// 3. Accorder deux formes
F['13-etirer'] = T(400, 60, 'the small one is repeated', { s: 42 }) + grille(40, 130, 105, 74, D, parCapteur) + C2(383, 285, '−', 60) + grille(420, 130, 105, 74, [[0, 0.4, -0.3]], parCapteur) +
  [1, 2, 3].map((i) => [0, 1, 2].map((j) => `<rect x="${420 + j * 105}" y="${130 + i * 74}" width="99" height="68" rx="8" fill="none" stroke="${capteurs[j][0]}" stroke-width="3" stroke-dasharray="7 9"/>`).join('')).join('') + Fl(752, 165, 752, 415, encre, 7) + T(195, 480, '4 rows, 3 sensors', { s: 34 }) + T(575, 480, '1 row, 3 sensors', { s: 34 }) + T(400, 555, 'the same row is taken away 4 times', { s: 38 });
{
  const c = (x, y, k, f) => Bx(x, y, 120, 84, f, k, 10);
  const res = comparer([4, 3], [3]).resultat;
  F['14-regle'] = Fl(700, 62, 420, 62, encre, 8) + T(400, 74, 'start from the right', { a: 'end', s: 38 }) + [[110, '4', '3'], [220, '(1)', '3']].map(([y, u, v], i) => c(440, y, i ? gris : bleu, i ? '#ffffff' : ciel) + c(580, y, bleu, ciel) + L(y + 56, [[250, ['T', 'decalage'][i]], [500, u, i ? gris : bleu], [640, v, bleu]], { s: 40 })).join('') + Lg(440, 322, 700, 322, encre, 5) +
    c(440, 340, vert, menthe) + c(580, 340, vert, menthe) + L(396, [[250, 'result'], [500, `${res[0]}`, vert], [640, `${res[1]}`, vert]], { s: 40 }) + T(400, 478, 'equal: fine', { s: 36 }) + T(400, 524, 'one of them is 1: it is repeated', { s: 36 }) + T(400, 570, 'nothing there: count 1', { c: gris, s: 36 });
}
F['15-erreur'] = T(400, 60, 'lined up on the right', { s: 42 }) + [[100, '4', '3', ecrire([4, 3])], [210, '', '4', ecrire([4])]].map(([y, u, v, n]) => (u ? Bx(400, y, 120, 84, ciel, bleu, 10) : '') + Bx(540, y, 120, 84, peche, rouge, 10) + L(y + 56, [[230, n], ...(u ? [[460, u, bleu]] : []), [600, v, rouge]], { s: 42 })).join('') +
  croix(715, 197, 24) + T(400, 350, '3 is not 4, and neither is 1', { c: rouge, s: 38 }) + Bx(40, 390, 720, 170, peche, rouge) + ['ValueError: operands could not be', 'broadcast together with shapes', '(4,3) (4,)'].map((t, i) => Code(66, 438 + i * 48, t, { c: rouge, s: 34 })).join('');
{
  const m = D.map((l) => l.reduce((a, b) => a + b) / 3);
  const e = D.map((l, i) => l.map((v) => v - m[i]));
  const g = D.map((l, i) => L(130 + i * 74 + 44, [...l.map((v, j) => [73 + j * 85, f1(v), capteurs[j][0]]), [385, f1(m[i])], ...e[i].map((v, j) => [553 + j * 90, f1(v), capteurs[j][0]])], { s: 30 })).join('');
  const cadres = D.map((_, i) => capteurs.map(([c, f], j) => Bx(33 + j * 85, 130 + i * 74, 80, 66, f, c, 8) + Bx(510 + j * 90, 130 + i * 74, 85, 66, f, c, 8)).join('') + Bx(345, 130 + i * 74, 80, 66, '#f1f5fb', encre, 8)).join('');
  F['16-colonne'] = T(400, 60, 'a column, one mean per row', { s: 42 }) + cadres + g + L(290, [[315, '−'], [468, '=']], { s: 48 }) + L(480, [[158, '(4, 3)'], [385, '(4, 1)', rouge], [640, '(4, 3)']], { s: 38 }) + T(400, 560, 'gap to the mean of the same hour', { s: 38 });
}
{
  const { voulu, obtenu } = reference.piege;
  const bloc = (x, v, c, f) => v.map((l, i) => l.map((_, j) => Bx(x + j * 108, 175 + i * 80, 102, 72, f, c, 8)).join('')).join('');
  F['17-silencieuse'] = T(400, 60, '3 instants, 3 sensors: no error', { s: 42 }) + L(145, [[195, 'wanted', vert], [585, 'obtained', rouge]], { s: 38, mono: false }) + bloc(35, voulu, vert, menthe) + bloc(425, obtenu, rouge, peche) + [0, 1, 2].map((i) => L(175 + i * 80 + 48, [...voulu[i].map((v, j) => [86 + j * 108, f1(v), vert]), ...obtenu[i].map((v, j) => [476 + j * 108, f1(v), rouge])], { s: 31 })).join('') +
    T(195, 460, 'gap to the row mean', { c: vert, s: 34 }) + T(585, 460, 'means mixed up', { c: rouge, s: 34 }) + T(400, 555, 'the shape is right, the numbers are wrong', { s: 38 });
}
F['18-gonfle'] = T(400, 60, 'a column and a row make a table', { s: 42 }) + [0, 1, 2, 3].map((i) => Bx(80, 190 + i * 58, 72, 52, ciel, bleu, 6) + Bx(270 + i * 78, 120, 72, 52, lilas, violet, 6)).join('') + [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => Bx(270 + j * 78, 190 + i * 58, 72, 52, peche, rouge, 6))).join('') + Fl(170, 303, 256, 303, bleu) +
  Code(60, 160, '(4, 1)', { c: bleu, s: 36 }) + Code(595, 158, '(4,)', { c: violet, s: 36 }) + Code(595, 315, '(4, 4)', { c: rouge, s: 36 }) + T(400, 490, 'with a million on each side:', { s: 38 }) + T(400, 550, '8 terabytes of memory', { c: rouge, s: 44 });

// 4. Tracer une figure honnête
F['19-figure'] = Programme(30, 30, 740, 440, [[0, 'import matplotlib.pyplot as plt', gris], [0, 'fig, ax = plt.subplots()', violet], [0, 'ax.plot(t, T[:, 0], "o", label="A")', bleu], [0, 'ax.plot(u, modele, label="model")', bleu], [0, 'ax.set_xlabel("time (h)")', vert], [0, 'ax.set_ylabel("T (°C)")', vert], [0, 'ax.legend()', vert], [0, 'fig.savefig("piece.png")', violet]], 33, 51) +
  L(545, [[130, 'sheet', violet], [400, 'curves', bleu], [670, 'words', vert]], { s: 42, mono: false });
const pointes = { A: (x, y) => Pt(x, y, bleu, 11), B: (x, y) => Bx(x - 10, y - 10, 20, 20, vert, 'none', 2), C: (x, y) => `<path d="M${r(x)} ${r(y - 14)}L${r(x + 13)} ${r(y + 10)}H${r(x - 13)}Z" fill="${violet}"/>` };
{
  const mini = (x) => { const R = repere(0, 32, 0, 22, { x, y: 130, l: 280, h: 280 }); return R.axes + Ch(suite(0, 30, 60, (t) => R.p(t, modele(t))), gris, 5) + D.map((l, i) => pointes.A(...R.p(H[i], l[0]))).join(''); };
  F['20-unites'] = T(170, 70, 'of what?', { c: rouge, s: 42 }) + mini(50) + T(190, 470, '?', { c: rouge, s: 60 }) + Lg(385, 50, 385, 530, clair, 4) + T(590, 70, 'readable alone', { c: vert, s: 42 }) + mini(485) + T(560, 135, 'T (°C)', { c: vert, s: 34 }) + T(475, 141, '22', { a: 'end', s: 30 }) + T(475, 420, '0', { a: 'end', s: 30 }) +
    T(485, 450, '0', { s: 30 }) + T(730, 450, '30', { s: 30 }) + T(610, 500, 'time (h)', { c: vert, s: 34 }) + T(400, 575, 'a name and a unit on each axis', { s: 36 });
}
{
  const R = repere(0, 34, 0, 22, { x: 90, y: 80, l: 650, h: 400 });
  F['21-legende'] = R.axes + Ch(suite(0, 33, 80, (t) => R.p(t, modele(t))), gris, 5, '14 12') + D.map((l, i) => l.map((v, j) => pointes['ABC'[j]](...R.p(H[i] + (j - 1) * 0.55 + 0.6, v))).join('')).join('') +
    Bx(450, 80, 290, 240, '#ffffff', clair) + pointes.A(490, 118) + pointes.B(490, 170) + pointes.C(490, 222) + Lg(468, 274, 514, 274, gris, 5, '14 12') + ['sensor A', 'sensor B', 'sensor C', 'model'].map((t, i) => T(535, 129 + i * 52, t, { a: 'start', c: [bleu, vert, violet, gris][i], s: 34 })).join('') + T(90, 55, 'T (°C)', { a: 'start', s: 32 }) + T(420, 520, 'time (h)', { s: 32 }) + T(R.X(0.6), 520, '0', { s: 32 }) + T(R.X(30.6), 520, '30', { s: 32 }) + `<text font-size="32" font-weight="700" fill="${encre}" text-anchor="end"><tspan x="78" y="${r(R.Y(20) + 11)}">20</tspan><tspan x="78" y="480">0</tspan></text>` + T(400, 580, 'a shape and a name for each', { s: 38 });
}
{
  // Écart au dehors à 10 h : B 11,0 − 5 = 6,0 °C et C 10,3 − 5 = 5,3 °C.
  const [b, c] = [6, 5.3];
  const barres = (x, bas, k) => Lg(x, 440, x + 300, 440, gris, 5) + Bx(x + 40, 440 - (b - bas) * k, 90, (b - bas) * k, menthe, vert, 2) + Bx(x + 170, 440 - (c - bas) * k, 90, (c - bas) * k, lilas, violet, 2);
  F['22-tronque'] = T(400, 56, 'gap to outside after 10 h, in °C', { s: 38 }) + barres(60, 5, 280) + barres(460, 0, 280 / 6) + T(45, 451, '5', { a: 'end', c: rouge, s: 38 }) + T(445, 451, '0', { a: 'end', c: vert, s: 38 }) +
    L(140, [[145, '6.0', vert], [275, ' ', violet], [545, '6.0', vert]], { s: 34 }) + L(440 - 0.3 * 280 - 14, [[275, '5.3', violet]], { s: 34 }) + L(440 - 5.3 * (280 / 6) - 14, [[675, '5.3', violet]], { s: 34 }) + L(490, [[145, 'B', vert], [275, 'C', violet], [545, 'B', vert], [675, 'C', violet]], { s: 36, mono: false }) + T(210, 555, 'looks 3 times larger', { c: rouge, s: 34 }) + T(610, 555, 'is 13% larger', { c: vert, s: 34 });
}
{
  const ecart = (t, d) => 15 * Math.exp(-t / 10) + d;
  const R = repere(0, 40, 0, 16, { x: 70, y: 110, l: 300, h: 340 });
  const S = repereLog(0, 40, 0.1, 100, { lx: false, z: { x: 465, y: 110, l: 270, h: 340 } });
  const fin = 10 * Math.log(15 / 0.4); // l’écart affiché par C atteint 0,1
  const tr = (Q, d, c, a = 40) => Ch(suite(0, a, 160, (t) => Q.p(t, ecart(t, d))), c, 6);
  F['23-log'] = T(400, 45, 'gap to outside (°C)', { s: 38 }) + R.axes + tr(R, 0.4, vert) + tr(R, 0, bleu) + tr(R, -0.3, violet, 38) + S.grille + S.axes + tr(S, 0.4, vert) + tr(S, 0, bleu) + tr(S, -0.3, violet, fin) + T(220, 90, 'ordinary', { c: gris, s: 34 }) + T(615, 90, 'logarithmic', { c: gris, s: 34 }) +
    L(495, [[70, '0'], [350, '40 h'], [465, '0'], [735, '40 h']], { s: 30, mono: false }) + `<text font-size="30" font-weight="700" fill="${encre}" text-anchor="end"><tspan x="60" y="${r(R.Y(15) + 10)}">15</tspan><tspan x="455" y="120">100</tspan><tspan x="455" y="${r(S.Y(10) + 10)}">10</tspan><tspan x="455" y="${r(S.Y(1) + 10)}">1</tspan><tspan x="455" y="450">0.1</tspan></text>` +
    T(S.X(40) + 24, S.Y(ecart(40, 0.4)) + 6, 'B', { c: vert, s: 36 }) + T(S.X(26), S.Y(0.32), 'C', { c: violet, s: 36 }) + T(S.X(40) + 24, S.Y(ecart(40, 0)) + 14, 'A', { c: bleu, s: 36 }) + T(400, 560, 'same data: late gaps show on the right', { s: 36 });
}

// 5. Lire et écrire des données
F['24-csv'] = T(400, 56, 'mesures.csv', { s: 42 }) + Bx(40, 80, 720, 330, '#f1f5fb', clair) + Bx(56, 96, 688, 56, menthe, 'none', 8) + ['# t (h),A (°C),B (°C),C (°C)', '0.0,20.0,20.4,19.6', '10.0,10.5,11.0,10.3', '20.0,7.0,7.3,6.7', '30.0,5.7,6.3,5.2'].map((t, i) => Code(72, 136 + i * 60, t, { c: i ? encre : vert, s: 36 })).join('') +
  T(640, 240, 'names, units', { c: vert, s: 34 }) + Fl(640, 208, 640, 160, vert) + Lg(500, 180, 500, 385, gris, 5) + T(520, 320, 'the numbers', { a: 'start', c: gris, s: 34 }) + T(400, 480, 'one line per instant', { s: 40 }) + T(400, 545, 'a comma between two values', { s: 40 });
F['25-encodage'] = T(400, 62, 'the same two bytes', { s: 42 }) + boite(60, 230, 160, 110, '°', bleu, ciel, 60) + Fl(230, 285, 310, 285) + Bx(320, 230, 170, 110, '#f1f5fb', encre) + C2(405, 298, 'C2 B0', 40) + Fl(500, 265, 590, 180, vert) + Fl(500, 305, 590, 400, rouge) + boite(605, 120, 150, 110, '°', vert, menthe, 60) + boite(605, 350, 150, 110, 'Â°', rouge, peche, 60) +
  T(140, 205, 'written', { c: bleu, s: 34 }) + T(590, 118, 'read as UTF-8', { a: 'end', c: vert, s: 34 }) + T(590, 470, 'read as Latin-1', { a: 'end', c: rouge, s: 34 }) + T(400, 560, 'say which encoding, both times', { s: 38 });
F['26-virgule'] = T(400, 60, 'in a one-column file: 20,1', { s: 44 }) + Code(40, 160, 'delimiter=","', { s: 36, c: rouge }) + Fl(330, 148, 420, 148, rouge) + bande(440, 105, ['20.0', '1.0'], rouge, peche) + T(40, 235, 'two numbers, and no message', { a: 'start', c: rouge, s: 36 }) + Lg(40, 270, 760, 270, clair, 4) +
  Code(40, 350, 'replace(",", ".")', { s: 36, c: vert }) + Fl(400, 338, 480, 338, vert) + bande(500, 295, ['20.1'], vert, menthe) + T(40, 425, 'one number: 20.1 °C', { a: 'start', c: vert, s: 36 }) + T(400, 540, 'look at the shape after reading', { s: 40 });
F['27-nan'] = T(400, 60, 'sensor B, first value missing', { s: 40 }) + grille(140, 95, 130, 84, [['nan', '11.0', '7.3', '6.3']], (_, j) => (j ? [vert, menthe] : [rouge, peche]), { s: 38 }) + [['B.mean()', 'nan', rouge, peche], ['np.nanmean(B)', '8.2', violet, lilas], ['with 20.4', '11.25', vert, menthe]].map(([a, b, c, f], i) => Bx(40, 220 + i * 100, 420, 82, f, c) + Bx(560, 220 + i * 100, 200, 82, '#ffffff', c) + Fl(472, 261 + i * 100, 548, 261 + i * 100, c) + L(273 + i * 100, [[250, a, c], [660, b, c]], { s: 38 })).join('') +
  T(400, 570, 'the missing one was the warmest', { s: 38 });
export default F;
