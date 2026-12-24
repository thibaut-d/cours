import fs from 'node:fs';
import { r, encre, bleu, ciel, T, Lg, Bx, Pt, Ch, Fl, boite, repere, suite, gris, clair, vert, rouge, violet, menthe, peche, lilas, croix, coche, cercle as rond } from './outils.mjs';
import { contraintes } from '../../src/lib/simulateurs/lecons/mecanique-des-solides.ts';

// Couleurs : forces et valeurs les plus fortes en rouge, traction (contrainte normale) en vert, cisaillement en violet,
// métal, déformations et calcul en bleu. Nombres : src/lib/simulateurs/references/mecanique-des-solides.json.
const ref = JSON.parse(fs.readFileSync(new URL('../../src/lib/simulateurs/references/mecanique-des-solides.json', import.meta.url)));
const L = ref.lecon, F = {};
const S = { a: 'start' }, D = { a: 'end' };
const titre = (t, s = 40) => T(400, 58, t, { s });
const Pg = (pts, f, b = 'none', e = 3) => `<path d="M${pts.map((p) => `${r(p[0])} ${r(p[1])}`).join('L')}Z" fill="${f}" stroke="${b}" stroke-width="${e}" stroke-linejoin="round"/>`;
const tirets = (pts, c = gris, e = 4) => Ch([...pts, pts[0]], c, e, '12 10');
const cercle = (x, y, R, f, b, e = 5) => `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}" fill="${f}" stroke="${b}" stroke-width="${e}"/>`;
const en = (v, d = 1) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
/** Un seul élément texte pour plusieurs étiquettes [x, y, texte]. */
const cases = (l, s, c) => `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${l.map(([x, y, v]) => `<tspan x="${r(x)}" y="${r(y)}">${v}</tspan>`).join('')}</text>`;
const metal = '#eef1f6';
/** Plaque trouée centrée en (400 ; cy), échelle k pixels par mm, avec trois flèches de force à chaque bout. */
const plaque = (cy, k, R = 10) => Bx(400 - 100 * k, cy - 50 * k, 200 * k, 100 * k, metal, encre, 0) + cercle(400, cy, R * k, '#fff', encre) +
  [-32, 0, 32].map((y) => Fl(400 + 100 * k + 6, cy + y * k, 400 + 100 * k + 76, cy + y * k, rouge) + Fl(400 - 100 * k - 6, cy + y * k, 400 - 100 * k - 76, cy + y * k, rouge)).join('');

F['01-plaque'] = titre('where, and does it hold?') + plaque(300, 2.6) + T(400, 135, '200 mm × 100 mm, 10 mm thick', { s: 34 }) + T(440, 310, 'hole, 20 mm', { ...S, s: 32 }) +
  T(400, 505, '60 kN on each side', { c: rouge, s: 38 }) + T(400, 560, 'steel S235', { c: gris });

