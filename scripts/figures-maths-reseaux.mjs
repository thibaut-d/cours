// node scripts/figures-maths-reseaux.mjs
// Même convention que dans la leçon : une observation par ligne.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { figuresDetails } from './figures-maths-details.mjs';
import {
  X,
  cretes,
  cibles,
  depart,
  predire,
  evaluer,
  retropropager,
  ajuster,
  sigmoide,
  seuil,
  transposee,
} from './calculs-maths-reseaux.mjs';

const dossier = 'contenu/superieur/data-sciences/maths-ia-reseaux-neurones';
const encre = '#142d47',
  bleu = '#1952ad',
  vert = '#006b61',
  roux = '#ad3a14';
const ciel = '#e4efff',
  menthe = '#d7f6ec',
  peche = '#ffe8d9',
  gris = '#536780';
const figures = {};
const ligne = (x, y, u, v, couleur = gris, ep = 6, tirets = '') =>
  `<path d="M${x} ${y} L${u} ${v}" stroke="${couleur}" stroke-width="${ep}" stroke-dasharray="${tirets}"/>`;
const cadre = (x, y, l, h, c, r = 18) =>
  `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${c}"/>`;
const texte = (x, y, t, taille = 49, c = encre) =>
  `<text x="${x}" y="${y + taille * 0.34}" font-size="${taille}" fill="${c}">${String(t).replace(/_(.)/gu, '<tspan dy="12" font-size="75%">$1</tspan>')}</text>`;
