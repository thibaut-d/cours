import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Journée inventée, heure par heure : maison (kW), soleil par beau temps arrondi à 0,1 kW, tarif (centimes par kWh). */
export const ETA = 0.95, VENTE = 8, PRIX_NUIT = 15, PRIX_JOUR = 25;
export const MAISON = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.4, 0.7, 0.5, 0.35, 0.35, 0.35, 0.5, 0.4, 0.3, 0.3, 0.3, 0.3, 0.9, 1.1, 1, 0.7, 0.4, 0.3];
const moitie = { 0: [0.1, 0.2, 0.3, 0.4, 0.4, 0.5], 1: [0.2, 0.5, 0.9, 1.1, 1.3, 1.4], 2: [0.2, 0.8, 1.3, 1.7, 2, 2.1] } as Record<number, number[]>;
/** 0 : gris, 1 : voilé, 2 : beau. La journée est symétrique autour de midi. */
export const soleil = (ciel: number) => [...new Array<number>(6).fill(0), ...moitie[ciel]!, ...[...moitie[ciel]!].reverse(), ...new Array<number>(6).fill(0)];
export const tarif = (soir: number) => Array.from({ length: 24 }, (_, h) => (h < 6 ? PRIX_NUIT : h >= 18 && h < 22 ? soir : PRIX_JOUR));

/** Plan le moins cher d’une journée connue d’avance, batterie vide à minuit. En remontant le temps, C[i] est le stock jusqu’où un kWh stocké vaut au moins val[i]. */
export function planifier(s: number[], m: number[], prix: number[], taille: number) {
  const P = taille / 2, n = prix.length;
  const val = [...new Set([0, ...[...prix, VENTE].flatMap((p) => [p * ETA, p / ETA])])].sort((a, b) => b - a);
  const parts = (t: number) => {
    const net = m[t]! - s[t]!, a = Math.min(Math.max(net, 0), P) / ETA, c = Math.min(Math.max(-net, 0), P) * ETA;
    return { a, v: P / ETA - a, c, g: P * ETA - c };
  };
  let C = val.map((v) => (v === 0 ? taille : 0));
  const suite = [C];
  for (let t = n - 1; t > 0; t--) {
    const { a, v, c, g } = parts(t), p = prix[t]!;
    C = C.map((x, i) => Math.min(taille, Math.max(0, x + (val[i]! <= p * ETA ? a : 0) + (val[i]! <= VENTE * ETA ? v : 0) + (val[i]! <= VENTE / ETA ? c : 0) + (val[i]! <= p / ETA ? g : 0) - P * ETA)));
    suite.unshift(C);
  }
  let E = 0;
  return prix.map((p, t) => {
    const { a, v, c, g } = parts(t), S = suite[t]!;
    const strict = (w: number) => Math.max(0, ...val.map((x, i) => (x > w ? S[i]! : 0))), large = (w: number) => S[val.indexOf(w)]!;
    let plus = Math.min(Math.max(strict(VENTE / ETA) - E, 0), c), moins = Math.min(Math.max(E - large(p * ETA), 0), a);
    if (plus >= c - 1e-12) plus += Math.min(Math.max(strict(p / ETA) - E - plus, 0), g);
    if (moins >= a - 1e-12) moins += Math.min(Math.max(E - moins - large(VENTE * ETA), 0), v);
    E = Math.min(taille, Math.max(0, E + plus - moins));
    const charge = plus / ETA, rendu = moins * ETA, reste = m[t]! - s[t]! + charge - rendu;
    return { E, charge, rendu, achat: Math.max(reste, 0), vente: Math.max(-reste, 0) };
  });
}
export type Reglages = { taille: number; soir: number; ciel: number };
export function journee({ taille, soir, ciel }: Reglages) {
  const s = soleil(ciel), prix = tarif(soir), heures = planifier(s, MAISON, prix, taille), somme = (f: (h: (typeof heures)[number], t: number) => number) => heures.reduce((x, h, t) => x + f(h, t), 0);
  return { s, prix, heures, cout: somme((h, t) => prix[t]! * h.achat - VENTE * h.vente), nuit: somme((h, t) => (t < 6 ? h.charge : 0)), jour: somme((h, t) => (t < 6 ? 0 : h.charge)), rendu: somme((h) => h.rendu), vente: somme((h) => h.vente) };
}

