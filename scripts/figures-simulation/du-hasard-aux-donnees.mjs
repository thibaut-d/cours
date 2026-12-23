import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, croix, coche, halo, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';
import { binomiale, densiteNormale, generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';
import { GRAINE, mesurer } from '../../src/lib/simulateurs/lecons/du-hasard-aux-donnees.ts';

// Couleurs : capteur en bleu, guichet en vert, ce qui est faux ou risqué en rouge, moyennes en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const aire = (R, g, a, b, fond) => `<path d="M${r(R.X(a))} ${r(R.Y(0))}L${suite(a, b, 80, (x) => R.p(x, g(x)).map(r).join(' ')).join('L')}L${r(R.X(b))} ${r(R.Y(0))}Z" fill="${fond}"/>`;
const courbe = (R, g, a, b, c = bleu, e = 7) => Ch(suite(a, b, 160, (x) => R.p(x, g(x))), c, e);
const sol = (R, a, b) => Lg(R.X(a), R.Y(0), R.X(b), R.Y(0), gris, 4);
const barre = (R, x0, x1, y, fond, bord) => (y > 0 ? Bx(R.X(x0), R.Y(y), R.X(x1) - R.X(x0), R.Y(0) - R.Y(y), fond, bord, 0) : '');
const gauss = (h) => Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h());
/** Couples (u, v) centrés, d’écart type 1 et de corrélation rho. */
const couples = (graine, n, rho) => {
  const h = generateur(graine);
  return Array.from({ length: n }, () => { const [a, b] = [gauss(h), gauss(h)]; return [a, rho * a + Math.sqrt(1 - rho * rho) * b]; });
};
const N = (x) => densiteNormale(x, 0, 1);
/** Densité de Student à 4 degrés de liberté. */
const t4 = (x) => 0.375 * (1 + (x * x) / 4) ** -2.5;

