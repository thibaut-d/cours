// Figures de la leçon « Décider étape par étape » : une machine qui s’use, à faire tourner ou à entretenir.
//   node scripts/figures-decision.mjs, puis node scripts/svg-en-webp.mjs contenu/superieur/mathematiques/decider-etape-par-etape
// Toutes les valeurs dessinées sont calculées ici. Textes en anglais, communs aux deux langues.
import { ENCRE, BLEU, VERT, ROUGE, GRIS, PALE, ORANGE, n, T, col, rang, R, L, F, P, courbe, pc, f2, ecrire } from './figures-maths-outils.mjs';

// --- calculs : états 0 good, 1 worn, 2 broken
const M = [[0, 'run', 10, [0.8, 0.2, 0]], [1, 'run', 10, [0, 0.5, 0.5]], [1, 'service', -10, [1, 0, 0]], [2, 'replace', -30, [1, 0, 0]]];
const dot = (p, V) => p.reduce((s, x, i) => s + x * V[i], 0);
const q = (s, a, V, g = 0.9) => { const [, , r, p] = M.find((m) => m[0] === s && m[1] === a); return r + g * dot(p, V); };
const tour = (V, g = 0.9, usee) => [q(0, 'run', V, g), usee ? q(1, usee, V, g) : Math.max(q(1, 'run', V, g), q(1, 'service', V, g)), q(2, 'replace', V, g)];
const suite = (k, g = 0.9, usee) => { const H = [[0, 0, 0]]; for (let i = 0; i < k; i++) H.push(tour(H[i], g, usee)); return H; };
const limite = (g, usee) => suite(3000, g, usee).at(-1);
const Vopt = limite(0.9), Vrun = limite(0.9, 'run');
let a = 0.5, b = 0.9;
while (b - a > 1e-6) { const m = (a + b) / 2; if (limite(m, 'service')[1] > limite(m, 'run')[1]) b = m; else a = m; }
const bascule = b;
// Q-learning : une seule machine suivie jour après jour, graine fixe, un essai au hasard sur cinq.
let graine = 7;
const alea = () => { graine = (graine + 0x6d2b79f5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const Q = [{ run: 0 }, { run: 0, service: 0 }, { replace: 0 }], N = [{}, {}, {}], trace = [];
const JOURS = 20000;
for (let j = 0, s = 0; j <= JOURS; j++) {
  if (j % 100 === 0) trace.push([j, Q[1].run, Q[1].service]);
  const A = Object.keys(Q[s]);
  const act = alea() < 0.2 ? A[Math.floor(alea() * A.length)] : A.reduce((x, y) => (Q[s][y] > Q[s][x] ? y : x));
  const [, , r, p] = M.find((m) => m[0] === s && m[1] === act);
  const u = alea(), s2 = u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2;
  N[s][act] = (N[s][act] ?? 0) + 1;
  Q[s][act] += N[s][act] ** -0.6 * (r + 0.9 * Math.max(...Object.values(Q[s2])) - Q[s][act]);
  s = s2;
}

// --- dessin
const m1 = (x) => f2(x, 1);
const NOMS = ['good', 'worn', 'broken'], COUL = [VERT, '#8a5a00', ROUGE];
const rond = (x, y, i, r = 68) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${COUL[i]}" stroke-width="7"/>` + T(x, y + 11, NOMS[i], { s: 32, c: COUL[i] });
const pointille = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, { c, d: '12 9', e: 5 });
const fig = [];
fig.push(['etat', T(400, 80, 'each morning, one of three states', { s: 38 }) + [0, 1, 2].map((i) => rond(150 + i * 250, 260, i, 92)).join('') + rang([150, 400, 650], 415, ['like new', 'still works', 'stopped'], { s: 34 }) + T(400, 530, 'today’s state: worn', { s: 42, c: COUL[1] }) + F(400, 485, 400, 435, COUL[1])]);
fig.push(['action', [[0, ['run']], [1, ['run', 'service']], [2, ['replace']]].map(([i, l]) => { const y = 130 + i * 180; return rond(150, y, i) + l.map((t, k) => { const yy = y + (l.length === 2 ? (k ? 45 : -45) : 0); return F(225, y, 400, yy, GRIS) + R(410, yy - 34, 220, 68, PALE, { r: 12, t: BLEU }) + T(520, yy + 11, t, { s: 34, c: BLEU }); }).join('') + (l.length === 2 ? T(715, y + 11, 'choice!', { s: 34, c: ROUGE }) : ''); }).join('')]);
fig.push(['recompense', T(400, 70, 'reward of the day', { s: 40 }) + L(400, 110, 400, 520) + [['run', 10], ['service', -10], ['replace', -30]].map(([t, r], i) => { const y = 135 + i * 130, w = Math.abs(r) * 10; return R(r > 0 ? 400 : 400 - w, y, w, 80, r > 0 ? VERT : ROUGE) + T(r > 0 ? 385 : 415, y + 52, t, { a: r > 0 ? 'end' : 'start', s: 36 }) + T(r > 0 ? 400 + w + 15 : 400 - w / 2, y + 53, (r > 0 ? '+' : '') + String(r).replace('-', '−'), { a: r > 0 ? 'start' : 'middle', s: 40, c: r > 0 ? VERT : '#ffffff' }); }).join('') + T(400, 565, '0', { s: 32 })]);
fig.push(['transition', T(400, 45, 'if you run the machine today', { s: 38 }) + rond(170, 190, 0) + rond(170, 440, 1) + rond(630, 150, 0, 62) + rond(630, 330, 1, 62) + rond(630, 510, 2, 62) + F(242, 185, 562, 155, VERT) + F(238, 212, 563, 310, COUL[1]) + F(238, 420, 563, 350, COUL[1]) + F(238, 458, 562, 500, ROUGE) + rang([400, 400, 400, 400], [152, 238, 372, 520], ['80%', '20%', '50%', '50%'], { s: 34, cs: [VERT, COUL[1], COUL[1], ROUGE] })]);
fig.push(['markov', T(210, 70, 'history A', { s: 34 }) + T(590, 70, 'history B', { s: 34 }) + col(210, 130, 48, ['good', 'good', 'worn'], { s: 34, cs: [VERT, VERT, COUL[1]] }) + col(590, 130, 48, ['good', 'worn', 'worn'], { s: 34, cs: [VERT, COUL[1], COUL[1]] }) + F(230, 250, 350, 330) + F(570, 250, 450, 330) + rond(400, 385, 1, 60) + T(400, 505, 'same state, same chances', { s: 42 }) + T(400, 565, 'run: 50% worn, 50% broken', { s: 34 })]);
fig.push(['politique', [['policy 1', 'run until it breaks', 'run', 30], ['policy 2', 'service when worn', 'service', 410]].map(([t, d, act, x]) => R(x, 50, 360, 430, PALE, { r: 16 }) + T(x + 180, 105, t, { s: 38 }) + col(x + 85, 185, 75, NOMS, { s: 32, cs: COUL }) + col(x + 275, 185, 75, ['run', act, 'replace'], { s: 32 }) + [0, 1, 2].map((i) => F(x + 152, 174 + i * 75, x + 198, 174 + i * 75, GRIS)).join('') + T(x + 180, 440, d, { s: 30, c: BLEU })).join('') + T(400, 550, 'one action for each state', { s: 40 })]);
// 2
fig.push(['actualisation', T(400, 60, 'weight of a reward, γ = 0.9', { s: 38 }) + Array.from({ length: 11 }, (_, i) => R(75 + i * 61, 440 - 300 * 0.9 ** i, 48, 300 * 0.9 ** i, [0, 1, 2, 10].includes(i) ? BLEU : GRIS)).join('') + L(60, 440, 745, 440) + rang([0, 1, 2, 10].map((i) => 99 + i * 61), [0, 1, 2, 10].map((i) => 428 - 300 * 0.9 ** i), [0, 1, 2, 10].map((i) => f2(0.9 ** i)), { s: 28 }) + rang([0, 5, 10].map((i) => 99 + i * 61), 482, ['0', '5', '10'], { s: 32 }) + T(400, 550, 'days from now', { s: 36 })]);
fig.push(['valeur-politique', T(400, 65, 'policy 1: run until it breaks', { s: 38 }) + [0, 1, 2].map((i) => rond(150 + i * 250, 190, i, 70)).join('') + rang([150, 400, 650], 315, Vrun.map(m1), { s: 48, cs: COUL }) + R(40, 365, 720, 185, PALE, { r: 16 }) + T(400, 420, 'value of “good”', { s: 34 }) + T(400, 475, `10 + 0.9 × (0.8 × ${m1(Vrun[0])} + 0.2 × ${m1(Vrun[1])})`, { s: 34 }) + T(400, 530, `= ${m1(Vrun[0])}`, { s: 40, c: VERT })]);
const qr = q(1, 'run', Vopt), qs = q(1, 'service', Vopt);
fig.push(['valeur-action', T(400, 60, 'machine worn: which action?', { s: 40 }) + rang([350, 520, 690], 140, ['today', 'later', 'total'], { s: 34 }) + R(40, 265, 720, 85, '#dff1ee', { r: 12 }) + col(140, 225, 95, ['run', 'service'], { s: 38 }) + col(350, 225, 95, ['+10', '−10'], { s: 42, cs: [VERT, ROUGE] }) + col(520, 225, 95, [`+${m1(qr - 10)}`, `+${m1(qs + 10)}`], { s: 42, c: BLEU }) + col(690, 225, 95, [m1(qr), m1(qs)], { s: 46 }) + T(400, 440, 'run wins today', { s: 38, c: ROUGE }) + T(400, 505, 'service wins in the long run', { s: 38, c: VERT })]);
fig.push(['bellman', T(400, 60, 'value of “worn” = the best of two', { s: 38 }) + rond(125, 290, 1) + F(200, 270, 300, 190, GRIS) + F(200, 310, 300, 390, GRIS) + R(310, 130, 450, 120, PALE, { r: 14 }) + R(310, 330, 450, 120, '#dff1ee', { r: 14, t: VERT }) + col(535, 178, 48, ['run: 10 + 0.9 × average', `of worn and broken = ${m1(qr)}`], { s: 30 }) + col(535, 378, 48, ['service: −10 + 0.9 × good', `= ${m1(qs)}`], { s: 30 }) + T(400, 540, `max(${m1(qr)}, ${m1(qs)}) = ${m1(qs)}`, { s: 44, c: VERT })]);
fig.push(['gloutonne', T(400, 65, 'keep the largest number in each row', { s: 38 }) + R(470, 255, 270, 75, '#dff1ee', { r: 12 }) + col(120, 195, 110, NOMS, { s: 38, cs: COUL }) + rang([320, 605], 195, [`run ${m1(Vopt[0])}`, ''], { s: 36 }) + rang([320, 605], 305, [`run ${m1(qr)}`, `service ${m1(qs)}`], { s: 36, cs: [ENCRE, VERT] }) + rang([320, 605], 415, [`replace ${m1(Vopt[2])}`, ''], { s: 36 }) + T(400, 530, 'worn → service', { s: 46, c: VERT })]);
// 3
const H = suite(60);
{
  const act = [1, 2, 3, 4].map((k) => (q(1, 'service', H[k - 1]) > q(1, 'run', H[k - 1]) ? 'service' : 'run'));
  fig.push(['a-rebours', T(400, 60, 'worn machine: what to do?', { s: 38 }) + rang([160, 330, 500, 670], 135, ['4 days', '3 days', '2 days', '1 day'], { s: 34 }) + [4, 3, 2, 1].map((k, i) => R(85 + i * 170, 165, 150, 95, act[k - 1] === 'run' ? ORANGE : '#dff1ee', { r: 12 })).join('') + rang([160, 330, 500, 670], 223, [4, 3, 2, 1].map((k) => act[k - 1]), { s: 34 }) + rang([160, 330, 500, 670], 315, [4, 3, 2, 1].map((k) => m1(H[k][1])), { s: 40, c: BLEU }) + F(700, 380, 110, 380, BLEU) + T(400, 440, 'compute from the last day', { s: 38, c: BLEU }) + T(400, 540, 'days left: enough time to repay the service?', { s: 32 })]);
  const X = (k) => 100 + k * 10.6, Y = (v) => 440 - v * 5;
  const ligne = (i, c) => `<path d="${H.map((v, k) => `${k ? 'L' : 'M'}${n(X(k))} ${n(Y(v[i]))}`).join('')}" fill="none" stroke="${c}" stroke-width="7"/>`;
  fig.push(['iteration-valeur', L(100, 440, 745, 440) + L(100, 60, 100, 580) + [0, 1, 2].map((i) => ligne(i, COUL[i])).join('') + col(560, Y(Vopt[0]) + 48, 0, ['good → ' + m1(Vopt[0])], { s: 32, c: COUL[0] }) + T(560, Y(Vopt[1]) + 60, 'worn → ' + m1(Vopt[1]), { s: 32, c: COUL[1] }) + T(560, Y(Vopt[2]) + 60, 'broken → ' + m1(Vopt[2]), { s: 32, c: COUL[2] }) + rang([20, 40, 60].map(X), 482, ['20', '40', '60'], { s: 32 }) + T(440, 545, 'number of sweeps', { s: 34 }) + T(120, 45, 'estimated value', { a: 'start', s: 34 })]);
  const err = (k) => Math.max(...H[k].map((v, i) => Math.abs(v - Vopt[i])));
  fig.push(['convergence', T(400, 60, 'largest error after each sweep', { s: 38 }) + [0, 10, 20, 30, 40, 50].map((k, i) => R(75 + i * 115, 440 - err(k) * 4.4, 85, err(k) * 4.4, BLEU)).join('') + L(55, 440, 755, 440) + rang([0, 1, 2, 3, 4, 5].map((i) => 117 + i * 115), [0, 10, 20, 30, 40, 50].map((k) => 428 - err(k) * 4.4), [0, 10, 20, 30, 40, 50].map((k) => m1(err(k))), { s: 32 }) + rang([0, 1, 2, 3, 4, 5].map((i) => 117 + i * 115), 482, ['0', '10', '20', '30', '40', '50'], { s: 32 }) + T(400, 525, 'number of sweeps', { s: 32 }) + T(400, 578, 'at most × 0.9 each time', { s: 38, c: ROUGE })]);
  console.log('erreurs', [1, 10, 20, 50].map((k) => [k, err(k).toFixed(3), (err(0) * 0.9 ** k).toFixed(3)]));
}
{
  const s1 = q(1, 'service', Vrun);
  fig.push(['iteration-politique', [['1. evaluate', `run when worn: ${m1(Vrun[1])}`, 50, PALE], ['2. improve', `service now: ${m1(s1)}`, 190, '#dff1ee'], ['3. evaluate again', `service when worn: ${m1(Vopt[1])}`, 330, PALE]].map(([t, d, y, c]) => R(90, y, 620, 112, c, { r: 14 }) + T(400, y + 45, t, { s: 34, c: BLEU }) + T(400, y + 93, d, { s: 36 })).join('') + F(400, 163, 400, 189) + F(400, 303, 400, 329) + T(400, 505, 'no better action left: stop', { s: 40, c: VERT })]);
  const X = (g) => 110 + (g - 0.5) * 1500, Y = (v) => 440 - v * 6;
  const cb = (us, c) => courbe((g) => limite(g, us)[1], 0.5, 0.9, X, Y, c);
  fig.push(['choix-de-gamma', L(110, 440, 740, 440) + L(110, 70, 110, 455) + cb('run', ROUGE) + cb('service', VERT) + L(X(bascule), 170, X(bascule), 440, { d: '10 8', c: ENCRE }) + P(X(bascule), Y(limite(bascule, 'run')[1])) + T(X(bascule), 155, `switch at ${f2(bascule)}`, { s: 34 }) + rang([0.5, 0.7, 0.9].map(X), 492, ['0.5', '0.7', '0.9'], { s: 32 }) + T(425, 545, 'γ: weight of the future', { s: 36 }) + T(130, 50, 'value of “worn”', { a: 'start', s: 34 }) + T(200, 340, 'run', { s: 36, c: ROUGE }) + T(640, 130, 'service', { s: 36, c: VERT })]);
}
// 4
fig.push(['ecart-temporel', T(400, 60, 'worn, we ran it, it broke', { s: 38 }) + R(40, 100, 340, 130, PALE, { r: 14 }) + R(420, 100, 340, 130, PALE, { r: 14 }) + T(210, 150, 'expected', { s: 34 }) + T(210, 208, '40', { s: 46, c: BLEU }) + T(590, 150, 'seen', { s: 34 }) + T(590, 208, '10 + 0.9 × 20 = 28', { s: 34, c: ROUGE }) + F(400, 245, 400, 300) + T(400, 350, 'error: 28 − 40 = −12', { s: 44, c: ROUGE }) + T(400, 440, 'move by one tenth of the error', { s: 34 }) + T(400, 520, '40 − 1.2 = 38.8', { s: 50, c: BLEU })]);
{
  const X = (j) => 100 + (j / JOURS) * 620, Y = (v) => 440 - Math.max(v, -4) * 6;
  const l = (i, c) => `<path d="${trace.map((t, k) => `${k ? 'L' : 'M'}${n(X(t[0]))} ${n(Y(t[i]))}`).join('')}" fill="none" stroke="${c}" stroke-width="6"/>`;
  fig.push(['q-learning', L(100, 440, 745, 440) + L(100, 70, 100, 465) + pointille(100, Y(qs), 740, Y(qs), GRIS) + pointille(100, Y(qr), 740, Y(qr), GRIS) + l(1, ROUGE) + l(2, VERT) + T(560, Y(qs) - 25, `service → ${m1(qs)}`, { s: 34, c: VERT }) + T(560, Y(qr) + 55, `run → ${m1(qr)}`, { s: 34, c: ROUGE }) + rang([0, 10000, 20000].map(X), 485, ['0', '10,000', '20,000'], { s: 32 }) + T(420, 545, 'simulated days', { s: 36 }) + T(120, 50, 'learned value, machine worn', { a: 'start', s: 34 })]);
  console.log('Q', Q, 'N', N); console.log(trace.filter((t) => [100, 500, 1000, 2000, 5000, 10000, 20000].includes(t[0])).map((t) => t.map((x) => +x.toFixed(1))));
  console.log('dernier jour (pas de 100) où run >= service', trace.filter((t) => t[1] >= t[2]).at(-1));
}
fig.push(['etat-incomplet', T(400, 60, 'two machines, both noted “worn”', { s: 38 }) + [['worn for 1 day', 20, VERT, 60], ['worn for 8 days', 80, ROUGE, 420]].map(([t, x, c, k]) => R(k, 100, 320, 280, PALE, { r: 16 }) + T(k + 160, 155, t, { s: 32 }) + T(k + 160, 255, `${x}%`, { s: 70, c }) + T(k + 160, 330, 'breaks today', { s: 32 })).join('') + T(400, 455, 'average: 50%, wrong for both', { s: 40, c: ROUGE }) + T(400, 535, 'add “days since worn” to the state', { s: 38, c: VERT })]);
fig.push(['trop-d-etats', T(400, 65, 'how many states for the whole workshop?', { s: 36 }) + rang([220, 560], 145, ['machines', 'states'], { s: 36 }) + col(220, 220, 75, ['1', '2', '10', '20'], { s: 42 }) + col(560, 220, 75, [3, 9, 3 ** 10, 3 ** 20].map((x) => x.toLocaleString('en-US')), { s: 42, cs: [VERT, VERT, BLEU, ROUGE] }) + T(400, 530, '× 3 for each new machine', { s: 42, c: ROUGE })]);
fig.push(['choisir-methode', '<g transform="translate(0 50)">' + T(400, 60, 'few states?', { s: 38 }) + F(300, 80, 210, 130) + F(500, 80, 590, 130) + rang([200, 600], 112, ['yes', 'no'], { s: 32, cs: [VERT, ROUGE] }) + R(40, 140, 340, 90, PALE, { r: 14 }) + T(210, 197, 'chances known?', { s: 36 }) + R(420, 140, 340, 90, PALE, { r: 14 }) + T(590, 197, 'approximate', { s: 36 }) + F(140, 235, 125, 330) + F(290, 235, 340, 330) + rang([90, 360], 290, ['yes', 'no'], { s: 32, cs: [VERT, ROUGE] }) + R(20, 340, 215, 120, '#dff1ee', { r: 14 }) + col(127, 390, 45, ['value', 'iteration'], { s: 34 }) + R(255, 340, 215, 120, '#dff1ee', { r: 14 }) + T(362, 412, 'Q-learning', { s: 34 }) + F(610, 235, 610, 330) + R(490, 340, 290, 120, ORANGE, { r: 14 }) + col(635, 390, 45, ['neural network', 'or simulation'], { s: 34 }) + '</g>']);

ecrire('contenu/superieur/mathematiques/decider-etape-par-etape/schemas', fig);
console.log({ Vopt, Vrun, qr, qs, bascule, s1: q(1, 'service', Vrun), H: H.slice(0, 5) });
