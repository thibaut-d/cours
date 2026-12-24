// Schémas de la leçon « Événements discrets et files d’attente ». Courbes et nombres : simulateur et script de référence.
// Couleurs constantes : arrivée en bleu, service et départ en vert, attente dans la file en rouge, théorie en violet.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, r, T, Lg, Bx, Pt, Ch, Fl, repere, suite, boite, croix } from './outils.mjs';
import python from '../../src/lib/simulateurs/references/evenements-discrets-et-files.json' with { type: 'json' };
import { erlang } from '../../src/lib/simulateurs/lecons/evenements-discrets-et-files.ts';
import { generateur } from '../../src/lib/simulateurs/lecons/hasard-et-lois.ts';

const A = {};
const titre = (t, s = 40) => T(400, 56, t, { s });
const bas = (t, c = encre, s = 36) => T(400, 578, t, { c, s });
/** Plusieurs textes de même style, [x, y, texte], écrits en un seul élément. */
const lot = (l, { c = encre, s = 32, a = 'middle' } = {}) => `<text font-size="${s}" fill="${c}" text-anchor="${a}" font-weight="700">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const client = (x, y, c, k = 20) => `<circle cx="${r(x)}" cy="${r(y - k * 1.35)}" r="${r(k * 0.62)}" fill="${c}"/><path d="M${r(x - k)} ${r(y + k)}v${r(-k * 0.6)}a${k} ${k} 0 0 1 ${2 * k} 0v${r(k * 0.6)}Z" fill="${c}"/>`;
const guichet = (x, y, c = vert, l = 90, h = 90) => Bx(x, y, l, h, menthe, c, 10);
const plein = (pts, c, o = 1) => `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${c}" opacity="${o}"/>`;
const arr = [1, 2, 4, 5, 9], { debut, fin } = python.main;

// 1. Sauter d’un événement au suivant
A['01-file'] = titre('waiting is not the whole visit') + [0, 1, 2].map((i) => client(150 + 85 * i, 190, rouge, 26)).join('') + guichet(430, 115, vert, 130, 120) + client(495, 195, vert, 26) + Fl(590, 180, 700, 180, vert) + lot([[235, 275, 'in the queue']], { c: rouge, s: 38 }) + lot([[495, 280, 'served']], { c: vert, s: 38 }) + Bx(60, 350, 440, 64, peche, rouge, 8) + Bx(500, 350, 220, 64, menthe, vert, 8) + T(280, 394, 'wait', { c: rouge, s: 38 }) + T(610, 394, 'service', { c: vert, s: 38 }) + Lg(60, 440, 720, 440, encre, 5) + Lg(60, 426, 60, 454) + Lg(720, 426, 720, 454) + T(390, 492, 'total time', { s: 40 }) + bas('here, one service lasts 1 min on average');
{
  const R = repere(0, 10.6, 0, 1, { x: 70, y: 100, l: 670, h: 330 });
  A['02-evenement'] = titre('jump from event to event') + Lg(60, 330, 750, 330, gris, 5) + arr.map((t) => Lg(R.X(t) - (t === 9 ? -6 : 0), 330, R.X(t) - (t === 9 ? -6 : 0), 215, bleu, 8)).join('') + fin.map((t) => Lg(R.X(t) - (t === 9 ? 6 : 0), 330, R.X(t) - (t === 9 ? 6 : 0), 250, vert, 8)).join('') + T(70, 180, 'arrivals', { a: 'start', c: bleu, s: 40 }) + T(735, 180, 'departures', { a: 'end', c: vert, s: 40 }) + lot([1, 2, 3, 4, 5, 6, 7, 9, 10].map((t) => [R.X(t), 372, t]), { s: 34 }) + T(400, 420, 'time (min)', { c: gris }) + T(400, 498, 'nothing changes in between', { s: 42 }) + bas('5 customers = 10 events');
}
{
  const R = repere(0, 10, 0, 5, { x: 130, y: 90, l: 620, h: 390 }), h = 50;
  const y = (i) => 100 + 76 * i;
  A['03-main'] = titre('five customers, by hand') + suite(0, 10, 10, (t) => Lg(R.X(t), 90, R.X(t), 478, clair, 3)).join('') + arr.map((t, i) => (debut[i] > t ? Bx(R.X(t), y(i), R.X(debut[i]) - R.X(t), h, peche, rouge, 6) : '') + Bx(R.X(debut[i]), y(i), R.X(fin[i]) - R.X(debut[i]), h, menthe, vert, 6)).join('') + lot(arr.map((_, i) => [70, y(i) + 38, `#${i + 1}`]), { s: 38 }) + lot([0, 2, 4, 6, 8, 10].map((t) => [R.X(t), 512, t])) + T(230, 575, 'red = wait', { c: rouge, s: 38 }) + T(560, 575, 'green = service', { c: vert, s: 38 }) + T(752, 126, 'min', { a: 'end', c: gris, s: 30 });
}
{
  const E = [['take the next event', bleu, ciel], ['move the clock to its time', encre, '#f1f5fb'], ['change the state', rouge, peche], ['add the events it causes', vert, menthe]];
  A['04-echeancier'] = titre('the event loop') + E.map(([t, c, f], i) => boite(170, 95 + 106 * i, 560, 76, t, c, f, 38)).join('') + [0, 1, 2].map((i) => Fl(450, 171 + 106 * i, 450, 200 + 106 * i, encre, 5)).join('') + Ch([[170, 451], [90, 451], [90, 133], [140, 133]], encre, 6) + Fl(100, 133, 168, 133, encre, 6) + bas('the earliest time always comes out first');
}
A['05-egalite'] = titre('two events at 9 min: which one first?') + boite(60, 110, 300, 90, '9, +1, #5', bleu, ciel, 42) + boite(440, 110, 300, 90, '9, −1, #4', vert, menthe, 42) + T(210, 245, 'arrival', { c: bleu, s: 36 }) + T(590, 245, 'departure', { c: vert, s: 36 }) + T(400, 320, 'compare time, then sign, then number', { s: 38 }) + boite(130, 360, 540, 76, '1st:  9, −1, #4', vert, menthe, 40) + boite(130, 452, 540, 76, '2nd:  9, +1, #5', bleu, ciel, 40) + bas('a fixed rule, not luck');

