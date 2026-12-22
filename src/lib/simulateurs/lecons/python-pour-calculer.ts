import type { Langue } from '../../libelles.ts';
import { volPrecis, type Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const G = 9.81;
const DEPART = { vx: 25 * Math.cos((40 * Math.PI) / 180), vy: 25 * Math.sin((40 * Math.PI) / 180) };
const EXACTE = (25 ** 2 * Math.sin((80 * Math.PI) / 180)) / G;

/** Valeur de x avant et après chaque tour ; `dedans` : la ligne « x = 0.0 » est dans la boucle. */
export function tours(dedans: boolean, n: number): { avant: number; apres: number }[] {
  let x = 0;
  return Array.from({ length: n }, () => {
    if (dedans) x = 0;
    const avant = x;
    x = x + 19.15 * 0.4;
    return { avant, apres: x };
  });
}

/** La boucle du ballon ; `vitesseAvant` : la vitesse change avant la position. Le dernier point est l’impact. */
export function vol(vitesseAvant: boolean, dt: number): { points: Point[]; portee: number } {
  const { vx } = DEPART;
  let { vy } = DEPART;
  let p: Point = { x: 0, y: 0 };
  const points = [p];
  for (;;) {
    if (vitesseAvant) vy -= G * dt;
    const q = { x: p.x + vx * dt, y: p.y + vy * dt };
    if (!vitesseAvant) vy -= G * dt;
    if (q.y < 0) {
      const portee = p.x + ((q.x - p.x) * p.y) / (p.y - q.y);
      points.push({ x: portee, y: 0 });
      return { points, portee };
    }
    points.push(q);
    p = q;
  }
}

function remise(dedans: boolean, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const t = tours(dedans, n);
  const m = (v: number) => nombre(v, langue, 2);
  return {
    images: n + 1,
    dessin: (i) => ({
      entetes: ['i', fr ? 'x avant (m)' : 'x before (m)', fr ? 'x après (m)' : 'x after (m)'],
      lignes: t.slice(0, i).map((l, k) => [String(k), m(l.avant), m(l.apres)]),
      ...(i > 0 && { fort: i - 1 }),
    }),
    instant: (i) => {
      if (i === 0) return fr ? 'Avant la boucle : aucun tour fait.' : 'Before the loop: no lap done.';
      const l = t[i - 1]!;
      return fr
        ? `Tour ${i} (i = ${i - 1}) : x passe de ${m(l.avant)} à ${m(l.apres)} m.`
        : `Lap ${i} (i = ${i - 1}): x goes from ${m(l.avant)} to ${m(l.apres)} m.`;
    },
    bilan: fr
      ? `Après ${n} tours, le programme affiche ${m(t[n - 1]!.apres)} m.`
      : `After ${n} laps, the program displays ${m(t[n - 1]!.apres)} m.`,
  };
}

function ordre(vitesseAvant: boolean, dt: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { points, portee } = vol(vitesseAvant, dt);
  const n = points.length;
  const exacts = volPrecis(0).points;
  const ecart = portee - EXACTE;
  const m = (v: number) => nombre(v, langue, 1);
  return {
    images: n,
    dessin: (i) => ({
      x: { min: 0, max: 80, pas: 20, nom: 'x (m)' },
      y: { min: 0, max: 20, pas: 5, nom: 'y (m)' },
      series: [
        { nom: fr ? 'solution exacte' : 'exact solution', genre: 'reference', points: exacts.filter((_, k) => k % 5 === 0 || k === exacts.length - 1) },
        { nom: fr ? 'ce que calcule le programme' : 'what the program calculates', genre: 'calcul', points: points.slice(0, i + 1) },
      ],
    }),
    instant: (i) => {
      const p = points[i]!;
      if (i === n - 1) return fr ? `Impact à ${m(p.x)} m.` : `Lands at ${m(p.x)} m.`;
      return fr
        ? `Après ${i} tour${i > 1 ? 's' : ''} : x = ${m(p.x)} m, y = ${m(p.y)} m.`
        : `After ${i} lap${i === 1 ? '' : 's'}: x = ${m(p.x)} m, y = ${m(p.y)} m.`;
    },
    bilan: fr
      ? `Le programme annonce ${m(portee)} m. Solution exacte : ${m(EXACTE)} m. Écart : ${m(Math.abs(ecart))} m ${ecart > 0 ? 'trop loin' : 'trop court'}.`
      : `The program gives ${m(portee)} m. Exact solution: ${m(EXACTE)} m. Gap: ${m(Math.abs(ecart))} m too ${ecart > 0 ? 'far' : 'short'}.`,
  };
}

const definitions: Record<string, Definition> = {
  'remise-a-zero': {
    titre: { fr: 'Déplace une ligne dans la boucle', en: 'Move one line into the loop' },
    reglages: {
      place: {
        nom: { fr: 'Place de la ligne x = 0.0', en: 'Where the line x = 0.0 goes' },
        choix: [
          { valeur: 0, nom: { fr: 'avant la boucle', en: 'before the loop' } },
          { valeur: 1, nom: { fr: 'dans la boucle, au début', en: 'inside the loop, at the top' } },
        ],
        defaut: 0,
      },
      tours: { nom: { fr: 'Nombre de tours', en: 'Number of laps' }, choix: choix([3, 4, 5, 6], ''), defaut: 5 },
    },
    prediction: {
      question: {
        fr: 'Chaque tour ajoute 7,66 m à x. Avec x = 0.0 avant la boucle, 5 tours donnent 38,30 m. Et si cette ligne passe dans la boucle, au début ?',
        en: 'Each lap adds 7.66 m to x. With x = 0.0 before the loop, 5 laps give 38.30 m. What if that line moves inside the loop, at the top?',
      },
      choix: [
        { fr: 'Toujours 38,30 m', en: 'Still 38.30 m' },
        { fr: '0,00 m', en: '0.00 m' },
        { fr: '7,66 m', en: '7.66 m' },
      ],
      bonne: 2,
      essai: { place: 1 },
      consigne: { fr: 'Vérifie : place la ligne dans la boucle.', en: 'Check it: put the line inside the loop.' },
      explication: {
        fr: 'Une ligne dans la boucle est refaite à chaque tour. x repart donc de 0,00 à chaque fois, puis reçoit 7,66 : seul le dernier tour compte. Change le nombre de tours : le résultat ne bouge pas.',
        en: 'A line inside the loop runs again on every lap. So x goes back to 0.00 each time, then receives 7.66: only the last lap counts. Change the number of laps: the result does not move.',
      },
    },
    calculer: (v, langue) => remise(v['place'] === 1, v['tours']!, langue),
  },
  'ordre-des-lignes': {
    titre: { fr: 'Échange deux lignes de la boucle', en: 'Swap two lines of the loop' },
    reglages: {
      ordre: {
        nom: { fr: 'Ordre des lignes', en: 'Order of the lines' },
        choix: [
          { valeur: 0, nom: { fr: 'position, puis vitesse', en: 'position, then speed' } },
          { valeur: 1, nom: { fr: 'vitesse, puis position', en: 'speed, then position' } },
        ],
        defaut: 0,
      },
      dt: { nom: { fr: 'Pas de temps dt', en: 'Time step dt' }, choix: choix([0.4, 0.2, 0.1, 0.05], 's'), defaut: 0.4 },
    },
    prediction: {
      question: {
        fr: 'Le programme avance d’abord, puis change la vitesse : il annonce 70,3 m. Que se passe-t-il si tu échanges ces deux lignes ?',
        en: 'The program moves first, then changes the speed: it gives 70.3 m. What happens if you swap those two lines?',
      },
      choix: [
        { fr: 'Rien : ce sont les mêmes lignes', en: 'Nothing: they are the same lines' },
        { fr: 'Le ballon retombe plus près', en: 'The ball lands closer' },
        { fr: 'Python affiche une erreur', en: 'Python displays an error' },
      ],
      bonne: 1,
      essai: { ordre: 1 },
      consigne: { fr: 'Vérifie : choisis « vitesse, puis position ».', en: 'Check it: choose “speed, then position”.' },
      explication: {
        fr: 'Le programme annonce 54,9 m, sans aucun message d’erreur. Il freine le ballon avant de le faire monter : chaque montée est trop petite. Avec un pas plus petit, les deux ordres se rapprochent de la solution exacte, 62,7 m.',
        en: 'The program gives 54.9 m, with no error message at all. It slows the ball down before moving it up: every rise is too small. With a smaller step, both orders get closer to the exact solution, 62.7 m.',
      },
    },
    calculer: (v, langue) => ordre(v['ordre'] === 1, v['dt']!, langue),
  },
};
export default definitions;