// --- Chapitre 1 ---
{
  const bloc = (x, parts, t, c) => T(x + 150, 135, t, { c, s: 38 }) + parts.map((p, i) => Bx(x + i * 155, 160, 145, 300, menthe, vert, 0) + Bx(x + i * 155, 460 - 300 * p, 145, 300 * p, '#e59a7e', rouge, 0) + T(x + 72 + i * 155, 445 - 300 * p, `${Math.round(100 * p)}%`, { c: rouge, s: 40 })).join('') + T(x + 150, 505, 'booked | walk-in', { s: 34 });
  A['01-independance'] = titre('customers without papers') + bloc(45, [0.1, 0.3], 'linked', rouge) + bloc(455, [0.2, 0.2], 'independent', vert) + T(400, 568, 'does booking change the share?', { s: 38 });
}
const nuage = (R, pts, f, c = bleu, k = 6) => pts.map(([u, v]) => Pt(...R.p(...f(u, v)), c, k)).join('');
{
  const R = repere(19.4, 20.6, 19.4, 20.6, { x: 190, y: 95, l: 420, h: 420 });
  const pts = couples(11, 170, 0.6).filter(([u, v]) => Math.abs(u) < 2.9 && Math.abs(v) < 2.9);
  A['02-covariance'] = titre('two sensors, same room') + Bx(400, 95, 210, 210, menthe, 'none', 0) + Bx(190, 305, 210, 210, menthe, 'none', 0) + Bx(190, 95, 210, 210, peche, 'none', 0) + Bx(400, 305, 210, 210, peche, 'none', 0) + nuage(R, pts, (u, v) => [20 + 0.2 * u, 20 + 0.2 * v]) +
    Lg(190, 305, 610, 305, encre, 4) + Lg(400, 95, 400, 515, encre, 4) + [[585, 135, '+', vert], [212, 505, '+', vert], [212, 135, '−', rouge], [585, 505, '−', rouge]].map(([x, y, t, c]) => halo(T(x, y, t, { c, s: 54 }))).join('') +
    T(400, 556, '20.0') + T(178, 317, '20.0', G) + T(625, 556, 'sensor A (°C)', { ...S, s: 28, c: gris }).replace('x="625"', 'x="590"') + T(20, 130, 'sensor B', { ...S, s: 30, c: gris }) + T(20, 165, '(°C)', { ...S, s: 30, c: gris });
}
A['03-correlation'] = titre('how close to a straight line?') + [[-0.9, '−0.9'], [0, '0'], [0.6, '0.6']].map(([rho, t], i) => {
  const R = repere(-3, 3, -3, 3, { x: 25 + i * 258, y: 140, l: 235, h: 260 });
  return Bx(25 + i * 258, 140, 235, 260, '#f6f8fb', clair, 8) + nuage(R, couples(21 + i, 130, rho).filter(([u, v]) => Math.abs(u) < 2.8 && Math.abs(v) < 2.8), (u, v) => [u, v], bleu, 5) + T(142 + i * 258, 465, `ρ = ${t}`, { c: violet, s: 44 });
}).join('') + T(400, 555, 'sensors A and B: ρ = 0.6', { c: bleu, s: 38 });
{
  const R = repere(-2.3, 2.3, 0, 4.6, { x: 130, y: 100, l: 560, h: 390 });
  A['04-nulle'] = titre('correlation 0, yet fully linked') + sol(R, -2.3, 2.3) + courbe(R, (x) => x * x, -2.1, 2.1, clair, 6) + [-2, -1, 0, 1, 2].map((x) => Pt(...R.p(x, x * x), violet, 17) + T(R.X(x), 535, `${x}`.replace('-', '−'), { s: 36 })).join('') +
    T(410, 250, 'ρ = 0', { c: rouge, s: 60 }) + T(410, 320, 'cost = offset²', { c: violet, s: 40 }) + T(410, 584, 'offset (mm)', { c: gris, s: 32 });
}
A['05-cause'] = titre('one shared cause, no direct link') + boite(270, 105, 260, 90, 'draught', violet, lilas, 42) + Fl(320, 200, 185, 330, violet) + Fl(480, 200, 615, 330, violet) + boite(60, 340, 240, 90, 'sensor A', bleu, ciel, 42) + boite(500, 340, 240, 90, 'sensor B', bleu, ciel, 42) + Lg(315, 385, 485, 385, gris, 6, '16 14') + croix(400, 385, 24) + T(400, 500, 'ρ = 0.6', { c: bleu, s: 46 }) + T(400, 565, 'warming A does not warm B', { s: 38 });
{
  const b = (y, x, l, t, c, fo) => Bx(x, y, l, 74, fo, c, 4) + T(x + l / 2, y + 50, t, { c, s: 32 });
  A['06-somme'] = titre('variances of A + B and of A − B') + T(45, 130, 'A + B', { ...S, s: 38 }) + b(150, 45, 200, '0.04', bleu, ciel) + b(150, 250, 200, '0.04', bleu, ciel) + b(150, 455, 240, '+0.048', violet, lilas) + T(45, 275, '= 0.128 °C²', { ...S, c: rouge, s: 40 }) +
    T(45, 375, 'A − B', { ...S, s: 38 }) + Bx(45, 395, 160, 74, ciel, bleu, 4) + Bx(205, 395, 240, 74, '#fff', violet, 4) + T(325, 445, '−0.048', { c: violet, s: 32 }) + T(45, 520, '= 0.032 °C²', { ...S, c: vert, s: 40 }) + T(400, 580, 'the link counts twice', { c: violet, s: 36 });
}
A['07-matrice'] = titre('all the spreads in one table') + [[0, 0, '0.04', bleu, ciel], [1, 0, '0.024', violet, lilas], [0, 1, '0.024', violet, lilas], [1, 1, '0.04', bleu, ciel]].map(([i, j, t, c, f]) => boite(230 + i * 200, 160 + j * 140, 185, 125, t, c, f, 48)).join('') + T(322, 140, 'A', { c: bleu, s: 42 }) + T(522, 140, 'B', { c: bleu, s: 42 }) + T(195, 238, 'A', { ...G, c: bleu, s: 42 }) + T(195, 378, 'B', { ...G, c: bleu, s: 42 }) + T(400, 530, 'variances, and the covariance twice (°C²)', { c: violet, s: 36 });
/** Ellipse de dispersion à k écarts types, dans un repère à échelles égales. */
const ellipse = (R, k, fond, bord, e = 5, d = '') => {
  const [a, b] = [k * Math.sqrt(0.064), k * Math.sqrt(0.016)].map((v) => R.X(20 + v) - R.X(20));
  return `<ellipse transform="translate(${r(R.X(20))} ${r(R.Y(20))}) rotate(-45)" rx="${r(a)}" ry="${r(b)}" fill="${fond}" stroke="${bord}" stroke-width="${e}"${d && ` stroke-dasharray="${d}"`}/>`;
};
{
  const R = repere(19.3, 20.7, 19.3, 20.7, { x: 60, y: 100, l: 430, h: 430 });
  const teintes = ['#f0f5ff', '#d5e4ff', '#adc9fb', '#7ea8f0', '#4a7fd8'];
  A['08-normale-2d'] = titre('a hill seen from above') + Bx(60, 100, 430, 430, '#fff', clair, 0) + [2.45, 1.9, 1.35, 0.85, 0.4].map((k, i) => ellipse(R, k, teintes[i], 'none', 0)).join('') + Pt(R.X(20), R.Y(20), rouge, 12) + Fl(540, 270, R.X(20) + 18, R.Y(20) - 8, rouge, 6) + T(550, 250, 'top: 4.97', { ...S, c: rouge, s: 42 }) + T(550, 295, 'per °C²', { ...S, c: rouge, s: 36 }) + T(550, 420, 'total', { ...S, c: bleu, s: 38 }) + T(550, 465, 'volume = 1', { ...S, c: bleu, s: 38 }) + T(275, 575, 'sensor A →', { c: gris, s: 32 }) + T(75, 145, '↑ sensor B', { ...S, c: gris, s: 32 });
}
{
  const R = repere(19.3, 20.7, 19.3, 20.7, { x: 60, y: 95, l: 470, h: 470 });
  const pts = couples(31, 300, 0.6);
  const q = Math.SQRT1_2;
  A['09-ellipse'] = T(400, 55, 'the ellipse of the scatter', { s: 42 }) + ellipse(R, 2.4477, '#eef4ff', bleu) + nuage(R, pts.filter(([u, v]) => Math.abs(u) < 3.3 && Math.abs(v) < 3.3), (u, v) => [20 + 0.2 * u, 20 + 0.2 * v], '#7ea8f0', 5) + ellipse(R, 1, 'none', violet, 7) +
    Fl(R.X(20), R.Y(20), R.X(20 + q * 0.253), R.Y(20 + q * 0.253), rouge) + Fl(R.X(20), R.Y(20), R.X(20 - q * 0.1265), R.Y(20 + q * 0.1265), vert, 6) +
    T(550, 175, 'big: 95%', { ...S, c: bleu, s: 40 }) + T(550, 235, 'small: 39%', { ...S, c: violet, s: 40 }) + T(550, 350, 'long half', { ...S, c: rouge, s: 34 }) + T(550, 392, '0.25 °C', { ...S, c: rouge, s: 40 }) + T(550, 465, 'short half', { ...S, c: vert, s: 34 }) + T(550, 507, '0.13 °C', { ...S, c: vert, s: 40 });
}

