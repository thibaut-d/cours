// Figures de la leçon « La vitesse de la lumière » (4e). Longueurs, durées et positions sortent des valeurs ci-dessous.
import { texte, ligne, cadre, disque, poly, courbe, fleche, rayon, etiquette, soleil, torche, oeil, ecrire, rad, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ANGLE, ciel, peche, menthe, lilas, nuit, ombre } from './outils.mjs';
const f = {};
const C = 300000, SON = 340, LUNE = 384000, TOUR = 40075, D_TERRE = 12742, D_LUNE = 3474; // km/s, m/s, km
const terre = (x, y, ra) => disque(x, y, ra, '#3f86d6') + `<path d="M${x - ra * 0.5} ${y - ra * 0.5}q${ra * 0.5} ${-ra * 0.3} ${ra * 0.7} ${ra * 0.2}q${-ra * 0.1} ${ra * 0.5} ${-ra * 0.5} ${ra * 0.5}Z" fill="#5fa463"/>`;
const lune = (x, y, ra) => disque(x, y, ra, '#c9d0d9', gris, 3) + disque(x - ra * 0.3, y - ra * 0.2, ra * 0.2, '#aab3bf') + disque(x + ra * 0.25, y + ra * 0.3, ra * 0.15, '#aab3bf');
const nuage = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M-95 30a38 38 0 0 1 8 -75a58 58 0 0 1 106 -14a46 46 0 0 1 72 50a30 30 0 0 1 -10 39Z" fill="#5d6b80"/></g>`;
const eclair = (x, y, e = 1) => `<path transform="translate(${x} ${y}) scale(${e})" d="M10 0L-32 78H-4L-22 160L42 58H12L34 0Z" fill="${SOLEIL}" stroke="${LUM}" stroke-width="4" stroke-linejoin="round"/>`;
const perso = (x, sol, c = encre) => disque(x, sol - 118, 21, c) + ligne(x, sol - 92, x, sol - 45, c, 22) + ligne(x, sol - 45, x - 15, sol - 4, c, 11) + ligne(x, sol - 45, x + 15, sol - 4, c, 11);
const etoile = (x, y, ra, c = SOLEIL) => poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? ra * 0.45 : ra; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), c);
/** Cote : trait à deux pointes. */
const cote = (x1, x2, y, c = encre) => fleche((x1 + x2) / 2, y, x1, y, c, 5) + fleche((x1 + x2) / 2, y, x2, y, c, 5);

