// Figures de la leçon « Lumière, rayons et ombres » (5e).
import { texte, ligne, cadre, disque, poly, fleche, rayon, secteur, soleil, ampoule, torche, oeil, ecrire, rad, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ANGLE, ciel, ombre, nuit } from './outils.mjs';
const f = {};
const blanc = '#fff';
const etoile = (x, y) => disque(x, y, 4, '#dfe8f5');
// Balle éclairée d'un côté : (vx) sens de la lumière, moitié sombre du côté opposé.
const balle = (x, y, ra, clair = '#e86a4a', sombre = '#6e2716', a = 0) =>
  `<g transform="rotate(${a} ${x} ${y})">${disque(x, y, ra, clair)}<path d="M${x} ${y - ra}A${ra} ${ra} 0 0 1 ${x} ${y + ra}Z" fill="${sombre}"/></g>`;

f['01-source'] = soleil(150, 210, 62) + texte(150, 400, 'Soleil', { taille: 44 }) +
  `<path d="M400 120Q470 215 440 265Q400 315 360 265Q330 215 400 120Z" fill="${LUM}"/><path d="M400 190Q432 240 418 268Q400 288 382 268Q368 240 400 190Z" fill="${jaune}"/>` + ligne(400, 285, 400, 312, encre, 6) + cadre(368, 308, 64, 40, pale, encre, 4) + texte(400, 400, 'flamme', { taille: 44 }) +
  ampoule(650, 205, 60) + texte(650, 400, 'lampe', { taille: 44 }) + texte(400, 520, 'ils fabriquent leur lumière', { c: LUM, taille: 46 });

f['02-objet-diffusant'] = (() => {
  const X = 500, Y = 280, R = 75;
  return ampoule(110, 270, 55) + rayon(190, 275, X - R - 8, Y, { ep: 9 }) +
    [110, 145, 180 + 35, 250].map((a) => fleche(X + (R + 10) * Math.cos(rad(a)), Y - (R + 10) * Math.sin(rad(a)), X + (R + 130) * Math.cos(rad(a)), Y - (R + 130) * Math.sin(rad(a)), LUM, 6)).join('') +
    balle(X, Y, R) + texte(110, 430, 'lampe', { taille: 42 }) + texte(690, 295, 'balle', { taille: 42 }) + texte(400, 560, 'elle renvoie la lumière reçue', { c: LUM, taille: 44 });
})();

f['03-lune-eclairee'] = cadre(0, 0, 800, 600, nuit, 'none', 0) + [[60, 60], [250, 70], [420, 50], [730, 90], [330, 500], [700, 520], [500, 440]].map((p) => etoile(...p)).join('') +
  soleil(120, 270, 70) + rayon(235, 220, 530, 220) + rayon(235, 270, 520, 270) + rayon(235, 320, 530, 320) + balle(620, 270, 78, '#e9edf2', '#3c4a61') +
  texte(120, 440, 'Soleil', { c: SOLEIL, taille: 44 }) + texte(620, 440, 'Lune', { c: blanc, taille: 44 }) + texte(400, 560, 'la Lune est éclairée', { c: blanc, taille: 46 });

f['04-voir'] = ampoule(200, 110, 52) + texte(335, 100, 'lampe', { taille: 40 }) + rayon(236, 170, 349, 360, { ep: 8 }) + balle(385, 420, 62, '#e86a4a', '#b5472b', 59) + texte(385, 540, 'balle', { taille: 40 }) +
  rayon(435, 371, 638, 172, { ep: 8 }) + oeil(660, 150, -1, 1.25) + texte(690, 265, 'œil', { taille: 40 });

// Trois matières : fenêtre, papier calque, carton. La lampe est derrière.
const matiere = (remplissage, sortie, bas) => ampoule(120, 260, 52) + rayon(190, 200, 352, 200, { ep: 8 }) + rayon(190, 260, 352, 260, { ep: 8 }) + rayon(190, 320, 352, 320, { ep: 8 }) +
  cadre(360, 90, 46, 340, remplissage, encre, 6) + sortie + texte(400, 540, bas, { c: LUM, taille: 46 });