// --- Chapitre 2 ---
{
  const R = repere(19.4, 20.6, 0, 1, { x: 60, y: 0, l: 680, h: 100 });
  const h = generateur(5);
  A['10-largeur'] = titre('one mean from 4 readings, then again') + [0, 1, 2, 3].map((i) => {
    const x = Array.from({ length: 4 }, () => mesurer(h)), m = x.reduce((a, b) => a + b) / 4, y = 140 + i * 72;
    return Lg(60, y, 740, y, clair, 4) + x.map((v) => Pt(R.X(v), y, '#7ea8f0', 11)).join('') + Bx(R.X(m) - 6, y - 26, 12, 52, violet, 'none', 3);
  }).join('') + [19.6, 20, 20.4].map((v) => T(R.X(v), 445, v.toFixed(1))).join('') + Pt(110, 498, '#7ea8f0', 11) + T(135, 510, 'reading (°C)', { ...S, c: bleu, s: 34 }) + Bx(470, 472, 12, 52, violet, 'none', 3) + T(498, 510, 'their mean', { ...S, c: violet, s: 34 }) + T(400, 578, 'and with 16 readings per mean?', { s: 38 });
}
{
  const R = repere(19.4, 20.6, 0, 8.6, { x: 60, y: 100, l: 680, h: 400 });
  A['11-racine'] = titre('4 times more data, half the width') + sol(R, 19.4, 20.6) + [[1, bleu], [4, vert], [16, violet]].map(([n, c]) => courbe(R, (x) => densiteNormale(x, 20, 0.2 / Math.sqrt(n)), 19.4, 20.6, c, 7)).join('') +
    T(R.X(20.09), 140, 'n = 16: 0.05 °C', { ...S, c: violet, s: 38 }) + T(R.X(20.14), 330, 'n = 4: 0.1 °C', { ...S, c: vert, s: 38 }) + T(R.X(20.24), 420, 'n = 1: 0.2 °C', { ...S, c: bleu, s: 38 }) + [19.6, 20, 20.4].map((v) => T(R.X(v), 543, v.toFixed(1))).join('') + T(400, 586, 'mean of n readings (°C)', { c: gris, s: 30 });
}
{
  const R = repere(1, 4, 0, 0.42, { x: 130, y: 100, l: 610, h: 380 });
  const bord = (s) => suite(1, 4, 120, (l) => R.p(l, Math.max(0, Math.min(0.42, 0.2 + s * 1.96 * Math.sqrt(0.16 / 10 ** l)))));
  const file = (g) => { const h = generateur(g), pts = []; let c = 0; for (let i = 1; i <= 10000; i++) { c += h() < 0.2 ? 1 : 0; if (i >= 10 && (i < 200 || i % 40 === 0)) pts.push(R.p(Math.log10(i), Math.min(0.42, c / i))); } return pts; };
  A['12-grands-nombres'] = titre('share of customers without papers', 40) + `<path d="M${[...bord(1), ...bord(-1).reverse()].map((p) => p.map(r).join(' ')).join('L')}Z" fill="${lilas}"/>` + [7, 8, 9].map((g, i) => Ch(file(g), [vert, bleu, gris][i], 4)).join('') + R.axes + Lg(R.X(1), R.Y(0.2), R.X(4), R.Y(0.2), rouge, 5, '14 12') + T(118, R.Y(0.2) + 12, '0.2', { ...G, c: rouge, s: 38 }) + T(118, R.Y(0) + 6, '0', { ...G, s: 34 }) + T(118, R.Y(0.4) + 12, '0.4', { ...G, s: 34 }) +
    [['10', 1], ['100', 2], ['1,000', 3], ['10,000', 4]].map(([t, l]) => Lg(R.X(l), 480, R.X(l), 494, gris, 4) + T(Math.min(R.X(l), 735), 532, t, l === 4 ? { a: 'end' } : {})).join('').replace('x="735"', 'x="775"') + T(435, 580, 'customers seen', { c: gris, s: 32 }) + T(R.X(2.25), 175, 'expected range: 95%', { ...S, c: violet, s: 34 });
}
{
  const R = repere(19.6, 20.6, 0, 21, { x: 60, y: 110, l: 680, h: 390 });
  const g = (n) => (x) => densiteNormale(x, 20.1, 0.2 / Math.sqrt(n));
  A['13-biais'] = titre('a sensor that reads 0.1 °C too high', 40) + sol(R, 19.6, 20.6) + courbe(R, g(4), 19.6, 20.6, vert, 7) + courbe(R, g(100), 19.6, 20.6, violet, 7) + Lg(R.X(20), R.Y(0), R.X(20), R.Y(17), rouge, 6, '14 12') + T(R.X(20) - 14, 175, 'true: 20.0', { ...G, c: rouge, s: 40 }) + T(R.X(20.14), 150, 'mean of 100', { ...S, c: violet, s: 38 }) + T(R.X(20.24), 440, 'mean of 4', { ...S, c: vert, s: 38 }) + T(R.X(20) - 4, 545, '20.0', { a: 'middle', s: 34 }) + T(R.X(20.1) + 14, 545, '20.1', { s: 34 }) + T(400, 588, 'sure of itself, and wrong', { s: 34 });
}
{
  const R = repere(0, 4, 0, 0.21, { x: 130, y: 110, l: 610, h: 370 });
  A['14-liees'] = titre('a shared cause does not average out', 40) + R.axes + courbe(R, (l) => 0.2 / Math.sqrt(10 ** l), 0, 4, vert, 7) + courbe(R, (l) => 0.2 * Math.sqrt((1 + (10 ** l - 1) * 0.6) / 10 ** l), 0, 4, rouge, 7) + T(R.X(1.5), R.Y(0.155) - 20, 'shared cause: 0.155 °C', { ...S, c: rouge, s: 36 }) + T(R.X(1.05), R.Y(0.075), 'independent readings', { ...S, c: vert, s: 36 }) + T(118, R.Y(0.2) + 12, '0.2', { ...G, s: 36 }) + T(20, 98, 'standard deviation of the mean (°C)', { ...S, c: gris, s: 30 }) + T(118, R.Y(0) + 6, '0', { ...G, s: 36 }) +
    [['1', 0], ['100', 2], ['10,000', 4]].map(([t, l]) => Lg(R.X(l), 480, R.X(l), 494, gris, 4) + T(l === 4 ? 775 : R.X(l), 532, t, l === 4 ? G : {})).join('') + T(435, 582, 'number of readings averaged', { c: gris, s: 32 });
}

