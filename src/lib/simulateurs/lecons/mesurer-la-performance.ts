import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Bilingue, type Definition, type Resultat } from '../types.ts';

/** Nombres de 8 octets dans une ligne de cache de 64 octets. */
export const PAR_LIGNE = 8;

/**
 * Cache simplifié : `m` lignes. Quand il n’y a plus de place, la ligne utilisée il y a le plus longtemps sort.
 * `voies` : places permises pour une ligne ; égal à `m`, une ligne se met n’importe où.
 * Rend une fonction : place d’un nombre en mémoire → vrai si sa ligne manquait (défaut de cache).
 */
export function cache(m: number, voies = m) {
  const ensembles = Array.from({ length: m / voies }, () => new Set<number>());
  return (place: number): boolean => {
    const ligne = Math.floor(place / PAR_LIGNE);
    const c = ensembles[ligne % ensembles.length]!;
    const absente = !c.delete(ligne);
    if (absente && c.size === voies) c.delete(c.values().next().value!); // un Set garde l’ordre d’ajout
    c.add(ligne);
    return absente;
  };
}

/** Lecture d’une matrice n × n rangée ligne par ligne : pour chaque lecture, [i, j, défaut ?]. */
export function parcourir(n: number, colonnes: boolean, m: number): [number, number, boolean][] {
  const lire = cache(m), sortie: [number, number, boolean][] = [];
  for (let a = 0; a < n; a++)
    for (let c = 0; c < n; c++) {
      const [i, j] = colonnes ? [c, a] : [a, c];
      sortie.push([i, j, lire(i * n + j)]);
    }
  return sortie;
}

/** B = Aᵀ par blocs de b × b, B rangée juste après A. `suivi` : défauts cumulés, tous les `n * n / 32` nombres copiés. */
export function transposer(n: number, b: number, m: number) {
  const lire = cache(m), suivi: Point[] = [{ x: 0, y: 0 }];
  let defauts = 0, copies = 0;
  for (let i0 = 0; i0 < n; i0 += b)
    for (let j0 = 0; j0 < n; j0 += b)
      for (let i = i0; i < i0 + b; i++)
        for (let j = j0; j < j0 + b; j++) {
          if (lire(i * n + j)) defauts++;
          if (lire(n * n + j * n + i)) defauts++;
          if (++copies % ((n * n) / 32) === 0) suivi.push({ x: copies, y: defauts });
        }
  return { defauts, suivi };
}

/** C = C + A @ B par blocs, matrices rangées l’une après l’autre. */
export function multiplier(n: number, b: number, m: number) {
  const lire = cache(m);
  let defauts = 0;
  const voir = (p: number) => { if (lire(p)) defauts++; };
  for (let i0 = 0; i0 < n; i0 += b)
    for (let j0 = 0; j0 < n; j0 += b)
      for (let k0 = 0; k0 < n; k0 += b)
        for (let i = i0; i < i0 + b; i++)
          for (let j = j0; j < j0 + b; j++) {
            voir(2 * n * n + i * n + j);
            for (let k = k0; k < k0 + b; k++) { voir(i * n + k); voir(n * n + k * n + j); }
          }
  return defauts;
}

/** Le toit : opérations par seconde au plus, pour une intensité en opérations par octet. */
export const PMAX = 100e9, DEBIT = 20e9;
export const toit = (I: number) => Math.min(PMAX, I * DEBIT);

