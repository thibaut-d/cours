import { encre, bleu, vert, rouge, violet, gris, ciel, menthe, peche, T, Lg, Pt, Fl, boite, repere } from './outils.mjs';

// Leçon de Mathématiques. Vitre en bleu, objets en vert, ce qui part à l’infini ou se rejoint en rouge.
export const matiere = 'mathematiques';
const F = {};
const S = { a: 'start' }, G = { a: 'end' };
const oeil = (x, y) => Pt(x, y, encre, 14);

{
  // Vue de dessus : X vers la droite, Z vers le haut.
  const R = repere(-0.6, 3.4, -0.3, 4.4, { x: 150, y: 90, l: 408, h: 480 });
  F['01-projection-centrale'] = T(400, 56, 'from above: the glass is 1 m ahead', { s: 40 }) + Lg(...R.p(0, 0), ...R.p(0, 4.3), gris, 4) + Lg(...R.p(-0.5, 1), ...R.p(2.2, 1), bleu, 7) +
    Lg(...R.p(0, 0), ...R.p(2, 4), encre, 6) + Lg(...R.p(0, 4), ...R.p(2, 4), vert, 7) + oeil(...R.p(0, 0)) + Pt(...R.p(0.5, 1), bleu, 14) + Pt(...R.p(2, 4), vert, 14) +
    T(R.X(0.5) + 26, R.Y(1) + 48, 'x = 0.5', { ...S, c: bleu, s: 38 }) + T(R.X(1), R.Y(4) - 18, 'X = 2', { c: vert, s: 38 }) + T(R.X(2) + 28, R.Y(4) + 14, 'P', { ...S, c: vert, s: 44 }) +
    T(R.X(0) - 28, R.Y(0) + 14, 'O', { ...G, s: 40 }) + T(R.X(0) - 66, R.Y(1) + 12, 'Z = 1', { ...G, c: bleu, s: 34 }) + T(R.X(0) - 22, R.Y(4) + 12, 'Z = 4', { ...G, c: vert, s: 36 }) + T(R.X(2.2) + 20, R.Y(1) + 12, 'glass', { ...S, c: bleu, s: 38 });
}
{
  const R = repere(-0.5, 4.2, -0.2, 6.6, { x: 170, y: 80, l: 470, h: 462 });
  F['02-meme-rayon'] = T(400, 52, 'same ray, same mark', { s: 42 }) + Lg(...R.p(0, 0), ...R.p(0, 6.5), gris, 4) + Lg(...R.p(-0.4, 1), ...R.p(2.6, 1), bleu, 7) +
    Lg(...R.p(0, 0), ...R.p(3.25, 6.5), encre, 5) + Lg(...R.p(0, 0), ...R.p(4.05, 5.4), violet, 5, '14 14') + oeil(...R.p(0, 0)) + Pt(...R.p(0.5, 1), bleu, 12) + Pt(...R.p(0.75, 1), violet, 12) +
    Pt(...R.p(2, 4), vert, 14) + Pt(...R.p(3, 6), vert, 14) + Pt(...R.p(3, 4), violet, 14) + T(R.X(2) - 24, R.Y(4) + 2, '(2, 4)', { ...G, c: vert, s: 38 }) + T(R.X(3) - 24, R.Y(6) + 2, '(3, 6)', { ...G, c: vert, s: 38 }) +
    T(R.X(3) + 26, R.Y(4) + 20, '(3, 4)', { ...S, c: violet, s: 38 }) + T(R.X(0.75) + 14, R.Y(1) + 44, '0.75', { ...S, c: violet, s: 34 }) + T(R.X(0) - 14, R.Y(1) - 20, '0.5', { ...G, c: bleu, s: 34 }) + T(400, 584, 'from above, points are (X, Z)', { c: gris, s: 32 });
}
{
  F['03-homogenes'] = T(400, 60, 'divide by the last number', { s: 42 }) + boite(40, 120, 330, 110, '[2 : 1 : 1]', bleu, ciel, 46) + boite(430, 120, 330, 110, '[4 : 2 : 2]', vert, menthe, 46) +
    Fl(205, 240, 330, 392, bleu, 7) + Fl(595, 240, 470, 392, vert, 7) + T(230, 336, '÷ 1', { ...G, c: bleu, s: 42 }) + T(570, 336, '÷ 2', { ...S, c: vert, s: 42 }) + boite(235, 402, 330, 110, '(2, 1)', encre, peche, 50) + T(400, 566, 'one point, many triplets', { s: 38 });
}
{
  // Les deux adresses sont x = 1 et x = 10 : l’axe est coupé, les points ne sont pas à l’échelle.
  F['04-infini'] = T(400, 56, 'parallel lines share a direction', { s: 40 }) + Fl(70, 420, 740, 420, bleu, 8) + Fl(70, 310, 740, 310, vert, 8) +
    T(80, 290, 'y = 1', { ...S, c: vert, s: 38 }) + T(80, 400, 'y = 0', { ...S, c: bleu, s: 38 }) + Pt(260, 420, bleu, 13) + Pt(540, 420, bleu, 13) + T(260, 470, '[1 : 0 : 1]', { c: bleu, s: 34 }) + T(540, 470, '[1 : 0 : 0.1]', { c: bleu, s: 34 }) +
    T(260, 512, 'x = 1', { c: gris, s: 32 }) + T(540, 512, 'x = 10', { c: gris, s: 32 }) + boite(430, 130, 310, 100, '[1 : 0 : 0]', rouge, peche, 46) + T(400, 572, 'last number 0: a direction, no address', { s: 34 });
}
{
  // Vue de profil : œil à 1 m derrière la vitre et à 1 m de haut.
  const R = repere(-1.35, 2.5, -0.35, 1.5, { x: 40, y: 95, l: 720, h: 346 + 90 }), o = R.p(-1, 1);
  const rayon = (x, c) => Lg(...o, ...R.p(x, 0), c, 6) + Pt(...R.p(x, 0), c, 14) + Pt(...R.p(0, x / (1 + x)), c, 13);
  F['05-sol-sur-vitre'] = T(400, 60, 'side view: farther means higher', { s: 42 }) + Lg(...R.p(-1.3, 0), ...R.p(2.45, 0), gris, 6) + Lg(...o, ...R.p(-1, 0), encre, 4, '10 12') + Lg(...R.p(0, 0), ...R.p(0, 1.3), bleu, 8) +
    rayon(1, vert) + rayon(2, violet) + oeil(...o) + T(o[0], o[1] - 28, 'eye', { s: 38 }) + T(R.X(0) + 18, R.Y(1.22), 'glass', { ...S, c: bleu, s: 38 }) + T(R.X(-1) + 16, R.Y(0.36), '1 m', { ...S, s: 36 }) + T(R.X(-0.42), R.Y(0) + 46, '1 m', { s: 36 }) +
    T(R.X(1), R.Y(0) + 46, 'x = 1', { c: vert, s: 38 }) + T(R.X(2), R.Y(0) + 46, 'x = 2', { c: violet, s: 38 }) + T(R.X(0) - 16, R.Y(0.5) + 40, '1/2', { ...G, c: vert, s: 38 }) + T(R.X(0) + 20, R.Y(2 / 3) - 14, '2/3', { ...S, c: violet, s: 38 }) + T(400, 540, 'ground', { c: gris, s: 32 });
}
{
  const X = (v) => 90 + v * 290, dep = [0, 1, 2], arr = dep.map((x) => x / (1 + x));
  F['06-homographie'] = T(400, 60, 'still in line, spacing has changed', { s: 40 }) + Lg(60, 190, 740, 190, bleu, 7) + Lg(60, 430, 740, 430, vert, 7) +
    dep.map((v, i) => Lg(X(v), 190, X(arr[i]), 430, gris, 4, '4 14') + Pt(X(v), 190, bleu, 15) + Pt(X(arr[i]), 430, vert, 15) + T(X(v), 156, `x = ${v}`, { c: bleu, s: 40 })).join('') +
    T(X(0), 492, '0', { c: vert, s: 40 }) + T(X(0.5) - 8, 492, '1/2', { c: vert, s: 40 }) + T(X(2 / 3) + 22, 492, '2/3', { c: vert, s: 40 }) + T(400, 566, 'x′ = x / (1 + x)', { s: 40 });
}
{
  // À gauche, le sol vu de dessus ; à droite, la vitre debout : y′ en largeur, x′ en hauteur.
  const A = repere(0, 1, 0, 4.4, { x: 70, y: 130, l: 150, h: 370 }), R = repere(0, 1, 0, 1.12, { x: 460, y: 130, l: 270, h: 370 });
  const xs = [0, 1, 2, 3, 4], im = (x, y) => R.p(y / (1 + x), x / (1 + x));
  F['07-point-de-fuite'] = T(400, 60, 'parallel rails meet on the glass', { s: 42 }) + xs.map((x) => Lg(...A.p(0, x), ...A.p(1, x), gris, 4) + Lg(...im(x, 0), ...im(x, 1), gris, 4)).join('') +
    Lg(430, R.Y(1), 770, R.Y(1), encre, 4, '10 12') + Fl(...A.p(0, 0), ...A.p(0, 4.4), bleu, 8) + Fl(...A.p(1, 0), ...A.p(1, 4.4), vert, 8) + Lg(...R.p(0, 0), ...R.p(0, 1), bleu, 8) + Lg(...R.p(1, 0), ...R.p(0, 1), vert, 8) +
    Fl(285, 340, 375, 340, encre, 7) + T(328, 312, 'H', { s: 42 }) + Pt(...R.p(0, 1), rouge, 16) + T(R.X(0) + 18, R.Y(1) - 20, '(1, 0)', { ...S, c: rouge, s: 38 }) + T(770, R.Y(1) + 42, 'eye height', { ...G, s: 34 }) +
    T(70, 542, 'y = 0', { c: bleu, s: 34 }) + T(220, 542, 'y = 1', { c: vert, s: 34 }) + T(145, 588, 'from above', { c: gris, s: 34 }) + T(595, 588, 'on the glass', { c: gris, s: 34 });
}
export default F;
