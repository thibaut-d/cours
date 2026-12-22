// Figures de la leçon « Les couleurs » (1re). Une lumière est un triplet [rouge, vert, bleu] de 0 à 1.
// Superposer des lumières additionne les composantes ; un filtre ou un objet les multiplie. Aucune couleur de mélange n'est choisie à l'œil.
import { texte, ligne, cadre, disque, poly, fleche, rayon, oeil, ecrire, rad, r, encre, gris, pale, fond, LUM, OBJ, IMG, LENT, nuit } from './outils.mjs';
const f = {};
const R = [1, 0, 0], V = [0, 1, 0], B = [0, 0, 1], BLANC = [1, 1, 1], JAUNE = [1, 1, 0], CYAN = [0, 1, 1], MAGENTA = [1, 0, 1];
const plus = (...l) => [0, 1, 2].map((i) => Math.min(1, l.reduce((s, c) => s + c[i], 0)));
const fois = (...l) => [0, 1, 2].map((i) => l.reduce((s, c) => s * c[i], 1));
const css = (c) => `rgb(${c.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).join(',')})`;
// Encre des flèches et des mots : mêmes teintes, assez sombres pour se lire sur du blanc.
const cR = '#d3121a', cV = '#0b8a35', cB = '#1b3fe0', cJ = '#9a7a00', cC = '#007f91', cM = '#b3009b', clair = '#fff';
const noirFond = cadre(0, 0, 800, 600, '#0d1017', 'none', 0);

let cle = 0;
/** Trois disques qui se recouvrent : `mel` combine les triplets présents en chaque zone. */
function trois(centres, ra, coul, mel) {
  const id = `z${cle++}`, c = (i) => `<circle cx="${r(centres[i][0])}" cy="${r(centres[i][1])}" r="${ra}"`;
  return `<defs>${[0, 1, 2].map((i) => `<clipPath id="${id}${i}">${c(i)}/></clipPath>`).join('')}</defs>` +
    [0, 1, 2].map((i) => `${c(i)} fill="${css(coul[i])}"/>`).join('') +
    [[0, 1], [1, 2], [0, 2]].map(([i, j]) => `<g clip-path="url(#${id}${i})">${c(j)} fill="${css(mel(coul[i], coul[j]))}"/></g>`).join('') +
    `<g clip-path="url(#${id}0)"><g clip-path="url(#${id}1)">${c(2)} fill="${css(mel(...coul))}"/></g></g>`;
}
const signe = (x, y, s, c = encre) => texte(x, y + 20, s, { c, taille: 60 });
/** Tomate éclairée par la lumière l : chaque partie renvoie (part renvoyée) × (lumière reçue). */
const PEAU = [0.8, 0.02, 0.015], FEUILLE = [0.06, 0.32, 0.05], CITRON = [0.9, 0.78, 0.03];
const tomate = (x, y, ra, l) => `<ellipse cx="${x}" cy="${y}" rx="${ra}" ry="${r(ra * 0.88)}" fill="${css(fois(PEAU, l))}"/>` +
  poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? ra * 0.14 : ra * 0.5; return [x + q * Math.cos(a), y - ra * 0.72 + q * 0.45 * Math.sin(a)]; }), css(fois(FEUILLE, l)));
const citron = (x, y, ra, l) => `<path d="M${x - ra * 1.3} ${y}Q${x - ra} ${y - ra * 0.2} ${x - ra * 0.8} ${y - ra * 0.5}Q${x} ${y - ra * 1.25} ${x + ra * 0.8} ${y - ra * 0.5}Q${x + ra} ${y - ra * 0.2} ${x + ra * 1.3} ${y}Q${x + ra} ${y + ra * 0.2} ${x + ra * 0.8} ${y + ra * 0.5}Q${x} ${y + ra * 1.25} ${x - ra * 0.8} ${y + ra * 0.5}Q${x - ra} ${y + ra * 0.2} ${x - ra * 1.3} ${y}Z" fill="${css(fois(CITRON, l))}"/>`;
const lampe = (x, y, l, bas) => `<path d="M${x - 24} ${y}H${x + 24}L${x + 125} ${bas}H${x - 125}Z" fill="${css(fois([0.32, 0.32, 0.32], l))}"/>` + cadre(x - 34, y - 40, 68, 44, gris, 'none', 8) + `<ellipse cx="${x}" cy="${y + 4}" rx="30" ry="9" fill="${css(l)}"/>`;

