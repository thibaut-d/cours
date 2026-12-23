// Figures des leçons de maths du lycée (hors trigonométrie) : chaque point et chaque nombre viennent du calcul.
//   node scripts/figures-maths-lycee.mjs            toutes les leçons
//   node scripts/figures-maths-lycee.mjs vecteurs   une seule
// puis node scripts/svg-en-webp.mjs <dossier de la leçon>.
import { BLEU, ENCRE, F, GRIS, L, ORANGE, P, PALE, R, ROUGE, T, VERT, col, courbe, ecrire, n, rang } from './figures-maths-outils.mjs';

const VIOLET = '#6b2f91', MENTHE = '#d7f6ec', PECHE = '#ffe8d9';
const fr = (x, d = 2) => String(Number(x.toFixed(d))).replace('.', ',').replace('-', '−');
/** Nom d’un vecteur, avec sa flèche. */
const V = (x, y, t, c = ENCRE, s = 40) => {
  const l = Math.max(24, t.length * s * 0.62), h = y - s * 0.86;
  return T(x, y, t, { c, s }) + L(x - l / 2, h, x + l / 2, h, { c, e: 3.5 }) + `<path d="M${n(x + l / 2 - 9)} ${n(h - 7)}L${n(x + l / 2 + 2)} ${n(h)}L${n(x + l / 2 - 9)} ${n(h + 7)}" fill="none" stroke="${c}" stroke-width="3.5"/>`;
};
const forme = (pts, f, o = {}) => `<polygon points="${pts.map((p) => p.map(n).join(',')).join(' ')}" fill="${f}" stroke="${o.t ?? 'none'}" stroke-width="${o.e ?? 4}"/>`;
/** Quadrillage à carreaux carrés : `p(i, j)` donne la position du nœud (i, j). */
function carreaux(u, ox, oy, i0, i1, j0, j1) {
  const p = (i, j) => [ox + i * u, oy - j * u];
  let s = '';
  for (let i = i0; i <= i1; i++) s += L(...p(i, j0), ...p(i, j1), { c: '#dde5ec', e: 2 });
  for (let j = j0; j <= j1; j++) s += L(...p(i0, j), ...p(i1, j), { c: '#dde5ec', e: 2 });
  const axes = F(...p(i0, 0), ...p(i1, 0), ENCRE) + F(...p(0, j0), ...p(0, j1), ENCRE);
  const fl = (a, b, c) => F(...p(...a), ...p(...b), c).replace('stroke-width="5"', 'stroke-width="8"');
  const pt = (a, c = ENCRE) => P(...p(...a), 9, c);
  const t = (a, dx, dy, m, o = {}) => T(p(...a)[0] + dx, p(...a)[1] + dy, m, { s: 36, ...o });
  return { p, s, axes, fl, pt, t };
}
/** Repère quelconque dans un cadre. */
function repere(x0, x1, y0, y1, o = {}) {
  const { g = 80, d = 740, h = 40, b = 540 } = o;
  const X = (x) => g + ((x - x0) / (x1 - x0)) * (d - g), Y = (y) => b - ((y - y0) / (y1 - y0)) * (b - h);
  const ax = Math.min(Math.max(0, y0), y1), ay = Math.min(Math.max(0, x0), x1);
  const s = F(X(x0), Y(ax), X(x1) + 14, Y(ax)) + F(X(ay), Y(y0), X(ay), Y(y1) - 14);
  const gx = (l, f = fr) => l.map((x) => L(X(x), Y(ax) - 8, X(x), Y(ax) + 8, { e: 3 })).join('') + rang(l.map(X), Y(ax) + 42, l.map((x) => f(x)), { s: 30 });
  const gy = (l, f = fr) => l.map((y) => L(X(ay) - 8, Y(y), X(ay) + 8, Y(y), { e: 3 })).join('') + `<text font-size="30" fill="${ENCRE}" text-anchor="end">${l.map((y) => `<tspan x="${n(X(ay) - 16)}" y="${n(Y(y) + 10)}">${f(y)}</tspan>`).join('')}</text>`;
  const c = (f, a, z, k) => courbe(f, a, z, X, Y, k);
  const dr = (a, z, m, q, o2) => L(X(a), Y(m * a + q), X(z), Y(m * z + q), o2);
  return { X, Y, s, gx, gy, c, dr, pt: (x, y, k = ROUGE) => P(X(x), Y(y), 11, k) };
}
const boite = (y, t, o = {}) => R(o.x ?? 60, y - 48, o.w ?? 680, o.h ?? 74, o.f ?? PALE, { r: 14 }) + T(o.tx ?? 400, y + 2, t, { s: o.s ?? 38, c: o.c });
const lignes = (y, pas, l, o = {}) => col(o.x ?? 400, y, pas, l, { s: o.s ?? 40, a: o.a, c: o.c, cs: o.cs });

const lecons = {};

