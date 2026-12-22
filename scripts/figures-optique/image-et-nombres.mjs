// Figures de la leçon « Une image faite de nombres » (3e, technologie).
import { texte, ligne, cadre, disque, poly, fleche, ampoule, grille, ecrire, encre, gris, pale, fond, LUM, OBJ, IMG, LENT, ANGLE, ciel, lilas, menthe, nuit } from './outils.mjs';
import { raster, nombres, dansGrille, tomate, photo, rvb, gris255, mille, moyenne } from './pixels.mjs';
const f = {};
const R = '#c62828', V = '#2e7d32', B = '#1952ad';

f['01-pixel'] = (() => {
  // Photo de 72 × 72 pixels ; la loupe montre exactement 8 × 8 de ces pixels.
  const n = 72, L = 360, x = 30, y = 70, p = L / n, i0 = 48, j0 = 12, z = 8, c = 45, X = 410, Y = 70;
  const pix = (i, j) => tomate(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1);
  const t = Array.from({ length: z }, (_, j) => Array.from({ length: z }, (_, i) => pix(i0 + i, j0 + j)));
  return raster(x, y, L, L, n, n, pix) + ligne(x + (i0 + z) * p, y + j0 * p, X, Y, gris, 4) + ligne(x + (i0 + z) * p, y + (j0 + z) * p, X, Y + z * c, gris, 4) +
    cadre(x + i0 * p, y + j0 * p, z * p, z * p, 'none', encre, 0, 5) + grille(X, Y, c, t, rvb) + cadre(X + 5 * c, Y + 7 * c, c, c, 'none', encre, 0, 8) +
    fleche(660, 500, X + 5.5 * c + 4, Y + 8 * c + 8, encre, 6) + texte(210, 500, 'la photo', { taille: 46 }) + texte(645, 560, 'un pixel', { taille: 50 });
})();

const L = 1920, H = 1080, N = L * H, O = N * 3;
f['02-definition'] = cadre(200, 110, 560, 315, ciel, encre, 0, 6) + poly([[203, 422], [203, 330], [330, 210], [450, 320], [560, 250], [757, 380], [757, 422]], '#7fa886') + disque(655, 180, 36, '#f7b914') +
  fleche(480, 88, 206, 88, OBJ, 5) + fleche(480, 88, 754, 88, OBJ, 5) + fleche(178, 267, 178, 114, IMG, 5) + fleche(178, 267, 178, 421, IMG, 5) +
  texte(480, 65, `${mille(L)} pixels`, { c: OBJ, taille: 46 }) + texte(90, 262, mille(H), { c: IMG, taille: 46 }) + texte(90, 308, 'pixels', { c: IMG, taille: 40 }) +
  texte(400, 550, `${mille(L)} × ${mille(H)} = ${mille(N)}`, { taille: 46 });

f['03-adresse'] = (() => {
  const x = 190, y = 95, c = 62, col = 5, lig = 2;
  return cadre(x + col * c, y, c, 6 * c, ciel, 'none', 0) + cadre(x, y + lig * c, 8 * c, c, '#ffe8d9', 'none', 0) +
    grille(x, y, c, Array.from({ length: 6 }, () => Array(8).fill(0)), () => 'none') + cadre(x + col * c, y + lig * c, c, c, LUM, encre, 0, 6) +
    nombres([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [x + (i + 0.5) * c, y - 18, i, i === col ? OBJ : gris]), { taille: 40 }) + nombres([0, 1, 2, 3, 4, 5].map((j) => [x - 28, y + (j + 0.5) * c + 14, j, j === lig ? IMG : gris]), { taille: 40 }) +
    texte(265, 555, 'colonne 5', { c: OBJ, taille: 50 }) + texte(560, 555, 'ligne 2', { c: IMG, taille: 50 });
})();

f['04-niveau-de-gris'] = (() => {
  const v = [0, 64, 128, 192, 255];
  return v.map((g, i) => cadre(30 + i * 150, 60, 140, 140, gris255(g), gris, 0, 3)).join('') + nombres(v.map((g, i) => [100 + i * 150, 265, g]), { taille: 52 }) +
    raster(30, 340, 740, 90, 256, 1, (i) => [i, i, i], 1) + cadre(30, 340, 740, 90, 'none', gris, 0, 3) + texte(75, 495, 'noir', { taille: 48, ancre: 'middle' }) + texte(712, 495, 'blanc', { taille: 48 }) + texte(400, 495, 'gris', { taille: 48, c: gris }) +
    texte(400, 565, 'plus clair, plus grand nombre', { taille: 42 });
})();

