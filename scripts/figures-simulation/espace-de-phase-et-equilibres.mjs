import { encre, bleu, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, halo } from './outils.mjs';
import { avancer, energie, euler, lame, ressort, rk4 } from '../../src/lib/simulateurs/lecons/espace-de-phase-et-equilibres.ts';

// Trajectoires : RK4, pas de 0,002 s, sauf les figures 16 et 21 (0,01 s, RK4 et Euler).
// Couleurs : équilibre qui rappelle en vert, équilibre instable en rouge, trajectoires en bleu et violet.
const A = {};
const E = { a: 'end' }, S = { a: 'start' };
const titre = (t, s = 40) => T(400, 56, t, { s });
const vol = (f, u, t, h = 0.002) => avancer(rk4, f, u, t, h);
const chemin = (R, l, c, e = 6, d = '') => Ch(l.filter((_, i) => i % 5 === 0 || i === l.length - 1).map((u) => R.p(...u)), c, e, d);
/** Pointe de flèche posée sur une trajectoire, au rang i. */
const pointe = (R, l, i, c, k = 1) => {
  const [x, y] = R.p(...l[i]), [a, b] = R.p(...l[i + 6]), w = (Math.atan2(b - y, a - x) * 180) / Math.PI;
  return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(1)})" d="M${14 * k} 0L${-14 * k} ${-13 * k}V${13 * k}Z" fill="${c}"/>`;
};
/** Plan de phase : axes qui se croisent en (0 ; 0), graduations légères. */
const plan = (R, x0, x1, y0, y1) => Lg(R.X(x0), R.Y(0), R.X(x1), R.Y(0), gris, 4) + Lg(R.X(0), R.Y(y0), R.X(0), R.Y(y1), gris, 4);
const noms = (R, x1, y1, x = 'x (cm)', y = 'v (cm/s)') => T(R.X(x1), R.Y(0) + 40, x, { ...E, s: 30, c: gris }) + T(R.X(0) + 14, R.Y(y1) + 24, y, { ...S, s: 30, c: gris });
const coins = T(45, 112, 'up: v (cm/s)', { ...S, s: 30, c: gris }) + T(755, 520, 'across: x (cm)', { ...E, s: 30, c: gris });
/** Noms des axes, en dernière ligne. */
const axesBas = (x = 'x (cm)') => T(400, 588, `across: ${x}, up: v (cm/s)`, { s: 28, c: gris });
const Z = { x: 50, y: 85, l: 700, h: 430 };

