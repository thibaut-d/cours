import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, halo } from './outils.mjs';
import { determinant, deuxPieces } from '../../src/lib/simulateurs/lecons/vecteurs-matrices-systemes.ts';

// Couleurs : pièce 1 et première colonne en rouge, pièce 2 et seconde colonne en bleu, pièce 3 en vert, résultats en violet.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const COULEUR = [rouge, bleu, vert], FOND = [peche, ciel, menthe];
const titre = (t, s = 42) => T(400, 62, t, { s });
const polygone = (pts, c, f, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" fill-opacity="${o}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
/** Plan quadrillé à échelles égales : k pixels par unité. */
function plan(x0, x1, y0, y1, ox, oy, k, axes = true) {
  const X = (v) => ox + v * k, Y = (v) => oy - v * k;
  let g = '';
  for (let i = x0; i <= x1; i++) g += Lg(X(i), Y(y0), X(i), Y(y1), clair, 2);
  for (let j = y0; j <= y1; j++) g += Lg(X(x0), Y(j), X(x1), Y(j), clair, 2);
  if (axes) g += Lg(X(x0), Y(0), X(x1), Y(0), gris, 4) + Lg(X(0), Y(y0), X(0), Y(y1), gris, 4);
  return { X, Y, g, p: (a, b) => [X(a), Y(b)], f: (a, b, c, d, col, e = 9) => Fl(X(a), Y(b), X(c), Y(d), col, e) };
}
/** Crochets d’une matrice. */
const crochets = (x, y, l, h, c = encre) => Ch([[x + 18, y], [x, y], [x, y + h], [x + 18, y + h]], c, 5) + Ch([[x + l - 18, y], [x + l, y], [x + l, y + h], [x + l - 18, y + h]], c, 5);
/** Une pièce : boîte colorée avec un texte au milieu. */
const piece = (i, x, y, l, h, t, s = 40) => Bx(x, y, l, h, FOND[i], COULEUR[i], 6) + T(x + l / 2, y + h / 2 + s * 0.35, t, { c: COULEUR[i], s });

// --- 1. Une liste devient une flèche
A['01-vecteur'] = titre('one list, one number per room', 40) + [4, 8, 4].map((v, i) => piece(i, 60 + i * 230, 120, 220, 150, `${5 + v} °C`, 50) + T(170 + i * 230, 312, `room ${i + 1}`, { c: COULEUR[i], s: 34 }) + Fl(170 + i * 230, 335, 330 + i * 70, 418, COULEUR[i], 5)).join('') +
  T(400, 480, 'x = (4, 8, 4)', { s: 64, c: violet }) + T(400, 555, 'degrees above outside (5 °C)', { s: 34, c: gris });
{
  const P = plan(0, 6, 0, 4, 130, 480, 90);
  A['02-fleche'] = titre('4 across, 3 up: one arrow') + P.g + Lg(...P.p(0, 0), ...P.p(4, 0), rouge, 7, '14 12') + Lg(...P.p(4, 0), ...P.p(4, 3), bleu, 7, '14 12') + P.f(0, 0, 4, 3, violet, 10) +
    T(P.X(2), 535, '4 m', { c: rouge, s: 44 }) + halo(T(P.X(4) + 20, P.Y(1.5) + 14, '3 m', { ...S, c: bleu, s: 44 })) + halo(T(P.X(1.9), P.Y(2.45), 'u = (4, 3)', { c: violet, s: 44 }));
}
{
  const P = plan(0, 7, 0, 4, 85, 500, 90);
  A['03-addition'] = titre('put the arrows end to end') + P.g + P.f(0, 0, 4, 3, rouge) + P.f(4, 3, 6, 2, bleu) + P.f(0, 0, 6, 2, violet, 11) +
    halo(T(P.X(1.15), P.Y(2.35), 'u = (4, 3)', { c: rouge, s: 40 })) + halo(T(P.X(5.45), P.Y(3.05), 'v = (2, −1)', { c: bleu, s: 40 })) + halo(T(P.X(4.6), P.Y(0.65), 'u + v = (6, 2)', { c: violet, s: 44 }));
}
{
  const P = plan(0, 7, 0, 4, 85, 500, 90, false);
  A['04-multiplier'] = titre('longer, or turned around') + P.g + P.f(0.5, 3.5, 2.5, 2.5, bleu) + P.f(3, 4, 7, 2, violet) + P.f(2.5, 0.5, 0.5, 1.5, rouge) +
    halo(T(P.X(1.8), P.Y(3.55), 'v', { c: bleu, s: 50 })) + halo(T(P.X(5.5), P.Y(3.4), '2v', { c: violet, s: 50 })) + halo(T(P.X(2), P.Y(1.25), '−v', { c: rouge, s: 50 })) +
    T(P.X(5), P.Y(1.15), 'v = (2, −1)', { c: bleu, s: 36 }) + T(P.X(5), P.Y(0.55), '2v = (4, −2)', { c: violet, s: 36 });
}
{
  const Y = (v) => 480 - v * 42, X = (i) => 130 + i * 160;
  A['05-effets'] = titre('add up the effects') + Lg(90, 480, 560, 480, gris, 4) + [[1, 2], [3, 2], [1, 2]].map(([c, s], i) => Bx(X(i), Y(2 * c), 110, 2 * c * 42, peche, rouge, 4) + Bx(X(i), Y(2 * c + s), 110, s * 42, ciel, bleu, 4) +
    T(X(i) + 55, Y(2 * c + s) - 16, `${2 * c + s} °C`, { c: violet, s: 40 }) + T(X(i) + 55, 530, `room ${i + 1}`, { s: 32 })).join('') +
    T(680, 250, 'sun', { c: bleu, s: 44 }) + T(680, 400, 'device', { c: rouge, s: 44 }) + T(680, 445, '2 × 200 W', { c: rouge, s: 32 });
}
// --- 2. Mesurer et comparer
{
  const P = plan(0, 6, 0, 4, 130, 470, 88);
  A['06-norme'] = titre('the length of the arrow') + P.g + polygone([P.p(0, 0), P.p(4, 0), P.p(4, 3)], gris, lilas, 0.6) + Ch([[P.X(4) - 28, P.Y(0)], [P.X(4) - 28, P.Y(0) - 28], [P.X(4), P.Y(0) - 28]], gris, 4) + P.f(0, 0, 4, 3, violet, 10) +
    halo(T(P.X(2), P.Y(0.25), '4 m', { c: rouge, s: 40 })) + halo(T(P.X(4) + 20, P.Y(1.5) + 14, '3 m', { ...S, c: bleu, s: 44 })) + halo(T(P.X(1.6), P.Y(2.1), '5 m', { c: violet, s: 54 })) + T(400, 555, '√(4² + 3²) = √25 = 5', { c: violet, s: 44 });
}
A['07-produit-scalaire'] = titre('multiply by pairs, then add') + [[4, 160], [8, 320], [4, 160]].map(([v, w], i) => Bx(45 + i * 260, 120, 190, 210, FOND[i], COULEUR[i], 12) + T(140 + i * 260, 200, `40 × ${v}`, { c: COULEUR[i], s: 48 }) + T(140 + i * 260, 290, `${w} W`, { s: 48 }) +
  Fl(140 + i * 260, 340, 330 + i * 70, 425, COULEUR[i], 5)).join('') + T(270, 242, '+', { s: 50 }) + T(530, 242, '+', { s: 50 }) + T(400, 500, 'k · x = 640 W', { c: violet, s: 64 });
{
  const un = (cx, ang, s, mot, c) => {
    const oy = 330, k = 165, a = (ang * Math.PI) / 180, x0 = cx - (ang > 90 ? -10 : ang === 90 ? 60 : 85);
    return Fl(x0, oy, x0 + (ang > 90 ? 100 : 170), oy, rouge, 9) + Fl(x0, oy, x0 + k * Math.cos(a) * (ang > 90 ? 0.8 : 1), oy - k * Math.sin(a), bleu, 9) + T(cx, 440, s, { c, s: 60 }) + T(cx, 505, mot.split('|').map((m, i) => `<tspan x="${cx}" dy="${i * 42}">${m}</tspan>`).join(''), { c, s: 32 });
  };
  A['08-angle'] = titre('what the sign of u · v tells you', 40) + un(140, 37, 'u · v > 0', 'roughly the|same way', vert).replace('font-size="60"', 'font-size="46"') + un(400, 90, 'u · v = 0', 'right angle', violet).replace('font-size="60"', 'font-size="46"') + un(660, 130, 'u · v &lt; 0', 'roughly|opposite ways', rouge).replace('font-size="60"', 'font-size="46"') +
    Lg(270, 120, 270, 540, clair, 4) + Lg(530, 120, 530, 540, clair, 4);
}
{
  const [ox, oy, k] = [280, 430, 100];
  A['09-produit-vectoriel'] = titre('one arrow for a whole wall') + polygone([[ox, oy], [ox + 4 * k, oy], [ox + 4 * k, oy - 2.5 * k], [ox, oy - 2.5 * k]], gris, menthe, 0.8) + Fl(ox, oy, ox + 4 * k, oy, rouge, 10) + Fl(ox, oy, ox, oy - 2.5 * k, bleu, 10) + Fl(ox, oy, ox - 150, oy + 95, violet, 11) +
    T(ox + 2 * k, oy + 52, 'u: 4 m', { c: rouge, s: 42 }) + T(ox - 22, oy - 1.4 * k, 'v: 2.5 m', { ...G, c: bleu, s: 42 }) + T(ox + 2 * k, oy - 1.2 * k, '10 m²', { c: vert, s: 56 }) + T(ox - 110, oy + 145, 'u × v', { c: violet, s: 48 }) + T(ox + 60, oy + 145, 'square to the wall, size 10 m²', { ...S, c: violet, s: 31 });
}
// --- 3. Une matrice transforme
const cases = (x, y, l, h, lignes, col, s = 52) => lignes.map((L, i) => L.map((v, j) => T(x + l * (j + 0.5), y + h * (i + 0.5) + s * 0.35, String(v).replace('-', '−'), { c: col(i, j), s })).join('')).join('');
A['10-matrice'] = titre('rows are rooms, columns are sources', 38) + Bx(300, 190, 130, 300, peche, 'none', 10) + Bx(450, 190, 130, 300, ciel, 'none', 10) + crochets(275, 180, 330, 320) + cases(290, 190, 150, 100, [[1, 2], [3, 2], [1, 2]], (_, j) => [rouge, bleu][j], 60) +
  T(365, 155, 'device', { c: rouge, s: 38 }) + T(515, 155, 'sun', { c: bleu, s: 38 }) + T(250, 356, 'room 2', { ...G, s: 40 }) + Bx(285, 290, 310, 100, 'none', violet, 10);
/** Trois nombres l’un sous l’autre, celui du milieu en couleur. */
const colonne = (x, l, c) => `<text font-size="48" text-anchor="middle" font-weight="700">${l.map((t, i) => `<tspan x="${x}" y="${180 + i * 110}" fill="${i === 1 ? c : encre}">${t}</tspan>`).join('')}</text>`;
A['11-matrice-vecteur'] = titre('one row at a time') + '<g transform="translate(148 0)">' + colonne(86, ['1', '3', '1'], violet) + colonne(154, ['2', '2', '2'], violet) + crochets(40, 120, 160, 310) + Bx(48, 238, 144, 74, 'none', violet, 8) +
  crochets(225, 175, 80, 200) + T(265, 240, '2', { s: 48, c: rouge }) + T(265, 340, '1', { s: 48, c: bleu }) + T(345, 290, '=', { s: 50 }) + crochets(385, 120, 80, 310) + colonne(425, ['4', '8', '4'], violet) + '</g>' +
  T(400, 530, '3 × 2 + 2 × 1 = 8', { c: violet, s: 60 });
{
  const P = plan(-1, 5, 0, 4, 190, 510, 100);
  const M = [[3, 1], [1, 2]];
  A['12-colonnes'] = titre('each column is a landing point', 40) + P.g + polygone([P.p(0, 0), P.p(...M[0]), P.p(4, 3), P.p(...M[1])], violet, lilas, 0.6) + polygone([P.p(0, 0), P.p(1, 0), P.p(1, 1), P.p(0, 1)], gris, '#f1f5fb', 0.9) + P.f(0, 0, 3, 1, rouge) + P.f(0, 0, 1, 2, bleu) +
    halo(T(P.X(3) + 18, P.Y(1) + 34, '(3, 1)', { ...S, c: rouge, s: 44 })) + halo(T(P.X(1) + 4, P.Y(2) - 40, '(1, 2)', { c: bleu, s: 44 })) + halo(T(P.X(0.5), P.Y(0) + 42, 'start', { c: gris, s: 34 })) + halo(T(P.X(2.2), P.Y(1.65), 'arrival', { c: violet, s: 40 }));
}
{
  const P = plan(0, 5, 0, 2, 75, 420, 130);
  A['13-image-du-carre'] = titre('the square leans over') + P.g + polygone([P.p(0, 0), P.p(1, 0), P.p(4, 1), P.p(3, 1)], violet, lilas, 0.7) + polygone([P.p(0, 0), P.p(1, 0), P.p(1, 1), P.p(0, 1)], gris, 'none') + P.f(0, 1.35, 3, 1.35, bleu, 7) +
    halo(T(P.X(0.5), 480, 'area 1', { c: gris, s: 44 })) + halo(T(P.X(3.1), 480, 'area ?', { c: violet, s: 60 })) + halo(T(P.X(1.5), P.Y(1.55), 'top moves by 3', { c: bleu, s: 38 }));
}
{
  const un = (ox, c1, c2) => {
    const P = plan(0, 4, 0, 3, ox, 420, 82), d = determinant(c1, c2);
    return P.g + polygone([P.p(0, 0), P.p(...c1), P.p(c1[0] + c2[0], c1[1] + c2[1]), P.p(...c2)], violet, d > 0 ? lilas : peche, 0.8) + P.f(0, 0, ...c1, rouge) + P.f(0, 0, ...c2, bleu) +
      halo(T(P.X(2), P.Y(1.5) + 16, `area ${Math.abs(d)}`, { c: encre, s: 40 })) + T(P.X(2), 510, `det = ${d > 0 ? '+' : '−'}${Math.abs(d)}`, { c: violet, s: 52 }) + halo(T(P.X(c1[0]) + (d > 0 ? 24 : -20), P.Y(c1[1]) + (d > 0 ? 22 : -16), '1', { c: rouge, s: 44 })) + halo(T(P.X(c2[0]) + (d > 0 ? -20 : 24), P.Y(c2[1]) + (d > 0 ? -16 : 22), '2', { c: bleu, s: 44 }));
  };
  A['14-determinant'] = titre('from 1 to 2: left is +, right is −', 40) + un(40, [3, 1], [1, 2]) + un(432, [1, 2], [3, 1]);
}
A['15-produit-matriciel'] = titre('two moves in one matrix') + T(70, 212, 'v', { s: 60 }) + Fl(105, 193, 185, 193, gris) + Bx(195, 130, 170, 125, ciel, bleu) + T(280, 212, 'E', { c: bleu, s: 70 }) + Fl(375, 193, 455, 193, gris) + Bx(465, 130, 170, 125, peche, rouge) + T(550, 212, 'R', { c: rouge, s: 70 }) + Fl(645, 193, 715, 193, gris) +
  T(280, 300, 'first', { c: bleu, s: 38 }) + T(550, 300, 'second', { c: rouge, s: 38 }) + Fl(105, 415, 235, 415, gris) + T(70, 434, 'v', { s: 60 }) + Bx(245, 350, 340, 130, lilas, violet) + T(415, 438, 'R · E', { c: violet, s: 70 }) + Fl(595, 415, 715, 415, gris) + T(415, 550, 'read from right to left', { c: violet, s: 42 });
{
  const un = (ox, pts, a, b, t, c, f) => {
    const P = plan(-2, 1, 0, 2, ox, 400, 100);
    return P.g + polygone([[0, 0], ...pts].map((p) => P.p(...p)), c, f, 0.8) + polygone([P.p(0, 0), P.p(1, 0), P.p(1, 1), P.p(0, 1)], gris, 'none') + T(ox - 50, 470, a, { s: 34 }) + T(ox - 50, 515, b, { s: 34 }) + T(ox - 50, 150, t, { c, s: 54 });
  };
  A['16-ordre'] = titre('same moves, other order') + un(260, [[0, 2], [-1, 2], [-1, 0]], 'stretch,', 'then turn', 'R · E', violet, lilas) + un(640, [[0, 1], [-2, 1], [-2, 0]], 'turn,', 'then stretch', 'E · R', vert, menthe);
}
// --- 4. Résoudre un système
A['17-bilan'] = titre('what comes in = what goes out', 40) + piece(0, 260, 180, 240, 220, 'room 1', 44) + Bx(620, 180, 130, 220, FOND[1], bleu, 6) + T(685, 302, 'room 2', { c: bleu, s: 32 }) + Fl(60, 290, 250, 290, violet, 11) + T(145, 265, '600 W', { c: violet, s: 44 }) + Fl(500, 290, 615, 290, encre, 9) + Fl(380, 402, 380, 485, encre, 9) +
  T(556, 160, '20 (x₁ − x₂)', { s: 38 }) + Lg(556, 175, 556, 270, clair, 4) + T(380, 540, '40 x₁ to the outside', { s: 42 });
A['18-trois-bilans'] = titre('three rooms in a row') + [0, 1, 2].map((i) => piece(i, 70 + i * 250, 230, 160, 160, ['x₁', 'x₂', 'x₃'][i], 60) + Fl(150 + i * 250, 392, 150 + i * 250, 480, COULEUR[i], 8)).join('') + [230, 480].map((x) => Lg(x + 4, 310, x + 86, 310, encre, 14) + T(x + 45, 285, '20', { s: 40 })).join('') +
  Fl(150, 130, 150, 224, violet, 10) + T(175, 180, '600 W', { ...S, c: violet, s: 42 }) + T(400, 545, '40 W/K from each room to the outside', { s: 36 });
// Une colonne de la matrice par élément texte : dix textes au plus.
A['19-systeme-lineaire'] = (() => {
  const colonne = (x, l) => `<text font-size="44" fill="${encre}" text-anchor="middle" font-weight="700">${l.map((t, i) => `<tspan x="${x}" y="${215 + i * 75}" fill="${COULEUR[i]}">${t}</tspan>`).join('')}</text>`;
  const c = (x, l) => colonne(x, l);
  return titre('the whole problem in one line', 40) + crochets(40, 150, 360, 260) + c(96, ['60', '−20', '0']) + c(216, ['−20', '80', '−20']) + c(336, ['0', '−20', '60']) + crochets(430, 150, 105, 260) + c(483, ['x₁', 'x₂', 'x₃']) + T(578, 298, '=', { s: 54 }) + crochets(620, 150, 140, 260) + c(690, ['600', '0', '0']) +
    T(220, 500, 'A', { c: violet, s: 64 }) + T(483, 500, 'x', { c: violet, s: 64 }) + T(690, 500, 'b', { c: violet, s: 64 });
})();
{
  const M = [[1, 2, 3], [4, 5, 6]];
  const mat = (x, y, m, col) => crochets(x, y, m[0].length * 80 + 20, m.length * 80 + 20) + m.map((L, i) => `<text font-size="50" text-anchor="middle" font-weight="700" fill="${encre}">${L.map((v, j) => `<tspan x="${x + 50 + j * 80}" y="${y + 68 + i * 80}" fill="${col(i, j)}">${v}</tspan>`).join('')}</text>`).join('');
  A['20-transposee'] = titre('rows become columns') + Bx(78, 210, 244, 72, peche, 'none', 8) + Bx(78, 290, 244, 72, ciel, 'none', 8) + mat(70, 196, M, (i) => [rouge, bleu][i]) + Fl(365, 290, 475, 290, gris, 9) + Bx(520, 170, 72, 244, peche, 'none', 8) + Bx(600, 170, 72, 244, ciel, 'none', 8) + mat(508, 158, [[1, 4], [2, 5], [3, 6]], (_, j) => [rouge, bleu][j]) +
    T(200, 480, 'M', { s: 56 }) + T(598, 480, 'Mᵀ', { s: 56 });
}
A['21-elimination'] = titre('a staircase, climbed from the bottom', 38) + [['3x₁ − x₂ = 30', 'x₁ = 11', 40, rouge, peche], ['11x₂ − 3x₃ = 30', 'x₂ = 3', 130, bleu, ciel], ['30x₃ = 30', 'x₃ = 1', 220, vert, menthe]].map(([e, s, x, c, f], i) => {
  const y = 130 + i * 145;
  return Bx(x, y, 510 - x, 100, f, c) + T((x + 510) / 2, y + 65, e, { c, s: 40 }) + Fl(518, y + 50, 580, y + 50, gris) + T(675, y + 66, s, { c, s: 46 }) + (i ? Fl(675, y + 15, 675, y - 60, encre, 6) : '');
}).join('') + T(400, 575, 'one unknown fewer on each step', { c: gris, s: 32 });
A['22-solution'] = titre('all three at once, and it adds up', 38) + [16, 8, 6].map((t, i) => piece(i, 70 + i * 250, 230, 160, 150, `${t} °C`, 50) + Fl(150 + i * 250, 384, 150 + i * 250, 470, COULEUR[i], [11, 7, 5][i]) + T(150 + i * 250, 525, `${40 * (t - 5)} W`, { c: COULEUR[i], s: 44 })).join('') +
  Fl(232, 305, 314, 305, encre, 9) + Fl(482, 305, 564, 305, encre, 6) + T(273, 214, '160 W', { s: 36 }) + T(523, 214, '40 W', { s: 36 }) + Fl(110, 120, 110, 224, violet, 11) + T(135, 142, '600 W', { ...S, c: violet, s: 42 });
A['23-matrice-inverse'] = titre('there and back') + Bx(50, 230, 220, 150, lilas, violet) + T(160, 300, 'x', { c: violet, s: 62 }) + T(160, 352, 'gaps (°C)', { s: 34 }) + Bx(530, 230, 220, 150, peche, rouge) + T(640, 300, 'b', { c: rouge, s: 62 }) + T(640, 352, 'powers (W)', { s: 34 }) +
  Ch([[160, 222], [160, 165], [640, 165]], encre, 8) + Fl(640, 160, 640, 224, encre, 8) + T(400, 145, 'A', { s: 56 }) + Ch([[640, 388], [640, 450], [160, 450]], bleu, 8) + Fl(160, 455, 160, 388, bleu, 8) + T(400, 515, 'A⁻¹', { c: bleu, s: 56 }) + T(400, 320, 'A⁻¹ · A = I', { s: 40 });
// --- 5. Quand le système n’a pas une seule solution
/** Les deux droites de deux pièces, coupées au bord du repère. */
function droites(R, g, p2, a, b) {
  const s = 20 + g, [ya, yb] = [R.Y(b), R.Y(a)];
  const coupe = (f) => {
    const pts = [];
    for (let i = 0; i <= 400; i++) { const v = a + ((b - a) * i) / 400, y = R.Y(f(v)); if (y >= ya - 0.01 && y <= yb + 0.01) pts.push([R.X(v), y]); }
    return [pts[0], pts.at(-1)];
  };
  return [coupe((v) => (s * v - 600) / 20), coupe((v) => (20 * v + p2) / s)];
}
{
  const R = repere(0, 20, 0, 20, { x: 110, y: 100, l: 400, h: 400 });
  const [d1, d2] = droites(R, 40, 0, 0, 20), { x } = deuxPieces(40, 0);
  A['24-deux-droites'] = titre('one point obeys both balances', 40) + R.axes + Lg(...d1[0], ...d1[1], rouge, 9) + Lg(...d2[0], ...d2[1], bleu, 9, '20 14') + Pt(...R.p(x[0], x[1]), violet, 17) + T(d1[1][0] + 24, 130, 'x₂ = 3x₁ − 30', { ...S, c: rouge, s: 38 }) + T(d1[1][0] + 24, 175, 'room 1', { ...S, c: rouge, s: 34 }) + T(528, d2[1][1] + 2, 'room 2', { ...S, c: bleu, s: 34 }) + T(528, d2[1][1] + 42, 'x₂ = x₁ ÷ 3', { ...S, c: bleu, s: 34 }) +
    halo(T(R.X(x[0]) + 34, R.Y(x[1]) + 52, '(11.25, 3.75)', { ...S, c: violet, s: 40 })) + T(510, 550, 'x₁ (°C)', { ...G, s: 36 }) + T(92, 130, 'x₂', { ...G, s: 40 });
}
A['25-sans-pertes'] = titre('no heat to the outside any more', 40) + Bx(150, 175, 540, 280, '#eef1f5', gris, 24) + piece(0, 190, 215, 190, 200, '? °C', 50) + piece(1, 460, 215, 190, 200, '? °C', 50) + Lg(384, 315, 456, 315, encre, 14) + T(420, 290, '20', { s: 34 }) + Fl(30, 315, 184, 315, violet, 11) + T(82, 285, '600 W', { c: violet, s: 38 }) +
  T(420, 520, 'thick insulation all around', { c: gris, s: 38 });
{
  const un = (ox, g, p2, t, c) => {
    const R = repere(-20, 60, -20, 60, { x: ox, y: 150, l: 220, h: 220 }), [d1, d2] = droites(R, g, p2, -20, 60), s = deuxPieces(g, p2);
    return R.axes + Lg(...d1[0], ...d1[1], rouge, 8) + Lg(...d2[0], ...d2[1], bleu, 8, '18 14') + (s.cas === 'une' ? Pt(...R.p(s.x[0], s.x[1]), violet, 14) : '') + T(ox + 110, 440, t, { c, s: 44 }) + T(ox + 110, 500, { une: 'they cross', aucune: 'parallel', infinite: 'the same line' }[s.cas], { s: 34 });
  };
  A['26-trois-cas'] = titre('how many solutions?') + un(35, 40, 0, 'one', violet) + un(290, 0, 0, 'none', rouge) + un(545, 0, -600, 'infinitely many', vert).replace('font-size="44"', 'font-size="33"');
}
{
  const R = repere(-800, 800, -800, 800, { x: 200, y: 100, l: 400, h: 400 });
  A['27-determinant-nul'] = titre('det = 0: only one line can be reached', 38) + Lg(200, R.Y(0), 600, R.Y(0), gris, 4) + Lg(R.X(0), 100, R.X(0), 500, gris, 4) + Lg(...R.p(-800, 800), ...R.p(690, -690), violet, 10) + Pt(...R.p(600, -600), vert, 16) + Pt(...R.p(600, 0), rouge, 16) +
    T(R.X(600) + 34, R.Y(0) - 12, '(600, 0)', { ...S, c: rouge, s: 38 }) + T(R.X(600) + 70, R.Y(0) + 36, 'missed', { ...S, c: rouge, s: 32 }) + T(R.X(600) + 34, R.Y(-600) + 4, '(600, −600)', { ...S, c: vert, s: 36 }) + T(R.X(600) + 70, R.Y(-600) + 46, 'reached', { ...S, c: vert, s: 32 }) + T(40, 250, 'all A · x', { ...S, c: violet, s: 38 }) +
    T(400, 560, 'power in room 1 →', { s: 32 }) + T(R.X(0) + 16, 128, 'room 2', { ...S, s: 30 });
}
export default A;
