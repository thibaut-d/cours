// Figures de la leçon « La lentille et son image » (2de). Tous les rayons sont calculés avec le modèle de la lentille mince.
import { texte as brut, ligne, cadre, disque, poly, fleche, rayon, objet, lentille, arbre, ecrire, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ANGLE, ciel, peche, menthe, ombre } from './outils.mjs';
const f = {};
const texte = (x, y, t, o) => brut(x, y, t, o).replace('<text ', '<text paint-order="stroke" stroke="#fff" stroke-width="9" stroke-linejoin="round" ');
const double = (x1, y1, x2, y2, c = gris) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return fleche(mx, my, x1, y1, c, 4) + fleche(mx, my, x2, y2, c, 4); };
const axe = (y, x1 = 20, x2 = 780) => ligne(x1, y, x2, y, gris, 3, '16 8');
const point = (x, y, c = encre) => disque(x, y, 8, c);
/** Profil d'une lentille en verre : biconvexe (e > 0, épaisseur au centre) ou biconcave (e < 0). */
const verre = (x, y, h, e) => e > 0
  ? `<path d="M${x} ${y - h}Q${x + 2 * e} ${y} ${x} ${y + h}Q${x - 2 * e} ${y} ${x} ${y - h}Z" fill="${menthe}" stroke="${LENT}" stroke-width="6" stroke-linejoin="round"/>`
  : `<path d="M${x - 40} ${y - h}H${x + 40}Q${x - 24} ${y} ${x + 40} ${y + h}H${x - 40}Q${x + 24} ${y} ${x - 40} ${y - h}Z" fill="${menthe}" stroke="${LENT}" stroke-width="6" stroke-linejoin="round"/>`;

// Montage de la leçon : f′ = 10 cm, objet AB de 6 cm à 30 cm, image A′B′ de 3 cm à 15 cm.
const montage = ({ y = 260, sx = 15.4, sy = 26, xa = 48, oa = 30, ab = 6, fp = 10 } = {}) => {
  const oap = 1 / (1 / fp - 1 / oa), g = -oap / oa, ox = xa + oa * sx;
  const m = { y, sx, sy, ox, oa, oap, ab, g, A: [xa, y], B: [xa, y - ab * sy], Ap: [ox + oap * sx, y], Bp: [ox + oap * sx, y - g * ab * sy], F: ox - fp * sx, Fp: ox + fp * sx };
  /** Rayon issu de B qui coupe la lentille à la hauteur h (cm), puis passe par B′. */
  m.rayon = (h, o = {}) => rayon(...m.B, ox, y - h * sy, { ou: 0.5, ...o }) + rayon(ox, y - h * sy, ...m.Bp, { ou: 0.5, ...o });
  m.fond = ({ h = 190, noms = true, foyers = true } = {}) => axe(y) + lentille(ox, y, h) + point(ox, y) + (foyers ? point(m.F, y) + point(m.Fp, y) : '') +
    (noms ? texte(ox - 26, y + 42, 'O', { c: LENT, taille: 38 }) + (foyers ? texte(m.F - 14, y + 42, 'F', { c: LENT, taille: 38 }) + texte(m.Fp + 22, y - 16, 'F′', { c: LENT, taille: 38 }) : '') : '');
  m.objet = (n = true) => objet(...m.A, m.B[1], OBJ) + (n ? texte(xa, y + 42, 'A', { c: OBJ }) + texte(xa, m.B[1] - 14, 'B', { c: OBJ }) : '');
  m.image = (n = true) => objet(...m.Ap, m.Bp[1], IMG) + (n ? texte(m.Ap[0], y - 16, 'A′', { c: IMG }) + texte(m.Ap[0], m.Bp[1] + 42, 'B′', { c: IMG }) : '');
  return m;
};
const M = montage(), hF = M.g * M.ab; // hauteur du rayon passant par F : celle de l'image

