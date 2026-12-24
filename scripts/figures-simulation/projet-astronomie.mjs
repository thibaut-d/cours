// Schémas de la leçon « Système planétaire ». Positions, erreurs et énergies : moteur du simulateur, relancé ici.
import { encre, gris, clair, bleu, vert, rouge, violet, ciel, menthe, peche, lilas, T, Lg, Bx, Pt, Ch, Fl, boite, repere, repereLog, suite, doubleFleche, halo, croix, coche } from './outils.mjs';
import { angle, avancer, depart, depuisSoleil, DEPART, ORBITE, trajet } from '../../src/lib/simulateurs/lecons/projet-astronomie.ts';

const S = {};
const E = { a: 'end' }, G = { a: 'start' };
const titre = (t) => T(400, 58, t, { s: 38 });
const bas = (t, s = 34, y = 565, o = {}) => T(400, y, t, { s, ...o });
const soleil = (x, y, k = 24) => Pt(x, y, '#e8a200', k);
const helio = DEPART.slice(1).map((l) => [0, 1, 2].map((k) => l[k] - DEPART[0][k]));

{ const k = 125, [cx, cy] = [330, 310];
  const orb = helio.slice(0, 4).map((p, i) => { const s = depart(), n = [88, 225, 366, 687][i], q = []; for (let j = 0; j <= 60; j++) { q.push(depuisSoleil(s, i + 1)); avancer(2, s, n / 60 / 365.25 / 4, 4); } return q.map((v) => [cx + k * v[0], cy - k * v[1]]); });
  S['01-question'] = titre('1 January 2000, seen from above') + orb.map((q) => Ch(q, clair, 4)).join('') + soleil(cx, cy, 17) + orb.map((q, i) => Pt(...q[0], [gris, violet, bleu, rouge][i], 12)).join('')
    + [['Mercury', gris], ['Venus', violet], ['Earth', bleu], ['Mars', rouge]].map(([t, c], i) => Pt(588, 190 + i * 55, c, 12) + T(612, 201 + i * 55, t, { ...G, c, s: 34 })).join('') + bas('where will they be in N years?'); }

{ const [x, y] = [90, 470], u = 0.42, p = (a, d) => [x + d * Math.cos(a), y - d * Math.sin(a)];
  S['02-angle'] = titre('the error is an angle') + Lg(x, y, ...p(0.06, 600), bleu, 5) + Lg(x, y, ...p(u, 600), rouge, 5, '14 10') + soleil(x, y) + Pt(...p(0.06, 600), bleu, 17) + Pt(...p(u, 600), rouge, 17) + Ch(suite(0.06, u, 30, (a) => p(a, 300)), violet, 7)
    + T(x, 530, 'Sun', { s: 32 }) + T(420, 375, '0.1°', { ...G, c: violet, s: 42 }) + T(690, 485, 'reference', { c: bleu, s: 32 }) + T(610, 165, 'computed', { ...E, c: rouge, s: 32 }) + T(400, 115, 'at 1 au: 261,000 km', { s: 34 }) + bas('angle drawn far too wide', 30, 575, { c: gris }); }

{ S['03-regle'] = titre('the rule, written first') + boite(60, 100, 680, 110, 'every planet: under 0.1°', bleu, ciel, 38) + boite(60, 235, 680, 110, 'at every tested date', bleu, ciel, 38) + boite(60, 370, 680, 110, 'for at least 100 years', bleu, ciel, 38) + bas('invented limits, not a standard', 34, 550, { c: gris }); }

{ const l = [['computation', 'steps, rounding', bleu, ciel], ['model', 'forgotten forces', violet, lilas], ['start', 'imperfect data', rouge, peche]];
  S['04-trois-erreurs'] = titre('three errors, one position') + l.map(([a, b, c, f], i) => Bx(50, 95 + i * 130, 400, 110, f, c) + T(250, 143 + i * 130, a, { c, s: 38 }) + T(250, 185 + i * 130, b, { s: 30 }) + Fl(465, 150 + i * 130, 560, 235 + i * 45, c, 6)).join('') + Bx(575, 210, 190, 140, '#fff', encre) + T(670, 270, 'position', { s: 34 }) + T(670, 315, 'gap', { s: 34 }) + bas('measure them one at a time'); }

