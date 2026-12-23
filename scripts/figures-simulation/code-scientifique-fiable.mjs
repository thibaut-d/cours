import ref from '../../src/lib/simulateurs/references/code-scientifique-fiable.json' with { type: 'json' };
import { FAUTIVE, JUSTE, piece, EXACT } from '../../src/lib/simulateurs/lecons/code-scientifique-fiable.ts';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, Code, croix, coche, halo } from './outils.mjs';

// Couleurs de la leçon : calcul du programme en bleu, réponse attendue en vert, faute en rouge, tolérance en violet.
const F = {};
/** Plusieurs mots d’une même ligne dans un seul élément : [x, texte, couleur]. */
const L = (y, mots, { s = 34, a = 'middle', mono = false } = {}) =>
  `<text y="${r(y)}" ${mono ? 'font-family="Consolas, Menlo, monospace" ' : ''}font-size="${s}" text-anchor="${a}" font-weight="700">${mots.map(([x, t, c = encre]) => `<tspan x="${r(x)}" fill="${c}">${t}</tspan>`).join('')}</text>`;
const tic = (x, y, c = gris, h = 12, e = 5) => Lg(x, y - h, x, y + h, c, e);
const refroidir = (T0, t) => 5 + (T0 - 5) * Math.exp(-t / 10);

