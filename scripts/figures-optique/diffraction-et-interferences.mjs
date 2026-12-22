// Figures de la leçon « Diffraction et interférences » (terminale, spécialité).
// Taches de diffraction (sinus cardinal au carré), franges, sommes de sinusoïdes et chemins : tout est calculé.
import { texte, ligne, cadre, disque, poly, fleche, rayon, courbe, secteur, oeil, ecrire, nb, r, encre, gris, pale, fond, OBJ, IMG, LENT, ANGLE, ciel, lilas, ombre, nuit } from './outils.mjs';
const f = {};
const ROUGE = '#e0231c', BLEU = '#2a5bd7', VERT = '#17a34a', noir = '#0c0f16', blanc = '#fff';
// Données de la leçon, en mètres.
const lam = 650e-9, a = 0.10e-3, D = 2.0, b = 0.20e-3;
const largeur = (l, fente, d = D) => (2 * l * d) / fente; // tache centrale
const interfrange = (l, d = D, ecart = b) => (l * d) / ecart;
const sinc2 = (u) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);
const Idif = (l, fente) => (x) => sinc2((fente * x) / (l * D)); // x en mètres sur l'écran
const Iint = (l, ecart = b) => (x) => Math.cos((Math.PI * ecart * x) / (l * D)) ** 2;

const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const melange = (t, coul) => { const [f0, f1] = [rvb(noir), rvb(coul)]; return `rgb(${f0.map((v, i) => Math.round(v + (f1[i] - v) * t)).join(',')})`; };
/** Bande lumineuse : I(x) calculée, centre en cx, `ech` pixels par mètre. L'exposant éclaircit les parties faibles. */
const bande = (x0, y, l, h, cx, ech, I, coul, exp = 0.5, pas = 3) =>
  `<g shape-rendering="crispEdges">${Array.from({ length: Math.ceil(l / pas) }, (_, i) => { const x = x0 + i * pas; return `<rect x="${x}" y="${y}" width="${Math.min(pas, x0 + l - x)}" height="${h}" fill="${melange(I((x + pas / 2 - cx) / ech) ** exp, coul)}"/>`; }).join('')}</g>`;
const double = (x1, x2, y, c = ANGLE) => { const m = (x1 + x2) / 2; return fleche(m, y, x1, y, c, 5) + fleche(m, y, x2, y, c, 5); };
const doubleV = (x, y1, y2, c = ANGLE) => { const m = (y1 + y2) / 2; return fleche(x, m, x, y1, c, 5) + fleche(x, m, x, y2, c, 5); };
const pointille = (x1, y1, x2, y2, c = gris) => ligne(x1, y1, x2, y2, c, 3, '8 10');
const laser = (x, y) => cadre(x - 130, y - 24, 130, 48, encre, 'none', 10) + cadre(x - 8, y - 12, 14, 24, ROUGE, 'none', 4);
const plaque = (x, trous, y1, y2, e = 16) => { let y = y1, s = ''; for (const [h, t] of [...trous, [y2 + 1, 0]]) { const fin = Math.min(y2, h - t / 2); s += `<rect x="${x - e / 2}" y="${r(y)}" width="${e}" height="${r(fin - y)}" fill="${encre}"/>`; y = h + t / 2; } return s; };
const arc = (x, y, ra, de, a2, c = OBJ, ep = 5) => { const p = (d) => `${r(x + ra * Math.cos((d * Math.PI) / 180))} ${r(y - ra * Math.sin((d * Math.PI) / 180))}`; return `<path d="M${p(de)}A${r(ra)} ${r(ra)} 0 ${a2 - de > 180 ? 1 : 0} 0 ${p(a2)}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"/>`; };
const sin = (x0, x1, y, A, per, phi = 0, c = OBJ, ep = 6) => courbe(Array.from({ length: Math.round((x1 - x0) / 2) + 1 }, (_, i) => [x0 + 2 * i, y - A * Math.cos((2 * Math.PI * 2 * i) / per + phi)]), c, ep);

