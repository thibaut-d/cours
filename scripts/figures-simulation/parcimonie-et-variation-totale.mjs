import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche, r } from './outils.mjs';
import { lissage, rms, variationTotale } from '../../src/lib/simulateurs/lecons/parcimonie-et-variation-totale.ts';

// Couleurs : vraie valeur en vert, norme 1 et variation totale en bleu, carrés en violet, erreur en rouge, mesures en sombre.
const py = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/parcimonie-et-variation-totale.json', import.meta.url), 'utf8'));
const S = {};
const E = { a: 'end' }, D = { a: 'start' };
const titre = (t, s = 38) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 572, o = {}) => T(400, y, t, { s, ...o });
/** Plusieurs étiquettes du même style : [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const N = 32;
const doux = (v, s) => Math.sign(v) * Math.max(Math.abs(v) - s, 0);

/** Image de 32 × 32 niveaux de 0 (noir) à 10 (blanc) ; les cases voisines égales forment un seul rectangle. */
function photo(x0, y0, l, v, bord = encre) {
  const k = l / N, par = new Map();
  for (let i = 0; i < N; i++) for (let j = 0; j < N;) {
    const c = Math.round(Math.min(10, Math.max(0, v[i * N + j])) * 5);
    let f = j;
    while (f < N && Math.round(Math.min(10, Math.max(0, v[i * N + f])) * 5) === c) f++;
    par.set(c, `${par.get(c) ?? ''}M${r(x0 + j * k)} ${r(y0 + i * k)}h${r((f - j) * k)}v${r(k)}h${-r((f - j) * k)}z`);
    j = f;
  }
  return `<g shape-rendering="crispEdges">${[...par].map(([c, d]) => { const g = Math.round((c / 50) * 255); return `<path d="${d}" fill="rgb(${g},${g},${g})"/>`; }).join('')}</g>` + Bx(x0 - 2, y0 - 2, l + 4, l + 4, 'none', bord, 2);
}
const dans = (i, a, b) => i >= a && i < b;
const scene = Array.from({ length: N * N }, (_, q) => {
  const i = Math.floor(q / N), j = q % N;
  return dans(i, 14, 27) && dans(j, 21, 28) ? 6 : dans(i, 9, 14) && dans(j, 8, 13) ? 5 : dans(i, 5, 20) && dans(j, 4, 17) ? 8 : 2;
});
const masque = [...py.masque.signes].map((c) => (c === '+' ? 10 : 0));