{ // le dispositif : une lame bombée, vue de dessus
  const arc = (s) => suite(0, 1, 60, (t) => [400 + s * 150 * (1 - Math.cos(2 * Math.PI * t)) / 2, 110 + 330 * t]);
  A['01-lame'] = titre('one strip, two resting places') + Bx(300, 84, 200, 26, clair, gris, 4) + Bx(300, 440, 200, 26, clair, gris, 4) + Ch(arc(-1), gris, 7, '16 14') + Ch(arc(1), vert, 11) + Lg(400, 125, 400, 425, clair, 4, '8 12') + `<circle cx="250" cy="275" r="30" fill="#fff" stroke="${gris}" stroke-width="5" stroke-dasharray="10 9"/>` + `<circle cx="550" cy="275" r="32" fill="${vert}"/>` + T(550, 286, '1 kg', { c: '#fff', s: 28 }) + T(215, 235, 'left', { ...E, c: gris }) + T(600, 235, 'right', { ...S, c: vert }) + T(250, 520, '−5 cm', { c: gris, s: 38 }) + T(400, 520, '0', { s: 38 }) + T(550, 520, '5 cm', { c: vert, s: 38 }) + T(400, 575, 'position x, seen from above', { s: 32 });
}
{ // trois états, même position
  const R = repere(-1, 7, -55, 55, Z), l = [[0, encre, 'stopped'], [40, bleu, 'going right'], [-40, violet, 'going left']];
  A['02-etat'] = titre('same photo, three different states') + plan(R, -1, 7, -55, 55) + noms(R, 7, 55) + Lg(R.X(3), R.Y(-50), R.X(3), R.Y(50), clair, 5, '10 12') + l.map(([v, c, t]) => Pt(...R.p(3, v), c, 17) + halo(T(R.X(3) + 34, R.Y(v) + (v ? 12 : -18), t, { ...S, c, s: 36 }))).join('') + T(R.X(3) - 14, R.Y(0) + 42, '3', { ...E, s: 32 }) + T(400, 570, 'a point = position and velocity', { s: 38 });
}
{ // champ de flèches
  const R = repere(-7.6, 7.6, -57, 57, Z), f = lame(2);
  let g = '';
  for (let x = -7; x <= 7; x += 2) for (let v = -50; v <= 50; v += 20) {
    const p = f([x, v]), a = p[0] * (Z.l / 15.2), b = -p[1] * (Z.h / 114), d = Math.hypot(a, b), [X, Y] = R.p(x, v), k = 27;
    g += Fl(X - (a / d) * k, Y - (b / d) * k, X + (a / d) * k, Y + (b / d) * k, v > 0 ? bleu : violet, 5);
  }
  A['03-fleches'] = titre('at each state, the arrow says where next') + plan(R, -7.6, 7.6, -57, 57) + g + T(60, 548, 'top: moves right', { ...S, c: bleu, s: 34 }) + T(740, 548, 'bottom: moves left', { ...E, c: violet, s: 34 }) + axesBas();
}
const depart6 = vol(lame(2), [6, 0], 4);
{ // du temps au plan
  const G = repere(0, 1.5, 3.7, 6.3, { x: 40, y: 120, l: 320, h: 340 }), R = repere(3.7, 6.3, -11, 9, { x: 440, y: 120, l: 320, h: 340 });
  const t = depart6.slice(0, 751).map((u, i) => G.p(i * 0.002, u[0])), dix = Array.from({ length: 16 }, (_, i) => i * 50);
  A['04-trajectoire'] = titre('the clock disappears, the path stays') + G.axes + Ch(t, bleu, 6) + dix.map((i) => Pt(...t[i], encre, 7)).join('') + Lg(R.X(3.7), R.Y(0), R.X(6.3), R.Y(0), gris, 4) + chemin(R, depart6.slice(0, 751), bleu) + dix.map((i) => Pt(...R.p(...depart6[i]), encre, 7)).join('') + Pt(...G.p(0, 6), rouge, 13) + Pt(...R.p(6, 0), rouge, 13) + T(200, 108, 'x over 1.5 s', { s: 32 }) + T(600, 108, 'v against x', { s: 32 }) + T(200, 505, 'time', { s: 32, c: gris }) + T(600, 505, 'position', { s: 32, c: gris }) + T(400, 570, 'one dot every 0.1 s', { s: 36 });
}
{ // croisements
  const R = repere(-1.35, 1.35, -13.5, 13.5, { x: 40, y: 125, l: 340, h: 340 }), Q = repere(-2.2, 2.2, -33, 33, { x: 420, y: 125, l: 340, h: 340 });
  const a = vol(ressort(2), [1.25, 0], 1.6), b = vol(ressort(2), [0, 11.5], 1.6);
  const pousse = ([x, v], t) => [v, -100 * x - 2 * v + 100 * Math.cos(16 * t)], c = vol(pousse, [1, 0], 1.25);
  A['05-croisent'] = titre('do two paths ever cross?') + plan(R, -1.35, 1.35, -13.5, 13.5) + plan(Q, -2.2, 2.2, -33, 33) + chemin(R, a, bleu) + chemin(R, b, violet) + Pt(...R.p(...a[0]), bleu, 12) + Pt(...R.p(...b[0]), violet, 12) + chemin(Q, c, rouge) + Pt(...Q.p(...c[0]), rouge, 12) + T(210, 112, 'left alone', { s: 34 }) + T(590, 112, 'pushed by a machine', { s: 34 }) + T(210, 520, 'never', { c: vert, s: 42 }) + T(590, 520, 'it can', { c: rouge, s: 42 }) + T(400, 575, 'across: x, up: v', { s: 30, c: gris });
}
{ // portrait de l’oscillateur
  const R = repere(-6.4, 6.4, -57, 57, Z), d = [[5.8, 0], [-5.8, 0], [1.5, 50], [-1.5, -50], [4.6, 34], [-4.6, -34]];
  A['06-portrait'] = titre('all the futures of a mass on its spring') + plan(R, -6.4, 6.4, -57, 57) + coins + d.map((u, i) => { const l = vol(ressort(2), u, 3.5), c = i % 2 ? violet : bleu; return chemin(R, l, c, 4) + pointe(R, l, 40, c, 0.9) + Pt(...R.p(...u), c, 9); }).join('') + Pt(...R.p(0, 0), vert, 15) + T(400, 570, 'six starts, one arrival: at rest', { s: 38 });
}
const force = (x) => 50 * x - 2 * x ** 3;
{ // équilibres : zéros de la force
  const R = repere(-6.6, 6.6, -190, 190, Z);
  A['07-equilibre'] = titre('where does the push vanish?') + plan(R, -6.6, 6.6, -190, 190) + Ch(suite(-6.45, 6.45, 100, (x) => R.p(x, force(x))), bleu, 7) + [-5, 0, 5].map((x) => Pt(...R.p(x, 0), x ? vert : rouge, 16)).join('') + T(R.X(-5) - 22, R.Y(0) + 48, '−5', { s: 38, c: vert, ...E }) + T(R.X(0) + 20, R.Y(0) + 48, '0', { s: 38, c: rouge, ...S }) + T(R.X(5) - 22, R.Y(0) + 48, '5', { s: 38, c: vert, ...E }) + T(R.X(6.6), R.Y(0) - 36, 'x (cm)', { ...E, s: 30, c: gris }) + T(R.X(1.2), R.Y(155), 'push on 1 kg', { ...S, c: bleu }) + T(R.X(-1.2), R.Y(-160), 'pushed left', { ...E, c: gris, s: 32 }) + T(R.X(-1.2), R.Y(120), 'pushed right', { ...E, c: gris, s: 32 }) + T(400, 570, 'three places where it can stay', { s: 38 });
}
{ // Newton, lame penchée
  const R = repere(-6.6, 6.6, -170, 210, Z), rac = [-4.7865, -0.4026, 5.1891], dep = [[-6, 0, 118], [-1, 1, 62], [2, 1, 118], [4, 2, 62]];
  A['08-newton'] = titre('tilted strip: four starts, three equilibria', 38) + plan(R, -6.6, 6.6, -170, 210) + Ch(suite(-6.5, 6.5, 100, (x) => R.p(x, force(x) + 20)).filter((p) => p[1] > 85 && p[1] < 515), clair, 7) + dep.map(([x, k, h]) => { const [a, b] = R.p(x, 0), c = R.X(rac[k]); return Ch(suite(0, 1, 40, (t) => [a + (c - a) * t, b - 14 - 4 * h * t * (1 - t)]), bleu, 5) + `<path d="M${c.toFixed(1)} ${(b - 14).toFixed(1)}l-11 -22h22Z" fill="${bleu}"/>` + `<circle cx="${a.toFixed(1)}" cy="${b}" r="12" fill="#fff" stroke="${bleu}" stroke-width="5"/>`; }).join('') + rac.map((x, i) => Pt(...R.p(x, 0), i === 1 ? rouge : vert, 14)).join('') + rac.map((x, i) => halo(T(R.X(x) + [0, 0, 14][i], R.Y(0) + 56, ['−4.79', '−0.40', '5.19'][i], { c: i === 1 ? rouge : vert, s: 36 }))).join('') + T(400, 570, 'circles: starts of Newton’s method', { s: 34, c: bleu });
}
const rond = (R, r, c, e, d = '') => Ch(suite(0, 2 * Math.PI, 80, (w) => R.p(r * Math.cos(w), 10 * r * Math.sin(w))), c, e, d);
const carre = { x: 185, y: 85, l: 430, h: 430 };
const rondPlein = (R, r, f) => `<path d="M${suite(0, 2 * Math.PI, 80, (w) => R.p(r * Math.cos(w), 10 * r * Math.sin(w)).map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${f}"/>`;
{ // stable
  const R = repere(-1.45, 1.45, -14.5, 14.5, carre), l = vol(ressort(0), [0.9, 0], 0.62);
  A['09-stable'] = titre('stable: it stays close') + rondPlein(R, 1.25, menthe) + rond(R, 1.25, vert, 5, '14 12') + plan(R, -1.45, 1.45, -14.5, 14.5) + coins + chemin(R, l, bleu, 7) + pointe(R, l, 130, bleu) + Pt(...R.p(0.9, 0), bleu, 13) + Pt(...R.p(0, 0), vert, 14) + T(90, 310, 'allowed', { c: vert }) + T(90, 350, 'zone', { c: vert }) + T(400, 570, 'no friction: it circles for ever', { s: 38 });
}
{ // asymptotiquement stable
  const R = repere(-1.45, 1.45, -14.5, 14.5, carre), l = vol(ressort(2), [1.2, 0], 5);
  A['10-asymptotique'] = titre('asymptotically stable: it also comes back', 38) + plan(R, -1.45, 1.45, -14.5, 14.5) + coins + chemin(R, l, bleu, 6) + pointe(R, l, 130, bleu) + Pt(...R.p(1.2, 0), bleu, 13) + Pt(...R.p(0, 0), vert, 14) + T(400, 570, 'friction c = 2 kg/s', { s: 38 });
}
{ // instable
  const R = repere(0, 2.5, 0, 6.9, { x: 90, y: 95, l: 640, h: 390 }), a = vol(lame(2), [0.01, 0], 2.5), b = vol(lame(2), [0.0001, 0], 2.5), l = (q) => q.filter((_, i) => i % 5 === 0).map((u, i) => R.p(i * 0.01, u[0]));
  A['11-instable'] = titre('unstable: a tiny start is enough to leave', 38) + R.axes + Lg(90, R.Y(1), 730, R.Y(1), gris, 4, '12 10') + Ch(l(a), bleu, 7) + Ch(l(b), rouge, 7) + T(78, R.Y(1) + 10, '1', { ...E, s: 32 }) + T(78, R.Y(5) + 10, '5', { ...E, s: 32 }) + T(R.X(0.84), R.Y(5), '0.01 cm', { ...E, c: bleu }) + T(R.X(1.78), R.Y(2), '0.0001 cm', { ...S, c: rouge }) + T(90, 525, '0', { s: 32 }) + T(R.X(2.5), 525, '2.5 s', { s: 32 }) + T(400, 575, 'distance from the middle, in cm', { s: 34 });
}
{ // question
  const x = (v) => 400 + 32 * v;
  A['12-question'] = titre('released here: where does it end?') + Lg(60, 300, 740, 300, gris, 6) + [[-5, '−5 cm'], [0, '0'], [5, '5 cm']].map(([v, t]) => Lg(x(v), 280, x(v), 320, encre, 6) + T(x(v), 370, t, { s: 38 }) + T(x(v), 255, '?', { s: 60, c: violet })).join('') + Pt(x(8.5), 300, bleu, 24) + Lg(x(8.5), 268, x(8.5), 185, bleu, 5) + T(x(8.5), 165, '8.5 cm', { c: bleu, s: 40 }) + T(400, 475, 'no starting velocity', { s: 38 }) + T(400, 530, 'friction c = 2 kg/s', { s: 38 });
}
{ // tangentes
  const R = repere(-1.6, 6.9, -175, 175, Z);
  A['13-tangente'] = titre('up close, the push is a straight line') + plan(R, -1.6, 6.9, -175, 175) + Ch(suite(-1.5, 6.2, 100, (x) => R.p(x, force(x))), bleu, 7) + Lg(...R.p(-1.4, -70), ...R.p(2.6, 130), rouge, 5, '16 12') + Lg(...R.p(3.7, 130), ...R.p(6.5, -150), vert, 5, '16 12') + Pt(...R.p(0, 0), rouge, 15) + Pt(...R.p(5, 0), vert, 15) + T(R.X(0.15), R.Y(148), 'slope +50', { ...S, c: rouge }) + T(R.X(4.15), R.Y(112), 'slope −100', { ...S, c: vert }) + T(R.X(0) + 18, R.Y(0) + 46, '0', { ...S, c: rouge }) + T(R.X(5) - 20, R.Y(0) + 44, '5', { ...E, c: vert }) + T(R.X(6.9), R.Y(0) - 16, 'x (cm)', { ...E, s: 30, c: gris }) + T(400, 570, 'pushed away from 0, pulled back to 5', { s: 38 });
}
{ // jacobiennes
  const M = (x, l, c, f) => Bx(x, 205, 320, 210, f, c) + l.map((q, i) => `<text y="${290 + i * 85}" font-size="50" fill="${c}" text-anchor="middle" font-weight="700"><tspan x="${x + 95}">${q[0]}</tspan><tspan x="${x + 245}">${q[1]}</tspan></text>`).join('');
  A['14-linearisation'] = titre('one matrix for each equilibrium') + T(210, 175, 'at 0', { c: rouge, s: 42 }) + T(590, 175, 'at 5 and at −5', { c: vert, s: 42 }) + M(50, [['0', '1'], ['+50', '−2']], rouge, peche) + M(430, [['0', '1'], ['−100', '−2']], vert, menthe) + T(400, 490, 'only one number changes', { s: 40 }) + T(400, 545, 'the slope of the push', { s: 38 });
}
{ // plan des valeurs propres
  const R = repere(-11, 11, -13, 13, { x: 50, y: 90, l: 700, h: 400 });
  A['15-verdict'] = titre('look at the real part') + Bx(50, 90, 350, 400, menthe, 'none', 0) + Bx(400, 90, 350, 400, peche, 'none', 0) + Lg(50, R.Y(0), 750, R.Y(0), gris, 4) + Lg(400, 90, 400, 490, encre, 9) + [[-1, 9.95], [-1, -9.95]].map((p) => Pt(...R.p(...p), vert, 15)).join('') + [[6.14, 0], [-8.14, 0]].map((p) => Pt(...R.p(...p), rouge, 15)).join('') + T(R.X(-1.9), R.Y(9.95) + 12, '−1 + 9.95i', { ...E, c: vert }) + T(R.X(-1.9), R.Y(-9.95) + 12, '−1 − 9.95i', { ...E, c: vert }) + T(R.X(6.14), R.Y(0) - 30, '6.14', { c: rouge }) + T(R.X(-8.14), R.Y(0) - 30, '−8.14', { c: rouge }) + T(225, 540, 'comes back', { c: vert, s: 38 }) + T(575, 540, 'leaves', { c: rouge, s: 38 }) + T(400, 585, 'on the line: no answer', { s: 34 });
}
{ // muet
  const R = repere(0, 10, 0, 2.2, { x: 100, y: 95, l: 630, h: 390 }), c = (q) => { const l = vol(([x, v]) => [v, -100 * x - q * v ** 3], [1, 0], 10, 0.01); return l.filter((_, i) => i % 10 === 0).map((u, i) => R.p(i / 10, Math.hypot(u[0], u[1] / 10))); };
  A['16-muet'] = titre('same matrix, same ±10i, three fates') + R.axes + Ch(c(-0.001), rouge, 7) + Ch(c(0), encre, 6) + Ch(c(0.001), vert, 7) + T(R.X(6.6), R.Y(1.75), 'gets bigger', { ...E, c: rouge }) + T(R.X(9.9), R.Y(1.06), 'keeps its size', { ...E }) + T(R.X(9.9), R.Y(0.6), 'gets smaller', { ...E, c: vert }) + T(88, R.Y(1) + 10, '1 cm', { ...E, s: 30 }) + T(88, R.Y(2) + 10, '2 cm', { ...E, s: 30 }) + T(100, 525, '0', { s: 32 }) + T(R.X(10), 525, '10 s', { s: 32 }) + T(400, 575, 'size of the motion', { s: 34 });
}
{ // foyer autour de 5
  const R = repere(3.4, 6.6, -16, 16, Z), l = [[6.4, 0], [3.6, 0]].map((u) => vol(ressort(2), [u[0] - 5, 0], 4).map(([x, v]) => [x + 5, v]));
  A['17-foyer'] = titre('focus: it turns as it comes in') + Lg(R.X(3.4), R.Y(0), R.X(6.6), R.Y(0), gris, 4) + l.map((q, i) => chemin(R, q, i ? violet : bleu, 5) + pointe(R, q, 60, i ? violet : bleu) + Pt(...R.p(...q[0]), i ? violet : bleu, 12)).join('') + Pt(...R.p(5, 0), vert, 15) + coins + T(400, 570, 'λ = −1 ± 9.95i, around x = 5 cm', { s: 38 });
}
{ // nœud c = 25
  const R = repere(-1.7, 1.7, -17, 17, Z), d = [[1.5, 0], [-1.5, 0], [0.75, 14], [-0.75, -14], [-1.4, 14]];
  A['18-noeud'] = titre('node: it comes in without turning') + plan(R, -1.7, 1.7, -17, 17) + Lg(...R.p(-1.7, 8.5), ...R.p(1.7, -8.5), vert, 5, '16 12') + Lg(...R.p(-0.85, 17), ...R.p(0.85, -17), gris, 5, '4 12') + d.map((u, i) => { const l = vol(ressort(25), u, 2), c = i % 2 ? violet : bleu; return chemin(R, l, c, 5) + pointe(R, l, 25, c, 0.9) + Pt(...R.p(...u), c, 10); }).join('') + Pt(...R.p(0, 0), vert, 14) + halo(T(R.X(1.68), R.Y(-9.9) + 26, 'slow, −5', { ...E, c: vert, s: 32 })) + halo(T(R.X(-0.8) - 10, R.Y(16) + 6, 'fast, −20', { ...E, c: gris, s: 32 })) + T(400, 550, 'friction c = 25 kg/s', { s: 36 }) + axesBas('x − 5 (cm)');
}
{ // col
  const R = repere(-1.7, 1.7, -14, 14, Z), f = ([x, v]) => [v, 50 * x - 2 * v], d = [[-1.55, 11.6], [-1.55, 13.4], [1.55, -11.6], [1.55, -13.4]];
  const ligne = (m, c, s) => [1, -1].map((q) => { const a = R.p(0, 0), b = R.p(q * 1.6, q * 1.6 * m), [i, j] = s ? [a, b] : [b, a], w = [i[0] + (j[0] - i[0]) * 0.55, i[1] + (j[1] - i[1]) * 0.55]; return Lg(...a, ...b, c, 6) + Fl(...i, ...w, c, 6); }).join('');
  A['19-col'] = titre('saddle: one way in, one way out') + plan(R, -1.7, 1.7, -14, 14) + ligne(6.14, rouge, true) + ligne(-8.14, vert, false) + d.map((u) => { const l = vol(f, u, 0.6).filter((p) => Math.abs(p[0]) < 1.65 && Math.abs(p[1]) < 13.6); return chemin(R, l, bleu, 5) + pointe(R, l, 75, bleu, 0.9); }).join('') + Pt(...R.p(0, 0), rouge, 15) + T(R.X(1.1), R.Y(11), 'out, 6.14', { ...E, c: rouge }) + T(R.X(-1.0), R.Y(-10.5), 'in, −8.14', { ...S, c: vert, s: 34 }) + T(400, 550, 'linearised around x = 0', { s: 36 }) + axesBas();
}
{ // centre
  const R = repere(-1.45, 1.45, -14.5, 14.5, carre);
  A['20-centre'] = titre('centre: closed loops') + plan(R, -1.45, 1.45, -14.5, 14.5) + coins + [0.4, 0.8, 1.2].map((x, i) => { const l = vol(ressort(0), [x, 0], 0.63), c = [bleu, violet, bleu][i]; return chemin(R, l, c, 6) + pointe(R, l, 40, c); }).join('') + Pt(...R.p(0, 0), encre, 14) + T(400, 570, 'no friction: λ = ±10i', { s: 38 });
}
{ // Euler
  const p = (x0) => repere(-2.3, 2.3, -23, 23, { x: x0, y: 130, l: 340, h: 340 }), R = p(40), Q = p(420), a = vol(ressort(0), [1, 0], 1, 0.01), b = avancer(euler, ressort(0), [1, 0], 1, 0.01);
  A['21-euler'] = titre('same equation, same step, 1 second') + plan(R, -2.2, 2.2, -22, 22) + plan(Q, -2.2, 2.2, -22, 22) + Ch(a.map((u) => R.p(...u)), bleu, 6) + Ch(b.map((u) => Q.p(...u)), rouge, 6) + Pt(...R.p(1, 0), encre, 11) + Pt(...Q.p(1, 0), encre, 11) + T(210, 115, 'RK4', { c: bleu, s: 40 }) + T(590, 115, 'Euler', { c: rouge, s: 40 }) + T(210, 505, 'it closes', { c: bleu, s: 36 }) + T(590, 505, 'it swells', { c: rouge, s: 36 }) + T(400, 548, 'step h = 0.01 s, no friction', { s: 34 }) + axesBas();
}
// Bassins : côté d’arrivée de chaque départ, frottement 2 kg/s, pas de 0,004 s.
const cote = (x, v) => { let u = [x, v]; for (let i = 0; i < 2500; i++) { u = rk4(lame(2), u, 0.004, 0); if (energie(u) < 300) break; } return u[0] > 0; };
const NX = 350, NY = 215;
const carte = (R, x0, x1, v0, v1) => { let d = ''; const dx = (x1 - x0) / NX, dv = (v1 - v0) / NY; for (let j = 0; j < NY; j++) { let i = 0; while (i < NX) { if (!cote(x0 + (i + 0.5) * dx, v0 + (j + 0.5) * dv)) { i++; continue; } const k = i; while (i < NX && cote(x0 + (i + 0.5) * dx, v0 + (j + 0.5) * dv)) i++; const [a, b] = R.p(x0 + k * dx, v0 + (j + 1) * dv), [c, e] = R.p(x0 + i * dx, v0 + j * dv); d += `M${a.toFixed(1)} ${b.toFixed(1)}H${c.toFixed(1)}V${(e + 0.5).toFixed(1)}H${a.toFixed(1)}Z`; } } return `<path d="${d}" fill="#a9e6d3"/>`; };
{ // bassins
  const R = repere(-12, 12, -80, 80, Z);
  A['22-bassin'] = titre('each colour leads to its own side') + Bx(50, 85, 700, 430, lilas, 'none', 0) + carte(R, -12, 12, -80, 80) + plan(R, -12, 12, -80, 80) + Pt(...R.p(5, 0), vert, 14) + Pt(...R.p(-5, 0), violet, 14) + Pt(...R.p(0, 0), rouge, 14) + Pt(...R.p(8.5, 0), encre, 13) + T(R.X(5), R.Y(0) + 46, '5', { c: vert, s: 36 }) + T(R.X(-5), R.Y(0) + 46, '−5', { c: violet, s: 36 }) + T(R.X(8.5) + 4, R.Y(0) - 26, '8.5', { s: 30 }) + T(60, 550, 'green: ends right', { ...S, c: vert, s: 34 }) + T(740, 550, 'purple: ends left', { ...E, c: violet, s: 34 }) + axesBas();
}
const pot = (x) => energie([x, 0]);
{ // relief
  const R = repere(-8, 8, -30, 640, { x: 60, y: 90, l: 680, h: 390 });
  A['23-relief'] = titre('two valleys, one pass') + Ch(suite(-7.75, 7.75, 160, (x) => R.p(x, pot(x))), encre, 7) + [-5, 5].map((x) => Pt(R.X(x), R.Y(0) - 16, vert, 17)).join('') + Pt(R.X(0), R.Y(312.5) - 17, rouge, 17) + T(R.X(0), R.Y(312.5) - 55, '312.5', { c: rouge, s: 38 }) + T(R.X(-5), 520, '−5', { c: vert, s: 36 }) + T(R.X(0), 520, '0', { c: rouge, s: 36 }) + T(R.X(5), 520, '5 cm', { c: vert, s: 36 }) + T(400, 575, 'height: energy V when v = 0', { s: 36 });
}
/** Ligne de niveau V = e, côté droit. */
const niveau = (e) => { const s = Math.sqrt(2 * e), a = suite(-Math.PI / 2, Math.PI / 2, 80, (w) => [Math.sqrt(Math.max(0, 25 + s * Math.sin(w))), s * Math.cos(w)]); return [...a, ...a.toReversed().map(([x, v]) => [x, -v])]; };
{ // Lyapunov
  const R = repere(2.6, 7, -21, 21, Z), l = vol(lame(2), [6.35, 0], 3), n = [20, 70, 140];
  A['24-lyapunov'] = titre('the path only goes down') + n.toReversed().map((e, i) => `<path d="M${niveau(e).map((u) => R.p(...u).map((q) => q.toFixed(1)).join(' ')).join('L')}Z" fill="${['#eefaf6', menthe, '#b6ecdc'][i]}" stroke="${vert}" stroke-width="4"/>`).join('') + chemin(R, l, bleu, 6) + pointe(R, l, 60, bleu) + Pt(...R.p(6.35, 0), bleu, 12) + Pt(...R.p(5, 0), encre, 13) + n.slice(1).map((e) => { const y = R.Y(Math.sqrt(2 * e)); return Bx(R.X(5) - 62, y - 19, 140, 38, '#fff', 'none', 8) + T(R.X(5) + 8, y + 11, `V = ${e}`, { c: vert, s: 30 }); }).join('') + T(400, 550, 'V falls towards 0', { s: 36 }) + axesBas();
}
{ // V en escalier
  const R = repere(0, 2, 0, 64, { x: 90, y: 95, l: 640, h: 390 }), v = depart6.slice(0, 1001), k = v.map((u, i) => (i && u[1] * v[i - 1][1] < 0 ? i : 0)).filter(Boolean);
  A['25-arret'] = titre('stopped, but not at rest') + R.axes + Ch(v.filter((_, i) => i % 4 === 0).map((u, i) => R.p(i * 0.008, energie(u))), bleu, 7) + [0, ...k].map((i) => Pt(...R.p(i * 0.002, energie(v[i])), rouge, 13)).join('') + T(R.X(0.42), R.Y(50), 'red dots: v = 0', { ...S, c: rouge, s: 36 }) + T(R.X(0.42), R.Y(42.5), 'the fall of V pauses', { ...S, s: 34 }) + T(70, R.Y(60.5) + 12, '60', { ...E, s: 30 }) + T(90, 525, '0', { s: 32 }) + T(R.X(2), 525, '2 s', { s: 32 }) + T(400, 575, 'energy V along one path', { s: 34, c: bleu });
}
{ // garantie
  const R = repere(-1.5, 9.5, -31, 31, Z), P = niveau(312.5);
  A['26-garantie'] = titre('inside this pocket, no way out') + `<path d="M${P.map((u) => R.p(...u).map((q) => q.toFixed(1)).join(' ')).join('L')}Z" fill="${menthe}" stroke="${vert}" stroke-width="6"/>` + plan(R, -1.5, 9.5, -31, 31) + Pt(...R.p(0, 0), rouge, 14) + Pt(...R.p(5, 0), vert, 15) + Lg(R.X(7.07), R.Y(0) - 14, R.X(7.07), R.Y(0) + 14, encre, 6) + T(R.X(7.07) + 14, R.Y(0) - 26, '7.07', { ...S, s: 36 }) + T(R.X(5), R.Y(0) + 48, '5', { c: vert, s: 36 }) + T(R.X(0) - 16, R.Y(0) + 48, '0', { ...E, c: rouge, s: 36 }) + T(R.X(4.6), R.Y(9), 'V below 312.5', { c: vert, s: 34 }) + T(R.X(0) + 16, 109, 'v (cm/s)', { ...S, s: 30, c: gris }) + T(R.X(9.5), R.Y(0) + 42, 'x (cm)', { ...E, s: 30, c: gris }) + T(400, 570, 'outside: calculate the path', { s: 38 });
}
A['27-reponse'] = titre('pushed a little: does it come back?') + [['middle, 0 cm', 'no', rouge, peche], ['sides, with friction', 'yes, if gently', vert, menthe], ['sides, no friction', 'stays close', encre, '#f1f5fb']].map(([a, b, c, f], i) => T(60, 185 + i * 125, a, { ...S, s: 38 }) + boite(460, 125 + i * 125, 290, 95, b, c, f, 38)).join('') + T(400, 545, 'gently: V below 312.5', { s: 40, c: vert });
export default A;
