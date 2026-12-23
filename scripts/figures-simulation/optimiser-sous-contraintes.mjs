import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { cout, duale, gradient, optimum, penaliser, temperatures } from '../../src/lib/simulateurs/lecons/optimiser-sous-contraintes.ts';

// Couleurs : coût en bleu, limite de température en rouge, réglage retenu en vert, autres réglages en violet.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const { cos, sin, sqrt, PI, hypot, max, min } = Math;
const forme = (p, f, c = 'none', e = 4) => Ch([...p, p[0]], c, e).replace('fill="none"', `fill="${f}"`);
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur, taille]. */
const morceaux = (l, { c = encre, s = 34, a = 'start' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k, q]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}${q ? ` font-size="${q}"` : ''}>${t}</tspan>`).join('')}</text>`;
const titre = (t, s = 44) => T(400, 58, t, { s });
const coupe = (id, z, contenu) => `<clipPath id="${id}"><rect x="${z.x}" y="${z.y}" width="${z.l}" height="${z.h}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`;
/** Température au fil de l’heure (0 à 14, depuis 22 h) : l’écart avec l’équilibre est divisé par deux en 7 h. */
const T7 = (p) => temperatures(p)[0];
const chaleur = ([x, y]) => (h) => (h <= 7 ? 5 + 25 * x + (15 - 25 * x) * 0.5 ** (h / 7) : 5 + 25 * y + (T7([x, y]) - 5 - 25 * y) * 0.5 ** ((h - 7) / 7));

/** Carte des réglages : même échelle sur les deux axes, 400 pixels par kilowatt. */
const Z = { x: 95, y: 118, l: 640, h: 400 };
const RC = repere(0, 1.6, 0, 1, Z);
const interdit = forme([[0, 0], [1.48, 0], [0.44, 0.52], [0.44, 1], [0, 1]].map((p) => RC.p(...p)), peche);
const bords = Lg(...RC.p(0.44, 1), ...RC.p(0.44, 0.52), rouge, 7) + Lg(...RC.p(0.44, 0.52), ...RC.p(1.48, 0), rouge, 7);
const noms = RC.axes + T(735, 565, 'x: night power (kW)', { ...G, s: 30, c: gris }) + T(20, 106, 'y: morning power (kW)', { ...S, s: 30, c: gris });
const niveau = (id, C, e = 5, d = '') => coupe(id, Z, Ch(suite(0, PI / 2, 80, (u) => RC.p(sqrt(C / 35) * cos(u), sqrt(C / 140) * sin(u))), bleu, e, d));
const O = [0.74, 0.37], K = [0.44, 0.52];

