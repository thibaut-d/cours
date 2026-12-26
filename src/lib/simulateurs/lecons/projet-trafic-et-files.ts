import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

export const HEURE = 3600;
/** Une rue, une voie, une heure de pointe qui commence sans file. Le vert dure 60 % du cycle ; une voiture prend 2 s de vert. */
export function heure(lam: number, cycle: number, graine: number) {
  const h = generateur(graine), vert = (3 * cycle) / 5, suite: Point[] = [{ x: 0, y: 0 }];
  let [file, prise, plus, total, n, haut] = [0, 0, 0, 0, 0, 0];
  for (let t = 0; t < HEURE; t++) {
    if (h() < lam / 3600) (file++, n++);
    if (t % cycle < vert) {
      if (prise === 0 && file > 0) (file--, (prise = 2));
      if (prise > 0) prise--;
    }
    plus = Math.max(plus, file);
    haut = Math.max(haut, file);
    total += file;
    // Un point toutes les 10 s : la plus longue file de cette tranche.
    if (t % 10 === 9) (suite.push({ x: (t + 1) / 60, y: haut }), (haut = 0));
  }
  return { n, plus, total, fin: file, suite };
}
/** Voitures par heure que le feu peut laisser passer : 1 800 par heure de vert, 60 % du temps. */
export const CAPACITE = 1080;

function echelle(max: number): { max: number; pas: number } {
  const pas = [5, 10, 20, 50].find((k) => k * 5 >= max) ?? 100;
  return { max: Math.ceil(max / pas) * pas, pas };
}
function feu(lam: number, cycle: number, graine: number, langue: Langue): Resultat {
  const fr = langue === 'fr', { n, plus, fin, suite } = heure(lam, cycle, graine), vert = (3 * cycle) / 5;
  const e = (v: number) => nombre(v, langue, 0);
  const debut = fr
    ? `Vert ${vert} s, puis rouge ${cycle - vert} s. ${e(n)} voitures arrivent dans l’heure. La plus longue file compte ${plus} voitures.`
    : `Green ${vert} s, then red ${cycle - vert} s. ${e(n)} cars arrive in the hour. The longest queue has ${plus} cars.`;
  const suiteTexte = lam > CAPACITE
    ? fr
      ? `Le feu peut laisser passer ${e(CAPACITE)} voitures par heure, et il en arrive davantage. À la fin, ${fin} voitures attendent encore. Dans ce modèle, la file grandirait tant que durerait la pointe.`
      : `The light can let ${e(CAPACITE)} cars per hour through, and more than that arrive. At the end, ${fin} cars are still waiting. In this model, the queue would grow for as long as the peak lasted.`
    : fr
      ? `Le feu peut laisser passer ${e(CAPACITE)} voitures par heure : à la longue, il suffit.`
      : `The light can let ${e(CAPACITE)} cars per hour through: in the long run, that is enough.`;
  const texte = `${debut} ${suiteTexte}`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 60, pas: 10, nom: fr ? 'temps (min)' : 'time (min)' },
      y: { min: 0, ...echelle(plus + 1), nom: fr ? 'voitures en attente' : 'cars waiting' },
      series: [{ nom: fr ? 'plus longue file, par tranche de 10 s' : 'longest queue in each 10 s', genre: 'calcul', points: suite }],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

export const [DEBITS, CYCLES, GRAINES] = [[600, 800, 1000, 1200], [40, 60, 80, 100, 120], [2026, 2027, 2028]];
const definitions: Record<string, Definition> = {
  'feu-et-file': {
    titre: { fr: 'Une rue, un feu, une heure de pointe', en: 'One street, one light, one rush hour' },
    reglages: {
      debit: { nom: { fr: 'Voitures par heure', en: 'Cars per hour' }, choix: choix(DEBITS, ''), defaut: 800 },
      cycle: {
        nom: { fr: 'Durée du feu : vert + rouge', en: 'Light timing: green + red' },
        choix: CYCLES.map((valeur) => ({ valeur, nom: { fr: `${(3 * valeur) / 5} + ${(2 * valeur) / 5} s`, en: `${(3 * valeur) / 5} + ${(2 * valeur) / 5} s` } })),
        defaut: 60,
      },
      graine: { nom: { fr: 'Heure tirée au hasard (graine)', en: 'Random hour (seed)' }, choix: GRAINES.map((valeur) => ({ valeur, nom: { fr: `${valeur}`, en: `${valeur}` } })), defaut: 2026 },
    },
    prediction: {
      question: {
        fr: 'Il arrive 800 voitures par heure. Le vert dure 36 s, le rouge 24 s. On double les deux : 72 s de vert, puis 48 s de rouge. La plus longue file de l’heure devient…',
        en: '800 cars per hour arrive. The green lasts 36 s, the red 24 s. We double both: 72 s of green, then 48 s of red. The longest queue of the hour becomes…',
      },
      choix: [
        { fr: 'nettement plus courte', en: 'clearly shorter' },
        { fr: 'à peu près la même', en: 'about the same' },
        { fr: 'nettement plus longue', en: 'clearly longer' },
      ],
      bonne: 2,
      essai: { debit: 800, cycle: 120 },
      consigne: { fr: 'Vérifie : garde 800 voitures par heure et choisis 72 + 48 s. Change ensuite l’heure tirée au hasard, puis le débit.', en: 'Check it: keep 800 cars per hour and choose 72 + 48 s. Then change the random hour, and the flow.' },
      explication: {
        fr: 'Nettement plus longue. Pour les trois heures proposées, elle passe de 12 à 19 voitures, de 9 à 16 et de 10 à 15. Le vert occupe toujours 60 % du temps : il ne passe pas plus de voitures par heure. Mais le rouge dure deux fois plus, et les voitures s’accumulent pendant le rouge. À 1 200 voitures par heure, le feu ne suffit plus : la file grandit toute l’heure, quel que soit le cycle.',
        en: 'Clearly longer. For the three hours on offer, it goes from 12 to 19 cars, from 9 to 16 and from 10 to 15. Green still takes 60% of the time: no more cars can pass per hour. But the red lasts twice as long, and cars pile up during the red. At 1,200 cars per hour, the light is no longer enough: the queue grows all hour, whatever the cycle.',
      },
    },
    calculer: (v, langue) => feu(v['debit']!, v['cycle']!, v['graine']!, langue),
  },
};
export default definitions;
