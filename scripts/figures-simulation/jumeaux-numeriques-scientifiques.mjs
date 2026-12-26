import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';
import { ecart7, relance } from '../../src/lib/simulateurs/lecons/jumeaux-numeriques-scientifiques.ts';

// Couleurs : la maison en vert, le jumeau en violet, les relevés et le capteur en bleu, l’erreur et l’alarme en rouge.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/jumeaux-numeriques-scientifiques.json', import.meta.url), 'utf8'));
const S = {}, TIRET = '14 11', E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n = (v, d = 1) => v.toFixed(d).replace('-', '−');
const gx = (R, xs, y, nom = (v) => v) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris })).join('');
const gy = (R, x, ys, nom = (v) => n(v, 0)) => ys.map((v) => T(x, R.Y(v) + 10, nom(v), { ...E, s: 28, c: gris })).join('');
const ligne = (R, x0, x1, v, c = gris, e = 4, d = TIRET) => Lg(R.X(x0), R.Y(v), R.X(x1), R.Y(v), c, e, d);
const rangee = (y, t, v, c, f, h = 115, s = 34) => Bx(40, y, 720, h, f, c) + T(65, y + h / 2 + 12, t, { ...G, c, s }) + T(738, y + h / 2 + 12, v, { ...E, s });
const maison = (x, y, k = 1, c = vert, f = menthe) => `<path d="M${x - 95 * k} ${y}L${x} ${y - 85 * k}L${x + 95 * k} ${y}V${y + 110 * k}H${x - 95 * k}Z" fill="${f}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
// Une nuit : chauffage coupé à 22 h, relancé r heures avant 7 h.
const nuit = (Gv, r) => suite(0, 9, 90, (h) => [h, h <= 9 - r ? 5 + 15 * Math.exp((-h * Gv) / 400) : (() => { const a = 5 + 15 * Math.exp((-(9 - r) * Gv) / 400), e = 5 + 1200 / Gv; return e + (a - e) * Math.exp((-(h - 9 + r) * Gv) / 400); })()]);

{ const R = repere(0, 9, 10, 21, { x: 90, y: 100, l: 640, h: 380 }), r = relance(40);
  S['01-maison'] = titre('when to restart the heating?') + R.axes + ligne(R, 0, 9, 20) + Ch(nuit(40, r).map((p) => R.p(...p)), vert, 9) + Lg(R.X(9 - r), R.Y(11), R.X(9 - r), R.Y(17), violet, 5, TIRET) + T(R.X(5.2), R.Y(18), 'restart 3.52 h before', { c: violet }) + T(R.X(1.7), R.Y(12.5), 'heating off', { c: gris }) + T(R.X(7.4), R.Y(11.4), '1,200 W', { c: rouge }) + gy(R, 78, [12, 20]) + gx(R, [0, 9 - r, 9], 520, (h) => (h === 0 ? '22:00' : h === 9 ? '7:00' : '3:29')) + bas('air in °C, for losses of 40 W/K'); }

const duo = (t, a, b, m) => titre(t) + maison(165, 255) + T(165, 320, 'house', { c: vert }) + Bx(530, 180, 210, 185, lilas, violet) + T(635, 285, m, { c: violet, s: 40 }) + a + b;
const manuel = (y, sens) => (sens > 0 ? Lg(290, y, 480, y, gris, 6, TIRET) + Ch([[472, y - 14], [498, y], [472, y + 14]], gris, 6) : Lg(498, y, 308, y, gris, 6, TIRET) + Ch([[316, y - 14], [290, y], [316, y + 14]], gris, 6));
S['02-modele'] = duo('nothing flows by itself', manuel(225, 1) + T(394, 200, 'by hand', { c: gris, s: 32 }), manuel(330, -1) + T(394, 380, 'by hand', { c: gris, s: 32 }), 'model') + T(165, 445, 'loses 44 W/K', { c: vert, s: 34 }) + T(635, 445, 'still says 40', { c: violet, s: 34 }) + bas('the house changes, the model does not', 34, 545);
S['03-ombre'] = duo('readings arrive, nothing goes back', Fl(290, 225, 498, 225, bleu, 9) + T(394, 200, 'readings', { c: bleu, s: 32 }), manuel(330, -1) + T(394, 380, 'by hand', { c: gris, s: 32 }), 'shadow') + T(165, 445, 'loses 44 W/K', { c: vert, s: 34 }) + T(635, 445, 'learns 44', { c: violet, s: 34 }) + bas('it knows, but it does not act', 34, 545);
S['04-jumeau'] = duo('the loop is closed', Fl(290, 225, 498, 225, bleu, 9) + T(394, 200, 'readings', { c: bleu, s: 32 }), Fl(498, 330, 290, 330, violet, 9) + T(394, 380, 'restart time', { c: violet, s: 32 }), 'twin') + T(165, 445, 'loses 44 W/K', { c: vert, s: 34 }) + T(635, 445, 'learns 44', { c: violet, s: 34 }) + bas('it changes what the house does', 34, 545);

{ const R = repere(36, 50, -1.8, 0.9, { x: 110, y: 100, l: 620, h: 380 });
  S['05-usage'] = titre('how wrong may the twin be?') + `<rect x="110" y="${R.Y(0.5)}" width="620" height="${R.Y(-0.5) - R.Y(0.5)}" fill="${menthe}"/>` + R.axes + ligne(R, 36, 50, 0, gris, 4, '') + Ch(suite(36, 50, 80, (g) => R.p(g, ecart7(40, g))), rouge, 8) + Pt(...R.p(D.usage.G_limite_fige, -0.5), rouge, 14) + T(R.X(43.5), R.Y(-0.42), '43 W/K: −0.5 °C', { ...G, c: rouge, s: 32 }) + T(R.X(47.6), R.Y(0.18), 'allowed', { c: vert }) + gy(R, 98, [-1.5, -0.5, 0.5], (v) => n(v)) + gx(R, [40, 44, 48], 520) + bas('error at 7:00 (°C), house losses (W/K)', 33); }

{ const R = repere(0, 1, 19.4, 20.4, { x: 110, y: 100, l: 560, h: 370 }), v = D.un_pas.vrai_44;
  S['06-ecart'] = titre('one hour, two forecasts') + R.axes + Lg(...R.p(0, 20), ...R.p(1, 20), violet, 8, TIRET) + Ch(suite(0, 1, 30, (h) => R.p(h, 5 + 600 / 44 + (15 - 600 / 44) * Math.exp((-44 * h) / 400))), vert, 8) + Lg(R.X(1), R.Y(v - 0.2), R.X(1), R.Y(v + 0.2), bleu, 6) + Lg(R.X(1) - 16, R.Y(v - 0.2), R.X(1) + 16, R.Y(v - 0.2), bleu, 6) + Lg(R.X(1) - 16, R.Y(v + 0.2), R.X(1) + 16, R.Y(v + 0.2), bleu, 6) + Pt(...R.p(1, v), vert, 14) + T(R.X(0.42), R.Y(20.07), 'twin, 40 W/K: 20.00', { c: violet, s: 34 }) + T(R.X(0.4), R.Y(19.78), 'house, 44 W/K: 19.86', { c: vert, s: 34 }) + T(R.X(0.93), R.Y(19.55), 'reading ± 0.2', { ...E, c: bleu, s: 34 }) + gy(R, 98, [19.5, 20], (q) => n(q)) + gx(R, [0, 1], 512, (h) => `${h} h`) + bas('air in °C, heating at 600 W'); }

S['07-etat'] = titre('the state grows by one number') + boite(60, 120, 300, 110, 'air: 20.0 °C', bleu, ciel, 38) + boite(440, 120, 300, 110, 'losses: 40 W/K', violet, lilas, 36) + Fl(210, 235, 210, 375, bleu, 8) + Fl(590, 235, 590, 375, violet, 8) + Fl(500, 240, 290, 375, rouge, 8) + T(110, 318, '× 0.905', { c: bleu, s: 34 }) + T(670, 318, '× 1', { c: violet, s: 34 }) + T(414, 283, '× (−0.036)', { ...E, c: rouge, s: 34 }) + boite(60, 385, 300, 100, 'air, 1 h later', bleu, ciel, 36) + boite(440, 385, 300, 100, 'losses', violet, lilas, 36) + bas('the red arrow lets the air speak for the losses', 32, 555);

{ const R = repere(-0.3, 4.3, 34, 47.5, { x: 100, y: 100, l: 630, h: 370 }), t = fs.readFileSync(new URL('../../contenu/superieur/simulation/jumeaux-numeriques-scientifiques/code/01-corriger.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => l.match(/(\d+) h : G = ([\d.]+) ± ([\d.]+)/).slice(1).map(Number));
  S['08-corriger'] = titre('30 days of readings') + R.axes + ligne(R, -0.3, 4.3, 44, vert, 6) + t.map(([h, g, u], i) => Lg(R.X(i), R.Y(g - u), R.X(i), R.Y(g + u), violet, 7) + Pt(...R.p(i, g), violet, 14)).join('') + T(R.X(2.6), R.Y(45.6), 'the house: 44', { c: vert }) + T(R.X(0.25), R.Y(39.6), '40.6 ± 5.5', { ...G, c: violet }) + T(R.X(4.2), R.Y(42.0), '44.1 ± 0.3', { ...E, c: violet }) + gy(R, 88, [40]) + gx(R, [0, 1, 2, 4], 512, (i) => ['1 h', '1 day', '3 d', '', '30 d'][i]) + bas('losses in W/K, with a 95% margin'); }

{ const b = (x, y, t, c, f) => boite(x, y, 230, 90, t, c, f, 34);
  S['09-boucle'] = titre('one turn, every hour') + b(285, 95, 'measure', bleu, ciel) + b(535, 205, 'predict', violet, lilas) + b(535, 370, 'correct', violet, lilas) + b(285, 465, 'check', rouge, peche) + b(35, 370, 'decide', violet, lilas) + b(35, 205, 'act', vert, menthe) + Fl(520, 145, 610, 198, encre) + Fl(650, 298, 650, 362, encre) + Fl(610, 465, 522, 508, encre) + Fl(280, 508, 190, 467, encre) + Fl(150, 365, 150, 302, encre) + Fl(190, 200, 280, 147, encre) + T(400, 300, 'one bad check:', { s: 32, c: rouge }) + T(400, 345, 'no action', { s: 32, c: rouge }); }

{ const l = [['house at 20, outside at 5', '−0.036', vert, menthe], ['house at 5, outside at 5', '0', rouge, peche]];
  S['10-aveugle'] = titre('what does 1 W/K more change?') + l.map(([t, v, c, f], i) => Bx(40, 100 + i * 195, 720, 170, f, c) + T(65, 165 + i * 195, t, { ...G, c, s: 34 }) + T(65, 230 + i * 195, 'air after one hour:', { ...G, s: 34 }) + T(735, 235 + i * 195, `${v} °C`, { ...E, c, s: 46 })).join('') + bas('no difference inside, nothing to learn', 34, 555); }

{ const X = (d) => 60 + (d / 577) * 680, m = (a, b, t, c, f) => `<rect x="${X(a)}" y="190" width="${X(b) - X(a)}" height="190" fill="${f}"/>` + T((X(a) + X(b)) / 2, 295, t, { c, s: 34 });
  S['11-essai'] = titre('on which day does it go wrong?') + m(0, 212, 'heating', rouge, peche) + m(212, 365, 'open', bleu, ciel) + m(365, 577, 'heating', rouge, peche) + Lg(60, 380, 740, 380, encre, 6) + [[0, 'day 0'], [212, '212'], [365, '365'], [577, '577']].map(([d, t]) => T(X(d) + (d ? (d > 500 ? -10 : 0) : 20), 425, t, { s: 30, c: gris })).join('') + T(400, 155, 'the insulation ages all the time', { s: 32, c: vert }) + bas('your turn to predict', 38, 540, { c: violet }); }

{ const l = [['none', 135, 289], ['one a month', 365, 30], ['one a week', 365, 7], ['one a day', 365, 1]];
  S['12-ete'] = titre('more readings: a shorter repair') + l.map(([t, d, f], i) => rangee(95 + i * 106, t, `day ${d}, ${f} morning${f > 1 ? 's' : ''}`, i ? violet : rouge, i ? lilas : peche, 90, 34)).join('') + bas('first wrong day, then how many', 34, 565); }

{ const b = (y, t, v, c, f) => rangee(y, t, v, c, f, 100, 34);
  S['13-budget'] = titre('before the next reading') + b(110, 'read the sensor', '1 s', bleu, ciel) + b(250, 'predict and correct', '0.00004 s', violet, lilas) + b(390, 'time available', '3,600 s', vert, menthe) + bas('one hour between two readings', 34, 560); }
{ const l = [['1 mm grid', 4500, rouge], ['5 mm grid', 60, vert], ['7 modes', 0.9, violet]], X = (v) => 250 + (Math.log10(v / 0.1) / 5) * 480;
  S['14-grand'] = titre('300 nights for one update') + l.map(([t, v, c], i) => T(230, 170 + i * 110, t, { ...E, c, s: 34 }) + `<rect x="250" y="${130 + i * 110}" width="${X(v) - 250}" height="60" fill="${c}"/>` + (i ? T(X(v) + 15, 172 + i * 110, i === 1 ? '1 min' : '1 s', { ...G, c, s: 34 }) : T(X(v) - 60, 172, '75 min', { ...E, c: '#fff', s: 34 }))).join('') + Lg(X(3600), 105, X(3600), 440, encre, 5, TIRET) + T(X(3600) - 12, 478, 'limit: 1 hour', { ...E, s: 34 }) + bas('seconds, on a scale by powers of ten', 32, 560); }
S['15-suffit'] = titre('the smallest model that answers') + rangee(100, 'one room, 7:00 target', '1 temperature', vert, menthe) + rangee(245, 'wall surface, 1 night', '5 mm grid', bleu, ciel) + rangee(390, 'wall, 1,000s of nights', '7 modes', violet, lilas) + bas('a reduced model is a tool, not a badge', 34, 565);

S['16-causes'] = titre('20 °C on the screen, 660 W: why?') + rangee(100, 'the house loses more', '44 W/K', vert, menthe) + rangee(240, 'the sensor drifts', 'reads 1.5 °C too low', bleu, ciel) + rangee(380, 'the model forgets heat', '60 W missing', rouge, peche) + bas('same readings, same power', 36, 560);
S['17-separer'] = titre('outside: −5 °C instead of 5') + rangee(100, 'the house loses more', '1,100 W', vert, menthe) + rangee(240, 'the sensor drifts', '1,060 W', bleu, ciel) + rangee(380, 'the model forgets heat', '1,060 W', rouge, peche) + bas('the last two: compare thermometers', 34, 560);

{ const x = [0.2, -0.4, -1.1, -1.6, -0.9, -2.0, -2.4, -3.4], s = []; let c = 0; for (const v of x) { c = Math.max(0, c - v - 0.5); s.push(c); } const R = repere(0, 8, 0, 9, { x: 90, y: 100, l: 640, h: 370 });
  S['18-cusum'] = titre('small deviations add up') + R.axes + ligne(R, 0, 8, 7.9, rouge, 5) + s.map((v, i) => `<rect x="${R.X(i + 0.5) - 27}" y="${R.Y(v)}" width="54" height="${R.Y(0) - R.Y(v)}" fill="${v > 7.9 ? rouge : violet}"/>`).join('') + T(110, R.Y(7.9) - 14, 'alarm above 7.9', { ...G, c: rouge }) + gy(R, 78, [0, 4]) + gx(R, [0.5, 3.5, 7.5], 510, (v) => `day ${v + 0.5}`) + bas('sum of the cold days, day by day'); }

{ const R = repere(0, 210, 0, 40, { x: 90, y: 100, l: 640, h: 370 }), c = (v, k) => Ch(v.filter((q) => q <= 40).map((q, i) => R.p(i * 4, q)), k, 7), d = D.detection.dessin;
  S['20-seuil'] = titre('a slow but useful alarm') + R.axes + ligne(R, 0, 210, D.detection['habite gardien cusum'].seuil, rouge, 5) + c(d.gardien_sain, vert) + c(d.gardien_vieux, violet) + T(R.X(168), R.Y(30), '8 W/K per year', { ...E, c: violet }) + T(R.X(3), R.Y(10), 'alarm: 7.9', { ...G, c: rouge }) + T(R.X(62), R.Y(4.6), 'healthy', { c: vert }) + gy(R, 78, [0, 20, 40]) + gx(R, [100, 200], 510, (v) => `day ${v}`) + bas('CUSUM of the guard, lived-in house'); }

{ const R = repere(0, 211, 36.5, 40.6, { x: 90, y: 100, l: 640, h: 200 }), Q = repere(0, 211, 18.8, 20.4, { x: 90, y: 330, l: 640, h: 160 }), d = D.detection;
  S['21-cache'] = titre('the screen says 20 °C, all winter') + R.axes + Ch(d.dessin.G_cru_capteur.map((v, i) => R.p(i * 7, v)), violet, 7) + ligne(R, 0, 211, 40, vert, 5) + T(R.X(70), R.Y(37.7), 'twin: losses fall to 37.3', { c: violet, s: 32 }) + gy(R, 78, [40]) + Q.axes + Lg(...Q.p(0, 20), ...Q.p(211, 20), bleu, 7) + Ch([0, 59, 110, 160, 211].map((j, i) => Q.p(j, i ? d.capteur.air_7h[i - 1] : 20)), rouge, 7) + T(Q.X(150), Q.Y(20.12), 'shown', { c: bleu, s: 32 }) + T(Q.X(75), Q.Y(19.1), 'real air at 7:00', { c: rouge, s: 32 }) + gy(Q, 78, [19, 20]) + gx(Q, [200], 528, (v) => `day ${v}`) + bas('the sensor drifts by 0.005 °C a day', 32, 580); }

S['19-ignore'] = titre('a heat the model does not know') + rangee(100, '95% margin holds the truth', '99% → 31%', violet, lilas) + rangee(245, 'size of the innovations', '1 → 6.4', bleu, ciel) + rangee(390, 'empty-house alarm rings', '7% → 100%', rouge, peche) + bas('empty house → 60 W more or less a day', 33, 565);

{ const l = [['nothing', 'rien'], ['once a year', 'annuel'], ['30-day balance', 'bilan'], ['filter', 'filtre']], X = (v) => 260 + v * 1.55;
  S['22-duel'] = titre('wrong mornings per winter') + l.map(([t, k], i) => { const y = 100 + i * 108, m = D.duel[k].matins; return T(245, y + 52, t, { ...E, s: 32 }) + `<rect x="260" y="${y}" width="${Math.max(2, X(m.lent) - 260)}" height="36" fill="${bleu}"/><rect x="260" y="${y + 42}" width="${Math.max(2, X(m.rapide) - 260)}" height="36" fill="${rouge}"/>` + T(X(m.rapide) + 15, y + 52, `${n(m.lent)} and ${n(m.rapide)}`, { ...G, s: 34 }); }).join('') + bas('blue: 2 W/K more a year; red: 8', 34, 565); }

{ const d = D.duel, l = [['once a year', 'annuel', bleu, ciel], ['balance, monthly', 'bilan_mensuel', vert, menthe], ['balance, daily', 'bilan', vert, menthe], ['filter, hourly', 'filtre', violet, lilas]];
  S['23-dispersion'] = titre('the worst house in a hundred') + l.map(([t, k, c, f], i) => rangee(95 + i * 106, t, `mean ${n(d[k].matins.lent)}, worst ${d[k].pire_maison.lent}`, c, f, 90, 34)).join('') + bas('wrong mornings per winter, 2 W/K per year', 33, 565); }

{ const b = D.duel.bande, t = (y, v, c, m) => Lg(400 - v * 48, y, 400 + v * 48, y, c, 12) + Lg(400 - v * 48, y - 18, 400 - v * 48, y + 18, c, 8) + Lg(400 + v * 48, y - 18, 400 + v * 48, y + 18, c, 8) + T(400, y - 34, m, { c, s: 34 });
  S['24-bande'] = titre('how sure is the filter?') + `<rect x="${400 - 3 * 48}" y="100" width="${6 * 48}" height="400" fill="${menthe}"/>` + t(180, b.marge_hiver, rouge, `raw, in winter: ± ${n(b.marge_hiver)}`) + t(320, b.marge_elargie_hiver, violet, `widened, in winter: ± ${n(b.marge_elargie_hiver)}`) + t(455, b.marge_elargie_octobre, violet, `widened, 1 October: ± ${n(b.marge_elargie_octobre)}`) + T(400, 535, 'green: ± 3, to predict 7:00', { c: vert, s: 32 }) + bas('W/K, at 95%', 32, 582); }

{ const l = [['to predict', 0.9, vert], ['sensor', 1.8, bleu], ['hidden loss', 6, rouge], ['true losses', 6.3, violet]];
  S['25-doute'] = titre('two doubts about one number') + l.map(([t, v, c], i) => T(290, 160 + i * 100, t, { ...E, c, s: 36 }) + `<rect x="310" y="${122 + i * 100}" width="${v * 55}" height="56" fill="${c}"/>` + T(325 + v * 55, 162 + i * 100, n(v), { ...G, c, s: 36 })).join('') + bas('standard deviation, W/K', 33, 555); }

{ const e = D.decision, par = e.kwh * 0.2 * 10, f = (u) => { const m = 15 * par - 2000, s = par * Math.sqrt(Math.max(1e-9, u * u - 2.25)), t = m / s, p = Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI); let F = 0.5; for (let i = 0, k = t, a = t; i < 200; i++) { F += (a / Math.sqrt(2 * Math.PI)) * 1; k = 2 * i + 3; a *= (-t * t * (2 * i + 1)) / ((2 * i + 2) * k); if (Math.abs(a) < 1e-14) break; } if (t > 6) F = 1; return m * F + s * p - 150; };
  const R = repere(1.6, 8, 0, 520, { x: 110, y: 100, l: 620, h: 370 });
  S['26-decision'] = titre('the doubt changes the choice') + R.axes + ligne(R, 1.6, 8, 290, vert, 7, '') + Ch(suite(1.6, 8, 80, (u) => R.p(u, f(u))), violet, 8) + Pt(...R.p(e.bascule_u, 290), encre, 14) + T(R.X(1.8), R.Y(318), 'renovate now', { ...G, c: vert }) + T(R.X(7.9), R.Y(330), 'test first', { ...E, c: violet }) + T(R.X(e.bascule_u) + 10, R.Y(235), `${e.bascule_u}`, { ...G }) + gy(R, 98, [0, 200, 400], (v) => `€${v}`) + gx(R, [2, 6], 510) + bas('mean gain; doubt on the losses, in W/K', 33); }

S['27-perime'] = titre('written before the first winter') + ['margin above 3 W/K', 'guard rang, no check', 'losses outside 30 to 60', 'no reading for 3 days', 'another use'].map((t, i) => Bx(40, 90 + i * 78, 470, 64, peche, rouge, 12) + T(62, 133 + i * 78, t, { ...G, c: rouge, s: 32 })).join('') + Fl(520, 280, 585, 280, encre) + Bx(595, 190, 170, 180, clair, gris) + T(680, 270, 'expired', { s: 36 }) + T(680, 320, 'safe rule', { s: 32, c: gris }) + bas('one line is enough', 34, 555);

{
  S['28-reponse'] = titre('keep it faithful: how often?') + rangee(100, '2 W/K per year', 'every month', bleu, ciel) + rangee(240, '8 W/K per year, or a jump', 'every day', violet, lilas) + rangee(380, 'every autumn', 'learn again', rouge, peche) + bas('if the guard rings, check', 36, 560); }

export default S;
