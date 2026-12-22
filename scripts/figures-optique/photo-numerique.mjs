// Figures de la leçon « La photo numérique » (2de, SNT).
import { texte, ligne, cadre, disque, poly, fleche, rayon, courbe, arbre, grille, ecrire, rad, nb, encre, gris, pale, fond, LUM, OBJ, IMG, LENT, ANGLE, jaune, ciel, peche, menthe, lilas, nuit } from './outils.mjs';
import { raster, nombres, photo, tomate, rvb, gris255, moyenne, mille, borne } from './pixels.mjs';
const f = {};
const R = '#c62828', V = '#2e7d32', B = '#1952ad', PLEIN = { R, V, B }, DOUX = { R: '#f3b3ac', V: '#a9d6a4', B: '#a9c5f2' };
// Hasard reproductible (mulberry32) et bruit gaussien.
let graine = 7;
const hasard = () => { graine = (graine + 0x6d2b79f5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - hasard())) * Math.cos(2 * Math.PI * hasard());

f['01-capteur'] = (() => {
  // Modèle de la lentille mince : les rayons passant par le centre optique ne sont pas déviés.
  const O = [500, 260], d = 330, D = 170, h = 230, k = D / d, x = O[0] - d, sol = O[1] + h / 2;
  return cadre(470, 80, 230, 360, '#e9edf3', encre, 20, 6) + arbre(x, sol, h) + rayon(x, sol - h, O[0] + D, O[1] + (h / 2) * k, { ou: 0.35 }) + rayon(x, sol, O[0] + D, O[1] - (h / 2) * k, { ou: 0.35 }) +
    `<ellipse cx="${O[0]}" cy="${O[1]}" rx="22" ry="95" fill="#bfe8df" stroke="${LENT}" stroke-width="6"/>` + `<g transform="rotate(180 ${O[0] + D - 33} ${O[1]})">${arbre(O[0] + D - 33, O[1] + (h / 2) * k, h * k)}</g>` + cadre(O[0] + D + 4, 130, 22, 260, OBJ, 'none', 3) +
    texte(x, 460, 'scène', { taille: 44 }) + texte(480, 500, 'objectif', { c: LENT, taille: 44 }) + texte(700, 500, 'capteur', { c: OBJ, taille: 44 }) + texte(400, 575, 'le capteur mesure la lumière', { taille: 46 });
})();
f['02-photosite'] = [4, 9, 16].map((n, i) => { const x = 145 + i * 255; return poly([[x - 85, 190], [x - 85, 410], [x + 85, 410], [x + 85, 190], [x + 97, 190], [x + 97, 424], [x - 97, 424], [x - 97, 190]], encre) + Array.from({ length: n }, (_, k) => disque(x - 60 + (k % 4) * 40, 388 - Math.floor(k / 4) * 42, 16, '#f7b914', LUM, 3)).join('') + Array.from({ length: i + 1 }, (_, k) => fleche(x + (k - i / 2) * 45, 80, x + (k - i / 2) * 45, 175, LUM, 6)).join(''); }).join('') +
  nombres([4, 9, 16].map((n, i) => [145 + i * 255, 490, n]), { taille: 58 }) + texte(400, 52, 'lumière', { c: LUM, taille: 44 }) + texte(400, 570, 'chaque photosite compte la lumière', { taille: 44 });
f['03-filtre-de-couleur'] = ['R', 'V', 'B'].map((c, i) => { const x = 145 + i * 255; return [['R', -50], ['V', 0], ['B', 50]].map(([k, d]) => (k === c ? fleche(x + d, 85, x + d, 385, PLEIN[k], 9) : fleche(x + d, 85, x + d, 218, PLEIN[k], 9))).join('') + cadre(x - 95, 222, 190, 44, DOUX[c], PLEIN[c], 6, 5) + cadre(x - 95, 390, 190, 60, '#dfe4ea', encre, 4, 5); }).join('') +
  nombres([[145, 510, 'rouge', R], [400, 510, 'vert', V], [655, 510, 'bleu', B]], { taille: 48 }) + texte(400, 52, 'lumière blanche', { taille: 44 }) + texte(400, 575, 'un filtre, une seule couleur mesurée', { taille: 42 });
