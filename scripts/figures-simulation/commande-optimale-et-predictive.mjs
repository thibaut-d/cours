import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';

// Couleurs : air en bleu, radiateur en violet, limites en gris (tirets) ; bon cas en vert, mauvais cas en rouge.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/commande-optimale-et-predictive.json', import.meta.url), 'utf8'));
const S = {}, TIRET = '14 11', E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n = (v, d = 1) => v.toFixed(d).replace('-', '−');
const mille = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
const gx = (R, xs, y, nom = (v) => v) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris })).join('');
const gy = (R, x, ys, nom = (v) => n(v, 0)) => ys.map((v) => T(x, R.Y(v) + 10, nom(v), { ...E, s: 28, c: gris })).join('');
const ligne = (R, x0, x1, v, c = gris, e = 4, d = TIRET) => Lg(R.X(x0), R.Y(v), R.X(x1), R.Y(v), c, e, d);
const heure = (h) => `${h % 24}:00`;
const barre = (R, x, l, v, c, y0 = 0) => `<rect x="${R.X(x) - l / 2}" y="${R.Y(v)}" width="${l}" height="${R.Y(y0) - R.Y(v)}" fill="${c}"/>`;

{ const R = repere(6, 24, -8, 8, { x: 90, y: 110, l: 640, h: 370 });
  S['01-ce-soir'] = titre('the cold arrives tonight') + R.axes + Ch([R.p(6, 5), R.p(18, 5), R.p(18, -5), R.p(24, -5)], rouge, 8) + Lg(R.X(12), 215, R.X(12), 375, violet, 5, TIRET) + Lg(R.X(12), 435, R.X(12), 480, violet, 5) + T(R.X(12), 420, 'noon: heat now?', { c: violet, s: 38 }) + T(108, 160, 'outside, °C', { ...G, c: rouge }) + gy(R, 78, [5, -5]) + gx(R, [6, 12, 18, 24], 515, (v) => (v === 24 ? '0:00' : heure(v))) + bas('the room is at 19 °C'); }

{ const R = repere(-3.4, 3.4, 0, 10, { x: 70, y: 100, l: 660, h: 390 }), p = (x) => Pt(...R.p(x, x * x), rouge, 13);
  S['02-ecart'] = titre('a big error costs a lot') + Lg(70, 490, 730, 490, gris, 4) + Ch(suite(-3.1, 3.1, 80, (x) => R.p(x, x * x)), bleu, 8) + [1, 2, 3].map(p).join('') + T(R.X(1.25), R.Y(0.75), '1 point', { ...G, c: rouge }) + T(R.X(1.85), R.Y(4), '4 points', { ...E, c: rouge }) + T(R.X(2.8), R.Y(8.9), '9 points', { ...E, c: rouge }) + gx(R, [-2, -1, 0, 1, 2], 525, (v) => n(v, 0)) + bas('error x, in °C'); }

S['03-effort'] = titre('two prices, one scale') + Lg(400, 190, 400, 470, gris, 12) + Lg(290, 474, 510, 474, gris, 12) + Lg(190, 190, 610, 190, encre, 10) + Pt(400, 190, encre, 16) + [190, 610].map((x) => Lg(x, 190, x, 270, gris, 5)).join('') + boite(70, 270, 240, 110, 'error: x²', bleu, ciel, 38) + boite(490, 270, 240, 110, 'effort: R u²', violet, lilas, 38) + bas('1 kW for 1 h weighs like 2.5 °C for 1 h', 34, 555);

{ const R = repere(0, 8, -1.08, 0.12, { x: 100, y: 95, l: 630, h: 400 }), c = (f, k, d = '') => Ch(suite(0, 8, 8, (h) => R.p(h, -(f ** h))), k, 7, d) + suite(1, 8, 7, (h) => Pt(...R.p(h, -(f ** h)), k, 8)).join('');
  S['04-trois'] = titre('not too little, not too fast') + ligne(R, 0, 8, 0, gris, 4, '') + c(0.9, rouge) + c(0.3625, vert) + Ch([R.p(0, -1), R.p(1, 0)], violet, 7) + Pt(...R.p(0, -1), encre, 12)
    + T(R.X(3.2), R.Y(-0.88), 'do nothing: 5.26 points', { ...G, c: rouge, s: 32 }) + T(R.X(2.1), R.Y(-0.3), '215 W per °C: 1.48 points', { ...G, c: vert, s: 32 }) + T(R.X(1), R.Y(0.05), 'all at once: 1.81 points', { ...G, c: violet, s: 32 }) + gy(R, 88, [0, -0.5, -1], (v) => (v ? n(v) : '0')) + T(730, 535, '8 h', { ...E, s: 28, c: gris }) + bas('error x, in °C'); }

