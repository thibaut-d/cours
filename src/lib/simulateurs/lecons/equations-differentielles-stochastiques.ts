import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/** La pièce : cible en °C, départ en °C, constante de temps en heures. */
export const CIBLE = 20;
export const DEPART = 15;
export const TAU = 10;
export const TRAJECTOIRES = 400;
export const GRAINE = 2026;
const DESSINEES = 5;

/** Loi normale centrée réduite, par paires (Box-Muller). */
export function normales(graine: number): () => number {
  const u = generateur(graine);
  let reserve: number | undefined;
  return () => {
    if (reserve !== undefined) {
      const z = reserve;
      reserve = undefined;
      return z;
    }
    const r = Math.sqrt(-2 * Math.log(1 - u()));
    const a = 2 * Math.PI * u();
    reserve = r * Math.sin(a);
    return r * Math.cos(a);
  };
}

/** Euler-Maruyama : TRAJECTOIRES températures, gardées tous les `bloc` pas. */
export function trajectoires(s: number, h: number, duree: number): Float64Array[] {
  const pas = Math.round(duree / h);
  const bloc = Math.max(1, Math.round(pas / 50));
  const z = normales(GRAINE);
  const u = new Float64Array(TRAJECTOIRES).fill(DEPART);
  const sortie = [u.slice()];
  const secousse = s * Math.sqrt(h);
  for (let k = 1; k <= pas; k++) {
    for (let m = 0; m < TRAJECTOIRES; m++) u[m] = u[m]! - ((u[m]! - CIBLE) * h) / TAU + secousse * z();
    if (k % bloc === 0) sortie.push(u.slice());
  }
  return sortie;
}
export function resume(l: Float64Array) {
  let [somme, carres] = [0, 0];
  for (const v of l) somme += v;
  const moyenne = somme / l.length;
  for (const v of l) carres += (v - moyenne) ** 2;
  return { moyenne, ecart: Math.sqrt(carres / l.length) };
}
/** Moyenne et écart type exacts du calcul pas à pas, après n pas de h heures. */
export function theorie(s: number, h: number, n: number) {
  const r = 1 - h / TAU;
  let variance = 0;
  for (let k = 0; k < n; k++) variance = r * r * variance + s * s * h;
  return { moyenne: CIBLE + (DEPART - CIBLE) * r ** n, ecart: Math.sqrt(variance) };
}

function piece(s: number, h: number, duree: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const film = trajectoires(s, h, duree);
  const images = film.length;
  const temps = film.map((_, i) => (i * duree) / (images - 1));
  const stats = film.map(resume);
  const v = (x: number, c = 1) => nombre(x, langue, c);
  const fin = theorie(s, h, Math.round(duree / h));
  const large = h >= 2 * TAU;
  const suite = large
    ? images === 2
      ? fr
        ? ' Un seul pas de 25 h a déjà sauté par-dessus la cible de 20 °C : ce pas est trop grand pour cette pièce.'
        : ' A single 25 h step has already jumped over the 20 °C target: this step is too large for this room.'
      : fr
        ? ' Avec un pas de 25 h, le calcul saute d’un côté à l’autre de la cible, de plus en plus loin. C’est le calcul qui s’emballe, pas la pièce.'
        : ' With a 25 h step, the calculation jumps from one side of the target to the other, farther each time. The calculation runs away, not the room.'
    : '';
  return {
    images,
    dessin: (i) => {
      const n = i + 1;
      const bord = (signe: number) => stats.slice(0, n).map((e, k) => ({ x: temps[k]!, y: e.moyenne + signe * 1.96 * e.ecart }));
      return {
        x: { min: 0, max: duree, pas: duree / 5, nom: fr ? 'temps (h)' : 'time (h)' },
        y: large ? { min: -60, max: 100, pas: 40, nom: fr ? 'température (°C)' : 'temperature (°C)' } : { min: 10, max: 30, pas: 5, nom: fr ? 'température (°C)' : 'temperature (°C)' },
        series: [
          { nom: fr ? 'éventail : environ 95 % des trajectoires' : 'fan: about 95% of the paths', genre: 'aire', points: i ? [...bord(1), ...bord(-1).reverse()] : [] },
          ...Array.from({ length: DESSINEES }, (_, m) => ({
            nom: m ? '' : fr ? 'cinq trajectoires sur 400' : 'five paths out of 400',
            genre: 'second' as const,
            points: film.slice(0, n).map((l, k) => ({ x: temps[k]!, y: l[m]! })),
          })),
          { nom: fr ? 'moyenne des 400' : 'mean of the 400', genre: 'reference', points: stats.slice(0, n).map((e, k) => ({ x: temps[k]!, y: e.moyenne })) },
        ],
      };
    },
    instant: (i) => {
      const e = stats[i]!;
      const t = v(temps[i]!, Number.isInteger(temps[i]!) ? 0 : 1);
      return fr
        ? `À ${t} h, mesuré sur 400 trajectoires : moyenne ${v(e.moyenne)} °C, éventail de ± ${v(1.96 * e.ecart)} °C autour d’elle.`
        : `At ${t} h, measured on 400 paths: mean ${v(e.moyenne)} °C, fan of ± ${v(1.96 * e.ecart)} °C around it.`;
    },
    bilan: fr
      ? `Ce que la théorie prévoit pour ce calcul après ${duree} h : moyenne ${v(fin.moyenne)} °C, éventail de ± ${v(1.96 * fin.ecart)} °C (95 % des trajectoires).${suite}`
      : `What theory predicts for this calculation after ${duree} h: mean ${v(fin.moyenne)} °C, fan of ± ${v(1.96 * fin.ecart)} °C (95% of the paths).${suite}`,
  };
}