f['01-lentille-mince'] = cadre(176, 300, 48, 130, encre, 'none', 16) + disque(200, 180, 130, menthe, encre, 16) +
  verre(560, 235, 170, 38) + texte(200, 490, 'vue de face', { taille: 42 }) + texte(560, 490, 'vue de côté', { taille: 42 }) + texte(400, 565, 'une lentille en verre', { c: LENT, taille: 48 });
f['02-lentille-convergente'] = (() => {
  // Rayons parallèles : foyer image à 180 px à droite (convergente) ou à 180 px à gauche (bords épais).
  const g = [-70, -35, 0, 35, 70], y = 220;
  return g.map((h) => ligne(30, y + h, 170, y + h, LUM, 5) + ligne(170, y + h, 170 + 235, y + h - (h / 180) * 235, LUM, 5)).join('') + g.map((h) => ligne(450, y + h, 590, y + h, LUM, 5) + ligne(590, y + h, 760, y + h + (h / 180) * 170, LUM, 5)).join('') +
    verre(170, y, 130, 26).replace('fill="', 'fill-opacity=".75" fill="') + verre(590, y, 130, -1).replace('fill="', 'fill-opacity=".75" fill="') +
    texte(190, 440, 'bords minces', { c: LENT, taille: 44 }) + texte(600, 440, 'bords épais', { taille: 44 }) + texte(190, 520, 'convergente', { c: LENT, taille: 50 }) + texte(600, 520, 'divergente', { taille: 50 });
})();
f['03-refraction'] = (() => {
  // Tracé réel à travers deux faces sphériques de rayon R, indice 1,5 (lois de Snell-Descartes).
  const C = [400, 250], R = 300, h = 185, d = Math.sqrt(R * R - h * h), n = 1.5;
  const face = (P, u, cx, s) => { const w = [P[0] - cx, P[1] - C[1]], b = w[0] * u[0] + w[1] * u[1], t = -b + s * Math.sqrt(b * b - (w[0] ** 2 + w[1] ** 2 - R * R)); return [P[0] + t * u[0], P[1] + t * u[1]]; };
  const refr = (u, N, k) => { const c = -(u[0] * N[0] + u[1] * N[1]), q = Math.sqrt(1 - k * k * (1 - c * c)); return [k * u[0] + (k * c - q) * N[0], k * u[1] + (k * c - q) * N[1]]; };
  const trace = (dy) => {
    const c1 = C[0] + d, c2 = C[0] - d, P0 = [40, C[1] + dy], u0 = [1, 0], P1 = face(P0, u0, c1, -1), N1 = [(P1[0] - c1) / R, (P1[1] - C[1]) / R], u1 = refr(u0, N1, 1 / n);
    const P2 = face(P1, u1, c2, 1), N2 = [-(P2[0] - c2) / R, -(P2[1] - C[1]) / R], u2 = refr(u1, N2, n), k = (760 - P2[0]) / u2[0];
    return { P1, P2, s: rayon(...P0, ...P1, { ep: 8 }) + ligne(...P1, ...P2, LUM, 8) + rayon(...P2, P2[0] + k * u2[0], P2[1] + k * u2[1], { ep: 8 }) };
  };
  const t = trace(-110), a = trace(0);
  return `<path d="M400 ${C[1] - h}A${R} ${R} 0 0 1 400 ${C[1] + h}A${R} ${R} 0 0 1 400 ${C[1] - h}Z" fill="${menthe}" stroke="${LENT}" stroke-width="6"/>` + t.s + a.s + disque(...t.P1, 11, encre) + disque(...t.P2, 11, encre) +
    texte(150, 60, '1re face', { taille: 42 }) + fleche(215, 78, t.P1[0] - 12, t.P1[1] - 14, encre, 5) + texte(620, 60, '2e face', { taille: 42 }) + fleche(560, 78, t.P2[0] + 12, t.P2[1] - 14, encre, 5) + texte(400, 540, 'le rayon tourne deux fois', { c: LUM, taille: 50 });
})();
f['04-symbole'] = verre(190, 240, 170, 40) + fleche(310, 240, 450, 240, encre, 8) + lentille(600, 240, 180) + texte(190, 480, 'la lentille', { taille: 46 }) + texte(600, 480, 'son symbole', { c: LENT, taille: 46 }) + texte(400, 560, 'une double flèche', { taille: 46 });
f['05-centre-optique'] = (() => {
  const O = [400, 260];
  return lentille(...O, 200) + [[-0.55], [0], [0.4]].map(([p]) => rayon(60, 260 - p * 340, 740, 260 + p * 340, { ou: 0.25 })).join('') + disque(...O, 13, encre) + texte(440, 215, 'O', { c: LENT, taille: 54 }) + texte(400, 555, 'par O, le rayon va tout droit', { c: LUM, taille: 48 });
})();
f['06-axe-optique'] = axe(260) + lentille(400, 260, 190) + disque(400, 260, 11, encre) + `<path d="M400 230H430V260" fill="none" stroke="${encre}" stroke-width="5"/>` + texte(365, 310, 'O', { c: LENT, taille: 46 }) + texte(180, 225, 'axe optique', { taille: 46 }) + texte(400, 540, 'il passe par O, à angle droit', { taille: 48 });
const faisceau = (vers) => [-120, -60, 60, 120].map((h) => vers === 'image'
  ? rayon(40, 250 + h, 330, 250 + h) + ligne(330, 250 + h, 330 + 300 * 1.25, 250 + h - h * 1.25, LUM, 6) + rayon(330, 250 + h, 630, 250, { ou: 0.5 })
  : rayon(170, 250, 470, 250 + h, { ou: 0.55 }) + rayon(470, 250 + h, 760, 250 + h)).join('');