S['05-poids'] = titre('change the price, change the answer') + D.poids.map((q, i) => { const y = 115 + i * 150, c = [rouge, vert, bleu][i]; return Bx(40, y, 720, 125, [peche, menthe, ciel][i], c) + T(65, y + 75, `R = ${q.R}`, { ...G, c, s: 36 }) + T(395, y + 75, `${q.K_W} W/°C`, { s: 36 }) + T(740, y + 75, `${Math.round(q.reste * 100)}% after 1 h`, { ...E, s: 34 }); }).join('');

{ const f = (u) => 6.25 * u * u + (2.5 * u - 0.9) ** 2, R = repere(-0.2, 0.6, 0, 2.6, { x: 90, y: 100, l: 640, h: 390 });
  S['06-derniere'] = titre('one decision, one bowl') + R.axes + Ch(suite(-0.2, 0.56, 80, (u) => R.p(u, f(u))), bleu, 8) + Lg(...R.p(0.18, 0.405), ...R.p(0.18, 0), vert, 5, TIRET) + Pt(...R.p(0.18, 0.405), vert, 15) + Pt(...R.p(0, 0.81), rouge, 12) + T(R.X(0.2), R.Y(0.13), 'best: 0.18 kW', { ...G, c: vert }) + T(R.X(0.18), R.Y(1.25), 'do nothing: 0.81', { c: rouge }) + gx(R, [0, 0.2, 0.4], 525, (v) => (v ? n(v) : '0')) + gy(R, 78, [1, 2]) + T(105, 128, 'points', { ...G, s: 28, c: gris }) + bas('u in kW, for x = −1 °C'); }

{ const R = repere(0, 4, 0, 260, { x: 70, y: 110, l: 660, h: 350 });
  S['07-remonter'] = titre('start at the end, go back') + Lg(70, 460, 730, 460, gris, 4) + D.bellman.slice(0, 4).map((q, i) => barre(R, 3.5 - i, 110, q.K * 1000, violet) + T(R.X(3.5 - i), R.Y(q.K * 1000) - 14, `${Math.round(q.K * 1000)} W/°C`, { c: violet, s: 30 }) + T(R.X(3.5 - i), 502, `${i + 1} h left`, { s: 32, c: gris })).join('') + Fl(690, 108, 130, 108, vert) + bas('far from the end, K stops moving', 34, 570); }

{ const R = repere(0, 10, 0, 0.66, { x: 100, y: 95, l: 630, h: 400 });
  S['08-conditions'] = titre('free, so ignored') + R.axes + Ch(suite(0, 10, 10, (h) => R.p(h, 0.1 * 1.2 ** h)), rouge, 8) + Ch(suite(0, 10, 10, (h) => R.p(h, 0.1 * D.cout_final.reste ** h)), vert, 8) + T(R.X(7.4), R.Y(0.45), 'error without a price', { ...E, c: rouge }) + T(R.X(9.9), R.Y(0.045), 'error with a price', { ...E, c: vert }) + gy(R, 88, [0, 0.2, 0.4, 0.6], (v) => (v ? n(v) : '0')) + T(730, 530, '10 h', { ...E, s: 28, c: gris }) + bas('both controls are optimal for their cost'); }

{ const [a, b] = D.lqr_B[1].K_W, l = (y, t, c, f, x) => boite(x, y, 270, 90, t, c, f, 34);
  S['09-deux-etats'] = titre('choose prices, not poles') + T(175, 135, 'prices', { c: gris, s: 36 }) + T(625, 135, 'gains', { c: gris, s: 36 }) + l(165, 'air: 1', bleu, ciel, 40) + l(280, 'wall: 0', rouge, peche, 40) + l(395, 'effort: 6.25', violet, lilas, 40) + Fl(325, 325, 475, 325, encre, 8) + T(400, 295, 'Riccati', { s: 36 }) + l(215, `air: ${a} W/°C`, bleu, ciel, 490) + l(335, `wall: ${b} W/°C`, rouge, peche, 490) + bas('the wall is free, but watched', 36, 560); }

