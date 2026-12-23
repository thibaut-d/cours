import { encre, bleu, ciel, r, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas } from './outils.mjs';
import { aireNormale, binomiale, densiteNormale as f, detecteur, generateur, poisson, TAUX, tirages } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

/** Une file d’arrivées ordinaire, douze clients en 15 min comme en moyenne. */
const GRAINE_FILE = 189;

// Couleurs : capteur en bleu, guichet en vert, pannes en rouge, autres exemples en violet.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const F = (x) => 0.5 + aireNormale(20, x);
const survie = (t) => Math.exp(-TAUX * t);
/** Barre verticale posée sur l’axe, de x0 à x1. */
const barre = (R, x0, x1, y, fond, bord) => (y > 0 ? Bx(R.X(x0), R.Y(y), R.X(x1) - R.X(x0), R.Y(0) - R.Y(y), fond, bord, 0) : '');
const aire = (R, g, a, b, fond) => `<path d="M${r(R.X(a))} ${r(R.Y(0))}L${suite(a, b, 80, (x) => R.p(x, g(x)).map(r).join(' ')).join('L')}L${r(R.X(b))} ${r(R.Y(0))}Z" fill="${fond}"/>`;
const courbe = (R, g, a, b, c = bleu, e = 7) => Ch(suite(a, b, 120, (x) => R.p(x, g(x))), c, e);
const sol = (R, a, b) => Lg(R.X(a), R.Y(0), R.X(b), R.Y(0), gris, 4);
const rond = (x, y, k, fond, bord) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${fond}" stroke="${bord}" stroke-width="4"/>`;