const point = (x, y, c = roux, r = 14) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="4"/>`;
function fleche(x, y, u, v, c = vert) {
  const angle = Math.atan2(v - y, u - x);
  return (
    ligne(x, y, u - 15 * Math.cos(angle), v - 15 * Math.sin(angle), c, 8) +
    `<path transform="translate(${u} ${v}) rotate(${(angle * 180) / Math.PI})" d="M0 0 L-29 -17 V17 Z" fill="${c}"/>`
  );
}
const cartouche = (x, y, l, t, c = vert, fond = menthe, taille = 48) =>
  cadre(x - l / 2, y - 46, l, 92, fond, 24) + texte(x, y, t, taille, c);

// Les crochets indiquent la forme, le surlignage indique les termes du calcul.
function mat(x, y, nom, a, pas = 102, haut = 94, taille = 49, marque = () => '', couleur = bleu) {
  const l = a[0].length * pas,
    h = a.length * haut;
  const g = x - l / 2,
    d = x + l / 2,
    t = y - h / 2,
    b = y + h / 2;
  let s = texte(x, t - 51, nom, 47, couleur);
  a.forEach((rang, i) =>
    rang.forEach((n, j) => {
      const fond = marque(i, j);
      if (fond) s += cadre(g + j * pas + 3, t + i * haut + 3, pas - 6, haut - 6, fond);
      s += texte(g + (j + 0.5) * pas, t + (i + 0.5) * haut, String(n).replace('-', '−'), taille);
    }),
  );
  return (
    s +
    `<path d="M${g + 15} ${t}H${g - 4}V${b}H${g + 15} M${d - 15} ${t}H${d + 4}V${b}H${d - 15}" stroke="${couleur}" stroke-width="6" fill="none"/>`
  );
}
const { W } = depart;
const { Z, H, p } = predire(depart);
const A = (i) => (i === 0 ? ciel : peche);
const colonne = (_, j) => A(j);
const vecteur = (a, b) => [[a], [b]];
const bas = (nom, m, pas = 124, marque = () => menthe) =>
  fleche(400, 271, 400, 309) + mat(400, 481, nom, m, pas, 86, 46, marque, vert);
const produit = texte(400, 176, '×', 60);

// Une prédiction n'utilise que les capteurs. La cible intervient au calcul de la perte.
{
  const noeud = (x, y, nom, couleur, fond) =>
    `<circle cx="${x}" cy="${y}" r="55" fill="${fond}" stroke="${couleur}" stroke-width="5"/>` +
    texte(x, y, nom, 51, couleur);
  const niveaux = [155, 349];
  figures['00-reseau'] =
    texte(117, 50, 'inputs', 44, bleu) +
    texte(393, 50, 'hidden', 44) +
    texte(665, 50, 'output', 44, vert) +
    niveaux
      .map(
        (y, i) =>
          noeud(117, y, 'x_' + (i + 1), bleu, ciel) +
          noeud(393, y, 'h_' + (i + 1), encre, '#eff3f8') +
          fleche(184, y, 326, y, bleu) +
          fleche(172, y + (i ? -36 : 36), 338, niveaux[1 - i] + (i ? 36 : -36), bleu) +
          fleche(456, y + (i ? -22 : 22), 600, 252 + (i ? 22 : -22)),
      )
      .join('') +
    noeud(665, 252, 'p', vert, menthe) +
    fleche(665, 320, 665, 451) +
    ligne(35, 430, 565, 430, gris, 3, '12 12') +
    texte(117, 515, 'target', 44, roux) +
    noeud(286, 515, 'y', roux, peche) +
    fleche(353, 515, 544, 515, roux) +
    cartouche(665, 515, 206, 'loss', roux, peche);
}

figures['01-entrees'] =
  cadre(28, 173, 744, 158, ciel) +
  cadre(28, 360, 744, 158, peche) +
  texte(100, 253, 'A', 65, bleu) +
  texte(100, 441, 'B', 65, roux) +
  mat(344, 347, '', X, 152, 188, 74) +
  texte(344, 40, 'X', 49, bleu) +
  texte(268, 111, 'x₁', 46, bleu) +
  texte(420, 111, 'x₂', 46, bleu) +
  mat(655, 347, 'y', vecteur(...cibles), 124, 188, 74, undefined, vert);

figures['02-neurone'] =
  texte(120, 47, 'x', 49, bleu) +
  texte(380, 47, 'w', 49, roux) +
  cartouche(120, 145, 143, '2', bleu, ciel) +
  texte(250, 145, '×') +
  cartouche(380, 145, 147, '1', roux, peche) +
  fleche(483, 145, 587, 145) +
  cartouche(680, 145, 150, '2') +
  cartouche(120, 292, 143, '1', bleu, ciel) +
  texte(250, 292, '×') +
  cartouche(380, 292, 147, '−1', roux, peche) +
  fleche(483, 292, 587, 292) +
  cartouche(680, 292, 150, '−1') +
  texte(680, 218, '+') +
  ligne(571, 374, 770, 374, encre) +
  texte(320, 477, '2 + (−1) + 0 =', 64) +
  texte(455, 557, 'b = 0', 40, gris) +
  cartouche(680, 477, 155, '1', vert, menthe, 63);

figures['03-couche'] =
  mat(146, 178, 'X', X, 89, 80, 46, (i) => (i === 0 ? ciel : '')) +
  texte(282, 178, '×') +
  mat(416, 178, 'W', W, 89, 80, 46, (_, j) => (j === 0 ? peche : '')) +
  texte(551, 178, '+') +
  mat(
    677,
    178,
    '𝟙b',
    [
      [0, 0],
      [0, 0],
    ],
    77,
    80,
    46,
    undefined,
    gris,
  ) +
  bas('Z', Z, 113, (i, j) => (i + j === 0 ? menthe : ''));

function courbe(f, x, y, de, a, c, ep = 10, tirets = '') {
  const pts = Array.from({ length: 301 }, (_, i) => {
    const t = de + ((a - de) * i) / 300;
    return x(t) + ',' + y(f(t));
  });
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-dasharray="${tirets}"/>`;
}
{
  const x = (t) => 247 + 88 * t,
    y = (t) => 393 - 131 * t;
  figures['04-relu'] =
    fleche(26, y(0), 482, y(0), gris) +
    fleche(x(0), 480, x(0), 40, gris) +
    texte(125, 62, 'ReLU(z)', 43) +
    texte(482, 346, 'z', 44) +
    [1, 2].map((t) => ligne(x(0), y(t), x(t), y(t), gris, 3, '9 7') + texte(x(0) - 38, y(t), t, 39)).join('') +
    courbe((t) => Math.max(0, t), x, y, -2.38, 2.38, bleu) +
    [-2, -1, 1, 2]
      .map(
        (t) =>
          ligne(x(t), y(0), x(t), y(t > 0 ? t : 0), gris, 4, '10 8') +
          point(x(t), y(Math.max(t, 0)), t > 0 ? vert : roux, 16) +
          texte(x(t), 447, String(t).replace('-', '−'), 41),
      )
      .join('') +
    texte(207, 345, 0, 39) +
    mat(640, 300, 'H', H, 104, 121, 55, (i, j) => (i === j ? menthe : peche), vert);
}
figures['05-sortie'] =
  mat(196, 176, 'H', H, 110, 83, 48, A) +
  produit +
  mat(584, 176, 'v', vecteur(...depart.v), 110, 83, 48) +
  mat(127, 462, 'Hv', vecteur(2, 2), 105, 86, 49, A) +
  texte(260, 462, '+') +
  mat(395, 462, 'c𝟙', vecteur(-2, -2), 119, 86, 49, undefined, gris) +
  texte(525, 462, '=') +
  mat(660, 462, 's', vecteur(0, 0), 112, 86, 52, () => menthe, vert);

