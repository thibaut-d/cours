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

const lecons = {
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
