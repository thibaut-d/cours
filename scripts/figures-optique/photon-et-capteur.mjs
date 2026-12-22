// Figures de la leçon « Du photon au capteur » (terminale, spécialité). Énergies, seuils et droite Ec(ν) calculés.
import { texte as texteBrut, ligne, cadre, disque, poly, fleche, courbe, ampoule, soleil, ecrire, nb, rad, encre, gris, pale, fond, LUM, SOLEIL, jaune, OBJ, IMG, LENT, ANGLE, ciel } from './outils.mjs';
// La lettre grecque nu est dessinée avec empattements, pour ne pas la confondre avec un v.
const texte = (x, y, t, o) => texteBrut(x, y, t.replaceAll('ν', '<tspan font-family="Georgia, serif" font-size="115%">ν</tspan>'), o);
const f = {};
const blanc = '#fff', ROUGE = '#d3271c', VERT = '#1f8a3b', BLEU = '#2a5bd7', METAL = '#b9c4d1', SILI = '#7d93b5';
// Constantes de la leçon : h en J·s, c en m/s, 1 eV en J ; W du zinc et seuil du silicium en eV.
const h = 6.63e-34, c = 3e8, eV = 1.6e-19, W = 4.3, SI = 1.1;
const energie = (nm) => (h * c) / (nm * 1e-9) / eV;
const nu0 = (W * eV) / h, lam0 = ((h * c) / (W * eV)) * 1e9, Ec = energie(254) - W;
const n2 = (v) => nb(v.toFixed(2));

/** Photon : petit paquet d'onde (enveloppe en gaussienne) suivi d'une flèche. `ang` en degrés, vers le haut. */
const paquet = (x, y, coul, { L = 110, A = 24, per = 24, ang = 0, ep = 5 } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${-ang})">${courbe(Array.from({ length: L + 1 }, (_, i) => { const u = i - L / 2; return [u, -A * Math.exp(-((u / (L / 4)) ** 2)) * Math.cos((2 * Math.PI * u) / per)]; }), coul, ep)}${fleche(L / 2 - 4, 0, L / 2 + 32, 0, coul, ep)}</g>`;
const electron = (x, y, ra = 20) => disque(x, y, ra, OBJ) + ligne(x - ra * 0.5, y, x + ra * 0.5, y, blanc, 5);
const doubleV = (x, y1, y2, coul = ANGLE) => { const m = (y1 + y2) / 2; return fleche(x, m, x, y1, coul, 5) + fleche(x, m, x, y2, coul, 5); };
const pointille = (x1, y1, x2, y2, coul = gris) => ligne(x1, y1, x2, y2, coul, 4, '10 11');
const croix = (x, y, t = 24) => ligne(x - t, y - t, x + t, y + t, '#b3121d', 11) + ligne(x + t, y - t, x - t, y + t, '#b3121d', 11);
function teinte(nm) {
  const [R, V, B] = nm < 440 ? [(440 - nm) / 60, 0, 1] : nm < 490 ? [0, (nm - 440) / 50, 1] : nm < 510 ? [0, 1, (510 - nm) / 20] : nm < 580 ? [(nm - 510) / 70, 1, 0] : nm < 645 ? [1, (645 - nm) / 65, 0] : [1, 0, 0];
  const k = nm < 420 ? 0.4 + (0.6 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (800 - nm)) / 100 : 1;
  return `rgb(${[R, V, B].map((v) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)) * k, 0.8))).join(',')})`;
}
const visible = (xDe, y, ht, n = 60) => Array.from({ length: n }, (_, i) => { const a = xDe(400 + (i * 400) / n), z = xDe(400 + ((i + 1) * 400) / n); return `<rect x="${a}" y="${y}" width="${z - a + 0.6}" height="${ht}" fill="${teinte(400 + ((i + 0.5) * 400) / n)}"/>`; }).join('');

