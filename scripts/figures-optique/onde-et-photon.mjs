// Figures de la leçon « Onde et photon » (1re, spécialité). Ondes, échelles et niveaux d'énergie calculés.
import { texte as texteBrut, ligne, cadre, disque, poly, fleche, courbe, ampoule, ecrire, nb, rad, encre, gris, pale, fond, LUM, SOLEIL, OBJ, IMG, ANGLE, ciel, peche, nuit } from './outils.mjs';
// La lettre grecque nu est dessinée avec empattements, pour ne pas la confondre avec un v.
const texte = (x, y, t, o) => texteBrut(x, y, t.replaceAll('ν', '<tspan font-family="Georgia, serif" font-size="115%">ν</tspan>'), o);
const f = {};
const blanc = '#fff', noir = '#0c1220', PHOT = '#1f8a3b', JAUNE = '#ffc21a';
// Constantes de la leçon : h en J·s, c en m/s, 1 eV en J.
const h = 6.63e-34, c = 3e8, eV = 1.6e-19;
const energie = (nm) => (h * c) / (nm * 1e-9) / eV;
const arrondi = (v, d) => nb(v.toFixed(d));

/** Couleur affichée pour une longueur d'onde en nm (approximation courante par morceaux). */
function teinte(nm) {
  let [R, V, B] = nm < 440 ? [(440 - nm) / 60, 0, 1] : nm < 490 ? [0, (nm - 440) / 50, 1] : nm < 510 ? [0, 1, (510 - nm) / 20] : nm < 580 ? [(nm - 510) / 70, 1, 0] : nm < 645 ? [1, (645 - nm) / 65, 0] : [1, 0, 0];
  const k = nm < 420 ? 0.4 + (0.6 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (800 - nm)) / 100 : 1;
  return `rgb(${[R, V, B].map((v) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)) * k, 0.8))).join(',')})`;
}
const X = (nm, x0, l) => x0 + ((nm - 400) / 400) * l; // 400 à 800 nm sur la largeur l
const continu = (x0, y, l, ht, n = 100) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + (i * l) / n}" y="${y}" width="${l / n + 0.6}" height="${ht}" fill="${teinte(400 + ((i + 0.5) * 400) / n)}"/>`).join('');
const raies = (x0, y, l, ht, liste, ep = 7) => cadre(x0, y, l, ht, noir, 'none', 0) + liste.map((nm) => `<rect x="${X(nm, x0, l) - ep / 2}" y="${y}" width="${ep}" height="${ht}" fill="${nm === 589 ? JAUNE : teinte(nm)}"/>`).join('');
/** Sinusoïde calculée de x0 à x1 ; une crête en `crete`, période `per` en pixels. */
const onde = (x0, x1, y, A, per, crete = x0, coul = LUM, ep = 6) => courbe(Array.from({ length: Math.ceil(x1 - x0) + 1 }, (_, i) => { const x = Math.min(x1, x0 + i); return [x, y - A * Math.cos((2 * Math.PI * (x - crete)) / per)]; }), coul, ep);
/** Photon : petit paquet d'onde (enveloppe en gaussienne) suivi d'une flèche. `a` : direction en degrés, vers le haut. */
const paquet = (x, y, coul = PHOT, { L = 110, A = 26, per = 24, a = 0, ep = 5 } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${-a})">${courbe(Array.from({ length: L + 1 }, (_, i) => { const u = i - L / 2; return [u, -A * Math.exp(-((u / (L / 4)) ** 2)) * Math.cos((2 * Math.PI * u) / per)]; }), coul, ep)}${fleche(L / 2 - 4, 0, L / 2 + 34, 0, coul, ep)}</g>`;
const double = (x1, x2, y, coul = ANGLE) => { const m = (x1 + x2) / 2; return fleche(m, y, x1, y, coul, 5) + fleche(m, y, x2, y, coul, 5); };
const doubleV = (x, y1, y2, coul = ANGLE) => { const m = (y1 + y2) / 2; return fleche(x, m, x, y1, coul, 5) + fleche(x, m, x, y2, coul, 5); };
const pointille = (x1, y1, x2, y2) => ligne(x1, y1, x2, y2, gris, 3, '8 10');
const sodium = (x, y) => cadre(x - 34, y - 60, 68, 120, JAUNE, encre, 30) + cadre(x - 18, y + 60, 36, 26, gris, 'none', 4);
const terre = (x, y, ra) => disque(x, y, ra, '#3f86d6') + `<path d="M${x - ra * 0.5} ${y - ra * 0.5}q${ra * 0.5} ${-ra * 0.3} ${ra * 0.7} ${ra * 0.2}q${-ra * 0.1} ${ra * 0.5} ${-ra * 0.5} ${ra * 0.5}Z" fill="#5fa463"/>`;

