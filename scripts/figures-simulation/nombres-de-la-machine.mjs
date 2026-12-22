import reference from '../../src/lib/simulateurs/references/nombres-de-la-machine.json' with { type: 'json' };
import { nombresEcrits } from '../../src/lib/simulateurs/lecons/nombres-de-la-machine.ts';
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, repereLog, suite, Code, cercle, doubleFleche } from './outils.mjs';

// Couleurs de la leçon : nombre que la machine peut écrire en bleu, valeur vraie ou bon calcul en vert, erreur en rouge.
// Dans un flottant : signe en gris, exposant en violet, mantisse en bleu.
const F = {};
const C = (x, y, t, s = 34, c = encre) => Code(x, y, t, { s, c, a: 'middle' });
/** Plusieurs mots d’une même ligne dans un seul élément : [x, texte, couleur]. */
const L = (y, mots, { s = 34, a = 'middle', mono = false } = {}) =>
  `<text y="${r(y)}" ${mono ? 'font-family="Consolas, Menlo, monospace" ' : ''}font-size="${s}" text-anchor="${a}" font-weight="700">${mots.map(([x, t, c = encre]) => `<tspan x="${r(x)}" fill="${c}">${t}</tspan>`).join('')}</text>`;
/** Petit trait vertical sur une droite graduée. */
const tic = (x, y, c = bleu, h = 26, e = 7) => Lg(x, y - h, x, y + h, c, e);
const exposant = (n) => [...String(n)].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])).join('');

// 1. Écrire un nombre en binaire
F['01-surprise'] = C(400, 75, '0.1 + 0.2', 46) + Fl(400, 95, 400, 138, gris, 6) + Bx(120, 145, 560, 80, peche, rouge) + C(400, 199, '0.30000000000000004', 42, rouge) +
  Lg(60, 270, 740, 270, clair, 4) + T(400, 330, 'a clock: add 0.1 ten times', { s: 38 }) +
  Array.from({ length: 10 }, (_, i) => Ch(suite(0, Math.PI, 16, (u) => [110 + i * 58 + 29 - 29 * Math.cos(u), 420 - 34 * Math.sin(u)]), bleu, 5)).join('') + Lg(100, 422, 700, 422, gris, 4) + T(110, 465, '0', { c: gris }) +
  C(520, 490, 't = 0.9999999999999999', 34, rouge) + T(400, 565, 'close to 1, but not 1', { c: rouge, s: 40 });
{
  const poids = (x, l, v, y, c, f) => v.map(([p, d], i) => Bx(x + i * l, y, l - 14, 110, d ? f : '#ffffff', d ? c : clair)).join('');
  const v = [[8, 1], [4, 1], [2, 0], [1, 1]];
  F['02-binaire'] = T(400, 70, 'each place is worth twice the next', { s: 40 }) + L(155, v.map(([p], i) => [175 + i * 150, p, gris]), { s: 44 }) + poids(107, 150, v, 180, bleu, ciel) +
    L(258, v.map(([, d], i) => [175 + i * 150, d, d ? bleu : gris]), { s: 64, mono: true }) + [0, 1, 3].map((i) => Fl(175 + i * 150, 300, 175 + i * 150, 360, bleu, 6)).join('') +
    L(415, [[175, '8', bleu], [250, '+'], [325, '4', bleu], [550, '+'], [625, '1', bleu]], { s: 50 }) + T(400, 520, '1101 in binary is 13', { s: 48 });
  const w = [['1/2', 1], ['1/4', 0], ['1/8', 1]];
  F['03-fraction'] = T(400, 66, 'after the point: halves, quarters, eighths', { s: 36 }) + L(145, w.map(([p], i) => [325 + i * 150, p, gris]), { s: 40 }) + poids(257, 150, w, 165, bleu, ciel) +
    L(243, [[180, '0'], [230, '.'], ...w.map(([, d], i) => [325 + i * 150, d, d ? bleu : gris])], { s: 64, mono: true }) +
    Bx(80, 340, 320, 90, ciel, bleu, 0) + Bx(400, 340, 80, 90, lilas, violet, 0) + Bx(480, 340, 240, 90, '#ffffff', clair, 0) + L(397, [[240, '1/2', bleu], [440, '1/8', violet]], { s: 36 }) +
    L(475, [[80, '0', gris], [720, '1', gris]], { s: 34 }) + T(400, 555, '1/2 + 1/8 = 0.625', { s: 46 });
}
{
  // Sommes partielles de 0,1 en base 2, une par « 1 » ajouté.
  const S = [4, 5, 8, 9, 12, 13].reduce((a, k) => [...a, (a.at(-1) ?? 0) + 2 ** -k], []);
  const R = repere(0, 6, 0, 0.11, { x: 95, y: 215, l: 650, h: 270 });
  F['04-periodique'] = L(75, [[105, '0.0'], [250, '0011', bleu], [385, '0011', violet], [520, '0011', bleu], [655, '0011', violet]], { s: 52, mono: true }) + T(400, 135, '0011 repeats for ever', { s: 38 }) +
    R.axes + S.map((v, i) => Bx(R.X(i) + 18, R.Y(v), 72, R.Y(0) - R.Y(v), [ciel, ciel, lilas, lilas, ciel, ciel][i], [bleu, bleu, violet, violet, bleu, bleu][i], 4)).join('') +
    Lg(R.X(0), R.Y(0.1), R.X(6), R.Y(0.1), vert, 5, '14 12') + T(R.X(0.1), R.Y(0.1) - 14, 'exactly 0.1', { c: vert, a: 'start' }) +
    L(525, S.map((_, i) => [R.X(i) + 54, i + 1, gris]), { s: 32 }) + T(420, 575, 'number of 1s kept: always below 0.1', { s: 34 });
}
{
  const c = cercle(400, 315, 185);
  const a = (v) => Math.PI / 2 - (v / 128) * Math.PI;
  const m = (v) => Lg(...c.p(a(v), 171), ...c.p(a(v), 199), bleu, 6);
  F['05-deborde'] = T(400, 55, '8 bits: 256 values, in a circle', { s: 40 }) + c.trait(clair, 12) + [0, 32, 64, 96, 127, -128, -96, -64, -32].map(m).join('') +
    T(400, 194, '0', { c: bleu, s: 44 }) + T(610, 328, '64', { c: bleu, s: 40, a: 'start' }) + T(190, 328, '−64', { c: bleu, s: 40, a: 'end' }) +
    c.arcFleche(a(98), a(124.5), 145, encre, 7) + T(425, 420, '+ 1', { s: 38 }) + T(415, 548, '127', { a: 'start', c: bleu, s: 46 }) + T(372, 548, '−128', { a: 'end', c: rouge, s: 46 }) + Fl(500, 572, 270, 572, rouge, 7);
}

