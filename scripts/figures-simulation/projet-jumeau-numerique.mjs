import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche } from './outils.mjs';

// Couleurs : la puissance vraie et la maison en vert, ce que calcule le jumeau en violet, les relevés en bleu, la panne et l’alarme en rouge.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/projet-jumeau-numerique.json', import.meta.url), 'utf8'));
const S = {}, TIRET = '14 11', E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 565, o = {}) => T(400, y, t, { s, ...o });
const m = (v) => String(v).replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const gx = (R, xs, y, nom = (v) => v) => xs.map((v) => T(R.X(v), y, nom(v), { s: 28, c: gris })).join('');
const gy = (R, x, ys) => ys.map((v) => T(x, R.Y(v) + 10, m(v), { ...E, s: 28, c: gris })).join('');
const ligne = (R, x0, x1, v, c = gris, e = 4, d = TIRET) => Lg(R.X(x0), R.Y(v), R.X(x1), R.Y(v), c, e, d);
const rangee = (y, t, v, c, f, h = 115, s = 34) => Bx(40, y, 720, h, f, c) + T(65, y + h / 2 + 12, t, { ...G, c, s }) + T(738, y + h / 2 + 12, v, { ...E, s });
const barre = (x, y, l, h, c) => `<rect x="${x}" y="${y}" width="${Math.max(3, l)}" height="${h}" fill="${c}"/>`;

{ const R = repere(0, 130, 0, 1350, { x: 110, y: 100, l: 640, h: 380 });
  S['01-question'] = titre('two ways to fail') + `<rect x="110" y="${R.Y(1000)}" width="640" height="${R.Y(0) - R.Y(1000)}" fill="${peche}"/>` + R.axes + Ch([R.p(0, 1200), R.p(20, 1200), R.p(130, 980)], vert, 9) + Ch([R.p(0, 1200), R.p(80, 1200), R.p(80, 0), R.p(130, 0)], encre, 6, TIRET) + T(R.X(100), R.Y(1160), 'wear', { c: vert }) + T(R.X(76), R.Y(400), 'sudden failure', { ...E }) + T(R.X(4), R.Y(860), 'too weak: under 1,000 W', { ...G, c: rouge, s: 30 }) + gy(R, 98, [0, 1200]) + gx(R, [0, 60, 120], 518, (v) => `day ${v}`) + bas('full power of the heating (W)', 33, 572); }

S['02-panne'] = titre('what do we call a failure?') + Bx(60, 110, 200, 330, menthe, vert) + T(160, 245, 'inside', { c: vert }) + T(160, 305, '20 °C', { c: vert, s: 46 }) + Bx(540, 110, 200, 330, ciel, bleu) + T(640, 245, 'outside', { c: bleu }) + T(640, 305, '−5 °C', { c: bleu, s: 46 }) + Fl(275, 275, 525, 275, rouge, 10) + T(400, 240, '25 × 40', { c: rouge, s: 36 }) + T(400, 335, '= 1,000 W', { c: rouge, s: 40 }) + bas('under 1,000 W, the heating cannot hold 20 °C', 32, 520);

S['03-capteurs'] = titre('asked is not delivered') + boite(40, 120, 210, 110, 'controller', violet, lilas) + boite(295, 120, 210, 110, 'heating', rouge, peche) + boite(550, 120, 210, 110, 'room', vert, menthe) + Fl(145, 238, 145, 330, violet, 7) + Fl(400, 238, 400, 330, rouge, 7) + Fl(655, 238, 655, 330, vert, 7) + T(145, 390, 'asks 1,200 W', { c: violet, s: 33 }) + T(400, 390, 'delivers ? W', { c: rouge, s: 33 }) + T(655, 390, 'air 19.4 °C', { c: bleu, s: 33 }) + bas('nobody measures the heat in the middle', 34, 530);

