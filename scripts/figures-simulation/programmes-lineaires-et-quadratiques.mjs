import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche } from './outils.mjs';
import { sommets } from '../../src/lib/simulateurs/lecons/programmes-lineaires-et-quadratiques.ts';
import reference from '../../src/lib/simulateurs/references/programmes-lineaires-et-quadratiques.json' with { type: 'json' };

// Couleurs : scie en bleu, cabine en violet, gain et plans permis en vert, ce qui est interdit ou perdu en rouge.
const A = {};
const S = { a: 'start' }, G = { a: 'end' };
const { cos, sin, sqrt, PI, min } = Math;
const titre = (t, s = 44) => T(400, 58, t, { s });
const forme = (p, f, c = 'none', e = 4) => Ch([...p, p[0]], c, e).replace('fill="none"', `fill="${f}"`);
/** Un seul élément texte pour plusieurs morceaux [x, y, texte, couleur, taille]. */
const morceaux = (l, { c = encre, s = 34, a = 'start' } = {}) =>
  `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${l.map(([x, y, t, k, q]) => `<tspan x="${r(x)}" y="${r(y)}"${k ? ` fill="${k}"` : ''}${q ? ` font-size="${q}"` : ''}>${t}</tspan>`).join('')}</text>`;
const coupe = (id, z, contenu) => `<clipPath id="${id}"><rect x="${r(z.x)}" y="${r(z.y)}" width="${r(z.l)}" height="${r(z.h)}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`;
/** Barre d’heures : `u` utilisées sur `b`, à l’échelle `e` pixels par heure ; ce qui dépasse est en rouge. */
const barre = (x, y, u, b, e, c, F, h = 56) => Bx(x, y, b * e, h, F, c, 6) + Bx(x, y, min(u, b) * e, h, c, c, 6) + (u > b ? Bx(x + b * e, y, (u - b) * e, h, rouge, rouge, 6) : '');

/** Carte des plans : x chaises, y tables. */
const Z = { x: 95, y: 115, l: 640, h: 400 };
const RC = repere(0, 32, 0, 24, Z);
const COINS = sommets(60, 80);
const zone = (R) => forme(COINS.map((p) => R.p(...p)), menthe);
const bordScie = (R, e = 7) => Lg(...R.p(0, 20), ...R.p(15, 10), bleu, e), bordCabine = (R, e = 7) => Lg(...R.p(15, 10), ...R.p(20, 0), violet, e);
const noms = RC.axes + T(735, 565, 'x: chairs per week', { ...G, s: 30, c: gris }) + T(20, 102, 'y: tables per week', { ...S, s: 30, c: gris });
/** Droite 90x + 115y = c, entre deux abscisses. */
const iso = (R, c, a, b, k = vert, e = 6, d = '14 12') => Lg(...R.p(a, (c - 90 * a) / 115), ...R.p(b, (c - 90 * b) / 115), k, e, d);
const NOMS = ['chair', 'table', 'bookcase'];

