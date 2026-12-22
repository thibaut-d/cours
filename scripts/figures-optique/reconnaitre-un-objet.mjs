// Figures de la leçon « Reconnaître un objet par ordinateur » (3e, technologie).
import { texte, ligne, cadre, disque, poly, fleche, courbe, grille, ecrire, nb, rad, encre, gris, pale, fond, LUM, OBJ, IMG, LENT, ANGLE, jaune, ciel, peche, menthe, lilas, nuit } from './outils.mjs';
import { nombres, dansGrille, rvb, moyenne } from './pixels.mjs';
const f = {};
const ROUGE = '#d63a28', JAUNE = '#f0c828', VERT = '#7aa82e', SEUIL = 120, TAPIS = '#2b3442';
const tomate = (x, y, ra, c = ROUGE) => disque(x, y, ra, c, encre, 3) + disque(x - ra * 0.35, y - ra * 0.3, ra * 0.16, '#ffffff99') +
  poly(Array.from({ length: 10 }, (_, i) => { const a = rad(i * 36 - 90), q = (i % 2 ? 0.16 : 0.46) * ra; return [x + q * Math.cos(a), y - ra * 0.72 + q * 0.6 * Math.sin(a)]; }), '#3f7d35');
const citron = (x, y, ra, c = JAUNE) => `<path d="M${x - ra * 1.35} ${y}Q${x - ra * 1.12} ${y - ra * 0.2} ${x - ra * 0.9} ${y - ra * 0.45}Q${x} ${y - ra * 1.2} ${x + ra * 0.9} ${y - ra * 0.45}Q${x + ra * 1.12} ${y - ra * 0.2} ${x + ra * 1.35} ${y}Q${x + ra * 1.12} ${y + ra * 0.2} ${x + ra * 0.9} ${y + ra * 0.45}Q${x} ${y + ra * 1.2} ${x - ra * 0.9} ${y + ra * 0.45}Q${x - ra * 1.12} ${y + ra * 0.2} ${x - ra * 1.35} ${y}Z" fill="${c}" stroke="${encre}" stroke-width="3"/>` + disque(x - ra * 0.4, y - ra * 0.3, ra * 0.14, '#ffffff99');
const coche = (x, y, t = 1) => courbe([[x - 16 * t, y], [x - 4 * t, y + 13 * t], [x + 18 * t, y - 16 * t]], '#1f7a3a', 8 * t);
const croix = (x, y, t = 1, c = '#b3121d') => ligne(x - 15 * t, y - 15 * t, x + 15 * t, y + 15 * t, c, 8 * t) + ligne(x + 15 * t, y - 15 * t, x - 15 * t, y + 15 * t, c, 8 * t);
const camera = (x, y) => cadre(x - 55, y - 34, 110, 68, encre, 'none', 10) + cadre(x - 22, y + 34, 44, 24, gris, 'none', 4);

f['01-tri-automatique'] = poly([[222, 128], [142, 345], [302, 345]], jaune) + camera(222, 75) +
  cadre(30, 392, 740, 26, TAPIS, 'none', 13) + [60, 200, 340, 480, 620, 740].map((x) => disque(x, 405, 9, pale)).join('') + tomate(68, 350, 40) + citron(222, 350, 40) + tomate(365, 350, 40) +
  fleche(284, 75, 370, 75, encre, 8) + cadre(380, 30, 250, 90, ciel, OBJ, 14, 6) + texte(505, 90, 'programme', { c: OBJ, taille: 42 }) + fleche(505, 122, 505, 205, encre, 8) + cadre(478, 210, 54, 90, gris, encre, 6) + cadre(490, 300, 30, 60, pale, encre, 4) +
  fleche(505, 425, 505, 470, encre, 7) + citron(505, 510, 28) + texte(87, 88, 'caméra', { taille: 36 }) + texte(600, 262, 'bras', { taille: 40 }) + fleche(610, 350, 740, 350, gris, 7) + texte(505, 582, 'citrons', { taille: 40 }) + texte(690, 480, 'tomates', { taille: 40 });