const definitions: Record<string, Definition> = {
  'piece-bousculee': {
    titre: { fr: 'Une pièce bousculée sans arrêt', en: 'A room shaken all the time' },
    reglages: {
      s: { nom: { fr: 'Intensité du bruit, s', en: 'Noise intensity, s' }, choix: choix([0.25, 0.5, 1], '°C/√h'), defaut: 0.5 },
      h: { nom: { fr: 'Pas du calcul, h', en: 'Calculation step, h' }, choix: choix([0.5, 2.5, 5, 25], 'h'), defaut: 0.5 },
      duree: { nom: { fr: 'Durée suivie', en: 'Duration' }, choix: choix([25, 100], 'h'), defaut: 25 },
    },
    prediction: {
      question: {
        fr: 'Après 25 h, l’éventail s’étend à environ 2,2 °C de chaque côté de la moyenne. Les secousses continuent. Et après 100 h, quatre fois plus tard ?',
        en: 'After 25 h, the fan reaches about 2.2 °C on each side of the mean. The shaking goes on. What about after 100 h, four times later?',
      },
      choix: [
        { fr: 'environ 4,4 °C, le double', en: 'about 4.4 °C, twice as much' },
        { fr: 'environ 8,8 °C, quatre fois plus', en: 'about 8.8 °C, four times as much' },
        { fr: 'environ 2,2 °C, comme avant', en: 'about 2.2 °C, as before' },
      ],
      bonne: 2,
      essai: { s: 0.5, h: 0.5, duree: 100 },
      consigne: { fr: 'Vérifie : garde le bruit à 0,5 et le pas à 0,5 h, passe la durée à 100 h, et lis le bilan.', en: 'Check it: keep the noise at 0.5 and the step at 0.5 h, set the duration to 100 h, and read the summary.' },
      explication: {
        fr: 'L’éventail reste à ± 2,2 °C. Une molécule d’encre additionne tous ses chocs ; la pièce, elle, les oublie, car les murs la ramènent vers 20 °C. Double le bruit : l’éventail passe à ± 4,4 °C, et la moyenne prévue ne bouge pas. Puis essaie un pas de 25 h.',
        en: 'The fan stays at ± 2.2 °C. An ink molecule adds up all its shocks; the room forgets them, because its walls bring it back towards 20 °C. Double the noise: the fan becomes ± 4.4 °C, and the predicted mean does not move. Then try a 25 h step.',
      },
    },
    calculer: (v, langue) => piece(v['s']!, v['h']!, v['duree']!, langue),
  },
};
export default definitions;