// Électroscope : plaque de zinc en haut, tige, feuille écartée de `ang` degrés.
const electroscope = (x, y, ang) => {
  const L = 95, p = [x, y + 130];
  return `<ellipse cx="${x}" cy="${y + 175}" rx="85" ry="88" fill="${fond}" stroke="${gris}" stroke-width="4"/>` + cadre(x - 60, y + 258, 120, 18, encre, 'none', 5) + ligne(x, y, x, y + 225, encre, 9) + ligne(...p, p[0] + L * Math.sin(rad(ang)), p[1] + L * Math.cos(rad(ang)), SOLEIL, 8) + cadre(x - 110, y - 26, 220, 34, METAL, encre, 6);
};
f['01-experience-du-zinc'] = ampoule(95, 100, 62) + [[245, 60, 60], [225, 125, 40], [360, 80, 0], [345, 150, 0]].map(([x, y]) => paquet(x, y, LUM, { ang: -14, per: 30 })).join('') + electroscope(570, 190, 38) + [490, 535, 605, 650].map((x) => electron(x, 146, 15)).join('') +
  texte(732, 195, 'zinc', { taille: 40 }) + texte(230, 330, 'lumière visible', { c: LUM, taille: 44 }) + texte(230, 385, 'intense', { c: LUM, taille: 44 }) + texte(400, 560, 'rien ne part', { taille: 54 });
f['02-effet-photoelectrique'] = cadre(45, 70, 100, 46, encre, 'none', 10) + cadre(140, 76, 14, 34, ANGLE, 'none', 4) + paquet(250, 112, ANGLE, { ang: -10, per: 13, L: 120 }) + electroscope(570, 190, 3) + [[500, 135, 105], [580, 130, 85], [650, 135, 65]].map(([x, y, a]) => fleche(x, y, x + 75 * Math.cos(rad(a)), y - 75 * Math.sin(rad(a)), OBJ, 5) + electron(x, y, 16)).join('') +
  texte(732, 195, 'zinc', { taille: 40 }) + texte(230, 330, 'ultraviolet', { c: ANGLE, taille: 44 }) + texte(230, 385, 'faible', { c: ANGLE, taille: 44 }) + texte(400, 560, 'des électrons partent', { c: OBJ, taille: 54 });
f['03-limite-de-l-onde'] = courbe(Array.from({ length: 401 }, (_, i) => [40 + i, 200 - 110 * Math.sin((2 * Math.PI * i) / 100)]), ROUGE, 8) + fleche(440, 200, 510, 200, ROUGE, 8) + cadre(530, 50, 60, 300, METAL, encre, 6) + [110, 200, 290].map((y) => ligne(610, y, 690, y, pale, 6, '10 12') + disque(715, y, 18, 'none', gris, 4)).join('') + croix(690, 200, 60) +
  texte(400, 445, 'prévu : des électrons sortent', { c: gris, taille: 44 }) + texte(400, 530, 'observé : rien ne sort', { taille: 50 });
