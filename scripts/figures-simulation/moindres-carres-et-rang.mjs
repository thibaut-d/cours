import { encre, bleu, vert, rouge, violet, gris, ciel, menthe, lilas, T, Lg, Ch, Pt, Fl, Bx, repere, suite } from './outils.mjs';

// Leçon de Mathématiques. Mesures en bleu, modèle en vert, résidus en rouge.
export const matiere = 'mathematiques';
const F = {};
const S = { a: 'start' }, G = { a: 'end' };

{
  const R = repere(0.3, 3.9, 0, 3.6, { x: 70, y: 100, l: 640, h: 420 });
  F['01-residu'] = T(400, 56, 'residual = measurement − prediction', { s: 38 }) + R.axes + Lg(...R.p(0.3, 2), ...R.p(3.9, 2), vert, 7) +
    [1, 2, 3].map((y) => (y === 2 ? '' : Fl(...R.p(y, 2), ...R.p(y, y), rouge, 8)) + Pt(...R.p(y, y), bleu, 15)).join('') +
    T(R.X(1) - 26, R.Y(1.5) + 10, '−1', { ...G, c: rouge, s: 42 }) + T(R.X(2), R.Y(2) - 30, '0', { c: rouge, s: 42 }) + T(R.X(3) + 26, R.Y(2.5) + 10, '+1', { ...S, c: rouge, s: 42 }) +
    T(R.X(1), R.Y(1) + 56, '1', { c: bleu, s: 42 }) + T(R.X(2), R.Y(2) + 56, '2', { c: bleu, s: 42 }) + T(R.X(3), R.Y(3) - 28, '3', { c: bleu, s: 42 }) + T(720, R.Y(2) + 48, 'm = 2', { ...G, c: vert, s: 38 }) + T(400, 576, 'three measurements', { c: gris, s: 34 });
}
{
  const cout = (b) => [1, 2, 3].reduce((s, y) => s + (y - b) ** 2, 0);
  const R = repere(0, 4, 0, 14.5, { x: 90, y: 90, l: 620, h: 410 });
  F['02-somme-carres'] = T(400, 52, 'the lowest point is the best value', { s: 40 }) + R.axes + Ch(suite(0.05, 3.95, 80, (b) => R.p(b, cout(b))), vert, 8) + Lg(...R.p(1, 0), ...R.p(1, 5), gris, 4, '4 14') + Lg(...R.p(2, 0), ...R.p(2, 2), gris, 4, '4 14') +
    Pt(...R.p(1, 5), bleu, 14) + Pt(...R.p(2, 2), rouge, 15) + T(R.X(1) + 24, R.Y(5) - 10, 'S = 5', { ...S, c: bleu, s: 40 }) + T(R.X(2), R.Y(2) - 32, 'S = 2', { c: rouge, s: 42 }) +
    T(R.X(1), 550, 'm = 1', { c: bleu, s: 38 }) + T(R.X(2), 550, 'm = 2', { c: rouge, s: 38 }) + T(R.X(0) - 34, 120, 'S', { s: 40 });
}
{
  const R = repere(-0.3, 2.9, 0, 4.6, { x: 80, y: 90, l: 640, h: 420 }), y = [1, 1, 4], f = (t) => 0.5 + 1.5 * t;
  F['03-droite'] = T(400, 52, 'best line: 0.5 + 1.5 t', { s: 42 }) + R.axes + Lg(...R.p(-0.25, f(-0.25)), ...R.p(2.55, f(2.55)), vert, 7) + y.map((v, t) => Fl(...R.p(t, f(t)), ...R.p(t, v), rouge, 8) + Pt(...R.p(t, v), bleu, 15)).join('') +
    T(R.X(0) + 30, R.Y(0.14), '+0.5', { ...S, c: rouge, s: 38 }) + T(R.X(1) + 22, R.Y(1.4), '−1', { ...S, c: rouge, s: 40 }) + T(R.X(2) + 26, R.Y(2.85), '+0.5', { ...S, c: rouge, s: 38 }) +
    T(R.X(0), R.Y(1) - 28, 'y = 1', { c: bleu, s: 36 }) + T(R.X(1), R.Y(1) + 50, 'y = 1', { c: bleu, s: 36 }) + T(R.X(2) - 26, R.Y(4) + 4, 'y = 4', { ...G, c: bleu, s: 36 }) + [0, 1, 2].map((t) => T(R.X(t), 560, `t = ${t}`, { c: gris, s: 36 })).join('');
}
{
  // À gauche, le graphique habituel ; à droite, l’espace des mesures (plan en perspective, sans échelle).
  const R = repere(-0.2, 2.3, 0, 4.4, { x: 50, y: 150, l: 290, h: 310 }), dr = (a, b, c, e) => Lg(...R.p(-0.1, a - 0.1 * b), ...R.p(2.2, a + 2.2 * b), c, e);
  F['04-droite-devient-point'] = T(400, 56, 'each line becomes one point', { s: 42 }) + R.axes + dr(1, 1, gris, 6) + dr(0.5, 1.5, vert, 7) + [1, 1, 4].map((v, t) => Pt(...R.p(t, v), bleu, 13)).join('') +
    T(R.X(1.25), R.Y(3.55), '0.5 + 1.5 t', { ...G, c: vert, s: 32 }) + T(R.X(2.15), R.Y(1.75), '1 + t', { ...G, c: gris, s: 34 }) + T(195, 512, 'one point per value', { c: gris, s: 32 }) +
    `<path d="M390 420L620 470L780 330L540 300Z" fill="${ciel}" stroke="${gris}" stroke-width="4" stroke-linejoin="round"/>` + Fl(410, 280, 410, 190, gris, 4) + Fl(410, 280, 500, 280, gris, 4) + Fl(410, 280, 360, 326, gris, 4) + Lg(612, 352, 612, 180, rouge, 5, '6 12') + Pt(612, 352, vert, 14) + Pt(500, 372, gris, 14) + Pt(612, 176, bleu, 15) +
    T(600, 142, 'y = (1, 1, 4)', { c: bleu, s: 34 }) + T(626, 396, '(0.5, 2, 3.5)', { c: vert, s: 28 }) + T(496, 412, '(1, 2, 3)', { c: gris, s: 28 }) + T(590, 512, 'one axis per value', { c: gris, s: 32 }) + T(400, 576, 'every line lands in this plane', { s: 36 });
}
{
  const col = (x, l, v, c, f) => Bx(x, 150, l, 270, f, c) + T(x + l / 2, 212, v.map((t, i) => `<tspan x="${x + l / 2}" dy="${i ? 82 : 0}">${t}</tspan>`).join(''), { c, s: 42 });
  F['05-matrice'] = T(400, 60, 'two columns, two settings', { s: 42 }) + T(64, 300, 'a ×', { c: bleu, s: 44 }) + col(110, 100, ['1', '1', '1'], bleu, ciel) + T(288, 300, '+ b ×', { c: violet, s: 44 }) + col(364, 100, ['0', '1', '2'], violet, lilas) +
    T(504, 300, '=', { s: 48 }) + col(546, 200, ['a', 'a + b', 'a + 2b'], vert, menthe) + T(190, 480, 'the same at each time', { c: bleu, s: 32 }) + T(470, 540, 'grows with t', { c: violet, s: 32 });
}
{
  const pied = [440, 400], y = [440, 150], autre = [225, 380];
  F['06-projection'] = T(400, 56, 'the closest point is straight below y', { s: 40 }) + `<path d="M40 470L540 560L770 370L250 320Z" fill="${ciel}" stroke="${gris}" stroke-width="4" stroke-linejoin="round"/>` +
    Lg(...pied, 560, 422, encre, 4) + Lg(...autre, ...y, gris, 6, '6 14') + Fl(...pied, ...y, rouge, 9) + Ch([[440, 370], [470, 375.5], [470, 405.5]], encre, 4) + Pt(...pied, vert, 15) + Pt(...autre, gris, 15) + Pt(440, 144, bleu, 15) +
    T(464, 150, 'y: measured', { ...S, c: bleu, s: 38 }) + T(462, 270, 'residual r', { ...S, c: rouge, s: 38 }) + T(440, 448, 'best Aθ', { c: vert, s: 38 }) + T(225, 428, '1 + t', { c: gris, s: 36 }) + T(452, 494, 'all predictions Aθ', { c: bleu, s: 34 });
}
{
  const R = repere(-0.3, 2.5, 0, 6, { x: 80, y: 90, l: 620, h: 430 }), l = (a, b, c) => Lg(...R.p(0, a), ...R.p(2.2, a + 2.2 * b), c, 7);
  F['07-rang'] = T(400, 52, 'three measurements at t = 1', { s: 42 }) + R.axes + l(1, 2, bleu) + l(2, 1, vert) + l(3, 0, violet) + Pt(...R.p(1, 3), rouge, 18) +
    T(R.X(2.2) + 14, R.Y(5.35), '1 + 2t', { ...S, c: bleu, s: 34 }) + T(R.X(2.2) + 14, R.Y(4.1), '2 + t', { ...S, c: vert, s: 34 }) + T(R.X(2.2) + 14, R.Y(2.9), '3', { ...S, c: violet, s: 36 }) + T(R.X(1.08), R.Y(3) + 62, 'a + b = 3', { ...S, c: rouge, s: 42 }) + T(400, 576, 'every line through the point fits', { s: 36 });
}
export default F;