f['02-descripteur'] = citron(220, 270, 130) + texte(220, 500, 'un citron', { taille: 48 }) + fleche(415, 270, 470, 270, encre, 9) +
  [['couleur', LUM, jaune], ['longueur', OBJ, ciel], ['largeur', LENT, menthe]].map(([t, c, k], i) => cadre(490, 95 + i * 125, 280, 100, k, c, 14, 5) + texte(630, 160 + i * 125, t, { c, taille: 48 })).join('') + texte(630, 525, '3 descripteurs', { taille: 40 });

// Valeurs de vert de 9 pixels de chaque fruit ; la moyenne affichée est calculée.
const vC = [[200, 205, 190], [210, 198, 197], [205, 195, 200]], vT = [[50, 45, 55], [60, 48, 42], [52, 47, 51]];
const mC = moyenne(vC.flat()), mT = moyenne(vT.flat());
f['03-couleur-moyenne'] = [[50, vC, 240, 40, mC, 'citron'], [420, vT, 214, 36, mT, 'tomate']].map(([x, t, R, B, m, n]) => texte(x + 165, 65, n, { taille: 48 }) + grille(x, 90, 110, t, (v) => rvb([R, v, B]), encre) + dansGrille(x, 90, 110, t, { taille: 46, clair: (v) => v < 100 }) + texte(x + 165, 490, 'vert moyen', { taille: 42 }) + texte(x + 165, 560, m, { taille: 64, c: LENT })).join('');

const X = (v) => 40 + (v / 255) * 720;
f['04-seuil'] = (() => {
  const T = [35, 50, 62, 48, 74], C = [180, 200, 215, 190, 236], y = [255, 170, 230, 330, 320];
  return cadre(X(0), 110, X(SEUIL) - X(0), 290, peche, 'none', 0) + cadre(X(SEUIL), 110, X(255) - X(SEUIL), 290, jaune, 'none', 0) + T.map((v, i) => tomate(X(v), y[i], 32)).join('') + C.map((v, i) => citron(X(v), y[i], 27)).join('') +
    ligne(X(SEUIL), 90, X(SEUIL), 420, ANGLE, 9) + ligne(X(0), 400, X(255), 400, encre, 6) + texte(X(SEUIL), 65, `seuil : ${SEUIL}`, { c: ANGLE, taille: 50 }) + nombres([[X(0) + 12, 450, 0], [X(255) - 26, 450, 255]], { taille: 40 }) + texte(400, 465, 'vert moyen', { taille: 42 }) +
    texte(200, 555, 'tomate', { c: ROUGE, taille: 52 }) + texte(580, 555, 'citron', { c: '#8a6a00', taille: 52 });
})();

f['05-regle'] = cadre(90, 45, 620, 120, lilas, ANGLE, 18, 6) + texte(400, 122, `si vert moyen > ${SEUIL}`, { c: ANGLE, taille: 52 }) + fleche(250, 170, 200, 270, encre, 8) + fleche(550, 170, 600, 270, encre, 8) + texte(130, 240, 'vrai', { taille: 42 }) + texte(670, 240, 'faux', { taille: 42 }) +
  cadre(40, 280, 330, 100, jaune, LUM, 14, 5) + texte(205, 345, 'alors : citron', { taille: 44 }) + cadre(430, 280, 330, 100, peche, IMG, 14, 5) + texte(595, 345, 'sinon : tomate', { taille: 44 }) + citron(205, 470, 60) + tomate(595, 470, 62);