f['07-foyer-image'] = axe(250) + lentille(330, 250, 180) + faisceau('image') + disque(630, 250, 13, IMG) + texte(630, 195, 'F′', { c: LENT, taille: 54 }) + texte(306, 292, 'O', { c: LENT, taille: 36 }) + texte(400, 540, 'parallèles, puis réunis en F′', { c: LUM, taille: 48 });
f['08-foyer-objet'] = axe(250) + lentille(470, 250, 180) + faisceau('objet') + disque(170, 250, 13, OBJ) + texte(150, 195, 'F', { c: LENT, taille: 54 }) + texte(496, 292, 'O', { c: LENT, taille: 36 }) + texte(400, 540, 'partis de F, puis parallèles', { c: LUM, taille: 48 });
f['09-distance-focale'] = axe(230) + lentille(400, 230, 170) + [120, 400, 680].map((x) => disque(x, 230, 12, encre)).join('') + texte(120, 190, 'F', { c: LENT, taille: 50 }) + texte(435, 190, 'O', { c: LENT, taille: 50 }) + texte(680, 190, 'F′', { c: LENT, taille: 50 }) +
  double(120, 300, 393, 300) + double(407, 300, 680, 300) + texte(255, 355, '10 cm', { taille: 44 }) + texte(545, 355, '10 cm', { taille: 44 }) + texte(400, 505, 'distance focale f′ = 10 cm', { c: LENT, taille: 52 });
f['10-courbure'] = [[150, 200, 44, 'f′ = 5 cm', 'très bombée'], [430, 400, 22, 'f′ = 10 cm', 'peu bombée']].map(([y, fp, e, t, n]) =>
  axe(y) + [-70, 70].map((h) => ligne(40, y + h, 250, y + h, LUM, 6) + ligne(250, y + h, 250 + fp * 1.25, y + h - h * 1.25, LUM, 6)).join('') + verre(250, y, 110, e).replace('fill="', 'fill-opacity=".8" fill="') + disque(250 + fp, y, 12, encre) + texte(620, y - 60, n, { taille: 44 }) + texte(620, y + 105, t, { c: LENT, taille: 46 })).join('');
