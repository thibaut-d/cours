// Figures de la leçon « Calculer une image nette » (1re). Positions et tailles sortent de la relation de conjugaison.
import { texte as brut, ligne, cadre, disque, poly, fleche, rayon, objet, lentille, oeil, ecrire, encre, gris, pale, fond, LUM, jaune, OBJ, IMG, LENT, ANGLE, ciel, peche, menthe, lilas } from './outils.mjs';
const f = {};
const texte = (x, y, t, o) => brut(x, y, t, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="9" stroke-linejoin="round" ');
/** Mesure algébrique : barre au-dessus des deux lettres. */
const alg = (t) => `<tspan text-decoration="overline">${t}</tspan>`;
/** Plusieurs mots d'une même ligne, dans un seul élément texte : [x, mot, couleur]. */
const rang = (y, mots, taille) => texte(0, y, mots.map(([x, t, c = encre]) => `<tspan x="${x}" fill="${c}">${t}</tspan>`).join(''), { taille });
const double = (x1, y1, x2, y2, c = gris) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return fleche(mx, my, x1, y1, c, 4) + fleche(mx, my, x2, y2, c, 4); };
const axe = (y, x1 = 20, x2 = 780) => ligne(x1, y, x2, y, gris, 3, '16 8');
const point = (x, y, c = encre) => disque(x, y, 9, c);
const frac = (x, y, a, b, l, ca = encre, cb = encre, t = 50) => texte(x, y - 20, a, { c: ca, taille: t }) + ligne(x - l / 2, y, x + l / 2, y, encre, 5) + texte(x, y + t * 1.06, b, { c: cb, taille: t });
const conj = (OA, fp) => 1 / (1 / fp + 1 / OA); // OA algébrique
const verre = (x, y, h, e) => `<path d="M${x} ${y - h}Q${x + 2 * e} ${y} ${x} ${y + h}Q${x - 2 * e} ${y} ${x} ${y - h}Z" fill="${menthe}" fill-opacity=".8" stroke="${LENT}" stroke-width="6" stroke-linejoin="round"/>`;
const personne = (x, sol, h) => `<g fill="${OBJ}"><circle cx="${x}" cy="${sol - h * 0.87}" r="${h * 0.13}"/><path d="M${x - h * 0.17} ${sol - h * 0.68}Q${x} ${sol - h * 0.76} ${x + h * 0.17} ${sol - h * 0.68}L${x + h * 0.12} ${sol - h * 0.35}V${sol}H${x - h * 0.12}V${sol - h * 0.35}Z"/></g>`;

f['01-sens-positif'] = axe(300) + lentille(330, 300, 190) + point(330, 300) + texte(300, 345, 'O', { c: LENT, taille: 44 }) + fleche(345, 300, 700, 300, IMG, 9) + texte(610, 260, '+', { c: IMG, taille: 76 }) + texte(610, 365, 'vers la droite', { c: IMG, taille: 42 }) +
  fleche(180, 300, 180, 130, IMG, 9) + texte(130, 195, '+', { c: IMG, taille: 76 }) + texte(170, 90, 'vers le haut', { c: IMG, taille: 42 }) + texte(400, 560, 'la lumière va vers la droite', { c: LUM, taille: 46 }) + fleche(230, 505, 570, 505, LUM, 7);
f['02-mesure-algebrique'] = (() => {
  const sx = 14.5, ox = 510, y = 210, a = ox - 30 * sx, b = ox + 15 * sx;
  return axe(y) + lentille(ox, y, 150) + point(a, y, OBJ) + point(ox, y) + point(b, y, IMG) + texte(a, y - 25, 'A', { c: OBJ, taille: 48 }) + texte(ox - 32, y - 20, 'O', { c: LENT, taille: 48 }) + texte(b, y - 25, 'A′', { c: IMG, taille: 48 }) +
    fleche(ox - 6, y + 65, a, y + 65, OBJ, 8) + fleche(ox + 6, y + 65, b, y + 65, IMG, 8) + texte(255, 435, `${alg('OA')} = −30 cm`, { c: OBJ, taille: 50 }) + texte(255, 520, `${alg('OA′')} = +15 cm`, { c: IMG, taille: 50 }) + texte(620, 435, 'à gauche : −', { c: OBJ, taille: 42 }) + texte(620, 520, 'à droite : +', { c: IMG, taille: 42 });
})();
f['03-foyers'] = axe(200) + lentille(400, 200, 145) + [130, 400, 670].map((x) => point(x, 200)).join('') + texte(130, 165, 'F', { c: LENT, taille: 50 }) + texte(435, 165, 'O', { c: LENT, taille: 50 }) + texte(670, 165, 'F′', { c: LENT, taille: 50 }) +
  fleche(394, 265, 130, 265, gris, 7) + fleche(406, 265, 670, 265, LENT, 7) + texte(215, 440, `${alg('OF')} = −10 cm`, { taille: 46 }) + texte(590, 440, `${alg('OF′')} = +10 cm`, { c: LENT, taille: 46 }) + texte(400, 545, `f′ = ${alg('OF′')}, positive si convergente`, { c: LENT, taille: 46 });