// 1. Tester contre un cas connu
F['01-test'] = Bx(40, 50, 330, 170, ciel, bleu) + T(205, 110, 'the program', { c: bleu }) + T(205, 180, '10.49 °C', { c: bleu, s: 50 }) +
  Bx(430, 50, 330, 170, menthe, vert) + T(595, 110, 'exact answer', { c: vert }) + T(595, 180, '10.52 °C', { c: vert, s: 50 }) +
  Fl(205, 225, 320, 300, bleu) + Fl(595, 225, 480, 300, vert) + Bx(170, 310, 460, 110, lilas, violet) + T(400, 380, 'gap below 0.05 °C?', { c: violet, s: 42 }) +
  Fl(400, 425, 400, 480, violet) + T(385, 545, 'yes: the test passes', { c: vert, s: 44 }) + coche(655, 530);
{
  const R = repere(0, 10, 0, 7, { x: 90, y: 110, l: 640, h: 370 });
  F['02-limite'] = T(400, 60, 'start at 5 °C, same as outdoors', { s: 40 }) + R.axes + [0, 5].map((v) => Lg(R.X(0) - 8, R.Y(v), R.X(0), R.Y(v), gris, 4)).join('') + L(R.Y(5) + 12, [[60, '5', gris]]) + L(R.Y(0) + 12, [[60, '0', gris]]) +
    Ch([R.p(0, 5), R.p(10, 5)], vert, 8) + T(420, R.Y(5) - 24, 'correct: stays at 5 °C', { c: vert }) +
    Ch(suite(0, 10, 60, (t) => R.p(t, 5 * Math.exp(-t / 10))), rouge, 7) + T(300, R.Y(1.35), 'outdoors forgotten:', { c: rouge, a: 'middle' }) + T(300, R.Y(0.55), '1.83 °C after 10 h', { c: rouge, a: 'middle' }) +
    T(730, 535, 'time (h)', { a: 'end', c: gris });
}
{
  const c = (x, t, k = encre, f = '#ffffff', b = clair, y = 130) => Bx(x, y, 190, 100, f, b) + T(x + 95, y + 66, t, { c: k, s: 46 });
  F['03-main'] = T(400, 65, 'two steps of 1 h, by hand', { s: 42 }) + c(40, '20.00') + c(305, '18.50', vert, menthe, vert) + c(570, '17.15', vert, menthe, vert) + Fl(236, 180, 298, 180) + Fl(501, 180, 563, 180) +
    L(285, [[267, '−1.50 °C', gris], [532, '−1.35 °C', gris]]) + Lg(60, 330, 740, 330, clair, 4) +
    T(400, 390, 'one turn missing in the loop', { c: rouge, s: 38 }) + c(40, '20.00', encre, '#ffffff', clair, 420) + c(305, '18.50', rouge, peche, rouge, 420) + Fl(236, 470, 298, 470) + T(540, 484, 'it stops too soon', { c: rouge, a: 'start', s: 28 }) + T(400, 578, 'the hand calculation shows it', { s: 34 });
}
F['04-invariant'] = T(400, 60, 'heating off, for ten hours', { s: 42 }) +
  Bx(60, 120, 290, 280, ciel, bleu) + T(205, 180, 'given up', { c: bleu }) + T(205, 222, 'by the room', { c: bleu }) + T(205, 340, '13.6937 MJ', { c: bleu, s: 42 }) +
  Bx(450, 120, 290, 280, menthe, vert) + T(595, 180, 'gone out', { c: vert }) + T(595, 222, 'to the outside', { c: vert }) + T(595, 340, '13.6937 MJ', { c: vert, s: 42 }) + T(400, 285, '=', { s: 90 }) +
  T(400, 500, 'equal, whatever the step', { s: 42 });
{
  const R = repere(0, 10, -11, 21, { x: 100, y: 85, l: 520, h: 420 });
  F['05-symetrie'] = T(400, 50, '15 °C above and below outdoors', { s: 40 }) + R.axes + Lg(R.X(0), R.Y(5), R.X(10), R.Y(5), gris, 5, '14 12') +
    L(R.Y(20) + 12, [[60, '20', bleu]]) + L(R.Y(5) + 12, [[60, '5', gris]]) + L(R.Y(-10) + 12, [[56, '−10', bleu]]) +
    Ch(suite(0, 10, 60, (t) => R.p(t, refroidir(20, t))), bleu, 7) + Ch(suite(0, 10, 60, (t) => R.p(t, refroidir(-10, t))), bleu, 7) +
    Ch([R.p(0, -10), R.p(0.1, 0), ...suite(0.1, 10, 60, (t) => R.p(t, 5 - 5 * Math.exp(-(t - 0.1) / 10)))], rouge, 6) +
    T(635, R.Y(10.5) + 10, '10.49', { a: 'start', c: bleu }) + T(635, R.Y(3.15) + 14, '3.15', { a: 'start', c: rouge }) + T(635, R.Y(-0.5) + 14, '−0.49', { a: 'start', c: bleu }) + T(400, 565, 'red: the mirror is broken', { c: rouge, s: 36 });
}
F['06-aveugle'] = Bx(260, 35, 280, 90, peche, rouge) + T(400, 95, 'G = 4', { c: rouge, s: 48 }) + Fl(300, 130, 215, 195, rouge) + Fl(500, 130, 585, 195, rouge) +
  Bx(60, 205, 300, 130, ciel, bleu) + T(210, 255, 'program', { c: bleu }) + T(210, 312, '18.57 °C', { c: bleu, s: 46 }) + Bx(440, 205, 300, 130, peche, rouge) + T(590, 255, 'formula', { c: rouge }) + T(590, 312, '18.57 °C', { c: rouge, s: 46 }) +
  T(400, 395, 'same mistake twice: it passes', { c: rouge, s: 38 }) + Lg(60, 430, 740, 430, clair, 4) + T(400, 490, 'by hand, with G = 40: 10.52 °C', { c: vert, s: 40 }) + T(400, 555, 'this test fails: good', { c: vert, s: 38 });
{
  const X = (i) => 335 + i * 100, Y = (j) => 185 + j * 95;
  const lignes = [['dehors', 'no outdoors'], ['tour', 'one turn less'], ['arrondi', 'rounded'], ['zero', 'blocked at 0']];
  const tests = ['exact', 'limite', 'main', 'bilan', 'symetrie'];
  F['07-tableau'] = T(400, 50, 'which test sees which fault?', { s: 40 }) + L(118, [['exact'], ['limit'], ['hand'], ['energy'], ['mirror']].map(([t], i) => [X(i), t, encre]), { s: 28 }) +
    lignes.map(([f, nom], j) => Bx(20, Y(j) - 42, 760, 84, j % 2 ? '#ffffff' : '#f1f5fb', clair) + T(36, Y(j) + 11, nom, { a: 'start', c: rouge, s: 32 }) +
      tests.map((t, i) => (ref.fautes[f][t] ? Lg(X(i) - 14, Y(j), X(i) + 14, Y(j), gris, 6) : coche(X(i), Y(j)))).join('')).join('') +
    T(400, 575, 'tick: seen; dash: not seen', { s: 34, c: gris });
}

