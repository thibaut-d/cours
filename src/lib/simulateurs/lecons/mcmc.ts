import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

const RELEVES = [20.1, 18.7, 17.3, 15.9, 15.2, 14.2];
/** ln(a priori plat de 2 à 40 h × vraisemblance), à une constante près ; tau en heures. */
export function lnF(tau: number): number {
  if (!(tau > 2 && tau < 40)) return -Infinity;
  return -RELEVES.reduce((s, y, t) => s + (y - 5 - 15 * Math.exp(-t / tau)) ** 2, 0) / (2 * 0.2 ** 2);
}
/** Loi de τ calculée sur une grille : moyenne et bornes de l’intervalle à 95 %, en heures. */
export const GRILLE = { moyenne: 10.12, bas: 9.6, haut: 10.67 };
/** Nombre d’essais qui valent un tirage indépendant, sur une chaîne très longue (matrice de Metropolis, script de référence). */
export const TEMPS: Record<number, number> = { 0.02: 787, 0.1: 38.7, 0.6: 4.47, 3: 13.2, 20: 90.7 };
export const ESSAIS = 1000;

/** Chaîne de Metropolis ; `tau[k]` est l’état après k essais, `oui[k]` le nombre d’essais acceptés. */
export function chaine(saut: number, depart: number, n = ESSAIS, graine = 2026): { tau: number[]; oui: number[] } {
  const h = generateur(graine);
  const [tau, oui] = [[depart], [0]];
  let L = lnF(depart);
  for (let k = 1; k <= n; k++) {
    // Box et Muller : un tirage normal avec deux nombres entre 0 et 1.
    const z = Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h());
    const essai = tau[k - 1]! + saut * z;
    const Le = lnF(essai);
    const ok = Math.log(1 - h()) < Le - L;
    if (ok) L = Le;
    tau.push(ok ? essai : tau[k - 1]!);
    oui.push(oui[k - 1]! + (ok ? 1 : 0));
  }
  return { tau, oui };
}
/** Tirages indépendants que valent mille essais, avec deux chiffres au plus. */
export const equivalents = (saut: number) => Number((ESSAIS / TEMPS[saut]!).toPrecision(2));

const IMAGES = 101;
function calculer(saut: number, depart: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { tau, oui } = chaine(saut, depart);
  const f = (v: number, c: number) => nombre(v, langue, c);
  const s = f(saut, saut < 0.1 ? 2 : saut < 1 ? 1 : 0);
  const taux = (k: number) => f((100 * oui[k]!) / k, 0);
  const moyenne = tau.slice(1).reduce((a, b) => a + b, 0) / ESSAIS;
  const eq = equivalents(saut);
  const k = (i: number) => i * 10;
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: ESSAIS, pas: 200, nom: fr ? 'numéro de l’essai' : 'number of the try' },
      y: { min: 8, max: 18, pas: 2, nom: fr ? 'constante de temps τ (h)' : 'time constant τ (h)' },
      series: [
        { nom: fr ? 'la chaîne' : 'the chain', genre: 'second', points: tau.slice(0, k(i) + 1).map((y, x) => ({ x, y })) },
        { nom: fr ? 'grille : 95 % de la loi entre ces traits' : 'grid: 95% of the distribution between these lines', genre: 'reference', points: [{ x: 0, y: GRILLE.bas }, { x: ESSAIS, y: GRILLE.bas }] },
        { nom: '', genre: 'reference', points: [{ x: 0, y: GRILLE.haut }, { x: ESSAIS, y: GRILLE.haut }] },
      ],
    }),
    instant: (i) =>
      i === 0
        ? fr ? `Départ : τ = ${f(depart, 0)} h.` : `Start: τ = ${f(depart, 0)} h.`
        : fr ? `Essai ${f(k(i), 0)} : τ = ${f(tau[k(i)]!, 1)} h. Acceptés jusqu’ici : ${taux(k(i))} %.` : `Try ${f(k(i), 0)}: τ = ${f(tau[k(i)]!, 1)} h. Accepted so far: ${taux(k(i))}%.`,
    bilan: fr
      ? `Saut habituel ${s} h, départ ${f(depart, 0)} h : ${taux(ESSAIS)} % d’essais acceptés. Moyenne de la chaîne, départ compris : ${f(moyenne, 1)} h ; la grille donne ${f(GRILLE.moyenne, 1)} h. Sur une très longue chaîne, 1 000 essais avec ce saut valent environ ${f(eq, eq < 10 ? 1 : 0)} ${eq < 2 ? 'tirage indépendant' : 'tirages indépendants'}.`
      : `Typical jump ${s} h, start ${f(depart, 0)} h: ${taux(ESSAIS)}% of tries accepted. Mean of the chain, start included: ${f(moyenne, 1)} h; the grid gives ${f(GRILLE.moyenne, 1)} h. Over a very long chain, 1,000 tries with this jump are worth about ${f(eq, eq < 10 ? 1 : 0)} independent draws.`,
  };
}

const definitions: Record<string, Definition> = {
  'taille-du-saut': {
    titre: { fr: 'Règle la taille du saut', en: 'Set the size of the jump' },
    reglages: {
      saut: { nom: { fr: 'Saut habituel proposé (h)', en: 'Typical proposed jump (h)' }, choix: choix([0.02, 0.1, 0.6, 3, 20], 'h'), defaut: 0.02 },
      depart: { nom: { fr: 'Départ de la chaîne', en: 'Start of the chain' }, choix: choix([10, 16], 'h'), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Deux chaînes font 1 000 essais. Avec un saut de 0,1 h, presque tous sont acceptés. Avec 3 h, presque tous sont refusés. Laquelle renseigne le mieux sur τ ?',
        en: 'Two chains make 1,000 tries. With a 0.1 h jump, almost all are accepted. With 3 h, almost all are refused. Which one tells us more about τ?',
      },
      choix: [
        { fr: 'Celle de 0,1 h : elle avance presque à chaque essai', en: 'The 0.1 h one: it moves at almost every try' },
        { fr: 'Celle de 3 h : elle bouge rarement, mais loin', en: 'The 3 h one: it moves rarely, but far' },
        { fr: 'Les deux se valent : même nombre d’essais', en: 'Both are equal: same number of tries' },
      ],
      bonne: 1,
      essai: { saut: 3, depart: 10 },
      consigne: { fr: 'Vérifie : départ à 10 h, essaie 0,1 h, puis finis par 3 h. Compare la dernière phrase des deux bilans.', en: 'Check it: start at 10 h, try 0.1 h, then finish with 3 h. Compare the last sentence of the two summaries.' },
      explication: {
        fr: 'Celle de 3 h : 1 000 essais y valent environ 76 tirages indépendants, contre 26 avec 0,1 h. À petits sauts, la chaîne avance souvent, mais elle reste longtemps au même endroit. Aucune des deux n’est bien réglée : essaie 0,6 h, qui en vaut environ 220. Essaie aussi un départ à 16 h avec 0,02 h : en 1 000 essais, la chaîne n’arrive pas entre les deux traits.',
        en: 'The 3 h one: there, 1,000 tries are worth about 76 independent draws, against 26 with 0.1 h. With small jumps, the chain moves often but stays in the same area for a long time. Neither is well set: try 0.6 h, which is worth about 220. Also try a start at 16 h with 0.02 h: in 1,000 tries, the chain does not get between the two lines.',
      },
    },
    calculer: (v, langue) => calculer(v['saut']!, v['depart']!, langue),
  },
};
export default definitions;