f['04-conjugaison'] = cadre(40, 90, 720, 260, fond, encre, 20, 5) + (() => { const t = (x, y, c) => frac(x, y, '1', c[0], 130, encre, c[1], 62); return t(165, 215, [alg('OA′'), IMG]) + rang(235, [[290, '−'], [525, '=']], 60) + t(405, 215, [alg('OA'), OBJ]) + t(640, 215, ['f′', LENT]); })().replaceAll('stroke="#fff"', `stroke="${fond}"`) +
  rang(440, [[165, 'image', IMG], [405, 'objet', OBJ], [640, 'lentille', LENT]], 48);
f['05-position-image'] = (() => {
  const v = conj(-30, 10);
  if (Math.abs(v - 15) > 1e-9) throw new Error('conjugaison');
  return texte(400, 90, `f′ = 10 cm et ${alg('OA')} = −30 cm`, { taille: 46 }) + frac(130, 230, '1', alg('OA′'), 110, encre, IMG) + rang(247, [[235, '='], [395, '+']], 46) + frac(310, 230, '1', '10', 90, encre, LENT) + frac(485, 230, '1', '−30', 110, encre, OBJ) + texte(660, 247, '≈ 0,0667', { taille: 46 }) +
    cadre(130, 370, 540, 150, peche, IMG, 18, 5) + texte(400, 465, `${alg('OA′')} = 15 cm`, { c: IMG, taille: 64 }).replace('stroke="#fff"', `stroke="${peche}"`);
})();
f['06-inverse'] = cadre(40, 60, 720, 190, peche, IMG, 18, 5) + brut(400, 140, `1/${alg('OA′')} ≈ 0,0667 cm⁻¹`, { taille: 52 }) + brut(400, 215, 'ce n’est pas la réponse', { c: IMG, taille: 46 }) + fleche(400, 268, 400, 345, encre, 9) + texte(565, 325, 'touche 1/x', { taille: 44 }) + cadre(40, 365, 720, 190, menthe, LENT, 18, 5) + brut(400, 445, `${alg('OA′')} = 1 ÷ 0,0667`, { taille: 52 }) + brut(400, 522, '≈ 15 cm', { c: LENT, taille: 56 });
f['07-portrait'] = (() => {
  // Distances non respectées : le schéma garde le croisement en O.
  const y = 210, xa = 130, ox = 520, xc = 660, h = 260, k = (xc - ox) / (ox - xa), haut = y - h / 2, bas = y + h / 2;
  return axe(y) + personne(xa, bas, h) + lentille(ox, y, 140) + ligne(xa, haut, xc, y + (h / 2) * k, LUM, 6) + ligne(xa, bas, xc, y - (h / 2) * k, LUM, 6) + cadre(xc, y - 90, 20, 180, '#5b6b80', encre, 3, 3) + objet(xc - 6, y - (h / 2) * k, y + (h / 2) * k, IMG, 9) + point(ox, y) + texte(xc + 30, 100, 'capteur', { taille: 40 }) + texte(ox - 10, 50, 'f′ = 50 mm', { c: LENT, taille: 40 }) +
    double(xa, 390, ox - 6, 390) + double(ox + 6, 390, xc, 390) + texte((xa + ox) / 2, 445, '2 m', { taille: 46 }) + texte((xc + ox) / 2, 445, '51,3 mm', { c: IMG, taille: 44 }) + texte(400, 550, 'capteur à 51,3 mm de la lentille', { c: IMG, taille: 46 });
})();
f['08-grandissement'] = (() => {
  const y = 180, sx = 15.4, sy = 22, a = 48, ox = a + 30 * sx, b = ox + 15 * sx;
  return poly([[a, y], [a, y - 6 * sy], [ox, y]], ciel) + poly([[b, y], [b, y + 3 * sy], [ox, y]], peche) + axe(y) + lentille(ox, y, 130) + ligne(a, y - 6 * sy, b, y + 3 * sy, LUM, 6) + objet(a, y, y - 6 * sy, OBJ) + objet(b, y, y + 3 * sy, IMG) + point(ox, y) +
    texte(130, 440, 'γ =', { taille: 56 }) + frac(270, 420, alg('A′B′'), alg('AB'), 150, IMG, OBJ, 54) + texte(400, 440, '=', { taille: 56 }) + frac(530, 420, alg('OA′'), alg('OA'), 150, IMG, OBJ, 54) + texte(a, y + 42, 'A', { c: OBJ }) + texte(a + 42, y - 6 * sy + 6, 'B', { c: OBJ }) + texte(b, y - 16, 'A′', { c: IMG }) + texte(b, y + 3 * sy + 44, 'B′', { c: IMG });
})();
f['09-signe'] = ligne(400, 60, 400, 440, pale, 5) + ligne(60, 240, 340, 240, gris, 4) + objet(130, 240, 120, OBJ, 14) + objet(270, 240, 360, IMG, 14) + ligne(460, 240, 740, 240, gris, 4) + objet(530, 240, 160, OBJ, 14) + objet(670, 240, 80, IMG, 14) +
  texte(200, 430, 'γ &lt; 0', { taille: 54 }) + texte(600, 430, 'γ &gt; 0', { taille: 54 }) + texte(200, 510, 'image renversée', { c: IMG, taille: 44 }) + texte(600, 510, 'image droite', { c: IMG, taille: 44 });