{ const parts = [[60, clair, 'healthy: 60'], [12, vert, 'wear: 12'], [4, encre, 'sudden: 4'], [8, bleu, 'leaky house: 8'], [8, violet, 'sensor drift: 8'], [8, rouge, 'window: 8']], c = parts.flatMap(([n, k]) => Array(n).fill(k));
  S['04-essais'] = titre('100 invented houses') + c.map((k, i) => `<rect x="${50 + (i % 10) * 40}" y="${105 + Math.floor(i / 10) * 40}" width="33" height="33" rx="5" fill="${k}" stroke="${gris}" stroke-width="2"/>`).join('') + parts.map(([, k, t], i) => `<rect x="485" y="${120 + i * 63}" width="33" height="33" rx="5" fill="${k}" stroke="${gris}" stroke-width="2"/>` + T(535, 147 + i * 63, t, { ...G, s: 32 })).join('') + bas('2,000 to choose settings, 2,000 to judge', 33, 565); }

S['05-critere'] = titre('keep the twin only if…') + rangee(105, '1. wear failures avoided', '2 out of 3', vert, menthe) + rangee(245, '2. useless visits', '5 per 100 houses', rouge, peche) + rangee(385, '3. cheaper than', 'the best simpler rule', violet, lilas) + bas('otherwise: keep the simplest', 36, 565);

S['06-confondus'] = titre('to hold 20 °C, the controller asks…') + T(500, 125, 'at 5 °C', { c: gris, s: 32 }) + T(670, 125, 'at −5 °C', { c: gris, s: 32 }) + [['house loses 10% more', vert, menthe], ['heating gives 9% less', rouge, peche]].map(([t, c, f], i) => Bx(40, 150 + i * 160, 720, 135, f, c) + T(60, 230 + i * 160, t, { ...G, c, s: 31 }) + T(500, 232 + i * 160, '660 W', { s: 38 }) + T(670, 232 + i * 160, '1,100 W', { s: 38 })).join('') + bas('same requests, in any weather', 36, 545);

const air = (h, P = 1200) => { const r = 3.52, a = 5 + 15 * Math.exp(-Math.min(h, 9 - r) / 10); return h <= 9 - r ? a : 5 + P / 40 + (a - 5 - P / 40) * Math.exp(-(h - 9 + r) / 10); };
{ const R = repere(0, 9, 11, 21, { x: 100, y: 100, l: 640, h: 370 });
  S['07-pentes'] = titre('the slope jumps when the heating starts') + R.axes + Ch(suite(0, 9, 120, (h) => R.p(h, air(h))), vert, 9) + Ch(suite(5.48, 9, 40, (h) => R.p(h, air(h, 1000))), rouge, 6, TIRET) + Pt(...R.p(5.48, air(5.48)), encre, 12) + T(R.X(1.9), R.Y(13.8), '−0.87 °C per h', { c: vert }) + T(R.X(6.0), R.Y(19.6), '+2.13 °C per h', { c: vert }) + T(R.X(7.7), R.Y(14.2), 'if 1,000 W', { c: rouge }) + gy(R, 88, [12, 20]) + gx(R, [0, 5.48, 9], 510, (h) => (h ? (h === 9 ? '7:00' : '3:29') : '22:00')) + bas('air in °C, at 5 °C outside', 33, 565); }

{ const f = [['start', (h) => 15 * Math.exp(-h / 10), 15, bleu], ['unknown', (h) => 1.5 * (1 - Math.exp(-h / 10)), 15, gris], ['full power', (h) => 30 * (1 - Math.exp(-Math.max(0, h - 5.48) / 10)), 15, rouge]];
  S['08-trois'] = titre('one night = three known shapes') + f.map(([t, g, max, c], i) => { const R = repere(0, 9, 0, max, { x: 45 + i * 250, y: 140, l: 210, h: 260 }); return R.axes + Ch(suite(0, 9, 60, (h) => R.p(h, g(h))), c, 9) + T(150 + i * 250, 445, t, { c, s: 34 }) + (i ? T(20 + i * 250, 285, '+', { s: 44 }) : ''); }).join('') + bas('ten readings say how much of each', 35, 545); }

