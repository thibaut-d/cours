import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Loi d’Amdahl : le travail reste le même, la part séquentielle `s` ne se partage pas, le reste se partage entre `c` cœurs. */
export const acceleration = (s: number, c: number) => 1 / (s + (1 - s) / c);
/** Gustafson : la part séquentielle `s` est mesurée sur la machine à `c` cœurs, et le travail partagé grandit avec `c`. */
export const gustafson = (s: number, c: number) => s + (1 - s) * c;
/** Part séquentielle apparente d’une accélération mesurée `a` avec `c` cœurs : la loi d’Amdahl, lue à l’envers. */
export const partApparente = (a: number, c: number) => (1 / a - 1 / c) / (1 - 1 / c);
/** Durée sur un cœur, en s. */
export const DUREE = 100;
export const COEURS = [2, 8, 100, 1000];

const courbe = (s: number, c: number) => Array.from({ length: 61 }, (_, i) => c ** (i / 60)).map((x) => ({ x, y: acceleration(s, x) }));

function calculer(pourcent: number, c: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d);
  const s = pourcent / 100, a = acceleration(s, c), seq = DUREE * s, par = (DUREE * (1 - s)) / c;
  const nom = fr ? 'ton réglage, jusqu’au nombre de cœurs choisi' : 'your setting, up to the chosen number of cores';
  return {
    images: 1,
    dessin: () => ({
      x: { min: 1, max: 1000, pas: 1, log: true, nom: fr ? 'nombre de cœurs' : 'number of cores' },
      y: { min: 1, max: 1000, pas: 1, log: true, nom: fr ? 'combien de fois plus vite' : 'how many times faster' },
      series: [
        { nom: fr ? 'partage parfait' : 'perfect sharing', genre: 'reference', points: [{ x: 1, y: 1 }, { x: 1000, y: 1000 }] },
        { nom, genre: 'second', points: courbe(s, c) },
        { nom: '', genre: 'points', points: [{ x: c, y: a }] },
      ],
    }),
    instant: () => (fr ? `Avec ${e(c, 0)} cœurs, dans le modèle : ${e(a)} fois plus vite.` : `With ${e(c, 0)} cores, in the model: ${e(a)} times faster.`),
    bilan: fr
      ? `${e(pourcent, 0)} % séquentiel, ${e(c, 0)} cœurs. Dans le modèle, 100 s deviennent ${e(seq + par)} s : ${e(seq)} s séquentielles et ${e(par)} s partagées. C’est ${e(a)} fois plus vite.`
      : `${e(pourcent, 0)}% serial, ${e(c, 0)} cores. In the model, 100 s become ${e(seq + par)} s: ${e(seq)} s serial and ${e(par)} s shared. That is ${e(a)} times faster.`,
  };
}

const definitions: Record<string, Definition> = {
  'acceleration-maximale': {
    titre: { fr: 'Mille cœurs : combien de fois plus vite ?', en: 'A thousand cores: how many times faster?' },
    reglages: {
      sequentiel: { nom: { fr: 'Part séquentielle', en: 'Serial fraction' }, choix: choix([0, 1, 5, 10, 25], '%'), defaut: 10 },
      coeurs: { nom: { fr: 'Nombre de cœurs', en: 'Number of cores' }, choix: choix(COEURS, ''), defaut: 8 },
    },
    prediction: {
      question: {
        fr: 'Un calcul dure 100 s sur un cœur. 10 s sont séquentielles, 90 s se partagent parfaitement. Avec 8 cœurs, il va 4,7 fois plus vite. Et avec 1 000 cœurs ?',
        en: 'A calculation takes 100 s on one core. 10 s are serial, 90 s can be shared perfectly. With 8 cores, it goes 4.7 times faster. And with 1,000 cores?',
      },
      choix: [
        { fr: 'environ 900 fois plus vite', en: 'about 900 times faster' },
        { fr: 'environ 100 fois plus vite', en: 'about 100 times faster' },
        { fr: 'environ 10 fois plus vite', en: 'about 10 times faster' },
      ],
      bonne: 2,
      essai: { sequentiel: 10, coeurs: 1000 },
      consigne: { fr: 'Vérifie : garde 10 % séquentiel et choisis 1 000 cœurs.', en: 'Check it: keep 10% serial and choose 1,000 cores.' },
      explication: {
        fr: '9,9 fois plus vite. Les mille cœurs réduisent la partie partagée à 0,1 s. Mais les 10,0 s séquentielles restent entières : le total est de 10,1 s. Essaie ensuite 1 % séquentiel.',
        en: '9.9 times faster. The thousand cores cut the shared part to 0.1 s. But the 10.0 s of serial work remain in full: the total is 10.1 s. Then try 1% serial.',
      },
    },
    calculer: (v, langue) => calculer(v['sequentiel']!, v['coeurs']!, langue),
  },
};
export default definitions;