const gP = conj(-2000, 50) / -2000, vis = 240 * gP;
f['10-taille-capteur'] = cadre(60, 60, 220, 270, fond, OBJ, 12, 5) + `<circle cx="170" cy="195" r="92" fill="${OBJ}"/>` + brut(170, 210, '24 cm', { c: '#fff', taille: 42 }) + fleche(310, 195, 480, 195, encre, 9) + texte(395, 150, '× γ', { taille: 50 }) + cadre(500, 85, 250, 220, '#5b6b80', encre, 6, 5) + disque(625, 195, 26, '#ffd2bd', IMG, 5) + texte(170, 385, 'visage', { c: OBJ, taille: 44 }) + texte(625, 385, 'capteur', { taille: 44 }) +
  texte(400, 480, `γ = 51,3 ÷ (−2 000) = ${gP.toFixed(3).replace('.', ',').replace('-', '−')}`, { taille: 42 }) + texte(400, 560, `image de ${Math.abs(vis).toFixed(1).replace('.', ',')} mm`, { c: IMG, taille: 52 });
f['11-objet-eloigne'] = (() => {
  const y = 230, ox = 300, fp = 330;
  return axe(y) + ligne(ox + fp, 60, ox + fp, 400, IMG, 5, '14 10') + [-110, -55, 55, 110].map((h) => rayon(30, y + h, ox, y + h) + ligne(ox, y + h, ox + fp * 1.2, y + h - h * 1.2, LUM, 6)).join('') + lentille(ox, y, 165) + point(ox + fp, y, IMG) + texte(ox + fp + 45, y - 55, 'F′', { c: LENT, taille: 48 }) + texte(ox + fp, 445, 'plan focal', { c: IMG, taille: 42 }) + texte(170, 445, 'objet très loin', { c: OBJ, taille: 42 }) + texte(400, 550, `${alg('OA′')} ≈ f′`, { taille: 58 });
})();
f['12-estimer-focale'] = (() => {
  const y = 220, ox = 510, xe = 650, H = 90, k = (xe - ox) / (ox - 110);
  return axe(y) + cadre(50, y - 170, 120, 260, ciel, encre, 3, 6) + [0, 1, 2].map((i) => [0, 1].map((j) => cadre(70 + j * 46, y - 150 + i * 78, 34, 46, '#fff', encre, 2, 4)).join('')).join('') + lentille(ox, y, 140) + ligne(110, y - 170, xe, y + 170 * k, LUM, 5) + ligne(110, y + 90, xe, y - 90 * k, LUM, 5) + cadre(xe, y - 130, 18, 260, pale, encre, 3, 3) + objet(xe - 5, y - 90 * k, y + 170 * k, IMG, 9) +
    texte(150, 385, 'objet lointain', { c: OBJ, taille: 42 }) + texte(ox - 5, 60, 'lentille', { c: LENT, taille: 42 }) + texte(xe + 40, 60, 'écran', { taille: 42 }) + double(ox + 4, 400, xe, 400, encre) + texte((ox + xe) / 2, 460, '≈ f′', { c: LENT, taille: 54 }) + texte(400, 555, 'une image nette, puis une règle', { taille: 46 });
})();