{
  const x = (s) => 408 + 57 * s,
    y = (p) => 470 - 365 * p;
  figures['06-sigmoide'] =
    fleche(99, y(0), 766, y(0), gris) +
    fleche(99, y(0), 99, 24, gris) +
    [0, 0.5, 1]
      .map(
        (v) =>
          texte(46, y(v), v, 41, v === 0.5 ? roux : encre) +
          (v ? ligne(99, y(v), x(5), y(v), gris, 4, '10 10') : ''),
      )
      .join('') +
    ligne(x(0), y(0), x(0), y(0.5), gris, 4, '10 10') +
    courbe(sigmoide, x, y, -5, 5, bleu, 9) +
    point(x(0), y(0.5), roux, 17) +
    texte(232, 44, 'p = σ(s)', 44) +
    [-5, 0, 5]
      .map((s) => ligne(x(s), 470, x(s), 484, gris, 4) + texte(x(s), 522, String(s).replace('-', '−'), 43))
      .join('') +
    texte(759, 522, 's', 42);
}
{
  const x = (p) => 100 + 600 * p,
    y = (l) => 490 - 153 * l;
  figures['07-perte'] =
    fleche(86, 490, 761, 490, gris) +
    fleche(100, 496, 100, 30, gris) +
    [1, 2].map((l) => texte(54, y(l), l, 41) + ligne(92, y(l), 700, y(l), '#adb9c6', 3, '8 8')).join('') +
    ligne(400, 490, 400, y(Math.LN2), gris, 4, '8 8') +
    courbe((p) => -Math.log(p), x, y, 0.06, 1, bleu, 11) +
    courbe((p) => -Math.log1p(-p), x, y, 0, 0.94, roux, 11, '21 10') +
    texte(247, 102, 'y = 1', 47, bleu) +
    texte(548, 102, 'y = 0', 47, roux) +
    point(400, y(Math.LN2), vert, 18) +
    texte(400, 278, '≈ 0.693', 44, vert) +
    texte(54, 58, 'ℓ') +
    texte(100, 545, '0', 42) +
    texte(400, 545, '0.5', 42) +
    texte(700, 545, '1', 42) +
    texte(752, 541, 'p', 42);
}
figures['08-moyenne'] =
  texte(195, 68, 'A', 51, bleu) +
  texte(605, 68, 'B', 51, roux) +
  cartouche(195, 166, 273, '0.693', bleu, ciel, 56) +
  texte(400, 166, '+', 60) +
  cartouche(605, 166, 273, '0.693', roux, peche, 56) +
  fleche(195, 231, 275, 302) +
  fleche(605, 231, 525, 302) +
  texte(400, 341, '≈ 1.386', 55) +
  fleche(400, 387, 400, 455) +
  texte(483, 418, '÷ 2', 46) +
  cartouche(400, 517, 414, 'L ≈ 0.693', vert, menthe, 57);