{ // les données
  const c = [70, 330, 500];
  const rang = (y, t) => `<text font-size="40" font-weight="700" fill="${encre}"><tspan x="${c[0]}" y="${y}">${t[0]}</tspan><tspan x="${c[1]}" y="${y}" fill="${bleu}">${t[1]}</tspan><tspan x="${c[2]}" y="${y}" fill="${violet}">${t[2]}</tspan><tspan x="655" y="${y}" fill="${vert}">${t[3]}</tspan></text>`;
  A['01-atelier'] = titre('hours and profit, for one item') + rang(150, ['', 'saw', 'booth', 'profit']).replaceAll('font-size="40"', 'font-size="36"') + Lg(60, 175, 750, 175, clair, 5) + rang(242, ['chair', '2 h', '4 h', '€90']) + rang(322, ['table', '3 h', '2 h', '€115']) + rang(402, ['bookcase', '1 h', '4 h', '€105']) +
    T(60, 512, 'each week:', { ...S, s: 36 }) + boite(275, 465, 220, 76, 'saw 60 h', bleu, ciel, 36) + boite(515, 465, 240, 76, 'booth 80 h', violet, lilas, 36);
}
A['02-programme'] = titre('10 of each: does it fit?') + T(60, 160, 'saw: 60 h needed, 60 h available', { ...S, s: 34, c: bleu }) + barre(60, 182, 60, 60, 6, bleu, ciel, 70) + coche(480, 217) +
  T(60, 330, 'booth: 100 h needed, 80 h available', { ...S, s: 34, c: violet }) + barre(60, 352, 100, 80, 6, violet, lilas, 70) + croix(715, 387) + T(400, 520, 'one broken limit rules the plan out', { s: 38 });
{ // meilleure pièce, pas meilleur plan
  const g = (x, t, u, v, e, c, F) => Bx(x, 105, 345, 420, F, c) + morceaux([[x + 172, 160, t[0], encre, 34], [x + 172, 202, t[1], encre, 34]], { a: 'middle' }) + T(x + 25, 255, `saw ${u} h / 60`, { ...S, s: 30, c: bleu }) + barre(x + 25, 268, u, 60, 3.6, bleu, ciel, 44) + T(x + 25, 358, `booth ${v} h / 80`, { ...S, s: 30, c: violet }) + barre(x + 25, 371, v, 80, 3.6, violet, lilas, 44) + T(x + 172, 490, e, { s: 46, c });
  A['03-instinct'] = titre('the best item, not the best plan') + g(45, ['20 tables', 'only'], 60, 40, '€2,300', rouge, '#fff6f0') + g(410, ['15 chairs', '+ 10 tables'], 60, 80, '€2,500', vert, '#f2fcf9') + T(400, 578, 'on the left, the booth waits', { s: 34 });
}
{ // 16,4 par semaine : un rythme
  A['04-lineaire'] = titre('16.4 tables a week') + [16, 17, 16, 17, 16].map((n, i) => boite(50 + i * 143, 170, 128, 130, String(n), bleu, ciel, 56)).join('') + `<text font-size="32" font-weight="700" fill="${gris}" text-anchor="middle">${[1, 2, 3, 4, 5].map((n, i) => `<tspan x="${114 + i * 143}" y="350">week ${n}</tspan>`).join('')}</text>` + T(400, 450, '82 tables in 5 weeks', { s: 44, c: vert }) + T(400, 530, 'a rate, not a broken table', { s: 38 });
}
A['05-zone'] = titre('four edges, four corners') + zone(RC) + noms + bordScie(RC) + bordCabine(RC) + COINS.map((p) => Pt(...RC.p(...p), encre, 13)).join('') + T(RC.X(6), RC.Y(6), 'allowed', { ...S, s: 38, c: vert }) +
  T(RC.X(8), RC.Y(17.2), 'saw edge', { ...S, s: 34, c: bleu }) + T(RC.X(18.6), RC.Y(5), 'booth edge', { ...S, s: 34, c: violet }) + T(RC.X(16), RC.Y(10.6), '(15, 10)', { ...S, s: 34 }) + T(RC.X(0.8), RC.Y(21), '(0, 20)', { ...S, s: 34 }) + T(RC.X(20.8), RC.Y(0.8), '(20, 0)', { ...S, s: 34 }) + T(RC.X(0.8), RC.Y(0.8), '(0, 0)', { ...S, s: 34 });
const R6 = repere(0, 38.4, 0, 24, Z); // mêmes échelles sur les deux axes : la flèche est vraiment perpendiculaire
A['06-droites'] = titre('push the line') + zone(R6) + noms.replace(RC.axes, R6.axes).replace('y="565"', 'y="588"') + bordScie(R6, 5) + bordCabine(R6, 5) + iso(R6, 1200, 0, 13.33) + iso(R6, 1800, 0, 20) + Fl(...R6.p(6, 1800 / 115 - 6 * 90 / 115), ...R6.p(6 + 90 * 0.055, 1800 / 115 - 540 / 115 + 115 * 0.055), vert, 9) +
  T(R6.X(13.33), 550, '€1,200', { s: 30, c: vert }) + T(R6.X(20), 550, '€1,800', { s: 30, c: vert }) + T(R6.X(11.6), R6.Y(18.2), 'more profit', { ...S, s: 34, c: vert }) + T(735, 160, 'where does it stop?', { ...G, s: 38 });