// --- Chapitre 1 ---
{
  const X = (v) => 90 + (v - 19.4) * 517;
  A['01-variable-aleatoire'] = T(400, 62, 'same room, three readings', { s: 42 }) +
    [[20.1, 1], [19.8, 2], [20.3, 3]].map(([v, i]) => Lg(90, 93 + i * 72, X(v) - 22, 93 + i * 72, clair, 4) + Pt(X(v), 93 + i * 72, bleu, 15) + T(X(v) + 28, 105 + i * 72, v.toFixed(1), { ...S, c: bleu, s: 40 })).join('') +
    T(176, 396, 'next', { ...G, c: violet, s: 36 }) + Bx(X(19.6), 350, X(20.4) - X(19.6), 66, lilas, violet, 33) + T(X(20), 398, '?', { c: violet, s: 50 }) +
    Lg(X(19.4), 470, X(20.6), 470, encre, 5) + [19.6, 20, 20.4].map((v) => Lg(X(v), 458, X(v), 482, encre, 5) + T(X(v), 530, v.toFixed(1))).join('') + T(X(20), 580, 'temperature (°C)', { c: gris, s: 30 });
}
{
  const h = generateur(7);
  const R = repere(0, 3, 0, 0.5, { x: 130, y: 110, l: 610, h: 370 });
  const pts = [];
  let c = 0;
  for (let i = 1; i <= 1000; i++) {
    c += h() < 0.2 ? 1 : 0;
    if (i >= 5) pts.push(R.p(Math.log10(i), c / i));
  }
  A['02-probabilite'] = R.axes + Lg(R.X(0), R.Y(0.2), R.X(3), R.Y(0.2), rouge, 5, '14 12') + Ch(pts, vert, 6) + T(118, R.Y(0.2) + 12, '0.2', { ...G, c: rouge, s: 40 }) + T(118, R.Y(0) + 4, '0', G) + T(118, R.Y(0.5) + 12, '0.5', G) +
    ['1', '10', '100', '1,000'].map((t, i) => Lg(R.X(i), 480, R.X(i), 494, gris, 4) + T(R.X(i) - (i === 3 ? 10 : 0), 532, t)).join('') + T(435, 580, 'customers seen', { c: gris, s: 32 }) + T(400, 60, 'share of customers without papers', { c: vert, s: 38 });
}
{
  const R = repere(-0.6, 2.6, 0, 0.6, { x: 60, y: 130, l: 680, h: 350 });
  A['03-loi-discrete'] = sol(R, -0.6, 2.6) + [0.5, 0.3, 0.2].map((p, k) => barre(R, k - 0.32, k + 0.32, p, menthe, vert) + T(R.X(k), R.Y(p) - 18, p.toFixed(1), { c: vert, s: 46 }) + T(R.X(k), 532, `${k}`, { s: 42 })).join('') +
    T(400, 62, 'all the values, all the chances', { s: 42 }) + T(R.X(1.75), 200, '0.5 + 0.3 + 0.2 = 1', { s: 38 }) + T(400, 582, 'documents to print', { c: gris, s: 32 });
}
{
  const t = tirages(1, 1000);
  const R = repere(19.2, 20.8, 0, 2.3, { x: 110, y: 120, l: 640, h: 370 });
  A['04-histogramme'] = R.axes + t.comptes.map((c, i) => barre(R, 19.2 + i / 10, 19.3 + i / 10, c / 1000 / 0.1, ciel, bleu)).join('') + courbe(R, f, 19.2, 20.8, rouge, 6) +
    [1, 2].map((v) => T(98, R.Y(v) + 12, `${v}`, { ...G, s: 38 })).join('') + [19.4, 20, 20.6].map((v) => T(R.X(v), 540, v.toFixed(1))).join('') + T(430, 585, 'temperature (°C)', { c: gris, s: 30 }) +
    T(400, 45, 'share of readings, per °C', { s: 38 }) + T(R.X(20.22), R.Y(1.95), 'smooth curve f', { ...S, c: rouge, s: 34 }) + T(R.X(19.24), R.Y(1.6), '1,000', { ...S, c: bleu, s: 36 }) + T(R.X(19.24), R.Y(1.33), 'readings', { ...S, c: bleu, s: 36 });
}
{
  const R = repere(19.3, 20.7, 0, 2.1, { x: 60, y: 120, l: 680, h: 370 });
  A['05-densite'] = aire(R, f, 20, 20.2, '#9cc0ff') + sol(R, 19.3, 20.7) + courbe(R, f, 19.3, 20.7) + Lg(R.X(20), R.Y(0), R.X(20), R.Y(f(20)), bleu, 4) + Lg(R.X(20.2), R.Y(0), R.X(20.2), R.Y(f(20.2)), bleu, 4) +
    T(R.X(20.1), R.Y(0.75), '34%', { s: 40 }) + T(R.X(20) - 8, 540, '20.0', { s: 40 }) + T(R.X(20.2) + 14, 540, '20.2', { s: 40 }) + T(400, 60, 'probability = area', { s: 46 }) + T(R.X(19.35), R.Y(1.6), 'density f', { ...S, c: bleu, s: 40 }) + T(400, 588, 'temperature (°C)', { c: gris, s: 30 });
}
{
  const R = repere(19.3, 20.7, 0, 2.3, { x: 110, y: 120, l: 640, h: 370 });
  A['06-plus-que-un'] = aire(R, f, 19.3, 20.7, ciel) + R.axes + Lg(R.X(19.3), R.Y(1), R.X(20.7), R.Y(1), gris, 4, '12 12') + courbe(R, f, 19.3, 20.7) + Pt(...R.p(20, f(20)), rouge, 14) + T(98, R.Y(1) + 12, '1', { ...G, s: 42 }) + T(98, R.Y(2) + 12, '2', { ...G, s: 42 }) + T(98, R.Y(0) + 6, '0', { ...G, s: 42 }) +
    T(R.X(20) + 26, R.Y(2.02), '1.99 per °C', { ...S, c: rouge, s: 42 }) + T(R.X(20), R.Y(0.42), 'area = 1', { c: bleu, s: 48 }) + [19.6, 20, 20.4].map((v) => T(R.X(v), 540, v.toFixed(1))).join('') + T(400, 60, 'height above 1, area equal to 1', { s: 42 }) + T(430, 586, 'temperature (°C)', { c: gris, s: 30 });
}
{
  const un = (x0, l, a, b, t, p) => {
    const R = repere(19.7, 20.5, 0, 2.1, { x: x0, y: 150, l: 220, h: 250 });
    return aire(R, f, a, b, '#e59a7e') + sol(R, 19.7, 20.5) + courbe(R, f, 19.7, 20.5, bleu, 5) + Lg(R.X((a + b) / 2), R.Y(0), R.X((a + b) / 2), R.Y(f(20.1)), rouge, Math.max(2, l)) + T(x0 + 110, 455, t, { s: 36 }) + T(x0 + 110, 520, p, { c: rouge, s: 44 });
  };
  A['07-valeur-exacte'] = T(400, 70, 'thinner band around 20.1, less chance', { s: 38 }) + un(30, 0, 20.05, 20.15, '0.1 °C wide', '17%') + un(290, 0, 20.095, 20.105, '0.01 °C wide', '1.8%') + un(550, 0, 20.1, 20.1, 'width 0', '0');
}
{
  const R = repere(19.3, 20.7, 0, 1.05, { x: 120, y: 110, l: 630, h: 380 });
  const v = F(20.2);
  A['08-repartition'] = R.axes + Lg(R.X(19.3), R.Y(1), R.X(20.7), R.Y(1), clair, 4) + courbe(R, F, 19.3, 20.7, violet, 8) + Ch([R.p(20.2, 0), R.p(20.2, v), R.p(19.3, v)], rouge, 5, '12 12') + Pt(...R.p(20.2, v), rouge, 14) + T(108, R.Y(v) + 18, v.toFixed(2), { ...G, c: rouge, s: 38 }) + T(108, R.Y(1) + 2, '1', { ...G, s: 38 }) + T(108, R.Y(0.5) + 12, '0.5', { ...G, s: 38 }) + T(108, R.Y(0) + 6, '0', { ...G, s: 38 }) +
    T(R.X(20.2), 540, '20.2', { c: rouge, s: 38 }) + T(R.X(19.6), 540, '19.6') + T(R.X(20.02), R.Y(0.25), 'F', { ...S, c: violet, s: 60 }) + T(400, 58, 'chance of reading x or less', { s: 42 }) + T(435, 586, 'x (°C)', { c: gris, s: 30 });
}

