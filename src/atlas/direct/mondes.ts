import {
  type Vue,
  bleu,
  cadre,
  caseValeur,
  courbe,
  fleche,
  fmt,
  lib,
  ligne,
  melange,
  nuit,
  pale,
  rond,
  rouille,
  serie,
  violet,
} from './dessin';

export const mondes = {
  monde(x, k, y, t) {
    return lib(390, 38, t('Deux issues · moyenne', 'Two outcomes · mean')) + melange(k, -k, x, y, 'E');
  },
  planet(x, k, y, t) {
    return (
      lib(400, 36, t('Une suite par ligne', 'One sequence per row')) +
      serie(x, (i) => serie(k, (j) => cadre(60 + j * 86, 74 + i * 25, 76, 19, i === 0 ? bleu : violet))) +
      lib(400, 360, y + t(' transitions', ' transitions'), rouille)
    );
  },
  dreamerv(x, k, y, t) {
    return (
      lib(400, 32, t('Valeur actuelle de 10 points futurs', 'Present value of 10 future points'), nuit, 31) +
      ligne(55, 185, 738, 185, violet, 4) +
      lib(766, 185, 6, violet, 29) +
      serie(k + 1, (i) => {
        const u = 90 + (i * 615) / k,
          v = 305 - 200 * x ** i;
        return (
          ligne(u, 305, u, v, i === k ? rouille : bleu, 18) +
          lib(u, 341, i) +
          (i === 0 ? lib(u, v - 28, 10, bleu, 27) : '')
        );
      }) +
      lib(400, 380, t('Délai en pas', 'Delay in steps'), nuit, 28) +
      lib(
        572,
        73,
        t('Valeur actuelle', 'Present value') + ' ≈ ' + fmt(y).replace('.', t(',', '.')),
        rouille,
        26,
      )
    );
  },
  dreamerquatre(x, k, y, t) {
    return (
      lib(400, 38, t('Une colonne par image', 'One column per frame')) +
      serie(x, (i) => serie(k, (j) => rond(70 + 60 * i, 304 - j * 30, 11, j === k - 1 ? bleu : violet))) +
      lib(400, 363, y + t(' étapes de génération', ' generation steps'), rouille)
    );
  },
  jepaac(x, k, _y, t) {
    const Y = (v: number) => 204 - v * 24;
    return (
      lib(192, 28, t('Trois poussées', 'Three pushes'), bleu) +
      lib(630, 28, t('Cible', 'Goal') + ' = ' + fmt(k), violet) +
      cadre(522, Y(3), 114, Y(-3) - Y(3), '#f3e5de') +
      ligne(522, Y(3), 636, Y(3), rouille, 3) +
      lib(746, Y(3), '3 cm', rouille, 27) +
      ligne(62, 204, 700, 204) +
      courbe(4, (i) => [72 + 180 * i, Y(i * x)]) +
      serie(4, (i) => rond(72 + 180 * i, Y(i * x), 12)) +
      ligne(612, Y(3 * x), 612, Y(k), rouille, 6) +
      rond(612, Y(3 * x), 12, bleu) +
      '<circle cx="612" cy="' + Y(k) + '" r="17" fill="none" stroke="' + violet + '" stroke-width="6"/>' +
      lib(224, 370, t('Position', 'Position') + ' = ' + fmt(3 * x), bleu)
    );
  },
  densejepa(x, k, y, t) {
    return (
      lib(400, 35, t('Erreur au carré par région', 'Squared error per region')) +
      serie(4, (i) =>
        caseValeur(300 + (i % 2) * 180, 132 + Math.floor(i / 2) * 93, i ? k * k : x * x, i ? bleu : violet),
      ) +
      lib(213, 316, t('Masquée', 'Masked'), violet) +
      lib(571, 316, t('Visibles', 'Visible'), bleu) +
      lib(400, 368, t('Moyenne', 'Mean') + ' = ' + fmt(y), rouille)
    );
  },
  lewm(x, _k, y, t) {
    return (
      lib(400, 42, t('Deux codes opposés', 'Two opposite codes')) +
      ligne(80, 179, 720, 179) +
      serie(5, (i) => lib(80 + 160 * i, 230, i - 2)) +
      rond(400 - 160 * x, 179, 21, bleu) +
      rond(400 + 160 * x, 179, 15, violet) +
      lib(400, 310, t('Variance', 'Variance') + ' = ' + fmt(x * x)) +
      lib(400, 363, t('Pénalité', 'Penalty') + ' = ' + fmt(y), rouille)
    );
  },
  hjepa(x, k, y, t) {
    const pas = 700 / x;
    return (
      lib(400, 38, t('Choix des sous-buts', 'Subgoal choices')) +
      caseValeur(400, 118, 2 ** x, bleu) +
      serie(x, (i) => {
        const u = 50 + pas * (i + 0.5);
        return (
          fleche(400, 160, u, 222, violet, 4) + caseValeur(u, 267, 2 ** k, violet, Math.min(116, pas - 10))
        );
      }) +
      lib(400, 333, t('Deux niveaux', 'Two levels') + ' = ' + y, rouille, 29) +
      lib(
        400,
        376,
        t('Recherche directe', 'Direct search') + ' = ' + (2 ** (x * k)).toLocaleString(t('fr', 'en')),
        nuit,
        29,
      )
    );
  },
  genie(x, k, y, t) {
    const X = (n: number) => 80 + n * 40;
    const vue = (n: number, v: number, c: string) =>
      cadre(45, v - 39, 710, 78, pale) + cadre(X(n) - 27, v - 27, 54, 54, c);
    return (
      lib(400, 36, t('Avant le masquage', 'Before occlusion')) +
      vue(k, 106, bleu) +
      lib(400, 207, t('Au retour du bloc', 'When the block reappears')) +
      vue(x, 275, violet) +
      ligne(X(k), 332, X(x), 332, rouille, 6) +
      lib(400, 372, fmt(y) + ' cm', rouille)
    );
  },
} satisfies Record<string, Vue>;