// 2. Choisir une tolérance
F['08-deux-programmes'] = Bx(40, 50, 330, 150, menthe, vert) + T(205, 105, 'correct', { c: vert, s: 40 }) + T(205, 165, 'C = 1.44 MJ/K', { c: vert, s: 38 }) +
  Bx(430, 50, 330, 150, peche, rouge) + T(595, 105, 'faulty', { c: rouge, s: 40 }) + T(595, 165, 'C = 1.50 MJ/K', { c: rouge, s: 38 }) + Fl(205, 205, 300, 290, vert) + Fl(595, 205, 500, 290, rouge) +
  Bx(130, 300, 540, 130, lilas, violet) + T(400, 350, 'same test, step of 1 h', { c: violet, s: 38 }) + T(400, 406, 'tolerance = ?', { c: violet, s: 44 }) + T(400, 530, 'which one fails?', { s: 48 });
{
  const R = repere(0, 1, -0.32, 0.27, { x: 120, y: 90, l: 600, h: 410 });
  const courbe = (c) => [100, 50, 20, 10, 5, 4, 2, 1].map((n) => R.p(1 / n, piece(1 / n, c) - EXACT));
  F['09-pas'] = T(400, 48, 'gap with the exact answer (°C)', { s: 36 }) + Lg(R.X(0), 90, R.X(0), 500, gris, 4) + Lg(R.X(0), R.Y(0), R.X(1), R.Y(0), gris, 5, '14 12') +
    L(R.Y(0) + 12, [[82, '0', gris]]) + L(R.Y(0.225) + 12, [[62, '0.23', rouge]]) + Ch(courbe(JUSTE), vert, 7) + Ch(courbe(FAUTIVE), rouge, 7) +
    Pt(...R.p(0, 0), vert, 13) + Pt(...R.p(0, ref.limiteFautif), rouge, 13) + T(R.X(0.5), R.Y(0.16), 'faulty: goes to 0.23', { c: rouge, a: 'start' }) + T(R.X(0.06), R.Y(-0.25), 'correct: goes to 0', { c: vert, a: 'start' }) +
    L(545, [[R.X(0), '0', gris], [R.X(0.5), 'step Δt (h)', gris], [R.X(1), '1', gris]]) + Lg(R.X(0), R.Y(-0.32), R.X(1), R.Y(-0.32), gris, 4);
}
{
  const axe = (y) => repere(0, 0.32, 0, 1, { x: 60, y, l: 680, h: 1 });
  const A = axe(170), B = axe(435), [p1, , p01] = ref.ecarts;
  const abs = Math.abs;
  const [j1, f1, j2, f2] = [A.X(abs(p01.juste)), A.X(p01.fautif), B.X(abs(p1.juste)), B.X(abs(p1.fautif))];
  F['10-fenetre'] = T(400, 48, 'gaps, step of 0.1 h', { s: 38 }) + Bx(j1, 130, f1 - j1, 80, lilas, 'none', 0) + Lg(60, 170, 740, 170, gris, 5) + Pt(j1, 170, vert, 15) + Pt(f1, 170, rouge, 15) + Lg(A.X(0.05), 122, A.X(0.05), 218, violet, 8) +
    L(110, [[j1 - 22, '0.03', vert], [A.X(0.05) + 42, '0.05', violet], [f1, '0.20', rouge]]) + L(255, [[j1 + 10, 'correct', vert], [f1, 'faulty', rouge]]) + T(400, 312, 'tolerance between the two: 0.05 °C', { c: violet, s: 36 }) +
    Lg(60, 338, 740, 338, clair, 4) + T(400, 385, 'gaps, step of 1 h', { s: 38 }) + Lg(60, 435, 740, 435, gris, 5) + Pt(f2, 435, rouge, 15) + Pt(j2, 435, vert, 15) + L(490, [[f2 + 20, 'faulty 0.05', rouge], [j2 - 20, 'correct 0.29', vert]]) +
    T(400, 565, 'wrong order: no tolerance works', { c: rouge, s: 36 });
}
{
  const ligne = (y, demi) => Bx(400 - demi * 95, y - 45, demi * 190, 90, lilas, violet, 0) + Lg(60, y, 740, y, gris, 5) + Pt(400, y, vert, 14);
  F['11-relative'] = T(400, 60, 'the same temperature, ± 1%', { s: 42 }) + ligne(210, 0.105) + T(400, 145, '10.52 °C', { c: vert, s: 42 }) + T(400, 300, '± 0.1 °C', { c: violet, s: 42 }) +
    Lg(60, 335, 740, 335, clair, 4) + ligne(465, 2.837) + T(400, 400, '283.67 K', { c: vert, s: 42 }) + T(400, 560, '± 2.8 K', { c: violet, s: 42 });
}
F['12-zero'] = T(400, 55, 'expected: 0 J', { s: 42, c: vert }) +
  T(60, 130, 'relative tolerance', { a: 'start', c: violet, s: 36 }) + Lg(60, 210, 740, 210, gris, 5) + Lg(400, 170, 400, 250, violet, 8) + Pt(470, 210, bleu, 14) + T(400, 295, 'nothing allowed around 0: it fails', { c: rouge, s: 36 }) +
  Lg(60, 330, 740, 330, clair, 4) + T(60, 385, 'absolute tolerance: 0.01 J', { a: 'start', c: violet, s: 36 }) + Bx(200, 415, 400, 90, lilas, violet, 0) + Lg(60, 460, 740, 460, gris, 5) + Lg(400, 435, 400, 485, vert, 8) + Pt(470, 460, bleu, 14) +
  T(400, 560, 'a chosen margin: it passes', { c: vert, s: 38 });