// --- Chapitre 2 ---
{
  const X = (v) => 150 + v * 250;
  A['09-esperance'] = T(400, 62, 'where does it balance?', { s: 44 }) + Bx(90, 400, 620, 18, encre, 'none', 4) + [0.5, 0.3, 0.2].map((p, k) => Bx(X(k) - 50, 400 - p * 480, 100, p * 480, menthe, vert, 4) + T(X(k), 400 - p * 480 - 16, p.toFixed(1), { c: vert, s: 40 })).join('') +
    [0, 1, 2].map((k) => T(X(k), 392, `${k}`, { s: 36 })).join('') + `<path d="M${X(0.7)} 420L${X(0.7) - 40} 490H${X(0.7) + 40}Z" fill="${rouge}"/>` + T(X(0.7), 545, 'μ = 0.7 documents', { c: rouge, s: 44 });
}
{
  const R = repere(19.3, 20.7, 0, 2.1, { x: 60, y: 120, l: 680, h: 320 });
  A['10-esperance-continue'] = aire(R, f, 19.3, 20.7, ciel) + courbe(R, f, 19.3, 20.7) + Bx(60, 440, 680, 16, encre, 'none', 4) + `<path d="M400 458L360 525H440Z" fill="${rouge}"/>` + T(400, 575, 'μ = 20.0 °C', { c: rouge, s: 44 }) + T(400, 62, 'the balance point of the area', { s: 42 }) + T(R.X(19.36), R.Y(1.3), 'density f', { ...S, c: bleu, s: 38 }) + Lg(400, R.Y(0) - 4, 400, R.Y(f(20)), rouge, 4, '10 12');
}
{
  const R = repere(17, 23, 0, 2.1, { x: 60, y: 120, l: 680, h: 370 });
  const g = (x) => f(x, 20, 1);
  A['11-dispersion'] = aire(R, g, 17, 23, lilas) + sol(R, 17, 23) + courbe(R, g, 17, 23, violet, 7) + courbe(R, f, 19.1, 20.9, bleu, 7) + T(R.X(20.4), R.Y(1.6), 'sensor A', { ...S, c: bleu, s: 42 }) + T(R.X(21.25), R.Y(0.42), 'sensor B', { ...S, c: violet, s: 42 }) + [18, 20, 22].map((v) => T(R.X(v), 540, `${v}`, { s: 40 })).join('') + T(400, 60, 'same mean, not the same trust', { s: 42 }) + T(400, 586, 'temperature (°C)', { c: gris, s: 30 });
}
{
  const X = (v) => 110 + v * 240;
  A['12-variance'] = T(400, 58, 'gap to the mean, then square it', { s: 40 }) + Lg(80, 480, 740, 480, gris, 4) + [0, 2, 1].map((k) => {
    const c = Math.abs(k - 0.7) * 240, x = Math.min(X(k), X(0.7));
    return k === 1 ? Bx(x, 480 - c, c, c, peche, rouge, 0) : Bx(x, 480 - c, c, c, k ? lilas : menthe, k ? violet : vert, 0);
  }).join('') + Lg(X(0.7), 150, X(0.7), 500, encre, 5, '12 12') + T(X(0.7), 540, '0.7', { s: 38 }) + [0, 1, 2].map((k) => T(X(k), 540, `${k}`, { s: 38 })).join('') +
    T(X(0.35), 405, '0.49', { c: vert, s: 40 }) + T(X(0.7) + 36, 462, '0.09', { c: rouge, s: 28 }) + T(X(1.5), 300, '1.69', { c: violet, s: 46 }) + T(110, 140, 'mean: 0.7', { ...S, s: 36 });
}
{
  const R = repere(19.3, 20.7, 0, 2.1, { x: 60, y: 120, l: 680, h: 330 });
  A['13-ecart-type'] = aire(R, f, 19.8, 20.2, ciel) + sol(R, 19.3, 20.7) + courbe(R, f, 19.3, 20.7) + Lg(R.X(20), R.Y(0), R.X(20), R.Y(f(20)), gris, 4, '10 12') + Fl(R.X(20), R.Y(f(20.2)), R.X(20.2), R.Y(f(20.2)), rouge) + T(R.X(20.23), R.Y(f(20.2)) + 4, 'σ = 0.2 °C', { ...S, c: rouge, s: 42 }) +
    [19.8, 20, 20.2].map((v) => T(R.X(v), 500, v.toFixed(1), { s: 38 })).join('') + T(400, 60, 'back to degrees: the square root', { s: 42 }) + T(400, 565, 'variance 0.04 °C², σ = √0.04 = 0.2 °C', { s: 36 });
}