{ const u = D.deux_temperatures;
  S['09-modele'] = titre('one model, two kinds of houses') + [['one temperature', u.une, vert, menthe], ['air and wall', u.deux, rouge, peche]].map(([t, v, c, f], i) => Bx(40, 100 + i * 205, 720, 185, f, c) + T(400, 148 + i * 205, t, { c, s: 34 }) + T(400, 203 + i * 205, `${m(v.P_moyen)} W found, for 1,200 W`, { s: 33 }) + T(400, 256 + i * 205, `${v.fausses_visites_pour_100_saines} useless visits, misfit ${v.reste_moyen} °C`, { s: 33 })).join('') + bas('misfit above 0.35 °C: twin unsuitable', 34, 548) + T(400, 585, 'visits: 100 healthy houses, one winter', { s: 28, c: gris }); }

{ const c = D.froid.cas, X = (v) => 60 + v * 7, l = [['power fixed, as in our model', c['0.0']['corrige_0.0'], vert], ['1% less per degree, ignored', c['0.01']['corrige_0.0'], rouge], ['1% less per degree, corrected', c['0.01']['corrige_0.01'], vert]];
  S['10-froid'] = titre('when the pump weakens in the cold') + l.map(([t, v, k], i) => T(60, 130 + i * 140, t, { ...G, c: k, s: 33 }) + barre(60, 148 + i * 140, X(v) - 60, 62, k) + T(X(v) + 15, 193 + i * 140, String(v), { ...G, c: k, s: 40 })).join('') + bas('useless visits, 100 healthy houses, one winter', 31, 560); }

{ const X = (v) => 60 + v * 11, l = [['one night, typical error', 51, violet], ['mean of 7 nights', 19, violet], ['wear in one week, at 2 W a day', 14, vert]];
  S['11-moyenne'] = titre('one night is not enough') + l.map(([t, v, c], i) => T(60, 130 + i * 145, t, { ...G, c, s: 33 }) + barre(60, 148 + i * 145, X(v) - 60, 65, c) + T(X(v) + 15, 194 + i * 145, `${v} W`, { ...G, c, s: 38 })).join('') + bas('nightly error: noise of the test, in watts', 32, 565); }

S['12-etat'] = titre('two numbers, one test a night') + boite(60, 110, 300, 100, 'power P', violet, lilas, 38) + boite(440, 110, 300, 100, 'wear v', violet, lilas, 38) + Fl(210, 215, 210, 335, violet, 8) + Fl(590, 215, 590, 335, violet, 8) + Fl(500, 220, 300, 335, rouge, 8) + T(130, 288, '× 1', { c: violet }) + T(665, 288, '× 1', { c: violet }) + T(445, 330, '× (−1)', { ...G, c: rouge }) + boite(60, 345, 300, 90, 'P tomorrow', violet, lilas, 36) + boite(440, 345, 300, 90, 'v tomorrow', violet, lilas, 36) + Fl(210, 530, 210, 445, bleu, 8) + T(240, 510, 'the night test corrects P, then v', { ...G, c: bleu, s: 30 });

{ const l = fs.readFileSync(new URL('../../contenu/superieur/simulation/projet-jumeau-numerique/code/02-filtre.txt', import.meta.url), 'utf8').trim().split('\n').map((t) => t.match(/(\d+) : P = (\d+) W \((\d+)\)/).slice(1).map(Number)), R = repere(20, 135, 960, 1240, { x: 110, y: 100, l: 640, h: 380 });
  S['13-suivre'] = titre('the filter follows the wear') + R.axes + ligne(R, 20, 135, 1000, rouge, 5) + Ch([R.p(20, 1200), R.p(30, 1200), R.p(135, 990)], vert, 7) + l.map(([n, p]) => Pt(...R.p(n, p), violet, 14)).join('') + T(R.X(92), R.Y(1106), 'true power', { c: vert, ...G, s: 32 }) + T(R.X(53), R.Y(1219), 'filter', { c: violet, ...G }) + T(R.X(24), R.Y(1012), 'failure under 1,000 W', { c: rouge, ...G, s: 30 }) + gy(R, 98, [1000, 1200]) + gx(R, [30, 70, 110], 518, (v) => `night ${v}`) + bas('one draw, wear of 2 W a day (W)', 33, 572); }

