// Figures de la leçon « Réfraction et couleurs du prisme » (2de). Tous les angles réfractés viennent de n1 sin i = n2 sin r.
import { texte, ligne, cadre, disque, poly, courbe, fleche, rayon, secteur, etiquette, oeil, torche, ecrire, rad, deg, nb, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ANGLE, ciel, peche, menthe, lilas, nuit } from './outils.mjs';
const f = {};
const EAU = 1.33, eau = '#cfeaf5';
const snell = (i, n1, n2) => deg(Math.asin((n1 * Math.sin(rad(i))) / n2)); // NaN en cas de réflexion totale
const fr = (v, k = 0) => nb(v.toFixed(k));

// ---------- Couleur d'une longueur d'onde (fonctions colorimétriques CIE 1931 approchées, puis sRGB) ----------
const g = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
const xyz = (l) => [1.056 * g(l, 599.8, 37.9, 31) + 0.362 * g(l, 442, 16, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2), 0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1), 1.217 * g(l, 437, 11.8, 36) + 0.681 * g(l, 459, 26, 13.8)];
const lineaire = ([x, y, z]) => [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z].map((v) => Math.max(0, v));
const srgb = (rvb) => `rgb(${rvb.map((v) => Math.round(255 * Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))).join(',')})`;
/** Teinte de la longueur d'onde l (nm), à la clarté `k` (teinte figée hors de 420-655 nm, où l'approximation dérive) ; elle s'assombrit aux deux bouts du visible. */
const teinte = (l, k = 1) => { const v = lineaire(xyz(Math.max(420, Math.min(l, 655)))), m = Math.max(...v), b = Math.max(0.12, Math.min(1, (l - 370) / 60, (760 - l) / 90)); return srgb(v.map((c) => (c / m) * b * k)); };
const [L0, L1] = [400, 800];
const bande = (x, y, l, h, k = () => 1, a = L0, b = L1) => { const n = 160, p = l / n; return Array.from({ length: n }, (_, i) => `<rect x="${(x + i * p).toFixed(2)}" y="${y}" width="${(p + 0.6).toFixed(2)}" height="${h}" fill="${teinte(a + ((i + 0.5) * (b - a)) / n, k(a + ((i + 0.5) * (b - a)) / n))}"/>`).join(''); };
const planck = (l, T) => l ** -5 / (Math.exp(14387769 / (l * T)) - 1);

// ---------- Une surface plane, l'air au-dessus ----------
const O = [400, 280];
const decor = ({ haut = '#fff', bas = eau, y = O[1], fin = 600 } = {}) => cadre(0, 0, 800, y, haut, 'none', 0) + cadre(0, y, 800, fin - y, bas, 'none', 0) + ligne(0, y, 800, y, LENT, 5);
const normale = (a = 40, b = 520) => ligne(O[0], a, O[0], b, gris, 4, '12 12');
const incident = (i, L = 300, o) => rayon(O[0] - L * Math.sin(rad(i)), O[1] - L * Math.cos(rad(i)), ...O, { ep: 9, ...o });
const refracte = (rr, L = 300, o) => rayon(...O, O[0] + L * Math.sin(rad(rr)), O[1] + L * Math.cos(rad(rr)), { ep: 9, ...o });
const reflechi = (i, L = 300, o) => rayon(...O, O[0] + L * Math.sin(rad(i)), O[1] - L * Math.cos(rad(i)), { ep: 7, ...o });
const angleI = (i, ra = 100) => secteur(...O, 90, 90 + i, ra), angleR = (a, ra = 110) => secteur(...O, 270, 270 + a, ra);
const R45 = snell(45, 1, EAU);

