import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, peche, halo, croix } from './outils.mjs';
import { image } from '../../src/lib/simulateurs/lecons/valeurs-propres.ts';

// Couleurs : forme (1 ; 1) et sa valeur propre 1 en bleu, forme (1 ; −1) et sa valeur propre 3 en rouge ;
// une flèche quelconque v en violet, son image en encre ; pièce 1 en vert, pièce 2 en violet.
const F = {};
const G = { a: 'end' }, S = { a: 'start' };
const m = (v) => String(v).replace('-', '−');
const aire = (pts, f, b = 'none') => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="4" stroke-linejoin="round"/>`;
const titre = (t, s = 42) => T(400, 62, t, { s });

/** Ressort entre deux abscisses. */
const ressort = (x1, x2, y, c = gris) => {
  const n = 8, a = x1 + 14, l = x2 - x1 - 28;
  return Ch([[x1, y], [a, y], ...Array.from({ length: n }, (_, i) => [a + ((i + 0.5) * l) / n, y + (i % 2 ? 18 : -18)]), [x2 - 14, y], [x2, y]], c, 5);
};
const REPOS = [282, 518], CM = 62;
/** Deux masses entre deux murs ; `x` : déplacements en cm. */
const chaine = (y, x, c = gris) => {
  const [a, b] = REPOS.map((p, i) => p + x[i] * CM), k = 40;
  return Bx(30, y - 60, 24, 120, gris, 'none', 4) + Bx(746, y - 60, 24, 120, gris, 'none', 4) + ressort(54, a - k, y) + ressort(a + k, b - k, y) + ressort(b + k, 746, y) +
    [a, b].map((p, i) => Bx(p - k, y - k, 2 * k, 2 * k, '#fff', c, 8) + T(p, y + 15, i + 1, { c, s: 42 })).join('');
};
const fixe = (y1, y2) => REPOS.map((p) => Lg(p, y1, p, y2, gris, 4, '4 13')).join('');

F['01-deux-masses'] = titre('how far is each mass from rest?') + fixe(120, 420) + chaine(170, [0, 0], encre) + chaine(400, [1, 0.5], encre) +
  Fl(REPOS[0], 325, REPOS[0] + CM, 325, bleu) + Fl(REPOS[1], 325, REPOS[1] + CM / 2 + 4, 325, bleu) +
  T(400, 270, 'at rest', { c: gris, s: 38 }) + T(REPOS[0] + CM + 14, 338, 'x₁', { ...S, c: bleu, s: 46 }) + T(REPOS[1] + CM / 2 + 18, 338, 'x₂', { ...S, c: bleu, s: 46 }) + T(400, 530, 'three springs: 1 N per cm each', { s: 40 });
F['02-raideur'] = titre('pull mass 1 by 1 cm, hold mass 2') + fixe(150, 250) + chaine(250, [1, 0], encre) +
  Fl(REPOS[0] + CM, 345, REPOS[0] + CM - 150, 345, rouge, 9) + Fl(REPOS[1], 345, REPOS[1] + 75, 345, rouge, 9) +
  T(REPOS[0] - 14, 405, '−2 N', { c: rouge, s: 46 }) + T(REPOS[1] + 38, 405, '+1 N', { c: rouge, s: 46 }) + T(400, 515, 'K · (1, 0) = (2, −1)', { s: 50 }) + T(400, 565, 'force = −K · x', { c: rouge, s: 40 });

const plan = (x0, x1, y0, y1, z) => {
  const R = repere(x0, x1, y0, y1, z);
  let g = '';
  for (let i = Math.ceil(x0); i <= x1; i++) g += Lg(...R.p(i, y0), ...R.p(i, y1), clair, 3);
  for (let i = Math.ceil(y0); i <= y1; i++) g += Lg(...R.p(x0, i), ...R.p(x1, i), clair, 3);
  return { ...R, g: g + Lg(...R.p(x0, 0), ...R.p(x1, 0), gris, 4) + Lg(...R.p(0, y0), ...R.p(0, y1), gris, 4) };
};
{
  const R = plan(-2.5, 4, -2, 2.8, { x: 60, y: 90, l: 650, h: 480 }), o = R.p(0, 0);
  F['03-tourne'] = titre('most arrows turn') + R.g + Fl(...o, ...R.p(2, -1), encre, 8) + Fl(...o, ...R.p(-1, 2), encre, 8) + Fl(...o, ...R.p(1, 0), violet, 10) + Fl(...o, ...R.p(0, 1), violet, 10) +
    halo(T(R.X(1) + 12, R.Y(0) - 16, 'v = (1, 0)', { ...S, c: violet, s: 38 }) + T(R.X(2) + 12, R.Y(-1) + 14, 'K · v = (2, −1)', { ...S, s: 38 }) + T(R.X(0) + 16, R.Y(1) - 8, 'w = (0, 1)', { ...S, c: violet, s: 38 }) + T(R.X(-1) + 14, R.Y(2) - 8, 'K · w = (−1, 2)', { ...S, s: 38 }));
}
{
  const R = plan(-1.5, 5, -3.4, 1.4, { x: 60, y: 90, l: 650, h: 480 }), o = R.p(0, 0);
  F['04-vecteur-propre'] = titre('two arrows stay on their line') + R.g + Lg(...R.p(-1.4, -1.4), ...R.p(1.4, 1.4), bleu, 3, '10 12') + Lg(...R.p(-1.4, 1.4), ...R.p(3.4, -3.4), rouge, 3, '10 12') +
    Fl(...o, ...R.p(3, -3), rouge, 6) + Fl(...o, ...R.p(1, -1), rouge, 13) + Fl(...o, ...R.p(1, 1), bleu, 13) +
    halo(T(R.X(1) + 22, R.Y(1) + 34, 'K · (1, 1) = (1, 1)', { ...S, c: bleu, s: 38 }) + T(R.X(1) + 26, R.Y(-1) - 6, '(1, −1)', { ...S, c: rouge, s: 38 }) + T(R.X(3) - 90, R.Y(-3) + 14, 'K · (1, −1) = (3, −3)', { ...G, c: rouge, s: 36 }));
}
F['05-valeur-propre'] = titre('what λ does to its arrow') + [[2, 'longer'], [0.5, 'shorter'], [0, 'crushed'], [-1, 'flipped']].map(([l, t], i) => {
  const y = 160 + i * 110, o = 420;
  return T(60, y + 14, `λ = ${m(l)}`, { ...S, s: 44 }) + Lg(290, y, 560, y, clair, 4) + Fl(o, y - 17, o + 65, y - 17, violet, 7) + (l ? Fl(o, y + 17, o + 65 * l, y + 17, encre, 9) : Pt(o, y + 17, encre, 12)) + T(590, y + 14, t, { ...S, s: 42 });
}).join('') + T(400, 574, 'above: v; below: A · v', { c: gris, s: 38 });
{
  const ligne = (y, x, c, t) => fixe(y - 90, y + 50) + chaine(y, x, c) + REPOS.map((p, i) => Fl(p, y - 68, p + x[i] * CM, y - 68, c, 8)).join('') + T(400, y + 100, t, { c, s: 40 });
  F['06-mode'] = titre('each shape has its own rhythm') + ligne(215, [0.8, 0.8], bleu, 'together: 10 rad/s') + ligne(460, [0.8, -0.8], rouge, 'opposite: 17.3 rad/s');
}
{
  const R = repere(-0.5, 4.5, -1.6, 4, { x: 90, y: 100, l: 640, h: 440 });
  F['07-polynome'] = titre('where is det(K − λI) zero?') + Lg(...R.p(-0.5, 0), ...R.p(4.5, 0), gris, 4) + Lg(...R.p(0, -1.6), ...R.p(0, 4), gris, 4) + Ch(suite(-0.23, 4.23, 80, (l) => R.p(l, l * l - 4 * l + 3)), encre, 7) +
    Pt(...R.p(1, 0), bleu, 15) + Pt(...R.p(3, 0), rouge, 15) + T(R.X(1) - 14, R.Y(0) + 50, 'λ = 1', { ...G, c: bleu, s: 44 }) + T(R.X(3) + 14, R.Y(0) + 50, 'λ = 3', { ...S, c: rouge, s: 44 }) +
    T(R.X(4.45), R.Y(0) - 18, 'λ', { s: 40, c: gris }) + T(R.X(2), R.Y(2.9), 'λ² − 4λ + 3', { s: 46 });
}
{
  const R = plan(-2.6, 2.6, -2.2, 2.2, { x: 30, y: 110, l: 520, h: 440 });
  F['08-trouver'] = titre('one line for each λ') + R.g + Lg(...R.p(-2.2, -2.2), ...R.p(2.2, 2.2), bleu, 7) + Lg(...R.p(-2.2, 2.2), ...R.p(2.2, -2.2), rouge, 7) + Pt(...R.p(1, 1), bleu, 14) + Pt(...R.p(1, -1), rouge, 14) +
    halo(T(R.X(1) + 24, R.Y(1) + 16, '(1, 1)', { ...S, c: bleu, s: 40 }) + T(R.X(1) + 24, R.Y(-1) + 12, '(1, −1)', { ...S, c: rouge, s: 40 })) +
    T(570, 180, 'λ = 1', { ...S, c: bleu, s: 44 }) + T(570, 232, 'x₁ = x₂', { ...S, c: bleu, s: 44 }) + T(570, 440, 'λ = 3', { ...S, c: rouge, s: 44 }) + T(570, 492, 'x₁ = −x₂', { ...S, c: rouge, s: 44 });
}
{
  const col = (x, c, f, a, b) => Bx(x, 230, 190, 190, f, c) + `<text x="${x + 95}" y="305" font-size="46" font-weight="700" fill="${c}" text-anchor="middle"><tspan x="${x + 95}">${a}</tspan><tspan x="${x + 95}" dy="74">${b}</tspan></text>`;
  F['09-eig'] = titre('read V by columns') + T(285, 160, 'val', { ...G, s: 46 }) + T(405, 160, '3', { c: rouge, s: 54 }) + T(625, 160, '1', { c: bleu, s: 54 }) + Fl(405, 178, 405, 222, rouge, 6) + Fl(625, 178, 625, 222, bleu, 6) +
    T(270, 340, 'V', { ...G, s: 54 }) + col(310, rouge, peche, '0.707', '−0.707') + col(530, bleu, ciel, '0.707', '0.707') + T(405, 480, '(1, −1)', { c: rouge, s: 42 }) + T(625, 480, '(1, 1)', { c: bleu, s: 42 }) + T(515, 545, 'same direction, length 1', { s: 38, c: gris });
}
F['10-diagonaliser'] = titre('go around by the shapes') + boite(40, 130, 230, 100, '(1, 0)', encre, '#f1f5fb', 46) + boite(530, 130, 230, 100, '(2, −1)', encre, '#f1f5fb', 46) + boite(40, 420, 230, 100, '(0.5, 0.5)', violet, '#eadcf5', 44) + boite(530, 420, 230, 100, '(0.5, 1.5)', violet, '#eadcf5', 44) +
  Fl(284, 180, 516, 180, gris) + T(400, 160, 'K', { c: gris, s: 48 }) + Fl(155, 244, 155, 406, violet) + T(180, 340, 'P⁻¹', { ...S, c: violet, s: 48 }) + Fl(284, 470, 516, 470, violet) + T(400, 445, 'D: × 1, × 3', { c: violet, s: 38 }) + Fl(645, 406, 645, 244, violet) + T(620, 340, 'P', { ...G, c: violet, s: 48 }) +
  T(400, 575, 'doses of each shape', { c: violet, s: 38 });
{
  const ligne = (y, x, c, t, s) => fixe(y - 60, y + 60) + REPOS.map((p, i) => Bx(p - 34, y - 6, 68, 68, '#fff', c, 8) + (t ? '' : T(p, y + 42, i + 1, { c, s: 40 })) + (x[i] ? Fl(p, y - 34, p + x[i] * 130, y - 34, c, 9) : Pt(p, y - 34, c, 9))).join('') + (t && T(766, y + 32, t, { ...G, c, s: 40 }) + T(60, y + 32, s, { ...S, c, s: 60 }));
  F['11-melange'] = titre('one start, two shapes') + ligne(160, [1, 0], encre, '', '') + ligne(320, [0.5, 0.5], bleu, '½ (1, 1)', '=') + ligne(480, [0.5, -0.5], rouge, '½ (1, −1)', '+') + T(766, 192, '(1, 0)', { ...G, s: 40 });
}
{
  const R = plan(-1.6, 3.2, -0.5, 2.6, { x: 40, y: 110, l: 720, h: 465 }), o = R.p(0, 0);
  F['12-impossible'] = titre('[1 1 ; 0 1] keeps only one direction', 40) + R.g + [[-1, 1], [0, 1], [1, 1]].map(([x, y]) => Lg(...R.p(x, y + 0.04), ...R.p(x + 1, y + 0.04), clair, 3) + Fl(...o, ...R.p(x + 1, y), encre, 6) + Fl(...o, ...R.p(x, y), violet, 6)).join('') +
    [-1, 0, 1].map((x) => { const a = [R.X(x + 0.15), R.Y(1.14)], b = [R.X(x + 0.93), R.Y(1.14)], h = R.Y(1.75); return `<path d="M${a.map(r)}Q${r((a[0] + b[0]) / 2)} ${r(h)} ${b.map(r)}" fill="none" stroke="${gris}" stroke-width="6"/><path transform="translate(${r(b[0] + 3)} ${r(b[1] + 4)}) rotate(58)" d="M0 0L-26 -14V14Z" fill="${gris}"/>`; }).join('') +
    Fl(...o, ...R.p(1, 0), bleu, 13) + T(R.X(0.8), R.Y(2.05), 'these turn', { c: gris, s: 42 }) + halo(T(R.X(1) + 20, R.Y(0) - 14, '(1, 0) stays', { ...S, c: bleu, s: 42 }));
}
{
  const c = (x, y, t, col, f) => Bx(x, y, 110, 100, f, col) + T(x + 55, y + 66, t, { c: col, s: 50 });
  // Deux essais : chacun mène à son −1 (ligne : masse qui reçoit la force, colonne : masse déplacée).
  const essai = (x, i, j) => Bx(x, 430, 345, 135, '#fff', violet, 14) + T(x + 172, 485, `move ${i} by 1 cm`, { s: 40 }) + T(x + 172, 540, `1 N on ${j}`, { c: violet, s: 40 });
  F['13-symetrique'] = titre('same effect, both ways') + c(275, 110, '2', gris, '#fff') + c(415, 110, '−1', violet, '#eadcf5') + c(275, 230, '−1', violet, '#eadcf5') + c(415, 230, '2', gris, '#fff') + T(220, 240, 'K', { s: 56 }) +
    Fl(330, 424, 330, 336, violet, 6) + Ch([[640, 427], [640, 160], [560, 160]], violet, 6) + Fl(600, 160, 531, 160, violet, 6) + essai(40, 1, 2) + essai(415, 2, 1);
}
{
  const cote = (cx, A, dirs, t, txt, coul) => {
    const k = 135, p = (a, l) => [cx + l * Math.cos(a), 300 - l * Math.sin(a)];
    return dirs.map((a, i) => Lg(...p(a, k + 30), ...p(a + Math.PI, k + 30), [bleu, rouge][i], 4, '10 12') + Fl(cx, 300, ...p(a, k), [bleu, rouge][i], 10)).join('') + T(cx, 160 - 20, A, { s: 42 }) + T(cx, 510, t, { c: coul, s: 44 }) + T(cx, 560, txt, { c: gris, s: 36 });
  };
  const q = Math.PI / 4;
  F['14-angle-droit'] = titre('symmetric means a right angle') + Lg(400, 110, 400, 570, clair, 4) + cote(200, '[2 −1 ; −1 2]', [q, 3 * q - Math.PI], '90°', 'symmetric', vert) + Ch([[200 + 24, 300 - 24], [200 + 48, 300], [200 + 24, 300 + 24]], encre, 5) +
    cote(600, '[3 1 ; 0 2]', [0, 3 * q], '135°', 'not symmetric', rouge) + Ch(suite(0, 3 * q, 30, (a) => [600 + 46 * Math.cos(a), 300 - 46 * Math.sin(a)]), encre, 5);
}
{
  const R = plan(-3.6, 3.6, -2.5, 2.5, { x: 40, y: 85, l: 720, h: 500 }), o = R.p(0, 0), h = Math.SQRT1_2;
  const bout = (a) => R.p(Math.cos(a), Math.sin(a)), im = (a) => { const w = image(-1, -1, Math.cos(a), Math.sin(a)); return R.p(w.x, w.y); };
  F['15-theoreme-spectral'] = R.g + Ch(suite(0, 2 * Math.PI, 90, im), encre, 6) + Ch(suite(0, 2 * Math.PI, 90, bout), violet, 5, '10 12') + Fl(...o, ...R.p(3 * h, -3 * h), rouge, 6) + Fl(...o, ...R.p(h, -h), rouge, 13) + Fl(...o, ...R.p(h, h), bleu, 13) +
    halo(T(400, 62, 'K stretches along perpendicular axes', { s: 38 }) + T(R.X(h) + 16, R.Y(h) - 6, 'u₁: × 1', { ...S, c: bleu, s: 42 }) + T(R.X(2.2), R.Y(-1.45), 'u₂: × 3', { ...S, c: rouge, s: 42 }) + T(R.X(-1.05), R.Y(-0.62), 'circle', { ...G, c: violet, s: 38 }) + T(R.X(-2.1), R.Y(0.95), 'image', { ...G, s: 38 }));
}
{
  // Une ligne de la matrice : un seul texte, une case par nombre.
  const c = (x, y, t, cols) => t.map((_, i) => Bx(x + i * 110, y, 95, 90, cols[i] === gris ? '#f1f5fb' : ciel, cols[i])).join('') + `<text x="${x + 47}" y="${y + 60}" font-size="46" font-weight="700" text-anchor="middle">${t.map((v, i) => `<tspan x="${x + 47 + i * 110}" fill="${cols[i]}">${v}</tspan>`).join('')}</text>`;
  F['16-eigh'] = titre('eigh reads only one half') + c(70, 150, ['2', '−1'], [bleu, gris]) + c(70, 255, ['1', '2'], [bleu, bleu]) + croix(292, 140, 16, rouge) + Fl(300, 248, 420, 248) +
    c(450, 150, ['2', '1'], [bleu, bleu]) + c(450, 255, ['1', '2'], [bleu, bleu]) + T(172, 410, 'your matrix', { s: 40 }) + T(552, 410, 'what eigh solves', { s: 40 }) +
    boite(170, 460, 460, 90, 'answer: 1 and 3, wrong', rouge, peche, 40);
}
F['17-forme-quadratique'] = titre('q = x · (K · x), in N·cm') + [['(1, 0)', 2, violet], ['(1, 1)', 2, bleu], ['(1, −1)', 6, rouge]].map(([t, q, c], i) => {
  const x = 180 + i * 220, h = q * 60;
  return Bx(x - 65, 500 - h, 130, h, c, 'none', 6) + T(x, 500 - h - 20, q, { c, s: 54 }) + T(x, 555, t, { c, s: 44 });
}).join('') + Lg(80, 500, 720, 500, gris, 4);
{
  const R = repere(-3.2, 3.2, -2.4, 2.4, { x: 80, y: 90, l: 640, h: 480 }), h = Math.SQRT1_2;
  const niveau = (q) => Ch(suite(0, 2 * Math.PI, 100, (a) => { const [u, w] = [Math.sqrt(q) * Math.cos(a), Math.sqrt(q / 3) * Math.sin(a)]; return R.p(h * (u + w), h * (u - w)); }), encre, 5);
  const l = (u, w, k) => R.p(k * u, k * w);
  F['18-axes'] = Lg(...l(-1, -1, 2.3), ...l(1, 1, 2.3), bleu, 6) + Lg(...l(-1, 1, 2.1), ...l(1, -1, 2.1), rouge, 6) + [1, 3, 6].map(niveau).join('') + titre('same q along each oval', 40) +
    halo(T(R.X(2.3) - 48, R.Y(2.3) + 14, 'λ = 1, gentle', { ...G, c: bleu, s: 40 })) + halo(T(R.X(2.1) - 6, R.Y(-2.1) + 26, 'λ = 3, steep', { ...S, a: 'middle', c: rouge, s: 40 })) + [1, 3, 6].map((q) => { const p = R.p(-Math.sqrt(q / 2) * 0.98, -Math.sqrt(q / 2) * 0.98); return halo(T(p[0], p[1] + 12, q, { s: 36 })); }).join('');
}
{
  const forme = (cx, cy, a, b) => {
    const k = 60, p = (x, y) => [cx + k * (0.95 * x - 0.75 * y), cy + k * (0.32 * x + 0.36 * y) - k * 0.72 * (a * x * x + b * y * y)];
    let g = '';
    for (let i = -5; i <= 5; i++) g += Ch(suite(-1, 1, 20, (t) => p(t, i / 5)), bleu, 3) + Ch(suite(-1, 1, 20, (t) => p(i / 5, t)), rouge, 3);
    return g + Pt(...p(0, 0), encre, 9);
  };
  F['19-trois-visages'] = titre('read the two signs') + [[1, 1, 'bowl', '+ and +'], [-1, -1, 'dome', '− and −'], [-1, 1, 'saddle', '+ and −'], [1, 0, 'trough', '+ and 0']].map(([a, b, t, s], i) => {
    const x = 210 + (i % 2) * 390, y = i < 2 ? 0 : 255;
    return forme(x, y + 215 + (a + b > 1 ? 40 : a + b < -1 ? -52 : 4), a, b) + T(x, y + 325, `${t}: ${s}`, { s: 38 });
  }).join('');
}
for (const [nom, t, q, ys] of [['20-definie-positive', 'q never touches 0', (a) => 2 - Math.sin(2 * a), [3, 1]], ['21-piege', 'positive numbers, negative q', (a) => 1 + 2 * Math.sin(2 * a), [3, -1]]]) {
  const R = repere(0, 180, -1.6, 3.6, { x: 100, y: 95, l: 630, h: 420 }), piege = ys[1] < 0;
  const [haut, bas] = piege ? [45, 135] : [135, 45];
  F[nom] = titre(t) + (piege ? aire([...suite(105, 165, 40, (d) => R.p(d, q((d * Math.PI) / 180))), R.p(105, 0)], peche) : '') + Lg(...R.p(0, 0), ...R.p(180, 0), gris, 5) + Lg(...R.p(0, -1.6), ...R.p(0, 3.6), gris, 4) + T(86, R.Y(0) + 13, '0', { ...G, s: 40, c: gris }) +
    Ch(suite(0, 180, 90, (d) => R.p(d, q((d * Math.PI) / 180))), encre, 7) + Pt(...R.p(haut, ys[0]), rouge, 14) + Pt(...R.p(bas, ys[1]), piege ? violet : bleu, 14) +
    T(R.X(haut), R.Y(ys[0]) - 24, 'λ = 3', { c: rouge, s: 42 }) + T(R.X(bas), R.Y(ys[1]) + (piege ? 48 : 52), `λ = ${m(ys[1])}`, { c: piege ? violet : bleu, s: 42 }) +
    (piege ? T(290, R.Y(-1.1), '[1 2 ; 2 1]', { s: 44 }) : T(480, R.Y(-0.75), '[2 −1 ; −1 2]', { s: 44 })) + T(415, 565, 'direction of the arrow, 0° to 180°', { c: gris, s: 36 });
}
{
  const R = repere(0, 30, 0, 16, { x: 100, y: 100, l: 640, h: 400 });
  const [a, b] = [(t) => 10 * Math.exp(-0.1 * t), (t) => 5 * Math.exp(-0.2 * t)];
  F['22-deux-pieces'] = titre('the two rooms cool down') + R.axes + Ch(suite(0, 30, 80, (t) => R.p(t, a(t) + b(t))), vert, 8) + Ch(suite(0, 30, 80, (t) => R.p(t, a(t) - b(t))), violet, 8) + Ch(suite(0, 30, 80, (t) => R.p(t, a(t))), gris, 4, '10 12') +
    T(R.X(3.6), R.Y(12.2), 'room 1, starts at 15 °C', { ...S, c: vert, s: 38 }) + T(R.X(0.5), R.Y(0.55), 'room 2, starts at 5 °C', { ...S, c: violet, s: 32 }) + T(R.X(9), R.Y(7), 'dashes: 10 · e^(−0.1t)', { ...S, c: gris, s: 36 }) +
    [0, 10, 20, 30].map((t) => T(R.X(t), 542, t, { c: gris, s: 34 })).join('') + T(420, 586, 'hours; gap with outside, in °C', { c: gris, s: 34 });
}
{
  // Sommes partielles de e^(At)·x₀ à t = 10 h, première pièce.
  const A = [[-1.5, 0.5], [0.5, -1.5]];
  let u = [15, 5], s = [0, 0];
  const pts = [];
  for (let k = 0; k <= 9; k++) { s = [s[0] + u[0], s[1] + u[1]]; pts.push([k + 1, s[0]]); u = [(A[0][0] * u[0] + A[0][1] * u[1]) / (k + 1), (A[1][0] * u[0] + A[1][1] * u[1]) / (k + 1)]; }
  const R = repere(0.4, 10.4, -7, 17, { x: 110, y: 100, l: 640, h: 410 });
  F['23-exponentielle'] = titre('add terms, the sum settles') + Lg(...R.p(0.4, 0), ...R.p(10.4, 0), gris, 4) + Lg(...R.p(0.4, -7), ...R.p(0.4, 17), gris, 4) + T(92, R.Y(0) + 13, '0', { ...G, c: gris, s: 38 }) + Lg(...R.p(0.4, 4.355), ...R.p(10.4, 4.355), vert, 5, '10 12') + Ch(pts.map((p) => R.p(...p)), encre, 4) + pts.map((p) => Pt(...R.p(...p), encre, 12)).join('') +
    T(R.X(1) + 24, R.Y(15) + 10, '15', { ...S, s: 42 }) + T(R.X(2) + 24, R.Y(-5) + 18, '−5', { ...S, s: 42 }) + T(R.X(10.4), R.Y(4.355) - 34, '4.36 °C', { ...G, c: vert, s: 46 }) + T(430, 565, 'number of terms, 1 to 10', { c: gris, s: 38 });
}
const W = Math.sqrt(99);
{
  const R = repere(-1.15, 1.25, -9.4, 8, { x: 60, y: 90, l: 680, h: 440 });
  const etat = (t) => R.p(Math.exp(-t) * (Math.cos(W * t) + Math.sin(W * t) / W), -100 * Math.exp(-t) * Math.sin(W * t) / W);
  F['24-oscillateur'] = titre('position and velocity, together') + Lg(...R.p(-1.15, 0), ...R.p(1.25, 0), gris, 4) + Lg(...R.p(0, -9.4), ...R.p(0, 8), gris, 4) + Ch(suite(0, 4, 400, etat), bleu, 6) + Pt(...etat(0), encre, 14) +
    T(R.X(1) + 12, R.Y(0) + 48, 'start', { ...S, s: 40 }) + T(R.X(1.25), R.Y(0) - 26, 'position', { ...G, c: gris, s: 36 }) + T(R.X(0) + 16, R.Y(7.2), 'velocity', { ...S, c: gris, s: 36 }) + T(400, 575, 'λ = −1 ± 9.95i', { c: bleu, s: 46 });
}
{
  const R = repere(0, 3.2, -1.15, 1.25, { x: 60, y: 100, l: 680, h: 400 });
  F['25-complexes'] = titre('two parts, two jobs') + Lg(...R.p(0, 0), ...R.p(3.2, 0), gris, 4) + Lg(...R.p(0, -1.15), ...R.p(0, 1.25), gris, 4) + Ch(suite(0, 3.2, 80, (t) => R.p(t, Math.exp(-t))), rouge, 6, '12 13') + Ch(suite(0, 3.2, 80, (t) => R.p(t, -Math.exp(-t))), rouge, 6, '12 13') + Ch(suite(0, 3.2, 400, (t) => R.p(t, Math.exp(-t) * Math.cos(W * t))), bleu, 6) +
    T(R.X(0.75), R.Y(0.86), 'real part −1: it fades', { ...S, c: rouge, s: 42 }) + T(R.X(0.62), R.Y(-0.98), 'imaginary part 9.95: it swings', { ...S, c: bleu, s: 38 }) + T(400, 560, 'time, 0 to 3.2 s', { c: gris, s: 36 });
}
F['26-toutes'] = titre('which way does it go?') + [[-1, 'fades', bleu], [0, 'stays', gris], [1, 'grows', rouge]].map(([a, t, c], i) => {
  const x = 175 + i * 205, l = 180;
  const mini = (y, f) => Lg(x, y, x + l, y, clair, 4) + Lg(x, y - 75, x, y + 75, clair, 4) + Ch(suite(0, 1, 160, (u) => [x + u * l, y - f(u)]), c, 6);
  const e = (u) => (a < 0 ? 70 * Math.exp(-2.6 * u) : a ? 9 * Math.exp(2 * u) : 45);
  return mini(260, e) + mini(445, (u) => e(u) * Math.cos(26 * u)) + T(x + l / 2, 135, `real ${a < 0 ? '&lt; 0' : a ? '&gt; 0' : '= 0'}`, { c, s: 38 }) + T(x + l / 2, 565, t, { c, s: 42 });
}).join('') + T(85, 272, 'no i', { s: 42 }) + T(85, 457, 'with i', { s: 42 });
{
  const n = 20;
  F['27-pont'] = titre('twenty masses, twenty shapes') + [[bleu, 'shape 1'], [rouge, 'shape 2'], [violet, 'shape 3']].map(([c, t], j) => {
    const y = 178 + j * 146, pts = Array.from({ length: n + 2 }, (_, i) => [230 + i * 25, y - 50 * Math.sin((Math.PI * (j + 1) * i) / (n + 1))]);
    return Lg(230, y, 230 + 21 * 25, y, clair, 4) + Ch(pts, c, 4) + pts.slice(1, -1).map((p) => Pt(...p, c, 8)).join('') + T(40, y + 14, t, { ...S, c, s: 42 });
  }).join('') + T(400, 572, 'height = how far each mass moves', { c: gris, s: 36 });
}
export default F;