// Masques sur une grille : 1 si le centre du pixel est dans le fruit.
const masque = (a, b, nx, ny, bouts) => Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => { const u = i + 0.5 - nx / 2, v = j + 0.5 - ny / 2; return +((u / a) ** 2 + (v / b) ** 2 <= 1 || (bouts && Math.abs(v) < 1 && Math.abs(u) < a)); }));
const taille = (m) => ({ L: m[0].filter((_, i) => m.some((l) => l[i])).length, H: m.filter((l) => l.some(Boolean)).length, N: m.flat().reduce((a, b) => a + b, 0) });
const mc = masque(6, 4.1, 14, 10, true), mt = masque(4.6, 4.6, 11, 11, false), tc = taille(mc), tt = taille(mt);
const bin = (c) => (v) => (v ? c : TAPIS);
f['06-compter-les-pixels'] = grille(64, 30, 48, mc, bin('#fff')) + texte(400, 575, `${tc.N} pixels blancs`, { taille: 56 });
f['07-contour'] = (() => {
  const bord = mc.map((l, j) => l.map((v, i) => (v && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => !mc[j + a]?.[i + b]) ? 2 : v)));
  return grille(20, 60, 34, bord, (v) => (v === 2 ? LUM : v ? '#fbeeb8' : TAPIS)) + texte(258, 480, 'contour', { c: LUM, taille: 54 }) + grille(560, 120, 100, [[20, 200]], (v) => rvb([v * 1.2, v, v * 0.2 + 16])) + dansGrille(560, 120, 100, [[20, 200]], { taille: 44, clair: (v) => v < 100 }) +
    texte(660, 85, 'voisins', { taille: 42 }) + texte(660, 300, '200 − 20 = 180', { taille: 38 }) + texte(655, 385, 'gros écart', { taille: 44, c: LUM }) + texte(400, 565, 'ici, la couleur change d’un coup', { taille: 44 });
})();
f['08-forme'] = (() => {
  const g = (x, y, c, m, t, k, nx, ny, nom) => { const x0 = x + ((nx - t.L) / 2) * c, y0 = y + ((ny - t.H) / 2) * c; return grille(x, y, c, m, bin(k)) + fleche(x0 + t.L * c * 0.5, y - 24, x0, y - 24, OBJ, 5) + fleche(x0 + t.L * c * 0.5, y - 24, x0 + t.L * c, y - 24, OBJ, 5) + texte(x0 + (t.L * c) / 2, y - 42, t.L, { c: OBJ, taille: 44 }) +
    fleche(x + nx * c + 20, y0 + t.H * c * 0.5, x + nx * c + 20, y0, LENT, 5) + fleche(x + nx * c + 20, y0 + t.H * c * 0.5, x + nx * c + 20, y0 + t.H * c, LENT, 5) + texte(x + nx * c + 52, y0 + (t.H * c) / 2 + 16, t.H, { c: LENT, taille: 44 }) +
    texte(x + (nx * c) / 2, 480, `${t.L} ÷ ${t.H} = ${nb(t.L / t.H)}`, { taille: 48 }) + texte(x + (nx * c) / 2, 555, nom, { taille: 44 }); };
  return g(20, 130, 24, mc, tc, JAUNE, 14, 10, 'allongé') + g(445, 115, 25, mt, tt, ROUGE, 11, 11, 'rond');
})();

const jauneT = 190;
f['09-regle-en-echec'] = tomate(180, 220, 120, '#efc02c') + texte(180, 420, 'tomate jaune', { taille: 46 }) + texte(580, 110, 'vert moyen', { taille: 46 }) + texte(580, 195, `${jauneT} > ${SEUIL}`, { taille: 64, c: ANGLE }) + fleche(580, 215, 580, 300, encre, 9) + cadre(440, 310, 280, 110, jaune, LUM, 16, 5) + texte(580, 383, '« citron »', { taille: 52 }) + croix(745, 365, 1.6) + texte(400, 545, `la règle se trompe`, { taille: 56, c: '#b3121d' });
f['10-lumiere-qui-change'] = (() => {
  const soir = mC * 0.5;
  return cadre(0, 0, 400, 600, '#fffaf0', 'none', 0) + cadre(400, 0, 400, 600, '#39445a', 'none', 0) + texte(200, 75, 'midi', { taille: 54 }) + texte(600, 75, 'soir', { taille: 54, c: '#fff' }) + citron(200, 200, 85) + citron(600, 200, 85, rvb([120, 100, 20])) +
    texte(200, 380, mC, { taille: 80, c: LENT }) + texte(600, 380, soir, { taille: 80, c: '#8fe0d2' }) + texte(200, 450, `plus que ${SEUIL}`, { taille: 42 }) + texte(600, 450, `moins que ${SEUIL}`, { taille: 42, c: '#fff' }) + texte(200, 545, '« citron »', { taille: 52, c: '#1f7a3a' }) + texte(600, 545, '« tomate »', { taille: 52, c: '#ff9d8c' });
})();