f['01-lumiere-monochromatique'] = ampoule(100, 130, 56, '#fff6d8') + texte(500, 265, 'lampe blanche', { taille: 42 }) + continu(230, 60, 540, 150) +
  sodium(100, 400) + raies(230, 330, 540, 150, [589], 12) + texte(400, 550, 'lampe au sodium : 589 nm', { c: LUM, taille: 46 });

f['02-onde-electromagnetique'] = cadre(0, 0, 800, 460, nuit, 'none', 0) + [[260, 60], [420, 90], [560, 50], [330, 400], [500, 420], [730, 90]].map(([x, y]) => disque(x, y, 4, '#dfe8f5')).join('') +
  disque(40, 240, 130, SOLEIL) + onde(185, 575, 240, 46, 65, 185, '#ff9d2e', 7) + fleche(575, 240, 620, 240, '#ff9d2e', 7) + terre(700, 240, 66) + texte(390, 160, 'vide', { c: blanc, taille: 44 }) +
  texte(76, 252, 'Soleil', { taille: 38 }) + texte(700, 360, 'Terre', { c: blanc, taille: 40 }) + texte(400, 540, 'la lumière traverse le vide', { c: LUM, taille: 46 });

const axes = (y, nom) => fleche(50, y, 760, y, encre, 5) + texte(750, y + 60, nom, { taille: 38, ancre: 'end' });
f['03-longueur-d-onde'] = pointille(230, 230, 230, 135) + pointille(470, 230, 470, 135) + axes(340, 'distance') + onde(60, 588, 340, 120, 240, 230) + double(232, 468, 135) +
  texte(350, 95, 'λ = 589 nm', { c: ANGLE, taille: 54 }) + disque(230, 220, 11, encre) + disque(470, 220, 11, encre) + texte(350, 545, 'entre deux crêtes voisines', { taille: 44 });
f['04-frequence'] = pointille(230, 230, 230, 135) + pointille(470, 230, 470, 135) + axes(340, 'temps') + onde(60, 588, 340, 120, 240, 230, OBJ) + double(232, 468, 135) +
  texte(350, 95, 'une période T', { c: ANGLE, taille: 50 }) + disque(230, 220, 11, encre) + disque(470, 220, 11, encre) + texte(350, 545, 'ν = 1 ÷ T', { taille: 58 });

f['05-celerite'] = [['radio', 100, 160, OBJ], ['visible', 250, 44, LUM], ['rayons X', 400, 14, ANGLE]].map(([nom, y, per, coul]) => texte(40, y + 13, nom, { c: coul, taille: 40, ancre: 'start' }) + onde(240, 700, y, 38, per, 240, coul, per < 20 ? 3 : 6) + fleche(700, y, 760, y, coul, 8)).join('') +
  ligne(240, 40, 240, 460, gris, 4, '10 10') + texte(400, 545, 'en 1 s : 300 000 km', { taille: 52 });

// Deux instantanés de la même onde : la crête repérée a avancé d'une longueur d'onde (180 px).
f['06-relation-lambda-nu'] = (() => {
  const P = 180, x = 270;
  return texte(40, 62, 'au départ', { taille: 38, ancre: 'start' }) + onde(60, 740, 145, 42, P, x) + disque(x, 103, 13, encre) +
    pointille(x, 118, x, 410) + texte(300, 248, 'après une période T', { taille: 38, ancre: 'start' }) + onde(60, 740, 335, 42, P, x + P) + disque(x + P, 293, 13, encre) + pointille(x + P, 308, x + P, 410) +
    double(x + 2, x + P - 2, 415) + texte(x + P / 2, 470, 'λ', { c: ANGLE, taille: 50 }) + texte(400, 560, 'λ = c × T = c ÷ ν', { taille: 56 });
})();