{ S['05-modele'] = titre('nine points that attract') + Bx(40, 95, 350, 390, menthe, vert) + Bx(410, 95, 350, 390, peche, rouge) + T(215, 150, 'kept', { c: vert, s: 38 }) + T(585, 150, 'left out', { c: rouge, s: 38 }) + T(215, 230, 'the Sun', { s: 34 }) + T(215, 300, '8 planets', { s: 34 }) + T(215, 370, 'Newton’s law', { s: 34 }) + T(585, 230, 'relativity', { s: 34 }) + T(585, 300, 'sizes, shapes', { s: 34 }) + T(585, 370, 'asteroids', { s: 34 }) + bas('Earth and Moon: a single point', 34, 550); }

{ const l = [['date', '1 Jan 2000, 12:00'], ['origin', 'centre of mass'], ['plane', 'ecliptic J2000'], ['units', 'au and au/day']];
  S['06-horizons'] = titre('read the label before the numbers') + l.map(([a, b], i) => Bx(50, 95 + i * 100, 700, 82, i % 2 ? '#f1f5fb' : ciel) + T(80, 148 + i * 100, a, { ...G, c: bleu, s: 36 }) + T(290, 148 + i * 100, b, { ...G, s: 36 })).join('') + bas('JPL Horizons, ephemeris DE441', 34, 550, { c: gris }); }

{ S['07-unites'] = titre('G·M of the Sun, in au³/year²') + boite(50, 110, 335, 130, '39.4769', vert, menthe, 50) + boite(415, 110, 335, 130, '39.4784', rouge, peche, 50) + T(217, 285, 'measured', { c: vert, s: 34 }) + T(582, 285, '4π², the neat value', { c: rouge, s: 34 }) + Lg(60, 325, 740, 325, clair, 4) + T(400, 390, 'use 4π² for 100 years:', { s: 36 }) + T(400, 460, 'Mercury up to 13° off', { c: rouge, s: 44 }) + bas('limit: 0.1°', 34, 540, { c: gris }); }

{ const R = repereLog(0.3, 40, 4, 50, { z: { x: 110, y: 100, l: 620, h: 370 } });
  const noms = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'], c = [gris, violet, bleu, rouge, vert, violet, bleu, encre];
  const pts = helio.map((p, i) => [Math.hypot(...p), Math.hypot(...[3, 4, 5].map((k) => DEPART[i + 1][k] - DEPART[0][k])) * 149597870.7 / 86400]);
  S['08-donnees'] = titre('far from the Sun: slower') + R.axes + pts.map(([d, v], i) => Pt(...R.p(d, v), c[i], 13)).join('') + [0, 2, 4, 7].map((i) => { const [x, y] = R.p(...pts[i]); return i < 7 ? T(x + 24, y - 4, noms[i], { ...G, c: c[i], s: 32 }) : T(x - 26, y + 16, noms[i], { ...E, c: c[i], s: 32 }); }).join('')
    + T(R.X(0.47), 510, '0.47', { s: 30 }) + T(R.X(30.1), 510, '30.1 au', { s: 30 }) + T(95, R.Y(38.9) + 10, '39', { ...E, s: 30 }) + T(95, R.Y(5.4) + 10, '5.4', { ...E, s: 30 }) + bas('speed in km/s, on 1 January 2000', 32, 568); }

