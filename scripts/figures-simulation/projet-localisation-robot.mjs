import fs from 'node:fs';
import { encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, boite, croix, coche, doubleFleche, halo } from './outils.mjs';

// Couleurs : vrai trajet en gris foncé, roues en rouge brique, gyroscope en violet, balises en vert, estimation des filtres en bleu.
const D = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/projet-localisation-robot.json', import.meta.url), 'utf8'));
const S = {}, I = D.images, B = [[0, 0], [12, 0], [12, 8], [0, 8]];
const E = { a: 'end' }, G = { a: 'start' };
const titre = (t, s = 37) => T(400, 54, t, { s });
const bas = (t, s = 34, y = 574, o = {}) => T(400, y, t, { s, ...o });
const n = (v, d = 2) => v.toFixed(d).replace('-', '−');
/** Une ligne de textes : [x, y, texte, couleur, ancre]. */
const L = (mots, z = 28, g0 = gris) => `<text font-size="${z}" font-weight="700" text-anchor="middle" fill="${g0}">${mots.map(([x, y, m, c, a]) => `<tspan x="${x.toFixed(1)}" y="${y.toFixed(1)}"${c ? ` fill="${c}"` : ''}${a ? ` text-anchor="${a}"` : ''}>${m}</tspan>`).join('')}</text>`;
const balise = (x, y, c = vert, k = 13) => Pt(x, y, c, k) + `<circle cx="${x}" cy="${y}" r="${k + 8}" fill="none" stroke="${c}" stroke-width="4"/>`;
/** Le hall vu de dessus, 12 m sur 8 m ; k pixels par mètre. */
const hall = (x0 = 88, y0 = 96, k = 52) => { const X = (x) => x0 + x * k, Y = (y) => y0 + (8 - y) * k, p = ([x, y]) => [X(x), Y(y)];
  return { X, Y, p, k, murs: Bx(x0, y0, 12 * k, 8 * k, '#fff', gris, 4), balises: (qui = [0, 1, 2, 3]) => B.map((b, i) => balise(...p(b), qui.includes(i) ? vert : clair)).join('') }; };
/** Robot vu de dessus, tourné de `a` radians. */
const robot = (x, y, a, c = bleu, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((-a * 180) / Math.PI).toFixed(1)}) scale(${k})"><rect x="-34" y="-26" width="68" height="52" rx="12" fill="${c}"/><rect x="-14" y="-38" width="28" height="12" rx="3" fill="${encre}"/><rect x="-14" y="26" width="28" height="12" rx="3" fill="${encre}"/><path d="M12 -14L28 0L12 14Z" fill="#fff"/></g>`;
const ellipse = (H, c, P, f = 1, coul = bleu, e = 5) => { const [a, b, , d] = P.map((v) => v / 1e4), m = (a + d) / 2, q = Math.hypot((a - d) / 2, b), t = Math.atan2(2 * b, a - d) / 2, [g, h] = [Math.sqrt(5.991 * (m + q)) * f, Math.sqrt(5.991 * (m - q)) * f];
  return Ch(suite(0, 2 * Math.PI, 60, (u) => H.p([c[0] + g * Math.cos(u) * Math.cos(t) - h * Math.sin(u) * Math.sin(t), c[1] + g * Math.cos(u) * Math.sin(t) + h * Math.sin(u) * Math.cos(t)])), coul, e); };
const fin = (t) => t[59];
/** Tableau : [nom, couleur, valeurs…], colonnes en x. */
const table = (lignes, xs, y0, pas, z = 34) => lignes.map(([nom, c, ...v], i) => L([[45, y0 + i * pas, nom, c, 'start'], ...v.map((q, j) => [xs[j], y0 + i * pas, q, c, 'end'])], z)).join('');
/** Barres horizontales de 0 à 100 %, avec la barre des 95 % demandés. */
const barres = (lignes, { x = 330, l = 330, y = 120, pas = 82, seuil = 95, nomSeuil = 'required 95%' } = {}) => L(lignes.flatMap(([nom, v, c], i) => [[x - 16, y + i * pas + 38, nom, c, 'end'], [x + l + 14, y + i * pas + 38, `${v}%`, c, 'start']]), 30) + lignes.map(([nom, v, c], i) => Bx(x, y + i * pas, l, 52, '#eef2f8', 'none', 6) + Bx(x, y + i * pas, (l * v) / 100, 52, c, 'none', 6)).join('')
  + Lg(x + (l * seuil) / 100, y - 12, x + (l * seuil) / 100, y + (lignes.length - 1) * pas + 64, encre, 4, '12 9') + T(x + (l * seuil) / 100, y + (lignes.length - 1) * pas + 98, nomSeuil, { s: 28 });