f['05-transparent'] = matiere('#dff1fb', [200, 260, 320].map((y) => rayon(414, y, 610, y, { ep: 8 })).join('') + oeil(650, 260, -1, 1.1), 'la lumière traverse') + texte(382, 70, 'vitre', { taille: 40 });
f['06-translucide'] = matiere('#e9e6da', [200, 260, 320].map((y) => [-32, 0, 32].map((a) => fleche(414, y, 414 + 120 * Math.cos(rad(a)), y + 120 * Math.sin(rad(a)), '#e6a95a', 5)).join('')).join('') + oeil(650, 260, -1, 1.1), 'la lumière s’éparpille') + texte(382, 70, 'papier calque', { taille: 40 });
f['07-opaque'] = matiere('#a47b52', cadre(410, 92, 170, 336, '#dde2e9', 'none', 0) + oeil(650, 260, -1, 1.1), 'la lumière est arrêtée') + texte(382, 70, 'carton', { taille: 40 });

f['08-ligne-droite'] = (() => {
  const ecran = (x, trou) => cadre(x, 90, 22, trou - 90 - 14, gris, 'none', 3) + cadre(x, trou + 14, 22, 420 - trou - 14, gris, 'none', 3);
  return ampoule(90, 260, 45) + ecran(250, 260) + ecran(420, 260) + rayon(140, 260, 665, 260, { ep: 8, ou: 0.93 }) + oeil(690, 260, -1, 1) +
    texte(346, 480, 'tout est aligné', { taille: 42 }) + texte(400, 560, 'la lumière passe', { c: LUM, taille: 46 });
})();
f['09-rayon'] = ampoule(120, 250, 55) + rayon(185, 250, 700, 250, { ep: 10 }) + texte(450, 195, 'rayon de lumière', { c: LUM, taille: 46 }) +
  fleche(330, 420, 450, 285, encre, 5) + texte(330, 470, 'la flèche montre le sens', { taille: 42 });
f['10-faisceau'] = torche(190, 270, 1.05) + poly([[194, 224], [740, 120], [740, 420], [194, 316]], jaune) + ligne(194, 224, 740, 120, LUM, 6) + ligne(194, 316, 740, 420, LUM, 6) +
  rayon(194, 247, 740, 195, { ep: 4 }) + rayon(194, 270, 740, 270, { ep: 4 }) + rayon(194, 293, 740, 345, { ep: 4 }) + texte(450, 510, 'faisceau', { c: LUM, taille: 50 });
f['11-poussiere'] = (() => {
  const grains = Array.from({ length: 46 }, (_, i) => { const x = 215 + ((i * 97) % 515), dy = (((i * 53) % 100) / 100 - 0.5) * 2; return [x, 210 + dy * (28 + (x - 194) * 0.12)]; });
  return cadre(0, 0, 800, 430, nuit, 'none', 0) + torche(190, 210, 0.8).replaceAll(encre, '#8fa0b8') + poly([[194, 178], [740, 112], [740, 308], [194, 242]], '#4b4a3f') +
    grains.map(([x, y]) => disque(x, y, 5, '#ffe08a')).join('') + [380, 560].map((cx) => grains.reduce((a, b) => (Math.hypot(b[0] - cx, b[1] - 225) < Math.hypot(a[0] - cx, a[1] - 225) ? b : a))).map(([x, y]) => disque(x, y, 8, SOLEIL) + fleche(x, y, x + 15, 385, SOLEIL, 5)).join('') +
    texte(400, 495, 'les grains renvoient', { taille: 44 }) + texte(400, 555, 'la lumière vers toi', { taille: 44 });
})();
f['12-miroir'] = (() => {
  const O = [400, 420], a = 40, L = 330, x = L * Math.sin(rad(a)), y = L * Math.cos(rad(a));
  return cadre(120, 422, 560, 24, '#a9c6de', encre, 3) + ligne(O[0], 420, O[0], 90, gris, 4, '12 12') + secteur(...O, 90, 90 + a, 110) + secteur(...O, 90 - a, 90, 110) +
    rayon(O[0] - x, O[1] - y, ...O, { ep: 9 }) + rayon(...O, O[0] + x, O[1] - y, { ep: 9 }) + texte(365, 285, '40°', { c: ANGLE, taille: 34 }) + texte(437, 285, '40°', { c: ANGLE, taille: 34 }) +
    texte(400, 510, 'miroir', { taille: 44 }) + texte(400, 570, 'les deux angles sont égaux', { c: ANGLE, taille: 42 });
})();
f['13-laser'] = cadre(50, 215, 190, 60, encre, 'none', 12) + ligne(240, 245, 590, 245, '#d6202b', 8) + oeil(610, 245, -1, 1.35) +
  ligne(395, 160, 525, 330, '#b3121d', 16) + ligne(525, 160, 395, 330, '#b3121d', 16) + texte(145, 345, 'laser', { taille: 44 }) + texte(400, 490, 'jamais vers un œil', { c: '#b3121d', taille: 54 });