{ const s = depart(), q = []; for (let i = 0; i <= 480; i++) { q.push([s.x[0], s.x[1]]); avancer(2, s, 1 / 400, 50); }
  const k = 24000, [cx, cy] = [400, 310], p = ([a, b]) => [cx + a * k, cy - b * k];
  S['09-centre'] = titre('the Sun moves too: 60 years') + `<circle cx="${p(q[0])[0]}" cy="${p(q[0])[1]}" r="${(695700 / 149597870.7) * k}" fill="#fff3cf" stroke="#e8a200" stroke-width="4"/>` + Ch(q.map(p), rouge, 5) + croix(cx, cy, 15, bleu) + Pt(...p(q[0]), '#e8a200', 13)
    + T(130, 125, 'Sun in 2000,', { s: 30 }) + T(130, 163, 'to scale', { s: 30 }) + T(655, 480, 'centre of mass', { c: bleu, s: 30 }) + Lg(560, 455, 422, 325, bleu, 3) + bas('path of the Sun’s centre', 32, 575, { c: rouge }); }

{ const l = [[6, 0.47], [7, 0.014], [8, 0.00024], [9, 0.0013], [10, 0.000064]], R = repereLog(5.4, 10.6, 1e-5, 1, { lx: false, z: { x: 150, y: 95, l: 600, h: 375 } });
  S['10-chiffres'] = titre('digits kept, error after 100 years') + l.map(([n, v]) => Bx(R.X(n) - 42, R.Y(v), 84, 470 - R.Y(v), v > 0.01 ? rouge : bleu, 'none', 5) + T(R.X(n), 510, `${n}`, { s: 32 })).join('') + R.axes + Lg(150, R.Y(0.01), 750, R.Y(0.01), encre, 4, '12 9') + T(745, R.Y(0.01) - 14, 'limit 0.01°', { ...E, s: 32 }) + T(138, R.Y(1) + 10, '1°', { ...E, s: 30 }) + T(138, R.Y(1e-4) + 10, '0.0001°', { ...E, s: 28 }) + bas('decimals of the positions, in au', 32, 562); }

{ const l = [['Jupiter', 0.79, rouge], ['4 small planets', 0.83, violet], ['all planets', 0.042, bleu]];
  S['11-oubli'] = titre('forget planets: the Earth’s error') + l.map(([t, v, c], i) => T(330, 165 + i * 115, t, { ...E, c, s: 34 }) + Bx(350, 120 + i * 115, v * 330, 70, c, 'none', 6) + T((i === 2 ? 398 : 362 + v * 330), 166 + i * 115, `${v}°`, { ...G, c, s: 34 })).join('') + Lg(383, 105, 383, 445, encre, 4, '12 9') + T(400, 482, 'limit 0.1°', { s: 32 }) + bas('largest gap over 100 years', 32, 555, { c: gris }); }

{ const l = [['Verlet', 1, bleu, ciel], ['RK4', 4, rouge, peche], ['order 4', 5, vert, menthe]];
  S['12-methodes'] = titre('one step: how many forces?') + l.map(([t, n, c, f], i) => T(60, 175 + i * 130, t, { ...G, c, s: 38 }) + Array.from({ length: n }, (_, k) => Bx(250 + k * 98, 125 + i * 130, 80, 76, f, c, 12) + Fl(290 + k * 98, 143 + i * 130, 290 + k * 98, 190 + i * 130, c, 6)).join('')).join('') + T(380, 175, '1 force', { ...G, c: bleu, s: 32 }) + bas('same price = same number of forces'); }

