import { encre, bleu, vert, rouge, gris, clair, ciel, T, Lg, Ch, Pt, Fl, Bx, repere, halo } from './outils.mjs';

// Leçon de Mathématiques. Déplacement en bleu, nouveau repère en vert, plan en vert, droite en bleu, piège en rouge.
export const matiere = 'mathematiques';
const F = {};
const ind = (t) => `<tspan dy="9" font-size="28">${t}</tspan><tspan dy="-9">\u200b</tspan>`; // vrai indice
const S = { a: 'start' }, G = { a: 'end' };

{
  const R = repere(-1.4, 5.4, -1.4, 3.6, { x: 40, y: 80, l: 700, h: 515 });
  const axes = (x, y, l, h, c, n) => Fl(...R.p(x, y), ...R.p(x + l, y), c, 5) + Fl(...R.p(x, y), ...R.p(x, y + h), c, 5) + Pt(...R.p(x, y), c, 10) + T(R.X(x) + 28, R.Y(y) - 16, n, { c, s: 34 });
  let g = '';
  for (let i = -1; i <= 5; i++) g += Lg(...R.p(i, -1), ...R.p(i, 3), clair, 3);
  for (let i = -1; i <= 3; i++) g += Lg(...R.p(-1, i), ...R.p(5, i), clair, 3);
  F['01-point-deplacement'] = T(400, 52, 'two origins, one arrow', { s: 42 }) + g +
    axes(-1, -1, 6.2, 4.2, gris, 'O₂') + axes(0, 0, 5.2, 3.2, encre, 'O₁') + Fl(...R.p(1, 1), ...R.p(3, 2), bleu, 9) + Pt(...R.p(1, 1), bleu, 12) +
    T(R.X(1), R.Y(1) - 24, 'P', { c: bleu, s: 42 }) + T(R.X(3) + 24, R.Y(2) + 4, 'Q', { c: bleu, s: 42 }) +
    halo(T(740, 134, 'O₁: (3, 2) − (1, 1)', { ...G, s: 34 })) + halo(T(740, 180, 'O₂: (4, 3) − (2, 2)', { ...G, s: 34, c: gris })) + halo(T(R.X(3.1), R.Y(1.1), '= (2, 1)', { ...S, c: bleu, s: 40 }));
}
{
  const R = repere(0, 6.2, 0, 4.2, { x: 70, y: 90, l: 690, h: 467 });
  const M = (a, b) => R.p(1 + 2 * a + b, 1 + b);
  let g = '';
  for (let i = 0; i <= 6; i++) g += Lg(...R.p(i, 0), ...R.p(i, 4), clair, 3);
  for (let i = 0; i <= 4; i++) g += Lg(...R.p(0, i), ...R.p(6, i), clair, 3);
  // Grille de B : droites parallèles à x_B (b constant) et à y_B (a constant).
  const gB = [0, 1, 2, 3].map((b) => Lg(...M(0, b), ...M((5 - b) / 2, b), '#8fcfc4', 4)).join('') + [0, 1, 2].map((a) => Lg(...M(a, 0), ...M(a, a > 1 ? 1 : 3), '#8fcfc4', 4)).join('');
  F['02-changer-repere'] = T(400, 52, 'count the slanted squares from t', { s: 40 }) + g + gB + R.axes +
    Fl(...R.p(0, 0), ...M(0, 0), gris, 7) + Fl(...M(0, 0), ...M(1, 0), vert, 9) + Fl(...M(1, 0), ...M(1, 1), bleu, 9) + Fl(...M(1, 1), ...M(1, 2), bleu, 9) +
    Pt(...M(0, 0), encre, 11) + Pt(...M(1, 2), encre, 13) + halo(T(R.X(0.75), R.Y(0.3), 't', { c: gris, s: 42 })) + halo(T(R.X(2), R.Y(0.6), `1 × x${ind('B')}`, { c: vert, s: 36 })) +
    halo(T(R.X(4.3), R.Y(1.75), `2 × y${ind('B')}`, { ...S, c: bleu, s: 36 })) + halo(T(R.X(4.8), R.Y(3.25), 'P', { ...G, s: 42 })) + halo(T(R.X(0.2), R.Y(3.45), 'in B: (1, 2)', { ...S, s: 34 })) + halo(T(R.X(0.2), R.Y(2.85), 'in A: (5, 3)', { ...S, s: 34 }));
}
{
  const pas = (y, t, u, c, f) => Bx(60, y, 300, 92, f, c) + T(210, y + 60, t, { c, s: 42 }) + T(400, y + 60, u, { ...S, s: 34 });
  F['03-revenir'] = T(400, 60, 'undo the last step first', { s: 42 }) + pas(100, '(5, 3)', 'the point in A', encre, '#fff') + Fl(210, 196, 210, 258, gris, 6) +
    pas(262, '(4, 2)', 'remove t = (1, 1)', bleu, ciel) + Fl(210, 358, 210, 420, gris, 6) + pas(424, '(1, 2)', `solve M · p${ind('B')} = (4, 2)`, vert, '#d7f6ec') +
    T(400, 570, 'check: M · (1, 2) + t = (5, 3)', { s: 34 });
}
// Coupe x–z du plan x + 2z = 4 (n = (1 ; 0 ; 2)).
const coupe = (z, x1 = 5, z1 = 4.4) => repere(0, x1, 0, z1, z);
{
  const R = repere(-0.6, 5.6, -0.8, 3.85, { x: 50, y: 85, l: 700, h: 525 });
  const [a, b] = [R.p(4, 0), R.p(0, 2)], k = 26 / Math.hypot(1, 2), u = [-2 * k, -k], v = [k, -2 * k];
  F['04-plan-normale'] = T(400, 52, 'side view: the plane is a line', { s: 40 }) + Lg(...R.p(-0.6, 0), ...R.p(5.6, 0), clair, 4) + Lg(...R.p(0, -0.5), ...R.p(0, 3.6), clair, 4) + Lg(...R.p(-0.5, 2.25), ...R.p(5, -0.5), vert, 8) +
    Fl(...a, ...b, bleu, 7) + Fl(...a, ...R.p(5, 2), encre, 8) + Ch([[a[0] + u[0], a[1] + u[1]], [a[0] + u[0] + v[0], a[1] + u[1] + v[1]], [a[0] + v[0], a[1] + v[1]]], encre, 4) +
    Pt(...a, encre, 13) + Pt(...b, bleu, 13) + T(a[0] - 10, a[1] + 48, 'P₀', { s: 42 }) + T(b[0] + 34, b[1] - 24, 'P', { c: bleu, s: 42 }) + T(R.X(5) + 28, R.Y(2) + 10, 'n', { s: 44 }) +
    T(R.X(1.5), R.Y(2), 'P − P₀', { ...S, c: bleu, s: 38 }) + T(R.X(0.25), R.Y(3.2), 'n · (P − P₀) = 0', { ...S, s: 40 }) + T(R.X(5.45), R.Y(0) - 12, 'x', { c: gris, s: 34 }) + T(R.X(0) - 24, R.Y(3.4), 'z', { c: gris, s: 34 });
}
{
  const R = repere(-0.4, 5.2, -0.4, 4.4, { x: 60, y: 80, l: 583, h: 500 });
  const d = (l) => R.p(l, 4 - 1.5 * l);
  F['05-intersection'] = T(400, 52, 'each step d takes 2 away', { s: 42 }) + Lg(...R.p(-0.4, 0), ...R.p(5.2, 0), clair, 4) + Lg(...R.p(0, -0.4), ...R.p(0, 4.3), clair, 4) + Lg(...R.p(-0.3, 2.15), ...R.p(4.6, -0.3), vert, 8) +
    Fl(...d(0), ...d(1), bleu, 9) + Fl(...d(1), ...d(2), bleu, 9) + Pt(...d(0), encre, 13) + Pt(...d(2), rouge, 15) + T(R.X(0) - 22, R.Y(4) + 40, 'S', { ...G, s: 42 }) +
    T(R.X(0.7), R.Y(3.2), 'd', { ...S, c: bleu, s: 42 }) + T(R.X(1.75), R.Y(1.7), 'd', { ...S, c: bleu, s: 42 }) + T(R.X(2.25), R.Y(1.05), '4: on the plane', { ...S, c: rouge, s: 38 }) + T(R.X(2) - 24, R.Y(0.45), '(2, 2, 1)', { ...G, c: rouge, s: 36 }) +
    T(R.X(0.3), R.Y(4) + 4, 'n · S = 8', { ...S, s: 40 }) + T(R.X(1.25), R.Y(2.55), '6', { ...S, s: 40 }) + T(R.X(5.1), R.Y(0) - 12, 'x', { c: gris, s: 34 }) + T(R.X(0) - 24, R.Y(4.1), 'z', { c: gris, s: 34 });
}
{
  const vignette = (x, f) => { const R = coupe({ x, y: 190, l: 220, h: 194 }); return Lg(...R.p(0, 2), ...R.p(4.6, -0.3), vert, 7) + f(R); };
  F['06-cas'] = T(400, 60, 'when there is no single hit', { s: 42 }) +
    vignette(30, (R) => Fl(...R.p(0, 4), ...R.p(3.6, 2.2), bleu, 7) + Pt(...R.p(0, 4), encre, 12)) + T(140, 470, 'parallel:', { s: 34 }) + T(140, 514, 'no point', { s: 34 }) +
    vignette(290, (R) => Pt(...R.p(4, 0), encre, 12) + Fl(...R.p(3.7, 0.15), ...R.p(0.3, 1.85), bleu, 7)) + T(400, 470, 'in the plane:', { s: 34 }) + T(400, 514, 'every point', { s: 34 }) +
    vignette(550, (R) => Lg(...R.p(1.1, 2.6), ...R.p(2, 1), gris, 5, '4 14') + Fl(...R.p(1.1, 2.6), ...R.p(0.2, 4.2), bleu, 7) + Pt(...R.p(1.1, 2.6), encre, 12) + Pt(...R.p(2, 1), rouge, 12)) + T(660, 470, 'behind:', { s: 34 }) + T(660, 514, 'λ is negative', { s: 34, c: rouge });
}
export default F;