f['04-photon'] = cadre(60, 40, 680, 190, fond, 'none', 20) + `<g transform="translate(380 135) scale(2)">${paquet(0, 0, ANGLE, { L: 160 })}</g>` + texte(400, 330, 'énergie : h × ν', { c: IMG, taille: 58 }) + texte(400, 425, 'vitesse : c', { c: OBJ, taille: 58 }) + texte(400, 520, 'masse : nulle', { taille: 58 });
f['05-un-photon-un-electron'] = (() => {
  const plaque = (y) => cadre(390, y, 60, 190, METAL, encre, 6);
  return plaque(50) + plaque(330) + paquet(250, 145, ANGLE, { L: 150, per: 16, A: 34, ep: 6 }) + electron(490, 145, 24) + fleche(520, 145, 660, 145, OBJ, 7) + [[110, 370], [250, 395], [110, 430], [250, 460], [110, 490]].map(([x, y]) => paquet(x, y, ROUGE, { per: 34 })).join('') + electron(420, 425, 24) +
    texte(200, 75, 'ultraviolet', { c: ANGLE, taille: 42 }) + texte(615, 90, 'un électron sort', { c: OBJ, taille: 38 }) + texte(200, 325, 'rouge', { c: ROUGE, taille: 42 }) + texte(620, 440, 'aucun ne sort', { taille: 42 });
})();
// Puits d'énergie du zinc : 75 px par électronvolt.
const puits = (bord, fondY) => poly([[40, bord], [250, bord], [250, fondY], [560, fondY], [560, bord], [770, bord], [770, fondY + 45], [40, fondY + 45]], METAL, encre, 5);
f['06-travail-d-extraction'] = (() => { const b = 160, y = b + 75 * W; return puits(b, y) + electron(350, y - 28, 26) + doubleV(465, b + 2, y - 4, IMG) + pointille(250, b, 560, b) + texte(405, 100, 'hors du métal', { taille: 42 }) + texte(145, 330, 'zinc', { taille: 46 }) + texte(665, 330, `W = ${nb(W)} eV`, { c: IMG, taille: 38 }) + fleche(350, y - 65, 350, b + 6, IMG, 7); })();
f['07-frequence-seuil'] = (() => {
  const x = (nu) => 60 + 340 * (nu / 1e15), xs = x(nu0), y = 270; // 340 px pour 10¹⁵ Hz
  return `<rect x="60" y="170" width="${xs - 60}" height="100" fill="${pale}"/><rect x="${xs}" y="170" width="${740 - xs}" height="100" fill="#dfe9fb"/>` + visible((nm) => x(c / (nm * 1e-9)), 172, 96).replace(/x="([\d.]+)" y="172" width="(-?[\d.]+)"/g, (_, a, w) => `x="${+a + +w}" y="172" width="${Math.abs(w) + 1.4}"`) + fleche(50, y, 775, y, encre, 6) + ligne(xs, 110, xs, 300, IMG, 7) +
    texte(220, 145, 'rien', { taille: 48 }) + texte(600, 145, 'électrons', { c: OBJ, taille: 48 }) + texte((x(3.75e14) + x(7.5e14)) / 2, 325, 'visible', { taille: 40 }) + texte(745, 325, 'ν', { taille: 48 }) + texte(xs, 355, 'ν₀', { c: IMG, taille: 54 }) + texte(400, 500, `ν₀ ≈ ${n2(nu0 / 1e15)} × 10¹⁵ Hz`, { c: IMG, taille: 58 });
})();
f['08-longueur-d-onde-seuil'] = (() => {
  const x = (nm) => 60 + (nm - 200) * 1.13, xs = x(lam0), y = 270;
  return `<rect x="60" y="170" width="${xs - 60}" height="100" fill="#dfe9fb"/><rect x="${xs}" y="170" width="${x(800) - xs}" height="100" fill="${pale}"/>` + visible(x, 172, 96) + fleche(50, y, 780, y, encre, 6) + ligne(xs, 110, xs, 300, IMG, 7) + texte(125, 95, 'électrons', { c: OBJ, taille: 42 }) + texte(500, 145, 'rien', { taille: 48 }) + fleche(x(254), 355, x(254), 280, ANGLE, 6) + texte(100, 395, '254 nm', { c: ANGLE, taille: 38 }) +
    texte(x(600), 325, 'visible', { taille: 42 }) + texte(xs + 30, 345, 'λ₀', { c: IMG, taille: 50 }) + texte(400, 510, `λ₀ ≈ ${Math.round(lam0)} nm`, { c: IMG, taille: 62 });
})();
f['09-bilan-d-energie'] = (() => {
  const e = 78, bas = 430, H = e * energie(254), w = e * W; // 78 px par électronvolt
  return cadre(130, bas - H, 170, H, ANGLE, encre, 4) + cadre(500, bas - w, 170, w, IMG, encre, 4) + cadre(500, bas - H, 170, H - w, OBJ, encre, 4) + pointille(300, bas - H, 500, bas - H) + ligne(70, bas, 730, bas, encre, 6) + texte(215, 260, 'h × ν', { c: blanc, taille: 50 }) + texte(585, 290, 'W', { c: blanc, taille: 54 }) + texte(690, bas - H + 36, 'Ec', { ancre: 'start', c: OBJ, taille: 52 }) + texte(400, 540, 'h × ν = W + Ec', { taille: 62 });
})();
f['10-energie-cinetique'] = (() => {
  const e = 62, b = 175, y = b + e * W, haut = y - e * energie(254);
  return puits(b, y) + pointille(250, b, 560, b) + disque(350, y - 26, 24, 'none', OBJ, 4) + fleche(350, y - 55, 350, haut + 26, ANGLE, 8) + electron(350, haut, 24) + ligne(385, haut, 535, haut, OBJ, 5) + ligne(500, haut, 500, b, OBJ, 9) + paquet(130, 120, ANGLE, { L: 130, per: 15, A: 30 }) + texte(130, 65, `${n2(energie(254))} eV`, { c: ANGLE, taille: 42 }) +
    texte(665, 325, `W = ${nb(W)} eV`, { c: IMG, taille: 38 }) + texte(145, 325, 'zinc', { taille: 44 }) + texte(400, 572, `Ec ≈ ${n2(Ec)} eV`, { c: OBJ, taille: 56 }) + texte(550, haut + 16, 'Ec', { ancre: 'start', c: OBJ, taille: 46 });
})();
f['11-droite-ec'] = (() => {
  // 1 eV = 46 px ; 10¹⁵ Hz = 290 px. La droite est Ec = h ν − W.
  const X0 = 130, Y0 = 310, x = (nu) => X0 + 290 * (nu / 1e15), y = (E) => Y0 - 46 * E, E = (nu) => (h * nu) / eV - W, fin = 2.08e15;
  return fleche(X0, 555, X0, 30, encre, 6) + fleche(X0 - 20, Y0, 775, Y0, encre, 6) + pointille(X0, y(-W), x(nu0), Y0, OBJ) + ligne(x(nu0), Y0, x(fin), y(E(fin)), OBJ, 10) + disque(x(nu0), Y0, 12, IMG) + disque(X0, y(-W), 11, gris) + texte(X0 + 25, 65, 'Ec', { ancre: 'start', c: OBJ, taille: 50 }) + texte(750, Y0 + 55, 'ν', { taille: 50 }) + texte(x(nu0) + 15, Y0 + 58, 'ν₀', { c: IMG, taille: 52 }) + texte(X0 - 20, y(-W) + 14, '−W', { ancre: 'end', c: gris, taille: 46 }) + texte(490, 140, 'pente h', { c: OBJ, taille: 50 }) + texte(270, Y0 - 25, 'rien', { taille: 44 });
})();
f['12-role-de-l-intensite'] = (() => {
  const s = (y, ys) => cadre(330, y, 56, 210, METAL, encre, 6) + ys.map((v) => paquet(215, v, ANGLE, { per: 14, L: 100, A: 17 }) + electron(415, v, 17) + fleche(438, v, 540, v, OBJ, 6)).join('');
  return s(30, [90, 180]) + s(290, [320, 370, 420, 470]) + texte(80, 145, 'faible', { c: ANGLE, taille: 38 }) + texte(84, 408, 'intense', { c: ANGLE, taille: 36 }) + texte(660, 145, '2 électrons', { c: OBJ, taille: 38 }) + texte(660, 408, '4 électrons', { c: OBJ, taille: 38 }) + texte(400, 570, 'même vitesse', { taille: 50 });
})();
f['13-importance-historique'] = (() => {
  const x = (an) => 130 + ((an - 1887) / 29) * 540; // échelle de temps respectée
  return fleche(40, 300, 775, 300, encre, 8) + [[1887, 'Hertz', 'observe', OBJ, 0], [1905, 'Einstein', 'explique', IMG, 0], [1916, 'Millikan', 'mesure', LENT, 0]].map(([an, qui, quoi, coul]) => disque(x(an), 300, 18, coul, encre) + texte(x(an), 230, String(an), { c: coul, taille: 56 }) + texte(x(an), 385, qui, { taille: 44 }) + texte(x(an), 445, quoi, { c: coul, taille: 42 })).join('');
})();

