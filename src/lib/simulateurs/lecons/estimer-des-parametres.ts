import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Six relevés inventés de « Construire un modèle » : heures 0 à 5, températures en °C. */
export const SIX = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2];
/** Cent relevés fabriqués avec tau = 10 h, toutes les 6 minutes (« Moindres carrés et QR », graine 2026). */
export const CENT = [
  19.8, 19.9, 19.3, 19.8, 19.5, 19.2, 19.1, 19.0, 18.8, 18.7, 18.7, 18.5, 18.3, 18.2, 18.1, 17.8, 17.7, 17.8, 17.5, 17.1, 17.2, 17.3,
  17.0, 16.9, 16.9, 17.0, 16.4, 16.7, 16.1, 16.3, 15.9, 16.3, 16.1, 16.0, 15.5, 15.7, 15.4, 15.3, 15.4, 15.3, 15.1, 14.8, 14.7, 15.0,
  14.8, 14.7, 14.9, 14.2, 14.8, 14.8, 14.4, 14.2, 13.8, 14.0, 13.7, 13.6, 13.5, 13.5, 13.7, 13.2, 13.0, 12.9, 12.9, 12.7, 12.7, 13.1,
  12.6, 12.7, 12.4, 12.6, 12.1, 12.2, 12.8, 12.1, 12.4, 12.2, 12.0, 11.8, 12.1, 11.8, 12.0, 11.5, 11.6, 11.6, 11.6, 11.2, 11.2, 11.2,
  11.1, 11.3, 11.2, 10.6, 10.6, 10.7, 10.9, 11.2, 10.7, 10.7, 10.4, 10.4,
];
/** Erreur habituelle du thermomètre, connue, en °C. */
export const SIGMA = 0.2;
/** Pièce qui refroidit de 20 °C vers le dehors ; t et tau en heures. */
export const temperature = (t: number, tau: number, dehors = 5) => dehors + (20 - dehors) * Math.exp(-t / tau);
/** Effet de tau sur une prévision, en °C par heure. */
export const effet = (t: number, tau: number) => ((15 * t) / tau ** 2) * Math.exp(-t / tau);
export const normale = (ecart: number, s = SIGMA) => Math.exp(-((ecart / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));

export type Serie = { t: number; y: number }[];
export const serie = (n: number): Serie => (n <= 6 ? SIX.map((y, t) => ({ t, y })) : CENT.map((y, i) => ({ t: i / 10, y }))).slice(0, n);

/** Connaissances de départ : plate, souple (8 h, écart type 1 h), trop sûre (7 h, écart type 0,5 h), nulle au-dessus de 9 h. */
export type Depart = 0 | 1 | 2 | 3;
const BORNES: [number, number][] = [[2, 40], [2, 40], [2, 40], [5, 9]];
const NORMALES: Partial<Record<Depart, [number, number]>> = { 1: [8, 1], 2: [7, 0.5] };
export const avant = (d: Depart, tau: number) => {
  const [a, b] = BORNES[d]!;
  const n = NORMALES[d];
  return tau < a - 1e-9 || tau > b + 1e-9 ? 0 : n ? normale(tau - n[0], n[1]) : 1 / (b - a);
};
export const PAS = 0.01;
const axe = (a: number, b: number) => Array.from({ length: Math.round((b - a) / PAS) + 1 }, (_, i) => a + i * PAS);
export const GRILLE = axe(2, 40);

/** ln de la vraisemblance sur la grille, à une constante près, après chaque relevé (l’élément 0 : aucun relevé). */
export function logVraisemblances(s: Serie, grille = GRILLE, dehors = 5): Float64Array[] {
  const l = [new Float64Array(grille.length)];
  for (const { t, y } of s) l.push(l.at(-1)!.map((v, k) => v - (y - temperature(t, grille[k]!, dehors)) ** 2 / (2 * SIGMA ** 2)));
  return l;
}

export type Resume = { moyenne: number; ecart: number; bas: number; haut: number; mode: number };
/** Multiplie l’a priori par la vraisemblance, puis résume la loi par des trapèzes. `p` a une aire de 1. */
export function posterieure(d: Depart, log: Float64Array): Resume & { x: number[]; p: number[] } {
  const [a, b] = BORNES[d]!;
  const [i0, i1] = [Math.round((a - 2) / PAS), Math.round((b - 2) / PAS)];
  const x = GRILLE.slice(i0, i1 + 1);
  const l = log.subarray(i0, i1 + 1);
  const max = l.reduce((m, v) => Math.max(m, v), -Infinity);
  let p = x.map((v, i) => avant(d, v) * Math.exp(l[i]! - max));
  const aire = (f: (i: number) => number) => x.reduce((s, _, i) => s + f(i) * (i === 0 || i === x.length - 1 ? PAS / 2 : PAS), 0);
  const total = aire((i) => p[i]!);
  p = p.map((v) => v / total);
  const moyenne = aire((i) => x[i]! * p[i]!);
  const ecart = Math.sqrt(aire((i) => (x[i]! - moyenne) ** 2 * p[i]!));
  const quantile = (q: number) => {
    let F = 0;
    for (let i = 1; i < x.length; i++) {
      const dF = ((p[i]! + p[i - 1]!) / 2) * PAS;
      if (F + dF >= q) return x[i - 1]! + (PAS * (q - F)) / dF;
      F += dF;
    }
    return b;
  };
  return { x, p, moyenne, ecart, bas: quantile(0.025), haut: quantile(0.975), mode: x[p.indexOf(Math.max(...p))]! };
}

/** Meilleur tau des relevés seuls ; `null` si la vraisemblance est plate ou monte jusqu’au bord de la grille. */
export function meilleur(log: Float64Array): number | null {
  let k = 0;
  log.forEach((v, i) => { if (v > log[k]!) k = i; });
  return k === 0 || k === log.length - 1 ? null : GRILLE[k]!;
}

const NOMS: Record<Langue, string[]> = {
  fr: ['aucune idée, plate en τ, de 2 à 40 h', 'pièces voisines, 8 h, écart type 1 h', 'fiche très sûre, 7 h, écart type 0,5 h', 'entre 5 et 9 h, rien au-dessus'],
  en: ['no idea, flat in τ, from 2 to 40 h', 'neighbouring rooms, 8 h, std dev 1 h', 'very sure data sheet, 7 h, std dev 0.5 h', 'between 5 and 9 h, nothing above'],
};

function calculer(d: Depart, nombreReleves: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, c = 2) => nombre(v, langue, c);
  const logs = logVraisemblances(serie(nombreReleves));
  // Chaque instant n’est calculé que si on le regarde.
  const memoire = new Map<number, ReturnType<typeof posterieure>>();
  const loi = (i: number) => {
    const deja = memoire.get(i) ?? posterieure(d, logs[i]!);
    memoire.set(i, deja);
    return deja;
  };
  const bouts = (r: Resume) => (fr ? `de ${n(r.bas)} à ${n(r.haut)} h` : `from ${n(r.bas)} to ${n(r.haut)} h`);
  const fin = loi(logs.length - 1);
  const seuls = posterieure(0, logs.at(-1)!);
  const pic = meilleur(logs.at(-1)!)!;
  const normal = NORMALES[d];
  const dans = (v: number) => v >= fin.bas && v <= fin.haut;
  const largeurs = normal
    ? fr
      ? ` Écart type : ${n(fin.ecart)} h, contre ${n(normal[1])} h pour la connaissance de départ et ${n(seuls.ecart)} h pour les relevés seuls.`
      : ` Standard deviation: ${n(fin.ecart)} h, against ${n(normal[1])} h for the starting knowledge and ${n(seuls.ecart)} h for the readings alone.`
    : '';
  const tete = fr
    ? `Courbe finale : 95 % de l’aire ${bouts(fin)}, moyenne ${n(fin.moyenne)} h.`
    : `Final curve: 95% of the area ${bouts(fin)}, mean ${n(fin.moyenne)} h.`;
  let suite: string;
  if (d === 0) {
    suite = fr ? ` Avec un départ plat, elle a la même forme que celle des relevés, dont le sommet est à ${n(pic)} h.` : ` With a flat start, it has the same shape as the readings’ curve, which peaks at ${n(pic)} h.`;
  } else if (d === 3) {
    suite = fr
      ? ` Les relevés seuls ont leur sommet à ${n(pic)} h. Mais zéro fois n’importe quoi reste zéro : rien ne passe au-dessus de 9 h, et la courbe s’entasse contre cette limite.`
      : ` The readings alone peak at ${n(pic)} h. But zero times anything is still zero: nothing gets above 9 h, and the curve piles up against that limit.`;
  } else {
    const [m0, m1] = [n(normal![0], 0), n(pic)];
    const [a, b] = [dans(normal![0]), dans(pic)];
    suite = fr
      ? a && b ? ` Cet intervalle contient les deux centres, ${m0} h et ${m1} h.` : a ? ` Cet intervalle contient ${m0} h, le centre de départ, mais pas ${m1} h, le sommet des relevés.` : b ? ` Cet intervalle contient ${m1} h, le sommet des relevés, mais pas ${m0} h, le centre de départ.` : ` Cet intervalle ne contient ni ${m0} h, le centre de départ, ni ${m1} h, le sommet des relevés.`
      : a && b ? ` This interval contains both centres, ${m0} h and ${m1} h.` : a ? ` This interval contains ${m0} h, the starting centre, but not ${m1} h, the readings’ peak.` : b ? ` This interval contains ${m1} h, the readings’ peak, but not ${m0} h, the starting centre.` : ` This interval contains neither ${m0} h, the starting centre, nor ${m1} h, the readings’ peak.`;
  }
  const visible = (v: number) => v >= 4 - 1e-9 && v <= 16 + 1e-9;
  const courbe = (x: number[], f: (i: number) => number) => {
    const pts = x.map((v, i) => ({ x: v, y: f(i) })).filter((q, i) => visible(q.x) && i % 2 === 0);
    const h = Math.max(...pts.map((q) => q.y));
    return pts.map((q) => ({ x: q.x, y: q.y / h }));
  };
  const bords = d === 3 ? [{ x: 4, y: 0 }, { x: 5, y: 0 }] : [];
  const apres = d === 3 ? [{ x: 9, y: 0 }, { x: 16, y: 0 }] : [];
  return {
    images: logs.length,
    dessin: (i) => ({
      x: { min: 4, max: 16, pas: 2, nom: fr ? 'constante de temps τ (h)' : 'time constant τ (h)' },
      y: { min: 0, max: 1, pas: 0.5, nom: fr ? 'hauteur (sommet visible = 1)' : 'height (visible peak = 1)' },
      series: [
        { nom: fr ? 'connaissance de départ' : 'starting knowledge', genre: 'reference', points: [...bords, ...courbe(loi(0).x, (k) => loi(0).p[k]!), ...apres] },
        { nom: fr ? 'relevés seuls' : 'readings alone', genre: 'second', points: courbe(GRILLE, (k) => Math.exp(logs[i]![k]!)) },
        { nom: fr ? 'courbe finale' : 'final curve', genre: 'calcul', points: [...bords, ...courbe(loi(i).x, (k) => loi(i).p[k]!), ...apres] },
      ],
    }),
    instant: (i) => {
      if (i === 0) return fr ? `Aucun relevé : la courbe finale est celle de départ, 95 % ${bouts(loi(0))}.` : `No readings: the final curve is the starting one, 95% ${bouts(loi(0))}.`;
      const m = meilleur(logs[i]!);
      const t = serie(nombreReleves)[i - 1]!.t;
      const quoi = i === 1
        ? fr ? '1 relevé, à 0 h : toutes les courbes y partent de 20 °C, il ne dit rien de τ.' : '1 reading, at 0 h: every curve starts at 20 °C there, so it says nothing about τ.'
        : m === null
          ? fr ? `${i} relevés, jusqu’à ${n(t, 1)} h : seuls, ils ne donnent pas de sommet entre 2 et 40 h.` : `${i} readings, up to ${n(t, 1)} h: alone, they give no peak between 2 and 40 h.`
          : fr ? `${i} relevés, jusqu’à ${n(t, 1)} h : seuls, ils ont leur sommet à ${n(m)} h.` : `${i} readings, up to ${n(t, 1)} h: alone, they peak at ${n(m)} h.`;
      return `${quoi} ${fr ? 'Courbe finale : 95 %' : 'Final curve: 95%'} ${bouts(loi(i))}.`;
    },
    bilan: tete + suite + largeurs,
  };
}

