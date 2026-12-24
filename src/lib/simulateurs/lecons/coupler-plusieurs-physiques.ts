import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pièce de 500 J/K chauffée par 300 W, eau collée à elle : même température. Un tour par pas. */
export const PIECE = 500;
export const CHAUFFAGE = 300;
export const DUREE = 60;
/** Montée exacte, en °C par seconde. */
export const pente = (eau: number) => CHAUFFAGE / (PIECE + eau);
/** Un seul échange par pas de `h` secondes. `ordre` 0 : la pièce reçoit le flux et donne la température ; 1 : c’est l’eau. */
export function unTour(eau: number, h: number, ordre: number, duree = DUREE): number[] {
  const sortie = [20];
  let [T, flux] = [20, 0];
  for (let n = 0; n < Math.round(duree / h); n++) {
    const neuf = ordre === 0 ? T + (h * (CHAUFFAGE - flux)) / PIECE : T + (h * flux) / eau;
    flux = ordre === 0 ? (eau * (neuf - T)) / h : CHAUFFAGE - (PIECE * (neuf - T)) / h;
    T = neuf;
    sortie.push(T);
  }
  return sortie;
}
/** Ce que chaque pas fait à une erreur sur le flux, sans le signe moins. */
export const facteur = (eau: number, ordre: number) => (ordre === 0 ? eau / PIECE : PIECE / eau);

/** Au-delà de 1 000 °C, le nombre n’a plus de sens. */
export function degres(v: number, langue: Langue): string {
  const fr = langue === 'fr';
  if (Math.abs(v) < 1000) return `${nombre(v, langue)} °C`;
  if (v < 0) return fr ? 'moins de −1 000 °C' : 'below −1,000 °C';
  return fr ? 'plus de 1 000 °C' : 'over 1,000 °C';
}
const ecart = (v: number, langue: Langue) => (Math.abs(v) < 1000 ? `${nombre(Math.abs(v), langue)} °C` : langue === 'fr' ? 'plus de 1 000 °C' : 'over 1,000 °C');

function collees(eau: number, h: number, ordre: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const T = unTour(eau, h, ordre);
  const vrai = T.map((_, n) => 20 + pente(eau) * n * h);
  const ecarts = T.map((v, n) => Math.abs(v - vrai[n]!));
  const pire = ecarts.reduce((a, b) => Math.max(a, b), 0);
  const [fin, f] = [ecarts.at(-1)!, facteur(eau, ordre)];
  const bout = fr
    ? `À 1 min : calcul ${degres(T.at(-1)!, 'fr')}, vraie température ${degres(vrai.at(-1)!, 'fr')}.`
    : `At 1 min: calculation ${degres(T.at(-1)!, 'en')}, true temperature ${degres(vrai.at(-1)!, 'en')}.`;
  return {
    images: T.length,
    dessin: (i) => ({
      x: { min: 0, max: DUREE, pas: 10, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: 0, max: 60, pas: 20, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'vraie température' : 'true temperature', genre: 'reference', points: [{ x: 0, y: 20 }, { x: DUREE, y: vrai.at(-1)! }] },
        { nom: fr ? 'calcul, un tour par pas' : 'calculation, one turn per step', genre: 'calcul', points: T.slice(0, i + 1).map((y, n) => ({ x: n * h, y })) },
      ],
    }),
    instant: (i) =>
      fr
        ? `Après ${i * h} s : calcul ${degres(T[i]!, 'fr')}, vraie température ${degres(vrai[i]!, 'fr')}, écart ${ecart(ecarts[i]!, 'fr')}.`
        : `After ${i * h} s: calculation ${degres(T[i]!, 'en')}, true temperature ${degres(vrai[i]!, 'en')}, gap ${ecart(ecarts[i]!, 'en')}.`,
    bilan:
      f > 1
        ? fr
          ? `Les zigzags grandissent : le calcul explose. ${bout}`
          : `The zigzags grow: the calculation blows up. ${bout}`
        : f === 1
          ? fr
            ? `Les zigzags gardent la même taille : l’écart revient sans cesse à ${ecart(pire, 'fr')}, un pas sur deux. ${bout}`
            : `The zigzags keep the same size: the gap keeps coming back to ${ecart(pire, 'en')}, every other step. ${bout}`
          : fr
            ? `Les zigzags s’amortissent. Il reste un écart de ${ecart(fin, 'fr')}. ${bout}`
            : `The zigzags die down. A gap of ${ecart(fin, 'en')} remains. ${bout}`,
  };
}

const definitions: Record<string, Definition> = {
  'piece-et-eau-collees': {
    titre: { fr: 'La pièce et l’eau, à tour de rôle', en: 'Part and water, taking turns' },
    reglages: {
      eau: { nom: { fr: 'capacité de l’eau', en: 'heat capacity of the water' }, choix: choix([250, 500, 1000, 2000], 'J/K'), defaut: 1000 },
      ordre: {
        nom: { fr: 'qui calcule la température', en: 'who calculates the temperature' },
        choix: [
          { valeur: 0, nom: { fr: 'la pièce', en: 'the part' } },
          { valeur: 1, nom: { fr: 'l’eau', en: 'the water' } },
        ],
        defaut: 0,
      },
      pas: { nom: { fr: 'pas de temps', en: 'time step' }, choix: choix([1, 5, 10], 's'), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Avec 1 000 J/K d’eau et un pas de 10 s, le calcul s’affole. Tu prends un pas dix fois plus court, 1 s. Que se passe-t-il ?',
        en: 'With 1,000 J/K of water and a 10 s step, the calculation goes wild. You take a step ten times shorter, 1 s. What happens?',
      },
      choix: [
        { fr: 'Il se calme et suit la vraie température', en: 'It calms down and follows the true temperature' },
        { fr: 'Il s’affole encore, mais moins', en: 'It still goes wild, but less' },
        { fr: 'Il s’affole bien plus', en: 'It goes much wilder' },
      ],
      bonne: 2,
      essai: { eau: 1000, ordre: 0, pas: 1 },
      consigne: {
        fr: 'Garde 1 000 J/K et la pièce, choisis un pas de 1 s, puis lance le calcul.',
        en: 'Keep 1,000 J/K and the part, choose a 1 s step, then run the calculation.',
      },
      explication: {
        fr: 'Avec 10 s, le calcul donne −52,0 °C à 1 min. Avec 1 s, il dépasse déjà 1 000 °C d’écart après 13 s. À chaque pas, l’erreur sur la chaleur échangée double, quelle que soit la durée du pas : 60 pas la doublent bien plus souvent que 6. Essaie maintenant de confier la température à l’eau.',
        en: 'With 10 s, the calculation gives −52.0 °C at 1 min. With 1 s, the gap already exceeds 1,000 °C after 13 s. At each step, the error in the heat exchanged doubles, however long the step is: 60 steps double it far more often than 6. Now try letting the water calculate the temperature.',
      },
    },
    calculer: (v, langue) => collees(v['eau']!, v['pas']!, v['ordre']!, langue),
  },
};
export default definitions;