// Échelle logarithmique : 48 px par puissance de 10, de 10⁻¹³ m (x = 40) à 10² m.
f['07-spectre-electromagnetique'] = (() => {
  const x = (m) => 40 + 48 * (Math.log10(m) + 13);
  const b = [[1e-13, 1e-11, '#b9a3d6'], [1e-11, 1e-8, '#9fb4e6'], [1e-8, 4e-7, '#c9a0f0'], [8e-7, 1e-3, '#f0a08c'], [1e-3, 0.3, '#f5cf8a'], [0.3, 100, '#a9d8c4']];
  const y = 230, ht = 120, bloc = b.map(([a, z, coul]) => `<rect x="${x(a)}" y="${y}" width="${x(z) - x(a)}" height="${ht}" fill="${coul}"/>`).join('');
  const lv = x(8e-7) - x(4e-7), vis = Array.from({ length: 12 }, (_, i) => `<rect x="${x(4e-7) + (i * lv) / 12}" y="${y - 12}" width="${lv / 12 + 0.5}" height="${ht + 24}" fill="${teinte(400 * 2 ** ((i + 0.5) / 12))}"/>`).join('');
  const m = (a, z) => Math.sqrt(a * z), haut = (xx, xt, t) => ligne(xx, y - 4, xt, 160, gris, 4) + texte(xt, 145, t, { taille: 34 }), bas = (xx, xt, t, yy = 440) => ligne(xx, y + ht + 4, xt, yy - 36, gris, 4) + texte(xt, yy, t, { taille: 36 });
  return bloc + Array.from({ length: 16 }, (_, i) => ligne(40 + 48 * i, y + ht, 40 + 48 * i, y + ht - 14, encre, 3)).join('') + cadre(40, y, 720, ht, 'none', encre, 0) + vis +
    haut(x(m(1e-13, 1e-11)), 95, 'gamma') + haut(x(m(1e-8, 4e-7)), 335, 'ultraviolet') + haut(x(m(1e-3, 0.3)), 555, 'micro-ondes') +
    bas(x(m(1e-11, 1e-8)), 190, 'rayons X') + bas(x(m(8e-7, 1e-3)), 475, 'infrarouge') + bas(x(m(0.3, 100)), 710, 'radio') + ligne(x(5.66e-7), y + ht + 14, x(5.66e-7), 468, encre, 5) + texte(x(5.66e-7), 505, 'visible', { taille: 40 }) +
    texte(x(1e-9), 68, '10⁻⁹ m', { c: ANGLE, taille: 34 }) + texte(x(1), 68, '1 m', { c: ANGLE, taille: 34 }) + ligne(x(1e-9), 80, x(1e-9), y + 26, ANGLE, 4, '4 9') + ligne(x(1), 80, x(1), 108, ANGLE, 4, '4 9') + ligne(x(1), 160, x(1), y + 26, ANGLE, 4, '4 9') + fleche(60, 555, 260, 555, ANGLE, 6) + texte(480, 568, 'longueur d’onde λ', { c: ANGLE, taille: 40 });
})();

const mesure = (x1, x2, yc, t, y = 110) => pointille(x1, yc - 8, x1, y) + pointille(x2, yc - 8, x2, y) + double(x1 + 2, x2 - 2, y) + texte((x1 + x2) / 2, y - 30, t, { c: ANGLE, taille: 50 });
f['08-ondes-radio'] = ligne(110, 450, 110, 190, encre, 10) + ligne(110, 330, 60, 450, encre, 7) + ligne(110, 330, 160, 450, encre, 7) + ligne(84, 392, 136, 392, encre, 5) + disque(110, 185, 14, IMG) +
  onde(170, 750, 280, 90, 250, 290, OBJ, 7) + mesure(290, 540, 190, 'λ = 3,00 m') + texte(400, 545, 'radio FM, 100 MHz', { taille: 50 });