// --- Chapitre 3 ---
{
  const des = (n) => { let p = [1]; for (let i = 0; i < n; i++) { const q = Array(p.length + 6).fill(0); p.forEach((v, k) => { for (let f = 1; f <= 6; f++) q[k + f] += v / 6; }); p = q; } return p; };
  A['15-des'] = titre('totals of dice: a bell appears') + [[1, 'one die'], [2, 'two dice'], [4, 'four dice']].map(([n, t], i) => {
    const p = des(n), k0 = n, k1 = 6 * n, l = 230 / (k1 - k0 + 1), x0 = 25 + i * 260, max = Math.max(...p);
    return suite(k0, k1, k1 - k0, (k) => { k = Math.round(k); return Bx(x0 + (k - k0) * l, 430 - (270 * p[k]) / max, l, (270 * p[k]) / max, menthe, vert, 0); }).join('') + T(x0 + l / 2 + 4, 470, `${k0}`, { s: 32 }) + T(x0 + 230 - l / 2 - 4, 470, `${k1}`, { s: 32 }) + T(x0 + 115, 520, t, { c: vert, s: 38 });
  }).join('');
}
{
  const fact = (n) => { let v = 0; for (let i = 2; i < n; i++) v += Math.log(i); return v; };
  // Densité de la moyenne de n attentes, comptée en écarts types.
  const g = (n) => (z) => { const y = n + z * Math.sqrt(n); return y <= 0 ? 0 : Math.sqrt(n) * Math.exp((n - 1) * Math.log(y) - y - fact(n)); };
  A['16-tcl'] = titre('means of n waits, centred and scaled', 38) + [1, 4, 30].map((n, i) => {
    const R = repere(-3.2, 3.6, 0, 1.02, { x: 25 + i * 258, y: 130, l: 235, h: 300 });
    const a = n === 1 ? -1 : -3.2;
    return aire(R, g(n), n === 1 ? -0.999 : -3.2, 3.6, menthe) + sol(R, -3.2, 3.6) + courbe(R, N, -3.2, 3.6, rouge, 5) + (n === 1 ? Lg(R.X(-1), R.Y(0), R.X(-1), R.Y(1), vert, 6) : '') + courbe(R, g(n), n === 1 ? -0.999 : a, 3.6, vert, 6) + T(142 + i * 258, 485, `n = ${n}`, { c: vert, s: 42 });
  }).join('') + Lg(230, 556, 290, 556, rouge, 6) + T(310, 568, 'the bell, as a limit', { ...S, c: rouge, s: 36 });
}
{
  const R = repere(-1.6, 4.6, 0, 0.82, { x: 70, y: 110, l: 660, h: 380 });
  const s = Math.sqrt(30 * 0.01 * 0.99);
  A['17-trente'] = titre('30 parts, each faulty 1 time in 100', 40) + sol(R, -1.6, 4.6) + [0, 1, 2, 3].map((k) => barre(R, k - 0.36, k + 0.36, binomiale(30, 0.01, k), menthe, vert) + T(R.X(k), 530, `${k}`, { s: 38 })).join('') + courbe(R, (x) => densiteNormale(x, 0.3, s), -1.6, 3, rouge, 5) + T(R.X(0.62), R.Y(0.71), '74%: none', { ...S, c: vert, s: 42 }) + T(R.X(1.42), R.Y(0.2), '22%', { ...S, c: vert, s: 38 }) + T(R.X(1.42), R.Y(0.48), 'the bell does not fit', { ...S, c: rouge, s: 38 }) + T(400, 580, 'faulty parts found', { c: gris, s: 32 });
}
{
  const R = repere(0, 4, -9, 9, { x: 110, y: 110, l: 640, h: 370 });
  const file = (g) => { const h = generateur(g), pts = []; let c = 0; for (let i = 1; i <= 10000; i++) { c += Math.tan(Math.PI * (h() - 0.5)); if (i < 300 || i % 20 === 0) pts.push(R.p(Math.log10(i), Math.max(-9, Math.min(9, c / i)))); } return pts; };
  A['18-sans-variance'] = titre('a mean that never settles') + Lg(R.X(0), R.Y(0), R.X(4), R.Y(0), clair, 5) + [17, 36, 59].map((g, i) => Ch(file(g), [bleu, violet, rouge][i], 5)).join('') + R.axes + T(98, R.Y(5) + 12, '5', { ...G, s: 36 }) + T(98, R.Y(0) + 12, '0', { ...G, s: 36 }) + T(98, R.Y(-5) + 12, '−5', { ...G, s: 36 }) + [['1', 0], ['100', 2], ['10,000', 4]].map(([t, l]) => T(l === 4 ? 780 : R.X(l), 525, t, l === 4 ? G : {})).join('') + T(430, 578, 'number of flashes averaged', { c: gris, s: 32 }) + T(20, 98, 'mean (m)', { ...S, c: gris, s: 30 });
}

