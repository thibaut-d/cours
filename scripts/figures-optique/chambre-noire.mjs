// Figures de la leçon « La chambre noire » (3e). Chaque image est calculée : tout rayon passe par le trou, l'écran coupe les rayons.
import { texte as brut, ligne, cadre, disque, poly, fleche, rayon, objet, arbre, soleil, ecrire, rad, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ciel, peche, menthe, nuit } from './outils.mjs';
const f = {};
// Texte entouré de blanc : il reste lisible s'il passe près d'un trait.
const texte = (x, y, t, o) => brut(x, y, t, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="10" stroke-linejoin="round" ');
const carton = '#8a6a4c', calque = '#f3e6b8';
/** Image d'un point (x, y) par le trou T, sur l'écran d'abscisse E. */
const image = (x, y, T, E) => T[1] + ((T[1] - y) * (E - T[0])) / (T[0] - x);
/** Boîte en coupe : face percée à gauche (trou de demi-hauteur e), écran en papier calque à droite. */
const boite = (T, E, h, b, e = 5) =>
  cadre(T[0], h, E - T[0], b - h, '#eef1f5', 'none', 0) + ligne(T[0], h, E, h, carton, 12) + ligne(T[0], b, E, b, carton, 12) +
  ligne(T[0], h, T[0], T[1] - e - 6, carton, 12) + ligne(T[0], T[1] + e + 6, T[0], b, carton, 12) + ligne(E, h, E, b, '#d9bf5c', 14);
/** Arbre renversé, de la base (y1) à la cime (y2 > y1). */
const arbreRenverse = (x, y1, y2) => `<g transform="translate(${x} ${y1}) rotate(180)">${arbre(0, 0, y2 - y1)}</g>`;
const double = (x1, y1, x2, y2, c = gris) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return fleche(mx, my, x1, y1, c, 4) + fleche(mx, my, x2, y2, c, 4); };

// Scène commune : arbre de 300 px à 360 px du trou, écran 200 px derrière le trou.
const XA = 140, SOL = 410, H = 300, T = [500, 260], E = 700;
const yCime = image(XA, SOL - H, T, E), yPied = image(XA, SOL, T, E);

f['01-chambre-noire'] = (() => {
  const t = [250, 270], e = 620;
  return boite(t, e, 130, 410, 7) + fleche(130, 200, 236, 262, LUM, 6) + texte(125, 130, 'petit', { c: LUM, taille: 44 }) + texte(125, 178, 'trou', { c: LUM, taille: 44 }) +
    texte(435, 285, 'boîte fermée', { taille: 46 }) + fleche(690, 200, 634, 262, encre, 5) + texte(705, 130, 'papier', { taille: 42 }) + texte(705, 178, 'calque', { taille: 42 }) + texte(400, 530, 'chambre noire', { taille: 56 });
})();
f['02-ecran'] = cadre(170, 40, 460, 440, carton, encre, 14) + cadre(205, 75, 390, 370, calque, encre, 6) + ligne(212, 130, 588, 130, '#9a8a55', 5) + arbreRenverse(400, 130, 400) +
  texte(400, 555, 'l’image se forme sur l’écran', { c: IMG, taille: 46 });
f['03-point'] = (() => {
  const P = [290, 140];
  return arbre(290, 480, 340) + [170, 140, 110, 70, 35, 5, -25, 200].map((a) => fleche(P[0] + 22 * Math.cos(rad(a)), P[1] - 22 * Math.sin(rad(a)), P[0] + 125 * Math.cos(rad(a)), P[1] - 125 * Math.sin(rad(a)), LUM, 6)).join('') + disque(...P, 14, LUM, encre, 4) +
    texte(610, 235, 'un point', { taille: 46 }) + texte(610, 290, 'de l’arbre', { taille: 46 }) + texte(400, 560, 'la lumière part partout', { c: LUM, taille: 48 });
})();
f['04-tri'] = (() => {
  const P = [XA, SOL - H], b = boite(T, E, 90, 430);
  return arbre(XA, SOL, H) + b + [130, 190, 330, 390].map((y) => rayon(...P, T[0] - 8, y, { c: '#e6b877', ep: 5, ou: 0.6 })).join('') + rayon(...P, E - 8, image(...P, T, E - 8), { ep: 8, ou: 0.42 }) +
    disque(...P, 12, LUM, encre, 4) + texte(400, 545, 'un seul passage : le trou', { c: LUM, taille: 48 });
})();
const base = boite(T, E, 130, 390) + arbre(XA, SOL, H);
f['05-haut-en-bas'] = base + rayon(XA, SOL - H, E - 8, image(XA, SOL - H, T, E - 8), { ep: 8, ou: 0.42 }) + disque(XA, SOL - H, 12, LUM, encre, 4) + disque(E - 4, yCime, 12, LUM, encre, 4) +
  texte(260, 80, 'haut', { taille: 46 }) + texte(748, yCime + 14, 'bas', { taille: 40 }) + texte(400, 545, 'du haut vers le bas', { c: LUM, taille: 50 });
