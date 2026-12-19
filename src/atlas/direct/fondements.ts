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
  melange,
  cadre,
  trait,
} from './dessin';
import { reglages as R, etats } from './calculs';
export const fondements = {
  perceptron(x, k, y, t) {
    const g = graphe(0, 1, -2, 4);
    return (
      g.axe +
      g.trace((a) => 2 * a + k) +
      g.marque(x, y) +
      lib(290, 35, '2x + k = ' + fmt(y), bleu) +
      caseValeur(630, 38, y > 0 ? t('oui', 'yes') : t('non', 'no'), y > 0 ? rouille : violet) +
      (k <= 0 ? rond(g.X(-k / 2), g.Y(0), 9, violet) : '')
    );
  },
  rbf(x, k, y) {
    const g = graphe(-3, 3, 0, 1);
    return (
      g.axe +
      g.trace((a) => R.rbf.calcul(a, 1), gris, 10) +
      g.trace((a) => R.rbf.calcul(a, k)) +
      g.marque(x, y) +
      ligne(g.X(-k), g.Y(0.60653), g.X(k), g.Y(0.60653), violet, 5) +
      lib(400, 33, '2σ = ' + fmt(2 * k), violet)
    );
  },
  kan(x, k, y) {
    const g = graphe(-1.5, 1.5, -2, 3);
    return (
      g.axe +
      g.trace((a) => R.kan.calcul(a, k)) +
      [-1, 0, 1].map((a) => rond(g.X(a), g.Y(a ? 0 : k), 12, violet)).join('') +
      g.marque(x, y) +
      lib(400, 35, 'φ(0) = ' + fmt(k), violet)
    );
  },
  adam(x, _k, y, t) {
    const px = (v: number) => 400 + 600 * (v - 1);
    return (
      etapes([x, x * x, fmt(y - 1)], ['g', 'g²', 'Δw'], 125) +
      ligne(65, 298, 735, 298) +
      serie(11, (i) => ligne(100 + i * 60, 286, 100 + i * 60, 310, gris, 4)) +
      fleche(400, 298, px(y), 298, rouille) +
      rond(px(y), 298, 11, rouille) +
      lib(400, 360, t('poids', 'weight') + '   1 → ' + fmt(y), rouille)
    );
  },
  dilation(x, k, y, t) {
    return (
      serie(21, (i) => cadre(39 + i * 34.5, 186, 31, 42, i % x === 0 && i < y ? bleu : pale, 'none', 3)) +
      serie(k, (i) => fleche(54 + i * x * 34.5, 105, 54 + i * x * 34.5, 170, violet, 5)) +
      ligne(39, 263, 39 + y * 34.5 - 3, 263, rouille, 6) +
      lib(400, 317, t('portée', 'span') + ' = ' + y, rouille) +
      lib(400, 46, 'k = ' + k + '    ·    Δ = ' + x, violet)
    );
  },
  groupes(x, k, y, t) {
    return (
      grille(
        65,
        28,
        16,
        32,
        10,
        (a, b) => (Math.floor((a * x) / 16) === Math.floor((b * x) / 32) ? bleu : pale),
        1,
      ) +
      lib(145, 373, '32 × 16') +
      lib(505, 80, t('par groupe', 'per group')) +
      lib(505, 148, 16 / x + ' → ' + 32 / x, violet, 44) +
      lib(505, 225, k + ' × ' + k, bleu) +
      caseValeur(505, 319, y, rouille, 220)
    );
  },
  lenet(x, k, y) {
    const tailles = [x, x - k + 1, y];
    return (
      tailles
        .map((n, i) => {
          const cx = 140 + i * 260,
            w = n * 4,
            c = [bleu, violet, rouille][i]!;
          return (
            cadre(cx - w / 2, 200 - w / 2, w, w, pale, c, 0) +
            lib(cx, 350, n + ' × ' + n, c) +
            (i < 2 ? fleche(cx + 102, 200, cx + 157, 200, nuit, 5) : '') +
            (i === 0 ? cadre(cx - w / 2, 200 - w / 2, k * 4, k * 4, bleu, 'none', 0) : '')
          );
        })
        .join('') +
      lib(140, 46, k + ' × ' + k, bleu) +
      lib(400, 46, 'conv', violet) +
      lib(660, 46, '÷ 2', rouille)
    );
  },
  alexnet(x, k, y, t) {
    return (
      grille(56, 44, 3, 3, 103, (a, b) => (b === 1 && a < 2 ? ((a ? x : k) === y ? rouille : bleu) : pale)) +
      lib(106, 198, k, blanc) +
      lib(209, 198, Math.max(x, 0), blanc) +
      fleche(385, 198, 528, 198) +
      caseValeur(646, 198, y, rouille, 184) +
      lib(645, 112, 'max') +
      lib(645, 300, t('après ReLU', 'after ReLU'), violet)
    );
  },
  vgg(x, k, y) {
    const w = Math.min(73, 680 / y);
    return (
      serie(x + 1, (i) => {
        const n = 1 + i * (k - 1),
          h = 47 + (i * 275) / x;
        return serie(n, (j) =>
          cadre(
            400 + (j - n / 2) * w,
            h - 15,
            Math.min(w - 3, 70),
            30,
            i === x ? rouille : i === 0 ? violet : bleu,
            'none',
            3,
          ),
        );
      }) + lib(400, 377, y + ' × ' + y, rouille)
    );
  },
  inception(x, k, y, t) {
    return (
      etapes([16, x, 8], [t('entrée', 'input'), '1 × 1', k + ' × ' + k], 133) +
      trait('M110 184V291H690V184', violet, 5) +
      caseValeur(400, 291, 16 * 8 * k * k, violet, 200) +
      lib(400, 367, t('voie directe', 'direct path'), violet) +
      lib(400, 204, 'Σ = ' + y, bleu)
    );
  },
  resnet(x, k) {
    const a = suite(x + 1, (i) => (1 + k) ** i),
      b = suite(x + 1, (i) => k ** i);
    return trajectoire(a, b, '(1+k)ˣ', 'kˣ');
  },
  densenet(x, k, y) {
    const w = 585 / y,
      h = 310 / (x + 1);
    return serie(
      x + 1,
      (i) =>
        cadre(75, 35 + i * h, 8 * w, h - 5, bleu, 'none', 3) +
        serie(i, (j) =>
          cadre(
            75 + (8 + j * k) * w,
            35 + i * h,
            k * w - 2,
            h - 5,
            j === i - 1 ? rouille : violet,
            'none',
            3,
          ),
        ) +
        lib(720, 35 + (i + 0.5) * h, 8 + i * k, nuit, 28),
    );
  },
  mobile(x, k, y, t) {
    const a = 8 * k * k,
      b = 8 * x;
    return (
      lib(204, 54, '8 × ' + k + '² = ' + a, bleu) +
      lib(588, 54, '8 × ' + x + ' = ' + b, violet) +
      bande(70, 101, 660, a / y) +
      lib(400, 200, t('séparable / dense', 'separable / dense')) +
      lib(400, 270, y + ' / ' + a * x, rouille, 48) +
      cadre(70, 349, (660 * a * x) / Math.max(y, a * x), 23, violet) +
      cadre(70, 317, (660 * y) / Math.max(y, a * x), 23, rouille)
    );
  },
  efficient(x, k, y) {
    const w = 250 / 24;
    return (
      serie(k - 1, (i) => cadre(92 + (k - i) * 5, 109 - (k - i) * 5, x * w, x * w, pale, gris, 1)) +
      grille(92, 109, x, x, w, () => bleu, 1) +
      lib(574, 95, x + ' × ' + x, bleu, 42) +
      lib(574, 184, k + ' → ' + k, violet, 42) +
      lib(574, 273, '× 3²', nuit, 42) +
      lib(574, 349, fmt(y) + ' kMAC', rouille)
    );
  },
  convnext(x, k) {
    return (
      grille(60, 56, x, x, 274 / x, () => bleu, 2) +
      lib(197, 370, '8 × ' + x + '²', bleu) +
      serie(3, (i) => {
        const h = [32, 32 * k, 32][i]!;
        return (
          cadre(403 + 138 * i, 205 - h / 2, 64, h, i === 1 ? violet : bleu) +
          lib(435 + 138 * i, 369, h / 4) +
          (i < 2 ? fleche(480 + 138 * i, 205, 526 + 138 * i, 205) : '')
        );
      }) +
      lib(570, 35, '1 × 1', violet)
    );
  },
  rnn(x, k) {
    const h = etats(16, k),
      g = graphe(0, 16, -1, 1);
    return (
      g.axe +
      serie(16, (i) => ligne(g.X(i + 1), g.Y(0), g.X(i + 1), g.Y(h[i]!), i < x ? bleu : gris, 9)) +
      g.marque(x, h[x - 1]!) +
      lib(400, 36, 'h(' + x + ') = ' + fmt(h[x - 1]!), rouille)
    );
  },
  lstm(x, k, y) {
    return (
      etapes([1, x, x + 0.2], ['c₀', '× ' + fmt(x), '+ 0.2'], 128) +
      trait('M646 169V282H188', bleu, 6) +
      caseValeur(532, 282, Math.tanh(x + 0.2), violet, 175) +
      lib(527, 347, 'tanh(c)', violet) +
      caseValeur(188, 282, y, rouille, 168) +
      lib(193, 347, '× ' + fmt(k), rouille)
    );
  },
  gru(x, k, y) {
    const p = (n: number) => 400 + 310 * n;
    return (
      bande(90, 65, 620, x) +
      lib(148, 151, '0.8', bleu) +
      lib(650, 151, k, violet) +
      ligne(90, 276, 710, 276) +
      ligne(p(k), 276, p(0.8), 276, violet, 10) +
      rond(p(0.8), 276, 18, bleu) +
      rond(p(k), 276, 17, violet) +
      fleche(p(y), 204, p(y), 261, rouille) +
      lib(400, 355, 'h = ' + fmt(y), rouille)
    );
  },
  seq2seq(x, k, y) {
    return (
      trajectoire(
        suite(k + 1, (i) => x / 2 ** i),
        [],
        'h',
        '',
      ) + lib(588, 35, 'P(B) = ' + fmt(y), violet, 31)
    );
  },
  alignement(x, k, y) {
    return melange(1, 0, y, y) + lib(400, 38, 'softmax(' + fmt(x) + ', ' + fmt(k) + ')', nuit, 32);
  },
  vit(x, k, y) {
    const n = k / x,
      taille = 316 / n;
    const grilleTuiles =
      n > 32
        ? cadre(40, 38, 316, 316, bleu) +
          serie(
            n + 1,
            (i) =>
              ligne(40, 38 + i * taille, 356, 38 + i * taille, pale, 1) +
              ligne(40 + i * taille, 38, 40 + i * taille, 354, pale, 1),
          ) +
          cadre(40, 38, taille, taille, rouille, 'none', 0)
        : grille(
            40,
            38,
            n,
            n,
            taille,
            (i, j) => (i === 0 && j === 0 ? rouille : bleu),
            Math.min(3, taille / 5),
          );
    return (
      grilleTuiles +
      lib(566, 65, n + ' × ' + n, bleu, 40) +
      lib(566, 146, 'N = ' + y, violet) +
      lib(566, 223, 'N² = ' + fmt(y * y), rouille) +
      lib(566, 327, '3 × ' + x + '² → d', nuit)
    );
  },
  swin(x, k, y) {
    const w = 688 / (2 * k);
    return (
      serie(2 * k, (i) => cadre(56 + i * w, 143, w - 4, 83, i < k ? bleu : violet)) +
      cadre(51 + x * w, 124, 350, 120, 'none', rouille, 8) +
      ligne(400, 73, 400, 289, nuit, 3) +
      lib(228, 322, k - y, bleu, 48) +
      lib(572, 322, y, violet, 48) +
      lib(400, 40, 'Δ = ' + x)
    );
  },
  flash(x, k, y) {
    const m = Math.max(k, x),
      a = Math.exp(k - m),
      b = Math.exp(x - m);
    return (
      lib(400, 43, 'm = max(' + fmt(k) + ', ' + fmt(x) + ') = ' + fmt(m)) +
      bande(94, 117, 612, a / (a + b)) +
      lib(206, 212, 'a = ' + fmt(a), bleu) +
      lib(598, 212, 'b = ' + fmt(b), violet) +
      lib(400, 301, fmt(2 * a + 6 * b) + ' / ' + fmt(a + b) + ' ≈ ' + fmt(y), rouille)
    );
  },
} satisfies Record<string, Vue>;
