import { volPrecis } from '../../src/lib/simulateurs/calculs.ts';
import reference from '../../src/lib/simulateurs/references/python-pour-calculer.json' with { type: 'json' };
import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';

// Couleurs de la leçon : nom et programme en bleu, valeur calculée en vert, erreur ou piège en rouge, outil en violet.
const A = {};
/** La boucle du ballon, dans les deux ordres : même calcul que le simulateur, comparé ici aux valeurs de Python. */
function vol(vitesseAvant, dt) {
  const vx = 25 * Math.cos((40 * Math.PI) / 180);
  let vy = 25 * Math.sin((40 * Math.PI) / 180);
  const points = [{ x: 0, y: 0 }];
  for (;;) {
    const p = points.at(-1);
    if (vitesseAvant) vy -= 9.81 * dt;
    const q = { x: p.x + vx * dt, y: p.y + vy * dt };
    if (!vitesseAvant) vy -= 9.81 * dt;
    if (q.y >= 0) { points.push(q); continue; }
    const portee = p.x + ((q.x - p.x) * p.y) / (p.y - q.y);
    const attendu = reference.ordre.find((o) => o.avant === Number(vitesseAvant) && o.dt === dt).portee;
    if (Math.abs(portee - attendu) > 1e-5) throw new Error(`portée ${portee}, attendue ${attendu}`);
    return { points: [...points, { x: portee, y: 0 }], portee };
  }
}
const papier = '#f1f5fb';
const e = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
/** Ligne de programme, en chasse fixe. */
const C = (x, y, t, { c = encre, s = 32, a = 'start' } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-family="Consolas, Menlo, monospace" font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700" xml:space="preserve">${e(t)}</text>`;
/** Bloc de programme : [retrait, texte, couleur]. */
const Prog = (x, y, l, h, lignes, s = 32, pas = 50) =>
  Bx(x, y, l, h, papier, clair) + lignes.map(([d, t, c], i) => C(x + 24 + d * s * 1.6, y + 24 + s * 0.75 + i * pas, t, { c, s })).join('');
const croix = (x, y, k = 16, c = rouge) => Lg(x - k, y - k, x + k, y + k, c, 8) + Lg(x - k, y + k, x + k, y - k, c, 8);

A['01-programme'] = T(400, 62, 'one line after the other', { s: 40 }) + Prog(140, 120, 340, 280, [[0, 'x = 0.0'], [0, 'x = x + 7.66'], [0, 'print(x)']], 34, 90) +
  Fl(90, 140, 90, 390, bleu, 9) + T(90, 440, 'top to bottom', { c: bleu, a: 'start' }) + Fl(490, 339, 560, 339, vert) + Bx(570, 270, 190, 130, menthe, vert) + C(665, 350, '7.66', { c: vert, s: 44, a: 'middle' }) +
  T(665, 245, 'screen', { c: vert }) + T(400, 540, 'a thousand times? no slip', { s: 36, c: gris });

A['02-lire'] = T(400, 62, 'what Python does with the file', { s: 40 }) + T(195, 125, 'ballon.py', { c: bleu, s: 36 }) + `<path d="M40 150H300L350 200V420H40Z" fill="${ciel}" stroke="${bleu}" stroke-width="4"/>` +
  ['x = 0.0', 'x = x + 7.66', 'print(x)'].map((t, i) => C(66, 240 + i * 70, t, { s: 34 })).join('') + Fl(362, 200, 432, 200) + boite(445, 150, 325, 100, '1 read it all', bleu, ciel, 38) + Fl(607, 256, 607, 292) +
  boite(445, 300, 325, 100, '2 run each line', violet, lilas, 38) + Fl(607, 406, 607, 442) + boite(445, 450, 325, 100, '3 stop', gris, papier, 38) + T(195, 500, 'the file stays', { c: gris, s: 36 });

const montre = (y, code, vu) => Bx(30, y, 430, 100, papier, clair) + C(52, y + 62, code, { s: 34, c: vu ? encre : gris }) + (vu ? Fl(474, y + 50, 560, y + 50, vert) + C(670, y + 66, vu, { c: vert, s: 48, a: 'middle' }) : Lg(474, y + 50, 560, y + 50, clair, 6, '4 14') + T(670, y + 62, 'nothing', { c: gris, s: 36 }));
A['03-ecran'] = Bx(575, 110, 195, 400, menthe, vert) + T(245, 80, 'program', { c: bleu, s: 40 }) + T(672, 80, 'screen', { c: vert, s: 40 }) + montre(130, 'print(19.15 * 0.4)', '7.66') + montre(260, 'print(7.66 + 7.66)', '15.32') + montre(390, '7.66 + 7.66', '') +
  T(400, 570, 'no print, nothing shown', { s: 38 });

const outil = (y, ligne, nom, d, c, f) => Bx(30, y, 330, 110, papier, clair) + C(195, y + 67, ligne, { s: 36, a: 'middle', c }) + Fl(450, y + 55, 374, y + 55, c, 9) + Bx(465, y, 305, 110, f, c) + T(617, y + 48, nom, { c, s: 38 }) + T(617, y + 90, d, { s: 30 });
A['04-bibliotheque'] = T(400, 62, 'borrow tools already written', { s: 42 }) + T(195, 135, 'program', { c: bleu, s: 38 }) + T(617, 135, 'libraries', { c: violet, s: 38 }) + outil(165, 'import math', 'math', 'comes with Python', violet, lilas) + outil(315, 'import numpy', 'numpy', 'added separately', bleu, ciel) +
  T(400, 530, 'import says which tools are used', { s: 38 });

const projet = (x, t, v, c, f) => Bx(x, 110, 350, 230, f, c) + T(x + 175, 165, t, { c, s: 36 }) + Bx(x + 35, 200, 280, 100, '#ffffff', c) + T(x + 175, 262, v, { s: 34 });
A['05-environnement'] = T(400, 62, 'one project, one box', { s: 42 }) + projet(30, 'ball project', 'tool, version 2', bleu, ciel) + projet(420, 'old project', 'tool, version 1', violet, lilas) +
  Fl(205, 440, 205, 354, gris) + Fl(595, 440, 595, 354, gris) + Bx(30, 450, 740, 100, papier, gris) + T(400, 512, 'the same Python underneath', { s: 38 });

const etiquette = (y, nom, valeur) => `<path d="M60 ${y}H250L300 ${y + 50}L250 ${y + 100}H60Z" fill="${ciel}" stroke="${bleu}" stroke-width="4"/>` + C(150, y + 64, nom, { c: bleu, s: 46, a: 'middle' }) +
  Fl(316, y + 50, 430, y + 50) + Bx(450, y, 280, 100, menthe, vert) + C(590, y + 64, valeur, { c: vert, s: 46, a: 'middle' });
A['06-variable'] = T(170, 80, 'name', { c: bleu, s: 42 }) + T(590, 80, 'value', { c: vert, s: 42 }) + etiquette(115, 'vx', '19.15') + etiquette(255, 'dt', '0.4') + etiquette(395, 'x', '0.0') + T(400, 565, 'a name points to a value', { s: 38 });

A['07-devient'] = Bx(70, 90, 660, 110, papier, clair) + C(400, 162, 'x = x + 7.66', { s: 56, a: 'middle' }) + Lg(362, 182, 584, 182, vert, 7) + Lg(214, 182, 248, 182, bleu, 7) +
  T(560, 262, '1 calculate the right', { c: vert, s: 34 }) + T(180, 262, '2 store it in x', { c: bleu, s: 34 }) + boite(420, 300, 290, 100, '7.66 + 7.66', vert, menthe, 38) +
  Fl(565, 412, 565, 470, vert) + boite(420, 480, 290, 90, '15.32', vert, menthe, 44) + Fl(404, 525, 300, 525, bleu) + Bx(80, 480, 210, 90, ciel, bleu) + C(185, 538, 'x', { c: bleu, s: 46, a: 'middle' }) +
  Lg(185, 474, 185, 400, clair, 5, '4 14') + T(185, 380, 'was 7.66', { c: gris });

A['08-afficher'] = T(400, 62, 'calculate with all digits, show two', { s: 38 }) + Bx(60, 110, 680, 120, papier, clair) + C(400, 188, 'f"{x:.2f} m"', { s: 58, a: 'middle' }) +
  Fl(290, 330, 290, 210, bleu, 5) + Fl(400, 330, 400, 210, vert, 5) + Fl(544, 330, 544, 210, violet, 5) + T(280, 372, 'value', { c: bleu, s: 36 }) + T(408, 372, 'digits', { c: vert, s: 36 }) + T(560, 372, 'text', { c: violet, s: 36 }) +
  C(60, 500, '76.60444…', { s: 36, c: gris }) + Fl(300, 488, 440, 488) + Bx(460, 430, 280, 110, menthe, vert) + C(600, 502, '76.60 m', { c: vert, s: 46, a: 'middle' });

A['09-importer'] = Bx(30, 110, 320, 400, lilas, violet) + T(190, 80, 'math library', { c: violet, s: 38 }) + ['cos', 'sin', 'radians'].map((t, i) => Bx(60, 140 + i * 120, 260, 94, '#ffffff', violet) + C(190, 200 + i * 120, t, { c: violet, s: 40, a: 'middle' })).join('') +
  Fl(364, 187, 470, 187, bleu, 9) + Bx(480, 110, 290, 400, ciel, bleu) + T(625, 80, 'your program', { c: bleu, s: 38 }) + C(500, 200, 'cos(0.698)', { s: 38 }) + Fl(620, 230, 620, 320, vert) + C(625, 380, '0.766', { c: vert, s: 48, a: 'middle' }) + T(400, 565, 'import brings a tool in', { s: 38 });

A['10-fonction'] = Fl(60, 210, 226, 210, bleu, 9) + Fl(60, 350, 226, 350, bleu, 9) + C(130, 185, 'v = 25', { c: bleu, s: 34, a: 'middle' }) + C(130, 325, 'angle = 40', { c: bleu, s: 32, a: 'middle' }) +
  Bx(240, 130, 310, 300, lilas, violet, 30) + C(395, 210, 'portee', { c: violet, s: 48, a: 'middle' }) + T(395, 300, 'same recipe', { s: 34 }) + T(395, 345, 'every time', { s: 34 }) + Fl(560, 280, 640, 280, vert, 9) + T(705, 240, 'returns', { c: vert }) +
  C(715, 296, '62.74', { c: vert, s: 44, a: 'middle' }) + T(130, 480, 'parameters', { c: bleu, s: 36 }) + T(400, 560, 'things in, one result out', { s: 38 });

const appel = (y, t, v, c = vert) => Bx(40, y, 420, 96, ciel, bleu) + C(250, y + 61, t, { c: bleu, s: 38, a: 'middle' }) + Fl(476, y + 48, 550, y + 48) + C(660, y + 63, v, { c, s: 44, a: 'middle' });
A['11-appeler'] = T(400, 66, 'defined once, called three times', { s: 40 }) + appel(110, 'portee(25, 40)', '62.74 m') + appel(230, 'portee(25, 45)', '63.71 m') + appel(350, 'portee(50, 40)', '250.97 m', rouge) +
  T(400, 530, 'speed × 2, range × 4', { c: rouge, s: 42 });

const t5 = [0, 1, 2, 3, 4].map((i) => ({ avant: 7.66 * i, apres: 7.66 * (i + 1) }));
{
  const R = repere(0, 40, 0, 1, { x: 60, y: 0, l: 680, h: 330 });
  A['12-for'] = Bx(150, 40, 500, 130, papier, clair) + C(180, 92, 'for i in range(5):', { s: 36, c: violet }) + C(238, 144, 'x = x + 7.66', { s: 36 }) + Lg(40, 330, 770, 330, gris, 5) + Pt(R.X(0), 330, encre, 12) +
    t5.map((t, i) => `<path d="M${r(R.X(t.avant))} 318Q${r(R.X((t.avant + t.apres) / 2))} 236 ${r(R.X(t.apres) - 3)} 312" fill="none" stroke="${vert}" stroke-width="7"/>` + Pt(R.X(t.apres), 330, vert, 12) +
      T(R.X((t.avant + t.apres) / 2), 262, `i = ${i}`, { c: violet, s: 30 })).join('') + C(R.X(38.3), 395, '38.30 m', { c: vert, s: 40, a: 'middle' }) + T(R.X(0), 395, '0', { s: 36 }) + T(400, 520, 'five laps, one line to write', { s: 40 });
}
A['13-range'] = C(400, 90, 'range(10)', { c: violet, s: 60, a: 'middle' }) + Array.from({ length: 10 }, (_, i) => Bx(24 + i * 66, 180, 60, 100, lilas, violet, 10)).join('') +
  `<text x="54" y="245" font-family="Consolas, Menlo, monospace" font-size="42" fill="${violet}" font-weight="700" text-anchor="middle">${Array.from({ length: 10 }, (_, i) => `<tspan x="${54 + i * 66}">${i}</tspan>`).join('')}</text>` +
  `<rect x="696" y="180" width="80" height="100" rx="10" fill="none" stroke="${rouge}" stroke-width="4" stroke-dasharray="8 10"/>` + C(736, 245, '10', { c: rouge, s: 42, a: 'middle' }) + Lg(24, 310, 678, 310, violet, 6) + T(351, 365, 'ten numbers, from 0 to 9', { c: violet, s: 38 }) +
  Fl(736, 410, 736, 300, rouge) + T(776, 455, 'never reached', { c: rouge, a: 'end', s: 36 }) + T(400, 550, 'the end is not included', { s: 42 });

A['14-indentation'] = Prog(30, 70, 460, 400, [[0, 'x = 0.0'], [0, 'for i in range(5):', violet], [1, 'x = x + 7.66', vert], [1, 'print(x)', vert], [0, 'print("m")']], 34, 78) + `<rect x="90" y="238" width="382" height="146" rx="12" fill="none" stroke="${vert}" stroke-width="5"/>` +
  Fl(560, 311, 484, 311, vert) + T(572, 300, 'pushed in:', { c: vert, a: 'start', s: 36 }) + T(572, 345, '5 times', { c: vert, a: 'start', s: 36 }) + Fl(560, 428, 484, 428) + T(572, 440, 'at the edge:', { a: 'start', s: 36 }) + T(572, 485, 'once, after', { a: 'start', s: 36 }) + T(400, 560, 'four spaces make the difference', { s: 38 });

A['15-condition'] = Bx(230, 40, 340, 110, lilas, violet) + C(400, 110, 'if y < 0:', { c: violet, s: 48, a: 'middle' }) + Fl(310, 160, 210, 260, vert) + Fl(490, 160, 590, 260, gris) + C(180, 215, 'True', { c: vert, s: 38, a: 'middle' }) + C(640, 215, 'False', { c: gris, s: 38, a: 'middle' }) +
  boite(40, 275, 330, 100, 'in the ground', vert, menthe, 38) + boite(430, 275, 330, 100, 'still flying', gris, papier, 38) + C(150, 490, '=', { c: bleu, s: 70, a: 'middle' }) + T(200, 482, 'stores', { c: bleu, a: 'start', s: 42 }) + C(500, 490, '==', { c: rouge, s: 70, a: 'middle' }) + T(560, 482, 'asks', { c: rouge, a: 'start', s: 42 });

const eu = Array.from({ length: 11 }, (_, n) => [19.1511 * 0.4 * n, 16.0697 * 0.4 * n - (9.81 * 0.16 * n * (n - 1)) / 2]);
{
  const R = repere(0, 80, -7, 18, { x: 50, y: 130, l: 700, h: 410 });
  A['16-while'] = C(400, 66, 'while y >= 0:', { c: violet, s: 50, a: 'middle' }) + Lg(30, R.Y(0), 770, R.Y(0), gris, 5) + Ch(eu.map((p) => R.p(...p)), clair, 5) + eu.map((p, i) => Pt(...R.p(...p), i === 10 ? rouge : vert, 13)).join('') +
    T(R.X(35), R.Y(8), 'True: one more lap', { c: vert, s: 38 }) + T(R.X(73), R.Y(-6.35) + 12, 'False: stop', { c: rouge, a: 'end', s: 38 }) + T(R.X(1), R.Y(0) + 50, 'ground, y = 0', { c: gris, a: 'start' });
}
const ordre = (x, t, a, b, c, f) => Bx(x, 120, 360, 270, f, c) + T(x + 180, 170, t, { c, s: 36 }) + C(x + 180, 260, a, { s: 32, a: 'middle', c: a.startsWith('y') ? vert : rouge }) + C(x + 180, 340, b, { s: 32, a: 'middle', c: b.startsWith('y') ? vert : rouge });
A['17-ordre'] = T(400, 66, 'same two lines, swapped', { s: 42 }) + ordre(25, 'move first', 'y = y + vy*dt', 'vy = vy - g*dt', bleu, ciel) + ordre(415, 'slow down first', 'vy = vy - g*dt', 'y = y + vy*dt', violet, lilas) + Fl(205, 400, 205, 460, bleu) + Fl(595, 400, 595, 460, violet) +
  T(205, 515, '70.3 m', { c: bleu, s: 48 }) + T(595, 515, '?', { c: violet, s: 64 });
{
  const R = repere(0, 76, 0, 18, { x: 45, y: 120, l: 715, h: 360 });
  const tr = (v) => v.points.map((p) => R.p(p.x, p.y));
  const [E, P, V] = [volPrecis(0), vol(false, 0.4), vol(true, 0.4)];
  A['18-trop-tot'] = Lg(30, 480, 770, 480, gris, 5) + Ch(tr(E), vert, 6, '12 14') + Ch(tr(P), bleu, 6) + Ch(tr(V), violet, 6) + tr(P).map((p) => Pt(...p, bleu, 9)).join('') + tr(V).map((p) => Pt(...p, violet, 9)).join('') +
    T(R.X(V.portee) - 14, 535, '54.9 m', { c: violet, s: 36 }) + T(R.X(62.74), 580, '62.7 m exact', { c: vert, s: 36 }) + Lg(R.X(62.74), 490, R.X(62.74), 545, vert, 4) + T(R.X(P.portee) + 14, 535, '70.3 m', { c: bleu, s: 36 }) +
    T(400, 62, 'too far, or too short', { s: 42 }) + T(R.X(25), 415, 'slow down first', { c: violet }) + T(R.X(49), 165, 'move first', { c: bleu, a: 'start' });
}
const cases = (x, y, l, vals, c, f) => vals.map((v, i) => Bx(x + i * l, y, l - 10, 90, f, c, 10) + C(x + i * l + (l - 10) / 2, y + 58, v, { c, s: 34, a: 'middle' })).join('');
A['19-liste'] = T(400, 66, 'one name, several values', { s: 42 }) + C(130, 185, 'xs', { c: bleu, s: 46 }) + Fl(200, 172, 270, 172) + cases(290, 125, 150, ['0.0', '7.66'], bleu, ciel) +
  C(400, 305, 'xs.append(15.32)', { c: violet, s: 46, a: 'middle' }) + Fl(400, 328, 400, 392, violet) + cases(180, 410, 150, ['0.0', '7.66'], bleu, ciel) + cases(480, 410, 150, ['15.32'], vert, menthe) + T(550, 555, 'added at the end', { c: vert, s: 36 });
A['20-indice'] = C(400, 80, 'xs = [0.0, 7.66, 15.32]', { s: 44, a: 'middle' }) + cases(100, 230, 150, ['0.0', '7.66', '15.32'], bleu, ciel) + ['xs[0]', 'xs[1]', 'xs[2]'].map((t, i) => C(170 + i * 150, 205, t, { c: violet, s: 34, a: 'middle' })).join('') +
  `<rect x="550" y="230" width="140" height="90" rx="10" fill="none" stroke="${rouge}" stroke-width="4" stroke-dasharray="8 10"/>` + C(620, 205, 'xs[3]', { c: rouge, s: 34, a: 'middle' }) + croix(620, 275, 20) + Fl(470, 410, 470, 335, vert) + T(470, 455, 'xs[-1] is the last one', { c: vert, s: 36 }) + T(400, 555, 'counting starts at 0', { s: 42 });
{
  const Y = (v) => 470 - v * 19;
  A['21-garder'] = C(400, 62, 'ys: 11 heights kept', { s: 42, a: 'middle' }) + eu.map(([, y], i) => { const c = i === 5 ? vert : i === 10 ? rouge : bleu; return Bx(50 + i * 65, i ? Math.min(Y(y), Y(0)) : Y(0) - 6, 48, Math.max(6, Math.abs(y) * 19), i === 5 ? menthe : i === 10 ? peche : ciel, c, 4); }).join('') +
    Lg(30, Y(0), 770, Y(0), gris, 5) + T(399, 138, 'max(ys) is 16.44', { c: vert, s: 36 }) + T(668, 560, 'ys[-1] is −6.35', { c: rouge, a: 'end', s: 36 }) + C(74, 455, '0', { a: 'middle', s: 34, c: bleu });
}
{
  const l = [[0.4, 70.28, 10], [0.1, 64.65, 34], [0.01, 62.93, 329], [0.003, 62.8, 1094]];
  A['22-mille'] = T(400, 60, 'range (m) and number of laps', { s: 40 }) + Lg(60, 470, 750, 470, vert, 6) + l.map(([, p, n], i) => Bx(85 + i * 172, 470 - (p - 62.74) * 42, 110, Math.max(3, (p - 62.74) * 42), ciel, bleu, 2) +
    T(140 + i * 172, 448 - (p - 62.74) * 42, p.toFixed(2), { c: bleu, s: 36 }) + T(140 + i * 172, 575, i ? `${n}` : '10 laps', { s: 40 })).join('') + T(755, 515, 'exact: 62.74 m', { c: vert, a: 'end' });
}
const Err = (y, l1, l2, s = 30) => Bx(30, y, 740, l2 ? 110 : 76, peche, rouge) + C(50, y + 46, l1, { c: rouge, s }) + (l2 ? C(50, y + 88, l2, { c: rouge, s }) : '');
A['23-trace'] = T(400, 56, 'read it from the bottom up', { s: 42 }) + Bx(100, 90, 670, 330, papier, clair) + C(120, 140, 'File "ballon.py", line 4, in <module>', { s: 28 }) + C(160, 190, 'print(chute(16.07, 0.4))', { s: 28, c: gris }) + C(120, 280, 'File "ballon.py", line 3, in chute', { s: 28 }) + C(160, 330, 'return vy - G * dt', { s: 28, c: gris }) +
  Bx(100, 432, 670, 104, peche, rouge) + C(120, 474, "NameError: name 'G' is not defined.", { s: 30, c: rouge }) + C(120, 516, "Did you mean: 'g'?", { s: 30, c: rouge }) + Fl(50, 530, 50, 100, bleu, 9) + T(790, 575, '1 what happened', { c: rouge, a: 'end', s: 32 }) + T(750, 385, '2 where', { c: bleu, a: 'end', s: 32 });
A['24-nom'] = T(400, 60, 'Python only knows exact names', { s: 40 }) + [['g', '9.81'], ['dt', '0.4']].map(([n, v], i) => Bx(60 + i * 250, 110, 220, 110, ciel, bleu) + C(170 + i * 250, 178, `${n} = ${v}`, { c: bleu, s: 38, a: 'middle' })).join('') +
  `<rect x="560" y="110" width="180" height="110" rx="16" fill="none" stroke="${rouge}" stroke-width="4" stroke-dasharray="8 10"/>` + C(650, 180, 'G = ?', { c: rouge, s: 38, a: 'middle' }) + C(400, 310, 'vy = vy - G * dt', { s: 44, a: 'middle' }) + Fl(484, 378, 484, 326, rouge) +
  Err(400, "NameError: name 'G' is not defined.", "Did you mean: 'g'?") + T(400, 570, 'fix: write g', { c: vert, s: 38 });
A['25-retrait'] = Prog(60, 40, 480, 200, [[0, 'x = 0.0'], [0, 'for i in range(3):', violet], [0, 'x = x + 7.66', rouge]], 36, 60) + Fl(660, 205, 390, 205, rouge) + T(670, 196, '4 spaces', { c: rouge, a: 'start', s: 28 }) + T(670, 232, 'missing', { c: rouge, a: 'start', s: 28 }) +
  Err(290, 'IndentationError: expected an indented', "block after 'for' statement on line 2") + T(400, 480, 'seen before the first line runs:', { s: 38 }) + T(400, 535, 'nothing is calculated', { s: 38 });
A['26-type'] = C(45, 115, '19.15 * 0.4', { s: 42 }) + Fl(400, 100, 490, 100, vert) + C(610, 116, '7.66', { c: vert, s: 48, a: 'middle' }) + T(45, 165, 'number × number', { c: vert, a: 'start' }) + C(45, 275, '19.15 * "0.4"', { s: 42 }) + Fl(400, 260, 490, 260, rouge) + croix(610, 260, 26) +
  T(45, 325, 'number × text', { c: rouge, a: 'start' }) + Err(380, "TypeError: can't multiply sequence", "by non-int of type 'float'", 32) + T(400, 560, 'quotes turn a number into text', { s: 38 });
A['27-corriger'] = boite(40, 60, 320, 110, '1 last line', rouge, peche, 38) + boite(440, 60, 320, 110, '2 line number', bleu, ciel, 38) + boite(440, 290, 320, 110, '3 one change', violet, lilas, 38) + boite(40, 290, 320, 110, '4 run again', bleu, ciel, 38) + Fl(366, 115, 434, 115) + Fl(600, 176, 600, 284) + Fl(434, 345, 366, 345) +
  Fl(200, 284, 200, 176, rouge) + T(220, 242, 'message', { c: rouge, a: 'start' }) + Fl(200, 406, 200, 470, vert) + T(220, 450, 'no message', { c: vert, a: 'start' }) + boite(40, 480, 720, 90, '5 compare with a known result', vert, menthe, 40);
export default A;