{ const R = repereLog(80, 500, 3e-4, 60, { z: { x: 130, y: 95, l: 480, h: 380 } });
  const l = [['Verlet', [25.55, 6.71, 1.7], bleu, '÷ 4'], ['RK4', [2.73, 0.0967, 0.0037], rouge, '÷ 26'], ['order 4', [0.165, 0.0106, 0.0007], vert, '÷ 16']];
  S['13-ordre'] = titre('halve the step, watch the error') + R.axes + l.map(([, v, c]) => Ch(v.map((e, i) => R.p(100 * 2 ** i, e)), c, 6) + v.map((e, i) => Pt(...R.p(100 * 2 ** i, e), c, 10)).join('')).join('')
    + [['Verlet ÷ 4', 1.7, bleu, 10], ['RK4 ÷ 26', 0.0037, rouge, -4], ['order 4 ÷ 16', 0.0007, vert, 6]].map(([t, v, c, d]) => T(R.X(400) + 20, R.Y(v) + d, t, { ...G, c, s: 30 })).join('') + [100, 200, 400].map((v) => T(R.X(v), 512, `${v}`, { s: 30 })).join('') + T(118, R.Y(10) + 10, '10°', { ...E, s: 30 }) + T(118, R.Y(0.001) + 10, '0.001°', { ...E, s: 28 }) + bas('steps per year, Mercury after 1 year', 32, 565); }

{ const k = 480, [cx, cy] = [330, 300], o = suite(0, 2 * Math.PI, 90, (u) => [cx + k * ORBITE.a * (ORBITE.e + Math.cos(u)), cy - k * ORBITE.a * Math.sqrt(1 - ORBITE.e ** 2) * Math.sin(u)]);
  const s = trajet(1, 1, 1), f = [cx + k * s.x[s.n], cy - k * s.y[s.n]];
  S['14-mille-ans'] = titre('RK4, one force per day') + Ch(o, clair, 6) + soleil(cx, cy, 20) + Pt(...f, rouge, 16) + T(f[0] + 26, f[1] - 6, 'after 1 year:', { ...G, c: rouge, s: 32 }) + T(f[0] + 26, f[1] + 34, '4.3° ahead', { ...G, c: rouge, s: 32 }) + T(cx, cy + 62, 'Sun', { s: 32 }) + bas('and after 1,000 years?', 40, 565); }

{ const R = repere(0, 1, -0.45, 0.2, { x: 110, y: 95, l: 640, h: 380 }), c = [bleu, rouge, vert];
  // écart d’énergie signé, recalculé ici avec Mercure seule
  const courbe = (m) => { const q = []; const pas = [1, 4, 5][m] / 365.25; const G4 = 1 / (4 - 4 ** (1 / 3)), P = m === 0 ? [1] : [G4, G4, 1 - 4 * G4, G4, G4]; const M = 39.4769287;
    let [x, y, u, v] = [ORBITE.a * (1 + ORBITE.e), 0, 0, Math.sqrt((M * (1 - ORBITE.e)) / (ORBITE.a * (1 + ORBITE.e)))]; const E0 = -M / 2 / ORBITE.a, f = (a, b) => { const d = Math.hypot(a, b) ** 3; return [(-M * a) / d, (-M * b) / d]; };
    for (let t = 0; t <= 1.0001; t += pas) { q.push(R.p(Math.min(t, 1), -100 * (((u * u + v * v) / 2 - M / Math.hypot(x, y)) / E0 - 1)));
      if (m === 1) { const h = pas, [a, b] = f(x, y), [a2, b2] = f(x + (h / 2) * u, y + (h / 2) * v), u2 = u + (h / 2) * a, v2 = v + (h / 2) * b, [a3, b3] = f(x + (h / 2) * u2, y + (h / 2) * v2), u3 = u + (h / 2) * a2, v3 = v + (h / 2) * b2, u4 = u + h * a3, v4 = v + h * b3, [a4, b4] = f(x + h * u3, y + h * v3);
        x += (h / 6) * (u + 2 * u2 + 2 * u3 + u4); y += (h / 6) * (v + 2 * v2 + 2 * v3 + v4); u += (h / 6) * (a + 2 * a2 + 2 * a3 + a4); v += (h / 6) * (b + 2 * b2 + 2 * b3 + b4); }
      else for (const p of P) { const h = p * pas; let [a, b] = f(x, y); u += (h / 2) * a; v += (h / 2) * b; x += h * u; y += h * v; [a, b] = f(x, y); u += (h / 2) * a; v += (h / 2) * b; } }
    return q; };
  S['15-energie'] = titre('energy of Mercury, 1 year') + R.axes + Lg(110, R.Y(0), 750, R.Y(0), clair, 4) + Ch(courbe(0), c[0], 5) + Ch(courbe(1), c[1], 6) + Ch(courbe(2), c[2], 5) + T(98, R.Y(0) + 10, '0', { ...E, s: 30 }) + T(98, R.Y(-0.4) + 10, '−0.4%', { ...E, s: 28 }) + halo(T(300, R.Y(0.14), 'Verlet, order 4: back to 0', { ...G, s: 32, c: bleu })) + halo(T(135, R.Y(-0.32), 'RK4: always down', { ...G, c: rouge, s: 32 })) + T(750, 515, '1 year', { ...E, s: 30 }) + bas('one force per day', 32, 565, { c: gris }); }

