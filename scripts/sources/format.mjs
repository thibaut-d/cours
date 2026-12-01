// Classement du format d'une fiche d'après ses dimensions (et son nom pour distinguer A4 et A5).

const MOT_A5 = /(^|[^A-Za-z0-9])A5([^A-Za-z0-9]|$)/;

export function classerFormat({ largeur, hauteur, nom }) {
  if (!largeur || !hauteur) return 'autre';
  const r = hauteur / largeur;
  if (r >= 1.35 && r <= 1.48) {
    const estA5 = (largeur === 1748 && hauteur === 2480) || MOT_A5.test(nom ?? '');
    return estA5 ? 'A5-portrait' : 'A4-portrait';
  }
  if (r >= 0.52 && r <= 0.6) return '16:9';
  if (r >= 0.9 && r <= 1.1) return 'carré';
  if (r > 1.6) return 'mobile';
  return 'autre';
}
