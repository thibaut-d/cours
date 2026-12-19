// Dessins des approfondissements, produits par scripts/figures-maths-reseaux.mjs.
// Même repère 800 × 600 et mêmes primitives que pour la carte qui précède.
export function figuresDetails({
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
}) {
  const details = {};
  const couleur = [bleu, roux];
  const fond = [ciel, peche];
  const noms = ['A', 'B'];
  const paire = (dessin) => noms.map((nom, i) => dessin(nom, i, couleur[i], fond[i])).join('');
  const points = (valeurs, dessin) => valeurs.map(dessin).join('');
  const axe = (valeurs, x, y) =>
    ligne(x(valeurs[0]), y, x(valeurs.at(-1)), y, gris, 4) +
    points(
      valeurs,
      (t) => ligne(x(t), y - 13, x(t), y + 13, gris, 4) + texte(x(t), y + 48, String(t).replace('-', '−'), 40),
    );
  const seuil = (x, haut, bas) => ligne(x, haut, x, bas, 'white', 12) + ligne(x, haut, x, bas, roux, 7, '15 10');
  const moteur = (x, y, i) => cartouche(x, y, 82, noms[i], couleur[i], fond[i], 47);
  const decimales = (n) => Number(n.toFixed(3));

  // Mesures brutes et entrée normalisée. Les deux colonnes conservent leur ordre.
  details['detail-02'] =
    texte(209, 51, 'mm/s', 46) +
    texte(148, 123, '1', 43) +
    texte(312, 123, '2', 43) +
    paire((nom, i, c, f) => {
      const y = 245 + i * 209;
      return (
        cadre(8, y - 85, 363, 174, f, 24) +
        texte(42, y, nom, 43, c) +
        points(X[i], (n, j) => {
          const x = 80 + 149 * j;
          return (
            cadre(x, y - 27, 84, 54, 'white', 7) +
            (n === 0 ? '' : cadre(x, y - 27, 42 * n, 54, c, 7)) +
            texte(x + 111, y, 2 * n, 43, c)
          );
        })
      );
    }) +
    texte(467, 295, '÷ 2 mm/s', 36, vert) +
    fleche(393, 350, 542, 350) +
    mat(670, 350, 'X', X, 98, 210, 61, (i) => fond[i]);

  // Cumuler les deux produits sur une droite graduée commune.
  {
    const x = (t) => 434 + 133 * t;
    details['detail-03'] =
      axe([-2, -1, 0, 1, 2], x, 284) +
      texte(764, 284, 'z', 44) +
      ligne(x(0), 45, x(0), 267, gris, 3, '10 8') +
      ligne(x(0), 359, x(0), 550, gris, 3, '10 8') +
      moteur(64, 160, 0) +
      moteur(64, 454, 1) +
      fleche(x(0), 100, x(2), 100, bleu) +
      point(x(0), 100, bleu) +
      texte(x(1), 49, '+2', 45, bleu) +
      ligne(x(2), 100, x(2), 222, bleu, 5) +
      fleche(x(2), 222, x(1), 222, roux) +
      texte(x(1.5), 166, '−1', 45, roux) +
      ligne(x(1), 222, x(1), 266, vert, 4, '8 5') +
      point(x(1), 222, vert, 16) +
      point(x(0), 403, bleu, 16) +
      texte(x(0) + 65, 403, '+0', 43, bleu) +
      ligne(x(0), 418, x(0), 505, bleu, 5) +
      fleche(x(0), 505, x(-2), 505, roux) +
      texte(x(-1), 454, '−2', 45, roux) +
      ligne(x(-2), 353, x(-2), 505, vert, 4, '8 5') +
      point(x(-2), 505, vert, 16);
  }
  {
    const grille = (x, nom, m) =>
      mat(x, 289, nom, m, 79, 94, 41, (i) => (i === 2 ? menthe : m.length === 2 ? peche : ciel)) +
      (m.length === 3
        ? points(['A', 'B', 'C'], (lettre, i) => texte(x - 111, 195 + i * 94, lettre, 36, i === 2 ? vert : encre))
        : '') +
      texte(x, 516, m.length + ' × 2', 42);
    details['detail-04'] =
      grille(147, 'X', [...X, [3, 1]]) +
      texte(266, 289, '×', 43) +
      grille(384, 'W', W) +
      texte(519, 289, '=', 45) +
      grille(688, 'Z', [...Z, [2, -2]]) +
      texte(390, 565, 'b = (0, 0)', 36, gris);
  }
  details['detail-05'] = points(
    [
      [1, 0],
      [0, 2],
      [0, 0],
    ],
    (v, i) => {
      const x = 150 + i * 250;
      return (
        texte(x, 65, ['A', 'B', 'x₁ = x₂'][i], 48) +
        ligne(x - 98, 455, x + 98, 455, gris, 4) +
        points(v, (n, j) => {
          const u = x + (j - 0.5) * 95;
          return (
            (n ? cadre(u - 35, 455 - n * 135, 70, n * 135, couleur[j], 9) : point(u, 455, couleur[j], 14)) +
            texte(u, 410 - n * 135, n, 46, couleur[j]) +
            texte(u, 520, ['h₁', 'h₂'][j], 46, couleur[j])
          );
        })
      );
    },
  );
  details['detail-06'] =
    cartouche(226, 90, 241, 'c = −2', bleu, ciel) +
    fleche(367, 90, 500, 90) +
    cartouche(639, 90, 228, 'c = −1') +
    paire((_, i) => {
      const y = 233 + 146 * i;
      return moteur(75, y, i) + fleche(226, y, 639, y) + point(226, y, bleu, 17) + point(639, y, vert, 17);
    }) +
    points([226, 639], (x) => ligne(x, 249, x, 358, gris, 4, '8 8') + ligne(x, 397, x, 478, gris, 4, '8 8')) +
    axe([0, 1], (t) => 226 + t * 413, 483) +
    texte(744, 483, 's', 49);

  // Comparer des probabilités, puis des pertes.
  {
    const x = (p) => 209 + 530 * p;
    details['detail-07'] =
      texte(x(0.6), 52, '60%', 43, roux) +
      points([-2, 0, 2], (s, i) => {
        const y = 155 + 157 * i;
        const p = 1 / (1 + Math.exp(-s));
        return (
          texte(105, y, 's = ' + String(s).replace('-', '−'), 43) +
          cadre(209, y - 40, 530, 80, '#ebeff6', 12) +
          cadre(209, y - 40, 530 * p, 80, p < 0.6 ? bleu : vert, 12) +
          texte(p < 0.2 ? x(p) + 76 : x(p) - 76, y, Math.round(p * 100) + '%', 45, p < 0.2 ? bleu : 'white')
        );
      }) +
      seuil(x(0.6), 90, 543);
  }
  details['detail-08'] =
    texte(400, 55, 'p = 0.9', 52) +
    paire((_, i, c) => {
      const y = 160 + 249 * i,
        bon = i === 0 ? 0.9 : 0.1;
      return (
        moteur(66, y, i) +
        cadre(138, y - 46, 540, 92, ciel, 10) +
        cadre(678, y - 46, 60, 92, peche, 6) +
        `<rect x="${i === 0 ? 138 : 678}" y="${y - 46}" width="${600 * bon}" height="92" fill="none" stroke="${c}" stroke-width="8" rx="8"/>` +
        texte(408, y, '0.9', 49, bleu) +
        texte(708, y + 95, '0.1', 39, roux) +
        ligne(708, y + 50, 708, y + 70, roux, 4) +
        texte(378, y + 107, 'ℓ ≈ ' + decimales(-Math.log(bon)), 49, c)
      );
    });
  {
    const pertes = [-Math.log(0.8), -Math.log(0.4)];
    details['detail-09'] =
      cadre(161, 28, 44, 44, bleu, 8) +
      texte(307, 52, 'before', 44, bleu) +
      cadre(481, 28, 44, 44, vert, 8) +
      texte(608, 52, 'trial', 44, vert) +
      points([...pertes, (pertes[0] + pertes[1]) / 2], (n, i) => {
        const y = 173 + 155 * i;
        return (
          texte(71, y, ['A', 'B', 'L'][i], 49) +
          points([Math.LN2, n], (val, j) => {
            const h = y - 56 + 62 * j,
              c = j ? vert : bleu;
            return texte(196, h + 25, decimales(val).toFixed(3), 41, c) + cadre(286, h, 510 * val, 52, c, 7);
          })
        );
      });
  }

  // Remonter la perte : faire varier une seule grandeur à chaque essai.
  details['detail-10'] =
    texte(400, 82, 'Δs<tspan dy="12" font-size="75%">A</tspan><tspan dy="-12"> = +0.01</tspan>', 52, bleu) +
    texte(50, 201, 's_A', 46) +
    cartouche(228, 201, 240, '0', bleu, ciel) +
    fleche(365, 201, 485, 201, bleu) +
    cartouche(632, 201, 245, '0.01', bleu, ciel) +
    ligne(38, 300, 762, 300, gris, 3, '12 10') +
    texte(400, 380, 'ΔL ≈ −0.0025', 51, vert) +
    texte(50, 495, 'L', 49) +
    cartouche(228, 495, 240, '0.69065', vert, menthe, 46) +
    fleche(485, 495, 365, 495, vert) +
    cartouche(632, 495, 245, '0.69315', vert, menthe, 46);
  details['detail-11'] = paire((_, i, c) => {
    const y = 188 + 276 * i;
    const x = (t) => 166 + t * 534;
    return (
      moteur(64, y - 26, i) +
      axe([0, 0.5, 1], x, y) +
      texte(760, y, 'p', 41) +
      fleche(x(0.5), y - 58, x(1 - i), y - 58, c) +
      point(x(0.5), y - 58, c) +
      texte(x(1 - i), y - 132, 'y = ' + (1 - i), 42, c) +
      texte(
        i ? 594 : 206,
        y - 118,
        '∂L/∂s<tspan dy="10" font-size="75%">' +
          noms[i] +
          '</tspan><tspan dy="-10"> = ' +
          (i ? '+0.25' : '−0.25') +
          '</tspan>',
        38,
        c,
      ) +
      ligne(x(1 - i), y - 50, x(1 - i), y - 19, c, 4)
    );
  });
  const branches = (titre, terme, effet) =>
    cartouche(400, 80, 540, titre, vert, menthe, 49) +
    paire((_, i, c, f) => {
      const x = 207 + i * 386;
      return (
        fleche(400 + (i - 0.5) * 140, 142, x, 215, c) +
        texte(x, 259, noms[i], 46, c) +
        cartouche(x, 350, 337, terme[i], c, f, 38) +
        fleche(x, 404, x, 464, c) +
        texte(x, 520, effet[i], 47, c)
      );
    });
  details['detail-12'] = branches('v₂ = 1 → 1.1', ['h₂ = 0', 'h₂ = 2'], ['Δs = 0', 'Δs = +0.2']);
  details['detail-13'] =
    texte(400, 64, 'A', 51, bleu) +
    paire((_, i, c, f) => {
      const y = 223 + 218 * i;
      return (
        cartouche(181, y, 305, ['Δh₁ = +0.1', 'Δh₂ = +0.1'][i], c, f, 45) +
        texte(407, y - 56, i ? '× 1' : '× 2', 45, c) +
        fleche(353, y + 17, 462, y + 17, c) +
        cartouche(635, y, 290, 'Δs = +' + (i ? '0.1' : '0.2'), vert, menthe, 45)
      );
    });
  {
    const x = (z) => 397 + 224 * z,
      y = (h) => 439 - 248 * h;
    details['detail-14'] =
      fleche(x(0), y(0), x(0), 35, gris) +
      points([0.5, 1], (h) => ligne(x(0), y(h), x(h), y(h), gris, 3, '9 8') + texte(x(0) - 54, y(h), h, 38)) +
      fleche(34, 439, 757, 439, gris) +
      courbe((z) => Math.max(0, z), x, y, -1.5, 1.5, bleu, 12) +
      texte(189, 82, 'h = ReLU(z)', 46, bleu) +
      texte(752, 492, 'z', 43) +
      points([-1, -0.5, 0, 0.5], (z) => {
        const h = Math.max(z, 0);
        return (
          (z === 0 ? '' : point(x(z), y(h), z < 0 ? roux : vert, 18)) +
          texte(x(z), 567, String(z).replace('-', '−'), 40) +
          ligne(x(z), y(h) + 16, x(z), 526, gris, 3, '9 8')
        );
      }) +
      texte(225, 367, 'h = 0', 42, roux) +
      texte(637, y(0.5), 'h = 0.5', 39, vert);
  }
  {
    const permutation = (x, transpose) => {
      const capteurs = ['x₁', 'x₂'];
      const m = transpose ? X[0].map((_, j) => X.map((rang) => rang[j])) : X;
      return (
        texte(x, 74, transpose ? 'Xᵀ' : 'X', 55, bleu) +
        mat(x, 364, '', m, 106, 135, 58, (i, j) => ((transpose ? i : j) === 1 ? menthe : '')) +
        points([0, 1], (i) => {
          const u = x + (i - 0.5) * 106,
            v = 364 + (i - 0.5) * 135;
          return (
            texte(u, 182, (transpose ? noms : capteurs)[i], 43, !transpose && i === 1 ? vert : encre) +
            texte(x - 157, v, (transpose ? capteurs : noms)[i], 43, transpose && i === 1 ? vert : encre)
          );
        })
      );
    };
    details['detail-15'] = permutation(215, false) + fleche(351, 364, 442, 364) + permutation(659, true);
  }
  details['detail-16'] = branches('b₁ = 0 → 0.1', ['z₁ = 1 → 1.1', 'z₁ = −2 → −1.9'], ['h₁ = 1.1', 'h₁ = 0']);
  details['detail-17'] =
    cartouche(400, 69, 540, 'W₁₁ = 1 → 1.01', vert, menthe, 48) +
    paire((nom, i, c, f) => {
      const x = 207 + i * 386;
      return (
        fleche(400 + (i - 0.5) * 140, 124, x, 187, c) +
        texte(x, 232, nom + '     x₁ = ' + (i ? 0 : 2), 44, c) +
        cartouche(x, 342, 350, i ? 'Δz₁ = 0' : 'Δz₁ = +0.02', c, f, 44) +
        fleche(x, 400, x, 489, c) +
        texte(x + 103, 444, 'v₁ = 2', 39, vert) +
        texte(x, 539, i ? 'Δs = 0' : 'Δs = +0.04', 46, c)
      );
    });
  {
    const x = (w) => 100 + (w - 0.9) * 1510;
    details['detail-18'] =
      texte(400, 60, '∂L/∂W₁₁ = −1', 48, roux) +
      points([0.1, 0.2], (t, i) => {
        const y = 213 + i * 160;
        return (
          texte(122, y, 'η = ' + t, 41, couleur[i]) +
          fleche(x(1), y, x(1 + t), y, couleur[i]) +
          point(x(1), y, gris, 14) +
          ligne(x(1 + t), y + 9, x(1 + t), 462, couleur[i], 4, '10 9')
        );
      }) +
      ligne(x(1), 135, x(1), 465, gris, 4, '10 9') +
      axe([0.9, 1, 1.1, 1.2, 1.3], x, 467) +
      texte(700, 568, 'W₁₁', 40);
  }
  details['detail-19'] = paire((_, i, c, f) => {
    const y = 115 + i * 294;
    return (
      moteur(53, y, i) +
      points(
        i ? ['0', '+1.8', '−0.05'] : ['2.4', '−0.9', '+0.1'],
        (n, j) =>
          texte(219 + j * 214, y - 81, (i ? ['x₁W′₁₂', 'x₂W′₂₂', 'b′₂'] : ['x₁W′₁₁', 'x₂W′₂₁', 'b′₁'])[j], 39, c) +
          cartouche(219 + j * 214, y, 191, n, c, f, 48),
      ) +
      fleche(427, y + 55, 427, y + 94, c) +
      texte(427, y + 133, i ? 'h′₂ = 1.75' : 'h′₁ = 1.6', 50, vert)
    );
  });
  {
    const x = (p) => 70 + 660 * p;
    details['detail-20'] =
      cadre(298, 13, 53, 40, menthe, 6) +
      texte(437, 33, 'inspect', 38, vert) +
      points([0.6, 0.8], (t, i) => {
        const y = 190 + i * 260;
        return (
          cadre(70, y - 34, 660, 68, '#e5eaf2', 9) +
          cadre(x(t), y - 34, x(1) - x(t), 68, menthe, 6) +
          seuil(x(t), y - 34, y + 57) +
          texte(x(t), y + 94, 100 * t + '%', 41, roux) +
          texte(70, y + 94, '0%', 36) +
          texte(727, y + 94, '100%', 36) +
          points(
            [0.782, 0.395],
            (p, j) =>
              texte(x(p), y - 100, noms[j] + '  ' + (p * 100).toFixed(1) + '%', 40, couleur[j]) +
              fleche(x(p), y - 72, x(p), y - 36, couleur[j]),
          )
        );
      });
  }
  return details;
}