{ const l = [['Verlet', 0.69, bleu], ['RK4', 0.16, rouge], ['order 4', 0.002, vert]];
  S['16-duel'] = titre('2,000 forces per year, after 10 years') + l.map(([t, v, c], i) => T(230, 165 + i * 115, t, { ...E, c, s: 36 }) + Bx(250, 120 + i * 115, Math.max(3, v * 540), 70, c, 'none', 4) + T(268 + v * 540, 167 + i * 115, `${v}°`, { ...G, c, s: 36 })).join('') + bas('error on Mercury', 34, 520) + bas('same price for all three', 32, 568, { c: gris }); }

{ const ref = depart(), s = [depart(), depart()], m = [0, 0], q = [[], []];
  for (let i = 1; i <= 25000; i++) { avancer(2, ref, 1 / 2000, 8); [2000, 500].forEach((n, k) => { avancer(k, s[k], 1 / n, n / 250); m[k] = Math.max(m[k], angle(depuisSoleil(s[k], 1), depuisSoleil(ref, 1))); if (i % 100 === 0) q[k].push([i / 250, m[k]]); }); }
  const R = repere(0, 100, 0, 16, { x: 100, y: 95, l: 640, h: 380 });
  S['17-duree'] = titre('Mercury: RK4 leads, then loses') + R.axes + Ch(q[0].map((p) => R.p(...p)), bleu, 6) + Ch(q[1].map((p) => R.p(...p)), rouge, 6) + Lg(R.X(46), 475, R.X(46), R.Y(3.3), encre, 4, '12 9') + T(R.X(60), R.Y(9), 'RK4', { ...E, c: rouge, s: 36 }) + T(R.X(98), R.Y(4), 'Verlet', { ...E, c: bleu, s: 36 }) + T(88, R.Y(15) + 10, '15°', { ...E, s: 30 }) + T(88, R.Y(7) + 10, '7°', { ...E, s: 30 }) + T(R.X(46), 512, '46', { s: 30 }) + T(R.X(100), 512, '100 years', { ...E, s: 30 }) + bas('2,000 forces per year', 32, 565, { c: gris }); }

{ const l = [['Verlet', '2000', '7.1°', bleu], ['RK4', '2000', '15°', rouge], ['order 4', '2000', '0.07°', vert], ['DOP853', '2400', '0.0003°', violet]];
  const y = (i) => 185 + i * 88;
  S['18-choix'] = titre('Mercury after 100 years') + Bx(40, y(3) - 55, 720, 80, lilas, violet) + l.map(([a, b, d, c], i) => T(65, y(i), a, { ...G, c, s: 36 }) + T(740, y(i), d, { ...E, c, s: 36 })).join('') + bas('2,000 forces per year; DOP853: 2,400', 32, 560); }