{ const b = (y, t, v, c, f) => Bx(50, y, 700, 115, f, c) + T(80, y + 70, t, { ...G, c, s: 36 }) + T(725, y + 70, v, { ...E, s: 32 });
  S['10-oublis'] = titre('three things LQR does not see') + b(105, 'a lasting cold', `${D.poids[1]['ecart_-5']} °C missing`, bleu, ciel) + b(250, 'the power limit', `reached at ${D.poids[1].bute} °C error`, rouge, peche) + b(395, 'the forecast', 'never read', violet, lilas) + bas('gain 215 W/°C, 10 °C colder outside'); }

{ const t = [19]; for (let k = 0; k < 3; k++) t.push(0.9 * t[k] - 0.5 + 1.5); const R = repere(-0.2, 3.4, 15.5, 19.8, { x: 90, y: 95, l: 640, h: 390 });
  S['11-prevoir'] = titre('one rule, repeated') + R.axes + Ch(t.map((v, k) => R.p(k, v)), bleu, 6, TIRET) + t.map((v, k) => Pt(...R.p(k, v), k ? bleu : encre, 15) + T(R.X(k) + 18, R.Y(v) - 20, `${n(v, k ? 1 : 0)}${k ? '' : ' °C now'}`, { ...G, c: k ? bleu : encre, s: 36 })).join('') + gx(R, [0, 1, 2, 3], 522, (v) => (v ? `${v} h` : 'now')) + bas('outside −5 °C, radiator at 0.6 kW'); }

{ const R = repere(0, 10, 0, 2.8, { x: 70, y: 100, l: 660, h: 370 }), v = suite(1, 10, 9, (h) => 2.5 * 0.9 ** (h - 1));
  S['12-horizon'] = titre('one hour of heating, long after') + Lg(70, 470, 730, 470, gris, 4) + v.map((q, i) => barre(R, i + 0.5, 48, q, violet)).join('') + [0, 1, 2, 9].map((i) => T(R.X(i + 0.5), R.Y(v[i]) - 12, [2.5, 2.25, 2.03][i] ?? n(v[i], 2), { c: violet, s: 32 })).join('') + gx(R, [0.5, 1.5, 2.5, 9.5], 505, (q) => `${q + 0.5} h`) + bas('°C added by 1 kW, hour after hour'); }

{ const b = (y, t, v, c, f) => Bx(50, y, 700, 115, f, c) + T(80, y + 70, t, { ...G, c, s: 36 }) + T(725, y + 70, v, { ...E, s: 34 });
  S['13-facture'] = titre('one goal, two limits') + b(105, 'goal', 'the lowest bill', vert, menthe) + b(250, 'limit 1', 'air: 19 to 21 °C', bleu, ciel) + b(395, 'limit 2', 'radiator: 0 to 1.2 kW', violet, lilas) + bas('one unknown per hour', 36); }

{ const X = (h) => 60 + ((h - 6) / 24) * 680;
  S['14-essai'] = titre('when to heat more?') + `<rect x="${X(18)}" y="150" width="${X(24) - X(18)}" height="280" fill="${ciel}"/>` + T(X(21), 270, 'cold', { c: bleu, s: 38 }) + T(X(21), 330, 'evening', { s: 32 }) + T(X(21), 368, 'price', { s: 32 }) + Lg(60, 430, 740, 430, encre, 6) + T(X(12), 330, '?', { c: violet, s: 130 }) + [6, 12, 18, 24].map((h) => T(X(h), 475, h === 24 ? '0:00' : heure(h), { s: 30, c: gris })).join('') + bas('your turn to predict', 38, 560, { c: violet }); }

{ const R = repere(0, 12, 0, 108, { x: 100, y: 95, l: 630, h: 350 });
  S['15-fuite'] = titre('early heat leaks away') + R.axes + Ch(suite(0, 12, 60, (h) => R.p(h, 100 * 0.9 ** h)), rouge, 8) + [1, 6].map((h) => Pt(...R.p(h, 100 * 0.9 ** h), rouge, 14)).join('') + T(R.X(1.35), R.Y(92), '90% left after 1 h', { ...G, c: rouge }) + T(R.X(6.3), R.Y(57), '53% left after 6 h', { ...G, c: rouge }) + gy(R, 90, [0, 50, 100], (v) => `${v}%`) + gx(R, [6, 12], 482, (v) => `${v} h`) + T(400, 530, 'waiting: 158.4 cents a day', { c: vert }) + bas('heating from noon: 163.0 cents', 34, 578, { c: rouge }); }