f['01-tomate-sous-deux-lampes'] = noirFond + lampe(210, 60, BLANC, 440) + lampe(590, 60, V, 440) + tomate(210, 330, 88, BLANC) + tomate(590, 330, 88, V) +
  texte(210, 500, 'lampe blanche', { c: clair, taille: 42 }) + texte(590, 500, 'lampe verte', { c: '#57e07d', taille: 42 }) + texte(210, 560, 'tomate rouge', { c: clair, taille: 40 }) + texte(590, 560, 'presque noire', { c: clair, taille: 40 });
f['02-lumiere-blanche'] = cadre(290, 50, 220, 120, '#fff', encre, 16, 6) + texte(400, 127, 'blanche', { taille: 48 }) + fleche(330, 185, 160, 280, encre, 6) + fleche(400, 185, 400, 280, encre, 6) + fleche(470, 185, 640, 280, encre, 6) +
  [[150, B, 'bleu'], [400, V, 'vert'], [650, R, 'rouge']].map(([x, c, n]) => cadre(x - 105, 295, 210, 130, css(c), 'none', 16) + texte(x, 377, n, { c: n === 'vert' ? encre : clair, taille: 50 })).join('') + texte(400, 540, 'trois parts, un seul blanc', { taille: 50 });
f['03-trichromie'] = (() => {
  const cone = (y, c, n, t) => poly([[230, y - 42], [230, y + 42], [380, y]], css(c), encre, 4) + ligne(380, y, 420, y, encre, 6) + texte(436, y + 14, n, { c: t, ancre: 'start', taille: 44 });
  return oeil(70, 240, -1, 1.5) + cone(110, B, 'surtout le bleu', cB) + cone(240, V, 'surtout le vert', cV) + cone(370, R, 'surtout le rouge', cR) + texte(400, 490, 'trois types de cônes', { taille: 48 }) + texte(400, 555, 'le cerveau combine leurs signaux', { taille: 42 });
})();
f['04-couleurs-primaires'] = noirFond + [[150, R, 'rouge'], [400, V, 'vert'], [650, B, 'bleu']].map(([x, c, n]) => disque(x, 230, 108, css(c)) + texte(x, 410, n, { c: clair, taille: 50 })).join('') + texte(400, 530, 'trois lumières primaires', { c: clair, taille: 48 });
const tri = (cx, cy, d) => [[cx, cy - d], [cx - d * Math.cos(rad(30)), cy + d * 0.5], [cx + d * Math.cos(rad(30)), cy + d * 0.5]];
f['05-synthese-additive'] = noirFond + trois(tri(400, 280, 105), 165, [R, V, B], plus) + texte(400, 95, 'rouge', { c: clair, taille: 40 }) + texte(250, 420, 'vert', { taille: 40 }) + texte(550, 420, 'bleu', { c: clair, taille: 40 }) + texte(400, 295, 'blanc', { taille: 36 }) +
  texte(150, 170, 'jaune', { c: css(plus(R, V)), taille: 42 }) + ligne(205, 185, 305, 225, clair, 4) + texte(680, 170, 'magenta', { c: '#ff7dff', taille: 42 }) + ligne(585, 180, 495, 225, clair, 4) + texte(400, 570, 'cyan', { c: css(plus(V, B)), taille: 42 }) + ligne(400, 530, 400, 425, encre, 4) + ligne(400, 530, 400, 470, clair, 4);
