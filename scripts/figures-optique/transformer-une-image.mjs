// Figures de la leçon « Transformer une image » (2de, SNT). Toutes les valeurs partent de la même image de 6 × 6 pixels.
import { texte, ligne, cadre, fleche, courbe, grille, ecrire, encre, gris, pale, fond, LUM, OBJ, IMG, LENT, ANGLE, jaune, ciel, peche, lilas } from './outils.mjs';
import { nombres, dansGrille, rvb, gris255, moyenne, borne } from './pixels.mjs';
const f = {};
const ROUGE = '#c62828', VERT = '#2e7d32', BLEU = '#1952ad';
// Gris voulus ; les couleurs en sont déduites, puis le gris est RECALCULÉ par la moyenne des trois composantes.
const voulu = [[240, 236, 240, 238, 236, 240], [238, 240, 90, 84, 240, 236], [236, 88, 76, 80, 92, 240], [240, 84, 80, 76, 88, 238], [234, 240, 92, 88, 236, 240], [236, 240, 96, 240, 238, 236]];
const image = voulu.map((l) => l.map((g) => (g < 160 ? [g - 30, g + 60, g - 30] : [g + 6, g, g - 6])));
const G = image.map((l) => l.map((p) => Math.round(moyenne(p))));
const C = 76, X = 24, Y = 72;
const tab = (t, coul = gris255, o = {}) => grille(X, Y, C, t, coul) + dansGrille(X, Y, C, t, { taille: 36, clair: (v) => v < 130, ...o });
const legende = (lignes, { y = 200, pas = 72, taille = 44 } = {}) => lignes.map(([t, c = encre, s = taille], i) => texte(640, y + i * pas, t, { c, taille: s })).join('');
const plat = (t) => t.flat(), compte = (t, q) => plat(t).filter(q).length;
const applique = (t, q) => t.map((l) => l.map(q));

f['01-image-de-depart'] = grille(X, Y, C, image, rvb) + legende([['une feuille'], ['sur fond clair'], ['6 × 6', LUM, 64], ['36 pixels', LUM, 50]], { y: 180, pas: 82 });
const p = image[1][2];
f['02-trois-composantes'] = grille(X, Y, C, image, rvb) + cadre(X + 2 * C, Y + C, C, C, 'none', LUM, 0, 10) + cadre(560, 60, 160, 130, rvb(p), LUM, 0, 8) + fleche(X + 3 * C + 8, Y + 1.4 * C, 548, 125, LUM, 7) +
  [['rouge', ROUGE], ['vert', VERT], ['bleu', BLEU]].map(([t, c], i) => texte(640, 275 + i * 78, `${t} ${p[i]}`, { c, taille: 50 })).join('') + texte(640, 520, `(${p.join(', ')})`, { taille: 44 });