f['06-image-renversee'] = base + rayon(XA, SOL - H, E - 8, image(XA, SOL - H, T, E - 8), { ep: 6, ou: 0.42 }) + rayon(XA, SOL, E - 8, image(XA, SOL, T, E - 8), { ep: 6, ou: 0.42 }) +
  objet(E - 4, yPied, yCime, IMG, 10) + texte(XA, 480, 'arbre', { c: OBJ, taille: 44 }) + texte(E - 20, 480, 'image', { c: IMG, taille: 44 }) + texte(400, 560, 'l’image est renversée', { c: IMG, taille: 48 });
f['07-gauche-droite'] = (() => {
  // Vue de dessus : objets en haut, trou en (400, 300), écran en y = 440.
  const t = [400, 300], ye = 440, yo = 110, im = (x) => t[0] + ((t[0] - x) * (ye - t[1])) / (t[1] - yo), g = 190, d = 610;
  const maison = (x, y, c) => cadre(x - 34, y - 34, 68, 68, c, encre, 4) + ligne(x - 34, y, x + 34, y, encre, 4);
  return cadre(220, 300, 360, 140, '#eef1f5', 'none', 0) + ligne(220, 300, 388, 300, carton, 12) + ligne(412, 300, 580, 300, carton, 12) + ligne(220, 300, 220, 440, carton, 12) + ligne(580, 300, 580, 440, carton, 12) + ligne(220, 440, 580, 440, '#d9bf5c', 14) +
    rayon(g, yo, im(g), ye - 8, { ou: 0.4 }) + rayon(d, yo, im(d), ye - 8, { ou: 0.4 }) + disque(g, yo, 38, '#5fa463', encre, 4) + maison(d, yo, '#d98a6a') +
    disque(im(g), ye, 20, '#5fa463', encre, 4) + cadre(im(d) - 18, ye - 18, 36, 36, '#d98a6a', encre, 4) + texte(g, 55, 'arbre', { taille: 42 }) + texte(d, 55, 'maison', { taille: 42 }) +
    texte(im(g) + 10, 510, 'arbre', { taille: 40 }) + texte(im(d) - 15, 510, 'maison', { taille: 40 }) + texte(400, 575, 'vu de dessus : tout est croisé', { taille: 42 });
})();
f['08-modele-du-rayon'] = base + [SOL - H, SOL - H * 0.65, SOL].map((y) => rayon(XA, y, E - 8, image(XA, y, T, E - 8), { ep: 6, ou: 0.42 }) + disque(XA, y, 10, LUM, encre, 3) + disque(E - 4, image(XA, y, T, E), 10, LUM, encre, 3)).join('') +
  texte(400, 490, 'chaque rayon va tout droit', { c: LUM, taille: 46 }) + texte(400, 555, 'et passe par le trou', { taille: 46 });

// Deux triangles opposés par le trou, avec les longueurs écrites.
const papillon = ({ xa = XA, haut = SOL - H, bas = SOL, t = T, e = E, fondA = ciel, fondI = peche } = {}) =>
  poly([[xa, haut], [xa, bas], t], fondA) + poly([[e, image(xa, haut, t, e)], [e, image(xa, bas, t, e)], t], fondI) + ligne(xa, haut, e, image(xa, haut, t, e), LUM, 6) + ligne(xa, bas, e, image(xa, bas, t, e), LUM, 6) +
  objet(xa, bas, haut, OBJ, 10) + objet(e, image(xa, bas, t, e), image(xa, haut, t, e), IMG, 10) + disque(...t, 9, encre);