// ---------------------------------------------------------------- Vecteurs (seconde)
{
  const f = [];
  let q = carreaux(80, 120, 480, -1, 8, -1, 5);
  f.push(['deplacement', q.s + q.fl([1, 1], [5, 4], BLEU) + L(...q.p(1, 1), ...q.p(5, 1), { c: VERT, d: '12 10' }) + L(...q.p(5, 1), ...q.p(5, 4), { c: ROUGE, d: '12 10' }) + q.pt([1, 1]) + q.pt([5, 4]) + q.t([1, 1], -26, 34, 'A') + q.t([5, 4], 28, -8, 'B') + q.t([3, 1], 0, 42, '4 carreaux', { c: VERT }) + q.t([5, 2.4], 20, 10, '3 carreaux', { c: ROUGE, a: 'start' })]);
  q = carreaux(70, 85, 540, 0, 9, 0, 7);
  f.push(['vecteurs-egaux', q.s + forme([[1, 1], [5, 2], [6, 5], [2, 4]].map((a) => q.p(...a)), PALE) + L(...q.p(1, 1), ...q.p(2, 4), { c: GRIS, d: '12 10' }) + L(...q.p(5, 2), ...q.p(6, 5), { c: GRIS, d: '12 10' }) + q.fl([1, 1], [5, 2], BLEU) + q.fl([2, 4], [6, 5], BLEU) + q.t([1, 1], -28, 24, 'A') + q.t([5, 2], 28, 24, 'B') + q.t([2, 4], -28, 4, 'C') + q.t([6, 5], 28, 4, 'D')]);
  f.push(['representants', q.s + [[0, 0], [1, 3], [5, 1], [4, 4]].map(([a, b], i) => q.fl([a, b], [a + 3, b + 2], i ? BLEU : VERT)).join('') + [[1.2, 1.5], [2.2, 4.5], [6.2, 2.5], [5.2, 5.5]].map((a, i) => V(q.p(...a)[0], q.p(...a)[1], 'u', i ? BLEU : VERT)).join('')]);
  f.push(['oppose', q.s + q.fl([1, 4], [6, 6], BLEU) + q.fl([6, 3], [1, 1], ROUGE) + q.pt([1, 4]) + q.pt([6, 6]) + q.pt([1, 1]) + q.pt([6, 3]) + q.t([1, 4], -28, 0, 'A') + q.t([6, 6], 28, 0, 'B') + q.t([1, 1], -28, 0, 'A') + q.t([6, 3], 28, 0, 'B') + V(...q.p(3.2, 5.5), 'AB', BLEU) + V(...q.p(3.9, 1.35), 'BA', ROUGE)]);
  q = carreaux(80, 80, 540, 0, 8, 0, 6);
  f.push(['chasles', q.s + q.fl([1, 1], [5, 2], VERT) + q.fl([5, 2], [6, 5], ROUGE) + q.fl([1, 1], [6, 5], BLEU) + q.t([1, 1], -28, 20, 'A') + q.t([5, 2], 32, 24, 'B') + q.t([6, 5], 30, 0, 'C') + V(...q.p(3.3, 0.85), 'AB', VERT) + V(...q.p(6.1, 3.2), 'BC', ROUGE) + V(...q.p(2.8, 3.3), 'AC', BLEU)]);
  f.push(['parallelogramme', q.s + L(...q.p(5, 2), ...q.p(6, 5), { c: GRIS, d: '12 10' }) + L(...q.p(2, 4), ...q.p(6, 5), { c: GRIS, d: '12 10' }) + q.fl([1, 1], [5, 2], VERT) + q.fl([1, 1], [2, 4], ROUGE) + q.fl([1, 1], [6, 5], BLEU) + V(...q.p(3.6, 0.95), 'u', VERT) + V(...q.p(1.1, 2.8), 'v', ROUGE) + V(...q.p(6.35, 5.1), 'u', BLEU) + T(...q.p(6.85, 5.1), '+', { c: BLEU, s: 38 }) + V(...q.p(7.35, 5.1), 'v', BLEU)]);
  f.push(['multiplier', q.s + q.fl([1, 4], [3, 5], BLEU) + q.fl([1, 2], [7, 5], VERT) + q.fl([6, 1.5], [4, 0.5], ROUGE) + V(...q.p(1.7, 4.75), 'u', BLEU) + T(...q.p(4.85, 3.05), '3', { c: VERT, s: 38 }) + V(...q.p(5.25, 3.05), 'u', VERT) + T(...q.p(5.9, 0.55), '−', { c: ROUGE, s: 38 }) + V(...q.p(6.3, 0.55), 'u', ROUGE)]);
  f.push(['colineaires', q.s + q.fl([1, 1], [3, 2], BLEU) + q.fl([2, 3], [6, 5], VERT) + q.fl([7, 3], [5, 2], VERT) + q.fl([4, 0.5], [6, 0.5], ROUGE) + V(...q.p(1.8, 1.7), 'u', BLEU) + V(...q.p(3.7, 4.15), 'v', VERT) + V(...q.p(6.3, 2), 'w', VERT) + V(...q.p(6.5, 0.35), 't', ROUGE)]);
  f.push(['milieu', q.s + q.fl([1, 1], [4, 3], BLEU) + q.fl([4, 3], [7, 5], BLEU) + q.pt([1, 1]) + q.pt([4, 3], ROUGE) + q.pt([7, 5]) + q.t([1, 1], -28, 24, 'A') + q.t([4, 3], 22, 42, 'I', { c: ROUGE }) + q.t([7, 5], 28, 0, 'B') + V(...q.p(2.2, 2.35), 'AI', BLEU) + V(...q.p(5.2, 4.35), 'IB', BLEU)]);
  f.push(['decomposer', q.s + q.fl([1, 1], [3, 1], VERT) + q.fl([3, 1], [5, 1], VERT) + q.fl([5, 1], [6, 4], ROUGE) + q.fl([1, 1], [6, 4], BLEU) + V(...q.p(2, 0.35), 'u', VERT) + V(...q.p(4, 0.35), 'u', VERT) + V(...q.p(5.9, 2.3), 'v', ROUGE) + V(...q.p(3.1, 2.75), 'w', BLEU)]);
  q = carreaux(75, 130, 460, -1, 8, -1, 5);
  const gr = (l) => q.s + q.axes + l;
  f.push(['coordonnees', gr(q.fl([0, 0], [1, 0], VERT) + q.fl([0, 0], [0, 1], ROUGE) + V(...q.p(0.6, -0.75), 'i', VERT) + V(...q.p(-0.45, 0.35), 'j', ROUGE) + q.fl([2, 1], [6, 4], BLEU) + L(...q.p(2, 1), ...q.p(6, 1), { c: VERT, d: '12 10' }) + L(...q.p(6, 1), ...q.p(6, 4), { c: ROUGE, d: '12 10' }) + q.t([4, 1], 0, 40, '4', { c: VERT, s: 40 }) + q.t([6, 2.4], 28, 10, '3', { c: ROUGE, s: 40 }) + V(...q.p(3.5, 2.85), 'u', BLEU))]);
  f.push(['coordonnees-de-ab', gr(q.fl([1, 2], [5, 4], BLEU) + L(...q.p(1, 2), ...q.p(5, 2), { c: VERT, d: '12 10' }) + L(...q.p(5, 2), ...q.p(5, 4), { c: ROUGE, d: '12 10' }) + q.pt([1, 2]) + q.pt([5, 4]) + q.t([1, 2], 0, 44, 'A(1 ; 2)') + q.t([5, 4], 20, -18, 'B(5 ; 4)') + q.t([3.4, 2], 0, 42, '5 − 1 = 4', { c: VERT }) + q.t([5, 3], 20, 12, '4 − 2 = 2', { c: ROUGE, a: 'start' }))]);
  f.push(['calculer', gr(q.fl([0, 0], [4, 2], VERT) + q.fl([4, 2], [3, 5], ROUGE) + q.fl([0, 0], [3, 5], BLEU) + q.t([2.6, 1.1], 40, 46, '(4 ; 2)', { c: VERT }) + q.t([3.6, 3.6], 22, 10, '(−1 ; 3)', { c: ROUGE, a: 'start' }) + q.t([1.9, 2.75], 12, 10, '(3 ; 5)', { c: BLEU, a: 'start' }))]);
  f.push(['distance', gr(forme([[1, 1], [5, 1], [5, 4]].map((a) => q.p(...a)), PALE) + L(...q.p(1, 1), ...q.p(5, 1), { c: VERT, e: 7 }) + L(...q.p(5, 1), ...q.p(5, 4), { c: ROUGE, e: 7 }) + L(...q.p(1, 1), ...q.p(5, 4), { c: BLEU, e: 9 }) + q.t([1, 1], -20, 40, 'A') + q.t([5, 4], 24, -6, 'B') + q.t([3, 1], 0, 42, '4', { c: VERT, s: 40 }) + q.t([5, 2.4], 28, 10, '3', { c: ROUGE, s: 40 }) + q.t([3, 2.5], -14, -14, 'AB = 5', { c: BLEU, a: 'end', s: 40 }))]);
  f.push(['milieu-calcul', gr(L(...q.p(1, 1), ...q.p(7, 4), { c: BLEU, e: 8 }) + L(...q.p(4, 0), ...q.p(4, 2.5), { c: GRIS, d: '10 10' }) + L(...q.p(0, 2.5), ...q.p(4, 2.5), { c: GRIS, d: '10 10' }) + q.pt([1, 1]) + q.pt([7, 4]) + q.pt([4, 2.5], ROUGE) + q.t([1, 1], 20, 44, 'A(1 ; 1)') + q.t([7, 4], -20, -22, 'B(7 ; 4)') + q.t([4, 2.5], 14, 52, 'I(4 ; 2,5)', { c: ROUGE, a: 'start' }))]);
  f.push(['determinant', R(130, 60, 540, 270, PALE, { r: 20 }) + rang([290, 510], 150, ['4', '6'], { s: 64, cs: [VERT, ROUGE] }) + rang([290, 510], 290, ['2', '3'], { s: 64, cs: [ROUGE, VERT] }) + L(330, 150, 470, 255, { c: VERT, e: 6 }) + L(330, 265, 470, 160, { c: ROUGE, e: 6 }) + T(400, 420, '<4 × 3> − <2 × 6>'.replace(/[<>]/g, ''), { s: 50 }) + T(400, 510, '= 12 − 12 = 0', { s: 50, c: BLEU })]);
  const pts = (A, B, C, D) => [A, B, C, ...(D ? [D] : [])];
  f.push(['alignes', gr(L(...q.p(-0.6, 0.2), ...q.p(7.8, 4.4), { c: GRIS, d: '12 10' }) + q.fl([0.84, 1.32], [6.84, 4.32], VERT) + q.fl([1, 1], [3, 2], BLEU) + V(...q.p(3.4, 3.1), 'AC', VERT) + V(...q.p(2.65, 0.75), 'AB', BLEU) + pts([1, 1], [3, 2], [7, 4]).map((a) => q.pt(a)).join('') + q.t([1, 1], 0, 46, 'A(1 ; 1)') + q.t([3, 2], 90, 40, 'B(3 ; 2)') + q.t([7, 4], 10, 48, 'C(7 ; 4)'))]);
  f.push(['paralleles', gr(q.fl([1, 0.5], [5, 2.5], BLEU) + q.fl([1, 2], [7, 5], VERT) + q.pt([1, 0.5]) + q.pt([5, 2.5]) + q.pt([1, 2]) + q.pt([7, 5]) + q.t([1, 0.5], -26, 10, 'A') + q.t([5, 2.5], 28, 14, 'B') + q.t([1, 2], -24, -8, 'C') + q.t([7, 5], 28, 14, 'D') + q.t([3.6, 1.4], 0, 46, '(4 ; 2)', { c: BLEU }) + q.t([3.6, 3.6], -20, -14, '(6 ; 3)', { c: VERT }))]);
  f.push(['quatrieme-point', gr(forme([[1, 1], [5, 2], [6, 5], [2, 4]].map((a) => q.p(...a)), PALE, { t: GRIS }) + q.fl([1, 1], [5, 2], BLEU) + q.fl([2, 4], [6, 5], BLEU) + q.pt([2, 4], ROUGE) + q.t([1, 1], 0, 46, 'A(1 ; 1)') + q.t([5, 2], 30, 46, 'B(5 ; 2)') + q.t([6, 5], 24, 34, 'C(6 ; 5)', { a: 'start' }) + q.t([2, 4], 0, -22, 'D ?', { c: ROUGE }))]);
  q = carreaux(50, 75, 470, 0, 13, 0, 8);
  f.push(['presque', q.s + forme([[0, 0], [5, 3], [13, 8]].map((a) => q.p(...a)), ORANGE) + L(...q.p(0, 0), ...q.p(5, 3), { c: BLEU, e: 5 }) + L(...q.p(5, 3), ...q.p(13, 8), { c: ROUGE, e: 5 }) + q.pt([0, 0]) + q.pt([5, 3]) + q.pt([13, 8]) + q.t([0, 0], -30, -10, 'A') + q.t([5, 3], 16, 44, 'B') + q.t([13, 8], -8, -16, 'C', { a: 'end' }) + T(400, 550, '5 × 8 − 3 × 13 = 1', { s: 46 })]);
  lecons.vecteurs = ['contenu/2de/mathematiques/vecteurs', f];
}