// ---------- La paille : position apparente de chaque point immergé, vue par l'œil E ----------
const paille = (() => {
  const E = [545, 55], S = 250, A = [140, 50], B = [390, 470], x = (y) => A[0] + ((B[0] - A[0]) * (y - A[1])) / (B[1] - A[1]);
  const image = ([px, py]) => {
    let a = px, b = E[0]; // point X de la surface où n sin(eau) = sin(air)
    for (let k = 0; k < 60; k++) { const m = (a + b) / 2, d = EAU * ((m - px) / Math.hypot(m - px, py - S)) - (E[0] - m) / Math.hypot(E[0] - m, S - E[1]); if (d > 0) b = m; else a = m; }
    const X = (a + b) / 2, sE = (X - px) / Math.hypot(X - px, py - S), sA = EAU * sE, t = (Math.hypot(X - px, py - S) * (1 - sA * sA)) / (EAU * (1 - sE * sE)); // distance de l'image, faisceau étroit
    return { X, I: [X - t * sA, S + t * Math.sqrt(1 - sA * sA)] };
  };
  const vus = Array.from({ length: 40 }, (_, i) => { const y = S + 0.5 + ((B[1] - S - 0.5) * i) / 39; return image([x(y), y]).I; });
  const bol = `<path d="M56 180V490Q56 510 76 510H540Q560 510 560 490V180" fill="none" stroke="${gris}" stroke-width="8" stroke-linecap="round"/>`;
  return { E, S, A, B, x, image, vus, bol, eau: cadre(60, S, 496, 256, eau, 'none', 0) + ligne(60, S, 556, S, LENT, 5) };
})();
f['01-paille-brisee'] = paille.eau + paille.bol + ligne(...paille.A, paille.x(paille.S), paille.S, IMG, 16) + courbe(paille.vus, IMG, 16) + ligne(paille.x(paille.S + 14), paille.S + 14, ...paille.B, OBJ, 7, '4 16') +
  oeil(...paille.E, -1, 1) + texte(585, 330, 'paille vue', { c: IMG, taille: 40, ancre: 'start' }) + ligne(575, 325, paille.vus[24][0] + 20, paille.vus[24][1], IMG, 4) + texte(585, 450, 'vraie paille', { c: OBJ, taille: 36, ancre: 'start' }) + ligne(575, 445, paille.x(445) + 20, 445, OBJ, 4) + texte(400, 575, 'elle paraît brisée à la surface', { taille: 42 });