const obs = '#9aa5b5';
f['14-ombre-propre'] = ampoule(120, 270, 52) + rayon(195, 225, 440, 225) + rayon(195, 275, 430, 275) + rayon(195, 325, 440, 325) + balle(540, 275, 105) +
  texte(400, 100, 'côté éclairé', { c: LUM, taille: 42 }) + fleche(420, 120, 480, 195, LUM, 5) + texte(620, 500, 'ombre propre', { taille: 46 }) + fleche(620, 455, 600, 350, encre, 5);
// Projection exacte : lampe ponctuelle S, balle de rayon ra, mur en x = M. Tangentes par la distance.
const tangentes = (S, C, ra, M) => {
  const d = C[0] - S[0], a = Math.asin(ra / d);
  return { y: (x) => (x - S[0]) * Math.tan(a), t: [S[0] + Math.sqrt(d * d - ra * ra) * Math.cos(a), Math.sqrt(d * d - ra * ra) * Math.sin(a)] };
};
const scene = (S, C, ra, M, haut = 40, bas = 480) => {
  const g = tangentes(S, C, ra, M), m = g.y(M);
  return { m, s: poly([[g.t[0], C[1] - g.t[1]], [M, C[1] - m], [M, C[1] + m], [g.t[0], C[1] + g.t[1]]], '#dde2e9') +
    rayon(...S, M, C[1] - m, { ou: 0.3 }) + rayon(...S, M, C[1] + m, { ou: 0.3 }) + cadre(M, haut, 26, bas - haut, jaune, encre, 3) + cadre(M, C[1] - m, 26, 2 * m, ombre, encre, 0) + balle(...C, ra) };
};
f['15-ombre-portee'] = scene([110, 260], [370, 260], 62, 660).s + ampoule(90, 260, 40) + texte(370, 540, 'balle', { taille: 40 }) + texte(640, 540, 'ombre portée', { taille: 42 }) + ligne(370, 500, 370, 335, encre, 4) + fleche(590, 500, 656, 325, encre, 5);
f['16-zone-d-ombre'] = scene([110, 250], [370, 250], 62, 660).s + ampoule(90, 250, 40) + oeil(575, 250, -1, 0.85) + texte(520, 540, 'ici, on ne voit pas la lampe', { taille: 42 }) + fleche(560, 490, 575, 300, encre, 5);
f['17-taille-de-l-ombre'] = (() => {
  // Deux scènes superposées : balle près de la lampe (150), puis loin (330) ; mur à 600.
  const rang = (y, d) => { const q = scene([90, y], [90 + d, y], 30, 640, y - 130, y + 130); return q.s + ampoule(80, y, 26); };
  return rang(150, 150) + rang(430, 330) + texte(290, 60, 'près : grande ombre', { taille: 38 }) + texte(290, 345, 'loin : petite ombre', { taille: 38 }) ;
})();
f['18-soleil-bas'] = (() => {
  const bloc = (x, h, a) => { const L = h / Math.tan(rad(a)); return ligne(x - 40, 440, 760 > x + L ? x + L + 20 : 760, 440, gris, 5) + ligne(x, 440, x + L, 440, ombre, 14) + rayon(x - 110 * Math.cos(rad(a)), 440 - h - 110 * Math.sin(rad(a)), x + L, 440, { ou: 0.42 }) + ligne(x, 440, x, 440 - h, OBJ, 14); };
  return bloc(130, 150, 65) + bloc(450, 150, 30) + soleil(130 - 150 * Math.cos(rad(65)), 440 - 150 - 185 * Math.sin(rad(65)), 30, 10) + soleil(450 - 160 * Math.cos(rad(30)), 440 - 150 - 160 * Math.sin(rad(30)), 30, 10) +
    texte(170, 510, 'Soleil haut', { taille: 40 }) + texte(170, 560, 'ombre courte', { taille: 40 }) + texte(580, 510, 'Soleil bas', { taille: 40 }) + texte(580, 560, 'ombre longue', { taille: 40 });
})();
// Éclipses : tailles et distances non respectées, alignement et cônes tracés par les tangentes extérieures.
const eclipse = (petit, grand, noms, bout = grand.c[0]) => {
  const S = [120, 250], RS = 85;
  const cone = (C, ra) => { const d = C[0] - S[0], xA = C[0] + (ra * d) / (RS - ra); return xA; };
  const xA = cone(petit.c, petit.r), yb = (x) => (petit.r * (xA - x)) / (xA - petit.c[0]), fin = bout;
  return cadre(0, 0, 800, 600, nuit, 'none', 0) + ligne(S[0], S[1] - RS, fin, 250 - yb(fin), '#e0b45a', 3) + ligne(S[0], S[1] + RS, fin, 250 + yb(fin), '#e0b45a', 3) +
    poly([[petit.c[0], 250 - yb(petit.c[0])], [fin, 250 - yb(fin)], [fin, 250 + yb(fin)], [petit.c[0], 250 + yb(petit.c[0])]], '#05080f') + disque(...S, RS, SOLEIL) + grand.s + petit.s +
    texte(120, 430, 'Soleil', { c: SOLEIL, taille: 42 }) + texte(petit.c[0], 430, noms[0], { c: blanc, taille: 42 }) + texte(grand.c[0], 430, noms[1], { c: blanc, taille: 42 }) + texte(400, 545, noms[2], { c: blanc, taille: 40 });
};
const terre = (x, ra) => disque(x, 250, ra, '#3f86d6') + `<path d="M${x - ra * 0.5} ${250 - ra * 0.5}q${ra * 0.5} ${-ra * 0.3} ${ra * 0.7} ${ra * 0.2}q${-ra * 0.1} ${ra * 0.5} ${-ra * 0.5} ${ra * 0.5}Z" fill="#5fa463"/>` + `<path d="M${x} ${250 - ra}A${ra} ${ra} 0 0 1 ${x} ${250 + ra}Z" fill="#0b1626" opacity=".6"/>`;
f['19-eclipse-de-soleil'] = eclipse({ c: [510, 250], r: 24, s: balle(510, 250, 24, '#e9edf2', '#3c4a61') }, { c: [670, 250], s: terre(670, 62) }, ['Lune', 'Terre', 'la Lune cache le Soleil']);
f['20-eclipse-de-lune'] = eclipse({ c: [480, 250], r: 62, s: terre(480, 62) }, { c: [690, 250], s: disque(690, 250, 22, '#8c4a34') }, ['Terre', 'Lune', 'la Lune est dans l’ombre'], 800);
ecrire('5e/physique-chimie/lumiere-rayons-ombres', f);