// ---------------------------------------------------------------- Dérivation (première)
{
  const f = [], carre = (x) => x * x;
  const d = repere(0, 6, 0, 30, { g: 110 });
  const fond = d.s + d.c(carre, 0, 5.4) + T(d.X(6), d.Y(0) - 24, 'temps (s)', { s: 30, a: 'end' }) + T(d.X(0) + 24, 56, 'distance (m)', { s: 30, a: 'start' });
  f.push(['taux', fond + d.gx([3, 5]) + d.gy([9, 25]) + L(d.X(3), d.Y(9), d.X(5), d.Y(9), { c: VERT, e: 6 }) + L(d.X(5), d.Y(9), d.X(5), d.Y(25), { c: ROUGE, e: 6 }) + d.pt(3, 9) + d.pt(5, 25) + T(d.X(4), d.Y(9) + 42, '2 s', { c: VERT, s: 36 }) + T(d.X(5) + 16, d.Y(16), '16 m', { c: ROUGE, a: 'start', s: 36 })]);
  f.push(['secante', fond + d.gx([3, 5]) + d.dr(2.05, 5.6, 8, -15, { c: ROUGE, e: 5 }) + d.pt(3, 9) + d.pt(5, 25) + T(d.X(3) + 20, d.Y(9) + 40, 'A', { a: 'start', s: 38 }) + T(d.X(5) + 24, d.Y(25) + 18, 'B', { a: 'start', s: 38 }) + T(d.X(1.1), d.Y(19), 'pente 8', { c: ROUGE, s: 44 })]);
  f.push(['nombre-derive', R(70, 60, 660, 390, PALE, { r: 20 }) + rang([230, 560], 125, ['h', 'taux'], { s: 40, cs: [VERT, ROUGE] }) + L(110, 150, 690, 150) + lignes(210, 66, ['1', '0,1', '0,01', '0,001'], { x: 230 }) + lignes(210, 66, ['7', '6,1', '6,01', '6,001'], { x: 560 }) + T(400, 530, 'le taux s’approche de 6', { s: 46, c: ROUGE })]);
  const e = repere(0, 5, -4, 22, { g: 100 });
  f.push(['tangente', e.s + e.c(carre, 0, 4.6) + e.gx([3]) + e.dr(1, 4.9, 6, -9, { c: ROUGE, e: 6 }) + e.pt(3, 9) + T(e.X(3) - 20, e.Y(9) - 14, 'A', { a: 'end', s: 40 }) + T(e.X(1.3), e.Y(15), 'pente 6', { c: ROUGE, s: 44 })]);
  f.push(['equation-tangente', e.s + e.dr(1, 4.9, 6, -9, { c: ROUGE, e: 6 }) + e.gx([3, 4]) + L(e.X(3), e.Y(9), e.X(4), e.Y(9), { c: VERT, e: 6 }) + L(e.X(4), e.Y(9), e.X(4), e.Y(15), { c: BLEU, e: 6 }) + e.pt(3, 9) + T(e.X(3.5), e.Y(9) + 42, '1', { c: VERT, s: 38 }) + T(e.X(4) + 18, e.Y(12) + 10, '6', { c: BLEU, a: 'start', s: 38 }) + T(e.X(1.6), e.Y(15.5), 'y = 9 + 6(x − 3)', { s: 36, c: ROUGE }) + T(e.X(3) - 18, e.Y(9) - 14, 'A(3 ; 9)', { a: 'end', s: 34 })]);
  { const q = carreaux(80, 160, 480, -1, 7, -1, 5), g = (x) => 2 + 1.5 * (x - 2) - 0.2 * (x - 2) ** 2;
    f.push(['lire-une-pente', q.s + q.axes + courbe(g, 0.6, 6, (x) => q.p(x, 0)[0], (y) => q.p(0, y)[1]) + L(...q.p(0.5, -0.25), ...q.p(4, 5), { c: ROUGE, e: 6 }) + L(...q.p(2, 2), ...q.p(4, 2), { c: VERT, e: 6 }) + L(...q.p(4, 2), ...q.p(4, 5), { c: VERT, e: 6 }) + q.pt([2, 2]) + q.t([2, 2], -20, -10, 'A', { a: 'end' }) + q.t([3, 2], 0, 42, '2', { c: VERT, s: 40 }) + q.t([4, 3.2], 24, 10, '3', { c: VERT, s: 40 }) + q.t([4.5, 1], 0, 10, 'pente 3 ÷ 2 = 1,5', { c: ROUGE, s: 34 })]); }
  { const z = repere(2.94, 3.06, 8.6, 9.42, { g: 60 });
    f.push(['approcher', z.c(carre, 2.95, 3.055) + z.dr(2.95, 3.055, 6, -9, { c: ROUGE, e: 4 }) + L(z.X(3), z.Y(9), z.X(3), z.Y(8.62), { c: GRIS, d: '10 10' }) + L(z.X(3.02), z.Y(9.12), z.X(3.02), z.Y(8.62), { c: GRIS, d: '10 10' }) + z.pt(3, 9, ENCRE) + z.pt(3.02, 9.12) + rang([z.X(3), z.X(3.02) + 24], 575, ['3', '3,02'], { s: 34 }) + T(z.X(3) - 20, z.Y(9) - 16, '9', { a: 'end', s: 38 }) + T(z.X(3.02) + 24, z.Y(9.12) + 34, '≈ 9,12', { a: 'start', c: ROUGE, s: 40 }) + T(60, 90, 'très près de 3, la courbe', { a: 'start', s: 32 }) + T(60, 132, 'et la tangente se confondent', { a: 'start', s: 32 })]); }
  { const a = repere(-2, 2, 0, 3, { g: 40, d: 370, h: 130, b: 440 }), b = repere(0, 4, 0, 3, { g: 450, d: 760, h: 130, b: 440 });
    f.push(['pas-de-derivee', a.s + a.c(Math.abs, -2, 2) + a.pt(0, 0) + b.s + b.c((x) => Math.sqrt(x), 0, 0.2) + b.c((x) => Math.sqrt(x), 0.2, 4) + L(b.X(0), b.Y(0), b.X(0), b.Y(2.2), { c: ROUGE, e: 8 }) + b.pt(0, 0) + rang([205, 605], 80, ['|x|', '√x'], { s: 46, c: BLEU }) + rang([205, 605], 510, ['un angle', 'tangente'], { s: 36, c: ROUGE }) + rang([205, 605], 552, ['deux pentes', 'verticale'], { s: 36, c: ROUGE })]); }
  { const a = repere(-3, 3, 0, 9, { g: 40, d: 370, h: 110, b: 480 }), b = repere(-3, 3, -6, 6, { g: 440, d: 760, h: 110, b: 480 });
    const pq = [[-2, 4], [1, 1]];
    f.push(['fonction-derivee', a.s + a.c(carre, -3, 3) + pq.map(([x, y], i) => a.dr(x - 0.75, x + 0.75, 2 * x, -y, { c: i ? VERT : ROUGE, e: 6 }) + P(a.X(x), a.Y(y), 9, i ? VERT : ROUGE)).join('') + b.s + b.dr(-3, 3, 2, 0, { c: BLEU, e: 7 }) + pq.map(([x], i) => P(b.X(x), b.Y(2 * x), 11, i ? VERT : ROUGE)).join('') + rang([205, 600], 60, ['f(x) = x²', 'f ′(x) = 2x'], { s: 40, c: BLEU }) + rang([b.X(-2) + 66, b.X(1) + 50], [b.Y(-4) + 14, b.Y(2) + 14], ['−4', '2'], { s: 36, cs: [ROUGE, VERT] }) + rang([a.X(-2) - 10, a.X(1) + 10], [a.Y(9) - 14, a.Y(0) + 62], ['pente −4', 'pente 2'], { s: 32, cs: [ROUGE, VERT] })]); }
  f.push(['derivees-usuelles', R(70, 30, 660, 540, PALE, { r: 20 }) + rang([230, 560], 92, ['f(x)', 'f ′(x)'], { s: 42, cs: [BLEU, ROUGE] }) + L(110, 116, 690, 116) + lignes(176, 72, ['5', 'x', 'x²', 'x³', '1/x', '√x'], { x: 230 }) + lignes(176, 72, ['0', '1', '2x', '3x²', '−1/x²', '1/(2√x)'], { x: 560 })]);
  f.push(['somme', rang([200, 400, 590], 170, ['3x²', '− 5x', '+ 2'], { s: 62, cs: [BLEU, VERT, ENCRE] }) + [200, 400, 590].map((x) => F(x, 210, x, 330, GRIS)).join('') + rang([200, 400, 590], 410, ['6x', '− 5', '+ 0'], { s: 62, cs: [BLEU, VERT, ENCRE] }) + T(400, 530, 'on dérive chaque terme', { s: 40 })]);
  f.push(['produit', R(130, 90, 360, 260, PALE, { t: ENCRE }) + R(490, 90, 80, 260, MENTHE, { t: VERT }) + R(130, 350, 360, 60, PECHE, { t: ROUGE }) + R(490, 350, 80, 60, '#fff', { t: GRIS }) + T(310, 235, 'u × v', { s: 54 }) + T(590, 235, 'u ′ × v', { s: 42, c: VERT, a: 'start' }) + T(310, 460, 'u × v ′', { s: 42, c: ROUGE }) + T(310, 70, 'u', { s: 38 }) + T(100, 235, 'v', { s: 38 }) + T(400, 550, '(uv)′ = u′v + uv′', { s: 50 })]);
  { const a = repere(-5, 5, -0.7, 0.7);
    f.push(['quotient', a.s + a.c((x) => x / (x * x + 1), -5, 5) + a.gx([-1, 1]) + a.dr(0.1, 1.9, 0, 0.5, { c: ROUGE, e: 6 }) + a.dr(-1.9, -0.1, 0, -0.5, { c: ROUGE, e: 6 }) + a.pt(1, 0.5) + a.pt(-1, -0.5) + T(a.X(1) - 40, a.Y(0.5) - 24, 'f ′(1) = 0', { s: 36, c: ROUGE, a: 'start' }) + T(a.X(-1) + 50, a.Y(-0.5) + 48, 'f ′(−1) = 0', { s: 36, c: ROUGE, a: 'end' })]); }
  { const a = repere(-2, 2, -4, 4, { g: 40, d: 370, h: 110, b: 480 }), b = repere(-2, 2, -4, 4, { g: 430, d: 760, h: 110, b: 480 }), cube = (x) => (x * x * x) / 2;
    f.push(['paire-impaire', a.s + a.c(carre, -1.95, 1.95) + a.pt(-1.5, 2.25, ROUGE) + a.pt(1.5, 2.25, ROUGE) + L(a.X(-1.5), a.Y(2.25), a.X(1.5), a.Y(2.25), { c: ROUGE, d: '10 8' }) + b.s + b.c(cube, -1.95, 1.95) + b.pt(-1.7, cube(-1.7), VERT) + b.pt(1.7, cube(1.7), VERT) + L(b.X(-1.7), b.Y(cube(-1.7)), b.X(1.7), b.Y(cube(1.7)), { c: VERT, d: '10 8' }) + rang([205, 595], 60, ['paire', 'impaire'], { s: 44, cs: [ROUGE, VERT] }) + rang([205, 595], 550, ['f(−x) = f(x)', 'f(−x) = −f(x)'], { s: 34 })]); }
  const cub = (x) => x ** 3 - 3 * x;
  const k = repere(-2.3, 2.3, -3.6, 3.6);
  f.push(['signe-et-variations', k.s + k.c(cub, -2.15, -1, VERT) + k.c(cub, -1, 1, ROUGE) + k.c(cub, 1, 2.15, VERT) + k.gx([-1, 1]) + rang([k.X(-1.8) - 20, k.X(0) + 95, k.X(1.95)], [k.Y(1.4), k.Y(1.3), k.Y(-2.3)], ['f ′ > 0', 'f ′ < 0'.replace('<', '&lt;'), 'f ′ > 0'], { s: 38, cs: [VERT, ROUGE, VERT] })]);
  f.push(['tableau', R(50, 90, 700, 420, '#fff', { t: ENCRE, e: 5 }) + L(200, 90, 200, 510) + L(50, 180, 750, 180) + L(50, 280, 750, 280) + rang([125, 235, 400, 560, 712], 150, ['x', '−∞', '−1', '1', '+∞'], { s: 38 }) + rang([125, 310, 400, 480, 560, 645], 244, ['f ′(x)', '+', '0', '−', '0', '+'], { s: 38, cs: [ENCRE, VERT, ENCRE, ROUGE, ENCRE, VERT] }) + rang([125, 400, 560], [410, 335, 488], ['f(x)', '2', '−2'], { s: 38 }) + F(230, 470, 370, 345, VERT) + F(425, 345, 530, 460, ROUGE) + F(590, 460, 720, 345, VERT)]);
  { const a = repere(-2, 2, -4, 4, { g: 40, d: 370, h: 110, b: 470 }), b = repere(-1.6, 1.6, -4, 4, { g: 430, d: 760, h: 110, b: 470 });
    f.push(['extremum', a.s + a.c((x) => x * x - 2, -1.95, 1.95) + a.dr(-0.9, 0.9, 0, -2, { c: ROUGE, e: 6 }) + a.pt(0, -2) + b.s + b.c((x) => x ** 3, -1.55, 1.55) + b.dr(-0.8, 0.8, 0, 0, { c: ROUGE, e: 8 }) + b.pt(0, 0) + rang([205, 595], 60, ['x² − 2', 'x³'], { s: 44, c: BLEU }) + rang([205, 595], 530, ['un minimum', 'pas d’extremum'], { s: 38, cs: [VERT, ROUGE] })]); }
  { const a = repere(-1, 5, -4, 6);
    f.push(['parabole', a.s + a.c((x) => x * x - 4 * x + 1, -0.9, 4.9) + a.gx([2]) + L(a.X(2), a.Y(6), a.X(2), a.Y(0) - 10, { c: GRIS, d: '12 10' }) + L(a.X(2), a.Y(0) + 52, a.X(2), a.Y(-3), { c: GRIS, d: '12 10' }) + a.dr(1, 3, 0, -3, { c: ROUGE, e: 6 }) + a.pt(2, -3) + T(a.X(2) + 20, a.Y(-3) + 46, 'S(2 ; −3)', { c: ROUGE, s: 38, a: 'start' })]); }
  { const c = 330, x = c / 6, X = 40, Y = 110, b = repere(0, 15, 0, 2200, { g: 480, d: 750, h: 120, b: 450 });
    f.push(['boite', R(X, Y, c, c, PALE, { t: ENCRE }) + [[0, 0], [c - x, 0], [0, c - x], [c - x, c - x]].map(([i, j]) => R(X + i, Y + j, x, x, ORANGE, { t: ROUGE })).join('') + R(X + x, Y + x, c - 2 * x, c - 2 * x, '#fff', { t: BLEU }) + T(X + x / 2, Y + x / 2 + 12, 'x', { s: 34, c: ROUGE }) + T(X + c / 2, Y + c / 2 + 12, '30 − 2x', { s: 38, c: BLEU }) + T(X + c / 2, Y + c + 46, '30 cm', { s: 36 }) + b.s + b.c((t) => t * (30 - 2 * t) ** 2, 0, 15) + b.gx([5, 15]) + b.pt(5, 2000) + T(b.X(5) + 24, b.Y(2000) - 22, '2 000 cm³', { s: 34, c: ROUGE, a: 'start' }) + T(610, 555, 'volume selon x', { s: 34 })]); }
  { const a = repere(0, 2.4, -1, 10);
    f.push(['comparer', a.s + a.c((x) => x ** 3 + 2, 0, 1.98) + a.dr(0, 2.35, 3, 0, { c: ROUGE, e: 6 }) + a.gx([1, 2]) + a.pt(1, 3, ENCRE) + T(a.X(1.45), a.Y(8.2), 'y = x³ + 2', { s: 40, c: BLEU }) + T(a.X(2.05), a.Y(4.3), 'y = 3x', { s: 40, c: ROUGE }) + T(a.X(1) - 14, a.Y(3) - 24, 'contact', { s: 34, a: 'end' })]); }
  lecons.derivation = ['contenu/1re/mathematiques/derivation', f];
}