f['14-cellule-photoelectrique'] = `<ellipse cx="400" cy="185" rx="240" ry="145" fill="${fond}" stroke="${gris}" stroke-width="5"/>` + `<path d="M255 95Q205 185 255 275" fill="none" stroke="${encre}" stroke-width="16" stroke-linecap="round"/>` + ligne(560, 110, 560, 260, IMG, 14) + courbe([[230, 185], [110, 185], [110, 455], [340, 455]], encre, 6) + courbe([[560, 185], [700, 185], [700, 455], [600, 455]], encre, 6) + ligne(600, 420, 600, 490, IMG, 9) + ligne(575, 435, 575, 475, encre, 13) + ligne(575, 455, 440, 455, encre, 6) + disque(390, 455, 48, blanc, encre, 6) + texte(390, 471, 'A', { taille: 46 }) +
  paquet(400, 90, LUM, { ang: 205, L: 120 }) + [[300, 180], [370, 215], [440, 180]].map(([x, y]) => electron(x, y, 15) + fleche(x + 18, y, x + 62, y, OBJ, 5)).join('') + texte(118, 85, 'cathode', { taille: 38 }) + texte(690, 85, 'anode +', { c: IMG, taille: 38 }) + texte(390, 560, 'courant', { taille: 48 }) + texte(400, 300, 'lumière', { c: LUM, taille: 36 });