{ const H = hall(30, 110, 46), pt = (q, c) => Pt(...H.p(q), c, 16);
  S['01-trois-avis'] = titre('one robot, three answers') + H.murs + H.balises() + Pt(...H.p([6, 1.5]), gris, 11) + T(H.X(5.7), H.Y(1.5) + 10, 'start', { ...E, c: gris, s: 32 }) + pt(fin(I.roues), rouge) + pt(fin(I.gyro), violet) + pt(I.balises, vert) + T(H.X(13.4) + 24, H.Y(6.25) + 10, 'wheels', { ...G, c: rouge }) + T(H.X(8.72) - 24, H.Y(5.77) + 10, 'gyroscope', { ...E, c: violet }) + T(H.X(10.11) - 24, H.Y(2.48) + 10, 'beacons', { ...E, c: vert }) + bas('after 60 s, which one do you believe?'); }

{ const x = 400;
  S['02-regle'] = titre('30 cm of room on each side') + Bx(60, 110, 90, 370, '#c3ccd9', 'none', 4) + Bx(650, 110, 90, 370, '#c3ccd9', 'none', 4) + robot(x, 300, Math.PI / 2, bleu, 3) + doubleFleche(156, 278, 420, vert) + doubleFleche(522, 644, 420, vert) + L([[216, 395, '0.30 m', vert], [584, 395, '0.30 m', vert]], 30) + doubleFleche(156, 644, 150, encre) + halo(T(400, 138, 'aisle 1.40 m', { s: 32 })) + T(400, 460, 'robot 0.80 m', { c: bleu, s: 32 }) + bas('rule: under 0.30 m, 95% of the time', 35, 552); }

{ const H = hall(), v = I.vrai, seg = (a, b, c, e) => Ch(v.slice(a, b + 1).map(H.p), c, e);
  S['03-tournee'] = titre('one round, three incidents') + H.murs + T(H.X(2.9), H.Y(4.5), '2. three beacons', { ...G, c: violet, s: 30 }) + T(H.X(2.9), H.Y(3.8), 'covered', { ...G, c: violet, s: 30 }) + Ch(v.map(H.p), gris, 5) + seg(25, 39, violet, 9) + seg(14, 18, rouge, 12) + H.balises([0, 1, 3]) + balise(...H.p([10.5, 8])) + Fl(H.X(12) - 24, H.Y(8), H.X(10.5) + 26, H.Y(8), encre) + Pt(...H.p([6, 1.5]), encre, 11) + T(H.X(6), H.Y(1.75) - 6, 'start', { s: 30 })
    + T(H.X(9.7), H.Y(4.7), '1. oil', { ...E, c: rouge, s: 32 }) + T(H.X(10.15), H.Y(7.05), '3. trolley', { s: 32 }) + bas('nobody tells the filters when, or where', 34); }

S['04-verite'] = titre('two different worlds') + Bx(35, 95, 350, 385, '#f1f5fb', gris) + Bx(415, 95, 350, 385, ciel, bleu) + T(210, 145, 'made-up truth', { s: 34 }) + T(590, 145, 'inside the filter', { s: 34, c: bleu }) + L([[210, 205, '10 small steps'], [210, 255, 'uneven speed'], [210, 305, 'worn wheels'], [210, 355, 'oil, covers'], [210, 405, 'pushed beacon']], 31, encre) + L([[590, 205, '1 step per second'], [590, 255, 'constant speed'], [590, 305, 'perfect wheels'], [590, 355, 'no such equation'], [590, 405, 'fixed map']], 31, bleu) + bas('otherwise, the test proves little', 35, 548);