f['09-deux-triangles'] = papillon() + texte(XA - 5, 480, 'arbre', { c: OBJ, taille: 44 }) + texte(E, 480, 'image', { c: IMG, taille: 44 }) + texte(T[0], 180, 'trou', { taille: 44 }) + texte(400, 560, 'deux triangles opposés', { taille: 48 });
f['10-meme-rapport'] = (() => {
  const t = [500, 190], h = 85, b = 295;
  const frac = (x, a, c, d, e) => texte(x, 465, a, { c, taille: 44 }) + ligne(x - 125, 485, x + 125, 485, encre, 5) + texte(x, 535, d, { c: e, taille: 40 });
  return papillon({ haut: h, bas: b, t }) + double(XA, 340, 495, 340) + double(505, 340, E, 340) + texte(315, 395, 'distance', { taille: 40 }) + texte(612, 395, 'profondeur', { taille: 40 }) +
    frac(220, 'image', IMG, 'arbre', OBJ) + texte(400, 498, '=', { taille: 52 }) + frac(580, 'profondeur', encre, 'distance', encre);
})();
f['11-memes-unites'] = [['12 m', '1 200 cm'], ['6 m', '600 cm'], ['20 cm', '20 cm']].map(([a, b], i) => {
  const y = 60 + i * 140, c = i === 1 ? OBJ : encre;
  return cadre(50, y, 240, 104, fond, c) + texte(170, y + 68, a, { c, taille: 52 }) + fleche(320, y + 52, 440, y + 52, encre, 7) + cadre(470, y, 280, 104, menthe, LENT) + texte(610, y + 68, b, { c, taille: 52 });
}).join('') + texte(400, 550, 'tout en centimètres', { c: LENT, taille: 50 });
/** Schéma coté : arbre (6 m) à la distance d, boîte de profondeur p ; image calculée. */
const cote = (y, xa, t, e, demi, { d, p, im, a = '6 m', taille = 40, sousTrait = 66 }) =>
  papillon({ xa, haut: y - demi, bas: y + demi, t: [t, y], e }) + texte(xa - 60, y + 14, a, { c: OBJ, taille }) + texte(e + 78, y + 14, im, { c: IMG, taille }) +
  double(xa, y + demi + 22, t - 5, y + demi + 22) + double(t + 5, y + demi + 22, e, y + demi + 22) + texte((xa + t) / 2, y + demi + sousTrait, d, { taille }) + texte((t + e) / 2, y + demi + sousTrait, p, { taille });
f['12-taille'] = cote(150, 140, 470, 645, 110, { d: '12 m', p: '20 cm', im: '10 cm', sousTrait: 68 }) + texte(400, 425, '600 × 20 ÷ 1 200 = 10', { taille: 52 }) + texte(400, 525, 'l’image mesure 10 cm', { c: IMG, taille: 50 });
// Mêmes échelles dans les deux lignes : distance doublée (ou profondeur doublée), image exactement divisée (ou multipliée) par 2.
f['13-arbre-plus-loin'] = cote(140, 370, 570, 640, 90, { d: '12 m', p: '20 cm', im: '10 cm' }) + cote(415, 170, 570, 640, 90, { d: '24 m', p: '20 cm', im: '5 cm' }) + texte(150, 150, 'près', { taille: 46 }) + texte(80, 330, 'loin', { taille: 46 });
f['14-boite-profonde'] = cote(140, 130, 430, 510, 80, { d: '12 m', p: '20 cm', im: '10 cm' }) + cote(415, 130, 430, 590, 80, { d: '12 m', p: '40 cm', im: '20 cm' });
f['15-mesurer'] = cote(150, 140, 500, 645, 110, { d: '15 m', p: '20 cm', im: '8 cm', a: '?', sousTrait: 68 }) + texte(400, 425, '8 × 1 500 ÷ 20 = 600', { taille: 52 }) + texte(400, 525, 'l’arbre mesure 6 m', { c: OBJ, taille: 50 });