{ // partager la force
  const barre = (y, h, a, s, c) => Bx(120, y - h / 2, 330, h, metal, encre, 0) + Pg([[450, y - h / 2], [486, y - h / 2 - 22], [486, y + h / 2 - 22], [450, y + h / 2]], c, encre) + Fl(114, y, 40, y, rouge) + Fl(496, y - 10, 575, y - 10, rouge) + T(285, y + 12, a) + T(600, y + 4, s, { ...S, c: encre, s: 44 });
  F['02-contrainte'] = titre('share the force over the cut') + barre(190, 74, '1,000 mm²', '60 MPa', peche) + barre(390, 148, '2,000 mm²', '30 MPa', peche) + T(536, 135, '60 kN', { c: rouge, s: 32 }) + T(536, 330, '60 kN', { c: rouge, s: 32 }) + T(400, 545, '1 MPa = 1 newton per mm²');
}
{ // allongements × 500
  const b = (y, l, d) => Bx(90, y - 34, l, 68, metal, encre, 0) + Bx(90 + l, y - 34, d, 68, peche, rouge, 0) + Fl(90 + l + d + 8, y, 90 + l + d + 70, y, rouge) + Lg(90, y - 60, 90, y + 60, encre, 10);
  F['03-deformation'] = titre('divide the extension by the length', 38) + b(190, 240, 34) + T(210, 201, '200 mm') + T(450, 201, '+ 0.057 mm', { ...S, c: rouge, s: 38 }) + b(350, 480, 68) + T(330, 361, '400 mm') + T(604, 435, '+ 0.114 mm', { c: rouge, s: 38 }) +
    T(400, 500, 'same strain: 0.286 mm per metre', { c: bleu, s: 38 }) + T(400, 560, 'extensions drawn 500 times too large', { c: gris, s: 30 });
}
{ // Hooke
  const R = repere(0, 0.8, 0, 170, { x: 130, y: 110, l: 560, h: 370 }), P = [[60 / 210, 60], [120 / 210, 120]];
  F['04-hooke'] = titre('twice the stress, twice the strain') + P.map(([x, y]) => Ch([[R.X(0), R.Y(y)], R.p(x, y), [R.X(x), R.Y(0)]], clair, 4)).join('') + R.axes + Ch([R.p(0, 0), R.p(0.76, 0.76 * 210)], bleu, 7) + P.map((p) => Pt(...R.p(...p), rouge, 13)).join('') +
    T(118, R.Y(60) + 11, '60', D) + T(118, R.Y(120) + 11, '120', D) + T(118, 125, 'MPa', { ...D, s: 30 }) + T(R.X(60 / 210), 522, '0.286') + T(R.X(120 / 210), 522, '0.571') + T(410, 570, 'strain, in mm per metre') + T(150, 150, 'slope E = 210,000 MPa', { ...S, c: bleu, s: 30 });
}
{ // ressort
  const z = [[150, 330], [190, 330], ...suite(0, 11, 11, (i) => [210 + i * 32, 330 + (i % 2 ? 38 : -38)]), [582, 330], [620, 330]];
  F['05-raideur'] = titre('a bar is a stiff spring') + Bx(150, 130, 470, 80, metal, encre, 0) + T(385, 182, 'length L, cross-section S') + Fl(630, 170, 710, 170, rouge) + Lg(140, 105, 140, 235, encre, 10) + T(740, 182, 'F', { c: rouge, s: 42 }) +
    Ch(z, bleu, 7) + Lg(140, 280, 140, 380, encre, 10) + Fl(630, 330, 710, 330, rouge) + T(740, 342, 'F', { c: rouge, s: 42 }) + T(400, 440, 'k = E · S / L', { c: bleu, s: 48 }) + T(400, 510, 'twice as long: k ÷ 2') + T(400, 560, 'twice as thick: k × 2');
}
{ // limite
  const X = (e) => 110 + e * 100, Y = (s) => 470 - s * 1.3, haut = [[X(1.2), Y(235)], ...suite(0, 1, 30, (t) => [X(1.2 + 4.2 * t), Y(235 + 45 * t ** 1.6)])], fin = haut.at(-1);
  const bas = [fin[0] - (280 / 235) * 120, Y(0)];
  F['06-limite'] = titre('past the limit, some stretch remains', 38) + Lg(110, 470, 730, 470, gris, 4) + Lg(110, 100, 110, 470, gris, 4) + Lg(110, Y(235), 700, Y(235), clair, 4) + Ch([[X(0), Y(0)], [X(1.2), Y(235)]], bleu, 7) + Ch(haut, rouge, 7) + Ch([fin, bas], encre, 5, '14 10') +
    Pt(X(0.306), Y(60), vert, 13) + T(X(0.306) + 26, Y(60) + 12, 'our bar, 60 MPa', { ...S, c: vert, s: 32 }) + T(98, Y(235) + 11, '235', D) + Fl(X(0) + 10, 505, bas[0], 505, encre, 5) + T(bas[0] + 18, 516, 'remains', S) + T(300, 135, 'yields', { c: rouge }) + T(400, 575, 'sketch, not to scale', { c: gris, s: 30 });
}
{ // facette
  const c = Math.SQRT1_2;
  F['07-facette'] = titre('one bar, two cuts') + Bx(110, 120, 340, 90, metal, encre, 0) + Lg(450, 104, 450, 226, bleu, 9) + Fl(456, 165, 456 + 150, 165, rouge) + T(625, 177, '60 MPa', { ...S, c: rouge, s: 38 }) +
    Pg([[110, 330], [400, 330], [520, 450], [110, 450]], metal, encre, 4) + Lg(388, 318, 532, 462, bleu, 9) + Lg(460, 390, 530, 320, clair, 0.1) +
    Fl(464, 390, 464 + 150, 390, rouge) + Fl(462, 388, 462 + 106 * c, 388 - 106 * c, vert) + Fl(462, 392, 462 + 106 * c, 392 + 106 * c, violet) +
    T(630, 402, '42.4', { ...S, c: rouge, s: 38 }) + T(552, 302, 'normal 30', { ...S, c: vert }) + T(552, 492, 'shear 30', { ...S, c: violet }) + T(270, 402, 'cut at 45°') + T(270, 177, 'straight cut') + T(400, 560, 'same force, same point, another answer', { s: 32 });
}
const carre = (x, y, a, f = metal) => Bx(x - a / 2, y - a / 2, a, a, f, encre, 0);
/** Cisaillement positif sur les quatre faces d’un carré de côté a. */
const glisse = (x, y, a, c1 = violet, c2 = violet) => { const d = a / 2 + 18, k = a * 0.36; return Fl(x + d, y + k, x + d, y - k, c1) + Fl(x - d, y - k, x - d, y + k, c1) + Fl(x - k, y - d, x + k, y - d, c2) + Fl(x + k, y + d, x - k, y + d, c2); };
F['08-tenseur'] = titre('two facets tell everything') + carre(250, 300, 170) + glisse(250, 300, 170) + Fl(370, 300, 450, 300, vert) + Fl(130, 300, 50, 300, vert) + T(415, 270, '80', { c: vert, s: 38 }) + T(250, 165, '30', { c: violet, s: 38 }) + T(250, 460, 'nothing pulls up: 0', { s: 30 }) +
  `<text font-size="52" font-weight="700" text-anchor="middle"><tspan x="590" y="290" fill="${vert}">80</tspan><tspan x="690" y="290" fill="${violet}">30</tspan><tspan x="590" y="360" fill="${violet}">30</tspan><tspan x="690" y="360" fill="${encre}">0</tspan></text>` +
  Ch([[555, 240], [540, 240], [540, 380], [555, 380]], encre, 5) + Ch([[725, 240], [740, 240], [740, 380], [725, 380]], encre, 5) + T(640, 435, 'in MPa') + T(400, 550, 'green: normal, purple: shear');
{ // symétrie
  const a = rond(400, 300, 45), b = rond(400, 300, 74);
  F['09-symetrie'] = titre('no spin, so equal shear') + carre(400, 300, 220) + glisse(400, 300, 220, violet, rouge) + a.arcFleche(-1.1, 1.6, 45, violet) + b.arcFleche(2.6, -0.3, 74, rouge) + T(570, 310, 'turn left', { ...S, c: violet }) + T(400, 140, 'turn right', { c: rouge }) + T(235, 310, 'side a', D) + T(400, 520, 'the two effects cancel', { s: 38 });
}
{ // principales
  const u = Math.atan(1 / 3), [c, s] = [Math.cos(u), -Math.sin(u)], P = (a, b) => [590 + a * c + b * s, 300 + a * s - b * c];
  const f = (a, b, a2, b2, k) => Fl(...P(a, b), ...P(a2, b2), k);
  F['10-principales'] = titre('turn, and the shear vanishes') + carre(200, 300, 140) + glisse(200, 300, 140) + Fl(300, 300, 365, 300, vert) + Fl(100, 300, 35, 300, vert) + T(335, 275, '80', { c: vert }) + T(200, 180, '30', { c: violet }) +
    Pg([P(-70, -70), P(70, -70), P(70, 70), P(-70, 70)], metal, encre, 4) + f(80, 0, 165, 0, vert) + f(-80, 0, -165, 0, vert) + f(0, 135, 0, 80, bleu) + f(0, -135, 0, -80, bleu) + T(735, 215, '90', { c: vert, s: 40 }) + T(560, 140, '10', { c: bleu, s: 40 }) +
    T(200, 480, 'upright') + T(590, 480, 'turned by 18°') + T(400, 550, 'green pulls, blue pushes, in MPa', { s: 32 });
}
{ // ellipse de von Mises
  const X = (a) => 400 + a * 0.75, Y = (b) => 320 - b * 0.75, pts = suite(0, 2 * Math.PI, 90, (t) => { const [a, b] = [Math.cos(t), Math.sin(t)], k = 235 / Math.sqrt(a * a - a * b + b * b); return [X(a * k), Y(b * k)]; });
  F['11-mises'] = titre('inside, the metal springs back') + Pg(pts, menthe, vert, 6) + Lg(130, 320, 690, 320, gris, 4) + Lg(400, 100, 400, 540, gris, 4) + Pt(X(90), Y(-10), bleu, 13) + T(X(90) + 4, Y(-10) + 48, '95.4', { c: bleu }) + Pt(X(235), 320, rouge, 13) + T(596, 300, '235', { ...S, c: rouge }) + T(596, 364, 'pulled bar', { ...S, c: rouge, s: 30 }) +
    T(125, 150, 'outside: yields', { ...S, c: rouge }) + T(330, 420, 'elastic', { c: vert }) + T(400, 582, 'axes: the two principal stresses, MPa', { s: 30 });
}
{ // trois déformations
  const q = (x, d, t, l) => { const base = [[-70, 70], [70, 70], [70, -70], [-70, -70]]; return Pg(base.map((p) => d(...p)).map(([a, b]) => [x + a, 270 + b]), ciel, bleu, 5) + tirets(base.map(([a, b]) => [x + a, 270 + b])) + T(x, 430, t, { c: bleu, s: 44 }) + T(x, 480, l, { s: 30 }); };
  F['12-plan'] = titre('three ways to deform') + q(140, (x, y) => [x * 1.35, y], 'εx', 'wider') + q(400, (x, y) => [x, y * 1.35], 'εy', 'taller') + q(660, (x, y) => [x - y * 0.18, y - x * 0.18], 'γ', 'leaning') + T(400, 560, 'greatly exaggerated', { c: gris, s: 32 });
}
F['13-poisson'] = titre('longer, so thinner') + Bx(150, 226, 500, 128, ciel, bleu, 0) + tirets([[190, 210], [610, 210], [610, 370], [190, 370]]) + Fl(660, 290, 745, 290, rouge) + Fl(140, 290, 55, 290, rouge) + T(400, 165, 'length: + 0.286 per thousand') + T(400, 430, 'width: − 0.086 per thousand', { c: bleu }) + T(400, 500, '0.3 times as much', { s: 38 }) + T(400, 560, 'greatly exaggerated', { c: gris, s: 32 });
{ // superposition
  const q = (x, l, h, fx, fy) => Bx(x - l / 2, 290 - h / 2, l, h, ciel, bleu, 0) + tirets([[x - 55, 235], [x + 55, 235], [x + 55, 345], [x - 55, 345]]) + (fx ? Fl(x + l / 2 + 4, 290, x + l / 2 + 50, 290, rouge, 5) + Fl(x - l / 2 - 4, 290, x - l / 2 - 50, 290, rouge, 5) : '') + (fy ? Fl(x, 286 - h / 2, x, 236 - h / 2, rouge, 5) + Fl(x, 294 + h / 2, x, 344 + h / 2, rouge, 5) : '');
  F['14-hooke-plan'] = titre('the effects add up') + q(140, 140, 98, 1, 0) + q(390, 98, 140, 0, 1) + q(650, 128, 128, 1, 1) + T(291, 304, '+', { s: 54 }) + T(505, 304, '=', { s: 54 }) + T(140, 460, 'along x', { s: 32 }) + T(390, 460, 'along y', { s: 32 }) + T(650, 460, 'both', { s: 32 }) + T(400, 540, 'pulling across reduces the stretch');
}
{ // contraintes planes ou déformations planes
  const bloc = (x, y, l, h, d, f, c) => Pg([[x, y], [x + l, y], [x + l, y + h], [x, y + h]], f, c, 4) + Pg([[x, y], [x + d, y - d * 0.6], [x + l + d, y - d * 0.6], [x + l, y]], f, c, 4) + Pg([[x + l, y], [x + l + d, y - d * 0.6], [x + l + d, y + h - d * 0.6], [x + l, y + h]], f, c, 4);
  F['15-planes'] = titre('thin or very long?') + bloc(80, 200, 220, 150, 16, menthe, vert) + T(200, 415, 'free faces') + T(200, 470, 'σz = 0', { c: vert, s: 44 }) + T(200, 535, 'plane stress: our plate', { c: vert, s: 30 }) +
    bloc(455, 230, 90, 110, 170, peche, rouge) + Pg([[610, 92], [740, 92], [740, 258], [610, 258]], 'none') + T(590, 415, 'length blocked') + T(590, 470, 'σz not 0', { c: rouge, s: 44 }) + T(590, 535, 'plane strain: a dam', { c: rouge, s: 30 }) + Lg(400, 110, 400, 550, clair, 4);
}
{ // chaîne
  const b = (y, t, u, c, f) => Bx(60, y, 680, 82, f, c) + `<text font-size="34" font-weight="700" fill="${c}"><tspan x="90" y="${y + 53}">${t}</tspan><tspan x="710" y="${y + 53}" text-anchor="end">${u}</tspan></text>`;
  const f = (y, t) => Fl(330, y, 330, y + 42, encre, 6) + T(360, y + 32, t, { ...S, s: 30 });
  F['16-equilibre'] = titre('from displacement to balance') + b(90, 'displacements', 'u, v', bleu, ciel) + f(176, 'derivatives') + b(222, 'strains', 'εx, εy, γ', violet, lilas) + f(308, 'D: the material') + b(354, 'stresses', 'σx, σy, τ', rouge, peche) + f(440, 'forces on a small square') + b(486, 'balance', 'forces add to 0', vert, menthe);
}
F['17-predire'] = titre('where is it highest?') + plaque(300, 2.6, 16) + `<text font-size="46" font-weight="700" fill="${violet}" text-anchor="middle">${[[335, 316], [465, 316], [400, 245], [400, 388], [165, 316], [635, 316]].map(([x, y]) => `<tspan x="${x}" y="${y}">?</tspan>`).join('')}</text>` + T(400, 520, 'predict, then try', { s: 38 });
{ // treillis
  const [A, B, C] = [[150, 440], [150, 170], [510, 440]];
  F['18-treillis'] = titre('balance at point C') + Bx(70, 120, 62, 380, clair, gris, 0) + Lg(...B, ...C, vert, 14) + Lg(...A, ...C, bleu, 14) + [A, B, C].map((p) => Pt(...p, encre, 15)).join('') + Fl(510, 460, 510, 550, rouge) + T(540, 530, '6 kN', { ...S, c: rouge, s: 40 }) +
    T(355, 280, 'pulled, 10 kN', { ...S, c: vert, s: 36 }) + T(320, 495, 'pushed, 8 kN', { c: bleu, s: 36 }) + T(172, 415, 'A', { s: 38 }) + T(172, 155, 'B', { s: 38 }) + T(545, 440, 'C', { s: 38 }) + T(262, 370, 'AB = 300 mm', { s: 28 }) + T(630, 390, 'AC = 400 mm', { s: 28 });
}
{ // assemblage 2 × 2
  const M = (x, y, l, v, c, f, s = 32) => Bx(x, y, l, 120, f, c, 10) + `<text font-size="${s}" font-weight="700" fill="${c}" text-anchor="middle">${v.map((t, i) => `<tspan x="${x + l * (i % 2 ? 0.75 : 0.25)}" y="${y + 50 + 48 * (i >> 1)}">${t}</tspan>`).join('')}</text>`;
  F['19-assembler'] = titre('each bar adds its share') + M(50, 160, 310, ['52,500', '0', '0', '0'], bleu, ciel) + M(440, 160, 310, ['26,880', '−20,160', '−20,160', '15,120'], vert, menthe) + T(205, 140, 'bar AC', { c: bleu }) + T(595, 140, 'bar BC', { c: vert }) + T(400, 235, '+', { s: 54 }) +
    Fl(400, 300, 400, 355, encre) + M(200, 375, 400, ['79,380', '−20,160', '−20,160', '15,120'], encre, '#fff', 38) + T(170, 448, 'K =', { ...D, s: 42 }) + T(400, 560, 'in N/mm, for the two moves of C', { s: 32 });
}
{ // triangle
  const V = [[210, 400], [560, 360], [340, 160]];
  F['20-triangle'] = titre('six unknowns, one stress') + Pg(V, ciel, bleu, 6) + V.map(([x, y]) => Fl(x, y, x + 75, y, rouge, 6) + Fl(x, y, x, y - 70, violet, 6) + Pt(x, y, encre, 12)).join('') + T(370, 325, 'one stress', { c: bleu, s: 34 }) + T(655, 372, 'u', { c: rouge, s: 40 }) + T(530, 300, 'v', { c: violet, s: 40 }) +
    boite(40, 460, 190, 90, '6 moves', encre, '#fff', 32) + Fl(240, 505, 300, 505) + T(268, 485, 'B') + boite(310, 460, 190, 90, '3 strains', violet, lilas, 32) + Fl(510, 505, 570, 505) + T(538, 485, 'D') + boite(580, 460, 190, 90, '3 stresses', bleu, ciel, 32);
}
{ // fautes et essais : [uniforme (déplacements et contraintes), réaction, allongement]
  const f = [['G alone doubled', 'glissement'], ['all of D doubled', 'double'], ['thickness forgotten', 'epaisseur'], ['half the force', 'force']];
  F['21-essais'] = titre('which fault does each test see?') + `<text font-size="28" font-weight="700" fill="${encre}" text-anchor="middle"><tspan x="435" y="130">uniform</tspan><tspan x="575" y="130">reaction</tspan><tspan x="710" y="130">extension</tspan></text>` +
    f.map(([t, k], i) => { const e = L.essais[k], vu = [!(e[0] && e[1]), !e[2], !e[3]], y = 200 + i * 85; return Lg(40, y - 45, 765, y - 45, clair, 3) + T(45, y + 10, t, { ...S, s: 32 }) + vu.map((v, j) => (v ? coche([435, 575, 710][j], y) : croix([435, 575, 710][j], y, 12))).join(''); }).join('') + T(400, 560, 'no test sees everything', { s: 38 });
}
{ // Kirsch
  const R = repere(0, 180, -1.4, 3.4, { x: 110, y: 110, l: 620, h: 370 });
  F['22-kirsch'] = titre('along the edge of the hole') + Lg(110, R.Y(0), 730, R.Y(0), gris, 4) + Lg(110, 110, 110, 480, gris, 4) + Lg(110, R.Y(1), 730, R.Y(1), gris, 4, '12 10') + Ch(suite(0, 180, 90, (t) => R.p(t, 1 - 2 * Math.cos((t * Math.PI) / 90))), bleu, 7) + Pt(...R.p(90, 3), rouge, 13) + Pt(...R.p(0, -1), rouge, 13) + Pt(...R.p(180, -1), rouge, 13) +
    T(R.X(90), R.Y(3) - 22, '3, top of the hole', { c: rouge }) + T(98, R.Y(1) + 11, '1', D) + T(98, R.Y(0) + 11, '0', D) + T(98, R.Y(-1) + 11, '−1', D) + T(722, R.Y(1) - 14, 'far away', { ...D, c: gris, s: 30 }) + T(R.X(90), R.Y(-1) + 8, 'facing the pull: −1', { c: rouge, s: 32 }) + `<text font-size="32" font-weight="700" fill="${encre}" text-anchor="middle"><tspan x="110" y="525">0°</tspan><tspan x="420" y="525">90°</tspan><tspan x="730" y="525">180°</tspan></text>` + T(420, 575, 'angle from the pull');
}
{ // quart de plaque, même maillage que plaque.py avec n = 12
  const n = 12, m = 4, R = 10, P = [], Tr = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / 2 / n, s = (j / n) ** 2, [bx, by] = [Math.min(100, (100 * (n - i)) / (n - m)), Math.min(50, (50 * i) / m)], [tx, ty] = [R * Math.cos(a), R * Math.sin(a)]; P.push([tx + s * (bx - tx), ty + s * (by - ty)]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; Tr.push([q, q + n + 1, q + n + 2], [q, q + n + 2, q + 1]); }
  const p = ([x, y]) => [70 + x * 6.4, 448 - y * 6.4], fort = (t) => { const [x, y] = [0, 1].map((k) => t.reduce((s, i) => s + P[i][k], 0) / 3), [a, b, c] = contraintes(R, x, y); return 60 * Math.sqrt(a * a - a * b + b * b + 3 * c * c) > 115; };
  F['23-plaque'] = titre('a quarter plate, 288 triangles') + Tr.map((t) => Pg(t.map((i) => p(P[i])), fort(t) ? rouge : ciel, bleu, 1.5)).join('') + [100, 200, 300, 400].map((y) => Fl(714, y + 33, 780, y + 33, rouge, 6)).join('') + T(74, 112, 'highest stress in red', { ...S, c: rouge, s: 28 }) +
    `<text font-size="34" font-weight="700" fill="${encre}" text-anchor="middle">${L.rond.map((k, i) => `<tspan x="${160 + 240 * i}" y="512">${en(k.triangles, 0)}</tspan><tspan x="${160 + 240 * i}" y="562" fill="${bleu}">${en(k.maximum)} MPa</tspan>`).join('')}</text>`;
}
{ // lire
  const R = repere(9, 30, 40, 200, { x: 110, y: 100, l: 620, h: 380 });
  F['24-lire'] = titre('above the hole, 288 triangles') + R.axes + Lg(R.X(10), 100, R.X(10), 480, clair, 4) + ref.images.profil.filter((q) => q[0] < 28).map(([a, b, s]) => Lg(...R.p(a, s), ...R.p(Math.min(b, 30), s), bleu, 8)).join('') + Ch(suite(10, 30, 90, (y) => R.p(y, 60 * contraintes(10, 0, y)[0])), vert, 5) +
    ref.images.sommets.filter((q) => q[0] <= 30).map(([y, s]) => Pt(...R.p(y, s), violet, 9)).join('') + T(98, R.Y(60) + 11, '60', D) + T(98, R.Y(180) + 11, '180', D) + T(R.X(10), 522, '10') + T(R.X(20), 522, '20') + T(R.X(30), 522, '30') + T(410, 575, 'height above the centre, mm') +
    T(330, 170, 'exact: smooth', { ...S, c: vert }) + T(330, 220, 'per triangle: steps', { ...S, c: bleu }) + T(330, 270, 'average at the nodes', { ...S, c: violet });
}
{ // angle vif
  const R = repere(-0.2, 3.2, 100, 310, { x: 110, y: 110, l: 620, h: 370 }), c = L.angle;
  F['25-angle'] = titre('refine, and the square keeps climbing', 38) + R.axes + ['rond', 'carre'].map((k) => Ch(c.map((v, i) => R.p(i, v[k])), k === 'rond' ? bleu : rouge, 6) + c.map((v, i) => Pt(...R.p(i, v[k]), k === 'rond' ? bleu : rouge, 12)).join('')).join('') +
    cases(c.map((v, i) => [R.X(i), R.Y(v.rond) + [-22, -22, 46, 46][i], v.rond]), 30, bleu) + [[0, 1], [2], [3]].map((l) => cases(l.map((i) => [R.X(i) - (i > 1 ? 40 : 0), R.Y(c[i].carre) + [48, 48, -14, -4][i], c[i].carre]), 30, rouge)).join('') +
    `<text font-size="30" font-weight="700" fill="${encre}" text-anchor="middle">${c.map((v, i) => `<tspan x="${r(R.X(i))}" y="520">${en(v.triangles, 0)}</tspan>`).join('')}</text>` + T(420, 572, 'triangles') + T(135, 150, 'highest stress, MPa', { ...S, s: 30 }) + T(135, 200, 'square hole', { ...S, c: rouge }) + T(135, 245, 'round hole', { ...S, c: bleu });
}
/** Forme d’un mode de la lame encastrée ; bl = k · L. */
const forme = (bl) => { const c = (Math.cosh(bl) + Math.cos(bl)) / (Math.sinh(bl) + Math.sin(bl)); return (x) => (Math.cosh(bl * x) - Math.cos(bl * x) - c * (Math.sinh(bl * x) - Math.sin(bl * x))) / 2; };
{ // modes
  const m = (y, bl, a, t, u) => Lg(110, y, 560, y, gris, 4, '12 10') + Ch(suite(0, 1, 60, (x) => [110 + 450 * x, y - a * forme(bl)(x)]), bleu, 12) + Bx(60, y - 65, 50, 130, clair, gris, 0) + T(600, y - 10, t, S) + T(600, y + 38, u, { ...S, c: bleu, s: 40 });
  F['26-mode'] = titre('one shape, one frequency') + m(210, 1.875104, 90, 'mode 1', '104 Hz') + m(405, 4.694091, 80, 'mode 2', `${L.deuxieme[0]} Hz`) + T(400, 555, 'movement greatly exaggerated', { c: gris, s: 32 });
}
{ // lames
  const l = (y, L1, h, t, f) => Bx(60, y - 45, 40, 90, clair, gris, 0) + Bx(100, y - h / 2, L1, h, ciel, bleu, 0) + T(100, y - 62, t, { ...S, s: 32 }) + T(770, y + 14, f, { ...D, c: bleu, s: 42 });
  F['27-poutre'] = titre('long means slow') + l(190, 230, 14, 'L = 200, h = 5 mm', '104 Hz') + l(340, 230, 28, 'L = 200, h = 10 mm', '209 Hz') + l(490, 460, 14, 'L = 400, h = 5 mm', '26 Hz') + T(400, 575, 'steel, held on the left', { c: gris, s: 32 });
}
{ // verrouillage
  const arc = (cx, k, a) => suite(-a, a, 30, (u) => [cx + k * Math.sin(u), 620 - k * Math.cos(u)]);
  const [h, b] = [arc(205, 400, 0.33), arc(205, 270, 0.33)];
  F['28-verrouillage'] = titre('straight edges cannot bend') + Pg([...h, ...b.toReversed()], menthe, vert, 7) + Pg([[455, 230], [735, 230], [685, 360], [505, 360]], peche, rouge, 7) + Lg(400, 120, 400, 470, clair, 4) + T(205, 150, 'a real slice') + T(595, 150, 'the element') +
    coche(80, 420) + T(110, 432, 'right angles kept', { ...S, c: vert, s: 30 }) + croix(455, 420, 14) + T(485, 432, 'angles not right', { ...S, c: rouge, s: 30 }) + T(400, 520, 'false shear: 169.5 Hz, not 104.4', { c: rouge, s: 38 }) + T(400, 570, 'with 20 rectangles', { s: 32 });
}
{ // remède
  const R = repere(-0.35, 3.35, 70, 200, { x: 110, y: 110, l: 620, h: 370 }), c = L.lame;
  const etiq = (l, k, col, d) => cases(l.map((i) => [R.X(i) + (d < 0 && i === 1 ? 40 : 0), R.Y(c[i][k]) + d, en(c[i][k])]), 30, col);
  const s = (k, col, d) => Ch(c.map((v, i) => R.p(i, v[k])), col, 6) + c.map((v, i) => Pt(...R.p(i, v[k]), col, 12)).join('') + (d < 0 ? etiq([0], k, col, d) + etiq([1, 2, 3], k, col, d) : etiq([0, 1, 2, 3], k, col, d));
  F['29-remede'] = titre('read the shear at the centre') + R.axes + Lg(110, R.Y(104.4), 730, R.Y(104.4), vert, 5, '14 10') + s('rectangles', rouge, -24) + s('remede', bleu, 58) + T(300, 140, 'shear read everywhere', { ...S, c: rouge }) + T(300, 185, 'shear read at the centre', { ...S, c: bleu }) + T(98, R.Y(104.4) + 11, '104', { ...D, c: vert }) + T(300, 230, 'formula: 104.4 Hz', { ...S, c: vert }) +
    `<text font-size="32" font-weight="700" fill="${encre}" text-anchor="middle">${c.map((v, i) => `<tspan x="${r(R.X(i))}" y="522">${v.mailles.join(' × ')}</tspan>`).join('')}</text>` + T(420, 575, 'rectangles: length × rows');
}
{ // réponse
  const k = 2.1, X = (v) => 80 + v * 2.6, tache = (s) => Pg([...suite(-0.75, 0.75, 20, (u) => [400 + 10 * k * Math.sin(u), 235 - s * 10 * k * Math.cos(u)]), ...suite(0.75, -0.75, 20, (u) => [400 + (10 + 7 * Math.cos(2 * u)) * k * Math.sin(u), 235 - s * (10 + 7 * Math.cos(2 * u)) * k * Math.cos(u)])], rouge);
  F['30-reponse'] = titre('top and bottom of the hole') + plaque(235, k) + tache(1) + tache(-1) + T(436, 185, '189 MPa', { ...S, c: rouge, s: 34 }) + Bx(80, 400, 235 * 2.6, 46, '#fff', gris, 0) + Bx(80, 400, 189.4 * 2.6, 46, peche, rouge, 0) + Lg(X(60), 392, X(60), 454, encre, 5) + Lg(X(235), 385, X(235), 461, vert, 8) +
    `<text font-size="32" font-weight="700" text-anchor="middle"><tspan x="${X(60)}" y="495" fill="${encre}">60</tspan><tspan x="${r(X(189.4))}" y="495" fill="${rouge}">189</tspan><tspan x="${X(235)}" y="495" fill="${vert}">235</tspan></text>` + T(400, 560, 'safety factor 1.24, in this model', { s: 38 });
}
export default F;