figures['09-chaine'] =
  ['s_A', 'p_A', 'ℓ_A', 'L']
    .map((t, i) => {
      const x = 97 + 202 * i;
      return (
        cartouche(x, 123, 128, t, bleu, ciel, 62) +
        (i === 3
          ? ''
          : fleche(x + 73, 123, x + 129, 123, bleu) +
            fleche(x + 200, 306, x + 2, 306, roux) +
            texte(x + 101, 246, ['× 0.25', '× (−2)', '× 0.5'][i], 43, roux))
      );
    })
    .join('') +
  fleche(703, 185, 703, 268, roux) +
  texte(716, 306, '1', 46, roux) +
  fleche(97, 309, 97, 420, roux) +
  cartouche(
    394,
    491,
    695,
    '∂L/∂s<tspan dy="12" font-size="75%">A</tspan><tspan dy="-12"> = −0.25</tspan>',
    roux,
    peche,
    59,
  );

const { Gs: derivees, GH, GZ, masque, gradient } = retropropager(depart);
const Gs = vecteur(...derivees);
figures['10-ecart'] =
  mat(200, 179, 'p', vecteur(...p), 149, 86, 48, A) +
  texte(400, 179, '−', 69) +
  mat(600, 179, 'y', vecteur(...cibles), 149, 86, 48, A) +
  mat(174, 464, 'p − y', vecteur(-0.5, 0.5), 175, 90, 51, A) +
  texte(396, 414, '÷ 2', 53) +
  fleche(303, 489, 488, 489) +
  mat(626, 464, 'G_s', Gs, 183, 90, 48, A, vert);

figures['11-sortie-gradient'] =
  mat(198, 180, 'Hᵀ', transposee(H), 109, 88, 48, (_, j) => A(j)) +
  produit +
  mat(597, 180, 'G_s', Gs, 175, 88, 46, A) +
  fleche(397, 239, 231, 313) +
  fleche(597, 282, 597, 353) +
  mat(198, 481, 'G_v', vecteur(...gradient.v), 176, 84, 47, () => menthe, vert) +
  texte(590, 413, '−0.25 + 0.25', 43) +
  cartouche(590, 507, 295, 'G<tspan dy="12" font-size="75%">c</tspan><tspan dy="-12"> = 0</tspan>');

figures['12-retour'] =
  mat(188, 178, 'G_s', Gs, 188, 85, 49, A) +
  produit +
  mat(595, 178, 'vᵀ', [[2, 1]], 111, 95, 51) +
  bas('G_H', GH, 184, A);
figures['13-masque'] =
  mat(212, 177, 'G_H', GH, 160, 87, 44, (i, j) => (i === j ? menthe : peche)) +
  texte(438, 176, '⊙', 59) +
  mat(610, 177, 'Z > 0', masque, 100, 87, 47, (i, j) => (i === j ? menthe : peche)) +
  bas('G_Z', GZ, 171, (i, j) => (i === j ? menthe : peche));
figures['14-poids'] =
  mat(178, 177, 'Xᵀ', transposee(X), 105, 89, 51, (i) => (i === 1 ? ciel : '')) +
  texte(354, 177, '×', 55) +
  mat(578, 177, 'G_Z', GZ, 161, 89, 47, (_, j) => (j === 0 ? peche : '')) +
  bas('G_W', gradient.W, 163, (i, j) => (i === 1 && j === 0 ? menthe : ''));
figures['15-biais'] =
  mat(400, 194, 'G_Z', GZ, 246, 101, 57, colonne) +
  [277, 523].map((x) => texte(x, 337, '+', 48, vert) + fleche(x, 374, x, 437)).join('') +
  mat(400, 511, '', [gradient.b], 246, 103, 55, colonne, vert) +
  texte(80, 511, 'G_b', 53, vert);