f['01-figure-de-diffraction'] = laser(160, 150) + ligne(166, 150, 330, 150, ROUGE, 7) + plaque(338, [[150, 12]], 40, 260) + poly([[346, 148], [735, 75], [735, 225], [346, 152]], '#ffd3cf') + cadre(735, 40, 18, 220, pale, encre, 2) + texte(330, 312, 'fente fine', { taille: 40 }) + texte(690, 312, 'mur', { taille: 40 }) + texte(95, 95, 'laser', { taille: 40 }) +
  bande(40, 345, 720, 120, 400, 8000, Idif(lam, a), ROUGE, 0.42) + texte(400, 540, 'tache centrale', { c: ROUGE, taille: 48 }) + fleche(400, 502, 400, 470, ROUGE, 6);

// Vue de dessus d'une onde plane (crêtes tous les 34 px) qui traverse une ouverture.
const ondePlane = (y1, y2, x0, x1, pas) => Array.from({ length: Math.floor((x1 - x0) / pas) + 1 }, (_, i) => ligne(x1 - i * pas, y1, x1 - i * pas, y2, OBJ, 5)).join('');
f['02-diffraction'] = ondePlane(60, 440, 60, 262, 44) + plaque(300, [[250, 44]], 40, 460, 18) + [1, 2, 3, 4, 5, 6, 7, 8].map((k) => arc(300, 250, 44 * k + 6, -Math.min(76, (Math.asin(Math.min(1, 200 / (44 * k + 6))) * 180) / Math.PI), Math.min(76, (Math.asin(Math.min(1, 200 / (44 * k + 6))) * 180) / Math.PI))).join('') + fleche(700, 250, 770, 250, OBJ, 7) + texte(400, 545, 'l’onde s’étale', { taille: 54 });
f['03-condition-de-diffraction'] = (() => {
  const p = 26, haut = (yc, t) => ondePlane(yc - 95, yc + 95, 40, 214, p) + plaque(240, [[yc, t]], yc - 110, yc + 110, 14);
  // Large : front droit de la largeur du trou, prolongé par de petits arcs aux bords. Étroite : arcs centrés sur le trou.
  const large = Array.from({ length: 10 }, (_, i) => { const d = p * (i + 1), y = 140, m = 62, c = Math.min(d, 60) * 0.35; return `<path d="M${240 + d - c} ${y - m - c}Q${240 + d} ${y - m - c * 0.2} ${240 + d} ${y - m + 10}V${y + m - 10}Q${240 + d} ${y + m + c * 0.2} ${240 + d - c} ${y + m + c}" fill="none" stroke="${OBJ}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
  const fine = Array.from({ length: 10 }, (_, i) => { const R = p * (i + 1), A = Math.min((Math.acos(15 / R) * 180) / Math.PI, (Math.asin(Math.min(1, 105 / R)) * 180) / Math.PI); return arc(240, 425, R, -A, A); }).join('');
  return haut(140, 124) + large + haut(425, 22) + fine + texte(650, 130, 'ouverture', { taille: 42 }) + texte(650, 180, 'large', { taille: 42 }) + texte(650, 415, 'ouverture', { c: IMG, taille: 42 }) + texte(650, 465, 'étroite', { c: IMG, taille: 42 });
})();
f['04-son-et-porte'] = (() => {
  const X = 330, Y = 300;
  return `<rect x="${X - 10}" y="40" width="20" height="190" fill="${encre}"/><rect x="${X - 10}" y="370" width="20" height="120" fill="${encre}"/>` + disque(120, Y, 34, IMG, encre) + texte(120, 390, 'personne', { taille: 38 }) + [70, 120, 170].map((R) => arc(120, Y, R, -28, 28, OBJ, 5)).join('') +
    [50, 100, 150, 200].map((R) => arc(X, Y, R, R > 170 ? -36 : -66, 72, OBJ, 5)).join('') + disque(500, 95, 34, '#f1c27d', encre) + texte(560, 108, 'oreille', { ancre: 'start', taille: 38 }) + ligne(160, Y, 770, Y, '#d97a00', 6) + fleche(700, Y, 775, Y, '#d97a00', 7) + texte(700, 355, 'lumière', { c: '#d97a00', taille: 40 }) +
    texte(400, 550, 'le son s’étale', { c: OBJ, taille: 50 }) + texte(225, 475, 'porte', { taille: 38 }) + ligne(255, 438, 322, 350, encre, 4);
})();
// Coupe : la courbe d'intensité est placée sur l'écran, première extinction à 150 px de l'axe.
const courbeI = (x, y, demi, amp, etendue, c = ROUGE) => courbe(Array.from({ length: 2 * etendue + 1 }, (_, i) => { const d = i - etendue; return [x + amp * sinc2(d / demi), y + d]; }), c, 6);
f['05-angle-caracteristique'] = (() => {
  const X = 90, Y = 260, E = 520, m = 120, A = (Math.atan(m / (E - X)) * 180) / Math.PI;
  return poly([[X, Y], [E, Y - m], [E, Y + m]], '#ffe3e0') + pointille(X, Y, 780, Y) + secteur(X, Y, 0, A, 170) + ligne(X, Y, E, Y - m, ROUGE, 6) + ligne(X, Y, E, Y + m, ROUGE, 6) + plaque(X, [[Y, 16]], 60, 460) + ligne(E, 50, E, 470, encre, 6) + courbeI(E, Y, m, 200, 205) + texte(300, 248, 'θ', { c: ANGLE, taille: 50 }) + disque(E, Y - m, 11, encre) +
    texte(310, 75, 'première extinction', { taille: 38 }) + fleche(440, 88, 508, 130, encre, 5) + texte(90, 520, 'fente', { taille: 42 }) + texte(660, 520, 'intensité', { c: ROUGE, taille: 42 });
})();
f['06-relation-theta'] = texte(160, 190, 'θ', { c: ANGLE, taille: 120 }) + texte(275, 185, '=', { taille: 100 }) + texte(390, 190, 'λ', { c: ROUGE, taille: 120 }) + texte(515, 185, '÷', { taille: 100 }) + texte(645, 190, 'a', { c: OBJ, taille: 120 }) + ligne(160, 215, 160, 262, ANGLE, 5) + ligne(390, 215, 390, 340, ROUGE, 5) + ligne(645, 215, 645, 262, OBJ, 5) +
  texte(160, 310, 'angle (rad)', { c: ANGLE, taille: 42 }) + texte(645, 310, 'largeur (m)', { c: OBJ, taille: 42 }) + texte(390, 390, 'longueur d’onde (m)', { c: ROUGE, taille: 42 }) + texte(400, 525, `${nb((lam / a * 1e3).toFixed(1))} × 10⁻³ rad`, { c: ANGLE, taille: 58 });
const comparer = (rangs, ech) => rangs.map(([titre, l, fente, coul], i) => { const y = 95 + i * 285, L = largeur(l, fente), h = 100; return texte(400, y - 35, titre, { c: coul === ROUGE && i ? coul : encre, taille: 44 }) + bande(40, y - 10, 720, h, 400, ech, Idif(l, fente), coul, 0.42) + double(400 - (L * ech) / 2, 400 + (L * ech) / 2, y + h + 18) + texte(400, y + h + 74, `${Math.round(L * 1e3)} mm`, { c: ANGLE, taille: 46 }); }).join('');
f['07-fente-plus-fine'] = comparer([['a = 0,10 mm', lam, a, ROUGE], ['a = 0,05 mm', lam, a / 2, ROUGE]], 6500);
f['08-effet-de-la-couleur'] = comparer([['rouge, 650 nm', lam, a, ROUGE], ['bleu, 450 nm', 450e-9, a, BLEU]], 9000);
f['09-du-dessin-au-calcul'] = (() => {
  const X = 110, Y = 380, E = 620, m = 230, A = (Math.atan(m / (E - X)) * 180) / Math.PI;
  return poly([[X, Y], [E, Y], [E, Y - m]], '#ffe3e0', encre, 5) + secteur(X, Y, 0, A, 130) + ligne(X, Y, E, Y - m, ROUGE, 7) + ligne(E, 60, E, 470, encre, 9) + courbe([[E - 26, Y], [E - 26, Y - 26], [E, Y - 26]], encre, 4) + texte(275, 364, 'θ', { c: ANGLE, taille: 50 }) + double(X, E - 6, 425, gris) + texte(365, 480, 'D', { taille: 52 }) + doubleV(655, Y - m, Y, ROUGE) + texte(672, 285, 'L ÷ 2', { ancre: 'start', c: ROUGE, taille: 44 }) +
    texte(90, 330, 'fente', { taille: 40 }) + texte(620, 40, 'écran', { taille: 40 }) + texte(400, 560, 'tan θ = (L ÷ 2) ÷ D', { taille: 54 });
})();
f['10-petits-angles'] = (() => {
  const s = (X, Y, R, th) => { const d = (th * 180) / Math.PI; return poly([[X, Y], [X + R, Y], [X + R, Y - R * Math.tan(th)]], fond, encre, 5) + arc(X, Y, R, 0, d, ANGLE, 9) + ligne(X + R, Y, X + R, Y - R * Math.tan(th), ROUGE, 9); };
  return s(60, 330, 280, 0.14) + s(480, 330, 170, 0.98) + texte(200, 400, 'petit angle', { taille: 44 }) + texte(580, 400, 'grand angle', { taille: 44 }) + texte(200, 235, 'tan θ ≈ θ', { c: ANGLE, taille: 48 }) +
    ligne(130, 500, 190, 500, ANGLE, 9) + texte(205, 514, 'arc', { ancre: 'start', taille: 42 }) + ligne(400, 500, 460, 500, ROUGE, 9) + texte(475, 514, 'segment vertical', { ancre: 'start', taille: 36 });
})();
f['11-largeur-de-la-tache'] = (() => { const L = largeur(lam, a), e = 11000; return texte(400, 85, `L = ${Math.round(L * 1e3)} mm`, { c: ANGLE, taille: 60 }) + double(400 - (L * e) / 2, 400 + (L * e) / 2, 130) + [-1, 1].map((s) => pointille(400 + (s * L * e) / 2, 130, 400 + (s * L * e) / 2, 380)).join('') + bande(30, 170, 740, 190, 400, e, Idif(lam, a), ROUGE, 0.42) + [-1, 1].map((s) => pointille(400 + (s * L * e) / 2, 170, 400 + (s * L * e) / 2, 360, blanc)).join('') + texte(400, 500, 'L = 2 × λ × D ÷ a', { taille: 68 }); })();
f['12-mesurer-un-cheveu'] = (() => {
  const ech = 9000, L = 0.033, ac = (2 * lam * D) / L;
  return laser(160, 130) + ligne(166, 130, 395, 130, ROUGE, 7) + disque(400, 130, 12, '#5a3a22') + texte(440, 80, 'cheveu', { taille: 42 }) + texte(160, 60, 'vu de dessus', { taille: 38 }) + poly([[413, 128], [740, 80], [740, 180], [413, 132]], '#ffd3cf') + cadre(740, 40, 18, 180, pale, encre, 2) +
    bande(40, 260, 720, 105, 400, ech, Idif(lam, ac), ROUGE, 0.42) + double(400 - (L * ech) / 2, 400 + (L * ech) / 2, 392) + texte(400, 450, 'L = 33 mm', { c: ANGLE, taille: 48 }) + texte(400, 540, `a ≈ ${Math.round(ac * 1e6)} µm`, { taille: 60 });
})();
// Tache d'Airy d'une ouverture ronde : I = (2 J1(u) ÷ u)², J1 par sa série, puis par sa forme approchée au loin.
const J1 = (u) => { if (u > 15) return Math.sqrt(2 / (Math.PI * u)) * Math.cos(u - (3 * Math.PI) / 4); let t = u / 2, s = t; for (let k = 1; k < 40; k++) { t *= -(u * u) / 4 / (k * (k + 1)); s += t; } return s; };
const airy = (u) => (u < 1e-6 ? 1 : ((2 * J1(u)) / u) ** 2);
f['13-limite-d-une-image'] = (() => {
  const vue = (x0, y0, k) => { const n = 55, p = 6, S = 70; let s = `<rect x="${x0}" y="${y0}" width="${n * p}" height="${n * p}" fill="${noir}"/>`; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * p - (n * p) / 2, y = (j + 0.5) * p - (n * p) / 2; const I = airy(k * Math.hypot(x - S / 2, y)) + airy(k * Math.hypot(x + S / 2, y)); const t = Math.min(1, I) ** 0.8; if (t > 0.02) s += `<rect x="${x0 + i * p}" y="${y0 + j * p}" width="${p}" height="${p}" fill="${melange(t, '#ffe9b0')}"/>`; } return `<g shape-rendering="crispEdges">${s}</g>`; };
  // Premier zéro de la tache à u = 3,83 : rayon 95 px (petit diamètre), 29 px (grand diamètre).
  return vue(45, 50, 3.83 / 95) + vue(425, 50, 3.83 / 29) + texte(210, 440, 'petit diamètre', { taille: 42 }) + texte(590, 440, 'grand diamètre', { taille: 42 }) + texte(210, 510, 'une seule tache', { c: IMG, taille: 40 }) + texte(590, 510, 'deux taches', { c: LENT, taille: 40 });
})();

const fine = 0.05e-3; // largeur de chaque fente pour la comparaison une fente / deux fentes
f['14-interferences'] = (() => { const e = 9000, I1 = Idif(lam, fine), I2 = (x) => I1(x) * Iint(lam)(x); return texte(400, 65, 'une fente', { taille: 46 }) + bande(30, 90, 740, 140, 400, e, I1, ROUGE, 0.6) + texte(400, 325, 'deux fentes', { taille: 46 }) + bande(30, 350, 740, 140, 400, e, I2, ROUGE, 0.6, 2) + texte(400, 560, 'franges', { c: ROUGE, taille: 50 }); })();
const somme = (phi, note, c) => {
  const x0 = 175, x1 = 765, per = 200, A = 42, R = 2 * A * Math.cos(phi / 2);
  return texte(75, 105, '1', { c: OBJ, taille: 50 }) + texte(75, 235, '2', { c: LENT, taille: 50 }) + texte(20, 415, 'somme', { c: ANGLE, taille: 38, ancre: 'start' }) + [90, 220, 400].map((y) => ligne(x0, y, x1, y, pale, 3)).join('') + sin(x0, x1, 90, A, per, 0, OBJ) + sin(x0, x1, 220, A, per, phi, LENT) + (Math.abs(R) < 1e-6 ? ligne(x0, 400, x1, 400, ANGLE, 9) : sin(x0, x1, 400, R, per, phi / 2, ANGLE, 8)) + texte(400, 560, note, { c, taille: 50 });
};
f['15-ondes-en-phase'] = somme(0, 'deux fois plus haute', ANGLE) + pointille(375, 48, 375, 310) + pointille(575, 48, 575, 310);
f['16-opposition-de-phase'] = somme(Math.PI, 'somme nulle', ANGLE) + pointille(375, 48, 375, 395) + pointille(575, 48, 575, 395);
f['17-somme-de-deux-signaux'] = somme(Math.PI / 2, 'φ = π/2', ANGLE);
f['18-sources-en-phase'] = (() => {
  const X = 330, y1 = 170, y2 = 330, arcs = (y, c) => [40, 80, 120, 160, 200, 240].map((R) => arc(X, y, R, -36, 36, c, 4)).join('');
  return laser(150, 250) + poly([[156, 240], [X, 120], [X, 380], [156, 260]], '#ffd3cf') + arcs(y1, OBJ) + arcs(y2, LENT) + plaque(X, [[y1, 16], [y2, 16]], 40, 460, 18) + texte(X - 45, y1 + 14, 'S₁', { c: OBJ, taille: 44 }) + texte(X - 45, y2 + 14, 'S₂', { c: LENT, taille: 44 }) + texte(145, 120, 'un seul laser', { taille: 40 }) + texte(400, 545, 'S₁ et S₂ en phase', { taille: 50 });
})();
const geo = (X, Y, ec, E, yM) => { const S1 = [X, Y - ec / 2], S2 = [X, Y + ec / 2], M = [E, yM], d1 = Math.hypot(E - X, yM - S1[1]), d2 = Math.hypot(E - X, yM - S2[1]), t = (d2 - d1) / d2; return { S1, S2, M, P: [X + (E - X) * t, S2[1] + (yM - S2[1]) * t] }; };
f['19-difference-de-chemin-optique'] = (() => {
  const { S1, S2, M, P } = geo(130, 300, 220, 690, 90);
  return arc(...M, Math.hypot(M[0] - S1[0], M[1] - S1[1]), 190.5, 212.5, gris, 3).replace('/>', ' stroke-dasharray="8 10"/>') + ligne(...S1, ...M, OBJ, 7) + ligne(...P, ...M, LENT, 7) + ligne(...S2, ...P, IMG, 14) + disque(...S1, 14, OBJ) + disque(...S2, 14, LENT) + disque(...M, 14, encre) + texte(75, S1[1] + 14, 'S₁', { c: OBJ, taille: 48 }) + texte(75, S2[1] + 14, 'S₂', { c: LENT, taille: 48 }) + texte(735, 105, 'M', { taille: 50 }) + texte((S2[0] + P[0]) / 2 + 30, (S2[1] + P[1]) / 2 + 55, 'δ', { c: IMG, taille: 60 }) + texte(400, 545, 'δ = S₂M − S₁M', { taille: 58 });
})();
const arrivee = (n, bas, c, note) => {
  const L = 120, M = 640, x1 = 400, x2 = x1 - n * L; // les deux ondes partent d'une crête
  return texte(x1 - 45, 134, 'S₁', { c: OBJ, taille: 44 }) + sin(x1, M, 120, 50, L, 0, OBJ) + texte(x2 - 45, 304, 'S₂', { c: LENT, taille: 44 }) + sin(x2, M, 290, 50, L, 0, LENT) + pointille(x1, 60, x1, 400) + pointille(x2, 235, x2, 400) + ligne(M, 50, M, 370, encre, 7) + texte(M + 45, 220, 'M', { taille: 50 }) + double(x2, x1, 395, IMG) + texte((x1 + x2) / 2, 450, bas, { c: IMG, taille: 48 }) + texte(400, 555, note, { c, taille: 54 }) + disque(M, 120 - 50 * Math.cos((2 * Math.PI * (M - x1)) / L), 11, encre) + disque(M, 290 - 50 * Math.cos((2 * Math.PI * (M - x2)) / L), 11, encre);
};
f['20-interferences-constructives'] = arrivee(2, 'δ = 2λ', ROUGE, 'M est brillant');
f['21-interferences-destructives'] = arrivee(1.5, 'δ = 1,5λ', encre, 'M est sombre');
f['22-trous-d-young'] = (() => {
  const X = 250, E = 620, Y = 240, y1 = 190, y2 = 290, e = 9000, I = (x) => Iint(lam)(x) * Idif(lam, fine)(x);
  return laser(150, Y) + poly([[156, Y - 8], [X, 160], [X, 320], [156, Y + 8]], '#ffd3cf') + `<g opacity=".55">${poly([[X, y1], [E, y1 - 130], [E, y1 + 130]], '#ffc9c4')}${poly([[X, y2], [E, y2 - 130], [E, y2 + 130]], '#ffc9c4')}</g>` + plaque(X, [[y1, 14], [y2, 14]], 60, 420, 16) + doubleV(X + 32, y1, y2, ANGLE) + texte(X + 66, Y + 15, 'b', { c: ANGLE, taille: 48 }) +
    `<g transform="rotate(90 ${E} ${Y})">${bande(E - 190, Y - 110, 380, 110, E, e / 2, I, ROUGE, 0.6, 2)}</g>` + texte(E + 78, 480, 'écran', { taille: 42 }) + double(X, E, 465, gris) + texte(435, 515, 'D', { taille: 50 }) + texte(80, 175, 'laser', { taille: 40 });
})();
f['23-delta-sur-l-ecran'] = (() => {
  const { S1, S2, M } = geo(150, 260, 130, 620, 120);
  return pointille(150, 260, 620, 260) + ligne(...S1, ...M, OBJ, 6) + ligne(...S2, ...M, LENT, 6) + ligne(620, 40, 620, 420, encre, 9) + disque(...S1, 13, OBJ) + disque(...S2, 13, LENT) + disque(...M, 13, encre) + disque(620, 260, 11, encre) + texte(150, S1[1] - 22, 'S₁', { c: OBJ, taille: 42 }) + texte(150, S2[1] + 52, 'S₂', { c: LENT, taille: 42 }) + doubleV(105, S1[1], S2[1], ANGLE) + texte(65, 274, 'b', { c: ANGLE, taille: 46 }) +
    texte(585, 105, 'M', { taille: 44 }) + texte(585, 305, 'O', { taille: 44 }) + doubleV(660, M[1], 260, IMG) + texte(700, 205, 'x', { c: IMG, taille: 52 }) + double(150, 615, 425, gris) + texte(385, 480, 'D', { taille: 46 }) + texte(400, 565, 'δ = b × x ÷ D', { taille: 54 });
})();
f['24-interfrange'] = (() => { const i = interfrange(lam), e = 26000, p = i * e; return texte(400 + p / 2, 70, `i = ${nb((i * 1e3).toFixed(1))} mm`, { c: ANGLE, taille: 54 }) + double(400, 400 + p, 110) + [0, 1].map((k) => pointille(400 + k * p, 110, 400 + k * p, 150)).join('') + bande(30, 155, 740, 170, 400, e, Iint(lam), ROUGE, 1, 2) + [-1, 0, 1].map((k) => texte(400 + k * p, 385, k < 0 ? 'k = −1' : String(k), { taille: 46 })).join('') + texte(400, 520, 'i = λ × D ÷ b', { taille: 70 }); })();
f['25-mesurer-une-longueur-d-onde'] = (() => { const i = 5.3e-3, e = 12500, p = i * e, l = (i * b) / D, x0 = 400 - 5 * p; return bande(30, 70, 740, 150, x0, e, Iint(l), VERT, 1, 2) + [0, 10].map((k) => ligne(x0 + k * p, 222, x0 + k * p, 262, ANGLE, 5)).join('') + double(x0 + 2, x0 + 10 * p - 2, 262) + texte(400, 330, '10 interfranges : 53 mm', { c: ANGLE, taille: 48 }) + texte(400, 435, 'λ = i × b ÷ D', { taille: 58 }) + texte(400, 535, `λ ≈ ${Math.round(l * 1e9)} nm`, { c: '#0f7a37', taille: 60 }); })();
f['26-couleurs-irisees'] = (() => {
  // Film d'indice 1,33 : réfraction calculée, incidence 40°.
  const y1 = 250, y2 = 370, i1 = (40 * Math.PI) / 180, i2 = Math.asin(Math.sin(i1) / 1.33), x = 270, dx = (y2 - y1) * Math.tan(i2), h = 190, t = h * Math.tan(i1);
  return cadre(30, y1, 740, y2 - y1, '#d3ecfb', 'none', 0) + ligne(30, y1, 770, y1, encre, 5) + ligne(30, y2, 770, y2, encre, 5) + rayon(x - t, y1 - h, x, y1, { c: '#d97a00', ep: 8 }) + fleche(x, y1, x + t, y1 - h, '#d97a00', 8) + ligne(x, y1, x + dx, y2, '#d97a00', 6) + ligne(x + dx, y2, x + 2 * dx, y1, '#d97a00', 6, '14 14') + ligne(x + 2 * dx, y1, x + 2 * dx + 0.86 * t, y1 - 0.86 * h, '#d97a00', 8, '16 16') + fleche(x + 2 * dx + 0.86 * t, y1 - 0.86 * h, x + 2 * dx + t, y1 - h, '#d97a00', 8) + texte(610, 325, 'film de savon', { taille: 42 }) + texte(680, 90, 'deux', { taille: 44 }) + texte(680, 140, 'reflets', { taille: 44 }) + texte(400, 500, 'les deux reflets interfèrent', { c: ANGLE, taille: 48 });
})();
ecrire('tle/physique-chimie/diffraction-et-interferences', f);
