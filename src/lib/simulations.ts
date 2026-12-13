import type { Langue } from './libelles';

export const simulations = ['seuil', 'cadres', 'erreurs', 'classement', 'latence'] as const;
export type Simulation = (typeof simulations)[number];

export const reglages = {
  seuil: {
    min: 80, max: 100, debut: 90, fr: 'Précision minimale (%)', en: 'Minimum precision (%)',
    but: {
      fr: 'Quel réglage retrouve le plus de fissures ? Les barres indiquent le rappel R. Les hachures signalent une précision P insuffisante.',
      en: 'Which setting finds the most cracks? Bars show recall R. Stripes indicate that precision P is too low.',
    },
  },
  cadres: {
    min: 0, max: 3, debut: 1, fr: 'Décalage en colonnes', en: 'Offset in columns',
    but: {
      fr: 'Le cadre en pointillé est la prédiction. Compte les cases communes aux deux cadres, puis celles couvertes par au moins un cadre.',
      en: 'The dashed box is the prediction. Count cells in both boxes, then cells in at least one box.',
    },
  },
  erreurs: {
    min: 0, max: 60, debut: 6, fr: 'Troisième écart (m)', en: 'Third absolute error (m)',
    but: {
      fr: 'Les deux premiers écarts restent à 1 et 2 m. Si le troisième passe de 6 à 60 m, quelle mesure augmente le plus ?',
      en: 'The first two errors stay at 1 and 2 m. If the third rises from 6 to 60 m, which measure increases more?',
    },
  },
  classement: {
    min: 0, max: 1, debut: 0, fr: 'Inverser les documents', en: 'Swap documents',
    but: {
      fr: 'Un document rapporte 1 point, l’autre 3. Le deuxième rang réduit le gain. Quel document placer en tête ?',
      en: 'One document earns 1 point and the other 3. Second place reduces the gain. Which document should come first?',
    },
  },
  latence: {
    min: 0, max: 10, debut: 5, fr: 'Requêtes à 800 ms sur 100', en: 'Requests taking 800 ms out of 100',
    but: {
      fr: 'Dans ce lot, chaque réponse prend 200 ou 800 ms. Combien de réponses lentes peut-on avoir tout en gardant un p95 de 200 ms ?',
      en: 'Each response takes either 200 or 800 ms. How many slow responses can we allow while keeping p95 at 200 ms?',
    },
  },
} satisfies Record<Simulation, { min: number; max: number; debut: number; fr: string; en: string; but: Record<Langue, string> }>;

interface Ligne {
  texte: string;
  largeur: number; // pourcentage de l’échelle commune
  debut?: number;
  secondaire?: boolean;
}

export function simuler(type: Simulation, valeur: number, langue: Langue): { lignes: Ligne[]; bilan: string; lecture: string } {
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
        lecture: meilleur
          ? (fr ? 'Précision du réglage retenu' : 'Precision of the selected setting') + ' · ' + meilleur.precision + ' % ≥ ' + valeur + ' %'
          : fr ? 'Même A, le plus précis, plafonne à 98 %.' : 'Even A, the most precise setting, reaches only 98%.',
      };
    }
    case 'cadres': {
      // Deux rectangles de trois colonnes et deux lignes.
      const commun = (3 - valeur) * 2;
      const union = 12 - commun;
      return {
        lignes: [],
        bilan: 'IoU = ' + commun + '/' + union + ' = ' + nombre(commun / union),
        lecture: fr
          ? 'Pour éviter de compter deux fois la zone commune, retire ' + commun + ' des 12 cases des deux cadres.'
          : 'To avoid counting the overlap twice, subtract ' + commun + ' from the 12 cells in the two boxes.',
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
        lecture: fr
          ? 'Le troisième écart ajoute ' + valeur + ' m à la somme des écarts et ' + (valeur ** 2) + ' m² à la somme des carrés.'
          : 'The third error adds ' + valeur + ' m to the sum of absolute errors and ' + (valeur ** 2) + ' m² to the sum of squares.',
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
        bilan: 'DCG ≈ ' + nombre(dcg, 3) + (valeur ? ' · NDCG = 1' : ' · NDCG ≈ ' + nombre(dcg / ideal, 3)),
        lecture: fr
          ? 'Le gain de ' + b + ' au deuxième rang ne rapporte que ' + nombre(b / Math.log2(3), 3) + '. Le meilleur ordre donne ' + nombre(ideal, 3) + '.'
          : 'The gain of ' + b + ' in second place contributes only ' + nombre(b / Math.log2(3), 3) + '. The best order gives ' + nombre(ideal, 3) + '.',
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
        lecture: rapides >= 95
          ? fr ? 'Les 95 premières réponses triées sont toutes rapides.' : 'All of the first 95 sorted responses are fast.'
          : fr ? 'Avec moins de 95 réponses rapides, la 95ᵉ est lente.' : 'With fewer than 95 fast responses, the 95th is slow.',
      };
    }
  }
}