const somme = (y, a, b, n, c, cn = clair) => disque(100, y, 62, css(a)) + signe(200, y, '+', clair) + disque(300, y, 62, css(b)) + signe(400, y, '=', clair) + disque(500, y, 62, css(plus(a, b))) + texte(585, y + 14, n, { c: cn, ancre: 'start', taille: 42 });
f['06-deux-lumieres'] = noirFond + somme(110, R, V, 'jaune') + somme(300, V, B, 'cyan') + somme(490, R, B, 'magenta');
f['07-couleurs-complementaires'] = noirFond + somme(110, B, JAUNE, 'blanc') + somme(300, R, CYAN, 'blanc') + somme(490, V, MAGENTA, 'blanc');
f['08-cercle-des-couleurs'] = (() => {
  const X = 400, Y = 270, r1 = 80, r2 = 235, noms = [['rouge', R, clair], ['jaune', JAUNE, encre], ['vert', V, encre], ['cyan', CYAN, encre], ['bleu', B, clair], ['magenta', MAGENTA, encre]];
  const p = (a, q) => `${r(X + q * Math.sin(rad(a)))} ${r(Y - q * Math.cos(rad(a)))}`;
  return noms.map(([, c], i) => { const a = i * 60; return `<path d="M${p(a - 30, r2)}A${r2} ${r2} 0 0 1 ${p(a + 30, r2)}L${p(a + 30, r1)}A${r1} ${r1} 0 0 0 ${p(a - 30, r1)}Z" fill="${css(c)}" stroke="#fff" stroke-width="5"/>`; }).join('') +
    [0, 60, 120].map((a) => { const q = r1 - 8, [u, v] = [Math.sin(rad(a)), -Math.cos(rad(a))]; return fleche(X, Y, X + q * u, Y + q * v, encre, 5) + fleche(X, Y, X - q * u, Y - q * v, encre, 5); }).join('') +
    noms.map(([n, , t], i) => texte(X + 157 * Math.sin(rad(i * 60)), Y - 157 * Math.cos(rad(i * 60)) + 11, n, { c: t, taille: 31 })).join('') + texte(400, 560, 'face à face : complémentaires', { taille: 46 });
})();
f['09-ecran'] = (() => {
  const eteint = '#23262e', px = (x, y, c, l = 150) => cadre(x, y, l, l, '#0d1017', 'none', 8) + [R, V, B].map((q, i) => cadre(x + 10 + (i * (l - 14)) / 3, y + 10, (l - 14) / 3 - 7, l - 20, c[i] ? css(q) : eteint, 'none', 5)).join('');
  return cadre(35, 90, 170, 300, encre, 'none', 22) + cadre(48, 118, 144, 238, css(JAUNE), 'none', 4) + disque(140, 220, 20, 'none', encre, 5) + ligne(156, 208, 300, 95, encre, 4) + ligne(152, 236, 300, 398, encre, 4) + cadre(300, 85, 330, 320, pale, encre, 10, 4) +
    [0, 1].map((i) => [0, 1].map((j) => px(310 + i * 160, 92 + j * 157, JAUNE)).join('')).join('') + texte(128, 445, 'écran jaune', { taille: 36 }) + texte(465, 455, 'vu de très près', { taille: 40 }) + texte(645, 175, 'rouge', { c: cR, ancre: 'start', taille: 40 }) + texte(645, 235, '+ vert', { c: cV, ancre: 'start', taille: 40 }) + texte(400, 550, 'le bleu est éteint', { c: cB, taille: 50 });
})();
f['10-doser'] = (() => {
  const l = [1, 0.25, 0], b = (y, n, k, c, t) => texte(40, y + 48, n, { c: t, ancre: 'start', taille: 42 }) + cadre(180, y, 340, 66, fond, gris, 10, 4) + (k ? cadre(180, y, 340 * k, 66, css(c), 'none', 10) : '') + texte(180 + 340 * k + 20, y + 47, `${k * 100} %`, { ancre: k === 1 ? 'end' : 'start', c: k === 1 ? clair : encre, taille: 38 }).replace(`x="${180 + 340 + 20}"`, 'x="505"');
  return b(60, 'rouge', l[0], R, cR) + b(180, 'vert', l[1], V, cV) + b(300, 'bleu', l[2], B, cB) + fleche(540, 215, 600, 215, encre, 7) + disque(695, 215, 82, css(l)) + texte(695, 355, 'orange', { c: '#b85c00', taille: 44 }) + texte(400, 500, 'l’intensité de chaque lumière', { taille: 48 }) + texte(400, 560, 'change la couleur', { taille: 48 });
})();
f['11-noir-gris-blanc'] = [[150, 0, 'noir', '0 %'], [400, 0.4, 'gris', '40 %'], [650, 1, 'blanc', '100 %']].map(([x, k, n, p]) => cadre(x - 100, 70, 200, 200, css([k, k, k]), encre, 14, 5) + [R, V, B].map((c, i) => cadre(x - 90 + i * 64, 300, 52, 60, css(c.map((v) => v * k)), gris, 8, 3)).join('') + texte(x, 415, p, { taille: 42 }) + texte(x, 475, n, { taille: 50 })).join('') + texte(400, 560, 'trois lumières au même niveau', { taille: 46 });