f['11-fenetre'] = (() => {
  // Distances non respectées ; la focale du schéma est celle qui met l'image exactement sur le mur.
  const y = 250, X = 110, ox = 560, mur = 690, h = 130, k = (mur - ox) / (ox - X), hb = h * k * (ox - X) / (ox - X - 60);
  const fen = cadre(X - 60, y - h, 120, 2 * h, ciel, encre, 4, 8) + ligne(X, y - h, X, y + h, encre, 6) + ligne(X - 60, y, X + 60, y, encre, 6);
  const de = (s) => [-100, 0, 100].map((d) => ligne(X + 60, y + s * h, ox, y + d, LUM, 4) + ligne(ox, y + d, mur, y - s * hb, LUM, 4)).join('');
  return cadre(mur, 40, 26, 420, pale, encre, 2, 4) + de(-1) + fen + verre(ox, y, 125, 20).replace('fill="', 'fill-opacity=".8" fill="') + objet(mur - 5, y - hb, y + hb, IMG, 9) + texte(X + 10, 455, 'fenêtre', { taille: 42 }) + texte(ox - 10, 455, 'loupe', { c: LENT, taille: 42 }) + texte(720, 505, 'mur', { taille: 42 }) + texte(380, 565, 'image petite et renversée', { c: IMG, taille: 46 });
})();

f['12-point-image'] = M.fond({ foyers: false }) + [6, 3, 0, -3, -6].map((h) => M.rayon(h, { ep: 5 })).join('') + disque(...M.B, 13, OBJ) + disque(...M.Bp, 13, IMG) + texte(M.B[0] + 5, M.B[1] - 25, 'B', { c: OBJ, taille: 48 }) + texte(M.Bp[0], M.Bp[1] + 55, 'B′', { c: IMG, taille: 48 }) + texte(380, 555, 'partis de B, réunis en B′', { c: LUM, taille: 48 });
f['13-rayon-par-o'] = M.fond() + M.objet() + rayon(...M.B, ...M.Bp, { ep: 8, ou: 0.35 }) + texte(400, 545, 'par O : tout droit', { c: LUM, taille: 52 });
f['14-rayon-parallele'] = M.fond() + M.objet() + M.rayon(M.ab, { ep: 8 }) + texte(400, 545, 'parallèle, puis par F′', { c: LUM, taille: 52 });
f['15-rayon-par-f'] = M.fond() + M.objet() + M.rayon(hF, { ep: 8, ou: 0.4 }) + texte(400, 545, 'par F, puis parallèle', { c: LUM, taille: 52 });
f['16-construire'] = M.fond() + [M.ab, 0, hF].map((h) => M.rayon(h, { ep: 5, ou: 0.36 })).join('') + M.objet() + M.image() + texte(400, 510, 'deux rayons suffisent', { c: LUM, taille: 46 }) + texte(400, 570, 'le troisième vérifie', { taille: 42 });
f['17-image-reelle'] = M.fond({ foyers: false, noms: false }) + cadre(M.Ap[0], M.y - 130, 18, 270, pale, encre, 3, 3) + [M.ab, 0, hF].map((h) => M.rayon(h, { ep: 5, ou: 0.36 })).join('') + M.objet(false) + M.image(false) + texte(M.A[0] + 40, 60, 'objet', { c: OBJ, taille: 42 }) + texte(M.Ap[0] - 15, 95, 'écran', { taille: 42 }) +
  double(M.A[0], 470, M.ox - 6, 470) + double(M.ox + 6, 470, M.Ap[0], 470) + texte((M.A[0] + M.ox) / 2, 525, '30 cm', { taille: 44 }) + texte((M.ox + M.Ap[0]) / 2, 525, '15 cm', { taille: 44 }) + texte(400, 582, 'image sur l’écran', { c: IMG, taille: 44 });