// ---------------------------------------------------------------- Exponentielle (première)
{
  const f = [], ex = Math.exp;
  const a = repere(-2.2, 2.2, 0, 8);
  f.push(['proportion', [[90, 60, '1'], [320, 110, '2'], [580, 170, '3']].map(([x, h]) => R(x, 440 - h * 1.6, 110, h * 1.6, PALE, { t: BLEU })).join('') + [[90, 60], [320, 110], [580, 170]].map(([x, h]) => F(x + 55, 432 - h * 1.6, x + 55, 432 - h * 1.6 - h * 0.75, ROUGE)).join('') + L(50, 440, 750, 440) + rang([145, 375, 635], 490, ['petit', 'moyen', 'grand'], { s: 38 }) + T(400, 560, 'plus il y en a, plus ça augmente vite', { s: 38, c: ROUGE })]);
  f.push(['definition', a.s + a.c(ex, -2.1, 2.05) + a.gx([1]) + [0, 1, 1.7].map((x) => a.dr(x - 0.45, x + 0.4, ex(x), ex(x) * (1 - x), { c: ROUGE, e: 6 }) + a.pt(x, ex(x))).join('') + T(a.X(-1.2), a.Y(5.4), 'pente = hauteur', { s: 42, c: ROUGE })]);
  { const b = repere(0, 1.12, 0, 2.9, { g: 110 }), p = [0, 1, 2, 3, 4].map((i) => [i / 4, 1.25 ** i]);
    f.push(['euler', b.s + b.c(ex, 0, 1.04, GRIS) + p.slice(1).map((q, i) => L(b.X(p[i][0]), b.Y(p[i][1]), b.X(q[0]), b.Y(q[1]), { c: ROUGE, e: 6 })).join('') + p.map((q) => b.pt(...q)).join('') + b.gx([0.25, 0.5, 0.75, 1]) + b.gy([1, 2]) + b.pt(1, Math.E, BLEU) + T(b.X(1) + 4, b.Y(p[4][1]) + 62, fr(p[4][1]), { s: 38, c: ROUGE }) + T(b.X(1) - 40, b.Y(Math.E) - 8, 'e ≈ 2,72', { s: 38, a: 'end' })]); }
  f.push(['nombre-e', R(70, 50, 660, 400, PALE, { r: 20 }) + rang([210, 530], 116, ['n', '(1 + 1/n)ⁿ'], { s: 42, cs: [VERT, ROUGE] }) + L(110, 140, 690, 140) + lignes(204, 68, ['1', '10', '100', '1 000'], { x: 210 }) + lignes(204, 68, [1, 10, 100, 1000].map((m) => fr((1 + 1 / m) ** m, 3)), { x: 530 }) + T(400, 535, 'e ≈ 2,718', { s: 56, c: ROUGE })]);
  f.push(['notation', a.s + a.c(ex, -2.1, 2.05) + a.gx([-1, 1, 2]) + [[-1, ex(-1)], [0, 1], [1, Math.E], [2, ex(2)]].map((q) => a.pt(...q)).join('') + rang([a.X(-1) - 10, a.X(0) - 50, a.X(1) - 60, a.X(2) - 64], [a.Y(ex(-1)) - 24, a.Y(1) - 20, a.Y(Math.E) - 14, a.Y(ex(2)) + 4], ['0,37', '1', 'e', 'e²'], { s: 38, c: ROUGE })]);
  f.push(['produit', R(90, 100, 280, 120, MENTHE, { r: 16 }) + R(430, 100, 280, 120, PECHE, { r: 16 }) + rang([230, 570], 180, ['e² ≈ 7,39', 'e³ ≈ 20,09'], { s: 44, cs: [VERT, ROUGE] }) + T(400, 178, '×', { s: 50 }) + F(400, 240, 400, 330) + R(200, 350, 400, 120, PALE, { r: 16 }) + T(400, 428, 'e⁵ ≈ 148,41', { s: 50, c: BLEU }) + T(400, 545, '2 + 3 = 5 : on ajoute', { s: 40 })]);
  { const b = repere(-2.2, 2.2, 0, 8), y = 1.5;
    f.push(['inverse', b.s + b.c(ex, -2.1, 2.05) + b.c((x) => ex(-x), -2.05, 2.1, ROUGE) + b.gx([-1.5, 1.5]) + b.pt(y, ex(y), BLEU) + b.pt(y, ex(-y)) + L(b.X(y), b.Y(ex(y)), b.X(y), b.Y(ex(-y)), { c: GRIS, d: '10 8' }) + T(b.X(y) - 20, b.Y(ex(y)) - 6, '4,48', { s: 38, c: BLEU, a: 'end' }) + T(b.X(y) - 10, b.Y(ex(-y)) - 26, '0,22', { s: 38, c: ROUGE, a: 'end' }) + rang([b.X(1.1), b.X(-1.1)], b.Y(6.6), ['eˣ', 'e⁻ˣ'], { s: 46, cs: [BLEU, ROUGE] })]); }
  f.push(['puissance', [0, 1, 2].map((i) => R(110 + i * 205, 120, 170, 110, MENTHE, { r: 16 })).join('') + rang([195, 400, 605], 192, ['e²', 'e²', 'e²'], { s: 54, c: VERT }) + rang([297, 502], 190, ['×', '×'], { s: 44 }) + F(400, 250, 400, 340) + T(400, 430, '(e²)³ = e⁶', { s: 62, c: BLEU }) + T(400, 530, '2 × 3 = 6 : on multiplie', { s: 40 })]);
  f.push(['simplifier', boite(120, 'en haut : 2x + 3', { s: 42, c: VERT }) + boite(230, 'en bas : x + 1', { s: 42, c: ROUGE, f: PECHE }) + F(400, 275, 400, 345) + T(400, 410, '(2x + 3) − (x + 1) = x + 2', { s: 44 }) + T(400, 520, 'résultat : eˣ⁺²', { s: 46, c: BLEU })]);
  { const b = repere(-5, 1.2, -0.5, 3);
    f.push(['toujours-positive', b.s + b.c(ex, -5, 1.08) + b.gx([-4, -2]) + [-4, -2].map((x) => b.pt(x, ex(x))).join('') + rang([b.X(-4), b.X(-2)], [b.Y(ex(-4)) - 28, b.Y(ex(-2)) - 28], ['0,018', '0,14'], { s: 38, c: ROUGE }) + T(b.X(-3), b.Y(2), 'jamais 0', { s: 50, c: BLEU })]); }
  f.push(['equation', T(400, 120, 'exp(2x) = exp(6)', { s: 60 }) + F(400, 150, 400, 235) + T(400, 300, '2x = 6', { s: 60, c: VERT }) + F(400, 330, 400, 415) + T(400, 485, 'x = 3', { s: 64, c: BLEU }) + T(425, 205, 'mêmes exposants', { s: 34, a: 'start' })]);
  f.push(['tangente-en-0', a.s + a.c(ex, -2.1, 2.05) + a.dr(-1, 2.2, 1, 1, { c: ROUGE, e: 6 }) + a.gx([-1, 1]) + a.pt(0, 1, ENCRE) + T(a.X(1.75), a.Y(1.7), 'y = x + 1', { s: 40, c: ROUGE }) + T(a.X(1), a.Y(5.4), 'eˣ', { s: 50, c: BLEU })]);
  { const b = repere(0, 4, 0, 8), g = (t) => ex(0.5 * t);
    f.push(['derivee-de-e-at', b.s + b.c(g, 0, 4) + b.gx([1, 2, 3, 4]) + b.dr(1, 3.6, g(2) / 2, g(2) - g(2), { c: ROUGE, e: 6 }) + L(b.X(2), b.Y(0), b.X(2), b.Y(g(2)), { c: GRIS, d: '10 8' }) + b.pt(2, g(2)) + T(b.X(2) - 20, b.Y(g(2)) - 20, 'hauteur 2,72', { s: 36, a: 'end' }) + T(b.X(2.75), b.Y(1.9), 'pente 1,36', { s: 40, c: ROUGE }) + T(b.X(0) + 30, b.Y(6.8), 'a = 0,5 : pente = moitié', { s: 36, a: 'start' })]); }
  { const b = repere(0, 6, 0, 6);
    f.push(['croissance-decroissance', b.s + b.c((t) => ex(0.3 * t), 0, 5.9) + b.c((t) => ex(-0.3 * t), 0, 5.9, ROUGE) + b.gx([2, 4]) + b.gy([1]) + T(b.X(3.1), b.Y(4.3), 'exp(0,3t)', { s: 42, c: BLEU }) + T(b.X(4.6), b.Y(0.75), 'exp(−0,3t)', { s: 42, c: ROUGE })]); }
  { const b = repere(-0.8, 5, -1, 0.6);
    f.push(['etude', b.s + b.c((x) => x * ex(-x), -0.55, 5) + b.gx([1, 3]) + b.dr(0.3, 1.7, 0, ex(-1), { c: ROUGE, e: 6 }) + b.pt(1, ex(-1)) + T(b.X(1) + 20, b.Y(ex(-1)) - 26, 'maximum 0,37', { s: 40, c: ROUGE, a: 'start' }) + T(b.X(3), b.Y(-0.6), 'f(x) = x × exp(−x)', { s: 40, c: BLEU })]); }
  { const b = repere(0, 4.3, 0, 8), g = (t) => ex(0.5 * t), l = [0, 1, 2, 3, 4];
    f.push(['suite-geometrique', b.s + b.c(g, 0, 4.1, GRIS) + l.map((i) => b.pt(i, g(i))).join('') + b.gx([1, 2, 3, 4]) + rang(l.map((i) => b.X(i) - (i ? 34 : -44)), l.map((i) => b.Y(g(i)) - 18), l.map((i) => fr(g(i))), { s: 34, c: ROUGE }) + T(b.X(1.5), b.Y(6.8), '× 1,65 à chaque étape', { s: 40 })]); }
  { const b = repere(0, 25, 0, 2200, { g: 130 }), g = (t) => 1000 * ex(0.03 * t);
    f.push(['capital', b.s + b.c(g, 0, 25) + b.gx([10, 20]) + b.gy([1000, 2000], (y) => `${y / 1000} 000 €`.replace(' 000 €', ' 000')) + [10, 20].map((t) => b.pt(t, g(t))).join('') + rang([b.X(10) - 40, b.X(20) - 60], [b.Y(g(10)) - 28, b.Y(g(20)) - 28], ['1 350 €', '1 822 €'], { s: 38, c: ROUGE }) + T(b.X(12), b.Y(500), 'temps en années', { s: 34 })]); }
  { const b = repere(0, 34, 0, 110, { g: 120 }), kk = Math.LN2 / 8, g = (t) => 100 * ex(-kk * t);
    f.push(['radioactivite', b.s + b.c(g, 0, 33) + b.gx([8, 16, 24]) + b.gy([100]) + [8, 16, 24].map((t) => L(b.X(t), b.Y(0), b.X(t), b.Y(g(t)), { c: GRIS, d: '10 8' }) + b.pt(t, g(t))).join('') + rang([8, 16, 24].map((t) => b.X(t) + 56), [8, 16, 24].map((t) => b.Y(g(t)) - 16), ['50 %', '25 %', '12,5 %'], { s: 38, c: ROUGE }) + T(b.X(22), b.Y(88), 'temps en jours', { s: 34 })]); }
  { const b = repere(0, 42, 0, 100, { g: 110 }), g = (t) => 20 + 70 * ex(-0.1 * t);
    f.push(['refroidissement', b.s + L(b.X(0), b.Y(20), b.X(42), b.Y(20), { c: VERT, d: '14 10' }) + b.c(g, 0, 41) + b.gx([10, 20, 30]) + b.gy([20, 90]) + [10, 20].map((t) => b.pt(t, g(t))).join('') + rang([b.X(10) + 60, b.X(20) + 60], [b.Y(g(10)) - 14, b.Y(g(20)) - 20], [`${fr(g(10), 0)} °C`, `${fr(g(20), 0)} °C`], { s: 38, c: ROUGE }) + T(b.X(31), b.Y(20) + 44, 'air : 20 °C', { s: 36, c: VERT }) + T(b.X(28), b.Y(88), 'temps en minutes', { s: 34 })]); }
  lecons.exponentielle = ['contenu/1re/mathematiques/fonction-exponentielle', f];
}