{ S['19-energie-cachee'] = titre('RK4, 500 forces per year') + Bx(50, 100, 335, 340, menthe, vert) + Bx(415, 100, 335, 340, peche, rouge) + T(217, 155, 'whole system', { s: 32 }) + T(582, 155, 'Mercury alone', { s: 32 }) + T(217, 270, '0.02%', { c: vert, s: 60 }) + T(582, 270, '11%', { c: rouge, s: 60 }) + T(217, 380, 'looks fine', { c: vert, s: 32 }) + T(582, 380, 'orbit is wrong', { c: rouge, s: 32 }) + bas('energy gap after 100 years', 34, 500) + bas('Mercury: 0.2% of the total energy', 32, 555, { c: gris }); }

{ const k = 480, [cx, cy] = [530, 300], o = suite(0, 2 * Math.PI, 90, (u) => [cx + k * ORBITE.a * (ORBITE.e + Math.cos(u)), cy - k * ORBITE.a * Math.sqrt(1 - ORBITE.e ** 2) * Math.sin(u)]), i = 12, j = 14;
  S['20-place'] = titre('perfect energy, wrong place') + Ch(o, clair, 6) + soleil(cx, cy, 18) + Pt(...o[i], bleu, 14) + Pt(...o[j], rouge, 14) + coche(60, 180) + T(90, 190, 'energy', { ...G, c: vert, s: 34 }) + coche(60, 250) + T(90, 260, 'rotation', { ...G, c: vert, s: 34 }) + croix(60, 325, 14) + T(90, 337, 'place: 7.1° off', { ...G, c: rouge, s: 34 }) + T(o[i][0] + 14, o[i][1] - 24, 'true', { ...G, c: bleu, s: 30 }) + T(o[j][0] - 4, o[j][1] - 24, 'Verlet', { ...E, c: rouge, s: 30 }) + bas('Verlet, 2,000 forces per year, 100 years', 32, 560); }

{ const l = [['Mercury', 0.0061, gris], ['Venus', 0.0048, violet], ['Earth-Moon', 0.0022, bleu], ['Mars', 0.001, rouge]];
  S['21-jpl'] = titre('our program and JPL, in 2100') + l.map(([t, v, c], i) => T(270, 150 + i * 82, t, { ...E, c, s: 34 }) + Bx(290, 112 + i * 82, v * 58000, 54, c, 'none', 5) + T(306 + v * 58000, 151 + i * 82, `${v.toFixed(4)}°`, { ...G, c, s: 32 })).join('') + bas('four giants: under 0.0001°', 34, 530); }

{ const X = (v) => 90 + v * 50000;
  S['22-tolerance'] = titre('Mercury in 2100: change the setting') + Lg(90, 300, 750, 300, gris, 4) + [[0.01015, 'tolerance 10⁻¹¹', rouge, 0], [0.0061, 'tolerance 10⁻¹²', bleu, 0]].map(([v, t, c], i) => Pt(X(v), 300, c, 15) + T(X(v) + (i ? -20 : 30), i ? 385 : 225, t, { c, s: 32 }) + T(X(v) + (i ? -20 : 30), i ? 430 : 180, `${v.toFixed(4)}°`, { c, s: 38 })).join('') + T(90, 350, '0', { s: 30 }) + doubleFleche(X(0.0061) + 22, X(0.01015) - 22, 275, encre) + bas('gap with JPL: part of it was ours', 34, 530); }

{ const y = (i) => 175 + i * 95, l = [['Mercury', '0.0120°', 'under 0.0001°'], ['Venus', '0.0048°', '0.000002°'], ['Mars', '0.0011°', '0.000008°'], ['Earth-Moon', '0.0022°', '0.0046°']];
  S['23-relativite'] = titre('Newton, then with relativity') + l.map(([a, b, c], i) => (i === 3 ? Bx(40, y(i) - 52, 720, 78, peche, rouge) : '') + T(65, y(i), a, { ...G, s: 32 })).join('') + T(470, y(0), l[0][1], { ...E, s: 34 }) + T(740, y(0), l[0][2], { ...E, s: 34, c: vert }) + T(470, y(3), l[3][1], { ...E, s: 34 }) + T(740, y(3), l[3][2], { ...E, s: 34, c: rouge }) + Fl(490, y(1) - 12, 560, y(1) - 12, vert, 6) + coche(620, y(1) - 12) + Fl(490, y(2) - 12, 560, y(2) - 12, vert, 6) + coche(620, y(2) - 12) + bas('100 years, one date every 10 years', 32, 555, { c: gris }); }