f['09-micro-ondes'] = cadre(35, 270, 120, 66, encre, 'none', 12) + ligne(60, 270, 45, 180, encre, 8) + ligne(130, 270, 145, 180, encre, 8) + disque(65, 303, 6, '#7fe0a0') + disque(90, 303, 6, '#7fe0a0') +
  onde(175, 640, 280, 80, 120, 290, OBJ, 7) + mesure(290, 410, 200, 'λ = 12,5 cm') + cadre(665, 190, 95, 185, encre, 'none', 16) + cadre(674, 206, 77, 150, ciel, 'none', 6) + texte(400, 535, 'wifi, 2,4 GHz', { taille: 50 });
f['10-infrarouge'] = `<g transform="rotate(-8 130 300)">${cadre(30, 268, 190, 62, encre, 'none', 16)}${[70, 105, 140].map((x) => disque(x, 299, 10, pale)).join('')}${disque(220, 299, 11, IMG)}</g>` +
  onde(245, 520, 280, 40, 46, 245, '#c0392b', 5).replace('/>', ' stroke-dasharray="14 11"/>') + fleche(515, 280, 555, 280, '#c0392b', 6) + cadre(580, 180, 190, 150, encre, 'none', 10) + cadre(592, 192, 166, 120, '#3c5478', 'none', 4) + ligne(630, 350, 720, 350, encre, 10) + ligne(675, 330, 675, 350, encre, 10) +
  texte(390, 180, 'invisible', { c: '#c0392b', taille: 40 }) + texte(400, 460, 'infrarouge', { taille: 52 }) + texte(400, 540, 'λ ≈ 1 µm', { c: ANGLE, taille: 52 });
f['11-lumiere-visible'] = (() => {
  const x0 = 70, l = 660;
  return continu(x0, 190, l, 170, 130) + [400, 500, 600, 700, 800].map((nm) => ligne(X(nm, x0, l), 362, X(nm, x0, l), 384, encre, 5) + texte(X(nm, x0, l), 430, String(nm), { taille: 42 })).join('') + texte(400, 520, 'nm', { c: ANGLE, taille: 46 }) +
    fleche(X(589, x0, l), 110, X(589, x0, l), 186, encre, 7) + texte(X(589, x0, l), 85, 'sodium, 589 nm', { taille: 46 });
})();
f['12-ultraviolet'] = (() => {
  const uv = (x, y2) => ligne(x, 170, x, y2 - 20, ANGLE, 7, '16 12') + fleche(x, y2 - 30, x, y2, ANGLE, 7);
  return disque(400, 0, 110, SOLEIL) + texte(400, 55, 'Soleil', { taille: 38 }) + texte(400, 220, 'ultraviolet', { c: ANGLE, taille: 44 }) + cadre(40, 400, 720, 90, '#e8b48f', encre, 14) + cadre(450, 362, 310, 38, '#fff7de', encre, 10) +
    [90, 180, 270].map((x) => uv(x, 398)).join('') + [530, 620].map((x) => uv(x, 360)).join('') + uv(710, 398).replaceAll('stroke-width="7"', 'stroke-width="3"') + disque(180, 445, 40, '#d9603f').replace('<circle', '<circle opacity=".55"') + texte(330, 462, 'peau', { taille: 42 }) + texte(500, 334, 'crème', { taille: 36, ancre: 'end' }) +
    texte(400, 565, 'domaine : 10 à 400 nm', { taille: 48 });
})();
f['13-rayons-x'] = [90, 150, 210, 270, 330, 390].map((y) => { const os = y > 190 && y < 300; return fleche(40, y, os ? 395 : 612, y, ANGLE, 6) + (os ? ligne(470, y, 612, y, ANGLE, 2, '6 10') : ''); }).join('') +
  cadre(300, 60, 210, 360, '#f6c9ad', encre, 40).replace('<rect', '<rect opacity=".75"') + cadre(385, 185, 90, 110, blanc, encre, 14) + texte(430, 252, 'os', { taille: 40 }) + texte(405, 372, 'chair', { taille: 38 }) +
  cadre(625, 60, 46, 360, '#2b3648', encre, 4) + cadre(625, 185, 46, 110, '#eef2f7', 'none', 0) + texte(660, 480, 'capteur', { taille: 40 }) + texte(170, 480, 'rayons X', { c: ANGLE, taille: 46 }) + texte(400, 560, 'λ ≈ 10⁻¹⁰ m', { c: ANGLE, taille: 50 });