// --- Chapitre 3 ---
A['14-formes'] = T(400, 66, 'which shape for the waits?', { s: 44 }) + [
  ['a hump', [1, 3, 6, 6, 3, 1]], ['all equal', [4, 4, 4, 4, 4, 4]], ['going down', [8, 5, 3.2, 2, 1.3, 0.8]],
].map(([t, h], i) => h.map((v, k) => Bx(45 + i * 250 + k * 35, 420 - v * 34, 35, v * 34, lilas, violet, 0)).join('') + Lg(35 + i * 250, 420, 265 + i * 250, 420, gris, 4) + T(150 + i * 250, 475, t, { c: violet, s: 38 })).join('') + T(400, 555, 'mean wait: 1.25 min', { c: vert, s: 40 });
{
  const R = repere(-0.08, 0.08, 0, 13, { x: 100, y: 110, l: 650, h: 370 });
  A['15-uniforme'] = Bx(R.X(-0.05), R.Y(10), R.X(0.05) - R.X(-0.05), R.Y(0) - R.Y(10), ciel, bleu, 0) + sol(R, -0.08, 0.08) + T(425, R.Y(4.6), 'area = 0.1 × 10 = 1', { s: 40 }) + T(R.X(-0.05) - 14, R.Y(10) + 16, '10 per °C', { ...G, c: bleu, s: 34 }) + T(R.X(-0.05), 530, '−0.05', { s: 38 }) + T(R.X(0), 530, '0', { s: 38 }) + T(R.X(0.05), 530, '0.05', { s: 38 }) + T(425, 580, 'rounding error (°C)', { c: gris, s: 32 }) + T(400, 60, 'every error, equally likely', { s: 42 });
}
{
  const n = (x, y, t, c, fo) => boite(x, y, 130, 66, t, c, fo, 32);
  A['16-independance'] = T(400, 56, 'two independent customers', { s: 42 }) + Pt(60, 315, encre, 12) + Lg(60, 315, 195, 190, vert, 6) + Lg(60, 315, 195, 440, rouge, 6) + n(200, 157, 'papers', vert, menthe) + n(200, 407, 'none', rouge, peche) +
    [[190, 125, 255, '0.64', '0.16'], [440, 375, 505, '0.16', '0.04']].map(([y, a, b, ca, cb]) => Lg(332, y, 445, a, vert, 6) + Lg(332, y, 445, b, rouge, 6) + n(450, a - 33, ca, vert, menthe) + n(450, b - 33, cb, rouge, peche)).join('') +
    T(100, 235, '0.8', { c: vert, s: 34 }) + T(100, 415, '0.2', { c: rouge, s: 34 }) + T(600, 517, 'both lack', { ...S, c: rouge, s: 38 });
}
{
  const R = repere(-0.7, 8.7, 0, 0.34, { x: 60, y: 120, l: 680, h: 360 });
  A['17-binomiale'] = sol(R, -0.7, 8.7) + suite(0, 8, 8, (k) => barre(R, k - 0.38, k + 0.38, binomiale(10, 0.2, k), k === 2 ? '#8fdcc4' : menthe, vert)).join('') + T(R.X(2), R.Y(binomiale(10, 0.2, 2)) - 14, '30%', { c: vert, s: 42 }) + T(R.X(0), R.Y(binomiale(10, 0.2, 0)) - 14, '11%', { c: vert, s: 36 }) + suite(0, 8, 8, (k) => T(R.X(k), 528, `${k}`, { s: 36 })).filter((_, k) => k % 2 === 0).join('') + T(400, 58, 'ten customers, each 20%', { s: 42 }) + T(400, 580, 'customers without papers', { c: gris, s: 32 });
}
{
  const R = repere(-0.7, 11.7, 0, 0.22, { x: 60, y: 120, l: 680, h: 360 });
  A['18-poisson'] = sol(R, -0.7, 11.7) + suite(0, 11, 11, (k) => barre(R, k - 0.38, k + 0.38, poisson(4, k), k === 4 ? '#8fdcc4' : menthe, vert)).join('') + T(R.X(4), R.Y(poisson(4, 4)) - 14, '20%', { c: vert, s: 40 }) + T(R.X(0) + 4, R.Y(poisson(4, 0)) - 14, '2%', { c: vert, s: 36 }) + [0, 2, 4, 6, 8, 10].map((k) => T(R.X(k), 528, `${k}`, { s: 36 })).join('') + T(400, 58, '5 minutes at the counter, mean 4', { s: 40 }) + T(400, 580, 'customers arriving', { c: gris, s: 32 });
}
{
  const ligne = (y, n, t, ok) => Lg(60, y, 560, y, encre, 5) + suite(0, 500, n, (d) => Lg(60 + d, y - 18, 60 + d, y + 18, n > 60 ? clair : gris, n > 60 ? 3 : 4)).join('') + [48, 190, 236, 421].map((d) => Pt(60 + d, y, vert, 12)).join('') + T(585, y + 13, t, { ...S, c: vert, s: 40 });
  A['19-limite'] = T(400, 60, 'cut 5 minutes into n slices', { s: 42 }) + T(660, 125, 'P(4)', { s: 36 }) + ligne(190, 10, '0.251') + ligne(300, 100, '0.199') + T(60, 155, 'n = 10', { ...S, s: 34 }) + T(60, 265, 'n = 100', { ...S, s: 34 }) + Lg(60, 410, 560, 410, encre, 5) + [48, 190, 236, 421].map((d) => Pt(60 + d, 410, vert, 12)).join('') + T(60, 375, 'n → ∞: Poisson', { ...S, c: violet, s: 34 }) + T(585, 423, '0.195', { ...S, c: violet, s: 40 }) + T(400, 560, 'binomial becomes Poisson', { c: violet, s: 42 });
}
{
  const g = (t) => TAUX * survie(t);
  const R = repere(0, 5.2, 0, 0.85, { x: 110, y: 110, l: 640, h: 380 });
  A['20-exponentielle'] = aire(R, g, 0, 1.25, '#8fdcc4') + aire(R, g, 1.25, 5.2, menthe) + R.axes + courbe(R, g, 0, 5.2, vert, 8) + Lg(R.X(1.25), R.Y(0), R.X(1.25), R.Y(0.62), encre, 5, '12 10') + T(R.X(1.35), R.Y(0.6), 'mean 1.25 min', { ...S, s: 40 }) + T(R.X(0.58), R.Y(0.2), '63%', { s: 42 }) + T(R.X(1.85), R.Y(0.06), '37%', { s: 40 }) + T(98, R.Y(0.8) + 12, '0.8', { ...G, s: 36 }) + T(98, R.Y(0) + 6, '0', { ...G, s: 36 }) + [1, 3, 5].map((v) => T(R.X(v), 538, `${v}`)).join('') + T(400, 58, 'short waits are the most common', { s: 40 }) + T(430, 584, 'wait (min)', { c: gris, s: 32 });
}
{
  const h = generateur(GRAINE_FILE);
  const ins = [];
  for (let t = 0; ;) { t += -Math.log(1 - h()) / TAUX; if (t >= 15) break; ins.push(t); }
  const X = (t) => 50 + t * 46.6;
  const n = [0, 1, 2].map((b) => ins.filter((t) => Math.floor(t / 5) === b).length);
  A['21-compter-attendre'] = T(400, 60, 'one line of arrivals, two questions', { s: 40 }) + [0, 1, 2].map((b) => Bx(X(5 * b) + 5, 165, 223, 110, menthe, vert, 8) + T(X(5 * b + 2.5), 240, `${n[b]}`, { c: vert, s: 54 })).join('') + T(400, 140, 'how many in 5 min? Poisson', { c: vert, s: 38 }) +
    Lg(X(0), 340, X(15), 340, encre, 5) + ins.map((t) => Pt(X(t), 340, encre, 11)).join('') + ins.slice(1).map((t, i) => (X(t) - X(ins[i]) > 14 ? Ch([[X(ins[i]) + 3, 370], [X(ins[i]) + 3, 392], [X(t) - 3, 392], [X(t) - 3, 370]], violet, 4) : '')).join('') + T(400, 452, 'how long between two? exponential', { c: violet, s: 38 }) + T(X(0), 545, '0 min', S) + T(X(15), 545, '15 min', G) + Lg(X(0), 500, X(15), 500, gris, 4) + [0, 5, 10, 15].map((v) => Lg(X(v), 488, X(v), 512, gris, 4)).join('');
}
A['22-sans-memoire'] = T(400, 62, 'the wait forgets', { s: 46 }) + [[1000, 'start'], [449, 'after 1 min'], [202, 'after 2 min']].map(([n, t], i) => {
  const y = 140 + i * 145;
  return T(50, y + 45, t, { ...S, s: 34 }) + Bx(270, y, n * 0.36, 66, menthe, vert, 6) + T(270 + n * 0.36 + 18, y + 46, n.toLocaleString('en'), { ...S, c: vert, s: 42 });
}).join('') + [0, 1].map((i) => Fl(300, 212 + i * 145, 300, 278 + i * 145, rouge) + T(325, 258 + i * 145, '45% still waiting', { ...S, c: rouge, s: 36 })).join('') + T(400, 565, 'waits longer than this, out of 1,000', { c: gris, s: 32 });
{
  const R = repere(19.3, 20.7, 0, 2.1, { x: 60, y: 120, l: 680, h: 340 });
  A['23-normale'] = aire(R, f, 19.3, 20.7, ciel) + sol(R, 19.3, 20.7) + courbe(R, f, 19.3, 20.7, bleu, 8) + Lg(R.X(20), R.Y(0), R.X(20), R.Y(f(20)), rouge, 5) + T(R.X(20), 510, 'μ: the centre', { c: rouge, s: 38 }) + Fl(R.X(20), R.Y(f(20.2)), R.X(20.2), R.Y(f(20.2)), violet) + T(R.X(20.24), R.Y(f(20.2)) - 6, 'σ: the spread', { ...S, c: violet, s: 38 }) + T(400, 60, 'a symmetric bell', { s: 46 }) + T(400, 572, '“normal” is only its name', { c: gris, s: 36 });
}
{
  const g = (t) => (t < 0 ? 0 : TAUX * survie(t));
  const cloche = (z) => f(z, 0, 1);
  const cas = [
    ['normal', '68%', bleu, '#9cc0ff', cloche, -3, 3, -1, 1, 0.42],
    ['exponential', '86%', vert, '#8fdcc4', g, 0, 6, 0, 2.5, 0.84],
    ['uniform', '58%', violet, '#cfb0e2', () => 1, 0, 1, 0.5 - 1 / Math.sqrt(12), 0.5 + 1 / Math.sqrt(12), 1.5],
  ];
  A['24-regle'] = T(400, 60, 'share within one σ of the mean', { s: 42 }) + cas.map(([n, p, c, fo, d, a, b, u, v, h], k) => {
    const R = repere(a, b, 0, h, { x: 35 + k * 255, y: 130, l: 220, h: 230 });
    const bords = k ? Lg(R.X(a), R.Y(0), R.X(a), R.Y(d(a)), c, 6) + (k === 2 ? Lg(R.X(b), R.Y(0), R.X(b), R.Y(d(b)), c, 6) : '') : '';
    return aire(R, d, u, v, fo) + sol(R, a, b) + courbe(R, d, a, b, c, 6) + bords + T(145 + k * 255, 415, n, { c, s: 36 }) + T(145 + k * 255, 485, p, { c, s: 54 });
  }).join('') + T(400, 565, '68% holds for the bell only', { c: bleu, s: 40 });
}
A['25-choisir'] = [
  ['yes / no, n tries', 'binomial', vert, menthe], ['events in a given time', 'Poisson', vert, menthe], ['wait for the next one', 'exponential', vert, menthe], ['all values equal', 'uniform', bleu, ciel], ['many small causes', 'normal', bleu, ciel],
].map(([q, l, c, fo], i) => {
  const y = 50 + i * 105;
  return T(30, y + 52, q, { ...S, s: 36 }) + Fl(430, y + 40, 498, y + 40, gris) + boite(510, y, 260, 80, l, c, fo, 38);
}).join('');