// 2. La norme IEEE 754
{
  const cases = (x, y, d, c, f) => [...d].map((t, i) => (t === '.' ? '' : Bx(x + i * 76, y, 68, 90, f, c, 10))).join('') + L(y + 62, [...d].map((t, i) => [x + i * 76 + 34, t, t === '.' ? rouge : c]), { s: 54, mono: true });
  F['06-flottant'] = T(400, 62, 'the point floats', { s: 44 }) + T(400, 125, '6500 = 6.5 × 10³', { c: gris, s: 40 }) + T(60, 240, '6.5 =', { a: 'start', s: 44 }) + cases(215, 180, '110.1', bleu, ciel) +
    Fl(480, 292, 340, 366, rouge, 7) + T(530, 345, 'two places left', { a: 'start', c: rouge, s: 32 }) + T(60, 435, '6.5 =', { a: 'start', s: 44 }) + cases(215, 375, '1.101', bleu, ciel) + T(625, 440, '× 2²', { a: 'start', c: violet, s: 54 }) +
    T(400, 555, 'same number, one digit before the point', { s: 34 });
}
{
  const l = 700 / 64, x0 = 50;
  const b = reference['bits_6.5'];
  F['07-trois-parties'] = T(400, 62, '6.5 in 64 bits', { s: 44 }) + Bx(x0, 110, l, 90, '#cfd6e0', gris, 0) + Bx(x0 + l, 110, 11 * l, 90, lilas, violet, 0) + Bx(x0 + 12 * l, 110, 52 * l, 90, ciel, bleu, 0) +
    [...b].map((v, i) => (v === '1' ? Bx(x0 + i * l + 2.5, 125, l - 5, 60, i ? (i < 12 ? violet : bleu) : gris, 'none', 0) : '')).join('') +
    Lg(x0 + l / 2, 205, 110, 270, gris, 4) + Lg(x0 + 6.5 * l, 205, 330, 270, violet, 4) + Lg(x0 + 38 * l, 205, 600, 270, bleu, 4) +
    L(315, [[110, 'sign', gris], [330, 'exponent', violet], [600, 'mantissa', bleu]], { s: 38 }) + L(365, [[110, '1 bit', gris], [330, '11 bits', violet], [600, '52 bits', bleu]], { s: 34 }) +
    L(450, [[110, '+', gris], [330, '2²', violet], [600, '1.101000…', bleu]], { s: 46 }) + T(400, 550, 'dark bars are the bits set to 1', { s: 34, c: gris });
}
{
  const lignes = [['1013', '−10', '2⁻¹⁰'], ['1023', '0', '2⁰ = 1'], ['1025', '2', '2² = 4'], ['2046', '1023', '2¹⁰²³']];
  F['08-exposant'] = T(400, 62, 'stored exponent − 1023 = true exponent', { s: 38 }) + L(140, [[160, 'stored', gris], [420, 'true', violet], [650, 'scale', encre]], { s: 38 }) +
    lignes.map((g, i) => Bx(50, 165 + i * 92, 700, 80, i === 2 ? lilas : '#ffffff', i === 2 ? violet : clair, 10) + Fl(245, 205 + i * 92, 330, 205 + i * 92, violet, 5) + L(219 + i * 92, [[160, g[0], gris], [420, g[1], violet], [650, g[2]]], { s: 42 })).join('') + T(400, 580, '6.5 uses 1025', { c: violet, s: 36 });
}
{
  const R = repere(0, 8, 0, 1, { x: 60, y: 200, l: 680, h: 150 });
  const y = 340;
  F['09-petit-format'] = T(400, 62, 'a small invented format', { s: 44 }) + T(400, 120, '2 mantissa bits', { s: 38, c: bleu }) + Bx(R.X(1), 230, R.X(2) - R.X(1), 160, ciel, 'none', 0) + Bx(R.X(4), 230, R.X(8) - R.X(4), 160, peche, rouge, 0) +
    Lg(60, y, 740, y, gris, 5) + nombresEcrits(1, 2).map((v) => Pt(R.X(v), y, bleu, 10)).join('') + T(R.X(6), 320, '?', { s: 90, c: rouge }) + L(435, [0, 1, 2, 4, 8].map((v) => [R.X(v), v]), { s: 36 }) +
    [0, 1, 2, 4, 8].map((v) => Lg(R.X(v), y - 14, R.X(v), y + 14, gris, 4)).join('') + T(400, 500, 'from 1 to 2: 1, 1.25, 1.5, 1.75', { c: bleu, s: 36 }) + T(400, 560, 'from 4 to 8: how many?', { c: rouge, s: 38 });
}
{
  const R = repereLog(1, 1e18, 1e-17, 1e3, { z: { x: 130, y: 90, l: 620, h: 380 } });
  const g = (e) => 2 ** (e - 52);
  const escalier = suite(0, 58, 58, (e) => e).flatMap((e) => [R.p(2 ** e, g(e)), R.p(2 ** (e + 1), g(e))]);
  const pt = (v) => { const e = Math.floor(Math.log2(v)); return [R.X(v), R.Y(g(e))]; };
  F['10-ecart'] = T(400, 52, 'gap between neighbours, 64 bits', { s: 40 }) + R.axes + [1e-15, 1e-10, 1e-5, 1].map((v) => Lg(R.X(1), R.Y(v), R.X(1e18), R.Y(v), clair, 3)).join('') + Ch(escalier.filter(([x]) => x <= R.X(1e18) + 1), bleu, 7) +
    [1, 1e6, 1e16].map((v) => Pt(...pt(v), encre, 12)).join('') + T(pt(1)[0] + 24, pt(1)[1] + 16, 'near 1: 2.2 × 10⁻¹⁶', { a: 'start' }) + T(pt(1e6)[0] + 26, pt(1e6)[1] + 40, 'near 10⁶: 1.2 × 10⁻¹⁰', { a: 'start' }) + T(pt(1e16)[0] - 24, pt(1e16)[1] - 14, 'near 10¹⁶: 2', { a: 'end' }) +
    `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="end">${[-15, -10, -5, 0].map((e) => `<tspan x="118" y="${r(R.Y(10 ** e) + 10)}">${e ? `10${exposant(e)}` : 1}</tspan>`).join('')}</text>` +
    L(512, [0, 6, 12, 18].map((e) => [R.X(10 ** e) - (e === 18 ? 18 : 0), e ? `10${exposant(e)}` : 1, gris]), { s: 30 }) + T(440, 570, 'number', { c: gris });
}
{
  const l = 680 / 64;
  const bar = (y, n, e, m, t) => Bx(60, y, l, 60, '#cfd6e0', gris, 0) + Bx(60 + l, y, e * l, 60, lilas, violet, 0) + Bx(60 + (1 + e) * l, y, m * l, 60, ciel, bleu, 0) + L(y + 104, t, { s: 34, a: 'start' });
  F['11-tailles'] = T(400, 62, 'fewer bits, fewer digits', { s: 42 }) + bar(105, 64, 11, 52, [[60, 'float64'], [230, 'about 16 digits', bleu], [510, 'up to 10³⁰⁸', violet]]) + bar(270, 32, 8, 23, [[60, 'float32'], [230, 'about 7 digits', bleu], [510, 'up to 10³⁸', violet]]) +
    bar(435, 16, 5, 10, [[60, 'float16'], [230, 'about 3 digits', bleu], [510, 'up to 65504', violet]]);
}
F['12-depassement'] = T(400, 60, 'length of (3, 4) × 10²⁰⁰', { s: 40 }) + Bx(40, 95, 720, 200, peche, rouge) + T(70, 150, 'square first', { a: 'start', c: rouge, s: 36 }) + T(70, 210, '9 × 10⁴⁰⁰ is above 1.8 × 10³⁰⁸', { a: 'start', s: 34 }) + C(400, 272, 'inf', 48, rouge) +
  Bx(40, 325, 720, 200, menthe, vert) + T(70, 380, 'scale first', { a: 'start', c: vert, s: 36 }) + T(70, 440, '10²⁰⁰ × √(3² + 4²)', { a: 'start', s: 34 }) + T(400, 502, '5 × 10²⁰⁰', { c: vert, s: 44 }) + T(400, 575, 'the answer did fit', { s: 36 });

