import {
  type Vue,
  bleu,
  violet,
  nuit,
  rouille,
  gris,
  pale,
  blanc,
  serie,
  suite,
  fmt,
  rond,
  ligne,
  fleche,
  lib,
  caseValeur,
  grille,
  bande,
  courbe,
  graphe,
  trajectoire,
  rotation,
  melange,
  cadre,
} from './dessin';
import { reglages as R, sigmoide, statistiques, poidsElagage, distances, rangs } from './calculs';
function normalisation(x: number, k: number, colonne: boolean) {
  const { m, v, sorties } = statistiques(x, k);
  const entree = [0, k, x],
    i = colonne ? 1 : 2;
  return (
    serie(3, (j) => {
      const a = colonne ? 164 : 176 + 224 * j,
        b = colonne ? 80 + 120 * j : 85,
        c = j === i ? rouille : bleu;
      return (
        caseValeur(a, b, entree[j]!, c, 167) +
        (colonne ? fleche(a + 97, b, 537, b, gris) : fleche(a, 134, a, 264, gris)) +
        caseValeur(colonne ? 640 : a, colonne ? b : 315, sorties[j]!, c, 180)
      );
    }) +
    cadre(278, 134, 245, 133, pale) +
    lib(400, 165, 'm = ' + fmt(m), violet, 30) +
    lib(400, 232, 'v = ' + fmt(v), violet, 30)
  );
}
export const systemes = {
  ntm(x, k, y) {
    return melange(4, k, x, y, 'R') + lib(398, 32, 'M[0]   ·   M[1]', nuit, 29);
  },
  moe(x, k, y) {
    return (
      serie(8, (i) => {
        const a = 79 + 91 * i,
          b = 157,
          c = i >= 8 - x ? bleu : gris;
        return (
          ligne(400, 72, a, b, c, i >= 8 - x ? 6 : 2) +
          grille(a - 39, b, k, k, 78 / k, () => c, 1) +
          lib(a, 276, i, c === bleu ? bleu : nuit, 29)
        );
      }) +
      caseValeur(400, 52, 'top ' + x, violet) +
      lib(400, 353, y + ' / ' + 8 * k * k, rouille, 39)
    );
  },
  fusion(x, k, y, t) {
    const a = [x * (1 - k), (1 - x) * (1 - k), k];
    return (
      a
        .map((p, i) => {
          const b = 71 + 127 * i,
            c = [bleu, violet, rouille][i]!;
          return (
            ligne(280, b, 610, 198, c, 2 + p * 27) +
            lib(132, b, [t('image', 'image'), 'audio', t('texte', 'text')][i]!, c, 31) +
            caseValeur(285, b, [1, -1, 0.5][i]!, c, 92) +
            lib(416, i === 1 ? 158 : b, fmt(p), nuit, 29)
          );
        })
        .join('') + caseValeur(665, 198, y, nuit, 184)
    );
  },
  hopfield(x, k, y) {
    const g = graphe(0, 4, -6, 6);
    return (
      g.axe +
      courbe(5, (i) => [g.X(i), g.Y(R.hopfield.calcul(i, k))]) +
      serie(5, (i) => rond(g.X(i), g.Y(R.hopfield.calcul(i, k)), 9)) +
      g.marque(x, y) +
      serie(4, (i) =>
        fleche(268 + i * 87, i < x ? 59 : 12, 268 + i * 87, i < x ? 12 : 59, i < x ? bleu : violet, 6),
      )
    );
  },
  boltz(x, k, y) {
    const h = 190 - 27 * k;
    return (
      ligne(77, 206, 326, 206, bleu, 9) +
      ligne(472, h, 721, h, violet, 9) +
      rond(200, 206, 62 * Math.sqrt(1 - y), bleu) +
      rond(597, h, 62 * Math.sqrt(y), violet) +
      lib(200, 318, 'E₀ = 0', bleu) +
      lib(597, 367, 'E₁ = ' + fmt(k), violet) +
      lib(198, 53, 'T = ' + fmt(x))
    );
  },
  rbm(x, k, y) {
    return (
      [x, k]
        .map((w, i) => {
          const a = 164 + 470 * i;
          return (
            ligne(a, 306, 400, 125, w < 0 ? violet : bleu, 3 + 6 * Math.abs(w)) +
            rond(a, 306, 44, bleu) +
            lib(a, 306, 1, blanc) +
            lib(a, 176, w)
          );
        })
        .join('') +
      rond(400, 125, 83, pale) +
      rond(400, 125, 83 * Math.sqrt(y), violet) +
      lib(400, 305, 'P(h) = ' + fmt(y), rouille)
    );
  },
  dbn(x, k, y) {
    const a = sigmoide(x);
    return (
      [a, y]
        .map((p, i) => {
          const h = i ? 73 : 279;
          return (
            bande(100, h, 600, p, i ? violet : bleu, pale) +
            lib(400, h - 38, 'p' + (1 + i) + ' = ' + fmt(p), i ? violet : bleu)
          );
        })
        .join('') +
      fleche(164, 270, 164, 137) +
      lib(440, 202, 'σ(' + fmt(k) + 'p₁ − 2)', rouille)
    );
  },
  echo(x, k) {
    function chemin(h: number) {
      return [h, ...suite(k, () => (h = x * h + 0.1))];
    }
    return trajectoire(chemin(0), chemin(1), 'h₀ →', 'h₁ →');
  },
  liquid(x, k, y) {
    const g = graphe(0, 3, 0, 1);
    return (
      g.axe +
      g.trace((t) => Math.exp(-t), violet) +
      g.trace((t) => R.liquid.calcul(x, t)) +
      g.marque(k, y) +
      lib(400, 33, 'τ = ' + fmt(1 / (1 + x)), bleu)
    );
  },
  spike(x, k, y) {
    const g = graphe(0, 12, 0, 1.3);
    return (
      g.axe +
      ligne(72, g.Y(1), 722, g.Y(1), rouille, 4) +
      courbe(x + 1, (i) => [g.X(i), g.Y(0.6 * k ** i)]) +
      fleche(g.X(x), g.Y(y - 0.6), g.X(x), g.Y(y), violet) +
      rond(g.X(x), g.Y(y), 11, rouille) +
      lib(400, 33, y >= 1 ? 'V ≥ 1  →  0' : 'V < 1', rouille)
    );
  },
  caps(x, k) {
    return rotation(x, 1, k, 1);
  },
  sup(x, k, y, t) {
    const p = Math.exp(-y);
    return (
      lib(204, 73, '0   ·   ' + fmt(k), violet) +
      lib(597, 73, '1   ·   ' + fmt(x), bleu) +
      bande(84, 148, 632, 1 - p, violet, bleu) +
      lib(400, 247, t('cible', 'target') + ' = 1', bleu) +
      lib(400, 329, '−ln(' + fmt(p) + ') ≈ ' + fmt(y), rouille)
    );
  },
  self(x, k, y) {
    return (
      ['A', '?', 'C'].map((s, i) => caseValeur(163 + 237 * i, 64, s, i === 1 ? violet : gris)).join('') +
      fleche(400, 108, 224, 208) +
      fleche(400, 108, 569, 208, violet) +
      caseValeur(210, 257, 'B   ' + fmt(x), bleu, 210) +
      caseValeur(590, 257, 'D   ' + fmt(k), violet, 210) +
      bande(103, 327, 594, Math.exp(-y))
    );
  },
  rl(x, k, y) {
    const g = graphe(-6, 6, -3, 4),
      j = (a: number) => (k + 1) * sigmoide(a) - 1;
    return (
      g.axe +
      g.trace(j) +
      ligne(
        g.X(Math.max(-6, x - 1)),
        g.Y(j(x) - y * Math.min(1, x + 6)),
        g.X(Math.min(6, x + 1)),
        g.Y(j(x) + y * Math.min(1, 6 - x)),
        violet,
        6,
      ) +
      g.marque(x, j(x)) +
      lib(204, 32, 'J = ' + fmt(j(x)), bleu) +
      lib(575, 32, 'J′ = ' + fmt(y), violet)
    );
  },
  bn(x, k) {
    return normalisation(x, k, true);
  },
  ln(x, k) {
    return normalisation(x, k, false);
  },
  drop(x, k, y, t) {
    return (
      bande(80, 63, 640, 1 - x, bleu, gris) +
      lib(400, 149, t('survie', 'survival') + ' = ' + fmt(1 - x), bleu) +
      cadre(80, 218, 640 * (1 - x), 126, bleu, 'none', 0) +
      lib(400, 379, 'E = ' + fmt(1 - x) + ' × ' + fmt(y) + ' ≈ ' + fmt(k), rouille, 30) +
      caseValeur(400, 277, y, violet, 190)
    );
  },
  distill(x, k, y) {
    return [sigmoide(-k), y]
      .map(
        (p, i) =>
          lib(186, 79 + i * 174, 'T = ' + fmt(i ? x : 1), nuit) +
          lib(607, 79 + 174 * i, 'p₂ = ' + fmt(p), violet) +
          bande(75, 123 + i * 174, 650, 1 - p),
      )
      .join('');
  },
  quant(x, k, y) {
    const g = graphe(-3, 3, -4, 4);
    return (
      g.axe +
      g.trace((v) => v, gris, 4) +
      courbe(601, (i) => {
        const v = -3 + i / 100;
        return [g.X(v), g.Y(R.quant.calcul(v, k))];
      }) +
      g.marque(x, y) +
      lib(400, 39, 'q = ' + fmt(y / k) + '    ·    Δ = ' + fmt(k), rouille)
    );
  },
  prune(x, k, y) {
    return (
      poidsElagage(k)
        .map((w, i) => {
          const a = i % 3,
            b = Math.floor(i / 3),
            c = Math.abs(w) >= x ? bleu : gris;
          return (
            ligne(98, 117 + 157 * b, 334, 55 + 142 * a, c, c === bleu ? 7 : 2) +
            cadre(414 + 119 * a, 92 + 118 * b, 112, 111, c) +
            lib(470 + 119 * a, 148 + 118 * b, c === bleu ? w : '×', c === bleu ? blanc : nuit, 30)
          );
        })
        .join('') +
      serie(2, (i) => rond(98, 117 + 157 * i, 29, violet)) +
      serie(3, (i) => rond(334, 55 + i * 142, 29, violet)) +
      lib(587, 366, y + ' / 6', rouille)
    );
  },
  memory(x, k, y) {
    return (
      cadre(70, 49, 320, 320, pale, bleu, 0) +
      grille(70, 49, 32, 32, 10, () => bleu, 1) +
      lib(576, 80, '32² × 2 B', bleu) +
      lib(576, 166, x + ' × ' + k, violet) +
      cadre(443, 231, 275, 37, pale, 'none', 0) +
      cadre(443, 231, (275 * y) / 4096, 37, violet, 'none', 0) +
      lib(576, 332, y + ' KiB', rouille)
    );
  },
  latency(x, k, y) {
    const w = 631 / (k + x);
    return (
      lib(225, 62, k + ' ms', violet) +
      lib(570, 62, x + ' ms', bleu) +
      cadre(82, 119, w * k, 107, violet, 'none', 0) +
      serie(x, (i) => cadre(82 + (k + i) * w, 119, w - 1, 107, bleu, 'none', 0)) +
      lib(400, 319, x + ' / ' + fmt(x + k) + ' ms  →  ' + fmt(y) + ' / s', rouille)
    );
  },
  parallel(x, k, y) {
    return (
      cadre(85, 55, 630, 33, gris) +
      cadre(85, 111, k * 6.3, 217, violet, 'none', 0) +
      serie(x, (i) =>
        cadre(85 + k * 6.3, 111 + (217 * i) / x, ((100 - k) * 6.3) / x, (217 / x) * 0.83, bleu, 'none', 0),
      ) +
      lib(400, 366, fmt(k) + ' + ' + fmt((100 - k) / x) + ' = ' + fmt(100 / y), rouille, 31)
    );
  },
  industrie(x, k, y) {
    const p = (u: number) => 96 + 394 * u,
      a = distances(x, k);
    return (
      [0, 0.1, 1, x]
        .map((v, i) => {
          const h = 49 + i * 78,
            b = Math.abs(v - k) < v ? k : 0;
          return (
            ligne(p(0), h, p(1.5), h, pale, 13) +
            rond(p(0), h, 14, violet) +
            rond(p(k), h, 14, violet) +
            ligne(p(v), h, p(b), h, a[i] === y ? rouille : bleu, 9) +
            rond(p(v), h, 11, nuit)
          );
        })
        .join('') + lib(400, 358, 'max d = ' + fmt(y), rouille)
    );
  },
  route(x, k, y) {
    const p = 89 + y * 67;
    return (
      ligne(89, 207, 692, 207, gris, 71) +
      serie(12, (i) => ligne(94 + 50 * i, 207, 120 + 50 * i, 207, blanc, 5)) +
      ligne(223, 112, 223, 272, rouille, 7) +
      cadre(p - 47, 178, 94, 58, y > 2 ? rouille : bleu) +
      rond(p - 25, 237, 12, nuit) +
      rond(p + 25, 237, 12, nuit) +
      lib(223, 77, '2 m', rouille) +
      lib(400, 337, k + ' m/s   ×   ' + x + ' ms   →   ' + fmt(y) + ' m', nuit, 31)
    );
  },
  'graphe-medical'(x, k, y) {
    return (
      [k, x]
        .map((v, i) => {
          const h = 112 + 179 * i;
          return (
            ligne(152, h, 624, h, v < 0 ? violet : bleu, 3 + Math.abs(v) * 6) +
            caseValeur(143, h, i + 1) +
            caseValeur(642, h, 2 - i, violet) +
            lib(400, h - 55, fmt(v) + ' × 2')
          );
        })
        .join('') + caseValeur(400, 359, y, rouille, 177)
    );
  },
  maintenance(x, k, y, t) {
    const a = 78 + 18 * x,
      b = a + 18 * k;
    return (
      ligne(78, 215, 726, 215) +
      cadre(a, 187, b - a, 56, violet, 'none', 0) +
      ligne(510, 95, 510, 295, rouille, 6) +
      lib(512, 61, '24 h', rouille) +
      lib(183, 125, t('début', 'start') + ' ' + fmt(x) + ' h', violet, 30) +
      ligne(b, 284, 510, 284, y < 0 ? rouille : bleu, 12) +
      lib(400, 350, 'Δ = ' + fmt(y) + ' h', y < 0 ? rouille : bleu)
    );
  },
  simulation(x, k) {
    const g = graphe(0, 240, 0, 2400);
    return (
      g.axe +
      g.trace((a) => 10 * a) +
      g.trace((a) => k + a, violet) +
      g.marque(x, 10 * x, bleu) +
      g.marque(x, k + x, violet) +
      rond(g.X(k / 9), g.Y((k * 10) / 9), 12, rouille) +
      lib(212, 33, '10x = ' + 10 * x, bleu) +
      lib(582, 33, 'k + x = ' + (k + x), violet)
    );
  },
  recherche(x, k, y) {
    return (
      grille(80, 40, 20, 5, 32, (i, j) => (rangs(k)[j] === i + 1 ? (i < x ? bleu : gris) : pale), 2) +
      ligne(80 + 32 * x, 35, 80 + 32 * x, 224, rouille, 6) +
      lib(400, 260, 'top ' + x, rouille) +
      bande(80, 303, 640, y, bleu, pale) +
      lib(400, 376, Math.round(y * 5) + ' / 5', bleu, 29)
    );
  },
} satisfies Record<string, Vue>;