// --- Chapitre 4 ---
{
  const pt = (i, x, sans) => rond(x + (i % 10) * 33, 170 + Math.floor(i / 10) * 42, 12, i < sans ? rouge : '#fff', i < sans ? rouge : gris);
  const cinquante = suite(0, 49, 49, (i) => i);
  A['26-conditionnelle'] = T(400, 56, '100 customers, 20 without papers', { s: 40 }) + Bx(30, 135, 355, 325, menthe, vert) + Bx(415, 135, 355, 325, '#f6f8fb', clair) + T(207, 118, 'appointment', { c: vert, s: 38 }) + T(592, 118, 'no appointment', { c: gris, s: 38 }) +
    cinquante.map((i) => pt(i, 59, 5) + pt(i, 444, 15)).join('') + T(207, 432, '5 of 50: 10%', { c: rouge, s: 38 }) + T(592, 432, '15 of 50: 30%', { c: rouge, s: 38 }) + rond(265, 535, 14, rouge, rouge) + T(295, 548, 'without papers', { ...S, s: 36 });
}
{
  const g = (x, n, t, c) => suite(0, 49, 49, (i) => rond(x + (i % 10) * 32, 170 + Math.floor(i / 10) * 42, 12, i < n ? rouge : '#fff', i < n ? rouge : gris)).join('') + T(x + 144, 430, t, { c, s: 42 });
  A['27-taux-de-base'] = T(400, 62, 'same detector, two factories', { s: 42 }) + Bx(30, 125, 350, 330, '#f6f8fb', clair) + Bx(420, 125, 350, 330, '#f6f8fb', clair) + g(61, 25, '50% faulty', rouge) + g(451, 1, '2% faulty', rouge) + T(400, 530, 'the alarm sounds: is it a real fault?', { s: 38 });
}
{
  const d = detecteur(2, 5);
  A['28-compter'] = T(400, 52, 'count 1,000 pumps', { s: 42 }) + boite(300, 75, 200, 66, '1,000', encre, '#f6f8fb', 38) + Lg(340, 145, 190, 190, gris, 5) + Lg(460, 145, 610, 190, gris, 5) + boite(80, 195, 220, 72, '20 faulty', rouge, peche, 36) + boite(500, 195, 220, 72, '980 healthy', vert, menthe, 36) +
    Fl(190, 272, 190, 345, rouge) + Fl(610, 272, 610, 345, rouge) + T(210, 322, '90%', { ...S, s: 34 }) + T(630, 322, '5%', { ...S, s: 34 }) + boite(80, 350, 220, 80, `${d.vraies / 10} alarms`, rouge, peche, 38) + boite(500, 350, 220, 80, `${d.erreurs / 10} alarms`, rouge, '#fff', 38) + Lg(400, 372, 400, 408, encre, 6) + Lg(382, 390, 418, 390, encre, 6) +
    T(400, 510, `67 alarms, only 18 real`, { c: rouge, s: 44 }) + T(400, 570, '18 / 67 = 27%', { s: 42 });
}
A['29-bayes'] = T(400, 60, 'real alarms among all alarms', { s: 42 }) + Bx(60, 130, 0.018 * 10000, 110, '#e59a7e', rouge, 4) + Bx(60 + 180, 130, 0.049 * 10000, 110, '#fff', rouge, 4) + T(150, 200, '0.018', { s: 42 }) + T(485, 200, '0.049', { s: 42 }) + T(150, 290, '0.02 × 0.9', { c: rouge, s: 32 }) + T(485, 290, '0.98 × 0.05', { c: rouge, s: 34 }) + T(150, 332, 'faulty', { s: 34 }) + T(485, 332, 'healthy', { s: 34 }) +
  T(330, 445, '0.018', { s: 42 }) + Lg(200, 465, 460, 465, encre, 5) + T(330, 515, '0.018 + 0.049', { s: 38 }) + T(490, 480, '= 27%', { ...S, c: rouge, s: 52 });
{
  const b = (x, p, t, l) => Bx(x, 480 - 330 * p, 130, 330 * p, '#e59a7e', rouge, 4) + T(x + 65, 480 - 330 * p - 18, t, { c: rouge, s: 46 }) + T(x + 65, 530, l, { s: 34 });
  A['30-avant-apres'] = T(400, 60, 'each alarm updates the chance', { s: 42 }) + Lg(50, 480, 750, 480, gris, 4) + b(90, 0.02, '2%', 'before') + b(335, 0.2687, '27%', '1 alarm') + b(580, 0.8686, '87%', '2 alarms') + Fl(235, 360, 320, 330, gris) + Fl(480, 270, 565, 235, gris) + T(210, 150, 'chance of a fault', { c: rouge, s: 36 });
}