F['13-isclose'] = T(400, 50, '10 and 11, tolerance of 9.5%', { s: 40 }) +
  Code(400, 115, 'math.isclose', { a: 'middle', c: bleu, s: 40 }) + Bx(50, 140, 700, 130, ciel, bleu) + T(400, 192, 'allowed: 9.5% of the larger', { c: bleu, s: 36 }) + L(245, [[240, '(10, 11) yes', vert], [560, '(11, 10) yes', vert]], { s: 36 }) +
  Code(400, 345, 'np.isclose', { a: 'middle', c: violet, s: 40 }) + Bx(50, 370, 700, 130, lilas, violet) + T(400, 422, 'allowed: 9.5% of the second', { c: violet, s: 36 }) + L(475, [[240, '(10, 11) yes', vert], [560, '(11, 10) no', rouge]], { s: 36 }) +
  T(400, 560, 'expected value goes second', { s: 38 });

// 3. Garder l’historique
{
  const noeud = (y, id, msg, c, f) => Bx(60, y, 200, 96, f, c) + T(160, y + 62, id, { c, s: 38 }) + T(295, y + 60, msg, { a: 'start', c, s: 33 });
  F['14-instantane'] = T(400, 55, 'one snapshot per finished change', { s: 38 }) + noeud(100, 'a3f91c2', 'balance of the room, tested', gris, '#f1f5fb') + noeud(270, 'c80e5d7', 'step of 0.1 h', bleu, ciel) + noeud(440, '1b7d04e', 'tidying up', rouge, peche) +
    Fl(160, 200, 160, 264, gris) + Fl(160, 370, 160, 434, gris);
}
F['15-version'] = Bx(40, 50, 330, 270, '#f1f5fb', gris) + T(205, 105, 'result file', { c: gris }) + T(205, 185, '10.49 °C', { c: bleu, s: 50 }) + T(205, 240, 'version', { s: 34 }) + T(205, 290, 'c80e5d7', { c: violet, s: 44 }) +
  Fl(378, 270, 480, 270, violet) + Bx(490, 50, 270, 270, ciel, bleu) + T(625, 105, 'snapshot', { c: bleu }) + T(625, 290, 'c80e5d7', { c: violet, s: 44 }) + T(625, 185, 'piece.py', { c: bleu, s: 42 }) +
  Bx(60, 390, 680, 90, '#f1f5fb', clair) + Code(400, 448, 'git show c80e5d7:piece.py', { a: 'middle', s: 38 }) + T(400, 550, 'the program, as it was that day', { s: 38 });
