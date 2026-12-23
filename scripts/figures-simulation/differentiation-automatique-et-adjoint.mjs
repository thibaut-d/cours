import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo, croix, coche } from './outils.mjs';
import { adjoints, gradient, score, temperatures } from '../../src/lib/simulateurs/lecons/differentiation-automatique-et-adjoint.ts';

// Couleurs : valeurs en noir, mode direct et aller en bleu, adjoints et retour en violet, faute ou coût en rouge, juste en vert.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur, taille]. */
const morceaux = (l, { c = encre, s = 34, a = 'middle' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k, q]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}${q ? ` font-size="${q}"` : ''}>${t}</tspan>`).join('')}</text>`;
const titre = (t, s = 44) => T(400, 58, t, { s });
const bas = (t, o = {}) => T(400, 572, t, { s: 34, ...o });
const P = Array(24).fill(0.4), Te = temperatures(P), { g, mu } = gradient(P), f = (p) => 20 * p * p + 4 * (2.5 * p - 1.5) ** 2;

/** Graphe du petit programme. `sous` : second nombre de chaque sommet ; `pentes` : sur les flèches ; `arriere` : flèches retournées ; `traits` : couleur par flèche. */
const N = { T0: [80, 170], P: [80, 430], T1: [285, 170], e: [480, 170], c2: [675, 170], c1: [380, 430], f: [675, 430] };
const NOMS = { T0: 'T₀ = 20', P: 'P = 0.4', T1: 'T₁ = 19.5', e: 'e = −0.5', c2: 'c₂ = 1', c1: 'c₁ = 3.2', f: 'f = 4.2' };
const demi = 72;
const FL = {
  T0T1: [[152, 170], [213, 170], [182, 112]], PT1: [[128, 388], [246, 214], [138, 292]], T1e: [[357, 170], [408, 170], [382, 112]], ec2: [[552, 170], [603, 170], [578, 112]],
  Pc1: [[152, 430], [308, 430], [230, 412]], c1f: [[452, 430], [603, 430], [528, 412]], c2f: [[675, 214], [675, 386], [728, 310]],
};
function graphe({ sous = {}, coul = bleu, pentes, arriere = false, traits = {}, nombres = true } = {}) {
  const fl = Object.entries(FL).map(([k, [a, b]]) => (arriere ? Fl(...b, ...a, traits[k] ?? violet, 7) : Fl(...a, ...b, traits[k] ?? gris, 7))).join('');
  const deux = Object.keys(sous).length > 0;
  const cadres = Object.values(N).map(([x, y]) => Bx(x - demi, y - 44, 2 * demi, 88, '#fff', encre, 14)).join('');
  const t = morceaux([
    ...Object.entries(N).map(([k, [x, y]]) => [x, y + (deux ? -6 : 11), nombres ? NOMS[k] : NOMS[k].split(' ')[0]]),
    ...Object.entries(sous).map(([k, v]) => [N[k][0], N[k][1] + 32, v, coul, 32]),
  ], { s: 29 });
  const p = pentes ? morceaux(Object.entries(pentes).map(([k, v]) => [...FL[k][2], v, bleu]), { s: 32 }) : '';
  return fl + cadres + t + p;
}
const PENTES = { T0T1: '× 0.9', PT1: '× 2.5', T1e: '× 1', ec2: '× −4', Pc1: '× 16', c1f: '× 1', c2f: '× 1' };