{ const [x, y] = [330, 330], a = 0.5;
  S['05-etat'] = titre('four numbers for one robot') + Fl(80, 490, 740, 490, gris, 5) + Fl(80, 490, 80, 100, gris, 5) + Lg(x, y, x, 490, clair, 5, '12 9') + Lg(x, y, 80, y, clair, 5, '12 9') + Lg(x, y, x + 220, y, gris, 4, '12 9') + Fl(x, y, x + 200 * Math.cos(a), y - 200 * Math.sin(a), bleu, 7) + robot(x, y, a) + Ch(suite(0, a, 20, (u) => [x + 150 * Math.cos(u), y - 150 * Math.sin(u)]), violet, 6) + T(x + 180, y - 34, 'θ', { ...G, c: violet, s: 42 }) + T(x, 530, 'x (m)', { s: 34 }) + T(66, y + 12, 'y', { ...E, s: 40 }) + boite(490, 385, 270, 76, 'gyro bias b', violet, lilas, 32) + bas('place, heading, and a hidden fault', 35, 578); }

{ const c = (r, u) => [400 + r * Math.cos(u), 660 - r * Math.sin(u)], a0 = 2.1, a1 = 1.04, arc = (r, k, e) => Ch(suite(a0, a1, 40, (u) => c(r, u)), k, e);
  S['06-roues'] = titre('two wheels, one step') + arc(480, rouge, 7) + arc(360, rouge, 7) + arc(420, bleu, 5) + robot(...c(420, a0), a0 - Math.PI / 2) + robot(...c(420, a1), a1 - Math.PI / 2) + T(400, 150, 'left wheel 0.6 m', { c: rouge, s: 32 }) + T(400, 366, 'right wheel 0.4 m', { c: rouge, s: 32 }) + T(400, 287, 'forward 0.5 m', { c: bleu, s: 32 }) + bas('gyroscope: how much it turns', 35, 520, { c: violet }) + bas('wheels: how far it goes', 35, 570, { c: rouge }); }

S['07-bruits'] = titre('each sensor has its own fault') + [['wheel', '1 cm per s', 'worn by 1%', rouge], ['gyroscope', '0.3° per s', 'bias 0.5° per s', violet], ['beacon, distance', '0.2 m', 'none', vert], ['beacon, direction', '3°', 'none', vert]].map(([a, b, c, k], i) => Bx(30, 165 + i * 82, 740, 66, i % 2 ? '#fff' : '#f1f5fb', 'none', 8) + L([[45, 210 + i * 82, a, k, 'start'], [440, 210 + i * 82, b, k], [650, 210 + i * 82, c, k]], 30)).join('') + T(440, 135, 'random', { s: 30, c: gris }) + T(650, 135, 'fixed', { s: 30, c: gris }) + bas('standard deviations, all invented', 34, 550);

{ const [x, y] = [190, 400], b = [650, 150], a = 0.35, u = Math.atan2(y - b[1], b[0] - x);
  S['08-balise'] = titre('what a beacon gives') + Lg(x, y, ...b, vert, 6, '16 10') + Fl(x, y, x + 330 * Math.cos(a), y - 330 * Math.sin(a), bleu, 6) + Ch(suite(a, u, 20, (w) => [x + 220 * Math.cos(w), y - 220 * Math.sin(w)]), vert, 7) + robot(x, y, a) + balise(...b) + T(395, 220, 'distance d', { ...E, c: vert, s: 36 }) + T(418, 296, 'α', { ...G, c: vert, s: 42 }) + T(500, 390, 'heading of the robot', { c: bleu, s: 30 }) + bas('α is measured from the heading', 35, 540); }

{ const H = hall(40, 110, 44), t = (v, c, d) => Ch(v.map(H.p), c, 6, d);
  S['09-contradiction'] = titre('small faults add up') + H.murs + H.balises() + t(I.roues, rouge) + t(I.gyro, violet) + Pt(...H.p(fin(I.roues)), rouge, 15) + Pt(...H.p(fin(I.gyro)), violet, 15) + Pt(...H.p([6, 1.5]), encre, 12) + T(H.X(12.9), H.Y(7.35), 'wheels', { ...G, c: rouge, s: 32 }) + T(H.X(6.6), H.Y(4.6), 'gyroscope', { c: violet, s: 32 }) + T(H.X(6), H.Y(1.75) - 6, 'start', { s: 30 }); }