// --- Chapitre 4 ---
const cinq = [20.1, 19.8, 20.3, 20.2, 20.1];
{
  const R = repere(19.5, 20.6, 0, 1, { x: 70, y: 0, l: 660, h: 100 });
  A['19-estimateur'] = titre('five readings, one estimate') + Lg(70, 250, 730, 250, encre, 5) + cinq.map((v, i) => Pt(R.X(v), i === 4 ? 190 : 222, bleu, 14)).join('') + [19.8, 20, 20.2].map((v) => Lg(R.X(v), 238, R.X(v), 262, encre, 5) + T(R.X(v), 305, v.toFixed(1))).join('') + T(150, 200, '°C', { c: gris, s: 32 }) + Fl(R.X(20.1), 410, R.X(20.1), 268, violet) + T(R.X(20.1), 455, 'mean: 20.10', { c: violet, s: 44 }) + T(400, 535, 'true μ: unknown', { c: rouge, s: 44 });
}
{
  const R = repere(0, 4, 0, 0.05, { x: 120, y: 100, l: 620, h: 380 });
  A['20-biais'] = titre('mean of the estimated variances') + [2, 5, 10].map((n, i) => barre(R, i * 1.33 + 0.12, i * 1.33 + 0.62, (0.04 * (n - 1)) / n, peche, rouge) + barre(R, i * 1.33 + 0.64, i * 1.33 + 1.14, 0.04, menthe, vert) + T(R.X(i * 1.33 + 0.63), 525, `n = ${n}`, { s: 38 })).join('') + R.axes + Lg(R.X(0), R.Y(0.04), R.X(4), R.Y(0.04), encre, 5, '14 12') + T(118, R.Y(0.04) - 12, 'true: 0.04 °C²', { ...S, s: 36 }).replace('x="118"', 'x="135"') + T(108, R.Y(0) + 6, '0', G) + Bx(120, 550, 36, 30, peche, rouge, 4) + T(168, 577, 'divide by n', { ...S, c: rouge, s: 34 }) + Bx(430, 550, 36, 30, menthe, vert, 4) + T(478, 577, 'by n − 1', { ...S, c: vert, s: 34 });
}
{
  const R = repere(19.68, 20.32, 0, 4.9, { x: 60, y: 100, l: 680, h: 260 });
  const s = 0.2 / Math.sqrt(5), g = (x) => densiteNormale(x, 20, s), d = 1.96 * s;
  A['21-intervalle'] = titre('turn the bell around') + aire(R, g, 20 - d, 20 + d, lilas) + sol(R, 19.68, 20.32) + courbe(R, g, 19.68, 20.32, violet) + T(R.X(20), 270, '95%', { c: violet, s: 44 }) + Lg(R.X(20), 300, R.X(20), 500, rouge, 5, '12 12') + T(R.X(20) - 12, 412, 'μ', { ...G, c: rouge, s: 46 }) + Lg(R.X(20.1 - d), 480, R.X(20.1 + d) - 0, 480, bleu, 10) + [20.1 - d, 20.1 + d].map((v) => Lg(R.X(v), 460, R.X(v), 500, bleu, 8)).join('') + Pt(R.X(20.1), 480, encre, 14) + T(R.X(20.1 - d), 545, '19.92', { c: bleu, s: 36 }) + T(R.X(20.1), 545, '20.10', { s: 36 }) + T(R.X(20.1 + d), 545, '20.28', { c: bleu, s: 36 }) + T(R.X(20.1) + 10, 445, 'mean ± 0.18 °C', { ...S, s: 36 });
}
{
  // Les vingt premières séries du simulateur « intervalles » pour n = 5, sans choix ; σ connu, donc longueur constante.
  const h = generateur(GRAINE + 5), d = (1.96 * 0.2) / Math.sqrt(5);
  const l = Array.from({ length: 20 }, () => { const m = Array.from({ length: 5 }, () => mesurer(h)).reduce((a, b) => a + b, 0) / 5; return { bas: m - d, haut: m + d, contient: Math.abs(m - 20) <= d }; });
  if (l.filter((k) => !k.contient).length !== 1) throw new Error('carte 22 : un seul raté attendu');
  const R = repere(19.4, 20.6, 0, 1, { x: 60, y: 0, l: 680, h: 100 });
  A['22-interpretation'] = titre('20 batches, 20 intervals') + l.map((k, i) => Lg(R.X(k.bas), 98 + i * 20, R.X(k.haut), 98 + i * 20, k.contient ? '#7ea8f0' : rouge, k.contient ? 7 : 10)).join('') + Lg(R.X(20), 82, R.X(20), 494, encre, 5, '12 10') + T(R.X(20), 532, 'μ = 20.0 °C') + T(400, 582, 'μ stays; the intervals move, one misses', { c: rouge, s: 36 });
}
A['23-couverture'] = titre('replace σ by s: still 95%?') + T(400, 145, 'mean ± 1.96 · s / √n', { c: violet, s: 46 }) + [['n = 30', 30, '94%', 0.94], ['n = 3', 3, '?', 0]].map(([t, n, p, v], i) => {
  const y = 215 + i * 165, pas = n === 30 ? 15.5 : 60;
  return T(50, y + 45, t, { ...S, s: 40 }) + suite(0, n - 1, n - 1, (k) => Pt(220 + (k % 15) * (n === 30 ? 24 : pas), y + 18 + Math.floor(k / 15) * 32, bleu, n === 30 ? 9 : 14)).join('') + (v ? T(690, y + 55, p, { c: vert, s: 60 }) : T(690, y + 55, p, { c: rouge, s: 76 }));
}).join('') + T(400, 560, 'share of intervals that contain μ', { c: gris, s: 36 });
{
  const R = repere(-4.6, 4.6, 0, 0.42, { x: 60, y: 110, l: 680, h: 370 });
  A['24-student'] = titre('few readings, heavier tails') + aire(R, t4, -4.6, -2.776, '#e59a7e') + aire(R, t4, 2.776, 4.6, '#e59a7e') + sol(R, -4.6, 4.6) + courbe(R, N, -4.6, 4.6, gris, 5) + courbe(R, t4, -4.6, 4.6, bleu, 7) + [-1.96, 1.96].map((v) => Lg(R.X(v), 465, R.X(v), 495, gris, 5)).join('') + [-2.776, 2.776].map((v) => Lg(R.X(v), 455, R.X(v), 495, rouge, 6)).join('') + T(R.X(1.75), 535, '1.96', { c: gris, s: 36 }) + T(R.X(3), 535, '2.78', { c: rouge, s: 36 }) + T(R.X(0.95), 180, 'normal bell', { ...S, c: gris, s: 38 }) + T(R.X(1.6), 330, 'Student, n = 5', { ...S, c: bleu, s: 38 }) + T(400, 582, 'gap to μ, in units of s / √n', { c: gris, s: 32 });
}
{
  const f = (x) => (x * Math.exp(-x / 2)) / 4;
  const R = repere(0, 15, 0, 0.2, { x: 70, y: 100, l: 660, h: 290 });
  const X = (v) => 90 + v * 1050;
  A['25-khi-deux'] = titre('chi-squared, 4 degrees of freedom', 40) + aire(R, f, 0, 0.484, '#e59a7e') + aire(R, f, 11.143, 15, '#e59a7e') + sol(R, 0, 15) + courbe(R, f, 0, 15, bleu, 7) + T(R.X(0.484) + 6, 430, '0.48', { c: rouge, s: 34 }) + T(R.X(11.143), 430, '11.14', { c: rouge, s: 34 }) + T(R.X(4), R.Y(0.05), '95%', { c: bleu, s: 44 }) + Lg(X(0.112), 500, X(0.538), 500, violet, 10) + Pt(X(0.187), 500, encre, 14) + T(X(0.112), 552, '0.11', { c: violet, s: 34 }) + T(X(0.187) + 6, 552, 's = 0.19', { ...S, s: 34, a: 'start' }).replace(`x="${r(X(0.187) + 6)}"`, `x="${r(X(0.187) - 20)}"`) + T(X(0.538), 552, '0.54 °C', { c: violet, s: 34 }) + T(400, 592, 'range for σ', { c: violet, s: 30 });
}
A['26-combien'] = titre('how many readings for this margin?', 40) + [['± 0.1 °C', 16], ['± 0.05 °C', 62], ['± 0.02 °C', 385], ['± 0.01 °C', 1537]].map(([t, n], i) => {
  const y = 110 + i * 105;
  return T(265, y + 48, t, { ...G, s: 38 }) + Bx(290, y, Math.max(4, n * 0.24), 70, lilas, violet, 2) + T(290 + Math.max(4, n * 0.24) + 18, y + 50, n.toLocaleString('en'), { ...S, c: violet, s: 44 });
}).join('') + T(400, 575, 'half the margin: four times the work', { s: 38 });