const [li, co] = [2, 4];
f['03-ligne-et-colonne'] = (() => {
  const x = 75, y = 95, c = 70;
  return grille(x, y, c, image, rvb) + nombres([0, 1, 2, 3, 4, 5].map((i) => [x + (i + 0.5) * c, y - 20, i, i === co ? BLEU : gris]), { taille: 40 }) + nombres([0, 1, 2, 3, 4, 5].map((j) => [x - 32, y + (j + 0.5) * c + 14, j, j === li ? ROUGE : gris]), { taille: 40 }) + cadre(x + co * c, y + li * c, c, c, 'none', LUM, 0, 10) +
    texte(645, 180, `ligne ${li}`, { c: ROUGE, taille: 52 }) + texte(645, 260, `colonne ${co}`, { c: BLEU, taille: 52 }) + texte(645, 385, `image[${li}][${co}]`, { taille: 42 }) + texte(400, 575, 'la ligne d’abord, puis la colonne', { taille: 42 });
})();
f['04-parcours'] = grille(X, Y, C, image, (v) => rvb(v.map((q) => 255 - (255 - q) * 0.35))) + [0, 1, 2, 3, 4, 5].map((j) => fleche(X + 20, Y + (j + 0.5) * C, X + 6 * C - 14, Y + (j + 0.5) * C, OBJ, 8)).join('') + legende([['ligne', ROUGE], ['après ligne', ROUGE], ['6 × 6'], ['36 passages', LUM, 48]], { y: 180, pas: 82 });
f['05-une-composante'] = (() => {
  const c = 60, o = (x, t) => grille(x, 90, c, t, rvb);
  return o(20, image) + o(420, applique(image, (q) => [0, q[1], 0])) + texte(200, 60, 'avant', { taille: 46 }) + texte(600, 60, 'vert seul', { taille: 46, c: VERT }) + texte(200, 510, `(${p.join(', ')})`, { taille: 44 }) + texte(600, 510, `(0, ${p[1]}, 0)`, { taille: 44, c: VERT }) + texte(400, 580, 'rouge et bleu mis à zéro', { taille: 42 });
})();
f['06-niveau-de-gris'] = cadre(60, 60, 200, 200, rvb(p), encre, 0, 6) + fleche(300, 160, 500, 160, encre, 10) + cadre(540, 60, 200, 200, gris255(G[1][2]), encre, 0, 6) + texte(640, 180, G[1][2], { c: '#fff', taille: 66 }) + texte(160, 320, `(${p.join(', ')})`, { taille: 46 }) + texte(640, 320, 'gris', { taille: 46 }) + texte(400, 430, `(${p.join(' + ')}) ÷ 3`, { taille: 54 }) + texte(400, 515, `= ${p.reduce((a, b) => a + b)} ÷ 3 = ${moyenne(p)}`, { taille: 54, c: LUM });
f['07-image-en-gris'] = tab(G) + legende([['un seul'], ['nombre'], ['par pixel'], ['feuille : foncée', VERT, 38], ['fond : clair', gris, 38]], { y: 150, pas: 76 });
const N = applique(G, (v) => 255 - v);
f['08-negatif'] = tab(N) + legende([['255 − v', LUM, 60], [`255 − ${G[1][2]} = ${N[1][2]}`, encre, 38], [`255 − ${G[0][0]} = ${N[0][0]}`, encre, 38], ['clair ↔ foncé', encre, 42]], { y: 180, pas: 84 });
const K = 30, petit = (x, t, coul = gris255) => grille(x, 90, 60, t, coul);
const plus = applique(G, (v) => borne(v + K));
f['09-luminosite'] = petit(20, G) + petit(420, plus) + texte(200, 60, 'avant', { taille: 46 }) + texte(600, 60, `+ ${K}`, { taille: 50, c: LUM }) + texte(200, 515, `gris ${G[1][2]}`, { taille: 48 }) + texte(600, 515, `gris ${plus[1][2]}`, { taille: 48 }) + texte(400, 580, 'on ajoute 30 partout', { taille: 44 });
f['10-limite-a-255'] = (() => {
  const x = (v) => 40 + (v / 290) * 720, r = (v, y) => cadre(x(v) - 30, y - 30, 60, 60, gris255(v), encre, 4, 5), a = 240, b = 236;
  return cadre(x(255), 40, x(290) - x(255), 380, peche, 'none', 0) + ligne(x(255), 40, x(255), 420, IMG, 8) + [[a, 110], [b, 270]].map(([v, y]) => r(v, y) + fleche(x(v), y + 52, x(v + K), y + 52, LUM, 8) + texte(x(v) - 130, y + 18, `${v} + ${K} = ${v + K}`, { ancre: 'end', taille: 46 })).join('') + ligne(40, 420, 760, 420, encre, 6) + nombres([[48, 470, 0], [x(255), 470, 255, IMG]], { taille: 44 }) + texte(400, 530, `${a} et ${b} deviennent 255`, { taille: 48 }) + texte(400, 582, 'on ne les distingue plus', { taille: 38, c: IMG });
})();
const contraste = (v) => borne(128 + 2 * (v - 128)), K2 = applique(G, contraste);
f['11-contraste'] = petit(20, G) + petit(420, K2) + texte(200, 60, 'avant', { taille: 46 }) + texte(600, 60, 'écarts × 2', { taille: 46, c: LUM }) + texte(200, 515, `${G[1][2]} et ${G[0][0]}`, { taille: 48 }) + texte(600, 515, `${K2[1][2]} et ${K2[0][0]}`, { taille: 48 }) + texte(400, 580, 'le foncé fonce, le clair s’éclaire', { taille: 42 });