// Une seconde après l'éclair, pour un orage à 1 020 m : la lumière est arrivée, le son a fait le tiers du chemin.
f['01-eclair-puis-tonnerre'] = (() => {
  const x0 = 150, x1 = 690, L = x1 - x0, part = SON / 1020;
  return nuage(x0 - 10, 110) + eclair(x0, 140, 1.25) + ligne(40, 440, 760, 440, gris, 6) + perso(x1 + 25, 438) +
    fleche(x0 + 65, 215, x1 - 15, 215, LUM, 9) + texte(430, 190, 'lumière : arrivée', { c: LUM, taille: 42 }) +
    fleche(x0 + 65, 335, x0 + 65 + (L - 80) * part, 335, OBJ, 9) + ligne(x0 + 80 + (L - 80) * part, 335, x1 - 25, 335, pale, 6, '4 18') + texte(480, 310, 'son : en route', { c: OBJ, taille: 42 }) +
    texte(400, 535, '1 seconde après l’éclair', { taille: 48 });
})();
f['02-vitesse-de-la-lumiere'] = (() => {
  const n = C / TOUR, X = 400, Y = 235; // 7,49 tours
  const pts = Array.from({ length: 400 }, (_, i) => { const t = (i / 399) * n, ra = 92 + t * 15; return [X + ra * Math.cos(2 * Math.PI * t - Math.PI / 2), Y + ra * Math.sin(2 * Math.PI * t - Math.PI / 2)]; });
  const a = pts.at(-2), b = pts.at(-1), q = 26 / Math.hypot(b[0] - a[0], b[1] - a[1]);
  return courbe(pts, LUM, 5) + fleche(...b, b[0] + q * (b[0] - a[0]), b[1] + q * (b[1] - a[1]), LUM, 5) + terre(X, Y, 78) + texte(400, 505, '300 000 km en 1 seconde', { c: LUM, taille: 50 }) + texte(400, 565, '7 fois et demie le tour de la Terre', { taille: 38 });
})();
f['03-dans-l-air'] = (() => {
  const barre = (y, nom, n, c, fd, val) => texte(40, y + 52, nom, { ancre: 'start', taille: 44 }) + cadre(170, y, (580 * 1) / n, 76, fd, c, 10) + texte(195, y + 53, val, { ancre: 'start', c, taille: 40 });
  return texte(400, 85, 'chemin parcouru en 1 seconde', { taille: 44 }) + barre(150, 'vide', 1, LUM, jaune, '300 000 km') + barre(280, 'air', 1.00029, LUM, jaune, 'presque 300 000 km') + barre(410, 'eau', 1.33, LENT, menthe, '226 000 km');
})();
// Deux échelles différentes : une piste de 340 m, puis le trajet Terre-Lune.
f['04-vitesse-du-son'] = (() => {
  const L = 560, x0 = 110, xl = x0 + L * (C / LUNE);
  return texte(400, 70, 'en 1 seconde', { taille: 50 }) +
    [0, 1, 2, 3].map((i) => cadre(x0 + (i * 100 * L) / SON, 175, (Math.min(100, SON - 100 * i) * L) / SON, 46, i % 2 ? '#cfe6cf' : '#a9d3ab', 'none', 0)).join('') +
    fleche(x0, 150, x0 + L, 150, OBJ, 9) + texte(400, 275, 'son : 340 m', { c: OBJ, taille: 46 }) +
    ligne(x0 + 30, 400, x0 + L, 400, pale, 5, '4 16') + terre(x0 - 20, 400, 42) + lune(x0 + L + 20, 400, 22) + fleche(x0 + 28, 400, xl, 400, LUM, 9) + texte(400, 520, 'lumière : 300 000 km', { c: LUM, taille: 46 }) + texte(x0 - 20, 480, 'Terre', { taille: 36 }) + texte(x0 + L + 20, 480, 'Lune', { taille: 36 });
})();
f['05-distance-de-l-orage'] = (() => {
  const x0 = 700, u = 190;
  return nuage(110, 100, 0.85) + eclair(118, 125, 1.05) + perso(x0 + 20, 350) + ligne(60, 352, 760, 352, gris, 6) +
    [1, 2, 3].map((s) => ligne(x0 - s * u, 340, x0 - s * u, 385, OBJ, 7) + texte(x0 - s * u + (s === 3 ? 0 : 0), 430, `${s} s`, { c: OBJ, taille: 42 }) + texte(x0 - s * u, 480, `${String(s * SON).replace(/(\d)(\d{3})$/, '$1 $2')} m`, { taille: 36 })).join('') +
    fleche(x0 - 3 * u + 60, 290, x0 - 25, 290, OBJ, 8) + texte(420, 262, 'son', { c: OBJ, taille: 42 }) + texte(400, 565, '3 secondes : environ 1 km', { taille: 46 });
})();
f['06-calculer-une-duree'] = cadre(40, 50, 720, 120, fond, encre) + texte(400, 128, 'durée = distance ÷ vitesse', { taille: 50 }) +
  disque(90, 290, 16, LUM) + disque(710, 290, 16, LUM) + rayon(106, 290, 694, 290, { ep: 8 }) + texte(400, 250, '600 000 km', { taille: 44 }) +
  texte(400, 420, '600 000 ÷ 300 000 = 2', { taille: 50 }) + texte(400, 525, 'la lumière met 2 secondes', { c: LUM, taille: 48 });