f['18-sens-de-l-image'] = ligne(80, 270, 720, 270, gris, 4) + objet(230, 270, 270 - 6 * 33, OBJ, 16) + objet(560, 270, 270 + 3 * 33, IMG, 16) + texte(340, 190, '6 cm', { c: OBJ, taille: 46 }) + texte(665, 335, '3 cm', { c: IMG, taille: 46 }) + texte(230, 330, 'objet', { c: OBJ, taille: 46 }) + texte(560, 235, 'image', { c: IMG, taille: 46 }) + texte(400, 480, 'renversée', { c: IMG, taille: 52 }) + texte(400, 550, 'et plus petite que l’objet', { taille: 46 });
const frac = (x, y, a, b, l, ca = encre, cb = encre, t = 48) => texte(x, y - 18, a, { c: ca, taille: t }) + ligne(x - l / 2, y, x + l / 2, y, encre, 5) + texte(x, y + t * 0.95, b, { c: cb, taille: t });
f['19-grandissement'] = objet(110, 330, 330 - 6 * 40, OBJ, 14) + objet(230, 330, 330 + 3 * 40, IMG, 14) + ligne(50, 330, 290, 330, gris, 4) + texte(110, 385, 'AB', { c: OBJ, taille: 40 }) + texte(230, 305, 'A′B′', { c: IMG, taille: 40 }) +
  texte(390, 178, 'γ = −', { taille: 52 }) + frac(560, 160, 'A′B′', 'AB', 150, IMG, OBJ, 50) + texte(390, 328, 'γ = −', { taille: 52 }) + frac(560, 310, '3 cm', '6 cm', 150, IMG, OBJ, 50) + texte(500, 460, 'γ = −0,5', { taille: 58 }) + texte(400, 560, 'le signe − : image renversée', { c: IMG, taille: 44 });
