import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/**
 * Modèle calé sur nos mesures arrondies (i7-11800H), en nanosecondes par nœud. Code compilé : transport + calcul / voies.
 * `petite` : 100 × 100 nœuds, la plaque tient dans le cache L2 ; `grande` : 4 000 × 4 000, elle n’y tient pas.
 */
export const CALCUL = 1.2, TRANSPORT = [0.4, 3.5], PYTHON = [240, 400], NUMPY = [5, 30];
/** Durée montrée (ns), nœuds montrés. */
export const DUREE = 20, NOEUDS = 40;
export type Programme = 0 | 1 | 2;

export const parNoeud = (programme: Programme, plaque: number, voies: number) =>
  programme === 0 ? PYTHON[plaque]! : programme === 1 ? NUMPY[plaque]! : TRANSPORT[plaque]! + CALCUL / voies;
/** Nœuds entiers terminés après `t` ns. */
export const termines = (ns: number, t: number) => Math.floor(t / ns + 1e-9);

/** Droite partant de zéro, coupée au bord du cadre. */
const droite = (ns: number, t: number) => {
  const x = Math.min(t, NOEUDS * ns);
  return [{ x: 0, y: 0 }, { x, y: x / ns }];
};

function calculer(programme: Programme, plaque: number, voies: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 2) => nombre(v, langue, d);
  const ns = parNoeud(programme, plaque, voies), seul = parNoeud(2, plaque, 1), compile = programme === 2;
  const nom = fr ? ['Boucle Python', 'NumPy, tableaux réutilisés', 'Code compilé'][programme]! : ['Python loop', 'NumPy, arrays reused', 'Compiled code'][programme]!;
  const ou = fr ? ['petite plaque', 'grande plaque'][plaque]! : ['small plate', 'large plate'][plaque]!;
  const large = fr ? (voies === 1 ? 'un double à la fois' : `${voies} doubles à la fois`) : voies === 1 ? 'one double at a time' : `${voies} doubles at a time`;
  const chiffres = compile ? 2 : 0;
  const detail = compile && voies > 1
    ? (fr ? ` Calcul ${e(CALCUL / voies)} ns, transport ${e(TRANSPORT[plaque]!)} ns. C’est ${e(seul / ns, 1)} fois plus vite qu’un double à la fois.`
      : ` Calculation ${e(CALCUL / voies)} ns, transport ${e(TRANSPORT[plaque]!)} ns. That is ${e(seul / ns, 1)} times faster than one double at a time.`)
    : compile ? '' : fr ? ' La largeur SIMD choisie ne règle que le code compilé.' : ' The SIMD width you choose only affects the compiled code.';
  return {
    images: DUREE + 1,
    dessin: (t) => ({
      x: { min: 0, max: DUREE, pas: 5, nom: fr ? 'temps (ns)' : 'time (ns)' },
      y: { min: 0, max: NOEUDS, pas: 10, nom: fr ? 'nœuds terminés' : 'nodes finished' },
      series: [
        ...(compile && voies > 1 ? [{ nom: fr ? `si tout allait ${voies} fois plus vite` : `if everything went ${voies} times faster`, genre: 'second' as const, points: droite(seul / voies, DUREE) }] : []),
        { nom: fr ? 'code compilé, un double à la fois' : 'compiled code, one double at a time', genre: 'reference' as const, points: droite(seul, DUREE) },
        { nom: fr ? 'ton réglage' : 'your setting', genre: 'calcul' as const, points: droite(ns, t) },
      ],
    }),
    instant: (t) => {
      const k = termines(ns, t);
      return fr ? `Après ${e(t, 0)} ns, dans le modèle : ${e(k, 0)} ${k > 1 ? 'nœuds terminés' : 'nœud terminé'}.` : `After ${e(t, 0)} ns, in the model: ${e(k, 0)} ${k === 1 ? 'node' : 'nodes'} finished.`;
    },
    bilan: fr
      ? `${nom}, ${ou}${compile ? `, ${large}` : ''} : ${e(ns, chiffres)} ns par nœud dans le modèle.${detail}`
      : `${nom}, ${ou}${compile ? `, ${large}` : ''}: ${e(ns, chiffres)} ns per node in the model.${detail}`,
  };
}

const definitions: Record<string, Definition> = {
  'gain-reel-simd': {
    titre: { fr: 'Huit nombres à la fois : quel gain ?', en: 'Eight numbers at a time: what gain?' },
    reglages: {
      programme: {
        nom: { fr: 'Programme', en: 'Program' },
        choix: [
          { valeur: 0, nom: { fr: 'boucle Python', en: 'Python loop' } },
          { valeur: 1, nom: { fr: 'NumPy, tableaux réutilisés', en: 'NumPy, arrays reused' } },
          { valeur: 2, nom: { fr: 'compilé (Numba ou C++)', en: 'compiled (Numba or C++)' } },
        ],
        defaut: 2,
      },
      voies: { nom: { fr: 'Doubles par instruction', en: 'Doubles per instruction' }, choix: choix([1, 2, 4, 8], ''), defaut: 1 },
      plaque: {
        nom: { fr: 'Plaque', en: 'Plate' },
        choix: [
          { valeur: 0, nom: { fr: '100 × 100, tient dans le cache', en: '100 × 100, fits in the cache' } },
          { valeur: 1, nom: { fr: '4 000 × 4 000, trop grande', en: '4,000 × 4,000, too large' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Une plaque de 4 000 × 4 000 nœuds, trop grande pour le cache. Le code compilé traite un double à la fois : 4,70 ns par nœud. On passe à huit doubles par instruction. Combien de temps par nœud ?',
        en: 'A plate of 4,000 × 4,000 nodes, too large for the cache. The compiled code handles one double at a time: 4.70 ns per node. We move to eight doubles per instruction. How long per node?',
      },
      choix: [
        { fr: '0,59 ns : huit fois moins', en: '0.59 ns: eight times less' },
        { fr: '2,35 ns : deux fois moins', en: '2.35 ns: half as long' },
        { fr: '3,65 ns : à peine moins', en: '3.65 ns: barely less' },
      ],
      bonne: 2,
      essai: { programme: 2, voies: 8, plaque: 1 },
      consigne: {
        fr: 'Vérifie : garde le code compilé et la grande plaque, et choisis 8 doubles par instruction.',
        en: 'Check it: keep the compiled code and the large plate, and choose 8 doubles per instruction.',
      },
      explication: {
        fr: '3,65 ns, soit 1,3 fois plus vite seulement. Huit voies raccourcissent le calcul, à 0,15 ns. Le transport des nombres depuis la mémoire reste à 3,50 ns. Essaie ensuite la petite plaque, déjà dans le cache : le gain monte à 2,9 fois.',
        en: '3.65 ns, only 1.3 times faster. Eight lanes shorten the calculation, to 0.15 ns. Transporting the numbers from memory still takes 3.50 ns. Then try the small plate, already in the cache: the gain rises to 2.9 times.',
      },
    },
    calculer: (v, langue) => calculer(v['programme'] as Programme, v['plaque']!, v['voies']!, langue),
  },
};
export default definitions;