const S = 160, M = applique(G, (v) => +(v < S));
f['12-seuil'] = tab(G, gris255) + G.flatMap((l, j) => l.map((v, i) => (v < S ? cadre(X + i * C + 4, Y + j * C + 4, C - 8, C - 8, 'none', VERT, 0, 7) : ''))).join('') + legende([[`seuil ${S}`, ANGLE, 56], ['sous le seuil :', encre, 40], ['feuille', VERT, 50], ['sinon :', encre, 40], ['fond', gris, 50]], { y: 150, pas: 74 });
f['13-image-binaire'] = grille(X, Y, C, M, (v) => (v ? encre : '#fff')) + dansGrille(X, Y, C, M, { taille: 40, clair: (v) => v }) + legende([['1 : feuille', encre, 50], ['0 : fond', gris, 50], ['deux valeurs', LUM, 44], ['seulement', LUM, 44]], { y: 190, pas: 78 });
f['14-feuille-isolee'] = petit(20, M, (v) => (v ? encre : '#fff')) + petit(420, image, (q, i, j) => (M[j][i] ? rvb(q) : '#fff')) + texte(200, 60, 'masque', { taille: 46 }) + texte(600, 60, 'feuille isolée', { taille: 46, c: VERT }) + texte(400, 520, '1 : on garde la couleur', { taille: 44 }) + texte(400, 580, '0 : on met du blanc', { taille: 44 });
const n1 = compte(M, Boolean), lignesN = M.map((l) => l.reduce((a, b) => a + b));
f['15-surface'] = grille(X, Y, C, M, (v) => (v ? VERT : '#fff')) + nombres(lignesN.map((v, j) => [X + 6 * C + 38, Y + (j + 0.5) * C + 15, v, VERT]), { taille: 44 }) + texte(670, 200, `${n1} pixels`, { c: VERT, taille: 50 }) + texte(670, 290, `${n1} ÷ 36`, { taille: 50 }) + texte(670, 375, `≈ ${Math.round((100 * n1) / 36)} %`, { taille: 60, c: LUM });
const tranches = [0, 50, 100, 150, 200].map((a) => compte(G, (v) => v >= a && v < a + 50));
f['16-histogramme'] = (() => {
  const x0 = 80, y0 = 430, l = 130, h = 14.5;
  return tranches.map((n, i) => cadre(x0 + i * l + 6, y0 - n * h, l - 12, n * h, i === 1 ? VERT : i === 4 ? pale : 'none', n ? encre : 'none', 0, 4)).join('') + ligne(x0, y0, x0 + 5 * l + 10, y0, encre, 6) + nombres(tranches.map((n, i) => [x0 + (i + 0.5) * l, y0 - n * h - 14, n]), { taille: 46 }) + nombres([0, 50, 100, 150, 200, 250].map((v, i) => [x0 + i * l, y0 + 45, v]), { taille: 38 }) + texte(x0 + 1.5 * l, 172, 'feuille', { c: VERT, taille: 44 }) + texte(x0 + 4.5 * l, 38, 'fond', { taille: 40, c: gris }) + texte(400, 555, 'nombre de pixels par niveau de gris', { taille: 42 });
})();
const essais = [85, 160, 239], T = essais.map((s) => applique(G, (v) => +(v < s)));
f['17-choix-du-seuil'] = T.map((t, k) => grille(20 + k * 264, 100, 39, t, (v) => (v ? encre : '#fff'))).join('') + nombres(essais.map((s, k) => [137 + k * 264, 70, s, ANGLE]), { taille: 52 }) + nombres(T.map((t, k) => [137 + k * 264, 400, `${compte(t, Boolean)} px`]), { taille: 48 }) + nombres([[137, 470, 'trop bas', IMG], [401, 470, 'bon', VERT], [665, 470, 'trop haut', IMG]], { taille: 46 }) + texte(400, 560, 'un seuil entre les deux groupes', { taille: 46 });
const L1 = G[1], E1 = L1.slice(1).map((v, i) => Math.abs(v - L1[i])), SC = 100;
f['18-ecart-entre-voisins'] = (() => {
  const c = 122, x = 34;
  return grille(x, 100, c, [L1], gris255) + dansGrille(x, 100, c, [L1], { taille: 50, clair: (v) => v < 130 }) + E1.map((e, i) => { const X0 = x + (i + 1) * c; return courbe([[X0 - 45, 240], [X0, 285], [X0 + 45, 240]], e > SC ? LUM : pale, 7); }).join('') + nombres(E1.map((e, i) => [x + (i + 1) * c, 345, e, e > SC ? LUM : gris]), { taille: 52 }) + texte(400, 65, 'ligne 1 de l’image', { taille: 44 }) + texte(400, 450, `| ${L1[1]} − ${L1[2]} | = ${E1[1]}`, { taille: 54 }) + texte(400, 545, `plus de ${SC} : contour`, { taille: 52, c: LUM });
})();
const contours = (t) => t.map((l, j) => l.map((v, i) => +((i < 5 && Math.abs(v - l[i + 1]) > SC) || (j < 5 && Math.abs(v - t[j + 1][i]) > SC))));
const Q = contours(G);
f['19-contours'] = petit(20, G) + petit(420, Q, (v) => (v ? LUM : '#fff')) + texte(200, 60, 'gris', { taille: 46 }) + texte(600, 60, 'contours', { taille: 46, c: LUM }) + texte(400, 515, 'voisin de droite, voisin du dessous', { taille: 42 }) + texte(400, 580, `un écart plus grand que ${SC} suffit`, { taille: 42 });
const Br = G.map((l) => [...l]); Br[0][5] = 100;
const MB = applique(Br, (v) => +(v < S));
f['20-bruit'] = petit(20, Br) + cadre(20 + 300, 90, 60, 60, 'none', IMG, 0, 9) + petit(420, MB, (v) => (v ? encre : '#fff')) + cadre(720, 90, 60, 60, 'none', IMG, 0, 9) + texte(200, 60, 'une poussière', { taille: 46, c: IMG }) + texte(600, 60, `seuil ${S}`, { taille: 46, c: ANGLE }) + texte(400, 520, `${compte(MB, Boolean)} pixels au lieu de ${n1}`, { taille: 50 }) + texte(400, 582, 'la poussière est comptée', { taille: 42 });
const lisse = Br.map((l, j) => l.map((_, i) => { const v = []; for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) if (Br[b]?.[a] !== undefined) v.push(Br[b][a]); return Math.floor(moyenne(v)); }));
const ML = applique(lisse, (v) => +(v < S)), coinV = [Br[0][4], Br[0][5], Br[1][4], Br[1][5]];
f['21-lissage'] = petit(20, lisse) + petit(420, ML, (v) => (v ? encre : '#fff')) + cadre(320, 90, 60, 60, 'none', LENT, 0, 9) + cadre(720, 90, 60, 60, 'none', LENT, 0, 9) + texte(200, 60, 'moyenne', { taille: 46 }) + texte(600, 60, `seuil ${S}`, { taille: 46, c: ANGLE }) + texte(400, 515, `(${coinV.join(' + ')}) ÷ 4 = ${lisse[0][5]}`, { taille: 42, c: LENT }) + texte(400, 580, 'la poussière disparaît, la tige aussi', { taille: 42 });
console.log({ N, plus, K2, n1, lignesN, tranches, choix: T.map((t) => compte(t, Boolean)), E1, contours: compte(Q, Boolean), lisse, ML: compte(ML, Boolean), MLd: ML.map((l) => l.join('')), Q: Q.map((l) => l.join('')), somme: coinV.reduce((a, b) => a + b) });
ecrire('2de/snt/transformer-une-image', f);