S['14-essai'] = titre('when will the alarm ring?') + Bx(60, 120, 680, 100, ciel, bleu) + T(400, 183, 'wear begins on day 30', { c: bleu, s: 36 }) + Bx(60, 250, 320, 130, lilas, violet) + T(220, 328, 'every 3 hours', { c: violet, s: 36 }) + Bx(420, 250, 320, 130, lilas, violet) + T(580, 328, 'every 15 min', { c: violet, s: 36 }) + T(400, 455, 'twelve times more readings: how much earlier?', { c: rouge, s: 31 }) + bas('guess first, then try', 38, 545, { c: violet });

{ const c = (u, b, p) => D.simulateur.find((x) => x.usure === u && x.bruit === b && x.pas === p), l = [[3, 'every 3 hours'], [0.25, 'every 15 min']];
  S['15-frequence'] = titre('what frequent readings change') + T(410, 135, 'night error', { c: gris, s: 32 }) + T(640, 135, 'false alarms', { c: gris, s: 32 }) + l.map(([p, t], i) => Bx(40, 165 + i * 155, 720, 130, i ? menthe : ciel, i ? vert : bleu) + T(60, 242 + i * 155, t, { ...G, s: 32 }) + T(410, 243 + i * 155, `${Math.round(c(5, 0.5, p).sd)} W`, { s: 38 }) + T(640, 243 + i * 155, `${c(0, 0.5, p).fausses_sur_60} of 60`, { s: 38, c: rouge })).join('') + bas('with a poor sensor (0.5 °C)', 32, 550); }

{ const s = D.signatures, l = [['heating wears out', 'P falls, w = 0', rouge, peche], ['house loses more', `${m(s.fuite[0])}, w = ${m(s.fuite[1])}`, vert, menthe], ['sensor reads low', `${m(s.capteur_bas[0])}, w = ${m(s.capteur_bas[1])}`, bleu, ciel], ['window open', `${m(s.fenetre_ouverte[0])}, w = ${m(s.fenetre_ouverte[1])}`, violet, lilas]];
  S['16-signatures'] = titre('who is to blame? power P, unknown w') + l.map(([t, v, c, f], i) => rangee(95 + i * 108, t, v, c, f, 92, 34)).join('') + bas('watts, at the end of winter or window open', 32, 567); }

{ const f = D.signatures.froid_puis_doux, X = (v) => 60 - v * 4.2, b = (y, v, t, c) => barre(60, y, X(v) - 60, 62, c) + T(X(v) + 14, y + 43, `${t}: ${m(v)} W`, { ...G, c, s: 32 });
  S['17-trancher'] = titre('unknown heat w: wait for the cold') + [['house loses more', f.fuite, vert], ['sensor reads low', f.capteur_bas, bleu]].map(([t, [a, d], c], i) => T(60, 130 + i * 210, t, { ...G, c, s: 34 }) + b(148 + i * 210, a, 'below 2 °C', c) + b(220 + i * 210, d, 'above 8 °C', c)).join('') + bas('a leak grows with the cold, not the shift', 33, 555); }

{ const X = (h) => 70 + h * 72, h = D.franche.heures_10_50_90;
  S['18-franche'] = titre('sudden failure: seen, not foreseen') + Lg(70, 300, 740, 300, encre, 6) + [[0, '22:00'], [5.48, '3:29'], [9, '7:00']].map(([v, t]) => Lg(X(v), 285, X(v), 315, encre, 6) + T(X(v), 360, t, { s: 30, c: gris })).join('') + `<rect x="${X(h[0])}" y="278" width="${X(h[2]) - X(h[0])}" height="44" rx="10" fill="${lilas}" stroke="${violet}" stroke-width="4"/>` + Pt(X(h[1]), 300, violet, 15) + T(X(0) - 20, 190, 'it breaks:', { ...G, c: rouge }) + T(X(0) - 20, 235, 'heating is off', { ...G, c: rouge, s: 30 }) + T(X(6.6), 190, 'twin alarm:', { c: violet }) + T(X(6.6), 235, '5:00, typical', { c: violet }) + T(X(5.48), 450, 'heating asked for', { c: gris, s: 30 }) + Fl(X(5.48), 415, X(5.48), 375, gris, 5) + bas('failures foreseen: 0 out of 80', 38, 535, { c: rouge }); }

