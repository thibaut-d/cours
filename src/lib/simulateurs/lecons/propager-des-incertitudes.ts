import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import type { Serie } from '../dessin.ts';
import { generateur } from './hasard-et-lois.ts';

/** Un mois de 30 jours à 0,20 € le kWh (prix inventé) : euros par watt de chauffage moyen. */
export const EUROS_PAR_WATT = (720 * 0.2) / 1000;
/** Pertes prévues de la pièce (W/K). */
export const G0 = 40;
/** Facture d’un mois (€) : pertes G (W/K), dehors Td (°C), chaleur gratuite Q (W) ; le chauffage ne devient jamais négatif. */
export const facture = (G: number, Td: number, Q: number) => EUROS_PAR_WATT * Math.max(0, G * (20 - Td) - Q);
/** Durée (h) pour passer de 8 à 18 °C avec 600 W et 5 °C dehors ; infinie si l’équilibre ne dépasse pas 18 °C. */
export function duree(G: number): number {
  const eq = 5 + 600 / G;
  return eq > 18 ? (1.44e6 / G / 3600) * Math.log((eq - 8) / (eq - 18)) : Infinity;
}

function ecarts(e: number, Q: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number, d = 0) => nombre(v, langue, d);
  const pc = (v: number, d = 0) => `${f(v, d)}${fr ? ' %' : '%'}`;
  const G = [G0 * (1 - e / 100), G0, G0 * (1 + e / 100)], prix = G.map((g) => facture(g, 5, Q));
  const relatif = 100 * (prix[2]! / prix[1]! - 1);
  const texte = fr
    ? `Chaleur gratuite : ${f(Q)} W. Facture prévue : ${f(prix[1]!, 2)} €. Avec ${pc(e)} d’écart sur l’isolation, elle bouge de ${f(prix[2]! - prix[1]!, 2)} €, soit ${pc(relatif, 1)}.`
    : `Free heat: ${f(Q)} W. Expected bill: €${f(prix[1]!, 2)}. With a gap of ${pc(e)} on the insulation, it moves by €${f(prix[2]! - prix[1]!, 2)}, or ${pc(relatif, 1)}.`;
  const noms = fr ? ['moins', 'prévu', 'plus'] : ['less', 'expected', 'more'];
  return {
    images: 1,
    dessin: () => ({
      entetes: fr ? ['pertes', 'G (W/K)', 'chauffage', 'facture'] : ['losses', 'G (W/K)', 'heating', 'bill'],
      lignes: G.map((g, i) => [noms[i]!, f(g), `${f(g * 15 - Q)} W`, fr ? `${f(prix[i]!, 2)} €` : `€${f(prix[i]!, 2)}`]),
      fort: 1,
    }),
    instant: () => texte,
    bilan: texte,
  };
}

export const MOIS: Record<number, { Td: number; Q: number }> = { 1: { Td: 5, Q: 200 }, 4: { Td: 14, Q: 250 } };
export const TIRAGES = 1000;
/** Tirages de la loi normale centrée réduite (Box et Muller), graine écrite d’avance. */
export function normales(n: number, graine: number): number[] {
  const h = generateur(graine);
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - h())) * Math.cos(2 * Math.PI * h()));
}
/** Points et poids de Gauss à quatre points pour la loi normale centrée réduite. */
const [A, B] = [Math.sqrt(3 - Math.sqrt(6)), Math.sqrt(3 + Math.sqrt(6))];
const GAUSS = [-B, -A, A, B].map((x) => ({ x, w: Math.abs(x) === A ? (3 + Math.sqrt(6)) / 12 : (3 - Math.sqrt(6)) / 12 }));
const HERMITE = [() => 1, (z: number) => z, (z: number) => z * z - 1, (z: number) => z ** 3 - 3 * z];
/** Coefficients du polynôme de degré 3, avec quatre calculs de f. */
export const coefficients = (f: (z: number) => number) => HERMITE.map((H, k) => GAUSS.reduce((s, { x, w }) => s + w * f(x) * H(x), 0) / [1, 1, 2, 6][k]!);