const bayer = (i, j) => (j % 2 ? (i % 2 ? 'V' : 'B') : i % 2 ? 'R' : 'V');
f['04-carre-de-quatre'] = (() => {
  const g = (n) => Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => bayer(i, j)));
  return grille(30, 90, 160, g(2), (v) => DOUX[v], encre) + nombres(g(2).flatMap((l, j) => l.map((v, i) => [110 + i * 160, 195 + j * 160, { R: 'rouge', V: 'vert', B: 'bleu' }[v], PLEIN[v]])), { taille: 48 }) + grille(440, 90, 40, g(8), (v) => PLEIN[v], '#fff') + cadre(440, 90, 80, 80, 'none', encre, 0, 8) +
    fleche(360, 130, 428, 130, encre, 8) + texte(190, 480, 'un carré de quatre', { taille: 40 }) + texte(600, 480, 'répété partout', { taille: 40 }) + texte(400, 565, '2 verts, 1 rouge, 1 bleu', { taille: 50 });
})();
const voisins = { g: 200, d: 180, h: 60, b: 40, c: 120 }, rouge = moyenne([voisins.g, voisins.d]), bleu = moyenne([voisins.h, voisins.b]);
f['05-dematricage'] = (() => {
  const c = 130, x = 30, y = 85, k = (i, j, t, v) => cadre(x + i * c, y + j * c, c, c, DOUX[t], encre, 0, 5) + texte(x + (i + 0.5) * c, y + (j + 0.5) * c + 18, v, { c: PLEIN[t], taille: 50 });
  return k(1, 0, 'B', voisins.h) + k(0, 1, 'R', voisins.g) + k(1, 1, 'V', voisins.c) + k(2, 1, 'R', voisins.d) + k(1, 2, 'B', voisins.b) + cadre(x + c, y + c, c, c, 'none', encre, 0, 10) +
    texte(615, 130, 'au centre', { taille: 44 }) + texte(615, 225, `rouge ≈ ${rouge}`, { c: R, taille: 52 }) + texte(615, 310, `vert = ${voisins.c}`, { c: V, taille: 52 }) + texte(615, 395, `bleu ≈ ${bleu}`, { c: B, taille: 52 }) + texte(400, 565, 'moyenne des deux voisins', { taille: 48 });
})();
f['06-pixel'] = texte(200, 70, 'un photosite', { taille: 46 }) + cadre(95, 110, 210, 210, DOUX.V, V, 0, 6) + texte(200, 235, voisins.c, { c: V, taille: 66 }) + texte(200, 400, '1 mesure', { taille: 50 }) + fleche(330, 215, 450, 215, encre, 10) + texte(600, 70, 'un pixel', { taille: 46 }) + cadre(495, 110, 210, 210, rvb([rouge, voisins.c, bleu]), encre, 0, 6) + nombres([[500, 400, rouge, R], [600, 400, voisins.c, V], [700, 400, bleu, B]], { taille: 50 }) + texte(600, 470, '3 nombres', { taille: 50 }) + texte(400, 565, 'le logiciel calcule les pixels', { taille: 48 });

const cap = [8000, 6000], img = [4000, 3000];
f['07-resolution-du-capteur'] = grille(210, 95, 40, Array.from({ length: 9 }, (_, j) => Array.from({ length: 12 }, (_, i) => bayer(i, j))), (v) => DOUX[v], '#fff') + cadre(210, 95, 480, 360, 'none', encre, 0, 6) + texte(450, 70, mille(cap[0]), { c: OBJ, taille: 50 }) + texte(110, 290, mille(cap[1]), { c: IMG, taille: 50 }) + texte(400, 550, `${(cap[0] * cap[1]) / 1e6} millions de photosites`, { taille: 54 });
f['08-resolution-de-l-image'] = grille(40, 110, 38, Array.from({ length: 8 }, () => Array(8).fill(0)), () => ciel, OBJ) + cadre(40, 110, 76, 76, 'none', IMG, 0, 9) + fleche(370, 262, 445, 262, encre, 10) + grille(465, 110, 76, Array.from({ length: 4 }, () => Array(4).fill(0)), () => peche, IMG) + cadre(465, 110, 76, 76, 'none', IMG, 0, 9) +
  texte(192, 70, 'photosites', { c: OBJ, taille: 44 }) + texte(617, 70, 'pixels', { c: IMG, taille: 44 }) + texte(192, 480, `${(cap[0] * cap[1]) / 1e6} millions`, { taille: 48 }) + texte(617, 480, `${(img[0] * img[1]) / 1e6} millions`, { taille: 48 }) + texte(400, 565, '4 photosites pour 1 pixel', { taille: 48 });