// 3. L’arrondi et l’epsilon machine
{
  // Autour de 0,1, en unités de 10⁻¹⁸ : voisin du dessous −8,33 ; voisin du dessus 5,55.
  const u = Number(reference.exact['0.1'].slice(3)) ? 5.551115123125783 : NaN, v = u - 13.877787807814457;
  const X = (d) => 400 + d * 34;
  F['13-arrondi'] = T(400, 62, 'the nearest number wins', { s: 44 }) + Lg(50, 290, 750, 290, gris, 5) + tic(X(v), 290) + tic(X(u), 290, bleu, 40, 10) + Pt(X(0), 290, vert, 13) +
    T(X(0), 350, '0.1', { c: vert, s: 44 }) + `<text font-size="32" font-weight="700" fill="${bleu}" text-anchor="middle"><tspan x="${r(X(v))}" y="180">8.3 × 10⁻¹⁸</tspan><tspan x="${r(X(v))}" y="220">below</tspan></text>` +
    `<text font-size="32" font-weight="700" fill="${bleu}" text-anchor="middle"><tspan x="${r(X(u))}" y="180">5.6 × 10⁻¹⁸</tspan><tspan x="${r(X(u))}" y="220">above</tspan></text>` + Ch([[X(0), 385], [X(0), 420], [X(u), 420]], vert, 6) + Fl(X(u), 420, X(u), 340, vert, 6) +
    T(400, 490, 'nothing exists between the two marks', { s: 36, c: bleu }) + T(400, 555, 'so 0.1 is stored a little too high', { s: 38 });
}
{
  const X = (k) => 130 + k * 480;
  F['14-epsilon'] = T(400, 60, 'the first number after 1', { s: 42 }) + Bx(X(0), 235, 240, 90, ciel, 'none', 0) + Bx(X(0.5), 235, 240, 90, menthe, 'none', 0) + Lg(60, 280, 740, 280, gris, 5) + tic(X(0), 280, bleu, 45, 10) + tic(X(1), 280, bleu, 45, 10) + Lg(X(0.5), 235, X(0.5), 325, rouge, 5, '10 10') +
    L(375, [[X(0), '1', bleu], [X(1), '1 + 2⁻⁵²', bleu]], { s: 40 }) + doubleFleche(X(0), X(1), 195, bleu) + T(X(0.5), 135, 'machine epsilon', { c: bleu, s: 36 }) + T(X(0.5), 175, '2⁻⁵² ≈ 2.22 × 10⁻¹⁶', { c: bleu, s: 34 }) +
    doubleFleche(X(0), X(0.5), 430, rouge) + T(X(0) + 270, 442, 'largest rounding error', { c: rouge, a: 'start', s: 34 }) + T(X(0) + 270, 486, '2⁻⁵³ ≈ 1.11 × 10⁻¹⁶', { c: rouge, a: 'start', s: 34 }) + T(400, 565, 'left half goes to 1, right half goes up', { s: 34 });
}
{
  // Erreur relative vraie de k/10, calculée en entiers exacts, en unités de 10⁻¹⁶.
  const E = 10n ** 60n;
  const grand = (x) => BigInt(x.toFixed(60).replace('.', ''));
  const err = (k) => { const vrai = (BigInt(k) * E) / 100n, d = grand(k / 100) - vrai; return Number(((d < 0n ? -d : d) * 10n ** 22n) / vrai) / 1e6; };
  const R = repere(0, 10, 0, 1.3, { x: 95, y: 90, l: 660, h: 370 });
  const pts = Array.from({ length: 198 }, (_, i) => 13 + i * 5).filter((k) => k % 100);
  F['15-erreur-relative'] = T(400, 52, 'relative error of 198 stored numbers', { s: 38 }) + R.axes + pts.map((k) => Pt(...R.p(k / 100, err(k)), bleu, 5)).join('') + Lg(R.X(0), R.Y(1.11), R.X(10), R.Y(1.11), rouge, 6, '16 12') + T(R.X(5), R.Y(1.11) - 18, 'never above 1.11 × 10⁻¹⁶', { c: rouge, s: 36 }) +
    `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="end"><tspan x="82" y="${r(R.Y(0) + 10)}">0</tspan><tspan x="82" y="${r(R.Y(0.5) + 10)}">0.5</tspan><tspan x="82" y="${r(R.Y(1) + 10)}">1</tspan></text>` + L(500, [0, 2, 4, 6, 8, 10].map((v) => [R.X(v) - (v === 10 ? 12 : 0), v, gris]), { s: 30 }) + T(425, 555, 'number stored (error in 10⁻¹⁶)', { c: gris, s: 32 });
  if (pts.some((k) => err(k) > 1.1103)) throw new Error('borne dépassée');
}
{
  const X = (k) => 120 + k * 560;
  if (!reference.somme_au_milieu) throw new Error('la somme n’est plus au milieu');
  F['16-explication'] = T(400, 60, 'a tie between two neighbours', { s: 42 }) + Lg(50, 270, 750, 270, gris, 5) + tic(X(0), 270, bleu, 40, 10) + tic(X(1), 270, bleu, 40, 10) + Pt(X(0.5), 270, vert, 14) + T(X(0.5), 160, 'exact sum of the two', { c: vert, s: 34 }) + T(X(0.5), 202, 'stored numbers: the middle', { c: vert, s: 34 }) +
    Lg(X(0), 315, X(0), 345, bleu, 4) + Lg(X(1), 315, X(1), 345, bleu, 4) + C(X(0) + 20, 385, '0.3', 38, bleu) + C(X(1) - 110, 385, '0.30000000000000004', 34, rouge) + T(X(0), 435, 'last bit: 1', { s: 34, c: gris }) + T(X(1) - 30, 435, 'last bit: 0', { s: 34, c: rouge }) +
    Fl(X(0.5) + 25, 270, X(1) - 14, 270, rouge, 8) + T(400, 540, 'the last bit 0 wins: that is the rule', { s: 38 });
}
F['17-affichage'] = T(400, 60, 'three texts, one stored number', { s: 42 }) + [['0.1', vert, menthe, 42], ['0.10000000000000001', gris, '#f1f5fb', 36], ['0.10000000000000000555…', gris, '#f1f5fb', 36]].map(([t, c, f, s], i) => Bx(40, 100 + i * 105, 480, 80, f, c, 12) + C(280, 153 + i * 105, t, s, c) + Fl(530, 140 + i * 105, 610, [215, 245, 275][i], c, 6)).join('') +
  Bx(620, 150, 150, 190, ciel, bleu) + `<text font-size="36" font-weight="700" fill="${bleu}" text-anchor="middle"><tspan x="695" y="225">same</tspan><tspan x="695" y="270">64 bits</tspan></text>` + T(400, 475, 'print picks the shortest: 0.1', { c: vert, s: 42 }) + T(400, 545, 'the stored number has not changed', { s: 36 });
{
  const y = 200;
  F['18-tolerance'] = C(400, 70, '0.1 + 0.2 == 0.3', 42) + Bx(130, y - 60, 540, 120, menthe, vert) + Lg(50, y, 750, y, gris, 5) + tic(400, y, bleu, 34, 10) + Pt(445, y, rouge, 13) + T(400, 300, 'close enough: inside the band', { c: vert, s: 36 }) +
    Bx(60, 335, 680, 80, peche, rouge) + L(388, [[250, '==', rouge], [580, 'False', rouge]], { s: 42, mono: true }) + Bx(60, 435, 680, 80, menthe, vert) + L(488, [[250, 'isclose', vert], [580, 'True', vert]], { s: 42, mono: true }) + T(400, 570, 'allowed gap: a billionth of the size', { s: 34 });
}
{
  const R = repere(0, 100, 0, 0.4, { x: 110, y: 110, l: 620, h: 350 });
  F['19-horloge'] = T(400, 56, 'clock delay of the 1991 system', { s: 40 }) + R.axes + Ch([R.p(0, 0), R.p(100, reference.horloge.at(-1).retard)], rouge, 7) + reference.horloge.map((h) => Pt(...R.p(h.heures, h.retard), rouge, 11)).join('') +
    T(R.X(97), R.Y(0.343) - 22, '0.34 s late, 687 m off', { a: 'end', c: rouge, s: 38 }) + Lg(R.X(20), R.Y(0), R.X(20), R.Y(0.2), encre, 4, '10 10') + T(R.X(2), R.Y(0.2) - 14, 'about 20 h: target lost', { a: 'start', s: 34 }) +
    `<text font-size="32" font-weight="700" fill="${gris}" text-anchor="end">${[0, 0.2, 0.4].map((v) => `<tspan x="96" y="${r(R.Y(v) + 10)}">${v}</tspan>`).join('')}</text>` + T(125, 125, 'delay (s)', { a: 'start', c: gris, s: 30 }) + L(505, [0, 20, 50, 100].map((v) => [R.X(v), v, gris]), { s: 32 }) + T(420, 560, 'hours without a restart', { c: gris, s: 34 });
}

