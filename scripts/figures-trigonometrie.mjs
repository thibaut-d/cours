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

const lecons = {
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
