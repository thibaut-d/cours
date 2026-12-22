import type { Langue } from '../../libelles.ts';
import { choix, type Definition, type Resultat } from '../types.ts';

/** Petit format inventé : exposants de −1 à 2, `bits` bits de mantisse, nombres positifs. */
export const DEBUTS = [0.5, 1, 2, 4];
export const ecart = (debut: number, bits: number) => debut / 2 ** bits;
/** Les nombres du format de `debut` (compris) au double de `debut` (exclu). */
export const nombresEcrits = (debut: number, bits: number) => Array.from({ length: 2 ** bits }, (_, m) => debut + m * ecart(debut, bits));

const ecrire = (v: number, langue: Langue) => v.toLocaleString(langue, { maximumFractionDigits: 6 });

function format(bits: number, zone: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const debuts = zone ? [zone] : DEBUTS;
  const points = debuts.flatMap((d) => nombresEcrits(d, bits).map((x) => ({ x, y: ecart(d, bits) })));
  const n = (v: number) => ecrire(v, langue);
  const [debut, fin] = [debuts[0]!, debuts.at(-1)! * 2];
  const liste = points.length <= 8 ? ` : ${points.map((p) => n(p.x)).join(' ; ')}` : '';
  const ecarts = debuts.map((d) => n(ecart(d, bits)));
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 8, pas: 1, nom: fr ? 'nombre écrit' : 'number written' },
      y: { min: 0.01, max: 10, pas: 1, nom: fr ? 'écart avec le nombre suivant' : 'gap to the next number', log: true },
      series: [{ nom: fr ? 'un point par nombre' : 'one dot per number', genre: 'points', points }],
    }),
    instant: () =>
      fr
        ? `De ${n(debut)} à ${n(fin)} (${n(fin)} exclu), ${points.length} nombres${liste}.`
        : `From ${n(debut)} to ${n(fin)} (${n(fin)} not included), ${points.length} numbers${liste.replace(' :', ':').replaceAll(' ;', ',')}.`,
    bilan: zone
      ? fr ? `Écart entre deux voisins : ${ecarts[0]}.` : `Gap between two neighbours: ${ecarts[0]}.`
      : fr ? `Écarts, de la gauche vers la droite : ${ecarts.join(' ; ')}.` : `Gaps, from left to right: ${ecarts.join(', ')}.`,
  };
}

const zones: { valeur: number; nom: { fr: string; en: string } }[] = [
  { valeur: 0.5, nom: { fr: 'de 0,5 à 1', en: 'from 0.5 to 1' } },
  { valeur: 1, nom: { fr: 'de 1 à 2', en: 'from 1 to 2' } },
  { valeur: 2, nom: { fr: 'de 2 à 4', en: 'from 2 to 4' } },
  { valeur: 4, nom: { fr: 'de 4 à 8', en: 'from 4 to 8' } },
  { valeur: 0, nom: { fr: 'tout', en: 'all' } },
];

const definitions: Record<string, Definition> = {
  'nombres-ecrits': {
    titre: { fr: 'Cherche les nombres que la machine peut écrire', en: 'Find the numbers the machine can write' },
    reglages: {
      bits: { nom: { fr: 'Bits de mantisse', en: 'Mantissa bits' }, choix: choix([1, 2, 3, 4, 5], ''), defaut: 2 },
      zone: { nom: { fr: 'Zone', en: 'Range' }, choix: zones, defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec 2 bits de mantisse, le petit format écrit 4 nombres de 1 à 2 (2 exclu). Combien en écrit-il de 4 à 8 (8 exclu) ?',
        en: 'With 2 mantissa bits, the small format writes 4 numbers from 1 to 2 (2 not included). How many does it write from 4 to 8 (8 not included)?',
      },
      choix: [
        { fr: '16 : la zone est quatre fois plus longue', en: '16: the range is four times longer' },
        { fr: '4 : autant qu’entre 1 et 2', en: '4: as many as between 1 and 2' },
        { fr: '1 : seulement le début, 4', en: '1: only the start, 4' },
      ],
      bonne: 1,
      essai: { bits: 2, zone: 4 },
      consigne: { fr: 'Vérifie : garde 2 bits et choisis la zone de 4 à 8.', en: 'Check it: keep 2 bits and choose the range from 4 to 8.' },
      explication: {
        fr: 'Il en écrit 4 : 4 ; 5 ; 6 ; 7. Ils sont plus écartés : 1 au lieu de 0,25. Choisis « tout », puis ajoute des bits : chaque bit de plus divise les écarts par deux.',
        en: 'It writes 4 numbers: 4, 5, 6, 7. They are further apart: 1 instead of 0.25. Choose “all”, then add bits: each extra bit halves the gaps.',
      },
    },
    calculer: (v, langue) => format(v['bits']!, v['zone']!, langue),
  },
};
export default definitions;