{ // situation
  const m = 224;
  S['01-situation'] = titre('one detector, 1,024 pixels') + photo(30, 130, m, scene) + Fl(262, 242, 300, 242) + photo(310, 130, m, masque) + Fl(542, 242, 586, 242)
    + Bx(596, 182, 172, 120, ciel, bleu) + T(682, 254, 'detector', { c: bleu }) + T(142, 396, 'scene', { s: 34 }) + T(422, 396, 'mask', { s: 34 }) + T(682, 396, 'one number', { s: 34, c: bleu })
    + T(400, 474, 'change the mask, read again', { s: 36 }) + bas('256 readings: four times fewer than pixels', 36, 545, { c: rouge });
}
{ // deux coefficients
  const a = repere(0, 8, 0, 10, { x: 70, y: 120, l: 300, h: 300 }), b = repere(0, 8, -10, 16, { x: 460, y: 120, l: 300, h: 300 });
  const barre = (R, i, v, c, f) => Bx(R.X(i) + 4, Math.min(R.Y(v), R.Y(0)), 30, Math.abs(R.Y(v) - R.Y(0)), f, c, 3);
  S['02-parcimonie'] = titre('the same signal, written twice') + [2, 2, 2, 2, 8, 8, 8, 8].map((v, i) => barre(a, i, v, vert, menthe)).join('') + Lg(70, a.Y(0), 370, a.Y(0), gris, 4)
    + barre(b, 0, 14.14, bleu, ciel) + barre(b, 1, -8.49, bleu, ciel) + Lg(460, b.Y(0), 760, b.Y(0), gris, 4) + [2, 3, 4, 5, 6, 7].map((i) => Pt(b.X(i) + 19, b.Y(0), bleu, 7)).join('')
    + T(220, 470, '8 pixels', { s: 36, c: vert }) + T(610, 470, '8 Haar coefficients', { s: 36, c: bleu }) + T(b.X(1) + 10, b.Y(14.14) + 24, '14.14', { ...D, s: 32, c: bleu }) + T(b.X(2) + 8, b.Y(-8.49), '−8.49', { ...D, s: 32, c: bleu })
    + bas('2 numbers and 6 zeros: a sparse signal', 38, 548);
}
{ // trois bases
  const formes = { ligne: scene.slice(16 * N, 17 * N), onde: suite(0, 31, 31, (i) => 5 + 3 * Math.sin((2 * Math.PI * (i + 3)) / 32)), eclats: Array.from({ length: N }, (_, i) => ([6, 17, 27].includes(i) ? 8 : 0)) };
  const X = [355, 520, 690];
  S['03-base'] = titre('how many numbers for 99% of the energy?', 36) + ['pixels', 'Haar', 'cosines'].map((t, k) => T(X[k], 122, t, { s: 34, c: gris })).join('')
    + Object.entries(formes).map(([nom, v], l) => {
      const R = repere(0, 31, 0, 10, { x: 40, y: 150 + l * 125, l: 220, h: 90 }), m = Math.min(...py.bases[nom]);
      return Lg(40, R.Y(0), 260, R.Y(0), clair, 4) + Ch(v.flatMap((w, i) => (nom === 'onde' ? [R.p(i, w)] : [R.p(Math.max(0, i - 0.5), w), R.p(Math.min(31, i + 0.5), w)])), vert, 5)
        + py.bases[nom].map((n, k) => (n === m ? Bx(X[k] - 48, 163 + l * 125, 96, 66, ciel, bleu) : '')).join('');
    }).join('') + morceaux(Object.values(py.bases).flatMap((b, l) => b.map((n, k) => [X[k], 212 + l * 125, n, n === Math.min(...b) ? bleu : encre])), { s: 42 }) + bas('each signal has its own best language', 36, 560);
}
{ // garder les plus grands coefficients de Haar
  const s2 = Math.SQRT1_2;
  const pas = (v, sens) => {
    let x = [...v];
    if (sens) for (let n = N; n > 1; n /= 2) { const y = [...x]; for (let i = 0; i < n / 2; i++) { y[i] = (x[2 * i] + x[2 * i + 1]) * s2; y[n / 2 + i] = (x[2 * i] - x[2 * i + 1]) * s2; } x = y; }
    else for (let n = 2; n <= N; n *= 2) { const y = [...x]; for (let i = 0; i < n / 2; i++) { y[2 * i] = (x[i] + x[n / 2 + i]) * s2; y[2 * i + 1] = (x[i] - x[n / 2 + i]) * s2; } x = y; }
    return x;
  };
  const deux = (v, sens) => {
    let M = Array.from({ length: N }, (_, i) => pas(v.slice(i * N, (i + 1) * N), sens));
    M = M[0].map((_, j) => pas(M.map((l) => l[j]), sens));
    return M[0].flatMap((_, i) => M.map((l) => l[i]));
  };
  const c = deux(scene, true), ordre = c.map((v, i) => [Math.round(Math.abs(v) * 1e9), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((q) => q[1]);
  const vues = [20, 60, 100].map((k) => { const g = new Set(ordre.slice(0, k)), x = deux(c.map((v, i) => (g.has(i) ? v : 0)), false); if (Math.abs(rms(x, scene) - py.garder[k].erreur) > 0.0051) throw new Error(`garder ${k} : ${rms(x, scene)}`); return x; });
  S['04-garder'] = titre('keep the largest Haar coefficients', 36) + [scene, ...vues].map((v, k) => photo(149 + (k % 2) * 290, 82 + Math.floor(k / 2) * 240, 192, v)).join('')
    + T(245, 308, 'all 1,024', { s: 32 }) + T(535, 308, '20: error 1.28', { s: 32, c: rouge }) + T(245, 548, '60: error 0.60', { s: 32, c: rouge }) + T(535, 548, '100: error 0.26', { s: 32, c: rouge }) + bas('levels from 0 to 10', 28, 588, { c: gris });
}
{ // compter
  let g = '', k = 0;
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++, k++) {
    const x = 62 + (k % 4) * 175, y = 100 + Math.floor(k / 4) * 44;
    g += Array.from({ length: 8 }, (_, i) => Bx(x + i * 18, y, 15, 26, i === a || i === b ? bleu : clair, 'none', 3)).join('');
  }
  S['05-compter'] = titre('which 2 out of 8? 28 choices') + g + T(400, 470, 'which 20 out of 1,024?', { s: 40 }) + bas('about 5.5 × 10⁴¹ choices', 44, 540, { c: rouge });
}
{ // deux normes
  const R = repere(0, 6, 0, 5, { x: 110, y: 100, l: 456, h: 380 });
  const G = [1, 2, 3, 4, 5].map((i) => Lg(R.X(i), R.Y(0), R.X(i), R.Y(5), clair, 3) + Lg(R.X(0), R.Y(i), R.X(6), R.Y(i), clair, 3)).join('');
  S['06-norme-1'] = titre('same length, not the same sum') + G + R.axes + Lg(...R.p(0, 0), ...R.p(3, 0), violet, 12) + Lg(...R.p(3, 0), ...R.p(3, 4), violet, 12) + Fl(...R.p(0, 0), ...R.p(3, 4), violet) + Fl(...R.p(0, 0), ...R.p(5, 0), bleu, 9)
    + halo(T(R.X(3) + 18, R.Y(4) + 6, '(3, 4)', { ...D, s: 38, c: violet })) + T(R.X(5) + 6, R.Y(0) - 26, '(5, 0)', { s: 38, c: bleu }) + T(578, 200, 'length 5', { ...D, s: 36, c: violet }) + T(578, 246, 'sum 3 + 4 = 7', { ...D, s: 32, c: violet }) + T(578, 390, 'length 5', { ...D, s: 36, c: bleu }) + T(578, 436, 'sum 5 + 0 = 5', { ...D, s: 32, c: bleu })
    + bas('the sum prefers the vector with a zero', 36, 556);
}
{ // boule ronde, boule pointue
  const vue = (x, forme, p, c) => {
    const k = 62, X = (v) => x + v * k, Y = (v) => 345 - v * k;
    return Lg(X(-2.5), Y(0), X(2.7), Y(0), clair, 4) + Lg(X(0), Y(-2.5), X(0), Y(3.4), clair, 4) + forme(X, Y, k) + Lg(X(-2.4), Y(3.2), X(2.7), Y(0.65), encre, 6) + Pt(X(p[0]), Y(p[1]), c, 14);
  };
  S['07-losange'] = titre('all the points on the line fit the reading', 36)
    + vue(195, (X, Y, k) => `<circle cx="${X(0)}" cy="${Y(0)}" r="${r(k * Math.sqrt(3.2))}" fill="${lilas}" stroke="${violet}" stroke-width="6"/>`, py.losange.norme2, violet)
    + vue(595, (X, Y) => `<path d="M${X(0)} ${Y(2)}L${X(2)} ${Y(0)}L${X(0)} ${Y(-2)}L${X(-2)} ${Y(0)}Z" fill="${ciel}" stroke="${bleu}" stroke-width="6" stroke-linejoin="round"/>`, py.losange.norme1, bleu)
    + halo(T(262, 200, '(0.8, 1.6)', { ...D, s: 36, c: violet })) + halo(T(612, 178, '(0, 2)', { ...D, s: 36, c: bleu })) + T(195, 525, 'norm 2: a round ball', { s: 34, c: violet }) + T(595, 525, 'norm 1: a pointed ball', { s: 34, c: bleu }) + bas('x₁ + 2 x₂ = 4', 34, 574);
}
{ // pente en zéro
  const vue = (x, f, c, d) => { const R = repere(-2, 2, 0, 2.2, { x, y: 130, l: 310, h: 280 }); return Lg(x, R.Y(0), x + 310, R.Y(0), gris, 4) + Ch(suite(-d, d, 200, (v) => R.p(v, f(v))), c, 8) + Pt(...R.p(0, 0), encre, 10); };
  S['08-pente'] = titre('what pulls the last bit down to zero?', 36) + vue(60, Math.abs, bleu, 2) + vue(440, (v) => v * v, violet, 1.48) + T(215, 112, '|z|', { s: 42, c: bleu }) + T(595, 112, 'z²', { s: 42, c: violet })
    + T(215, 462, 'slope +1 or −1', { s: 34, c: bleu }) + T(215, 504, 'right down to zero', { s: 34, c: bleu }) + T(595, 462, 'slope 2z', { s: 34, c: violet }) + T(595, 504, 'fades near zero', { s: 34, c: violet }) + bas('a corner makes exact zeros', 38, 568);
}
{ // seuil doux et division
  const R = repere(-6, 6, -4.4, 4.4, { x: 90, y: 90, l: 620, h: 400 });
  S['09-seuil-doux'] = titre('shrink by 2, or divide by 3') + Lg(R.X(-6), R.Y(0), R.X(6), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(-4.4), R.X(0), R.Y(4.4), gris, 4) + Lg(...R.p(-4.4, -4.4), ...R.p(4.4, 4.4), gris, 4, '10 12')
    + Lg(...R.p(-6, -2), ...R.p(6, 2), violet, 6) + Ch([[-6, -4], [-2, 0], [2, 0], [6, 4]].map((q) => R.p(...q)), bleu, 9)
    + Lg(...R.p(5, 0), ...R.p(5, 3), encre, 4, '8 9') + Pt(...R.p(5, 3), encre) + halo(T(R.X(5) - 20, R.Y(3) - 22, '5 → 3', { ...E, s: 36 })) + Pt(...R.p(1.2, 0), encre) + halo(T(R.X(1.2) + 10, R.Y(0) + 44, '1.2 → 0', { s: 36 }))
    + T(R.X(-5.9), R.Y(1.1), 'soft threshold, θ = 2', { ...D, s: 29, c: bleu }) + T(R.X(-5.9), R.Y(2.1), 'squares: y / 3', { ...D, s: 29, c: violet }) + bas('across: the reading y; up: the answer', 34, 550, { c: gris });
}
{ // douze pesées
  const k = 23, x0 = 36, y0 = 130;
  S['10-critere'] = titre('12 weighings, 24 coins') + py.pesees.A.map((l, i) => [...l].map((c, j) => Bx(x0 + j * k, y0 + i * k, k - 3, k - 3, c === '+' ? bleu : peche, 'none', 3)).join('')).join('')
    + Bx(x0 + 4 * k - 4, y0 - 5, k + 5, 12 * k + 7, 'none', vert, 4) + Bx(x0 + 16 * k - 4, y0 - 5, k + 5, 12 * k + 7, 'none', vert, 4)
    + T(x0 + 4.5 * k, y0 - 16, '5', { s: 30, c: vert }) + T(x0 + 16.5 * k, y0 - 16, '17', { s: 30, c: vert }) + T(690, 230, '12 readings', { s: 34 }) + T(690, 275, 'in grams', { s: 34 }) + T(690, 345, 'noise 0.1 g', { s: 34, c: gris })
    + Bx(60, 446, 22, 22, bleu, 'none', 3) + T(94, 468, 'left pan', { ...D, s: 32, c: bleu }) + Bx(280, 446, 22, 22, peche, rouge, 3) + T(314, 468, 'right pan', { ...D, s: 32, c: rouge }) + bas('which few coins have the wrong mass?', 38, 546);
}
{ // problème proximal
  const R = repere(-1, 5, 0, 7, { x: 80, y: 95, l: 640, h: 370 }), f = (z) => (z - 3) ** 2 / 2, g = (z) => f(z) + Math.abs(z);
  const a = suite(-0.55, 5, 200, (z) => z).filter((z) => f(z) <= 7), b = suite(-0.4, 5, 200, (z) => z).filter((z) => g(z) <= 7);
  S['11-proximal'] = titre('stay near v, but pay for |z|') + Lg(R.X(-1), R.Y(0), R.X(5), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(0), R.X(0), R.Y(7), clair, 4) + Ch(a.map((z) => R.p(z, f(z))), gris, 5, '12 12') + Ch(b.map((z) => R.p(z, g(z))), bleu, 8)
    + Pt(...R.p(3, 0), gris, 13) + Pt(...R.p(2, 2.5), bleu, 14) + Lg(...R.p(2, 2.5), ...R.p(2, 0), bleu, 4, '8 9') + Fl(R.X(3) - 14, R.Y(0) - 26, R.X(2) + 8, R.Y(0) - 26, bleu, 5)
    + T(R.X(3), 508, 'v = 3', { s: 36, c: gris }) + T(R.X(2), 508, '2', { s: 38, c: bleu }) + T(R.X(0), 508, '0', { s: 32, c: gris }) + T(R.X(0.75), R.Y(6.1), '½ (z − 3)² + |z|', { ...D, s: 36, c: bleu }) + bas('θ = 1: the best z is 3 − 1 = 2', 38, 566);
}
{ // trajet d'ISTA
  const R = repere(-0.1, 0.9, 1.15, 2.05, { x: 90, y: 100, l: 620, h: 380 });
  const main = [[0, 0]];
  for (let k = 0; k < 14; k++) { const [a, b] = main.at(-1), e = 4 - a - 2 * b; main.push([doux(a + 0.2 * e, 0.2), doux(b + 0.4 * e, 0.2)]); }
  const p = main.slice(1);
  if (Math.abs(p[1][0] - 0.52) + Math.abs(p[1][1] - 1.44) > 1e-9 || p[8][0] !== 0 || p[7][0] === 0) throw new Error('trajet');
  S['12-ista'] = titre('step, threshold, step, threshold…') + Lg(R.X(-0.1), R.Y(1.15), R.X(0.9), R.Y(1.15), gris, 4) + Lg(R.X(0), R.Y(1.15), R.X(0), R.Y(2.05), gris, 4) + Lg(...R.p(0, 2), ...R.p(0.9, 1.55), encre, 4, '12 12')
    + Ch(p.map((q) => R.p(...q)), bleu, 4) + p.map((q) => Pt(...R.p(...q), bleu, 10)).join('') + Pt(...R.p(0, 1.75), vert, 15)
    + T(R.X(0.6) + 20, R.Y(1.4) + 12, 'round 1', { ...D, s: 34, c: bleu }) + T(R.X(0) + 24, R.Y(1.36), 'round 9: x₁ = 0', { ...D, s: 34, c: bleu }) + Fl(R.X(0.05), R.Y(1.43), R.X(0.008), R.Y(1.69), bleu, 4) + T(R.X(0.45), R.Y(1.85), 'x₁ + 2 x₂ = 4', { ...D, s: 32 })
    + T(R.X(0), 520, '0', { s: 32, c: gris }) + T(R.X(0.6), 520, '0.6', { s: 32, c: gris }) + bas('across: x₁; up: x₂; it ends at (0, 1.75)', 34, 570);
}
const A = py.pesees.A.map((l) => [...l].map((c) => (c === '+' ? 1 : -1))), y = py.pesees.y;
const At = (e) => A[0].map((_, j) => A.reduce((s, l, i) => s + l[j] * e[i], 0)), reste = (x) => A.map((l, i) => y[i] - l.reduce((s, a, j) => s + a * x[j], 0));
const LL = (() => { let v = A[0].map((_, i) => 1 + i / 24), n = 0; for (let k = 0; k < 3000; k++) { const w = At(A.map((l) => l.reduce((s, a, j) => s + a * v[j], 0))); n = Math.hypot(...w); v = w.map((q) => q / n); } return n; })();
function descente(fois, tours) {
  let x = Array(24).fill(0);
  const s = [];
  for (let k = 1; k <= tours; k++) {
    const g = At(reste(x));
    x = x.map((v, j) => doux(v + (fois / LL) * g[j], (fois / LL) * 2));
    const e = reste(x), t = Math.min(1, 2 / Math.max(...At(e).map(Math.abs))), haut = e.reduce((q, v) => q + (v * v) / 2, 0) + 2 * x.reduce((q, v) => q + Math.abs(v), 0);
    s.push([k, haut, y.reduce((q, v, i) => q + (v * v - (v - t * e[i]) ** 2) / 2, 0)]);
    if (haut > 1e4) break;
  }
  return s;
}
const long = descente(1, 1000);
if (Math.abs(long[99][1] - 9.68) > 0.006 || Math.abs(long[99][2] - 9.0) > 0.006) throw new Error('descente');
{ // trois pas
  const R = repereLog(1, 1000, 0, 60, { ly: false, z: { x: 100, y: 95, l: 650, h: 370 } });
  const C = (s, c, d = '') => Ch(s.filter((q) => q[1] <= 60).map((q) => R.p(q[0], q[1])), c, 7, d);
  S['13-pas'] = titre('same start, three step sizes') + R.axes + C(descente(2.5, 40), rouge) + C(long, bleu) + C(descente(0.02, 1000), gris) + halo(T(R.X(6), R.Y(53), '2.5 / L: explodes', { ...D, s: 36, c: rouge })) + halo(T(R.X(40), R.Y(27), '0.02 / L: crawls', { ...D, s: 36, c: gris })) + T(R.X(45), R.Y(1.6), '1 / L', { ...D, s: 38, c: bleu })
    + morceaux([1, 10, 100, 1000].map((v) => [R.X(v), 505, v.toLocaleString('en')])) + T(88, R.Y(60) + 12, '60', { ...E, s: 30, c: gris }) + T(88, R.Y(0) + 8, '0', { ...E, s: 30, c: gris }) + bas('rounds; total to reduce, in g²', 32, 560, { c: gris });
}
{ // plancher et total
  const R = repereLog(1, 1000, 6, 20, { ly: false, z: { x: 100, y: 95, l: 650, h: 370 } });
  S['14-ecart'] = titre('the answer is caught between two curves', 36) + `<path d="M${[...long.map((q) => R.p(q[0], q[1])), ...long.toReversed().map((q) => R.p(q[0], q[2]))].map((p) => p.map(r).join(' ')).join('L')}Z" fill="${ciel}"/>` + R.axes
    + Ch(long.map((q) => R.p(q[0], q[1])), bleu, 7) + Ch(long.map((q) => R.p(q[0], q[2])), vert, 7) + T(R.X(5.5), R.Y(15.3), 'total we can reach', { ...D, s: 36, c: bleu }) + T(R.X(5), R.Y(6.7), 'floor: no x goes below', { ...D, s: 36, c: vert })
    + morceaux([1, 10, 100, 1000].map((v) => [R.X(v), 505, v.toLocaleString('en')])) + morceaux([[90, R.Y(9.25) + 10, '9.25'], [90, R.Y(19.58) + 10, '19.6'], [90, R.Y(6) + 10, '6']], { a: 'end' })
    + T(R.X(1000), R.Y(9.25) - 26, '9.25 g²', { ...E, s: 34 }) + bas('rounds of the program', 32, 560, { c: gris });
}
{ // réajuster
  const R = repere(0, 6.6, -2.4, 3.4, { x: 60, y: 90, l: 690, h: 350 }), g = py.pesees.g2;
  const l = [[3, g.x[5], g.reajuste[0]], [-2, g.x[17], g.reajuste[3]]], coul = [[vert, menthe], [bleu, ciel], [violet, lilas]];
  S['15-reajuster'] = titre('choose with norm 1, then fit again', 37) + l.map((v, k) => v.map((w, i) => { const x = 0.2 + k * 3.4 + i; return Bx(R.X(x), Math.min(R.Y(w), R.Y(0)), 84, Math.abs(R.Y(w) - R.Y(0)), coul[i][1], coul[i][0], 4); }).join('')).join('') + morceaux(l.flatMap((v, k) => v.map((w, i) => [R.X(0.2 + k * 3.4 + i) + 42, w > 0 ? R.Y(w) - 14 : R.Y(w) + 36, String(w).replace('-', '−'), coul[i][0]])), { s: 32 }) + Lg(60, R.Y(0), 750, R.Y(0), gris, 4)
    + T(R.X(1.6), 490, 'coin 5', { s: 34 }) + T(R.X(5), 490, 'coin 17', { s: 34 }) + T(130, 555, 'true', { s: 36, c: vert }) + T(330, 555, 'norm 1', { s: 36, c: bleu }) + T(600, 555, 'fitted again, in g', { s: 36, c: violet });
}
{ // saut et rampe
  const vue = (x, p, t, c) => { const R = repere(0, 5, 0, 10, { x, y: 120, l: 280, h: 220 }); return R.axes + Ch(p.map((v, i) => R.p(i, v)), vert, 5) + p.map((v, i) => Pt(...R.p(i, v), vert, 10)).join('') + T(x + 140, 420, t[0], { s: 36, c: bleu }) + T(x + 140, 468, t[1], { s: 36, c: violet }); };
  S['16-variation-totale'] = titre('from 0 to 10, at once or step by step', 36) + vue(70, [0, 0, 0, 10, 10, 10], ['total variation 10', 'squares 100']) + vue(450, [0, 2, 4, 6, 8, 10], ['total variation 10', 'squares 20']) + bas('only the squares prefer the slope', 36, 550);
}
{ // escaliers
  const R = repere(0, 79, 0, 10, { x: 70, y: 90, l: 680, h: 390 }), s = py.simulateur.pente, x = variationTotale(s.y, 2);
  S['17-escaliers'] = titre('a gentle slope becomes a staircase') + R.axes + Ch(s.vrai.map((v, i) => R.p(i, v)), vert, 5, '14 12') + s.y.map((v, i) => Pt(...R.p(i, v), gris, 5)).join('') + Ch(x.flatMap((v, i) => [R.p(Math.max(0, i - 0.5), v), R.p(Math.min(79, i + 0.5), v)]), bleu, 6)
    + T(110, 150, 'true slope', { ...D, s: 36, c: vert }) + T(110, 200, 'total variation, γ = 2', { ...D, s: 36, c: bleu }) + T(R.X(78), R.Y(0.7), '80 noisy points', { ...E, s: 34, c: gris }) + bas('the steps are made by the method', 38, 556);
}
{ // question du simulateur
  const R = repere(0, 79, 0, 10, { x: 70, y: 100, l: 680, h: 380 }), s = py.simulateur.relief;
  S['18-essai'] = titre('raise the dose: what vanishes?') + R.axes + Ch(s.vrai.flatMap((v, i) => [R.p(Math.max(0, i - 0.5), v), R.p(Math.min(79, i + 0.5), v)]), vert, 6) + s.y.map((v, i) => Pt(...R.p(i, v), encre, 5)).join('')
    + T(R.X(16), R.Y(8), 'narrow: 2 pixels, 6 high', { ...D, s: 34, c: vert }) + T(R.X(44), R.Y(6.1), 'wide: 24 pixels, 2 high', { s: 34, c: vert }) + bas('80 pixels, levels from 0 to 10', 34, 548, { c: gris });
}
{ // contraste
  const R = repere(0, 90, 0, 9, { x: 80, y: 95, l: 660, h: 370 }), v = Array.from({ length: 90 }, (_, i) => (dans(i, 40, 50) ? 8 : 2)), x = variationTotale(v, 5);
  const m = (w) => w.flatMap((q, i) => [R.p(i, q), R.p(i + 1, q)]);
  S['19-contraste'] = titre('edges stay sharp, contrast is lost', 37) + R.axes + Ch(m(v), vert, 6, '14 12') + Ch(m(x), bleu, 8) + T(R.X(38), R.Y(7.9), 'before: 8', { ...E, s: 38, c: vert }) + T(R.X(52), R.Y(6.7), 'after: 7', { ...D, s: 38, c: bleu }) + T(R.X(3), R.Y(2.9), '2 → 2.125', { ...D, s: 36, c: bleu }) + T(R.X(45), 505, '10 pixels', { s: 32, c: gris }) + bas('no noise here: the method alone does this', 34, 560);
}
{ // ADMM
  S['20-admm'] = titre('three easy moves, in a loop') + Bx(60, 120, 300, 130, ciel, bleu) + T(210, 175, 'x: solve', { s: 38, c: bleu }) + T(210, 222, 'a linear system', { s: 32, c: bleu }) + Bx(440, 120, 300, 130, menthe, vert) + T(590, 175, 'z: soft', { s: 38, c: vert }) + T(590, 222, 'threshold', { s: 38, c: vert })
    + Bx(250, 340, 300, 130, lilas, violet) + T(400, 395, 'u: add up', { s: 38, c: violet }) + T(400, 442, 'the gap D x − z', { s: 32, c: violet }) + Fl(365, 185, 432, 185) + Fl(590, 255, 535, 332) + Fl(265, 332, 210, 258) + bas('at the end, z = D x: the jumps of x', 38, 550);
}
{ // dose par l'écart attendu
  const R = repereLog(0.1, 10, 0, 1.6, { ly: false, z: { x: 100, y: 95, l: 650, h: 370 } }), Y = py.ligne.y, f = (g) => rms(variationTotale(Y, g), Y);
  if (Math.abs(f(0.9) - 0.5) > 0.0051) throw new Error('dose');
  S['21-dose'] = titre('raise the dose until the gap is the noise', 35) + R.axes + Ch(suite(-1, 1, 200, (e) => R.p(10 ** e, f(10 ** e))).filter((p) => p[1] >= 95), bleu, 7) + Lg(100, R.Y(0.5), 750, R.Y(0.5), rouge, 5, '14 12') + Lg(...R.p(0.9, 0.5), ...R.p(0.9, 0), encre, 4, '8 9') + Pt(...R.p(0.9, 0.5), encre, 13)
    + T(740, R.Y(0.5) + 42, 'noise: 0.5', { ...E, s: 36, c: rouge }) + T(R.X(0.9) - 14, R.Y(0.18), 'γ = 0.9', { ...E, s: 36 }) + T(R.X(0.13), R.Y(1.2), 'typical gap |y − x|', { ...D, s: 36, c: bleu }) + [0.1, 1, 10].map((v) => T(R.X(v), 505, String(v), { s: 30, c: gris })).join('') + bas('dose γ, in levels', 32, 560, { c: gris });
}
{ // duel
  const noms = [['total variation', 'tv', bleu, ciel], ['Haar threshold', 'haar', vert, menthe], ['smoothing', 'lisse', violet, lilas], ['moving mean', 'moyenne', gris, clair]];
  const X = (v, k) => (k ? 525 : 255) + v * 350, deux = (m) => [py.duel.paliers.erreur[m], py.duel.onde.erreur[m]];
  S['22-duel'] = titre('typical error, same rule for all') + T(345, 112, 'flat steps', { s: 34 }) + T(615, 112, 'slow wave', { s: 34 })
    + noms.map(([, m, c, f], i) => deux(m).map((v, k) => Bx(X(0, k), 135 + i * 92, v * 350, 62, f, c, 6)).join('')).join('') + [0, 1].map((k) => Lg(X(0.5, k), 125, X(0.5, k), 484, rouge, 5, '12 10')).join('')
    + morceaux(noms.map(([t, , c], i) => [240, 177 + i * 92, t, c]), { a: 'end' }) + morceaux(noms.flatMap(([, m, c], i) => deux(m).map((v, k) => [X(0.5, k) + 10, 177 + i * 92, v.toFixed(2), c])), { s: 32, a: 'start' })
    + T(400, 526, 'dashed line: do nothing, 0.5', { s: 32, c: rouge }) + bas('100 signals of each kind, noise 0.5', 32, 572, { c: gris });
}
{ // une mesure
  S['23-masques'] = titre('one reading mixes every pixel') + photo(50, 110, 224, masque) + T(312, 240, '×', { s: 56 }) + photo(347, 110, 224, scene) + T(605, 240, '=', { s: 56 }) + T(700, 243, String(py.masque.lecture), { s: 56, c: bleu }) + T(165, 385, 'mask: +1 or −1', { s: 32 }) + T(459, 385, 'scene x', { s: 32 }) + T(700, 300, 'y₁', { s: 36, c: bleu })
    + T(400, 460, 'multiply, add up, divide by 32', { s: 36 }) + bas('256 random masks give 256 readings', 38, 540);
}
{ // réussites
  const e = Object.entries(py.reussites).map(([s, k]) => [Number(s), k]), R = repere(3, 20, 0, 40, { x: 110, y: 95, l: 630, h: 370 });
  S['24-conditions'] = titre('64 unknowns, 32 readings, no noise', 36) + R.axes + Lg(...R.p(8, 0), ...R.p(8, 40), vert, 4, '10 10') + Ch(e.map((q) => R.p(...q)), bleu, 6) + e.map((q) => Pt(...R.p(...q), bleu, 11)).join('') + T(98, R.Y(40) + 12, '40', { ...E, s: 30, c: gris }) + T(98, R.Y(0) + 8, '0', { ...E, s: 30, c: gris })
    + T(R.X(12.2), R.Y(33.5), 'exact answers,', { ...D, s: 34, c: bleu }) + T(R.X(12.2), R.Y(33.5) + 42, 'out of 40 tries', { ...D, s: 34, c: bleu }) + T(R.X(8) + 14, R.Y(3), '32 / 4 = 8', { ...D, s: 34, c: vert }) + morceaux([5, 10, 15, 20].map((v) => [R.X(v), 505, v])) + bas('number of non-zero unknowns', 34, 560, { c: gris });
}
{ // piège
  const barres = (x, l, c, f) => l.map((v, i) => Bx(x + i * 85, 330 - v * 38, 62, Math.max(4, v * 38), f, c, 4)).join('') + morceaux(l.map((v, i) => [x + 31 + i * 85, 316 - v * 38, v, c]), { s: 34 });
  S['25-echecs'] = titre('both explain the readings (2, 2)') + barres(80, [0, 0, 5], vert, menthe) + barres(480, py.piege, rouge, peche) + Lg(60, 332, 340, 332, gris, 4) + Lg(460, 332, 740, 332, gris, 4) + T(200, 385, 'true: sum 5', { s: 36, c: vert }) + T(600, 385, 'norm 1: sum 4', { s: 36, c: rouge }) + coche(200, 425) + croix(600, 425)
    + T(400, 498, 'unknown 3 weighs only 0.4 in each reading', { s: 34 }) + bas('its true value looks expensive', 34, 552, { c: rouge });
}
{ // deux mesures, deux préférences
  const v = (k) => py.vues[k].dixiemes.map((q) => q / 10), t = (k) => py.vues[k].erreur.toFixed(2);
  S['26-image'] = titre('256 readings each, same noise') + photo(30, 222, 192, scene, vert) + T(126, 452, 'true scene', { s: 32, c: vert }) + morceaux([[386, 92, 'smooth', violet], [646, 92, 'few jumps', bleu]], { s: 34 })
    + photo(290, 104, 192, v('blocs')) + photo(550, 104, 192, v('blocs_tv')) + photo(290, 344, 192, v('lisse')) + photo(550, 344, 192, v('tv'), bleu)
    + morceaux([[386, 328, `blocks: ${t('blocs')}`], [646, 328, `blocks: ${t('blocs_tv')}`], [386, 568, `masks: ${t('lisse')}`], [646, 568, `masks: ${t('tv')}`, bleu]], { s: 32, c: rouge });
}
{ // réponse
  const cles = ['masques_tv', 'blocs_tv', 'blocs_etales'], X = [340, 530, 710], Y = [368, 434, 500];
  const val = ['scene', 'taches', 'grains'].map((f) => cles.map((c) => py.images[c][f][0]));
  S['27-reponse'] = titre('fewer readings, if you add a preference', 36) + boite(40, 100, 220, 100, '256 mixes', encre, '#f1f5fb', 36) + T(290, 166, '+', { s: 56 }) + boite(320, 100, 220, 100, 'few jumps', bleu, ciel, 36) + Fl(552, 150, 606, 150) + photo(622, 80, 160, py.vues.tv.dixiemes.map((q) => q / 10), bleu)
    + val.slice(0, 2).map((l, i) => Bx(X[l.indexOf(Math.min(...l))] - 58, Y[i] - 42, 116, 56, menthe, vert)).join('')
    + morceaux([[X[0], 280, 'masks,', bleu], [X[0], 314, 'few jumps', bleu], [X[1], 280, 'blocks,'], [X[1], 314, 'few jumps'], [X[2], 280, 'blocks,'], [X[2], 314, 'softened']], { s: 30 })
    + morceaux(['flat shapes', 'soft blobs', 'pure grain'].map((t, i) => [30, Y[i], t]), { s: 34, a: 'start', c: encre }) + morceaux(val.flatMap((l, i) => l.map((v, k) => [X[k], Y[i], v.toFixed(2), i === 2 ? rouge : encre])), { s: 38 }) + bas('typical error, on levels from 0 to 10', 30, 565, { c: gris });
}
export default S;