{ const H = hall(), v = I.ekf, P = [99.5, 0, 0, 129];
  const f = [[2.6, 1], [5.6, 1.7], [9.2, 2.6]];
  S['10-predire'] = titre('no beacon: the doubt grows') + f.map(([a, k], i) => `<ellipse cx="${100 + a * 60}" cy="310" rx="${38 * k * 0.8}" ry="${46 * k}" fill="${ciel}" stroke="${bleu}" stroke-width="5"/>` + Pt(100 + a * 60, 310, bleu, 10) + (i ? Fl(100 + f[i - 1][0] * 60 + 14, 310, 100 + a * 60 - 14, 310, bleu, 5) : '')).join('') + T(256, 470, '1 s', { s: 32 }) + T(436, 470, '2 s', { s: 32 }) + T(652, 470, '3 s', { s: 32 }) + bas('each step adds its noise Q', 35, 552); }

{ const H = hall(60, 100, 48), v = I.ekf;
  S['11-corriger'] = titre('the EKF, first 25 seconds') + H.murs + H.balises() + Ch(v.slice(0, 25).map(H.p), bleu, 6) + [0, 9, 17, 24].map((k) => Pt(...H.p(v[k]), bleu, 12)).join('') + L([[H.X(6.38), H.Y(1.52) - 22, '1 s'], [H.X(9.7), H.Y(2.41) - 14, '10 s', '', 'end'], [H.X(9.8), H.Y(6.05) - 20, '18 s'], [H.X(6.2), H.Y(6.1) + 14, '25 s']], 28, bleu) + bas('8 numbers read, 4 numbers corrected', 35, 556); }

{ const c = [400, 290], g = Math.PI / 180, p = (u, r = 160) => [c[0] + r * Math.cos(u), c[1] - r * Math.sin(u)], a = 178 * g, b = -179 * g;
  S['12-angle'] = titre('real gap: 3°. Plain subtraction: −357°', 34) + `<circle cx="400" cy="290" r="160" fill="none" stroke="${clair}" stroke-width="5"/>` + Ch(suite(178 * g, -179 * g, 80, (u) => p(u, 120)), rouge, 6) + Fl(...c, ...p(a), bleu, 6) + Fl(...c, ...p(b), vert, 6) + T(225, 262, 'expected 178°', { ...E, c: bleu, s: 28 }) + T(225, 330, 'read −179°', { ...E, c: vert, s: 28 }) + T(575, 300, 'wrong way', { ...G, c: rouge, s: 32 }) + L([[60, 510, 'wrapped gap: 100% under 0.30 m', vert, 'start'], [60, 556, 'plain subtraction: 14%', rouge, 'start']], 34); }

{ const R = repere(0, 60, -1.2, 1.8, { x: 110, y: 100, l: 640, h: 360 }), t = [1, 10, 18, 25, 60], b = [0.1, 0.82, 0.85, 0.75, 0.75], m = [0.98, 0.36, 0.22, 0.19, 0.18];
  S['13-biais'] = titre('the filter learns the gyro bias') + R.axes + Lg(110, R.Y(I.biais_vrai), 750, R.Y(I.biais_vrai), gris, 5, '14 10') + t.map((k, i) => Lg(R.X(k), R.Y(b[i] - m[i]), R.X(k), R.Y(b[i] + m[i]), bleu, 6) + Pt(...R.p(k, b[i]), bleu, 13)).join('') + T(745, R.Y(0.2), 'true bias 0.7', { ...E, c: gris, s: 32 }) + L([-1, 0, 1].map((v) => [98, R.Y(v) + 10, n(v, 0), '', 'end'])) + L([[R.X(10), 497, '10'], [R.X(30), 497, '30'], [R.X(58), 497, '60 s']]) + bas('degrees per second, 95% margin', 34, 562); }

