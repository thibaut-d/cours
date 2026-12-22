// Figures exactes du parcours de trigonométrie : chaque angle et chaque longueur viennent du calcul.
//   node scripts/figures-trigonometrie.mjs
// écrit <leçon>/schemas/NN-mot.svg ; convertir ensuite avec node scripts/svg-en-webp.mjs <leçon>.
import fs from 'node:fs';
import path from 'node:path';

const encre = '#142d47', gris = '#66758a';
// Une couleur par rôle, la même dans tout le parcours.
const HYP = '#1952ad', ADJ = '#006b61', OPP = '#ad3a14', ANGLE = '#6b2f91';
const fondTriangle = '#f1f5fb', fondAngle = '#eadcf5', menthe = '#d7f6ec', peche = '#ffe8d9', ciel = '#e4efff';

const rad = (d) => (d * Math.PI) / 180;
const r = (n) => Math.round(n * 100) / 100;
/** « ⁻¹ » dessiné en gras et surélevé : le signe moins du caractère Unicode est trop fin sur un téléphone. */
const exposant = (t, taille) => {
  const [avant, ...suite] = t.split('⁻¹');
  const dy = r(taille * 0.36);
  return avant + suite.map((x) => `<tspan dy="-${dy}" font-size="72%">−1</tspan>` + (x ? `<tspan dy="${dy}">${x}</tspan>` : '')).join('');
};
const texte = (x, y, t, { c = encre, taille = 38, ancre = 'middle', gras = 700 } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${taille}" fill="${c}" text-anchor="${ancre}" font-weight="${gras}">${exposant(String(t), taille)}</text>`;
const ligne = (x1, y1, x2, y2, c = encre, ep = 6, tirets = '') =>
  `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
const cadre = (x, y, l, h, fond, bord = 'none', rx = 16) =>
  `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${rx}" fill="${fond}" stroke="${bord}" stroke-width="4"/>`;
function fleche(x1, y1, x2, y2, c = encre) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return ligne(x1, y1, x2 - 16 * Math.cos(a), y2 - 16 * Math.sin(a), c, 7) +
    `<path transform="translate(${r(x2)} ${r(y2)}) rotate(${r((a * 180) / Math.PI)})" d="M0 0L-28 -15V15Z" fill="${c}"/>`;
}
/** Secteur d'angle : sommet (x, y), de `de` à `a` degrés dans le sens inverse des aiguilles. */
function secteur(x, y, de, a, rayon = 70, c = ANGLE, fond = fondAngle) {
  const p = (d) => `${r(x + rayon * Math.cos(rad(d)))} ${r(y - rayon * Math.sin(rad(d)))}`;
  return `<path d="M${r(x)} ${r(y)}L${p(de)}A${rayon} ${rayon} 0 ${a - de > 180 ? 1 : 0} 0 ${p(a)}Z" fill="${fond}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
}

/**
 * Triangle rectangle : angle choisi en A (en bas à gauche), angle droit en B (en bas à droite), C en haut.
 * `angle` en degrés et `base` en pixels fixent toute la figure.
 */
function triangle(x, y, angle, base, o = {}) {
  const h = base * Math.tan(rad(angle));
  const A = [x, y], B = [x + base, y], C = [x + base, y - h];
  const { hyp = HYP, adj = ADJ, opp = OPP, ep = 10, marque = true, droit = true, fond = fondTriangle, rayon = Math.min(80, base * 0.35), k = Math.min(30, base * 0.2) } = o;
  const s =
    `<path d="M${A}L${B}L${r(C[0])} ${r(C[1])}Z" fill="${fond}"/>` +
    (marque ? secteur(x, y, 0, angle, rayon) : '') +
    (droit ? `<path d="M${B[0] - k} ${y}V${y - k}H${B[0]}" fill="none" stroke="${encre}" stroke-width="5"/>` : '') +
    ligne(...A, ...B, adj, ep) + ligne(...B, ...C, opp, ep) + ligne(...A, ...C, hyp, ep);
  return { s, A, B, C, h, M: [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2] };
}
const ecran = (x, y, l, saisie, resultat, couleur = encre) =>
  cadre(x, y, l, 190, '#eef4ea', encre, 20) +
  texte(x + 24, y + 68, saisie, { ancre: 'start', taille: 44 }) +
  texte(x + l - 24, y + 152, resultat, { ancre: 'end', taille: 56, c: couleur });
const etiquette = (x, y, l, t, c, fond, taille = 40) => cadre(x - l / 2, y - 40, l, 76, fond, c) + texte(x, y + 13, t, { c, taille });
const sol = (y, x1 = 40, x2 = 760) => ligne(x1, y, x2, y, gris, 5);

// ---------------------------------------------------------------- Leçon « Cosinus, sinus, tangente »
const cst = {};
const A37 = (Math.atan(3 / 4) * 180) / Math.PI; // triangle 3-4-5
{
  let t = triangle(150, 460, A37, 480, { hyp: encre, adj: encre, opp: encre, marque: false });
  const petit = secteur(t.C[0], t.C[1], 180 + A37, 270, 70, ANGLE, fondAngle);
  cst['01-triangle-rectangle'] = triangle(150, 460, A37, 480, { hyp: encre, adj: encre, opp: encre }).s + petit +
    texte(630, 520, 'angle droit') + texte(150, 520, 'angle aigu', { c: ANGLE }) + texte(600, 70, 'angle aigu', { c: ANGLE });
  t = triangle(150, 460, A37, 480, { adj: gris, opp: gris, marque: false });
  // Triangle tourné : l'hypoténuse n'est pas toujours le côté penché.
  const K = [400, 150], bras = (l, a) => [K[0] + l * Math.cos(rad(a)), K[1] - l * Math.sin(rad(a))];
  const G = bras(360, 215), H = bras(270, 305), p1 = bras(32, 215), p2 = bras(32 * Math.SQRT2, 260), p3 = bras(32, 305);
  const pts = (l) => l.map((q) => q.map(r).join(' ')).join('L');
  cst['02-hypotenuse'] = `<path d="M${pts([K, G, H])}Z" fill="${fondTriangle}"/><path d="M${pts([p1, p2, p3])}" fill="none" stroke="${encre}" stroke-width="5"/>` +
    ligne(...K, ...G, gris, 10) + ligne(...K, ...H, gris, 10) + ligne(...G, ...H, HYP, 12) + fleche(385, 215, 345, 340, HYP) +
    texte(400, 105, 'angle droit', { taille: 42 }) + texte(330, 445, 'hypoténuse', { c: HYP, taille: 52 });
  t = triangle(150, 460, A37, 480, { hyp: encre, adj: encre, opp: encre, rayon: 120 });
  cst['03-angle-choisi'] = t.s + texte(150, 525, 'A', { c: ANGLE, taille: 52 }) + texte(150, 200, 'angle choisi', { c: ANGLE, taille: 44 }) + fleche(170, 220, 205, 400, ANGLE);
  t = triangle(150, 460, A37, 480, { hyp: gris, opp: gris });
  cst['04-cote-adjacent'] = t.s + texte(110, 475, 'A', { c: ANGLE, taille: 52 }) + texte(390, 530, 'côté adjacent', { c: ADJ, taille: 48 });
  t = triangle(100, 460, A37, 440, { hyp: gris, adj: gris });
  cst['05-cote-oppose'] = t.s + texte(60, 475, 'A', { c: ANGLE, taille: 52 }) + fleche(210, 420, 520, 320, OPP) +
    texte(560, 290, 'côté', { c: OPP, taille: 46, ancre: 'start' }) + texte(560, 345, 'opposé', { c: OPP, taille: 46, ancre: 'start' });
  // Même triangle deux fois : l'angle choisi passe de A à C, les rôles s'échangent.
  const g = triangle(50, 400, A37, 210);
  const d = triangle(420, 400, A37, 210, { adj: OPP, opp: ADJ, marque: false });
  cst['06-changer-d-angle'] = g.s + d.s + secteur(d.C[0], d.C[1], 180 + A37, 270, 48) +
    texte(155, 455, 'adjacent', { c: ADJ }) + texte(275, 335, 'opposé', { c: OPP, ancre: 'start', taille: 32 }) +
    texte(525, 455, 'opposé', { c: OPP }) + texte(645, 335, 'adjacent', { c: ADJ, ancre: 'start', taille: 32 }) +
    [[g, ANGLE, encre], [d, encre, ANGLE]].map(([q, a, c]) => texte(q.A[0] - 24, 412, 'A', { c: a, taille: 40 }) + texte(q.C[0], q.C[1] - 18, 'C', { c, taille: 40 })).join('') +
    texte(155, 545, 'angle A', { c: ANGLE, taille: 44 }) + texte(525, 545, 'angle C', { c: ANGLE, taille: 44 });

  // Trois tailles, même angle, même rapport.
  const u = 27, departs = [40, 205, 480];
  cst['07-meme-rapport'] = [4, 8, 12].map((n, i) => {
    const q = triangle(departs[i] - (i === 2 ? 20 : 0), 400, A37, n * u * (i === 2 ? 0.97 : 0.97), { ep: 8, opp: '#c3ccd8', rayon: 42, k: 18 });
    return q.s + texte((q.A[0] + q.B[0]) / 2, 455, String(n), { c: ADJ, taille: 44 }) + texte(q.M[0] - 14, q.M[1] - 14, String((n * 5) / 4), { c: HYP, ancre: 'end', taille: 44 });
  }).join('') + texte(400, 555, '4 ÷ 5 = 8 ÷ 10 = 12 ÷ 15 = 0,8', { taille: 40 });
  cst['08-cosinus'] = triangle(150, 400, A37, 440, { opp: '#c3ccd8' }).s + texte(110, 415, 'A', { c: ANGLE, taille: 48 }) +
    texte(370, 455, '4', { c: ADJ, taille: 46 }) + texte(345, 215, '5', { c: HYP, taille: 46 }) +
    texte(400, 555, `cos A = <tspan fill="${ADJ}">4</tspan> ÷ <tspan fill="${HYP}">5</tspan> = 0,8`, { taille: 52 });
  // Cosinus de 0 à 90° pour une hypoténuse fixe de 1 : trois positions.
  const O = [90, 480], R = 430;
  const rayons = [20, 50, 80].map((a, i) => {
    const px = O[0] + R * Math.cos(rad(a)), py = O[1] - R * Math.sin(rad(a));
    return ligne(...O, px, py, HYP, 7) + ligne(px, py, px, O[1], '#c3ccd8', 4, '10 10') +
      texte(px + (i === 2 ? 20 : 16), py - (i === 2 ? 16 : 4), `${a}°`, { c: ANGLE, ancre: 'start' }) + ligne(px, O[1] - 12, px, O[1] + 12, ADJ, 7) +
      texte(px, 535, String(r(Math.cos(rad(a)))).replace('.', ','), { c: ADJ });
  }).join('');
  cst['09-entre-0-et-1'] = `<path d="M${O[0] + R} ${O[1]}A${R} ${R} 0 0 0 ${O[0]} ${O[1] - R}" fill="none" stroke="#c3ccd8" stroke-width="4"/>` +
    secteur(...O, 0, 20, 130) + ligne(...O, O[0] + R, O[1], ADJ, 8) + rayons + texte(60, 535, '0', { c: ADJ }) + texte(225, 290, '1', { c: HYP, ancre: 'end', taille: 44 }) +
    texte(650, 230, 'cosinus', { c: ADJ, taille: 44 }) + texte(650, 280, 'entre 0 et 1', { c: ADJ, taille: 40 });
  cst['10-touche-cos'] = ecran(140, 90, 520, 'cos(60)', '0,5') + cadre(300, 340, 200, 120, ciel, HYP, 20) + texte(400, 418, 'cos', { c: HYP, taille: 56 }) +
    texte(400, 540, 'angle → rapport', { taille: 44 });
  cst['11-mode-degre'] = texte(205, 110, 'degré', { c: ADJ, taille: 46 }) + texte(595, 110, 'radian', { c: OPP, taille: 46 }) +
    ecran(40, 150, 330, 'cos(60)', '0,5', ADJ) + ecran(430, 150, 330, 'cos(60)', '−0,952', OPP) +
    etiquette(205, 450, 250, 'bon mode', ADJ, menthe) + etiquette(595, 450, 330, 'mauvais mode', OPP, peche);

  // Échelle de 5 m à 75°.
  const m = 84;
  const echelle = (labels) => {
    const w = 5 * Math.cos(rad(75)) * m;
    const q = triangle(330, 500, 75, w, { ep: 10, rayon: 60, ...labels });
    return cadre(330 + w + 5, 60, 40, 440, '#d9dee6', 'none', 0) + sol(505) + q.s;
  };
  cst['12-calculer-adjacent'] = echelle({ opp: '#c3ccd8' }) + texte(330, 270, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(300, 485, '75°', { c: ANGLE, ancre: 'end', taille: 42 }) +
    texte(385, 560, '1,3 m', { c: ADJ, taille: 46 }) + texte(640, 260, '5 × cos 75°', { taille: 42 }) + texte(640, 320, '≈ 1,3', { c: ADJ, taille: 46 });
  cst['16-echelle-hauteur'] = echelle({ adj: '#8b97a7' }) + texte(330, 270, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(300, 485, '75°', { c: ANGLE, ancre: 'end', taille: 42 }) +
    texte(500, 200, '4,8 m', { c: OPP, ancre: 'start', taille: 46 }) + texte(640, 320, '5 × sin 75°', { taille: 42 }) + texte(640, 380, '≈ 4,8', { c: OPP, taille: 46 });
  // Mât tenu par un câble : 6 m au sol, 50°.
  t = triangle(150, 480, 50, 330, { opp: '#8b97a7' });
  cst['13-calculer-hypotenuse'] = sol(485) + t.s + texte(275, 270, '9,3 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(315, 545, '6 m', { c: ADJ, taille: 46 }) +
    texte(245, 462, '50°', { c: ANGLE, ancre: 'start' }) + texte(640, 250, '6 ÷ cos 50°', { taille: 42 }) + texte(640, 310, '≈ 9,3', { c: HYP, taille: 46 });

  cst['14-sinus'] = triangle(150, 400, A37, 440, { adj: '#c3ccd8' }).s + texte(110, 415, 'A', { c: ANGLE, taille: 48 }) +
    texte(630, 245, '3', { c: OPP, taille: 46 }) + texte(345, 215, '5', { c: HYP, taille: 46 }) +
    texte(400, 535, `sin A = <tspan fill="${OPP}">3</tspan> ÷ <tspan fill="${HYP}">5</tspan> = 0,6`, { taille: 52 });
  cst['17-tangente'] = triangle(150, 400, A37, 440, { hyp: '#c3ccd8' }).s + texte(110, 415, 'A', { c: ANGLE, taille: 48 }) +
    texte(630, 245, '3', { c: OPP, taille: 46 }) + texte(370, 455, '4', { c: ADJ, taille: 46 }) +
    texte(400, 555, `tan A = <tspan fill="${OPP}">3</tspan> ÷ <tspan fill="${ADJ}">4</tspan> = 0,75`, { taille: 52 });
  // Toboggan : 2 m de haut, 30°.
  t = triangle(130, 460, 30, 480, { adj: '#8b97a7' });
  cst['15-toboggan'] = sol(465) + t.s + texte(335, 290, '4 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(640, 335, '2 m', { c: OPP, ancre: 'start', taille: 46 }) +
    texte(225, 448, '30°', { c: ANGLE, ancre: 'start' }) + texte(400, 555, '2 ÷ sin 30° = 4', { taille: 46 });
  // Arbre : 20 m, 35°, œil à 1,50 m. Échelle : 24 px par mètre.
  const px = 24, xo = 100, ySol = 530, yo = ySol - 1.5 * px, bx = xo + 20 * px, hc = 20 * Math.tan(rad(35)) * px;
  const arbre = `<path d="M${bx - 9} ${ySol}V${r(yo - hc + 90)}H${bx + 9}V${ySol}Z" fill="#a98a6b"/><ellipse cx="${bx}" cy="${r(yo - hc + 125)}" rx="85" ry="125" fill="#cfe6cd"/>`;
  const scene = sol(ySol) + arbre + triangle(xo, yo, 35, 20 * px, { ep: 8, fond: 'none' }).s;
  cst['18-hauteur-arbre'] = scene + texte(340, 480, '20 m', { c: ADJ, taille: 44 }) + texte(188, 478, '35°', { c: ANGLE, ancre: 'start', taille: 36 }) +
    texte(728, 330, '14 m', { c: OPP, taille: 46 }) + texte(250, 130, '20 × tan 35°', { taille: 44 }) + texte(250, 190, '≈ 14', { c: OPP, taille: 46 });
  cst['19-hauteur-oeil'] = scene + ligne(xo, yo, xo, ySol, encre, 8) + `<circle cx="${xo}" cy="${yo}" r="11" fill="${encre}"/>` +
    ligne(bx, yo, bx, ySol, encre, 9) + texte(115, 580, '1,5 m', { taille: 40 }) + texte(728, 330, '14 m', { c: OPP, taille: 46 }) +
    texte(250, 130, '14 + 1,5 ≈ 15,5 m', { taille: 44 });
  // La tangente dépasse 1 dès 45°.
  const trois = [30, 45, 60].map((a, i) => {
    const q = triangle(60 + i * 255, 440, a, 170, { ep: 7, hyp: gris, rayon: 48 });
    return q.s + texte(145 + i * 255, 500, `${a}°`, { c: ANGLE, taille: 42 }) + texte(145 + i * 255, 560, ['0,58', '1', '1,73'][i], { c: OPP, taille: 46 });
  }).join('');
  cst['20-tangente-plus-de-1'] = trois + texte(290, 110, 'tangente', { c: OPP, taille: 46 });

  // Choisir.
  t = triangle(150, 420, 35, 460);
  cst['21-schema-code'] = t.s + texte(110, 435, 'A', { c: ANGLE, taille: 48 }) + texte(640, 435, 'B', { taille: 48 }) + texte(640, 100, 'C', { taille: 48 }) +
    texte(255, 402, '35°', { c: ANGLE, ancre: 'start' }) + texte(380, 485, '20 m', { c: ADJ, taille: 46 }) + texte(640, 280, '?', { c: OPP, taille: 60 });
  cst['22-connu-et-cherche'] = triangle(60, 420, 35, 330, { hyp: '#c3ccd8' }).s + texte(225, 480, '20 m', { c: ADJ, taille: 44 }) + texte(425, 320, '?', { c: OPP, taille: 60 }) +
    etiquette(620, 210, 300, 'adjacent', ADJ, menthe) + texte(620, 145, 'je connais') + texte(620, 345, 'je cherche') + etiquette(620, 410, 300, 'opposé', OPP, peche);
  const rang = (y0, a, ca, fa, b, cb, fb, f) => etiquette(160, y0, 240, a, ca, fa, 36) + etiquette(420, y0, 240, b, cb, fb, 36) + fleche(555, y0, 625, y0) + texte(695, y0 + 16, f, { taille: 52 });
  cst['23-arbre-de-choix'] = rang(130, 'adjacent', ADJ, menthe, 'hypoténuse', HYP, ciel, 'cos') + rang(300, 'opposé', OPP, peche, 'hypoténuse', HYP, ciel, 'sin') + rang(470, 'opposé', OPP, peche, 'adjacent', ADJ, menthe, 'tan');
  cst['24-soh-cah-toa'] = ['SOH', 'CAH', 'TOA'].map((s, i) => {
    const [n, ca, a, cb, b] = [['sinus', OPP, 'opposé', HYP, 'hypoténuse'], ['cosinus', ADJ, 'adjacent', HYP, 'hypoténuse'], ['tangente', OPP, 'opposé', ADJ, 'adjacent']][i];
    const y0 = 150 + i * 160;
    return texte(130, y0, `${s[0]}<tspan fill="${ca}">${s[1]}</tspan><tspan fill="${cb}">${s[2]}</tspan>`, { taille: 64 }) +
      texte(240, y0 - 4, `${n} = <tspan fill="${ca}">${a}</tspan> ÷ <tspan fill="${cb}">${b}</tspan>`, { ancre: 'start', taille: 34 });
  }).join('');
  cst['25-rediger'] = cadre(50, 40, 700, 520, '#fbfcfe', '#c3ccd8') +
    [['ABC est rectangle en B.'], ['tan A = BC ÷ AB'], ['tan 35° = BC ÷ 20'], ['BC = 20 × tan 35°'], ['BC ≈ 14', OPP], ['BC mesure environ 14 m.', OPP]]
      .map(([t, c = encre], i) => texte(100, 115 + i * 80, t, { ancre: 'start', taille: 42, c })).join('');
  t = triangle(110, 420, 40, 380);
  cst['26-controler'] = t.s + texte(265, 235, '10', { c: HYP, ancre: 'end', taille: 48 }) + texte(300, 485, '7,7', { c: ADJ, taille: 48 }) + texte(510, 280, '6,4', { c: OPP, ancre: 'start', taille: 48 }) +
    texte(400, 565, `<tspan fill="${HYP}">10</tspan> &gt; <tspan fill="${ADJ}">7,7</tspan> et <tspan fill="${HYP}">10</tspan> &gt; <tspan fill="${OPP}">6,4</tspan>`, { taille: 46 });
  const p = triangle(50, 400, A37, 260, { marque: false }), q = triangle(470, 400, 35, 260);
  cst['27-pythagore-ou-trigonometrie'] = p.s + q.s + texte(180, 455, '4', { c: ADJ, taille: 44 }) + texte(335, 315, '3', { c: OPP, taille: 44 }) + texte(165, 285, '?', { c: HYP, taille: 52 }) +
    texte(600, 455, '20 m', { c: ADJ, taille: 44 }) + texte(755, 320, '?', { c: OPP, taille: 52 }) + texte(562, 388, '35°', { c: ANGLE, ancre: 'start', taille: 34 }) +
    texte(180, 545, 'Pythagore', { taille: 42 }) + texte(600, 545, 'trigonométrie', { taille: 42 });
}

// ---------------------------------------------------------------- Leçon « Retrouver un angle »
const ang = {};
{
  const boite = (x, y, t, c, fond) => etiquette(x, y, 210, t, c, fond, 50);
  ang['01-chemin-inverse'] = boite(150, 170, '60°', ANGLE, fondAngle) + fleche(275, 170, 525, 170) + texte(400, 140, 'cos', { taille: 48 }) + boite(650, 170, '0,5', ADJ, menthe) +
    boite(650, 420, '0,5', ADJ, menthe) + fleche(525, 420, 275, 420) + texte(400, 390, 'cos⁻¹', { taille: 48 }) + boite(150, 420, '60°', ANGLE, fondAngle) +
    texte(150, 270, 'angle', { c: ANGLE }) + texte(650, 270, 'rapport', { c: ADJ });
  const touche = (nom, v, res, a, o, legende) => {
    const base = Math.min(270, 290 / Math.tan(rad(a)));
    return ecran(40, 90, 380, `${nom}(${v})`, res, ANGLE) + triangle(480, 440, a, base, { rayon: 60, ...o }).s + legende(480, base, base * Math.tan(rad(a)));
  };
  const pale = '#c3ccd8';
  ang['02-cos-moins-un'] = touche('cos⁻¹', '0,5', '60', 60, { opp: pale }, (x, b, h) => texte(x + b / 2, 500, '1', { c: ADJ, taille: 46 }) + texte(x + b / 2 - 25, 440 - h / 2 - 10, '2', { c: HYP, ancre: 'end', taille: 46 }) + texte(230, 400, '1 ÷ 2 = 0,5', { taille: 44 }));
  ang['03-sin-moins-un'] = touche('sin⁻¹', '0,5', '30', 30, { adj: pale }, (x, b, h) => texte(x + b + 28, 440 - h / 2 + 14, '1', { c: OPP, taille: 46 }) + texte(x + b / 2 - 15, 440 - h / 2 - 22, '2', { c: HYP, ancre: 'end', taille: 46 }) + texte(230, 400, '1 ÷ 2 = 0,5', { taille: 44 }));
  ang['04-tan-moins-un'] = touche('tan⁻¹', '1', '45', 45, { hyp: pale }, (x, b, h) => texte(x + b / 2, 500, '3', { c: ADJ, taille: 46 }) + texte(x + b + 28, 440 - h / 2 + 14, '3', { c: OPP, taille: 46 }) + texte(230, 400, '3 ÷ 3 = 1', { taille: 44 }));
  ang['05-arccos'] = [['cos⁻¹', 'arccos'], ['sin⁻¹', 'arcsin'], ['tan⁻¹', 'arctan']].map(([a, b], i) =>
    etiquette(210, 150 + i * 150, 270, a, HYP, ciel, 48) + texte(400, 168 + i * 150, '=', { taille: 56 }) + etiquette(590, 150 + i * 150, 270, b, ANGLE, fondAngle, 48)).join('');
  ang['06-pas-un-divise'] = ecran(40, 130, 340, 'cos⁻¹(0,5)', '60', ANGLE) + ecran(420, 130, 340, '1 ÷ 0,5', '2', OPP) +
    etiquette(210, 420, 270, 'un angle', ANGLE, fondAngle, 42) + etiquette(590, 420, 270, 'un quotient', OPP, peche, 42);
  // Un opposé de 6 est plus long que l'hypoténuse de 5 : le triangle ne se ferme pas.
  const e = 62, xi = 120, yi = 440, bx = xi + 3.4 * e;
  const tete = [xi + 5 * e * Math.cos(rad(62)), yi - 5 * e * Math.sin(rad(62))];
  ang['07-rapport-impossible'] = ligne(xi, yi, bx, yi, gris, 8) + ligne(bx, yi, bx, yi - 6 * e, OPP, 10) + ligne(xi, yi, ...tete, HYP, 10) +
    `<path d="M${bx - 26} ${yi}V${yi - 26}H${bx}" fill="none" stroke="${encre}" stroke-width="5"/>` + texte(150, 270, '5', { c: HYP, taille: 48 }) + texte(bx + 30, 260, '6', { c: OPP, ancre: 'start', taille: 48 }) + ecran(420, 150, 340, 'sin⁻¹(1,2)', 'erreur', OPP) + texte(590, 430, '6 ÷ 5 = 1,2', { taille: 44 });

  // Calculer un angle.
  let t = triangle(130, 430, A37, 440, { adj: pale });
  ang['08-deux-cotes'] = t.s + texte(330, 235, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(600, 280, '3 m', { c: OPP, ancre: 'start', taille: 46 }) + texte(90, 445, '?', { c: ANGLE, taille: 60 }) +
    texte(400, 545, 'deux côtés connus', { taille: 44 });
  const m = 84, a1 = (Math.acos(1.3 / 5) * 180) / Math.PI, w = 1.3 * m;
  ang['09-angle-cosinus'] = cadre(330 + w + 5, 60, 40, 440, '#d9dee6', 'none', 0) + sol(505) + triangle(330, 500, a1, w, { rayon: 60, opp: pale }).s +
    texte(330, 270, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(385, 560, '1,3 m', { c: ADJ, taille: 46 }) + texte(635, 250, '1,3 ÷ 5 = 0,26', { taille: 38 }) + texte(635, 310, 'cos⁻¹(0,26)', { taille: 40 }) + texte(635, 375, '≈ 75°', { c: ANGLE, taille: 50 });
  t = triangle(100, 380, A37, 400, { adj: pale });
  ang['10-angle-sinus'] = sol(385) + t.s + texte(285, 205, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(520, 245, '3 m', { c: OPP, ancre: 'start', taille: 46 }) +
    texte(400, 465, '3 ÷ 5 = 0,6', { taille: 44 }) + texte(400, 540, `sin⁻¹(0,6) ≈ <tspan fill="${ANGLE}">37°</tspan>`, { taille: 48 });
  const a5 = (Math.atan(0.05) * 180) / Math.PI;
  t = triangle(80, 270, a5, 600, { hyp: gris, rayon: 330, ep: 5, k: 14 });
  ang['11-angle-tangente'] = t.s + texte(190, 120, '2,9°', { c: ANGLE, taille: 50 }) + fleche(215, 140, 330, 245, ANGLE) +
    texte(380, 330, '100 cm', { c: ADJ, taille: 46 }) + texte(745, 268, '5 cm', { c: OPP, taille: 38 }) + texte(400, 440, '5 ÷ 100 = 0,05', { taille: 44 }) + texte(400, 520, 'tan⁻¹(0,05) ≈ 2,9°', { taille: 48 });
  const a10 = (Math.atan(0.1) * 180) / Math.PI;
  t = triangle(70, 400, a10, 600, { hyp: encre, rayon: 250, ep: 6, k: 20 });
  ang['12-pente'] = t.s + `<path d="M190 60L310 260H70Z" fill="#fff" stroke="${OPP}" stroke-width="16" stroke-linejoin="round"/>` + texte(190, 225, '10 %', { taille: 42 }) +
    texte(370, 460, '100 m', { c: ADJ, taille: 46 }) + texte(735, 385, '10 m', { c: OPP, taille: 42 }) + texte(560, 200, 'tan⁻¹(0,1)', { taille: 44 }) + texte(560, 265, '≈ 5,7°', { c: ANGLE, taille: 50 }) + fleche(470, 275, 330, 372, ANGLE);
  t = triangle(140, 440, A37, 480, { hyp: encre, adj: encre, opp: encre, rayon: 100 });
  ang['13-autre-angle'] = t.s + secteur(t.C[0], t.C[1], 180 + A37, 270, 90) + texte(265, 415, '37°', { c: ANGLE, ancre: 'start', taille: 44 }) + texte(660, 130, '53°', { c: ANGLE, ancre: 'start', taille: 44 }) +
    texte(400, 540, '90° − 37° = 53°', { taille: 50 });
  ang['14-arrondir-a-la-fin'] = ecran(40, 150, 340, 'sin⁻¹(2÷3)', '41,8', ADJ) + ecran(420, 150, 340, 'sin⁻¹(0,7)', '44,4', OPP) + etiquette(210, 440, 270, 'à la fin', ADJ, menthe, 42) + etiquette(590, 440, 270, 'trop tôt', OPP, peche, 42);

  // Vérifier et choisir.
  ang['15-mode-degre'] = texte(205, 110, 'degré', { c: ADJ, taille: 46 }) + texte(595, 110, 'radian', { c: OPP, taille: 46 }) + ecran(40, 150, 330, 'cos⁻¹(0,5)', '60', ADJ) + ecran(430, 150, 330, 'cos⁻¹(0,5)', '1,047', OPP) +
    etiquette(205, 450, 250, 'bon mode', ADJ, menthe) + etiquette(595, 450, 330, 'mauvais mode', OPP, peche);
  const g = triangle(50, 420, 30, 280, { hyp: gris, rayon: 60 }), d = triangle(470, 420, 60, 180, { hyp: gris, rayon: 60 });
  ang['16-autour-de-45'] = g.s + d.s + texte(200, 480, 'adjacent', { c: ADJ }) + texte(355, 335, 'opposé', { c: OPP, ancre: 'start', taille: 34 }) + texte(560, 480, 'adjacent', { c: ADJ }) + texte(664, 280, 'opposé', { c: OPP, ancre: 'start', taille: 34 }) +
    texte(200, 555, 'moins de 45°', { c: ANGLE, taille: 42 }) + texte(570, 555, 'plus de 45°', { c: ANGLE, taille: 42 });
  ang['17-refaire-a-l-endroit'] = boite(150, 200, '0,6', OPP, peche) + fleche(275, 200, 525, 200) + texte(400, 165, 'sin⁻¹', { taille: 46 }) + boite(650, 200, '37°', ANGLE, fondAngle) +
    fleche(650, 260, 650, 355) + fleche(525, 410, 275, 410) + texte(400, 380, 'sin', { taille: 46 }) + boite(650, 410, '37°', ANGLE, fondAngle) + boite(150, 410, '≈ 0,6', OPP, peche);
  // Toit : 8 m de large, 3 m de haut.
  const k = 80, xt = 80, yt = 400;
  t = triangle(xt, yt, A37, 4 * k, { hyp: HYP, rayon: 80 });
  ang['18-couper-en-deux'] = `<path d="M${xt} ${yt}H${xt + 8 * k}L${xt + 4 * k} ${yt - 3 * k}Z" fill="#fff" stroke="${gris}" stroke-width="7"/>` + t.s +
    texte(xt + 2 * k, 385, '4 m', { c: ADJ, taille: 42 }) + texte(xt + 4 * k + 20, 280, '3 m', { c: OPP, ancre: 'start', taille: 46 }) +
    fleche(400, 435, xt, 435, gris) + fleche(400, 435, xt + 8 * k, 435, gris) + texte(400, 485, '8 m', { taille: 44 }) + texte(400, 565, `tan⁻¹(3 ÷ 4) ≈ <tspan fill="${ANGLE}">37°</tspan>`, { taille: 46 });
  ang['19-longueur-ou-angle'] = etiquette(200, 130, 330, 'une longueur ?', ADJ, menthe, 38) + etiquette(600, 130, 300, 'un angle ?', ANGLE, fondAngle, 40) + fleche(200, 185, 200, 285) + fleche(600, 185, 600, 285) +
    texte(200, 345, 'cos', { taille: 50 }) + texte(200, 425, 'sin', { taille: 50 }) + texte(200, 505, 'tan', { taille: 50 }) + texte(600, 345, 'cos⁻¹', { taille: 50 }) + texte(600, 425, 'sin⁻¹', { taille: 50 }) + texte(600, 505, 'tan⁻¹', { taille: 50 });
  // Escalier : marches de 17 cm sur 28 cm.
  const pas = 28 * 5.2, h = 17 * 5.2, xe = 90, ye = 440, ae = (Math.atan(17 / 28) * 180) / Math.PI;
  const marches = [0, 1, 2, 3].map((i) => `V${r(ye - (i + 1) * h)}H${r(xe + (i + 1) * pas)}`).join('');
  ang['20-escalier'] = `<path d="M${xe} ${ye}${marches}V${ye}Z" fill="#e6eaf0" stroke="${gris}" stroke-width="6"/>` + secteur(xe, ye - h, 0, ae, 80) +
    ligne(xe, ye - h, xe + 3 * pas, ye - 4 * h, HYP, 8) + ligne(xe, ye - h, xe + pas, ye - h, ADJ, 10) + ligne(xe + pas, ye - h, xe + pas, ye - 2 * h, OPP, 10) +
    texte(xe + pas / 2, ye - h + 50, '28 cm', { c: ADJ, taille: 40 }) + texte(xe + pas + 14, ye - 1.5 * h + 40, '17 cm', { c: OPP, ancre: 'start', taille: 40 }) + texte(400, 535, `tan⁻¹(17 ÷ 28) ≈ <tspan fill="${ANGLE}">31°</tspan>`, { taille: 48 });
}

// ---------------------------------------------------------------- Outils des leçons « Pythagore » et « Thalès »
const pale = '#c3ccd8';
const vers = (P, l, a) => [P[0] + l * Math.cos(rad(a)), P[1] - l * Math.sin(rad(a))];
const entre = (P, Q, k) => [P[0] + k * (Q[0] - P[0]), P[1] + k * (Q[1] - P[1])];
const forme = (pts, fond = fondTriangle, bord = 'none', ep = 5) =>
  `<path d="M${pts.map((p) => p.map(r).join(' ')).join('L')}Z" fill="${fond}" stroke="${bord}" stroke-width="${ep}" stroke-linejoin="round"/>`;
/** Plusieurs textes de même style dans un seul élément : [[x, y, texte], …]. */
const textes = (liste, { c = encre, taille = 38, ancre = 'middle' } = {}) =>
  `<text font-size="${taille}" fill="${c}" text-anchor="${ancre}" font-weight="700">${liste.map(([x, y, t]) => `<tspan x="${r(x)}" y="${r(y)}">${t}</tspan>`).join('')}</text>`;
/** Marque d'angle droit au sommet S, entre les directions de P et de Q. */
function droitEn(S, P, Q, k = 28) {
  const u = (T) => { const d = Math.hypot(T[0] - S[0], T[1] - S[1]); return [((T[0] - S[0]) * k) / d, ((T[1] - S[1]) * k) / d]; };
  const [a, b] = [u(P), u(Q)];
  return `<path d="M${r(S[0] + a[0])} ${r(S[1] + a[1])}L${r(S[0] + a[0] + b[0])} ${r(S[1] + a[1] + b[1])}L${r(S[0] + b[0])} ${r(S[1] + b[1])}" fill="none" stroke="${encre}" stroke-width="5"/>`;
}
/** Point à la distance d du milieu de [PQ], à gauche quand on va de P à Q (à droite si d est négatif). */
function cotePoint(P, Q, d) {
  const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  return [(P[0] + Q[0]) / 2 + ((Q[1] - P[1]) * d) / l, (P[1] + Q[1]) / 2 - ((Q[0] - P[0]) * d) / l];
}
const surCote = (P, Q, d, t, o = {}) => { const [x, y] = cotePoint(P, Q, d); return texte(x, y + (o.taille ?? 44) * 0.36, t, { taille: 44, ...o }); };
/** Longueur totale reportée à la distance d du segment [PQ]. */
function mesure(P, Q, d, t, c, ecart = 34) {
  const m = entre(P, Q, 0.5), n = cotePoint(P, Q, d), dx = n[0] - m[0], dy = n[1] - m[1];
  const P2 = [P[0] + dx, P[1] + dy], Q2 = [Q[0] + dx, Q[1] + dy], centre = entre(P2, Q2, 0.5);
  return fleche(...centre, ...P2, c) + fleche(...centre, ...Q2, c) + surCote(P2, Q2, Math.sign(d) * ecart, t, { c });
}
/** Quadrillage d'un carré : coin O, côtés portés par les vecteurs u et v (un carreau chacun), n carreaux. */
function quadrillage(O, u, v, n, fond, c) {
  const p = (i, j) => [O[0] + i * u[0] + j * v[0], O[1] + i * u[1] + j * v[1]];
  const traits = Array.from({ length: n - 1 }, (_, i) => ligne(...p(i + 1, 0), ...p(i + 1, n), '#ffffff', 3) + ligne(...p(0, i + 1), ...p(n, i + 1), '#ffffff', 3)).join('');
  return { s: forme([p(0, 0), p(n, 0), p(n, n), p(0, n)], fond) + traits + forme([p(0, 0), p(n, 0), p(n, n), p(0, n)], 'none', c, 6), centre: p(n / 2, n / 2) };
}
/** Triangle de côtés donnés : base [PQ] horizontale de longueur a, PR = b, QR = c, échelle u. */
function parCotes(P, a, b, c, u) {
  const x = (a * a + b * b - c * c) / (2 * a), y = Math.sqrt(b * b - x * x);
  return [P, [P[0] + a * u, P[1]], [P[0] + x * u, P[1] - y * u]];
}
const cotes = ([P, Q, R], cPQ, cPR, cQR, ep = 9) => forme([P, Q, R]) + ligne(...P, ...Q, cPQ, ep) + ligne(...P, ...R, cPR, ep) + ligne(...Q, ...R, cQR, ep);
/** Page de cahier pour la rédaction. */
const cahier = (lignes) => cadre(50, 40, 700, 520, '#fbfcfe', '#c3ccd8') +
  lignes.map(([t, c = encre, taille = 42], i) => texte(100, 115 + i * (480 / lignes.length), t, { ancre: 'start', taille, c })).join('');

// ---------------------------------------------------------------- Leçon « Le théorème de Pythagore »
const pyt = {};
{
  let q = quadrillage([225, 50], [70, 0], [0, 70], 5, ciel, HYP);
  pyt['01-carre'] = q.s + textes([[190, 240, '5'], [400, 455, '5']], { c: HYP, taille: 48 }) + texte(400, 555, '5² = 5 × 5 = 25', { taille: 52 });
  const deux = Array.from({ length: 10 }, (_, i) => cadre(130 + (i % 2) * 56, 110 + Math.floor(i / 2) * 56, 56, 56, peche, OPP, 0)).join('');
  q = quadrillage([425, 110], [56, 0], [0, 56], 5, menthe, ADJ);
  pyt['02-pas-le-double'] = deux + q.s + texte(186, 480, '5 × 2 = 10', { c: OPP, taille: 46 }) + texte(565, 480, '5² = 25', { c: ADJ, taille: 46 }) + texte(376, 265, '≠', { taille: 60 });
  pyt['03-racine-carree'] = cadre(250, 50, 300, 300, ciel, HYP, 0) + texte(400, 215, 'aire 25', { c: HYP, taille: 52 }) + texte(400, 415, 'côté ?', { taille: 48 }) + texte(400, 540, '√25 = 5', { taille: 60 });
  const rangs = [0, 1, 2, 3].map((i) => textes([1, 2, 3].map((j) => { const n = 3 * i + j; return [-120 + 260 * j, 135 + i * 120, `${n}² = <tspan fill="${HYP}">${n * n}</tspan>`]; }), { taille: 44 })).join('');
  pyt['04-carres-parfaits'] = [0, 1, 2, 3].map((i) => cadre(30, 75 + i * 120, 740, 92, i % 2 ? '#ffffff' : fondTriangle)).join('') + rangs;
  const x4 = 120, x5 = 680, xr = x4 + (Math.sqrt(20) - 4) * (x5 - x4);
  pyt['05-encadrer'] = ligne(60, 330, 740, 330, encre, 6) + [x4, x5].map((x) => ligne(x, 308, x, 352, encre, 7)).join('') + fleche(xr, 215, xr, 318, HYP) +
    textes([[x4, 405, '4'], [x5, 405, '5']], { taille: 50 }) + textes([[x4, 285, '√16'], [x5, 285, '√25']], { taille: 46 }) + texte(xr, 190, '√20', { c: HYP, taille: 54 }) + texte(400, 530, `16 &lt; <tspan fill="${HYP}">20</tspan> &lt; 25`, { taille: 52 });
  pyt['06-touche-racine'] = ecran(140, 70, 520, '√(20)', '4,472135955') + cadre(330, 310, 140, 110, ciel, HYP, 20) + texte(400, 385, '√', { c: HYP, taille: 60 }) + texte(400, 530, '√20 ≈ 4,47', { taille: 56 });

  // Triangle tourné, dans un autre sens que celui de la leçon suivante.
  const K = [300, 470], G = vers(K, 330, 110), H = vers(K, 380, 20);
  pyt['07-hypotenuse'] = forme([K, G, H]) + droitEn(K, G, H, 34) + ligne(...K, ...G, gris, 10) + ligne(...K, ...H, gris, 10) + ligne(...G, ...H, HYP, 13) +
    fleche(330, 440, 415, 285, HYP) + texte(520, 190, 'hypoténuse', { c: HYP, taille: 52 }) + texte(300, 540, 'angle droit', { taille: 44 });
  // Carrés construits sur les côtés 3, 4, 5.
  const u = 50, R = [300, 375], P4 = [R[0] + 4 * u, R[1]], P3 = [R[0], R[1] - 3 * u];
  const c9 = quadrillage(P3, [-u, 0], [0, u], 3, peche, OPP), c16 = quadrillage(R, [u, 0], [0, u], 4, menthe, ADJ);
  const c25 = quadrillage(P3, [(4 * u) / 5, (3 * u) / 5], [(3 * u) / 5, (-4 * u) / 5], 5, ciel, HYP);
  const pastille = ([x, y], t, c) => `<circle cx="${r(x)}" cy="${r(y)}" r="40" fill="#fff"/>` + texte(x, y + 17, t, { c, taille: 48 });
  pyt['08-trois-carres'] = c9.s + c16.s + c25.s + forme([R, P4, P3], '#fff', encre, 6) + droitEn(R, P4, P3, 24) + pastille(c9.centre, '9', OPP) + pastille(c16.centre, '16', ADJ) + pastille(c25.centre, '25', HYP) +
    texte(650, 500, `<tspan fill="${OPP}">9</tspan> + <tspan fill="${ADJ}">16</tspan> = <tspan fill="${HYP}">25</tspan>`, { taille: 44 });
  const A = [170, 390], B = [170, 110], C = [610, 390];
  const nomme = droitEn(A, B, C, 32) + textes([[130, 410, 'A'], [130, 115, 'B'], [650, 410, 'C']], { taille: 46 });
  const egalite = `<tspan fill="${HYP}">BC²</tspan> = <tspan fill="${OPP}">AB²</tspan> + <tspan fill="${ADJ}">AC²</tspan>`;
  pyt['09-theoreme'] = cotes([A, C, B], ADJ, OPP, HYP, 11) + nomme + texte(400, 530, egalite, { taille: 60 });
  // Même grand carré de côté 7, mêmes quatre triangles : ce qui reste a la même aire.
  const v = 42, g = (x0) => (x, y) => [x0 + x * v, 100 + y * v], g1 = g(60), g2 = g(446), t4 = '#dfe4eb';
  const tr = (f, l) => l.map((t) => forme(t.map((p) => f(...p)), t4, encre, 4)).join('');
  pyt['10-pourquoi'] = forme([[3, 0], [7, 3], [4, 7], [0, 4]].map((p) => g1(...p)), ciel, HYP) + tr(g1, [[[0, 0], [3, 0], [0, 4]], [[7, 0], [3, 0], [7, 3]], [[7, 7], [7, 3], [4, 7]], [[0, 7], [4, 7], [0, 4]]]) +
    forme([[0, 0], [3, 0], [3, 3], [0, 3]].map((p) => g2(...p)), peche, OPP) + forme([[3, 3], [7, 3], [7, 7], [3, 7]].map((p) => g2(...p)), menthe, ADJ) + tr(g2, [[[3, 0], [7, 0], [7, 3]], [[3, 0], [3, 3], [7, 3]], [[0, 3], [3, 3], [3, 7]], [[0, 3], [0, 7], [3, 7]]]) +
    texte(207, 264, '25', { c: HYP, taille: 52 }) + texte(509, 180, '9', { c: OPP, taille: 52 }) + texte(656, 330, '16', { c: ADJ, taille: 52 }) +
    textes([[...g1(1.5, -0.25), '3'], [...g1(-0.4, 2.25), '4'], [...g1(1, 1.75), '5'], [...g2(5, -0.25), '4'], [...g2(7.4, 1.75), '3'], [...g2(5.6, 1.5), '5']], { taille: 32 }) +
    textes([[207, 470, 'reste 25'], [593, 470, 'reste 9 + 16']], { taille: 42 }) + texte(400, 555, '9 + 16 = 25', { taille: 50 });
  let t = triangle(170, 370, A37, 410, { marque: false });
  pyt['11-calculer-hypotenuse'] = t.s + texte(375, 422, '8 cm', { c: ADJ, taille: 44 }) + texte(600, 230, '6 cm', { c: OPP, ancre: 'start', taille: 44 }) + texte(340, 190, '?', { c: HYP, taille: 60 }) +
    texte(400, 495, '6² + 8² = 36 + 64 = 100', { taille: 44 }) + texte(400, 565, `√100 = <tspan fill="${HYP}">10 cm</tspan>`, { taille: 48 });
  const s = 42, D = [150, 320], E1 = [150, 320 - 5 * s], F = [150 + 12 * s, 320];
  pyt['12-calculer-un-cote'] = cotes([D, F, E1], ADJ, OPP, HYP, 10) + droitEn(D, E1, F, 28) + texte(80, 230, '5', { c: OPP, taille: 48 }) + texte(430, 180, '13', { c: HYP, taille: 48 }) + texte(400, 385, '?', { c: ADJ, taille: 58 }) +
    texte(400, 475, '13² − 5² = 169 − 25 = 144', { taille: 44 }) + texte(400, 550, `√144 = <tspan fill="${ADJ}">12</tspan>`, { taille: 48 });
  const g3 = triangle(50, 330, A37, 260, { marque: false }), g4 = triangle(460, 330, A37, 260, { marque: false });
  pyt['13-ajouter-ou-soustraire'] = g3.s + g4.s + texte(160, 215, '?', { c: HYP, taille: 58 }) + texte(758, 250, '?', { c: OPP, taille: 58 }) +
    textes([[180, 410, 'hypoténuse ?'], [590, 410, 'autre côté ?']], { taille: 40 }) + etiquette(180, 500, 290, 'j’ajoute', HYP, ciel, 44) + etiquette(590, 500, 290, 'je soustrais', OPP, peche, 44);
  pyt['14-raccourci'] = `<path d="M150 70H550V370H150Z" fill="#dcefd9"/>` + ligne(150, 370, 550, 70, HYP, 11) + ligne(150, 370, 550, 370, OPP, 11) + ligne(550, 370, 550, 70, OPP, 11) + droitEn([550, 370], [150, 370], [550, 70]) +
    texte(350, 425, '40 m', { c: OPP, taille: 44 }) + texte(575, 235, '30 m', { c: OPP, ancre: 'start', taille: 44 }) + texte(315, 200, '50 m', { c: HYP, ancre: 'end', taille: 44 }) +
    texte(400, 500, 'par les bords : 40 + 30 = 70 m', { c: OPP, taille: 42 }) + texte(400, 565, 'en diagonale : 50 m', { c: HYP, taille: 42 });

  // Utiliser.
  const z = 5.2, L = 88 * z, Hh = 50 * z;
  pyt['15-ecran'] = cadre(130, 40, r(L + 28), Hh + 28, encre, 'none', 14) + cadre(144, 54, r(L), Hh, '#f4f8ff', 'none', 0) + `<path d="M330 328H418V350H330Z" fill="${encre}"/>` + ligne(144, 54 + Hh, 144 + L, 54, HYP, 10) +
    texte(372, 400, '88 cm', { c: ADJ, taille: 44 }) + texte(630, 200, '50 cm', { c: OPP, ancre: 'start', taille: 44 }) + texte(330, 170, '?', { c: HYP, taille: 60 }) + textes([[652, 345, 'A'], [652, 75, 'B'], [105, 345, 'C']], { taille: 44 }) +
    texte(400, 480, '88² + 50² = 10 244', { taille: 44 }) + texte(400, 555, `√10 244 ≈ <tspan fill="${HYP}">101 cm</tspan>`, { taille: 48 });
  const m = 84, w = 1.3 * m, ae = (Math.acos(1.3 / 5) * 180) / Math.PI;
  pyt['16-echelle'] = cadre(r(330 + w + 5), 60, 40, 440, '#d9dee6', 'none', 0) + sol(505) + triangle(330, 500, ae, w, { marque: false }).s + texte(350, 260, '5 m', { c: HYP, ancre: 'end', taille: 46 }) + texte(385, 560, '1,3 m', { c: ADJ, taille: 46 }) +
    texte(408, 425, '?', { c: OPP, taille: 52 }) + textes([[650, 300, '5² − 1,3²'], [650, 355, '= 23,31'], [650, 410, '√23,31']], { taille: 44 }) + texte(650, 470, '≈ 4,8 m', { c: OPP, taille: 46 });
  pyt['17-rediger'] = cahier([['ABC est rectangle en A.'], ['D’après le théorème de Pythagore :', encre, 36], ['BC² = AB² + AC²'], ['BC² = 50² + 88² = 10 244'], ['BC = √10 244'], ['BC ≈ 101 cm', HYP]]);
  t = triangle(150, 370, A37, 410, { marque: false });
  pyt['18-controler'] = t.s + texte(355, 425, '8', { c: ADJ, taille: 48 }) + texte(590, 230, '6', { c: OPP, taille: 48 }) + texte(330, 190, '10', { c: HYP, ancre: 'end', taille: 48 }) +
    texte(400, 495, `<tspan fill="${HYP}">10</tspan> &gt; <tspan fill="${ADJ}">8</tspan> et <tspan fill="${HYP}">10</tspan> &gt; <tspan fill="${OPP}">6</tspan>`, { taille: 46 }) + texte(400, 565, `<tspan fill="${HYP}">10</tspan> &lt; <tspan fill="${ADJ}">8</tspan> + <tspan fill="${OPP}">6</tspan>`, { taille: 46 });
  const n = 92, S = [220, 385], S4 = [220 + 4 * n, 385], S3 = [220, 385 - 3 * n];
  const noeuds = [...[0, 1, 2, 3].map((i) => entre(S, S4, i / 4)), ...[0, 1, 2, 3, 4].map((i) => entre(S4, S3, i / 5)), ...[0, 1, 2].map((i) => entre(S3, S, i / 3))];
  pyt['19-reciproque'] = forme([S, S4, S3], '#fff', '#a98a6b', 9) + droitEn(S, S4, S3, 34) + noeuds.map((p) => `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="12" fill="${encre}"/>`).join('') +
    textes([[404, 445, '4'], [170, 262, '3'], [445, 220, '5']], { taille: 50 }) + texte(400, 530, '3² + 4² = 25 = 5²', { taille: 50 });
  const T = parCotes([180, 330], 8, 5, 6, 55);
  pyt['20-pas-rectangle'] = cotes(T, HYP, ADJ, OPP, 10) + surCote(T[0], T[2], 34, '5', { c: ADJ, taille: 48 }) + surCote(T[2], T[1], 36, '6', { c: OPP, taille: 48 }) + texte(400, 388, '8', { c: HYP, taille: 48 }) +
    textes([[210, 470, '8² = 64'], [570, 470, '5² + 6² = 61']], { taille: 44 }) + texte(400, 555, '64 ≠ 61 : pas d’angle droit', { taille: 46 });
  pyt['21-verifier-un-angle'] = `<path d="M180 40H220V430H690V470H180Z" fill="#d9dee6"/>` + forme([[220, 430], [540, 430], [220, 190]], '#fff') + ligne(220, 430, 540, 430, ADJ, 10) + ligne(220, 430, 220, 190, OPP, 10) + ligne(220, 190, 540, 430, HYP, 10) +
    texte(380, 525, '80 cm', { c: ADJ, taille: 44 }) + texte(165, 325, '60 cm', { c: OPP, ancre: 'end', taille: 42 }) + texte(405, 290, '100 cm ?', { c: HYP, ancre: 'start', taille: 44 }) + texte(490, 110, '60² + 80² = 100²', { taille: 44 });
}

// ---------------------------------------------------------------- Leçon « Le théorème de Thalès »
const tha = {};
{
  /** Triangle ABC et droite (MN) : A, directions et longueurs de [AB] et [AC], rapports km et kn (négatifs pour le papillon). */
  const figure = (A, aB, lB, aC, lC, km, kn = km, o = {}) => {
    const B = vers(A, lB, aB), C = vers(A, lC, aC), M = entre(A, B, km), N = entre(A, C, kn);
    const { cAB = encre, cAC = encre, cP = OPP, ep = 8 } = o;
    const s = forme([A, B, C]) + forme([A, M, N], '#dbe7f8') + ligne(...(km < 0 ? M : A), ...B, cAB, ep) + ligne(...(kn < 0 ? N : A), ...C, cAC, ep) + ligne(...B, ...C, cP, ep + 2) + ligne(...M, ...N, cP, ep + 2);
    return { s, A, B, C, M, N };
  };
  const noms = (f, d, taille = 42) => textes(['A', 'B', 'C', 'M', 'N'].map((k) => [f[k][0] + d[k][0], f[k][1] + d[k][1], k]), { taille });
  /** Longueur qui rend [BC] horizontal : même hauteur de descente pour les deux côtés. */
  const long = (h, a) => h / Math.abs(Math.sin(rad(a)));
  /** Fraction posée ; c colore les deux termes. */
  const fraction = (x, y, a, b, c = encre, taille = 44, l = 80) => textes([[x, y - 18, a], [x, y + taille * 0.72 + 14, b]], { c, taille }) + ligne(x - l / 2, y, x + l / 2, y, encre, 5);
  const signes = (liste, y, taille = 44) => textes(liste.map(([x, t = '=']) => [x, y + taille * 0.33, t]), { taille });
  const D = { A: [0, -22], B: [-30, 20], C: [30, 20], M: [-32, 8], N: [32, 8] };

  const e = 32, p1 = parCotes([50, 330], 6, 4, 5, e), p2 = parCotes([350, 330], 12, 8, 10, e), aP = (Math.acos(2.25 / 4) * 180) / Math.PI;
  const trio = (p, l) => cotes(p, OPP, HYP, ADJ) + surCote(p[0], p[2], 34, l[0], { c: HYP }) + surCote(p[2], p[1], 34, l[1], { c: ADJ }) + texte((p[0][0] + p[1][0]) / 2, 390, l[2], { c: OPP, taille: 44 });
  tha['01-agrandissement'] = trio(p1, ['4', '5', '6']) + trio(p2, ['8', '10', '12']) + secteur(...p1[0], 0, aP, 34) + secteur(...p2[0], 0, aP, 34) + texte(146, 110, '× 2', { taille: 54 }) + fleche(205, 95, 370, 95) +
    texte(400, 490, 'longueurs : × 2', { taille: 46 }) + texte(400, 560, 'angles : les mêmes', { c: ANGLE, taille: 46 });
  const q1 = parCotes([80, 360], 4, 3, 3.5, 34), q2 = parCotes([360, 360], 10, 7.5, 8.75, 34);
  tha['02-coefficient'] = cotes(q1, OPP, pale, pale) + cotes(q2, OPP, pale, pale) + textes([[148, 420, '4 cm'], [530, 420, '10 cm']], { c: OPP, taille: 44 }) + fleche(170, 100, 390, 100) + texte(280, 72, '× 2,5', { taille: 46 }) + fleche(390, 205, 170, 205) + texte(280, 180, '× 0,4', { taille: 46 }) +
    texte(400, 510, '10 ÷ 4 = 2,5', { taille: 46 }) + texte(400, 570, '4 ÷ 10 = 0,4', { taille: 46 });
  const f3 = 27, d1 = parCotes([45, 360], 4, 3, 5, f3), d2 = parCotes([235, 360], 8, 6, 10, f3), d3 = parCotes([555, 360], 7, 6, 8, f3), a3 = (Math.acos(0.25) * 180) / Math.PI;
  const lab = (p, l) => textes([[(p[0][0] + p[1][0]) / 2, 410, l[0]], [(p[0][0] + p[2][0]) / 2 - 22, (p[0][1] + p[2][1]) / 2 + 12, l[1]], [(p[1][0] + p[2][0]) / 2 + 28, (p[1][1] + p[2][1]) / 2 - 8, l[2]]], { taille: 36 });
  tha['03-multiplier'] = cotes(d1, encre, encre, encre, 7) + cotes(d2, ADJ, ADJ, ADJ, 7) + cotes(d3, OPP, OPP, OPP, 7) + droitEn(d1[0], d1[1], d1[2], 20) + droitEn(d2[0], d2[1], d2[2], 24) + secteur(...d3[0], 0, a3, 44, OPP, peche) +
    lab(d1, ['4', '3', '5']) + lab(d2, ['8', '6', '10']) + lab(d3, ['7', '6', '8']) + texte(100, 100, 'départ') + etiquette(343, 490, 200, '× 2', ADJ, menthe, 46) + etiquette(650, 490, 200, '+ 3', OPP, peche, 46) + textes([[343, 570, 'même forme'], [650, 570, 'autre forme']], { taille: 36 });
  let f = figure([400, 80], 235, long(350, 235), 302, long(350, 302), 0.5);
  tha['04-triangles-emboites'] = f.s + noms(f, D, 46) + texte(400, 545, '(MN) // (BC)', { c: OPP, taille: 54 });
  // Les deux triangles séparés : un côté et son correspondant ont la même couleur.
  const petit = [[190, 190], vers([190, 190], long(130, 235), 235), vers([190, 190], long(130, 302), 302)], grand = [[560, 90], vers([560, 90], long(260, 235), 235), vers([560, 90], long(260, 302), 302)];
  const bout = ([A, B, C], b, c) => [[A[0], A[1] - 18, 'A'], [B[0] - 26, B[1] + 22, b], [C[0] + 26, C[1] + 22, c]];
  tha['05-cotes-correspondants'] = [petit, grand].map(([A, B, C]) => cotes([B, C, A], OPP, HYP, ADJ, 10)).join('') + textes([...bout(petit, 'M', 'N'), ...bout(grand, 'B', 'C')], { taille: 44 }) +
    texte(150, 500, 'AM et AB', { c: HYP, taille: 44 }) + texte(400, 500, 'AN et AC', { c: ADJ, taille: 44 }) + texte(650, 500, 'MN et BC', { c: OPP, taille: 44 });

  // Le théorème.
  const couleurs = { cAB: HYP, cAC: ADJ };
  f = figure([410, 60], 221, long(260, 221), 318, long(260, 318), 0.45, 0.45, couleurs);
  tha['06-theoreme'] = f.s + noms(f, { ...D, A: [0, -14], M: [-32, 0], N: [32, 0] }) + fraction(200, 480, 'AM', 'AB', HYP, 54, 100) + fraction(400, 480, 'AN', 'AC', ADJ, 54, 100) + fraction(600, 480, 'MN', 'BC', OPP, 54, 100) + signes([[300], [500]], 480, 54);
  tha['07-petit-sur-grand'] = cadre(30, 130, 740, 130, '#dbe7f8') + cadre(30, 320, 740, 130, fondTriangle) + textes([[50, 210, 'petit triangle'], [50, 400, 'grand triangle']], { ancre: 'start', taille: 32 }) +
    [[370, 'AM', 'AB', HYP], [535, 'AN', 'AC', ADJ], [700, 'MN', 'BC', OPP]].map(([x, a, b, c]) => textes([[x, 215, a], [x, 405, b]], { c, taille: 56 }) + ligne(x - 46, 290, x + 46, 290, encre, 6)).join('') + signes([[452], [617]], 290, 50);
  /** Noms des points quand des longueurs entourent la figure : M et N passent sous le petit côté. */
  const nomsDedans = (F, d = 17) => textes([[F.A[0], F.A[1] - 14, 'A'], [F.B[0] - 28, F.B[1] + 26, 'B'], [F.C[0] + 28, F.C[1] + 26, 'C'], [F.M[0] + d, F.M[1] + 44, 'M'], [F.N[0] - d, F.N[1] + 44, 'N']], { taille: 38 });
  // Longueurs chiffrées : [AB] mesuré à l'extérieur, [AM] contre le trait.
  const chiffre = (A, [ab, ac, bc], h, k, l) => {
    // Les trois côtés fixent les angles : le dessin garde les proportions des nombres écrits.
    const angle = (x, y, z) => (Math.acos((x * x + y * y - z * z) / (2 * x * y)) * 180) / Math.PI;
    const aB = 180 + angle(ab, bc, ac), aC = 360 - angle(ac, bc, ab);
    const F = figure(A, aB, long(h, aB), aC, long(h, aC), k, k, { cAB: HYP, cAC: pale });
    return { F, s: F.s + nomsDedans(F, 12) + surCote(F.M, F.A, 30, l.AM, { c: HYP }) + mesure(F.B, F.A, 78, l.AB, HYP) + texte((F.M[0] + F.N[0]) / 2, F.M[1] - 13, l.MN, { c: OPP, taille: 40 }) + texte((F.B[0] + F.C[0]) / 2, F.B[1] + 54, l.BC, { c: OPP, taille: 46 }) };
  };
  tha['08-grand-cote'] = chiffre([370, 70], [8, 9, 12], 270, 1 / 4, { AM: '2', AB: '8', MN: '3', BC: '?' }).s + texte(400, 485, '8 ÷ 2 = 4', { c: HYP, taille: 46 }) + texte(400, 555, 'BC = 3 × 4 = 12', { c: OPP, taille: 48 });
  tha['09-produit-en-croix'] = ligne(300, 110, 474, 267, pale, 10) + ligne(300, 290, 500, 110, HYP, 10) + [[250, '4', '10'], [550, '6', 'BC']].map(([x, a, b]) => textes([[x, 135, a], [x, 305, b]], { taille: 70 }) + ligne(x - 60, 190, x + 60, 190, encre, 7)).join('') +
    `<circle cx="400" cy="200" r="36" fill="#fff"/>` + texte(400, 222, '=', { taille: 64 }) + texte(400, 440, `BC = <tspan fill="${HYP}">10 × 6</tspan> ÷ 4`, { taille: 54 }) + texte(400, 535, 'BC = 15', { c: OPP, taille: 58 });
  tha['10-petit-cote'] = chiffre([430, 55], [12, 10, 8], 390, 0.25, { AM: '3', AB: '12', MN: '?', BC: '8' }).s + texte(400, 572, 'MN = 3 × 8 ÷ 12 = 2', { c: OPP, taille: 48 });
  f = figure([420, 60], 235, long(340, 235), 300, long(340, 300), 1 / 3, 1 / 3, { cAB: HYP, cAC: pale, cP: gris });
  tha['11-longueur-entiere'] = f.s + textes([[420, 44, 'A'], [f.B[0] - 28, f.B[1] + 24, 'B'], [f.M[0] + 26, f.M[1] + 42, 'M']], { taille: 42 }) + surCote(f.M, f.A, 32, '2', { c: HYP }) + surCote(f.B, f.M, 32, '4', { c: HYP }) + mesure(f.B, f.A, 84, 'AB', HYP, 42) +
    texte(400, 510, 'AB = 2 + 4 = 6', { c: HYP, taille: 50 });
  // Papillon : A entre les deux parallèles ; AB = AC = 6 et BC = 8.
  const aPap = (Math.acos(4 / 6) * 180) / Math.PI;
  f = figure([400, 190], 180 + aPap, long(220, aPap), 360 - aPap, long(220, aPap), -0.5, -0.5, couleurs);
  tha['12-papillon'] = f.s + textes([[400, 250, 'A'], [f.B[0] - 28, f.B[1] + 16, 'B'], [f.C[0] + 28, f.C[1] + 16, 'C'], [f.M[0] + 32, f.M[1] + 12, 'M'], [f.N[0] - 32, f.N[1] + 12, 'N']], { taille: 44 }) +
    surCote(f.A, f.M, -34, '3', { c: HYP }) + surCote(f.B, f.A, 34, '6', { c: HYP }) + texte(400, 62, '4', { c: OPP, taille: 46 }) + texte(400, 466, '?', { c: OPP, taille: 54 }) + texte(400, 555, '6 ÷ 3 = 2, donc BC = 4 × 2 = 8', { taille: 42 });

  // Utiliser. Échelle de l'arbre : 50 px par mètre.
  const px = 50, X = 70, Y = 460, xb = X + 1.5 * px, xa = X + 12 * px, ya = Y - 8 * px;
  tha['13-ombre-arbre'] = `<ellipse cx="${xa}" cy="${ya + 120}" rx="76" ry="120" fill="#cfe6cd"/>` + `<path d="M${xa - 8} ${ya + 100}H${xa + 8}V${Y}H${xa - 8}Z" fill="#a98a6b"/>` + sol(Y) + ligne(X, Y, xa, ya, '#d99a00', 6, '16 12') + ligne(xb, Y, xb, Y - px, OPP, 10) + ligne(xa, Y, xa, ya, OPP, 8) + ligne(X, Y, xb, Y, ADJ, 10) +
    texte(xb - 50, Y - 72, '1 m', { c: OPP, taille: 40 }) + texte(108, 510, '1,5 m', { c: ADJ, taille: 38 }) + fleche(370, 540, X, 540, ADJ) + fleche(370, 540, xa, 540, ADJ) + texte(370, 588, '12 m', { c: ADJ, taille: 42 }) + texte(xa + 30, 395, '?', { c: OPP, ancre: 'start', taille: 58 }) +
    texte(270, 110, '12 ÷ 1,5 = 8', { c: ADJ, taille: 46 }) + texte(270, 175, '1 m × 8 = 8 m', { c: OPP, taille: 46 });
  const o1 = figure([200, 90], 240, long(260, 240), 300, long(260, 300), 0.5), o2 = figure([600, 90], 240, long(260, 240), 300, long(260, 300), 0.35, 0.68);
  tha['14-parallelisme'] = o1.s + o2.s + textes([[200, 420, 'parallèles'], [600, 420, 'pas parallèles']], { taille: 42 }) + etiquette(200, 505, 280, 'Thalès', ADJ, menthe, 44) + etiquette(600, 505, 320, 'pas Thalès', OPP, peche, 44);
  tha['15-rediger'] = cahier([['M est sur [AB], N est sur [AC].', encre, 38], ['(MN) et (BC) sont parallèles.', encre, 38], ['D’après le théorème de Thalès :', encre, 38], ['AM ÷ AB = AN ÷ AC = MN ÷ BC', encre, 38], ['4 ÷ 10 = 6 ÷ BC'], ['BC = 10 × 6 ÷ 4'], ['BC = 15 cm', OPP]]);
  const deuxRapports = (A, aB, aC, uu, l) => {
    const F = figure(A, aB, l.AB * uu, aC, l.AC * uu, l.AM / l.AB, l.AN / l.AC, couleurs);
    return F.s + nomsDedans(F) + surCote(F.M, F.A, 28, String(l.AM), { c: HYP, taille: 40 }) + mesure(F.B, F.A, 72, String(l.AB), HYP) + surCote(F.A, F.N, 28, String(l.AN), { c: ADJ, taille: 40 }) + mesure(F.A, F.C, 72, String(l.AC), ADJ);
  };
  tha['16-reciproque'] = deuxRapports([360, 60], 240, 310, 46, { AM: 2, AB: 6, AN: 3, AC: 9 }) + texte(400, 510, `<tspan fill="${HYP}">2 ÷ 6</tspan> = <tspan fill="${ADJ}">3 ÷ 9</tspan>`, { taille: 50 }) + texte(400, 575, '(MN) // (BC)', { c: OPP, taille: 48 });
  tha['17-pas-paralleles'] = deuxRapports([360, 60], 240, 310, 41, { AM: 3, AB: 6, AN: 4, AC: 10 }) + texte(400, 510, `<tspan fill="${HYP}">3 ÷ 6 = 0,5</tspan> et <tspan fill="${ADJ}">4 ÷ 10 = 0,4</tspan>`, { taille: 42 }) + texte(400, 575, 'pas parallèles', { c: OPP, taille: 46 });
  tha['18-controler'] = chiffre([350, 60], [10, 12, 15], 300, 0.4, { AM: '4', AB: '10', MN: '6', BC: '15' }).s + texte(400, 510, '10 est plus grand que 4,', { c: HYP, taille: 42 }) + texte(400, 570, 'donc BC est plus grand que 6.', { c: OPP, taille: 42 });
  const bb = 160, xx = 80, yy = 390;
  tha['19-vers-la-trigonometrie'] = [3, 2, 1].map((i) => triangle(xx, yy, A37, i * bb, { hyp: gris, adj: ADJ, ep: 8, rayon: 60, k: 20, fond: ['#dbe7f8', '#e8effa', fondTriangle][i - 1] }).s).join('') +
    textes([1, 2, 3].map((i) => [xx + i * bb - 26, yy - i * 60 + 24, String(3 * i)]), { c: OPP, taille: 40 }) + [1, 2, 3].map((i) => fleche(xx + (i * bb) / 2, 382 + i * 44, xx, 382 + i * 44, ADJ) + fleche(xx + (i * bb) / 2, 382 + i * 44, xx + i * bb, 382 + i * 44, ADJ)).join('') +
    textes([1, 2, 3].map((i) => [xx + i * bb + 32, 396 + i * 44, String(4 * i)]), { c: ADJ, taille: 40 }) + texte(400, 582, '3 ÷ 4 = 6 ÷ 8 = 9 ÷ 12 = 0,75', { taille: 44 });
}

// ---------------------------------------------------------------- Leçon « La trigonométrie pour résoudre » (2de)
const res = {};
const herbe = '#e4f3e1';
{
  let t = triangle(50, 340, 38, 290, { marque: false });
  const q = parCotes([440, 340], 8, 6, 6.5, 38);
  res['01-chercher-un-angle-droit'] = t.s + cotes(q, gris, gris, gris) + ligne(...q[2], q[2][0], 340, OPP, 6, '12 12') + textes([[195, 420, 'un angle droit'], [592, 420, 'pas d’angle droit']], { taille: 38 }) + etiquette(195, 510, 280, 'je calcule', ADJ, menthe, 42) + etiquette(592, 510, 280, 'je découpe', OPP, peche, 42);
  t = triangle(240, 270, A37, 300);
  res['02-trois-rapports'] = t.s + texte(205, 285, 'A', { c: ANGLE, taille: 46 }) + texte(390, 322, 'adjacent', { c: ADJ }) + texte(562, 175, 'opposé', { c: OPP, ancre: 'start' }) + texte(360, 140, 'hypoténuse', { c: HYP, ancre: 'end' }) +
    [['cos', ADJ, 'adjacent', HYP, 'hypoténuse'], ['sin', OPP, 'opposé', HYP, 'hypoténuse'], ['tan', OPP, 'opposé', ADJ, 'adjacent']].map(([f, a, b, c, d], i) => texte(400, 405 + i * 74, `${f} A = <tspan fill="${a}">${b}</tspan> ÷ <tspan fill="${c}">${d}</tspan>`, { taille: 42 })).join('');
  res['03-choisir-l-outil'] = [['2 côtés, je veux le 3e', 'Pythagore', HYP, ciel], ['1 côté et 1 angle aigu', 'cos, sin, tan', ADJ, menthe], ['2 côtés, je veux un angle', 'cos⁻¹, sin⁻¹, tan⁻¹', ANGLE, fondAngle], ['droites parallèles', 'Thalès', OPP, peche]]
    .map(([a, b, c, f], i) => etiquette(225, 110 + i * 130, 410, a, gris, fondTriangle, 31) + fleche(442, 110 + i * 130, 492, 110 + i * 130) + etiquette(642, 110 + i * 130, 286, b, c, f, 30)).join('');
  const ox = 90, oy = 440, un = 66, pt = (x, y) => [ox + x * un, oy - y * un];
  res['04-pente-et-angle'] = Array.from({ length: 6 }, (_, i) => ligne(...pt(i + 1, 0), ...pt(i + 1, 5.6), '#e3e8ef', 3) + (i < 5 ? ligne(...pt(0, i + 1), ...pt(6, i + 1), '#e3e8ef', 3) : '')).join('') + fleche(...pt(-0.4, 0), ...pt(6.5, 0), gris) + fleche(...pt(0, -0.4), ...pt(0, 6), gris) +
    secteur(...pt(0, 1), 0, A37, 80) + ligne(...pt(-0.6, 0.55), ...pt(5.8, 5.35), HYP, 9) + ligne(...pt(0, 1), ...pt(4, 1), ADJ, 9) + ligne(...pt(4, 1), ...pt(4, 4), OPP, 9) + droitEn(pt(4, 1), pt(0, 1), pt(4, 4), 24) +
    texte(...pt(2, 0.35), '4', { c: ADJ, taille: 44 }) + texte(pt(4, 0)[0] + 26, pt(0, 2.4)[1], '3', { c: OPP, taille: 44 }) + texte(645, 200, 'pente = 3 ÷ 4', { taille: 40 }) + texte(645, 260, '= 0,75', { taille: 40 }) + texte(645, 360, 'tan⁻¹(0,75)', { taille: 40 }) + texte(645, 425, '≈ 36,9°', { c: ANGLE, taille: 48 });
  t = triangle(70, 370, 45, 260, { marque: false });
  res['05-valeur-exacte'] = t.s + texte(200, 425, '1', { c: ADJ, taille: 46 }) + texte(355, 255, '1', { c: OPP, taille: 46 }) + texte(170, 215, '√2', { c: HYP, ancre: 'end', taille: 52 }) + textes([[600, 110, 'valeur exacte'], [600, 330, 'valeur approchée']], { taille: 38 }) + etiquette(600, 190, 230, '√2', ADJ, menthe, 54) + etiquette(600, 410, 230, '1,414', OPP, peche, 50) + texte(400, 545, '√2 ≈ 1,414', { taille: 50 });
  res['06-methode'] = cahier([['1. Je dessine et je code.'], ['2. Je repère un angle droit.'], ['3. Je choisis l’outil.'], ['4. Je calcule, sans arrondir.'], ['5. Je contrôle et je conclus.']]);

  // Des égalités toujours vraies.
  res['07-cos-carre'] = texte(400, 130, 'cos² A = (cos A)²', { taille: 58 }) + etiquette(205, 270, 330, 'cos 60° = 0,5', ADJ, menthe, 42) + fleche(385, 270, 440, 270) + etiquette(610, 270, 320, 'cos² 60° = 0,25', ADJ, menthe, 38) + texte(400, 440, 'à ne pas confondre avec', { taille: 38 }) + texte(400, 510, 'cos(A²)', { c: OPP, taille: 54 });
  t = triangle(190, 380, 35, 390);
  const unite = t.s + texte(150, 395, 'A', { c: ANGLE, taille: 46 }) + texte(365, 220, '1', { c: HYP, taille: 50 }) + texte(385, 435, 'cos A', { c: ADJ, taille: 46 }) + texte(605, 260, 'sin A', { c: OPP, ancre: 'start', taille: 46 });
  res['08-somme-des-carres'] = unite + texte(400, 545, `<tspan fill="${ADJ}">cos² A</tspan> + <tspan fill="${OPP}">sin² A</tspan> = 1`, { taille: 58 });
  res['09-demonstration'] = cahier([['ABC est rectangle en B.'], ['AB² + BC² = AC²'], ['Je divise tout par AC² :'], ['(AB ÷ AC)² + (BC ÷ AC)² = 1', encre, 40], ['cos² A + sin² A = 1', ADJ]]);
  t = triangle(90, 420, (Math.acos(0.6) * 180) / Math.PI, 240);
  res['10-de-cos-a-sin'] = t.s + texte(55, 435, 'A', { c: ANGLE, taille: 46 }) + texte(185, 245, '1', { c: HYP, taille: 48 }) + texte(210, 478, '0,6', { c: ADJ, taille: 46 }) + texte(352, 280, '?', { c: OPP, ancre: 'start', taille: 54 }) +
    textes([[600, 150, 'sin² A = 1 − 0,6²'], [600, 230, 'sin² A = 1 − 0,36'], [600, 310, 'sin² A = 0,64']], { taille: 40 }) + texte(600, 410, 'sin A = 0,8', { c: OPP, taille: 52 });
  res['11-tangente-quotient'] = unite + texte(400, 545, `tan A = <tspan fill="${OPP}">sin A</tspan> ÷ <tspan fill="${ADJ}">cos A</tspan>`, { taille: 56 });
  t = triangle(150, 400, 35, 460, { adj: ADJ, opp: OPP, rayon: 105 });
  res['12-angles-complementaires'] = t.s + secteur(t.C[0], t.C[1], 215, 270, 85) + ligne(150, 400, ...t.C, HYP, 9) + ligne(...t.C, t.C[0], 400, OPP, 9) + texte(275, 385, '35°', { c: ANGLE, ancre: 'start', taille: 40 }) + texte(632, 130, '55°', { c: ANGLE, ancre: 'start', taille: 40 }) + texte(400, 475, 'cos 35° = sin 55°', { taille: 50 }) + texte(400, 550, '35° + 55° = 90°', { c: ANGLE, taille: 46 });
  res['13-carre-coupe'] = cadre(90, 90, 290, 290, '#fff', gris, 0) + triangle(90, 380, 45, 290, { rayon: 70 }).s + texte(235, 435, '1', { c: ADJ, taille: 46 }) + texte(408, 250, '1', { c: OPP, taille: 46 }) + texte(215, 210, '√2', { c: HYP, ancre: 'end', taille: 48 }) + texte(172, 358, '45°', { c: ANGLE, ancre: 'start', taille: 36 }) +
    textes([[610, 170, 'cos 45°'], [610, 235, '= 1/√2'], [610, 300, '= √2/2']], { taille: 46 }) + texte(400, 545, 'cos 45° = sin 45° = √2/2', { taille: 46 });
  const E = [70, 420], L = 330, hE = L * Math.sin(rad(60));
  res['14-equilateral-coupe'] = forme([E, [E[0] + L, E[1]], [E[0] + L / 2, E[1] - hE]], '#fff', gris, 6) + triangle(...E, 60, L / 2, { rayon: 55, k: 22 }).s + secteur(E[0] + L / 2, E[1] - hE, 240, 270, 90) + ligne(...E, E[0] + L / 2, E[1] - hE, HYP, 9) + ligne(E[0] + L / 2, E[1] - hE, E[0] + L / 2, E[1], OPP, 9) + texte(135, 262, '1', { c: HYP, ancre: 'end', taille: 46 }) + texte(152, 475, '1/2', { c: ADJ, taille: 44 }) + texte(248, 330, '√3/2', { c: OPP, ancre: 'start', taille: 40 }) +
    textes([[95, 330, ''], [250, 120, '30°'], [48, 380, '60°']], { c: ANGLE, taille: 34 }) + textes([[610, 170, 'cos 60° = 1/2'], [610, 245, 'sin 60° = √3/2']], { taille: 42 }) + textes([[610, 350, 'cos 30° = √3/2'], [610, 425, 'sin 30° = 1/2']], { taille: 42 }) + texte(400, 560, '1² − (1/2)² = 3/4', { taille: 40 });
  const colonnes = [250, 440, 630], rangee = (y, l, c, tl = 46) => textes(l.map((v, i) => [colonnes[i], y, v]), { c, taille: tl });
  res['15-tableau'] = cadre(60, 70, 680, 105, fondAngle, 'none') + cadre(60, 290, 680, 105, fondTriangle, 'none') + rangee(140, ['30°', '45°', '60°'], ANGLE, 50) + textes([[125, 250, 'cos'], [125, 360, 'sin'], [125, 470, 'tan']], { taille: 44 }) + rangee(250, ['√3/2', '√2/2', '1/2'], ADJ) + rangee(360, ['1/2', '√2/2', '√3/2'], OPP) + rangee(470, ['√3/3', '1', '√3'], encre);

  // Le terrain : AB = 60 m, AC = 45 m, angle A = 50°. Échelle : 8 px par mètre.
  const e = 8, A = [110, 390], B = [110 + 60 * e, 390], C = vers(A, 45 * e, 50), H = [C[0], 390];
  const aB = (Math.atan2(390 - C[1], B[0] - C[0]) * 180) / Math.PI;
  const lettres = (avecH) => textes([[A[0] - 34, 405, 'A'], [B[0] + 34, 405, 'B'], [C[0], C[1] - 18, 'C'], ...(avecH ? [[H[0], 432, 'H']] : [])], { taille: 42 });
  const bords = (cAB = ADJ, cAC = HYP, cBC = gris) => ligne(...A, ...B, cAB, 9) + ligne(...B, ...C, cBC, 9) + ligne(...A, ...C, cAC, 9);
  const angleA = secteur(...A, 0, 50, 70) + texte(A[0] + 80, 368, '50°', { c: ANGLE, ancre: 'start', taille: 36 });
  const haut = ligne(...C, ...H, OPP, 8) + droitEn(H, B, C, 24);
  const dAC = surCote(A, C, 66, '45 m', { c: HYP });
  res['16-le-terrain'] = forme([A, B, C], herbe) + angleA + bords() + lettres() + dAC + texte(350, 450, '60 m', { c: ADJ, taille: 44 }) + surCote(C, B, 40, '?', { taille: 54 }) + texte(400, 545, 'aire ?', { taille: 50 });
  res['17-tracer-une-hauteur'] = forme([A, H, C], ciel) + forme([H, B, C], peche) + bords(gris, gris, gris) + haut + lettres(true) + texte(400, 530, 'deux triangles rectangles', { c: OPP, taille: 48 });
  res['18-calculer-la-hauteur'] = forme([A, H, C], ciel) + forme([H, B, C], '#f7f8fa') + angleA + bords(gris, HYP, pale) + haut + lettres(true) + dAC + texte(H[0] + 20, 290, '?', { c: OPP, ancre: 'start', taille: 54 }) + texte(400, 505, 'CH = 45 × sin 50°', { taille: 46 }) + texte(400, 570, 'CH ≈ 34,5 m', { c: OPP, taille: 48 });
  res['19-aire-du-terrain'] = forme([A, B, C], herbe) + bords(ADJ, gris, gris) + haut + lettres(true) + texte(H[0] + 20, 335, '≈ 34,5 m', { c: OPP, ancre: 'start', taille: 38 }) + texte(480, 445, '60 m', { c: ADJ, taille: 44 }) + texte(400, 515, 'aire = 60 × 45 × sin 50° ÷ 2', { taille: 44 }) + texte(400, 578, 'aire ≈ 1 034 m²', { taille: 46 });
  const c0 = [130, 300], c1 = vers(c0, 420, -8), c2 = vers(c0, 330, 40);
  res['20-formule-de-l-aire'] = forme([c0, c1, c2], herbe) + secteur(...c0, -8, 40, 85) + ligne(...c0, ...c1, ADJ, 10) + ligne(...c0, ...c2, HYP, 10) + ligne(...c1, ...c2, gris, 8) + textes([[90, 312, 'C']], { c: ANGLE, taille: 46 }) + surCote(c0, c1, -42, 'a', { c: ADJ, taille: 50 }) + surCote(c0, c2, 40, 'b', { c: HYP, taille: 50 }) +
    texte(400, 510, `aire = ½ × <tspan fill="${ADJ}">a</tspan> × <tspan fill="${HYP}">b</tspan> × <tspan fill="${ANGLE}">sin C</tspan>`, { taille: 54 });
  const petit = (x, ou) => { const p = parCotes([x, 340], 8, 6, 6.5, 36), a = (Math.acos((64 + 36 - 42.25) / 96) * 180) / Math.PI, b = (Math.acos((64 + 42.25 - 36) / 104) * 180) / Math.PI;
    return forme(p) + (ou ? secteur(...p[0], 0, a, 60) : secteur(...p[1], 180 - b, 180, 60)) + ligne(...p[1], ...p[2], pale, 8) + ligne(...p[0], ...p[1], ADJ, 9) + ligne(...p[0], ...p[2], HYP, 9); };
  res['21-angle-entre-les-cotes'] = petit(60, true) + petit(455, false) + textes([[204, 410, 'angle entre'], [204, 455, 'les deux côtés'], [599, 410, 'angle'], [599, 455, 'ailleurs']], { taille: 36 }) + etiquette(204, 530, 250, 'formule', ADJ, menthe, 42) + etiquette(599, 530, 310, 'pas la formule', OPP, peche, 42);
  res['22-troisieme-cote'] = forme([A, H, C], '#f7f8fa') + forme([H, B, C], ciel) + bords(ADJ, pale, HYP) + haut + lettres(true) + texte((A[0] + H[0]) / 2, 432, '≈ 28,9', { c: ADJ, taille: 36 }) + texte((B[0] + H[0]) / 2 + 10, 432, '≈ 31,1', { c: ADJ, taille: 36 }) + texte(H[0] - 14, 300, '≈ 34,5', { c: OPP, ancre: 'end', taille: 34 }) + surCote(C, B, 40, '?', { c: HYP, taille: 54 }) +
    texte(400, 505, 'BC² = CH² + HB²', { taille: 44 }) + texte(400, 570, 'BC ≈ 46,4 m', { c: HYP, taille: 48 });
  res['23-controler-les-angles'] = forme([A, B, C], herbe) + secteur(...A, 0, 50, 70) + secteur(...B, 180 - aB, 180, 70) + secteur(...C, 230, 360 - aB, 60) + bords(encre, encre, encre) + lettres() + textes([[A[0] + 105, 372, '50°'], [B[0] - 126, 372, '≈ 48°'], [C[0] + 2, C[1] + 104, '≈ 82°']], { c: ANGLE, taille: 38 }) + texte(400, 520, 'A + B + C = 180°', { c: ANGLE, taille: 50 });
  // Tour vue sous 30° puis 45°, 40 m plus près. Échelle : 6 px par mètre.
  const P = [70, 400], Q = [310, 400], hT = 40 / (1 / Math.tan(rad(30)) - 1), F = [310 + hT * 6, 400], S = [F[0], 400 - hT * 6];
  res['24-tour-inaccessible'] = sol(405) + cadre(r(F[0] - 4), r(S[1]), 50, r(hT * 6), '#d9dee6', 'none', 0) + secteur(...P, 0, 30, 85) + secteur(...Q, 0, 45, 60) + ligne(...P, ...S, HYP, 7) + ligne(...Q, ...S, HYP, 7) + ligne(...P, ...Q, ADJ, 10) + ligne(...F, ...S, OPP, 10) + droitEn(F, Q, S, 24) +
    textes([[185, 385, '30°'], [400, 385, '45°']], { c: ANGLE, taille: 34 }) + texte(190, 455, '40 m', { c: ADJ, taille: 44 }) + texte(F[0] + 58, 260, 'h ?', { c: OPP, ancre: 'start', taille: 44 }) + texte(400, 520, 'h ÷ tan 30° − h ÷ tan 45° = 40', { taille: 40 }) + texte(400, 580, 'h ≈ 54,6 m', { c: OPP, taille: 46 });
}

// ---------------------------------------------------------------- Leçon « Le cercle trigonométrique » (1re)
const cer = {}, fct = {}, add = {}, psa = {}, agt = {}, prp = {};
{
  const X = 270, Y = 300, R = 205;
  const M = (a, l = R, x = X, y = Y) => vers([x, y], l, a);
  const point = (p, c = encre, t = 11) => `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="${t}" fill="${c}"/>`;
  /** Cercle de rayon 1, axes et origine. */
  const base = ({ x = X, y = Y, ray = R, fond = '#fbfcfe', o = true, dx = -20 } = {}) => `<circle cx="${x}" cy="${y}" r="${ray}" fill="${fond}" stroke="${encre}" stroke-width="6"/>` + fleche(x - ray - 38, y, x + ray + 45, y, gris) + fleche(x, y + ray + 38, x, y - ray - 45, gris) + (o ? texte(x + dx, y + 36, 'O', { taille: 34 }) : '');
  /** Arc fléché de a1 à a2 degrés ; `ecart` fait grandir le rayon par tour (spirale). */
  const arc = (a1, a2, ray, c, { x = X, y = Y, ecart = 0, ep = 7, pointe = true } = {}) => {
    const n = 72, p = Array.from({ length: n + 1 }, (_, i) => { const a = a1 + ((a2 - a1) * i) / n; return vers([x, y], ray + (ecart * Math.abs(a - a1)) / 360, a); });
    const recul = Math.max(1, Math.ceil(16 / Math.hypot(p[n][0] - p[n - 1][0], p[n][1] - p[n - 1][1]))), [u, v] = [p[n - 3], p[n]], d = Math.atan2(v[1] - u[1], v[0] - u[0]);
    return `<path d="M${p.slice(0, pointe ? n + 1 - recul : n + 1).map((q) => q.map(r).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"/>` + (pointe ? `<path transform="translate(${r(v[0])} ${r(v[1])}) rotate(${r((d * 180) / Math.PI)})" d="M0 0L-28 -15V15Z" fill="${c}"/>` : '');
  };
  /** Point M de l'angle a, avec son abscisse (cosinus) et son ordonnée (sinus). */
  const coord = (a, { rayon = 55, ray = true } = {}) => { const m = M(a);
    return (ray ? secteur(X, Y, Math.min(0, a), Math.max(0, a), rayon) + ligne(X, Y, ...m, HYP, 7) : '') + ligne(...m, m[0], Y, OPP, 5, '10 10') + ligne(...m, X, m[1], ADJ, 5, '10 10') + ligne(X, Y, m[0], Y, ADJ, 11) + ligne(X, Y, X, m[1], OPP, 11) + point(m); };
  const nomM = (a, t = 'M', d = 34, c = encre) => { const p = M(a, R + d); return [p[0], p[1] + 13, t]; };
  const droite = (lignes, y0 = 200, pas = 72) => lignes.map(([t, c = encre, taille = 42], i) => texte(662, y0 + i * pas, t, { c, taille })).join('');

  cer['01-cercle-trigonometrique'] = base() + ligne(X, Y, ...M(50), HYP, 8) + point(M(0)) + point(M(90)) + texte(X + 40, Y - 100, '1', { c: HYP, taille: 48 }) + textes([[X + R + 26, Y + 60, 'I'], [X + 36, Y - R - 16, 'J']], { taille: 42 }) + droite([['centre O'], ['rayon 1', HYP, 48], ['I(1 ; 0)'], ['J(0 ; 1)']], 190);
  cer['02-sens-direct'] = base() + arc(15, 115, R + 64, ADJ, { ep: 9 }) + arc(-15, -115, R + 64, OPP, { ep: 9 }) + point(M(0)) + textes([[660, 160, 'sens direct'], [660, 210, '+']], { c: ADJ, taille: 44 }) + textes([[660, 400, 'sens des'], [660, 448, 'aiguilles'], [660, 500, '−']], { c: OPP, taille: 44 });
  cer['03-du-triangle-au-cercle'] = base() + coord(40) + textes([nomM(40)], { taille: 44 }) + texte(X + 62, Y - 14, '40°', { c: ANGLE, ancre: 'start', taille: 32 }) + texte(X + 75, Y - 85, '1', { c: HYP, taille: 40 }) + droite([['M a pour'], ['coordonnées'], ['cos 40° ≈ 0,77', ADJ, 38], ['sin 40° ≈ 0,64', OPP, 38]], 200, 66);
  cer['04-au-dela-de-90'] = base() + coord(120) + textes([nomM(120)], { taille: 44 }) + texte(X + 40, Y - 45, '120°', { c: ANGLE, ancre: 'start', taille: 36 }) + droite([['cos 120° = −0,5', ADJ, 35], ['sin 120° ≈ 0,87', OPP, 35]], 260, 80);
  cer['05-signes'] = [[ciel, 0], [menthe, 90], [peche, 180], [fondAngle, 270]].map(([f, a]) => { const p = M(a), q = M(a + 90); return `<path d="M${X} ${Y}L${p.map(r)}A${R} ${R} 0 0 0 ${q.map(r)}Z" fill="${f}"/>`; }).join('') + base({ fond: 'none', o: false }) +
    textes([[X + 88, Y - 90, 'cos +'], [X - 88, Y - 90, 'cos −'], [X - 88, Y + 70, 'cos −'], [X + 88, Y + 70, 'cos +']], { c: ADJ, taille: 38 }) + textes([[X + 88, Y - 40, 'sin +'], [X - 88, Y - 40, 'sin +'], [X - 88, Y + 120, 'sin −'], [X + 88, Y + 120, 'sin −']], { c: OPP, taille: 38 }) + droite([['à droite : cos +', ADJ, 34], ['en haut : sin +', OPP, 34]], 270, 80);
  cer['06-bornes'] = base() + coord(55, { rayon: 45 }) + textes([nomM(55)], { taille: 44 }) + textes([[X + R + 28, Y + 42, '1'], [X - R - 32, Y + 42, '−1'], [X + 28, Y - R - 14, '1'], [X + 34, Y + R + 40, '−1']], { taille: 36 }) + droite([['−1 ≤ cos t ≤ 1', ADJ, 38], ['−1 ≤ sin t ≤ 1', OPP, 38], ['cos² t + sin² t', encre, 38], ['= 1', encre, 44]], 200, 74);
  // Grande roue : rayon 60 m, centre à 65 m du sol. Échelle : 3,3 px par mètre.
  const k = 3.3, rr = 60 * k, yc = 285, ys = yc + 65 * k, G = (a) => vers([X, yc], rr, a);
  const roue = ligne(X, yc, X - 150, ys, pale, 12) + ligne(X, yc, X + 150, ys, pale, 12) + `<circle cx="${X}" cy="${yc}" r="${rr}" fill="none" stroke="${encre}" stroke-width="7"/>` + Array.from({ length: 12 }, (_, i) => ligne(X, yc, ...G(i * 30), '#dfe4eb', 4) + point(G(i * 30), gris, 13)).join('') + sol(ys, 30, 520);
  cer['07-grande-roue'] = roue + secteur(X, yc, 0, 30, 70) + ligne(X, yc, ...G(0), gris, 5) + ligne(X, yc, ...G(30), HYP, 7) + ligne(...G(150), ...G(30), ADJ, 5, '12 12') + ligne(...G(30), G(30)[0], yc, OPP, 9) + point(G(30), OPP, 18) + point(G(150), OPP, 18) + texte(X + 78, yc - 12, '30°', { c: ANGLE, ancre: 'start', taille: 30 }) + ligne(X + rr, yc, 512, yc, gris, 4, '8 10') + ligne(500, yc, 500, ys, encre, 6) + ligne(486, yc, 514, yc, encre, 6) + texte(520, 425, '65 m', { taille: 40, ancre: 'start' }) + droite([['65 + 60 × sin 30°', encre, 34], ['= 65 + 60 × 0,5', encre, 34], ['= 95 m', OPP, 50]], 220, 70);

  // Mesurer en radians.
  cer['08-longueur-du-tour'] = base() + arc(0, 180, R, OPP, { ep: 14, pointe: false }) + texte(X + 60, Y - 90, '1', { c: HYP, taille: 44 }) + ligne(X, Y, ...M(45), HYP, 6) + droite([['un demi-tour', OPP, 40], ['π ≈ 3,14', OPP, 48], ['un tour'], ['2π ≈ 6,28', encre, 48]], 180, 78);
  const RD = 180 / Math.PI;
  cer['09-radian'] = base() + secteur(X, Y, 0, RD, 60) + ligne(X, Y, ...M(0), OPP, 12) + ligne(X, Y, ...M(RD), HYP, 7) + arc(0, RD, R, OPP, { ep: 14, pointe: false }) + textes([[X + 120, Y + 44, '1'], [X + R + 22, Y - 95, '1']], { c: OPP, taille: 46 }) + droite([['arc = rayon', OPP, 44], ['1 radian', ANGLE, 50], ['≈ 57,3°', ANGLE, 50]], 230, 84);
  const conv = (y, a, f, b) => etiquette(130, y, 190, a, ANGLE, fondAngle, 50) + fleche(240, y, 555, y) + texte(395, y - 28, f, { taille: 40 }) + etiquette(665, y, 200, b, HYP, ciel, 50);
  cer['10-convertir'] = texte(400, 110, '180° = π radians', { taille: 56 }) + conv(260, '60°', '× π ÷ 180', 'π/3') + conv(440, '45°', '', 'π/4').replace(fleche(240, 440, 555, 440), fleche(555, 440, 240, 440)) + texte(395, 412, '× 180 ÷ π', { taille: 40 });
  const O = [90, 510], RQ = 390, qa = [[0, '0'], [30, 'π/6 = 30°'], [45, 'π/4 = 45°'], [60, 'π/3 = 60°'], [90, 'π/2 = 90°']];
  const quart = `<path d="M${O}L${O[0] + RQ} ${O[1]}A${RQ} ${RQ} 0 0 0 ${O[0]} ${O[1] - RQ}Z" fill="#fbfcfe" stroke="${encre}" stroke-width="6"/>`;
  cer['11-angles-a-connaitre'] = quart + qa.map(([a]) => ligne(...O, ...vers(O, RQ, a), HYP, 5) + point(vers(O, RQ, a))).join('') + textes(qa.map(([a, t]) => { const p = vers(O, RQ + 24, a); return [p[0], p[1] + (a === 90 ? -4 : 12), t]; }), { c: ANGLE, ancre: 'start', taille: 40 });
  cer['12-longueur-d-arc'] = roue + secteur(X, yc, 0, 60, 60) + ligne(X, yc, ...G(0), HYP, 8) + ligne(X, yc, ...G(60), HYP, 8) + arc(0, 60, rr, OPP, { y: yc, ep: 15, pointe: false }) + texte(X + 105, yc + 42, '60 m', { c: HYP, taille: 38 }) + texte(X + 62, yc - 28, 'π/3', { c: ANGLE, ancre: 'start', taille: 38 }) + droite([['arc = 60 × π/3', encre, 36], ['= 20π', encre, 44], ['≈ 62,8 m', OPP, 50]], 220, 78);
  // Droite numérique tangente en I, enroulée sur le cercle.
  const xe = 250, re = 165, t = 1.3, xi = xe + re, Me = vers([xe, 330], re, t * RD);
  cer['13-enroulement'] = base({ x: xe, y: 330, ray: re }) + ligne(xi, 560, xi, 50, gris, 6) + [-1, 0, 1].map((n) => ligne(xi - 12, 330 - n * re, xi + 12, 330 - n * re, encre, 6)).join('') + ligne(xi, 330, xi, 330 - t * re, OPP, 12) + arc(0, t * RD, re, OPP, { x: xe, y: 330, ep: 12, pointe: false }) + point([xi, 330 - t * re], OPP, 13) + point(Me, OPP, 13) +
    textes([[xi + 34, 384, '0'], [xi + 34, 330 - re + 14, '1'], [xi + 40, 330 + re + 14, '−1'], [xi - 24, 318, 'I']], { taille: 36 }) + textes([[xi + 34, 330 - t * re - 6, 't'], [Me[0] - 6, Me[1] - 24, 'M']], { c: OPP, taille: 48 }) + textes([[650, 270, 'même'], [650, 325, 'longueur']], { c: OPP, taille: 44 });
  cer['14-nombre-negatif'] = base() + secteur(X, Y, -60, 0, 60) + arc(-9, -60, R + 30, OPP, { ep: 9 }) + ligne(X, Y, ...M(-60), HYP, 7) + point(M(0)) + point(M(-60)) + textes([nomM(-72, 'M', 42)], { taille: 44 }) + droite([['t = −π/3', OPP, 48], ['on tourne dans', encre, 36], ['l’autre sens', encre, 36]], 250, 70);
  cer['15-tours-complets'] = base() + arc(0, 410, 80, ADJ, { ecart: 48 }) + arc(0, 50, 48, OPP) + ligne(X, Y, ...M(50), HYP, 6) + point(M(50)) + textes([nomM(50)], { taille: 46 }) + droite([['t', OPP, 50], ['t + 2π', ADJ, 50], ['même point M', encre, 38]], 220, 84);
  cer['16-grand-nombre'] = base() + arc(0, 510, 62, ADJ, { ecart: 48 }) + ligne(X, Y, ...M(150), HYP, 6) + point(M(150)) + textes([nomM(150)], { taille: 46 }) + droite([['17π/6', ADJ, 48], ['= 12π/6 + 5π/6', encre, 34], ['= 2π + 5π/6', encre, 38], ['point de 5π/6', ADJ, 38]], 190, 76);
  cer['17-mode-radian'] = texte(205, 110, 'radian', { c: ADJ, taille: 46 }) + texte(595, 110, 'degré', { c: OPP, taille: 46 }) + ecran(40, 150, 330, 'cos(π÷3)', '0,5', ADJ) + ecran(430, 150, 330, 'cos(π÷3)', '0,9998', OPP) + etiquette(205, 450, 250, 'bon mode', ADJ, menthe) + etiquette(595, 450, 330, 'mauvais mode', OPP, peche);

  // Valeurs remarquables et angles associés.
  cer['18-valeur-pi-sur-4'] = base() + coord(45) + textes([nomM(45)], { taille: 44 }) + texte(X + 72, Y + 44, 'x', { c: ADJ, taille: 44 }) + texte(X - 26, Y - 62, 'x', { c: OPP, taille: 44 }) + texte(X + 60, Y - 96, '1', { c: HYP, taille: 40 }) + droite([['x² + x² = 1'], ['x² = 1/2'], ['x = √2/2', ADJ, 50]], 220, 80);
  cer['19-valeur-pi-sur-3'] = base() + forme([[X, Y], M(0), M(60)], fondAngle, ANGLE, 7) + ligne(...M(60), X + R / 2, Y, OPP, 9) + ligne(X, Y, X + R / 2, Y, ADJ, 12) + point(M(60)) + point(M(0)) + textes([nomM(60), [X + R + 26, Y + 62, 'I']], { taille: 44 }) + texte(X + 52, Y + 44, '1/2', { c: ADJ, taille: 38 }) + droite([['OIM équilatéral', ANGLE, 36], ['cos(π/3) = 1/2', ADJ, 36], ['sin(π/3) = √3/2', OPP, 36]], 220, 80) + droitEn([X + R / 2, Y], M(0), M(60), 20);
  const cols = [215, 335, 460, 585, 705], lig = (y, l, c, tl = 42) => textes(l.map((v, i) => [cols[i], y, v]), { c, taille: tl });
  cer['20-tableau'] = cadre(30, 110, 740, 110, fondAngle, 'none') + cadre(30, 350, 740, 110, fondTriangle, 'none') + textes([[95, 180, 't'], [95, 300, 'cos t'], [95, 420, 'sin t']], { taille: 42 }) + lig(180, ['0', 'π/6', 'π/4', 'π/3', 'π/2'], ANGLE, 46) + lig(300, ['1', '√3/2', '√2/2', '1/2', '0'], ADJ) + lig(420, ['0', '1/2', '√2/2', '√3/2', '1'], OPP);
  const O2 = [150, 490], R2 = 390, tr = [[30, 'π/6'], [45, 'π/4'], [60, 'π/3']];
  cer['21-lire-sur-le-cercle'] = `<path d="M${O2}L${O2[0] + R2} ${O2[1]}A${R2} ${R2} 0 0 0 ${O2[0]} ${O2[1] - R2}Z" fill="#fbfcfe" stroke="${encre}" stroke-width="6"/>` + tr.map(([a]) => { const p = vers(O2, R2, a); return ligne(...p, p[0], O2[1], OPP, 4, '10 10') + ligne(...p, O2[0], p[1], ADJ, 4, '10 10') + point(p); }).join('') + textes(tr.map(([a, n]) => { const p = vers(O2, R2 + 20, a); return [p[0], p[1] + 8, n]; }), { c: ANGLE, ancre: 'start', taille: 42 }) +
    textes([[O2[0] + R2 / 2, 535, '1/2'], [O2[0] + R2 * 0.7071 - 2, 535, '√2/2'], [O2[0] + R2 * 0.866 + 18, 535, '√3/2'], [O2[0] + R2 + 22, 535, '1']], { c: ADJ, taille: 34 }) + textes([[138, O2[1] - R2 / 2 + 12, '1/2'], [138, O2[1] - R2 * 0.7071 + 12, '√2/2'], [138, O2[1] - R2 * 0.866 + 12, '√3/2'], [138, O2[1] - R2 + 6, '1']], { c: OPP, ancre: 'end', taille: 34 });
  /** Deux points symétriques, reliés par le segment qui montre ce qui est égal. */
  const symetrie = (a, b, na, nb, lignes, extra = '', dx = -20) => base({ dx }) + extra + ligne(X, Y, ...M(a), HYP, 6) + ligne(X, Y, ...M(b), HYP, 6) + point(M(a), ANGLE, 13) + point(M(b), ANGLE, 13) + textes([nomM(a, na, 44), nomM(b, nb, 58)], { c: ANGLE, taille: 38 }) + droite(lignes.flatMap(([g, d, c, c2 = c]) => [[g, c, 42], [d, c2, 42]]), 190, 78);
  const lien = (a, b, c) => ligne(...M(a), ...M(b), c, 5, '12 12');
  cer['22-oppose'] = symetrie(40, -40, 't', '−t', [['cos(−t)', '= cos t', ADJ], ['sin(−t)', '= −sin t', OPP]], lien(40, -40, OPP) + ligne(X, Y, M(40)[0], Y, ADJ, 11));
  cer['23-pi-moins-t'] = symetrie(40, 140, 't', 'π − t', [['cos(π − t)', '= −cos t', ADJ], ['sin(π − t)', '= sin t', OPP]], lien(40, 140, ADJ) + ligne(X, Y, X, M(40)[1], OPP, 11));
  cer['24-pi-plus-t'] = symetrie(40, 220, 't', 'π + t', [['cos(π + t)', '= −cos t', ADJ], ['sin(π + t)', '= −sin t', OPP]], '', 24);
  cer['25-pi-sur-2-moins-t'] = symetrie(25, 65, 't', 'π/2 − t', [['cos(π/2 − t)', '= sin t', ADJ, OPP], ['sin(π/2 − t)', '= cos t', OPP, ADJ]], ligne(...M(225, R * 0.9), ...M(45, R * 1.2), gris, 5, '14 12') + lien(25, 65, gris) + texte(478, 112, 'y = x', { c: gris, taille: 34 }), 24);
  cer['26-lire-une-valeur'] = base() + coord(150, { ray: false }) + ligne(...M(30), X, M(30)[1], gris, 4, '10 10') + ligne(X, Y, ...M(150), HYP, 6) + ligne(X, Y, ...M(30), pale, 6) + point(M(30), gris) + textes([[62, 166, '5π/6'], nomM(30, 'π/6', 44)], { c: ANGLE, taille: 34 }) + droite([['5π/6 = π − π/6', encre, 34], ['cos(5π/6)', ADJ, 42], ['= −√3/2', ADJ, 42], ['sin(5π/6)', OPP, 42], ['= 1/2', OPP, 42]], 160, 72);
  cer['27-deux-solutions'] = base() + ligne(X + R / 2, Y - R - 20, X + R / 2, Y + R + 20, ADJ, 7, '14 10') + ligne(X, Y, X + R / 2, Y, ADJ, 12) + ligne(X, Y, ...M(60), HYP, 6) + ligne(X, Y, ...M(-60), HYP, 6) + point(M(60), ANGLE, 13) + point(M(-60), ANGLE, 13) + textes([nomM(48, 'π/3', 52), nomM(-48, '−π/3', 62)], { c: ANGLE, taille: 40 }) + droite([['cos t = 1/2', ADJ, 46], ['deux nombres', encre, 38], ['entre −π et π', encre, 38]], 230, 80);
  const tt = 0.9 * RD;
  cer['28-cosinus-d-un-nombre'] = base() + arc(0, tt, R, OPP, { ep: 13, pointe: false }) + coord(tt, { rayon: 45 }) + textes([nomM(tt)], { taille: 44 }) + texte(X + R + 6, Y - 90, 't', { c: ANGLE, ancre: 'start', taille: 46 }) + texte(X + 64, Y + 44, 'cos t', { c: ADJ, taille: 36 }) + texte(X - 14, Y - 76, 'sin t', { c: OPP, ancre: 'end', taille: 36 }) + droite([['M est l’image de t', encre, 30], ['M(cos t ; sin t)', encre, 36]], 260, 76);

  // -------------------------------------------------------------- Leçon « Les fonctions sinus et cosinus » (terminale)
  const PI = Math.PI;
  /** Repère : `p(x, y)` donne le pixel, `s` dessine les axes. */
  const repere = ({ x0, y0, ux, uy, x1 = 0, x2, y1 = 0, y2, marge = 32 }) => {
    const p = (x, y) => [x0 + x * ux, y0 - y * uy];
    return { p, s: fleche(p(x1, 0)[0] - (x1 ? marge : 0), y0, p(x2, 0)[0] + marge, y0, gris) + fleche(x0, p(0, y1)[1] + (y1 ? marge : 0), x0, p(0, y2)[1] - marge, gris) };
  };
  const trace = (g, f, a, b, c, ep = 9, tirets = '') => `<path d="M${Array.from({ length: 161 }, (_, i) => { const x = a + ((b - a) * i) / 160; return g.p(x, f(x)).map(r).join(' '); }).join('L')}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-linecap="round" stroke-linejoin="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
  const reperesX = (g, l, { dy = 46, c = encre, taille = 34 } = {}) => l.map(([x]) => ligne(g.p(x, 0)[0], g.p(x, 0)[1] - 8, g.p(x, 0)[0], g.p(x, 0)[1] + 8, encre, 5)).join('') + textes(l.map(([x, t, d = 0]) => [g.p(x, 0)[0] + d, g.p(x, 0)[1] + dy, t]), { c, taille });
  const reperesY = (g, l, { c = encre, taille = 34 } = {}) => l.map(([y]) => ligne(g.p(0, y)[0] - 8, g.p(0, y)[1], g.p(0, y)[0] + 8, g.p(0, y)[1], encre, 5)).join('') + textes(l.map(([y, t]) => [g.p(0, y)[0] - 18, g.p(0, y)[1] + 12, t]), { c, taille, ancre: 'end' });
  const tangente = (g, x, y, pente, l, c = HYP) => { const d = l / Math.hypot(1, pente); return ligne(...g.p(x - d, y - pente * d), ...g.p(x + d, y + pente * d), c, 7) + point(g.p(x, y), c, 9); };
  /** Double flèche horizontale ou verticale, pour coter une période ou une amplitude. */
  const double = (a, b, c) => fleche((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...a, c) + fleche((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...b, c);
  const { sin, cos } = Math;

  let g = repere({ x0: 330, y0: 300, ux: 64, uy: 120, x2: 2 * PI, y1: -1, y2: 1, marge: 24 });
  const cx = 150, tc = PI / 3, mc = vers([cx, 300], 120, 60);
  fct['01-du-cercle-a-la-courbe'] = `<circle cx="${cx}" cy="300" r="120" fill="#fbfcfe" stroke="${encre}" stroke-width="6"/>` + ligne(cx - 135, 300, cx + 135, 300, gris, 5) + ligne(cx, 300, ...mc, HYP, 7) + `<path d="M${cx + 120} 300A120 120 0 0 0 ${r(mc[0])} ${r(mc[1])}" fill="none" stroke="${ANGLE}" stroke-width="13"/>` + ligne(...mc, mc[0], 300, OPP, 9) + g.s + trace(g, sin, 0, 2 * PI, OPP) + ligne(...mc, ...g.p(tc, sin(tc)), gris, 5, '12 12') + ligne(...g.p(0, 0), ...g.p(tc, 0), ANGLE, 12) + ligne(...g.p(tc, 0), ...g.p(tc, sin(tc)), OPP, 9) + point(mc) + point(g.p(tc, sin(tc))) + textes([[cx + 136, 240, 't'], [g.p(tc, 0)[0], 346, 't']], { c: ANGLE, taille: 40 }) + reperesX(g, [[PI, 'π', -24], [2 * PI, '2π', 28]]) + texte(400, 520, 'même hauteur : sin t', { c: OPP, taille: 46 });
  const grand = () => repere({ x0: 90, y0: 290, ux: 100, uy: 150, x2: 2 * PI, y1: -1, y2: 1 });
  g = grand();
  const cinq = (f, c) => [0, 1, 2, 3, 4].map((i) => point(g.p((i * PI) / 2, f((i * PI) / 2)), c, 12)).join('');
  fct['02-courbe-du-sinus'] = g.s + trace(g, sin, 0, 2 * PI, OPP, 10) + cinq(sin, OPP) + reperesX(g, [[PI / 2, 'π/2'], [PI, 'π', -26], [(3 * PI) / 2, '3π/2', 0], [2 * PI, '2π', 30]]) + reperesY(g, [[1, '1'], [-1, '−1']]) + texte(560, 130, 'y = sin x', { c: OPP, taille: 50 }) + texte(400, 550, '0, 1, 0, −1, 0', { c: OPP, taille: 46 });
  fct['03-courbe-du-cosinus'] = g.s + trace(g, sin, 0, 2 * PI, '#e3b8a8', 6, '14 12') + trace(g, cos, 0, 2 * PI, ADJ, 10) + cinq(cos, ADJ) + reperesX(g, [[PI / 2, 'π/2', -44], [PI, 'π'], [(3 * PI) / 2, '3π/2', 54], [2 * PI, '2π', 26]]) + reperesY(g, [[1, '1'], [-1, '−1']]) + texte(460, 130, 'y = cos x', { c: ADJ, taille: 50 }) + texte(247, 112, 'sin x', { c: '#a8644c', taille: 34 }) + texte(400, 550, '1, 0, −1, 0, 1', { c: ADJ, taille: 46 });
  g = repere({ x0: 70, y0: 330, ux: 51, uy: 130, x2: 4 * PI, y1: -1, y2: 1 });
  fct['04-periode'] = g.s + trace(g, sin, 2 * PI, 4 * PI, '#d9a592', 9) + trace(g, sin, 0, 2 * PI, OPP, 10) + double([g.p(PI / 2, 0)[0], 150], [g.p((5 * PI) / 2, 0)[0], 150], ANGLE) + texte(g.p((3 * PI) / 2, 0)[0], 125, 'période 2π', { c: ANGLE, taille: 42 }) + reperesX(g, [[2 * PI, '2π', 24], [4 * PI, '4π', 28]]) + texte(400, 550, 'sin(x + 2π) = sin x', { taille: 48 });
  const pg = repere({ x0: 200, y0: 300, ux: 50, uy: 110, x1: -PI, x2: PI, y1: -1, y2: 1, marge: 20 }), pd = repere({ x0: 600, y0: 300, ux: 50, uy: 110, x1: -PI, x2: PI, y1: -1, y2: 1, marge: 20 });
  const deux = (h, f, c) => ligne(...h.p(-1, f(-1)), ...h.p(1, f(1)), gris, 5, '10 10') + point(h.p(-1, f(-1)), c, 13) + point(h.p(1, f(1)), c, 13);
  fct['05-parite'] = pg.s + trace(pg, cos, -PI, PI, ADJ) + deux(pg, cos, ADJ) + pd.s + trace(pd, sin, -PI, PI, OPP) + deux(pd, sin, OPP) + textes([[250, 340, 'x'], [146, 340, '−x'], [650, 340, 'x'], [546, 285, '−x']], { taille: 34 }) + texte(200, 85, 'cosinus : paire', { c: ADJ, taille: 40 }) + texte(600, 85, 'sinus : impaire', { c: OPP, taille: 40 }) + texte(200, 520, 'cos(−x) = cos x', { c: ADJ, taille: 40 }) + texte(600, 520, 'sin(−x) = −sin x', { c: OPP, taille: 40 });
  const h = (t) => 65 - 60 * cos((2 * PI * t) / 30);
  const roueT = () => repere({ x0: 105, y0: 480, ux: 20, uy: 2.75, x2: 30, y2: 125, marge: 36 });
  g = roueT();
  const axesRoue = reperesX(g, [[15, '15'], [30, '30']]) + reperesY(g, [[5, '5'], [65, '65'], [125, '125']]) + textes([[190, 88, 'h (mètres)'], [650, 570, 't (minutes)']], { c: gris, taille: 34 });
  const g5 = g.p(5, 35);
  fct['06-hauteur-de-la-nacelle'] = g.s + axesRoue + trace(g, h, 0, 30, OPP, 10) + ligne(g5[0], 480, ...g5, gris, 5, '10 10') + ligne(105, g5[1], ...g5, gris, 5, '10 10') + point(g5, OPP, 14) + texte(g5[0], 526, '5', { c: ANGLE, taille: 38 }) + texte(g5[0] + 24, g5[1] + 24, '35 m', { c: OPP, taille: 44, ancre: 'start' });
  fct['07-lire-la-formule'] = g.s + axesRoue.replace('h (mètres)', '') + ligne(105, g.p(0, 65)[1], 725, g.p(0, 65)[1], gris, 5, '12 12') + trace(g, h, 0, 30, OPP, 10) + double(g.p(15, 65), [g.p(15, 0)[0], g.p(0, 125)[1] + 8], HYP) + texte(g.p(15, 0)[0] + 20, g.p(0, 90)[1], '60', { c: HYP, taille: 46, ancre: 'start' }) + double([110, 440], [700, 440], ANGLE) + texte(405, 420, '30 min', { c: ANGLE, taille: 40 }) + texte(445, 60, `h(t) = 65 − <tspan fill="${HYP}">60</tspan> cos(2πt/<tspan fill="${ANGLE}">30</tspan>)`, { taille: 42 });

  // Dériver et étudier. Même unité sur les deux axes : les pentes dessinées sont exactes.
  const haut = repere({ x0: 76, y0: 170, ux: 82, uy: 82, x2: 2 * PI, y1: -1, y2: 1, marge: 22 }), bas = repere({ x0: 76, y0: 440, ux: 82, uy: 82, x2: 2 * PI, y1: -1, y2: 1, marge: 22 });
  const derivee = (f, d, cf, cd, xs, nf, nd, ab) => reperesX(haut, ab, { dy: 44, taille: 32 }) + haut.s + trace(haut, f, 0, 2 * PI, cf) + bas.s + trace(bas, d, 0, 2 * PI, cd) + xs.map(([x, t, dx = 26, dy = -14]) => ligne(...haut.p(x, f(x)), ...bas.p(x, d(x)), gris, 4, '8 10') + tangente(haut, x, f(x), d(x), 0.82) + point(bas.p(x, d(x)), HYP, 12) + texte(bas.p(x, 0)[0] + dx, bas.p(0, d(x))[1] + dy, t, { c: HYP, taille: 40, ancre: 'start' })).join('') + texte(712, 140, nf, { c: cf, taille: 44 }) + texte(712, 300, 'pente', { c: HYP, taille: 38 }) + texte(712, 410, nd, { c: cd, taille: 44 });
  fct['08-derivee-du-sinus'] = derivee(sin, cos, OPP, ADJ, [[0, '1', 26, 0], [PI / 2, '0'], [PI, '−1', -24, 48]], 'sin x', 'cos x', [[PI / 2, 'π/2', -34], [PI, 'π', -26]]);
  fct['09-derivee-du-cosinus'] = derivee(cos, (x) => -sin(x), ADJ, OPP, [[0, '0', 22, -18], [PI / 2, '−1', -24, 48], [(3 * PI) / 2, '1', 26, 0]], 'cos x', '−sin x', [[PI / 2, 'π/2', -40], [(3 * PI) / 2, '3π/2', 50]]);
  g = repere({ x0: 80, y0: 480, ux: 300, uy: 300, x2: 1.25, y2: 1.2, marge: 26 });
  fct['10-pres-de-zero'] = g.s + trace(g, (x) => x, 0, 1.2, HYP, 7, '14 12') + trace(g, sin, 0, 1.25, OPP, 10) + texte(330, 130, 'y = x', { c: HYP, taille: 42 }) + texte(400, 275, 'sin x', { c: OPP, taille: 42 }) + textes([[640, 110, 'sin x ÷ x'], [640, 310, 'x = 0,5 : ≈ 0,959'], [640, 375, 'x = 0,1 : ≈ 0,998'], [640, 440, 'x = 0,01 : ≈ 1,000']], { taille: 34 }) + texte(640, 205, '→ 1', { c: ANGLE, taille: 60 });
  const cadreT = cadre(40, 90, 720, 420, '#fff', '#c3ccd8', 10) + ligne(40, 190, 760, 190, '#c3ccd8', 4) + ligne(40, 290, 760, 290, '#c3ccd8', 4) + ligne(240, 90, 240, 510, '#c3ccd8', 4);
  fct['11-variations'] = cadreT + textes([[140, 155, 'x'], [140, 255, '−sin x'], [140, 412, 'cos x']], { taille: 44 }) + textes([[280, 155, '0'], [500, 155, 'π'], [710, 155, '2π'], [280, 255, '0'], [500, 255, '0'], [710, 255, '0']], { taille: 42 }) + textes([[390, 257, '−'], [605, 257, '+']], { c: OPP, taille: 56 }) + textes([[280, 345, '1'], [500, 485, '−1'], [710, 345, '1']], { c: ADJ, taille: 46 }) + fleche(315, 350, 455, 455, ADJ) + fleche(545, 455, 675, 350, ADJ);
  fct['12-deriver-cos-ax-b'] = etiquette(205, 130, 330, 'cos(ax + b)', ADJ, menthe, 44) + fleche(380, 130, 430, 130) + etiquette(605, 130, 340, '−a sin(ax + b)', OPP, peche, 40) + etiquette(205, 270, 330, 'sin(ax + b)', OPP, peche, 44) + fleche(380, 270, 430, 270) + etiquette(605, 270, 340, 'a cos(ax + b)', ADJ, menthe, 40) + texte(400, 420, 'f(x) = cos(2x + 1)', { taille: 46 }) + texte(400, 500, `f ′(x) = −<tspan fill="${ANGLE}">2</tspan> sin(2x + 1)`, { taille: 46 });
  g = roueT();
  // Pente en m/min convertie en pixels par les deux échelles.
  const tan2 = (t, pente, l) => { const [a, b] = g.p(t, h(t)), dx = 20, dy = -pente * 2.75, n = l / Math.hypot(dx, dy); return ligne(a - dx * n, b - dy * n, a + dx * n, b + dy * n, HYP, 8) + point([a, b], HYP, 12); };
  fct['13-vitesse-de-la-nacelle'] = g.s + axesRoue + trace(g, h, 0, 30, '#d9a592', 9) + tan2(7.5, 4 * PI, 100) + tan2(15, 0, 80) + texte(g.p(7.5, 0)[0] + 26, g.p(0, 60)[1] + 22, '≈ 12,6 m/min', { c: HYP, taille: 38, ancre: 'start' }) + texte(515, 100, 'vitesse de montée', { c: HYP, taille: 32, ancre: 'start' }) + texte(515, 142, 'nulle', { c: HYP, taille: 32, ancre: 'start' }) + reperesX(g, [[7.5, '7,5']]);
  const go = [300, 400], gd = [500, 400], gA = vers(go, 200, 120), gB = vers(gd, 200, 60);
  fct['14-gouttiere'] = forme([gA, go, gd, gB], ciel) + ligne(...gd, 650, 400, gris, 5, '12 12') + secteur(...gd, 0, 60, 70) + ligne(...gA, ...go, encre, 12) + ligne(...go, ...gd, encre, 12) + ligne(...gd, ...gB, encre, 12) + texte(600, 372, 'x', { c: ANGLE, taille: 46 }) + textes([[400, 455, '10 cm'], [165, 330, '10 cm'], [672, 290, '10 cm']], { taille: 40 }) + texte(400, 330, 'aire ?', { c: HYP, taille: 48 }) + texte(400, 550, 'A(x) = 100 sin x (1 + cos x)', { taille: 44 });
  g = repere({ x0: 110, y0: 470, ux: 390, uy: 2.6, x2: PI / 2, y2: 140, marge: 30 });
  const aire = (x) => 100 * sin(x) * (1 + cos(x)), mx = g.p(PI / 3, aire(PI / 3));
  fct['15-optimum'] = g.s + trace(g, aire, 0, PI / 2, HYP, 10) + ligne(...mx, mx[0], 470, gris, 5, '10 10') + ligne(mx[0] - 90, mx[1], mx[0] + 90, mx[1], OPP, 7) + point(mx, OPP, 14) + reperesX(g, [[PI / 3, 'π/3'], [PI / 2, 'π/2']]) + reperesY(g, [[100, '100']]) + texte(mx[0], mx[1] - 28, 'maximum ≈ 130 cm²', { c: OPP, taille: 40 }) + texte(330, 400, 'A′ > 0', { c: ADJ, taille: 38 }) + texte(625, 400, 'A′ &lt; 0', { c: OPP, taille: 38 });

  // Résoudre.
  const vert = (a, c = ADJ) => ligne(X + a * R, Y - R - 22, X + a * R, Y + R + 22, c, 7, '14 10');
  fct['16-cos-x-egal-a'] = base() + vert(0.5) + ligne(X, Y, X + R / 2, Y, ADJ, 12) + ligne(X, Y, ...M(60), HYP, 6) + ligne(X, Y, ...M(-60), HYP, 6) + point(M(60), ANGLE, 13) + point(M(-60), ANGLE, 13) + textes([nomM(48, 'π/3', 52), nomM(-48, '−π/3', 62)], { c: ANGLE, taille: 40 }) + texte(X + 68, Y + 40, '1/2', { c: ADJ, taille: 32 }) + droite([['cos x = 1/2', ADJ, 44], ['x = π/3', ANGLE, 44], ['ou x = −π/3', ANGLE, 44]], 230, 80);
  fct['17-nombre-de-solutions'] = base() + vert(-0.4) + point(M((Math.acos(-0.4) * 180) / PI), ADJ, 13) + point(M((-Math.acos(-0.4) * 180) / PI), ADJ, 13) + vert(1, ANGLE) + vert(-1, ANGLE) + point(M(0), ANGLE, 13) + point(M(180), ANGLE, 13) + vert(1.25, OPP) + droite([['−1 &lt; a &lt; 1', ADJ, 38], ['deux solutions', ADJ, 34], ['a = ±1 : une', ANGLE, 36], ['sinon : aucune', OPP, 34]], 180, 84).replaceAll('x="662"', 'x="674"');
  fct['18-inequation-sur-le-cercle'] = base() + vert(0.5) + arc(60, 300, R, OPP, { ep: 15, pointe: false }) + point(M(60), OPP, 14) + point(M(-60), OPP, 14) + textes([nomM(48, 'π/3', 52), nomM(-48, '−π/3', 62)], { c: ANGLE, taille: 38 }) + point(M(180), OPP, 14) + texte(X - R + 24, Y - 20, 'π ou −π', { c: ANGLE, taille: 32, ancre: 'start' }) + droite([['cos x ≤ 1/2', OPP, 44], ['[−π ; −π/3]', encre, 42], ['ou', encre, 38], ['[π/3 ; π]', encre, 42]], 200, 76);
  g = repere({ x0: 400, y0: 310, ux: 105, uy: 150, x1: -PI, x2: PI, y1: -1, y2: 1, marge: 28 });
  const barre = (a, b) => ligne(...g.p(a, 0), ...g.p(b, 0), OPP, 14);
  fct['19-inequation-sur-la-courbe'] = g.s + ligne(...g.p(-PI, 0.5), ...g.p(PI, 0.5), ADJ, 6, '14 10') + trace(g, cos, -PI / 3, PI / 3, pale, 9) + trace(g, cos, -PI, -PI / 3, OPP, 11) + trace(g, cos, PI / 3, PI, OPP, 11) + barre(-PI, -PI / 3) + barre(PI / 3, PI) + [-1, 1].map((k) => ligne(...g.p((k * PI) / 3, 0), ...g.p((k * PI) / 3, 0.5), gris, 5, '8 8')).join('') + reperesX(g, [[-PI, '−π'], [-PI / 3, '−π/3'], [PI / 3, 'π/3'], [PI, 'π']]) + texte(650, 215, 'y = 1/2', { c: ADJ, taille: 38 }) + texte(400, 560, 'courbe au-dessous de la droite', { c: OPP, taille: 42 });
  fct['20-sin-x-egal-a'] = base() + ligne(X - R - 20, Y - R / 2, X + R + 20, Y - R / 2, OPP, 7, '14 10') + ligne(X, Y, X, Y - R / 2, OPP, 12) + ligne(X, Y, ...M(30), HYP, 6) + ligne(X, Y, ...M(150), HYP, 6) + point(M(30), ANGLE, 13) + point(M(150), ANGLE, 13) + textes([nomM(39, 'π/6', 48), [62, 158, '5π/6']], { c: ANGLE, taille: 38 }) + texte(X - 38, Y - 58, '1/2', { c: OPP, taille: 32 }) + droite([['sin x = 1/2', OPP, 44], ['x = π/6', ANGLE, 44], ['ou x = 5π/6', ANGLE, 44]], 250, 80);
  g = roueT();
  fct['21-nacelle-a-95-metres'] = g.s + reperesX(g, [[10, '10'], [20, '20'], [30, '30']]) + reperesY(g, [[65, '65'], [95, '95'], [125, '125']]) + ligne(105, g.p(0, 95)[1], 725, g.p(0, 95)[1], ADJ, 6, '14 10') + trace(g, h, 0, 10, pale, 9) + trace(g, h, 20, 30, pale, 9) + trace(g, h, 10, 20, OPP, 11) + [10, 20].map((t) => ligne(...g.p(t, 95), ...g.p(t, 0), gris, 5, '10 10') + point(g.p(t, 95), OPP, 13)).join('') + double([g.p(10, 0)[0] + 6, 400], [g.p(20, 0)[0] - 6, 400], ANGLE) + texte(405, 380, '10 min', { c: ANGLE, taille: 40 }) + texte(405, 80, 'au-dessus de 95 m', { c: OPP, taille: 42 }) + texte(650, 570, 't (minutes)', { c: gris, taille: 34 });
  g = repere({ x0: 270, y0: 290, ux: 36, uy: 130, x1: -2 * PI, x2: 4 * PI, y1: -1, y2: 1, marge: 22 });
  fct['22-toutes-les-solutions'] = g.s + ligne(...g.p(-2 * PI, 0.5), ...g.p(4 * PI, 0.5), ADJ, 5, '14 10') + trace(g, cos, -2 * PI, 4 * PI, ADJ, 8) + [-1, 0, 1, 2].flatMap((n) => [1, -1].map((s) => [(s * PI) / 3 + 2 * n * PI, s])).filter(([x]) => x > -2 * PI && x < 4 * PI).map(([x, s]) => point(g.p(x, 0.5), s > 0 ? ANGLE : HYP, 13)).join('') + double([g.p(PI / 3, 0)[0], 125], [g.p((7 * PI) / 3, 0)[0], 125], ANGLE) + texte(g.p((4 * PI) / 3, 0)[0], 100, '2π', { c: ANGLE, taille: 42 }) + texte(400, 510, 'x = π/3 + 2kπ', { c: ANGLE, taille: 46 }) + texte(400, 570, 'ou x = −π/3 + 2kπ', { c: HYP, taille: 46 });

  // Le signal A cos(ωt + φ).
  g = repere({ x0: 100, y0: 300, ux: 96, uy: 62, x2: 2 * PI, y1: -3, y2: 3, marge: 24 });
  fct['23-amplitude'] = g.s + trace(g, cos, 0, 2 * PI, pale, 8) + trace(g, (x) => 3 * cos(x), 0, 2 * PI, ADJ, 10) + ligne(100, g.p(0, 3)[1], 704, g.p(0, 3)[1], gris, 4, '10 12') + ligne(100, g.p(0, -3)[1], 704, g.p(0, -3)[1], gris, 4, '10 12') + reperesY(g, [[3, '3'], [1, '1'], [-3, '−3']]) + double(g.p(PI, 0), g.p(PI, 3), HYP) + texte(g.p(PI, 0)[0] + 24, 215, 'A = 3', { c: HYP, taille: 46, ancre: 'start' }) + texte(714, 250, 'cos t', { c: gris, taille: 32, ancre: 'start' }) + texte(400, 570, 's(t) = 3 cos t', { c: ADJ, taille: 46 });
  g = repere({ x0: 80, y0: 310, ux: 80, uy: 130, x2: 8, y1: -1, y2: 1, marge: 28 });
  fct['24-periode-et-pulsation'] = g.s + trace(g, (t) => cos((PI * t) / 2), 0, 8, ADJ, 10) + double(g.p(0, 1.18), g.p(4, 1.18), ANGLE) + texte(240, 135, 'T = 4 s', { c: ANGLE, taille: 44 }) + reperesX(g, [[4, '4'], [8, '8']]) + texte(690, 475, 't (secondes)', { c: gris, taille: 32 }) + textes([[330, 520, 'ω = 2π/T'], [400, 580, 'ω = 2π/4 = π/2 rad/s']], { taille: 44 });
  g = repere({ x0: 90, y0: 300, ux: 100, uy: 140, x2: 2 * PI, y1: -1, y2: 1 });
  fct['25-phase'] = g.s + trace(g, cos, 0, 2 * PI, pale, 8) + trace(g, (t) => cos(t - PI / 3), 0, 2 * PI, ADJ, 10) + fleche(g.p(0, 0)[0] + 4, 118, g.p(PI / 3, 0)[0], 118, ANGLE) + point(g.p(PI / 3, 1), ADJ, 13) + texte(215, 95, 'décalage π/3', { c: ANGLE, taille: 40, ancre: 'start' }) + reperesX(g, [[PI / 3, 'π/3'], [2 * PI, '2π']]) + texte(400, 540, 's(t) = cos(t − π/3)', { c: ADJ, taille: 46 }) + texte(480, 215, 'cos t', { c: gris, taille: 38 });
  g = repere({ x0: 130, y0: 290, ux: 15, uy: 0.5, x2: 40, y1: -325, y2: 325, marge: 24 });
  fct['26-prise-electrique'] = g.s + trace(g, (t) => 325 * cos((2 * PI * t) / 20), 0, 40, ADJ, 10) + reperesY(g, [[325, '325'], [-325, '−325']]) + reperesX(g, [[20, '0,02', 38], [40, '0,04', -4]]) + texte(420, 70, 'tension u (volts), temps t (secondes)', { c: gris, taille: 34 }) + texte(400, 560, 'u(t) = 325 cos(100πt)', { taille: 46 });
  g = repere({ x0: 100, y0: 300, ux: 72, uy: 50, x2: 8.5, y1: -4, y2: 4, marge: 24 });
  fct['27-lire-un-signal'] = g.s + trace(g, (t) => 4 * cos((PI * t) / 3 + PI / 3), 0, 8.4, ADJ, 10) + point(g.p(0, 2), OPP, 13) + reperesY(g, [[4, '4'], [2, '2'], [-4, '−4']]) + reperesX(g, [[2, '2'], [5, '5'], [8, '8', 10]]) + double(g.p(2, -4.7), g.p(8, -4.7), ANGLE) + texte(g.p(5, 0)[0], g.p(0, -4)[1] + 10, 'T = 6 s', { c: ANGLE, taille: 38 }) + ligne(...g.p(5, 4), ...g.p(5, 0), HYP, 6, '10 10') + texte(g.p(5, 0)[0], 72, 'A = 4', { c: HYP, taille: 40 }) + texte(180, 215, 's(0) = 2', { c: OPP, taille: 38, ancre: 'start' });

  g = repere({ x0: 100, y0: 290, ux: 105, uy: 48, x2: 6, y1: -4, y2: 4, marge: 24 });
  fct['28-choisir-la-phase'] = g.s + trace(g, (t) => 4 * cos((PI * t) / 3 - PI / 3), 0, 6, OPP, 7, '14 12') + trace(g, (t) => 4 * cos((PI * t) / 3 + PI / 3), 0, 6, ADJ, 10) + point(g.p(0, 2), encre, 14) + reperesY(g, [[4, '4'], [2, '2'], [-4, '−4']]) + reperesX(g, [[6, '6']]) + texte(400, 530, 'φ = π/3 : la courbe descend', { c: ADJ, taille: 40 }) + texte(400, 580, 'φ = −π/3 : elle monterait', { c: OPP, taille: 40 });

  // -------------------------------------------------------------- Leçon « Additionner des angles » (terminale)
  /** Met en exposant ce qui suit « ^{ » : e^{iθ}. */
  const ex = (t, taille) => t.replace(/\^\{([^}]*)\}/g, (_, e) => `<tspan dy="-${r(taille * 0.36)}" font-size="72%">${e}</tspan><tspan dy="${r(taille * 0.36)}">&#8203;</tspan>`);
  const tx = (x, y, t, o = {}) => texte(x, y, ex(t, o.taille ?? 38), o);
  const colonne = (l, y0 = 200, pas = 72) => l.map(([t, c = encre, taille = 40], i) => tx(662, y0 + i * pas, t, { c, taille })).join('');
  const page = (l) => cadre(50, 40, 700, 520, '#fbfcfe', '#c3ccd8') + l.map(([t, c = encre, taille = 40], i) => tx(90, 125 + i * (l.length > 5 ? 78 : 94), t, { c, taille, ancre: 'start' })).join('');
  const vecteur = (a, c, l = R) => fleche(X, Y, ...M(a, l), c);

  add['01-ne-pas-additionner'] = etiquette(215, 150, 360, 'cos(30° + 60°)', ADJ, menthe, 42) + texte(508, 164, '= cos 90°', { taille: 42 }) + texte(690, 168, '= 0', { c: ADJ, taille: 54 }) + texte(215, 270, '≠', { c: ANGLE, taille: 80 }) + etiquette(215, 370, 360, 'cos 30° + cos 60°', OPP, peche, 40) + texte(570, 384, '≈ 0,87 + 0,5', { taille: 42 }) + texte(570, 460, '≈ 1,37', { c: OPP, taille: 54 }) + texte(400, 560, 'un cosinus ne dépasse jamais 1', { taille: 40 });
  add['02-deux-rotations'] = base() + secteur(X, Y, 0, 35, 95) + secteur(X, Y, 35, 80, 95, ADJ, menthe) + ligne(X, Y, ...M(0), gris, 6) + ligne(X, Y, ...M(35), HYP, 6) + ligne(X, Y, ...M(80), HYP, 8) + point(M(0)) + point(M(35)) + point(M(80)) + textes([[...vers([X, Y + 14], 125, 17), 'a']], { c: ANGLE, taille: 44 }) + textes([[...vers([X, Y + 12], 128, 58), 'b']], { c: ADJ, taille: 44 }) + droite([['tourner de a', ANGLE, 38], ['puis de b', ADJ, 38], ['= tourner', encre, 38], ['de a + b', encre, 44]], 200, 72);
  add['03-angle-entre-deux-vecteurs'] = base() + secteur(X, Y, 25, 70, 85) + vecteur(70, HYP) + vecteur(25, ADJ) + textes([nomM(66, 'angle a', 44), nomM(24, 'angle b', 78)], { c: ANGLE, taille: 34 }) + texte(...vers([X, Y + 10], 128, 48), 'a − b', { c: ANGLE, taille: 34 }) + texte(X + 86, Y - 134, 'u', { c: HYP, taille: 44 }) + texte(X + 135, Y - 28, 'v', { c: ADJ, taille: 44 }) + droite([['u(cos a ; sin a)', HYP, 34], ['v(cos b ; sin b)', ADJ, 34], ['longueurs : 1', encre, 34]], 300, 76);
  add['04-cos-a-moins-b'] = page([['u · v = 1 × 1 × cos(a − b)', HYP], ['u · v = xx′ + yy′'], ['u · v = cos a cos b + sin a sin b', ADJ, 38], ['donc cos(a − b) ='], ['cos a cos b + sin a sin b', ANGLE, 44]]);
  add['05-cos-a-plus-b'] = page([['a + b = a − (−b)'], ['cos(−b) = cos b', ADJ], ['sin(−b) = −sin b', OPP], ['donc cos(a + b) ='], ['cos a cos b − sin a sin b', ANGLE, 44]]);
  add['06-sin-a-plus-b'] = page([['sin x = cos(π/2 − x)'], ['sin(a + b) = cos(π/2 − a − b)', encre, 38], ['= cos((π/2 − a) − b)', encre, 38], ['donc sin(a + b) ='], ['sin a cos b + cos a sin b', ANGLE, 44]]);
  const duo = (y, a, b, c, f) => cadre(50, y - 62, 700, 112, f, 'none') + texte(80, y + 10, a, { c, taille: 38, ancre: 'start' }) + texte(720, y + 10, b, { taille: 36, ancre: 'end' });
  add['07-quatre-formules'] = duo(120, 'cos(a + b) =', 'cos a cos b − sin a sin b', ADJ, menthe) + duo(245, 'cos(a − b) =', 'cos a cos b + sin a sin b', ADJ, menthe) + duo(370, 'sin(a + b) =', 'sin a cos b + cos a sin b', OPP, peche) + duo(495, 'sin(a − b) =', 'sin a cos b − cos a sin b', OPP, peche);
  add['08-cosinus-de-75'] = base() + ligne(...M(75), M(75)[0], Y, gris, 5, '10 10') + secteur(X, Y, 0, 45, 75) + secteur(X, Y, 45, 75, 75, ADJ, menthe) + ligne(X, Y, ...M(45), gris, 5) + ligne(X, Y, ...M(75), HYP, 7) + point(M(75)) + ligne(X, Y, X + R * cos(rad(75)), Y, ADJ, 12) + textes([[...vers([X, Y + 12], 108, 20), '45°'], ], { c: ANGLE, taille: 30 }) + texte(...vers([X, Y + 10], 152, 57), '30°', { c: ADJ, taille: 30 }) + droite([['75° = 45° + 30°', encre, 36], ['cos 75° =', ADJ, 42], ['(√6 − √2)/4', ADJ, 42], ['≈ 0,26', ADJ, 44]], 190, 78);
  add['09-cos-2a'] = page([['cos 2a = cos(a + a)'], ['cos 2a = cos² a − sin² a', ADJ, 44], ['cos 2a = 2 cos² a − 1', ADJ, 44], ['cos 2a = 1 − 2 sin² a', ADJ, 44]]);
  const S = [220, 90], ph = 330, da = 32, Sg = [S[0] - ph * Math.tan(rad(da)), S[1] + ph], Sd = [S[0] + ph * Math.tan(rad(da)), S[1] + ph];
  add['10-sin-2a'] = forme([S, Sg, Sd], fondTriangle) + secteur(...S, 270 - da, 270, 95) + secteur(...S, 270, 270 + da, 95) + ligne(...S, ...Sg, HYP, 9) + ligne(...S, ...Sd, HYP, 9) + ligne(...Sg, ...Sd, OPP, 9) + ligne(...S, S[0], S[1] + ph, ADJ, 8) + droitEn([S[0], S[1] + ph], Sd, S, 24) + textes([[S[0] - 22, 218, 'a'], [S[0] + 24, 218, 'a']], { c: ANGLE, taille: 36 }) + textes([[88, 260, '1'], [352, 260, '1']], { c: HYP, taille: 46 }) + texte(S[0] + 14, 350, 'cos a', { c: ADJ, taille: 34, ancre: 'start' }) + textes([[115, 470, 'sin a'], [325, 470, 'sin a']], { c: OPP, taille: 38 }) + textes([[610, 170, 'aire = ½ sin 2a'], [610, 240, 'aire = sin a cos a']], { taille: 38 }) + texte(590, 350, 'sin 2a =', { c: ANGLE, taille: 46 }) + texte(590, 415, '2 sin a cos a', { c: ANGLE, taille: 46 });
  g = repere({ x0: 90, y0: 380, ux: 98, uy: 230, x2: 2 * PI, y2: 1.1, marge: 24 });
  add['11-lineariser'] = g.s + ligne(...g.p(0, 0.5), ...g.p(2 * PI, 0.5), gris, 5, '12 12') + trace(g, (x) => cos(x) ** 2, 0, 2 * PI, ADJ, 10) + reperesX(g, [[PI, 'π'], [2 * PI, '2π']]) + reperesY(g, [[1, '1'], [0.5, '1/2']]) + texte(250, 105, 'y = cos² x', { c: ADJ, taille: 42 }) + texte(400, 530, 'cos² x = 1/2 + 1/2 cos 2x', { taille: 46 });

  // Réunir deux signaux : 3 cos t + 4 sin t = 5 cos(t − φ).
  g = repere({ x0: 90, y0: 290, ux: 98, uy: 40, x2: 2 * PI, y1: -5, y2: 5, marge: 24 });
  add['12-deux-signaux'] = g.s + trace(g, (x) => 3 * cos(x), 0, 2 * PI, ADJ, 6, '14 12') + trace(g, (x) => 4 * sin(x), 0, 2 * PI, OPP, 6, '14 12') + trace(g, (x) => 3 * cos(x) + 4 * sin(x), 0, 2 * PI, HYP, 11) + reperesY(g, [[5, '5'], [3, '3'], [-5, '−5']]) + tx(400, 570, `<tspan fill="${ADJ}">3 cos t</tspan> + <tspan fill="${OPP}">4 sin t</tspan> = <tspan fill="${HYP}">un seul signal</tspan>`, { taille: 42 });
  const f0 = [120, 420], uu = 62;
  add['13-amplitude-commune'] = forme([f0, [f0[0] + 3 * uu, 420], [f0[0] + 3 * uu, 420 - 4 * uu]], fondTriangle) + ligne(...f0, f0[0] + 3 * uu, 420, ADJ, 10) + ligne(f0[0] + 3 * uu, 420, f0[0] + 3 * uu, 420 - 4 * uu, OPP, 10) + ligne(...f0, f0[0] + 3 * uu, 420 - 4 * uu, HYP, 10) + droitEn([f0[0] + 3 * uu, 420], f0, [f0[0] + 3 * uu, 200], 26) + texte(213, 478, 'p = 3', { c: ADJ, taille: 44 }) + texte(326, 310, 'q = 4', { c: OPP, taille: 44, ancre: 'start' }) + texte(175, 270, 'A', { c: HYP, taille: 50 }) + textes([[610, 220, 'A² = p² + q²'], [610, 295, 'A² = 9 + 16']], { taille: 42 }) + texte(610, 385, 'A = 5', { c: HYP, taille: 56 });
  g = repere({ x0: 130, y0: 180, ux: 75, uy: 75, x1: -0.6, x2: 4, y1: -4.3, y2: 1, marge: 20 });
  const fin = g.p(3, -4);
  add['14-phase-commune'] = g.s + secteur(130, 180, (-Math.atan(4 / 3) * 180) / PI, 0, 85) + ligne(...g.p(3, 0), ...fin, OPP, 6, '12 10') + ligne(...g.p(0, 0), ...g.p(3, 0), ADJ, 10) + fleche(130, 180, ...fin, HYP) + texte(240, 160, '3', { c: ADJ, taille: 44 }) + texte(372, 340, '−4', { c: OPP, taille: 44, ancre: 'start' }) + texte(205, 370, '5', { c: HYP, taille: 48 }) + texte(238, 246, 'φ', { c: ANGLE, taille: 44 }) + textes([[630, 210, 'cos φ = 3/5'], [630, 280, 'sin φ = −4/5']], { taille: 42 }) + texte(630, 370, 'φ ≈ −0,93', { c: ANGLE, taille: 46 }) + texte(630, 480, '≈ 5 cos(t − 0,93)', { c: HYP, taille: 38 });
  add['15-dans-l-autre-sens'] = page([['2 cos(t + π/3)', HYP, 46], ['= 2(cos t cos(π/3) − sin t sin(π/3))', encre, 34], ['= 2(1/2 cos t − √3/2 sin t)', encre, 38], ['= cos t − √3 sin t', HYP, 46]]);
  add['16-controler'] = texte(400, 85, '3 cos t + 4 sin t ≈ 5 cos(t − 0,93)', { taille: 40 }) + [['t = 0', '3', '≈ 2,99'], ['t = π/2', '4', '≈ 4,01'], ['t = π', '−3', '≈ −2,99']].map(([a, b, c], i) => cadre(60, 130 + i * 135, 680, 110, i % 2 ? '#fff' : fondTriangle, 'none') + texte(180, 200 + i * 135, a, { c: ANGLE, taille: 44 }) + texte(400, 200 + i * 135, b, { taille: 48 }) + texte(610, 200 + i * 135, c, { c: HYP, taille: 48 })).join('');

  // Les nombres complexes tournent.
  const plan = (o) => { const q = repere({ x0: 250, y0: 420, ux: 80, uy: 80, x1: -1.5, x2: 3.4, y1: -1, y2: 4, marge: 20, ...o }); return q; };
  const ptc = (q, x, y, t, c, dx = 24, dy = -16, taille = 42) => point(q.p(x, y), c, 13) + tx(q.p(x, y)[0] + dx, q.p(x, y)[1] + dy, t, { c, taille, ancre: dx < 0 ? 'end' : 'start' });
  g = plan({ x0: 110, x1: 0, x2: 4 });
  add['17-point-et-nombre'] = g.s + ligne(...g.p(3, 0), ...g.p(3, 2), OPP, 6, '12 10') + ligne(...g.p(0, 2), ...g.p(3, 2), ADJ, 6, '12 10') + ptc(g, 3, 2, 'z = 3 + 2i', HYP, 20, -18) + reperesX(g, [[3, '3']], { c: ADJ, taille: 42 }) + reperesY(g, [[2, '2']], { c: OPP, taille: 42 }) + textes([[640, 330, 'partie réelle : 3']], { c: ADJ, taille: 36 }) + textes([[640, 395, 'imaginaire : 2']], { c: OPP, taille: 36 });
  g = plan({ x0: 110, ux: 150, uy: 150, x1: 0, x2: 1.8, y1: 0, y2: 2.1, y0: 450 });
  add['18-module-et-argument'] = g.s + secteur(110, 450, 0, 60, 80) + ligne(...g.p(0, 0), ...g.p(1, Math.sqrt(3)), HYP, 10) + ligne(...g.p(1, 0), ...g.p(1, Math.sqrt(3)), OPP, 6, '12 10') + point(g.p(1, Math.sqrt(3)), HYP, 14) + texte(225, 420, 'π/3', { c: ANGLE, taille: 36 }) + texte(158, 300, '2', { c: HYP, taille: 48 }) + texte(278, 180, 'z = 1 + i√3', { c: HYP, taille: 42, ancre: 'start' }) + reperesX(g, [[1, '1']], { c: ADJ, taille: 40 }) + texte(278, 330, '√3', { c: OPP, taille: 40, ancre: 'start' }) + textes([[620, 300, 'module 2']], { c: HYP, taille: 40 }) + textes([[620, 365, 'un argument : π/3']], { c: ANGLE, taille: 36 });
  add['19-exponentielle'] = base() + coord(50) + tx(...M(50, R + 24), 'e^{iθ}', { taille: 46, ancre: 'start' }) + texte(X + 64, Y - 22, 'θ', { c: ANGLE, ancre: 'start', taille: 38 }) + texte(X + 66, Y + 42, 'cos θ', { c: ADJ, taille: 34 }) + texte(X - 14, Y - 72, 'sin θ', { c: OPP, taille: 34, ancre: 'end' }) + colonne([['module 1', HYP, 42], ['argument θ', ANGLE, 42], ['cos θ + i sin θ', encre, 36]], 240, 80);
  add['20-multiplier-ajoute-les-angles'] = base() + ligne(X, Y, ...M(75), '#9fc9c2', 6) + secteur(X, Y, 0, 35, 80) + secteur(X, Y, 35, 110, 80, ADJ, menthe) + ligne(X, Y, ...M(35), ANGLE, 6) + ligne(X, Y, ...M(110), HYP, 9) + point(M(35), ANGLE, 13) + point(M(75), ADJ, 13) + point(M(110), HYP, 14) + texte(...vers([X, Y + 12], 108, 17), 'a', { c: ANGLE, taille: 42 }) + texte(...vers([X, Y + 12], 108, 55), 'b', { c: ADJ, taille: 42 }) + tx(...M(32, R + 22), 'e^{ia}', { c: ANGLE, taille: 42, ancre: 'start' }) + tx(...M(75, R + 22), 'e^{ib}', { c: ADJ, taille: 42, ancre: 'start' }) + tx(...M(112, R + 22), 'e^{i(a + b)}', { c: HYP, taille: 42, ancre: 'end' }) + colonne([['e^{ia} × e^{ib}', encre, 46], ['= e^{i(a + b)}', HYP, 46], ['a, puis b', encre, 38]], 240, 78);
  g = plan({});
  add['21-quart-de-tour'] = g.s + secteur(250, 420, (Math.atan(1 / 3) * 180) / PI, (Math.atan(1 / 3) * 180) / PI + 90, 75) + ligne(...g.p(0, 0), ...g.p(3, 1), ADJ, 8) + ligne(...g.p(0, 0), ...g.p(-1, 3), HYP, 8) + ptc(g, 3, 1, 'z = 3 + i', ADJ, 8, -26) + point(g.p(-1, 3), HYP, 13) + texte(30, 145, 'iz = −1 + 3i', { c: HYP, taille: 36, ancre: 'start' }) + texte(310, 330, '90°', { c: ANGLE, taille: 38, ancre: 'start' }) + texte(600, 110, 'multiplier par i', { taille: 40 }) + texte(600, 165, '= quart de tour', { taille: 40 });
  g = plan({ x0: 110, x1: 0, x2: 2.3, y1: 0, y2: 2.3, ux: 155, uy: 155, y0: 480 });
  const pz = (a) => g.p(2 * cos(rad(a)), 2 * sin(rad(a)));
  add['22-tourner-deux-fois'] = g.s + secteur(110, 480, 0, 30, 95) + secteur(110, 480, 30, 90, 95, ADJ, menthe) + [[0, gris], [30, ANGLE], [90, HYP]].map(([a, c]) => ligne(...g.p(0, 0), ...pz(a), c, 8) + point(pz(a), c, 14)).join('') + textes([[pz(0)[0], 530, '2']], { c: encre, taille: 42 }) + tx(pz(30)[0] + 20, pz(30)[1] + 14, '2e^{iπ/6}', { c: ANGLE, taille: 38, ancre: 'start' }) + texte(...vers([110, 494], 134, 14), 'π/6', { c: ANGLE, taille: 38 }) + texte(130, 150, '2i', { c: HYP, taille: 48, ancre: 'start' }) + texte(222, 372, 'π/3', { c: ADJ, taille: 40 }) + tx(610, 220, '2 × e^{iπ/6} × e^{iπ/3}', { taille: 40 }) + tx(610, 290, '= 2 e^{iπ/2}', { taille: 44 }) + tx(610, 360, '= 2i', { c: HYP, taille: 50 });
  add['23-moivre'] = base() + [40, 80, 120].map((a, i) => secteur(X, Y, a - 40, a, 80, [ANGLE, ADJ, HYP][i], [fondAngle, menthe, ciel][i]) + ligne(X, Y, ...M(a), [ANGLE, ADJ, HYP][i], 7) + point(M(a), [ANGLE, ADJ, HYP][i], 13)).join('') + textes([nomM(40, 'θ')], { c: ANGLE, taille: 42 }) + textes([nomM(78, '2θ', 38)], { c: ADJ, taille: 42 }) + textes([nomM(120, '3θ', 42)], { c: HYP, taille: 42 }) + colonne([['(e^{iθ})^{3} = e^{3iθ}', encre, 44], ['trois fois', encre, 34], ['le même angle', encre, 34]], 240, 78);
  add['24-euler'] = base() + ligne(X, Y, ...M(50), HYP, 7) + ligne(X, Y, ...M(-50), HYP, 7) + ligne(...M(50), ...M(-50), gris, 5, '12 12') + ligne(X, Y, M(50)[0], Y, ADJ, 12) + point(M(50), HYP, 13) + point(M(-50), HYP, 13) + tx(...M(50, R + 22), 'e^{iθ}', { c: HYP, taille: 44, ancre: 'start' }) + tx(M(-50)[0] + 14, M(-50)[1] + 40, 'e^{−iθ}', { c: HYP, taille: 44, ancre: 'start' }) + texte(X + 84, Y - 14, 'cos θ', { c: ADJ, taille: 28 }) + colonne([['cos θ =', ADJ, 44], ['(e^{iθ} + e^{−iθ})/2', ADJ, 42], ['moyenne des', encre, 34], ['deux nombres', encre, 34]], 210, 74);
  g = plan({ x0: 370, y0: 330, ux: 72, uy: 72, x1: -4, x2: 1.6, y1: -0.6, y2: 2.6 });
  const pw = [[1, 0], [1, 1], [0, 2], [-2, 2], [-4, 0]];
  add['25-grande-puissance'] = g.s + pw.map((q) => ligne(...g.p(0, 0), ...g.p(...q), pale, 5)).join('') + pw.slice(1).map((q, i) => ligne(...g.p(...pw[i]), ...g.p(...q), HYP, 6, '12 10')).join('') + pw.map((q) => point(g.p(...q), HYP, 13)).join('') + textes([[...g.p(1.3, -0.55), '1'], [...g.p(1.75, 1.1), '1 + i'], [...g.p(0.45, 2.15), '2i'], [...g.p(-2.2, 2.35), '−2 + 2i'], [...g.p(-4, -0.6), '−4']], { c: HYP, taille: 38 }) + texte(640, 95, 'longueur : × √2', { taille: 34 }) + texte(640, 145, 'angle : + π/4', { c: ANGLE, taille: 34 }) + tx(400, 510, '(1 + i)^{4} = −4', { taille: 46 }) + tx(400, 575, '(1 + i)^{8} = 16', { c: HYP, taille: 46 });
  add['26-cosinus-de-3-theta'] = page([['c = cos θ et s = sin θ', encre, 38], ['(c + is)^{3} = cos 3θ + i sin 3θ', HYP, 38], ['partie réelle : c^{3} − 3cs^{2}', encre, 38], ['s^{2} = 1 − c^{2}', encre, 38], ['cos 3θ = 4c^{3} − 3c', ADJ, 46]]);
  g = repere({ x0: 90, y0: 430, ux: 105, uy: 105, x2: 3.3, y2: 2.6, marge: 24 });
  const coiffe = (x, y, c) => ligne(x, y, x + 18, y, c, 4) + `<path d="M${r(x + 28)} ${r(y)}l-13 -7v14Z" fill="${c}"/>`;
  add['27-produit-scalaire'] = g.s + secteur(90, 430, (Math.atan(1 / 3) * 180) / PI, (Math.atan(2) * 180) / PI, 75) + fleche(90, 430, ...g.p(3, 1), ADJ) + fleche(90, 430, ...g.p(1, 2), HYP) + texte(178, 338, '45°', { c: ANGLE, taille: 34, ancre: 'start' }) + texte(g.p(3, 1)[0] - 10, g.p(3, 1)[1] - 28, 'v(3 ; 1)', { c: ADJ, taille: 38 }) + coiffe(g.p(3, 1)[0] - 73, g.p(3, 1)[1] - 58, ADJ) + texte(g.p(1, 2)[0] + 14, g.p(1, 2)[1] - 14, 'u(1 ; 2)', { c: HYP, taille: 38, ancre: 'start' }) + coiffe(g.p(1, 2)[0] + 14, g.p(1, 2)[1] - 44, HYP) + textes([[620, 215, '1 × 3 + 2 × 1 = 5'], [620, 440, '√5 × √10 × cos 45°'], [620, 495, '= 5']], { taille: 36 }) + textes([[620, 165, 'coordonnées']], { c: gris, taille: 34 }) + textes([[620, 390, 'longueurs et angle']], { c: gris, taille: 34 });

  // -------------------------------------------------------------- Leçon « Produit scalaire et Al-Kashi » (1re)
  const larg = (t, taille) => [...t].reduce((n, l) => n + ({ u: 0.61, v: 0.56, w: 0.78, M: 0.83, I: 0.28 }[l] ?? 0.72), 0) * taille;
  /** Nom de vecteur centré en x, avec sa flèche. */
  const vec = (x, y, t, { c = encre, taille = 42 } = {}) => { const w = Math.max(larg(t, taille), 24), h = y - taille * (/[A-Z]/.test(t) ? 0.92 : 0.74); return texte(x, y, t, { c, taille }) + ligne(x - w / 2, h, x + w / 2 - 6, h, c, 4) + `<path d="M${r(x + w / 2 + 5)} ${r(h)}l-14 -8v16Z" fill="${c}"/>`; };
  /** « a · b » suivi d'un texte, à partir de x. */
  const prod = (x, y, a, b, suite = '', { c = encre, ca = c, cb = c, taille = 42 } = {}) => { const wa = larg(a, taille), wb = larg(b, taille), t = taille; return vec(x + wa / 2, y, a, { c: ca, taille }) + texte(x + wa + 0.35 * t, y, '·', { c, taille }) + vec(x + wa + 0.7 * t + wb / 2, y, b, { c: cb, taille }) + (suite ? texte(x + wa + wb + 1.0 * t, y, suite, { c, taille, ancre: 'start' }) : ''); };
  /** Ligne de calcul avec vecteurs : « >u » désigne le vecteur u. Un seul élément <text>. */
  const chasse = { ' ': 0.278, '=': 0.584, '+': 0.584, '−': 0.584, '×': 0.584, '·': 0.333, '(': 0.333, ')': 0.333, '²': 0.333, '³': 0.333, '‖': 0.5, u: 0.611, v: 0.556, w: 0.778, 3: 0.556, 5: 0.556 };
  const ecrit = (x, y, l, { taille = 46, c = encre } = {}) => { let p = x, t = '', fl = ''; for (const m of l) { const nom = m.replace('>', ''), w = [...nom].reduce((n, k) => n + chasse[k], 0) * taille, h = y - taille * 0.74; t += `<tspan x="${r(p)}">${nom}</tspan>`; if (m[0] === '>') fl += ligne(p, h, p + w - 5, h, c, 4) + `<path d="M${r(p + w + 5)} ${r(h)}l-14 -8v16Z" fill="${c}"/>`; p += w + (m[0] === '>' ? 8 : 0); } return `<text y="${y}" font-size="${taille}" fill="${c}" font-weight="700" xml:space="preserve">${t}</text>` + fl; };
  const rangs = (l) => l.map(([a, b, c, fond], i) => { const y = 60 + i * (480 / l.length), h = 480 / l.length - 20; return cadre(45, y, 710, h, fond, 'none') + texte(70, y + h / 2 + 13, a, { ancre: 'start', taille: 36 }) + texte(735, y + h / 2 + 13, b, { ancre: 'end', taille: 36, c }); }).join('');

  const poi = [330, 330], fF = vers(poi, 270, 60);
  psa['01-la-part-utile'] = sol(462, 60, 740) + cadre(200, 320, 130, 128, peche, encre, 12) + ligne(222, 455, 222, 455, encre, 18) + ligne(308, 455, 308, 455, encre, 18) + secteur(...poi, 0, 60, 92) + ligne(...fF, fF[0], 330, gris, 5, '10 10') + fleche(...poi, ...fF, HYP) + fleche(...poi, fF[0], 330, ADJ) + texte(335, 170, '50 N', { c: HYP, taille: 42 }) + texte(345, 322, '60°', { c: ANGLE, taille: 34, ancre: 'start' }) + texte(482, 345, 'part utile : 25 N', { c: ADJ, taille: 36, ancre: 'start' }) + fleche(200, 510, 620, 510) + texte(410, 565, 'déplacement : 10 m', { taille: 40 });
  g = repere({ x0: 100, y0: 460, ux: 85, uy: 85, x2: 4.4, y2: 3.6, marge: 24 });
  psa['02-norme'] = g.s + ligne(...g.p(0, 0), ...g.p(4, 0), ADJ, 9) + ligne(...g.p(4, 0), ...g.p(4, 3), OPP, 7, '12 10') + fleche(...g.p(0, 0), ...g.p(4, 3), HYP) + textes([[270, 510, '4']], { c: ADJ, taille: 44 }) + texte(465, 345, '3', { c: OPP, taille: 44 }) + vec(230, 300, 'u', { c: HYP, taille: 48 }) + textes([[635, 220, '4² + 3² = 25'], [635, 290, '√25 = 5']], { taille: 42 }) + ecrit(545, 395, ['‖', '>u', '‖', ' = 5'], { c: HYP, taille: 52 });
  const oa = [100, 420], pu = [100 + 6 * 58, 420], pv = vers(oa, 4 * 58, 60);
  psa['03-avec-un-angle'] = secteur(...oa, 0, 60, 75) + fleche(...oa, ...pu, ADJ) + fleche(...oa, ...pv, HYP) + vec(300, 478, 'u', { c: ADJ, taille: 46 }) + texte(345, 478, ': 6', { c: ADJ, taille: 42 }) + vec(70, 290, 'v', { c: HYP, taille: 46 }) + texte(115, 290, ': 4', { c: HYP, taille: 42 }) + texte(185, 372, '60°', { c: ANGLE, taille: 40, ancre: 'start' }) + prod(500, 200, 'u', 'v', '', { ca: ADJ, cb: HYP, taille: 50 }) + textes([[625, 285, '6 × 4 × cos 60°'], [625, 355, '= 24 × 0,5']], { taille: 38 }) + texte(625, 440, '= 12', { taille: 54, c: ANGLE });
  const pA = [90, 430], pB = [90 + 6 * 62, 430], pH = [90 + 4 * 62, 430], pC = [pH[0], 430 - 3.4 * 62];
  psa['04-projection'] = forme([pA, pH, pC], fondTriangle) + ligne(...pC, ...pH, gris, 6, '12 10') + droitEn(pH, pA, pC, 24) + fleche(...pA, ...pB, ADJ) + fleche(...pA, ...pC, HYP) + ligne(...pA, ...pH, OPP, 14) + point(pH) + textes([[60, 440, 'A'], [pB[0] + 26, 440, 'B'], [pC[0] + 6, pC[1] - 18, 'C'], [pH[0], 482, 'H']], { taille: 42 }) + texte(214, 482, 'AH = 4', { c: OPP, taille: 38 }) + texte(276, 548, 'AB = 6', { c: ADJ, taille: 38 }) + prod(530, 215, 'AB', 'AC', '', { ca: ADJ, cb: HYP, taille: 44 }) + textes([[625, 295, '= AB × AH'], [625, 365, '= 6 × 4']], { taille: 42 }) + texte(625, 450, '= 24', { taille: 54, c: ANGLE });
  const trio = (x, a, nom, res2, c) => { const O3 = [x, 370], P3 = vers(O3, 150, 0), Q3 = vers(O3, 150, a); return (a === 90 ? droitEn(O3, P3, Q3, 28) : secteur(...O3, 0, a, 45)) + fleche(...O3, ...P3, ADJ) + fleche(...O3, ...Q3, HYP) + texte(x + 40, 445, nom, { taille: 36 }) + texte(x + 40, 510, res2, { c, taille: 44 }); };
  psa['05-signe'] = trio(70, 50, 'angle aigu', 'positif', ADJ) + trio(320, 90, 'angle droit', 'zéro', ANGLE) + trio(600, 130, 'angle obtus', 'négatif', OPP) + texte(400, 110, 'signe du produit scalaire', { taille: 44 });
  g = repere({ x0: 80, y0: 460, ux: 88, uy: 88, x2: 4.4, y2: 3.5, marge: 24 });
  psa['06-coordonnees'] = g.s + fleche(...g.p(0, 0), ...g.p(4, 1), ADJ) + fleche(...g.p(0, 0), ...g.p(2, 3), HYP) + vec(300, 455 - 5, 'u', { c: ADJ, taille: 42 }) + texte(400, 335, '(4 ; 1)', { c: ADJ, taille: 38 }) + vec(135, 310, 'v', { c: HYP, taille: 42 }) + texte(275, 170, '(2 ; 3)', { c: HYP, taille: 38 }) + prod(540, 180, 'u', 'v', '', { ca: ADJ, cb: HYP, taille: 48 }) + textes([[625, 260, '4 × 2 + 1 × 3'], [625, 330, '= 8 + 3']], { taille: 42 }) + texte(625, 420, '= 11', { taille: 54, c: ANGLE });
  g = repere({ x0: 190, y0: 470, ux: 95, uy: 95, x1: -1.3, x2: 3.3, y2: 3.5, marge: 18 });
  psa['07-orthogonaux'] = g.s + droitEn(g.p(0, 0), g.p(3, 1), g.p(-1, 3), 32) + fleche(...g.p(0, 0), ...g.p(3, 1), ADJ) + fleche(...g.p(0, 0), ...g.p(-1, 3), HYP) + texte(470, 325, '(3 ; 1)', { c: ADJ, taille: 38 }) + texte(100, 155, '(−1 ; 3)', { c: HYP, taille: 38 }) + vec(330, 385, 'u', { c: ADJ }) + vec(100, 330, 'v', { c: HYP }) + textes([[600, 160, '3 × (−1) + 1 × 3'], [600, 230, '= −3 + 3']], { taille: 40 }) + texte(620, 325, '= 0', { taille: 60, c: ANGLE });
  const cad = cadre(50, 40, 700, 520, '#fbfcfe', '#c3ccd8');
  psa['08-regles-de-calcul'] = cad + ecrit(95, 140, ['>u', ' · ', '>v', ' = ', '>v', ' · ', '>u']) + ecrit(95, 260, ['>u', ' · ', '>u', ' = ', '‖', '>u', '‖²'], { c: HYP }) + ecrit(95, 380, ['(3', '>u', ') · ', '>v', ' = ', '3 × (', '>u', ' · ', '>v', ')']) + ecrit(95, 500, ['>u', ' · (', '>v', ' + ', '>w', ') = ', '>u', ' · ', '>v', ' + ', '>u', ' · ', '>w'], { c: ADJ });
  psa['09-choisir-le-calcul'] = rangs([['longueurs et angle', 'avec le cosinus', ANGLE, fondAngle], ['une perpendiculaire', 'projection', OPP, peche], ['des coordonnées', 'xx′ + yy′', ADJ, menthe], ['trois longueurs', 'avec des carrés', HYP, ciel]]);

  const tA = [100, 440], e4 = 7.6, tB = [100 + 60 * e4, 440], tC = vers(tA, 45 * e4, 50);
  const noms4 = textes([[tA[0] - 34, 455, 'A'], [tB[0] + 32, 455, 'B'], [tC[0], tC[1] - 20, 'C']], { taille: 42 });
  const ter = (cb = OPP) => forme([tA, tB, tC]) + secteur(...tA, 0, 50, 72) + ligne(...tA, ...tB, ADJ, 9) + ligne(...tA, ...tC, HYP, 9) + ligne(...tB, ...tC, cb, 9) + noms4;
  psa['10-le-terrain'] = ter() + texte(328, 505, '60 m', { c: ADJ, taille: 46 }) + surCote(tA, tC, 66, '45 m', { c: HYP }) + texte(185, 415, '50°', { c: ANGLE, taille: 38, ancre: 'start' }) + surCote(tC, tB, 50, '?', { c: OPP, taille: 64 }) + texte(645, 180, 'pas d’angle droit', { taille: 34 });
  psa['11-developper'] = forme([tA, tB, tC]) + fleche(...tA, ...tB, ADJ) + fleche(...tA, ...tC, HYP) + fleche(...tB, ...tC, OPP) + noms4 + vec(590, 150, 'BC', { c: OPP, taille: 42 }) + texte(658, 150, '=', { taille: 40 }) + vec(560, 225, 'AC', { c: HYP, taille: 42 }) + texte(612, 225, '−', { taille: 42 }) + vec(664, 225, 'AB', { c: ADJ, taille: 42 }) + texte(195, 535, 'BC² = AC² + AB² − 2', { taille: 42, ancre: 'middle' }).replace('x="195"', 'x="300"') + prod(520, 535, 'AB', 'AC', '', { ca: ADJ, cb: HYP, taille: 42 });
  psa['12-formule-d-al-kashi'] = ter() + texte(178, 418, 'A', { c: ANGLE, taille: 38, ancre: 'start' }) + texte(328, 495, 'AB', { c: ADJ, taille: 42 }) + surCote(tA, tC, 46, 'AC', { c: HYP }) + surCote(tC, tB, 46, 'BC', { c: OPP }) + cadre(405, 60, 380, 160, '#fbfcfe', '#c3ccd8') + texte(595, 120, `<tspan fill="${OPP}">BC²</tspan> = <tspan fill="${ADJ}">AB²</tspan> + <tspan fill="${HYP}">AC²</tspan>`, { taille: 34 }) + texte(595, 185, `− 2 × <tspan fill="${ADJ}">AB</tspan> × <tspan fill="${HYP}">AC</tspan> × <tspan fill="${ANGLE}">cos A</tspan>`, { taille: 32 });
  psa['13-calcul-du-terrain'] = cahier([['BC² = 60² + 45²', encre], ['− 2 × 60 × 45 × cos 50°', encre], ['BC² ≈ 5 625 − 3 471', encre], ['BC² ≈ 2 154', encre], ['BC ≈ 46,4 m', OPP, 52]]);
  const cas = (x, a, u, t1, t2) => { const A5 = [x, 370], B5 = [x + 4 * u, 370], C5 = vers(A5, 3 * u, a); return forme([A5, B5, C5]) + (a === 90 ? droitEn(A5, B5, C5, 24) : secteur(...A5, 0, a, 34)) + ligne(...A5, ...B5, ADJ, 8) + ligne(...A5, ...C5, HYP, 8) + ligne(...B5, ...C5, OPP, 8) + texte(x + 2 * u, 480, t1, { taille: 36, c: ANGLE }) + texte(x + 2 * u, 535, t2, { taille: 38, c: OPP }); };
  psa['14-retrouver-pythagore'] = cas(50, 60, 43, 'A = 60°', 'BC ≈ 3,6') + cas(310, 90, 43, 'A = 90°', 'BC = 5') + cas(590, 120, 43, 'A = 120°', 'BC ≈ 6,1') + textes([[136, 418, '4'], [396, 418, '4'], [676, 418, '4']], { c: ADJ, taille: 36 }) + textes([[58, 320, '3'], [286, 318, '3'], [534, 325, '3']], { c: HYP, taille: 36 }) + textes([[30, 382, 'A'], [240, 382, 'B'], [115, 242, 'C']], { taille: 32 }) + texte(400, 100, 'AB = 4 et AC = 3 dans les trois cas', { taille: 38 });
  const q5 = parCotes([80, 420], 6, 5, 7, 58), a5 = (Math.acos(0.2) * 180) / PI;
  psa['15-trouver-un-angle'] = forme(q5) + secteur(...q5[0], 0, a5, 62) + ligne(...q5[0], ...q5[1], ADJ, 9) + ligne(...q5[0], ...q5[2], HYP, 9) + ligne(...q5[1], ...q5[2], OPP, 9) + textes([[50, 440, 'A'], [q5[1][0] + 28, 440, 'B'], [q5[2][0], q5[2][1] - 18, 'C']], { taille: 40 }) + texte(254, 475, '6', { c: ADJ, taille: 46 }) + texte(78, 285, '5', { c: HYP, taille: 46 }) + texte(325, 260, '7', { c: OPP, taille: 46 }) + texte(150, 375, '?', { c: ANGLE, taille: 48, ancre: 'start' }) + textes([[615, 190, 'cos A ='], [615, 255, '(6² + 5² − 7²)'], [615, 315, '÷ (2 × 6 × 5)'], [615, 380, '= 0,2']], { taille: 38 }) + texte(615, 475, 'A ≈ 78,5°', { c: ANGLE, taille: 50 });
  psa['16-ordre-des-calculs'] = cadre(45, 60, 710, 225, '#fdf1ec', OPP) + texte(400, 130, '(5 625 − 5 400) × cos 50°', { taille: 42 }) + texte(400, 190, '≈ 145, donc BC ≈ 12 m', { taille: 38 }) + texte(400, 255, 'faux : 12 + 45 est plus petit que 60', { c: OPP, taille: 36 }) + cadre(45, 315, 710, 225, menthe, ADJ) + texte(400, 385, '5 625 − (5 400 × cos 50°)', { taille: 42 }) + texte(400, 445, '≈ 2 154, donc BC ≈ 46,4 m', { taille: 38 }) + texte(400, 510, 'juste : la multiplication d’abord', { c: ADJ, taille: 36 });
  psa['17-choisir-la-formule'] = rangs([['angle droit, deux côtés', 'Pythagore', ADJ, menthe], ['angle droit, un angle aigu', 'cos, sin, tan', HYP, ciel], ['deux côtés, l’angle entre eux', 'Al-Kashi', ANGLE, fondAngle], ['trois côtés', 'Al-Kashi', ANGLE, fondAngle]]);
  psa['18-loi-des-sinus'] = ter() + secteur(...tB, 180 - 47.97, 180, 60) + texte(178, 418, '50°', { c: ANGLE, taille: 36, ancre: 'start' }) + texte(tB[0] - 72, 418, '?', { c: ANGLE, taille: 42, ancre: 'end' }) + surCote(tA, tC, 66, '45 m', { c: HYP }) + surCote(tC, tB, 92, '≈ 46,4 m', { c: OPP, taille: 40 }) + texte(400, 535, 'BC/sin A = AC/sin B = AB/sin C', { taille: 42 });

  g = repere({ x0: 90, y0: 480, ux: 76, uy: 76, x2: 5.3, y2: 4.3, marge: 20 });
  const [gA3, gB3, gC3] = [g.p(1, 1), g.p(5, 3), g.p(0, 3)];
  psa['19-prouver-un-angle-droit'] = g.s + forme([gA3, gB3, gC3], fondTriangle, pale) + droitEn(gA3, gB3, gC3, 24) + fleche(...gA3, ...gB3, ADJ) + fleche(...gA3, ...gC3, HYP) + textes([[gA3[0] + 4, gA3[1] + 46, 'A'], [gB3[0] + 14, gB3[1] - 16, 'B'], [gC3[0] + 34, gC3[1] - 14, 'C']], { taille: 40 }) + vec(570, 170, 'AB', { c: ADJ, taille: 40 }) + texte(612, 170, '(4 ; 2)', { c: ADJ, taille: 40, ancre: 'start' }) + vec(570, 245, 'AC', { c: HYP, taille: 40 }) + texte(612, 245, '(−1 ; 2)', { c: HYP, taille: 40, ancre: 'start' }) + texte(640, 335, '4 × (−1) + 2 × 2', { taille: 36 }) + texte(640, 420, '= 0', { c: ANGLE, taille: 56 });
  g = repere({ x0: 80, y0: 540, ux: 38, uy: 38, x2: 8, y2: 12.4, marge: 16 });
  psa['20-calculer-un-angle'] = g.s + secteur(...g.p(0, 0), (Math.atan(3 / 4) * 180) / PI, (Math.atan(12 / 5) * 180) / PI, 85) + fleche(...g.p(0, 0), ...g.p(4, 3), ADJ) + fleche(...g.p(0, 0), ...g.p(5, 12), HYP) + texte(320, 415, '(4 ; 3)', { c: ADJ, taille: 38 }) + texte(350, 110, '(5 ; 12)', { c: HYP, taille: 38 }) + vec(180, 520, 'u', { c: ADJ }) + vec(130, 290, 'v', { c: HYP }) + texte(165, 437, 'θ', { c: ANGLE, taille: 40, ancre: 'start' }) + textes([[610, 200, '4 × 5 + 3 × 12 = 56'], [610, 270, 'normes : 5 et 13'], [610, 340, 'cos θ = 56 ÷ 65']], { taille: 36 }) + texte(610, 440, 'θ ≈ 30,5°', { c: ANGLE, taille: 50 });
  const cM = vers([270, 310], 200, 62), dA = [70, 310], dB = [470, 310];
  psa['21-cercle-de-diametre'] = `<circle cx="270" cy="310" r="200" fill="#fbfcfe" stroke="${encre}" stroke-width="6"/>` + forme([cM, dA, dB], fondTriangle) + ligne(...dA, ...dB, ADJ, 8) + droitEn(cM, dA, dB, 28) + fleche(...cM, ...dA, HYP) + fleche(...cM, ...dB, OPP) + point(cM) + textes([[40, 325, 'A'], [502, 325, 'B'], [cM[0] + 14, cM[1] - 24, 'M']], { taille: 42 }) + prod(530, 180, 'MA', 'MB', '= 0', { ca: HYP, cb: OPP, taille: 40 }) + textes([[650, 420, 'M est sur'], [650, 470, 'le cercle de'], [650, 520, 'diamètre [AB]']], { taille: 36 });
  const mI = [270, 400], mA = [90, 400], mB = [450, 400], mM = vers(mI, 300, 70);
  psa['22-passer-par-le-milieu'] = ligne(...mA, ...mB, ADJ, 8) + ligne(...mI, ...mM, ANGLE, 8) + fleche(...mM, ...mA, HYP) + fleche(...mM, ...mB, OPP) + [mI, mM].map((p) => point(p)).join('') + textes([[60, 415, 'A'], [482, 415, 'B'], [270, 452, 'I'], [mM[0] + 4, mM[1] - 24, 'M']], { taille: 42 }) + [180, 360].map((x) => ligne(x - 6, 386, x + 6, 414, encre, 5)).join('') + prod(520, 200, 'MA', 'MB', '', { ca: HYP, cb: OPP, taille: 44 }) + texte(630, 280, '= MI² − IA²', { taille: 44 }) + textes([[400, 535, 'MI = 5 et IA = 3 : 25 − 9 = 16']], { taille: 42, c: ANGLE });
  const bA = [100, 430], bu = 8.6, bras = parCotes(bA, 45, 30, 25, bu), aE = (Math.acos(-1 / 3) * 180) / PI;
  const versE = (P) => (Math.atan2(bras[2][1] - P[1], P[0] - bras[2][0]) * 180) / PI;
  psa['23-bras-de-robot'] = secteur(...bras[2], versE(bras[0]) + 360, versE(bras[1]) + 360, 58) + ligne(...bras[0], ...bras[1], gris, 6, '14 12') + ligne(...bras[0], ...bras[2], HYP, 20) + ligne(...bras[2], ...bras[1], ADJ, 20) + cadre(70, 445, 60, 60, pale, encre, 6) + bras.map((p) => point(p, encre, 17)).join('') + texte(200, 285, '30 cm', { c: HYP, taille: 40 }) + texte(480, 290, '25 cm', { c: ADJ, taille: 40 }) + texte(300, 480, '45 cm', { c: gris, taille: 40 }) + texte(bras[2][0], bras[2][1] - 34, 'coude', { taille: 38 }) + textes([[bras[1][0] + 20, 485, 'pince'], [100, 550, 'épaule']], { taille: 36 }) + texte(bras[2][0] + 14, bras[2][1] + 100, '?', { c: ANGLE, taille: 46 }) + texte(660, 170, 'coude', { c: ANGLE, taille: 42 }) + texte(660, 225, '≈ 109,5°', { c: ANGLE, taille: 46 });
  const oA = [330, 430], oB = [330 + 4 * 62, 430], oH = [330 - 2 * 62, 430], oC = [oH[0], 430 - 3.4 * 62];
  psa['24-projection-angle-obtus'] = secteur(...oA, 0, 180 - (Math.atan(1.7) * 180) / PI, 50) + ligne(oH[0] - 70, 430, ...oA, gris, 5, '10 10') + ligne(...oC, ...oH, gris, 6, '12 10') + droitEn(oH, oA, oC, 24) + fleche(...oA, ...oB, ADJ) + fleche(...oA, ...oC, HYP) + ligne(...oA, ...oH, OPP, 14) + point(oH) + point(oA) + textes([[oA[0], 482, 'A'], [oB[0] + 26, 445, 'B'], [oC[0], oC[1] - 18, 'C'], [oH[0] - 28, 478, 'H']], { taille: 42 }) + texte(258, 535, 'AH = 2', { c: OPP, taille: 38 }) + texte(470, 482, 'AB = 4', { c: ADJ, taille: 38 }) + prod(500, 160, 'AB', 'AC', '', { ca: ADJ, cb: HYP, taille: 44 }) + textes([[600, 235, '= −AB × AH']], { taille: 42 }) + texte(600, 320, '= −8', { taille: 54, c: ANGLE });

  // -------------------------------------------------------------- Leçon « Angles et triangles » (6e)
  /** Nom d'angle avec son chapeau, centré en x. */
  const chapeau = (x, y, t, { c = ANGLE, taille = 60 } = {}) => { const w = larg(t, taille); return texte(x, y, t, { c, taille }) + `<path d="M${r(x - w / 2)} ${r(y - taille * 0.84)}L${r(x)} ${r(y - taille * 1.1)}L${r(x + w / 2)} ${r(y - taille * 0.84)}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`; };
  const ouvre = (S, de, a, l, { l2 = l, ray = 80, c = ANGLE, fond = fondAngle, trait = encre } = {}) => (a - de === 90 ? droitEn(S, vers(S, 50, de), vers(S, 50, a), 36) : secteur(...S, de, a, ray, c, fond)) + ligne(...S, ...vers(S, l, de), trait, 9) + ligne(...S, ...vers(S, l2, a), trait, 9);
  const dansAngle = (S, d, l, t, o = {}) => { const p = vers(S, l, d); return texte(p[0], p[1] + (o.taille ?? 40) * 0.35, t, { c: ANGLE, taille: 40, ...o }); };
  /** Triangle : base [AB] horizontale de longueur l, angles a en A et b en B. Rend [A, B, C]. */
  const parAngles = (A, l, a, b) => { const k = (l * Math.sin(rad(b))) / Math.sin(rad(a + b)); return [A, [A[0] + l, A[1]], vers(A, k, a)]; };
  /** Secteur au sommet S, entre les directions de P et de Q. */
  const coin = (S, P, Q, ray, c = ANGLE, fond = fondAngle) => { const d = (T) => ((Math.atan2(S[1] - T[1], T[0] - S[0]) * 180) / PI + 360) % 360; let [u, v] = [d(P), d(Q)].sort((x, y) => x - y); if (v - u > 180) [u, v] = [v, u + 360]; return secteur(...S, u, v, ray, c, fond); };
  const contour = ([A, B, C2], c = encre, ep = 9) => ligne(...A, ...B, c, ep) + ligne(...B, ...C2, c, ep) + ligne(...A, ...C2, c, ep);
  const nomsABC = ([A, B, C2]) => textes([[A[0] - 30, A[1] + 18, 'A'], [B[0] + 32, B[1] + 18, 'B'], [C2[0], C2[1] - 20, 'C']], { taille: 44 });
  /** Trait de codage au milieu de [PQ]. */
  const code = (P, Q, c = OPP) => { const m = entre(P, Q, 0.5), l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), n = [(-(Q[1] - P[1]) * 16) / l, ((Q[0] - P[0]) * 16) / l]; return ligne(m[0] - n[0], m[1] - n[1], m[0] + n[0], m[1] + n[1], c, 6); };

  /** Petit trait sur l'arc d'un angle, pour coder des angles égaux. */
  const mi = (S, P, Q) => { const a = (T) => ((Math.atan2(S[1] - T[1], T[0] - S[0]) * 180) / PI + 360) % 360; const [u, v] = [a(P), a(Q)].sort((x, y) => x - y); return v - u > 180 ? (u + v) / 2 + 180 : (u + v) / 2; };
  const codeA = (S, a, ray, c = OPP) => ligne(...vers(S, ray - 13, a), ...vers(S, ray + 13, a), c, 6);
  const codeCoin = (S, P, Q, ray) => codeA(S, mi(S, P, Q), ray);
  const mesure = (S, P, Q, l, tx, o) => dansAngle(S, mi(S, P, Q), l, tx, o);
  /** Fait tourner des points autour du premier, de a degrés. */
  const penche = (pts, a) => pts.map((p) => { const x = p[0] - pts[0][0], y = pts[0][1] - p[1]; return vers(pts[0], Math.hypot(x, y), (Math.atan2(y, x) * 180) / PI + a); });
  let s0 = [140, 440];
  agt['01-angle'] = ouvre(s0, 0, 42, 560, { ray: 150 }) + point(s0, OPP, 14) + texte(150, 510, 'sommet', { c: OPP, taille: 44 }) + textes([[520, 500, 'côté'], [330, 200, 'côté']], { taille: 44 }) + dansAngle(s0, 20, 240, 'angle', { taille: 48 });
  s0 = [130, 430];
  agt['02-noter-un-angle'] = ouvre(s0, 0, 50, 390, { ray: 90 }) + [s0, vers(s0, 320, 0), vers(s0, 320, 50)].map((p) => point(p)).join('') + texte(100, 480, 'B', { c: OPP, taille: 52 }) + textes([[450, 490, 'C'], [300, 160, 'A']], { taille: 52 }) + chapeau(620, 240, 'ABC', { taille: 80 }) + textes([[620, 330, 'le sommet B'], [620, 380, 'est au milieu']], { taille: 38, c: OPP });
  agt['03-cotes-prolonges'] = ouvre([70, 420], 0, 40, 190, { ray: 80 }) + ouvre([380, 420], 0, 40, 370, { ray: 80 }) + textes([[205, 385, '40°'], [515, 385, '40°']], { c: ANGLE, taille: 44 }) + textes([[165, 490, 'côtés courts'], [565, 490, 'côtés longs']], { taille: 38 }) + texte(400, 100, 'le même angle', { c: ANGLE, taille: 52 });
  s0 = [130, 500];
  agt['04-degre'] = secteur(...s0, 0, 90, 330, ANGLE, '#fbfcfe') + secteur(...s0, 0, 10, 330) + Array.from({ length: 8 }, (_, i) => ligne(...s0, ...vers(s0, 330, 10 * (i + 1)), pale, 3)).join('') + ligne(...s0, ...vers(s0, 390, 0), encre, 9) + ligne(...s0, ...vers(s0, 390, 90), encre, 9) + droitEn(s0, vers(s0, 50, 0), vers(s0, 50, 90), 36) + texte(560, 455, '10°', { c: ANGLE, taille: 48 }) + textes([[600, 170, 'angle droit :']], { taille: 44 }) + texte(600, 250, '90°', { c: ANGLE, taille: 72 });
  const trois = (l) => l.map(([x, a, n, t, c]) => ouvre([x, 380], 0, a, 165, { ray: 55 }) + texte(x + 60, 460, n, { taille: 42 }) + texte(x + 60, 520, t, { c, taille: 36 })).join('');
  agt['05-aigu-droit-obtus'] = trois([[60, 50, 'aigu', '50°', ADJ], [330, 90, 'droit', '90°', ANGLE], [610, 130, 'obtus', '130°', OPP]]);
  const plein = [660, 250];
  agt['06-nul-plat-plein'] = ligne(50, 250, 210, 250, encre, 9) + point([50, 250], encre, 12) + secteur(400, 250, 0, 180, 62) + ligne(290, 250, 510, 250, encre, 9) + point([400, 250], encre, 12) + `<circle cx="660" cy="250" r="62" fill="${fondAngle}" stroke="${ANGLE}" stroke-width="5"/>` + ligne(...plein, 775, 250, encre, 9) + point(plein, encre, 12) + textes([[130, 390, 'nul'], [400, 390, 'plat'], [660, 390, 'plein']], { taille: 46 }) + textes([[130, 460, '0°'], [400, 460, '180°'], [660, 460, '360°']], { c: ANGLE, taille: 48 });
  s0 = [130, 470];
  agt['07-angles-adjacents'] = secteur(...s0, 0, 35, 130, ADJ, menthe) + secteur(...s0, 35, 80, 130, OPP, peche) + [0, 35, 80].map((a) => ligne(...s0, ...vers(s0, 400, a), encre, 9)).join('') + dansAngle(s0, 17, 200, '35°', { c: ADJ, taille: 46 }) + dansAngle(s0, 57, 200, '45°', { c: OPP, taille: 46 }) + texte(490, 215, 'côté commun', { taille: 36, ancre: 'start' }) + texte(640, 400, '35 + 45 = 80', { taille: 40 });
  s0 = [380, 380];
  agt['08-angles-supplementaires'] = secteur(...s0, 0, 50, 90, ADJ, menthe) + secteur(...s0, 50, 180, 90, OPP, peche) + ligne(60, 380, 740, 380, encre, 9) + ligne(...s0, ...vers(s0, 340, 50), encre, 9) + point(s0, encre, 12) + texte(520, 345, '50°', { c: ADJ, taille: 50 }) + texte(270, 280, '130°', { c: OPP, taille: 50 }) + texte(400, 510, '50° + 130° = 180°', { c: ANGLE, taille: 52 });
  s0 = [400, 270];
  agt['09-opposes-par-le-sommet'] = secteur(...s0, 0, 40, 100) + secteur(...s0, 180, 220, 100) + ligne(80, 270, 720, 270, encre, 9) + ligne(...vers(s0, 310, 40), ...vers(s0, 310, 220), encre, 9) + point(s0, encre, 12) + codeA(s0, 20, 100) + codeA(s0, 200, 100) + textes([[575, 250, '40°'], [225, 325, '40°']], { c: ANGLE, taille: 50 }) + texte(400, 555, 'deux angles égaux', { taille: 46, c: ANGLE });

  const cR = [400, 470], RR = 330, trente = [0, 30, 60, 90, 120, 150, 180];
  /** Rapporteur à deux graduations : celle de l'intérieur part de la droite, celle de l'extérieur part de la gauche. */
  const rapporteur = (cInt = gris, cExt = gris) => `<path d="M${cR[0] - RR} ${cR[1]}A${RR} ${RR} 0 0 1 ${cR[0] + RR} ${cR[1]}Z" fill="#fbfcfe" stroke="${encre}" stroke-width="5"/>` + Array.from({ length: 17 }, (_, i) => 10 * (i + 1)).map((a) => ligne(...vers(cR, RR - (a % 30 ? 14 : 22), a), ...vers(cR, RR, a), encre, 4)).join('')
    + textes(trente.map((a) => { const p = vers(cR, RR - 48, a); return [p[0], p[1] + (a % 180 ? 11 : -10), String(180 - a)]; }), { c: cExt, taille: 30 }) + textes(trente.map((a) => { const p = vers(cR, RR - 104, a); return [p[0], p[1] + (a % 180 ? 11 : -10), String(a)]; }), { c: cInt, taille: 30 }) + point(cR, OPP, 12);
  agt['10-rapporteur'] = rapporteur() + texte(400, 545, 'centre', { c: OPP, taille: 42 }) + fleche(626, 560, 626, 482, ADJ) + fleche(118, 560, 118, 482, ADJ) + textes([[700, 560, 'zéro'], [195, 560, 'zéro']], { c: ADJ, taille: 42 });
  const lu = (a) => { const p = vers(cR, RR - 104, a); return `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="36" fill="#fff" stroke="${ANGLE}" stroke-width="5"/>` + texte(p[0], p[1] + 12, a, { c: ANGLE, taille: 34 }); };
  const cotesR = (a) => ligne(...cR, 770, cR[1], ADJ, 9) + ligne(...cR, ...vers(cR, 385, a), ADJ, 9) + point(cR, OPP, 12);
  agt['11-mesurer'] = rapporteur(ANGLE, pale) + secteur(...cR, 0, 60, 80) + cotesR(60) + lu(60) + `<circle cx="${r(vers(cR, RR - 46, 60)[0])}" cy="${r(vers(cR, RR - 46, 60)[1])}" r="27" fill="#fff" stroke="${pale}" stroke-width="4"/>` + texte(vers(cR, RR - 46, 60)[0], vers(cR, RR - 46, 60)[1] + 10, 120, { c: gris, taille: 28 }) + texte(400, 550, 'zéro à droite : lis 60°', { c: ANGLE, taille: 46 });
  agt['12-deux-graduations'] = rapporteur(ANGLE, pale) + secteur(...cR, 0, 150, 80) + cotesR(150) + lu(150) + `<circle cx="${r(vers(cR, RR - 40, 150)[0])}" cy="${r(vers(cR, RR - 40, 150)[1])}" r="25" fill="#fff" stroke="${gris}" stroke-width="4"/>` + texte(vers(cR, RR - 40, 150)[0], vers(cR, RR - 40, 150)[1] + 10, 30, { c: gris, taille: 28 }) + texte(400, 550, '150°, pas 30° : angle obtus', { c: ANGLE, taille: 44 });
  s0 = [360, 420];
  agt['13-estimer-d-abord'] = ouvre(s0, 0, 125, 330, { ray: 90 }) + ligne(...s0, ...vers(s0, 330, 90), OPP, 6, '14 12') + texte(395, 110, 'angle droit', { c: OPP, taille: 38, ancre: 'start' }) + texte(400, 520, 'plus de 90°, moins de 180°', { c: ANGLE, taille: 46 });
  const pas = (x, n) => cadre(x, 90, 236, 380, '#fbfcfe', '#c3ccd8') + `<circle cx="${x + 38}" cy="130" r="24" fill="${encre}"/>` + texte(x + 38, 142, n, { c: '#ffffff', taille: 32 });
  const b0 = (x) => [x + 32, 400];
  const b1 = (x) => [x + 105, 400], R14 = 95;
  agt['14-construire-un-angle'] = pas(28, '1') + pas(282, '2') + pas(536, '3') + `<path d="M${b1(282)[0] - R14} 400A${R14} ${R14} 0 0 1 ${b1(282)[0] + R14} 400Z" fill="${ciel}" stroke="${HYP}" stroke-width="4"/>` + [30, 60, 90, 120, 150].map((a) => ligne(...vers(b1(282), R14 - 14, a), ...vers(b1(282), R14, a), HYP, 4)).join('') + [28, 282].map((x) => ligne(...b1(x), x + 225, 400, encre, 8) + point(b1(x), encre, 11)).join('') + point(vers(b1(282), R14, 50), OPP, 12) + dansAngle(b1(282), 50, 142, '50°', { c: OPP, taille: 38 }) + ouvre(b1(536), 0, 50, 120, { l2: 175, ray: 45 }) + point(b1(536), encre, 11) + point(vers(b1(536), R14, 50), OPP, 12) + dansAngle(b1(536), 20, 88, '50°', { taille: 36 }) + textes([[146, 530, 'un côté'], [400, 530, 'un repère'], [654, 530, 'l’autre côté']], { taille: 36 });
  agt['28-angle-penche'] = `<g transform="translate(0 -45) rotate(-10 ${cR.join(' ')})">` + rapporteur(pale, ANGLE) + secteur(...cR, 60, 180, 80) + ligne(...cR, 30, cR[1], ADJ, 9) + ligne(...cR, ...vers(cR, 385, 60), ADJ, 9) + point(cR, OPP, 12) + `<circle cx="${r(vers(cR, RR - 48, 60)[0])}" cy="${r(vers(cR, RR - 48, 60)[1])}" r="38" fill="#fff" stroke="${ANGLE}" stroke-width="5"/>` + texte(vers(cR, RR - 48, 60)[0], vers(cR, RR - 48, 60)[1] + 12, 120, { c: ANGLE, taille: 34 }) + '</g>' + texte(440, 565, 'zéro à gauche : lis 120°', { c: ANGLE, taille: 44 });
  s0 = [130, 460];
  agt['15-bissectrice'] = secteur(...s0, 0, 35, 130, ADJ, menthe) + secteur(...s0, 35, 70, 130, ADJ, menthe) + ligne(...s0, ...vers(s0, 430, 0), encre, 9) + ligne(...s0, ...vers(s0, 430, 70), encre, 9) + ligne(...s0, ...vers(s0, 520, 35), OPP, 8) + codeA(s0, 17.5, 130) + codeA(s0, 52.5, 130) + dansAngle(s0, 17, 200, '35°', { c: ADJ, taille: 46 }) + dansAngle(s0, 53, 200, '35°', { c: ADJ, taille: 46 }) + texte(520, 130, 'bissectrice', { c: OPP, taille: 42 }) + texte(640, 400, '70 ÷ 2 = 35', { taille: 40 });

  const tri = parAngles([190, 460], 430, 70, 50);
  const troisCoins = (t, ray) => coin(t[0], t[1], t[2], ray, ADJ, menthe) + coin(t[1], t[0], t[2], ray, HYP, ciel) + coin(t[2], t[0], t[1], ray, OPP, peche);
  agt['16-trois-angles'] = troisCoins(tri, 80) + contour(tri) + nomsABC(tri) + textes([[400, 540, '3 sommets, 3 côtés, 3 angles']], { taille: 42 });
  const petit3 = parAngles([50, 400], 300, 70, 50), F = [590, 400];
  agt['17-somme-180'] = troisCoins(petit3, 62) + contour(petit3, encre, 7) + fleche(385, 300, 440, 300) + secteur(...F, 0, 70, 120, ADJ, menthe) + secteur(...F, 70, 130, 120, OPP, peche) + secteur(...F, 130, 180, 120, HYP, ciel) + ligne(440, 400, 740, 400, encre, 7) + texte(150, 380, '70°', { c: ADJ, taille: 36 }) + texte(255, 385, '50°', { c: HYP, taille: 36 }) + texte(150, 252, '60°', { c: OPP, taille: 36 }) + texte(400, 520, '70° + 50° + 60° = 180°', { c: ANGLE, taille: 52 });
  const t18 = penche(parAngles([90, 470], 400, 65, 40), 20);
  agt['18-troisieme-angle'] = coin(t18[0], t18[1], t18[2], 60, ADJ, menthe) + coin(t18[1], t18[0], t18[2], 75, HYP, ciel) + coin(t18[2], t18[0], t18[1], 60) + contour(t18) + mesure(t18[0], t18[1], t18[2], 112, '65°', { c: ADJ, taille: 42 }) + mesure(t18[1], t18[0], t18[2], 125, '40°', { c: HYP, taille: 40 }) + mesure(t18[2], t18[0], t18[1], 95, '?', { taille: 54 }) + textes([[625, 230, '65 + 40 = 105'], [625, 310, '180 − 105']], { taille: 42 }) + texte(625, 400, '= 75°', { c: ANGLE, taille: 56 });
  const t19 = penche([[70, 310], [450, 310], [450, 310 - 380 * Math.tan(rad(35))]], -20);
  agt['19-triangle-rectangle'] = coin(t19[0], t19[1], t19[2], 90, ADJ, menthe) + coin(t19[2], t19[0], t19[1], 62, HYP, ciel) + droitEn(t19[1], t19[0], t19[2], 34) + contour(t19) + mesure(t19[0], t19[1], t19[2], 145, '35°', { c: ADJ, taille: 42 }) + mesure(t19[2], t19[0], t19[1], 108, '55°', { c: HYP, taille: 40 }) + texte(655, 310, '35° + 55°', { taille: 42 }) + texte(655, 385, '= 90°', { c: ANGLE, taille: 52 });
  const t20 = parAngles([170, 460], 400, 65, 65);
  const iso = (t) => code(t[0], t[2]) + code(t[1], t[2]);
  agt['20-triangle-isocele'] = coin(t20[0], t20[1], t20[2], 70) + coin(t20[1], t20[0], t20[2], 70) + contour(t20) + iso(t20) + codeCoin(t20[0], t20[1], t20[2], 70) + codeCoin(t20[1], t20[0], t20[2], 70) + textes([[295, 430, '65°'], [447, 430, '65°']], { c: ANGLE, taille: 42 }) + textes([[370, 520, 'la base']], { taille: 40 }) + texte(620, 160, 'deux côtés égaux', { c: OPP, taille: 34 });
  const t21 = parAngles([70, 480], 270, 70, 70);
  agt['21-calculer-dans-un-isocele'] = coin(t21[2], t21[0], t21[1], 95, OPP, peche) + coin(t21[0], t21[1], t21[2], 58) + coin(t21[1], t21[0], t21[2], 58) + contour(t21) + iso(t21) + texte(205, 270, '40°', { c: OPP, taille: 40 }) + codeCoin(t21[0], t21[1], t21[2], 58) + codeCoin(t21[1], t21[0], t21[2], 58) + textes([[164, 455, '?'], [246, 455, '?']], { c: ANGLE, taille: 44 }) + textes([[580, 220, '180 − 40 = 140'], [580, 300, '140 ÷ 2']], { taille: 44 }) + texte(580, 390, '= 70°', { c: ANGLE, taille: 58 });
  const t22 = parAngles([190, 460], 420, 60, 60);
  agt['22-triangle-equilateral'] = coin(t22[0], t22[1], t22[2], 72) + coin(t22[1], t22[0], t22[2], 72) + coin(t22[2], t22[0], t22[1], 72) + contour(t22) + iso(t22) + code(t22[0], t22[1]) + [0, 1, 2].map((i) => codeCoin(t22[i], t22[(i + 1) % 3], t22[(i + 2) % 3], 72)).join('') + textes([[318, 425, '60°'], [482, 425, '60°'], [400, 245, '60°']], { c: ANGLE, taille: 44 }) + texte(400, 550, '180 ÷ 3 = 60', { taille: 46 });
  const t23 = parAngles([110, 450], 510, 50, 60);
  agt['23-construire-un-triangle'] = coin(t23[0], t23[1], t23[2], 80, ADJ, menthe) + coin(t23[1], t23[0], t23[2], 80, HYP, ciel) + ligne(...t23[0], ...vers(t23[0], 560, 50), ADJ, 7) + ligne(...t23[1], ...vers(t23[1], 500, 120), HYP, 7) + ligne(...t23[0], ...t23[1], encre, 10) + point(t23[2], OPP, 14) + textes([[80, 468, 'A'], [652, 468, 'B']], { taille: 44 }) + texte(t23[2][0] + 60, t23[2][1] + 14, 'C', { c: OPP, taille: 48 }) + texte(365, 515, '6 cm', { taille: 46 }) + texte(245, 420, '50°', { c: ADJ, taille: 42 }) + texte(490, 415, '60°', { c: HYP, taille: 42 });
  const u24 = 66, P24 = [100, 400], Q24 = [100 + 9 * u24, 400];
  const arcDe = (O, ray, a, b, c) => `<path d="M${vers(O, ray, a).map(r).join(' ')}A${ray} ${ray} 0 0 0 ${vers(O, ray, b).map(r).join(' ')}" fill="none" stroke="${c}" stroke-width="7"/>`;
  agt['24-trois-longueurs'] = arcDe(P24, 3 * u24, -8, 75, ADJ) + arcDe(Q24, 4 * u24, 105, 188, HYP) + ligne(...P24, ...Q24, encre, 9) + ligne(...P24, ...vers(P24, 3 * u24, 40), ADJ, 7, '12 10') + ligne(...Q24, ...vers(Q24, 4 * u24, 140), HYP, 7, '12 10') + point(P24) + point(Q24) + texte(120, 300, '3 cm', { c: ADJ, taille: 38 }) + texte(630, 285, '4 cm', { c: HYP, taille: 38 }) + texte(400, 482, '9 cm', { taille: 44 }) + texte(400, 550, '3 + 4 = 7 : trop court', { c: OPP, taille: 48 });
  const A27 = [130, 450], u27 = 60, B27 = [130 + 9 * u27, 450], C27 = [130 + (46 / 9) * u27, 450 - Math.sqrt(36 - (46 / 9) ** 2) * u27], d27 = (O) => (Math.atan2(O[1] - C27[1], C27[0] - O[0]) * 180) / PI;
  agt['27-construire-au-compas'] = arcDe(A27, 6 * u27, d27(A27) - 14, d27(A27) + 16, ADJ) + arcDe(B27, 5 * u27, d27(B27) - 18, d27(B27) + 16, HYP) + ligne(...A27, ...C27, ADJ, 7, '12 10') + ligne(...B27, ...C27, HYP, 7, '12 10') + ligne(...A27, ...B27, encre, 9) + point(A27) + point(B27) + point(C27, OPP, 13) + textes([[96, 466, 'A'], [706, 466, 'B']], { taille: 44 }) + texte(C27[0] - 4, C27[1] - 62, 'C', { c: OPP, taille: 48 }) + texte(245, 330, '6 cm', { c: ADJ, taille: 42 }) + texte(620, 330, '5 cm', { c: HYP, taille: 42 }) + texte(400, 520, '9 cm', { taille: 44 });
  const toit = parAngles([130, 330], 540, 35, 35);
  agt['25-pente-du-toit'] = cadre(180, 330, 440, 190, '#fbfcfe', encre, 0) + cadre(365, 400, 70, 120, peche, encre, 0) + forme(toit, '#fff') + coin(toit[0], toit[1], toit[2], 90, ADJ, menthe) + coin(toit[1], toit[0], toit[2], 90, ADJ, menthe) + coin(toit[2], toit[0], toit[1], 55) + contour(toit) + codeCoin(toit[0], toit[1], toit[2], 90) + codeCoin(toit[1], toit[0], toit[2], 90) + textes([[282, 314, '35°'], [518, 314, '35°']], { c: ADJ, taille: 42 }) + texte(400, 270, '?', { c: ANGLE, taille: 52 }) + texte(400, 572, '180 − 35 − 35 = 110', { taille: 40, c: ANGLE });
  const semb = (x, b) => { const h = b * Math.tan(rad(35)), P = [x, 430], Q = [x + b, 430], S = [x + b, 430 - h], k = b / 380; return coin(P, Q, S, 90 * k + 20, ADJ, menthe) + coin(S, P, Q, 45 * k + 18, HYP, ciel) + droitEn(Q, P, S, 26 * k + 10) + contour([P, Q, S], encre, 8); };
  agt['26-memes-angles'] = semb(40, 260) + semb(370, 380) + textes([[176, 412, '35°'], [535, 408, '35°']], { c: ADJ, taille: 34 }) + textes([[262, 340, '55°'], [700, 272, '55°']], { c: HYP, taille: 34 }) + texte(400, 100, 'mêmes angles, même forme', { c: ANGLE, taille: 48 }) + textes([[170, 500, 'petit'], [560, 500, 'grand']], { taille: 42 });

  // -------------------------------------------------------------- Leçon « Proportionnalité et échelles » (6e)
  /** Tableau : une ligne par grandeur, nom et unité à gauche. Rend le dessin et le centre de chaque colonne. */
  const tableau = (y, lignes, { x = 50, l1 = 270, l = 700, h = 100, cs = [HYP, ADJ], t = 44 } = {}) => { const n = lignes[0].length - 1, w = (l - l1) / n, cx2 = (i) => x + l1 + w * (i + 0.5); return { cx: cx2, bas: y + 2 * h, s: cadre(x, y, l, h, ciel, 'none', 0) + cadre(x, y + h, l, h, menthe, 'none', 0) + cadre(x, y, l, 2 * h, 'none', encre, 0) + ligne(x, y + h, x + l, y + h, encre, 4) + Array.from({ length: n }, (_, i) => ligne(x + l1 + w * i, y, x + l1 + w * i, y + 2 * h, encre, 4)).join('') + lignes.map((v, i) => texte(x + 18, y + h * (i + 0.5) + 13, v[0], { c: cs[i], taille: 36, ancre: 'start' }) + textes(v.slice(1).map((q, j) => [cx2(j), y + h * (i + 0.5) + 15, q]), { c: cs[i], taille: t })).join('') }; };
  /** Flèche courbe de la colonne i à la colonne j, au-dessus (h < 0) ou au-dessous du tableau. */
  const saut = (x1, x2, y, h, t, c = OPP) => { const sens = x2 > x1 ? 1 : -1, a = 12 * sens; return `<path d="M${r(x1 + a)} ${y}Q${r((x1 + x2) / 2)} ${y + 2 * h} ${r(x2 - a)} ${y}" fill="none" stroke="${c}" stroke-width="6"/>` + `<path transform="translate(${r(x2 - a)} ${y}) rotate(${r((Math.atan2(-2 * h, (x2 - x1) / 2 - a) * 180) / PI)})" d="M6 0L-20 -12V12Z" fill="${c}"/>` + texte((x1 + x2) / 2, y + h + (h < 0 ? -16 : 48), t, { c, taille: 44 }); };
  const deuxSauts = (T, y, i, j, t, k = 1) => saut(T.cx(i), T.cx(j), y - 8, -62 * k, t) + saut(T.cx(i), T.cx(j), T.bas + 8, 62 * k, t);

  prp['01-grandeurs'] = rangs([['le prix', '6 €', OPP, peche], ['la masse', '2 kg', HYP, ciel], ['la durée', '15 min', ADJ, menthe], ['la longueur', '3 m', ANGLE, fondAngle]]);
  let T = tableau(210, [['masse (kg)', '2', '4'], ['prix (€)', '6', '12']]);
  prp['02-proportionnelles'] = T.s + deuxSauts(T, 210, 0, 1, '× 2');
  prp['03-prix-au-kilo'] = T.s + textes([[T.cx(0), 475, '6 ÷ 2 = 3'], [T.cx(1), 475, '12 ÷ 4 = 3']], { c: OPP, taille: 40 }) + texte(400, 130, 'toujours 3 € par kilo', { c: OPP, taille: 50 });
  const barre2 = (x, h, c, f, t, n) => cadre(x, 480 - h, 110, h, f, c, 6) + texte(x + 55, 465 - h, t, { c, taille: 38 }) + texte(x + 55, 530, n, { taille: 40 });
  prp['04-pas-proportionnel'] = ligne(60, 480, 740, 480, gris, 5) + barre2(110, 165, HYP, ciel, '110 cm', '5 ans') + barre2(330, 210, ADJ, menthe, '140 cm', '10 ans') + barre2(570, 330, gris, '#f3f4f6', '220 cm', '10 ans') + ligne(560, 170, 690, 470, OPP, 9) + ligne(690, 170, 560, 470, OPP, 9) + texte(250, 100, 'l’âge × 2,', { taille: 40 }) + texte(250, 150, 'pas la taille', { taille: 40 });
  const loc = (x, n, tot) => cadre(x, 330, 130, 130, peche, OPP, 0) + Array.from({ length: n }, (_, i) => cadre(x, 278 - i * 52, 130, 52, menthe, ADJ, 0)).join('') + texte(x + 65, 408, '5 €', { c: OPP, taille: 40 }) + textes(Array.from({ length: n }, (_, i) => [x + 65, 317 - i * 52, '2 €']), { c: ADJ, taille: 34 }) + texte(x + 65, 520, `${n} h : ${tot} €`, { taille: 40 });
  prp['05-prix-fixe'] = loc(90, 1, 7) + loc(300, 2, 9) + textes([[620, 220, 'durée × 2'], [620, 290, '7 × 2 = 14']], { taille: 40 }) + texte(620, 370, 'mais 9 €', { c: OPP, taille: 48 });
  T = tableau(150, [['masse (kg)', '2', '4', '7'], ['prix (€)', '5', '10', '14']], { l1: 230 });
  prp['06-verifier-un-tableau'] = T.s + textes([[T.cx(0), 410, '2,50 €'], [T.cx(1), 410, '2,50 €']], { c: ADJ, taille: 40 }) + texte(T.cx(2), 410, '2 €', { c: OPP, taille: 40 }) + texte(68, 410, 'prix au kilo', { taille: 34, ancre: 'start' }) + texte(400, 520, 'pas proportionnel', { c: OPP, taille: 50 });

  T = tableau(210, [['masse (kg)', '2', '6'], ['prix (€)', '5', '?']]);
  prp['07-faire-un-tableau'] = T.s + textes([[185, 150, 'grandeur et unité']], { c: ANGLE, taille: 38 }) + fleche(185, 165, 185, 203, ANGLE) + texte(T.cx(1), 510, 'à trouver', { c: OPP, taille: 40 }) + fleche(T.cx(1), 470, T.cx(1), 420, OPP);
  T = tableau(210, [['masse (kg)', '2', '6'], ['prix (€)', '5', '15']]);
  prp['08-multiplier'] = T.s + deuxSauts(T, 210, 0, 1, '× 3');
  T = tableau(170, [['masse (kg)', '2', '6', '8'], ['prix (€)', '5', '15', '20']], { l1: 230 });
  prp['09-additionner'] = T.s + [[0, 220, '+'], [1, 220, '='], [0, 320, '+'], [1, 320, '=']].map(([i, y, t]) => `<circle cx="${r(T.cx(i) + 78.3)}" cy="${y}" r="23" fill="#fff" stroke="${OPP}" stroke-width="4"/>` + texte(T.cx(i) + 78.3, y + 13, t, { c: OPP, taille: 40 })).join('') + textes([[400, 460, '2 kg + 6 kg = 8 kg'], [400, 525, '5 € + 15 € = 20 €']], { taille: 44 });
  T = tableau(210, [['cahiers', '4', '1', '7'], ['prix (€)', '10', '2,50', '17,50']], { l1: 200, t: 40 });
  prp['10-retour-a-l-unite'] = T.s + deuxSauts(T, 210, 0, 1, '÷ 4') + deuxSauts(T, 210, 1, 2, '× 7');
  const essai = (y, bon) => { const Q = tableau(y, [['masse (kg)', '2', '3'], ['prix (€)', '6', bon ? '9' : '7']], { h: 72, l1: 230, l: 470, x: 40, t: 40 }); return Q.s; };
  prp['11-ne-pas-ajouter'] = essai(70, false) + essai(340, true) + textes([[650, 130, 'faux :'], [650, 180, '6 + 1 = 7']], { c: OPP, taille: 40 }) + textes([[650, 400, 'juste :'], [650, 450, '3 € × 3 = 9 €']], { c: ADJ, taille: 38 });
  prp['12-choisir-la-methode'] = rangs([['2 kg → 6 kg', 'multiplier par 3', HYP, ciel], ['3 kg et 5 kg → 8 kg', 'additionner', ADJ, menthe], ['4 cahiers → 7 cahiers', 'passer par 1', OPP, peche]]);
  T = tableau(130, [['personnes', '4', '2', '6'], ['farine (g)', '200', '100', '300']], { l1: 230 });
  prp['13-recette'] = T.s + saut(T.cx(0), T.cx(1), 122, -45, '÷ 2') + saut(T.cx(0), T.cx(1), 338, 45, '÷ 2') + textes([[400, 500, '6 personnes = 4 + 2'], [400, 560, '200 g + 100 g = 300 g']], { taille: 44, c: ADJ });

  /** Plan de la chambre : 7 × 6 carreaux de k pixels ; lit 4 × 1,8 et bureau 2,4 × 1,2. */
  const chambre = (x, y, k, meubles = true) => cadre(x, y, 7 * k, 6 * k, '#fff', encre, 0) + (meubles ? cadre(x, y, 4 * k, 1.8 * k, ciel, HYP, 0) + cadre(x + 4 * k, y, 2.4 * k, 1.2 * k, peche, OPP, 0) : '');
  prp['14-plan'] = chambre(40, 100, 64) + chambre(560, 292, 27) + textes([[264, 540, 'la chambre'], [655, 540, 'le plan']], { taille: 42 }) + fleche(500, 370, 550, 370) + textes([[655, 115, 'toutes les'], [655, 155, 'longueurs']], { taille: 36 }) + texte(655, 225, '÷ 50', { c: ANGLE, taille: 50 });
  prp['15-echelle'] = texte(400, 130, 'échelle 1/50', { c: ANGLE, taille: 64 }) + cadre(60, 222, 13.6, 14, HYP, 'none', 0) + texte(100, 244, '1 cm sur le plan', { c: HYP, taille: 44, ancre: 'start' }) + fleche(400, 285, 400, 365) + texte(430, 340, '× 50', { taille: 42, ancre: 'start' }) + cadre(60, 423, 680, 14, ADJ, 'none', 0) + texte(400, 505, '50 cm en réalité', { c: ADJ, taille: 44 });
  prp['16-du-plan-au-reel'] = cadre(80, 130, 320, 144, ciel, HYP, 0) + texte(240, 218, 'lit', { c: HYP, taille: 46 }) + ligne(80, 310, 400, 310, encre, 6) + texte(240, 365, '4 cm', { taille: 46 }) + textes([[600, 190, '4 × 50'], [600, 260, '= 200 cm']], { taille: 46 }) + texte(600, 350, '= 2 m', { c: ADJ, taille: 58 }) + texte(400, 500, 'échelle 1/50 : multiplie par 50', { c: ANGLE, taille: 42 });
  prp['17-du-reel-au-plan'] = ligne(90, 150, 710, 150, ADJ, 16) + texte(400, 110, 'mur de 3,5 m', { c: ADJ, taille: 46 }) + textes([[400, 235, '3,5 m = 350 cm'], [400, 310, '350 ÷ 50 = 7']], { taille: 46 }) + ligne(290, 390, 510, 390, HYP, 16) + texte(400, 455, '7 cm sur le plan', { c: HYP, taille: 46 }) + texte(400, 545, 'échelle 1/50 : divise par 50', { c: ANGLE, taille: 42 });
  prp['18-convertir-d-abord'] = cadre(45, 60, 710, 215, '#fdf1ec', OPP) + textes([[400, 135, '3,5 ÷ 50 = 0,07']], { taille: 46 }) + texte(400, 225, 'des mètres : pas pratique', { c: OPP, taille: 40 }) + cadre(45, 315, 710, 225, menthe, ADJ) + textes([[400, 385, '3,5 m = 350 cm'], [400, 445, '350 ÷ 50 = 7']], { taille: 46 }) + texte(400, 510, 'des centimètres : 7 cm', { c: ADJ, taille: 40 });
  T = tableau(170, [['plan (cm)', '2', '1'], ['réel (cm)', '400', '200']]);
  prp['19-trouver-l-echelle'] = T.s + deuxSauts(T, 170, 0, 1, '÷ 2') + texte(400, 575, 'échelle 1/200', { c: ANGLE, taille: 50 });
  prp['20-echelle-graphique'] = ligne(120, 330, 680, 170, ADJ, 7, '16 12') + point([120, 330], OPP, 15) + point([680, 170], OPP, 15) + texte(130, 395, 'école', { taille: 42 }) + texte(660, 125, 'piscine', { taille: 42 }) + texte(390, 215, '6 cm', { c: ADJ, taille: 46 }) + ligne(300, 480, 494.1, 480, encre, 10) + ligne(300, 462, 300, 498, encre, 6) + ligne(494.1, 462, 494.1, 498, encre, 6) + texte(397, 455, '2 cm', { taille: 38 }) + texte(397, 550, '500 m', { c: HYP, taille: 46 });
  prp['21-comparer-deux-echelles'] = chambre(50, 90, 56) + chambre(530, 258, 28) + textes([[246, 490, '1/50'], [628, 490, '1/100']], { c: ANGLE, taille: 52 }) + textes([[246, 550, '7 cm de large'], [628, 550, '3,5 cm de large']], { taille: 36 });
  const coinPlan = (x, b) => { const h = b * Math.tan(rad(35)), P = [x, 420], Q = [x + b, 420], S = [x + b, 420 - h]; return coin(P, Q, S, b * 0.24) + droitEn(Q, P, S, b * 0.08) + contour([P, Q, S], encre, 8); };
  prp['22-angles-conserves'] = coinPlan(50, 420) + coinPlan(550, 210) + textes([[215, 400, '35°'], [650, 402, '35°']], { c: ANGLE, taille: 36 }) + textes([[260, 490, 'toboggan'], [655, 490, 'dessin']], { taille: 42 }) + texte(400, 85, 'longueurs divisées par 2', { taille: 42 }) + texte(400, 560, 'angles inchangés', { c: ANGLE, taille: 46 });
  prp['23-chambre'] = chambre(60, 110, 68) + texte(196, 185, 'lit', { c: HYP, taille: 42 }) + texte(414, 165, 'bureau', { c: OPP, taille: 36 }) + textes([[196, 90, '4 cm'], [414, 90, '2,4 cm']], { taille: 38 }) + texte(298, 575, 'mur : 7 cm', { taille: 42 }) + textes([[660, 230, '4 + 2,4'], [660, 295, '= 6,4 cm']], { taille: 42 }) + texte(660, 390, 'ça passe', { c: ADJ, taille: 46 });

  // Le trait du radical couvre seulement le nombre : √3/2 ne peut pas se lire « racine de 3/2 ».
  for (const lot of [res, cer, fct, add, psa, agt, prp]) for (const k of Object.keys(lot)) lot[k] = lot[k].replace(/√(\d+)/g, '√<tspan text-decoration="overline">$1</tspan>');
}

