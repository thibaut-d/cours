import { attention, convolution, image, mlp } from './calculs';

const encre = '#192c43',
  bleu = '#116779',
  orange = '#a24015',
  violet = '#6342a0';
const clair = '#d1eeed',
  peche = '#ffe4cf',
  lilas = '#ebe5fa';
const suite = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const nombre = (x: number) => (x === -Infinity ? '−∞' : String(+x.toFixed(3)).replace('-', '−'));
export function texte(x: number, y: number, s: string | number, taille = 36, couleur = encre) {
  return `<text x="${x}" y="${y + taille * 0.34}" text-anchor="middle" fill="${couleur}" style="font: bold ${taille}px Arial,sans-serif;letter-spacing:normal;word-spacing:normal">${s}</text>`;
}
export function trait(d: string, couleur = encre, epaisseur = 5, fond = 'none') {
  return `<path d="${d}" stroke="${couleur}" stroke-width="${epaisseur}" fill="${fond}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const fleche = (x: number, y: number, dx: number) => trait(`M${x} ${y}h${dx}m-14 -14l14 14 -14 14`);
export function cadre(x: number, y: number, l: number, h: number, fond: string, bord = 'none', r = 10) {
  return `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" fill="${fond}" stroke="${bord}" stroke-width="5"/>`;
}
function noeud(x: number, y: number, s: string, couleur = bleu) {
  return `<circle cx="${x}" cy="${y}" r="46" fill="${couleur}"/>` + texte(x, y, s, 36, 'white');
}
function matrice(
  x: number,
  y: number,
  pas: number,
  lignes: number,
  colonnes: number,
  contenu: (i: number, j: number) => string,
  fond: (i: number, j: number) => string = () => clair,
) {
  return suite(lignes, (i) =>
    suite(colonnes, (j) => {
      const a = x + j * pas,
        b = y + i * pas;
      return (
        cadre(a + 2, b + 2, pas - 4, pas - 4, fond(i, j)) +
        texte(a + pas / 2, b + pas / 2, contenu(i, j), Math.min(46, pas * 0.52))
      );
    }),
  );
}

export function frontiere(w: number, x: number, y: number) {
  const d = 400 * Math.min(1, 0.5 / w);
  const { score } = mlp(x, y, w);
  return (
    cadre(164, 68, 400, 400, '#edf2f6') +
    suite(9, (i) => trait(`M${204 + i * 40} 68v400 M164 ${108 + i * 40}h400`, '#d7e0e9', 2)) +
    trait('M164 268V68H364Z', orange, 3, peche) +
    (w > 0.5 ? trait(`M${164 + d} 468H564V${68 + d}Z`, orange, 3, peche) : '') +
    trait('M164 68V468H564') +
    texte(128, 70, '1') +
    texte(130, 487, '0') +
    texte(565, 510, '1') +
    texte(92, 268, 'y', 42, bleu) +
    texte(370, 511, 'x', 42, bleu) +
    texte(655, 265, 's > 0', 36, orange) +
    cadre(615, 194, 80, 30, peche, orange) +
    `<circle cx="${164 + 400 * x}" cy="${468 - 400 * y}" r="16" stroke="white" stroke-width="5" fill="${violet}"/>` +
    texte(400, 566, 's = ' + nombre(score), 38, violet)
  );
}

export function fenetre(position: number, gain: number) {
  const { ligne, colonne, noyau, valeur } = convolution(position, gain);
  return (
    texte(211, 74, 'X', 42, bleu) +
    texte(612, 74, 'Y', 42, violet) +
    matrice(
      31,
      130,
      72,
      4,
      5,
      (i, j) => String(image[i]![j]),
      (i, j) => (image[i]![j] ? clair : '#edf2f6'),
    ) +
    cadre(31 + colonne * 72, 130 + ligne * 72, 144, 144, 'none', orange) +
    fleche(406, 274, 45) +
    matrice(
      470,
      166,
      72,
      3,
      4,
      (i, j) => nombre(convolution(i * 4 + j, gain).valeur),
      (i, j) => (i * 4 + j === position ? peche : lilas),
    ) +
    cadre(470 + colonne * 72, 166 + ligne * 72, 72, 72, 'none', orange) +
    texte(
      400,
      485,
      'K = [ [ ' +
        noyau.slice(0, 2).map(nombre).join('   ') +
        ' ], [ ' +
        noyau.slice(2).map(nombre).join('   ') +
        ' ] ]',
      36,
      orange,
    ) +
    texte(400, 552, `Y[${ligne}, ${colonne}] = ${nombre(valeur)}`, 40, violet)
  );
}

export function tete(r: number, q: number, k: number, v: number, masque: boolean) {
  const a = attention(r, q, k, v, masque);
  return (
    ['Q', 'K', 'V'].map((s, i) => texte([108, 308, 470][i]!, 44, s, 40, bleu)).join('') +
    texte(648, 44, 'softmax', 34, orange) +
    [a.Q, a.K]
      .map((m, n) =>
        matrice(
          32 + n * 200,
          93,
          76,
          3,
          2,
          (i, j) => nombre(m[i]![j]!),
          (i) => (n === 0 && i === r ? peche : clair),
        ),
      )
      .join('') +
    cadre(32, 93 + 76 * r, 152, 76, 'none', orange) +
    matrice(
      432,
      93,
      76,
      3,
      1,
      (i) => nombre(a.V[i]!),
      () => lilas,
    ) +
    suite(
      3,
      (i) =>
        cadre(540, 97 + 76 * i, 220, 68, '#f4f0e9') +
        cadre(540, 97 + 76 * i, 220 * a.poids[i]!, 68, peche) +
        texte(650, 131 + i * 76, nombre(a.poids[i]!), 36),
    ) +
    texte(400, 395, 'q' + (r + 1) + ' Kᵀ / √2 → [ ' + a.scores.map(nombre).join('    ') + ' ]', 36, orange) +
    cadre(176, 454, 448, 102, lilas) +
    texte(400, 505, `Z${r + 1} ≈ ${nombre(a.sortie)}`, 48, violet)
  );
}