// ---------- Matière et lumière : trois flèches R, V, B ----------
const TR = [[cR, 'R'], [cV, 'V'], [cB, 'B']];
const arrivent = (x1, x2, ys) => ys.map((y, i) => fleche(x1, y, x2, y, TR[i][0], 10)).join('');
f['12-absorption'] = arrivent(70, 430, [150, 240, 330]) + cadre(434, 70, 170, 340, '#14161b', 'none', 12) + texte(230, 90, 'lumière', { taille: 44 }) + texte(690, 250, 'noir', { taille: 46 }) + texte(400, 500, 'la matière garde la lumière,', { taille: 46 }) + texte(400, 560, 'rien ne repart', { c: IMG, taille: 46 });
f['13-diffusion'] = (() => {
  const X = 470, Y = 240;
  return cadre(X, 50, 120, 380, '#fdfdfb', encre, 8, 5) + fleche(60, Y, X - 6, Y, encre, 12) + [35, 65, 115, 145].map((a, i) => { const q = 90 + a, d = [Math.cos(rad(q)), -Math.sin(rad(q))]; return fleche(X - 4 + 20 * d[0], Y + 20 * d[1], X + 180 * d[0], Y + 180 * d[1], LUM, 7); }).join('') +
    texte(170, 210, 'lumière', { taille: 44 }) + texte(690, 230, 'feuille', { taille: 42 }) + texte(690, 280, 'blanche', { taille: 42 }) + texte(400, 535, 'renvoyée dans tous les sens', { c: LUM, taille: 48 });
})();
f['14-transmission'] = cadre(350, 60, 100, 340, '#dff1fb', encre, 8, 5) + arrivent(50, 345, [140, 230, 320]) + [140, 230, 320].map((y, i) => fleche(456, y, 750, y, TR[i][0], 10)).join('') + texte(400, 455, 'vitre incolore', { taille: 42 }) + texte(400, 550, 'la lumière traverse', { c: LUM, taille: 52 });
const passe = (y, h, filtre, coul, ys, x0 = 50, xF = 360, l = 80, x1 = 750) => cadre(xF, y, l, h, css(filtre), encre, 8, 5) + ys.map((yy, i) => fleche(x0, yy, xF - 5, yy, TR[i][0], 10) + (fois(filtre, coul)[i] ? fleche(xF + l + 6, yy, x1, yy, TR[i][0], 10) : '')).join('');
f['15-filtre-colore'] = passe(60, 340, R, BLANC, [140, 230, 320]) + texte(170, 80, 'blanche', { taille: 44 }) + texte(620, 80, 'rouge', { c: cR, taille: 44 }) + texte(400, 455, 'filtre rouge', { c: cR, taille: 44 }) + texte(400, 550, 'il garde le vert et le bleu', { taille: 48 });
f['16-filtres-cyan-magenta-jaune'] = [[70, CYAN, 'cyan : sans rouge', cC], [250, MAGENTA, 'magenta : sans vert', cM], [430, JAUNE, 'jaune : sans bleu', cJ]].map(([y, c, n, t]) => passe(y, 100, c, BLANC, [y + 20, y + 50, y + 80], 40, 250, 60, 540).replaceAll('stroke-width="10"', 'stroke-width="7"') + disque(665, y + 50, 48, css(fois(c, BLANC)), gris, 3) + texte(400, y + 140, n, { c: t, taille: 38 })).join('');
f['17-filtres-superposes'] = (() => {
  const ys = [130, 220, 310], a = fois(BLANC, JAUNE), b = fois(a, CYAN);
  return cadre(250, 60, 65, 320, css(JAUNE), encre, 8, 5) + cadre(480, 60, 65, 320, css(CYAN), encre, 8, 5) + ys.map((y, i) => fleche(40, y, 245, y, TR[i][0], 10) + (a[i] ? fleche(321, y, 475, y, TR[i][0], 10) : '') + (b[i] ? fleche(551, y, 650, y, TR[i][0], 10) : '')).join('') + disque(715, 220, 55, css(b), gris, 3) +
    texte(282, 435, 'jaune', { c: cJ, taille: 44 }) + texte(512, 435, 'cyan', { c: cC, taille: 44 }) + texte(715, 325, 'vert', { c: cV, taille: 44 }) + texte(400, 545, 'seul le vert passe deux fois', { taille: 48 });
})();
f['18-synthese-soustractive'] = trois(tri(400, 280, 105), 165, [CYAN, MAGENTA, JAUNE], fois) + texte(400, 95, 'cyan', { taille: 40 }) + texte(248, 420, 'magenta', { taille: 36 }) + texte(550, 420, 'jaune', { taille: 40 }) + texte(400, 295, 'noir', { c: clair, taille: 40 }) +
  texte(140, 170, 'bleu', { c: cB, taille: 44 }) + ligne(190, 180, 310, 225, encre, 4) + texte(655, 170, 'vert', { c: cV, taille: 44 }) + ligne(605, 180, 490, 225, encre, 4) + texte(400, 575, 'rouge', { c: cR, taille: 44 }) + ligne(400, 535, 400, 420, encre, 4);