f['11-apprentissage'] = cadre(25, 90, 220, 330, fond, pale, 16, 4) + citron(135, 150, 36) + tomate(135, 240, 38) + citron(90, 325, 24, VERT) + tomate(185, 325, 30, '#efc02c') + texte(135, 400, 'exemples', { taille: 40 }) + fleche(255, 255, 310, 255, encre, 9) +
  cadre(320, 190, 215, 130, ciel, OBJ, 16, 6) + texte(427, 268, 'programme', { c: OBJ, taille: 37 }) + fleche(545, 255, 600, 255, encre, 9) + cadre(610, 190, 170, 130, lilas, ANGLE, 16, 6) + texte(695, 270, 'règle', { c: ANGLE, taille: 48 }) + texte(400, 535, 'le programme trouve la règle', { taille: 50 });
f['12-etiquette'] = [[citron, JAUNE, 'citron', 52], [tomate, ROUGE, 'tomate', 66], [citron, VERT, 'citron', 52], [tomate, '#efc02c', 'tomate', 66]].map(([d, c, t, ra], i) => { const x = 210 + (i % 2) * 380, y = 105 + Math.floor(i / 2) * 285; return d(x, y, ra, c) + ligne(x, y + 68, x, y + 100, gris, 4) + cadre(x - 115, y + 98, 230, 74, '#fff', encre, 10, 5) + disque(x, y + 98, 7, encre) + texte(x, y + 152, t, { taille: 46 }); }).join('');

// Perceptron à deux descripteurs (vert moyen, allongement). Réglage de départ : la règle « vert > 128 ».
const ex = [[200, 1.5, 1], [178, 1.42, 1], [160, 1.45, 1], [222, 1.35, 1], [205, 1.62, 1], [50, 1.0, 0], [66, 1.06, 0], [190, 1.02, 0], [172, 1.1, 0], [40, 1.12, 0]];
const norme = ([v, a]) => [(v - 128) / 128, (a - 1.25) / 0.25];
const dit = (w, p) => { const [x, y] = norme(p); return +(w[0] * x + w[1] * y + w[2] > 0); };
const depart = [1, 0, 0], w = [...depart];
let corrections = 0;
// Un exemple trop près de la limite compte aussi comme une erreur à corriger : la droite passe alors entre les deux groupes.
const marge = ([v, a, c]) => { const [x, y] = norme([v, a]); return ((c ? 1 : -1) * (w[0] * x + w[1] * y + w[2])) / Math.hypot(w[0], w[1]); };
for (let k = 0; k < 500 && ex.some((p) => marge(p) < 0.5); k++) for (const p of ex) if (marge(p) < 0.5) { const [x, y] = norme(p), e = p[2] ? 1 : -1; w[0] += 0.2 * e * x; w[1] += 0.2 * e * y; w[2] += 0.2 * e; corrections++; }
const erreurs = (q) => ex.filter((p) => dit(q, p) !== p[2]).length;
console.log('perceptron', w, corrections, erreurs(depart), erreurs(w));
f['13-entrainement'] = [[60, depart, 'au départ'], [445, w, 'à la fin']].map(([x0, q, t]) => {
  const L = 335, y0 = 420, H = 320, px = (v) => x0 + (v / 255) * L, py = (a) => y0 - ((a - 0.9) / 0.85) * H;
  // Droite q0·x + q1·y + q2 = 0 : extrémités sur le bord du cadre.
  const bords = [];
  for (const v of [0, 255]) if (q[1]) { const a = 1.25 + 0.25 * (-(q[2] + (q[0] * (v - 128)) / 128) / q[1]); if (a >= 0.9 && a <= 1.75) bords.push([v, a]); }
  for (const a of [0.9, 1.75]) if (q[0]) { const v = 128 + 128 * (-(q[2] + (q[1] * (a - 1.25)) / 0.25) / q[0]); if (v >= 0 && v <= 255) bords.push([v, a]); }
  const e = erreurs(q);
  return cadre(x0, y0 - H, L, H, fond, encre, 0, 4) + ligne(px(bords[0][0]), py(bords[0][1]), px(bords[1][0]), py(bords[1][1]), ANGLE, 9) + ex.map((p) => (p[2] ? citron(px(p[0]), py(p[1]), 16) : tomate(px(p[0]), py(p[1]), 20, p[0] > 128 ? '#efc02c' : ROUGE)) + (dit(q, p) !== p[2] ? disque(px(p[0]), py(p[1]), 29, 'none', '#b3121d', 5) : '')).join('') +
    texte(x0 + L / 2, 70, t, { taille: 46 }) + texte(x0 + L / 2, 535, `${e} erreur${e > 1 ? 's' : ''}`, { taille: 52, c: e ? '#b3121d' : '#1f7a3a' });
}).join('') + texte(228, 465, 'vert moyen', { taille: 34, c: gris }) + texte(612, 465, 'vert moyen', { taille: 34, c: gris }) + `<text transform="translate(40 260) rotate(-90)" font-size="34" fill="${gris}" text-anchor="middle" font-weight="700">allongement</text>`;

