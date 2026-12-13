import type { Langue } from './libelles';

export const simulations = ['seuil', 'cadres', 'erreurs', 'classement', 'latence'] as const;
export type Simulation = (typeof simulations)[number];

export const reglages = {
  seuil: { min: 80, max: 100, debut: 90, fr: 'Précision minimale (%)', en: 'Minimum precision (%)' },
  cadres: { min: 0, max: 3, debut: 1, fr: 'Décalage en colonnes', en: 'Offset in columns' },
  erreurs: { min: 0, max: 60, debut: 6, fr: 'Troisième écart (m)', en: 'Third absolute error (m)' },
  classement: { min: 0, max: 1, debut: 0, fr: 'Inverser les documents', en: 'Swap documents' },
  latence: { min: 0, max: 10, debut: 5, fr: 'Requêtes à 800 ms sur 100', en: 'Requests taking 800 ms out of 100' },
} satisfies Record<Simulation, { min: number; max: number; debut: number; fr: string; en: string }>;

interface Ligne {
  texte: string;
  largeur: number; // pourcentage de l’échelle commune
  debut?: number;
  secondaire?: boolean;
}

export function simuler(type: Simulation, valeur: number, langue: Langue): { lignes: Ligne[]; bilan: string } {
  const fr = langue === 'fr';
  const nombre = (x: number, chiffres = 2) => x.toLocaleString(langue, { maximumFractionDigits: chiffres });
  switch (type) {
    case 'seuil': {
      const points = [
        { nom: 'A', precision: 98, rappel: 40 },
        { nom: 'B', precision: 92, rappel: 70 },
        { nom: 'C', precision: 83, rappel: 89 },
      ];
      const meilleur = points.filter(p => p.precision >= valeur).sort((a, b) => b.rappel - a.rappel)[0];
      return {
        lignes: points.map(p => ({
          texte: p.nom + ' · P ' + p.precision + ' % · R ' + p.rappel + ' %',
          largeur: p.rappel, secondaire: p.precision < valeur,
        })),
        bilan: meilleur
          ? meilleur.nom + (fr ? ' · rappel ' : ' · recall ') + meilleur.rappel + ' %'
          : fr ? 'Aucun réglage admissible' : 'No eligible setting',
      };
    }
    case 'cadres': {
      // Deux rectangles de trois colonnes et deux lignes.
      const commun = (3 - valeur) * 2;
      const union = 12 - commun;
      return {
        lignes: [],
        bilan: 'IoU = ' + commun + '/' + union + ' = ' + nombre(commun / union),
      };
    }
    case 'erreurs': {
      const mae = (1 + 2 + valeur) / 3;
      const rmse = Math.sqrt((1 + 4 + valeur ** 2) / 3);
      return {
        lignes: [
          { texte: 'MAE · ' + nombre(mae) + ' m', largeur: mae / 35 * 100 },
          { texte: 'RMSE · ' + nombre(rmse) + ' m', largeur: rmse / 35 * 100, secondaire: true },
        ],
        bilan: (fr ? 'Écarts' : 'Absolute errors') + ' · 1 m, 2 m, ' + valeur + ' m',
      };
    }
    case 'classement': {
      const [a, b] = valeur ? [3, 1] : [1, 3];
      const dcg = a + b / Math.log2(3);
      const ideal = 3 + 1 / Math.log2(3);
      return {
        lignes: [a, b].map((gain, i) => ({
          texte: (fr ? 'Rang ' : 'Rank ') + (i + 1) + ' · ' + gain + ' / log₂(' + (i + 2) + ')',
          largeur: gain / Math.log2(i + 2) / 3 * 100, secondaire: gain === 1,
        })),
        bilan: 'DCG = ' + nombre(dcg, 3) + ' · NDCG = ' + nombre(dcg / ideal, 3),
      };
    }
    case 'latence': {
      // Deux temps possibles, rang supérieur sur 100 requêtes triées.
      const rapides = 100 - valeur;
      return {
        lignes: [
          { texte: rapides + ' × 200 ms', largeur: rapides },
          { texte: valeur + ' × 800 ms', largeur: valeur, debut: rapides, secondaire: true },
        ],
        bilan: (fr ? 'Rang 95' : 'Rank 95') + ' · p95 = ' + (rapides >= 95 ? 200 : 800) + ' ms',
      };
    }
  }
}
