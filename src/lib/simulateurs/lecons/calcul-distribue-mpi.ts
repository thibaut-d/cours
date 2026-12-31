import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/**
 * Modèle d’un pas de la plaque partagée entre `p` processus, un par machine, un seul cœur, échanges l’un après l’autre. Ce n’est pas une mesure.
 * Réseau : latence et débit mesurés par l’université d’État de l’Ohio (HDR100, 2020). Nœud : durées de « Parallélisme sur
 * processeur », un cœur, selon que les deux tableaux du morceau tiennent ou non dans un cache de 24 Mo.
 */
export const LATENCE = 1.15; // µs
export const DEBIT = 12300; // octets par µs, soit 12,3 Go/s
export const CACHE = 24e6; // octets
export const parNoeud = (noeuds: number) => (16 * noeuds <= CACHE ? 0.00039 : 0.0011); // µs
export const BANDES = 0, BLOCS = 1;
export const PROCESSUS = [4, 16, 64, 256];

/** Un morceau du milieu, qui a tous ses voisins : c’est lui qui échange le plus. */
export function pas(m: number, p: number, decoupe: number) {
  const q = Math.sqrt(p), voisins = decoupe === BANDES || q <= 2 ? 2 : 4;
  const bord = decoupe === BANDES ? m : m / q;
  const calcul = ((m * m) / p) * parNoeud((m * m) / p);
  const echange = voisins * (LATENCE + (8 * bord) / DEBIT);
  return { voisins, bord, nombres: voisins * bord, calcul, echange, part: echange / (calcul + echange) };
}

const cadre = (x0: number, x1: number, y0: number, y1: number): Point[] => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }, { x: x0, y: y0 }];
/** Traits de coupe en un seul chemin : il fait l’aller-retour hors de la plaque pour passer d’un trait au suivant. */
function coupes(m: number, n: number, vertical: boolean): Point[] {
  return Array.from({ length: n - 1 }, (_, i) => {
    const v = ((i + 1) * m) / n, bouts = i % 2 ? [m, 0] : [0, m];
    return bouts.map((w) => (vertical ? { x: v, y: w } : { x: w, y: v }));
  }).flat();
}

function calculer(m: number, p: number, decoupe: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d);
  const q = Math.sqrt(p), { voisins, nombres, calcul, echange, part } = pas(m, p, decoupe);
  const [nx, ny] = decoupe === BANDES ? [1, p] : [q, q];
  const i = Math.floor(nx / 2) - (nx > 1 ? 1 : 0), j = Math.floor(ny / 2) - 1, l = m / nx, h = m / ny;
  const [x0, x1, y0, y1] = [i * l, (i + 1) * l, j * h, (j + 1) * h], [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const d = m / 12, fleches: Point[] = [];
  const vers = (x: number, y: number, u: number, v: number) => fleches.push({ x, y }, { x: x + u * d, y: y + v * d });
  if (j > 0) vers(cx, y0, 0, -1);
  if (j < ny - 1) vers(cx, y1, 0, 1);
  if (i > 0) vers(x0, cy, -1, 0);
  if (i < nx - 1) vers(x1, cy, 1, 0);
  const series: Serie[] = [{ nom: fr ? 'un morceau du milieu' : 'one piece in the middle', genre: 'aire', points: cadre(x0, x1, y0, y1) }];
  series.push({ nom: fr ? 'coupes entre les morceaux' : 'cuts between the pieces', genre: 'second', points: coupes(m, ny, false) });
  if (nx > 1) series.push({ nom: '', genre: 'second', points: coupes(m, nx, true) });
  series.push({ nom: '', genre: 'second', points: cadre(0, m, 0, m) });
  series.push({ nom: fr ? 'bords envoyés aux voisins' : 'edges sent to the neighbours', genre: 'fleches', points: fleches });
  const forme = decoupe === BANDES ? (fr ? `${e(p, 0)} bandes` : `${e(p, 0)} strips`) : fr ? `${e(p, 0)} blocs` : `${e(p, 0)} blocks`;
  const pc = e(100 * part, part < 0.01 ? 2 : 1), us = (v: number) => e(v, v < 1000 ? 2 : 0);
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: m, pas: m / 2, nom: fr ? 'colonne' : 'column' },
      y: { min: 0, max: m, pas: m / 2, nom: fr ? 'rangée' : 'row' },
      egal: true,
      series,
    }),
    instant: () => (fr ? `${forme} : ${pc} % du pas passe en échanges, dans le modèle.` : `${forme}: ${pc}% of the step goes into exchanges, in the model.`),
    bilan: fr
      ? `Dans le modèle, le morceau coloré envoie ${e(nombres, 0)} nombres à ${voisins} voisins : ${us(echange)} µs. Il calcule ses nœuds en ${us(calcul)} µs. Les échanges prennent ${pc} % du pas.`
      : `In the model, the coloured piece sends ${e(nombres, 0)} numbers to ${voisins} neighbours: ${us(echange)} µs. It computes its nodes in ${us(calcul)} µs. Exchanges take ${pc}% of the step.`,
  };
}

const definitions: Record<string, Definition> = {
  'part-des-echanges': {
    titre: { fr: 'Bandes ou blocs : quelle part du temps passe en échanges ?', en: 'Strips or blocks: what share of the time goes into exchanges?' },
    reglages: {
      cote: { nom: { fr: 'Nœuds par côté', en: 'Nodes per side' }, choix: choix([1000, 10000], ''), defaut: 1000 },
      processus: { nom: { fr: 'Nombre de processus', en: 'Number of processes' }, choix: choix(PROCESSUS, ''), defaut: 64 },
      decoupe: { nom: { fr: 'Découpage', en: 'Way of cutting' }, choix: [{ valeur: BANDES, nom: { fr: 'bandes', en: 'strips' } }, { valeur: BLOCS, nom: { fr: 'blocs', en: 'blocks' } }], defaut: BANDES },
    },
    prediction: {
      question: {
        fr: 'Une plaque de 1 000 × 1 000 nœuds, 64 processus. En bandes, 37 % du pas passe en échanges. En blocs, chacun envoie 4 fois moins de nombres, mais à 4 voisins au lieu de 2, l’un après l’autre. Quelle part du pas passe alors en échanges ?',
        en: 'A plate of 1,000 × 1,000 nodes, 64 processes. In strips, 37% of the step goes into exchanges. In blocks, each one sends 4 times fewer numbers, but to 4 neighbours instead of 2, one after the other. What share of the step then goes into exchanges?',
      },
      choix: [
        { fr: 'environ 13 %', en: 'about 13%' },
        { fr: 'environ 25 %', en: 'about 25%' },
        { fr: 'environ 45 %', en: 'about 45%' },
      ],
      bonne: 2,
      essai: { cote: 1000, processus: 64, decoupe: BLOCS },
      consigne: { fr: 'Vérifie : garde 1 000 nœuds par côté et 64 processus, puis choisis les blocs.', en: 'Check it: keep 1,000 nodes per side and 64 processes, then choose blocks.' },
      explication: {
        fr: 'La part monte à 44,7 %. Les messages sont si courts que leur longueur ne compte presque plus : chacun coûte surtout sa latence, et il y en a deux fois plus. Essaie ensuite 10 000 nœuds par côté, en bandes puis en blocs.',
        en: 'The share rises to 44.7%. The messages are so short that their length hardly matters: each one mostly costs its latency, and there are twice as many. Then try 10,000 nodes per side, in strips and then in blocks.',
      },
    },
    calculer: (v, langue) => calculer(v['cote']!, v['processus']!, v['decoupe']!, langue),
  },
};
export default definitions;
