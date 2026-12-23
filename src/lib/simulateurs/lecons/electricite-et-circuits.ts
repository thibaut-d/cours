import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Constante de temps R·C, en secondes ; R en kΩ, C en µF. */
export const tau = (R: number, C: number) => (R * C) / 1000;
/** Tension (V) d’un condensateur vide au départ, chargé pendant `t` secondes par une source `vs` à travers R. */
export const tension = (R: number, C: number, vs: number, t: number) => vs * (1 - Math.exp(-t / tau(R, C)));
/** Durée (s) pour atteindre la part `p` de la tension de la source. */
export const duree = (R: number, C: number, p: number) => -tau(R, C) * Math.log(1 - p);

const FIN = 100; // s
const [R0, C0, VS0] = [10, 1000, 10];

function charge(R: number, C: number, vs: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, c = 1) => nombre(v, langue, c);
  // Quatre points par seconde : la charge la plus rapide reste une courbe lisse.
  const courbe = (r: number, c: number, s: number, fin: number) =>
    Array.from({ length: fin * 4 + 1 }, (_, k) => ({ x: k / 4, y: tension(r, c, s, k / 4) }));
  const t90 = duree(R, C, 0.9);
  const courant = vs / R; // mA
  return {
    images: FIN + 1,
    dessin: (i) => ({
      x: { min: 0, max: FIN, pas: 20, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: 0, max: 20, pas: 5, nom: fr ? 'tension du condensateur (V)' : 'capacitor voltage (V)' },
      series: [
        { nom: fr ? 'repère : 10 kΩ, 1 000 µF, source de 10 V' : 'reference: 10 kΩ, 1,000 µF, 10 V source', genre: 'reference', points: courbe(R0, C0, VS0, FIN) },
        { nom: fr ? '90 % de la tension de ta source' : '90% of your source voltage', genre: 'second', points: [{ x: 0, y: 0.9 * vs }, { x: FIN, y: 0.9 * vs }] },
        { nom: fr ? 'ton condensateur' : 'your capacitor', genre: 'calcul', points: courbe(R, C, vs, i) },
      ],
    }),
    instant: (i) => {
      const v = n(tension(R, C, vs, i), 2);
      const c = courant * Math.exp(-i / tau(R, C));
      // La source n’est jamais tout à fait atteinte, ni le courant nul : l’arrondi le dit.
      const presque = v === n(vs, 2) ? (fr ? 'presque ' : 'almost ') : '';
      const mA = c < 0.0005 ? (fr ? 'moins de 0,001' : 'less than 0.001') : n(c, 3);
      return fr ? `Après ${i} s : ${presque}${v} V. Le courant vaut ${mA} mA.` : `After ${i} s: ${presque}${v} V. The current is ${mA} mA.`;
    },
    bilan: fr
      ? `Temps de charge, jusqu’à ${n(0.9 * vs)} V (90 % de la source) : ${n(t90)} s. Courant au départ : ${n(courant, 2)} mA.`
      : `Charging time, up to ${n(0.9 * vs)} V (90% of the source): ${n(t90)} s. Starting current: ${n(courant, 2)} mA.`,
  };
}

const definitions: Record<string, Definition> = {
  'temps-de-charge': {
    titre: { fr: 'Charge le condensateur', en: 'Charge the capacitor' },
    reglages: {
      R: { nom: { fr: 'Résistance R', en: 'Resistance R' }, choix: choix([5, 10, 20], 'kΩ'), defaut: R0 },
      C: { nom: { fr: 'Capacité C', en: 'Capacitance C' }, choix: choix([500, 1000, 2000], 'µF'), defaut: C0 },
      vs: { nom: { fr: 'Tension de la source', en: 'Source voltage' }, choix: choix([5, 10, 20], 'V'), defaut: VS0 },
    },
    prediction: {
      question: {
        fr: 'Avec 10 kΩ et 1 000 µF, le temps de charge est de 23,0 s. Tu doubles la résistance et tu doubles la capacité. Le temps de charge devient…',
        en: 'With 10 kΩ and 1,000 µF, the charging time is 23.0 s. You double the resistance and you double the capacitance. The charging time becomes…',
      },
      choix: [
        { fr: '23,0 s : les deux se compensent', en: '23.0 s: the two cancel out' },
        { fr: 'environ 46 s : deux fois plus', en: 'about 46 s: twice as long' },
        { fr: 'environ 92 s : quatre fois plus', en: 'about 92 s: four times as long' },
      ],
      bonne: 2,
      essai: { R: 20, C: 2000, vs: 10 },
      consigne: { fr: 'Vérifie : règle R sur 20 kΩ, C sur 2 000 µF, et laisse la source à 10 V.', en: 'Check it: set R to 20 kΩ, C to 2,000 µF, and leave the source at 10 V.' },
      explication: {
        fr: 'Il faut 92,1 s, quatre fois plus. Il y a deux fois plus de charge à apporter, et le courant est deux fois plus faible : 0,50 mA au départ, au lieu de 1,00 mA. Les deux effets se multiplient. Essaie maintenant une source de 20 V : encore 92,1 s.',
        en: 'It takes 92.1 s, four times as long. There is twice as much charge to bring, and the current is half as large: 0.50 mA at the start, instead of 1.00 mA. The two effects multiply. Now try a 20 V source: 92.1 s again.',
      },
    },
    calculer: (v, langue) => charge(v['R']!, v['C']!, v['vs']!, langue),
  },
};
export default definitions;
