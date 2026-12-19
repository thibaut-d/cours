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
  etapes,
  grille,
  bande,
  graphe,
  trajectoire,
  rotation,
  melange,
  cadre,
  trait,
} from './dessin';
import { reglages as R, sigmoide, poidsClasse, tirages } from './calculs';
function voisins(cx: number, n: number, sens: number) {
  return (
    serie(n - 2, (i) => {
      const a = 2.7 * ((i + 0.5) / (n - 2) - 0.5),
        x = cx + sens * 158 * Math.cos(a),
        y = 198 + 158 * Math.sin(a);
      return ligne(cx, 198, x, y) + rond(x, y, 15, violet);
    }) + trait('M' + (cx - 24) + ' 170c-55 -106 103 -106 48 0', bleu, 6)
  );
}
export const sequences = {
  s4(x, k, y) {
    const g = graphe(0, 20, -1, 1);
    return (
      g.axe +
      serie(21, (i) => ligne(g.X(i), g.Y(0), g.X(i), g.Y(k ** i), i <= x ? bleu : gris, 12)) +
      g.marque(x, y) +
      lib(400, 35, 'K[' + x + '] = h = ' + fmt(y), rouille)
    );
  },
  mamba(x, k, y) {
    const g = graphe(0, 5, 0, 1);
    return (
      g.axe +
      g.trace((a) => Math.exp(-a), gris) +
      g.trace((a) => Math.exp(-k * a)) +
      g.marque(x, y) +
      lib(260, 35, 'Δ = ' + fmt(x)) +
      bande(448, 14, 266, y, bleu, pale)
    );
  },
  mamba2(x, k, y) {
    return (
      trajectoire(
        suite(k + 1, (i) => x ** i),
        suite(k + 1, (i) => 2 * x ** i),
        'h₁',
        'h₂',
      ) + lib(400, 370, '2h₁ + h₂ = ' + fmt(y), rouille, 30)
    );
  },
  delta(x, k, y) {
    return (
      etapes([2, fmt(x * (k - 2)), y], ['S₁', '+ x(k − 2)', 'S′₁'], 126) +
      caseValeur(148, 274, 3, violet) +
      fleche(227, 274, 560, 274, gris) +
      caseValeur(650, 274, 3, violet) +
      lib(400, 330, 'S₂ = S′₂', violet)
    );
  },
  mamba3(x, k, y) {
    return rotation(x, k, 0, 1) + lib(647, 58, 'Re = ' + fmt(y), rouille, 30);
  },
  jamba(x, k, _y, t) {
    const w = (540 * x) / 512;
    return (
      serie(
        k,
        (i) =>
          cadre(121, 30 + i * 32, w, 12, bleu, 'none', 1) + cadre(121, 44 + i * 32, w, 12, violet, 'none', 1),
      ) +
      lib(68, 39, 'K', bleu) +
      lib(68, 85, 'V', violet) +
      lib(400, 313, x + ' × 8 × 2 × ' + k, rouille) +
      cadre(117, 351, 65, 24, gris) +
      lib(457, 363, t('état fixe', 'fixed state'), nuit, 31)
    );
  },
  gnn(x, k, y) {
    const a = (2 * Math.PI) / x;
    return (
      serie(x, (i) => {
        const cx = 400 - 286 * Math.cos(i * a),
          cy = 198 + 153 * Math.sin(i * a);
        return (
          ligne(cx, cy, 400, 198, i ? gris : bleu, i ? 5 : 12) +
          rond(cx, cy, i ? 28 : 40, i ? violet : bleu) +
          lib(cx, cy, i ? 0 : k, blanc, 28)
        );
      }) + caseValeur(400, 198, y, rouille, 162)
    );
  },
  gcn(x, k, y) {
    return (
      voisins(240, k, -1) +
      voisins(560, x, 1) +
      ligne(240, 198, 560, 198, rouille, 4 + 20 * y) +
      rond(240, 198, 46, bleu) +
      rond(560, 198, 46, violet) +
      lib(240, 198, 4, blanc) +
      lib(560, 198, 'Σ', blanc) +
      lib(400, 137, y, rouille) +
      lib(240, 312, 'd = ' + k) +
      lib(560, 312, 'd = ' + x)
    );
  },
  sage(x, k, y) {
    const cas = tirages(x),
      w = Math.min(68, 680 / cas.length);
    return (
      cas
        .map((a, i) => {
          const cx = 400 + (i - (cas.length - 1) / 2) * w;
          return (
            serie(5, (j) => rond(cx, 45 + 50 * j, 20, !a.includes(j) ? pale : j < k ? bleu : violet)) +
            cadre(cx - 25, 277, 50, 12, a.every((j) => j >= k) ? rouille : pale)
          );
        })
        .join('') + lib(400, 350, Math.round(cas.length * y) + ' / ' + cas.length, rouille, 43)
    );
  },
  gat(x, k, y) {
    return melange(6, 0, y / 6, y) + lib(400, 31, 'α = σ(' + fmt(x) + ' − (' + fmt(k) + '))', bleu, 30);
  },
  graphtr(x, k, y) {
    const w = 570 / x;
    return (
      ligne(104, 240, 674, 240) +
      serie(x, (i) => rond(104 + w * (i + 1), 240, 20, i === x - 1 ? violet : gris)) +
      ligne(104, 240, 104, 75, bleu, 4 + 30 * (1 - y)) +
      rond(104, 75, 29, bleu) +
      trait('M104 240 Q389 30 674 240', violet, 4 + 30 * y) +
      rond(104, 240, 32, nuit) +
      lib(399, 68, '−' + fmt(x * k), violet) +
      lib(400, 320, x + ' × ' + fmt(k) + '   →   ' + fmt(y), rouille)
    );
  },
  hyper(x, k, y) {
    return (
      cadre(82, 40, 365, 110, pale, bleu) +
      cadre(350, 26, 366, 140, 'none', violet) +
      lib(177, 96, x, bleu) +
      lib(400, 96, 'B = 0') +
      lib(612, 96, k, violet) +
      fleche(245, 159, 245, 200, bleu) +
      fleche(555, 172, 555, 206, violet) +
      caseValeur(245, 251, x / 2) +
      caseValeur(555, 251, k / 2, violet) +
      ligne(245, 290, 400, 346) +
      ligne(555, 290, 400, 346) +
      caseValeur(400, 346, y, rouille)
    );
  },
  ae(x, k, y) {
    const m = (x + k) / 2;
    return (
      [k, x]
        .map((v, i) => {
          const h = 93 + 210 * i,
            c = i ? violet : bleu;
          return (
            ligne(148, h, 400, 200, c) +
            ligne(400, 200, 650, h, c) +
            caseValeur(135, h, v, c) +
            caseValeur(654, h, m, c) +
            lib(494, h, fmt(m - v), rouille, 29)
          );
        })
        .join('') +
      caseValeur(400, 200, m, rouille) +
      lib(400, 38, 'z') +
      lib(400, 370, 'MSE = ' + fmt(y))
    );
  },
  vae(x, k, y) {
    const densite = (a: number, s: number) => Math.exp(-0.5 * (a / s) ** 2) / s / Math.sqrt(2 * Math.PI);
    const g = graphe(-7, 7, 0, densite(0, Math.min(1, k)));
    return (
      g.axe +
      g.trace((a) => densite(a, 1), violet, 12) +
      g.trace((a) => densite(a - x, k)) +
      g.marque(x, densite(0, k)) +
      lib(400, 33, 'KL = ' + fmt(y), rouille)
    );
  },
  vq(x, k, y) {
    const p = (u: number) => 400 + 108 * u;
    return (
      ligne(76, 190, 724, 190) +
      [-k, 0, k]
        .map(
          (v) =>
            rond(p(v), 190, 20, v === y ? rouille : bleu) + lib(p(v), 259, v, v === y ? rouille : bleu, 28),
        )
        .join('') +
      [-k / 2, k / 2].map((v) => ligne(p(v), 115, p(v), 220, gris, 3)).join('') +
      fleche(p(x), 69, p(y), 162, violet) +
      rond(p(x), 69, 13, violet) +
      lib(400, 343, 'x → ' + fmt(y), rouille, 42)
    );
  },
  mae(x, k, y) {
    const n = 16 - x;
    return (
      grille(50, 72, 4, 4, 60, (a, b) => ((a * 5 + b * 4) % 16 < n ? bleu : pale)) +
      fleche(308, 190, 409, 190) +
      serie(k - 1, (i) => cadre(450 + 6 * (k - i), 92 - 6 * (k - i), 15 * n, 15 * n, pale, violet, 2)) +
      grille(450, 92, n, n, 15, () => bleu, 1) +
      lib(170, 355, n + ' / 16', bleu) +
      lib(582, 369, k + ' × ' + n + '² = ' + y, rouille, 31)
    );
  },
  siamois(x, k, y) {
    return (
      [1, x]
        .map((v, i) => {
          const h = 78 + 237 * i;
          return (
            caseValeur(120, h, v) +
            fleche(195, h, 303, h) +
            caseValeur(400, h, '×' + fmt(k) + '−1', violet, 177) +
            fleche(495, h, 579, h) +
            caseValeur(665, h, k * v - 1)
          );
        })
        .join('') +
      ligne(400, 116, 400, 277, violet) +
      ligne(665, 116, 665, 277) +
      caseValeur(665, 199, y, rouille)
    );
  },
  simclr(x, k, y) {
    const p = Math.exp(-y),
      a = 650 * p,
      b = (650 - a) / 2;
    return (
      [x / k, 0, 0]
        .map(
          (s, i) =>
            lib(141 + 259 * i, 52, i ? '−' : '+') +
            caseValeur(141 + 259 * i, 130, s, [bleu, violet, gris][i]),
        )
        .join('') +
      cadre(75, 230, a, 68, bleu, 'none', 0) +
      cadre(75 + a, 230, b, 68, violet, 'none', 0) +
      cadre(75 + a + b, 230, b, 68, gris, 'none', 0) +
      lib(400, 354, 'p(+) = ' + fmt(p), bleu)
    );
  },
  clip(x, k) {
    return (
      grille(72, 51, 2, 2, 140, (i, j) => (i === j ? (i ? violet : bleu) : pale)) +
      [x, 0, 0, k]
        .map((v, i) => lib(140 + 140 * (i % 2), 119 + 140 * Math.floor(i / 2), v, i % 3 ? nuit : blanc))
        .join('') +
      [x, k]
        .map(
          (s, i) =>
            bande(423, 102 + 140 * i, 305, sigmoide(s), i ? violet : bleu, pale) +
            lib(573, 63 + 140 * i, sigmoide(s)),
        )
        .join('')
    );
  },
  ijepa(x, k, y, t) {
    return melange(2, k, x, y) + lib(414, 39, t('cible mobile', 'moving target'), nuit, 30);
  },
  vjepa(x, k, y, t) {
    const p = (v: number) => 106 + 84 * (v + 2);
    return (
      ligne(106, 150, 694, 150) +
      serie(8, (i) => rond(106 + i * 84, 150, 10, gris)) +
      rond(p(k), 150, 29, violet) +
      rond(p(x), 150, 19, bleu) +
      ligne(p(k), 202, p(x), 202, rouille, 9) +
      lib(210, 63, t('prédit', 'prediction') + ' ' + fmt(x), bleu) +
      lib(593, 63, t('cible', 'target') + ' ' + fmt(k), violet) +
      lib(400, 302, fmt(x - k) + '  →  ' + fmt(y), rouille, 43)
    );
  },
  ar(x, _k, y) {
    return [0.5, 0.5 * x, y]
      .map(
        (v, i) =>
          lib(125, 77 + 120 * i, ['A', 'AB', 'ABC'][i]!) +
          bande(202, 56 + 120 * i, 389, v, bleu, pale) +
          lib(683, 77 + 120 * i, v, rouille),
      )
      .join('');
  },
  gan(x, k, y) {
    const g = graphe(0.01, 0.99, 0, 4.7);
    return (
      g.axe +
      g.trace((a) => -Math.log1p(-a), violet) +
      g.trace((a) => R.gan.calcul(a, k)) +
      g.marque(x, y) +
      g.marque(x, -Math.log1p(-x), violet) +
      lib(235, 36, 'G = ' + fmt(y), bleu) +
      lib(562, 36, 'D = ' + fmt(-Math.log1p(-x)), violet)
    );
  },
  cgan(x, k, y) {
    return (
      serie(
        5,
        (i) =>
          ligne(165, 45 + 76 * i, 478, 196, i === x ? bleu : gris, i === x ? 12 : 3) +
          lib(109, 45 + 76 * i, poidsClasse[i]!, i === x ? bleu : nuit),
      ) +
      caseValeur(478, 53, k, violet) +
      ligne(478, 90, 478, 170, violet) +
      rond(478, 196, 45, nuit) +
      lib(478, 196, '+', blanc) +
      fleche(530, 196, 592, 196) +
      caseValeur(683, 196, y, rouille)
    );
  },
  wgan(x, k, y) {
    const g = graphe(0, 4, -4, 4);
    return (
      g.axe +
      g.trace((a) => a, gris, 4) +
      g.trace((a) => -a, gris, 4) +
      g.trace((a) => k * a) +
      g.marque(0, 0, violet) +
      g.marque(x, k * x) +
      lib(400, 37, '0 − f(x) = ' + fmt(y), rouille)
    );
  },
  flow(x, k, y) {
    const s = Math.min(110 * k, 250 / Math.max(1, x)),
      v = Math.min(110 / k, 234 * Math.min(1, x));
    return (
      cadre(210 - s / 2, 300 - v, s, v, bleu, 'none', 0) +
      cadre(594 - (s * x) / 2, 300 - v / x, s * x, v / x, violet, 'none', 0) +
      fleche(350, 170, 452, 170) +
      lib(210, 340, k, bleu) +
      lib(594, 340, k * x, violet) +
      lib(210, 29, 'ρ = ' + fmt(1 / k), bleu) +
      lib(594, 29, 'ρ = ' + fmt(y), violet)
    );
  },
  ddpm(x, k, y) {
    const g = graphe(0, 1, -2, 2.25),
      a = Math.sqrt(x),
      b = k * Math.sqrt(1 - x);
    return (
      g.axe +
      g.trace((v) => Math.sqrt(v), gris) +
      g.trace((v) => k * Math.sqrt(1 - v), violet) +
      g.trace((v) => R.ddpm.calcul(v, k)) +
      g.marque(x, y) +
      lib(400, 36, fmt(a) + ' + (' + fmt(b) + ') ≈ ' + fmt(y), bleu)
    );
  },
  ddim(x, k, y, t) {
    const u = (k - 0.8 * x) / 0.6;
    return (
      etapes([k, u, y], ['zₜ', '(zₜ − 0.8x)/0.6', 'zₛ'], 125) +
      lib(183, 312, '0.8 × ' + fmt(u), bleu) +
      lib(400, 312, '+') +
      lib(604, 312, '0.6 × ' + fmt(x), violet) +
      lib(400, 235, t('recomposition', 'reconstruction'))
    );
  },
  ldm(x, k, y) {
    const n = 64 / x,
      w = 4 * n;
    return (
      cadre(63, 68, 256, 256, pale, bleu, 0) +
      cadre(63, 68, 4 * x, 4 * x, bleu, 'none', 0) +
      fleche(340, 197, 404, 197) +
      serie(k, (i) =>
        cadre(576 - w / 2 - i * 4, 206 - w / 2 - i * 4, w, w, i === k - 1 ? bleu : pale, violet, 0),
      ) +
      lib(189, 364, '64 × 64') +
      lib(566, 366, k + ' × ' + n + '² = ' + y, rouille, 31)
    );
  },
  dit(x, _k, y) {
    const p = (v: number) => 400 + 68 * v;
    return [1, 1 + x, y]
      .map((v, i) => {
        const h = 87 + i * 112;
        return (
          ligne(60, h, 740, h) +
          ligne(400, h, p(v), h, [bleu, violet, rouille][i], 12) +
          rond(p(v), h, 12, nuit) +
          lib(400, h - 38, ['z = 1', 'γz = ' + fmt(1 + x), 'γz + k = ' + fmt(y)][i]!)
        );
      })
      .join('');
  },
  fm(x, k) {
    const g = graphe(0, 1, -2, 5);
    return (
      g.axe +
      g.trace((a) => -1 + (k + 1) * a) +
      g.trace((a) => -1 + x * a, violet) +
      ligne(722, g.Y(k), 722, g.Y(x - 1), rouille, 9) +
      lib(195, 34, 'v = ' + fmt(k + 1), bleu) +
      lib(564, 34, 'v̂ = ' + fmt(x), violet)
    );
  },
  rf(x, k, y) {
    const g = graphe(0, 1, 0, 6);
    return (
      g.axe +
      serie(x, (i) =>
        cadre(g.X(i / x), g.Y((2 * k * i) / x), 650 / x, 333 - g.Y((2 * k * i) / x), pale, bleu, 0),
      ) +
      g.trace((a) => 2 * k * a, violet) +
      lib(400, 35, fmt(k) + ' − ' + fmt(k - y) + ' ≈ ' + fmt(y), rouille)
    );
  },
} satisfies Record<string, Vue>;