const CACHE = 8;
function calculerParcours(sens: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr', colonnes = sens === 1, e = (v: number) => nombre(v, langue, 0);
  const lectures = parcourir(n, colonnes, CACHE);
  const compte = (k: number) => lectures.slice(0, k).filter(([, , d]) => d).length;
  const total = compte(n * n);
  return {
    images: n,
    dessin: (t) => {
      const lus = t + 1, [x, y] = colonnes ? [lus, n] : [n, lus];
      return {
        x: { min: 0, max: n, pas: n / 4, nom: fr ? 'colonne' : 'column' },
        y: { min: 0, max: n, pas: n / 4, nom: fr ? 'ligne de la matrice (0 en bas)' : 'row of the matrix (0 at the bottom)' },
        series: [
          { nom: fr ? 'déjà lu' : 'already read', genre: 'aire', points: [{ x: 0, y: 0 }, { x, y: 0 }, { x, y }, { x: 0, y }] },
          { nom: fr ? 'défaut de cache' : 'cache miss', genre: 'points', points: lectures.slice(0, lus * n).filter(([, , d]) => d).map(([i, j]) => ({ x: j + 0.5, y: i + 0.5 })) },
        ],
      };
    },
    instant: (t) => {
      const k = (t + 1) * n, s = t > 0 ? 's' : '';
      return fr
        ? `Après ${t + 1} ${colonnes ? 'colonne' : 'ligne'}${s} : ${e(k)} lectures, ${e(compte(k))} défaut${compte(k) > 1 ? 's' : ''}.`
        : `After ${t + 1} ${colonnes ? 'column' : 'row'}${s}: ${e(k)} reads, ${e(compte(k))} miss${compte(k) > 1 ? 'es' : ''}.`;
    },
    bilan: fr
      ? `Matrice de ${n} × ${n}, lue ${colonnes ? 'colonne par colonne' : 'ligne par ligne'} : ${e(n * n)} lectures, ${e(total)} défauts.`
      : `Matrix of ${n} × ${n}, read ${colonnes ? 'column by column' : 'row by row'}: ${e(n * n)} reads, ${e(total)} misses.`,
  };
}

const COTE = 64;
function calculerBlocs(b: number, m: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number) => nombre(v, langue, 0), seul = b === COTE;
  const sans = transposer(COTE, COTE, m), avec = transposer(COTE, b, m);
  const nom = fr ? 'sans bloc' : 'no blocks';
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 4096, pas: 1000, nom: fr ? 'nombres copiés' : 'numbers copied' },
      y: { min: 0, max: 5000, pas: 1000, nom: fr ? 'défauts de cache' : 'cache misses' },
      series: [
        ...(seul ? [] : [{ nom, genre: 'reference' as const, points: sans.suivi }]),
        { nom: seul ? nom : fr ? `blocs de ${b} × ${b}` : `blocks of ${b} × ${b}`, genre: 'calcul', points: avec.suivi },
      ],
    }),
    instant: () => (fr ? `Matrice de 64 × 64 nombres, cache de ${m} lignes.` : `Matrix of 64 × 64 numbers, cache of ${m} lines.`),
    bilan: seul
      ? fr ? `Sans bloc : ${e(sans.defauts)} défauts.` : `Without blocks: ${e(sans.defauts)} misses.`
      : fr
        ? `Avec des blocs de ${b} × ${b} : ${e(avec.defauts)} défauts. Sans bloc : ${e(sans.defauts)}.`
        : `With blocks of ${b} × ${b}: ${e(avec.defauts)} misses. Without blocks: ${e(sans.defauts)}.`,
  };
}