{
  const x = (w) => 450 + 13400 * (w - 1),
    y = (l) => 289 - 10000 * (l - Math.LN2);
  const perte = (w) => (Math.log1p(Math.exp(-4 * (w - 1))) + Math.LN2) / 2;
  const pente = (perte(1.01) - perte(0.99)) / 0.02;
  figures['16-controle'] =
    fleche(180, 501, 756, 501, gris) +
    fleche(182, 505, 182, 32, gris) +
    courbe(perte, x, y, 0.98, 1.02, bleu, 9) +
    courbe((w) => perte(0.99) + pente * (w - 0.99), x, y, 0.984, 1.016, roux, 6, '12 10') +
    [0.99, 1.01]
      .map(
        (w) =>
          ligne(x(w), 501, x(w), y(perte(w)), gris, 4, '10 9') +
          ligne(182, y(perte(w)), x(w), y(perte(w)), gris, 4, '10 9') +
          point(x(w), y(perte(w)), roux, 16) +
          texte(x(w), 552, w, 40) +
          texte(93, y(perte(w)), perte(w).toFixed(5), 37),
      )
      .join('') +
    texte(125, 52, 'L', 48) +
    texte(x(1), 552, '1', 40) +
    ligne(x(1), 501, x(1), y(Math.LN2), gris, 3, '8 8') +
    texte(677, 307, 'w = W₁₁', 39) +
    cartouche(551, 102, 390, 'ΔL / Δw ≈ −1', roux, peche, 47);
}
figures['17-descente'] = [0, 1]
  .map((i) => {
    const y = 188 + 260 * i;
    return (
      texte(101, y - 101, i ? 'v₂' : 'W₁₁', 52, bleu) +
      cartouche(101, y, 134, '1', bleu, ciel, 65) +
      texte(402, y - 67, i ? '−0.2 × 0.5' : '−0.2 × (−1)', 51) +
      fleche(205, y, 579, y) +
      cartouche(680, y, 167, i ? '0.9' : '1.2', vert, menthe, 59)
    );
  })
  .join('');
// Refaire la propagation avec les mêmes mesures après le pas d'apprentissage.
{
  const apres = ajuster(depart, 0.2);
  const { W: poids, b: biais, v: sortie } = apres;
  const { Z: scores, H: activations, p: probas, L: perte } = evaluer(apres);
  const valeurs = (m) => m.map((rang) => rang.map((n) => Number(n.toFixed(2))));

  figures['17-recalcul'] =
    mat(137, 183, 'W′', poids, 104, 85, 41) +
    mat(402, 183, 'b′', [biais], 121, 85, 39) +
    mat(609, 183, 'v′', vecteur(...sortie), 102, 85, 40) +
    texte(739, 47, 'c′', 47, bleu) +
    texte(739, 183, String(apres.c).replace('-', '−'), 42) +
    ligne(35, 298, 765, 298, gris, 3, '12 12') +
    mat(167, 468, 'Z′', valeurs(scores), 134, 89, 42, (i, j) => (i === j ? menthe : peche)) +
    texte(400, 413, 'ReLU', 39) +
    fleche(338, 483, 464, 483) +
    mat(633, 468, 'H′', valeurs(activations), 134, 89, 42, (i, j) => (i === j ? menthe : peche), vert);

  // Le seuil d'inspection ne s'applique qu'aux probabilités, jamais à la perte.
  const position = (p) => 265 + 490 * p;
  figures['18-bilan'] =
    cadre(45, 37, 51, 42, '#c8dfff', 8) +
    texte(191, 57, 'before', 42, bleu) +
    cadre(300, 37, 51, 42, vert, 8) +
    texte(433, 57, 'after', 42, vert) +
    [probas[0], probas[1], perte]
      .map((valeur, i) => {
        const y = [174, 326, 508][i];
        return (
          texte(62, y, ['p_A', 'p_B', 'L'][i], 49) +
          [i === 2 ? Math.LN2 : 0.5, valeur]
            .map((p, j) => {
              const h = y - 57 + 62 * j;
              return (
                (i < 2 ? cadre(265, h, 490, 53, '#edf0f5', 7) : '') +
                cadre(265, h, position(p) - 265, 53, j ? vert : '#c8dfff', 7) +
                texte(175, h + 25, Number(p.toFixed(3)), 41, j ? vert : bleu)
              );
            })
            .join('')
        );
      })
      .join('') +
    texte(position(seuil), 56, '0.6', 42, roux) +
    texte(position(0), 104, '0', 34) +
    texte(position(1), 104, '1', 34) +
    ligne(position(seuil), 94, position(seuil), 405, 'white', 12) +
    ligne(position(seuil), 94, position(seuil), 405, roux, 7, '16 11') +
    ligne(35, 421, 765, 421, gris, 3);
}