f['13-image-reelle'] = (() => {
  const y = 220, sx = 15.4, sy = 24, a = 48, ox = a + 30 * sx, b = ox + 15 * sx, B = [a, y - 6 * sy], Q = [b, y + 3 * sy];
  return axe(y) + lentille(ox, y, 170) + cadre(b, y - 110, 18, 240, pale, encre, 3, 3) + [6, 0, -3].map((h) => rayon(...B, ox, y - h * sy, { ep: 5, ou: 0.4 }) + rayon(ox, y - h * sy, ...Q, { ep: 5, ou: 0.4 })).join('') + objet(a, y, B[1], OBJ) + objet(b, y, Q[1], IMG) + texte(b - 25, 90, 'écran', { taille: 42 }) + texte(190, 480, `${alg('OA′')} &gt; 0`, { c: IMG, taille: 58 }) + texte(545, 480, 'image réelle', { c: IMG, taille: 52 }) + texte(400, 560, 'les rayons s’y croisent', { c: LUM, taille: 46 });
})();
// Loupe : f′ = 10 cm, objet à 5 cm. L'image est à −10 cm et γ = +2.
const loupe = ({ y = 330, sx = 30, sy = 48, ox = 420, noms = true } = {}) => {
  const ap = conj(-5, 10), g = ap / -5, a = ox - 5 * sx, b = ox + ap * sx, B = [a, y - 2 * sy], Q = [b, y - 2 * g * sy], X = 690;
  const sortie = [2, 0].map((h) => { const l = [ox, y - h * sy], p = (l[1] - Q[1]) / (l[0] - Q[0]), fin = [X, l[1] + p * (X - ox)]; return (h ? rayon(...B, ...l, { ep: 6, ou: 0.55 }) : ligne(...B, ...l, LUM, 6)) + rayon(...l, ...fin, { ep: 6, ou: 0.55 }) + ligne(...Q, ...(h ? l : B), LUM, 4, '12 10'); }).join('');
  return { y, a, b, ox, s: axe(y) + lentille(ox, y, 185) + sortie + objet(a, y, B[1], OBJ) + objet(b, y, Q[1], IMG) + point(ox, y) + point(ox + 10 * sx, y) + (noms ? texte(ox + 10 * sx + 28, y - 18, 'F′', { c: LENT, taille: 40 }) + texte(a, y + 45, 'objet', { c: OBJ, taille: 42 }) + texte(b, y + 45, 'image', { c: IMG, taille: 42 }) : '') };
};
f['14-image-virtuelle'] = loupe().s + texte(200, 560, `${alg('OA′')} &lt; 0`, { c: IMG, taille: 54 }) + texte(560, 560, 'pas d’écran possible', { c: IMG, taille: 44 });
f['15-loupe'] = (() => {
  const y = 250, ox = 500, F = 170;
  return axe(y) + cadre(F, y - 26, ox - F, 52, ciel, OBJ, 0.1, 4) + lentille(ox, y, 180) + point(F, y) + point(ox, y) + objet(330, y, y - 90, OBJ) + oeil(660, y, -1, 1.1) + texte(F, y - 45, 'F', { c: LENT, taille: 48 }) + texte(ox - 30, y + 72, 'O', { c: LENT, taille: 44 }) + texte(330, y + 80, 'objet ici', { c: OBJ, taille: 42 }) + texte(690, y + 105, 'œil', { taille: 42 }) + texte(400, 515, 'objet entre F et O :', { c: OBJ, taille: 48 }) + texte(400, 575, 'la lentille sert de loupe', { c: LENT, taille: 48 });
})();
f['16-image-droite'] = cadre(70, 110, 260, 250, fond, OBJ, 14, 5) + brut(200, 265, 'R', { c: OBJ, taille: 80 }) + fleche(350, 235, 440, 235, encre, 9) + disque(610, 235, 165, menthe, encre, 14) + brut(610, 293, 'R', { c: IMG, taille: 160 }) + texte(200, 420, '2 mm', { c: OBJ, taille: 46 }) + texte(610, 460, '4 mm', { c: IMG, taille: 46 }) + texte(400, 555, 'même sens : image droite', { c: IMG, taille: 50 });
f['17-calcul-loupe'] = texte(400, 85, `f′ = 10 cm et ${alg('OA')} = −5 cm`, { taille: 46 }) + frac(130, 215, '1', alg('OA′'), 110, encre, IMG) + rang(232, [[235, '='], [395, '+'], [660, '= −0,1']], 48) + frac(310, 215, '1', '10', 90, encre, LENT) + frac(475, 215, '1', '−5', 90, encre, OBJ) + texte(400, 400, `${alg('OA′')} = −10 cm`, { c: IMG, taille: 58 }) + texte(400, 510, 'γ = (−10) ÷ (−5) = +2', { taille: 54 });
f['18-objet-au-foyer'] = (() => {
  const y = 195, ox = 330, F = 100, h = 100;
  // B est dans le plan focal : les rayons sortent parallèles à (BO).
  const p = h / (ox - F);
  return axe(y) + lentille(ox, y, 175) + [100, 0, -100].map((d) => ligne(F, y - h, ox, y - d, LUM, 6) + rayon(ox, y - d, 590, y - d + p * (590 - ox), { ou: 0.5 })).join('') + objet(F, y, y - h, OBJ) + point(ox, y) + texte(F - 5, y + 50, 'F', { c: LENT, taille: 48 }) + texte(190, 490, 'objet en F', { c: OBJ, taille: 46 }) + texte(570, 490, 'rayons parallèles', { c: LUM, taille: 46 }) + texte(400, 560, 'image à l’infini', { c: IMG, taille: 52 });
})();
f['19-trois-zones'] = (() => {
  const y = 330, ox = 730, F = 510, D = 290;
  return [[25, D, ciel], [D, F, jaune], [F, ox, peche]].map(([a, b, c]) => cadre(a, 70, b - a, 260, c, 'none', 0)).join('') + axe(y, 20, 785) + lentille(ox, y, 230) + point(D, y) + point(F, y) + point(ox, y) + texte(D, y + 55, '2f′', { c: LENT, taille: 46 }) + texte(F, y + 55, 'f′', { c: LENT, taille: 46 }) +
    [[158, 'réelle', 'plus petite'], [400, 'réelle', 'plus grande'], [616, 'virtuelle', 'plus grande']].map(([x, a, b], i) => brut(x, 180, a, { c: IMG, taille: i === 2 ? 38 : 42 }) + brut(x, 240, b, { taille: 35 })).join('') + texte(400, 520, 'où est l’objet ?', { c: OBJ, taille: 50 });
})();
/** Mise au point : un point de l'axe à d px de la lentille, distance focale fp px ; le capteur est en xc. */
const net = (y, xc, d, fp, { dedans = 78, H = 62, e = 16 } = {}) => {
  const q = d === Infinity ? fp : conj(-d, fp), ox = xc - q, a = ox - d;
  const g = d === Infinity ? [H, -H].map((h) => ligne(20, y - h, ox, y - h, LUM, 5)).join('') : [H, -H].map((h) => ligne(a, y, ox, y - h, LUM, 5)).join('') + disque(a, y, 11, OBJ);
  return { ox, q, s: axe(y, 20, xc) + g + [H, -H].map((h) => ligne(ox, y - h, xc, y, LUM, 5)).join('') + verre(ox, y, dedans, e) + cadre(xc, y - 75, 18, 150, '#5b6b80', encre, 3, 3) };
};
f['20-mise-au-point'] = (() => {
  const xc = 640, y1 = 130, y2 = 385, d = 420, fp = 110, q = conj(-d, fp), ox = xc - q;
  // En bas, même sujet, même lentille trop proche du capteur : tache calculée.
  const o2 = xc - 85, a2 = ox - d, q2 = conj(a2 - o2, fp), t = 62 * (1 - 85 / q2);
  return net(y1, xc, d, fp).s + disque(xc, y1, 9, IMG) + axe(y2, 20, xc) + [62, -62].map((h) => ligne(a2, y2, o2, y2 - h, LUM, 5) + ligne(o2, y2 - h, xc, y2 - h * (1 - 85 / q2), LUM, 5)).join('') + disque(a2, y2, 11, OBJ) + verre(o2, y2, 78, 16) + cadre(xc, y2 - 75, 18, 150, '#5b6b80', encre, 3, 3) + ligne(xc, y2 - t, xc, y2 + t, IMG, 16) +
    texte(725, y1 + 15, 'net', { c: LENT, taille: 44 }) + texte(725, y2 + 15, 'flou', { c: IMG, taille: 44 }) + texte(xc - 5, 255, 'capteur', { taille: 40 }) + texte(400, 545, 'amener l’image sur le capteur', { c: IMG, taille: 46 });
})();
f['21-deplacer-lentille'] = (() => {
  const xc = 700, A = net(130, xc, 520, 105), B = net(370, xc, 260, 105);
  return A.s + B.s + texte(150, 75, 'sujet à 2 m', { c: OBJ, taille: 40 }) + texte(235, 325, 'sujet à 1 m', { c: OBJ, taille: 40 }) + double(A.ox, 228, xc, 228, encre) + texte((A.ox + xc) / 2, 275, '51,3 mm', { taille: 40 }) + double(B.ox, 468, xc, 468, encre) + texte((B.ox + xc) / 2, 515, '52,6 mm', { taille: 40 }) + texte(400, 580, 'on avance la lentille', { c: LENT, taille: 46 });
})();
f['22-focale-variable'] = (() => {
  // Capteur fixe : la focale du bas est celle qui donne la même distance image.
  const xc = 690, q = 170, d = 420, f2 = 1 / (1 / q + 1 / d), A = net(130, xc, Infinity, q, { e: 13 }), B = net(370, xc, d, f2, { e: 27 });
  return A.s + B.s + texte(170, 50, 'sujet très loin', { c: OBJ, taille: 40 }) + texte(200, 325, 'sujet à 1 m', { c: OBJ, taille: 40 }) + texte(A.ox - 10, 255, 'f′ = 50 mm', { c: LENT, taille: 42 }) + texte(B.ox - 10, 495, 'f′ = 47,6 mm', { c: LENT, taille: 42 }) + texte(400, 575, 'la lentille se bombe, sans bouger', { c: LENT, taille: 44 });
})();
f['23-tester'] = (() => {
  // Axes en m⁻¹ : x = 1/OA, y = 1/OA′ ; points calculés pour f′ = 10 cm.
  const X = (v) => 640 + v * 62, Y = (v) => 440 - v * 34, pts = [-0.6, -0.3, -0.2, -0.15].map((OA) => [1 / OA, 1 / conj(OA, 0.1)]);
  return fleche(X(-9), Y(0), X(1.6), Y(0), encre, 5) + fleche(X(0), Y(-1), X(0), Y(11.6), encre, 5) + ligne(X(-8), Y(2), X(0.2), Y(10.2), LENT, 5) + pts.map(([a, b]) => disque(X(a), Y(b), 12, IMG)).join('') + disque(X(0), Y(10), 13, '#fff', LENT, 6) + texte(705, 115, '10', { c: LENT, taille: 44 }) + texte(505, 48, `1/${alg('OA′')} (m⁻¹)`, { taille: 38 }) + texte(685, 518, `1/${alg('OA')} (m⁻¹)`, { taille: 38 }) + texte(250, 170, 'une droite', { c: LENT, taille: 50 }) + texte(400, 575, '1/f′ = 10 m⁻¹, donc f′ = 10 cm', { c: LENT, taille: 44 });
})();
ecrire('1re/physique-chimie/image-nette', f);
