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
  fmt,
  rond,
  ligne,
  fleche,
  lib,
  caseValeur,
  grille,
  courbe,
  graphe,
  cadre,
  trait,
} from './dessin';
import { reglages as R, propositions, indices, scoresMasque, fourier, sigmoide } from './calculs';
export const specialites = {
  yolo(x, k, y) {
    const a = 240 + x * 40,
      b = 40 + k * 40,
      I = (4 - x) * (4 - k);
    return (
      cadre(240, 40, 160, 160, pale, bleu, 0) +
      cadre(a, b, 160, 160, '#ede7fa', violet, 0) +
      cadre(a, b, 400 - a, 200 - b, rouille, 'none', 0) +
      lib(113, 81, 'I = ' + fmt(I), rouille) +
      lib(663, 312, 'U = ' + fmt(32 - I), violet) +
      lib(658, 100, 'I / U', nuit) +
      lib(656, 151, y, rouille)
    );
  },
  faster(x, k, y) {
    const a = propositions(k);
    return (
      a
        .map(
          (v, i) =>
            ligne(120 + 140 * i, 103, 170 + 230 * v, 277, i < x ? bleu : pale, i < x ? 7 : 4) +
            cadre(71 + 140 * i, 40, 98, 63, i < x ? bleu : pale) +
            lib(120 + 140 * i, 71, i + 1, i < x ? blanc : nuit),
        )
        .join('') +
      serie(
        3,
        (i) =>
          rond(170 + 230 * i, 277, 43, a.slice(0, x).includes(i) ? rouille : gris) +
          lib(170 + 230 * i, 277, 'ABC'[i]!, a.slice(0, x).includes(i) ? blanc : nuit),
      ) +
      lib(400, 370, Math.round(y * 3) + ' / 3', rouille)
    );
  },
  detr(x, k, y) {
    return [x + 1, 2 * k]
      .map((s, i) => {
        const l = 95 + 390 * i,
          c = s === y ? rouille : gris;
        return (
          grille(l, 62, 2, 2, 115, (a, b) => ((a + b) % 2 === i ? c : pale)) +
          [x, k, k, 1]
            .map((v, j) =>
              lib(
                l + 56 + 115 * (j % 2),
                119 + 115 * Math.floor(j / 2),
                v,
                (j % 3 === 0) === (i === 0) && s === y ? blanc : nuit,
              ),
            )
            .join('') +
          lib(l + 115, 344, 'Σ = ' + fmt(s), s === y ? rouille : nuit)
        );
      })
      .join('');
  },
  unet(x, k, y) {
    const h = 244 / (x + k),
      jonction = 55 + k * h;
    return (
      cadre(142 - k * 2.5, 68, k * 5, 96, bleu) +
      lib(142, 35, k, bleu) +
      trait('M142 164V322H453V251', violet, 8) +
      cadre(453 - x * 2.5, 155, x * 5, 96, violet) +
      lib(357, 231, x, violet) +
      trait('M' + (142 + k * 2.5) + ' 98 H555', bleu, 6) +
      fleche(555, 98, 608, 55 + (k * h) / 2, bleu, 6) +
      fleche(453 + x * 2.5, 201, 608, jonction + (x * h) / 2, violet, 6) +
      cadre(608, 55, 126, k * h, bleu, 'none', 0) +
      cadre(608, jonction, 126, x * h, violet, 'none', 0) +
      lib(613, 362, '8² × ' + (x + k) + ' = ' + y, rouille, 30)
    );
  },
  deeplab(x, k, y) {
    const a = indices(x, k);
    return (
      grille(61, 33, 9, 9, 37, (i, j) =>
        i === k && j === k ? rouille : a.includes(i) && a.includes(j) ? bleu : pale,
      ) +
      grille(500, 49, 3, 3, 69, (i, j) => ([i, j].every((z) => a.includes(k + (z - 1) * x)) ? bleu : gris)) +
      lib(606, 302, y + ' / 9', rouille, 42) +
      lib(606, 364, 'Δ = ' + x)
    );
  },
  maskrcnn(x, k, y) {
    const a = 154 + x * 288,
      b = 56 + k * 288;
    return (
      grille(154, 56, 12, 12, 24, (i, j) => 'hsl(189 50% ' + (92 - 2.9 * i - 1.45 * j) + '%)', 0) +
      [0, 4, 2, 6].map((v, i) => lib(108 + 380 * (i % 2), 56 + 288 * Math.floor(i / 2), v)).join('') +
      ligne(154, b, 442, b, violet, 7) +
      ligne(a, 56, a, 344, bleu, 5) +
      rond(a, b, 16, rouille) +
      lib(636, 84, 2 * k, violet) +
      lib(636, 316, 4 + 2 * k, violet) +
      caseValeur(636, 200, y, rouille, 172)
    );
  },
  sam(x, k, y) {
    const p = (n: number) => 200 - 38 * n;
    return (
      scoresMasque(k)
        .map((v, i) => {
          const u = 110 + 145 * i;
          return (
            ligne(u, p(0), u, p(v), gris, 12) +
            rond(u, p(v), 14, v > x ? bleu : violet) +
            cadre(u - 47, 360, 94, 32, v > x ? bleu : pale, 'none', 3)
          );
        })
        .join('') +
      ligne(50, p(x), 750, p(x), rouille, 5) +
      lib(400, 21, 's > ' + fmt(x) + '   →   ' + y, rouille)
    );
  },
  nerf(x, k, y) {
    const w = (490 * k) / 3;
    return (
      cadre(90, 64, w, 258, '#e6e9ef', 'none', 0) +
      serie(Math.floor((k * 100) / 3), (i) =>
        ligne(90 + i * 4.9, 70, 90 + i * 4.9, 313, 'rgba(25,44,67,' + x / 5 + ')', 4),
      ) +
      ligne(60, 194, 735, 194, gris, 34) +
      courbe(100, (i) => [90 + (i * w) / 99, 194 - 143 * Math.exp((-k * x * i) / 99)], rouille) +
      ligne(90 + w, 194 - 143 * y, 718, 194 - 143 * y, rouille) +
      rond(718, 194 - 143 * y, 14, rouille) +
      lib(645, 282, y, rouille) +
      lib(305, 359, 'σ × d = ' + fmt(k * x), nuit)
    );
  },
  point(x, k, y) {
    const a = [
      [1, 0],
      [x, 1],
      [k, 4],
    ];
    return (
      a
        .map(
          ([u = 0, v = 0], i) =>
            caseValeur(137, 81 + 117 * i, u, u === y ? rouille : bleu) +
            caseValeur(306, 81 + 117 * i, v, v === 4 ? rouille : violet) +
            (u === y ? trait('M207 ' + (81 + 117 * i) + ' h14 V15 H551 V145', rouille, 4) : ''),
        )
        .join('') +
      fleche(397, 203, 461, 203) +
      caseValeur(552, 203, y, rouille) +
      caseValeur(697, 203, 4, violet) +
      lib(625, 300, 'max')
    );
  },
  tcn(x, k, y) {
    const w = 660 / y,
      h = 300 / x;
    return (
      serie(x + 1, (i) => {
        const n = 1 + (k - 1) * (2 ** i - 1),
          b = 343 - h * i;
        return (
          cadre(730 - n * w, b - 16, n * w, 32, pale, 'none', 0) +
          serie(k, (j) => rond(730 - (0.5 + j * (i ? 2 ** (i - 1) : 0)) * w, b, 9, i === x ? rouille : bleu))
        );
      }) + lib(400, 382, y, rouille, 28)
    );
  },
  patch(x, k, y) {
    const h = 244 / y;
    return (
      courbe(64, (i) => [80 + 10 * i, 62 + 18 * Math.sin(i / 3) + 11 * Math.cos(i * 0.9)], bleu, 5) +
      serie(y, (i) =>
        cadre(80 + 10 * i * x, 110 + h * i, 10 * k, Math.min(42, 0.82 * h), i % 2 ? bleu : violet, 'none', 1),
      ) +
      ligne(720, 42, 720, 355, rouille, 3) +
      lib(400, 375, 'N = ' + y + '    ·    +' + (64 - k - (y - 1) * x), rouille, 30)
    );
  },
  wavenet(x, k, y) {
    const g = graphe(0, 6.28, -1, 1);
    return (
      g.axe +
      g.trace((a) => Math.sin(a) * Math.tanh(k), violet, 12) +
      g.trace((a) => Math.sin(a) * y) +
      g.marque(Math.PI / 2, y) +
      lib(400, 33, 'tanh(' + fmt(k) + ') × ' + fmt(sigmoide(x)), bleu)
    );
  },
  spectre(x, k, y) {
    const w = (640 * y) / Math.max(100, 2 * y);
    return (
      ligne(78, 225, 734, 225) +
      serie(Math.min(9, 1 + Math.floor(640 / w)), (i) =>
        ligne(78 + i * w, 225, 78 + i * w, 125 + (i % 3) * 15, i ? violet : bleu, 7),
      ) +
      lib(400, 58, fmt((1000 * x) / k) + ' ms', bleu) +
      lib(400, 278, 'Δf = ' + fmt(y) + ' Hz', violet) +
      lib(400, 352, '0   ·   ' + fmt(y) + '   ·   ' + fmt(y * 2) + '   ·   …', nuit, 31)
    );
  },
  conformer(x, k, y) {
    return (
      grille(58, 27, 10, 10, 35, (i, j) => (i > j + x ? pale : i <= j ? bleu : violet)) +
      cadre(51, 164, 361, 42, 'none', rouille, 0) +
      lib(595, 97, 't = 4', rouille) +
      lib(595, 188, '+ ' + x + ' × ' + k, violet) +
      lib(595, 271, y + ' ms', rouille, 44)
    );
  },
  pinn(x, k) {
    const g = graphe(0, 2, -0.55, 1.55),
      u = Math.exp(-k * x);
    const tangente = (a: number, c: string) =>
      ligne(
        g.X(Math.max(0, k - 0.27)),
        g.Y(u * (1 + a * Math.min(k, 0.27))),
        g.X(Math.min(2, k + 0.27)),
        g.Y(u * (1 - a * Math.min(2 - k, 0.27))),
        c,
        9,
      );
    return (
      g.axe +
      g.trace((v) => Math.exp(-x * v)) +
      tangente(1, violet) +
      tangente(x, rouille) +
      g.marque(k, u) +
      lib(208, 33, '−u = ' + fmt(-u), violet) +
      lib(590, 33, 'u′ = ' + fmt(-x * u), rouille)
    );
  },
  ode(x, k, y) {
    const g = graphe(0, 1, Math.min(0, y), 1);
    return (
      g.axe +
      g.trace((a) => Math.exp(-k * a), violet) +
      courbe(x + 1, (i) => [g.X(i / x), g.Y((1 - k / x) ** i)]) +
      serie(x + 1, (i) => rond(g.X(i / x), g.Y((1 - k / x) ** i), 7, bleu)) +
      g.marque(1, y) +
      lib(405, 36, 'exp(−k) = ' + fmt(Math.exp(-k)), violet)
    );
  },
  fno(x, k, y) {
    const { u, v } = fourier(x, k),
      g = graphe(0, 15, -3, 3);
    return (
      g.axe +
      courbe(16, (i) => [g.X(i), g.Y(u[i]!)], gris, 15) +
      courbe(16, (i) => [g.X(i), g.Y(v[i]!)], bleu) +
      lib(400, 39, 'MSE = ' + fmt(y), rouille)
    );
  },
  deepo(x, k, y) {
    const g = graphe(0, 2, -6, 10);
    return (
      g.axe +
      g.trace((a) => R.deepo.calcul(a, k)) +
      g.marque(x, y) +
      lib(240, 35, '[2, ' + fmt(k) + ']', violet) +
      lib(400, 35, '·') +
      lib(554, 35, '[1, ' + fmt(x * x) + ']', bleu)
    );
  },
  egnn(x, k, y) {
    const a = (x * Math.PI) / 180,
      u = Math.cos(a),
      v = Math.sin(a);
    return (
      rond(400, 202, 53, pale) +
      ligne(194, 202, 606, 202) +
      ligne(400, 32, 400, 372) +
      fleche(400, 202, 400 + 53 * k * u, 202 - 53 * k * v, violet, 14) +
      fleche(400, 202, 400 + 53 * u, 202 - 53 * v, bleu, 7) +
      ligne(400 + 53 * u, 202 - 53 * v, 400 + 53 * u, 202, rouille) +
      rond(400 + 53 * u, 202, 10, rouille) +
      lib(123, 63, 'r = ' + fmt(k), violet) +
      lib(666, 326, y, rouille)
    );
  },
  mesh(x, k, y) {
    const w = 660 / x;
    return (
      serie(
        x,
        (i) =>
          ligne(70 + i * w, 234, 70 + (i + 0.5) * w, 115) +
          ligne(70 + (i + 0.5) * w, 115, 70 + (i + 1) * w, 234),
      ) +
      ligne(70, 234, 730, 234) +
      ligne(70, 234, 70 + y * 660, 234, bleu, 11) +
      serie(x + 1, (i) => rond(70 + i * w, 234, i === Math.min(x, k) ? 17 : 9, i <= k ? rouille : gris)) +
      lib(400, 55, 'Δ = 1 / ' + x) +
      lib(400, 330, Math.min(k, x) + ' / ' + x, rouille, 40)
    );
  },
} satisfies Record<string, Vue>;
