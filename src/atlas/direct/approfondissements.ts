import {
  type Vue,
  bleu,
  violet,
  rouille,
  nuit,
  pale,
  gris,
  lib,
  ligne,
  cadre,
  fleche,
  rond,
  serie,
  fmt,
  bande,
  grille,
  etapes,
} from './dessin';
import { reglages as R, type Identifiant } from './calculs';

// Utilise les positions réelles du curseur, y compris pour les domaines discrets.
function evolution(id: Identifiant, titre: string, x: number, k: number, repere = 0) {
  const d = R[id],
    n = Math.round((d.x.max - d.x.min) / d.x.pas);
  const points = Array.from({ length: n + 1 }, (_, i) => d.calcul(+(d.x.min + i * d.x.pas).toFixed(7), k));
  const bas = Math.min(0, ...points, repere),
    haut = Math.max(0, ...points, repere);
  const X = (i: number) => 104 + (620 * i) / n,
    Y = (v: number) => 312 - (215 * (v - bas)) / (haut - bas || 1);
  const p = Math.round((x - d.x.min) / d.x.pas);
  return (
    lib(400, 34, titre, nuit, 31) +
    ligne(104, 96, 104, 312) +
    ligne(104, Y(repere), 724, Y(repere), violet, 3) +
    lib(53, Y(repere), repere, violet, 26) +
    serie(n + 1, (i) =>
      ligne(X(i), Y(0), X(i), Y(points[i]!), i === p ? rouille : bleu, Math.min(18, 450 / n)),
    ) +
    rond(X(p), Y(points[p]!), 10, rouille) +
    lib(104, 358, d.x.min) +
    lib(724, 358, d.x.max) +
    lib(406, 359, 'x = ' + fmt(x) + '   ·   y ≈ ' + fmt(points[p]!), rouille, 29)
  );
}
function barres(a: number, b: number, nomA: string, nomB: string, max: number) {
  return serie(2, (i) => {
    const v = i ? b : a,
      c = i ? violet : bleu,
      u = 126 + i * 160;
    return (
      lib(320, u - 53, i ? nomB : nomA, c, 32) +
      cadre(60, u - 15, 520, 46, pale) +
      cadre(60, u - 15, (520 * v) / max, 46, c) +
      lib(681, u + 8, v, c, 31)
    );
  });
}
function poids(s: string, t: string, p: number, a: number, b: number, y: number) {
  return (
    lib(200, 62, s, bleu, 31) +
    lib(600, 62, t, violet, 31) +
    lib(200, 120, a, bleu) +
    lib(600, 120, b, violet) +
    bande(80, 173, 640, p) +
    lib(200, 262, fmt(100 * p) + ' %', bleu) +
    lib(600, 262, fmt(100 * (1 - p)) + ' %', violet) +
    lib(400, 345, fmt(a) + ' × ' + fmt(p) + ' + ' + fmt(b) + ' × ' + fmt(1 - p) + ' ≈ ' + fmt(y), rouille, 28)
  );
}
function masque(n: number, k: number, croise: boolean) {
  const cote = 280 / n;
  return (
    serie(n, (i) => {
      const nb = croise ? i + 1 : Math.min(k, i + 1);
      return cadre(
        70 + (i + 1 - nb) * cote,
        58 + i * cote,
        nb * cote,
        Math.max(1, cote - 1),
        bleu,
        'none',
        1,
      );
    }) + lib(210, 369, croise ? (n * (n + 1)) / 2 : '× ' + n, bleu, 27)
  );
}
function duree(a: number, b: number, limite: number, gauche: string, droite: string) {
  const pas = 640 / Math.max(a + b, limite);
  return (
    lib(212, 73, gauche, bleu, 32) +
    lib(583, 73, droite, violet, 32) +
    lib(212, 130, fmt(a) + ' ms', bleu) +
    lib(583, 130, fmt(b) + ' ms', violet) +
    cadre(80, 180, pas * a, 70, bleu) +
    cadre(80 + pas * a, 180, pas * b, 70, violet) +
    ligne(80 + pas * limite, 165, 80 + pas * limite, 290, rouille, 6) +
    lib(80 + pas * limite, 332, limite + ' ms', rouille, 29)
  );
}
export const approfondissements = {
  risque: (x, k, _y, t) => barres(x, k, t('Nouveau lot', 'New batch'), t('Entraînement', 'Training'), 100),
  momentum: (_x, k, y, t) =>
    etapes([2 * k, -1, 2 * k - 1, y], [t('Inertie', 'Inertia'), t('Pente', 'Slope'), 'v', 'w']),
  calibration: (x, k, _y, t) =>
    barres(x, k, t('Confiance (%)', 'Confidence (%)'), t('Réussites sur 100', 'Correct in 100'), 100),
  chaine: (x, k, _y, t) =>
    evolution('chaine', t('Gradient après x couches', 'Gradient after x layers'), x, k, 1),
  inithe: (x, k) =>
    barres(Math.sqrt(2 / (x + k)), Math.sqrt(2 / x), 'Xavier · σ', 'He · σ', Math.sqrt(2 / 4)),
  adamw: (x, k, _y, t) =>
    evolution('adamw', t('Poids après x mises à jour', 'Weight after x updates'), x, k, 1),
  decodeur: (x, k, _y, t) =>
    lib(210, 29, t('Causal', 'Causal')) +
    masque(x, k, true) +
    lib(580, 29, t('Source', 'Source'), violet) +
    cadre(440, 58, 280, 280, violet) +
    lib(580, 191, x + ' × ' + k, 'white') +
    lib(580, 369, x * k, violet, 27),
  rope(x, k, y, t) {
    const rayon = (i: number, c: string, r: number) =>
      fleche(242, 200, 242 + r * Math.cos((i * Math.PI) / 8), 200 - r * Math.sin((i * Math.PI) / 8), c, 8);
    return (
      rond(242, 200, 161, gris) +
      rond(242, 200, 157, 'white') +
      serie(16, (i) =>
        rond(242 + 159 * Math.cos((i * Math.PI) / 8), 200 - 159 * Math.sin((i * Math.PI) / 8), 5, nuit),
      ) +
      rayon(x, bleu, 152) +
      rayon(k, violet, 117) +
      lib(593, 100, 'Q · ' + x, bleu) +
      lib(593, 171, 'K · ' + k, violet) +
      lib(593, 242, t('Écart', 'Gap') + ' · ' + (x - k)) +
      lib(593, 313, 'cos ≈ ' + fmt(Math.abs(y) < 1e-10 ? 0 : y), rouille)
    );
  },
  cachekv(x, k, y, t) {
    const n = 2 ** k;
    return (
      lib(165, 36, '8 Q', bleu) +
      lib(608, 36, n + ' K,V', violet) +
      serie(8, (i) => {
        const a = 78 + i * 35,
          b = 60 + (280 * (Math.floor((i * n) / 8) + 0.5)) / n;
        return ligne(220, a, 558, b, gris, 4) + cadre(119, a - 11, 100, 22, bleu);
      }) +
      serie(n, (i) => cadre(557, 49 + (280 * (i + 0.5)) / n, 100, 22, violet)) +
      lib(400, 370, x * 1024 + t(' jetons · ', ' tokens · ') + fmt(y) + t(' Mio', ' MiB'), rouille, 30)
    );
  },
  locale: (x, k, y, t) =>
    lib(210, 28, t('Fenêtre', 'Window') + ' ' + k) +
    masque(x, k, false) +
    lib(573, 120, t('Paires lues', 'Pairs read')) +
    lib(573, 185, y, bleu) +
    lib(573, 255, t('Sans fenêtre', 'Full causal')) +
    lib(573, 320, (x * (x + 1)) / 2, violet),
  rms: (x, k, y, t) =>
    etapes(
      [x * x, k * k, Math.sqrt((x * x + k * k) / 2 + 1e-5), y],
      ['x²', 'k²', '√(m + ε)', t('Sortie', 'Output')],
    ),
  swiglu: (x, k, _y, t) => evolution('swiglu', t('Sortie selon la commande', 'Output by gate input'), x, k),
  budget: (x, k, _y, t) => duree(x, k, 60, t('Attente', 'Queue'), t('Traitement', 'Processing')),
  partage: (x, k, _y, t) => duree(48 / x, k, 40, t('Calcul', 'Compute'), t('Échange', 'Transfer')),
  echelle: (x, k, _y, t) =>
    evolution('echelle', t('Milliards de jetons à budget fixe', 'Billions of tokens at fixed budget'), x, k),
  dino: (x, k, _y, t) => barres(x, k, t('Élève', 'Student'), t('Enseignant', 'Teacher'), 1),
  sonde: (x, k, _y, t) =>
    evolution('sonde', t('Marge selon la force du trait', 'Margin by line strength'), x, k),
  lora: (x, k, _y, t) =>
    lib(178, 52, 'W · ' + k + ' × ' + k) +
    cadre(68, 92, 220, 220, bleu) +
    lib(336, 202, '+') +
    cadre(392, 92, (150 * x) / k, 150, violet) +
    cadre(595, 92, 150, (150 * x) / k, rouille) +
    lib(471, 52, 'B', violet) +
    lib(668, 52, 'A', rouille) +
    lib(178, 355, t('Gelée', 'Frozen'), bleu) +
    lib(550, 302, k + ' × ' + x + ' + ' + x + ' × ' + k, rouille) +
    lib(550, 350, t('Poids · ', 'Weights · ') + 2 * k * x),
  tabcat: (x, k, y, t) => poids(t('Modèle', 'Type'), t('Régime', 'Load'), x, k, 2, y),
  fttab: (x, k, _y, t) =>
    evolution('fttab', t('Écart à la référence par 10 °C', 'Gap from reference per 10°C'), x, k),
  tabpfn: (x, k, _y, t) =>
    lib(400, 50, t('10 jours observés', '10 observed days')) +
    serie(10, (i) => cadre(64 + i * 68, 94, 58, 58, i < x ? rouille : bleu)) +
    lib(400, 201, t('Ajouts fictifs par classe', 'Added counts by class')) +
    serie(k, (i) => cadre(64 + i * 68, 248, 58, 58, rouille) + cadre(678 - i * 68, 248, 58, 58, bleu)) +
    lib(400, 361, x + k + ' / ' + (10 + 2 * k), rouille),
  chronos: (x, k, _y, t) => evolution('chronos', t('Classe selon l’amplitude', 'Bin by amplitude'), x, k),
  timesfm: (x, k, y, t) =>
    lib(400, 51, t('Une case par heure', 'One cell per hour')) +
    serie(y * k, (i) =>
      cadre(
        49 + (i % 12) * 59,
        99 + Math.floor(i / 12) * 49,
        52,
        40,
        i >= x ? pale : Math.floor(i / k) % 2 ? bleu : violet,
      ),
    ) +
    lib(400, 365, t('Blocs · ', 'Patches · ') + y),
  chronosdeux: (x, k, y, t) => poids(t('Planning', 'Schedule'), t('Passé', 'History'), x, k, 2, y),
  dual: (x, k, y, t) => etapes([x, k, y], ['A', 'B', t('Avance', 'Lead')]),
  croisee: (x, k, y, t) =>
    lib(400, 55, t('Un mot lit deux régions', 'One word reads two regions')) +
    lib(200, 122, t('Pièce', 'Part') + ' · ' + fmt(x), bleu) +
    lib(600, 122, t('Fond', 'Background') + ' · ' + fmt(k), violet) +
    bande(80, 186, 640, y) +
    lib(200, 298, fmt(100 * y) + ' %', bleu) +
    lib(600, 298, fmt(100 * (1 - y)) + ' %', violet),
  llava: (x, k, y, t) =>
    grille(48, 64, x, x, 280 / x, () => bleu, 1) +
    lib(188, 365, x * x + t(' tuiles', ' patches'), bleu, 29) +
    lib(570, 108, '+ ' + k + t(' texte', ' text'), violet) +
    lib(570, 190, x * x + k + ' × ' + (x * x + k)) +
    lib(570, 275, y, rouille),
  vla: (x, k, _y, t) => evolution('vla', t('Commande verticale (cm)', 'Vertical command (cm)'), x, k),
  policydiff: (x, k, _y, t) =>
    evolution('policydiff', t('Erreur après x corrections', 'Error after x corrections'), x, k),
  pizero: (x, k, _y, t) =>
    evolution('pizero', t('Proposition après x étapes', 'Proposal after x steps'), x, k),
  wam: (x, k, _y, t) =>
    barres(
      x,
      k,
      t('Avec prévision sur 20', 'With prediction out of 20'),
      t('Action directe sur 20', 'Direct action out of 20'),
      20,
    ),
} satisfies Record<string, Vue>;