// 4. Soustraire deux nombres proches
{
  const x = 110, s = 36, w = s * 0.55;
  const ligne = (y, a, b, cb = rouge) => `<text y="${y}" font-family="Consolas, Menlo, monospace" font-size="${s}" font-weight="700" xml:space="preserve"><tspan x="${x}" fill="${encre}">${a}</tspan><tspan x="${r(x + w * 18)}" fill="${cb}">${b}</tspan></text>`;
  F['20-annulation'] = T(400, 58, '(1 + 10⁻¹⁵) − 1', { s: 42 }) + Bx(x + w * 16.9, 95, w * 5.6, 215, peche, 'none', 8) + ligne(145, ' 1.00000000000000', '1110') + ligne(200, '−1.00000000000000', '0000', encre) + Lg(x, 222, 640, 222, encre, 4) + ligne(275, ' 0.00000000000000', '1110') +
    Fl(560, 318, 560, 362, rouge, 6) + T(400, 410, 'only the last, rounded digits are left', { c: rouge, s: 36 }) + T(400, 480, 'result 1.11 × 10⁻¹⁵, expected 1 × 10⁻¹⁵', { s: 34 }) + T(400, 550, 'error: 11%', { c: rouge, s: 44 });
}
{
  const X = (k) => 670 - k * 340; // en unités de 1,11 × 10⁻¹⁶ sous 1
  F['21-un-moins-cos'] = T(400, 60, 'cos x, for x = 10⁻⁸', { s: 42 }) + Lg(60, 250, 740, 250, gris, 5) + tic(X(0), 250, bleu, 40, 10) + tic(X(1), 250, bleu, 40, 10) + Pt(X(0.5 / 1.1102230246251565), 250, vert, 13) + T(X(0.45) , 145, 'true cos x', { c: vert, s: 36 }) + Fl(X(0.45), 162, X(0.45), 226, vert, 6) +
    L(335, [[X(1), '1 − 1.1 × 10⁻¹⁶', bleu], [X(0), '1', bleu]], { s: 38 }) + Fl(X(0.45) + 26, 250, X(0) - 14, 250, rouge, 8) + T(X(0.2), 210, 'rounded', { c: rouge, s: 32 }) + Bx(100, 390, 600, 80, peche, rouge) + C(400, 444, '1 - cos(1e-8) = 0.0', 40, rouge) + T(400, 545, 'expected 5 × 10⁻¹⁷', { c: vert, s: 40 });
}
{
  const R = repereLog(1e-9, 1, 1e-17, 10, { z: { x: 120, y: 95, l: 630, h: 370 } });
  const vrai = (x) => [240, 182, 132, 90, 56, 30, 12].reduce((a, k) => 1 - ((x * x) / k) * a, 1) * (x * x) / 2;
  const xs = suite(-9, 0, 72, (e) => 10 ** e);
  // Une erreur nulle n’a pas de place sur un axe logarithmique : le point est omis.
  const e = (f) => xs.map((x) => [x, Math.abs(f(x) - vrai(x)) / vrai(x)]).filter(([, v]) => v > 1e-17).map(([x, v]) => R.p(x, v));
  F['22-reecrire'] = T(400, 52, 'relative error, log-log', { s: 40 }) + [1e-15, 1e-10, 1e-5, 1].map((v) => Lg(R.X(1e-9), R.Y(v), R.X(1), R.Y(v), clair, 3)).join('') + R.axes + e((x) => 1 - Math.cos(x)).map(([a, b]) => Pt(a, b, rouge, 7)).join('') + e((x) => 2 * Math.sin(x / 2) ** 2).map(([a, b]) => Pt(a, b, vert, 7)).join('') +
    T(R.X(3e-5), R.Y(3e-4), '1 − cos x', { a: 'start', c: rouge, s: 40 }) + T(R.X(2e-9), R.Y(3e-14), '2 sin²(x/2)', { a: 'start', c: vert, s: 40 }) +
    `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="end">${[-15, -10, -5, 0].map((k) => `<tspan x="108" y="${r(R.Y(10 ** k) + 10)}">${k ? `10${exposant(k)}` : 1}</tspan>`).join('')}</text>` + L(508, [-9, -6, -3, 0].map((k) => [R.X(10 ** k) - (k ? 0 : 8), k ? `10${exposant(k)}` : 1, gris]), { s: 30 }) + T(435, 565, 'x', { c: gris, s: 36 });
}
F['23-petite-racine'] = T(400, 58, 'x² − 10⁸ x + 1 = 0', { s: 44 }) + Bx(40, 90, 720, 210, peche, rouge) + T(70, 145, 'subtract two close numbers', { a: 'start', c: rouge, s: 34 }) + C(400, 205, '(1e8 - 99999999.99999999) / 2', 34) + T(400, 272, '7.45 × 10⁻⁹: 25% off', { c: rouge, s: 40 }) +
  Bx(40, 330, 720, 210, menthe, vert) + T(70, 385, 'divide by the large root', { a: 'start', c: vert, s: 34 }) + C(400, 445, '1 / 1e8', 38) + T(400, 512, '1.00 × 10⁻⁸: correct', { c: vert, s: 40 }) + T(400, 582, 'the two roots multiply to 1', { s: 34 });