// Gris (moyenne des trois couleurs) d'un coin de la tomate, relevé en 5 × 5 points.
const coin = Array.from({ length: 5 }, (_, j) => Array.from({ length: 5 }, (_, i) => Math.round(moyenne(tomate(0.42 + i * 0.12, -0.42 + j * 0.13)))));
f['05-tableau-de-nombres'] = grille(30, 80, 70, coin, gris255) + grille(420, 80, 70, coin, () => '#fff') + dansGrille(420, 80, 70, coin, { taille: 34 }) +
  texte(205, 505, 'ce que tu vois', { taille: 44 }) + texte(595, 505, 'ce qui est gardé', { taille: 44 }) + texte(400, 575, 'le même morceau d’image', { taille: 40, c: gris });

f['06-capteur'] = (() => {
  const part = [0.1, 0.35, 0.6, 0.8, 1];
  return part.map((p, i) => fleche(120 + i * 140, 90, 120 + i * 140, 262, LUM, 4 + p * 12)).join('') + part.map((p, i) => cadre(55 + i * 140, 270, 130, 90, gris255(p * 255), encre, 0, 5)).join('') +
    nombres(part.map((p, i) => [120 + i * 140, 440, Math.round(p * 255)]), { taille: 52 }) + texte(400, 62, 'lumière reçue', { c: LUM, taille: 46 }) + texte(400, 545, 'plus de lumière, plus grand nombre', { taille: 42 });
})();

f['07-rouge-vert-bleu'] = (() => {
  const p = [255, 150, 0], h = 330, y0 = 450;
  return cadre(40, 160, 260, 260, rvb(p), encre, 0, 6) + texte(170, 500, 'un pixel', { taille: 46 }) + fleche(320, 290, 400, 290, encre, 8) +
    p.map((v, i) => cadre(430 + i * 120, y0 - h, 90, h, fond, pale, 0, 3) + cadre(430 + i * 120, y0 - (v / 255) * h, 90, (v / 255) * h, [R, V, B][i], 'none', 0)).join('') +
    nombres(p.map((v, i) => [475 + i * 120, 95, v, [R, V, B][i]]), { taille: 50 }) + nombres([[475, 505, 'rouge', R], [595, 505, 'vert', V], [715, 505, 'bleu', B]], { taille: 40 });
})();

f['08-bit'] = ampoule(210, 200, 90, '#dfe4ea') + ampoule(590, 200, 90) + texte(210, 460, '0', { taille: 130 }) + texte(590, 460, '1', { taille: 130, c: LUM }) + ligne(400, 70, 400, 480, pale, 5) + texte(400, 560, 'un bit : 0 ou 1', { taille: 54 });

f['09-octet'] = (() => {
  const n = 200, b = n.toString(2).padStart(8, '0').split('');
  return b.map((k, i) => cadre(28 + i * 94, 130, 86, 110, k === '1' ? '#fff0c2' : fond, encre, 10, 5)).join('') + nombres(b.map((k, i) => [71 + i * 94, 208, k, k === '1' ? LUM : gris]), { taille: 66 }) +
    ligne(32, 275, 768, 275, encre, 6) + ligne(32, 275, 32, 258, encre, 6) + ligne(768, 275, 768, 258, encre, 6) + texte(400, 345, '8 bits = 1 octet', { taille: 60 }) + texte(400, 80, 'chaque case est un bit', { taille: 42, c: gris }) +
    texte(400, 450, `ici, le nombre ${parseInt(b.join(''), 2)}`, { taille: 50, c: LUM }) + texte(400, 550, 'de 0 à 255', { taille: 50 });
})();

f['10-multiples'] = [['1 ko', '1 000 octets', ciel, OBJ, 150], ['1 Mo', '1 000 ko', menthe, LENT, 190], ['1 Go', '1 000 Mo', lilas, ANGLE, 230]].map(([a, b, c, k, l], i) => { const y = 40 + i * 185; return cadre(150 - l / 2 + 10, y, l, 150, c, k, 18, 6) + texte(160, y + 94, a, { c: k, taille: 40 + i * 12 }) + texte(320, y + 95, '=', { taille: 60 }) + texte(560, y + 95, b, { taille: 60 }); }).join('');