f['02-refraction'] = decor() + incident(45) + refracte(R45) + texte(640, 120, 'air', { taille: 48 }) + texte(130, 380, 'eau', { taille: 48, c: LENT }) + ligne(O[0], O[1], O[0] + 215, O[1] + 215, pale, 5, '6 14') + texte(400, 575, 'le rayon change de direction', { c: LUM, taille: 44 });
f['03-surface-de-separation'] = decor() + incident(45, 330, { ou: 0.5 }) + refracte(R45, 310) + texte(610, 120, 'milieu 1 : air', { taille: 42 }) + texte(180, 400, 'milieu 2 : eau', { c: LENT, taille: 42 }) + texte(600, 262, 'surface', { c: LENT, taille: 42 }) + disque(...O, 13, encre) + texte(250, 330, 'point d’incidence', { taille: 36 });
f['04-normale'] = decor() + normale(30, 540) + incident(45) + `<path d="M400 246H434V280" fill="none" stroke="${encre}" stroke-width="5"/>` + texte(425, 90, 'normale', { c: gris, ancre: 'start', taille: 48 }) + texte(180, 250, 'rayon', { c: LUM, taille: 40 }).replace('x="180"', 'x="120"').replace('y="250"', 'y="200"') + texte(120, 245, 'incident', { c: LUM, taille: 40 }) + texte(600, 400, 'surface', { c: LENT, taille: 44 }) + texte(600, 455, 'de l’eau', { c: LENT, taille: 44 });
f['05-angles'] = decor() + angleI(45) + angleR(R45) + normale(20, 540) + incident(45) + refracte(R45) + texte(355, 160, 'i', { c: ANGLE, taille: 56 }) + texte(437, 438, 'r', { c: ANGLE, taille: 56 }) + texte(425, 70, 'normale', { c: gris, ancre: 'start', taille: 40 }) + texte(590, 200, 'i : incidence', { c: ANGLE, taille: 42 }) + texte(200, 400, 'r : réfraction', { c: ANGLE, taille: 42 });
f['06-reflexion'] = decor() + angleI(45) + secteur(...O, 45, 90, 100) + normale(20, 540) + incident(45) + reflechi(45, 300, { c: '#e6a95a', ou: 0.65 }) + refracte(R45) + texte(355, 155, '45°', { c: ANGLE, taille: 38 }) + texte(445, 155, '45°', { c: ANGLE, taille: 38 }) + texte(120, 190, 'incident', { c: LUM, taille: 40 }) + texte(680, 190, 'réfléchi', { c: '#b06a10', taille: 40 }) + texte(640, 470, 'réfracté', { c: LUM, taille: 40 });
f['07-indice'] = (() => {
  const b = (y, nom, n, v) => texte(40, y + 50, nom, { ancre: 'start', taille: 42 }) + cadre(190, y, 395 / n, 70, menthe, LENT, 10) + texte(208, y + 49, v, { ancre: 'start', c: LENT, taille: 38 }) + texte(770, y + 50, `n = ${nb(n)}`, { ancre: 'end', c: LENT, taille: 38 });
  return cadre(150, 35, 500, 115, fond, encre) + texte(400, 112, 'n = c ÷ v', { taille: 60 }) + b(230, 'air', '1.00', '300 000 km/s') + b(350, 'eau', 1.33, '226 000 km/s') + b(470, 'verre', '1.50', '200 000 km/s');
})();
// Vitesses en m/s ; les trois premières barres sont à la même échelle, celle de la lumière sort du cadre.
f['27-vitesse-de-la-lumiere'] = (() => {
  const k = 400 / 340, b = (y, nom, v, t, c, fd) => texte(30, y + 47, nom, { ancre: 'start', c, taille: 40 }) + cadre(205, y, v * k, 66, fd, c, 6) + texte(205 + v * k + 16, y + 46, t, { ancre: 'start', c, taille: 38 });
  return b(40, 'voiture', 130 / 3.6, '36 m/s', encre, pale) + b(145, 'avion', 250, '250 m/s', encre, pale) + b(250, 'son', 340, '340 m/s', OBJ, ciel) +
    texte(30, 402, 'lumière', { ancre: 'start', c: LUM, taille: 40 }) + `<path d="M205 355H740L785 388L740 421H205Z" fill="${jaune}" stroke="${LUM}" stroke-width="4" stroke-linejoin="round"/>` + texte(465, 403, '3,00 × 10⁸ m/s', { c: LUM, taille: 44 }) + texte(400, 505, 'sa barre serait presque', { taille: 44 }) + texte(400, 562, '900 000 fois celle du son', { c: LUM, taille: 48 });
})();
f['08-loi-de-snell-descartes'] = (() => {
  const s = decor({ fin: 440 }) + angleI(45, 90) + angleR(R45, 90) + ligne(400, 30, 400, 430, gris, 4, '12 12') + incident(45, 290) + refracte(R45, 175, { ou: 0.7 }) + texte(362, 165, 'i', { c: ANGLE, taille: 50 }) + texte(432, 415, 'r', { c: ANGLE, taille: 50 }) + texte(620, 130, 'indice n₁', { taille: 46 }) + texte(180, 380, 'indice n₂', { c: LENT, taille: 46 });
  return s + cadre(0, 440, 800, 160, '#fff', 'none', 0) + cadre(60, 465, 680, 110, fond, encre) + texte(400, 540, 'n₁ sin i = n₂ sin r', { taille: 62 });
})();
f['09-calculer-l-angle'] = decor({ fin: 400 }).replace('y="280" width="800" height="120"', 'y="230" width="800" height="170"').replace(/y1="280" x2="800" y2="280"/, 'y1="230" x2="800" y2="230"').replace('height="280"', 'height="230"') +
  `<g transform="translate(0 -50)">${angleI(45, 90)}${angleR(R45, 90)}${ligne(400, 80, 400, 440, gris, 4, '12 12')}${incident(45, 230)}${refracte(R45, 180, { ou: 0.7 })}</g>` + texte(350, 118, '45°', { c: ANGLE, taille: 40 }) + texte(352, 345, `${fr(R45)}°`, { c: ANGLE, taille: 40 }) + texte(640, 120, 'n₁ = 1,00', { taille: 42 }) + texte(150, 370, 'n₂ = 1,33', { c: LENT, taille: 42 }) + texte(400, 475, 'sin r = sin 45° ÷ 1,33 ≈ 0,532', { taille: 46 }) + texte(400, 555, `r ≈ ${fr(R45)}°`, { c: ANGLE, taille: 58 });