// 5. Additionner sans perdre : machine inventée à quatre chiffres décimaux
{
  const cases = (y, d, c, f) => [...d].map((_, i) => Bx(200 + i * 90, y, 80, 84, f[i], c[i], 10)).join('') + L(y + 60, [...d].map((t, i) => [240 + i * 90, t, c[i]]), { s: 52, mono: true });
  const p = (n, a, b) => Array.from({ length: 5 }, (_, i) => (i < n ? a : b));
  F['24-absorption'] = T(400, 60, 'an invented machine with four digits', { s: 38 }) + cases(110, '1000 ', p(4, bleu, 'none'), p(4, ciel, 'none')) + T(150, 275, '+', { s: 54 }) + cases(215, '   04', [...p(3, 'none').slice(0, 3), gris, rouge], ['none', 'none', 'none', '#f1f5fb', peche]) + Pt(556, 296, encre, 6) +
    Lg(120, 325, 660, 325, encre, 5) + cases(345, '1000 ', p(4, bleu, 'none'), p(4, ciel, 'none')) + Fl(600, 312, 600, 380, rouge, 7) + T(600, 425, 'lost', { c: rouge, s: 38 }) + T(400, 500, 'five times + 0.4: still 1000', { c: rouge, s: 40 }) + T(400, 560, 'expected 1002', { c: vert, s: 40 });
}
{
  const f = Math.fround, pas = f(0.1);
  let s = 0;
  const pts = [[0, 0]];
  for (let i = 1; i <= 100000; i++) { s = f(s + pas); if (i % 200 === 0) pts.push([i / 10, s - i / 10]); }
  const fin = pts.at(-1), haut = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
  if (Math.abs(fin[1] + 1.4434) > 1e-3 || Math.abs(haut[1] - 5.64) > 0.03) throw new Error(`écarts inattendus : ${haut} et ${fin}`);
  const R = repere(0, 10000, -2, 6.5, { x: 85, y: 90, l: 660, h: 390 });
  F['25-cumul'] = T(400, 54, 'a float32 clock, + 0.1 s each step', { s: 38 }) + Lg(85, 90, 85, 480, gris, 4) + Lg(R.X(0), R.Y(0), R.X(10000), R.Y(0), gris, 4) + Ch(pts.map(([a, b]) => R.p(a, b)), rouge, 8) + Pt(...R.p(...haut), rouge, 12) + Pt(...R.p(...fin), rouge, 12) +
    T(R.X(haut[0]) - 28, R.Y(haut[1]) + 6, '5.6 s ahead', { a: 'end', c: rouge, s: 40 }) + T(R.X(9450), R.Y(-1.35), '1.4 s late', { a: 'end', c: rouge, s: 40 }) +
    `<text font-size="32" font-weight="700" fill="${gris}" text-anchor="end">${[-2, 0, 2, 4, 6].map((v) => `<tspan x="72" y="${r(R.Y(v) + 10)}">${String(v).replace('-', '−')}</tspan>`).join('')}</text>` + T(105, 125, 'error (s)', { a: 'start', c: gris, s: 32 }) + L(520, [0, 5000, 10000].map((v) => [R.X(v) - (v === 10000 ? 40 : 0), v, gris]), { s: 32 }) + T(420, 572, 'true time (s)', { c: gris, s: 34 });
}
{
  // La machine à quatre chiffres, exécutée.
  const q = (v) => Number(v.toPrecision(4));
  let [s, c, n] = [1000, 0, 1000];
  const l = [];
  for (let i = 1; i <= 5; i++) { n = q(n + 0.4); const y = q(0.4 - c), t = q(s + y); c = q(q(t - s) - y); s = t; l.push([i, n, y.toFixed(1), s, c.toFixed(1).replace(/^-/, '−')]); }
  if (n !== 1000 || s !== 1002) throw new Error('la petite machine ne donne plus 1000 et 1002');
  F['26-kahan'] = T(400, 56, 'keep the lost part, give it back', { s: 40 }) + L(125, [[80, 'step', gris], [230, 'simple', rouge], [400, 'y', encre], [550, 's', vert], [700, 'c', violet]], { s: 36 }) +
    l.map((g, i) => Bx(30, 145 + i * 72, 740, 64, i === 4 ? menthe : '#ffffff', i === 4 ? vert : clair, 10) + L(189 + i * 72, [[80, g[0], gris], [230, g[1], rouge], [400, g[2]], [550, g[3], vert], [700, g[4], violet]], { s: 38 })).join('') + T(400, 565, 'expected 1002: s is right', { c: vert, s: 38 });
}
F['27-comparer'] = T(400, 60, 'add 0.1 s, 100 000 times, in float32', { s: 38 }) + [['one by one', '9998.5566 s', rouge, peche], ['np.sum, in pairs', '10000.0010 s', bleu, ciel], ['Kahan', '10000.0000 s', vert, menthe]].map(([a, b, c, f], i) => Bx(40, 100 + i * 130, 720, 106, f, c) + T(75, 166 + i * 130, a, { a: 'start', c, s: 38 }) + Code(725, 166 + i * 130, b, { a: 'end', c, s: 38 })).join('') +
  T(400, 550, 'expected 10 000 s', { s: 40 });
export default F;