{ const R = repere(0, 9, 0, 22, { x: 90, y: 95, l: 640, h: 390 }), c = (p, k) => Ch(suite(0, 9, 60, (h) => R.p(h, p * 0.9 ** h)), k, 8);
  S['16-prix'] = titre('what is a lead of h hours worth?') + R.axes + ligne(R, 0, 9, 10, encre, 5) + c(20, vert) + c(11, rouge) + T(R.X(2.2), R.Y(17.2), 'evening at 20 cents', { ...G, c: vert }) + T(R.X(1.2), R.Y(3.2), 'evening at 11 cents', { ...G, c: rouge }) + T(R.X(1.7), R.Y(10.6), 'now: 10 cents', { ...G, s: 30 }) + gy(R, 78, [0, 10, 20]) + gx(R, [3, 6], 520, (v) => `${v} h`) + bas('above the dashes, heating ahead pays'); }

const tient = (t, d) => Math.min(1.2, Math.max(0, (19 - 0.9 * t - 0.1 * d) / 2.5));
// Puissances du plan : tenir 19 °C, sauf l’avance de 16 h et 17 h (nombres de code/03-plan.py).
const journee = (froid, avance = {}) => { const a = [19], u = []; for (let i = 0; i < 24; i++) { const d = i >= 12 && i < 18 ? froid : 5, v = avance[i + 6] ?? tient(a[i], d); u.push(v); a.push(0.9 * a[i] + 0.1 * d + 2.5 * v); } return { a, u }; };
const grand = journee(-13, { 16: ((D.besoin[6] - 3.5) / 0.9 - 17.1 - 0.5) / 2.5, 17: 1.2, 18: 1.2, 19: 1.2, 20: 1.2, 21: 1.2, 22: 1.2, 23: 1.2 }), cher = journee(-5, { 16: ((21 - 3.5) / 0.9 - 17.1 - 0.5) / 2.5, 17: 1.2 }), froide = journee(-13), simple = journee(-5);
const trace = (R, q, h0, h1, c, e = 8, d = '') => Ch(q.a.map((v, i) => [i + 6, v]).filter(([h]) => h >= h0 && h <= h1).map(([h, v]) => R.p(h, v)), c, e, d);

{ const R = repere(15, 24, 17.8, 21.3, { x: 100, y: 95, l: 630, h: 390 });
  S['17-puissance'] = titre('go back from midnight') + R.axes + ligne(R, 15, 24, 19) + trace(R, froide, 15, 24, rouge) + trace(R, grand, 15, 24, vert) + Pt(...R.p(18, D.besoin[6]), vert, 14) + Pt(...R.p(24, 19), vert, 12) + T(R.X(18.2), R.Y(20.9), '20.76 °C at 18:00', { ...G, c: vert }) + T(R.X(20.4), R.Y(18.12), 'no head start: 18.06', { ...E, c: rouge, s: 32 }) + gy(R, 88, [19, 21]) + gx(R, [15, 18, 21], 522, heure) + T(730, 522, '0:00', { ...E, s: 28, c: gris }) + bas('outside −13 °C, radiator flat out'); }

{ const l = [['10 cents, −5 °C', simple, bleu], ['20 cents, −5 °C', cher, vert], ['10 cents, −13 °C', grand, rouge]];
  S['18-plan'] = titre('three evenings, three plans') + l.map(([t, q, c], k) => { const y = 95 + k * 150, R = repere(13, 21, 0, 1.3, { x: 310, y, l: 420, h: 110 }); return T(40, y + 55, t.split(', ')[0], { ...G, c }) + T(40, y + 95, t.split(', ')[1], { ...G, c }) + Lg(310, y + 110, 730, y + 110, gris, 4) + suite(13, 20, 7, (h) => barre(R, h + 0.5, 44, q.u[h - 6], c)).join('') + Lg(R.X(18), y - 5, R.X(18), y + 110, gris, 4, '8 8'); }).join('') + T(310, 545, '13:00', { s: 28, c: gris }) + T(310 + 262, 545, '18:00', { s: 28, c: gris }) + bas('power hour by hour, 1.2 kW at most', 32, 588); }