function calculer(g: Reglages, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d), q = journee(g);
  const heure = (h: number) => (fr ? `${h} h` : `${String(h).padStart(2, '0')}:00`);
  const marches = (l: number[], i: number): Point[] => l.slice(0, i).flatMap((y, x) => [{ x, y }, { x: x + 1, y }]);
  const argent = q.cout < 0 ? (fr ? `La journée rapporte ${e(-q.cout)} centimes.` : `The day earns ${e(-q.cout)} cents.`) : fr ? `Facture de la journée : ${e(q.cout)} centimes.` : `Bill for the day: ${e(q.cout)} cents.`;
  return {
    images: 25,
    dessin: (i) => ({
      x: { min: 0, max: 24, pas: 6, nom: fr ? 'heure' : 'hour' },
      y: { min: 0, max: 6, pas: 1, nom: fr ? 'stock (kWh) ; soleil, maison (kW)' : 'store (kWh); sun, house (kW)' },
      series: [
        { nom: fr ? 'soleil' : 'sun', genre: 'aire', points: [{ x: 0, y: 0 }, ...marches(q.s, 24), { x: 24, y: 0 }] },
        { nom: fr ? 'maison' : 'house', genre: 'reference', points: marches(MAISON, 24) },
        { nom: fr ? 'stock de la batterie' : 'energy in the battery', genre: 'calcul', points: [{ x: 0, y: 0 }, ...q.heures.slice(0, i).map((h, t) => ({ x: t + 1, y: h.E }))] },
      ],
    }),
    instant: (i) => {
      if (i === 0) return fr ? 'Minuit : la batterie est vide. Le plan connaît déjà toute la journée.' : 'Midnight: the battery is empty. The plan already knows the whole day.';
      const h = q.heures[i - 1]!, t = i - 1, p = q.prix[t]!;
      const b = h.charge > 1e-9 ? (fr ? `charge de ${e(h.charge, 2)} kWh` : `charges ${e(h.charge, 2)} kWh`) : h.rendu > 1e-9 ? (fr ? `rend ${e(h.rendu, 2)} kWh` : `gives back ${e(h.rendu, 2)} kWh`) : fr ? 'ne bouge pas' : 'does not move';
      const reseau = h.achat > 1e-9 ? (fr ? `achat ${e(h.achat, 2)} kWh à ${p} centimes` : `${e(h.achat, 2)} kWh bought at ${p} cents`) : h.vente > 1e-9 ? (fr ? `vente ${e(h.vente, 2)} kWh à ${VENTE} centimes` : `${e(h.vente, 2)} kWh sold at ${VENTE} cents`) : fr ? 'rien ne passe par le réseau' : 'nothing goes through the grid';
      return fr ? `De ${heure(t)} à ${heure(i)} : la batterie ${b} ; ${reseau}. Stock : ${e(h.E, 2)} kWh.` : `From ${heure(t)} to ${heure(i)}: the battery ${b}; ${reseau}. Store: ${e(h.E, 2)} kWh.`;
    },
    bilan: g.taille === 0
      ? `${fr ? 'Sans batterie, le soleil en trop part au réseau.' : 'Without a battery, the spare sun goes to the grid.'} ${argent}`
      : `${fr ? `Avant 6 h, la batterie prend ${e(q.nuit)} kWh ; après 6 h, ${e(q.jour)} kWh. Elle en rend ${e(q.rendu)}.` : `Before 06:00, the battery takes in ${e(q.nuit)} kWh; after 06:00, ${e(q.jour)} kWh. It gives back ${e(q.rendu)}.`} ${argent}`,
  };
}

const definitions: Record<string, Definition> = {
  'quand-charger-la-batterie': {
    titre: { fr: 'Une journée, une batterie : quand charger ?', en: 'One day, one battery: when to charge?' },
    reglages: {
      taille: { nom: { fr: 'Batterie', en: 'Battery' }, choix: [0, 2.5, 5, 10].map((valeur) => ({ valeur, nom: { fr: valeur ? `${String(valeur).replace('.', ',')} kWh` : 'aucune', en: valeur ? `${valeur} kWh` : 'none' } })), defaut: 5 },
      soir: { nom: { fr: 'Prix du soir, 18 h à 22 h', en: 'Evening price, 18:00 to 22:00' }, choix: [25, 40].map((valeur) => ({ valeur, nom: { fr: `${valeur} centimes`, en: `${valeur} cents` } })), defaut: 40 },
      ciel: { nom: { fr: 'Ciel, connu d’avance', en: 'Sky, known in advance' }, choix: [{ valeur: 0, nom: { fr: 'gris', en: 'grey' } }, { valeur: 1, nom: { fr: 'voilé', en: 'hazy' } }, { valeur: 2, nom: { fr: 'beau', en: 'clear' } }], defaut: 0 },
    },
    prediction: {
      question: {
        fr: 'Le ciel sera beau, et on le sait dès minuit. La batterie de 5 kWh est vide. La nuit, un kWh coûte 15 centimes ; le soleil en trop se vendrait 8. Quand le plan le moins cher charge-t-il la batterie ?',
        en: 'The sky will be clear, and we know it from midnight. The 5 kWh battery is empty. At night, a kWh costs 15 cents; spare sun would sell for 8. When does the cheapest plan charge the battery?',
      },
      choix: [
        { fr: 'La nuit, à fond : le prix y est bas', en: 'At night, to the full: the price is low then' },
        { fr: 'Au soleil seulement : la nuit, elle attend', en: 'From the sun only: at night, it waits' },
        { fr: 'Un tout petit peu la nuit, le reste au soleil', en: 'A tiny amount at night, the rest from the sun' },
      ],
      bonne: 2,
      essai: { taille: 5, soir: 40, ciel: 2 },
      consigne: { fr: 'Vérifie : garde 5 kWh et 40 centimes, choisis le ciel beau, puis va au bout de la journée.', en: 'Check it: keep 5 kWh and 40 cents, choose the clear sky, then play to the end of the day.' },
      explication: {
        fr: 'Avant 6 h, elle ne prend que 0,2 kWh : de quoi couvrir le début de la matinée, à 25 centimes, quand le soleil est encore trop faible. Après 6 h, elle prend 5,0 kWh de soleil, moins cher que la nuit. Ce plan garde donc de la place. Sous le ciel gris, il fait l’inverse : 5,3 kWh avant 6 h. Entre deux heures au même prix, notre calcul choisit la plus tardive ; une autre coûterait autant.',
        en: 'Before 06:00, it takes in only 0.2 kWh: enough to cover the early morning, at 25 cents, while the sun is still too weak. After 06:00, it takes in 5.0 kWh of sun, cheaper than the night. So this plan keeps room. Under the grey sky, it does the opposite: 5.3 kWh before 06:00. Between two hours at the same price, our calculation picks the later one; another would cost the same.',
      },
    },
    calculer: (v, langue) => calculer({ taille: v['taille']!, soir: v['soir']!, ciel: v['ciel']! }, langue),
  },
};
export default definitions;