// --- Chapitre 5 ---
A['31-inverser'] = T(400, 56, 'the word “given” has a direction', { s: 40 }) + [[95, 'given a fault:', 'alarm?', 0.9, '90%'], [330, 'given an alarm:', 'fault?', 18 / 67, '27%']].map(([y, a, b, p, t], i) => T(60, y + 50, a, { ...S, s: 40 }) + T(400, y + 50, b, { ...S, c: rouge, s: 40 }) + Bx(60, y + 80, 520, 84, '#fff', rouge, 6) + Bx(60, y + 80, 520 * p, 84, '#e59a7e', rouge, 6) + T(605, y + 142, t, { ...S, c: rouge, s: 56 }) + T(60, y + 205, i ? '18 of 67 alarms' : '18 of 20 faulty pumps', { ...S, c: gris, s: 34 })).join('');
{
  const h = generateur(2026);
  const s = Array.from({ length: 100 }, () => h() < 0.5);
  const long = new Set();
  for (let i = 0, d = 0; i <= 100; i++) if (i === 100 || !s[i]) { if (i - d >= 5) for (let j = d; j < i; j++) long.add(j); d = i + 1; }
  A['32-serie-de-piles'] = T(400, 60, '100 fair flips', { s: 44 }) + s.map((p, i) => {
    const [x, y] = [48 + (i % 20) * 37, 140 + Math.floor(i / 20) * 64];
    return (long.has(i) ? Bx(x - 18, y - 26, 37, 52, '#ffc9ae', 'none', 0) : '') + rond(x, y, 13, p ? violet : '#fff', violet);
  }).join('') + rond(60, 487, 13, violet, violet) + T(84, 499, 'heads', { ...S, s: 34 }) + rond(215, 487, 13, '#fff', violet) + T(239, 499, 'tails', { ...S, s: 34 }) + Bx(355, 462, 60, 50, '#ffc9ae', 'none', 4) + T(430, 499, '5 heads in a row', { ...S, c: rouge, s: 36 }) + T(400, 572, 'the next flip is still 50%', { s: 42 });
}
{
  const R = repere(0, 1000, 0, 1, { x: 120, y: 120, l: 620, h: 360 });
  const q = 1 - 2 * (0.5 - aireNormale(20, 20.6));
  const g = (n) => 1 - q ** n;
  A['33-coincidences'] = R.axes + courbe(R, g, 0, 1000, violet, 8) + Pt(...R.p(1000, g(1000)), violet, 14) + Pt(...R.p(1, g(1)), rouge, 14) + T(R.X(1000) - 4, R.Y(0.93) + 60, '93%', { ...G, c: violet, s: 46 }) + T(R.X(90), R.Y(0.05), 'one reading: 0.3%', { ...S, c: rouge, s: 38 }) + T(108, R.Y(1) + 12, '100%', { ...G, s: 34 }) + T(98, R.Y(0) + 6, '0', { ...G, s: 34 }) + T(120, 530, '1') + T(R.X(500), 530, '500') + T(R.X(1000) - 25, 530, '1,000') + T(430, 582, 'number of readings', { c: gris, s: 32 }) + T(400, 58, 'at least one very odd reading', { s: 42 });
}
{
  const R = repere(-0.7, 11.7, 0, 0.22, { x: 60, y: 130, l: 680, h: 350 });
  A['34-moyenne-seule'] = sol(R, -0.7, 11.7) + suite(0, 11, 11, (k) => barre(R, k - 0.38, k + 0.38, poisson(4, k), k > 5 ? '#e59a7e' : menthe, k > 5 ? rouge : vert)).join('') + Lg(R.X(5.5), 130, R.X(5.5), 480, encre, 5, '12 10') + T(R.X(5.75), 175, 'more than 5:', { ...S, c: rouge, s: 40 }) + T(R.X(5.75), 225, '21% of the time', { ...S, c: rouge, s: 40 }) + [0, 2, 4, 6, 8, 10].map((k) => T(R.X(k), 528, `${k}`, { s: 36 })).join('') + T(400, 60, 'mean 4, room for 5: enough?', { s: 42 }) + T(400, 580, 'customers in 5 minutes', { c: gris, s: 32 });
}
export default A;