A['07-coin'] = titre('the last corner touched wins') + zone(RC) + noms + bordScie(RC, 5) + bordCabine(RC, 5) + iso(RC, 2500, 1, 27) + COINS.map((p) => Pt(...RC.p(...p), p[0] === 15 ? vert : encre, p[0] === 15 ? 17 : 12)).join('') +
  T(RC.X(16.4), RC.Y(11), '€2,500', { ...S, s: 40, c: vert }) + T(RC.X(0.8), RC.Y(13.6), '€2,300', { ...S, s: 34 }) + T(RC.X(17.6), RC.Y(0.9), '€1,800', { ...G, s: 34 }) + T(RC.X(0.8), RC.Y(0.9), '0', { ...S, s: 34 }) + T(735, 160, '€115 per table', { ...G, s: 34, c: vert });
{ // trois cas
  const z = (x) => ({ x, y: 150, l: 210, h: 250 });
  const c = (x, k) => Bx(x - 15, 110, 240, 320, '#fff', k), t = (x, l, k) => morceaux(l.map((u, i) => [x + 105, 480 + i * 42, u, k, 34]), { a: 'middle' });
  const d = z(550), R = repere(0, 21, 0, 25, d);
  A['08-cas'] = titre('three special cases') + c(50, rouge) + forme([[60, 400], [150, 400], [60, 310]], ciel, bleu) + forme([[240, 160], [240, 260], [140, 160]], lilas, violet) + t(50, ['no plan'], rouge) +
    c(300, rouge) + coupe('c8', { x: 287, y: 112, l: 236, h: 316 }, forme([[310, 400], [560, 330], [560, 60], [400, 60]], menthe)) + Lg(310, 400, 507, 345, bleu, 6) + Lg(310, 400, 384, 118, violet, 6) + Fl(360, 340, 470, 190, vert, 9) + t(300, ['no maximum'], rouge) +
    c(550, vert) + zone(R) + bordCabine(R, 5) + Lg(...R.p(0, 20), ...R.p(15, 10), vert, 14) + t(550, ['several best'], vert) + T(400, 575, 'always ask which case you are in', { s: 34 });
}
{ // croisements
  const l = (y, a, b, c, F) => Bx(50, y, 700, 150, F, c) + morceaux([[80, y + 62, a[0], encre, 34], [80, y + 110, a[1], encre, 34], [720 - 0, y + 92, '', c]]) + T(725, y + 92, b, { ...G, s: b.length > 5 ? 54 : 64, c });
  A['09-trop-de-coins'] = titre('crossing the limits') + T(725, 125, 'crossings to try', { ...G, s: 32, c: gris }) + l(145, ['3 products', '2 machines'], '10', vert, menthe) + l(325, ['20 products', '10 machines'], '30,045,015', rouge, peche) + T(400, 550, 'we need a way not to try them all', { s: 38 });
}
A['10-base'] = titre('three zeros fix a corner') + ['x = 0', 'y = 0', 'z = 0'].map((t, i) => boite(60 + i * 235, 130, 210, 100, t, gris, '#eef2f7', 42)).join('') + boite(60, 300, 325, 110, 'g₁ = 60 h', bleu, ciel, 44) + boite(415, 300, 325, 110, 'g₂ = 80 h', violet, lilas, 44) + T(400, 275, 'not in the basis', { s: 32, c: gris }) + T(400, 460, 'the basis: free hours', { s: 38 }) + T(400, 545, '2 equations, so 2 values in the basis', { s: 36 });
{ // rapports
  const R = repere(0, 42, 0, 1, { x: 90, y: 120, l: 640, h: 330 });
  A['11-pas'] = titre('how many tables?') + T(90, 160, 'saw: 60 h ÷ 3 h', { ...S, s: 34, c: bleu }) + Bx(90, 178, R.X(20) - 90, 70, ciel, bleu, 6) + T(90, 318, 'booth: 80 h ÷ 2 h', { ...S, s: 34, c: violet }) + Bx(90, 336, R.X(40) - 90, 70, lilas, violet, 6) + Lg(90, 450, 730, 450, gris, 4) + Lg(R.X(20), 170, R.X(20), 450, vert, 7, '14 12') +
    T(R.X(0), 490, '0', { s: 34, c: gris }) + T(R.X(20), 492, '20', { s: 40, c: vert }) + T(R.X(40), 490, '40', { s: 34, c: gris }) + T(730, 220, 'the shorter one', { ...G, s: 36, c: vert }) + T(400, 565, 'beyond 20, the saw is over its limit', { s: 34 });
}
{ // polyèdre à trois dimensions, projection oblique
  const P = ([x, y, z]) => [330 + y * 19 - x * 11, 440 - z * 14.5 + x * 5.4];
  const O = [0, 0, 0], X = [20, 0, 0], Y = [0, 20, 0], V = [0, 0, 20], XY = [15, 10, 0], YZ = [0, 16, 12];
  const a = (p, q, c, e, d) => Lg(...P(p), ...P(q), c, e, d);
  A['12-second'] = titre('from corner to corner') + forme([X, XY, YZ, V].map(P), '#c9efe6') + forme([XY, Y, YZ].map(P), menthe) + forme([O, X, V].map(P), '#eefaf6') + a(O, [0, 22.5, 0], gris, 4) + a(O, [25, 0, 0], gris, 4) + a(O, [0, 0, 23], gris, 4) + a(X, XY, violet, 4) + a(XY, Y, bleu, 4) + a(XY, YZ, encre, 4) + a(X, V, violet, 4) + a(V, YZ, violet, 4) + a(Y, YZ, bleu, 4) +
    Fl(...P(O), ...P(Y), vert, 11) + Fl(...P(Y), ...P(YZ), vert, 11) + Pt(...P(O), encre, 13) + Pt(...P(Y), encre, 13) + Pt(...P(YZ), vert, 16) +
    T(P(YZ)[0] + 16, P(YZ)[1] - 20, '€3,100', { ...S, s: 40, c: vert }) + T(P(Y)[0] - 10, P(Y)[1] + 64, '€2,300', { s: 34 }) + T(P(O)[0] + 14, P(O)[1] + 40, '0', { s: 34 }) + T(792, 418, 'tables', { ...G, s: 28, c: gris }) + T(14, 528, 'chairs', { ...S, s: 28, c: gris }) + T(P([0, 0, 23])[0] - 12, 125, 'bookcases', { ...G, s: 30, c: gris }) + T(790, 560, 'stop: no neighbour earns more', { ...G, s: 34 });
}
{ // valeur des heures et gain
  const e = 3, l = (y, n, h, g, ok) => T(60, y + 46, n, { ...S, s: 36 }) + Bx(250, y, h * e, 34, '#d5dbe5', gris, 4) + Bx(250, y + 40, g * e, 34, ok ? menthe : peche, ok ? vert : rouge, 4) + morceaux([[250 + h * e + 14, y + 29, `€${h}`, gris, 30], [250 + g * e + 14, y + 69, `€${g}`, ok ? vert : rouge, 30]]);
  A['13-prix'] = titre('does it earn what its hours are worth?', 38) + T(250, 118, 'grey: value of its hours; colour: its profit', { ...S, s: 26 + 2, c: gris }).replace('x="250"', 'x="120"') + l(150, NOMS[0], 130, 90, false) + l(265, NOMS[1], 115, 115, true) + l(380, NOMS[2], 105, 105, true) + croix(765, 187, 14) + coche(762, 302) + coche(762, 417) + boite(110, 495, 270, 72, 'saw €25/h', bleu, ciel, 36) + boite(420, 495, 290, 72, 'booth €20/h', violet, lilas, 36);
}
{ // meilleur gain selon les heures de scie
  const R = repere(0, 140, 0, 5200, { x: 110, y: 115, l: 610, h: 365 }), v = (s) => (s < 20 ? 105 * s : s < 120 ? 2100 + 25 * (s - 20) : 4600);
  A['14-validite'] = titre('the price is a slope') + Bx(R.X(20), 115, R.X(120) - R.X(20), 365, '#f2f6fc', 'none', 0) + R.axes + Ch([0, 20, 120, 140].map((s) => R.p(s, v(s))), vert, 9) + Pt(...R.p(20, 2100), encre, 11) + Pt(...R.p(120, 4600), encre, 11) + Pt(...R.p(60, 3100), bleu, 16) +
    T(R.X(60) + 8, R.Y(3100) + 52, '60 h: €3,100', { ...S, s: 34, c: bleu }) + T(R.X(17), R.Y(700), '€105/h', { ...S, s: 34, c: vert }) + T(R.X(62), R.Y(4150), '€25/h', { ...G, s: 40, c: vert }) + T(R.X(130), R.Y(4600) - 22, '€0/h', { s: 34, c: vert }) + T(R.X(20), 520, '20', { s: 32, c: gris }) + T(R.X(120), 520, '120', { s: 32, c: gris }) + T(20, 100, 'best profit (€)', { ...S, s: 30, c: gris }) + T(730, 572, 'saw hours per week', { ...G, s: 30, c: gris });
}
{ // plans et plafonds
  const X = (v) => 90 + ((v - 2200) / 1300) * 620;
  A['15-preuve'] = titre('plans below, ceilings above') + Lg(70, 320, 740, 320, gris, 6) + [2300, 2500].map((v) => Pt(X(v), 320, vert, 14)).join('') + Pt(X(3400), 320, rouge, 14) + `<path d="M${r(X(3100))} 320m-20 0a20 20 0 0 0 40 0Z" fill="${vert}"/><path d="M${r(X(3100))} 320m-20 0a20 20 0 0 1 40 0Z" fill="${rouge}"/>` +
    morceaux([[X(2300), 385, '2,300'], [X(2500) + 20, 385, '2,500'], [X(3100), 385, '3,100']], { c: vert, a: 'middle', s: 34 }) + T(X(2700) - 40, 440, 'allowed plans (€)', { s: 36, c: vert }) + morceaux([[X(3100), 270, '3,100'], [X(3400), 270, '3,400']], { c: rouge, a: 'middle', s: 34 }) + morceaux([[X(3100) - 5, 222, '25 and 20'], [X(3400) - 5, 222, '30 and 20']], { c: gris, a: 'middle', s: 28 }) + T(740, 160, 'ceilings, from hourly prices', { ...G, s: 36, c: rouge }) + T(400, 540, 'they meet: nothing better exists', { s: 40 });
}
{ // cyclage et Bland
  const c = (k) => [205 + 115 * cos(-PI / 2 + (k * PI) / 3), 290 + 115 * sin(-PI / 2 + (k * PI) / 3)];
  const f = (p, q, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return Fl(p[0] + 20 * u[0], p[1] + 20 * u[1], q[0] - 18 * u[0], q[1] - 18 * u[1], k, 6); };
  const q = [0, 1, 2, 3, 4, 5, 6].map((i) => [385 + 60 * i, 400 - 185 * [0, 0, 0, 0, 0, 0.16, 1][i]]), g = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return Fl(a[0] + 12 * u[0], a[1] + 12 * u[1], b[0] - 12 * u[0], b[1] - 12 * u[1], vert, 5); };
  A['16-bland'] = titre('moving without getting anywhere', 42) + suite(0, 5, 5, (k) => f(c(k), c(k + 1), rouge)).join('') + suite(0, 5, 5, (k) => Pt(...c(k), rouge, 13)).join('') + morceaux([[205, 282, '6 steps', rouge, 32], [205, 320, 'profit 0', rouge, 32]], { a: 'middle' }) + morceaux([[205, 480, 'largest net result', encre, 34], [205, 524, 'enters', encre, 34]], { a: 'middle' }) +
    q.slice(1).map((p, i) => g(q[i], p)).join('') + q.map((p, i) => Pt(...p, vert, i === 6 ? 15 : 9)).join('') + T(755, 180, 'optimum: 0.05', { ...G, s: 34, c: vert }) + morceaux([[590, 480, 'Bland’s rule', encre, 34], [590, 524, '6 steps too', encre, 34]], { a: 'middle' });
}
{ // pire cas et cas tirés au hasard
  const R = repereLog(0, 32, 1, 2000, { lx: false, z: { x: 110, y: 115, l: 620, h: 370 } });
  const t = [1, 10, 100, 1000];
  A['17-pire-cas'] = titre('made to trap, or ordinary?') + t.map((v) => Lg(R.X(0), R.Y(v), R.X(32), R.Y(v), clair, 3)).join('') + R.axes + `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="end">${t.map((v) => `<tspan x="100" y="${r(R.Y(v) + 10)}">${v === 1000 ? '1,000' : v}</tspan>`).join('')}</text>` + Ch(reference.klee.map(([n, k]) => R.p(n, k)), rouge, 5) + reference.klee.map(([n, k]) => Pt(...R.p(n, k), rouge, 10)).join('') + reference.hasard.slice(0, 3).map(([n, k, a, b]) => Lg(...R.p(n, a), ...R.p(n, b), vert, 6) + Pt(...R.p(n, k), vert, 13)).join('') +
    T(R.X(11), R.Y(400), '1,023: Klee–Minty', { ...S, s: 34, c: rouge }) + T(R.X(31), R.Y(160), 'random, median: 4, 8, 12', { ...G, s: 34, c: vert }) + `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="middle">${[10, 20, 30].map((v) => `<tspan x="${r(R.X(v))}" y="525">${v}</tspan>`).join('')}</text>` + T(20, 100, 'simplex steps', { ...S, s: 30, c: gris }) + T(730, 575, 'number of unknowns', { ...G, s: 30, c: gris });
}
{ // barrière
  const R = repere(0, 10, -250, 500, { x: 110, y: 115, l: 610, h: 370 }), b = (w, a) => suite(Math.log(a), Math.log(10), 120, (u) => R.p(Math.exp(u), -w * u));
  A['18-barriere'] = titre('it pushes before contact') + T(95, R.Y(0) + 10, '0', { ...G, s: 30, c: gris }) + R.axes + Lg(R.X(0), R.Y(0), R.X(10), R.Y(0), clair, 4) + Lg(R.X(0), 115, R.X(0), 485, rouge, 10) + coupe('b18', { x: 110, y: 115, l: 620, h: 372 }, Ch(b(100, 0.004), violet, 8) + Ch(b(10, 1e-22), vert, 8)) +
    T(R.X(0.9), R.Y(260), 'w = 100', { ...S, s: 36, c: violet }) + T(R.X(6), R.Y(0) - 0 + 58 - 74, 'w = 10', { ...S, s: 36, c: vert }) + T(R.X(0.25), 525, 'g = 0: the edge', { ...S, s: 32, c: rouge }) + T(20, 100, 'fine −w · ln(g), in €', { ...S, s: 30, c: gris }) + T(730, 575, 'margin g, up to 10 h', { ...G, s: 30, c: gris });
}
/** Centre pour un poids w, par Newton amorti ; quatre marges, chaises et tables. */
function centre(w, p = [10, 10]) {
  const M = [[2, 3, 60], [4, 2, 80], [-1, 0, 0], [0, -1, 0]];
  const marge = (q) => M.map(([a, b, c]) => c - a * q[0] - b * q[1]);
  for (let t = 0; t < 80; t++) {
    const g = marge(p), s = [-90, -115], h = [0, 0, 0];
    M.forEach(([a, b], i) => { s[0] += (w * a) / g[i]; s[1] += (w * b) / g[i]; h[0] += (w * a * a) / g[i] ** 2; h[1] += (w * a * b) / g[i] ** 2; h[2] += (w * b * b) / g[i] ** 2; });
    const D = h[0] * h[2] - h[1] ** 2, d = [(-s[0] * h[2] + s[1] * h[1]) / D, (-s[1] * h[0] + s[0] * h[1]) / D];
    let k = 1;
    while (min(...marge([p[0] + k * d[0], p[1] + k * d[1]])) <= 0) k /= 2;
    p = [p[0] + k * d[0], p[1] + k * d[1]];
  }
  return p;
}
const RG = repere(0, 24, 0, 21.5, Z); // la zone, agrandie
const nomsG = RG.axes + T(735, 565, 'x: chairs per week', { ...G, s: 30, c: gris }) + T(20, 102, 'y: tables per week', { ...S, s: 30, c: gris });
{
  const c = suite(5, -1.2, 120, (u) => centre(10 ** u)), p = [200, 10, 0.1].map((w) => centre(w));
  A['19-chemin'] = titre('through the middle, then to the corner', 40) + zone(RG) + nomsG + bordScie(RG) + bordCabine(RG) + Ch(c.map((q) => RG.p(...q)), encre, 8) + Pt(...RG.p(...p[0]), encre, 14) + Pt(...RG.p(...p[1]), encre, 14) + Pt(...RG.p(...p[2]), vert, 16) +
    T(RG.X(p[0][0]) - 24, RG.Y(p[0][1]) + 10, 'w = 200', { ...G, s: 34 }) + T(RG.X(p[1][0]) - 14, RG.Y(p[1][1]) + 50, 'w = 10', { ...G, s: 34 }) + T(RG.X(15.8), RG.Y(10.4), 'w = 0.1: (15, 10)', { ...S, s: 34, c: vert }) + T(RG.X(1), RG.Y(1.2), 'allowed', { ...S, s: 34, c: vert });
}
A['20-newton'] = titre('one step, two weights') + zone(RG) + nomsG + bordScie(RG) + bordCabine(RG) + Fl(...RG.p(10, 10), ...RG.p(9.43, 18.14), rouge, 8) + Fl(...RG.p(10, 10), ...RG.p(8.43, 13.64), vert, 10) + Pt(...RG.p(10, 10), encre, 14) +
  T(RG.X(10.8), RG.Y(9.4), 'start (10, 10)', { ...S, s: 32 }).replace(/x="[^"]*"/, `x="${r(RG.X(10))}"`).replace(/y="[^"]*"/, `y="${r(RG.Y(8))}"`).replace('text-anchor="start"', 'text-anchor="middle"') + T(RG.X(7.6), RG.Y(13.2), 'w = 200', { ...G, s: 34, c: vert }) + morceaux([[RG.X(10.3), RG.Y(18.8), 'w = 100:', rouge, 34], [RG.X(10.3), RG.Y(16.6), 'step too long', rouge, 34]]) + T(RG.X(17.7), RG.Y(6), 'booth edge', { ...S, s: 32, c: violet }) + T(RG.X(1), RG.Y(1.2), 'allowed', { ...S, s: 34, c: vert });
{ // écart 4w
  const X = (v) => 90 + ((v - 2470) / 60) * 620;
  A['21-ecart'] = titre('caught between two values') + Lg(60, 290, 740, 290, gris, 6) + Lg(X(2480.1), 290, X(2520.1), 290, violet, 16) + Pt(X(2480.1), 290, vert, 17) + Pt(X(2500), 290, encre, 14) + Pt(X(2520.1), 290, rouge, 17) + morceaux([[X(2480.1), 200, 'profit'], [X(2480.1), 244, '2,480.1']], { a: 'middle', c: vert, s: 36 }) + morceaux([[X(2520.1), 200, 'ceiling'], [X(2520.1), 244, '2,520.1']], { a: 'middle', c: rouge, s: 36 }) + T(X(2500), 355, 'best: 2,500', { s: 36 }) + T(400, 130, 'w = €10, scale in euros', { s: 32, c: gris }) + T(400, 480, 'gap = 4 × w = €40', { s: 48, c: violet }) + T(400, 555, 'known without the answer', { s: 36 });
}
{ // deux méthodes
  const b = (x, t, l, c, F) => Bx(x, 100, 345, 385, F, c) + morceaux([[x + 172, 160, t, c, 38], ...l.map((u, i) => [x + 172, 230 + i * 56, u, encre, 32])], { a: 'middle' });
  A['22-comparer'] = titre('two ways to travel') + b(45, 'simplex', ['along the edges', 'more steps', 'light steps', 'ends at a corner', 'easy restart'], bleu, ciel) + b(410, 'interior point', ['through the middle', 'few steps', 'heavy steps', 'known gap'], violet, lilas) + T(400, 555, 'try both on your own data', { s: 38 });
}
{ // gain qui fléchit
  const R = repere(0, 42, 0, 3000, { x: 110, y: 115, l: 610, h: 365 }), v = (y) => 115 * y - 2 * y * y;
  A['23-flechir'] = titre('the next table earns less') + R.axes + Lg(...R.p(0, 0), ...R.p(26, 115 * 26), gris, 6, '16 12') + Ch(suite(0, 42, 100, (y) => R.p(y, v(y))), vert, 9) + Pt(...R.p(10, 950), encre, 12) + Pt(...R.p(20, 1500), encre, 12) + Pt(...R.p(40, 1400), encre, 12) +
    T(R.X(24.5), R.Y(2450), 'same profit for all', { ...S, s: 34, c: gris }) + T(R.X(11), R.Y(780), '€950', { ...S, s: 34 }) + T(R.X(20), R.Y(1500) + 52, '€1,500', { s: 34 }) + T(R.X(39), R.Y(1400) + 48, '€1,400', { s: 34 }) + `<text font-size="30" font-weight="700" fill="${gris}" text-anchor="middle">${[10, 20, 30, 40].map((k) => `<tspan x="${r(R.X(k))}" y="520">${k}</tspan>`).join('')}</text>` + T(20, 100, 'total profit (€)', { ...S, s: 30, c: gris }) + T(730, 575, 'tables per week', { ...G, s: 30, c: gris });
}
/** Lignes de niveau d’une forme quadratique ½ d·(H·d), H = [4 m ; m 4], autour d’un centre, en pixels par unité `e`. */
function niveaux(cx, cy, e, m, valeurs, c = vert) {
  const [a, b] = [4 + m, 4 - m], q = Math.SQRT1_2;
  const pt = (u, v) => [cx + e * q * (u + v), cy - e * q * (u - v)];
  return valeurs.map((k) => {
    if (b > 0) return Ch(suite(0, 2 * PI, 90, (t) => pt(sqrt((2 * k) / a) * cos(t), sqrt((2 * k) / b) * sin(t))), c, 5);
    // Selle : a u² − |b| v² = 2k.
    const l = suite(-2.6, 2.6, 60, (t) => (k > 0 ? [sqrt((2 * k) / a) * Math.cosh(t), sqrt((2 * k) / -b) * Math.sinh(t)] : [sqrt((-2 * k) / a) * Math.sinh(t), sqrt((-2 * k) / -b) * Math.cosh(t)]));
    return Ch(l.map(([u, v]) => pt(u, v)), k > 0 ? c : rouge, 5) + Ch(l.map(([u, v]) => pt(-u, -v)), k > 0 ? c : rouge, 5);
  }).join('');
}
{
  const g = (id, x, m, c, F, t, k) => Bx(x, 115, 330, 320, F, c, 0) + coupe(id, { x, y: 115, l: 330, h: 320 }, niveaux(x + 165, 275, 40, m, k)) + Pt(x + 165, 275, encre, 9) + morceaux([[x + 165, 485, t[0], c, 34], [x + 165, 530, t[1], encre, 32], [x + 165, 574, t[2], c, 34]], { a: 'middle' });
  A['24-convexe'] = titre('a bowl, or a saddle?') + g('q1', 50, 2, vert, '#f2fcf9', ['m = 2', 'eigenvalues 2 and 6', 'convex'], [1, 4, 9, 16]) + g('q2', 420, 6, rouge, '#fff6f0', ['m = 6', 'eigenvalues −2 and 10', 'not convex'], [2, 10, 26, -2, -8]);
}
{ // un coin, un bord, l’intérieur
  const g = (i, k, o, t) => {
    const x = 35 + i * 250, z = { x, y: 125, l: 230, h: 300 }, R = repere(0, 21, 0, 21, z), c = [45 / k, 57.5 / k];
    const d = Math.hypot(o[0] - c[0], o[1] - c[1]);
    const cercles = (d > 1e-6 ? [d - 2.5, d, d + 2.5, d + 5, d + 7.5] : [2, 4, 6, 8, 10]).map((q) => Ch(suite(0, 2 * PI, 240, (u) => R.p(c[0] + q * cos(u), c[1] + q * sin(u))), q === d ? vert : '#8fc9bf', q === d ? 7 : 3)).join('');
    return coupe(`o${i}`, z, zone(R) + cercles) + Lg(x, 425, x + 230, 425, gris, 4) + Lg(x, 125, x, 425, gris, 4) + bordScie(R, 5) + bordCabine(R, 5) + Pt(...R.p(...o), encre, 14) + morceaux([[x + 115, 478, `k = ${k}`, encre, 34], [x + 115, 524, t, vert, 34]], { a: 'middle' });
  };
  A['25-ou'] = titre('three places for the optimum') + g(0, 0.5, [15, 10], 'at a corner') + g(1, 2, [150 / 13, 160 / 13], 'on an edge') + g(2, 5, [9, 11.5], 'inside') + T(400, 580, 'k: drop in profit per extra item, in €', { s: 30, c: gris });
}
{ // mélange
  const e = 16, K = [45, 140, 258], g = (x, t, v, c, F) => T(x + 165, 130, t, { s: 34, c }) + v.map((q, i) => (q ? Bx(x + K[i] - 40, 440 - q * e, 80, q * e, F, c, 4) : '')).join('') + morceaux(v.map((q, i) => [x + K[i], 440 - q * e - 14, String(q), c, 32]), { a: 'middle' }) + Lg(x, 440, x + 330, 440, gris, 4) + morceaux(['chairs', 'tables', 'bookcases'].map((n, i) => [x + K[i], 480, n, gris, 28]), { a: 'middle' });
  A['26-solveur'] = titre('when profits fall, mix more') + g(50, 'fixed profit', [0, 16, 12], bleu, ciel) + g(420, '−€2 per extra item', [3.33, 14.67, 9.33], vert, menthe) + T(400, 560, 'two machines, yet three products', { s: 38 });
}
{ // deux optimums locaux
  // Gain = 972,5 − ½ d·(H·d), autour du col (16,5 ; 4) ; valeurs propres 10 le long de (1 ; 1) et −2 le long de (1 ; −1).
  const niv = (v) => [1, -1].map((g) => { const k = 972.5 - v; return Ch(suite(-3, 3, 90, (t) => { const u = g * sqrt(Math.abs(k) / 5) * (k > 0 ? Math.cosh(t) : Math.sinh(t)), q = g * sqrt(Math.abs(k)) * (k > 0 ? Math.sinh(t) : Math.cosh(t)); return RG.p(16.5 + (u + q) * Math.SQRT1_2, 4 + (u - q) * Math.SQRT1_2); }), '#6db8ab', 4); }).join('');
  const dansZone = (c) => `<clipPath id="n27"><polygon points="${COINS.map((p) => RG.p(...p).map((v) => r(v)).join(',')).join(' ')}"/></clipPath><g clip-path="url(#n27)">${c}</g>`;
  A['27-non-convexe'] = titre('the start decides') + zone(RG) + dansZone([700, 900, 950, 1100, 1300].map(niv).join('')) + nomsG + bordScie(RG) + bordCabine(RG) + Fl(...RG.p(0.25, 10), ...RG.p(0.25, 19.2), vert, 10) + Pt(...RG.p(18.85, 0), encre, 10) + Pt(...RG.p(0.25, 10), encre, 10) + Pt(...RG.p(0.1, 20), vert, 17) + Pt(...RG.p(20, 0), rouge, 17) +
    T(RG.X(1.4), RG.Y(20), '€1,500: the best', { ...S, s: 36, c: vert }) + T(RG.X(20), RG.Y(2), '€1,000', { ...S, s: 36, c: rouge }) + morceaux([[735, 200, 'curves:', '#3f8f82', 32], [735, 242, 'equal profit', '#3f8f82', 32]], { a: 'end' });
}
A['28-reponse'] = titre('this week’s plan') + [['0', 'chairs', gris, '#eef2f7'], ['16', 'tables', vert, menthe], ['12', 'bookcases', vert, menthe]].map(([n, t, c, F], i) => Bx(50 + i * 240, 100, 220, 150, F, c) + morceaux([[160 + i * 240, 170, n, c, 60], [160 + i * 240, 225, t, encre, 34]], { a: 'middle' })).join('') + T(50, 312, 'saw: 60 h out of 60', { ...S, s: 32, c: bleu }) + barre(50, 326, 60, 60, 11.6, bleu, ciel, 40) + T(50, 418, 'booth: 80 h out of 80', { ...S, s: 32, c: violet }) + barre(50, 432, 80, 80, 8.7, violet, lilas, 40) + T(400, 550, 'profit €3,100 = the ceiling', { s: 44, c: vert });
export default A;