const lecons = {
  'contenu/6e/mathematiques/proportionnalite-et-echelles': prp,
  'contenu/6e/mathematiques/angles-et-triangles': agt,
  'contenu/1re/mathematiques/produit-scalaire-et-al-kashi': psa,
  'contenu/tle/mathematiques/additionner-des-angles': add,
  'contenu/tle/mathematiques/fonctions-sinus-et-cosinus': fct,
  'contenu/1re/mathematiques/cercle-trigonometrique': cer,
  'contenu/2de/mathematiques/trigonometrie-pour-resoudre': res,
  'contenu/4e/mathematiques/theoreme-de-pythagore': pyt,
  'contenu/3e/mathematiques/theoreme-de-thales': tha,
  'contenu/college/mathematiques/cosinus-sinus-tangente': cst,
  'contenu/3e/mathematiques/retrouver-un-angle': ang,
};
for (const [dossier, figures] of Object.entries(lecons)) {
  fs.mkdirSync(path.join(dossier, 'schemas'), { recursive: true });
  for (const [nom, corps] of Object.entries(figures)) {
    fs.writeFileSync(
      path.join(dossier, 'schemas', `${nom}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" font-family="Arial, Helvetica, sans-serif">\n<rect width="800" height="600" fill="#ffffff"/>\n${corps.replace(/></g, '>\n<')}\n</svg>\n`,
    );
  }
  console.log(`${dossier} : ${Object.keys(figures).length} figures`);
}