// Tailles et distance à la même échelle.
f['07-lumiere-de-la-lune'] = (() => {
  const x0 = 60, x1 = 740, k = (x1 - x0) / LUNE;
  return cadre(0, 0, 800, 600, nuit, 'none', 0) + terre(x0, 250, (D_TERRE / 2) * k) + disque(x1, 250, (D_LUNE / 2) * k, '#e9edf2') + rayon(x1 - 14, 250, x0 + 20, 250, { ep: 5, c: SOLEIL }) +
    texte(40, 325, 'Terre', { ancre: 'start', c: '#fff', taille: 42 }) + texte(765, 325, 'Lune', { ancre: 'end', c: '#fff', taille: 42 }) + texte(400, 205, '384 000 km', { c: '#fff', taille: 46 }) +
    texte(400, 100, 'tailles et distance à l’échelle', { c: pale, taille: 38 }) + texte(400, 480, '1,28 seconde', { c: SOLEIL, taille: 64 });
})();
f['08-lumiere-du-soleil'] = cadre(0, 0, 800, 600, nuit, 'none', 0) + soleil(130, 240, 72) + terre(700, 240, 26) + rayon(250, 240, 665, 240, { c: SOLEIL, ep: 8 }) +
  texte(130, 400, 'Soleil', { c: '#fff', taille: 42 }) + texte(700, 400, 'Terre', { c: '#fff', taille: 42 }) + texte(455, 195, '150 millions de km', { c: '#fff', taille: 42 }) + texte(400, 520, '8 minutes 20 secondes', { c: SOLEIL, taille: 60 });
f['09-annee-lumiere'] = (() => {
  const x0 = 60, x1 = 740;
  return texte(400, 85, '1 an de voyage', { c: LUM, taille: 50 }) + rayon(x0, 160, x1, 160, { ep: 9 }) + Array.from({ length: 13 }, (_, i) => ligne(x0 + ((x1 - x0) * i) / 12, 178, x0 + ((x1 - x0) * i) / 12, i % 12 ? 200 : 225, gris, 5)).join('') +
    cote(x0, x1, 270, OBJ) + texte(400, 345, '1 année-lumière', { c: OBJ, taille: 58 }) + cadre(50, 410, 700, 130, ciel, OBJ) + texte(400, 492, '9 460 milliards de km', { taille: 54 });
})();
f['10-choisir-l-unite'] = terre(110, 150, 48) + lune(690, 150, 26) + cote(180, 640, 150, encre) + texte(410, 115, '384 000 km', { taille: 48 }) + texte(400, 250, 'pour la Lune : le kilomètre', { taille: 40 }) + ligne(40, 300, 760, 300, pale, 4) +
  soleil(110, 415, 38, 10) + etoile(690, 415, 40, '#d9572f') + cote(200, 635, 415, OBJ) + texte(415, 380, '4,2 années-lumière', { c: OBJ, taille: 46 }) + texte(400, 545, 'pour une étoile : l’année-lumière', { c: OBJ, taille: 40 });
f['11-voir-dans-le-passe'] = cadre(0, 0, 800, 600, nuit, 'none', 0) + etoile(120, 220, 62, '#cfe0ff') + rayon(200, 220, 640, 220, { c: SOLEIL, ep: 8 }) + oeil(675, 220, -1, 1).replaceAll(encre, '#dfe8f5') +
  texte(120, 350, 'départ', { c: '#fff', taille: 42 }) + texte(130, 405, 'il y a 9 ans', { c: SOLEIL, taille: 42 }) + texte(660, 350, 'arrivée', { c: '#fff', taille: 42 }) + texte(660, 405, 'ce soir', { c: SOLEIL, taille: 42 }) + texte(400, 530, 'tu vois l’étoile d’il y a 9 ans', { c: '#fff', taille: 46 });
f['12-aller-retour'] = cadre(45, 170, 130, 90, encre, 'none', 12) + cadre(160, 190, 24, 50, LUM, 'none', 4) + cadre(690, 60, 60, 300, '#d9c7ae', encre, 4) + rayon(195, 195, 685, 195, { ep: 8 }) + rayon(685, 235, 195, 235, { ep: 8, c: IMG }) +
  texte(435, 165, 'aller', { c: LUM, taille: 44 }) + texte(435, 295, 'retour', { c: IMG, taille: 44 }) + texte(110, 320, 'appareil', { taille: 38 }) + texte(720, 410, 'mur', { taille: 38 }) + texte(400, 495, 'on calcule tout le trajet,', { taille: 46 }) + texte(400, 555, 'puis on divise par 2', { taille: 46 });