// 2. Arrivées et services
{
  // Douze minutes tirées par le générateur du simulateur, graine 2026.
  const h = generateur(2026), d = [];
  for (let t = -Math.log(1 - h()) / 0.8; t < 13; t -= Math.log(1 - h()) / 0.8) d.push(t);
  const R = repere(0, 4, 0, 0.85, { x: 100, y: 230, l: 620, h: 225 });
  A['06-arrivees'] = titre('gaps between two arrivals') + Lg(60, 150, 740, 150, gris, 5) + d.map((x) => Pt(60 + 52 * x, 150, bleu, 13)).join('') + T(400, 118, '13 minutes of random arrivals', { c: bleu, s: 32 }) + plein([R.p(0, 0), ...suite(0, 4, 60, (x) => R.p(x, 0.8 * Math.exp(-0.8 * x))), R.p(4, 0)], ciel) + R.axes + Ch(suite(0, 4, 60, (x) => R.p(x, 0.8 * Math.exp(-0.8 * x))), bleu) + Lg(R.X(1.25), R.Y(0), R.X(1.25), R.Y(0.62), violet, 5, '14 12') + T(R.X(1.25) + 15, R.Y(0.62) + 5, 'mean gap 1.25 min', { a: 'start', c: violet, s: 36 }) + lot([0, 1, 2, 3, 4].map((x) => [R.X(x), 492, x])) + T(410, 530, 'gap (min)', { c: gris, s: 32 }) + bas('many short gaps, a few long ones');
}
{
  const R = repere(0, 4, 0, 1.05, { x: 80, y: 100, l: 650, h: 350 }), f = (x) => Math.exp(-x);
  A['07-durees'] = titre('exponential service times') + plein([R.p(0, 0), ...suite(0, 1, 30, (x) => R.p(x, f(x))), R.p(1, 0)], menthe) + plein([R.p(2, 0), ...suite(2, 4, 30, (x) => R.p(x, f(x))), R.p(4, 0)], peche) + R.axes + Ch(suite(0, 4, 80, (x) => R.p(x, f(x))), vert) + Lg(R.X(1), R.Y(0), R.X(1), R.Y(0.75), violet, 5, '14 12') + T(R.X(1) + 12, R.Y(0.75) + 8, 'mean 1 min', { a: 'start', c: violet, s: 38 }) + T(R.X(0.44), R.Y(0.2), '63%', { c: vert, s: 44 }) + T(R.X(2.75), R.Y(0.2), '14%', { c: rouge, s: 44 }) + lot([0, 1, 2, 3, 4].map((x) => [R.X(x), 488, x])) + T(405, 527, 'service time (min)', { c: gris, s: 32 }) + bas('simple to compute, often too irregular');
}
{
  const barre = (x, v, c, f) => Bx(x, 440 - 250 * v, 110, 250 * v, f, c, 6);
  A['08-verifier'] = titre('is it exponential? check v') + Lg(80, 440, 740, 440, gris, 5) + `<rect x="80" y="${r(440 - 250 * 1.15)}" width="660" height="${r(250 * (1.15 - 0.87))}" fill="${lilas}"/>` + Lg(80, 190, 740, 190, violet, 5, '14 12') + barre(190, 1.09, vert, menthe) + barre(500, 0.49, rouge, peche) + T(430, 140, 'v = 1 expected', { c: violet, s: 36 }) + lot([[245, 300, '1.09'], [555, 385, '0.49']], { s: 40 }) + lot([[245, 485, 'sample A'], [555, 485, 'sample B']], { s: 38 }) + T(245, 528, 'not rejected', { c: vert, s: 36 }) + T(555, 528, 'rejected', { c: rouge, s: 36 }) + bas('v = standard deviation / mean');
}
A['09-charge'] = titre('load: work in, per minute') + boite(50, 110, 200, 120, '0.8', bleu, ciel, 54) + boite(330, 110, 200, 120, '1 min', vert, menthe, 50) + croix(290, 170, 13, encre) + Lg(554, 162, 586, 162, encre, 7) + Lg(554, 180, 586, 180, encre, 7) + T(675, 192, '80%', { c: violet, s: 60 }) + lot([[150, 275, 'customers/min'], [430, 275, 'per service']], { s: 32 }) + Bx(80, 330, 512, 70, menthe, vert, 6) + Bx(592, 330, 128, 70, '#f1f5fb', gris, 6) + T(336, 377, 'busy 80% of the time', { c: vert, s: 36 }) + T(656, 377, 'free', { c: gris, s: 34 }) + T(400, 480, '100% or more: no stable mean', { c: rouge, s: 40 }) + bas('free time cannot be saved for later');
A['10-essai'] = titre('almost one fifth more customers') + [0, 1].map((k) => Bx(50 + 370 * k, 100, 330, 330, k ? lilas : ciel, k ? violet : bleu)).join('') + lot([[215, 160, '0.8 per min'], [585, 160, '0.95 per min']], { s: 42 }) + lot([[215, 215, 'load 80%'], [585, 215, 'load 95%']], { s: 38, c: gris }) + T(215, 340, '4 min', { c: rouge, s: 74 }) + T(585, 345, '?', { c: rouge, s: 96 }) + lot([[215, 400, 'mean wait'], [585, 400, 'mean wait']], { s: 36 }) + T(400, 500, 'one counter, 1 min per service', { s: 38 }) + bas('guess first, then try', violet, 40);

