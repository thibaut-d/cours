// Schémas de la leçon « Trafic et files d’attente » (projet). Nombres : script de référence ; courbes de file : simulateur ou formule.
// Couleurs constantes : grande rue en bleu, petite rue en vert, file et débordement en rouge, voie ajoutée en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, boite, coche, doubleFleche } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/projet-trafic-et-files.json' with { type: 'json' };
import { generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

const A = {};
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 578, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
/** Voiture vue de dessus, l’avant à droite (ou en bas si `v`). */
const auto = (x, y, c = bleu, k = 1, v = false) => `<g transform="translate(${r(x)} ${r(y)})${v ? ' rotate(90)' : ''} scale(${k})"><rect x="-22" y="-12" width="44" height="24" rx="8" fill="${c}"/><rect x="4" y="-9" width="9" height="18" rx="3" fill="#fff"/></g>`;
const lampe = (x, y, c, k = 16) => `<circle cx="${r(x)}" cy="${r(y)}" r="${k}" fill="${c}" stroke="${encre}" stroke-width="4"/>`;
const plein = (pts, c, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
const route = (x, y, l, h) => Bx(x, y, l, h, '#eef1f6', 'none', 0) + Lg(x, y, x + l, y, gris, 3) + Lg(x, y + h, x + l, y + h, gris, 3);

// 1. Cahier des charges
A['01-carrefour'] = titre('one light, two streets') + route(40, 250, 720, 90) + `<rect x="520" y="90" width="90" height="410" fill="#eef1f6"/>` + Lg(520, 90, 520, 250, gris, 3) + Lg(610, 90, 610, 250, gris, 3) + Lg(520, 340, 520, 500, gris, 3) + Lg(610, 340, 610, 500, gris, 3) + [0, 1, 2, 3, 4, 5, 6].map((i) => auto(475 - 62 * i, 295, bleu, 1.15)).join('') + [0, 1].map((i) => auto(565, 210 - 62 * i, vert, 1.15, true)).join('') + Fl(640, 295, 745, 295, bleu) + Fl(565, 390, 565, 490, vert) + T(60, 220, 'main street: 800 cars/h', { a: 'start', c: bleu, s: 36 }) + T(626, 150, '400 cars/h', { a: 'start', c: vert, s: 30 }) + T(60, 400, 'add a lane?', { a: 'start', c: violet, s: 42 }) + T(60, 460, 'or retime the light?', { a: 'start', c: rouge, s: 42 }) + bas('an invented crossroads');
{
  const X = (t) => 70 + 11 * t, y1 = 130, y2 = 240;
  const bande = (a, b, y, c, f, t) => Bx(X(a), y, X(b) - X(a), 66, f, c, 6) + (t ? T((X(a) + X(b)) / 2, y + 46, t, { c, s: 34 }) : '');
  A['02-feu'] = titre('one turn of the light: T = 60 s') + bande(0, 26, y1, bleu, ciel, 'main 26 s') + bande(30, 56, y2, vert, menthe, 'side 26 s') + [[26, 30], [56, 60]].map(([a, b]) => Bx(X(a), y1, X(b) - X(a), y2 + 66 - y1, peche, rouge, 4)).join('') + Lg(X(0), 340, X(60), 340, encre, 4) + lot([0, 26, 30, 56, 60].map((t) => [X(t) + (t === 26 || t === 56 ? -14 : t === 30 || t === 60 ? 14 : 0), 378, t]), { s: 30 }) + T(400, 430, 'red bands: 2 × 4 s when nobody passes', { c: rouge, s: 36 }) + [0, 1, 2, 3].map((i) => auto(230 + 110 * i, 490, bleu, 1.15)).join('') + T(400, 578, 'on green: one car every 2 s', { s: 40 });
}
{
  const h = (v) => (300 * v) / 900;
  A['03-charge'] = titre('today: demand against capacity') + Lg(70, 440, 730, 440, gris, 5) + [[120, 800, bleu, ciel, '800'], [250, 780, rouge, peche, '780'], [470, 400, vert, menthe, '400'], [600, 780, rouge, peche, '780']].map(([x, v, c, f, t]) => Bx(x, 440 - h(v), 100, h(v), f, c, 6) + T(x + 50, 425 - h(v), t, { c, s: 38 })).join('') + lot([[235, 482, 'main street'], [585, 482, 'side street']], { s: 36 }) + lot([[235, 528, 'load 1.03']], { c: rouge, s: 38 }) + lot([[585, 528, 'load 0.51']], { c: vert, s: 38 }) + bas('left bar: arrives · right bar: can pass (cars/h)', gris, 32);
}
{
  A['04-mesures'] = titre('two measures: usual and rare') + Bx(50, 90, 700, 110, ciel, bleu) + T(400, 136, '1. mean delay in each street', { c: bleu, s: 38 }) + T(400, 180, 'time lost at the light', { c: bleu, s: 32 }) + Bx(50, 225, 700, 110, peche, rouge) + T(400, 271, '2. how often the queue spills back', { c: rouge, s: 38 }) + T(400, 315, 'it blocks the previous crossroads', { c: rouge, s: 32 }) + route(50, 400, 700, 60) + `<rect x="80" y="365" width="60" height="130" fill="#dfe4ec"/>` + suite(0, 9, 9, (i) => auto(660 - 58 * i, 430, bleu)).join('') + lampe(705, 430, rouge, 15) + doubleFleche(140, 690, 500 + 14, encre) + bas('300 m = 40 cars');
}
A['05-critere'] = titre('the rule, written first') + boite(60, 100, 680, 84, '1. mean delay: 40 s at most', bleu, ciel, 38) + T(400, 222, 'in each street', { c: bleu, s: 34 }) + boite(60, 250, 680, 84, '2. spillback: 5% of rush hours at most', rouge, peche, 36) + T(400, 392, 'take the first one that passes both:', { s: 36 }) + boite(40, 425, 210, 80, 'nothing', gris, '#f1f5fb', 34) + boite(295, 425, 210, 80, 'retime', rouge, peche, 34) + boite(550, 425, 210, 80, 'add a lane', violet, lilas, 34) + Fl(254, 465, 291, 465, encre, 5) + Fl(509, 465, 546, 465, encre, 5) + bas('limits invented for this project', gris, 32);
A['06-protocole'] = titre('four options, one protocol') + [['nothing', 0, 0], ['retime', 0, 1], ['lane only', 1, 0], ['lane + retime', 1, 1]].map(([t, v, f], i) => boite(30 + 375 * (i % 2), 95 + 105 * Math.floor(i / 2), 365, 82, t, v ? violet : f ? rouge : gris, v ? lilas : f ? peche : '#f1f5fb', 38)).join('') + boite(50, 330, 310, 90, 'tune: 200 hours', encre, '#fff', 34) + Fl(370, 375, 430, 375) + boite(440, 330, 310, 90, 'judge: 1,000', encre, '#fff', 34) + T(400, 480, 'the judging hours are new', { c: gris, s: 36 }) + bas('same cars, same seconds, for all four', bleu, 38);

// 2. Agents, événements ou équations
{
  const y = [155, 305, 455];
  const w = suite(0, 1, 40, (u) => [320 + 420 * u, y[2] + 6 - (u < 0.55 ? 12 : 12 + 52 * Math.min(1, (u - 0.55) / 0.05))]);
  A['07-trois-regards'] = titre('three ways to see one queue') + y.map((v) => Bx(300, v - 70, 460, 130, '#f7f9fc', clair)).join('') + lot([[50, y[0] + 8, 'agents']], { a: 'start', c: bleu, s: 42 }) + lot([[50, y[1] + 8, 'events']], { a: 'start', c: rouge, s: 42 }) + lot([[50, y[2] + 8, 'equations']], { a: 'start', c: violet, s: 42 }) + Lg(320, y[0] + 24, 740, y[0] + 24, gris, 4) + [350, 450, 560, 612, 664, 716].map((x) => auto(x, y[0], bleu)).join('') + Lg(320, y[1] + 36, 740, y[1] + 36, encre, 4) + [340, 390, 470, 505, 610, 690].map((x) => Lg(x, y[1] + 36, x, y[1] - 40, rouge, 7)).join('') + plein([...w, [740, y[2] + 46], [320, y[2] + 46]], lilas) + Ch(w, violet) + bas('each car · each date · a density');
}
{
  const h = generateur(2026), u = Array.from({ length: 30 }, () => h()), X = (t) => 70 + 23 * t, Y = (v) => 400 - 270 * v;
  const [a, b] = [800 / 3600, 1000 / 3600];
  A['08-arrivees'] = titre('one draw per second') + `<rect x="58" y="${r(Y(a))}" width="690" height="${r(400 - Y(a))}" fill="${ciel}"/><rect x="58" y="${r(Y(b))}" width="690" height="${r(Y(a) - Y(b))}" fill="${lilas}"/>` + Lg(58, 400, 748, 400, gris, 4) + Lg(58, Y(1), 58, 400, gris, 4) + u.map((v, t) => Pt(X(t), Y(v), v < a ? bleu : v < b ? violet : '#b8c2d1', 9)).join('') + u.map((v, t) => (v < b ? auto(X(t), 450, v < a ? bleu : violet, 0.5) : '')).join('') + lot([[40, 408, '0'], [40, 138, '1']], { s: 30 }) + T(400, 500, '800/h: every dot below 0.22 is a car', { c: bleu, s: 36 }) + T(400, 545, '1,000/h: below 0.28, same cars plus a few', { c: violet, s: 34 }) + T(748, 588, '30 seconds', { a: 'end', c: gris, s: 28 });
}
{
  const X = (t) => 60 + 9.6 * t, arr = [20, 27, 30, 45, 61], [, dep] = python.main;
  A['09-regle'] = titre('green, red, green') + [[0, 26, vert, menthe], [26, 60, rouge, peche], [60, 70, vert, menthe]].map(([a, b, c, f]) => Bx(X(a), 280, X(b) - X(a), 50, f, c, 4)).join('') + lot([[X(13), 317, 'green']], { c: vert, s: 32 }) + lot([[X(32), 317, 'red']], { c: rouge, s: 32 }) + arr.map((t, i) => Lg(X(t), 225, X(dep[i]), 385, bleu, 4)).join('') + arr.map((t) => Pt(X(t), 215, bleu, 12)).join('') + dep.map((t) => Pt(X(t), 395, encre, 12)).join('') + lot(arr.map((t, i) => [X(t) + (i === 1 ? -6 : i === 2 ? 8 : 0), 185, t])) + lot([[X(20), 445, 20], [X(60), 445, 60], [X(66) + 8, 445, 66]]) + T(60, 130, 'would arrive at (s)', { a: 'start', c: bleu, s: 34 }) + T(60, 500, 'crosses the line at (s)', { a: 'start', s: 34 }) + bas('2 seconds of green per car');
}
{
  const [[, a1, a2], [, b1, b2]] = python.duree, h = (v) => 0.55 * v, b = (x, v, c, f) => Bx(x, 460 - h(v), 110, h(v), f, c, 6) + T(x + 55, 446 - h(v), `${v} s`, { c, s: 38 });
  A['10-pointe'] = titre('mean delay, today’s light') + Lg(60, 460, 740, 460, gris, 5) + b(100, a1, bleu, ciel) + b(230, a2, bleu, ciel) + b(460, b1, rouge, peche) + b(590, b2, rouge, peche) + lot([[155, 498, '1 h'], [285, 498, '2 h'], [515, 498, '1 h'], [645, 498, '2 h']], { s: 32, c: gris }) + T(220, 542, '600 cars/h', { c: bleu, s: 36 }) + T(580, 542, '900 cars/h', { c: rouge, s: 36 }) + lot([[60, 130, 'too many cars:'], [60, 175, 'duration matters']], { a: 'start', s: 36 }) + T(400, 588, 'under each bar: how long the rush lasts', { c: gris, s: 28 });
}
A['12-choisir'] = titre('start with the simplest that answers') + [['smooth average', 'equation', violet, lilas], ['chance, 1,000s of hours', 'events', rouge, peche], ['how people drive', 'agents', bleu, ciel]].map(([q, m, c, f], i) => T(40, 170 + 130 * i, q, { a: 'start', s: 38 }) + Fl(478, 158 + 130 * i, 535, 158 + 130 * i, encre, 6) + boite(545, 112 + 130 * i, 220, 92, m, c, f, 38)).join('') + T(400, 520, 'here: events decide', { c: rouge, s: 42 }) + bas('the other two check');

// 3. Trois modèles du même carrefour
A['13-evenements'] = titre('two programs, one hour') + boite(50, 100, 330, 100, 'agenda of dates', rouge, peche, 38) + boite(420, 100, 330, 100, 'clock of green', vert, menthe, 38) + Fl(215, 210, 300, 285) + Fl(585, 210, 500, 285) + boite(170, 295, 460, 90, '774 crossing dates', encre, '#f1f5fb', 42) + coche(280, 440, vert) + T(320, 453, 'equal, one by one', { a: 'start', c: vert, s: 40 }) + T(400, 520, 'finds a programming error', { s: 36 }) + bas('says nothing about a wrong rule', rouge);
{
  const R = repere(0, 50, 0, 5.4, { x: 90, y: 100, l: 640, h: 330 }), t1 = 22 + python.simple.vidange;
  A['14-formule'] = titre('a car every 5 s: the queue is a triangle') + plein([R.p(0, 0), R.p(22, 4.4), R.p(t1, 0)], peche) + R.axes + Ch([R.p(0, 0), R.p(22, 4.4), R.p(t1, 0), R.p(50, 0)], rouge) + Bx(R.X(0), 442, R.X(22) - R.X(0), 40, peche, rouge, 4) + Bx(R.X(22), 442, R.X(50) - R.X(22), 40, menthe, vert, 4) + lot([[R.X(11), 473, 'red 22 s']], { c: rouge, s: 30 }) + lot([[R.X(36), 473, 'green 28 s']], { c: vert, s: 30 }) + T(R.X(22) + 18, R.Y(4.4) + 4, '4.4 cars', { a: 'start', c: rouge, s: 38 }) + T(R.X(19), R.Y(1.1), 'area', { c: encre, s: 38 }) + T(400, 525, 'area = all the time lost in one cycle', { s: 36 }) + bas('8.1 s per car, on average', violet, 38) + T(80, 88, 'cars', { a: 'start', c: gris, s: 28 });
}
A['15-densite'] = titre('a road cut into cells') + [0.13, 0.13, 0.13, 0.55, 1, 1, 1].map((v, i) => Bx(60 + 90 * i, 260, 90, 100, '#f7f9fc', gris, 0) + `<rect x="${62 + 90 * i}" y="${r(358 - 96 * v)}" width="86" height="${r(96 * v)}" fill="${violet}" opacity="0.45"/>`).join('') + [0, 1, 2, 3, 4, 5].map((i) => Fl(125 + 90 * i, 225, 175 + 90 * i, 225, encre, 5)).join('') + lampe(730, 310, rouge, 24) + T(400, 140, 'flow = min(demand, supply)', { c: violet, s: 42 }) + T(330, 190, 'what a cell sends, what the next can take', { c: gris, s: 28 }) + T(400, 425, 'on red, the last flow is zero', { c: rouge, s: 38 }) + T(400, 495, 'mean delay 8.1 s, like the triangle', { s: 38 }) + bas('no car is followed', gris);
{
  // Trajectoires : une voiture toutes les 5 s, 15 m/s, rouge de 0 à 22 s ; arrêt au rang j, départ 1,5 s après la voiture de devant.
  const R = repere(-8, 50, 0, 110, { x: 90, y: 120, l: 650, h: 340 }), L = [];
  const traj = [];
  for (let k = 0, sortie = 20; k < 10; k++) {
    const libre = 2 + 5 * k, passe = Math.max(libre, k === 0 ? 22 : sortie + 2);
    const x = passe > libre ? 7.5 * k : 0;
    traj.push([libre, passe, x]);
    sortie = passe;
  }
  for (const [libre, passe, x] of traj) L.push(passe > libre ? [R.p(libre - 110 / 15, 110), R.p(libre - x / 15, x), R.p(passe - x / 15, x), R.p(passe, 0)] : [R.p(libre - 110 / 15, 110), R.p(libre, 0)]);
  A['16-recul'] = titre('the front leaves, the back still grows') + R.axes + L.map((p) => Ch(p, bleu, 4)).join('') + Ch([R.p(0, 0), R.p(33, 55)], rouge, 6, '14 12') + Ch([R.p(22, 0), R.p(33, 55)], vert, 6, '14 12') + Lg(R.X(0), 460, R.X(22), 460, rouge, 12) + Lg(R.X(22), 460, R.X(50), 460, vert, 12) + Pt(R.X(33), R.Y(55), rouge, 13) + Bx(R.X(33) - 52, R.Y(55) - 70, 104, 50, '#fff', rouge, 8) + T(R.X(33), R.Y(55) - 31, '55 m', { c: rouge, s: 40 }) + lot([[R.X(11), 500, 'red']], { c: rouge, s: 34 }) + lot([[R.X(36), 500, 'green']], { c: vert, s: 34 }) + T(80, 105, 'distance to the light', { a: 'start', c: gris, s: 28 }) + T(740, 535, 'time', { a: 'end', c: gris, s: 28 }) + bas('each blue line is a car');
}
{
  const c = 60, x0 = 70, y = 190, occ = [0, 2, 5, 6, 7];
  const R = [[0.05, 0], [0.15, 1], [0.25, 2]].map(([, i]) => python.agents.voitures_28s[i]);
  A['17-agents'] = titre('the traffic automaton, with a light') + Array.from({ length: 11 }, (_, i) => Bx(x0 + c * i, y - 30, c, 60, i > 7 ? '#fff' : '#f1f5fb', gris, 0)).join('') + occ.map((i) => auto(x0 + c * i + 30, y, bleu)).join('') + lampe(x0 + c * 8, y - 62, rouge, 18) + Lg(x0 + c * 8, y - 40, x0 + c * 8, y + 40, rouge, 9) + T(x0, y - 58, 'one cell: 7.5 m', { a: 'start', c: gris, s: 32 }) + T(400, 285, 'cars let through in 28 s of green', { s: 36 }) + lot(R.map(([p], i) => [190 + 210 * i, 345, `p = ${Math.round(100 * p)}%`]), { s: 34 }) + R.map(([, n], i) => boite(115 + 210 * i, 365, 150, 84, n.toFixed(1), i === 1 ? vert : gris, i === 1 ? menthe : '#f7f9fc', 42)).join('') + T(400, 505, 'target: 14 cars', { c: vert, s: 40 }) + bas('p = chance of slowing down, each second', gris, 32);
}
{
  const G = [['600/h, 26 of 60 s', '17.3', '18.2'], ['800/h, 28 of 50 s', '11.2', '12.6'], ['800/h, 26 of 60 s', '91.1', '88.7']];
  A['18-accord'] = titre('mean delay, 20 random hours') + lot([[440, 130, 'events']], { c: rouge, s: 38 }) + lot([[650, 130, 'agents']], { c: bleu, s: 38 }) + G.map((_, i) => Bx(360, 160 + 105 * i, 160, 78, peche, rouge) + Bx(570, 160 + 105 * i, 160, 78, ciel, bleu)).join('') + lot(G.map(([t], i) => [40, 212 + 105 * i, t]), { a: 'start', s: 34 }) + lot(G.map(([, e], i) => [440, 212 + 105 * i, `${e} s`]), { c: rouge, s: 38 }) + lot(G.map(([, , a], i) => [650, 212 + 105 * i, `${a} s`]), { c: bleu, s: 38 }) + T(400, 515, 'close, though never tuned on delay', { s: 36 }) + bas('no real car was measured', rouge, 38);
}
A['11-essai'] = titre('same share of green, twice as long') + [[36, 24, 150, 0], [72, 48, 300, 1]].map(([g, k, y]) => Bx(60, y, 5.4 * g, 80, menthe, vert, 6) + Bx(60 + 5.4 * g, y, 5.4 * k, 80, peche, rouge, 6) + T(60 + 2.7 * g, y + 53, `${g} s`, { c: vert, s: 42 }) + T(60 + 5.4 * (g + k / 2), y + 53, `${k} s`, { c: rouge, s: 42 })).join('') + lampe(480, 190, vert, 0) + T(420, 203, '800 cars per hour', { a: 'start', c: bleu, s: 38 }) + T(400, 465, 'the longest queue of the hour?', { s: 42 }) + bas('guess first, then try', violet, 40);

// 4. Comparer avec le même hasard
{
  A['19-regler'] = titre('try every timing, keep the best') + [['one lane', '83 timings', 'T = 50 s', '28 + 14 s', bleu, ciel], ['two lanes', '163 timings', 'T = 40 s', '18 + 14 s', violet, lilas]].map(([a, b, c, d, k, f], i) => T(215 + 370 * i, 130, a, { c: k, s: 42 }) + T(215 + 370 * i, 180, b, { c: gris, s: 34 }) + Fl(215 + 370 * i, 200, 215 + 370 * i, 255) + Bx(50 + 370 * i, 265, 330, 170, f, k) + lot([[215 + 370 * i, 330, c], [215 + 370 * i, 400, d]], { c: k, s: 46 })).join('') + T(400, 505, 'green: main + side, plus 8 s lost', { s: 36 }) + bas('smallest mean delay that respects both limits', gris, 32);
}
{
  const P = python.cycle.filter(([, g]) => g), R = repere(35, 125, 10, 26, { x: 100, y: 110, l: 630, h: 340 });
  A['20-cycle'] = titre('best mean delay for each cycle') + [10, 15, 20, 25].map((v) => Lg(R.X(35), R.Y(v), R.X(125), R.Y(v), clair, 3)).join('') + R.axes + Ch(P.map(([t, , w]) => R.p(t, w)), rouge) + P.map(([t, , w]) => Pt(R.X(t), R.Y(w), rouge)).join('') + lot([10, 15, 20, 25].map((v) => [90, R.Y(v) + 10, v]), { a: 'end' }) + lot([40, 60, 80, 100, 120].map((v) => [R.X(v), 488, v])) + T(R.X(54), R.Y(15.5) + 62, '50 s: 15.5 s', { c: rouge, s: 38 }) + T(90, 92, 'mean delay (s)', { a: 'start', c: gris, s: 28 }) + T(730, 528, 'cycle T (s)', { a: 'end', c: gris, s: 30 }) + T(R.X(54), R.Y(21.6), 'changes cost', { s: 32 }) + T(R.X(100), R.Y(17), 'reds are long', { s: 32 }) + bas('one lane, 800 + 400 cars per hour', gris, 32);
}
{
  const h = (v) => 4.2 * v, b = (x, v, c, f) => Bx(x, 440 - h(v), 100, h(v), f, c, 6) + T(x + 50, 426 - h(v), `${v} s`, { c, s: 36 });
  A['21-piege'] = titre('what does the new lane save?') + Lg(60, 440, 740, 440, gris, 5) + b(100, 68.4, gris, '#f1f5fb') + b(220, 12.7, violet, lilas) + b(480, 15.5, rouge, peche) + b(600, 9.5, violet, lilas) + lot([[210, 482, 'today’s light'], [590, 482, 'light retimed']], { s: 36 }) + T(270, 150, '56 s saved', { a: 'start', s: 40 }) + T(590, 250, '6 s saved', { s: 40 }) + T(400, 535, 'purple = with the new lane', { c: violet, s: 34 }) + T(400, 584, 'mean delay, both streets, one-hour rush', { c: gris, s: 30 });
}
{
  const X = (v) => 400 + 95 * v, l = (y, m, d, c) => Lg(X(m - d), y, X(m + d), y, c, 9) + Lg(X(m - d), y - 14, X(m - d), y + 14, c, 7) + Lg(X(m + d), y - 14, X(m + d), y + 14, c, 7) + Pt(X(m), y, c, 12);
  const [, , [m, p, s]] = python.paires;
  A['22-paires'] = titre('two timings compared, 20 hours') + Lg(X(-3.4), 380, X(1.4), 380, gris, 4) + Lg(X(0), 130, X(0), 378, violet, 5, '14 12') + l(215, m, p, bleu) + l(310, m, s, gris) + T(X(0) + 20, 205, 'same cars: ± 0.6 s', { a: 'start', c: bleu, s: 34 }) + T(X(0) + 20, 300, 'other cars: ± 1.3 s', { a: 'start', c: gris, s: 34 }) + lot([-3, -2, -1, 0, 1].map((v) => [X(v), 420, `${v}`.replace('-', '−')])) + T(400, 465, 'difference in mean delay (s)', { c: gris, s: 32 }) + T(400, 525, 'with or without the lane: ± 0.6 or ± 0.8', { c: violet, s: 36 }) + bas('95% margins', gris, 32);
}
{
  const N = ['nothing', 'retime', 'lane only', 'lane + retime'];
  A['23-bilan'] = titre('1,000 new rush hours') + lot([[400, 130, 'main'], [540, 130, 'side'], [690, 130, 'spillback']], { c: gris, s: 34 }) + python.bilan.slice(0, 4).map(([, , , , a, b, , n], i) => (i === 1 ? Bx(30, 243, 740, 74, peche, rouge, 10) : '') + lot([[400, 206 + 86 * i, `${a.toFixed(1)} s`], [540, 206 + 86 * i, `${b.toFixed(1)} s`], [690, 206 + 86 * i, `${(n / 10).toFixed(1)}%`]], { s: 38 })).join('') + lot(N.map((n, i) => [50, 206 + 86 * i, n]).slice(0, 2), { a: 'start', s: 38 }) + lot(N.map((n, i) => [50, 206 + 86 * i, n]).slice(2), { a: 'start', c: violet, s: 38 }) + T(400, 525, 'limits: 40 s in each street, 5%', { s: 36 }) + bas('retiming is the first to pass', rouge, 38);
}
{
  const P = python.loin_60_36, R = repere(775, 905, 0, 16, { x: 90, y: 110, l: 640, h: 340 });
  A['24-rare'] = titre('the mean gives no warning') + [0, 5, 10, 15].map((v) => Lg(R.X(775), R.Y(v), R.X(905), R.Y(v), clair, 3)).join('') + R.axes + Ch(P.map(([l, w]) => R.p(l, w)), bleu) + Ch(P.map(([l, , n]) => R.p(l, n / 10)), rouge) + P.map(([l, w, n]) => Pt(R.X(l), R.Y(w), bleu) + Pt(R.X(l), R.Y(n / 10), rouge)).join('') + lot([0, 5, 10, 15].map((v) => [80, R.Y(v) + 10, v]), { a: 'end' }) + lot([780, 820, 860, 900].map((v) => [R.X(v), 488, v])) + T(R.X(781), R.Y(12.2), 'mean delay (s)', { a: 'start', c: bleu, s: 36 }) + T(R.X(862), R.Y(1.6), 'spillback (%)', { a: 'start', c: rouge, s: 34 }) + T(730, 528, 'cars per hour, main street', { a: 'end', c: gris, s: 30 }) + bas('same light: 36 s of green out of 60', gris, 32);
}

// 5. Recommander
{
  const X = (v) => 80 + ((v - 760) / 160) * 640;
  A['25-seuil'] = titre('when does retiming stop working?') + Bx(X(760), 190, X(870) - X(760), 90, peche, rouge, 0) + Bx(X(870), 190, X(920) - X(870), 90, lilas, violet, 0) + T((X(760) + X(870)) / 2, 247, 'retime', { c: rouge, s: 42 }) + T((X(870) + X(920)) / 2, 247, 'add a lane', { c: violet, s: 38 }) + Lg(X(870), 150, X(870), 330, encre, 7) + T(X(870), 138, 'about 870', { s: 42 }) + Pt(X(800), 330, bleu, 14) + T(X(800), 385, 'today: 800', { c: bleu, s: 38 }) + Fl(X(805), 330, X(867), 330, bleu, 6) + T(X(836), 312, '+9%', { c: bleu, s: 36 }) + lot([760, 800, 840, 880, 920].map((v) => [X(v), 440, v]), { c: gris }) + T(400, 480, 'cars per hour, main street', { c: gris, s: 30 }) + T(400, 530, '± 10 from chance alone', { s: 36 }) + bas('with the lane: accepted up to 1,400, the most tested', violet, 30);
}
{
  const S = python.seuil, X = (v) => 330 + ((v - 750) / 210) * 420, L = [['side street ± 10%', S.cote_plus[0], S.cote_moins[0]], ['time lost ± 2 s', S.perte_10[0], S.perte_6[0]], ['storage ± 75 m', S.reserve_225[0], S.reserve_375[0]]];
  A['26-hypotheses'] = titre('what moves the tipping point') + Lg(X(800), 105, X(800), 420, bleu, 5, '14 12') + Lg(X(870), 105, X(870), 420, encre, 5) + L.map(([t, a, b], i) => T(20, 172 + 105 * i, t, { a: 'start', s: 32 }) + Bx(X(a), 138 + 105 * i, X(b) - X(a), 48, i === 2 ? peche : '#e6ebf3', i === 2 ? rouge : gris, 6)).join('') + lot([[X(800), 92, 'today']], { c: bleu, s: 30 }) + lot([[X(870) + 20, 92, 'tipping']], { s: 30 }) + lot([[X(760), 458, 760], [X(800), 458, 800], [X(870), 458, 870], [X(940), 458, 940]], { c: gris }) + T(540, 498, 'cars per hour', { c: gris, s: 30 }) + bas('a shorter storage: the lane is needed today', rouge, 36);
}
A['27-dehors'] = titre('what no curve here can say') + [['new traffic drawn in', violet, lilas], ['people on foot', vert, menthe], ['safety', rouge, peche], ['cost, land, noise', encre, '#f1f5fb']].map(([t, c, f], i) => boite(60, 100 + 100 * i, 500, 80, t, c, f, 40)).join('') + lot([0, 1, 2, 3].map((i) => [660, 158 + 100 * i, '?']), { c: gris, s: 60 }) + T(400, 530, 'the model informs', { s: 38 }) + bas('people decide', bleu, 40);
A['28-reponse'] = titre('retime first') + Bx(40, 95, 350, 330, peche, rouge) + Bx(410, 95, 350, 330, lilas, violet) + lot([[215, 150, 'today: 800/h']], { c: rouge, s: 40 }) + lot([[585, 150, 'above 870/h']], { c: violet, s: 40 }) + lot([[215, 215, 'cycle 50 s'], [215, 262, '28 + 14 s of green'], [215, 330, '11 s and 24 s'], [215, 390, '1% spillback']], { s: 34 }) + lot([[585, 215, 'add the lane'], [585, 262, 'and retime again'], [585, 330, 'or accept'], [585, 390, 'more spillback']], { s: 34 }) + T(400, 485, '840 to 870/h: another timing', { c: bleu, s: 40 }) + T(400, 532, 'storage 300 m, side street 400/h', { c: gris, s: 34 }) + bas('invented crossroads, one-hour rush', gris, 32);

export default A;