/** Arbre à deux niveaux : `a` = 2 branches [nom, proba, couleur] ; `b` = 2 × 2 branches ; `fin` = 4 nombres. */
function arbre(a, b, fin, o = {}) {
  const y1 = [155, 425], y2 = [80, 230, 350, 500], x = [50, 270, 540, 700], bas = o.bas ?? 0;
  let s = '';
  a.forEach(([, , c], i) => { s += L(x[0], 290, x[1] - 44, y1[i], { c, e: 5 }); b[i].forEach(([, , d], j) => { s += L(x[1] + 44, y1[i], x[2] - 48, y2[2 * i + j], { c: d, e: 5 }); }); });
  s += rang([x[1], x[1]], y1.map((y) => y + 14), a.map((q) => q[0]), { s: 40, cs: a.map((q) => q[2]) });
  s += rang([130, 130], [195, 400], a.map((q) => q[1]), { s: 34, cs: a.map((q) => q[2]) });
  const l = b.flat();
  s += rang(l.map(() => x[2]), y2.map((y) => y + 14), l.map((q) => q[0]), { s: 40, cs: l.map((q) => q[2]) });
  s += rang(l.map(() => 400), [88, 232, 356, 512], l.map((q) => q[1]), { s: 32, cs: l.map((q) => q[2]) });
  if (fin) s += rang(fin.map(() => x[3]), y2.map((y) => y + 13), fin, { s: 34, cs: o.cf ?? fin.map(() => ENCRE) });
  return `<g transform="translate(0 ${bas})">${s}</g>`;
}
/** Tableau : première ligne et première colonne en couleur. */
function tableau(x, y, l, h, lig, o = {}) {
  const w = l.reduce((p, q) => p + q, 0), cx = l.map((q, i) => x + l.slice(0, i).reduce((p, r) => p + r, 0) + q / 2);
  let s = (o.fonds ?? []).map(([i, j, f]) => R(cx[j] - l[j] / 2, y + i * h, l[j], h, f)).join('') + R(x, y, w, h * lig.length, 'none', { t: ENCRE, e: 4 });
  lig.forEach((_, i) => { if (i) s += L(x, y + i * h, x + w, y + i * h, { e: 3 }); });
  l.forEach((q, i) => { if (i) s += L(cx[i] - q / 2, y, cx[i] - q / 2, y + h * lig.length, { e: 3 }); });
  return s + lig.map((r, i) => rang(cx, y + i * h + h / 2 + 13, r, { s: o.s ?? 38 })).join('');
}

// ---------------------------------------------------------------- Probabilités conditionnelles (première)
{
  const f = [], tb = [['', 'en retard', 'à l’heure', 'total'], ['bus', '16', '64', '80'], ['à pied', '6', '114', '120'], ['total', '22', '178', '200']];
  const tab = (fonds, y = 60) => tableau(50, y, [160, 190, 190, 160], 90, tb, { fonds });
  f.push(['tableau-croise', tab([[3, 3, PALE]], 100)]);
  f.push(['intersection', tab([[1, 1, ORANGE], [3, 3, PALE]]) + T(400, 520, '16 ÷ 200 = 0,08', { s: 52, c: ROUGE })]);
  f.push(['conditionnelle', tab([[1, 1, ORANGE], [1, 2, MENTHE], [1, 3, MENTHE]]) + T(400, 520, '16 ÷ 80 = 0,2', { s: 52, c: VERT })]);
  f.push(['ne-pas-inverser', tab([[1, 1, ORANGE], [1, 3, MENTHE], [3, 1, PECHE]]) + rang([200, 600], 490, ['16 ÷ 80', '16 ÷ 22'], { s: 42, cs: [VERT, ROUGE] }) + rang([200, 600], 550, ['= 0,2', '≈ 0,73'], { s: 46, cs: [VERT, ROUGE] })]);
  const A = [['B', '0,4', BLEU], ['M', '0,6', VERT]], b = [[['R', '0,2', ROUGE], ['H', '0,8', ENCRE]], [['R', '0,05', ROUGE], ['H', '0,95', ENCRE]]];
  const g = (l) => l.map((r) => r.map((q) => [q[0], q[1], '#8a99a8']));
  f.push(['arbre', arbre(A, b)]);
  f.push(['multiplier', arbre([A[0], ['M', '0,6', '#8a99a8']], [[b[0][0], ['H', '0,8', '#8a99a8']], g(b)[1]]) + T(700, 95, '0,08', { s: 44, c: ROUGE }) + T(400, 580, '0,4 × 0,2 = 0,08', { s: 42 })]);
  f.push(['somme-des-branches', arbre(A, b) + T(675, 168, '0,2 + 0,8 = 1', { s: 32, c: BLEU }) + T(675, 440, '0,05 + 0,95 = 1', { s: 30, c: VERT }) + T(100, 580, '0,4 + 0,6 = 1', { s: 36, a: 'start' })]);
  f.push(['partition', R(60, 60, 680, 400, '#fff', { t: ENCRE, e: 5 }) + R(60, 60, 200, 400, MENTHE, { t: ENCRE }) + R(260, 60, 300, 400, PALE, { t: ENCRE }) + R(560, 60, 180, 400, PECHE, { t: ENCRE }) + rang([160, 410, 650], 270, ['A', 'B', 'C'], { s: 64 }) + T(400, 535, 'tout l’univers, sans se chevaucher', { s: 38 })]);
  f.push(['probabilites-totales', arbre(A, [[b[0][0], ['H', '0,8', '#8a99a8']], [b[1][0], ['H', '0,95', '#8a99a8']]], ['0,08', '', '0,03', ''], { cf: [ROUGE, ENCRE, ROUGE, ENCRE] }) + T(400, 580, 'P(R) = 0,08 + 0,03 = 0,11', { s: 42, c: ROUGE })]);
  f.push(['remonter', R(120, 70, 560, 110, PALE, { r: 16 }) + R(120, 70, (560 * 0.08) / 0.11, 110, BLEU, { r: 0 }) + rang([120 + (280 * 0.08) / 0.11, 120 + 560 * (1 - 0.015 / 0.11)], 140, ['0,08', '0,03'], { s: 42, cs: ['#ffffff', ENCRE] }) + rang([120 + (280 * 0.08) / 0.11, 600], 235, ['en bus', 'à pied'], { s: 38, cs: [BLEU, VERT] }) + T(400, 330, 'tous les retards : 0,11', { s: 42 }) + T(400, 460, '0,08 ÷ 0,11 ≈ 0,73', { s: 56, c: BLEU })]);
  f.push(['depistage', [[200, 'malades', '100', VERT], [600, 'non malades', '9 900', ENCRE]].map(([x, t, m, c]) => R(x - 165, 40, 330, 120, c === VERT ? MENTHE : PALE, { r: 14 }) + col(x, 88, 48, [m, t], { s: 38, c })).join('') + F(200, 170, 200, 250, ROUGE) + F(600, 170, 600, 250, ROUGE) + R(90, 262, 220, 90, PECHE, { r: 14 }) + R(490, 262, 220, 90, PECHE, { r: 14 }) + rang([200, 600], 322, ['90 positifs', '495 positifs'], { s: 36, c: ROUGE }) + T(400, 430, '585 tests positifs', { s: 44 }) + T(400, 520, '90 ÷ 585 ≈ 0,15', { s: 56, c: ROUGE })]);
  { let s = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) s += R(60 + j * 85, 60 + i * 85, 79, 79, i === 0 && j === 0 ? ORANGE : i === 0 ? PECHE : j === 0 ? MENTHE : '#f4f6f8', { t: GRIS, e: 2, r: 8 });
    f.push(['independance', s + rang([99.5, 397, 99.5], [112, 112, 280], ['roi♥', 'cœurs : 8', 'rois'], { s: 31, cs: [ENCRE, ROUGE, VERT] }) + T(400, 480, '1/4 × 1/8 = 1/32', { s: 54 }) + T(400, 555, '1 carte sur 32 : ça correspond', { s: 38 })]); }
  f.push(['tester', R(60, 70, 330, 170, PALE, { r: 16 }) + R(410, 70, 330, 170, PECHE, { r: 16 }) + rang([225, 575], 130, ['P(B) × P(R)', 'P(B ∩ R)'], { s: 40, cs: [BLEU, ROUGE] }) + rang([225, 575], 205, ['0,4 × 0,11 = 0,044', '0,08'], { s: 34 }) + T(400, 345, '0,044 ≠ 0,08', { s: 60 }) + T(400, 460, 'pas indépendants', { s: 50, c: ROUGE })]);
  f.push(['incompatibles', [[70, 0], [430, 1]].map(([x, i]) => R(x, 90, 300, 240, '#fff', { t: ENCRE }) + (i ? R(x, 90, 150, 240, PALE) + `<rect x="${x}" y="90" width="300" height="120" fill="${ROUGE}" fill-opacity="0.3"/>` : R(x + 20, 130, 110, 160, PALE, { t: BLEU }) + R(x + 170, 130, 110, 160, PECHE, { t: ROUGE }))).join('') + rang([145, 295, 480, 660], [222, 222, 300, 160], ['A', 'B', 'A', 'B'], { s: 46, cs: [BLEU, ROUGE, BLEU, ROUGE] }) + rang([220, 580], 390, ['incompatibles', 'indépendants'], { s: 40 }) + T(220, 450, 'rien en commun', { s: 34 }) + col(580, 450, 44, ['B occupe la moitié de A', 'et la moitié du tout'], { s: 32 })]);
  const rb = (p, q) => [['Ro', p, ROUGE], ['Bl', q, BLEU]];
  f.push(['avec-remise', arbre(rb('0,6', '0,4'), [rb('0,6', '0,4'), rb('0,6', '0,4')], ['0,36', '0,24', '0,24', '0,16'])]);
  f.push(['double-tableau', tableau(120, 80, [170, 234, 156], 130, [['', 'Ro : 0,6', 'Bl : 0,4'], ['Ro : 0,6', '0,36', '0,24'], ['Bl : 0,4', '0,24', '0,16']], { s: 36, fonds: [[1, 1, PECHE], [2, 2, PALE], [1, 2, ORANGE], [2, 1, ORANGE]] }) + T(400, 550, 'couleurs différentes : 0,48', { s: 42, c: ROUGE })]);
  f.push(['sans-remise', arbre(rb('3/5', '2/5'), [rb('2/4', '2/4'), rb('3/4', '1/4')], ['3/10', '3/10', '3/10', '1/10'])]);
  { // Trois tirs : 1 = réussi.
    let s = ''; const Y = (k, i) => 290 + (i - (2 ** k - 1) / 2) * (560 / 2 ** k) * 0.98, X = [40, 210, 400, 590];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 2 ** k; i++) for (let j = 0; j < 2; j++) s += L(X[k] + (k ? 22 : 0), Y(k, i), X[k + 1] - 22, Y(k + 1, 2 * i + j), { c: j ? ROUGE : VERT, e: 4 });
    const nœuds = [1, 2, 3].map((k) => { const l = Array.from({ length: 2 ** k }, (_, i) => i); return rang(l.map(() => X[k]), l.map((i) => Y(k, i) + 12), l.map((i) => (i % 2 ? 'E' : 'S')), { s: 34, cs: l.map((i) => (i % 2 ? ROUGE : VERT)) }); }).join('');
    const l = [...Array(8).keys()], nb = l.map((i) => 3 - i.toString(2).replace(/0/g, '').length);
    f.push(['trois-epreuves', s + nœuds + rang(l.map(() => 700), l.map((i) => Y(3, i) + 12), nb.map(String), { s: 34 }) + T(700, 28, 'succès', { s: 30 })]);
    f.push(['exactement-deux', s + nœuds + l.filter((i) => nb[i] === 2).map((i) => `<rect x="635" y="${n(Y(3, i) - 26)}" width="140" height="52" rx="10" fill="${ORANGE}"/>`).join('') + rang([705, 705, 705], [1, 2, 4].map((i) => Y(3, i) + 12), ['0,147', '0,147', '0,147'], { s: 34 }) + T(170, 575, '3 × 0,147 = 0,441', { s: 36, a: 'middle', c: ROUGE })]);
  }
  { let g0 = 12345, dedans = 0, s = ''; const alea = () => (g0 = (g0 * 48271) % 2147483647) / 2147483647, c = 440, N = 1000;
    for (let i = 0; i < N; i++) { const x = alea(), y = alea(), d = x * x + y * y <= 1; dedans += d; s += `<circle cx="${n(50 + c * x)}" cy="${n(520 - c * y)}" r="4" fill="${d ? BLEU : ORANGE}"/>`; }
    console.log('Monte-Carlo', dedans);
    f.push(['monte-carlo', R(50, 80, c, c, '#fff', { t: ENCRE }) + s + `<path d="M50 80A${c} ${c} 0 0 1 ${50 + c} 520" fill="none" stroke="${ENCRE}" stroke-width="5"/>` + col(645, 190, 52, ['1 000 points', `${dedans} dans`, 'le quart de', 'disque'], { s: 38 }) + col(645, 440, 56, [`4 × 0,${dedans}`, `≈ ${fr((4 * dedans) / N, 2)}`], { s: 44, c: ROUGE })]); }
  lecons.conditionnelles = ['contenu/1re/mathematiques/probabilites-conditionnelles', f];
}