f['13-laser-lune'] = cadre(0, 0, 800, 600, nuit, 'none', 0) + terre(105, 215, 68) + lune(690, 215, 38) + cadre(645, 200, 12, 30, '#bfe3ff', '#fff', 2, 3) + rayon(178, 195, 640, 205, { c: '#7bea8c', ep: 7 }) + rayon(640, 225, 178, 235, { c: '#7bea8c', ep: 7, ou: 0.55 }) +
  texte(105, 340, 'Terre', { c: '#fff', taille: 40 }) + texte(690, 340, 'Lune', { c: '#fff', taille: 40 }) + texte(400, 165, 'aller-retour : 2,56 s', { c: '#fff', taille: 44 }) + texte(400, 455, '300 000 × 2,56 ÷ 2', { c: '#fff', taille: 50 }) + texte(400, 535, '= 384 000 km', { c: SOLEIL, taille: 58 });

const teintes = ['#7a3fc4', '#2f5fe0', '#1fa35b', '#f2cf1d', '#ef8a1b', '#d6302b'];
const bandeVisible = (x, y, l, h) => teintes.slice().reverse().map((c, i) => `<rect x="${x + (i * l) / 6}" y="${y}" width="${l / 6 + 0.5}" height="${h}" fill="${c}"/>`).join('');
f['14-famille-de-rayonnements'] = (() => {
  const rang = (i, nom, c, fd) => cadre(60, 70 + i * 86, 680, 74, fd, c, 12) + texte(400, 121 + i * 86, nom, { c, taille: 44 });
  return rang(0, 'ondes radio', OBJ, ciel) + rang(1, 'infrarouge', IMG, peche) + bandeVisible(60, 242, 680, 74) + cadre(235, 249, 330, 60, '#fff', 'none', 10) + texte(400, 293, 'lumière visible', { taille: 42 }) + rang(3, 'ultraviolet', ANGLE, lilas) + rang(4, 'rayons X', encre, fond) + texte(400, 555, 'tous à la même vitesse dans le vide', { c: LUM, taille: 40 });
})();
const onde = (x1, x2, y, amp, l, c, ep = 6) => courbe(Array.from({ length: 161 }, (_, i) => { const x = x1 + ((x2 - x1) * i) / 160; return [x, y + amp * Math.sin((2 * Math.PI * (x - x1)) / l)]; }), c, ep);
f['15-ondes-radio'] = ligne(150, 130, 90, 440, encre, 10) + ligne(150, 130, 210, 440, encre, 10) + ligne(128, 245, 172, 245, encre, 8) + ligne(108, 345, 192, 345, encre, 8) + disque(150, 120, 16, OBJ) +
  [60, 105, 150].map((ra) => `<path d="M${150 + ra * Math.cos(rad(40))} ${120 - ra * Math.sin(rad(40))}A${ra} ${ra} 0 0 1 ${150 + ra * Math.cos(rad(40))} ${120 + ra * Math.sin(rad(40))}" fill="none" stroke="${OBJ}" stroke-width="8" stroke-linecap="round"/>`).join('') +
  onde(330, 555, 250, 28, 75, OBJ, 8) + cadre(590, 130, 150, 270, encre, 'none', 22) + cadre(604, 158, 122, 210, ciel, 'none', 6) + texte(150, 500, 'antenne', { taille: 42 }) + texte(665, 500, 'téléphone', { taille: 42 }) + texte(400, 570, 'elles transportent la voix et les données', { c: OBJ, taille: 36 });
f['16-infrarouge'] = `<g transform="translate(150 260) rotate(0)">${cadre(-90, -45, 180, 90, encre, 'none', 18)}${[-60, -25, 10].map((x) => disque(x, -14, 10, pale) + disque(x, 16, 10, pale)).join('')}${cadre(88, -20, 14, 40, '#d6302b', 'none', 4)}</g>` +
  [-34, 0, 34].map((d) => ligne(270, 260 + d * 0.5, 535, 260 + d * 1.9, IMG, 7, '18 14')).join('') + cadre(560, 130, 190, 250, encre, 'none', 12) + cadre(574, 144, 162, 222, ciel, 'none', 4) +
  texte(170, 375, 'télécommande', { taille: 40 }) + texte(655, 440, 'téléviseur', { taille: 40 }) + texte(405, 160, 'infrarouge', { c: IMG, taille: 44 }) + texte(400, 545, 'invisible pour ton œil', { taille: 48 });