{ let g = 2026; const u = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }, z = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
  const pts = Array.from({ length: 140 }, () => [z(), z()]).filter((q) => Math.hypot(...q) < 2.6);
  S['14-nuage'] = titre('1000 possible robots') + [[140, 62, 5], [400, 78, 5]].map(([x, s, k], i) => pts.map(([a, b]) => { const d = Math.hypot(a - 0.5, b - 0.3), w = i ? Math.exp(-3 * d * d) : 0.35; return Pt(x + s * a * (i ? 0.95 : 0.8), 290 + s * b * 0.95, i && w < 0.05 ? '#c9d6ea' : bleu, Math.max(3, i ? 13 * Math.sqrt(w) : k)); }).join('')).join('') + pts.slice(0, 70).map(([a, b]) => Pt(660 + 36 * a, 268 + 36 * b, bleu, 7)).join('') + T(140, 495, 'move', { s: 34 }) + T(400, 495, 'weigh', { s: 34 }) + T(660, 495, 'copy', { s: 34 }) + bas('same start, same readings as the EKF', 34, 562); }

{ const d = D.duel.calme;
  S['15-calme'] = titre('calm round: time under 0.30 m') + barres([['wheels', d.roues.sous30, rouge], ['gyroscope', d.gyro.sous30, violet], ['beacons alone', d.balises.sous30, vert], ['mixture', d.mele.sous30, encre], ['EKF', d.ekf.sous30, bleu]]); }

{ const H = hall();
  S['16-balises'] = titre('three beacons hidden for 15 s') + H.murs + H.balises([0]) + [[12, 0], [12, 8], [0, 8]].map((b) => croix(...H.p(b), 24)).join('') + Lg(...H.p([0.35, 0.5]), ...H.p([4.4, 6.1]), vert, 5, '14 10') + robot(H.X(4.9), H.Y(6.85), Math.PI) + T(H.X(7.5), H.Y(4.2), 'covered', { c: rouge, s: 32 }) + T(H.X(1.2), H.Y(0.3), 'the only one left', { ...G, c: vert, s: 32 }) + bas('where will the estimated path go?'); }

{ const c = [400, 300], R = 170, q = [0.35, 1.75, 3.5, 5.0];
  S['17-une-balise'] = titre('one reading, the same everywhere') + `<circle cx="400" cy="300" r="${R}" fill="none" stroke="${clair}" stroke-width="6"/>` + q.map((u) => { const [x, y] = [c[0] + R * Math.cos(u), c[1] - R * Math.sin(u)]; return Lg(...c, x, y, vert, 5, '12 9') + robot(x, y, u + Math.PI / 2, bleu, 0.85); }).join('') + balise(...c) + bas('same distance, same direction seen', 35, 556); }

{ const h = (v) => 440 - v * 3.1, a = D.une_roue, l = [['no watch', a.ekf, rouge, 210], ['with watch', a.complet, bleu, 580]];
  S['18-glissement'] = titre('a wheel spins on oil') + Lg(50, 440, 750, 440, gris, 4) + l.map(([t, v, c, x]) => Bx(x - 115, h(v.sous30), 100, v.sous30 * 3.1, c, 'none', 5) + Bx(x + 15, h(v.ellipse), 100, Math.max(3, v.ellipse * 3.1), c, 'none', 5) + L([[x - 65, h(v.sous30) - 12, `${n(v.sous30, 0)}%`, c], [x + 65, h(v.ellipse) - 12, `${v.ellipse}%`, c]], 34) + L([[x - 65, 476, '&lt; 0.30 m'], [x + 75, 476, 'in ellipse']], 28, gris) + T(x, 528, t, { c, s: 34 })).join('') + bas('seconds 16 to 25, 200 rounds', 30, 578, { c: gris }); }