f['14-photon'] = ampoule(105, 250, 62) + [[270, 160], [420, 250], [290, 340], [590, 150], [570, 345], [690, 250]].map(([x, y]) => paquet(x, y, LUM)).join('') + texte(450, 70, 'photons', { c: LUM, taille: 52 }) + texte(400, 520, 'des paquets d’énergie', { taille: 52 });
f['15-energie-du-photon'] = texte(170, 215, 'E', { c: IMG, taille: 130 }) + texte(290, 215, '=', { taille: 110 }) + texte(420, 215, 'h', { c: OBJ, taille: 130 }) + texte(530, 215, '×', { taille: 90 }) + texte(650, 215, 'ν', { c: ANGLE, taille: 130 }) +
  ligne(170, 240, 170, 300, IMG, 5) + ligne(420, 240, 420, 430, OBJ, 5) + ligne(650, 240, 650, 300, ANGLE, 5) + texte(170, 350, 'énergie (J)', { c: IMG, taille: 44 }) + texte(615, 350, 'fréquence (Hz)', { c: ANGLE, taille: 42 }) + texte(420, 485, 'constante de Planck (J·s)', { c: OBJ, taille: 44 });
f['16-energie-et-longueur-d-onde'] = cadre(60, 40, 680, 190, fond, 'none', 20) + `<g transform="translate(240 135) scale(1.6)">${paquet(0, 0, PHOT, { L: 160 })}</g>` + texte(590, 150, 'λ = 500 nm', { c: PHOT, taille: 46 }) +
  texte(400, 350, 'E = h × c ÷ λ', { taille: 66 }) + fleche(400, 380, 400, 445, encre, 7) + texte(400, 525, `E ≈ ${arrondi(energie(500) * eV * 1e19, 2)} × 10⁻¹⁹ J`, { c: IMG, taille: 60 });
f['17-electronvolt'] = cadre(150, 60, 26, 280, OBJ, 'none', 4) + cadre(624, 60, 26, 280, IMG, 'none', 4) + texte(163, 390, '−', { c: OBJ, taille: 60 }) + texte(637, 390, '+', { c: IMG, taille: 60 }) + disque(250, 200, 30, OBJ) + texte(250, 213, '−', { c: blanc, taille: 40 }) + fleche(300, 200, 610, 200, encre, 8) +
  texte(290, 140, 'électron', { c: OBJ, taille: 42 }) + texte(400, 370, 'tension de 1 V', { taille: 42 }) + texte(490, 268, 'gagne 1 eV', { c: IMG, taille: 42 }) + texte(400, 525, '1 eV = 1,60 × 10⁻¹⁹ J', { taille: 58 });
f['18-couleur-et-energie'] = [[700, 'rouge', '#d3271c', 150], [589, 'jaune', JAUNE, 400], [450, 'bleu', '#2a5bd7', 650]].map(([nm, nom, coul, x]) => { const E = energie(nm), ht = 125 * E; return cadre(x - 70, 460 - ht, 140, ht, coul, 'none', 6) + texte(x, 440 - ht, `${arrondi(E, 2)} eV`, { taille: 46 }) + texte(x, 512, nom, { taille: 42 }) + texte(x, 560, `${nm} nm`, { c: gris, taille: 38 }); }).join('') + ligne(50, 462, 750, 462, encre, 6);

