import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix } from './outils.mjs';
import { erreurCalculee, modele, pasOptimal, troncature, arrondi } from '../../src/lib/simulateurs/lecons/erreur-et-convergence.ts';

// Couleurs : la vraie pente en vert, la différence avant en bleu, la centrée en violet, l’arrondi et l’instable en rouge.
const A = {};
const G = { a: 'end' }, S = { a: 'start' };
const { sin, cos, exp, sqrt } = Math;
const pente = cos(1);
const D = (h) => (sin(1 + h) - sin(1 - h)) / (2 * h);
const suiteLog = (a, b, n, f) => suite(Math.log10(a), Math.log10(b), n, (u) => f(10 ** u));
/** Marches d’une décade, pour lire une pente. */
const marche = (p, x1, x2, y1, y2, c) => { const [a, b] = p(x1, y1), [d, e] = p(x2, y2); return Ch([[a, b], [d, b], [d, e]], c, 5, '10 10'); };

{ // sécante et tangente
  const R = repere(0.4, 2.1, 0.35, 1.25, { x: 60, y: 100, l: 680, h: 420 });
  const h = 0.8, s = (sin(1 + h) - sin(1)) / h;
  A['01-difference-finie'] = T(400, 55, 'two points instead of a tangent', { s: 40 }) + R.axes + Ch(suite(0.42, 2.08, 80, (x) => R.p(x, sin(x))), encre, 6) +
    Ch([R.p(0.5, sin(1) - 0.5 * pente), R.p(1.7, sin(1) + 0.7 * pente)], vert, 6) + Ch([R.p(0.7, sin(1) - 0.3 * s), R.p(2.1, sin(1) + 1.1 * s)], bleu, 6, '16 12') +
    Lg(R.X(1), 520, ...R.p(1, sin(1)), clair, 4) + Lg(R.X(1.8), 520, ...R.p(1.8, sin(1.8)), clair, 4) + Pt(...R.p(1, sin(1)), bleu, 14) + Pt(...R.p(1.8, sin(1.8)), bleu, 14) +
    T(R.X(1), 562, 'a', { s: 40 }) + T(R.X(1.8), 562, 'a + h', { s: 40 }) + T(R.X(1.4), 562, '← h →', { c: bleu, s: 36 }) + T(R.X(1.42), R.Y(1.17), 'true slope', { ...G, c: vert, s: 38 }) + T(R.X(1.4), R.Y(0.68), 'slope with h', { c: bleu, s: 38 });
}
{ // calcul avant, h = 0,1
  A['02-avant'] = T(400, 60, 'slope of sin x at a = 1, h = 0.1', { s: 40 }) + boite(60, 110, 680, 80, 'sin(1.1) = 0.89121', bleu, ciel, 40) + boite(60, 210, 680, 80, 'sin(1.0) = 0.84147', encre, '#f1f5fb', 40) +
    T(400, 350, 'difference 0.04974, divided by 0.1', { s: 36 }) + Bx(60, 385, 325, 130, ciel, bleu) + T(222, 435, 'forward', { c: bleu, s: 36 }) + T(222, 490, '0.497', { c: bleu, s: 50 }) +
    Bx(415, 385, 325, 130, menthe, vert) + T(577, 435, 'true slope', { c: vert, s: 36 }) + T(577, 490, '0.540', { c: vert, s: 50 }) + T(400, 568, 'error 0.043', { c: rouge, s: 40 });
}
{ // ce que Taylor garde, ce qu’on coupe
  A['03-troncature'] = T(400, 60, 'where the error comes from', { s: 42 }) + T(400, 135, 'f(a + h) =', { s: 40 }) + boite(40, 165, 150, 90, 'f(a)', encre, '#f1f5fb', 36) + boite(215, 165, 220, 90, '+ f′(a) · h', vert, menthe, 38) +
    boite(460, 165, 300, 90, '+ f″(a)/2 · h² …', rouge, peche, 34) + Fl(325, 265, 325, 370, vert) + Fl(610, 265, 610, 370, rouge) + T(468, 332, '÷ h', { s: 42 }) +
    boite(215, 380, 220, 90, 'f′(a)', vert, menthe, 40) + boite(460, 380, 300, 90, '+ f″(a)/2 · h …', rouge, peche, 34) + T(325, 530, 'wanted', { c: vert, s: 38 }) + T(610, 530, 'truncation error', { c: rouge, s: 36 });
}
{ // centrée
  const R = repere(0.1, 1.9, 0, 1.3, { x: 60, y: 100, l: 680, h: 420 });
  const h = 0.6, s = D(h), m = (sin(1 + h) + sin(1 - h)) / 2;
  A['04-centree'] = T(400, 55, 'one point on each side', { s: 42 }) + R.axes + Ch(suite(0.12, 1.88, 80, (x) => R.p(x, sin(x))), encre, 6) + Ch([R.p(0.3, sin(1) - 0.7 * pente), R.p(1.75, sin(1) + 0.75 * pente)], vert, 6) +
    Ch([R.p(0.15, m - 0.85 * s), R.p(1.88, m + 0.88 * s)], violet, 6, '16 12') + [1 - h, 1 + h].map((x) => Lg(R.X(x), 520, ...R.p(x, sin(x)), clair, 4) + Pt(...R.p(x, sin(x)), violet, 14)).join('') + Lg(R.X(1), 520, ...R.p(1, sin(1)), clair, 4) + Pt(...R.p(1, sin(1)), vert, 11) +
    T(R.X(1 - h), 562, 'a − h', { s: 40 }) + T(R.X(1), 562, 'a', { s: 40 }) + T(R.X(1 + h), 562, 'a + h', { s: 40 }) + T(R.X(1.0), R.Y(1.1), 'true slope', { ...G, c: vert, s: 38 }) + T(R.X(1.3), R.Y(0.5), 'D₀: almost', { c: violet, s: 34 }) + T(R.X(1.3), R.Y(0.5) + 42, 'parallel', { c: violet, s: 34 });
}
{ // les termes pairs s’annulent
  const lig = (y, t) => boite(40, y, 300, 84, t[0], vert, menthe, 36) + boite(365, y, 180, 84, t[1], rouge, peche, 38) + boite(570, y, 190, 84, t[2], gris, '#f1f5fb', 38);
  A['05-symetrie'] = T(400, 60, 'subtract: the h² terms cancel', { s: 42 }) + lig(100, ['at a + h:  + f′ · h', '+ … h²', '+ … h³']) + lig(210, ['at a − h:  − f′ · h', '+ … h²', '− … h³']) + Lg(40, 320, 760, 320, gris, 5) +
    boite(40, 345, 300, 84, '2 f′ · h', vert, menthe, 38) + croix(455, 387, 28) + boite(570, 345, 190, 84, '2 … h³', gris, '#f1f5fb', 38) + T(400, 520, 'divide by 2h: an h² error', { c: violet, s: 44 });
}
{ // chiffres effacés
  A['06-chiffres-perdus'] = T(400, 60, 'sin(1 + h) − sin(1), 16 decimals kept', { s: 36 }) + Bx(40, 95, 720, 200, '#f1f5fb', clair) + T(65, 145, 'h = 10⁻¹²', { ...S, s: 34 }) +
    `<text x="65" y="200" font-size="42" font-weight="700" font-family="Consolas, Menlo, monospace"><tspan fill="${gris}">0.84147098480</tspan><tspan fill="${rouge}">84368</tspan></text><text x="65" y="260" font-size="42" font-weight="700" font-family="Consolas, Menlo, monospace"><tspan fill="${gris}">0.84147098480</tspan><tspan fill="${rouge}">78965</tspan></text>` +
    T(735, 145, 'slope 0.5403', { ...G, c: rouge, s: 38 }) + Bx(40, 315, 720, 200, '#f1f5fb', clair) + T(65, 365, 'h = 10⁻¹⁵', { ...S, s: 34 }) +
    `<text x="65" y="420" font-size="42" font-weight="700" font-family="Consolas, Menlo, monospace"><tspan fill="${gris}">0.84147098480789</tspan><tspan fill="${rouge}">70</tspan></text><text x="65" y="480" font-size="42" font-weight="700" font-family="Consolas, Menlo, monospace"><tspan fill="${gris}">0.84147098480789</tspan><tspan fill="${rouge}">65</tspan></text>` +
    T(735, 365, 'slope 0.5', { ...G, c: rouge, s: 38 }) + T(400, 565, 'smaller step, fewer digits left', { c: rouge, s: 40 });
}
const cadreV = { x: 130, y: 100, l: 610, h: 380 };
const axesV = (R) => R.axes + [[1e-16, '10⁻¹⁶'], [1e-8, '10⁻⁸'], [1, '1']].map(([v, t]) => T(R.X(v), 524, t, { s: 32 })).join('');
{ // deux droites opposées
  const R = repereLog(1e-16, 1, 1e-16, 1e2, { z: cadreV });
  A['07-deux-erreurs'] = T(400, 55, 'shrink h: one falls, one grows', { s: 42 }) + axesV(R) + Ch([R.p(1e-15, troncature(1, 1e-15)), R.p(1, troncature(1, 1))], bleu, 7) + Ch([R.p(1e-16, arrondi(1, 2, 1e-16)), R.p(1, arrondi(1, 2, 1))], rouge, 7) +
    T(R.X(3e-4), R.Y(2e-3), 'truncation ∝ h', { ...G, c: bleu, s: 36 }) + T(R.X(1e-13), R.Y(6), 'rounding ∝ 1/h', { ...S, c: rouge, s: 36 }) + T(118, 130, 'error', { ...G }) + Fl(620, 565, 180, 565, gris) + T(700, 576, 'h', { s: 38 });
}
{ // la courbe en V, points calculés, et la question
  const R = repereLog(1e-16, 1, 1e-14, 1e2, { z: cadreV });
  const pts = Array.from({ length: 25 }, (_, i) => 2 ** -(2 * i + 1)).map((h) => [h, erreurCalculee(1, 2, h)]).filter(([, e]) => e > 1e-14);
  A['08-creux'] = T(400, 55, 'forward difference, float64', { s: 42 }) + axesV(R) + Ch(suiteLog(1e-16, 1, 100, (h) => R.p(h, modele(1, 2, h))), encre, 6) + pts.map(([h, e]) => Pt(...R.p(h, e), bleu, 9)).join('') + T(118, 130, 'error', { ...G }) + T(700, 576, 'step h', { s: 36 }) +
    Fl(R.X(1e-8), R.Y(1.2e-12), R.X(1e-8), R.Y(8e-11), vert) + T(R.X(1e-8), R.Y(3e-14), 'best step', { c: vert, s: 38 }) + T(R.X(3e-10), R.Y(1.5), 'rounding', { c: rouge, s: 38 }) + T(R.X(1e-4), R.Y(6e-2), 'truncation', { c: bleu, s: 38 });
}
{ // équilibre, avant
  const R = repereLog(1e-12, 1e-4, 1e-12, 1e-3, { z: { x: 130, y: 100, l: 610, h: 380 } }), o = pasOptimal(1, 2);
  A['09-pas-optimal'] = T(400, 55, 'best step: both errors are equal', { s: 42 }) + R.axes + Ch([R.p(3e-12, troncature(1, 3e-12)), R.p(1e-4, troncature(1, 1e-4))], bleu, 5, '14 12') + Ch([R.p(1e-12, arrondi(1, 2, 1e-12)), R.p(1e-4, arrondi(1, 2, 1e-4))], rouge, 5, '14 12') +
    Ch(suiteLog(1e-12, 1e-4, 100, (h) => R.p(h, modele(1, 2, h))), encre, 7) + Lg(R.X(o), 480, ...R.p(o, modele(1, 2, o)), vert, 5, '10 10') + Pt(...R.p(o, modele(1, 2, o)), vert, 15) + T(R.X(o), 526, 'h ≈ 2 × 10⁻⁸', { c: vert, s: 38 }) +
    T(R.X(o), R.Y(3e-6), 'error ≈ 2 × 10⁻⁸', { c: vert, s: 38 }) + T(740, R.Y(1.2e-8), 'truncation', { ...G, c: bleu, s: 34 }) + T(140, R.Y(1.2e-7), 'rounding', { ...S, c: rouge, s: 34 }) + T(400, 580, 'h ≈ √ε, times a factor set by f', { s: 36 });
}
{ // les deux creux
  const R = repereLog(1e-12, 1, 1e-12, 1e-2, { z: { x: 130, y: 100, l: 610, h: 380 } });
  const bas = (m) => pasOptimal(m, 2), c = (m, col) => Ch(suiteLog(1e-12, 1, 200, (h) => [h, modele(m, 2, h)]).filter(([, e]) => e <= 1e-2).map(([h, e]) => R.p(h, e)), col, 7) + Pt(...R.p(bas(m), modele(m, 2, bas(m))), col, 15);
  A['10-pas-centree'] = T(400, 55, 'a better formula takes a larger step', { s: 40 }) + R.axes + [1e-12, 1e-8, 1e-5, 1].map((v, i) => T(R.X(v), 524, ['10⁻¹²', '10⁻⁸', '10⁻⁵', '1'][i], { s: 32 })).join('') + c(1, bleu) + c(2, violet) + T(118, 130, 'error', { ...G }) + T(700, 576, 'step h', { s: 36 }) +
    T(R.X(3e-6), R.Y(1.5e-4), 'forward', { ...G, c: bleu, s: 38 }) + T(R.X(1.2e-3), R.Y(3e-10), 'centred', { ...S, c: violet, s: 38 });
}
{ // données bruitées
  const R = repere(0, 0.62, 0, 1.15, { x: 110, y: 100, l: 630, h: 370 }), o = 2 * sqrt(0.01 / 2), E = (h) => h + 0.02 / h;
  A['11-bruit'] = T(400, 55, 'speed from positions known to 1 cm', { s: 40 }) + R.axes + Ch([R.p(0, 0), R.p(0.62, 0.62)], bleu, 5, '14 12') + Ch(suite(0.0185, 0.62, 100, (h) => R.p(h, 0.02 / h)).filter(([, y]) => y >= 100), rouge, 5, '14 12') + Ch(suite(0.0185, 0.62, 200, (h) => R.p(h, E(h))).filter(([, y]) => y >= 100), encre, 7) +
    Lg(R.X(o), 470, ...R.p(o, E(o)), vert, 5, '10 10') + Pt(...R.p(o, E(o)), vert, 15) + T(R.X(o), 514, '0.14 s', { c: vert, s: 38 }) + T(R.X(0.5), 514, '0.5 s') + T(R.X(0.2), R.Y(0.62), '± 0.29 m/s', { ...S, c: vert, s: 40 }) + T(R.X(0.08), R.Y(0.95), 'noise: 0.02 / h', { ...S, c: rouge, s: 36 }) + T(735, R.Y(0.19), 'truncation: h', { ...G, c: bleu, s: 36 }) + T(700, 565, 'step h', { s: 36 });
}
{ // rapports
  const e1 = [0.18036, 0.08746, 0.04294, 0.02126], e2 = [0.014293, 0.003595, 0.0009, 0.000225];
  const bar = (x0, e, c) => e.map((v, i) => Bx(x0 + i * 82, 440 - (v / e[0]) * 270, 62, (v / e[0]) * 270, c, 'none', 0)).join('');
  A['12-ordre'] = T(400, 60, 'halve h, watch the error', { s: 42 }) + bar(50, e1, bleu) + bar(430, e2, violet) + Lg(40, 440, 370, 440, gris, 4) + Lg(420, 440, 750, 440, gris, 4) + T(235, 150, 'forward', { c: bleu, s: 38 }) + T(620, 150, 'centred', { c: violet, s: 38 }) +
    T(205, 495, '÷ 2 each time', { c: bleu, s: 38 }) + T(585, 495, '÷ 4 each time', { c: violet, s: 38 }) + T(205, 560, '2 = 2¹, order 1', { s: 38 }) + T(585, 560, '4 = 2², order 2', { s: 38 });
}
{ // pentes
  const R = repereLog(1e-3, 1, 1e-8, 1, { z: { x: 130, y: 100, l: 610, h: 380 } });
  A['13-pente'] = T(400, 55, 'the order is a slope', { s: 42 }) + R.grille + R.axes + Ch([R.p(1e-3, troncature(1, 1e-3)), R.p(1, troncature(1, 1))], bleu, 7) + Ch([R.p(1e-3, troncature(2, 1e-3)), R.p(1, troncature(2, 1))], violet, 7) +
    marche(R.p, 1e-2, 1e-1, troncature(1, 1e-2), troncature(1, 1e-1), bleu) + marche(R.p, 1e-2, 1e-1, troncature(2, 1e-2), troncature(2, 1e-1), violet) +
    T(118, R.Y(1) + 11, '1', { ...G }) + T(118, R.Y(1e-4) + 11, '10⁻⁴', { ...G, s: 32 }) + T(118, R.Y(1e-8) + 11, '10⁻⁸', { ...G, s: 32 }) + T(R.X(1e-3), 526, '0.001', { s: 32 }) + T(R.X(1e-1), 526, '0.1', { s: 32 }) + T(R.X(1), 526, '1', { s: 32 }) +
    halo(T(R.X(6e-3), R.Y(6e-2), 'slope 1', { c: bleu, s: 40 })) + halo(T(R.X(1.35e-1), R.Y(1.5e-5), 'slope 2', { ...S, c: violet, s: 40 })) + T(400, 580, 'step h →', { s: 34 });
}
{ // trois zones
  const R = repereLog(1e-10, 1e2, 1e-13, 1e1, { z: { x: 60, y: 160, l: 680, h: 330 } }), E = (h) => Math.abs(pente * (1 - sin(h) / h));
  A['14-zone'] = T(400, 60, 'read the slope in the middle', { s: 42 }) + Bx(R.X(1e-10), 160, R.X(8e-5) - R.X(1e-10), 330, peche, 'none', 0) + Bx(R.X(8e-5), 160, R.X(1) - R.X(8e-5), 330, menthe, 'none', 0) + Bx(R.X(1), 160, R.X(1e2) - R.X(1), 330, lilas, 'none', 0) + R.axes +
    Ch([...suiteLog(1e-10, 1e-3, 60, (h) => R.p(h, modele(2, 2, h))), ...suiteLog(1.1e-3, 1e2, 400, (h) => R.p(h, E(h)))], violet, 7) + T((R.X(1e-10) + R.X(8e-5)) / 2, 135, 'rounding', { c: rouge, s: 36 }) + T((R.X(8e-5) + R.X(1)) / 2, 135, 'readable', { c: vert, s: 36 }) + T((R.X(1) + R.X(1e2)) / 2 + 6, 135, 'too big', { c: violet, s: 32 }) +
    T(R.X(1e-10) + 10, 532, '10⁻¹⁰', { s: 32 }) + T(R.X(8e-5), 532, '10⁻⁴', { s: 32 }) + T(R.X(1), 532, '1', { s: 32 }) + T(R.X(1) - 10, R.Y(2e-10), 'slope 2', { ...G, c: vert, s: 38 }) + T(400, 580, 'step h →', { s: 34 });
}
{ // trois pas, ballon
  const X = (v) => 70 + ((v - 62.4) / 4.4) * 670;
  A['15-trois-pas'] = T(400, 60, 'three steps, no exact answer', { s: 42 }) + Lg(60, 260, 750, 260, gris, 5) + [66.52, 64.65, 63.7].map((v) => Pt(X(v), 260, bleu, 14)).join('') + T(X(66.52), 215, '66.52 m', { s: 34 }) + T(X(64.65), 215, '64.65', { s: 34 }) + T(X(63.7) - 10, 215, '63.70', { s: 34 }) +
    T(X(66.52), 160, 'Δt = 0.2 s', { c: gris, s: 32 }) + T(X(64.65), 160, '0.1', { c: gris, s: 32 }) + T(X(63.7) - 10, 160, '0.05', { c: gris, s: 32 }) + Fl(X(66.52), 310, X(64.65) + 8, 310, bleu) + Fl(X(64.65) - 8, 310, X(63.7), 310, bleu) + T((X(66.52) + X(64.65)) / 2, 365, '1.87', { c: bleu, s: 42 }) + T((X(64.65) + X(63.7)) / 2, 365, '0.95', { c: bleu, s: 42 }) +
    boite(120, 430, 560, 110, '1.87 / 0.95 ≈ 2: order 1', vert, menthe, 42);
}
{ // fonction peu régulière
  const f = (x) => (x > 0 ? x ** 1.5 : 0), a = repere(-1, 1, 0, 1, { x: 40, y: 150, l: 310, h: 300 }), b = repereLog(1e-3, 1, 1e-3, 1, { z: { x: 470, y: 150, l: 280, h: 300 } });
  A['16-peu-reguliere'] = T(400, 60, 'the order depends on f too', { s: 42 }) + a.axes + Ch(suite(-1, 1, 80, (x) => a.p(x, f(x))), encre, 7) + Pt(...a.p(0, 0), rouge, 14) + T(205, 500, 'a = 0', { c: rouge, s: 36 }) + T(150, 250, 'x · √x', { s: 38 }) + T(195, 560, 'no f″ at 0', { s: 36 }) +
    b.grille + b.axes + Ch([b.p(1e-3, 0.5 * 1e-3 ** 0.5), b.p(1, 0.5)], violet, 7) + Ch([b.p(1e-3 ** 0.5, 1e-3), b.p(1, 1)], gris, 5, '14 12') + T(b.X(2.2e-2), b.Y(0.2), 'slope ½', { c: violet, s: 36 }) + T(b.X(0.045), b.Y(6e-3), 'slope 2', { ...G, c: gris, s: 32 }) + T(610, 500, 'step h', { s: 34 }) + T(610, 560, 'order ½, not 2', { c: violet, s: 38 });
}
{ // consistance : résidu
  const R = repere(0, 0.62, 0.45, 1.06, { x: 110, y: 100, l: 560, h: 390 }), h = 0.5;
  A['17-consistance'] = T(400, 55, 'one step from the exact value', { s: 42 }) + R.axes + Ch(suite(0, h, 60, (t) => R.p(t, exp(-t))), vert, 7) + Ch([R.p(0, 1), R.p(h, 1 - h)], bleu, 7) + Pt(...R.p(0, 1), vert, 14) + Pt(...R.p(h, 1 - h), bleu, 14) + Pt(...R.p(h, exp(-h)), vert, 14) +
    Lg(R.X(h) + 26, R.Y(exp(-h)), R.X(h) + 26, R.Y(1 - h), rouge, 8) + T(R.X(h) + 44, R.Y(0.555) + 12, 'gap', { ...S, c: rouge, s: 40 }) + T(R.X(0.3), R.Y(0.86), 'exact solution', { ...S, c: vert, s: 36 }) + T(R.X(0.17), R.Y(0.68), 'Euler', { ...G, c: bleu, s: 38 }) + T(R.X(h), 535, 'h', { s: 38 }) + T(400, 580, 'gap / h → 0: consistent', { c: rouge, s: 38 });
}
{ // convergence : Euler
  const R = repere(0, 1, 0.22, 1.05, { x: 80, y: 100, l: 510, h: 400 });
  const e = (N) => Array.from({ length: N + 1 }, (_, n) => R.p(n / N, (1 - 1 / N) ** n));
  A['18-convergence'] = T(400, 55, 'same end time, smaller steps', { s: 42 }) + R.axes + Ch(suite(0, 1, 60, (t) => R.p(t, exp(-t))), vert, 7) + [[2, '#9aa8bd'], [5, '#7ea3dc'], [20, bleu]].map(([N, c]) => Ch(e(N), c, 5) + e(N).map(([x, y]) => Pt(x, y, c, N > 5 ? 6 : 9)).join('')).join('') +
    T(R.X(1.03), R.Y(0.25) + 18, 'h = 0.5', { ...S, c: gris, s: 34 }) + T(R.X(1.03), R.Y(0.328) + 6, 'h = 0.2', { ...S, c: bleu, s: 34 }) + T(R.X(1.03), R.Y(0.41), 'exact', { ...S, c: vert, s: 36 }) + T(R.X(1), 545, 't = 1', { s: 36 }) + T(300, 580, 'error at t = 1 tends to 0', { c: vert, s: 38 });
}
{ // explosion
  const R = repereLog(0.025, 0.2, 1e-4, 1e20, { z: { x: 130, y: 100, l: 560, h: 380 } }), hs = [0.2, 0.1, 0.05, 0.025], a = [0.0402, 0.0192, 0.0094, 0.0046], b = [0.031, 7.05, 4.65e6, 2.88e19];
  A['19-explosion'] = T(400, 55, 'both consistent, one explodes', { s: 42 }) + R.axes + Ch(hs.map((h, i) => R.p(h, b[i])), rouge, 6) + Ch(hs.map((h, i) => R.p(h, a[i])), bleu, 6) + hs.map((h, i) => Pt(...R.p(h, b[i]), rouge, 13) + Pt(...R.p(h, a[i]), bleu, 13) + T(R.X(h), 524, `${h}`, { s: 32 })).join('') +
    T(118, R.Y(1e20) + 11, '10²⁰', { ...G, s: 32 }) + T(118, R.Y(1) + 11, '1', { ...G, s: 32 }) + T(R.X(0.07), R.Y(1e10), 'two-value formula', { ...S, c: rouge, s: 34 }) + T(R.X(0.05), R.Y(0.5), 'Euler', { ...S, c: bleu, s: 38 }).replace('y="', 'y="') + T(400, 580, 'error at t = 1, for each step h', { s: 36 });
}
{ // stabilité : écart au départ
  const lig = (y, t, c, f, v) => T(60, y - 22, t, { ...S, c, s: 38 }) + v.map(([, l, s], i) => boite(60 + i * 400, y, 280, 90, l, c, f, s) + (i < 1 ? Fl(350, y + 45, 450, y + 45, c, 6) : '')).join('');
  A['20-stabilite'] = T(400, 60, 'change the start by 0.001', { s: 42 }) + lig(180, 'Euler: gap at t = 1', bleu, ciel, [[0, '0.0003', 44], [1, '0.0004', 44]]) + lig(370, 'two-value formula: gap at t = 1', rouge, peche, [[0, '0.9', 44], [1, '28 billion', 44]]) +
    T(200, 530, 'h = 0.2', { s: 38 }) + T(600, 530, 'h = 0.05', { s: 38 });
}
{ // théorème
  A['21-equivalence'] = T(400, 60, 'you need both', { s: 44 }) + boite(40, 110, 340, 110, 'consistent', bleu, ciel, 42) + boite(420, 110, 340, 110, 'stable', violet, lilas, 42) + T(210, 270, 'each step aims well', { c: bleu, s: 32 }) + T(590, 270, 'errors stay bounded', { c: violet, s: 32 }) + Fl(210, 300, 330, 395, encre) + Fl(590, 300, 470, 395, encre) + T(400, 350, '+', { s: 60 }) +
    boite(180, 405, 440, 110, 'convergent', vert, menthe, 46) + T(400, 565, 'when h → 0, the error → 0', { c: vert, s: 38 });
}
{ // modèle et réalité
  const X = (v) => 70 + ((v - 39.8) / 3.6) * 660;
  A['22-modele'] = T(400, 60, 'the calculation converges to the model', { s: 38 }) + Lg(50, 270, 750, 270, gris, 5) + [40.26, 40.18, 40.13].map((v) => Pt(X(v), 270, bleu, 11)).join('') + Fl(X(40.75), 225, X(40.14), 225, bleu) + T(X(40.85), 236, 'smaller steps', { ...S, c: bleu, s: 34 }) + Pt(X(43), 270, vert, 15) + T(X(43) + 10, 325, '43 m', { c: vert, s: 38 }) + T(X(43), 375, 'measured', { c: vert, s: 34 }) + T(X(40.2) + 10, 325, '40.1 m', { c: bleu, s: 38 }) + T(X(40.25) + 20, 375, 'model', { c: bleu, s: 34 }) +
    Lg(X(40.13), 420, X(43), 420, rouge, 7) + Lg(X(40.13), 404, X(40.13), 436, rouge, 7) + Lg(X(43), 404, X(43), 436, rouge, 7) + T(400, 480, '2.9 m', { c: rouge, s: 44 }) + T(400, 550, 'no step can remove this gap', { c: rouge, s: 40 });
}
{ // deux résultats, ordre 1
  const X = (v) => 90 + ((v - 62.6) / 2.3) * 640;
  A['23-prolonger'] = T(400, 60, 'the same jump once more', { s: 42 }) + Lg(50, 300, 760, 300, gris, 5) + Pt(X(64.65), 300, bleu, 15) + Pt(X(63.7), 300, bleu, 15) + Pt(X(62.75), 300, violet, 17) + Fl(X(64.65), 245, X(63.7) + 6, 245, bleu) + Fl(X(63.7) - 6, 245, X(62.75), 245, violet) + T((X(64.65) + X(63.7)) / 2, 215, '−0.95 m', { c: bleu, s: 38 }) + T((X(62.75) + X(63.7)) / 2, 215, '−0.95 m', { c: violet, s: 38 }) +
    T(X(64.65), 360, '64.65', { c: bleu, s: 38 }) + T(X(63.7), 360, '63.70', { c: bleu, s: 38 }) + T(X(62.75) + 10, 360, '62.75', { c: violet, s: 38 }) + T(X(64.65), 410, 'h', { s: 38 }) + T(X(63.7), 410, 'h/2', { s: 38 }) + T(X(62.75) + 10, 410, 'h → 0 ?', { s: 38 }) + T(400, 520, 'true answer: 62.74 m', { c: vert, s: 44 });
}
{ // construction de la formule
  A['24-richardson'] = T(400, 60, 'combine to cancel the main error', { s: 40 }) + T(145, 165, 'D(h) ≈', { s: 40 }) + boite(260, 110, 160, 84, 'f′(a)', vert, menthe, 38) + boite(440, 110, 320, 84, '+ C · hᵖ', rouge, peche, 40) + T(145, 285, 'D(h/2) ≈', { s: 40 }) + boite(260, 230, 160, 84, 'f′(a)', vert, menthe, 38) + boite(440, 230, 210, 84, '+ C · hᵖ / 2ᵖ', rouge, peche, 30) +
    T(400, 385, '2ᵖ × second line − first line', { s: 38 }) + boite(260, 420, 300, 84, '(2ᵖ − 1) · f′(a)', vert, menthe, 36) + croix(665, 462, 24) + T(400, 565, 'then divide by 2ᵖ − 1', { s: 38 });
}
{ // ordre 4
  const R = repereLog(0.01, 1, 1e-12, 1, { z: { x: 130, y: 100, l: 610, h: 380 } }), X4 = (h) => Math.abs((4 * D(h / 2) - D(h)) / 3 - pente);
  A['25-ordre-4'] = T(400, 55, 'combine two steps: slope 2 becomes 4', { s: 38 }) + R.axes + Ch(suiteLog(0.012, 1, 60, (h) => R.p(h, Math.abs(D(h / 2) - pente))), violet, 7) + Ch(suiteLog(0.012, 1, 60, (h) => R.p(h, X4(h))), vert, 7) + [0.4, 0.2, 0.1].map((h) => Pt(...R.p(h, Math.abs(D(h / 2) - pente)), violet, 12) + Pt(...R.p(h, X4(h)), vert, 12)).join('') +
    T(118, R.Y(1) + 11, '1', { ...G, s: 32 }) + T(118, R.Y(1e-6) + 11, '10⁻⁶', { ...G, s: 32 }) + T(118, R.Y(1e-12) + 11, '10⁻¹²', { ...G, s: 32 }) + T(R.X(0.01), 526, '0.01', { s: 32 }) + T(R.X(0.1), 526, '0.1', { s: 32 }) + T(R.X(1), 526, '1', { s: 32 }) + T(R.X(0.022), R.Y(3e-3), 'centred, h/2', { ...S, c: violet, s: 36 }) + T(R.X(0.12), R.Y(1.5e-9), 'extrapolated', { ...S, c: vert, s: 36 }) + T(400, 580, 'step h →', { s: 34 });
}
{ // estimer
  A['26-estimer'] = T(400, 60, 'the gap tells the error', { s: 42 }) + T(80, 140, 'gap between D(h) and D(h/2)', { ...S, c: bleu, s: 36 }) + Bx(80, 160, 600, 70, ciel, bleu, 0) + Lg(280, 160, 280, 230, bleu, 4) + Lg(480, 160, 480, 230, bleu, 4) + Fl(180, 240, 180, 310, encre) + T(215, 290, 'one third (p = 2)', { ...S, s: 36 }) + Bx(80, 320, 200, 70, lilas, violet, 0) + T(305, 368, 'estimate 0.000225', { ...S, c: violet, s: 36 }) + Bx(80, 430, 200, 70, peche, rouge, 0) + T(305, 478, 'true error 0.000225', { ...S, c: rouge, s: 36 }) + T(400, 565, 'found without the true value', { s: 38 });
}
{ // deux échecs
  const b = (x, v, c) => Bx(x, 400 - v * 200, 100, v * 200, c, 'none', 0);
  A['27-sans-effet'] = T(400, 60, 'extrapolation is not magic', { s: 42 }) + Bx(30, 100, 355, 470, '#f7f9fc', clair) + Bx(415, 100, 355, 470, '#f7f9fc', clair) + T(207, 150, 'rough function', { s: 36 }) + T(592, 150, 'h near 10⁻⁶', { s: 36 }) +
    b(90, 1, violet) + b(225, 0.862, vert) + b(475, 0.74, violet) + b(610, 1, vert) + Lg(50, 400, 365, 400, gris, 4) + Lg(435, 400, 750, 400, gris, 4) + T(140, 445, 'before', { c: violet, s: 32 }) + T(275, 445, 'after', { c: vert, s: 32 }) + T(525, 445, 'before', { c: violet, s: 32 }) + T(660, 445, 'after', { c: vert, s: 32 }) + T(207, 525, 'barely better', { c: encre, s: 38 }) + T(592, 525, 'worse', { c: rouge, s: 38 });
}
export default A;