// ---------------------------------------------------------------- Logarithme (terminale)
{
  const f = [], ex = Math.exp, ln = Math.log;
  const a = repere(-1.5, 2.3, 0, 8), b = repere(-0.6, 8, -2.6, 2.6, { g: 60 });
  f.push(['trouver-l-exposant', a.s + a.c(ex, -1.4, 2.05) + L(a.X(0), a.Y(5), a.X(ln(5)), a.Y(5), { c: ROUGE, d: '12 10', e: 5 }) + F(a.X(ln(5)), a.Y(5), a.X(ln(5)), a.Y(0.1), ROUGE) + a.gy([5]) + a.pt(ln(5), 5) + T(a.X(ln(5)), a.Y(0) + 42, '1,61', { s: 38, c: ROUGE }) + T(a.X(1.1), a.Y(6.6), 'y = eˣ', { s: 42, c: BLEU })]);
  f.push(['logarithme-neperien', b.s + b.c(ln, 0.08, 7.8) + b.gx([1, 5]) + L(b.X(5), b.Y(0), b.X(5), b.Y(ln(5)), { c: ROUGE, d: '12 10', e: 5 }) + b.pt(5, ln(5)) + b.pt(1, 0) + T(b.X(4.6), b.Y(ln(5)) - 50, 'ln 5 ≈ 1,61', { s: 40, c: ROUGE }) + T(b.X(6.4), b.Y(0.75), 'y = ln x', { s: 42, c: BLEU })]);
  f.push(['reciproques', R(60, 230, 180, 120, PALE, { r: 16 }) + R(560, 230, 180, 120, MENTHE, { r: 16 }) + rang([150, 650], 305, ['3', 'e³'], { s: 56 }) + F(250, 260, 550, 260, BLEU) + F(550, 325, 250, 325, ROUGE) + rang([400, 400], [235, 380], ['exp', 'ln'], { s: 48, cs: [BLEU, ROUGE] }) + T(400, 500, 'ln(e³) = 3', { s: 50 })]);
  { const q = carreaux(60, 340, 370, -4, 5, -3, 5), X = (x) => q.p(x, 0)[0], Y = (y) => q.p(0, y)[1];
    f.push(['symetrie', q.s + q.axes + L(...q.p(-3, -3), ...q.p(5, 5), { c: '#6b7a89', d: '12 10', e: 4 }) + T(X(5) + 12, Y(4.5), 'y = x', { s: 34, c: '#4a5866', a: 'start' }) + T(X(0) - 14, Y(Math.E) + 10, '(1 ; e)', { s: 32, c: BLEU, a: 'end' }) + T(X(Math.E), Y(1) + 44, '(e ; 1)', { s: 32, c: ROUGE, a: 'start' }) + courbe(ex, -4, 1.6, X, Y) + courbe(ln, 0.052, 5, X, Y, ROUGE) + q.pt([1, Math.E], BLEU) + q.pt([Math.E, 1], ROUGE) + L(...q.p(1, Math.E), ...q.p(Math.E, 1), { c: VERT, d: '8 8' }) + T(X(1.75), Y(4.3), 'eˣ', { s: 44, c: BLEU, a: 'start' }) + T(X(4.1), Y(1.85), 'ln x', { s: 44, c: ROUGE })]); }
  f.push(['valeurs', b.s + b.c(ln, 0.08, 7.8) + b.gx([1, Math.E], (x) => (x === 1 ? '1' : 'e')) + b.pt(1, 0) + b.pt(Math.E, 1) + b.pt(1 / Math.E, -1) + L(b.X(Math.E), b.Y(0), b.X(Math.E), b.Y(1), { c: GRIS, d: '10 8' }) + rang([b.X(1) + 6, b.X(Math.E) - 6, b.X(1 / Math.E) + 142], [b.Y(0) - 26, b.Y(1) - 24, b.Y(-1) + 14], ['0', '1', 'ln(1/e) = −1'], { s: 38, c: ROUGE })]);
  { const u = 200, x0 = 80, barre = (y, l, c, t) => R(x0, y, l * u, 70, c, { r: 10 }) + T(x0 + (l * u) / 2, y + 48, t, { s: 34 });
    f.push(['produit', barre(110, ln(2), MENTHE, 'ln 2') + R(x0 + ln(2) * u, 110, ln(5) * u, 70, PECHE, { r: 10 }) + T(x0 + ln(2) * u + (ln(5) * u) / 2, 158, 'ln 5 ≈ 1,609', { s: 34 }) + barre(230, ln(10), PALE, 'ln 10 ≈ 2,303') + T(400, 400, 'ln(2 × 5) = ln 2 + ln 5', { s: 50, c: BLEU }) + T(400, 500, '0,693 + 1,609 ≈ 2,303', { s: 42 })]);
    f.push(['quotient', barre(110, ln(6), PALE, 'ln 6 ≈ 1,792') + barre(230, ln(2), MENTHE, 'ln 2') + R(x0 + ln(2) * u, 230, ln(3) * u, 70, PECHE, { r: 10 }) + T(x0 + ln(2) * u + (ln(3) * u) / 2, 278, 'ln 3', { s: 34 }) + T(400, 400, 'ln(6 ÷ 2) = ln 6 − ln 2', { s: 50, c: BLEU }) + T(400, 500, '1,792 − 0,693 ≈ 1,099', { s: 42 })]);
    f.push(['puissance', [0, 1, 2].map((i) => R(x0 + i * ln(3) * 180, 110, ln(3) * 180 - 6, 70, MENTHE, { r: 10 })).join('') + rang([0, 1, 2].map((i) => x0 + (i + 0.5) * ln(3) * 180), 158, ['ln 3', 'ln 3', 'ln 3'], { s: 36 }) + R(x0, 220, 3 * ln(3) * 180 - 6, 70, PALE, { r: 10 }) + T(x0 + 1.5 * ln(3) * 180, 268, 'ln 27', { s: 38 }) + T(400, 400, 'ln(3³) = 3 ln 3', { s: 54, c: BLEU }) + T(400, 500, '3 × 1,099 ≈ 3,296', { s: 42 })]); }
  f.push(['piege-de-la-somme', R(60, 80, 680, 150, MENTHE, { r: 16 }) + R(60, 270, 680, 150, PECHE, { r: 16 }) + col(400, 140, 58, ['ln(2 + 3) = ln 5', '≈ 1,61'], { s: 46, c: VERT }) + col(400, 330, 58, ['ln 2 + ln 3 = ln 6', '≈ 1,79'], { s: 46, c: ROUGE }) + T(400, 520, 'deux résultats différents', { s: 42 })]);
  { const y = 300, X = (x) => 160 + (x + 1) * 100;
    f.push(['equation', T(400, 90, 'ln x + ln(x − 3) = ln 4', { s: 46 }) + F(60, y, 750, y) + L(X(3), y, 735, y, { c: VERT, e: 14 }) + rang([-1, 0, 3, 4].map(X), y + 56, ['−1', '0', '3', '4'], { s: 40 }) + P(X(-1), y, 13, GRIS) + P(X(4), y, 14, ROUGE) + L(X(3), y - 24, X(3), y + 24, { c: VERT, e: 6 }) + T(X(-1), y - 34, 'refusé', { s: 34, c: ENCRE }) + T(X(4), y - 34, 'x = 4', { s: 42, c: ROUGE }) + T(400, 480, 'permis seulement si x > 3', { s: 42, c: VERT })]); }
  { const d = repere(0, 32, 0, 2.6, { g: 110 }), l = [...Array(31).keys()].slice(1);
    f.push(['seuil', d.s + l.map((i) => R(d.X(i) - 7, d.Y(1.03 ** i), 14, d.Y(0) - d.Y(1.03 ** i), i >= 24 ? ORANGE : PALE, { t: i >= 24 ? ROUGE : BLEU, e: 2 })).join('') + L(d.X(0), d.Y(2), d.X(31.5), d.Y(2), { c: ROUGE, d: '12 10' }) + d.gx([10, 24]) + d.gy([1, 2]) + T(d.X(10.5), d.Y(2.2), 'le double à n = 24', { s: 42, c: ROUGE })]); }
  f.push(['derivee', b.s + b.c(ln, 0.08, 7.8) + b.gx([1, 4]) + b.dr(0.3, 2.4, 1, -1, { c: ROUGE, e: 6 }) + b.dr(2.2, 6.4, 0.25, ln(4) - 1, { c: VERT, e: 6 }) + b.pt(1, 0) + b.pt(4, ln(4), VERT) + rang([b.X(2.35), b.X(4.6)], [b.Y(-0.75), b.Y(2.05)], ['pente 1', 'pente 1/4'], { s: 40, cs: [ROUGE, VERT] })]);
  f.push(['tangente-en-1', b.s + b.c(ln, 0.08, 7.8) + b.gx([1]) + b.dr(-0.5, 3.5, 1, -1, { c: ROUGE, e: 6 }) + b.pt(1, 0) + T(b.X(3.8), b.Y(2.35), 'y = x − 1', { s: 40, c: ROUGE, a: 'start' }) + T(b.X(6.2), b.Y(1.15), 'y = ln x', { s: 42, c: BLEU })]);
  f.push(['limites', R(60, 50, 680, 400, PALE, { r: 20 }) + rang([230, 560], 115, ['x', 'ln x'], { s: 42, cs: [VERT, BLEU] }) + L(100, 140, 700, 140) + lignes(200, 58, ['0,000 001', '0,001', '1', '1 000', '1 000 000'], { x: 230 }) + lignes(200, 58, [1e-6, 1e-3, 1, 1e3, 1e6].map((x) => fr(ln(x), 1)), { x: 560 }) + T(400, 530, 'vers −∞ en 0, vers +∞ très lentement', { s: 36, c: ROUGE })]);
  { const d = repere(0, 21, 0, 7, { g: 60 });
    f.push(['croissances-comparees', d.s + d.c((x) => ln(x), 1, 20.5) + d.c((x) => x, 0, 6.8, ROUGE) + d.c((x) => Math.sqrt(x), 0, 20.5, VERT) + d.gx([10, 20]) + T(d.X(7.4), d.Y(6.2), 'x', { s: 46, c: ROUGE }) + T(d.X(16), d.Y(4.6), '√x', { s: 46, c: VERT }) + T(d.X(17), d.Y(2.1), 'ln x', { s: 46, c: BLEU })]); }
  { const d = repere(-0.12, 1.3, -0.5, 0.5);
    f.push(['x-ln-x', d.s + d.c((x) => x * ln(x), 0.0001, 1.28) + d.gx([1]) + d.dr(0.2, 0.54, 0, -1 / Math.E, { c: ROUGE, e: 6 }) + d.pt(1 / Math.E, -1 / Math.E) + `<circle cx="${n(d.X(0))}" cy="${n(d.Y(0))}" r="11" fill="#fff" stroke="${BLEU}" stroke-width="5"/>` + T(d.X(1 / Math.E), d.Y(-1 / Math.E) + 56, 'minimum en 1/e', { s: 38, c: ROUGE }) + T(d.X(0.75), d.Y(0.25), 'y = x ln x', { s: 44, c: BLEU })]); }
  { const d = repere(0, 5, 0, 4);
    f.push(['etude', d.s + d.c((x) => x - ln(x), 0.02, 4.9) + d.gx([1, 3]) + d.gy([1]) + d.dr(0.4, 1.6, 0, 1, { c: ROUGE, e: 6 }) + d.pt(1, 1) + T(d.X(1.2), d.Y(0.5), 'minimum 1', { s: 40, c: ROUGE, a: 'start' }) + T(d.X(2.4), d.Y(3), 'y = x − ln x', { s: 44, c: BLEU })]); }
  f.push(['derivee-de-ln-u', boite(110, 'u = x² + 1', { s: 46, c: BLEU }) + boite(230, 'u ′ = 2x', { s: 46, c: ROUGE, f: PECHE }) + F(400, 280, 400, 350) + rang([400, 400], [420, 500], ['2x', 'x² + 1'], { s: 54, cs: [ROUGE, BLEU] }) + L(300, 442, 500, 442, { e: 5 }) + T(400, 570, '(ln u)′ = u′ ÷ u', { s: 42 })]);
  { const d = repere(0, 42, 0, 100, { g: 110 }), g = (t) => 20 + 70 * ex(-0.1 * t), t = 10 * ln(3.5);
    f.push(['attendre-le-cafe', d.s + d.c(g, 0, 41) + d.gy([20, 40, 90]) + d.gx([30]) + L(d.X(0), d.Y(40), d.X(t), d.Y(40), { c: ROUGE, d: '12 10', e: 5 }) + F(d.X(t), d.Y(40), d.X(t), d.Y(1), ROUGE) + d.pt(t, 40) + T(d.X(t), d.Y(0) + 42, '12,5', { s: 38, c: ROUGE }) + T(d.X(25), d.Y(75), '40 °C après 12,5 min', { s: 38 })]); }
  f.push(['demi-vie', (() => { const d = repere(0, 34, 0, 110, { g: 120 }), k = ln(2) / 8; return d.s + d.c((t) => 100 * ex(-k * t), 0, 33) + d.gx([8, 16]) + d.gy([50, 100]) + L(d.X(0), d.Y(50), d.X(8), d.Y(50), { c: ROUGE, d: '12 10' }) + L(d.X(8), d.Y(50), d.X(8), d.Y(0), { c: ROUGE, d: '12 10' }) + d.pt(8, 50) + T(d.X(20), d.Y(92), '100 e⁻ᵏᵗ, t en jours', { s: 38, c: BLEU }) + T(d.X(21), d.Y(72), 'demi-vie = ln 2 ÷ k', { s: 40, c: ROUGE }); })()]);
  { const Y = (d) => 520 - d * 3.6, l = [[0, 'à peine audible'], [60, 'conversation'], [120, 'douleur']];
    f.push(['decibels', F(230, 540, 230, 50) + l.map(([d]) => L(214, Y(d), 246, Y(d), { e: 5 }) + P(230, Y(d), 11)).join('') + `<text font-size="38" fill="${ROUGE}" text-anchor="end">${l.map(([d]) => `<tspan x="195" y="${Y(d) + 13}">${d} dB</tspan>`).join('')}</text>` + `<text font-size="36" fill="${ENCRE}">${l.map(([d, t]) => `<tspan x="270" y="${Y(d) + 13}">${t}</tspan>`).join('')}</text>` + `<path d="M560 ${Y(60)}C640 ${Y(60)} 640 ${Y(120)} 560 ${Y(120)}" fill="none" stroke="${BLEU}" stroke-width="5"/>` + col(708, Y(90) - 10, 44, ['intensité', '× 1 million'], { s: 30, c: BLEU })]); }
  lecons.logarithme = ['contenu/tle/mathematiques/fonction-logarithme', f];
}