f['15-electron-libere-dans-le-silicium'] = (() => {
  const b = (x, coul) => cadre(x, 190, 320, 190, coul, encre, 8);
  return b(50, METAL) + b(430, '#a9b9d3') + paquet(120, 110, ANGLE, { ang: -50, per: 15 }) + paquet(500, 110, LUM, { ang: -50 }) + electron(255, 225, 20) + fleche(255, 200, 310, 80, OBJ, 7) + electron(590, 285, 20) + fleche(615, 285, 710, 285, OBJ, 7) + disque(545, 285, 20, 'none', encre, 4) + texte(210, 440, 'zinc', { taille: 48 }) + texte(590, 440, 'silicium', { taille: 48 }) + texte(210, 520, 'il sort', { c: OBJ, taille: 50 }) + texte(590, 520, 'il reste dedans', { c: OBJ, taille: 46 });
})();
f['16-seuil-du-silicium'] = (() => {
  const x = (nm) => 50 + (nm - 400) * 0.74, lim = 1100, y = 190;
  return `<rect x="${x(800)}" y="${y}" width="${x(lim) - x(800)}" height="110" fill="#e9b9ae"/><rect x="${x(lim)}" y="${y}" width="${755 - x(lim)}" height="110" fill="${fond}"/>` + visible(x, y, 110) + cadre(50, y, 705, 110, 'none', encre, 0) + ligne(x(lim), 150, x(lim), 330, IMG, 7) + texte(x(600), 350, 'visible', { taille: 42 }) + texte(x(945), 350, 'infrarouge', { taille: 36 }) + fleche(300, 120, 60, 120, OBJ, 6) + ligne(300, 120, x(lim) - 12, 120, OBJ, 6) + texte(310, 85, 'absorbé', { c: OBJ, taille: 46 }) + texte(664, 125, 'traverse', { taille: 42 }) +
    texte(568, 440, '1 100 nm', { c: IMG, taille: 50 }) + fleche(x(lim), 395, x(lim), 338, IMG, 6) + texte(400, 540, 'longueur d’onde', { c: ANGLE, taille: 44 }) + fleche(600, 526, 740, 526, ANGLE, 6);
})();
f['17-cellule-photovoltaique'] = soleil(95, 95, 45) + [[230, 95], [215, 170], [340, 120]].map(([x, y]) => paquet(x, y, LUM, { ang: -32 })).join('') + cadre(70, 270, 460, 70, '#6f8fc4', encre, 6) + cadre(70, 340, 460, 90, '#a9b9d3', encre, 6) + texte(300, 400, 'silicium', { taille: 42 }) + courbe([[530, 300], [680, 300], [680, 320]], encre, 7) + courbe([[530, 390], [600, 390], [600, 450], [680, 450], [680, 404]], encre, 7) + ampoule(680, 362, 42).replace(/<rect[^>]*>/, '') + electron(575, 300, 15) + fleche(596, 262, 655, 262, OBJ, 6) +
  texte(610, 235, 'électrons', { c: OBJ, taille: 40 }) + texte(400, 540, 'lumière → courant', { taille: 56 });