// 3. Un guichet, puis plusieurs
const etat = (x, y, t, c = bleu, f = ciel) => `<circle cx="${x}" cy="${y}" r="52" fill="${f}" stroke="${c}" stroke-width="5"/>`;
const arc = (x1, x2, y, haut, c) => { const s = haut ? -1 : 1, a = haut ? x1 : x2, b = haut ? x2 : x1, m = (a + b) / 2; return `<path d="M${a} ${y + s * 58}Q${m} ${y + s * 125} ${b} ${y + s * 62}" fill="none" stroke="${c}" stroke-width="6"/>` + `<path transform="translate(${b} ${y + s * 58}) rotate(${haut ? 48 : 228})" d="M0 0L-26 -13V13Z" fill="${c}"/>`; };
A['11-etats'] = titre('people at the counter: a chain') + [0, 1, 2, 3].map((n) => etat(130 + 180 * n, 290)).join('') + lot([0, 1, 2, 3].map((n) => [130 + 180 * n, 306, n]), { s: 46 }) + [0, 1, 2].map((n) => arc(130 + 180 * n, 310 + 180 * n, 290, true, bleu) + arc(130 + 180 * n, 310 + 180 * n, 290, false, vert)).join('') + T(400, 135, 'arrival: up, rate λ', { c: bleu, s: 40 }) + T(400, 465, 'departure: down, rate μ', { c: vert, s: 40 }) + T(748, 305, '…', { s: 46 }) + bas('only the present number matters');
{
  const p = python.pi, k = 78, H = 1500;
  A['12-stationnaire'] = titre('each bar = 0.8 × the one before') + p.map((v, n) => Bx(95 + k * n, 450 - H * v, 58, H * v, lilas, violet, 4)).join('') + Lg(70, 450, 740, 450, gris, 5) + lot(p.map((_, n) => [124 + k * n, 490, n])) + lot([[124, 138, '0.20'], [202, 198, '0.16'], [286, 246, '0.128']], { s: 32, c: violet }) + T(410, 532, 'number of people at the counter', { c: gris, s: 32 }) + T(560, 190, 'load 80%', { s: 42 }) + bas('from n to n + 1: as many ups as downs');
}
A['13-attente'] = titre('a new customer finds 4 on average') + guichet(560, 130, vert, 130, 130) + client(625, 215, vert, 28) + [0, 1, 2].map((i) => client(470 - 85 * i, 215, rouge, 28)).join('') + client(135, 215, bleu, 28) + Fl(175, 200, 245, 200, bleu, 6) + lot([[135, 285, 'new']], { c: bleu, s: 36 }) + lot([[385, 285, '1 min each, on average']], { c: rouge, s: 34 }) + Bx(80, 340, 512, 72, peche, rouge, 6) + Bx(592, 340, 128, 72, menthe, vert, 6) + T(336, 388, 'wait: 4 min', { c: rouge, s: 40 }) + T(656, 388, '1 min', { c: vert, s: 36 }) + T(400, 480, 'total: 5 min', { s: 42 }) + bas('one counter, load 80%, in the long run');
{
  const R = repere(0, 1, 0, 25, { x: 95, y: 100, l: 640, h: 370 }), f = (x) => x / (1 - x);
  A['14-mur'] = titre('mean wait against load') + R.axes + Lg(R.X(1), 100, R.X(1), 470, gris, 5, '14 12') + Ch(suite(0, 0.9615, 200, (x) => R.p(x, f(x))), violet, 7) + [0.5, 0.8, 0.9, 0.95].map((x) => Pt(...R.p(x, f(x)), rouge, 12)).join('') + [[R.X(0.5) - 10, R.Y(1) - 24, '1'], [R.X(0.8) - 22, R.Y(4) - 18, '4'], [R.X(0.9) - 26, R.Y(9) - 8, '9'], [R.X(0.95) - 40, R.Y(19) + 6, '19 min']].map(([x, y, t]) => T(x, y, t, { c: rouge, s: 40, a: 'end' })).join('') + lot([0, 0.5, 0.8, 0.9, 1].map((x) => [R.X(x), 510, `${Math.round(x * 100)}`]), { s: 30 }) + T(300, 550, 'load (%)', { c: gris, s: 32 }) + T(110, 130, 'wait (min)', { a: 'start', c: gris, s: 32 }) + T(330, 250, 'M/M/1, 1 min service', { c: violet, s: 36 });
}
{
  const R = repere(0, 24, 0, 100, { x: 110, y: 100, l: 620, h: 370 }), f = (t) => 80 * Math.exp(-0.2 * t);
  A['15-malchance'] = titre('how many wait longer than t?') + R.axes + Ch(suite(0, 24, 120, (t) => R.p(t, f(t))), rouge, 7) + [[2.35, 50], [10.4, 10]].map(([t, v]) => Lg(R.X(t), R.Y(0), R.X(t), R.Y(v), violet, 5, '12 10') + Pt(...R.p(t, v), violet, 12)).join('') + T(R.X(2.35) + 25, R.Y(50) - 5, '1 in 2: more than 2.4 min', { a: 'start', c: violet, s: 36 }) + lot([[R.X(10.4) + 5, R.Y(10) - 72, '1 in 10:'], [R.X(10.4) + 5, R.Y(10) - 30, 'more than 10.4 min']], { a: 'start', c: violet, s: 36 }) + T(R.X(0) + 25, R.Y(84), '80% have to wait', { a: 'start', c: rouge, s: 36 }) + lot([0, 5, 10, 15, 20].map((t) => [R.X(t), 508, t])) + lot([[95, R.Y(100) + 12, '100%'], [95, R.Y(50) + 12, '50%'], [95, R.Y(0) + 4, '0%']], { a: 'end', s: 30 }) + T(420, 548, 't, wait in the queue (min)', { c: gris, s: 32 }) + T(720, 588, 'load 80%', { a: 'end', s: 30 });
}
{
  const L = [['always 1 min', 2.02, bleu, ciel], ['exponential', 4.03, vert, menthe], ['0.5 or 5.5 min', 6.59, rouge, peche]];
  A['16-regularite'] = titre('same mean, different waits') + L.map(([, v, c, f], i) => Bx(320, 105 + 120 * i, 44 * v, 80, f, c, 6)).join('') + lot(L.map(([t], i) => [300, 157 + 120 * i, t]), { a: 'end', s: 38 }) + lot(L.map(([, v], i) => [335 + 44 * v, 158 + 120 * i, `${v} min`]), { a: 'start', s: 38 }) + T(400, 505, 'one counter, load 80%', { c: gris, s: 36 }) + bas('irregular services make longer queues');
}
{
  const g = (x, y, plein) => guichet(x, y, vert, 84, 76) + (plein ? client(x + 42, y + 50, vert, 18) : '');
  A['17-partager'] = titre('two queues, or one shared queue') + g(270, 105, true) + g(270, 225, false) + [0, 1, 2].map((i) => client(225 - 55 * i, 155, rouge, 18)).join('') + T(312, 275, 'idle', { c: gris, s: 30 }) + Lg(400, 90, 400, 460, clair, 5) + g(660, 105, true) + g(660, 225, true) + [0, 1].map((i) => client(560 - 55 * i, 215, rouge, 18)).join('') + Fl(585, 195, 645, 150, encre, 5) + Fl(585, 210, 645, 255, encre, 5) + lot([[210, 370, '4 min'], [600, 370, '1.8 min']], { c: rouge, s: 60 }) + lot([[210, 425, 'random queue'], [600, 425, 'shared queue']], { s: 38 }) + T(400, 510, 'mean wait, each counter busy 80%', { s: 38 }) + bas('shared: no idle counter while someone waits', encre, 34);
}
{
  const R = repere(0.5, 10.5, 0, 4.4, { x: 90, y: 100, l: 640, h: 370 }), c = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  A['18-erlang'] = titre('same load, more counters') + R.axes + Ch(c.map((k) => R.p(k, erlang(k, 0.8).attente)), violet, 5, '12 10') + c.map((k) => Pt(...R.p(k, erlang(k, 0.8).attente), violet, 12)).join('') + [[R.X(1) + 25, R.Y(4) + 12, '4 min'], [R.X(2) + 22, R.Y(1.78) - 5, '1.78 min'], [R.X(4) + 5, R.Y(0.75) - 25, '0.75 min']].map(([x, y, t]) => T(x, y, t, { a: 'start', c: rouge, s: 38 })).join('') + lot(c.map((k) => [R.X(k), 508, k])) + T(410, 548, 'number of counters', { c: gris, s: 32 }) + T(500, 210, 'each busy 80%', { s: 40 }) + T(500, 255, 'one shared queue', { s: 40 }) + T(105, 92, 'wait (min)', { a: 'start', c: gris, s: 30 });
}