{ const R = repere(0, 3.1, 0, 0.62, { x: 110, y: 95, l: 640, h: 360 }), q = D.pousse, c = (k, coul) => Ch(q.map((v) => R.p(v.m, v[k].p95)), coul, 6) + q.map((v) => Pt(...R.p(v.m, v[k].p95), coul, 12)).join('');
  S['19-porte'] = titre('a small push gets through the gate') + R.axes + c('sans', rouge) + c('avec', bleu) + T(R.X(2.15), R.Y(0.5), 'no gate', { ...E, c: rouge }) + T(R.X(2.95), R.Y(0.155), 'gate', { ...E, c: bleu }) + L([0, 0.3, 0.6].map((v) => [98, R.Y(v) + 10, n(v, 1), '', 'end'])) + L([[R.X(1), 492, '1'], [R.X(2), 492, '2'], [R.X(2.95), 492, '3 m']]) + T(400, 530, 'push of beacon 3', { s: 30, c: gris }) + bas('error in m, exceeded 5% of the time', 32, 578); }

{ const c = (x, r1, r2, k, f) => `<ellipse cx="${x}" cy="280" rx="${r1}" ry="${r2}" fill="${f}" stroke="${k}" stroke-width="6"/>`;
  S['20-trop-sur'] = titre('sure of itself, and lost') + Bx(35, 95, 350, 385, '#fff', rouge) + Bx(415, 95, 350, 385, '#fff', bleu) + c(120, 38, 32, rouge, peche) + c(520, 85, 110, bleu, ciel) + Pt(120, 280, rouge, 9) + Pt(520, 280, bleu, 9) + Pt(300, 280, encre, 14) + Pt(575, 330, encre, 14) + croix(212, 280) + coche(700, 285) + T(210, 145, 'bias ignored', { c: rouge }) + T(590, 145, 'bias learned', { c: bleu }) + T(300, 335, 'truth', { s: 30 }) + T(210, 440, 'refuses good readings', { c: rouge, s: 28 }) + T(590, 440, 'accepts them', { c: bleu, s: 28 }) + bas('the gate trusts the ellipse', 35, 548); }

{ const d = D.duel.tour;
  const l = [['beacons alone', d.balises, vert], ['plain EKF', d.ekf, gris], ['sorted mixture', d.trie, encre], ['1000 particles', d.nuage, bleu], ['full EKF', d.complet, bleu]], [x, w, y, h] = [290, 230, 150, 74], k = x + w * 0.95;
  S['21-incidents'] = titre('three incidents, five methods') + L([[x + w / 2, 118, 'under 0.30 m'], [685, 118, 'worst error']], 28) + L(l.flatMap(([t, v, c], i) => [[x - 14, y + i * h + 34, t, c, 'end'], [x + w + 14, y + i * h + 34, `${v.sous30}%`, c, 'start'], [735, y + i * h + 34, `${n(v.pire, 1)} m`, c, 'end']]), 30)
    + l.map(([, v, c], i) => Bx(x, y + i * h, w, 46, '#eef2f8', 'none', 6) + Bx(x, y + i * h, (w * v.sous30) / 100, 46, c, 'none', 6)).join('') + Lg(k, y - 12, k, y + 4 * h + 58, '#fff', 8) + Lg(k, y - 12, k, y + 4 * h + 58, encre, 4, '12 9') + T(k, y + 4 * h + 92, 'required 95%', { s: 28 }); }

{ const r2 = Math.sqrt(5.991), p = D.soixante_tournees.normalisees;
  S['22-ellipse'] = titre('the ellipse must catch 95%') + `<ellipse cx="400" cy="295" rx="${70 * r2}" ry="${70 * r2}" fill="${ciel}" stroke="${bleu}" stroke-width="6"/>` + p.map(([a, b]) => Pt(400 + 70 * a, 295 - 70 * b, Math.hypot(a, b) < r2 ? bleu : rouge, 9)).join('') + bas(`60 calm rounds: ${D.soixante_tournees.dedans} errors inside`, 35, 552); }