{ // 24 puissances, une note
  const b = Array.from({ length: 24 }, (_, i) => Bx(40 + i * 11, 210, 7, 170, bleu, 'none', 2)).join('');
  A['01-score'] = titre('24 settings, one score') + b + morceaux([[170, 430, '24 powers'], [170, 474, '0.4 kW each']], { s: 34, c: bleu }) + Fl(318, 295, 372, 295) + boite(380, 230, 180, 130, '', encre, '#fff') + morceaux([[470, 285, 'simulate'], [470, 328, '24 h']]) + Fl(568, 295, 620, 295) +
    morceaux([[704, 270, 'score f', violet, 34], [704, 326, '1,227', violet, 52], [704, 368, 'cents', violet, 34]]) + bas('which setting matters most?', { s: 38 });
}
A['02-formule'] = titre('a formula, then its derivative') + boite(90, 110, 620, 100, 'f = 20 P² + 4 (T₁ − 20)²', encre, '#fff', 42) + Fl(400, 220, 400, 300, bleu) + T(425, 272, 'differentiate by hand', { ...S, c: bleu }) + boite(90, 310, 620, 100, '40 P + 20 (T₁ − 20)', bleu, ciel, 42) +
  T(400, 480, 'at P = 0.4 kW: 16 − 10 = 6 cents per kW', { s: 36, c: vert }) + bas('exact, but you need a formula');
{ // droite entre deux points
  const R = repere(0, 0.8, 0, 13, { x: 60, y: 120, l: 400, h: 370 }), h = 0.2, m = (f(0.4 + h) - f(0.4)) / h;
  A['03-differences'] = titre('change one input, run again') + R.axes + Ch(suite(0, 0.8, 60, (p) => R.p(p, f(p))), encre, 6) + Lg(...R.p(0.25, f(0.4) - 0.15 * m), ...R.p(0.78, f(0.4) + 0.38 * m), rouge, 6) + Pt(...R.p(0.4, f(0.4)), bleu, 13) + Pt(...R.p(0.6, f(0.6)), bleu, 13) +
    T(R.X(0.4), R.Y(f(0.4)) + 48, 'P', { c: bleu }) + T(R.X(0.6) + 24, R.Y(f(0.6)) + 30, 'P + h', { ...S, c: bleu }) + T(20, 104, 'score f', { ...S, s: 30, c: gris }) + T(460, 526, 'power P', { ...G, s: 30, c: gris }) +
    morceaux([[500, 200, 'h = 0.01: 6.45', rouge], [500, 262, 'h = 0.001: 6.045', rouge], [500, 324, 'true slope: 6', vert]], { ...S, s: 34 }) + bas('24 inputs: 25 runs', { s: 40 });
}
{ // trois colonnes
  const c = (x, t, l, k, F) => Bx(x, 115, 240, 360, F, k) + morceaux([...t.map((u, i) => [x + 120, 165 + 40 * i, u, k, 34]), ...l.map(([y, u]) => [x + 120, y, u, encre, 30])]);
  A['04-automatique'] = titre('three ways to get a slope') + c(25, ['formula'], [[290, 'exact'], [380, 'needs'], [416, 'a formula']], encre, '#f1f5fb') + c(280, ['finite', 'differences'], [[290, 'n + 1 runs'], [380, 'error depends'], [416, 'on h']], rouge, peche) + c(535, ['automatic'], [[290, 'exact up to'], [326, 'rounding'], [380, 'follows'], [416, 'the program']], vert, menthe);
}
A['05-graphe'] = titre('values, and who uses them') + graphe() + bas('c₁: electricity, c₂: discomfort');
A['06-locale'] = titre('one slope per arrow') + graphe({ pentes: PENTES, nombres: false }) + bas('per unit at the tail: change at the tip');
A['07-chemins'] = titre('two paths from P to f') + graphe({ nombres: false, traits: { PT1: bleu, T1e: bleu, ec2: bleu, c2f: bleu, Pc1: rouge, c1f: rouge, T0T1: clair } }) + morceaux([[30, 520, 'heat: 2.5 × 1 × (−4) × 1 = −10', bleu], [30, 570, 'bill: 16 × 1 = 16', rouge], [560, 570, 'total: 6', vert, 42]], { ...S, s: 34 });
{ // boucle déroulée
  const x = [75, 245, 415, 585];
  A['08-deroule'] = titre('a loop becomes a chain') + x.map((u, i) => Bx(u - 48, 160, 96, 84, '#fff', encre) + (i ? Fl(x[i - 1] + 52, 202, u - 52, 202, gris) + Bx(u - 48, 380, 96, 84, ciel, bleu) + Fl(u, 376, u, 250, bleu) : '')).join('') + Fl(637, 202, 700, 202, gris) +
    morceaux([...x.map((u, i) => [u, 214, `T${'₀₁₂₃'[i]}`]), [752, 212, '… T₂₄'], ...x.slice(1).map((u, i) => [u, 434, `P${'₀₁₂'[i]}`, bleu])], { s: 36 }) + morceaux(x.slice(1).flatMap((u) => [[u - 85, 140, '× 0.9', gris], [u + 56, 326, '× 2.5', bleu]]), { s: 30 }) + bas('24 turns: 24 copies of the same step', { s: 36 });
}
A['09-direct'] = titre('each value carries its slope') + graphe({ sous: { T0: '0', P: '1', T1: '2.5', e: '2.5', c2: '−10', c1: '16', f: '6' }, traits: Object.fromEntries(Object.keys(FL).map((k) => [k, bleu])) }) + bas('in blue: change per kW of P', { c: bleu });
A['10-duaux'] = titre('the product rule, as a picture') + Bx(150, 120, 380, 260, '#f1f5fb', encre, 0) + Bx(530, 120, 80, 260, ciel, bleu, 0) + Bx(150, 380, 380, 80, ciel, bleu, 0) + Bx(530, 380, 80, 80, '#fff', rouge, 0) + croix(570, 420, 26) +
  morceaux([[340, 265, 'u · v', encre, 46], [570, 262, 'a · v', bleu, 30], [340, 432, 'u · b', bleu, 38], [340, 106, 'u', encre, 36], [570, 106, 'a', bleu, 36], [120, 262, 'v', encre, 36], [120, 432, 'b', bleu, 36]]) + T(630, 432, 'a · b · δ²', { ...S, c: rouge, s: 32 }) + bas('δ² = 0: the corner does not count', { s: 38 });
{ // directions
  const l = (y, d, t, v, k) => Bx(40, y, 720, 100, '#f1f5fb', clair) + morceaux([[70, y + 63, d, bleu, 40], [270, y + 63, t, encre, 34], [590, y + 65, v, k, 46]], S);
  A['11-direction'] = titre('one pass, one direction') + l(110, '(1, 0)', 'T₀ only', '−3.6', vert) + l(235, '(0, 1)', 'P only', '6', vert) + l(360, '(1, 1)', 'both', '2.4', violet) + bas('24 inputs: 24 passes for the gradient', { s: 36 });
}
{ // angle et raccourci
  const a = repere(-1, 1, 0, 1.2, { x: 50, y: 170, l: 290, h: 280 }), b = repere(-0.4, 0.8, 17.2, 20.8, { x: 440, y: 170, l: 310, h: 280 });
  A['12-pas-lisse'] = titre('right value, wrong slope') + Lg(...a.p(-1, 0), ...a.p(1, 0), gris, 4) + Ch([a.p(-1, 1), a.p(0, 0), a.p(1, 1)], bleu, 8) + Pt(...a.p(0, 0), rouge, 14) + T(195, 140, '|x|: a kink at 0', { s: 34 }) + T(195, 506, 'slope −1 or 1?', { c: rouge }) +
    Lg(...b.p(-0.4, 17.2), ...b.p(0.8, 17.2), gris, 4) + Ch([b.p(0, 18.5), b.p(0.8, 20.5)], bleu, 8) + Lg(...b.p(-0.28, 18.5), ...b.p(0.28, 18.5), rouge, 8) + Pt(...b.p(0, 18.5), rouge, 14) + T(595, 140, 'shortcut if P = 0', { s: 34 }) + T(b.X(0.4) - 10, b.Y(19.9), 'true: 2.5', { ...G, c: bleu, s: 32 }) + T(595, 506, 'computed slope: 0', { c: rouge }) + bas('the tool gives no warning', { s: 36 });
}
{ // √a
  const R = repere(0, 8, 0, 3.2, { x: 70, y: 110, l: 660, h: 380 });
  A['13-critere'] = titre('right answer, zero turns') + R.axes + Ch(suite(0, 1, 100, (u) => R.p(8 * u * u, Math.sqrt(8) * u)), bleu, 7) + Lg(...R.p(0.8, 1.2), ...R.p(7.6, 2.9), vert, 6) + Lg(...R.p(1.6, 2), ...R.p(7.6, 2), rouge, 6) + Pt(...R.p(4, 2), encre, 14) +
    T(R.X(3.7), R.Y(2.55), 'true slope: 0.25', { ...G, c: vert }) + T(R.X(4.6), R.Y(1.62), 'computed slope: 0', { ...S, c: rouge }) + T(R.X(1.2), R.Y(0.6), '√a', { c: bleu, s: 40 }) + T(R.X(4), 532, 'a = 4', { s: 32, c: gris }) + bas('one more turn fixes the slope', { s: 36 }).replace('y="572"', 'y="582"');
}
A['14-inverse'] = titre('start from f, walk back') + graphe({ sous: { T0: '−3.6', P: '6', T1: '−4', e: '−4', c2: '1', c1: '1', f: '1' }, coul: violet, arriere: true }) + bas('in purple: change of f per unit', { c: violet });
A['15-accumuler'] = titre('used twice, paid twice') + boite(60, 250, 130, 110, 'P', encre, '#fff', 48) + Fl(400, 160, 200, 270, violet, 8) + Fl(400, 450, 200, 340, violet, 8) + morceaux([[415, 158, '−10', violet, 44], [415, 198, 'from T₁', gris, 32], [415, 455, '16', violet, 44], [415, 495, 'from c₁', gris, 32]], S) +
  boite(560, 180, 200, 100, '+= : 6', vert, menthe, 42) + Bx(560, 330, 200, 150, peche, rouge) + morceaux([[660, 388, '= : 16', rouge, 42], [660, 448, 'or −10', rouge, 42]]) + bas('add, never overwrite', { s: 38 });
{ // ruban
  const c = [['T₁', '19.5'], ['e', '−0.5'], ['c₂', '1'], ['c₁', '3.2'], ['f', '4.2']];
  A['16-ruban'] = titre('record forwards, read backwards') + T(400, 150, 'out: keep the values', { c: bleu, s: 38 }) + Fl(60, 190, 740, 190, bleu, 9) + c.map((_, i) => Bx(50 + i * 140, 230, 140, 140, i % 2 ? '#fff' : '#f1f5fb', encre, 0)).join('') + morceaux(c.flatMap(([n, v], i) => [[120 + i * 140, 285, n, gris, 38], [120 + i * 140, 342, v, encre, 40]])) + Fl(740, 410, 60, 410, violet, 9) + T(400, 480, 'back: add the adjoints', { c: violet, s: 38 });
}
{ // jacobienne vide : 24 lignes, 3 colonnes
  const [x, y, l, h] = [270, 145, 180, 400];
  A['17-choisir'] = titre('72 cells to fill') + Bx(x, y, l, h, '#fff', encre, 0) + [1, 2].map((i) => Lg(x + i * 60, y, x + i * 60, y + h, gris, 3)).join('') + Array.from({ length: 23 }, (_, i) => Lg(x, y + ((i + 1) * h) / 24, x + l, y + ((i + 1) * h) / 24, gris, 2)).join('') +
    T(360, 125, '3 powers in', { c: bleu, s: 36 }) + morceaux([[140, 325, '24'], [140, 368, 'temperatures'], [140, 411, 'out']], { s: 34, c: violet }) + morceaux([[625, 290, 'forward'], [625, 340, 'or reverse'], [625, 390, 'mode?']], { s: 44 });
}
{ // coût
  const c = (x, t, l, k, F) => Bx(x, 110, 350, 350, F, k) + morceaux([[x + 175, 170, t, k, 42], ...l.map((u, i) => [x + 175, 240 + i * 62 + (i > 1 ? 12 : 0), u, i === 1 ? k : encre, i === 1 ? 46 : 32])]);
  A['18-cout'] = titre('count the inputs and the outputs', 42) + c(35, 'forward', ['one pass per input', 'n × c', 'almost no memory'], bleu, ciel) + c(415, 'reverse', ['one pass per output', 'm × c', 'keeps the values'], violet, lilas) + bas('c: a small factor, usually 2 to 3', { s: 36 });
}
{ // température
  const R = repere(0, 24, 14, 21, { x: 80, y: 120, l: 660, h: 370 });
  A['19-piece'] = titre('0.4 kW all day long') + R.axes + Te.map((t, k) => (k ? Lg(...R.p(k, 20), ...R.p(k, t), '#f0b49c', 5) : '')).join('') + Lg(...R.p(0, 20), ...R.p(24, 20), vert, 5, '14 10') + Te.map((t, k) => Pt(...R.p(k, t), bleu, 8)).join('') +
    T(R.X(24), R.Y(20) - 18, 'target: 20 °C', { ...G, c: vert }) + T(R.X(24), R.Y(15.4) + 46, '15.4 °C', { ...G, c: bleu }) + T(R.X(7), R.Y(15.6), 'gaps', { c: rouge }) + T(20, 104, 'temperature', { ...S, s: 30, c: gris }) + T(80, 526, '0 h', { s: 30, c: gris }) + T(740, 526, '24 h', { s: 30, c: gris }) + bas('score: 1,227 cents', { s: 38 }).replace('y="572"', 'y="578"');
}
{ // trois heures à rebours
  const x = [160, 400, 640];
  A['20-remonter'] = titre('from T₃, back to the start') + x.map((u, i) => Bx(u - 75, 130, 150, 120, lilas, violet) + Bx(u - 85, 400, 170, 110, ciel, bleu) + Fl(u, 256, u, 394, bleu)).join('') + Fl(559, 190, 481, 190, violet) + Fl(319, 190, 241, 190, violet) +
    morceaux(x.flatMap((u, i) => [[u, 178, `T${'₁₂₃'[i]}`, encre, 36], [u, 230, ['0.81', '0.9', '1'][i], violet, 42], [u, 446, `P${'₀₁₂'[i]}`, encre, 36], [u, 495, ['2.025', '2.25', '2.5'][i], bleu, 42]])) + morceaux([[280, 160, '× 0.9', violet], [520, 160, '× 0.9', violet], ...x.map((u) => [u + 58, 335, '× 2.5', bleu])], { s: 32 }) + bas('°C at the end, per kW of each hour');
}
{ // gradient
  const R = repere(0, 24, -650, 0, { x: 125, y: 150, l: 570, h: 340 });
  A['21-recurrence'] = titre('one return trip, 24 slopes') + g.map((v, k) => Bx(R.X(k) + 3, R.Y(0), 18, R.Y(v) - R.Y(0), k === 9 ? violet : '#b9a0cf', 'none', 2)).join('') + Lg(R.X(0), R.Y(0), R.X(24), R.Y(0), gris, 5) + T(20, 104, '∂f/∂P (cents per kW)', { ...S, s: 30, c: gris }) +
    T(R.X(0) - 6, R.Y(g[0]) + 4, '−446', { ...G, s: 34 }) + T(R.X(9.5), R.Y(g[9]) + 44, '−602', { c: violet, s: 38 }) + T(R.X(24) + 6, R.Y(g[23]) + 8, '−76', { ...S, s: 34 }) + morceaux([[R.X(1), 138, '10 pm'], [R.X(9.5), 138, '7 am'], [R.X(23.4), 138, '10 pm']], { s: 30, c: gris }) + bas('more heat helps at every hour, most at 7 am');
}
{ // prix d’un degré
  const R = repere(1, 24, -270, 0, { x: 90, y: 130, l: 640, h: 370 });
  A['22-prix'] = titre('how much is one degree worth?', 42) + R.axes.replace(/y1="500" x2="730" y2="500"/, 'y1="130" x2="730" y2="130"') + Ch(Array.from({ length: 24 }, (_, i) => R.p(i + 1, mu[i + 1])), violet, 7) + Pt(...R.p(7, mu[7]), rouge, 14) + T(20, 104, 'adjoint μ (cents per °C)', { ...S, s: 30, c: gris }) +
    T(R.X(1) + 14, R.Y(mu[1]) - 18, '−180', { ...S, c: violet }) + T(680, 185, '−37', { ...G, c: violet }) + T(330, 250, '5 am: −241.5', { c: rouge, s: 36 }) + Lg(R.X(7), 268, R.X(7), R.Y(mu[7]) - 20, rouge, 4) + T(735, 118, 'hours', { ...G, s: 30, c: gris }) + bas('+0.01 °C at 5 am: score −2.41 cents', { s: 38 });
}
{ // points de reprise
  const X = (k) => 70 + k * 27.5;
  A['23-memoire'] = titre('keep a few states, redo the rest', 42) + Lg(X(0), 300, X(24), 300, gris, 6) + Array.from({ length: 25 }, (_, k) => Pt(X(k), 300, k % 6 || k === 24 ? clair : vert, k % 6 || k === 24 ? 8 : 18)).join('') + morceaux([0, 6, 12, 18, 24].map((k) => [X(k), 360, `${k} h`, k === 24 ? gris : vert]), { s: 32 }) +
    Fl(X(18), 235, X(24), 235, bleu, 9) + Fl(X(24), 415, X(18), 415, violet, 9) + T(X(24) + 20, 205, '1. redo from 18 h', { ...G, c: bleu }) + T(X(24) + 20, 475, '2. then go back', { ...G, c: violet }) + T(X(0) - 25, 205, 'kept states', { ...S, c: vert }) + bas('10 states in memory instead of 25', { s: 38 });
}
{ // courbe en V, calculée avec la fenêtre
  // Direction du programme 04-verifier.py (graine 2026), arrondie à quatre décimales.
  const d = [-0.7618, 0.005, 0.0236, 0.72, -0.7947, -0.5534, 0.2021, 0.1131, 0.5667, 0.0956, 0.4611, 0.5362, 0.5021, 0.173, -0.5201, 0.2284, -0.7785, 0.6335, -0.1007, 0.6295, 0.3704, 0.3588, -0.5796, -0.497];
  const pente = (G2) => G2.reduce((s, v, k) => s + v * d[k], 0), F = (h) => score(P.map((p, k) => p + h * d[k]), 0.01);
  const hs = Array.from({ length: 23 }, (_, i) => 10 ** (-12 + i / 2)).concat(0.35), E = (G2) => hs.map((h) => [h, Math.abs((F(h) - F(-h)) / (2 * h) - pente(G2))]);
  const juste = E(gradient(P, 0.01).g), faux = E(gradient(P, 0.01, 0).g);
  A.V = { juste, faux };
  const R = repereLog(1e-12, 1, 1e-10, 1e4, { z: { x: 125, y: 120, l: 615, h: 370 } });
  const pt = (l, c) => Ch(l.map((p) => R.p(...p)), c, 4) + l.map((p) => Pt(...R.p(...p), c, 8)).join('');
  A['24-courbe-v'] = titre('a V, or a plateau') + [1e-12, 1e-8, 1e-4, 1].map((h) => Lg(R.X(h), 120, R.X(h), 490, clair, 3)).join('') + [1e-8, 1e-4, 1].map((e) => Lg(125, R.Y(e), 740, R.Y(e), clair, 3)).join('') + R.axes + pt(juste, vert) + pt(faux, rouge) + halo(T(R.X(1e-6), R.Y(131) - 28, 'wrong gradient: 131', { c: rouge, s: 36 })) + halo(T(R.X(3e-6), R.Y(1e-3), 'right gradient', { c: vert, s: 36 })) + T(20, 104, 'gap E (log)', { ...S, s: 30, c: gris }) +
    morceaux([[R.X(1e-12), 528, '10⁻¹²'], [R.X(1e-8), 528, '10⁻⁸'], [R.X(1e-4), 528, '10⁻⁴'], [R.X(1), 528, '1']], { s: 32, c: gris }) + morceaux([[112, R.Y(1e-8) + 11, '10⁻⁸'], [112, R.Y(1e-4) + 11, '10⁻⁴'], [112, R.Y(1) + 11, '1']], { s: 32, c: gris, a: 'end' }) + T(420, 578, 'step h (log)', { s: 32, c: gris });
}
{ // produit scalaire
  const l = (y, t, a, b, ok, k) => Bx(30, y, 740, 110, '#f1f5fb', clair) + morceaux([[50, y + (t[1] ? 50 : 66), t[0], encre, 30], ...(t[1] ? [[50, y + 88, t[1], encre, 30]] : []), [370, y + 68, a, bleu, 36], [540, y + 68, b, violet, 36]], S) + (ok ? coche(720, y + 55) : k ? croix(720, y + 55, 18) : '');
  A['25-produit-scalaire'] = titre('two routes, one number') + morceaux([[425, 130, 'forward', bleu], [595, 130, 'reverse', violet]], { s: 34 }) + l(150, ['both right'], '−2.789', '−2.789', true) + l(280, ['return trip', 'forgets window'], '−2.789', '−3.126', false, true) + l(410, ['same mistake', 'in both'], '−2.905', '−2.905', false, false) + T(720, 480, '?', { c: rouge, s: 56 }) + bas('equal, yet wrong: the last one is not seen', { c: rouge });
}
A['26-million'] = titre('1,051,200 settings, one score') + Bx(35, 120, 350, 250, peche, rouge) + Bx(415, 120, 350, 250, menthe, vert) + morceaux([[210, 180, 'finite differences', rouge, 36], [210, 275, '1,051,201', encre, 50], [210, 330, 'runs', encre, 36], [590, 180, 'reverse mode', vert, 36], [590, 270, 'one trip out,', encre, 40], [590, 325, 'one trip back', encre, 40]]) +
  morceaux([[400, 435, 'if one output'], [400, 487, 'if differentiable'], [400, 539, 'if enough memory']], { s: 36, c: violet });
if (process.env.V_CHIFFRES) console.log(A.V.juste.map(([h, e]) => `${h.toExponential(1)} ${e.toExponential(1)}`).join(' | '), A.V.faux.at(-2));
delete A.V;
export default A;