const definitions: Record<string, Definition> = {
  'depart-et-releves': {
    titre: { fr: 'Deux sources se contredisent', en: 'Two sources disagree' },
    reglages: {
      a: { nom: { fr: 'Connaissance de départ', en: 'Starting knowledge' }, choix: [0, 1, 2, 3].map((valeur) => ({ valeur, nom: { fr: NOMS.fr[valeur]!, en: NOMS.en[valeur]! } })), defaut: 0 },
      n: {
        nom: { fr: 'Relevés', en: 'Readings' },
        choix: [
          { valeur: 2, nom: { fr: '2, à 0 et 1 h', en: '2, at 0 and 1 h' } },
          { valeur: 6, nom: { fr: '6, de 0 à 5 h', en: '6, from 0 to 5 h' } },
          { valeur: 100, nom: { fr: '100, une autre nuit', en: '100, another night' } },
        ],
        defaut: 6,
      },
    },
    prediction: {
      question: {
        fr: 'Les six relevés ont leur sommet à 10,10 h. Une fiche affirme 7 h, avec un écart type de 0,5 h. Les deux courbes ne se touchent presque pas. Où sera la courbe finale ?',
        en: 'The six readings peak at 10.10 h. A data sheet says 7 h, with a standard deviation of 0.5 h. The two curves barely touch. Where will the final curve be?',
      },
      choix: [
        { fr: 'Très large : elle couvre 7 h et 10,10 h, puisqu’on doute', en: 'Very wide: it covers both 7 h and 10.10 h, since we are in doubt' },
        { fr: 'En deux bosses : une près de 7 h, une près de 10,10 h', en: 'In two bumps: one near 7 h, one near 10.10 h' },
        { fr: 'Étroite, entre les deux : elle ne couvre ni 7 h, ni 10,10 h', en: 'Narrow, in between: it covers neither 7 h nor 10.10 h' },
      ],
      bonne: 2,
      essai: { a: 2, n: 6 },
      consigne: { fr: 'Vérifie : choisis la fiche très sûre et 6 relevés, puis va jusqu’à la fin.', en: 'Check it: choose the very sure data sheet and 6 readings, then go to the end.' },
      explication: {
        fr: 'De 9,07 à 9,91 h, à 95 %. Une valeur doit plaire aux deux courbes à la fois, puisqu’on multiplie : seul l’entre-deux garde un produit qui compte. Et l’écart type, 0,21 h, est plus petit que les deux autres. Le calcul croit ses deux sources ; il ne signale pas qu’elles se contredisent. C’est à toi de comparer les courbes avant de les multiplier.',
        en: 'From 9.07 to 9.91 h, at 95%. A value must suit both curves at once, because we multiply: only the middle ground keeps a product that counts. And the standard deviation, 0.21 h, is smaller than the other two. The calculation trusts both its sources; it does not report that they disagree. It is up to you to compare the curves before multiplying them.',
      },
    },
    calculer: (v, langue) => calculer(v['a']! as Depart, v['n']!, langue),
  },
};
export default definitions;