f['19-niveaux-d-energie'] = poly([[50, 380], [350, 380], [350, 120]], pale, encre) + disque(200 - 21, 250 - 24, 32, IMG) + texte(200, 440, 'rampe', { taille: 44 }) + texte(200, 495, 'toutes les hauteurs', { taille: 36 }) +
  poly([[450, 380], [450, 330], [550, 330], [550, 240], [650, 240], [650, 120], [750, 120], [750, 380]], '#d8e5fb', OBJ) + disque(600, 206, 32, IMG) + texte(600, 440, 'escalier', { taille: 44 }) + texte(597, 495, 'seulement les marches', { taille: 32 }) + texte(400, 568, 'l’atome est comme l’escalier', { c: OBJ, taille: 46 });

const trait = (x1, x2, y, coul = OBJ, ep = 8) => ligne(x1, y, x2, y, coul, ep);
const atome = (x, y) => disque(x, y - 26, 22, IMG, encre, 4);
f['20-etat-fondamental'] = fleche(90, 540, 90, 50, encre, 6) + texte(130, 80, 'E', { taille: 48 }) + trait(180, 460, 480, OBJ, 10) + trait(180, 460, 250) + trait(180, 460, 165) + trait(180, 460, 125) + atome(320, 475) + texte(490, 470, 'état', { ancre: 'start', taille: 42 }) + texte(490, 520, 'fondamental', { ancre: 'start', taille: 42 }) +
  courbe([[485, 110], [505, 110], [505, 265], [485, 265]], ANGLE, 5) + texte(530, 175, 'états', { ancre: 'start', c: ANGLE, taille: 42 }) + texte(530, 225, 'excités', { ancre: 'start', c: ANGLE, taille: 42 });

// Niveaux de l'hydrogène à l'échelle : 34 px par électronvolt.
const yH = (E) => 70 - 34 * E;
f['21-diagramme-de-niveaux'] = (() => {
  const n = [[-13.6, 'n = 1', 545, 0], [-3.4, 'n = 2', 232, 0], [-1.51, 'n = 3', 165, 0], [-0.85, 'n = 4', 112, 0]];
  const val = ['−13,6', '−3,40', '−1,51', '−0,85'];
  return fleche(80, 560, 80, 25, encre, 6) + texte(105, 325, 'E (eV)', { ancre: 'start', taille: 38 }) + trait(230, 520, yH(0), gris, 5) + courbe([[525, yH(0)], [560, 32]], gris, 3) + texte(575, 45, '0', { ancre: 'start', c: gris, taille: 38 }) +
    n.map(([E, nom], i) => { const y = yH(E), yt = [y, y, 134, 84][i]; return trait(230, 520, y) + courbe([[525, y], [560, yt]], OBJ, 3) + texte(575, yt + 13, val[i], { ancre: 'start', c: OBJ, taille: 40 }) + texte(690, yt + 12, nom, { ancre: 'start', taille: 34 }); }).join('');
})();

const deux = (haut, bas, x1 = 330, x2 = 680) => trait(x1, x2, haut, OBJ, 10) + trait(x1, x2, bas, OBJ, 10);
f['22-absorption'] = deux(120, 390) + texte(695, 133, 'haut', { ancre: 'start', taille: 38 }) + texte(695, 403, 'bas', { ancre: 'start', taille: 38 }) + paquet(170, 360, PHOT, { L: 160, A: 34, per: 30 }) + disque(500, 364, 22, 'none', IMG, 4) + fleche(500, 335, 500, 155, ANGLE, 9) + atome(560, 115) +
  texte(400, 490, 'photon absorbé', { c: PHOT, taille: 48 }) + texte(400, 555, 'l’atome monte', { c: ANGLE, taille: 48 });
f['23-emission'] = deux(120, 390, 125, 460) + texte(108, 133, 'haut', { ancre: 'end', taille: 38 }) + texte(108, 403, 'bas', { ancre: 'end', taille: 38 }) + disque(280, 94, 22, 'none', IMG, 4) + fleche(280, 135, 280, 375, ANGLE, 9) + atome(360, 385) + paquet(590, 250, PHOT, { L: 160, A: 34, per: 30 }) +
  texte(400, 490, 'photon émis', { c: PHOT, taille: 48 }) + texte(400, 555, 'l’atome descend', { c: ANGLE, taille: 48 });