// Tache donnée par un seul point : les deux rayons du bord d'un trou de demi-hauteur e.
const tache = (P, t, e, ecran, c = jaune) => {
  const h = image(P[0], P[1], [t[0], t[1] - e], ecran), b = image(P[0], P[1], [t[0], t[1] + e], ecran);
  return { h, b, s: poly([P, [ecran, h], [ecran, b]], c) + ligne(...P, ecran, h, LUM, 5) + ligne(...P, ecran, b, LUM, 5) };
};
f['16-tache'] = (() => {
  const t = [400, 240], e = 28, P = [130, 240], q = tache(P, t, e, E);
  return boite(t, E, 90, 390, e) + q.s + ligne(400, 90, 400, 240 - e - 6, carton, 12) + ligne(400, 240 + e + 6, 400, 390, carton, 12) + disque(...P, 14, LUM, encre, 4) + ligne(E, q.h, E, q.b, LUM, 18) +
    texte(130, 190, 'un point', { taille: 42 }) + texte(400, 60, 'trou', { taille: 42 }) + texte(E, 60, 'écran', { taille: 42 }) + fleche(620, 440, E - 6, q.b + 8, LUM, 5) + texte(520, 480, 'une petite tache', { c: LUM, taille: 46 }) + texte(400, 565, 'plus large que le trou', { taille: 44 });
})();
const trou = (e, flou, sombre, l1, l2) => {
  const t = [210, 190], xe = 350, P = [50, 190], q = tache(P, t, e, xe);
  const id = `b${e}`;
  return boite(t, xe, 70, 310, e) + q.s + ligne(210, 70, 210, 190 - e - 6, carton, 12) + ligne(210, 190 + e + 6, 210, 310, carton, 12) + disque(...P, 12, LUM, encre, 4) + ligne(xe, q.h, xe, q.b, LUM, 18) +
    `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${flou}"/></filter><clipPath id="c${id}"><rect x="430" y="40" width="330" height="300"/></clipPath></defs>` +
    `<g clip-path="url(#c${id})">${cadre(430, 40, 330, 300, calque, 'none', 0)}<g filter="url(#${id})">${ligne(400, 72, 790, 72, '#9a8a55', 5)}${arbreRenverse(595, 72, 318)}</g>${sombre ? `<rect x="430" y="40" width="330" height="300" fill="#0b1626" opacity="${sombre}"/>` : ''}</g>` + cadre(430, 40, 330, 300, 'none', encre, 0, 6) +
    texte(210, 385, 'le trou', { taille: 40 }) + texte(595, 385, 'ton écran', { taille: 40 }) + texte(400, 490, l1, { taille: 48 }) + texte(400, 555, l2, { c: LUM, taille: 48 });
};
f['17-petit-trou'] = trou(4, 0.1, 0.55, 'petit trou', 'image nette, mais sombre');
f['18-grand-trou'] = trou(30, 11, 0, 'grand trou', 'image claire, mais floue');
f['19-soleil'] = (() => {
  // Le Soleil est si loin que le dessin ne respecte pas les distances ; les deux rayons du bord se croisent bien dans le trou.
  const S = [330, 95], ra = 55, t = [400, 290], sol = 470, bord = (x) => t[0] + ((t[0] - x) * (sol - t[1])) / (t[1] - S[1]);
  const a = bord(S[0] - ra), b = bord(S[0] + ra);
  return cadre(0, 0, 800, 470, '#cfe2f7', 'none', 0) + poly([[60, 262], [388, 280], [388, 300], [60, 318]], '#4c8a50') + poly([[412, 280], [740, 262], [740, 318], [412, 300]], '#4c8a50') + cadre(0, 470, 800, 130, '#fff', 'none', 0) + ligne(0, 470, 800, 470, gris, 8) +
    soleil(...S, ra) + ligne(S[0] - ra, S[1], a, sol, LUM, 5) + ligne(S[0] + ra, S[1], b, sol, LUM, 5) + `<ellipse cx="${(a + b) / 2}" cy="${sol}" rx="${(a - b) / 2}" ry="13" fill="${SOLEIL}" stroke="${encre}" stroke-width="3"/>` +
    brut(560, 110, 'Soleil', { taille: 44 }) + brut(215, 370, 'feuilles', { taille: 44 }) + texte(400, 555, 'une image ronde du Soleil', { c: LUM, taille: 48 });
})();
f['20-camera-obscura'] = (() => {
  const t = [400, 240], e = 700, xa = 110, sol = 400, h = 240, haut = image(xa, sol - h, t, e), pied = image(xa, sol, t, e);
  const perso = `<g fill="${encre}"><circle cx="610" cy="350" r="20"/><path d="M590 376H630L636 432H584Z"/></g>` + ligne(626, 388, 668, 338, encre, 11) + ligne(668, 338, 690, 312, IMG, 7);
  return arbre(xa, sol, h) + cadre(400, 60, 300, 380, '#dfe3ea', 'none', 0) + ligne(400, 60, 400, 228, gris, 16) + ligne(400, 252, 400, 440, gris, 16) + ligne(400, 60, 708, 60, gris, 16) + ligne(400, 440, 708, 440, gris, 16) + ligne(708, 60, 708, 440, gris, 16) + cadre(694, pied - 5, 9, haut - pied + 25, '#fff', encre, 0, 2) +
    ligne(xa, sol - h, e, haut, LUM, 5) + ligne(xa, sol, e, pied, LUM, 5) + objet(e - 4, pied, haut, IMG, 10) + perso + ligne(30, sol, 390, sol, gris, 5) +
    texte(110, 470, 'dehors', { taille: 42 }) + texte(550, 495, 'pièce sombre', { taille: 42 }) + texte(400, 570, 'on trace l’image sur une feuille', { c: IMG, taille: 46 });
})();
f['21-lentille'] = (() => {
  // La lentille fait converger sur l'écran tous les rayons du point : image nette malgré le grand trou.
  const t = [430, 230], e = 700, P = [110, 170], Q = [e, image(...P, t, e)], ys = [-70, -35, 0, 35, 70];
  return boite(t, e, 80, 390, 82) + ys.map((d) => ligne(...P, t[0], t[1] + d, LUM, 5) + ligne(t[0], t[1] + d, ...Q, LUM, 5)).join('') + `<ellipse cx="430" cy="230" rx="24" ry="82" fill="${menthe}" fill-opacity=".8" stroke="${LENT}" stroke-width="7"/>` +
    disque(...P, 14, LUM, encre, 4) + disque(...Q, 13, LUM, encre, 4) + texte(110, 125, 'un point', { taille: 42 }) + texte(430, 445, 'lentille', { c: LENT, taille: 46 }) + texte(e, 445, 'écran', { taille: 42 }) + texte(400, 545, 'un point donne un point', { c: LUM, taille: 50 });
})();
f['22-appareil-photo'] = (() => {
  const t = [440, 240], e = 640, xa = 130, sol = 370, h = 250, haut = image(xa, sol - h, t, e), pied = image(xa, sol, t, e);
  return cadre(462, 90, 230, 300, '#dfe3ea', encre, 22, 10) + cadre(520, 62, 90, 30, encre, 'none', 8) + cadre(416, 168, 60, 144, '#eef1f5', encre, 8, 8) + arbre(xa, sol, h) + ligne(xa, sol - h, e, haut, LUM, 5) + ligne(xa, sol, e, pied, LUM, 5) +
    `<ellipse cx="440" cy="240" rx="17" ry="62" fill="${menthe}" stroke="${LENT}" stroke-width="6"/>` + cadre(e, 145, 18, 190, '#5b6b80', encre, 3, 3) + objet(e - 6, pied, haut, IMG, 9) + texte(400, 465, 'lentille', { c: LENT, taille: 44 }) + texte(640, 465, 'capteur', { taille: 44 }) + texte(400, 560, 'une chambre noire moderne', { taille: 48 });
})();
ecrire('3e/physique-chimie/chambre-noire', f);