{ // écart avec le JPL (DE441), Mercure : plus grand des relevés espacés de 10 jours, par tranche de 10 ans ; puis relevé unique tous les 10 ans
  const W = [0.0023, 0.0045, 0.0067, 0.0091, 0.0113, 0.0136, 0.0159, 0.018, 0.0205, 0.0226, 0.0251, 0.0273, 0.0296, 0.0319, 0.034, 0.0364, 0.0387, 0.0411, 0.0432, 0.0454, 0.0478, 0.05, 0.0525, 0.0545, 0.057, 0.0592, 0.0615, 0.0638, 0.066, 0.0683, 0.0706, 0.073, 0.0752, 0.0777, 0.0797, 0.082, 0.0844, 0.0864, 0.0891, 0.0912, 0.0933, 0.0959, 0.0979, 0.1003, 0.1026, 0.1049, 0.1072, 0.1097, 0.1115, 0.114];
  const D = [0.0023, 0.0007, 0.0065, 0.0015, 0.0097, 0.0025, 0.0114, 0.004, 0.012, 0.0061, 0.0118, 0.009, 0.0112, 0.0131, 0.0104, 0.0187, 0.0096, 0.026, 0.0089, 0.0349, 0.0084, 0.0447, 0.0083, 0.0536, 0.0085, 0.0593, 0.0094, 0.0603, 0.0109, 0.0572, 0.0133, 0.0513, 0.0167, 0.0446, 0.0216, 0.038, 0.0283, 0.0321, 0.0373, 0.0272, 0.0488, 0.0232, 0.0632, 0.0202, 0.0798, 0.0182, 0.0966, 0.0171, 0.11, 0.0171];
  const R = repere(0, 500, 0, 0.12, { x: 110, y: 95, l: 640, h: 380 });
  S['24-seuil'] = titre('Mercury: gap with JPL') + R.axes + Lg(110, R.Y(0.1), 750, R.Y(0.1), encre, 4, '12 9') + Lg(R.X(440), 475, R.X(440), R.Y(0.1), encre, 4, '12 9') + Ch(W.map((v, i) => R.p(10 * i + 5, v)), rouge, 7) + D.map((v, i) => Pt(...R.p(10 * i + 10, v), bleu, 7)).join('') + T(98, R.Y(0.1) + 10, '0.1°', { ...E, s: 30 }) + T(98, R.Y(0) + 6, '0', { ...E, s: 30 }) + T(R.X(12), R.Y(0.084), 'line: every 10 days', { ...G, c: rouge, s: 30 }) + T(R.X(12), R.Y(0.068), 'dots: every 10 years', { ...G, c: bleu, s: 30 }) + T(R.X(440), 512, '440', { s: 32 }) + T(R.X(200), 512, '200', { s: 30 }) + bas('years after 2000, Newton only', 32, 565); }

{ const l = [['150 km', '185 years', rouge], ['1.5 km', '18,500 years', violet], ['15 m', '1.8 million years', bleu]];
  S['25-retard'] = titre('Earth: a wrong orbit size') + T(180, 125, 'size error', { c: gris, s: 32 }) + T(570, 125, '0.1° reached after', { c: gris, s: 32 }) + l.map(([a, b, c], i) => boite(50, 155 + i * 110, 260, 84, a, c, '#fff', 38) + Fl(325, 197 + i * 110, 395, 197 + i * 110, c, 6) + T(410, 210 + i * 110, b, { ...G, c, s: 38 })).join('') + bas('100 times better: 100 times longer', 34, 545); }

