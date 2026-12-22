import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Position (m) et vitesse (m/s) de la voiture d’essai, t en secondes, de 0 à 20 s. */
export const position = (t: number) => 1.5 * t ** 2 - 0.05 * t ** 3;
export const vitesse = (t: number) => 3 * t - 0.15 * t ** 2;

/** Distance (m) comptée par des rectangles de largeur `dt` (s), entre 0 et 10 s ; hauteur prise au début ou à la fin. */
export function sommeRectangles(dt: number, fin: boolean): number {
  let somme = 0;
  for (let i = 0; i < Math.round(10 / dt); i++) somme += vitesse((i + (fin ? 1 : 0)) * dt) * dt;
  return somme;
}

function tangente(t: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const [y, pente] = [position(t), vitesse(t)];
  const demi = 4;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 20, pas: 5, nom: fr ? 'temps t (s)' : 'time t (s)' },
      y: { min: 0, max: 200, pas: 50, nom: 'position p (m)' },
      series: [
        { nom: fr ? 'position de la voiture' : 'position of the car', genre: 'second', points: Array.from({ length: 101 }, (_, i) => ({ x: i / 5, y: position(i / 5) })) },
        { nom: fr ? 'tangente' : 'tangent', genre: 'reference', points: [-demi, demi].map((d) => ({ x: t + d, y: y + pente * d })) },
        { nom: fr ? 'instant choisi' : 'chosen instant', genre: 'points', points: [{ x: t, y }] },
      ],
    }),
    instant: () => (fr ? `À t = ${t} s, la voiture est à ${nombre(y, langue, 2)} m du départ.` : `At t = ${t} s, the car is ${nombre(y, langue, 2)} m from the start.`),
    bilan: fr ? `Pente de la tangente : ${nombre(pente, langue, 2)} m/s.` : `Slope of the tangent: ${nombre(pente, langue, 2)} m/s.`,
  };
}

function rectangles(dt: number, fin: boolean, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = Math.round(10 / dt);
  const somme = sommeRectangles(dt, fin);
  const ecart = Math.abs(somme - 100);
  const barres: Serie[] = Array.from({ length: n }, (_, i) => {
    const [a, b, h] = [i * dt, (i + 1) * dt, vitesse((i + (fin ? 1 : 0)) * dt)];
    return { nom: i ? '' : 'rectangles', genre: 'aire', points: [{ x: a, y: 0 }, { x: a, y: h }, { x: b, y: h }, { x: b, y: 0 }] };
  });
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 10, pas: 2, nom: fr ? 'temps t (s)' : 'time t (s)' },
      y: { min: 0, max: 16, pas: 4, nom: fr ? 'vitesse v (m/s)' : 'speed v (m/s)' },
      series: [...barres, { nom: fr ? 'vitesse de la voiture' : 'speed of the car', genre: 'second', points: Array.from({ length: 101 }, (_, i) => ({ x: i / 10, y: vitesse(i / 10) })) }],
    }),
    instant: () => (fr ? `${n} rectangles de ${nombre(dt, langue, 2)} s. Total : ${nombre(somme, langue, 2)} m.` : `${n} rectangles of ${nombre(dt, langue, 2)} s. Total: ${nombre(somme, langue, 2)} m.`),
    bilan: fr
      ? `Vraie distance : 100 m. Il y a ${nombre(ecart, langue, 2)} m ${fin ? 'de trop' : 'en moins'}.`
      : `True distance: 100 m. The total is ${nombre(ecart, langue, 2)} m too ${fin ? 'large' : 'small'}.`,
  };
}

const definitions: Record<string, Definition> = {
  'tangente-voiture': {
    titre: { fr: 'Déplace la tangente', en: 'Move the tangent' },
    reglages: {
      t: { nom: { fr: 'Instant t', en: 'Instant t' }, choix: choix([2, 5, 10, 15, 18], 's'), defaut: 5 },
    },
    prediction: {
      question: {
        fr: 'À 5 s, la voiture est à 31,25 m et la pente vaut 11,25 m/s. À 15 s, elle est à 168,75 m : plus de cinq fois plus loin. Que vaut la pente ?',
        en: 'At 5 s, the car is at 31.25 m and the slope is 11.25 m/s. At 15 s, it is at 168.75 m: more than five times as far. What is the slope?',
      },
      choix: [
        { fr: 'Environ cinq fois plus', en: 'About five times as much' },
        { fr: 'La même valeur', en: 'The same value' },
        { fr: 'Une valeur négative, car la voiture freine', en: 'A negative value, because the car is braking' },
      ],
      bonne: 1,
      essai: { t: 15 },
      consigne: { fr: 'Vérifie : choisis t = 15 s.', en: 'Check it: choose t = 15 s.' },
      explication: {
        fr: 'La pente vaut encore 11,25 m/s. Elle ne dit pas où est la voiture, mais à quelle vitesse sa position change. En freinant, la voiture avance toujours : la pente reste positive.',
        en: 'The slope is 11.25 m/s again. It does not say where the car is, but how fast its position changes. While braking, the car still moves forward: the slope stays positive.',
      },
    },
    calculer: (v, langue) => tangente(v['t']!, langue),
  },
  'rectangles-distance': {
    titre: { fr: 'Rétrécis les rectangles', en: 'Make the rectangles narrower' },
    reglages: {
      dt: { nom: { fr: 'Largeur Δt', en: 'Width Δt' }, choix: choix([5, 2, 1, 0.5, 0.25], 's'), defaut: 2 },
      fin: {
        nom: { fr: 'Hauteur : vitesse lue', en: 'Height: speed read' },
        choix: [
          { valeur: 0, nom: { fr: 'au début', en: 'at the start' } },
          { valeur: 1, nom: { fr: 'à la fin', en: 'at the end' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Cinq rectangles de 2 s comptent 14 m de trop. Avec dix rectangles de 1 s, combien de trop au total ?',
        en: 'Five rectangles of 2 s overshoot by 14 m. With ten rectangles of 1 s, what is the total overshoot?',
      },
      choix: [
        { fr: 'Encore 14 m : ils sont deux fois plus nombreux', en: 'Still 14 m: there are twice as many of them' },
        { fr: 'Environ la moitié', en: 'About half' },
        { fr: 'Environ le quart', en: 'About a quarter' },
      ],
      bonne: 1,
      essai: { dt: 1, fin: 1 },
      consigne: { fr: 'Vérifie : règle Δt sur 1 s et garde la hauteur « à la fin ».', en: 'Check it: set Δt to 1 s and keep the height “at the end”.' },
      explication: {
        fr: 'Il reste 7,25 m de trop, environ la moitié de 14 m. Chaque morceau en trop est environ quatre fois plus petit : deux fois moins large et deux fois moins haut. Mais il y en a deux fois plus.',
        en: 'The overshoot is still 7.25 m, about half of 14 m. Each extra piece is about a quarter of the size: half as wide and half as high. But there are twice as many of them.',
      },
    },
    calculer: (v, langue) => rectangles(v['dt']!, v['fin'] === 1, langue),
  },
};
export default definitions;
