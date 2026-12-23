import { readFileSync } from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, doubleFleche, r } from './outils.mjs';
import { GRILLE, SIX, effet, logVraisemblances, normale, posterieure, serie, temperature } from '../../src/lib/simulateurs/lecons/estimer-des-parametres.ts';

// Couleurs : relevés et leur vraisemblance en bleu, a priori en rouge, loi finale en violet, bonne valeur en vert.
const py = JSON.parse(readFileSync(new URL('../../src/lib/simulateurs/references/estimer-des-parametres.json', import.meta.url), 'utf8'));
const A = {};
const D = { a: 'start' }, F = { a: 'end' };
const titre = (t, s = 42) => T(400, 58, t, { s });
const legende = (t, c = gris, y = 575, s = 32) => T(400, y, t, { s, c });
const axeTau = 'time constant τ (h)';
const trace = (R, f, a, b, c = bleu, e = 7, d = '', n = 400) => Ch(suite(a, b, n, (x) => R.p(x, f(x))), c, e, d);
const aire = (R, f, a, b, c) => `<path d="M${[R.p(a, 0), ...suite(a, b, 300, (x) => R.p(x, f(x))), R.p(b, 0)].map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}"/>`;
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur]. */
const morceaux = (l, { c = gris, s = 30, a = 'middle' } = {}) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}>${t}</tspan>`).join('')}</text>`;
const gradX = (R, xs, y = 520) => morceaux(xs.map((v) => [R.X(v), y, v]));
const logs = (n) => logVraisemblances(serie(n)).at(-1);
/** Fonction de tau, ramenée à un sommet de 1. */
const lire = (x, p) => { const m = Math.max(...p), k = 1 / (x[1] - x[0]); return (v) => { const u = (v - x[0]) * k, i = Math.min(x.length - 2, Math.max(0, Math.floor(u + 1e-9))); return u < -1e-6 || u > x.length - 1 + 1e-6 ? 0 : (p[i] + (p[i + 1] - p[i]) * (u - i)) / m; }; };
const vrais = (n, dehors = 5) => { const l = logVraisemblances(serie(n), GRILLE, dehors).at(-1), m = Math.max(...l); return lire(GRILLE, [...l].map((v) => Math.exp(v - m))); };
const finale = (d, n) => { const q = posterieure(d, logs(n)); return { ...q, f: lire(q.x, q.p), sommet: Math.max(...q.p) }; };
const cloche = (m, u) => (v) => Math.exp(-(((v - m) / u) ** 2) / 2);
const Z = { x: 60, y: 118, l: 690, h: 362 };

