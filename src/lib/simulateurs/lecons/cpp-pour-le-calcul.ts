import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';
import { cache } from './mesurer-la-performance.ts';

/** Côté de la grille, lignes gardées par le cache miniature, nombres décrivant un nœud. */
export const COTE = 16, CACHE = 8, CHAMPS = 4;

/**
 * Parcours d’une grille dont chaque nœud porte quatre nombres. `struct` : les quatre côte à côte ; sinon, quatre tableaux.
 * Rend, pour chaque nœud lu, sa place et le nombre de lignes de cache qu’il a fallu charger.
 */
export function parcourirNoeuds(struct: boolean, colonnes: boolean, champs: number, n = COTE, m = CACHE) {
  const lire = cache(m), sortie: { i: number; j: number; chargees: number }[] = [];
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      const [i, j] = colonnes ? [b, a] : [a, b];
      let chargees = 0;
      for (let c = 0; c < champs; c++) if (lire(struct ? CHAMPS * (i * n + j) + c : c * n * n + i * n + j)) chargees++;
      sortie.push({ i, j, chargees });
    }
  return sortie;
}
export const total = (l: { chargees: number }[]) => l.reduce((s, x) => s + x.chargees, 0);

function calculer(struct: boolean, colonnes: boolean, champs: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number) => nombre(v, langue, 0);
  const noeuds = parcourirNoeuds(struct, colonnes, champs);
  const compte = (t: number) => total(noeuds.slice(0, (t + 1) * COTE));
  const rangement = fr ? (struct ? 'Un struct par nœud' : 'Quatre tableaux séparés') : struct ? 'One struct per node' : 'Four separate arrays';
  const ordre = fr ? (colonnes ? 'colonne par colonne' : 'ligne par ligne') : colonnes ? 'column by column' : 'row by row';
  const lus = fr ? (champs === 1 ? 'T seul' : 'les quatre nombres') : champs === 1 ? 'T only' : 'all four numbers';
  return {
    images: COTE,
    dessin: (t) => {
      const fait = t + 1, [x, y] = colonnes ? [fait, COTE] : [COTE, fait];
      return {
        x: { min: 0, max: COTE, pas: 4, nom: fr ? 'colonne j' : 'column j' },
        y: { min: 0, max: COTE, pas: 4, nom: fr ? 'ligne i (0 en bas)' : 'row i (0 at the bottom)' },
        series: [
          { nom: fr ? 'nœuds déjà lus' : 'nodes already read', genre: 'aire', points: [{ x: 0, y: 0 }, { x, y: 0 }, { x, y }, { x: 0, y }] },
          { nom: fr ? 'nœud qui a fait charger de la mémoire' : 'node that made memory load', genre: 'points', points: noeuds.slice(0, fait * COTE).filter((k) => k.chargees).map(({ i, j }) => ({ x: j + 0.5, y: i + 0.5 })) },
        ],
      };
    },
    instant: (t) => (fr
      ? `Après ${e((t + 1) * COTE)} nœuds sur 256 : ${e(compte(t))} lignes de cache chargées.`
      : `After ${e((t + 1) * COTE)} nodes out of 256: ${e(compte(t))} cache lines loaded.`),
    bilan: fr
      ? `${rangement}, ${ordre}, ${lus} : ${e(total(noeuds))} lignes de cache chargées.`
      : `${rangement}, ${ordre}, ${lus}: ${e(total(noeuds))} cache lines loaded.`,
  };
}

const definitions: Record<string, Definition> = {
  'rangement-des-noeuds': {
    titre: { fr: 'Quatre tableaux, ou un struct par nœud ?', en: 'Four arrays, or one struct per node?' },
    reglages: {
      rangement: {
        nom: { fr: 'Rangement', en: 'Layout' },
        choix: [
          { valeur: 0, nom: { fr: 'quatre tableaux', en: 'four arrays' } },
          { valeur: 1, nom: { fr: 'un struct par nœud', en: 'one struct per node' } },
        ],
        defaut: 0,
      },
      ordre: {
        nom: { fr: 'Ordre des boucles', en: 'Order of the loops' },
        choix: [
          { valeur: 0, nom: { fr: 'ligne par ligne', en: 'row by row' } },
          { valeur: 1, nom: { fr: 'colonne par colonne', en: 'column by column' } },
        ],
        defaut: 0,
      },
      champs: {
        nom: { fr: 'Ce que la boucle lit', en: 'What the loop reads' },
        choix: [
          { valeur: 1, nom: { fr: 'T seul', en: 'T only' } },
          { valeur: 4, nom: { fr: 'les quatre nombres', en: 'all four numbers' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Une grille de 16 × 16 nœuds, quatre nombres par nœud. La boucle suit les lignes et ne lit que T. Avec quatre tableaux séparés, elle charge 32 lignes de cache. On garde la même boucle, mais on range chaque nœud dans un struct. Combien de lignes de cache ?',
        en: 'A grid of 16 × 16 nodes, four numbers per node. The loop follows the rows and reads only T. With four separate arrays, it loads 32 cache lines. We keep the same loop, but store each node in a struct. How many cache lines?',
      },
      choix: [
        { fr: '32 : même boucle, mêmes nombres lus', en: '32: same loop, same numbers read' },
        { fr: '128 : quatre fois plus', en: '128: four times as many' },
        { fr: '256 : une par nœud', en: '256: one per node' },
      ],
      bonne: 1,
      essai: { rangement: 1, ordre: 0, champs: 1 },
      consigne: {
        fr: 'Vérifie : garde « ligne par ligne » et « T seul », et choisis « un struct par nœud ».',
        en: 'Check it: keep “row by row” and “T only”, and choose “one struct per node”.',
      },
      explication: {
        fr: '128, quatre fois plus. Une ligne de cache contient 8 nombres : 8 températures dans un tableau de T, mais seulement 2 nœuds en struct. Les trois autres nombres voyagent pour rien. Essaie ensuite « les quatre nombres » : par lignes, les deux rangements donnent 128. Par colonnes, le struct gagne : 256 contre 1 024.',
        en: '128, four times as many. A cache line holds 8 numbers: 8 temperatures in an array of T, but only 2 nodes as structs. The other three numbers travel for nothing. Then try “all four numbers”: by rows, both layouts give 128. By columns, the struct wins: 256 against 1,024.',
      },
    },
    calculer: (v, langue) => calculer(v['rangement'] === 1, v['ordre'] === 1, v['champs']!, langue),
  },
};
export default definitions;