f['19-imprimante'] = (() => {
  const enc = [[CYAN, 'C'], [MAGENTA, 'M'], [JAUNE, 'J'], [[0, 0, 0], 'N']];
  return enc.map(([c, n], i) => { const x = 130 + i * 180; return `<path d="M${x} 50Q${x + 62} 140 ${x + 62} 178A62 62 0 0 1 ${x - 62} 178Q${x - 62} 140 ${x} 50Z" fill="${css(c)}" stroke="${encre}" stroke-width="4"/>` + texte(x, 200, n, { c: n === 'N' ? clair : encre, taille: 52 }); }).join('') +
    disque(150, 375, 62, css(JAUNE), encre, 4) + signe(275, 375, '+') + disque(400, 375, 62, css(MAGENTA), encre, 4) + signe(525, 375, '=') + disque(650, 375, 62, css(fois(JAUNE, MAGENTA)), encre, 4) + texte(400, 545, 'jaune et magenta donnent rouge', { taille: 46 });
})();
f['20-couleur-d-un-objet'] = arrivent(40, 375, [150, 240, 330]) + tomate(490, 240, 115, BLANC) + fleche(428, 150, 330, 45, cR, 11) + fleche(505, 130, 535, 25, cR, 11) + fleche(428, 330, 330, 430, cR, 11) + fleche(505, 350, 535, 440, cR, 11) + texte(150, 95, 'blanche', { taille: 44 }) + texte(400, 495, 'elle renvoie le rouge', { c: cR, taille: 48 }) + texte(400, 555, 'et absorbe le vert et le bleu', { taille: 46 });
f['21-lumiere-incidente'] = noirFond + fleche(60, 230, 360, 230, css(V), 12) + tomate(490, 230, 115, V).replace('/>', ` stroke="#7a8699" stroke-width="3"/>`) + texte(200, 180, 'verte', { c: '#57e07d', taille: 48 }) + texte(200, 305, 'presque rien', { c: clair, taille: 42 }) + texte(200, 355, 'ne repart', { c: clair, taille: 42 }) + texte(400, 455, 'pas de rouge à renvoyer,', { c: clair, taille: 48 }) + texte(400, 530, 'la tomate paraît presque noire', { c: clair, taille: 48 });
f['22-prevoir-la-couleur'] = noirFond + [[BLANC, 'blanche', 'jaune'], [R, 'rouge', 'rouge'], [V, 'verte', 'vert'], [B, 'bleue', 'noir']].map(([l, n, c], i) => { const x = 200 + (i % 2) * 400, y = 130 + Math.floor(i / 2) * 285; return cadre(x - 185, y - 105, 370, 265, css(fois([0.05, 0.05, 0.05], l)), css(l), 14, 6) + citron(x, y, 62, l).replace('/>', ' stroke="#8d97a8" stroke-width="3"/>') + texte(x, y + 130, `${n} → ${c}`, { c: clair, taille: 40 }); }).join('');
f['23-choisir-le-modele'] = cadre(20, 20, 370, 560, '#0d1017', 'none', 18) + cadre(410, 20, 370, 560, '#fff', encre, 18, 5) + trois(tri(205, 215, 62), 98, [R, V, B], plus) + trois(tri(595, 215, 62), 98, [CYAN, MAGENTA, JAUNE], fois) +
  texte(205, 405, 'des lumières', { c: clair, taille: 40 }) + texte(205, 455, 's’ajoutent', { c: clair, taille: 40 }) + texte(205, 540, 'additive', { c: '#ffd75e', taille: 50 }) + texte(595, 405, 'une matière', { taille: 40 }) + texte(595, 455, 'en enlève', { taille: 40 }) + texte(595, 540, 'soustractive', { c: IMG, taille: 50 });
ecrire('1re/physique-chimie/couleurs', f);
