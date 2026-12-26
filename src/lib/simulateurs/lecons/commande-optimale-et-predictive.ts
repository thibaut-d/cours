import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pièce à une masse, pas d’une heure (Euler) : 0,9 par heure, 2,5 °C par kW. Radiateur de 0 à 1,2 kW, air voulu de 19 à 21 °C. */
export const GARDE = 0.9, EFFET = 2.5, PLEIN = 1.2, BAS = 19, HAUT = 21, DEBUT = 6, HEURES = 24;
const soir = (h: number, dedans: number, dehors: number) => (h >= 18 && h < 24 ? dedans : dehors);

/** Plan le moins cher : chaque heure trop froide est servie par l’heure de chauffe la moins chère, pertes comprises. Si 19 °C est hors d’atteinte, il chauffe autant que possible. */
export function planifier(depart: number, dehors: number[], prix: number[]) {
  const n = prix.length, u = new Array<number>(n).fill(0), air = [depart], haut = Math.max(HAUT, depart);
  for (let k = 0; k < n; k++) air.push(GARDE * air[k]! + (1 - GARDE) * dehors[k]!);
  for (let k = 1; k <= n; k++) {
    const sources = Array.from({ length: k }, (_, j) => j).sort((i, j) => prix[i]! * GARDE ** (i + 1 - k) - prix[j]! * GARDE ** (j + 1 - k) || j - i);
    for (const j of sources) {
      let d = Math.min((BAS - air[k]!) / (EFFET * GARDE ** (k - 1 - j)), PLEIN - u[j]!);
      for (let i = j + 1; i < k; i++) d = Math.min(d, (haut - air[i]!) / (EFFET * GARDE ** (i - 1 - j)));
      if (d <= 1e-12) continue;
      u[j] = u[j]! + d;
      for (let i = j + 1; i <= n; i++) air[i] = air[i]! + d * EFFET * GARDE ** (i - 1 - j);
    }
  }
  return { u, air };
}
export type Reglages = { horizon: number; prix: number; froid: number };
/** Une journée, de 6 h à 6 h : à chaque heure, un plan neuf dont seule la première puissance sert. */
export function journee({ horizon, prix, froid }: Reglages) {
  const air = [BAS], u: number[] = [], plans: number[][] = [];
  let cout = 0;
  for (let i = 0; i < HEURES; i++) {
    const heures = Array.from({ length: horizon }, (_, j) => DEBUT + i + j), p = planifier(air[i]!, heures.map((h) => soir(h, froid, 5)), heures.map((h) => soir(h, prix, 10)));
    const v = p.u[0]!, h = DEBUT + i;
    plans.push(p.air);
    u.push(v);
    cout += v * soir(h, prix, 10);
    air.push(GARDE * air[i]! + (1 - GARDE) * soir(h, froid, 5) + EFFET * v);
  }
  // 0,56 kW tiennent 19 °C quand il fait 5 °C dehors : au-dessus, avant 18 h, c’est de l’avance.
  const avance = u.findIndex((v, i) => i < 12 && v > 0.56 + 1e-6);
  return { air, u, plans, cout, debut: avance < 0 ? null : DEBUT + avance, a18h: air[12]!, min: Math.min(...air) };
}

function calculer(g: Reglages, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d), q = journee(g);
  const heure = (h: number) => (fr ? `${h % 24} h` : `${String(h % 24).padStart(2, '0')}:00`);
  const froide = q.min < BAS - 0.005;
  return {
    images: HEURES + 1,
    dessin: (i) => ({
      x: { min: 6, max: 30, pas: 6, nom: fr ? 'heure (30 : 6 h, le lendemain)' : 'hour (30: 6 am next day)' },
      y: { min: 17, max: 22, pas: 1, nom: fr ? 'air (°C)' : 'air (°C)' },
      series: [
        { nom: fr ? 'permis, 19 à 21 °C' : 'allowed, 19 to 21 °C', genre: 'aire', points: [{ x: 6, y: BAS }, { x: 30, y: BAS }, { x: 30, y: HAUT }, { x: 6, y: HAUT }] },
        { nom: fr ? 'plan du moment' : 'current plan', genre: 'reference', points: (q.plans[i] ?? []).map((y, j): Point => ({ x: DEBUT + i + j, y })).filter((p) => p.x <= 30) },
        { nom: fr ? 'air' : 'air', genre: 'calcul', points: q.air.slice(0, i + 1).map((y, j): Point => ({ x: DEBUT + j, y })) },
      ],
    }),
    instant: (i) => {
      const h = DEBUT + i, air = e(q.air[i]!, 2);
      if (i === HEURES) return fr ? `À 6 h, le lendemain : air ${air} °C. La journée est finie.` : `At 06:00 the next day: air ${air} °C. The day is over.`;
      const d = e(soir(h, g.froid, 5), 0), v = e(q.u[i]!, 2), p = soir(h, g.prix, 10);
      return fr
        ? `À ${heure(h)} : air ${air} °C, dehors ${d} °C, ${p} centimes par kWh. Le plan va jusqu’à ${heure(h + g.horizon)} ; il chauffe à ${v} kW pendant l’heure qui vient.`
        : `At ${heure(h)}: air ${air} °C, outside ${d} °C, ${p} cents per kWh. The plan runs until ${heure(h + g.horizon)}; it heats at ${v} kW for the coming hour.`;
    },
    bilan: fr
      ? `${q.debut === null ? 'Aucun chauffage d’avance avant 18 h.' : `Le chauffage prend de l’avance à partir de ${heure(q.debut)}.`} À 18 h, l’air est à ${e(q.a18h, 2)} °C. ${froide ? `Ensuite, il descend jusqu’à ${e(q.min, 2)} °C, sous la limite de 19 °C.` : 'Il ne passe jamais sous 19 °C.'} Facture : ${e(q.cout)} centimes pour 24 heures.`
      : `${q.debut === null ? 'No heating ahead of time before 18:00.' : `Heating ahead starts at ${heure(q.debut)}.`} At 18:00, the air is at ${e(q.a18h, 2)} °C. ${froide ? `Then it falls to ${e(q.min, 2)} °C, below the 19 °C limit.` : 'It never goes below 19 °C.'} Bill: ${e(q.cout)} cents for 24 hours.`,
  };
}