// 4. La loi de Little
const presents = (t) => arr.filter((a, i) => a <= t && t < fin[i]).length;
{
  const teintes = [ciel, menthe, peche, lilas, '#fff2c2'], bords = [bleu, vert, rouge, violet, '#7a5b00'];
  const R = repere(0, 10, 0, 3.3, { x: 90, y: 115, l: 650, h: 195 });
  const esc = suite(0, 9, 9, (t) => [R.p(t, presents(t)), R.p(t + 1, presents(t))]).flat();
  A['19-aire'] = titre('one area, read two ways') + plein([R.p(0, 0), ...esc, R.p(10, 0)], lilas) + R.axes + Ch(esc, violet, 6) + lot([0, 1, 2, 3].map((v) => [72, R.Y(v) + 11, v]), { a: 'end', s: 30 }) + T(R.X(8.4), R.Y(2.6), 'area = 14', { c: violet, s: 44 }) + arr.map((t, i) => Bx(R.X(t), 335 + 35 * i, R.X(fin[i]) - R.X(t), 29, teintes[i], bords[i], 5)).join('') + lot(arr.map((_, i) => [72, 360 + 35 * i, `#${i + 1}`]), { a: 'end', s: 28 }) + lot([0, 2, 4, 6, 8, 10].map((t) => [R.X(t), 540, t]), { s: 30 }) + T(400, 584, '2 + 4 + 3 + 4 + 1 = 14 customer-minutes', { s: 34 }) + T(100, 104, 'people at the counter', { a: 'start', c: gris, s: 30 });
}
A['20-little'] = titre('Little’s law') + T(400, 170, 'L = λ × W', { c: violet, s: 84 }) + [[40, violet, lilas], [290, bleu, ciel], [540, rouge, peche]].map(([x, c, f]) => Bx(x, 220, 220, 150, f, c)).join('') + lot([[150, 288, '1.4'], [400, 288, '0.5'], [650, 288, '2.8 min']], { s: 50 }) + lot([[150, 345, 'present'], [400, 345, 'in per min'], [650, 345, 'time each']], { s: 34 }) + T(400, 450, '1.4 = 0.5 × 2.8', { s: 50 }) + T(400, 520, 'any order, any distribution', { s: 38, c: gris }) + bas('exact here: empty at the start and at the end', encre, 34);
A['21-boite'] = titre('draw the box you want') + Bx(50, 100, 700, 270, '#f8fafd', violet, 24) + Bx(90, 170, 360, 170, peche, rouge) + Bx(500, 170, 210, 170, menthe, vert) + T(400, 148, 'whole system: 4 = 0.8 × 5', { c: violet, s: 38 }) + [0, 1, 2].map((i) => client(180 + 90 * i, 228, rouge, 20)).join('') + client(605, 228, vert, 20) + T(270, 312, '3.2 = 0.8 × 4', { c: rouge, s: 40 }) + T(605, 312, '0.8 = 0.8 × 1', { c: vert, s: 29 }) + lot([[270, 420, 'queue']], { c: rouge, s: 38 }) + lot([[605, 420, 'counter']], { c: vert, s: 38 }) + T(400, 505, 'people = rate × time', { s: 46 }) + bas('same time unit on both sides');
{
  const R = repere(0, 10, 0, 3.3, { x: 90, y: 100, l: 650, h: 290 });
  const esc = (a, b) => suite(a, b - 1, b - a - 1, (t) => [R.p(t, presents(t)), R.p(t + 1, presents(t))]).flat();
  const ap = [2, 1, 1]; // client 3 et client 4, après 6 min
  A['22-bords'] = titre('stop at 6 min: what is missing?') + plein([R.p(0, 0), ...esc(0, 6), R.p(6, 0)], lilas) + plein([R.p(6, 0), ...ap.flatMap((v, i) => [R.p(6 + i, v), R.p(7 + i, v)]), R.p(9, 0)], peche) + R.axes + Ch(esc(0, 6), violet, 6) + Ch(ap.flatMap((v, i) => [R.p(6 + i, v), R.p(7 + i, v)]), rouge, 5, '12 10') + Lg(R.X(6), 90, R.X(6), 390, encre, 6) + T(R.X(6) + 14, 122, 'stop', { a: 'start', s: 36 }) + T(R.X(2.7), R.Y(0.35), 'seen: 9', { c: violet, s: 40 }) + T(R.X(7.6), R.Y(0.35), '4 left', { c: rouge, s: 38 }) + lot([0, 2, 4, 6, 8, 10].map((t) => [R.X(t), 428, t])) + lot([0, 1, 2, 3].map((v) => [74, R.Y(v) + 11, v]), { a: 'end', s: 30 }) + lot([[400, 490, 'L = 9 / 6 = 1.5'], [400, 535, 'but λ × W = 2.17']], { s: 38 }) + bas('time spent after the stop is not in L', encre, 34);
}