{ const h = (v) => 420 - v * 190, g = [[215, '8 mm', 0.99, 1.39], [575, '15 mm', 0.98, 1.03]];
  S['23-juger'] = titre('two checks, two verdicts') + Lg(60, 420, 740, 420, gris, 4) + g.map(([x, t, a, b]) => Bx(x - 115, h(a), 100, a * 190, vert, 'none', 5) + Bx(x + 15, h(b), 100, b * 190, violet, 'none', 5) + L([[x - 65, h(a) - 16, n(a), vert], [x + 65, h(b) - 16, n(b), violet]], 34) + T(x, 462, `wheels set to ${t}`, { s: 30 })).join('') + Lg(60, h(1), 740, h(1), encre, 4, '12 9') + T(400, 512, 'innovations', { ...E, c: vert, s: 32 }) + T(440, 512, 'true error', { ...G, c: violet, s: 32 }) + bas('1 = as promised', 34, 562); }

{ const H = hall(150, 110, 42);
  S['24-aveugle'] = titre('the whole map is 0.5 m off') + H.murs + B.map((b) => balise(...H.p(b), clair) + balise(H.X(b[0]) + 40, H.Y(b[1]))).join('') + robot(H.X(5), H.Y(4), 0, clair) + robot(H.X(5) + 78, H.Y(4), 0) + T(H.X(4.2) - 10, H.Y(4) + 12, 'believed', { ...E, c: gris, s: 32 }) + T(H.X(8.2), H.Y(4) + 12, 'true', { ...G, c: bleu, s: 32 }) + L([[60, 510, 'innovations: 1.00, all is well', vert, 'start'], [60, 556, 'truth in the ellipse: 0%', rouge, 'start']], 34); }

{ const h = (v) => 440 - v * 3.1, b = (x, v, c, t) => Bx(x - 75, h(v), 150, v * 3.1, c, 'none', 6) + T(x, h(v) + 46, `${v}%`, { c: '#fff', s: 38 }) + T(x, 482, t, { s: 32 });
  const m = D.mille;
  S['25-apres'] = titre('truth inside the 95% ellipse') + Lg(40, 440, 760, 440, gris, 4) + b(155, m.avant.ellipse, bleu, 'before the push') + b(400, m.apres.ellipse, rouge, 'after the push') + b(645, m.ellipse['58-60'], rouge, 'last 3 seconds') + Lg(40, h(95), 760, h(95), encre, 4, '12 9') + T(400, h(95) - 14, 'promised 95%', { s: 30 }) + bas('1000 rounds, full EKF', 32, 552, { c: gris }); }

{ const k = 330, X = (x) => 400 + (x - 9.95) * k * 2, Y = (y) => 290 - (y - 2.42) * k * 2, c = fin(I.ekf), v = fin(I.vrai);
  S['26-reponse'] = titre('zoom on the last second') + `<circle cx="${X(c[0])}" cy="${Y(c[1])}" r="${0.16 * k * 2}" fill="${ciel}" stroke="${bleu}" stroke-width="5"/>` + Pt(X(c[0]), Y(c[1]), bleu, 14) + Pt(X(v[0]), Y(v[1]), encre, 14) + Pt(X(I.balises[0]), Y(I.balises[1]), vert, 14) + T(X(c[0]) + 6, Y(c[1]) + 50, 'EKF', { ...G, c: bleu, s: 32 }) + T(X(v[0]) + 26, Y(v[1]) - 26, 'truth', { s: 32 }) + T(X(I.balises[0]) + 24, Y(I.balises[1]) + 10, 'beacons', { ...G, c: vert, s: 32 }) + doubleFleche(X(c[0]), X(c[0]) + 0.16 * k * 2, 440, bleu) + T(X(c[0]) + 53, 485, '0.16 m', { c: bleu, s: 32 }) + bas('x = 9.97 m, y = 2.40 m', 36, 556); }

{ const l = (y, a, b, c, f) => T(45, y + 12, a, { ...G, s: 33 }) + Fl(400, y, 455, y, c) + boite(465, y - 38, 300, 76, b, c, f, 31);
  S['27-choisir'] = titre('which method for which hall?') + l(150, 'beacons always seen', 'mixture', encre, '#f1f5fb') + l(255, 'slips, hidden beacons', 'full EKF', bleu, ciel) + l(360, 'gyroscope fails', 'full EKF: 55%', rouge, peche) + l(465, 'unknown start', 'no gate at first', violet, lilas) + bas('a new incident calls for a new test', 34, 565); }

export default S;