{ const [a, b, c] = D.duel.moyenne.avance_10_50_90, X = (v) => 60 + v * 8.5;
  S['19-avance'] = titre('how long before the failure?') + `<rect x="${X(a)}" y="190" width="${X(c) - X(a)}" height="80" rx="12" fill="${menthe}" stroke="${vert}" stroke-width="5"/>` + Lg(X(b), 190, X(b), 270, vert, 9) + Lg(X(0), 300, X(80), 300, encre, 6) + Lg(X(14), 160, X(14), 330, rouge, 5, TIRET) + T(X(14) - 5, 140, '14 days: the visit', { ...G, c: rouge, s: 30 }) + T(X(b), 345, `${b} days`, { c: vert, s: 36 }) + T(X(c), 345, `${c} days`, { c: vert, s: 36 }) + T(X(0), 345, '0', { s: 30, c: gris }) + boite(60, 400, 330, 90, `avoided: ${D.duel.moyenne.evitees} of 199`, vert, menthe, 31) + boite(410, 400, 330, 90, `too late: ${D.duel.moyenne.tard} of 199`, rouge, peche, 31) + bas('alarm to failure, avoided failures only', 32, 560); }

{ const [a, b, c] = D.prevision.erreur_10_50_90, X = (v) => 220 + v * 10;
  S['20-date'] = titre('can it give the date?') + Lg(X(-16), 300, X(50), 300, encre, 6) + Lg(X(0), 180, X(0), 330, vert, 7) + T(X(0), 160, 'true date', { c: vert }) + `<rect x="${X(a)}" y="225" width="${X(c) - X(a)}" height="50" rx="10" fill="${lilas}" stroke="${violet}" stroke-width="5"/>` + Pt(X(b), 250, violet, 15) + T(X(a) - 5, 375, `${-a} days`, { c: violet, s: 32 }) + T(X(a) - 5, 412, 'early', { c: violet, s: 32 }) + T(X(b), 375, `${b} days`, { c: violet, s: 32 }) + T(X(b), 412, 'late', { c: violet, s: 32 }) + T(X(c), 375, `${c} late`, { c: violet, s: 32 }) + bas(`right to within a week: ${D.prevision.a_moins_de_7_jours_pour_cent}%`, 38, 520, { c: rouge }); }

{ const u = D.usure_qui_accelere.moyenne.evitees_pour_cent, X = (v) => 60 + v * 6.2;
  S['21-accelere'] = titre('wear that speeds up') + T(60, 140, 'steady wear', { ...G, c: vert }) + barre(60, 160, X(78) - 60, 80, vert) + T(X(78) - 18, 214, '78% avoided', { ...E, c: '#fff', s: 38 }) + T(60, 310, 'wear that speeds up', { ...G, c: rouge }) + barre(60, 330, X(u) - 60, 80, rouge) + T(X(u) - 18, 384, `${u}%`, { ...E, c: '#fff', s: 38 }) + bas('same alarm, same settings', 34, 500) + bas('it gives less time to come', 34, 550, { c: rouge }); }

{ const l = [['nothing', 'rien', gris], ['fixed visit', 'visite', gris], ['30-day balance', 'bilan', gris], ['air at 7:00', 'matin', gris], ['straight line', 'droite', violet], ['7-night mean', 'moyenne', vert], ['filter', 'filtre', violet]], X = (v) => 400 + v * 1.6;
  S['22-rivaux'] = titre('cost per house and winter') + l.map(([t, k, c], i) => T(385, 129 + i * 62, `${t}: €${D.duel[k].cout}`, { ...E, c: c === gris ? encre : c, s: 32 }) + barre(400, 95 + i * 62, X(D.duel[k].cout) - 400, 46, c)).join('') + bas('invented costs, 2,000 houses', 32, 572); }