// 5. Lire une sortie sans se tromper
{
  const R = repere(0, 2000, 0, 24, { x: 90, y: 95, l: 640, h: 380 }), p = (k) => python.pilote[k].slice(0, 20).map((v, i) => R.p(100 * i + 50, v));
  A['23-chauffe'] = titre('pilot runs: an empty start') + `<rect x="${R.X(0)}" y="95" width="${r(R.X(1000) - R.X(0))}" height="380" fill="#f1f5fb"/>` + R.axes + Lg(R.X(1000), 95, R.X(1000), 475, gris, 5, '12 10') + Ch(p('0.95'), rouge, 6) + Ch(p('0.8'), bleu, 6) + T(R.X(500), R.Y(21.6), 'thrown away', { c: gris, s: 36 }) + T(R.X(1030), R.Y(6.8), 'load 80%: flat', { a: 'start', c: bleu, s: 34 }) + T(R.X(1030), R.Y(11.6), 'load 95%: still rising', { a: 'start', c: rouge, s: 32 }) + lot([0, 500, 1000, 1500, 2000].map((x) => [R.X(x), 512, x.toLocaleString('en')]), { s: 30 }) + lot([0, 5, 10, 15, 20].map((v) => [78, R.Y(v) + 10, v]), { a: 'end', s: 30 }) + T(410, 550, 'customer number', { c: gris, s: 32 }) + T(400, 590, 'mean wait in min, 200 runs', { s: 32 });
}
{
  // Clients 5001 à 5200 du simulateur : un guichet, 0,8 client par minute, graine 2026.
  const h = generateur(2026), w = [];
  for (let i = 0, t = 0, libre = 0; i < 5200; i++) {
    t -= Math.log(1 - h()) / 0.8;
    const d = Math.max(t, libre);
    libre = d - Math.log(1 - h());
    if (i >= 5000) w.push(d - t);
  }
  const R = repere(0, 199, 0, Math.max(...w) * 1.05, { x: 90, y: 105, l: 640, h: 150 });
  A['24-correles'] = titre('neighbours wait alike') + R.axes + Ch(w.map((v, i) => R.p(i, v)), rouge, 5) + lot([0, 5, 10].filter((v) => v < Math.max(...w)).map((v) => [76, R.Y(v) + 10, v]), { a: 'end', s: 30 }) + T(410, 293, '200 customers in a row, wait in min', { c: gris, s: 32 }) + T(400, 350, '100,000 in a row are worth', { s: 42 }) + boite(60, 385, 320, 120, '1,200', vert, menthe, 58) + boite(420, 385, 320, 120, '66', rouge, peche, 58) + lot([[220, 540, 'at load 80%'], [580, 540, 'at load 95%']], { s: 34 }) + T(400, 587, 'independent customers, for a mean', { s: 34 });
}
{
  const R = repere(3.4, 4.2, 0, 1, { x: 90, y: 90, l: 620, h: 200 });
  const barre = (m, e, y, c) => Lg(R.X(m - e), y, R.X(m + e), y, c, 9) + Lg(R.X(m - e), y - 16, R.X(m - e), y + 16, c, 7) + Lg(R.X(m + e), y - 16, R.X(m + e), y + 16, c, 7) + Pt(R.X(m), y, c, 11);
  A['25-replications'] = titre('two margins, same data') + Lg(R.X(3.4), 290, R.X(4.2), 290, gris, 5) + Lg(R.X(4), 100, R.X(4), 290, violet, 5, '12 10') + T(R.X(4) + 14, 120, 'true: 4', { a: 'start', c: violet, s: 36 }) + barre(3.76, 0.03, 165, rouge) + barre(3.76, 0.19, 245, vert) + lot([3.4, 3.6, 3.8, 4, 4.2].map((v) => [R.X(v), 328, v.toFixed(1)]), { s: 30 }) + boite(50, 385, 330, 100, '14%', rouge, peche, 58) + boite(420, 385, 330, 100, '94%', vert, menthe, 58) + lot([[215, 525, '100,000 in one lot'], [585, 525, '20 run means']], { s: 34 }) + T(400, 368, 'how often is 4 inside, in 200 tries?', { s: 34 }) + bas('both should give 95%');
}
{
  const l = python.longue, k = 480 / 2586;
  A['26-duree'] = titre('customers for a 5% margin') + lot(l.map(([c], i) => [170, 158 + 95 * i, `${Math.round(100 * c)}%`]), { a: 'end', s: 42 }) + l.map((v, i) => Bx(200, 115 + 95 * i, Math.max(8, (v[4] / 1000) * k), 62, i === 3 ? peche : lilas, i === 3 ? rouge : violet, 4)).join('') + lot([[225, 158, '45,000'], [255, 253, '190,000'], [345, 348, '680,000'], [400, 443, '2.6 million']], { a: 'start', s: 40 }) + T(95, 105, 'load', { c: gris, s: 32 }) + T(400, 530, 'one counter, 95% level', { c: gris, s: 34 }) + bas('near 100%, waits change slowly');
}
{
  const [c, s] = python.deux.series, R = repere(0.5, 20.5, 0, 5, { x: 90, y: 95, l: 640, h: 340 });
  A['27-comparer'] = titre('same customers, two layouts') + R.axes + c.map((v, i) => Lg(...R.p(i + 1, v), ...R.p(i + 1, s[i]), clair, 5) + Pt(...R.p(i + 1, s[i]), rouge, 9) + Pt(...R.p(i + 1, v), vert, 9)).join('') + lot([0, 2, 4].map((v) => [74, R.Y(v) + 10, v]), { a: 'end', s: 32 }) + lot([1, 10, 20].map((v) => [R.X(v), 470, v]), { s: 30 }) + T(410, 505, 'run number', { c: gris, s: 32 }) + T(400, R.Y(0.82), 'red: two random queues', { c: rouge, s: 36 }) + T(400, R.Y(0.22), 'green: one shared queue', { c: vert, s: 36 }) + T(110, 88, 'mean wait (min)', { a: 'start', c: gris, s: 30 }) + T(400, 565, `difference: ${python.deux.ecart[0]} ± ${python.deux.ecart[1]} min (95%)`, { s: 40 });
}
{
  const l = [[250, 'one in ten', 'over 10.4 min'], [302, 'every service exactly 1 min', '2 min'], [354, 'two counters, one queue,', ''], [394, 'twice the arrivals', '1.8 min'], [446, 'load 95%', '19 min']];
  A['28-reponse'] = titre('busy 80% of the time: why so long?') + Bx(50, 90, 700, 105, peche, rouge) + T(400, 159, 'mean wait: 4 min = 4 services', { c: rouge, s: 44 }) + [l.slice(0, 1), l.slice(1)].map((m) => lot(m.map(([y, a]) => [60, y, a]), { a: 'start', s: 36 }) + lot(m.filter((v) => v[2]).map(([y, , b]) => [742, y, b]), { a: 'end', s: 36, c: violet })).join('') + lot([[400, 494, 'unless stated: Poisson arrivals,'], [400, 532, 'exponential services, mean 1 min, long run']], { c: gris, s: 32 }) + bas('chance makes the queue, free time empties it', encre, 34);
}

export default A;