// Figures fixes complémentaires pour la lecture, les diapositives et l’impression.
export const figures: Record<string, string> = {
  neurone:
    trait('M93 130L252 275 93 420') +
    texte(373, 275, '≠', 60, orange) +
    noeud(93, 130, 'x') +
    noeud(93, 420, 'y') +
    noeud(252, 275, 'Σ', violet) +
    texte(255, 364, '+ b') +
    cadre(456, 150, 240, 240, '#f2f6fa') +
    trait('M456 150V390H696') +
    noeud(456, 150, '1', orange) +
    noeud(696, 390, '1', orange) +
    noeud(456, 390, '0') +
    noeud(696, 150, '0') +
    texte(576, 500, 'XOR', 44),
  relu:
    trait('M90 334H710M400 75V500', '#a2adbd', 4) +
    trait('M110 334H400L649 85', bleu, 9) +
    noeud(214, 334, '0', orange) +
    noeud(586, 148, '0.75', violet) +
    texte(214, 423, '−0.75') +
    texte(586, 396, '0.75') +
    texte(700, 386, 'z') +
    texte(217, 118, 'ReLU(z)', 44, bleu),
  mlp: frontiere(1, 1, 0.25),
  gradient:
    texte(400, 99, 'L = (s − t)² / 2', 48) +
    ['∂L/∂s', 'h₁', '∂L/∂w']
      .map(
        (s, i) =>
          cadre(26 + i * 272, 194, 204, 205, [clair, peche, lilas][i]!) +
          texte(128 + i * 272, 247, s) +
          texte(128 + i * 272, 342, ['0.25', '0.75', '0.1875'][i]!, 43),
      )
      .join('') +
    texte(264, 341, '×', 50) +
    texte(536, 341, '=', 50) +
    texte(400, 514, 'w   1  →  0.98125', 47, violet),
  noyau:
    matrice(65, 118, 132, 2, 2, (_, j) => String(j)) +
    texte(398, 251, '⊙', 60) +
    matrice(
      470,
      118,
      132,
      2,
      2,
      (_, j) => (j ? '1' : '−1'),
      () => peche,
    ) +
    texte(400, 477, '0 + 1 + 0 + 1 = 2', 52, violet),
  cnn: fenetre(1, 1),
  champ:
    matrice(
      32,
      167,
      90,
      3,
      3,
      () => '',
      () => clair,
    ) +
    suite(4, (i) =>
      cadre(32 + (i % 2) * 90, 167 + Math.floor(i / 2) * 90, 180, 180, 'none', [bleu, orange, violet, encre][i]!),
    ) +
    fleche(324, 297, 58) +
    matrice(
      409,
      209,
      88,
      2,
      2,
      () => '',
      (i, j) => [clair, peche, lilas, '#cfdae9'][2 * i + j]!,
    ) +
    fleche(608, 297, 49) +
    cadre(684, 257, 80, 80, violet) +
    texte(164, 95, '3 × 3') +
    texte(497, 143, '2 × 2') +
    texte(724, 190, '1'),
  equivariance:
    suite(
      2,
      (i) =>
        matrice(
          62,
          117 + 230 * i,
          109,
          1,
          4,
          (_, j) => (j === i + 1 ? '2' : '0'),
          (_, j) => (j === i + 1 ? peche : clair),
        ) +
        fleche(523, 170 + 230 * i, 76) +
        cadre(625, 117 + 230 * i, 109, 109, lilas) +
        texte(680, 170 + 230 * i, '2', 48),
    ) +
    texte(677, 62, 'max') +
    fleche(220, 286, 109),
  projections:
    texte(167, 89, 'X = Q = K', 44, bleu) +
    matrice(52, 139, 112, 3, 2, (i, j) => String(+(i === j))) +
    texte(333, 300, '×', 52) +
    matrice(
      386,
      189,
      106,
      2,
      1,
      (i) => (i ? '8' : '2'),
      () => peche,
    ) +
    fleche(517, 299, 65) +
    texte(685, 89, 'V', 44, violet) +
    matrice(
      629,
      139,
      112,
      3,
      1,
      (i) => String([2, 8, 0][i]),
      () => lilas,
    ),
  transformer: tete(0, 1, 1, 0, false),
  bloc:
    texte(100, 109, 'X') +
    matrice(29, 176, 68, 3, 2, () => '') +
    fleche(173, 278, 50) +
    texte(316, 108, '2 heads', 34) +
    matrice(
      244,
      176,
      68,
      3,
      2,
      () => '',
      (_, j) => (j ? peche : lilas),
    ) +
    fleche(393, 278, 73) +
    texte(431, 220, 'W') +
    trait('M95 401V455H523V320') +
    noeud(523, 278, '+', violet) +
    fleche(575, 278, 47) +
    cadre(634, 171, 140, 214, clair) +
    texte(704, 276, 'LN') +
    texte(397, 530, 'U = LN(X + MHA)     →     LN(U + MLP(U))', 35),
  masque: matrice(
    160,
    60,
    158,
    3,
    3,
    (i, j) => (j > i ? '−∞' : '✓'),
    (i, j) => (j > i ? peche : clair),
  ),
};