{ // modèle de bruit
  const R = repere(0, 5.8, 13, 21, { x: 90, y: 95, l: 660, h: 385 });
  const cloches = [1, 2, 3, 4, 5].map((t) => { const m = temperature(t, 10), p = suite(m - 0.65, m + 0.65, 40, (y) => [R.X(t) + 42 * cloche(m, 0.2)(y), R.Y(y)]); return `<path d="M${[[R.X(t), R.Y(m - 0.65)], ...p, [R.X(t), R.Y(m + 0.65)]].map((q) => q.map(r).join(' ')).join('L')}Z" fill="${lilas}" stroke="${violet}" stroke-width="4"/>`; }).join('');
  A['01-modele'] = titre('reading = prediction + error') + R.axes + trace(R, (t) => temperature(t, 10), 0, 5.7, gris, 5, '14 11') + cloches + SIX.map((y, t) => Pt(...R.p(t, y), encre, 11)).join('') +
    T(R.X(1.75), R.Y(19.7), 'prediction, if τ = 10 h', { ...D, s: 34, c: gris }) + T(R.X(2.75), R.Y(18.6), 'bell of errors, σ = 0.2 °C', { ...D, s: 34, c: violet }) + T(R.X(0.25), R.Y(14.2), 'six readings', { ...D, s: 36 }) + T(24, 80, '°C', { ...D, s: 30, c: gris }) + gradX(R, [0, 1, 2, 3, 4, 5]) + legende('time (h)');
}
{ // un relevé
  const R = repere(12.2, 15.8, 0, 2.2, { x: 50, y: 145, l: 700, h: 295 }), c = (tau) => (y) => normale(y - temperature(5, tau));
  A['02-un-releve'] = titre('which τ expected 14.2 °C?') + [[8, rouge], [12, violet], [10, bleu]].map(([k, w]) => trace(R, c(k), 12.2, 15.8, w, 6)).join('') + R.axes + Lg(R.X(14.2), R.Y(0), R.X(14.2), R.Y(2.1), encre, 5, '12 10') + Pt(R.X(14.2), R.Y(c(10)(14.2)), bleu, 13) +
    T(R.X(13.03), 118, 'τ = 8 h', { s: 36, c: rouge }) + T(R.X(13.98), 118, '10 h', { s: 36, c: bleu, ...F }) + T(R.X(14.95), 118, '12 h', { s: 36, c: violet }) + T(R.X(14.2), 482, '14.2, the reading', { s: 34 }) + legende('at 5 h, τ = 10 h gives it the highest density', encre, 560, 34);
}
{ // densité ou vraisemblance
  const a = repere(13.2, 15, 0, 2.1, { x: 40, y: 170, l: 320, h: 260 }), b = repere(7.5, 13.5, 0, 2.1, { x: 440, y: 170, l: 320, h: 260 }), f = (y) => normale(y - temperature(5, 10)), g = (v) => normale(14.2 - temperature(5, v));
  A['03-vraisemblance'] = titre('same formula, two questions') + aire(a, f, 13.2, 15, lilas) + trace(a, f, 13.2, 15, violet) + a.axes + aire(b, g, 7.5, 13.5, ciel) + trace(b, g, 7.5, 13.5, bleu) + b.axes +
    T(200, 130, 'τ fixed at 10 h', { s: 36, c: violet }) + T(600, 130, 'reading fixed: 14.2 °C', { s: 34, c: bleu }) + T(200, 480, 'reading (°C)', { s: 32, c: gris }) + T(600, 480, 'τ (h)', { s: 32, c: gris }) + T(200, 555, 'area 1', { s: 40, c: violet }) + T(600, 555, 'area 2.28, not 1', { s: 40, c: bleu });
}
{ // produit de six densités
  const l = [[8, rouge, '4 · 10⁻¹⁸'], [10, bleu, '17'], [12, violet, '2 · 10⁻⁷']];
  A['04-produit'] = titre('six densities, one product') + l.map(([tau, c, p], k) => { const y = 235 + k * 135; return T(40, y - 30, `τ = ${tau} h`, { ...D, s: 36, c }) + Lg(200, y, 545, y, gris, 4) + SIX.map((v, t) => { const h = normale(v - temperature(t, tau)) * 50; return Bx(212 + t * 56, y - Math.max(h, 3), 40, Math.max(h, 3), c, 'none', 3); }).join('') + T(575, y - 30, p, { ...D, s: 40, c }); }).join('') + legende('bars: density of each reading, from 0 to 5 h', gris, 570);
}
{ // logarithme
  const l = [[5, '0', '−12,438.1'], [6, '0', '−6,665.8'], [10, '2 · 10⁷', '16.8']];
  A['05-logarithme'] = titre('100 readings, on a computer') + Bx(210, 100, 230, 380, peche, rouge) + Bx(470, 100, 290, 380, menthe, vert) + T(325, 155, 'product', { s: 36, c: rouge }) + T(615, 155, 'sum of ln', { s: 36, c: vert }) + morceaux(l.map(([t], k) => [40, 240 + k * 95, `τ = ${t} h`]), { ...D, c: encre, s: 36 }) + morceaux(l.map(([, p], k) => [325, 240 + k * 95, p]), { c: rouge, s: 38 }) + morceaux(l.map(([, , s], k) => [615, 240 + k * 95, s]), { c: vert, s: 38 }) + legende('0 = 0 hides which one is worse', encre, 560, 36);
}
{ // maximum
  const R = repere(8.5, 12, 0, 1.08, Z), f = vrais(6), m = py.maximum.tau;
  A['06-maximum'] = titre('the most plausible τ') + aire(R, f, 8.5, 12, ciel) + trace(R, f, 8.5, 12) + R.axes + Lg(R.X(m), R.Y(0), R.X(m), R.Y(1), vert, 5, '12 10') + Pt(...R.p(m, 1), vert, 14) + T(R.X(m) + 34, R.Y(0.98), '10.1 h', { ...D, s: 42, c: vert }) + T(R.X(10.65), R.Y(0.55), 'likelihood of the', { ...D, s: 34, c: bleu }) + T(R.X(10.65), R.Y(0.55) + 42, 'six readings', { ...D, s: 34, c: bleu }) + gradX(R, [9, 10, 11, 12]) + legende(axeTau);
}
{ // creux et sommet
  const S = (v) => SIX.reduce((s, y, t) => s + (y - temperature(t, v)) ** 2, 0), m = py.maximum.tau, z = (y) => ({ x: 60, y, l: 690, h: 190 }), a = repere(8, 13, 0, 3.6, z(95)), b = repere(8, 13, -45, 0, z(305));
  A['07-carres'] = titre('one valley, one peak, same τ') + trace(b, (v) => -S(v) / 0.08, 8, 13, violet) + trace(a, S, 8, 13, bleu) + Lg(a.X(m), a.Y(S(m)), a.X(m), 495, vert, 5, '12 10') + Pt(...a.p(m, S(m)), vert, 13) + Pt(...b.p(m, -S(m) / 0.08), vert, 13) + Lg(60, 495, 750, 495, gris, 4) +
    T(a.X(10.1), 175, 'sum of squares S', { s: 38, c: bleu }) + T(a.X(10.1) + 24, 445, 'ln likelihood', { ...D, s: 38, c: violet }) + T(a.X(m), 535, '10.1', { s: 34, c: vert }) + legende(axeTau, gris, 582);
}
{ // point aberrant
  const R = repere(0, 5.6, 13, 21, { x: 90, y: 95, l: 660, h: 385 }), [n, l] = py.maximum.faute;
  A['08-laplace'] = titre('one digit misread: 17.2') + R.axes + trace(R, (t) => temperature(t, n), 0, 5.5, rouge) + trace(R, (t) => temperature(t, l), 0, 5.5, bleu) + SIX.slice(0, 5).map((y, t) => Pt(...R.p(t, y), encre, 11)).join('') + `<circle cx="${r(R.X(5))}" cy="${r(R.Y(17.2))}" r="15" fill="#fff" stroke="${encre}" stroke-width="6"/>` + Pt(...R.p(5, 14.2), clair, 11) +
    T(R.X(5.45), R.Y(18.0), 'misread', { ...F, s: 34 }) + T(R.X(2.05), R.Y(19.3), 'normal noise: 13.3 h', { ...D, s: 36, c: rouge }) + T(R.X(0.3), R.Y(14.3), 'Laplace noise: 10.4 h', { ...D, s: 36, c: bleu }) + T(24, 80, '°C', { ...D, s: 30, c: gris }) + gradX(R, [0, 1, 2, 3, 4, 5]) + legende('time (h)');
}
{ // comptage
  const px = 15.2, debuts = [40, 40 + 5 * px + 12, 40 + 15 * px + 24], couleurs = [violet, rouge, bleu], fonds = [lilas, peche, ciel], [k1, k2, k3] = py.guichet.clients;
  const points = (x, l, k, c) => Array.from({ length: k }, (_, i) => { const n = Math.min(k, Math.max(2, Math.floor(l / 38))); return Pt(x + (l / n) * ((i % n) + 0.5), 185 + 38 * Math.floor(i / n), c, 11); }).join('');
  A['09-comptage'] = titre('customers at the counter') + [5, 10, 30].map((d, i) => Bx(debuts[i], 150, d * px, 180, fonds[i], couleurs[i], 10) + points(debuts[i], d * px, py.guichet.clients[i], couleurs[i])).join('') +
    morceaux([[debuts[0] + 2.5 * px, 125, k1, violet], [debuts[1] + 5 * px, 125, k2, rouge], [debuts[2] + 15 * px, 125, k3, bleu]], { s: 40 }) + morceaux([[debuts[0] + 2.5 * px, 372, '5 min'], [debuts[1] + 5 * px, 372, '10 min'], [debuts[2] + 15 * px, 372, '30 min']], { s: 32 }) + T(400, 460, `${k1 + k2 + k3} customers / 45 min`, { s: 44 }) + T(400, 535, '= 0.91 per minute', { s: 44, c: vert });
}
{ // biais
  const y = 470, h = 330;
  A['10-biais'] = titre('the best fit flatters itself') + Lg(90, y, 730, y, gris, 4) + Lg(90, y - h, 730, y - h, vert, 5, '14 11') + Bx(170, y - h * 0.8333, 170, h * 0.8333, peche, rouge, 6) + Bx(480, y - h, 170, h, ciel, bleu, 6) + T(255, y - 130, '83%', { s: 46, c: rouge }) + T(565, y - 130, '100%', { s: 46, c: bleu }) + T(255, 515, 'S / 6', { s: 40, c: rouge }) + T(565, 515, 'S / 5', { s: 40, c: bleu }) + T(410, y - h - 16, 'true variance σ²', { s: 34, c: vert }) + legende('average over 20,000 series', gris, 575);
}
{ // a priori
  const R = repere(4, 12, 0, 0.44, Z), f = (v) => normale(v - 8, 1);
  A['11-a-priori'] = titre('before any reading') + aire(R, f, 4, 12, peche) + trace(R, f, 4, 12, rouge) + R.axes + doubleFleche(R.X(7), R.X(9), R.Y(f(9)), rouge) + T(R.X(8), R.Y(0.13), 'area 1', { s: 38, c: rouge }) + T(R.X(8.9), R.Y(0.385), '8 h, std dev 1 h', { ...D, s: 32, c: rouge }) + T(R.X(4.1), R.Y(0.33), 'ten neighbouring', { ...D, s: 28 }) + T(R.X(4.1), R.Y(0.33) + 42, 'rooms', { ...D, s: 28 }) + T(24, 106, 'density (per hour)', { ...D, s: 30, c: gris }) + gradX(R, [4, 6, 8, 10, 12]) + legende(axeTau);
}
A['12-a-posteriori'] = titre('Bayes, height by height') + boite(40, 110, 320, 95, 'prior', rouge, peche, 40) + T(400, 172, '×', { s: 54 }) + boite(440, 110, 320, 95, 'likelihood', bleu, ciel, 40) + Fl(400, 215, 400, 285) + boite(150, 295, 500, 95, 'divide by the total area', gris, '#f1f5fb', 38) + Fl(400, 400, 400, 460) + boite(200, 470, 400, 95, 'posterior: area 1', violet, lilas, 40);
{ // question du simulateur
  const R = repere(5, 12, 0, 1.12, Z), f = vrais(6), g = cloche(7, 0.5);
  A['13-desaccord'] = titre('two sources disagree') + aire(R, g, 5, 12, peche) + aire(R, f, 5, 12, ciel) + trace(R, g, 5, 12, rouge) + trace(R, f, 5, 12) + R.axes + T(R.X(7), 112, 'data sheet: 7 h', { s: 34, c: rouge }) + T(R.X(10.1), 112, 'six readings: 10.1 h', { s: 34, c: bleu }) + gradX(R, [6, 8, 10, 12]) + legende('τ (h): where will the final curve be?');
}
{ // balance des précisions
  const X = (v) => 110 + (v - 8) * 235, y = 340;
  A['14-precisions'] = titre('a balance of precisions') + Lg(X(7.75), y, X(10.55), y, encre, 10) + `<path d="M${r(X(9.96))} ${y + 6}l-46 84h92Z" fill="${violet}"/>` + Bx(X(8) - 27, y - 59, 54, 54, peche, rouge, 6) + Bx(X(10.1) - 100, y - 205, 200, 200, ciel, bleu, 6) + T(X(8), y - 78, '1', { s: 44, c: rouge }) + T(X(10.1), y - 85, '13.5', { s: 52, c: bleu }) +
    T(60, 160, 'neighbouring rooms: 8 h', { ...D, s: 34, c: rouge }) + T(X(10.1) - 100, 118, 'readings: 10.1 h', { s: 34, c: bleu }) + T(X(9.96), y + 135, 'balance at 9.96 h', { s: 38, c: violet }) + legende('weight = precision, in 1/h²', gris, 560);
}
{ // MAP
  const R = repere(7, 12, 0, 25, Z), S = (v) => SIX.reduce((s, y, t) => s + (y - temperature(t, v)) ** 2, 0) / 0.04, g = (v) => (v - 8) ** 2, h = (v) => S(v) + g(v), m = posterieure(1, logs(6)).mode, id = 'c15';
  A['15-map'] = titre('misfit, plus a pull towards 8 h') + `<clipPath id="${id}"><rect x="60" y="118" width="690" height="362"/></clipPath><g clip-path="url(#${id})">` + trace(R, S, 7, 12, bleu, 6, '14 11') + trace(R, g, 7, 12, rouge, 6) + trace(R, h, 7, 12, violet, 8) + '</g>' + R.axes + Pt(...R.p(m, h(m)), violet, 14) +
    T(R.X(7.1), R.Y(3), 'pull: (τ − 8)²', { ...D, s: 34, c: rouge }) + T(R.X(10.75), R.Y(3.1), 'readings', { ...D, s: 34, c: bleu }) + T(R.X(10.03), R.Y(20.5), 'total: 9.96 h', { s: 36, c: violet }) + gradX(R, [8, 9, 10, 11, 12]) + legende(axeTau);
}
{ // a priori trop sûr, cent relevés
  const R = repere(5, 12, 0, 1.12, Z), g = cloche(7, 0.5), f = finale(2, 100).f;
  A['16-trop-sur'] = titre('sure, wrong, then corrected') + aire(R, g, 5, 12, peche) + trace(R, g, 5, 12, rouge) + trace(R, f, 9, 11, violet, 7, '', 800) + R.axes + T(R.X(7.4), 112, 'data sheet: 7 h, std dev 0.5 h', { s: 34, c: rouge }) + T(R.X(10.2), R.Y(0.55) - 42, 'final: 9.99 h', { ...D, s: 34, c: violet }) + T(R.X(10.2), R.Y(0.55), 'after 100', { ...D, s: 34, c: violet }) + T(R.X(10.2), R.Y(0.55) + 42, 'readings', { ...D, s: 34, c: violet }) + gradX(R, [6, 8, 10, 12]) + legende(axeTau);
}
{ // a priori nul
  const R = repere(4, 12, 0, 1.12, Z), f = vrais(6), g = finale(3, 6).f;
  A['17-zero'] = titre('zero stays zero') + Bx(R.X(5), R.Y(0.55), R.X(9) - R.X(5), R.Y(0) - R.Y(0.55), peche, rouge, 2) + trace(R, f, 4, 12) + Ch([...suite(8, 9, 200, (v) => R.p(v, g(v))), R.p(9, 0)], violet, 7) + R.axes + T(R.X(7), R.Y(0.32), 'prior: 5 to 9 h', { s: 34, c: rouge }) + T(R.X(10.1), 112, 'readings', { s: 34, c: bleu }) + T(R.X(8.8), R.Y(0.88), 'final curve, stuck', { ...F, s: 34, c: violet }) + T(R.X(8.8), R.Y(0.88) + 42, 'against 9 h', { ...F, s: 34, c: violet }) + gradX(R, [4, 6, 8, 10, 12]) + legende(axeTau);
}
{ // grille et trapèzes
  const q = finale(1, 6), R = repere(9, 11, 0, 1.12, Z), pas = 0.1;
  A['18-grille'] = titre('slice, multiply, add up') + suite(9, 11, 20, (v) => v).slice(0, -1).map((a, i) => `<path d="M${[R.p(a, 0), R.p(a, q.f(a)), R.p(a + pas, q.f(a + pas)), R.p(a + pas, 0)].map((p) => p.map(r).join(' ')).join('L')}Z" fill="${i % 2 ? lilas : '#fff'}" stroke="${violet}" stroke-width="3"/>`).join('') + Ch(suite(9, 11, 20, (v) => R.p(v, q.f(v))), violet, 7) + R.axes +
    T(R.X(9.03), R.Y(0.9), 'each slice:', { ...D, s: 34 }) + T(R.X(9.03), R.Y(0.9) + 42, 'a trapezium', { ...D, s: 34 }) + T(R.X(10.97), R.Y(0.9), 'then scale to', { ...F, s: 34, c: violet }) + T(R.X(10.97), R.Y(0.9) + 42, 'total area 1', { ...F, s: 34, c: violet }) + gradX(R, [9, 9.5, 10, 10.5, 11]) + legende(axeTau);
}
{ // crédibilité
  const q = finale(1, 6), R = repere(9, 11, 0, 1.12, Z);
  A['19-credibilite'] = titre('95% of the area') + aire(R, q.f, q.bas, q.haut, lilas) + trace(R, q.f, 9, 11, violet) + R.axes + Lg(R.X(q.bas), R.Y(0), R.X(q.bas), R.Y(0.5), violet, 5, '12 10') + Lg(R.X(q.haut), R.Y(0), R.X(q.haut), R.Y(0.5), violet, 5, '12 10') + T(R.X(9.97), R.Y(0.4), '95%', { s: 60, c: violet }) + T(R.X(q.bas) - 14, R.Y(0.52), '9.49 h', { ...F, s: 38, c: violet }) + T(R.X(q.haut) + 14, R.Y(0.52), '10.49 h', { ...D, s: 38, c: violet }) + T(R.X(9.2), R.Y(0.13), '2.5%', { s: 32, c: gris }) + T(R.X(10.8), R.Y(0.13), '2.5%', { s: 32, c: gris }) + gradX(R, [9, 10, 11]) + legende(axeTau);
}
{ // deux intervalles
  const R = repere(9.2, 11.05, 0, 1, { x: 60, y: 100, l: 690, h: 380 }), b = (y, a, z, c) => Lg(R.X(a), y, R.X(z), y, c, 14) + Lg(R.X(a), y - 20, R.X(a), y + 20, c, 8) + Lg(R.X(z), y - 20, R.X(z), y + 20, c, 8);
  A['20-confiance'] = titre('nearly the same numbers') + T(400, 140, 'confidence: 9.6 to 10.6 h', { s: 40, c: bleu }) + b(185, 9.568, 10.634, bleu) + T(400, 250, 'the method succeeds 95 times in 100', { s: 34, c: bleu }) + T(400, 345, 'credible: 9.6 to 10.7 h', { s: 40, c: violet }) + b(390, 9.6, 10.672, violet) + T(400, 455, '95% for τ, given model and flat prior', { s: 34, c: violet }) + legende('same six readings', gris, 550, 34);
}
{ // loi penchée
  const q = finale(0, 2), R = repere(6, 22, 0, 1.12, Z), v = [[q.mode, 'peak 11.0', violet, 1.0], [11.649, 'median 11.6', bleu, 0.74], [q.moyenne, 'mean 12.0', rouge, 0.48]];
  A['21-resumer'] = titre('a lopsided curve, three summaries', 40) + aire(R, q.f, 6, 22, lilas) + trace(R, q.f, 6, 22, violet) + R.axes + v.map(([x, t, c, h]) => Lg(R.X(x), R.Y(0), R.X(x), R.Y(q.f(x)), c, 6) + Lg(R.X(x), R.Y(h), R.X(14.7), R.Y(h), c, 3, '4 9') + T(R.X(14.9), R.Y(h) + 12, `${t} h`, { ...D, s: 36, c })).join('') + gradX(R, [6, 10, 14, 18, 22]) + legende(axeTau);
}
{ // réécriture
  const q = finale(0, 2), a = repere(6, 20, 0, 1.12, { x: 40, y: 150, l: 330, h: 290 }), b = repere(0.04, 0.16, 0, 1.12, { x: 430, y: 150, l: 330, h: 290 }), k = GRILLE.map((v) => q.f(v) * v * v), mk = Math.max(...k), g = (u) => (q.f(1 / u) / (u * u)) / mk;
  A['22-reecrire'] = titre('same distribution, two peaks') + aire(a, q.f, 9, 12, lilas) + trace(a, q.f, 6, 20, violet) + a.axes + aire(b, g, 1 / 12, 1 / 9, ciel) + trace(b, g, 0.04, 0.16, bleu) + b.axes + T(205, 120, 'peak at 11.0 h', { s: 36, c: violet }) + T(595, 120, 'peak at 11.7 h', { s: 36, c: bleu }) + T(a.X(10.5), a.Y(0.12), '52%', { s: 28, c: violet }) + T(b.X(0.0972), b.Y(0.12), '52%', { s: 28, c: bleu }) + T(205, 490, 'written with τ (h)', { s: 34, c: gris }) + T(595, 490, 'written with 1/τ (per h)', { s: 32, c: gris }) + legende('shaded: τ from 9 to 12 h', encre, 565, 34);
}
{ // information
  const R = repere(7, 16, -8, 0.6, Z), l = (n) => { const v = logs(n), m = Math.max(...v); return (x) => { const i = Math.round((x - 2) * 100); return v[i] - m; }; }, coupe = (f) => { const p = suite(7, 16, 900, (x) => [x, f(x)]).filter(([, y]) => y > -8); return p.map(([x, y]) => R.p(x, y)); };
  A['23-fisher'] = titre('a sharp peak informs more') + Ch(coupe(l(2)), rouge) + Ch(coupe(l(6)), bleu) + R.axes + T(R.X(12.3), R.Y(-2.6), 'two readings: flat', { ...D, s: 34, c: rouge }) + T(R.X(11.5), R.Y(-6), 'six readings: sharp', { ...D, s: 34, c: bleu }) + T(24, 106, 'ln of the likelihood', { ...D, s: 30, c: gris }) + gradX(R, [8, 10, 12, 14, 16]) + legende(axeTau);
}
{ // borne
  const y = 450, h = (v) => v * 1050, bar = (x, v, c, f) => Bx(x, y - h(v), 120, h(v), f, c, 6);
  A['24-borne'] = titre('spread of τ: bound and simulation', 40) + Lg(60, y, 740, y, gris, 4) + bar(100, 0.268, vert, menthe) + bar(235, 0.269, bleu, ciel) + bar(450, 0.148, vert, menthe) + bar(585, 0.148, bleu, ciel) + morceaux([[160, y - h(0.268) - 16, '0.268', vert], [295, y - h(0.269) - 16, '0.269', bleu], [510, y - h(0.148) - 16, '0.148', vert], [645, y - h(0.148) - 16, '0.148', bleu]], { s: 34 }) + T(228, 497, 'read from 0 to 5 h', { s: 34 }) + T(578, 497, 'all six at 10 h', { s: 34 }) + T(250, 565, 'bound (h)', { s: 34, c: vert }) + T(550, 565, 'found (h)', { s: 34, c: bleu });
}
{ // plan
  const R = repere(0, 30, 0, 8.6, Z), f = (t) => (effet(t, 10) / 0.2) ** 2;
  A['25-plan'] = titre('when should you read?') + trace(R, f, 0, 30, bleu) + R.axes + [[1, '1 h: 0.5', D, 24, 8], [5, '5 h: 5.2', D, 24, 16], [10, '10 h: 7.6', D, 32, -10]].map(([t, x, o, dx, dy]) => Pt(...R.p(t, f(t)), t === 10 ? vert : encre, 13) + T(R.X(t) + dx, R.Y(f(t)) + dy, x, { ...o, s: 36, c: t === 10 ? vert : encre })).join('') + T(R.X(17), R.Y(1.2), 'too early or too late:', { s: 32, c: gris }) + T(R.X(17), R.Y(1.2) + 40, 'less information', { s: 32, c: gris }) + T(24, 106, 'information (per h²)', { ...D, s: 30, c: gris }) + gradX(R, [0, 10, 20, 30]) + legende('hour of the reading, if τ = 10 h');
}
{ // modèle faux
  const R = repere(6.5, 10.6, 0, 1.12, Z), v = [[25, gris], [50, bleu], [100, violet]];
  A['26-modele-faux'] = titre('surer and surer, and wrong') + v.map(([n, c]) => trace(R, vrais(n, 8), 6.5, 10.6, c, 7, '', 900)).join('') + R.axes + Lg(R.X(10), R.Y(0), R.X(10), R.Y(0.9), vert, 6, '14 11') + T(R.X(10), R.Y(0.95), 'true: 10 h', { s: 36, c: vert }) + T(R.X(7.0), R.Y(0.75), '100', { ...F, s: 36, c: violet }) + T(R.X(7.62), R.Y(0.88), '50', { ...F, s: 36, c: bleu }) + T(R.X(8.15), R.Y(0.42), '25 readings', { ...D, s: 36, c: gris }) + gradX(R, [7, 8, 9, 10]) + legende('τ (h), if you believe it is 8 °C outside');
}
{ // réponse
  const R = repere(8.7, 11, 0, 1, { x: 60, y: 100, l: 690, h: 380 }), l = [['readings alone: 10.1 h', 0, bleu], ['with neighbouring rooms: 10.0 h', 1, violet], ['with the data sheet: 9.5 h', 2, rouge]];
  A['27-reponse'] = titre('same readings, three starting points', 38) + l.map(([t, d, c], k) => { const q = finale(d, 6), y = 185 + k * 130; return T(400, y - 40, t, { s: 36, c }) + Lg(R.X(d === 0 ? py.maximum.tau - py.maximum.marge : q.bas), y, R.X(d === 0 ? py.maximum.tau + py.maximum.marge : q.haut), y, c, 14) + Pt(R.X(d === 0 ? py.maximum.tau : q.moyenne), y, c, 17); }).join('') + Lg(60, 490, 750, 490, gris, 4) + gradX(R, [9, 9.5, 10, 10.5, 11], 530) + legende('τ (h), 95% intervals', gris, 580);
}
export default A;