{ const R = repere(0, 8, 18.8, 22, { x: 90, y: 100, l: 640, h: 370 });
  S['19-impossible'] = titre('too cold, for too long') + Lg(90, 470, 730, 470, gris, 4) + Ch(D.besoin.slice(1).map((v, i) => R.p(i + 0.5, v)), gris, 5) + D.besoin.slice(1).map((v, i) => Pt(...R.p(i + 0.5, v), v > 21 ? rouge : vert, 16)).join('') + ligne(R, 0, 8, 21, encre, 5) + T(100, R.Y(21) - 14, 'no more than 21 °C', { ...G, s: 32 }) + T(R.X(5.5) + 8, R.Y(20.76) + 52, '20.76', { ...G, c: vert }) + T(R.X(7.5), R.Y(21.65) - 26, '21.65', { ...E, c: rouge }) + gx(R, [0.5, 2.5, 5.5, 7.5], 506, (v) => `${v + 0.5} h`) + T(400, 545, 'how long the −13 °C cold lasts', { s: 30, c: gris }) + bas('dots: air needed at 18:00, in °C', 32, 588); }

S['20-glissant'] = titre('plan far, act once') + [0, 1, 2].map((k) => { const y = 120 + k * 120; return T(40, y + 55, `${15 + k}:00`, { ...G, s: 34, c: gris }) + suite(0, 5, 5, (i) => Bx(160 + (k + i) * 74, y, 66, 80, i ? '#fff' : violet, violet, 8)).join('') + T(193 + k * 74, y + 51, 'do', { c: '#fff', s: 32 }) + (k ? '' : T(610, y + 51, 'plan only', { ...G, c: violet, s: 34 })); }).join('') + bas('measure, plan, one step, repeat', 36, 555);

{ const R = repere(0.5, 12.5, 17.8, 19.3, { x: 100, y: 95, l: 630, h: 390 }), v = suite(1, 12, 11, (N) => D.horizons[Math.min(N, 10) - 1].min);
  S['21-horizon'] = titre('a short horizon sees too late') + R.axes + ligne(R, 0.5, 12.5, 19) + Ch(v.map((q, i) => R.p(i + 1, q)), gris, 4) + v.map((q, i) => Pt(...R.p(i + 1, q), q < 19 ? rouge : vert, 13)).join('') + T(R.X(1.4), R.Y(18.0), '1 h: 18.06 °C', { ...G, c: rouge }) + T(R.X(6.4), R.Y(18.72), '6 h: 18.80 °C', { ...G, c: rouge }) + T(R.X(9.6), R.Y(19.1), '8 h or more: 19 °C', { c: vert, s: 32 }) + gy(R, 88, [18, 19]) + gx(R, [1, 8, 12], 520, (q) => `${q} h`) + bas('coldest air of the night'); }

{ const R = repere(0, 12, 0, 0.3, { x: 110, y: 95, l: 620, h: 400 }), c = (f, k) => Ch(suite(0, 12, 12, (h) => R.p(h, 0.1 * f ** h)), k, 8), h = D.horizon_instable;
  S['22-stabilite'] = titre('short plans can end badly') + R.axes + c(h[1].reste, rouge) + c(h[2].reste, violet) + c(D.cout_final.reste, vert) + T(R.X(7.9), R.Y(0.225), 'horizon: 2 steps', { ...E, c: rouge }) + T(R.X(11.9), R.Y(0.1), '3 steps', { ...E, c: violet }) + T(R.X(5), R.Y(0.036), 'with a terminal cost', { ...G, c: vert }) + gy(R, 98, [0, 0.1, 0.2, 0.3], (v) => (v ? n(v) : '0')) + T(730, 530, '12 h', { ...E, s: 28, c: gris }) + bas('the error over time'); }

{ const l = [['fixed PI', 0, 0, 0], ['rule', 1, 0, 0], ['predictive', 1, 0, 1], ['rule + forecast', 1, 1, 0], ['pred. + forecast', 1, 1, 1]], X = [430, 565, 700];
  S['23-protocole'] = titre('who knows what?') + ['tariff', 'forecast', 'plan'].map((t, i) => T(X[i], 130, t, { s: 32, c: gris })).join('') + l.map(([t, ...q], k) => { const y = 190 + k * 74; return (k ? Lg(40, y - 40, 760, y - 40, clair, 3) : '') + T(45, y + 8, t, { ...G, s: 34 }) + q.map((v, i) => (v ? coche(X[i], y - 2) : croix(X[i], y - 2, 13))).join(''); }).join('') + bas('same room, same limits, 24 settings each', 33); }