// Deux surfaces côte à côte, entrée dans l'eau à 45° puis sortie avec l'angle exact.
const demi = (cx, haut, bas, i, n1, n2, noms) => { const a = snell(i, n1, n2), y = 240, L = 190, p = (d, s) => [cx + s * L * Math.sin(rad(d)), y + s * L * Math.cos(rad(d))]; const [u, v] = [p(i, -1), p(a, 1)];
  return cadre(cx - 185, 40, 370, 200, haut, 'none', 0) + cadre(cx - 185, y, 370, 210, bas, 'none', 0) + ligne(cx - 185, y, cx + 185, y, LENT, 5) + ligne(cx, 50, cx, 440, gris, 4, '12 12') + secteur(cx, y, 90, 90 + i, 70) + secteur(cx, y, 270, 270 + a, 70) + rayon(...u, cx, y, { ep: 8 }) + rayon(cx, y, ...v, { ep: 8, ou: 0.7 }) + texte(cx + 120, 100, noms[0], { taille: 40 }) + texte(cx - 120, 420, noms[1], { taille: 40 }) + texte(cx + (i > 40 ? -35 : 42), 150, `${fr(i)}°`, { c: ANGLE, taille: 34 }) + texte(cx + (a > 40 ? 38 : -42), 350, `${fr(a)}°`, { c: ANGLE, taille: 34 }); };