F['16-diff'] = Bx(60, 40, 680, 90, '#f1f5fb', clair) + Code(400, 98, 'git diff c80e5d7 -- piece.py', { a: 'middle', s: 36 }) + Bx(60, 165, 680, 80, ciel, bleu, 8) + Code(90, 218, '-C = 1.44e6  # J/K', { c: bleu, s: 38 }) +
  Bx(60, 260, 680, 80, peche, rouge, 8) + Code(90, 313, '+C = 1.5e6  # J/K', { c: rouge, s: 38 }) + L(410, [[230, 'before', gris], [570, 'now', gris]], { s: 36 }) + L(475, [[230, '10.49 °C', bleu], [570, '10.72 °C', rouge]], { s: 52 }) + Fl(355, 458, 440, 458, gris) +
  T(400, 560, 'one line explains the gap', { s: 40 });

// 4. Fixer données, versions et hasard
F['17-brutes'] = Bx(40, 90, 250, 200, menthe, vert) + T(165, 150, 'raw file', { c: vert, s: 38 }) + Bx(115, 205, 100, 60, vert, vert, 8) + `<path d="M135 205V190A30 30 0 0 1 195 190V205" fill="none" stroke="${vert}" stroke-width="10"/>` +
  Fl(298, 190, 372, 190) + Bx(380, 130, 150, 120, ciel, bleu) + T(455, 200, 'clean.py', { c: bleu, s: 33 }) + Fl(538, 190, 602, 190) + Bx(610, 90, 160, 200, '#f1f5fb', gris) + T(690, 180, 'clean', { c: gris }) + T(690, 222, 'file', { c: gris }) +
  `<path d="M690 300C690 420 165 420 165 312" fill="none" stroke="${rouge}" stroke-width="7" stroke-dasharray="16 12"/>` + croix(428, 390, 26) + T(400, 480, 'never written over', { c: rouge, s: 42 }) + T(400, 550, 'read the raw file, write another', { s: 36 });