// --- Chapitre 5 ---
A['27-hypothese'] = titre('is this sensor shifted?') + T(400, 130, 'mean of 5 readings: 20.10 °C', { c: violet, s: 42 }) + Fl(330, 155, 230, 235, gris) + Fl(470, 155, 570, 235, gris) + boite(45, 245, 340, 110, 'H₀: μ = 20.0', vert, menthe, 42) + boite(415, 245, 340, 110, 'μ is not 20.0', rouge, peche, 42) + T(215, 410, 'just chance?', { c: vert, s: 38 }) + T(585, 410, 'a real shift?', { c: rouge, s: 38 }) + T(400, 520, 'start from H₀, look for a clash', { s: 42 });
{
  const R = repere(-4.2, 4.2, 0, 0.4, { x: 60, y: 110, l: 680, h: 360 });
  A['28-valeur-p'] = titre('if H₀ is true, how rare is this T?', 40) + aire(R, t4, -4.2, -1.195, '#e59a7e') + aire(R, t4, 1.195, 4.2, '#e59a7e') + sol(R, -4.2, 4.2) + courbe(R, t4, -4.2, 4.2, bleu, 7) + Lg(R.X(1.195), R.Y(0), R.X(1.195), R.Y(0.26), encre, 6) + T(R.X(1.195), 512, '1.2', { s: 38 }) + T(R.X(-1.195), 512, '−1.2', { s: 38 }) + T(R.X(1.35), R.Y(0.265), 'our T', { ...S, s: 38 }) + T(R.X(2.7), R.Y(0.1), '15%', { c: rouge, s: 42 }) + T(R.X(-2.7), R.Y(0.1), '15%', { c: rouge, s: 42 }) + T(400, 575, 'p = 15% + 15% = 0.30', { c: rouge, s: 44 });
}
A['29-pas-ca'] = titre('1,000 tests, threshold 5%') + boite(50, 100, 330, 80, '900 not shifted', vert, menthe, 36) + boite(420, 100, 330, 80, '100 shifted', rouge, peche, 36) + Fl(215, 188, 215, 270, gris) + Fl(585, 188, 585, 270, gris) + T(235, 242, '5%', { ...S, s: 34 }) + T(605, 242, '80%', { ...S, s: 34 }) + boite(50, 280, 330, 100, '45 alarms', vert, '#fff', 44) + boite(420, 280, 330, 100, '80 alarms', rouge, '#fff', 44) + T(400, 465, '45 of 125 alarms are false', { s: 44 }) + T(400, 535, '36%, not 5%', { c: rouge, s: 54 });
A['30-deux-erreurs'] = titre('two ways to be wrong') + T(385, 130, 'H₀ true', { c: vert, s: 38 }) + T(640, 130, 'H₀ false', { c: rouge, s: 38 }) + T(250, 235, 'reject', { ...G, s: 38 }) + T(250, 415, 'keep', { ...G, s: 38 }) + [[265, 150, 'false alarm', 'type I', 0], [520, 150, 'found', '', 1], [265, 330, 'fine', '', 1], [520, 330, 'missed', 'type II', 0]].map(([x, y, t, u, ok]) => Bx(x, y, 240, 165, ok ? menthe : peche, ok ? vert : rouge) + (ok ? coche(x + 120, y + 82) : T(x + 120, y + 75, t, { c: rouge, s: 38 }) + T(x + 120, y + 122, u, { s: 36 }))).join('') + T(400, 560, 'the threshold limits type I only', { s: 38 });
{
  const cas = (n, y0, p) => {
    const s = 0.2 / Math.sqrt(n), h = n === 5 ? 5 : 12.5, R = repere(19.75, 20.35, 0, h, { x: 60, y: y0, l: 480, h: 165 });
    const [g0, g1] = [20, 20.1].map((m) => (x) => densiteNormale(x, m, s)), c = 20 + 1.96 * s;
    return aire(R, g1, c, 20.35, '#e59a7e') + sol(R, 19.75, 20.35) + courbe(R, g0, 19.75, 20.35, vert, 6) + courbe(R, g1, 19.75, 20.35, rouge, 6) + Lg(R.X(c), R.Y(0) + 8, R.X(c), R.Y(h), encre, 5, '10 10') + T(570, y0 + 65, `n = ${n}`, { ...S, s: 40 }) + T(570, y0 + 125, p, { ...S, c: rouge, s: 52 });
  };
  A['31-puissance'] = titre('a real shift of 0.1 °C: seen or not?', 40) + cas(5, 95, '20%') + cas(32, 310, '81%') + T(60, 540, 'no shift', { ...S, c: vert, s: 36 }) + T(260, 540, 'shift of 0.1 °C', { ...S, c: rouge, s: 36 }) + T(535, 540, 'dashes: threshold', { ...S, s: 28 }) + T(400, 588, 'coloured: the shift is detected', { c: gris, s: 32 });
}
{
  const X = (v) => 400 + v * 1000;
  A['32-absence'] = titre('p = 0.30 does not prove “no shift”', 40) + Lg(X(-0.132), 260, X(0.332), 260, bleu, 14) + [-0.132, 0.332].map((v) => Lg(X(v), 230, X(v), 290, bleu, 10)).join('') + Pt(X(0.1), 260, encre, 16) + T(400, 185, 'shifts that fit the data (95% interval)', { c: bleu, s: 36 }) + Lg(90, 370, 760, 370, encre, 4) + [[-0.13, '−0.13'], [0, '0'], [0.1, '+0.10'], [0.33, '+0.33']].map(([v, t]) => Lg(X(v), 358, X(v), 382, encre, 5) + T(X(v), 425, t, { s: 34 })).join('') + T(400, 475, 'shift (°C)', { c: gris, s: 32 }) + T(400, 560, 'zero fits, 0.3 °C fits too', { c: rouge, s: 44 });
}
{
  const R = repere(0, 40, 0, 1, { x: 130, y: 110, l: 610, h: 370 });
  const g = (k) => 1 - 0.95 ** k;
  A['33-repetes'] = titre('test again and again', 44) + R.axes + courbe(R, g, 0, 40, rouge, 8) + [[1, '1 test: 5%', 26, 4], [20, '20 tests: 64%', 24, 34]].map(([k, t, dx, dy]) => Pt(...R.p(k, g(k)), encre, 13) + T(R.X(k) + dx, R.Y(g(k)) + dy, t, { ...S, s: 40 })).join('') + T(118, R.Y(1) + 12, '100%', { ...G, s: 32 }) + T(118, R.Y(0) + 4, '0', { ...G, s: 34 }) + [20, 40].map((k) => T(R.X(k), 528, `${k}`)).join('') + T(435, 580, 'independent tests, all with H₀ true', { c: gris, s: 32 }) + T(R.X(1), 165, 'at least one false alarm', { ...S, c: rouge, s: 36 });
}
{
  const X = (v) => 130 + (v - 20) * 5400;
  A['34-minuscule'] = titre('10,000 readings, mean 20.01 °C') + Lg(60, 260, 740, 260, encre, 4) + Lg(X(20.01 - 0.0039), 260, X(20.01 + 0.0039), 260, violet, 16) + Pt(X(20.01), 260, encre, 13) + [[20, '20.00'], [20.1, '20.10']].map(([v, t]) => Lg(X(v), 242, X(v), 278, encre, 6) + T(X(v), 325, t, { s: 36 })).join('') + T(X(20.01) + 5, 215, '+0.01 °C: detected', { ...S, c: violet, s: 40 }) + Fl(400, 375, X(20), 375, bleu, 6) + Fl(400, 375, X(20.1), 375, bleu, 6) + T(400, 430, 'one display step: 0.1 °C', { c: bleu, s: 38 }) + T(400, 510, 'p = 0.0000006', { c: rouge, s: 44 }) + T(400, 575, 'detected, but too small to matter', { s: 38 });
}
export default A;