f['10-sens-de-la-deviation'] = demi(205, '#fff', eau, 45, 1, EAU, ['air', 'eau']) + demi(595, eau, '#fff', R45, EAU, 1, ['eau', 'air']) + ligne(400, 40, 400, 450, encre, 6) + texte(205, 530, 'se rapproche', { c: LENT, taille: 50 }) + texte(595, 530, 's’écarte', { c: IMG, taille: 50 });
f['11-incidence-normale'] = decor() + ligne(400, 20, 400, 280, gris, 4) + rayon(400, 30, 400, 280, { ep: 10 }) + rayon(400, 280, 400, 490, { ep: 10 }) + `<path d="M400 246H434V280" fill="none" stroke="${encre}" stroke-width="5"/>` + texte(630, 130, 'i = 0°', { c: ANGLE, taille: 56 }) + texte(630, 410, 'r = 0°', { c: ANGLE, taille: 56 }) + texte(150, 130, 'air', { taille: 46 }) + texte(150, 410, 'eau', { c: LENT, taille: 46 }) + texte(400, 565, 'pas de déviation', { c: LUM, taille: 50 });
// Mesures au degré près dans du plexiglas (n = 1,49).
export const mesures = [20, 30, 40, 50, 60].map((i) => [i, Math.round(snell(i, 1, 1.49))]);
f['12-determiner-un-indice'] = (() => {
  const x = (s) => 130 + s * 780, y = (s) => 500 - s * 440, p = mesures.map(([i, a]) => [Math.sin(rad(a)), Math.sin(rad(i))]), k = p.reduce((s, [u, v]) => s + u * v, 0) / p.reduce((s, [u]) => s + u * u, 0);
  console.log('mesures', mesures, 'pente', k);
  return fleche(130, 500, 760, 500, encre, 5) + fleche(130, 500, 130, 40, encre, 5) + ligne(x(0), y(0), x(0.63), y(0.63 * k), LENT, 6) + p.map(([u, v]) => ligne(x(u) - 13, y(v), x(u) + 13, y(v), IMG, 7) + ligne(x(u), y(v) - 13, x(u), y(v) + 13, IMG, 7)).join('') +
    texte(175, 75, 'sin i', { ancre: 'start', c: ANGLE, taille: 44 }) + texte(745, 555, 'sin r', { ancre: 'end', c: ANGLE, taille: 44 }) + texte(560, 380, 'pente ≈ 1,5', { c: LENT, taille: 48 }) + texte(560, 440, 'donc n₂ ≈ 1,5', { c: LENT, taille: 48 }) + texte(105, 550, '0', { taille: 38 });
})();
f['13-position-apparente'] = (() => {
  const { E, S, B, image } = paille, { X, I } = image(B);
  return paille.eau + paille.bol + ligne(...paille.A, paille.x(S), S, encre, 10) + ligne(paille.x(S), S, ...B, OBJ, 10) + rayon(...B, X, S, { ep: 7 }) + rayon(X, S, E[0] - 12, E[1] + 10, { ep: 7 }) + ligne(X, S, ...I, LUM, 5, '6 13') + disque(...B, 15, OBJ) + disque(...I, 15, IMG) + oeil(...E, -1, 1) +
    ligne(575, I[1], I[0] + 24, I[1], IMG, 4) + texte(585, I[1] + 13, 'bout vu', { c: IMG, taille: 42, ancre: 'start' }) + ligne(575, B[1], B[0] + 24, B[1], OBJ, 4) + texte(585, B[1] + 13, 'bout réel', { c: OBJ, taille: 42, ancre: 'start' }) + texte(400, 575, 'il paraît plus haut', { c: IMG, taille: 46 });
})();
f['26-reflexion-totale'] = (() => {
  const i = 60, lim = deg(Math.asin(1 / EAU));
  return decor({ haut: eau, bas: '#fff' }) + angleI(i, 95) + secteur(...O, 90 - i, 90, 95) + normale(20, 420) + incident(i, 330) + reflechi(i, 330, { ep: 9, ou: 0.6 }) + texte(338, 165, '60°', { c: ANGLE, taille: 38 }) + texte(462, 165, '60°', { c: ANGLE, taille: 38 }) + texte(400, 0, '', {}) + texte(650, 60, 'eau', { c: LENT, taille: 46 }) + texte(130, 360, 'air', { taille: 46 }) + texte(400, 475, 'aucun rayon ne sort', { c: LUM, taille: 48 }) + texte(400, 550, `angle limite : ${fr(lim)}°`, { c: ANGLE, taille: 46 });
})().replace(/<text[^>]*><\/text>/, '');