f['11-taille-du-fichier'] = texte(560, 100, `${mille(N)} pixels`, { taille: 50 }) + cadre(60, 45, 80, 80, 'rgb(255,150,0)', encre, 0, 5) + texte(560, 235, '× 3 octets', { taille: 50 }) + [R, V, B].map((c, i) => cadre(60 + i * 80, 180, 80, 80, c, encre, 0, 5)).join('') +
  ligne(330, 285, 775, 285, encre, 6) + texte(560, 370, `${mille(O)} octets`, { taille: 50 }) + cadre(60, 420, 680, 130, '#fff0c2', LUM, 20, 6) + texte(400, 507, `environ ${(Math.round(O / 1e5) / 10).toString().replace('.', ',')} Mo`, { taille: 70, c: LUM });

f['12-video'] = [0, 1, 2, 3].map((i) => { const x = 22 + i * 193; return cadre(x, 90, 178, 190, nuit, 'none', 8) + cadre(x + 8, 120, 162, 130, ciel, 'none', 0) + disque(x + 40 + i * 28, 150 + (i - 1.5) ** 2 * 14, 20, IMG) + [0, 1, 2, 3, 4].map((k) => cadre(x + 14 + k * 32, 98, 18, 14, '#fff', 'none', 3) + cadre(x + 14 + k * 32, 258, 18, 14, '#fff', 'none', 3)).join(''); }).join('') +
  texte(400, 365, '25 images par seconde', { taille: 52 }) + texte(400, 455, '25 × 6,2 Mo', { taille: 52 }) + texte(400, 550, `plus de ${Math.floor((25 * O) / 1e7) * 10} Mo par seconde`, { taille: 50, c: LUM });

f['13-compression'] = (() => {
  const p = [1, 1, 1, 1, 1, 1, 1, 0, 0, 0], b = p.filter(Boolean).length;
  return p.map((k, i) => cadre(30 + i * 74, 110, 74, 90, k ? '#4d8fe0' : '#fff', encre, 0, 4)).join('') + texte(400, 75, `${p.length} pixels`, { taille: 46 }) + fleche(400, 225, 400, 325, encre, 10) +
    cadre(90, 350, 75, 90, '#4d8fe0', encre, 0, 5) + texte(240, 413, `× ${b}`, { taille: 60 }) + cadre(450, 350, 75, 90, '#fff', encre, 0, 5) + texte(600, 413, `× ${p.length - b}`, { taille: 60 }) + texte(400, 545, 'la même ligne, en plus court', { taille: 48 });
})();

// Compression de type JPEG refaite ici : transformée en cosinus de blocs 8 × 8, coefficients arrondis très fort.
const jpeg = (image, n, pas) => {
  const a = (k) => (k ? 0.5 : Math.sqrt(1 / 8)), w = (x, k) => Math.cos(((2 * x + 1) * k * Math.PI) / 16);
  const s = image.map((l) => l.map((p) => [...p]));
  for (let by = 0; by < n; by += 8) for (let bx = 0; bx < n; bx += 8) for (let c = 0; c < 3; c++) {
    const F = Array.from({ length: 8 }, (_, v) => Array.from({ length: 8 }, (_, u) => {
      let t = 0;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) t += (image[by + y][bx + x][c] - 128) * w(x, u) * w(y, v);
      const q = pas * (1 + u + v);
      return Math.round((t * a(u) * a(v)) / q) * q;
    }));
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      let t = 0;
      for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) t += a(u) * a(v) * F[v][u] * w(x, u) * w(y, v);
      s[by + y][bx + x][c] = t + 128;
    }
  }
  return s;
};
f['14-details-perdus'] = (() => {
  const n = 56, im = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => tomate(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1)));
  const dur = jpeg(im, n, 60);
  return raster(20, 70, 370, 370, n, n, (i, j) => im[j][i], 8) + raster(410, 70, 370, 370, n, n, (i, j) => dur[j][i], 8) + texte(205, 505, 'photo de départ', { taille: 44 }) + texte(595, 505, 'trop compressée', { taille: 44, c: IMG }) + texte(400, 575, 'les détails perdus ne reviennent pas', { taille: 40 });
})();

f['15-agrandir'] = (() => {
  const t = Array.from({ length: 4 }, (_, j) => Array.from({ length: 4 }, (_, i) => tomate(-0.2 + i * 0.33, -0.75 + j * 0.33)));
  return grille(50, 200, 38, t, rvb) + fleche(225, 276, 325, 276, encre, 10) + grille(350, 60, 104, t, rvb) + texte(126, 545, '16 pixels', { taille: 46 }) + texte(558, 545, 'toujours 16 pixels', { taille: 46 });
})();
ecrire('3e/technologie/image-et-nombres', f);