F['18-versions'] = T(400, 50, 'requirements.txt', { s: 38 }) + Bx(180, 75, 440, 150, '#f1f5fb', gris) + Code(400, 137, 'numpy==2.3.5', { a: 'middle', s: 40 }) + Code(400, 195, 'scipy==1.16.3', { a: 'middle', s: 40 }) + Fl(300, 232, 220, 305, violet) + Fl(500, 232, 580, 305, violet) +
  [[60, 'your computer'], [440, 'your colleague’s']].map(([x, t]) => Bx(x, 315, 300, 150, ciel, bleu, 12) + Lg(x + 150, 468, x + 150, 492, bleu, 12) + Lg(x + 80, 494, x + 220, 494, bleu, 9) + T(x + 150, 375, t, { c: bleu, s: 32 }) + T(x + 150, 430, '2.3.5, 1.16.3', { c: violet, s: 36 })).join('') +
  T(400, 560, 'the same versions on both', { s: 38 });
{
  const R = repere(10, 11, 0, 1, { x: 60, y: 0, l: 680, h: 1 });
  const ligne = (y, nom, serie, c, m) => T(60, y - 40, nom, { a: 'start', c, s: 36 }) + Lg(60, y, 740, y, clair, 5) + serie.map((v) => Pt(R.X(v), y, c, 10)).join('') + Lg(R.X(m), y - 28, R.X(m), y + 28, violet, 7) + T(740, y - 40, `mean ${m.toFixed(2)} °C`, { a: 'end', c: violet, s: 36 });
  const g = ref.tirages;
  F['19-graine'] = ligne(120, 'seed 24', g[0].valeurs, bleu, g[0].moyenne) + ligne(270, 'seed 24', g[0].valeurs, bleu, g[0].moyenne) + ligne(420, 'seed 25', g[1].valeurs, rouge, g[1].moyenne) +
    T(400, 495, 'same seed: same draws', { c: bleu, s: 38 }) + T(400, 555, 'another seed: other draws', { c: rouge, s: 38 });
}
F['20-chemin'] = Bx(40, 40, 340, 340, '#f1f5fb', gris) + T(210, 95, 'project folder', { c: gris }) + Bx(75, 125, 270, 90, ciel, bleu) + T(210, 183, 'program.py', { c: bleu, s: 40 }) + Bx(75, 260, 270, 90, menthe, vert) + T(210, 318, 'data.csv', { c: vert, s: 38 }) + Fl(210, 218, 210, 256, vert) +
  Bx(470, 40, 290, 340, '#ffffff', gris) + T(615, 95, 'other folder', { c: gris }) + T(615, 200, 'you are here', { s: 36 }) + croix(615, 300, 30) + T(400, 455, 'searched where you are: not found', { c: rouge, s: 36 }) +
  T(400, 535, 'searched next to the program: found', { c: vert, s: 36 });
F['21-unite'] = Code(400, 70, 'piece(20, 36000, 0.1)', { a: 'middle', s: 42 }) + T(400, 130, 'ten hours, given in seconds', { c: rouge, s: 38 }) + Fl(400, 150, 400, 205, rouge) + Bx(210, 215, 380, 100, peche, rouge) + T(400, 283, '5.00 °C, no error', { c: rouge, s: 42 }) +
  Lg(60, 355, 740, 355, clair, 4) + T(400, 415, 'put the unit in the name', { s: 40 }) + Bx(120, 445, 560, 110, menthe, vert) + Code(400, 516, 'duree_h = 10', { a: 'middle', c: vert, s: 50 });
{
  const l = [['question', 'temperature after 10 h'], ['version', 'c80e5d7'], ['command', 'python piece.py'], ['settings', 'step 0.1 h'], ['data, seed', 'none'], ['result', '10.49 °C, gap 0.03'], ['next', 'halve the step']];
  F['22-journal'] = Bx(30, 25, 740, 550, '#ffffff', gris) + T(400, 80, 'one entry in the log', { s: 40 }) + l.map(([a, b], i) => (i % 2 ? '' : Bx(45, 104 + i * 64, 710, 62, '#f1f5fb', 'none', 6)) + L(147 + i * 64, [[65, a, gris], [285, b, i === 1 ? violet : i === 5 ? bleu : encre]], { a: 'start', s: 36 })).join('');
}
F['23-meme-nombre'] = Bx(40, 35, 720, 160, menthe, vert) + L(95, [[150, '0.6', bleu], [500, '0.6000000000000001', bleu]], { s: 42 }) + T(400, 165, 'last digits differ: rounding', { c: vert, s: 38 }) +
  Bx(40, 220, 720, 160, lilas, violet) + L(280, [[230, '10.49', bleu], [570, '10.52', bleu]], { s: 46 }) + T(400, 350, 'gap below the stated 0.05 °C', { c: violet, s: 38 }) +
  Bx(40, 405, 720, 160, peche, rouge) + L(465, [[230, '10.49', bleu], [570, '10.72', rouge]], { s: 46 }) + T(400, 535, 'too far: look for the cause', { c: rouge, s: 38 });