f['24-ecart-delta-e'] = (() => {
  // 90 px par eV : le photon de 2,49 eV vise au-dessus du niveau, là où il n'y a rien.
  const bas = 380, y = (E) => bas - 90 * E, V = teinte(500);
  return trait(330, 620, bas, OBJ, 10) + trait(330, 620, y(2.11), OBJ, 10) + doubleV(660, y(2.11) + 4, bas - 4) + texte(690, 275, 'ΔE', { c: ANGLE, taille: 48, ancre: 'start' }) + fleche(390, bas - 8, 390, y(2.11) + 8, LUM, 9) + ligne(500, bas - 8, 500, y(2.49), gris, 6, '12 12') + ligne(482, y(2.49) - 18, 518, y(2.49) + 18, IMG, 8) + ligne(518, y(2.49) - 18, 482, y(2.49) + 18, IMG, 8) +
    paquet(150, 215, LUM, { L: 150, A: 32, per: 30 }) + paquet(150, 345, PHOT, { L: 150, A: 32, per: 25 }) + texte(400, 75, 'ΔE = 2,11 eV', { c: ANGLE, taille: 48 }) + texte(400, 480, '2,11 eV : absorbé', { c: LUM, taille: 48 }) + texte(400, 550, '2,49 eV : il passe', { c: PHOT, taille: 48 });
})();
f['25-raie-rouge-de-l-hydrogene'] = (() => {
  const y = (E) => -60 - 120 * E; // 120 px par eV
  return texte(400, 65, 'hydrogène', { taille: 44 }) + trait(180, 460, y(-1.51), OBJ, 10) + trait(180, 460, y(-3.4), OBJ, 10) + texte(150, y(-1.51) + 13, 'n = 3', { ancre: 'end', taille: 42 }) + texte(150, y(-3.4) + 13, 'n = 2', { ancre: 'end', taille: 42 }) +
    texte(480, y(-1.51) + 13, '−1,51 eV', { ancre: 'start', c: OBJ, taille: 40 }) + texte(480, y(-3.4) + 13, '−3,40 eV', { ancre: 'start', c: OBJ, taille: 40 }) + fleche(320, y(-1.51) + 10, 320, y(-3.4) - 10, teinte(656), 10) + paquet(580, 235, teinte(656), { L: 170, A: 34, per: 32 }) +
    texte(400, 470, 'ΔE = 1,89 eV', { c: ANGLE, taille: 46 }) + texte(400, 550, '656 nm', { c: teinte(656), taille: 56 });
})();
const HYDRO = [410, 434, 486, 656];
f['26-spectre-de-raies'] = (() => {
  const x0 = 50, l = 700, pos = { 410: 85, 434: 200, 486: 330, 656: X(656, x0, l) };
  return texte(400, 90, 'hydrogène', { taille: 50 }) + raies(x0, 140, l, 220, HYDRO, 10) + HYDRO.map((nm) => courbe([[X(nm, x0, l), 366], [pos[nm], 420]], gris, 4) + texte(pos[nm], 465, String(nm), { taille: 44 })).join('') + texte(400, 550, 'longueur d’onde en nm', { c: ANGLE, taille: 40 });
})();
f['27-signature-d-un-element'] = (() => {
  const x0 = 290, l = 480, r = (y, nom, L) => texte(30, y + 68, nom, { ancre: 'start', taille: 42 }) + raies(x0, y, l, 110, L, 10);
  const xs = X(589, x0, l);
  return r(40, 'sodium', [589]) + r(185, 'hydrogène', HYDRO) + r(330, 'inconnue', [589]) + ligne(xs, 152, xs, 183, JAUNE, 5, '6 9') + ligne(xs, 297, xs, 328, JAUNE, 5, '6 9') + texte(400, 535, 'c’est du sodium', { c: LUM, taille: 54 });
})();
ecrire('1re/physique-chimie/onde-et-photon', f);