f['14-autres-apprentissages'] = ligne(400, 40, 400, 560, pale, 5) + disque(110, 220, 92, 'none', OBJ, 6) + disque(290, 330, 92, 'none', OBJ, 6) + citron(85, 180, 22) + citron(140, 215, 22) + citron(90, 260, 22) + tomate(265, 290, 25) + tomate(325, 325, 25) + tomate(270, 370, 25) +
  texte(200, 75, 'sans étiquette', { taille: 44 }) + texte(200, 510, 'il fait des groupes', { taille: 40 }) + texte(600, 75, 'par essais', { taille: 44 }) +
  cadre(500, 130, 200, 85, ciel, OBJ, 14, 5) + texte(600, 188, 'essai', { c: OBJ, taille: 46 }) + cadre(480, 330, 240, 85, menthe, LENT, 14, 5) + texte(600, 388, '+1 ou −1', { c: LENT, taille: 46 }) + fleche(665, 220, 665, 322, encre, 8) + fleche(535, 325, 535, 222, encre, 8) + texte(600, 510, 'il cherche les +1', { taille: 40 });

f['15-test'] = Array.from({ length: 100 }, (_, k) => { const i = k % 20, j = Math.floor(k / 20), t = i >= 16; return disque(38 + i * 36 + (t ? 40 : 0), 130 + j * 50, 14, t ? LUM : OBJ); }).join('') + texte(325, 75, '80 exemples', { c: OBJ, taille: 48 }) + texte(690, 75, '20 autres', { c: LUM, taille: 42 }) + texte(310, 435, 'pour apprendre', { c: OBJ, taille: 46 }) + texte(686, 435, 'pour tester', { c: LUM, taille: 36 }) + texte(400, 550, 'on ne mélange jamais les deux', { taille: 48 });
f['17-score-de-confiance'] = citron(150, 260, 85) + [['citron', 92, JAUNE], ['tomate', 8, ROUGE]].map(([t, p, c], i) => { const y = 130 + i * 170; return texte(320, y, t, { ancre: 'start', taille: 46 }) + cadre(320, y + 20, 330, 60, fond, pale, 6) + cadre(320, y + 20, 3.3 * p, 60, c, 'none', 6) + texte(720, y + 66, `${p} %`, { taille: 48 }); }).join('') + texte(400, 540, 'réponse : « citron », score 92 %', { taille: 46 });
f['16-taux-de-reussite'] = (() => {
  const rate = [6, 15], n = 20, ok = n - rate.length;
  return Array.from({ length: n }, (_, k) => { const x = 62 + (k % 7) * 113, y = 75 + Math.floor(k / 7) * 125, ko = rate.includes(k); return ((k * 7) % 3 || k === 6 ? citron(x - 12, y, 27, k === 6 ? VERT : JAUNE) : tomate(x - 12, y, 32, k === 15 ? '#efc02c' : ROUGE)) + (ko ? croix(x + 30, y + 30, 0.95) : coche(x + 30, y + 30, 0.8)); }).join('') + texte(400, 465, `${ok} bonnes réponses sur ${n}`, { taille: 48 }) + texte(400, 550, `${ok} ÷ ${n} = ${(ok / n) * 100} %`, { taille: 58, c: '#1f7a3a' });
})();
f['18-biais'] = texte(210, 70, 'ses exemples', { taille: 44 }) + cadre(25, 95, 370, 310, fond, pale, 16) + [0, 1, 2, 3, 4, 5].map((k) => citron(120 + (k % 2) * 180, 155 + Math.floor(k / 2) * 95, 40)).join('') + texte(615, 70, 'un nouveau fruit', { taille: 44 }) + citron(615, 230, 85, VERT) + texte(615, 400, '?', { taille: 100, c: '#b3121d' }) + texte(400, 485, 'aucun citron vert', { taille: 48 }) + texte(400, 550, 'dans les exemples', { taille: 48 });
f['19-ne-comprend-pas'] = (() => {
  const b = [188, 1.0], rep = dit(w, b) ? 'citron' : 'tomate';
  return disque(170, 225, 115, '#f2cb2e', encre, 5) + courbe(Array.from({ length: 21 }, (_, i) => { const a = rad(-60 + i * 6); return [80 + 110 * Math.cos(a), 225 + 110 * Math.sin(a)]; }), encre, 4) + courbe(Array.from({ length: 21 }, (_, i) => { const a = rad(120 + i * 6); return [260 + 110 * Math.cos(a), 225 + 110 * Math.sin(a)]; }), encre, 4) + texte(170, 420, 'un ballon', { taille: 48 }) + fleche(310, 225, 385, 225, encre, 10) +
    cadre(400, 90, 370, 110, fond, pale, 14) + texte(585, 162, `vert moyen : ${b[0]}`, { taille: 42 }) + cadre(400, 220, 370, 110, fond, pale, 14) + texte(585, 292, `allongement : ${nb(b[1])}`, { taille: 42 }) + texte(585, 420, `« ${rep} »`, { taille: 60, c: '#b3121d' }) + texte(400, 545, 'il compare seulement des nombres', { taille: 44 });
})();
f['20-usages'] = cadre(35, 150, 210, 145, '#fff8e6', encre, 8, 5) + courbe([[35, 155], [140, 235], [245, 155]], encre, 5) + ligne(90, 265, 190, 265, gris, 7) + Array.from({ length: 8 }, (_, i) => `<rect x="382" y="118" width="36" height="210" fill="${gris}" transform="rotate(${i * 22.5} 400 223)"/>`).join('') + disque(400, 223, 82, gris) + disque(400, 223, 28, '#fff') + courbe([[345, 200], [362, 222], [352, 240], [368, 268]], '#b3121d', 8) +
  `<path d="M660 320Q560 200 660 110Q760 200 660 320Z" fill="#5fa463" stroke="${encre}" stroke-width="5"/>` + ligne(660, 350, 660, 150, encre, 5) + [[190, 28], [230, 34], [270, 26]].map(([y, d]) => ligne(660, y + 18, 660 - d, y - 8, encre, 4) + ligne(660, y + 18, 660 + d, y - 8, encre, 4)).join('') +
  nombres([[140, 420, 'lire'], [140, 470, 'une adresse'], [400, 420, 'trouver'], [400, 470, 'un défaut'], [660, 420, 'nommer'], [660, 470, 'une plante']], { taille: 42 }) + texte(400, 565, 'même méthode, autres exemples', { taille: 46 });
f['21-vie-privee'] = disque(220, 210, 110, '#e8c4a2', encre, 5) + `<path d="M108 200Q110 85 220 85Q330 85 332 200Q290 130 220 140Q150 130 108 200Z" fill="#5a4032"/>` + disque(180, 215, 10, encre) + disque(260, 215, 10, encre) + courbe([[185, 265], [220, 280], [255, 265]], encre, 6) + cadre(90, 78, 260, 262, 'none', LUM, 10, 7) +
  courbe([[545, 210], [545, 150], [560, 115], [590, 100], [620, 115], [635, 150], [635, 210]], gris, 18) + cadre(500, 200, 180, 140, '#f7b914', encre, 14, 5) + disque(590, 260, 17, encre) + ligne(590, 265, 590, 300, encre, 11) + texte(400, 440, 'ton visage', { taille: 56 }) + texte(400, 530, 'est une donnée personnelle', { taille: 52, c: LUM });
ecrire('3e/technologie/reconnaitre-un-objet', f);