{ // deux périodes, deux puissances
  const b = (x, t, p, l, c, F) => Bx(x, 130, 330, 250, F, c) + morceaux([[x + 165, 185, t, encre, 36], [x + 165, 262, p, c, 64], [x + 165, 330, l, encre, 34]], { a: 'middle' });
  A['01-reglages'] = titre('two powers to choose') + b(60, 'night', 'x kW', '10 pm to 5 am', bleu, ciel) + b(410, 'morning', 'y kW', '5 am to noon', violet, lilas) +
    Fl(60, 430, 755, 430, gris, 6) + T(60, 480, '20 °C', { ...S, s: 36 }) + T(400, 480, 'T₁ ?', { s: 36, c: rouge }) + T(740, 480, 'T₂ ?', { ...G, s: 36, c: rouge }) + T(400, 560, 'outside: 5 °C all the time', { s: 34, c: gris });
}
{ // la pompe : deux fois plus de chaleur, quatre fois plus d’électricité
  const R = repere(0, 1.15, 0, 0.62, { x: 90, y: 110, l: 380, h: 370 });
  A['02-cout'] = titre('2 × the heat, 4 × the electricity', 42) + R.axes + Ch(suite(0, 1.1, 60, (p) => R.p(p, p * p / 2)), bleu, 7) + Pt(...R.p(0.5, 0.125), violet, 13) + Pt(...R.p(1, 0.5), violet, 13) +
    T(R.X(0.5) + 26, R.Y(0.125) + 22, '0.5 kW: 0.125', { ...S, s: 30, c: violet }) + T(R.X(1) - 24, R.Y(0.5) - 8, '1 kW: 0.5', { ...G, s: 32, c: violet }) + T(20, 100, 'electricity used (kW)', { ...S, s: 30, c: gris }) + T(470, 530, 'heat given (kW)', { ...G, s: 30, c: gris }) +
    boite(520, 170, 240, 100, 'night: 10', bleu, ciel, 38) + boite(520, 310, 240, 100, 'morning: 40', violet, lilas, 38) + T(640, 460, 'cents per kWh', { s: 32 });
}
{ // trois nuits
  const R = repere(0, 14, 10, 23, { x: 90, y: 110, l: 560, h: 380 });
  const l = (p, c) => Ch(suite(0, 14, 120, (h) => R.p(h, chaleur(p)(h))), c, 7);
  A['03-contrainte'] = titre('never below the line') + forme([[0, 10], [14, 10], [14, 18], [0, 18]].map((p) => R.p(...p)), peche) + R.axes + Lg(...R.p(0, 18), ...R.p(14, 18), rouge, 6) + Lg(...R.p(7, 10), ...R.p(7, 23), clair, 4, '10 10') + l([0.2, 0.3], violet) + l([0.6, 0.6], vert) +
    T(665, R.Y(18) + 12, '18 °C', { ...S, s: 36, c: rouge }) + T(R.X(10.5), R.Y(20) - 22, 'allowed', { s: 34, c: vert }) + T(R.X(10.2), R.Y(14.5) - 18, 'not allowed', { s: 34, c: violet }) + T(90, 535, '10 pm', { s: 30, c: gris }) + T(R.X(7), 535, '5 am', { s: 30, c: gris }) + T(R.X(14), 535, 'noon', { s: 30, c: gris }) + T(20, 98, 'temperature (°C)', { ...S, s: 30, c: gris }) + T(400, 585, 'check the end of each period', { s: 32 });
}
{ // active ou non
  const P = (p, n) => Pt(...RC.p(...p), violet, 14) + halo(T(RC.X(p[0]) + 22, RC.Y(p[1]) - 16, n, { ...S, c: violet, s: 38 }));
  A['04-active'] = titre('does the setting touch an edge?') + interdit + noms + bords + P([0.7, 0.8], 'A: none') + P(K, 'B: both') + P([1, 0.24], 'C: one') + T(RC.X(0.06), RC.Y(0.1), 'below 18 °C', { ...S, s: 34, c: rouge });
}
{ // pente non nulle au bord
  const R = repere(5, 25, 0, 90, { x: 90, y: 110, l: 620, h: 370 }), c = (t) => 0.224 * (t - 5) ** 2, p = 0.448 * 13;
  A['05-pente-au-bord'] = titre('at the edge, the slope is not 0') + Bx(R.X(5), R.Y(90), R.X(18) - R.X(5), 370, peche, 'none', 0) + R.axes + Lg(R.X(18), R.Y(0), R.X(18), R.Y(90), rouge, 6) + Ch(suite(5, 24.8, 80, (t) => R.p(t, c(t))), bleu, 7) + Lg(...R.p(14.5, c(18) - 3.5 * p), ...R.p(21.5, c(18) + 3.5 * p), violet, 6) + Pt(...R.p(18, c(18)), vert, 15) +
    T(R.X(5) + 16, 160, 'below 18 °C:', { ...S, s: 34, c: rouge }) + T(R.X(5) + 16, 204, 'not allowed', { ...S, s: 34, c: rouge }) + T(R.X(5), R.Y(0) + 40, '5 °C', { s: 32, c: gris }) + T(R.X(18), R.Y(0) + 40, '18 °C', { s: 32, c: rouge }) + T(R.X(18) + 26, R.Y(c(18)) + 34, '37.9 cents', { ...S, s: 34, c: vert }) + T(20, 98, 'cost of the morning (cents)', { ...S, s: 30, c: gris }) + T(730, 565, 'temperature held all morning', { ...G, s: 30, c: gris });
}
{ // le long du bord : la question, sans aucun coût
  const g = [0.44, 0.7, 0.96, 1.22, 1.48].map((x) => Pt(...RC.p(x, (1.48 - x) / 2), violet, 13)).join('');
  A['06-le-long'] = titre('slide along the edge') + interdit + noms + bords + g + T(RC.X(0.5), RC.Y(0.52) - 24, 'start: 18 °C, then hold', { ...S, s: 34, c: violet }) + T(RC.X(1.13), RC.Y(0.26), 'all at night', { ...S, s: 34, c: violet }) + Lg(RC.X(1.49), RC.Y(0.23), RC.X(1.482), RC.Y(0.05), violet, 3) + T(735, 190, 'where is it cheapest?', { ...G, s: 38 }) + T(RC.X(0.06), RC.Y(0.1), 'below 18 °C', { ...S, s: 34, c: rouge });
}
A['07-contact'] = titre('the cheapest curve only touches') + interdit + noms + niveau('n7a', 25) + niveau('n7b', cout(O), 8) + niveau('n7c', cout(K)) + bords + Pt(...RC.p(...K), violet, 13) + Pt(...RC.p(...O), vert, 16) +
  Lg(RC.X(0.78), RC.Y(0.385), RC.X(0.96), RC.Y(0.44), vert, 3) + morceaux([[RC.X(0.98), RC.Y(0.45), '38.3 cents:'], [RC.X(0.98), RC.Y(0.35), 'touches']], { c: vert }) + halo(T(RC.X(0.48), RC.Y(0.6), '44.6 cents: crosses', { ...S, s: 34, c: violet })) + T(RC.X(0.03), RC.Y(0.06), '25 cents: too cold', { ...S, s: 32, c: bleu });
{ // gradients au contact et au coin
  const fl = (p, g, k, c, e) => { const n = hypot(...g); return Fl(...RC.p(...p), ...RC.p(p[0] + (g[0] / n) * k, p[1] + (g[1] / n) * k), c, e); };
  const a2 = [6.25, 12.5];
  A['08-paralleles'] = titre('at the contact, the arrows line up', 42) + interdit + noms + niveau('n8', cout(O), 6) + bords + fl(K, a2, 0.36, rouge, 9) + fl(K, gradient(K), 0.42, bleu, 9) + fl(O, gradient(O), 0.5, bleu, 9) + fl(O, a2, 0.27, rouge, 9) + Pt(...RC.p(...K), violet, 13) + Pt(...RC.p(...O), vert, 15) +
    morceaux([[525, 200, '∇f: cost rises', bleu], [525, 246, '∇T₂: warmer', rouge]], { s: 32 }) + T(RC.X(0.8), RC.Y(0.4), 'parallel', { ...S, s: 34, c: vert }) + morceaux([[RC.X(0.04), RC.Y(0.72), 'not'], [RC.X(0.04), RC.Y(0.62), 'parallel']], { c: violet, s: 32 }) + T(RC.X(0.06), RC.Y(0.1), 'below 18 °C', { ...S, s: 34, c: rouge });
}
A['09-lagrange'] = titre('three unknowns, three equations') + boite(60, 110, 420, 90, '70 x = 6.25 μ', bleu, ciel, 40) + boite(60, 225, 420, 90, '280 y = 12.5 μ', bleu, ciel, 40) + boite(60, 340, 420, 90, 'T₂ = 18 °C', rouge, peche, 40) +
  T(505, 170, 'parallel', { ...S, s: 34, c: bleu }) + T(505, 285, 'arrows', { ...S, s: 34, c: bleu }) + T(505, 400, 'on the edge', { ...S, s: 34, c: rouge }) + boite(60, 475, 680, 90, 'x = 0.74, y = 0.37, μ = 8.29', vert, menthe, 40);
{ // le bac, deux chemins
  const b = (x, t, l, c, F) => Bx(x, 115, 340, 290, F, c) + morceaux([[x + 170, 175, t, c, 38], ...l.map((u, i) => [x + 170, 245 + i * 62, u, encre, 34])], { a: 'middle' });
  A['10-bac'] = titre('the same tank, two ways') + b(40, 'replace z', ['z = 2 / (x · y)', '2 unknowns', 'gradient = 0'], bleu, ciel) + b(420, 'keep z', ['x · y · z = 2', '3 unknowns + μ', '∇f = μ ∇h'], violet, lilas) + T(400, 500, '1 m × 2 m × 1 m, €600', { s: 40, c: vert }) + T(400, 560, 'bonus: μ = €200 per m³', { s: 36, c: violet });
}
{ // même bord, deux écritures
  const g = (x, f, c, F, t) => { const R = repere(15, 21, -3.5, 9.5, { x, y: 130, l: 310, h: 290 }); return Bx(x - 10, 110, 330, 330, F, c) + Lg(R.X(15), R.Y(0), R.X(21), R.Y(0), gris, 4) + Ch(suite(15, 21, 60, (u) => R.p(u, f(u))), bleu, 7) + Pt(...R.p(18, 0), c, 14) + T(x + 155, 490, t[0], { c, s: 36 }) + T(x + 155, 535, t[1], { c, s: 34 }); };
  A['11-regularite'] = titre('same edge, but one arrow is lost') + g(55, (u) => u - 18, vert, menthe, ['T₂ − 18 = 0', 'slope 1']) + g(435, (u) => (u - 18) ** 2, rouge, peche, ['(T₂ − 18)² = 0', 'slope 0: no arrow']) + T(400, 588, 'both are 0 at T₂ = 18 °C', { s: 32 });
}
{ // cercle : deux contacts
  const R = repere(-1.8, 1.8, -1.35, 1.35, { x: 40, y: 85, l: 600, h: 450 }), q = sqrt(0.5), k = 150;
  const d = (s, c, e) => Lg(...R.p(s / 2 - 0.55, s / 2 + 0.55), ...R.p(s / 2 + 0.55, s / 2 - 0.55), c, e);
  A['12-candidat'] = titre('two contacts, one minimum') + d(0, clair, 5) + d(-0.7, clair, 5) + d(0.7, clair, 5) + `<circle cx="${r(R.X(0))}" cy="${r(R.Y(0))}" r="${r(R.X(1) - R.X(0))}" fill="none" stroke="${rouge}" stroke-width="7"/>` + d(-2 * q, bleu, 6) + d(2 * q, bleu, 6) + Pt(...R.p(-q, -q), vert, 16) + Pt(...R.p(q, q), violet, 16) +
    T(R.X(q) + 30, R.Y(q) - 20, 'highest: 1.41', { ...S, s: 34, c: violet }) + T(30, 470, 'lowest:', { ...S, s: 34, c: vert }) + T(30, 512, '−1.41', { ...S, s: 34, c: vert }) + T(400, 580, 'x + y, on a circle of radius 1', { s: 36 }) + T(770, 400, 'both pass', { ...G, s: 34 }) + T(770, 444, 'the test', { ...G, s: 34 });
}
{ // le signe du multiplicateur
  const g = (x, m, c, F, t) => { const R = repere(0, 4, 0, 4, { x, y: 130, l: 320, h: 280 }); return Bx(x, 130, 320, 280, F, 'none', 0) + Bx(x, 130, 80, 280, peche, 'none', 0) + Lg(R.X(1), 130, R.X(1), 410, rouge, 7) + Lg(...R.p(1, 2 - 1.2 * m), ...R.p(3.8, 2 + 1.2 * m), bleu, 7) + Pt(...R.p(1, 2 - 1.2 * m), c, 15) + morceaux([[x + 160, 462, t[0], c, 36], [x + 160, 508, t[1], c, 36]], { a: 'middle' }); };
  A['13-signe'] = titre('walk away from the edge') + g(50, 1, vert, menthe, ['cost rises: stay', 'μ ≥ 0']) + g(430, -1, violet, lilas, ['cost falls: leave', 'μ &lt; 0']) + T(400, 112, 'red line: the edge; left of it: not allowed', { s: 30, c: rouge }) + T(400, 575, 'going right = warmer than the limit', { s: 32 });
}
{ // complémentarité
  const l = (y, n, t, m, p, c, F) => Bx(50, y, 700, 120, F, c) + morceaux([[75, y + 75, n, encre, 38], [330, y + 75, m, c, 38], [565, y + 75, p, c, 38]]) ;
  A['14-complementarite'] = titre('a margin, or a price: never both', 42) + morceaux([[75, 135, 'temperature'], [330, 135, 'margin'], [565, 135, 'price μ']], { c: gris, s: 32 }) + l(160, '5 am: 21.75', '', '3.75 °C', '0', gris, '#eef2f7') + l(310, 'noon: 18', '', '0 °C', '8.29', rouge, peche) + T(400, 500, 'margin × price = 0, on every line', { s: 40, c: vert }) + T(400, 560, 'μ in cents per °C', { s: 32, c: gris });
}
{ // les quatre conditions
  const b = (x, y, n, t, u, c, F) => Bx(x, y, 345, 190, F, c) + morceaux([[x + 172, y + 58, n, c, 36], [x + 172, y + 112, t, encre, 34], [x + 172, y + 160, u, encre, 32]], { a: 'middle' });
  A['15-kkt'] = titre('four boxes to tick') + b(45, 100, '1. balance', '∇f = sum of μᵢ ∇gᵢ', 'arrows match', bleu, ciel) + b(410, 100, '2. allowed', 'gᵢ ≥ 0', 'every limit respected', rouge, peche) + b(45, 310, '3. sign', 'μᵢ ≥ 0', 'no negative price', violet, lilas) + b(410, 310, '4. one or the other', 'μᵢ · gᵢ = 0', 'margin or price', vert, menthe) + T(400, 560, 'one box missing: not a KKT point', { s: 36 });
}
{ // quatre cas
  const P = (p, n, c = rouge) => Pt(...RC.p(...p), c, 14);
  A['16-quatre-cas'] = titre('four guesses, one survivor') + interdit + noms + bords + P([0, 0]) + P([0.44, 0]) + P(K, '', violet) + P(O, '', vert) + T(RC.X(0.04), RC.Y(0.07), 'none', { ...S, s: 32, c: rouge }) + T(RC.X(0.46), RC.Y(0.07), 'only T₁', { ...S, s: 32, c: rouge }) + T(RC.X(0.5), RC.Y(0.56), 'both: μ₁ = −3.36', { ...S, s: 34, c: violet }) + T(RC.X(0.8), RC.Y(0.38), 'only T₂: all 4 pass', { ...S, s: 34, c: vert }) + morceaux([[RC.X(0.03), RC.Y(0.3), 'too cold', rouge, 32]]) + T(735, 170, 'which limits are touched?', { ...G, s: 32 });
}
{ // pointe : exemple du cours du MIT
  const R = repere(0, 1.25, -0.35, 0.65, { x: 70, y: 100, l: 660, h: 400 });
  const h = suite(0.13, 1, 80, (x) => R.p(x, (1 - x) ** 3)), c = R.p(1, 0);
  A['17-necessaires'] = titre('a sharp tip breaks the rule') + forme([R.p(0.13, 0), ...h], menthe) + Lg(...R.p(0.13, 0), ...R.p(1.2, 0), gris, 5) + Ch(h, rouge, 7) + Fl(...c, c[0], c[1] - 130, rouge, 8) + Fl(...c, c[0], c[1] + 100, rouge, 8) + Fl(...c, c[0] - 190, c[1], bleu, 9) + Pt(...c, vert, 15) +
    T(R.X(0.17), R.Y(0.06), 'allowed', { ...S, s: 34, c: vert }) + T(c[0], c[1] - 150, 'limits: up and down', { s: 34, c: rouge }) + T(c[0] - 60, c[1] + 48, 'cost: sideways', { ...G, s: 34, c: bleu }) + T(400, 560, 'no mix of red arrows gives the blue one', { s: 36 });
}
{ // trois points KKT sans convexité
  const R = repere(-1.5, 2.5, -4.6, 0.9, { x: 60, y: 100, l: 680, h: 370 });
  A['18-suffisantes'] = titre('all pass KKT, only one is best') + Bx(60, 100, R.X(-1) - 60, 370, peche, 'none', 0) + Bx(R.X(2), 100, 740 - R.X(2), 370, peche, 'none', 0) + Lg(R.X(-1), 100, R.X(-1), 470, rouge, 6) + Lg(R.X(2), 100, R.X(2), 470, rouge, 6) + Ch(suite(-1, 2, 100, (x) => R.p(x, -x * x)), bleu, 8) + Pt(...R.p(0, 0), violet, 15) + Pt(...R.p(-1, -1), violet, 15) + Pt(...R.p(2, -4), vert, 16) +
    T(R.X(0), R.Y(0) - 26, 'a top', { s: 34, c: violet }) + T(R.X(-1) + 18, R.Y(-1) + 50, 'local only', { ...S, s: 34, c: violet }) + T(R.X(2) - 26, R.Y(-4) + 8, 'global', { ...G, s: 34, c: vert }) + T(R.X(-1), 512, '−1', { s: 32 }) + T(R.X(2), 512, '2', { s: 32 }) + T(400, 570, 'f(x) = −x² is not convex', { s: 38 });
}
A['19-solveur'] = titre('let it solve, then check') + boite(50, 110, 320, 90, 'start: (1, 1)', gris, '#eef2f7', 36) + Fl(380, 155, 440, 155, gris) + boite(450, 110, 300, 90, 'SLSQP', bleu, ciel, 40) + Fl(600, 210, 600, 262, gris) + boite(450, 270, 300, 90, '0.74, 0.37', vert, menthe, 38) + Fl(440, 315, 380, 315, gris) + boite(50, 270, 320, 90, 'μ = 0 and 8.29', rouge, peche, 36) +
  T(400, 430, 'does it pass the four KKT tests?', { s: 38 }) + [60, 240, 420, 550].map((x) => coche(x + 8, 497)).join('') + morceaux([[92, 508, 'balance'], [272, 508, 'allowed'], [452, 508, 'sign'], [582, 508, 'price × margin']], { s: 28, c: vert }) + T(400, 575, '“success” alone is not enough', { s: 34 });
{ // coût optimal selon la limite, et sa tangente
  const R = repere(10, 20.5, 0, 62, { x: 90, y: 110, l: 620, h: 370 }), v = (b) => optimum(b).cout, mu = optimum(18).prix;
  A['20-prix'] = titre('μ is the slope of the best cost') + R.axes + Lg(...R.p(14, v(18) - 4 * mu), ...R.p(20.5, v(18) + 2.5 * mu), violet, 6, '16 12') + Ch(suite(10, 20.5, 80, (b) => R.p(b, v(b))), bleu, 8) + Pt(...R.p(18, v(18)), vert, 15) + T(R.X(18) + 24, R.Y(v(18)) + 34, '38.3 cents', { ...S, s: 32, c: vert }) +
    T(R.X(10.4), 200, 'slope at 18 °C:', { ...S, s: 36, c: violet }) + T(R.X(10.4), 246, '8.29 cents per °C', { ...S, s: 36, c: violet }) + T(R.X(18), R.Y(0) + 40, '18 °C', { s: 32, c: rouge }) + T(R.X(10.2), R.Y(0) + 40, '10 °C', { s: 32, c: gris }) + T(20, 98, 'best cost (cents)', { ...S, s: 30, c: gris }) + T(730, 570, 'temperature limit b', { ...G, s: 30, c: gris });
}
{ // le prix change quand la pompe est bridée
  const R = repere(6, 20.3, 0, 12.5, { x: 90, y: 110, l: 620, h: 370 }), z = (f, a, b) => suite(a, b, 200, (x) => R.p(x, f(x)));
  A['21-prix-change'] = titre('the price changes at each contact', 42) + R.axes + Ch(z((b) => optimum(b).prix, 6, 20), bleu, 6, '16 12') + Ch(z((b) => optimum(b, 0.8).prix, 6, 20), violet, 8) + Pt(...R.p(8.75, 0), rouge, 13) + Pt(...R.p(18.75, optimum(18.75).prix), rouge, 13) +
    T(R.X(7.6), R.Y(1.3), 'price 0', { s: 34, c: violet }) + T(R.X(10.6), R.Y(0) - 12, 'limit touched', { ...S, s: 32, c: rouge }) + T(R.X(18.75) - 26, R.Y(9.6), 'pump at its limit', { ...G, s: 32, c: rouge }) + T(R.X(8.75), R.Y(0) + 40, '8.75', { s: 32, c: gris }) + T(R.X(18.75), R.Y(0) + 40, '18.75', { s: 32, c: gris }) + T(20, 98, 'price μ₂ (cents per °C)', { ...S, s: 30, c: gris }) + T(730, 570, 'temperature limit b (°C)', { ...G, s: 30, c: gris }) + T(R.X(6.4), 150, 'pump limited to 0.8 kW', { ...S, s: 34, c: violet });
}
{ // fonction duale
  const R = repere(0, 15, 0, 48, { x: 90, y: 110, l: 620, h: 370 });
  A['22-dualite'] = titre('every price gives a floor') + R.axes + Lg(...R.p(0, 38.33), ...R.p(15, 38.33), vert, 6) + Ch(suite(0, 15, 100, (m) => R.p(m, duale(m))), bleu, 8) + Lg(...R.p(5, 0), ...R.p(5, duale(5)), clair, 5, '10 10') + Pt(...R.p(5, duale(5)), violet, 14) + Pt(...R.p(8.288, duale(8.288)), vert, 15) +
    T(R.X(0.4), R.Y(38.33) - 20, 'best cost: 38.3 cents', { ...S, s: 34, c: vert }) + morceaux([[R.X(5.4), R.Y(27), 'price 5:'], [R.X(5.4), R.Y(21.5), 'floor 32.3']], { c: violet }) + T(R.X(8.288), R.Y(0) + 40, '8.29', { s: 32, c: vert }) + T(R.X(5), R.Y(0) + 40, '5', { s: 32, c: violet }) + T(20, 98, 'floor q(μ), in cents', { ...S, s: 30, c: gris }) + T(730, 570, 'price μ (cents per °C)', { ...G, s: 30, c: gris });
}
{ // écart de dualité
  const X = (c) => 60 + ((c - 30) / 17) * 680;
  A['23-ecart'] = titre('how far from the best?') + Lg(60, 300, 740, 300, gris, 6) + Lg(X(32.3), 300, X(44.8), 300, violet, 16) + Pt(X(32.3), 300, bleu, 17) + Pt(X(38.33), 300, vert, 15) + Pt(X(44.8), 300, violet, 17) +
    morceaux([[X(32.3), 210, 'floor'], [X(32.3), 254, '32.3']], { a: 'middle', c: bleu, s: 36 }) + morceaux([[X(44.8), 210, 'my setting'], [X(44.8), 254, '44.8']], { a: 'middle', c: violet, s: 36 }) + morceaux([[X(38.33), 365, 'the best: 38.3'], [X(38.33), 409, '(unknown at first)']], { a: 'middle', c: vert, s: 34 }) + T(400, 500, 'at most 12.5 cents to gain', { s: 42 }) + T(400, 130, 'cost, in cents', { s: 32, c: gris });
}
{ // pénalité : température atteinte
  const R = repere(0, 4, 14, 18.6, { x: 110, y: 110, l: 620, h: 360 });
  const b = [1, 10, 100].map((w, i) => { const t = 18 - penaliser(w).manque; const x = R.X(0.45 + i * 1.2) + 60; return Lg(x, R.Y(18), x, R.Y(t), violet, 6, '3 12') + morceaux([[x, R.Y(t) + 42, t.toFixed(2), violet, 34], [x, R.Y(t) + 78, `missing ${(18 - t).toFixed(2)}`, gris, 28]], { a: 'middle' }) + T(R.X(0.45 + i * 1.2) + 60, 512, `w = ${w}`, { s: 34 }); }).join('');
  A['24-penalite'] = titre('heavier fine, closer to the limit', 42) + R.axes + b + Lg(...R.p(0, 18), ...R.p(4, 18), rouge, 4) + [1, 10, 100].map((w, i) => Pt(R.X(0.45 + i * 1.2) + 60, R.Y(18 - penaliser(w).manque), violet, i < 2 ? 12 : 8)).join('') + T(R.X(0.05), R.Y(18) - 14, '18 °C', { ...S, s: 34, c: rouge }) + T(400, 565, 'always a little too cold', { s: 38 }) + T(20, 98, 'T₂ at noon (°C)', { ...S, s: 30, c: gris });
}
{ // vallée étroite : lignes de niveau du coût pénalisé
  const g = (id, x, w, c, F, t) => {
    const z = { x, y: 125, l: 330, h: 330 }, R = repere(-0.2, 0.2, -0.2, 0.2, z), a = 70 + 2 * w * 6.25 ** 2, b = 2 * w * 6.25 * 12.5, d = 280 + 2 * w * 12.5 ** 2;
    const m = (a + d) / 2, k = hypot((a - d) / 2, b), th = 0.5 * Math.atan2(2 * b, a - d), [L, l] = [m + k, m - k];
    const el = (e) => Ch(suite(0, 2 * PI, 120, (u) => { const [p, q] = [sqrt((2 * e) / L) * cos(u), sqrt((2 * e) / l) * sin(u)]; return R.p(p * cos(th) - q * sin(th), p * sin(th) + q * cos(th)); }), bleu, 5);
    return Bx(z.x, z.y, z.l, z.h, F, c, 0) + coupe(id, z, [0.25, 0.8, 1.6].map(el).join('')) + Pt(...R.p(0, 0), vert, 11) + morceaux([[x + 165, 502, t[0], c, 36], [x + 165, 548, t[1], c, 34]], { a: 'middle' });
  };
  A['25-vallee'] = titre('heavier fine, narrower valley') + g('v1', 50, 1, vert, menthe, ['w = 1, κ = 6.5', '21 rounds']) + g('v2', 420, 100, rouge, peche, ['w = 100, κ = 351.5', '1,059 rounds']);
}
{ // choisir
  const b = (x, t, l, c, F) => Bx(x, 100, 345, 390, F, c) + morceaux([[x + 172, 160, t, c, 38], ...l.map((u, i) => [x + 172, 232 + i * 56, u, encre, 34])], { a: 'middle' });
  A['26-choisir'] = titre('a fine, or a forbidden zone?') + b(45, 'penalty', ['comfort', 'small breach is fine', 'simple program', 'choose w', 'check the breach'], violet, lilas) + b(410, 'constraint', ['safety, law, physics', 'no breach', 'SLSQP or similar', 'price μ given', 'check KKT'], rouge, peche) + T(400, 555, 'first ask: is a small breach OK?', { s: 38 });
}
{ // réponse
  const R = repere(0, 14, 16.8, 22.6, { x: 90, y: 110, l: 620, h: 370 });
  const l = (p, c, e, d) => Ch(suite(0, 14, 140, (h) => R.p(h, chaleur(p)(h))), c, e, d);
  A['27-reponse'] = titre('warm up early, then let it fall') + Bx(90, R.Y(18), 620, R.Y(16.8) - R.Y(18), peche, 'none', 0) + R.axes + Lg(...R.p(0, 18), ...R.p(14, 18), rouge, 6) + l(K, violet, 6, '16 12') + l(O, vert, 8) + Pt(...R.p(7, 21.75), vert, 13) +
    T(R.X(7), R.Y(21.75) - 24, '21.75 °C at 5 am', { s: 34, c: vert }) + T(R.X(11.2), R.Y(20.6), '38.3 cents', { ...S, s: 34, c: vert }) + morceaux([[R.X(3.3), R.Y(20.1), 'hold 18 °C:'], [R.X(3.3), R.Y(19.4), '44.6 cents']], { c: violet }) + T(R.X(0.4), R.Y(17.2), 'below 18 °C: not allowed', { ...S, s: 32, c: rouge }) +
    T(90, 525, '10 pm', { s: 30, c: gris }) + T(R.X(7), 525, '5 am', { s: 30, c: gris }) + T(R.X(14), 525, 'noon', { s: 30, c: gris }) + T(20, 98, 'temperature (°C)', { ...S, s: 30, c: gris }) + T(400, 580, 'night 0.74 kW, morning 0.37 kW', { s: 36 });
}
{ // ce dont la réponse dépend
  const l = (y, n, a, b, c, F) => Bx(40, y, 720, 130, F, c) + morceaux([[65, y + 52, n[0], c, 34], [65, y + 98, n[1], c, 34], [370, y + 52, a, encre, 34], [370, y + 98, b, encre, 34]]);
  A['28-conditions'] = titre('change the problem, change the answer', 38) + l(95, ['our pump,', 'our prices'], '0.74, then 0.37 kW', '21.75 °C at 5 am', vert, menthe) + l(245, ['constant', 'efficiency'], 'all at night: 1.48 kW', '31 °C at 5 am', bleu, ciel) + l(395, ['morning price', 'under 17 cents'], '18 °C at 5 am,', 'then hold', violet, lilas) + T(400, 575, 'same method, new calculation', { s: 36 });
}
export default A;