// ---------- Le prisme : triangle équilatéral, tracé vectoriel exact ----------
const PR = { S: [330, 70], cote: 380 };
PR.G = [PR.S[0] - PR.cote / 2, PR.S[1] + PR.cote * Math.sin(rad(60))]; PR.D = [PR.S[0] + PR.cote / 2, PR.G[1]];
/** Rayon arrivant à l'incidence i sur la face gauche ; angles en degrés sous l'horizontale. */
function prisme(n, i = 50, frac = 0.52) {
  const E = [PR.S[0] + frac * (PR.G[0] - PR.S[0]), PR.S[1] + frac * (PR.G[1] - PR.S[1])], a0 = 30 - i, r1 = snell(i, 1, n), a1 = 30 - r1, r2 = 60 - r1, e = snell(r2, n, 1), a2 = -30 + e;
  const [u, v] = [Math.cos(rad(a1)), Math.sin(rad(a1))], [dx, dy] = [PR.D[0] - PR.S[0], PR.D[1] - PR.S[1]]; // intersection avec la face droite
  const t = ((PR.S[0] - E[0]) * dy - (PR.S[1] - E[1]) * dx) / (u * dy - v * dx), F = [E[0] + t * u, E[1] + t * v];
  return { E, F, a0, a2, r1, r2, e, dep: (x) => [x, E[1] - (E[0] - x) * Math.tan(rad(a0))], fin: (x) => [x, F[1] + (x - F[0]) * Math.tan(rad(a2))] };
}
const verre = poly([PR.S, PR.D, PR.G], '#e3f3f0', LENT, 6);
// Écart d'indice exagéré : 1,45 pour le rouge, 1,64 pour le violet (verre réel : environ 1,51 et 1,53).
const nExagere = (l) => 1.64 - (0.19 * (l - 410)) / (680 - 410);
const couleurs = [[680, 'rouge'], [595, 'orange'], [575, 'jaune'], [530, 'vert'], [465, 'bleu'], [410, 'violet']];

