import type { Langue } from '../../libelles.ts';
import { choix, type Definition, type Resultat } from '../types.ts';

/** Pièce chauffée, pas d’une heure : T ← 0,9 T + 0,5 + 2,5 P (kW), moins une fuite `b`·(T − 5)^1,5 si la fenêtre est entrouverte. */
export const HEURES = 24;
/** Électricité, en centimes par kW² : 5 pendant 7 heures de nuit (dès 22 h), 20 ensuite. */
export const tarif = (k: number) => (k < 7 ? 5 : 20);
export function temperatures(P: number[], b = 0): number[] {
  const T = [20];
  for (const p of P) {
    const t = T.at(-1)!;
    T.push(0.9 * t + 0.5 + 2.5 * p - b * (t - 5) ** 1.5);
  }
  return T;
}
/** Score en centimes : électricité et inconfort 4·(T − 20)² à chaque heure. */
export const score = (P: number[], b = 0) =>
  P.reduce((s, p, k) => s + tarif(k) * p * p, 0) + temperatures(P, b).slice(1).reduce((s, t) => s + 4 * (t - 20) ** 2, 0);
/** Adjoints μ₁ … μ₂₄ : `directe[k]` est la pente directe en T[k]. `fuite` = 1,5 b pour un retour juste. */
export function adjoints(T: number[], directe: number[], fuite = 0): number[] {
  const mu: number[] = Array(HEURES + 2).fill(0);
  for (let k = HEURES; k > 0; k--) mu[k] = directe[k]! + (k < HEURES ? (0.9 - fuite * Math.sqrt(T[k]! - 5)) * mu[k + 1]! : 0);
  return mu;
}
export function gradient(P: number[], b = 0, fuite = 1.5 * b) {
  const T = temperatures(P, b);
  const mu = adjoints(T, T.map((t) => 8 * (t - 20)), fuite);
  return { mu, g: P.map((p, k) => 2 * tarif(k) * p + 2.5 * mu[k + 1]!) };
}

/** Rectangle qui couvre les colonnes 1 à `colonnes` et les lignes 1 à `lignes`. */
const cadre = (colonnes: number, lignes: number) =>
  [[0.5, 0.5], [colonnes + 0.5, 0.5], [colonnes + 0.5, lignes + 0.5], [0.5, lignes + 0.5]].map(([x, y]) => ({ x: x!, y: y! }));
const axe = (n: number, nom: string) => ({ min: 0.5, max: n + 0.5, pas: n > 12 ? 4 : n > 3 ? 2 : 1, debut: n > 12 ? 4 : n > 3 ? 2 : 1, nom });

function remplir(n: number, m: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const images = Math.max(n, m) + 1;
  const s = (v: number, mot: string) => `${v} ${mot}${v === 1 ? '' : 's'}`;
  const es = (v: number) => `${v} pass${v === 1 ? '' : 'es'}`;
  return {
    images,
    dessin: (i) => {
      const [col, lig] = [Math.min(i, n), Math.min(i, m)];
      const cases = Array.from({ length: lig }, (_, y) => Array.from({ length: n }, (_, x) => ({ x: x + 1, y: y + 1 }))).flat();
      return {
        x: axe(n, fr ? 'entrée (une colonne chacune)' : 'input (one column each)'),
        y: axe(m, fr ? 'sortie (une ligne chacune)' : 'output (one row each)'),
        series: [
          { nom: fr ? 'cases remplies par le mode direct' : 'cells filled by forward mode', genre: 'aire', points: col ? cadre(col, m) : [] },
          { nom: fr ? 'toute la jacobienne' : 'the whole Jacobian', genre: 'second', points: [...cadre(n, m), { x: 0.5, y: 0.5 }] },
          { nom: fr ? 'cases remplies par le mode inverse' : 'cells filled by reverse mode', genre: 'points', points: cases },
        ],
      };
    },
    instant: (i) => {
      const [col, lig] = [Math.min(i, n), Math.min(i, m)];
      if (!i) return fr ? 'Avant le premier passage, aucune case n’est remplie.' : 'Before the first pass, no cell is filled.';
      return fr
        ? `Au tour ${i}. Mode direct : ${s(col, 'colonne')} sur ${n}${col === n ? ', fini' : ''}. Mode inverse : ${s(lig, 'ligne')} sur ${m}${lig === m ? ', fini' : ''}.`
        : `Round ${i}. Forward mode: ${s(col, 'column')} out of ${n}${col === n ? ', done' : ''}. Reverse mode: ${s(lig, 'row')} out of ${m}${lig === m ? ', done' : ''}.`;
    },
    bilan: fr
      ? `Pour ${s(n, 'entrée')} et ${s(m, 'sortie')} : ${s(n, 'passage')} en mode direct, ${s(m, 'passage')} en mode inverse. ${n === m ? 'Les deux modes sont à égalité.' : `Le mode ${n < m ? 'direct' : 'inverse'} est le moins cher.`} Dans ce modèle, chaque passage coûte autant.`
      : `For ${s(n, 'input')} and ${s(m, 'output')}: ${es(n)} in forward mode, ${es(m)} in reverse mode. ${n === m ? 'The two modes are tied.' : `${n < m ? 'Forward' : 'Reverse'} mode is the cheaper one.`} In this model, every pass costs the same.`,
  };
}

const definitions: Record<string, Definition> = {
  'passages-et-jacobienne': {
    titre: { fr: 'Quel mode finit le premier ?', en: 'Which mode finishes first?' },
    reglages: {
      n: { nom: { fr: 'Entrées : puissances à régler', en: 'Inputs: powers to set' }, choix: choix([1, 3, 12, 24], ''), defaut: 24 },
      m: { nom: { fr: 'Sorties : températures lues', en: 'Outputs: temperatures read' }, choix: choix([1, 3, 12, 24], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Tu règles seulement 3 puissances, une par tranche de 8 h. Tu lis 24 températures, une par heure. Tu veux toutes les dérivées. Quel mode demande le moins de passages ?',
        en: 'You set only 3 powers, one per 8-hour block. You read 24 temperatures, one per hour. You want all the derivatives. Which mode needs fewer passes?',
      },
      choix: [
        { fr: 'Le mode inverse : il donne tout en un passage', en: 'Reverse mode: it gives everything in one pass' },
        { fr: 'Le mode direct', en: 'Forward mode' },
        { fr: 'Les deux autant : il y a 72 dérivées dans les deux cas', en: 'Both the same: there are 72 derivatives either way' },
      ],
      bonne: 1,
      essai: { n: 3, m: 24 },
      consigne: { fr: 'Vérifie : choisis 3 entrées et 24 sorties, puis va jusqu’au bout.', en: 'Check it: choose 3 inputs and 24 outputs, then go to the end.' },
      explication: {
        fr: 'Le mode direct finit en 3 passages, le mode inverse en 24. Un passage direct remplit une colonne : une entrée, toutes les sorties. Un passage inverse remplit une ligne : une sortie, toutes les entrées. Le mode inverse ne donne tout en un passage que s’il y a une seule sortie.',
        en: 'Forward mode finishes in 3 passes, reverse mode in 24. A forward pass fills one column: one input, every output. A reverse pass fills one row: one output, every input. Reverse mode gives everything in one pass only when there is a single output.',
      },
    },
    calculer: (v, langue) => remplir(v['n']!, v['m']!, langue),
  },
};
export default definitions;