// La photo du premier approfondissement est livrée séparément.
Object.assign(
  figures,
  figuresDetails({
    encre,
    bleu,
    vert,
    roux,
    ciel,
    menthe,
    peche,
    gris,
    ligne,
    cadre,
    texte,
    point,
    fleche,
    cartouche,
    mat,
    courbe,
    X,
    W,
    Z,
  }),
);

// Même fenêtre de 40 ms et mêmes graduations pour les deux capteurs du moteur A.
// Les crêtes simulées se lisent sur la vitesse verticale, positive vers le haut.
{
  const photo = await readFile(`${dossier}/detail-01.webp`, 'base64');
  const periode = 40;
  const [gauche, droite] = cretes[0];
  const vitesse = (crete, t) => crete * Math.sin((2 * Math.PI * t) / periode);
  const graphe = (origine, crete, couleur) => {
    const x = (t) => origine + 62 + 7.5 * t;
    const y = (v) => 169 - 26 * v;
    const grille = '#c9d5e0';
    const vitesses = [-4, -2, 0, 2, 4];
    const temps = [0, 10, 20, 30, periode];
    return (
      texte(origine + 128, 24, 'v (mm/s)', 36) +
      vitesses
        .map(
          (v) =>
            ligne(x(0), y(v), x(periode), y(v), v ? grille : gris, v ? 2 : 4) +
            texte(origine + 26, y(v), String(v).replace('-', '−'), 32),
        )
        .join('') +
      temps
        .map((t) => ligne(x(t), y(4), x(t), y(-4) + 6, t ? grille : gris, t ? 2 : 4) + texte(x(t), 301, t, 32))
        .join('') +
      texte(x(20), 339, 't (ms)', 34) +
      ligne(x(0), y(crete), x(10), y(crete), couleur, 4, '8 6') +
      ligne(x(0), y(-crete), x(30), y(-crete), couleur, 4, '8 6') +
      courbe((t) => vitesse(crete, t), x, y, 0, periode, couleur, 8) +
      point(x(10), y(crete), couleur, 11) +
      point(x(30), y(-crete), couleur, 11)
    );
  };
  const lecture = (x, crete, couleur, fond, capteur) =>
    ligne(x, 431, capteur, 431, couleur, 5) +
    point(capteur, 431, couleur, 9) +
    cadre(x - 106, 375, 212, 112, fond, 18) +
    texte(x, 405, 'max |v|', 35, couleur) +
    texte(x, 456, crete + ' mm/s', 44, couleur);
  figures['moteur-a'] =
    graphe(0, gauche, bleu) +
    graphe(400, droite, vert) +
    ligne(400, 12, 400, 326, '#c9d5e0', 3) +
    `<image href="data:image/webp;base64,${photo}" x="248" y="372" width="304" height="228"/>` +
    lecture(116, gauche, bleu, ciel, 309) +
    lecture(684, droite, vert, menthe, 477);
}

const navigateur = await chromium.launch();
try {
  const page = await navigateur.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 });
  for (const [nom, dessin] of Object.entries(figures)) {
    if (process.argv.includes('--moteur') && nom !== 'moteur-a') continue;
    await page.setContent(`<body style="margin:0"><svg width="800" height="600" font-family="Arial, sans-serif"
      text-anchor="middle" font-weight="bold" xmlns="http://www.w3.org/2000/svg">${dessin}</svg></body>`);
    await sharp(await page.screenshot())
      .webp({ quality: 93 })
      .toFile(`${dossier}/${nom}.webp`);
  }
} finally {
  await navigateur.close();
}