f['14-lumiere-blanche'] = (() => {
  const x = 50, l = 700;
  return bande(x, 70, l, 130, () => 1, 400, 700) + [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => fleche(x + l * k, 215, 400 + (k - 0.5) * 130, 325, gris, 6)).join('') + cadre(230, 340, 340, 110, '#fff', encre, 14, 6) + texte(400, 412, 'blanc', { taille: 56 }) + texte(400, 540, 'toutes les couleurs ensemble', { taille: 48 });
})();
f['15-prisme'] = (() => {
  const p = prisme(1.52), N1 = [Math.cos(rad(30)), Math.sin(rad(30))], N2 = [Math.cos(rad(-30)), Math.sin(rad(-30))], nor = (P, N, a, b) => ligne(P[0] - a * N[0], P[1] - a * N[1], P[0] + b * N[0], P[1] + b * N[1], gris, 4, '10 10');
  const c = '#d6302b';
  return verre + nor(p.E, N1, 110, 80) + nor(p.F, N2, 80, 120) + rayon(...p.dep(40), ...p.E, { c, ep: 8 }) + rayon(...p.E, ...p.F, { c, ep: 8 }) + rayon(...p.F, ...p.fin(750), { c, ep: 8 }) + disque(...p.E, 11, encre) + disque(...p.F, 11, encre) + texte(110, 170, 'entrée', { taille: 42 }) + texte(560, 170, 'sortie', { taille: 42 }) + texte(330, 375, 'verre', { c: LENT, taille: 42 }) + texte(400, 490, 'le rayon est dévié deux fois', { taille: 46 }) + texte(400, 555, 'vers la base', { c, taille: 46 });
})();
f['16-dispersion'] = (() => {
  const X = 700, t = couleurs.map(([l]) => ({ l, p: prisme(nExagere(l)) })), p0 = t[0].p;
  const ys = (l) => prisme(nExagere(l)).fin(X)[1], bandes = Array.from({ length: 100 }, (_, i) => { const l = 700 - i * 3, y = ys(l), y2 = ys(l - 3); return `<rect x="${X}" y="${y.toFixed(1)}" width="34" height="${(y2 - y + 0.8).toFixed(1)}" fill="${teinte(l)}"/>`; }).join('');
  console.log('prisme', t.map((q) => [q.l, q.p.e.toFixed(1), q.p.fin(X)[1].toFixed(0)]).join(' | '));
  return cadre(0, 0, 800, 600, nuit, 'none', 0) + poly([PR.S, PR.D, PR.G], '#2b4a63', '#8fd0c6', 5) + t.map(({ l, p }) => ligne(...p.E, ...p.F, teinte(l), 5) + ligne(...p.F, ...p.fin(X), teinte(l), 6)).join('') + rayon(...p0.dep(20), ...p0.E, { c: '#fff', ep: 10 }) + bandes +
    texte(100, 200, 'lumière', { c: '#fff', taille: 40 }) + texte(100, 245, 'blanche', { c: '#fff', taille: 40 }) + texte(690, ys(680) - 45, 'rouge', { c: '#ff7a70', taille: 42 }) + texte(690, ys(410) + 72, 'violet', { c: '#b99cff', taille: 42 }) + texte(330, 500, 'le violet est le plus dévié', { c: '#fff', taille: 44 });
})();
f['17-spectre'] = bande(50, 130, 700, 210, () => 1, 400, 700) + texte(60, 100, 'violet', { ancre: 'start', c: ANGLE, taille: 46 }) + texte(740, 100, 'rouge', { ancre: 'end', c: '#c4261d', taille: 46 }) + texte(400, 430, 'spectre', { taille: 64 }) + texte(400, 520, 'chaque couleur a sa place', { taille: 46 });
// Trois ondes à la même échelle : 1 nm = 0,62 px.
f['18-longueur-d-onde'] = (() => {
  const k = 0.42, w = (y, l, nom, c) => { const x0 = 60, x1 = 745; return courbe(Array.from({ length: 301 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 300; return [x, y - 38 * Math.cos((2 * Math.PI * (x - x0)) / (l * k))]; }), c, 8) + ligne(x0, y - 48, x0, y - 85, encre, 4) + ligne(x0 + l * k, y - 48, x0 + l * k, y - 85, encre, 4) + ligne(x0 + 5, y - 70, x0 + l * k - 5, y - 70, encre, 5) + texte(x0 + l * k + 24, y - 56, `${l} nm`, { ancre: 'start', taille: 42 }) + texte(745, y - 56, nom, { ancre: 'end', c, taille: 42 }); };
  return w(130, 450, 'bleu', '#1b4fd6') + w(300, 530, 'vert', '#16924a') + w(470, 650, 'rouge', '#d6302b') + texte(400, 575, 'λ : longueur d’onde', { taille: 46 });
})();
f['19-domaine-visible'] = (() => {
  const x = (l) => 160 + ((l - 400) * 480) / 400;
  return cadre(20, 150, 140, 150, lilas, ANGLE, 10) + cadre(640, 150, 140, 150, peche, IMG, 10) + bande(160, 150, 480, 150) + texte(90, 240, 'UV', { c: ANGLE, taille: 48 }) + texte(710, 240, 'IR', { c: IMG, taille: 48 }) + [400, 500, 600, 700, 800].map((l) => ligne(x(l), 305, x(l), 330, encre, 5) + texte(x(l), 375, l, { taille: 38 })).join('') + texte(400, 95, 'lumière visible', { taille: 50 }) + texte(400, 450, 'longueur d’onde (nm)', { taille: 40 }) + texte(400, 545, 'invisible de chaque côté', { taille: 46 });
})();
const raies = (y, h, ls, x0 = 60, l = 680) => cadre(x0, y, l, h, '#0b0f17', 'none', 6) + ls.map((v) => `<rect x="${(x0 + ((v - L0) * l) / (L1 - L0) - 4).toFixed(1)}" y="${y}" width="8" height="${h}" fill="${teinte(v)}"/>`).join('');
f['20-lumiere-monochromatique'] = (() => {
  const x = 60 + ((650 - 400) * 680) / 400;
  return raies(110, 190, [650]).replace('width="8"', 'width="12"') + texte(400, 75, 'spectre d’un laser rouge', { taille: 44 }) + ligne(x, 305, x, 335, encre, 5) + texte(x, 385, '650 nm', { taille: 48 }) + texte(400, 480, 'une seule raie,', { c: '#c4261d', taille: 48 }) + texte(400, 540, 'une seule longueur d’onde', { c: '#c4261d', taille: 48 });
})();
const chaud = (T, a = 400, b = 750) => { const m = Math.max(...Array.from({ length: 71 }, (_, i) => planck(a + i * 5, T))); return (l) => planck(l, T) / m; };
f['21-spectre-continu'] = `<path d="M130 120Q130 60 200 60Q270 60 270 120Q270 165 235 190V215H165V190Q130 165 130 120Z" fill="${jaune}" stroke="${encre}" stroke-width="5"/>` + courbe([[180, 210], [180, 140], [190, 118], [200, 140], [210, 118], [220, 140], [220, 210]], LUM, 6) + cadre(168, 215, 64, 34, gris, 'none', 5) + texte(330, 140, 'filament très chaud', { ancre: 'start', taille: 42 }) + texte(330, 195, '2 500 °C', { ancre: 'start', c: LUM, taille: 48 }) + bande(50, 290, 700, 150, chaud(2773), 400, 750) + texte(400, 535, 'aucune couleur ne manque', { taille: 50 });
f['22-temperature'] = (() => { const rang = (y, T, t) => texte(400, y - 14, t, { taille: 42 }) + bande(50, y, 700, 100, chaud(T + 273), 400, 750); return rang(70, 1500, '1 500 °C') + rang(235, 2500, '2 500 °C') + rang(400, 5500, '5 500 °C') + texte(400, 570, 'plus chaud : plus de bleu', { c: OBJ, taille: 50 }); })();
const teinteT = (T) => { const s = [0, 0, 0]; for (let l = 380; l <= 780; l += 5) xyz(l).forEach((v, i) => (s[i] += v * planck(l, T))); const v = lineaire(s), m = Math.max(...v); return srgb(v.map((c) => c / m)); };
f['23-couleur-des-etoiles'] = cadre(0, 0, 800, 600, nuit, 'none', 0) + [[140, 3000, 'Bételgeuse', '3 000 °C'], [400, 5500, 'Soleil', '5 500 °C'], [660, 12000, 'Rigel', '12 000 °C']].map(([x, T, n, t]) => disque(x, 190, 92, teinteT(T + 273)) + texte(x, 350, n, { c: '#fff', taille: 42 }) + texte(x, 410, t, { c: '#fff', taille: 42 })).join('') + texte(400, 535, 'la couleur indique la température', { c: SOLEIL, taille: 44 });
const H = [410.2, 434.0, 486.1, 656.3], He = [447.1, 501.6, 587.6, 667.8, 706.5], HG = [404.7, 435.8, 546.1, 578]; // nm, NIST
f['24-spectre-de-raies'] = (() => {
  const x = (l) => 60 + ((l - 400) * 680) / 400;
  return raies(150, 180, H) + texte(400, 95, 'gaz : hydrogène', { taille: 48 }) + [[410, 440, 0], [434, 385, 0], [486, 385, 0], [656, 385, 0]].map(([l, y]) => ligne(x(l), 335, x(l), y - 38, gris, 4) + texte(x(l) + (l === 410 ? 0 : l === 434 ? 5 : 0), y, l, { taille: 38 })).join('') + texte(640, 440, 'en nm', { taille: 38 }) + texte(400, 545, 'quelques raies, puis du noir', { taille: 48 });
})();
f['25-reconnaitre-un-gaz'] = (() => { const rang = (y, ls, n, c) => texte(40, y - 12, n, { ancre: 'start', c, taille: 38 }) + raies(y, 78, ls, 40, 720); return rang(60, He, 'gaz inconnu', IMG) + rang(195, H, 'hydrogène', encre) + rang(330, He, 'hélium', LENT) + rang(465, HG, 'mercure', encre); })();
ecrire('2de/physique-chimie/refraction-et-prisme', f);