{ const R = repereLog(0, 105, 1, 1e12, { lx: false, ly: true, z: { x: 150, y: 95, l: 590, h: 380 } });
  S['26-chaos'] = titre('shape of the Earth’s orbit') + R.axes + Ch([R.p(0, 15), R.p(60, 15e6)], rouge, 7) + Ch([R.p(60, 15e6), R.p(100, 15e10)], rouge, 4, '6 14') + Lg(R.X(60), R.Y(1), R.X(60), R.Y(3e9), encre, 4, '12 9') + T(R.X(60), R.Y(8e9), 'asteroids stop it', { ...E, s: 32 }) + Lg(150, R.Y(1.5e11), 740, R.Y(1.5e11), encre, 4, '12 9') + Pt(...R.p(0, 15), rouge, 11) + Pt(...R.p(10, 150), rouge, 11) + T(R.X(0) + 26, R.Y(15) + 20, '15 m', { ...G, c: rouge, s: 32 }) + T(R.X(10) + 26, R.Y(150) + 14, '150 m', { ...G, c: rouge, s: 32 }) + T(R.X(83), R.Y(2e4), '× 10 every', { c: rouge, s: 30 }) + T(R.X(83), R.Y(2e4) + 40, '10 million years', { c: rouge, s: 30 }) + T(R.X(48), R.Y(1.5e11) - 14, '150 million km', { s: 32 }) + T(R.X(60), 512, '60', { s: 30 }) + T(R.X(100), 512, '100', { s: 30 }) + bas('million years (Laskar)', 32, 565); }

{ S['27-deux-horizons'] = titre('place is lost before shape') + Bx(45, 100, 345, 370, ciel, bleu) + Bx(410, 100, 345, 370, menthe, vert) + T(217, 155, 'place on the orbit', { c: bleu, s: 32 }) + T(582, 155, 'shape of the orbit', { c: vert, s: 32 }) + `<ellipse cx="217" cy="270" rx="90" ry="78" fill="none" stroke="${clair}" stroke-width="6"/>` + soleil(217, 270, 13) + Pt(217 + 90 * Math.cos(0.7), 270 - 78 * Math.sin(0.7), bleu, 13) + `<ellipse cx="582" cy="270" rx="100" ry="70" fill="none" stroke="${vert}" stroke-width="7"/><ellipse cx="590" cy="270" rx="82" ry="80" fill="none" stroke="${gris}" stroke-width="4" stroke-dasharray="10 8"/>` + soleil(582, 270, 13) + T(217, 425, 'error adds up', { s: 32 }) + T(582, 425, 'error multiplies', { s: 32 }) + bas('two questions, two horizons', 34, 545); }

{ const X = (v) => 270 + (v / 1000) * 430;
  S['28-reponse'] = titre('how long under 0.1°?') + [['Mercury', 440, rouge, 'Newton'], ['7 others', 1000, bleu, 'Newton'], ['all 8', 1000, vert, 'relativity']].map(([t, v, c, m], i) => T(255, 150 + i * 110, t, { ...E, c, s: 36 }) + T(255, 184 + i * 110, m, { ...E, c: gris, s: 28 }) + Bx(270, 118 + i * 110, X(v) - 270, 66, c, 'none', 5) + (v === 1000 ? Fl(X(v), 151 + i * 110, X(v) + 60, 151 + i * 110, c, 9) : T(X(v) + 16, 163, '440 years', { ...G, c, s: 36 }))).join('') + Lg(X(1000), 100, X(1000), 450, encre, 4, '12 9') + T(X(1000), 490, '1,000 years: end of the test', { ...E, s: 30 }) + bas('start: 1 January 2000', 32, 555, { c: gris }); }

export default S;
