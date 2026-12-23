import { encre, bleu, vert, rouge, violet, gris, ciel, T, Lg, Ch, Pt, Fl, repere, suite } from './outils.mjs';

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
    T(R.X(0) + 6, R.Y(1) - 32, '+0.5', { c: rouge, s: 38 }) + T(R.X(1) + 22, R.Y(1.4), '−1', { ...S, c: rouge, s: 40 }) + T(R.X(2) - 24, R.Y(4) - 2, '+0.5', { ...G, c: rouge, s: 38 }) + [0, 1, 2].map((t) => T(R.X(t), 560, `t = ${t}`, { c: gris, s: 36 })).join('') + T(R.X(-0.3) - 34, 120, 'y', { s: 40 });
}
{
  const o = [110, 470], p = [520, 380], q = [450, 132];
  const u = [(p[0] - o[0]), (p[1] - o[1])], n = Math.hypot(...u), U = [u[0] / n, u[1] / n];
  const d = (q[0] - p[0]) * U[0] + (q[1] - p[1]) * U[1]; // on redresse y pour que l’angle dessiné soit droit
  const y = [q[0] - d * U[0], q[1] - d * U[1]], N = [(y[0] - p[0]) / Math.hypot(y[0] - p[0], y[1] - p[1]), (y[1] - p[1]) / Math.hypot(y[0] - p[0], y[1] - p[1])];
  F['04-projection'] = T(400, 56, 'the best residual is perpendicular', { s: 40 }) + `<path d="M40 500L560 560L770 350L200 320Z" fill="${ciel}" stroke="${gris}" stroke-width="4" stroke-linejoin="round"/>` +
    Fl(...o, ...p, vert, 9) + Fl(...o, ...y, bleu, 8) + Fl(...p, ...y, rouge, 9) + Ch([[p[0] - 26 * U[0], p[1] - 26 * U[1]], [p[0] - 26 * U[0] + 26 * N[0], p[1] - 26 * U[1] + 26 * N[1]], [p[0] + 26 * N[0], p[1] + 26 * N[1]]], encre, 4) + Pt(...o, encre, 12) +
    T(y[0] + 22, y[1] - 4, 'y: measured', { ...S, c: bleu, s: 38 }) + T(p[0] + 20, p[1] + 34, 'Aθ', { ...S, c: vert, s: 42 }) + T((p[0] + y[0]) / 2 + 24, 256, 'residual r', { ...S, c: rouge, s: 38 }) + T(400, 508, 'all predictions Aθ', { c: bleu, s: 36 });
}
{
  const R = repere(-0.3, 2.5, 0, 6, { x: 80, y: 90, l: 620, h: 430 }), l = (a, b, c) => Lg(...R.p(0, a), ...R.p(2.2, a + 2.2 * b), c, 7);
  F['05-rang'] = T(400, 52, 'three measurements at t = 1', { s: 42 }) + R.axes + l(1, 2, bleu) + l(2, 1, vert) + l(3, 0, violet) + Pt(...R.p(1, 3), rouge, 18) +
    T(R.X(2.2) + 14, R.Y(5.35), '1 + 2t', { ...S, c: bleu, s: 34 }) + T(R.X(2.2) + 14, R.Y(4.1), '2 + t', { ...S, c: vert, s: 34 }) + T(R.X(2.2) + 14, R.Y(2.9), '3', { ...S, c: violet, s: 36 }) + T(R.X(1.08), R.Y(3) + 62, 'a + b = 3', { ...S, c: rouge, s: 42 }) + T(400, 576, 'every line through the point fits', { s: 36 });
}
export default F;