// ---------------------------------------------------------------- Loi binomiale (terminale)
{
  const f = [], C = (m, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (m - i)) / (i + 1); return Math.round(r); }, B = (m, k, p) => C(m, k) * p ** k * (1 - p) ** (m - k);
  /** Diagramme en barres d’une loi binomiale. */
  const barres = (m, p, k0, k1, o = {}) => {
    const { g = 70, d = 760, b = 510, h = 60, max = Math.max(...Array.from({ length: k1 - k0 + 1 }, (_, i) => B(m, k0 + i, p))) } = o, w = (d - g) / (k1 - k0 + 1), X = (k) => g + (k - k0 + 0.5) * w, Y = (y) => b - (y / max) * (b - h);
    let s = ''; for (let k = k0; k <= k1; k++) s += R(X(k) - w * 0.38, Y(B(m, k, p)), w * 0.76, b - Y(B(m, k, p)), o.f?.(k) ?? PALE, { t: o.t?.(k) ?? BLEU, e: w > 20 ? 3 : 1.5 });
    return { s: s + L(g - 10, b, d + 5, b), X, Y, gx: (l) => rang(l.map(X), b + 42, l, { s: 32 }) };
  };
  f.push(['epreuve', P(110, 290, 20, ENCRE) + L(130, 280, 390, 150, { c: VERT, e: 7 }) + L(130, 300, 390, 430, { c: ROUGE, e: 7 }) + R(400, 95, 330, 110, MENTHE, { r: 16 }) + R(400, 375, 330, 110, PECHE, { r: 16 }) + rang([565, 565], [166, 446], ['succès', 'échec'], { s: 50, cs: [VERT, ROUGE] }) + rang([225, 225], [180, 430], ['0,25', '0,75'], { s: 42, cs: [VERT, ROUGE] })]);
  f.push(['loi-de-bernoulli', tableau(80, 90, [240, 200, 200], 110, [['x', '0', '1'], ['P(X = x)', '1 − p', 'p']], { s: 42, fonds: [[1, 1, PECHE], [1, 2, MENTHE]] }) + T(400, 420, 'E(X) = p', { s: 54, c: BLEU }) + T(400, 510, 'V(X) = p(1 − p)', { s: 54, c: BLEU })]);
  { const l = [1, 0, 0, 1, 0, 0, 0, 1, 0, 0];
    f.push(['schema-de-bernoulli', l.map((v, i) => R(40 + i * 73, 170, 64, 90, v ? MENTHE : PECHE, { t: v ? VERT : ROUGE, r: 10 })).join('') + rang(l.map((_, i) => 72 + i * 73), 230, l.map((v) => (v ? 'S' : 'E')), { s: 44, cs: l.map((v) => (v ? VERT : ROUGE)) }) + rang(l.map((_, i) => 72 + i * 73), 310, l.map((_, i) => i + 1), { s: 30 }) + T(400, 120, '10 questions au hasard', { s: 42 }) + T(400, 440, 'X = 3 succès', { s: 56, c: VERT })]); }
  f.push(['un-chemin', [0, 1, 2, 3].map((i) => R(90 + i * 165, 110, 130, 110, i % 2 ? PECHE : MENTHE, { r: 14 })).join('') + rang([0, 1, 2, 3].map((i) => 155 + i * 165), 182, ['S', 'E', 'S', 'E'], { s: 56, cs: [VERT, ROUGE, VERT, ROUGE] }) + rang([0, 1, 2, 3].map((i) => 155 + i * 165), 280, ['p', '1 − p', 'p', '1 − p'], { s: 42, cs: [VERT, ROUGE, VERT, ROUGE] }) + T(400, 420, 'p × (1 − p) × p × (1 − p)', { s: 48 }) + T(400, 510, '= p²(1 − p)²', { s: 54, c: BLEU })]);
  f.push(['conditions', [['deux issues', 1], ['même probabilité à chaque fois', 1], ['épreuves indépendantes', 1], ['tirage sans remise', 0]].map(([t, ok], i) => R(60, 60 + i * 125, 680, 95, ok ? MENTHE : PECHE, { r: 14 }) + (ok ? `<path d="M95 ${108 + i * 125}l16 18l28 -38" fill="none" stroke="${VERT}" stroke-width="8"/>` : L(98, 91 + i * 125, 132, 125 + i * 125, { c: ROUGE, e: 8 }) + L(132, 91 + i * 125, 98, 125 + i * 125, { c: ROUGE, e: 8 }))).join('') + `<text font-size="35" fill="${ENCRE}">${['deux issues', 'même probabilité à chaque fois', 'épreuves indépendantes', 'tirage sans remise'].map((t, i) => `<tspan x="175" y="${121 + i * 125}">${t}</tspan>`).join('')}</text>`]);
  { const l = ['SSEE', 'SESE', 'SEES', 'ESSE', 'ESES', 'EESS'];
    f.push(['compter-les-chemins', l.map((m, i) => { const x = 80 + (i % 2) * 340, y = 60 + Math.floor(i / 2) * 120; return [...m].map((c, j) => R(x + j * 74, y, 66, 84, c === 'S' ? MENTHE : PECHE, { r: 10 })).join(''); }).join('') + l.map((m, i) => rang([0, 1, 2, 3].map((j) => 80 + (i % 2) * 340 + 33 + j * 74), 60 + Math.floor(i / 2) * 120 + 57, [...m], { s: 42, cs: [...m].map((c) => (c === 'S' ? VERT : ROUGE)) })).join('') + T(400, 510, '6 façons d’avoir 2 succès', { s: 46, c: BLEU })]); }
  f.push(['triangle-de-pascal', [0, 1, 2, 3, 4, 5].map((m) => { const l = Array.from({ length: m + 1 }, (_, k) => k), X = (k) => 440 + (k - m / 2) * 110; return (m === 4 ? P(X(2), 80 + m * 82 - 13, 36, ORANGE) : m === 3 ? P(X(1), 80 + m * 82 - 13, 34, MENTHE) + P(X(2), 80 + m * 82 - 13, 34, MENTHE) : '') + rang(l.map(X), 80 + m * 82, l.map((k) => C(m, k)), { s: 42 }); }).join('') + rang([0, 1, 2, 3, 4, 5].map(() => 70), [0, 1, 2, 3, 4, 5].map((m) => 80 + m * 82), [0, 1, 2, 3, 4, 5].map((m) => `n = ${m}`), { s: 32, c: '#4a5866' }) + T(440, 575, '3 + 3 = 6', { s: 42, c: VERT })]);
  f.push(['formule', rang([170, 410, 660], 170, ['120', '0,25³', '0,75⁷'], { s: 62, cs: [BLEU, VERT, ROUGE] }) + rang([270, 535], 168, ['×', '×'], { s: 50 }) + rang([170, 410, 660], 260, ['chemins', '3 succès', '7 échecs'], { s: 38, cs: [BLEU, VERT, ROUGE] }) + F(400, 300, 400, 390) + T(400, 480, 'P(X = 3) ≈ 0,250', { s: 58 })]);
  { const b = barres(10, 0.25, 0, 8);
    f.push(['diagramme', b.s + b.gx([0, 1, 2, 3, 4, 5, 6, 7, 8]) + rang([1, 2, 3, 4].map(b.X), [1, 2, 3, 4].map((k) => b.Y(B(10, k, 0.25)) - 14), [1, 2, 3, 4].map((k) => fr(B(10, k, 0.25))), { s: 32, c: ROUGE }) + T(620, 180, 'n = 10', { s: 40 }) + T(620, 235, 'p = 0,25', { s: 40 })]);
    const q = barres(10, 0.25, 0, 8, { f: (k) => (k <= 4 ? PALE : ORANGE), t: (k) => (k <= 4 ? BLEU : ROUGE) });
    f.push(['au-moins', q.s + q.gx([0, 1, 2, 3, 4, 5, 6, 7, 8]) + T(600, 210, 'P(X ≤ 4)', { s: 40, c: BLEU }) + T(600, 262, '≈ 0,922', { s: 40, c: BLEU }) + T(620, 380, 'P(X ≥ 5) ≈ 0,078', { s: 36, c: ROUGE })]); }
  f.push(['au-moins-un', R(60, 80, 680, 110, PALE, { r: 14 }) + R(60, 80, 680 * 0.75 ** 10, 110, ROUGE) + T(420, 150, 'au moins un succès', { s: 42, c: BLEU }) + T(60, 250, 'aucun succès : 0,75¹⁰ ≈ 0,056', { s: 40, c: ROUGE, a: 'start' }) + T(400, 390, '1 − 0,056', { s: 56 }) + T(400, 480, '≈ 0,944', { s: 60, c: BLEU })]);
  { const b = barres(10, 0.25, 0, 8, { h: 110 });
    f.push(['esperance', b.s + b.gx([0, 1, 2, 3, 4, 5, 6, 7, 8]) + L(b.X(2.5), 80, b.X(2.5), 510, { c: ROUGE, e: 6, d: '14 8' }) + T(b.X(2.5) + 24, 80, 'moyenne : 10 × 0,25 = 2,5', { s: 34, c: ROUGE, a: 'start' })]);
    const m = 100, q = barres(m, 0.5, 32, 68, { h: 120 });
    f.push(['ecart-type', q.s + q.gx([40, 45, 50, 55, 60]) + L(q.X(50), 90, q.X(50), 510, { c: ROUGE, e: 5, d: '14 8' }) + F(q.X(50), 80, q.X(55), 80, ROUGE) + F(q.X(50), 80, q.X(45), 80, ROUGE) + T(q.X(57), 92, 'σ = 5', { s: 42, c: ROUGE, a: 'start' })]);
    const s1 = barres(20, 0.2, 0, 20, { g: 60, d: 385, b: 460, h: 130 }), s2 = barres(20, 0.7, 0, 20, { g: 435, d: 760, b: 460, h: 130 });
    f.push(['changer-p', s1.s + s2.s + s1.gx([0, 4, 20]) + s2.gx([0, 14, 20]) + rang([222, 597], 80, ['p = 0,2', 'p = 0,7'], { s: 44, cs: [BLEU, VERT] }) + T(400, 565, 'n = 20 dans les deux cas', { s: 36 })]);
    const i = barres(m, 0.5, 32, 68, { h: 130, f: (k) => (k >= 40 && k <= 60 ? MENTHE : ORANGE), t: (k) => (k >= 40 && k <= 60 ? VERT : ROUGE) });
    f.push(['intervalle', i.s + i.gx([40, 50, 60]) + T(400, 80, 'de 40 à 60 : 96,5 %', { s: 46, c: VERT })]);
    const l = [103, 104, 105, 106, 107, 108], r = l.map((x) => 1 - Array.from({ length: 101 }, (_, k) => B(x, k, 0.9)).reduce((u, v) => u + v, 0)), Y = (y) => 490 - y * 2600;
    f.push(['surreservation', l.map((x, j) => R(80 + j * 112, Y(r[j]), 84, 490 - Y(r[j]), r[j] <= 0.05 ? MENTHE : ORANGE, { t: r[j] <= 0.05 ? VERT : ROUGE })).join('') + L(60, 490, 760, 490) + L(60, Y(0.05), 760, Y(0.05), { c: ROUGE, d: '14 10' }) + rang(l.map((_, j) => 122 + j * 112), 534, l, { s: 34 }) + rang(l.map((_, j) => 122 + j * 112), l.map((_, j) => Y(r[j]) + (j === 3 ? 44 : -14)), r.map((x) => `${fr(100 * x, 1)} %`), { s: 30 }) + T(70, Y(0.05) - 14, 'limite 5 %', { s: 34, c: ROUGE, a: 'start' }) + T(400, 584, 'billets vendus pour 100 places', { s: 32 })]);
  }
  { const d = repere(0, 42, 0, 1.05, { g: 110 }), g = (x) => 1 - 0.9 ** x;
    f.push(['seuil', d.s + Array.from({ length: 41 }, (_, i) => i).map((i) => P(d.X(i), d.Y(g(i)), 6, i >= 29 ? ROUGE : BLEU)).join('') + L(d.X(0), d.Y(0.95), d.X(42), d.Y(0.95), { c: ROUGE, d: '12 10' }) + L(d.X(29), d.Y(0), d.X(29), d.Y(0.95), { c: GRIS, d: '10 8' }) + d.gx([10, 29]) + d.gy([0.95]) + T(d.X(20), d.Y(0.5), '29 essais', { s: 46, c: ROUGE })]); }
  { let g0 = 2026; const alea = () => (g0 = (g0 * 48271) % 2147483647) / 2147483647, N = 1000, c = Array(9).fill(0);
    for (let i = 0; i < N; i++) { let k = 0; for (let j = 0; j < 8; j++) k += alea() < 0.5; c[k]++; }
    console.log('Galton', c.join(' '));
    const Y = (y) => 540 - y * 1050; let s = '';
    for (let i = 0; i < 8; i++) for (let j = 0; j <= i; j++) s += P(400 + (j - i / 2) * 75, 30 + i * 24, 6, ENCRE);
    f.push(['galton', s + c.map((v, k) => R(67 + k * 75, Y(v / N), 66, 540 - Y(v / N), PALE, { t: BLEU })).join('') + c.map((_, k) => P(100 + k * 75, Y(B(8, k, 0.5)), 10)).join('') + L(50, 540, 750, 540) + rang(c.map((_, k) => 100 + k * 75), 582, c.map((_, k) => k), { s: 32 }) + col(150, 60, 40, ['barres :', '1 000 billes'], { s: 32, c: BLEU }) + col(660, 60, 40, ['points :', 'théorie'], { s: 32, c: ROUGE })]); }
  lecons.binomiale = ['contenu/tle/mathematiques/loi-binomiale', f];
}

const choix = process.argv.slice(2);
for (const [nom, [dossier, fig]] of Object.entries(lecons)) if (!choix.length || choix.includes(nom)) ecrire(`${dossier}/schemas`, fig);