const definitions: Record<string, Definition> = {
  'chauffer-avant-le-froid': {
    titre: { fr: 'Le froid arrive à 18 h : quand chauffer ?', en: 'The cold arrives at 18:00: when to heat?' },
    reglages: {
      horizon: { nom: { fr: 'Horizon', en: 'Horizon' }, choix: choix([1, 3, 6, 12], 'h'), defaut: 12 },
      prix: { nom: { fr: 'Prix du soir (10 le reste du temps)', en: 'Evening price (10 the rest of the time)' }, choix: [10, 11, 20, 40].map((valeur) => ({ valeur, nom: { fr: `${valeur} centimes`, en: `${valeur} cents` } })), defaut: 20 },
      froid: { nom: { fr: 'Dehors, de 18 h à minuit', en: 'Outside, 18:00 to midnight' }, choix: choix([-5, -13], '°C'), defaut: -5 },
    },
    prediction: {
      question: {
        fr: 'L’électricité coûte maintenant 10 centimes toute la journée, soir compris. Il fera −5 °C dehors à partir de 18 h, et la commande le voit 12 heures à l’avance. Quand se met-elle à chauffer plus que nécessaire pour tenir 19 °C ?',
        en: 'Electricity now costs 10 cents all day, evening included. It will be −5 °C outside from 18:00, and the controller sees it 12 hours ahead. When does it start heating more than needed to hold 19 °C?',
      },
      choix: [
        { fr: 'Dès qu’elle voit venir le froid, vers 7 h', en: 'As soon as it sees the cold coming, around 07:00' },
        { fr: 'Une heure ou deux avant 18 h', en: 'An hour or two before 18:00' },
        { fr: 'Jamais : elle attend 18 h', en: 'Never: it waits for 18:00' },
      ],
      bonne: 2,
      essai: { horizon: 12, prix: 10, froid: -5 },
      consigne: { fr: 'Vérifie : garde l’horizon de 12 h et −5 °C, choisis 10 centimes, puis va au bout de la journée.', en: 'Check it: keep the 12 h horizon and −5 °C, choose 10 cents, then play to the end of the day.' },
      explication: {
        fr: 'Elle attend. À 18 h, l’air est à 19,00 °C, et il y reste : le radiateur suffit à tenir pendant le froid. Chauffer plus tôt rendrait la pièce plus chaude, donc plus de chaleur fuirait dehors, et rien n’y gagnerait. La journée coûte 158,4 centimes. Avec 20 centimes le soir, elle prenait de l’avance dès 16 h. Ici, la puissance ne change qu’une fois par heure : avec un pas plus fin, elle partirait un peu plus tard. Essaie maintenant −13 °C, puis un horizon plus court.',
        en: 'It waits. At 18:00, the air is at 19.00 °C, and it stays there: the radiator is strong enough to hold during the cold. Heating earlier would make the room warmer, so more heat would leak outside, with nothing gained. The day costs 158.4 cents. With 20 cents in the evening, it started ahead at 16:00. Here the power changes only once an hour: with a finer step, it would start a little later. Now try −13 °C, then a shorter horizon.',
      },
    },
    calculer: (v, langue) => calculer({ horizon: v['horizon']!, prix: v['prix']!, froid: v['froid']! }, langue),
  },
};
export default definitions;
