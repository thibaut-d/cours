import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const rad = (degres: number) => (degres * Math.PI) / 180;
/** Position (en m) du bateau calculé quand les deux visées, qui se coupent sous `angle` degrés en (0 ; 0), glissent de `d1` et `d2` mètres vers le haut. */
export function croisement(angle: number, d1: number, d2: number): { x: number; y: number } {
  const u = rad(angle / 2);
  return { x: (d2 - d1) / (2 * Math.sin(u)), y: (d1 + d2) / (2 * Math.cos(u)) };
}
/** Conditionnement (norme 2) du système des deux visées, pour un angle de 90° au plus. */
export const conditionnement = (angle: number) => 1 / Math.tan(rad(angle / 2));

function visees(angle: number, erreur: number, opposes: boolean, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const p = (x: number, y: number) => ({ x, y });
  const u = rad(angle / 2);
  const [d1, d2] = [erreur, opposes ? -erreur : erreur];
  const c = croisement(angle, d1, d2);
  const [long, court] = [erreur / Math.sin(u), erreur / Math.cos(u)];
  const m = (v: number) => nombre(v, langue, 1);
  // Une visée de pente ±tan u, décalée de d perpendiculairement.
  const droite = (pente: number, d: number) => [-60, 60].map((x) => p(x, pente * x + d / Math.cos(u)));
  const series: Serie[] = [
    ...(erreur ? [{ nom: fr ? 'croisements possibles' : 'possible crossings', genre: 'aire' as const, points: [p(-long, 0), p(0, court), p(long, 0), p(0, -court)] }] : []),
    { nom: fr ? 'visées exactes' : 'exact sight lines', genre: 'reference', points: [...droite(Math.tan(u), 0), ...droite(-Math.tan(u), 0).reverse()] },
    { nom: fr ? 'visées mesurées' : 'measured sight lines', genre: 'second', points: droite(Math.tan(u), d1) },
    { nom: '', genre: 'second', points: droite(-Math.tan(u), d2) },
    { nom: fr ? 'bateau calculé' : 'calculated boat', genre: 'points', points: [c] },
  ];
  const ecart = Math.hypot(c.x, c.y);
  return {
    images: 1,
    dessin: () => ({
      egal: true,
      x: { min: -12, max: 12, pas: 4, nom: fr ? 'est (m)' : 'east (m)' },
      y: { min: -8, max: 8, pas: 4, nom: fr ? 'nord (m), le vrai bateau est en 0' : 'north (m), the true boat is at 0' },
      series,
    }),
    instant: () => {
      if (!erreur) return fr ? `Visées sous un angle de ${angle}°, sans erreur.` : `Sight lines at an angle of ${angle}°, without error.`;
      return fr
        ? `Visées sous un angle de ${angle}°. ${opposes ? `La première glisse de ${m(erreur)} m du côté nord, la seconde de ${m(erreur)} m du côté sud.` : `Les deux glissent de ${m(erreur)} m du côté nord.`}`
        : `Sight lines at an angle of ${angle}°. ${opposes ? `The first slides ${m(erreur)} m towards the north side, the second ${m(erreur)} m towards the south side.` : `Both slide ${m(erreur)} m towards the north side.`}`;
    },
    bilan: !erreur
      ? fr ? 'Le bateau calculé est à la bonne place.' : 'The calculated boat is in the right place.'
      : fr
        ? `Le bateau calculé est à ${m(ecart)} m du vrai.`
        : `The calculated boat is ${m(ecart)} m from the true one.`,
  };
}

const definitions: Record<string, Definition> = {
  'visees-presque-paralleles': {
    titre: { fr: 'Serre les deux visées, regarde le croisement', en: 'Narrow the two sight lines, watch the crossing' },
    reglages: {
      angle: { nom: { fr: 'Angle entre les visées', en: 'Angle between the sight lines' }, choix: choix([90, 45, 20, 10], '°').map((c) => ({ ...c, nom: { fr: `${c.valeur}°`, en: `${c.valeur}°` } })), defaut: 90 },
      erreur: { nom: { fr: 'Décalage de chaque visée', en: 'Shift of each sight line' }, choix: choix([0, 0.5, 1], 'm', 1), defaut: 1 },
      sens: { nom: { fr: 'Sens des décalages', en: 'Direction of the shifts' }, choix: [{ valeur: 1, nom: { fr: 'opposés', en: 'opposite' } }, { valeur: 0, nom: { fr: 'le même', en: 'the same' } }], defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'À 90°, deux décalages de 1 m, en sens opposés, déplacent le croisement de 1,4 m. Garde les mêmes décalages et passe à 10°. De combien se déplace-t-il ?',
        en: 'At 90°, two shifts of 1 m, in opposite directions, move the crossing by 1.4 m. Keep the same shifts and go to 10°. How far does it move?',
      },
      choix: [
        { fr: 'Toujours environ 1,4 m', en: 'Still about 1.4 m' },
        { fr: 'Environ 3 m', en: 'About 3 m' },
        { fr: 'Plus de 10 m', en: 'More than 10 m' },
      ],
      bonne: 2,
      essai: { angle: 10, erreur: 1, sens: 1 },
      consigne: { fr: 'Vérifie : règle l’angle sur 10°, garde 1,0 m et des sens opposés.', en: 'Check it: set the angle to 10°, keep 1.0 m and opposite directions.' },
      explication: {
        fr: 'Le croisement part à 11,5 m. Les deux droites se longent presque : un petit glissement déplace loin l’endroit où elles se croisent. Choisis maintenant le même sens : le bateau n’est plus qu’à 1,0 m du vrai. L’effet d’une erreur dépend donc aussi de sa direction.',
        en: 'The crossing moves 11.5 m away. The two lines run almost side by side: a small slide moves the place where they cross a long way. Now choose the same direction: the boat is only 1.0 m from the true one. So the effect of an error also depends on its direction.',
      },
    },
    calculer: (v, langue) => visees(v['angle']!, v['erreur']!, v['sens'] === 1, langue),
  },
};
export default definitions;