const carre = (n: number): Bilingue => ({ fr: `${n} × ${n}`, en: `${n} × ${n}` });
const definitions: Record<string, Definition> = {
  'sens-de-parcours': {
    titre: { fr: 'Lire une matrice dans un sens ou dans l’autre', en: 'Read a matrix one way or the other' },
    reglages: {
      sens: {
        nom: { fr: 'Sens de lecture', en: 'Reading order' },
        choix: [
          { valeur: 0, nom: { fr: 'ligne par ligne', en: 'row by row' } },
          { valeur: 1, nom: { fr: 'colonne par colonne', en: 'column by column' } },
        ],
        defaut: 0,
      },
      n: { nom: { fr: 'Taille de la matrice', en: 'Size of the matrix' }, choix: [8, 16, 24].map((valeur) => ({ valeur, nom: carre(valeur) })), defaut: 16 },
    },
    prediction: {
      question: {
        fr: 'Une matrice de 16 × 16 est rangée ligne par ligne. Le cache garde 8 lignes de cache, de 8 nombres chacune. Lue ligne par ligne, la matrice donne 32 défauts pour 256 lectures. Et colonne par colonne ?',
        en: 'A 16 × 16 matrix is stored row by row. The cache holds 8 cache lines, of 8 numbers each. Read row by row, the matrix gives 32 misses for 256 reads. And column by column?',
      },
      choix: [
        { fr: '32 défauts : ce sont les mêmes nombres', en: '32 misses: they are the same numbers' },
        { fr: '64 défauts : deux fois plus', en: '64 misses: twice as many' },
        { fr: '256 défauts : un à chaque lecture', en: '256 misses: one at every read' },
      ],
      bonne: 2,
      essai: { sens: 1, n: 16 },
      consigne: { fr: 'Vérifie : garde 16 × 16 et choisis « colonne par colonne ».', en: 'Check it: keep 16 × 16 and choose “column by column”.' },
      explication: {
        fr: '256 défauts pour 256 lectures : huit fois plus que ligne par ligne. Une colonne touche 16 lignes de cache, et le cache n’en garde que 8. Chaque ligne sort donc avant de resservir. Essaie maintenant la matrice 8 × 8 : 8 défauts dans les deux sens.',
        en: '256 misses for 256 reads: eight times as many as row by row. One column touches 16 cache lines, and the cache holds only 8. So each line leaves before it is used again. Now try the 8 × 8 matrix: 8 misses either way.',
      },
    },
    calculer: (v, langue) => calculerParcours(v['sens']!, v['n']!, langue),
  },
  'bloc-et-cache': {
    titre: { fr: 'Choisis la taille du bloc', en: 'Choose the block size' },
    reglages: {
      bloc: { nom: { fr: 'Taille du bloc', en: 'Block size' }, choix: [4, 8, 16, 32].map((valeur) => ({ valeur, nom: carre(valeur) })).concat({ valeur: COTE, nom: { fr: 'sans bloc', en: 'no blocks' } }), defaut: 16 },
      cache: { nom: { fr: 'Taille du cache', en: 'Cache size' }, choix: [16, 32, 64].map((valeur) => ({ valeur, nom: { fr: `${valeur} lignes`, en: `${valeur} lines` } })), defaut: 32 },
    },
    prediction: {
      question: {
        fr: 'On transpose une matrice de 64 × 64, avec un cache de 32 lignes. Des blocs de 16 × 16 font tomber les défauts de 4 608 à 1 024. Et des blocs plus grands, de 32 × 32 ?',
        en: 'We transpose a 64 × 64 matrix, with a cache of 32 lines. Blocks of 16 × 16 bring the misses down from 4,608 to 1,024. What about larger blocks, of 32 × 32?',
      },
      choix: [
        { fr: '512 défauts : deux fois moins', en: '512 misses: half as many' },
        { fr: '1 024 défauts : comme avec 16 × 16', en: '1,024 misses: as with 16 × 16' },
        { fr: '4 608 défauts : comme sans bloc', en: '4,608 misses: as without blocks' },
      ],
      bonne: 2,
      essai: { bloc: 32, cache: 32 },
      consigne: { fr: 'Vérifie : garde le cache de 32 lignes et choisis des blocs de 32 × 32.', en: 'Check it: keep the cache of 32 lines and choose blocks of 32 × 32.' },
      explication: {
        fr: '4 608 défauts : le bloc ne sert plus à rien. Il touche 32 lignes de cache de B, et il faut encore de la place pour A. Tout ne tient plus. Passe à un cache de 64 lignes : le même bloc ne donne plus que 1 024 défauts.',
        en: '4,608 misses: the block no longer helps at all. It touches 32 cache lines of B, and A needs room too. Not everything fits any more. Switch to a cache of 64 lines: the same block now gives only 1,024 misses.',
      },
    },
    calculer: (v, langue) => calculerBlocs(v['bloc']!, v['cache']!, langue),
  },
};
export default definitions;
