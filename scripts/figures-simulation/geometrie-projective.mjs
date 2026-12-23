import { encre, bleu, vert, rouge, violet, gris, ciel, menthe, peche, T, Lg, Pt, Fl, boite, repere } from './outils.mjs';

// Leçon de Mathématiques. Vitre en bleu, objets en vert, ce qui part à l’infini ou se rejoint en rouge.
export const matiere = 'mathematiques';
const F = {};
const S = { a: 'start' }, G = { a: 'end' };
const oeil = (x, y) => Pt(x, y, encre, 14);

{
  const R = repere(0, 6.6, 0, 3.2, { x: 60, y: 120, l: 690, h: 360 });
  F['01-projection-centrale'] = T(400, 56, 'the glass is 1 m from the eye', { s: 40 }) + Lg(...R.p(0, 0), ...R.p(6.6, 0), gris, 4) + Lg(...R.p(1, -0.25), ...R.p(1, 2.6), bleu, 7) +
    Lg(...R.p(0, 0), ...R.p(4, 2), encre, 6) + Lg(...R.p(4, 0), ...R.p(4, 2), vert, 7) + oeil(...R.p(0, 0)) + Pt(...R.p(1, 0.5), bleu, 14) + Pt(...R.p(4, 2), vert, 14) +
    T(R.X(1) + 20, R.Y(0) - 14, 'x = 0.5', { ...S, c: bleu, s: 38 }) + T(R.X(4) + 20, R.Y(1) + 10, 'X = 2', { ...S, c: vert, s: 38 }) + T(R.X(4) + 24, R.Y(2) + 2, 'P', { ...S, c: vert, s: 44 }) +
    T(R.X(0), R.Y(0) + 56, 'O', { s: 40 }) + T(R.X(1), R.Y(0) + 74, 'Z = 1', { c: bleu, s: 38 }) + T(R.X(4), R.Y(0) + 56, 'Z = 4', { c: vert, s: 38 }) + T(R.X(1), R.Y(2.75), 'glass', { c: bleu, s: 38 });
}
{
  const R = repere(0, 6.8, 0, 4.6, { x: 50, y: 90, l: 700, h: 440 });
  F['02-meme-rayon'] = T(400, 52, 'same ray, same mark', { s: 42 }) + Lg(...R.p(0, 0), ...R.p(6.8, 0), gris, 4) + Lg(...R.p(1, -0.25), ...R.p(1, 2.7), bleu, 7) +
    Lg(...R.p(0, 0), ...R.p(6.6, 3.3), encre, 5) + Lg(...R.p(0, 0), ...R.p(5.2, 3.9), violet, 5, '14 14') + oeil(...R.p(0, 0)) + Pt(...R.p(1, 0.5), bleu, 13) + Pt(...R.p(1, 0.75), violet, 13) +
    Pt(...R.p(4, 2), vert, 14) + Pt(...R.p(6, 3), vert, 14) + Pt(...R.p(4, 3), violet, 14) + T(R.X(4) + 14, R.Y(2) + 44, '(2, 4)', { ...S, c: vert, s: 38 }) + T(R.X(6) - 20, R.Y(3) + 62, '(3, 6)', { ...S, c: vert, s: 38 }) +
    T(R.X(4) - 22, R.Y(3) - 14, '(3, 4)', { ...G, c: violet, s: 38 }) + T(R.X(1) - 14, R.Y(0.95), '0.75', { ...G, c: violet, s: 32 }) + T(R.X(1) + 18, R.Y(0) - 10, '0.5', { ...S, c: bleu, s: 34 }) + T(400, 584, 'points are written (X, Z)', { c: gris, s: 32 });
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
  const X = (v) => 90 + v * 290, dep = [0, 1, 2], arr = dep.map((x) => x / (1 + x));
  F['05-homographie'] = T(400, 60, 'still in line, spacing has changed', { s: 40 }) + Lg(60, 190, 740, 190, bleu, 7) + Lg(60, 430, 740, 430, vert, 7) +
    dep.map((v, i) => Lg(X(v), 190, X(arr[i]), 430, gris, 4, '4 14') + Pt(X(v), 190, bleu, 15) + Pt(X(arr[i]), 430, vert, 15) + T(X(v), 156, `x = ${v}`, { c: bleu, s: 40 })).join('') +
    T(X(0), 492, '0', { c: vert, s: 40 }) + T(X(0.5) - 8, 492, '1/2', { c: vert, s: 40 }) + T(X(2 / 3) + 22, 492, '2/3', { c: vert, s: 40 }) + T(400, 566, 'x′ = x / (1 + x)', { s: 40 });
}
{
  const A = repere(0, 3, 0, 1.6, { x: 40, y: 180, l: 300, h: 240 }), R = repere(0, 1.25, 0, 1.25, { x: 440, y: 130, l: 320, h: 320 });
  const im = (x, y) => R.p(x / (1 + x), y / (1 + x)), xs = [0, 1, 2, 3];
  F['06-point-de-fuite'] = T(400, 60, 'parallel lines can meet after H', { s: 40 }) + Fl(...A.p(0, 0), ...A.p(3.1, 0), bleu, 7) + Fl(...A.p(0, 1), ...A.p(3.1, 1), vert, 7) + xs.slice(0, 3).map((x) => Lg(...A.p(x, 0), ...A.p(x, 1), gris, 4)).join('') +
    Fl(358, 330, 424, 330, encre, 7) + T(390, 304, 'H', { s: 42 }) + Lg(...R.p(0, 0), ...R.p(1, 0), bleu, 7) + Lg(...R.p(0, 1), ...R.p(1, 0), vert, 7) + [0, 1, 2, 4, 8].map((x) => Lg(...im(x, 0), ...im(x, 1), gris, 4)).join('') +
    Pt(...R.p(1, 0), rouge, 16) + T(R.X(1), R.Y(0) + 54, '(1, 0)', { c: rouge, s: 40 }) + T(R.X(0.62), R.Y(0.72), 'y = 1', { ...S, c: vert, s: 36 }) + T(R.X(0.3), R.Y(0) + 48, 'y = 0', { c: bleu, s: 36 }) + T(190, 230, 'y = 1', { c: vert, s: 36 }) + T(190, 470, 'y = 0', { c: bleu, s: 36 }) +
    T(400, 570, '[1 : 0 : 0] becomes [1 : 0 : 1]', { c: rouge, s: 38 });
}
export default F;