f['09-profondeur-de-couleur'] = ['R', 'V', 'B'].map((c, k) => raster(40, 40 + k * 100, 380, 75, 64, 1, (i) => ['R', 'V', 'B'].map((q) => (q === c ? (i / 63) * 255 : 0)), 1)).join('') + nombres([0, 1, 2].map((k) => [600, 92 + k * 100, '256 niveaux', [R, V, B][k]]), { taille: 50 }) + texte(400, 420, '256 × 256 × 256', { taille: 58 }) + texte(400, 505, `= ${mille(256 ** 3)}`, { taille: 66, c: LUM }) + texte(400, 572, 'couleurs possibles', { taille: 44 });
// Passage RVB → TSL (teinte en degrés, saturation et lumière en pourcentage).
const tsl = ([a, b, c]) => { const [x, y, z] = [a, b, c].map((v) => v / 255), M = Math.max(x, y, z), m = Math.min(x, y, z), L = (M + m) / 2, d = M - m; const t = d ? 60 * (M === x ? ((y - z) / d + 6) % 6 : M === y ? (z - x) / d + 2 : (x - y) / d + 4) : 0; return [t, d ? (100 * d) / (1 - Math.abs(2 * L - 1)) : 0, 100 * L].map(Math.round); };
const versRvb = (t, s, l) => { const a = (s / 100) * Math.min(l / 100, 1 - l / 100), g = (n) => { const k = (n + t / 30) % 12; return 255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [g(0), g(8), g(4)]; };
f['10-teinte-saturation-lumiere'] = (() => {
  const o = [255, 128, 0], [t, s, l] = tsl(o), C = [180, 240], ra = 140;
  const roue = Array.from({ length: 72 }, (_, k) => { const a = rad(k * 5 - 90), b = rad(k * 5 - 84.8), p = (z, q) => [C[0] + q * Math.cos(z), C[1] + q * Math.sin(z)]; return poly([p(a, 85), p(a, ra), p(b, ra), p(b, 85)], rvb(versRvb(k * 5 + 2.5, 100, 50)), 'none', 0); }).join('');
  const P = [C[0] + 112 * Math.cos(rad(t - 90)), C[1] + 112 * Math.sin(rad(t - 90))];
  return roue + disque(...P, 20, 'none', encre, 7) + disque(...C, 62, rvb(o), encre, 4) + raster(400, 210, 360, 50, 60, 1, (i) => versRvb(t, (i / 59) * 100, l), 2) + disque(400 + 3.6 * s - 4, 235, 20, 'none', encre, 7) + raster(400, 360, 360, 50, 60, 1, (i) => versRvb(t, s, (i / 59) * 100), 2) + disque(400 + 3.6 * l, 385, 20, 'none', encre, 7) +
    texte(580, 110, `teinte ${t}°`, { taille: 48 }) + texte(580, 190, `saturation ${s} %`, { taille: 42 }) + texte(580, 340, `lumière ${l} %`, { taille: 42 }) + texte(400, 500, `R ${o[0]}, V ${o[1]}, B ${o[2]}`, { taille: 48 }) + texte(400, 568, 'deux façons de coder le même orange', { taille: 40 });
})();
const fichier = (x, y, nom, c, k) => poly([[x - 80, y], [x + 40, y], [x + 80, y + 40], [x + 80, y + 200], [x - 80, y + 200]], k, c, 6) + poly([[x + 40, y], [x + 40, y + 40], [x + 80, y + 40]], '#fff', c, 5) + texte(x, y + 135, nom, { c, taille: 48 });
f['11-sans-perte'] = fichier(140, 90, 'RAW', ANGLE, lilas) + fichier(400, 90, 'BMP', LENT, menthe) + fichier(660, 90, 'TIFF', OBJ, ciel) + nombres([[140, 350, 'mesures'], [140, 395, 'du capteur'], [400, 350, 'pixels'], [400, 395, 'tels quels'], [660, 350, 'pixels, souvent'], [660, 395, 'sans perte']], { taille: 34 }) + texte(400, 495, 'rien n’est effacé', { taille: 54 }) + texte(400, 565, 'mais les fichiers sont lourds', { taille: 46, c: gris });
const brut = (img[0] * img[1] * 3) / 1e6, jpg = 4;
f['12-avec-perte'] = texte(40, 85, 'sans compression', { ancre: 'start', taille: 46 }) + cadre(40, 110, 700, 95, ciel, OBJ, 8, 5) + texte(390, 175, `${brut} Mo`, { c: OBJ, taille: 54 }) + texte(40, 290, 'en JPEG', { ancre: 'start', taille: 46 }) + cadre(40, 315, (700 * jpg) / brut, 95, peche, IMG, 8, 5) + texte(260, 380, `${jpg} Mo`, { c: IMG, taille: 54 }) + texte(400, 490, `${brut / jpg} fois moins lourd`, { taille: 54 }) + texte(400, 563, 'de petits détails sont effacés', { taille: 46 });
f['13-metadonnees-exif'] = cadre(30, 60, 300, 400, '#fff', pale, 14, 5) + photo(50, 80, 260, 260, 40, tomate) + texte(180, 415, 'la photo', { taille: 44 }) + cadre(360, 60, 410, 400, jaune, LUM, 14, 5) + [['date', '14 mai, 16 h 05'], ['pose', '1/100 s'], ['appareil', 'téléphone'], ['lieu', '48,86° N, 2,35° E']].map(([a, b], i) => nombres([[380, 130 + i * 92, a, LUM]], { taille: 38 }).replace('text-anchor="middle"', 'text-anchor="start"') + `<text x="752" y="${130 + i * 92}" font-size="34" fill="${encre}" text-anchor="end" font-weight="700">${b}</text>`).join('') + texte(400, 550, 'dans le même fichier', { taille: 52 });

const etape = (x, y, l, t, c, k) => cadre(x, y, l, 120, k, c, 16, 6) + texte(x + l / 2, y + 76, t, { c, taille: 44 });
f['14-developpement'] = etape(30, 50, 330, '1. mesures', OBJ, ciel) + fleche(368, 110, 432, 110, encre, 9) + etape(440, 50, 330, '2. couleurs', IMG, peche) + fleche(605, 178, 605, 242, encre, 9) + etape(440, 250, 330, '3. réglages', LENT, menthe) + fleche(432, 310, 368, 310, encre, 9) + etape(30, 250, 330, '4. fichier', LUM, jaune) +
  texte(400, 450, 'capteur → image finale', { taille: 50 }) + texte(400, 540, 'en une fraction de seconde', { taille: 46, c: gris });
f['15-balance-des-blancs'] = (() => {
  const m = [250, 200, 125], g = m.map((v) => 250 / v), c = m.map((v, i) => v * g[i]);
  const feuille = (x, k) => cadre(x, 75, 250, 190, rvb(k), encre, 4, 5) + [0, 1, 2].map((i) => ligne(x + 35, 125 + i * 45, x + 215, 125 + i * 45, rvb(k.map((v) => v * 0.62)), 9)).join('');
  return feuille(50, m) + feuille(500, c) + fleche(320, 170, 480, 170, encre, 10) + texte(175, 50, 'sous une lampe', { taille: 40 }) + texte(625, 50, 'corrigée', { taille: 40 }) + ['R', 'V', 'B'].map((k, i) => nombres([[175, 335 + i * 62, m[i], PLEIN[k]], [400, 335 + i * 62, `× ${nb(g[i])}`, PLEIN[k]], [625, 335 + i * 62, c[i], PLEIN[k]]], { taille: 48 })).join('') + texte(400, 560, 'le blanc redevient blanc', { taille: 50 });
})();
f['16-exposition'] = (() => {
  // Lumière doublée ou réduite : le nombre mesuré est proportionnel à la lumière, puis bloqué à 255.
  const n = 40, pose = [0.25, 1, 3], im = (k) => Array.from({ length: n * n }, (_, i) => tomate(((i % n) + 0.5) / n * 2 - 1, (Math.floor(i / n) + 0.5) / n * 2 - 1, [150, 158, 165], [170, 40, 30]).map((v) => borne(v * k)));
  const t = pose.map(im), M = t.map((a) => Math.round(moyenne(a.flat())));
  console.log('exposition, moyennes', M);
  return t.map((a, i) => raster(20 + i * 260, 110, 240, 240, n, n, (x, y) => a[y * n + x]) + cadre(20 + i * 260, 110, 240, 240, 'none', encre, 0, 4)).join('') + nombres([[140, 75, 'trop peu'], [400, 75, 'bien'], [660, 75, 'trop']], { taille: 46 }) + nombres(M.map((v, i) => [140 + i * 260, 425, v]), { taille: 58, c: LUM }) + texte(400, 485, 'gris moyen de l’image', { taille: 42 }) + texte(400, 565, 'le téléphone règle la durée', { taille: 48 });
})();
f['17-mise-au-point'] = (() => {
  // Une ligne de pixels noire et blanche, rendue floue par moyenne glissante ; score = somme des carrés des écarts entre voisins.
  const n = 48, net = Array.from({ length: n }, (_, i) => (Math.floor(i / 8) % 2 ? 235 : 25)), flou = (d) => net.map((_, i) => moyenne(Array.from({ length: 2 * d + 1 }, (_, k) => net[borne(i + k - d, 0, n - 1)])));
  const l = [3, 1, 0, 2].map(flou), s = l.map((a) => a.slice(1).reduce((q, v, i) => q + (v - a[i]) ** 2, 0)), m = Math.max(...s), p = s.map((v) => Math.round((100 * v) / m));
  console.log('mise au point, scores', p);
  return texte(200, 55, 'image', { taille: 42 }) + texte(600, 55, 'score des écarts', { taille: 42 }) + l.map((a, i) => { const y = 80 + i * 100; return raster(30, y, 340, 80, n, 1, (x) => [a[x], a[x], a[x]], 1) + (p[i] === 100 ? cadre(24, y - 6, 352, 92, 'none', LUM, 6, 8) : '') + cadre(420, y + 12, 2.7 * p[i], 56, p[i] === 100 ? LUM : pale, 'none', 5); }).join('') + nombres(p.map((v, i) => [740, 136 + i * 100, v, v === 100 ? LUM : encre]), { taille: 44 }) + texte(400, 555, 'il garde l’image la plus contrastée', { taille: 44 });
})();
f['18-stabilisation'] = (() => {
  const n = 60, d = 12, p = (i, j) => tomate(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1), b = (i, j) => { const t = Array.from({ length: d }, (_, k) => p(i + k - d / 2, j)); return [0, 1, 2].map((c) => moyenne(t.map((q) => q[c]))); };
  return raster(30, 100, 350, 350, n, n, b, 10) + raster(420, 100, 350, 350, n, n, p, 10) + texte(205, 65, 'la main bouge', { taille: 46 }) + texte(595, 65, 'compensé', { taille: 46 }) + texte(400, 540, 'l’objectif ou le capteur bouge aussi', { taille: 44 });
})();
f['19-rafale'] = (() => {
  const h = (t) => 1 - ((t - 2) / 2.4) ** 2;
  return [0, 1, 2, 3, 4].map((t) => { const x = 20 + t * 154, y = 300 - 130 * h(t); return cadre(x, 110, 144, 240, ciel, t === 2 ? LUM : pale, 6, t === 2 ? 10 : 4) + ligne(x + 10, 335, x + 134, 335, '#5fa463', 8) + disque(x + 72, y - 30, 14, '#e8c4a2') + ligne(x + 72, y - 16, x + 72, y + 14, OBJ, 14) + ligne(x + 72, y - 8, x + 50, y - 28 * h(t), OBJ, 7) + ligne(x + 72, y - 8, x + 94, y - 28 * h(t), OBJ, 7) + ligne(x + 70, y + 12, x + 60, y + 32, encre, 7) + ligne(x + 74, y + 12, x + 86, y + 32, encre, 7); }).join('') + texte(400, 70, 'plusieurs photos très vite', { taille: 46 }) + fleche(400, 440, 400, 368, LUM, 9) + texte(400, 490, 'la meilleure est gardée', { c: LUM, taille: 48 }) + texte(400, 563, 'avant et après l’appui', { taille: 44, c: gris });
})();
f['20-fusion-d-images'] = (() => {
  const n = 48, N = 16, s = 48, base = Array.from({ length: n * n }, (_, i) => tomate(((i % n) + 0.5) / n * 2 - 1, (Math.floor(i / n) + 0.5) / n * 2 - 1, [120, 126, 134], [170, 46, 36]));
  const prises = Array.from({ length: N }, () => base.map((c) => c.map((v) => v + s * gauss()))), moy = base.map((_, i) => [0, 1, 2].map((c) => moyenne(prises.map((p) => p[i][c]))));
  const ec = (a) => Math.sqrt(moyenne(a.flatMap((c, i) => c.map((v, k) => (v - base[i][k]) ** 2))));
  console.log('bruit', ec(prises[0]), ec(moy));
  return raster(20, 100, 370, 370, n, n, (i, j) => prises[0][j * n + i], 24) + raster(410, 100, 370, 370, n, n, (i, j) => moy[j * n + i], 12) + texte(205, 65, '1 photo', { taille: 50 }) + texte(595, 65, `moyenne de ${N}`, { taille: 50 }) + texte(400, 550, 'les grains au hasard s’effacent', { taille: 48 });
})();
// Scène à contre-jour : luminances relatives (1 = saturation pour la pose courte), rendu avec un gamma de 2,2.
const contreJour = (u, v) => {
  if (Math.hypot(u + 0.45, (v + 0.12) * 0.9) < 0.2) return v < -0.2 ? [0.02, 0.014, 0.01] : [0.13, 0.08, 0.055];
  if (v > 0.12 && Math.abs(u + 0.45) < 0.33 * Math.sqrt(Math.min(1, (v - 0.12) / 0.25))) return [0.02, 0.045, 0.12];
  if (u > -0.02 && u < 0.88 && v > -0.6 && v < 0.3) return Math.abs(u - 0.43) < 0.02 || Math.abs(v + 0.15) < 0.02 ? [0.1, 0.08, 0.06] : v > 0.02 - 0.18 * Math.sin(3.2 * u) ? [0.16, 0.42, 0.12] : [0.38, 0.62, 0.95];
  return [0.075, 0.066, 0.055];
};
f['21-hdr'] = (() => {
  const dev = (L, g) => L.map((l) => 255 * Math.min(1, l * g) ** (1 / 2.2)), C = 1, G = 5, poids = (L, g) => Math.exp(-((moyenne(dev(L, g)) - 128) ** 2) / (2 * 45 ** 2)) * (Math.max(...L.map((l) => l * g)) > 1.3 ? 0.02 : 1);
  const fus = (L) => { const a = dev(L, C), b = dev(L, G), p = poids(L, C), q = poids(L, G); return a.map((v, i) => (v * p + b[i] * q) / (p + q)); };
  const im = (x, y, l, g) => photo(x, y, l, l * 0.75, 64, (u, v) => g(contreJour(u, v)));
  return im(20, 60, 270, (L) => dev(L, C)) + im(20, 340, 270, (L) => dev(L, G)) + im(370, 105, 410, fus) + texte(155, 45, 'pose courte', { taille: 40 }) + texte(155, 325, 'pose longue', { taille: 40 }) + fleche(300, 170, 355, 215, encre, 8) + fleche(300, 430, 355, 370, encre, 8) + texte(575, 80, 'fusion HDR', { taille: 46 }) + texte(575, 480, 'tout est visible', { taille: 48, c: LUM });
})();
const silhouette = (x, y, c) => disque(x, y, 26, '#e8c4a2', encre, 3) + `<path d="M${x - 42} ${y + 120}V${y + 70}Q${x - 42} ${y + 32} ${x} ${y + 32}Q${x + 42} ${y + 32} ${x + 42} ${y + 70}V${y + 120}Z" fill="${c}" stroke="${encre}" stroke-width="3"/>`;
f['22-trucage'] = [[20, [[90, OBJ], [185, '#d97a00'], [280, LENT]]], [410, [[90, OBJ], [280, LENT]]]].map(([x, g]) => cadre(x, 100, 370, 280, ciel, encre, 6, 5) + cadre(x + 3, 320, 364, 57, '#8fb884', 'none', 0) + g.map(([d, c]) => silhouette(x + d, 210, c)).join('')).join('') + texte(205, 70, 'photo prise', { taille: 46 }) + texte(595, 70, 'photo publiée', { taille: 46 }) + texte(400, 465, 'une personne a disparu', { taille: 52, c: IMG }) + texte(400, 550, 'les pixels ont été remplacés', { taille: 46 });
f['23-localisation'] = photo(30, 110, 280, 280, 40, tomate) + cadre(30, 110, 280, 280, 'none', encre, 0, 5) + fleche(330, 250, 420, 250, encre, 10) + cadre(440, 80, 330, 330, '#e8f0e0', encre, 10, 5) + ligne(440, 200, 770, 270, '#fff', 26) + ligne(560, 80, 610, 410, '#fff', 26) + ligne(700, 80, 680, 410, '#fff', 14) + [[470, 110], [640, 120], [480, 270], [500, 340], [630, 310], [715, 310]].map(([x, y]) => cadre(x, y, 42, 40, '#c9b79c', 'none', 4)).join('') + `<path d="M592 232Q540 165 555 125Q592 75 629 125Q644 165 592 232Z" fill="#c62828" stroke="${encre}" stroke-width="5"/>` + disque(592, 138, 14, '#fff') +
  texte(170, 75, 'la photo', { taille: 44 }) + texte(400, 490, 'elle peut dire où elle a été prise', { taille: 46 }) + texte(400, 562, 'chez toi : ton adresse', { taille: 46, c: '#b3121d' });
f['24-droit-a-l-oubli'] = (() => {
  const v = (x, y, l, a) => cadre(x - l / 2, y - l / 2, l, l, ciel, encre, 5, 4) + disque(x, y - l * 0.12, l * 0.16, '#e8c4a2') + `<path d="M${x - l * 0.28} ${y + l * 0.42}Q${x - l * 0.25} ${y + l * 0.1} ${x} ${y + l * 0.1}Q${x + l * 0.25} ${y + l * 0.1} ${x + l * 0.28} ${y + l * 0.42}Z" fill="${OBJ}"/>` + (a ? ligne(x - l / 2, y - l / 2, x + l / 2, y + l / 2, '#c62828', 11) + ligne(x + l / 2, y - l / 2, x - l / 2, y + l / 2, '#c62828', 11) : '');
  return v(130, 250, 170, true) + [90, 250, 410].map((y) => fleche(230, 250 + (y - 250) * 0.15, 375, y, gris, 6) + v(430, y, 100) + [-38, 38].map((d) => fleche(488, y + d * 0.2, 610, y + d, gris, 5) + v(650, y + d, 66)).join('')).join('') + texte(130, 385, 'supprimée', { taille: 42, c: '#c62828' }) + texte(400, 555, 'les copies peuvent rester', { taille: 52 });
})();
f['25-reperes-historiques'] = (() => {
  // Positions proportionnelles aux années, de 1826 à 2007.
  const y = (a) => 50 + ((a - 1826) / (2007 - 1826)) * 420, t = [[1826, 'photo par la chimie', IMG, 66], [1969, 'capteur CCD', OBJ, 330], [1975, 'appareil numérique', OBJ, 408], [2007, 'smartphone', LENT, 486]];
  return fleche(70, 50, 70, 515, encre, 8) + t.map(([a, , c, v]) => ligne(70, y(a), 150, v - 16, c, 5) + disque(70, y(a), 14, c, '#fff', 4)).join('') + t.map(([a, m, c, v]) => `<text x="165" y="${v}" font-size="44" font-weight="700" text-anchor="start" fill="${c}">${a}<tspan fill="${encre}" dx="24">${m}</tspan></text>`).join('') + texte(400, 575, 'de la chimie aux calculs', { taille: 48 });
})();
ecrire('2de/snt/photo-numerique', f);
