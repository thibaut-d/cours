import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

const G = 9.81; // m/s²

/** Durée de chute selon trois formules. `unite` : durée de l’unité de temps, en secondes (1 ou 60). */
export function chutes(h: number, unite: number) {
  const g = G * unite ** 2;
  const bruts = [h / g, Math.sqrt(h / g), Math.sqrt((2 * h) / g)];
  return { bruts, secondes: bruts.map((b) => b * unite) };
}

const FORMULES = ['A h/g', 'B √(h/g)', 'C √(2h/g)'];

function comparer(h: number, unite: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { bruts, secondes } = chutes(h, unite);
  const vraie = secondes[2]!;
  const u = unite === 1 ? 's' : 'min';
  const ecart = (t: number) => {
    const p = Math.round((t / vraie - 1) * 100);
    return `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)} %`;
  };
  const brut = (v: number) => nombre(v, langue, unite === 1 ? 2 : v < 0.01 ? 5 : 4);
  const enSecondes = secondes.map((t) => `${nombre(t, langue, 2)} s`);
  return {
    images: 1,
    dessin: () => ({
      entetes: fr ? ['Formule', 'Calcul', 'En s', 'Écart'] : ['Formula', 'Result', 'In s', 'Error'],
      lignes: FORMULES.map((f, i) => [f, brut(bruts[i]!), enSecondes[i]!, ecart(secondes[i]!)]),
    }),
    instant: () =>
      fr
        ? `Pierre lâchée de ${h} m, g = ${nombre(G * unite ** 2, langue, unite === 1 ? 2 : 0)} m/${u}². Vraie durée : ${enSecondes[2]}.`
        : `Stone dropped from ${h} m, g = ${nombre(G * unite ** 2, langue, unite === 1 ? 2 : 0)} m/${u}². True time: ${enSecondes[2]}.`,
    bilan: fr
      ? `Calcul en ${unite === 1 ? 'secondes' : 'minutes, puis reconverti en secondes'} : A donne ${enSecondes[0]}, B ${enSecondes[1]}, C ${enSecondes[2]}.`
      : `Worked out in ${unite === 1 ? 'seconds' : 'minutes, then converted back to seconds'}: A gives ${enSecondes[0]}, B ${enSecondes[1]}, C ${enSecondes[2]}.`,
  };
}

const definitions: Record<string, Definition> = {
  'trois-formules': {
    titre: { fr: 'Change l’unité de temps', en: 'Change the unit of time' },
    reglages: {
      unite: {
        nom: { fr: 'Unité de temps du calcul', en: 'Unit of time in the calculation' },
        choix: [
          { valeur: 1, nom: { fr: 'seconde', en: 'second' } },
          { valeur: 60, nom: { fr: 'minute', en: 'minute' } },
        ],
        defaut: 1,
      },
      h: {
        nom: { fr: 'Hauteur de chute', en: 'Drop height' },
        choix: [5, 20, 80].map((valeur) => ({ valeur, nom: { fr: `${valeur} m`, en: `${valeur} m` } })),
        defaut: 20,
      },
    },
    prediction: {
      question: {
        fr: 'De 20 m, la pierre tombe en 2,02 s. En secondes, A donne 2,04 s, B 1,43 s et C 2,02 s. On refait le calcul en minutes, puis on reconvertit. Quelles formules redonnent leur durée ?',
        en: 'From 20 m, the stone falls in 2.02 s. In seconds, A gives 2.04 s, B 1.43 s and C 2.02 s. We redo the calculation in minutes, then convert back. Which formulas give their time again?',
      },
      choix: [
        { fr: 'A et C, les plus proches de la vraie durée', en: 'A and C, the closest to the true time' },
        { fr: 'B et C, mais pas A', en: 'B and C, but not A' },
        { fr: 'Les trois : la pierre ne change pas', en: 'All three: the stone has not changed' },
      ],
      bonne: 1,
      essai: { unite: 60 },
      consigne: { fr: 'Vérifie : règle l’unité de temps sur la minute.', en: 'Check it: set the unit of time to the minute.' },
      explication: {
        fr: 'A tombe à 0,03 s : elle semblait juste par hasard, à cette hauteur et en secondes. B redonne 1,43 s : elle résiste au changement d’unité, et pourtant elle est fausse. Essaie aussi 80 m, en secondes : A donne le double de la vraie durée.',
        en: 'A drops to 0.03 s: it only looked right by chance, at this height and in seconds. B gives 1.43 s again: it survives the change of unit, and yet it is wrong. Try 80 m in seconds too: A gives twice the true time.',
      },
    },
    calculer: (v, langue) => comparer(v['h']!, v['unite']!, langue),
  },
};
export default definitions;