f['20-thales'] = (() => {
  const m = montage({ y: 190, sy: 22 });
  return poly([m.A, m.B, [m.ox, m.y]], ciel) + poly([m.Ap, m.Bp, [m.ox, m.y]], peche) + axe(m.y) + lentille(m.ox, m.y, 150) + ligne(...m.B, ...m.Bp, LUM, 6) + point(m.ox, m.y) + m.objet() + m.image() + texte(m.ox - 26, m.y + 42, 'O', { c: LENT }) +
    frac(260, 475, 'A′B′', 'AB', 150, IMG, OBJ, 56) + texte(400, 492, '=', { taille: 56 }) + frac(540, 475, 'OA′', 'OA', 150, IMG, OBJ, 56);
})();
f['21-objet-plus-proche'] = (() => {
  const m = montage({ y: 190, sy: 20, oa: 15 });
  return axe(m.y) + lentille(m.ox, m.y, 170) + [m.ab, 0].map((h) => m.rayon(h, { ep: 6, ou: 0.5 })).join('') + point(m.F, m.y) + point(m.Fp, m.y) + texte(m.F + 6, m.y + 42, 'F', { c: LENT }) + texte(m.Fp + 20, m.y - 16, 'F′', { c: LENT }) + m.objet(false) + m.image(false) +
    double(m.A[0], 440, m.ox - 6, 440) + double(m.ox + 6, 440, m.Ap[0], 440) + texte((m.A[0] + m.ox) / 2, 495, '15 cm', { taille: 42 }) + texte((m.ox + m.Ap[0]) / 2, 495, '30 cm', { taille: 42 }) + texte(400, 565, 'image 2 fois plus grande', { c: IMG, taille: 48 });
})();
f['22-image-floue'] = (() => {
  // Un point de l'axe à 30 cm ; image à 15 cm. Écran à 15 cm (net), puis à 22 cm (tache calculée).
  const sx = 13, ox = 440, H = 85, rang = (y, d, nom, c) => { const a = ox - 30 * sx, q = (x) => H * (1 - x / 15), fin = Math.max(d, 15);
    return axe(y, 20, 780) + poly([[a, y], [ox, y - H], [ox + d * sx, y - q(d)], [ox + d * sx, y + q(d)], [ox, y + H]].filter(() => d <= 15), jaune) + (d > 15 ? poly([[a, y], [ox, y - H], [ox + 15 * sx, y], [ox, y + H]], jaune) + poly([[ox + 15 * sx, y], [ox + d * sx, y - q(d)], [ox + d * sx, y + q(d)]], jaune) : '') +
      [H, -H].map((h) => ligne(a, y, ox, y - h, LUM, 5) + ligne(ox, y - h, ox + d * sx, y - (h * (1 - d / 15)), LUM, 5)).join('') + lentille(ox, y, 105) + cadre(ox + d * sx, y - 95, 16, 190, pale, encre, 3, 3) + disque(a, y, 12, OBJ) + (d > 15 ? ligne(ox + d * sx, y - q(d), ox + d * sx, y + q(d), IMG, 16) : disque(ox + d * sx, y, 11, IMG)) + texte(170, y - 75, nom, { c, taille: 46 }); };
  return rang(130, 15, 'net', LENT) + rang(400, 22, 'flou', IMG) + texte(400, 575, 'écran trop loin : une tache', { taille: 46 });
})();
f['23-oeil-reduit'] = (() => {
  const y = 185;
  return `<circle cx="180" cy="${y}" r="125" fill="#fff" stroke="${encre}" stroke-width="7"/>` + `<path d="M75 ${y - 66}Q28 ${y} 75 ${y + 66}" fill="${ciel}" stroke="${encre}" stroke-width="5"/>` + ligne(82, y - 74, 88, y - 24, OBJ, 12) + ligne(82, y + 74, 88, y + 24, OBJ, 12) + `<ellipse cx="110" cy="${y}" rx="17" ry="44" fill="${menthe}" stroke="${LENT}" stroke-width="5"/>` +
    `<path d="M225 ${y - 112}A121 121 0 0 1 225 ${y + 112}" fill="none" stroke="${IMG}" stroke-width="12"/>` + fleche(335, y, 425, y, encre, 7) +
    ligne(480, y - 125, 480, y - 34, OBJ, 14) + ligne(480, y + 34, 480, y + 125, OBJ, 14) + lentille(515, y, 125) + ligne(720, y - 125, 720, y + 125, IMG, 14) + axe(y, 440, 780) +
    [['iris', 'diaphragme', OBJ], ['cornée, cristallin', 'lentille', LENT], ['rétine', 'écran', IMG]].map(([a, b, c], i) => texte(210, 395 + i * 62, a, { c, taille: 42 }) + fleche(410, 382 + i * 62, 470, 382 + i * 62, gris, 5) + texte(620, 395 + i * 62, b, { c, taille: 42 })).join('') + texte(400, 580, 'œil réduit', { taille: 44 });
})();
f['24-image-sur-la-retine'] = (() => {
  const y = 220, ox = 480, xa = 175, xe = 680, h = 150, b = (h * (xe - ox)) / (ox - xa);
  return arbre(xa, y + h, 2 * h) + axe(y) + lentille(ox, y, 160) + ligne(xe + 6, y - 150, xe + 6, y + 150, pale, 14) + ligne(xa, y - h, xe, y + b, LUM, 6) + ligne(xa, y + h, xe, y - b, LUM, 6) + objet(xe, y - b, y + b, IMG, 10) + point(ox, y) + texte(60, 95, '6 m', { c: OBJ, taille: 42 }) + texte(738, y + 65, '8,5', { c: IMG, taille: 38 }) + texte(742, y + 105, 'mm', { c: IMG, taille: 38 }) + texte(xe, 50, 'rétine', { taille: 42 }) +
    double(xa, 415, ox - 6, 415) + double(ox + 6, 415, xe, 415) + texte((xa + ox) / 2, 470, '12 m', { taille: 44 }) + texte((xe + ox) / 2, 470, '17 mm', { taille: 44 }) + texte(400, 555, 'une image de 8,5 mm', { c: IMG, taille: 50 });
})();
ecrire('2de/physique-chimie/lentille-et-image', f);