const barres = (l, min, max, k, pas) => l.map(([t, v, c], i) => { const y = 105 + i * pas, L = ((v - min) / (max - min)) * 340; return T(395, y + k * 0.68, `${t}: ${mille(v)}`, { ...E, s: 32, c }) + `<rect x="412" y="${y}" width="${L.toFixed(1)}" height="${k}" fill="${c}"/>`; }).join('') + Lg(412, 95, 412, 105 + l.length * pas, gris, 4);
{ const d = D.duel, o = (k) => d[k].ordinaire.note, g = (k) => d[k].grand.note, w = D.duel_faux;
  S['24-ordinaire'] = titre('ordinary days: the tariff matters') + barres([['fixed PI', o('pi'), gris], ['rule', o('regle'), bleu], ['predictive', o('mpc'), vert], ['rule + forecast', o('regle_prevision'), bleu], ['pred. + forecast', o('mpc_prevision'), vert]], 800, 910, 56, 78) + T(400, 530, 'cents for 3 days, axis from 800', { s: 30, c: gris }) + bas('shorter is better; room A', 34, 578);
  S['25-grand-froid'] = titre('severe cold: the forecast matters') + barres([['fixed PI', g('pi'), gris], ['rule', g('regle'), bleu], ['predictive', g('mpc'), vert], ['rule + forecast', g('regle_prevision'), bleu], ['pred. + forecast', g('mpc_prevision'), vert], ['rule, 3 h off', w.regle_prevision['+3 h'].note, bleu], ['pred., 3 h off', w.mpc_prevision['+3 h'].note, rouge]], 650, 880, 42, 59) + T(400, 545, 'cents for 3 days, axis from 650', { s: 28, c: gris }) + bas('shorter is better; room A', 32, 584);
  const B = D.piece_B;
  S['26-modele-faux'] = titre('in room B, the model decides') + barres([['fixed PI', B.pi.note, gris], ['rule', B.regle.note, bleu], ['pred., model of A', B.mpc_modele_A.note, rouge], ['pred., right model', B.mpc_modele_B.note, vert]], 0, 3400, 66, 98) + T(400, 530, 'cents for 3 ordinary days', { s: 30, c: gris }) + bas('shorter is better', 34, 578); }

{ const b = (y, t, v, c, f) => Bx(40, y, 720, 115, f, c) + T(65, y + 70, t, { ...G, c, s: 33 }) + T(740, y + 70, v, { ...E, s: 33 });
  S['27-choisir'] = titre('the simplest one that is enough') + b(105, 'nothing to foresee', 'PI', bleu, ciel) + b(250, 'a regular tariff', 'PI + rule', vert, menthe) + b(395, 'limits, prices, storage', 'predictive', violet, lilas) + bas('always keep a backup PI', 36); }

{ const R = repere(12, 24, 18.6, 21.4, { x: 90, y: 95, l: 640, h: 380 });
  // Sans le pas d’une heure : à fond l’air va vers 35 °C, puis vers 17 °C par −13 °C ; radiateur éteint, vers −5 °C.
  const C = D.continu, vers = (a, b, h) => b + (a - b) * Math.exp(-h / 10), c = (min, fin) => (h) => { const d = 18 - min / 60, haut = vers(19, 35, min / 60); return h < d ? 19 : h < 18 ? vers(19, 35, h - d) : Math.max(19, vers(haut, fin, h - 18)); }, courbe = (g, k) => Ch(suite(12, 24, 720, (h) => R.p(h, g(h))), k, 8);
  S['28-reponse'] = titre('heat ahead? It depends') + R.axes + Lg(R.X(18), 95, R.X(18), R.Y(19), clair, 5) + courbe(c(C.minutes_froid, 17), rouge) + courbe(c(C.minutes_21, -5), vert) + trace(R, simple, 12, 24, bleu, 8, TIRET) + T(R.X(17.7), R.Y(21.1), 'evening price × 2', { ...E, c: vert, s: 32 }) + T(R.X(20.3), R.Y(20.45), '−13 °C', { ...G, c: rouge, s: 36 }) + T(R.X(12.2), R.Y(18.72), 'same price, −5 °C: wait', { ...G, c: bleu, s: 32 }) + gy(R, 78, [19, 21]) + gx(R, [12, 15, 18], 512, heure) + bas('at noon: wait, in all three cases'); }

export default S;