// 5. S’appuyer sur SciPy
{
  const m = (y, code, t, c, f) => Bx(40, y, 250, 80, f, c, 12) + Code(165, y + 53, code, { a: 'middle', c, s: 38 }) + T(320, y + 53, t, { a: 'start', c, s: 34 });
  F['24-documentation'] = Code(400, 70, 'solve_ivp(…)', { a: 'middle', s: 48 }) + m(105, 'fun', 'slope: time first, then state', bleu, ciel) + m(225, 't_span, y0', 'time span, starting values', bleu, ciel) + m(345, 'rtol, atol', 'two tolerances', violet, lilas) + m(465, 's.t, s.y', 'returned: times, values', vert, menthe);
}
{
  const R = repere(0, 10.4, 5, 20.8, { x: 90, y: 95, l: 640, h: 380 });
  F['25-solve-ivp'] = T(400, 50, 'three steps for ten hours', { s: 40 }) + R.axes + Ch(suite(0, 10, 80, (t) => R.p(t, refroidir(20, t))), vert, 6) + ref.bouffee.pas.map((t) => Pt(...R.p(t, refroidir(20, t)), bleu, 14)).join('') +
    L(R.Y(20) + 12, [[56, '20', gris]]) + L(R.Y(5) + 6, [[62, '5', gris]]) + T(380, 150, 'line: exact formula', { a: 'start', c: vert }) + T(380, 200, 'dots: SciPy', { a: 'start', c: bleu }) +
    T(R.X(10) + 10, R.Y(10.52) + 62, '10.52 °C', { a: 'end', c: bleu, s: 40 }) + L(520, [[R.X(0), '0', gris], [R.X(10), '10', gris]]) + T(400, 565, 'time (h)', { c: gris });
}
{
  const R = repere(0, 1, 0, 0.055, { x: 90, y: 100, l: 640, h: 370 });
  const e = ref.ressort.map((s) => Math.abs(s[0] - s[1]));
  const barre = (x, v) => Bx(R.X(x), R.Y(v), 170, R.Y(0) - R.Y(v), peche, rouge, 0) + T(R.X(x) + 85, R.Y(v) - 16, `${v.toFixed(3)} m`, { c: rouge, s: 38 });
  F['26-erreur-locale'] = T(400, 50, 'spring, default tolerances', { s: 40 }) + R.axes + barre(0.14, e[0]) + barre(0.6, e[1]) + L(520, [[R.X(0.14) + 85, 'after 10 s'], [R.X(0.6) + 85, 'after 20 s']], { s: 36 }) + T(400, 575, 'small errors add up, step after step', { s: 36 });
}
{
  const R = repere(0, 10.4, 5, 20.8, { x: 90, y: 95, l: 640, h: 370 });
  const vrai = (t) => refroidir(20, t) + (t > 6 ? 15 * (Math.exp(-Math.max(t - 7, 0) / 10) - Math.exp(-(t - 6) / 10)) : 0);
  F['27-impulsion'] = T(400, 48, 'one hour of heating, missed', { s: 40 }) + Bx(R.X(6), 95, R.X(7) - R.X(6), 370, peche, 'none', 0) + T(R.X(6.5), 135, 'heating', { c: rouge }) + R.axes + Ch(suite(0, 10, 200, (t) => R.p(t, vrai(t))), vert, 7) +
    Ch(suite(0, 10, 80, (t) => R.p(t, refroidir(20, t))), bleu, 5, '16 12') + ref.bouffee.pas.map((t) => Pt(...R.p(t, refroidir(20, t)), bleu, 14)).join('') +
    L(R.Y(20) + 12, [[56, '20', gris]]) + T(R.X(10) + 10, R.Y(14.6), '11.58 °C', { a: 'end', c: vert, s: 38 }) + T(R.X(10) + 10, R.Y(10.52) + 56, '10.52 °C', { a: 'end', c: bleu, s: 38 }) +
    L(510, [[R.X(0), '0', gris], [R.X(6), '6', gris], [R.X(7), '7', gris], [R.X(10), '10 h', gris]]) + T(400, 570, 'dots: where SciPy stopped', { c: bleu, s: 36 });
}
export default F;