f['17-ultraviolet'] = (() => {
  const bloc = (x) => cadre(x, 360, 300, 90, '#e3a983', 'none', 10);
  const rayons = (x, fin) => [60, 150, 240].map((d) => fleche(x + d, 200, x + d, fin, ANGLE, 8)).join('');
  return soleil(400, 80, 38, 12) + bloc(60) + bloc(440) + cadre(440, 335, 300, 26, '#fff', gris, 8, 4) + rayons(60, 385) + rayons(440, 332) + fleche(680, 362, 680, 428, ANGLE, 3) + texte(210, 175, 'ultraviolet', { c: ANGLE, taille: 40 }) + texte(590, 175, 'ultraviolet', { c: ANGLE, taille: 40 }) +
    texte(210, 430, 'peau', { taille: 38 }) + texte(590, 430, 'peau', { taille: 38 }) + texte(210, 520, 'sans crème', { c: IMG, taille: 44 }) + texte(590, 520, 'avec crème', { c: LENT, taille: 44 });
})();
f['18-rayons-x'] = [170, 240, 310, 380, 450].map((y, i) => (i === 2 ? fleche(60, y, 335, y, encre, 7) : fleche(60, y, 640, y, encre, 7))).join('') + cadre(300, 120, 160, 380, '#f0c3a6', 'none', 30).replace('/>', ' opacity=".75"/>') + cadre(340, 275, 80, 70, '#fffdf4', gris, 14) +
  cadre(660, 120, 50, 380, '#1b1f27', 'none', 4) + cadre(660, 275, 50, 70, '#f4f6f9', 'none', 0) + texte(120, 80, 'rayons X', { taille: 42 }) + texte(380, 80, 'corps', { taille: 42 }) + texte(685, 80, 'image', { taille: 42 }) + texte(380, 325, 'os', { taille: 40 }) + fleche(426, 310, 640, 310, encre, 2) + texte(400, 565, 'l’os en arrête beaucoup, il paraît blanc', { taille: 38 });
const feu = (x, rouge) => cadre(x - 55, 60, 110, 290, encre, 'none', 26) + disque(x, 118, 34, rouge ? '#ff3b30' : '#4a2a2c') + disque(x, 205, 34, '#4d4022') + disque(x, 292, 34, rouge ? '#1f4030' : '#2ee07a') + cadre(x - 9, 350, 18, 60, encre, 'none', 0);
f['19-signal-lumineux'] = feu(200, true) + feu(600, false) + texte(200, 470, 'arrête-toi', { c: '#c4261d', taille: 50 }) + texte(600, 470, 'passe', { c: LENT, taille: 50 }) + texte(400, 560, 'chaque lumière porte un message', { taille: 42 });
f['20-code'] = (() => {
  const bits = [1, 0, 1, 1, 0], l = 144;
  return bits.map((b, i) => cadre(40 + i * l, 90, l - 14, 230, b ? jaune : ombre, b ? LUM : 'none', 14) + (b ? disque(105 + i * l, 205, 40, SOLEIL) : disque(105 + i * l, 205, 40, '#556174')) + texte(105 + i * l, 410, b, { c: b ? LUM : encre, taille: 70 })).join('') + texte(215, 540, 'allumé : 1', { c: LUM, taille: 48 }) + texte(585, 540, 'éteint : 0', { taille: 48 });
})();
// Rebonds avec le même angle : 75° de la normale, au-dessus de l'angle limite verre-air (43°), donc aucune fuite.
f['21-fibre-optique'] = (() => {
  const y0 = 200, h = 90, dx = h * Math.tan(rad(75)), pts = [[40, y0 + h / 2]];
  let y = y0, x = 40 + dx / 2; while (x < 760) { pts.push([x, y]); y = y === y0 ? y0 + h : y0; x += dx; }
  const [px, py] = pts.at(-1), reste = 760 - px; pts.push([760, py + (py === y0 ? 1 : -1) * (reste / Math.tan(rad(75)))]);
  return cadre(40, y0 - 34, 720, h + 68, '#b9d9d3', 'none', 6) + cadre(40, y0, 720, h, '#eafaf6', LENT, 0, 4) + pts.slice(1).map((p, i) => rayon(...pts[i], ...p, { ep: 7 })).join('') + texte(400, 120, 'fibre de verre', { c: LENT, taille: 46 }) +
    texte(400, 420, 'la lumière rebondit', { c: LUM, taille: 48 }) + texte(400, 480, 'et reste à l’intérieur', { c: LUM, taille: 48 });
})();
ecrire('4e/physique-chimie/vitesse-de-la-lumiere', f);