/** Résultat d’une méthode : intervalle à 95 %, moyenne, part des factures non nulles et négatives, fonction employée. */
export function propager(mois: number, e: number, methode: number) {
  const { Td, Q } = MOIS[mois]!, u = (G0 * e) / 100;
  const f = (z: number) => facture(G0 + u * z, Td, Q);
  const c = coefficients(f), pente = (f(0.001) - f(-0.001)) / 0.002;
  const g = methode === 1 ? (z: number) => f(0) + pente * z : methode === 2 ? f : (z: number) => c.reduce((s, v, k) => s + v * HERMITE[k]!(z), 0);
  const z = normales(TIRAGES, 2026), y = z.map(g).sort((a, b) => a - b);
  const [bas, haut] = methode === 1 ? [f(0) - 1.96 * Math.abs(pente), f(0) + 1.96 * Math.abs(pente)] : [y[24]!, y[974]!];
  return { u, g, f, z, bas, haut, moyenne: methode === 1 ? f(0) : methode === 3 ? c[0]! : y.reduce((a, b) => a + b, 0) / TIRAGES, payants: y.filter((v) => v > 0.005).length, negatifs: y.filter((v) => v < -0.005).length };
}

function comparer(mois: number, e: number, methode: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const cent = (v: number) => Math.round(100 * v) / 100 + 0;
  const f = (v: number) => nombre(v, langue, 2), eu = (w: number) => { const v = cent(w); return fr ? `${f(v)} €` : v < 0 ? `−€${f(-v)}` : `€${f(v)}`; };
  const p = propager(mois, e, methode), avril = mois === 4;
  const y = avril ? { min: -5, max: 20, pas: 5 } : { min: 0, max: 100, pas: 20 };
  const ligne = (h: (z: number) => number) => Array.from({ length: 201 }, (_, i) => 20 + i * 0.2).map((G) => ({ x: G, y: h((G - G0) / p.u) })).filter((q) => q.y >= y.min && q.y <= y.max);
  const noms = fr ? ['', 'droite du premier ordre', '', 'polynôme de degré 3'] : ['', 'straight line of the first order', '', 'polynomial of degree 3'];
  const series: Serie[] = [
    { nom: fr ? 'intervalle à 95 %' : '95% interval', genre: 'aire', points: [{ x: 20, y: p.bas }, { x: 60, y: p.bas }, { x: 60, y: p.haut }, { x: 20, y: p.haut }] },
    { nom: fr ? 'vraie facture du modèle' : 'true bill of the model', genre: 'second', points: ligne(p.f) },
    methode === 2
      ? { nom: fr ? 'les 40 premiers tirages' : 'the first 40 draws', genre: 'points', points: p.z.slice(0, 40).map((z) => ({ x: G0 + p.u * z, y: p.f(z) })).filter((q) => q.x >= 20 && q.x <= 60) }
      : { nom: noms[methode]!, genre: 'reference', points: ligne(p.g) },
  ];
  const debut = fr
    ? `${avril ? 'Avril' : 'Janvier'}, isolation connue à ${e} % près (écart type).`
    : `${avril ? 'April' : 'January'}, insulation known to within ${e}% (standard deviation).`;
  const large = cent(p.haut) - cent(p.bas);
  const compte = nombre(p.payants + p.negatifs, langue, 0);
  const negatif = p.negatifs > 0 ? (fr ? ` Dont négatives, donc impossibles : ${nombre(p.negatifs, langue, 0)}.` : ` Of these, negative and so impossible: ${nombre(p.negatifs, langue, 0)}.`) : '';
  const m = fr ? ['', 'Premier ordre', 'Tirages', 'Polynôme'][methode] : ['', 'First order', 'Draws', 'Polynomial'][methode];
  // Le premier ordre raisonne sur la loi ; les deux autres méthodes comptent 1 000 factures. En avril, le quantile bas tombe dans les factures nulles.
  const qui = methode === 1 ? (fr ? 'factures prévues par la droite' : 'bills predicted by the line') : fr ? '1 000 factures' : '1,000 bills';
  const bilan = fr
    ? `${debut} ${m} : au moins 95 % des ${qui} entre ${eu(p.bas)} et ${eu(p.haut)}, largeur ${eu(large)}. Factures non nulles, sur 1 000 : ${compte}.${negatif}`
    : `${debut} ${m}: at least 95% of the ${qui} between ${eu(p.bas)} and ${eu(p.haut)}, width ${eu(large)}. Bills that are not zero, out of 1,000: ${compte}.${negatif}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 20, max: 60, pas: 10, nom: fr ? 'pertes G (W/K)' : 'losses G (W/K)' },
      y: { ...y, nom: fr ? 'facture du mois (€)' : 'bill for the month (€)' },
      series,
    }),
    instant: () => bilan,
    bilan,
  };
}

const definitions: Record<string, Definition> = {
  'dix-pour-cent': {
    titre: { fr: 'Fais bouger l’isolation', en: 'Move the insulation' },
    reglages: {
      e: { nom: { fr: 'Écart sur l’isolation', en: 'Gap on the insulation' }, choix: [5, 10, 20].map((valeur) => ({ valeur, nom: { fr: `${valeur} %`, en: `${valeur}%` } })), defaut: 10 },
      Q: { nom: { fr: 'Chaleur gratuite', en: 'Free heat' }, choix: choix([0, 200, 300], 'W'), defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Sans chaleur gratuite, 10 % de pertes en plus font 10 % de facture en plus. Avec 200 W gratuits, la facture prévue baisse à 57,60 €. De combien bouge-t-elle, pour les mêmes 10 % ?',
        en: 'Without free heat, 10% more losses make the bill 10% higher. With 200 W for free, the expected bill drops to €57.60. By how much does it move, for the same 10%?',
      },
      choix: [
        { fr: 'Environ 7 % : la chaleur gratuite amortit', en: 'About 7%: the free heat cushions it' },
        { fr: 'Encore 10 %', en: 'Still 10%' },
        { fr: 'Environ 15 %', en: 'About 15%' },
      ],
      bonne: 2,
      essai: { e: 10, Q: 200 },
      consigne: { fr: 'Vérifie : garde 10 % et règle la chaleur gratuite sur 200 W.', en: 'Check it: keep 10% and set the free heat to 200 W.' },
      explication: {
        fr: 'Elle bouge de 8,64 €, soit 15,0 %. En euros, l’écart n’a pas changé. Mais la facture est plus petite : le même écart pèse plus lourd. Essaie 300 W, puis reviens à 0 W.',
        en: 'It moves by €8.64, or 15.0%. In euros, the gap has not changed. But the bill is smaller: the same gap weighs more. Try 300 W, then go back to 0 W.',
      },
    },
    calculer: (v, langue) => ecarts(v['e']!, v['Q']!, langue),
  },
  'avril-doux': {
    titre: { fr: 'Change de mois et de méthode', en: 'Change the month and the method' },
    reglages: {
      mois: { nom: { fr: 'Mois', en: 'Month' }, choix: [{ valeur: 1, nom: { fr: 'janvier, 5 °C, 200 W gratuits', en: 'January, 5 °C, 200 W free' } }, { valeur: 4, nom: { fr: 'avril, 14 °C, 250 W gratuits', en: 'April, 14 °C, 250 W free' } }], defaut: 4 },
      e: { nom: { fr: 'Écart type sur l’isolation', en: 'Standard deviation on the insulation' }, choix: [5, 10, 20].map((valeur) => ({ valeur, nom: { fr: `${valeur} %`, en: `${valeur}%` } })), defaut: 10 },
      methode: {
        nom: { fr: 'Méthode', en: 'Method' },
        choix: [
          { valeur: 1, nom: { fr: 'premier ordre', en: 'first order' } },
          { valeur: 2, nom: { fr: '1 000 tirages', en: '1,000 draws' } },
          { valeur: 3, nom: { fr: 'polynôme (chapitre 4)', en: 'polynomial (chapter 4)' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'En avril, le premier ordre annonce 0 €, à 0 € près. On tire au hasard 1 000 valeurs de l’isolation, à 10 % près (écart type), et on calcule 1 000 factures. Combien ne sont pas nulles ?',
        en: 'In April, the first order announces €0, give or take €0. We draw 1,000 random values of the insulation, within 10% (standard deviation), and compute 1,000 bills. How many are not zero?',
      },
      choix: [
        { fr: 'Aucune, comme le dit la formule', en: 'None, as the formula says' },
        { fr: 'Environ 25 : seulement les cas extrêmes', en: 'About 25: only the extreme cases' },
        { fr: 'Plus de 300', en: 'More than 300' },
      ],
      bonne: 2,
      essai: { mois: 4, e: 10, methode: 2 },
      consigne: { fr: 'Vérifie : garde avril et 10 %, puis choisis 1 000 tirages.', en: 'Check it: keep April and 10%, then choose 1,000 draws.' },
      explication: {
        fr: '358 factures sur 1 000, un peu plus d’un tiers. L’intervalle à 95 % va de 0,00 € à 5,41 €. La formule n’a regardé que G = 40 W/K, où le chauffage est coupé. Dès que G dépasse un peu cette valeur, il se rallume. Essaie 20 %, puis janvier avec les deux méthodes.',
        en: '358 bills out of 1,000, a little over a third. The 95% interval runs from €0.00 to €5.41. The formula only looked at G = 40 W/K, where the heating is off. As soon as G goes a little above that value, it comes back on. Try 20%, then January with both methods.',
      },
    },
    calculer: (v, langue) => comparer(v['mois']!, v['e']!, v['methode']!, langue),
  },
};
export default definitions;