f['18-puissance-recue'] = soleil(130, 105, 55) + [[285, 140], [260, 215], [400, 165]].map(([x, y]) => paquet(x, y, LUM, { ang: -28 })).join('') + poly([[330, 340], [660, 230], [750, 330], [420, 450]], '#23477f', encre, 6) + [1, 2, 3].map((k) => ligne(330 + (330 * k) / 4, 340 - (110 * k) / 4, 420 + (330 * k) / 4, 450 - (120 * k) / 4, '#8fb0e0', 3)).join('') + ligne(375, 395, 705, 280, '#8fb0e0', 3) + texte(590, 105, '1 000 W/m²', { c: LUM, taille: 50 }) + texte(230, 430, '1,7 m²', { c: OBJ, taille: 50 }) + texte(400, 550, '1 000 × 1,7 = 1 700 W', { taille: 56 });
f['19-rendement'] = (() => {
  // Largeurs proportionnelles aux puissances : 0,14 px par watt.
  const e = 0.14, H = 1700 * e, u = 340 * e, y = 110;
  return poly([[40, y], [330, y], [330, y + H], [40, y + H]], '#ffd77a') + poly([[430, y], [640, y], [640, y - 18], [700, y + u / 2], [640, y + u + 18], [640, y + u], [430, y + u]], LENT) + poly([[430, y + u], [520, y + u], [600, y + H], [600, 385], [625, 385], [530, 430], [435, 385], [460, 385], [460, y + H], [430, y + H]], pale) + cadre(330, y - 25, 100, H + 50, '#23477f', encre, 8) +
    texte(180, 215, '1 700 W', { taille: 54 }) + texte(180, 270, 'reçus', { taille: 44 }) + texte(590, 65, '340 W électriques', { c: LENT, taille: 38 }) + texte(690, 290, 'perdu', { c: gris, taille: 44 }) + texte(400, 545, 'rendement : 20 %', { taille: 62 });
})();
f['20-photons-perdus'] = (() => {
  const e = 125, bas = 440, B = energie(450), bar = (x, a, z, coul) => cadre(x - 65, bas - z * e, 130, (z - a) * e, coul, encre, 3);
  return bar(140, 0, 0.9, pale) + bar(370, 0, SI, LENT) + bar(600, 0, SI, LENT) + bar(600, SI, B, '#f0a08c') + pointille(40, bas - SI * e, 770, bas - SI * e, IMG) + ligne(40, bas, 765, bas, encre, 6) + texte(140, 500, '0,9 eV', { taille: 46 }) + texte(370, 500, '1,1 eV', { taille: 46 }) + texte(600, 500, `${n2(B)} eV`, { taille: 46 }) + texte(140, 395, 'perdu', { taille: 40 }) + texte(370, 395, 'utile', { c: blanc, taille: 40 }) + texte(600, 395, 'utile', { c: blanc, taille: 40 }) + texte(600, 205, 'chaleur', { taille: 34 }) + texte(200, 280, 'seuil', { c: IMG, taille: 44 }) + texte(400, 570, 'énergie du photon', { c: ANGLE, taille: 44 });
})();
f['21-photodiode'] = (() => {
  const X = 130, Y = 430, p = 0.62, x1 = 230, pt = (d) => [X + d, Y - p * d];
  return fleche(X, Y + 15, X, 40, encre, 6) + fleche(X - 15, Y, 775, Y, encre, 6) + ligne(X, Y, ...pt(550), LENT, 10) + [1, 2].map((k) => { const [a, z] = pt(k * x1); return pointille(a, Y, a, z) + pointille(X, z, a, z) + disque(a, z, 14, LENT, encre); }).join('') + texte(155, 65, 'courant', { ancre: 'start', c: LENT, taille: 44 }) + texte(610, 560, 'lumière reçue', { c: LUM, taille: 44 }) + texte(X + x1, Y + 52, '× 1', { taille: 42 }) + texte(X + 2 * x1, Y + 52, '× 2', { taille: 42 }) + texte(X - 18, pt(x1)[1] + 14, '× 1', { ancre: 'end', taille: 42 }) + texte(X - 18, pt(2 * x1)[1] + 14, '× 2', { ancre: 'end', taille: 42 });
})();
// Un photon sur deux libère un électron, comme dans la carte suivante.
f['22-photosite'] = [[140, 4, 'faible'], [400, 8, 'moyenne'], [660, 16, 'forte']].map(([x, nph, nom]) => {
  const rangs = nph / 4, ph = Array.from({ length: nph }, (_, i) => paquet(x - 72 + (i % 4) * 48, 235 - (rangs - 1 - Math.floor(i / 4)) * 66, LUM, { ang: -90, L: 34, A: 12, per: 11, ep: 3.5 })).join('');
  return ph + courbe([[x - 95, 300], [x - 95, 480], [x + 95, 480], [x + 95, 300]], encre, 9) + Array.from({ length: nph / 2 }, (_, i) => electron(x - 58 + (i % 3) * 58, 450 - Math.floor(i / 3) * 54, 25)).join('') + texte(x, 545, nom, { c: LUM, taille: 44 });
}).join('');
f['23-de-la-charge-au-nombre'] = (() => { const ne = 10000 * 0.5, n = Math.round((255 * ne) / 20000); return cadre(40, 40, 720, 130, jaune, LUM, 20) + texte(400, 125, '10 000 photons', { taille: 56 }) + fleche(400, 180, 400, 222, encre, 9) + cadre(40, 230, 720, 130, '#dfe9fb', OBJ, 20) + texte(400, 315, '5 000 électrons', { taille: 56 }) + fleche(400, 370, 400, 412, encre, 9) + cadre(40, 420, 720, 140, `rgb(${n},${n},${n})`, encre, 20) + texte(400, 510, `nombre : ${n}`, { c: blanc, taille: 60 }); })();
f['24-filtre-colore'] = [[180, ROUGE], [400, VERT], [620, BLEU]].map(([x, coul]) => paquet(x, 110, coul, { ang: -90, L: 120, A: 28 })).join('') + cadre(80, 215, 640, 44, '#8fd3a2', VERT, 8).replace('<rect', '<rect opacity=".95"') + croix(180, 237, 22) + croix(620, 237, 22) + paquet(400, 320, VERT, { ang: -90, L: 70, A: 26 }) + courbe([[230, 400], [230, 490], [570, 490], [570, 400]], encre, 9) + electron(400, 460, 21) + texte(660, 310, 'filtre vert', { c: VERT, taille: 42 }) + texte(400, 560, 'photosite', { taille: 50 });
f['25-diode-electroluminescente'] = ligne(70, 110, 420, 110, OBJ, 10) + ligne(70, 380, 420, 380, OBJ, 10) + electron(200, 82, 22) + fleche(245, 125, 245, 362, encre, 8) + disque(290, 380, 22, blanc, OBJ, 6) + texte(270, 255, `${n2(energie(660))} eV`, { ancre: 'start', taille: 46 }) + texte(130, 45, 'électron', { ancre: 'start', c: OBJ, taille: 40 }) + paquet(610, 245, ROUGE, { L: 180, A: 42, per: 34, ep: 7 }) + texte(615, 165, '660 nm', { c: ROUGE, taille: 50 }) + texte(400, 490, 'LED', { taille: 58 }) + texte(400, 560, 'un photon rouge est émis', { c: ROUGE, taille: 48 });
f['26-spectroscopie'] = (() => {
  // Bande d'absorption modélisée par une gaussienne.
  const x0 = 170, l = 520, bas = 500, g = Array.from({ length: 131 }, (_, i) => { const u = i / 130; return [x0 + 10 + u * (l - 20), bas - 14 - 150 * Math.exp(-(((u - 0.55) / 0.13) ** 2))]; });
  return ampoule(80, 100, 44) + [[205, 60], [205, 110], [205, 160], [530, 110]].map(([x, y]) => paquet(x, y, LUM, { L: 100, A: 20 })).join('') + cadre(320, 40, 110, 140, '#d9b8ea', encre, 8) + cadre(640, 45, 110, 130, encre, 'none', 8) + cadre(652, 62, 20, 96, '#8fb0e0', 'none', 3) + texte(375, 230, 'échantillon', { taille: 40 }) + texte(690, 230, 'capteur', { taille: 40 }) + fleche(x0, bas + 10, x0, 285, encre, 5) + fleche(x0 - 10, bas, 740, bas, encre, 5) + courbe(g, ANGLE, 8) + texte(190, 312, 'absorbance', { ancre: 'start', c: ANGLE, taille: 38 }) + texte(720, 550, 'λ', { taille: 46 }) + texte(545, 350, 'pic', { c: ANGLE, taille: 42 });
})();
ecrire('tle/physique-chimie/photon-et-capteur', f);