{ const d = D.duel.moyenne, k = d.fausses_par_cause, v = (u, f) => `${u} useful, ${f} not`, l = [['wear: 240 houses', v(d.visites_utiles, k.usure), vert, menthe], ['sudden failure: 80', v(0, 0), encre, '#f1f5fb'], ['healthy: 1,200', v(0, k.saine), gris, '#f1f5fb'], ['other causes: 480', v(0, k.fuite + k.capteur + k.fenetre), bleu, ciel]];
  S['23-confusion'] = titre('238 visits: useful or not?') + l.map(([t, w, c, f], i) => rangee(95 + i * 108, t, w, c, f, 92, 33)).join('') + bas('7-night mean alone, without the guard', 32, 567); }

{ const p = D.paires, n = D.apres_relecture.maisons_neuves.moyenne_moins_filtre, X = (v) => 130 + v * 20, l = [['filter instead of the mean', p.moyenne_moins_filtre, violet, '€2.10 ± 2.06'], ['same, on 20,000 new houses', n, violet, '€3.2 ± 0.9'], ['heat meter added', p.moyenne_moins_compteur, vert, '€19 ± 6']];
  S['24-choisir'] = titre('what would we save by changing?') + Lg(X(0), 95, X(0), 455, encre, 5, TIRET) + l.map(([t, q, c, v], i) => T(X(0) + 25, 130 + i * 118, t, { ...G, c, s: 31 }) + Lg(X(q.moyenne - q.marge95), 172 + i * 118, X(q.moyenne + q.marge95), 172 + i * 118, c, 9) + Pt(X(q.moyenne), 172 + i * 118, c, 14) + T(X(i < 2 ? 8 : 3), 183 + i * 118, v, { ...G, c, s: 35 })).join('') + Lg(X(-2), 460, X(31), 460, encre, 5) + T(X(0), 497, '€0', { s: 30, c: gris }) + T(X(20), 497, '€20', { s: 30, c: gris }) + bas('per house and winter, 95% margin', 33, 560); }

const ecran = (c, f, etat, l) => Bx(60, 85, 680, 440, '#fff', encre, 26) + Bx(60, 85, 680, 95, f, c, 26) + T(400, 146, etat, { c, s: 40 }) + l.map(([a, b], i) => T(400, 242 + i * 64, `${a}${a.startsWith('call if') ? ' ' : ': '}${b}`, { s: 33 })).join('');
S['25-ecran'] = titre('a day when all is well') + ecran(vert, menthe, 'nothing to do', [['heating', 'about 1,200 W'], ['doubt', '± 45 W'], ['call us below', '1,120 W'], ['last reading', 'today, 7:00'], ['twin', 'valid']]) + bas('one decision first, then the reasons', 33, 575);
S['26-perime'] = titre('a day when the twin is out of date') + ecran(rouge, peche, 'do not trust the twin', [['reason', 'no reading'], ['last reading', '4 days ago'], ['heating', 'unknown'], ['until then', 'read another thermometer'], ['call if 7-morning mean', 'below 18.5 °C']]) + bas('it says so, and gives a simple rule', 33, 575);

S['27-refaire'] = titre('what travels with each number') + rangee(100, 'settings', '7 nights, 1,120 W', violet, lilas, 95) + rangee(210, 'draws (seeds)', '2026, then 2028', bleu, ciel, 95) + rangee(320, 'costs, shares', 'in the same file', rouge, peche, 95) + rangee(430, 'version', '1', vert, menthe, 95) + bas('a new setting is a new version', 34, 572);

S['28-reponse'] = titre('can the twin foresee the failure?') + Bx(40, 95, 720, 130, menthe, vert) + coche(85, 160) + T(125, 145, 'slow wear: yes', { ...G, c: vert, s: 36 }) + T(125, 195, '156 of 199 avoided, those 33 days ahead', { ...G, s: 31 }) + Bx(40, 245, 720, 130, peche, rouge) + croix(85, 310) + T(125, 295, 'its date: no', { ...G, c: rouge, s: 36 }) + T(125, 345, 'within a week only 16% of the time', { ...G, s: 31 }) + Bx(40, 395, 720, 130, peche, rouge) + croix(85, 460) + T(125, 445, 'sudden failure: no', { ...G, c: rouge, s: 36 }) + T(125, 495, 'seen in the night, never foreseen', { ...G, s: 31 }) + bas('invented houses, one temperature only', 32, 572);

export default S;
