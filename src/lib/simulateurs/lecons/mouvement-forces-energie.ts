import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

// Cas suivi « le ballon » : air à 1,2 kg/m³, 22 cm de diamètre, 0,43 kg, départ à 25 m/s.
export const G = 9.81;
export const MASSE = 0.43;
const AIR = 1.2;
export const SURFACE = Math.PI * 0.11 ** 2;

/** Traînée (N) à la vitesse v (m/s) par rapport à l’air. */
export const trainee = (v: number, cd: number) => 0.5 * AIR * cd * SURFACE * v * v;
/** Vitesse de chute (m/s) où la traînée égale le poids. */
export const vitesseLimite = (m: number, cd: number) => Math.sqrt((2 * m * G) / (AIR * cd * SURFACE));
/** Vitesse (m/s) après t secondes de chute, lâché sans vitesse : solution exacte de m·v′ = m·g − traînée. */
export const vitesseChute = (t: number, m: number, cd: number) => vitesseLimite(m, cd) * Math.tanh((G * t) / vitesseLimite(m, cd));

export type Etat = { t: number; x: number; y: number; vx: number; vy: number; travail: number };
type Pente = [number, number, number, number, number];
/** Accélération du ballon (m/s²), avec un vent horizontal (m/s). */
export function acceleration(vx: number, vy: number, cd: number, vent = 0): [number, number] {
  const c = (AIR * cd * SURFACE * Math.hypot(vx - vent, vy)) / (2 * MASSE);
  return [-c * (vx - vent), -G - c * vy];
}
/** Vol complet (Runge-Kutta d’ordre 4, pas de 0,005 s), du départ au sol ; `travail` : celui de la traînée, en J. */
export function vol(cd: number, angle = 40, vent = 0, dt = 0.005): Etat[] {
  const pente = (vx: number, vy: number): Pente => {
    const [ax, ay] = acceleration(vx, vy, cd, vent);
    return [vx, vy, ax, ay, MASSE * (ax * vx + (ay + G) * vy)];
  };
  const a = (angle * Math.PI) / 180;
  let e: Etat = { t: 0, x: 0, y: 0, vx: 25 * Math.cos(a), vy: 25 * Math.sin(a), travail: 0 };
  const pas = (h: number): Etat => {
    const k1 = pente(e.vx, e.vy);
    const k2 = pente(e.vx + (h / 2) * k1[2], e.vy + (h / 2) * k1[3]);
    const k3 = pente(e.vx + (h / 2) * k2[2], e.vy + (h / 2) * k2[3]);
    const k4 = pente(e.vx + h * k3[2], e.vy + h * k3[3]);
    const d = (i: 0 | 1 | 2 | 3 | 4) => (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return { t: e.t + h, x: e.x + d(0), y: e.y + d(1), vx: e.vx + d(2), vy: e.vy + d(3), travail: e.travail + d(4) };
  };
  const sortie = [e];
  for (;;) {
    let suivant = pas(dt);
    if (suivant.y <= 0) {
      // Dernier pas raccourci pour finir exactement au sol.
      let [bas, haut] = [0, dt];
      for (let i = 0; i < 50; i++) {
        const milieu = (bas + haut) / 2;
        if (pas(milieu).y > 0) bas = milieu;
        else haut = milieu;
      }
      suivant = pas(haut);
      return [...sortie, suivant];
    }
    e = suivant;
    sortie.push(e);
  }
}
export const vitesse = (e: Etat) => Math.hypot(e.vx, e.vy);
export const cinetique = (e: Etat) => 0.5 * MASSE * (e.vx ** 2 + e.vy ** 2);
export const potentielle = (e: Etat) => MASSE * G * e.y;

function chute(m: number, cd: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const limite = vitesseLimite(m, cd);
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const points = Array.from({ length: 81 }, (_, i) => ({ x: i / 4, y: vitesseChute(i / 4, m, cd) }));
  return {
    images: points.length,
    dessin: (i) => ({
      x: { min: 0, max: 20, pas: 5, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: 0, max: 60, pas: 10, nom: fr ? 'vitesse (m/s)' : 'speed (m/s)' },
      series: [
        { nom: fr ? 'sans air' : 'no air', genre: 'second', points: [{ x: 0, y: 0 }, { x: 8, y: 8 * G }] },
        { nom: fr ? 'vitesse limite' : 'terminal speed', genre: 'reference', points: [{ x: 0, y: limite }, { x: 20, y: limite }] },
        { nom: fr ? 'avec l’air' : 'with air', genre: 'calcul', points: points.slice(0, i + 1) },
      ],
    }),
    instant: (i) => {
      const { x, y } = points[i]!;
      const f = trainee(y, cd);
      return fr
        ? `t = ${n(x, 2)} s : ${n(y)} m/s. Traînée ${n(f)} N, poids ${n(m * G)} N.`
        : `t = ${n(x, 2)} s: ${n(y)} m/s. Drag ${n(f)} N, weight ${n(m * G)} N.`;
    },
    bilan: fr
      ? `Vitesse limite : ${n(limite)} m/s, soit ${n(limite * 3.6, 0)} km/h. La traînée y vaut le poids, ${n(m * G)} N.`
      : `Terminal speed: ${n(limite)} m/s, or ${n(limite * 3.6, 0)} km/h. There, drag equals the weight, ${n(m * G)} N.`,
  };
}

/** Sommet et instant le plus lent d’un vol. */
export function reperes(etats: Etat[]): { sommet: Etat; lent: Etat } {
  const min = (f: (e: Etat) => number) => etats.reduce((a, b) => (f(b) < f(a) ? b : a));
  return { sommet: min((e) => -e.y), lent: min(vitesse) };
}

function energies(cd: number, angle: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const etats = vol(cd, angle);
  const { sommet, lent } = reperes(etats);
  const fin = etats.at(-1)!;
  const images = 81;
  const choisi = Array.from({ length: images }, (_, i) => etats[Math.round((i * (etats.length - 1)) / (images - 1))]!);
  const serie = (i: number, f: (e: Etat) => number) => choisi.slice(0, i + 1).map((e) => ({ x: e.t, y: f(e) }));
  return {
    images,
    dessin: (i) => ({
      x: { min: 0, max: 5, pas: 1, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: 0, max: 140, pas: 20, nom: fr ? 'énergie (J)' : 'energy (J)' },
      series: [
        { nom: fr ? 'mécanique (la somme)' : 'mechanical (the sum)', genre: 'second', points: serie(i, (e) => cinetique(e) + potentielle(e)) },
        { nom: fr ? 'potentielle (hauteur)' : 'potential (height)', genre: 'reference', points: serie(i, potentielle) },
        { nom: fr ? 'cinétique (vitesse)' : 'kinetic (speed)', genre: 'calcul', points: serie(i, cinetique) },
      ],
    }),
    instant: (i) => {
      const e = choisi[i]!;
      const [c, p] = [cinetique(e), potentielle(e)];
      return fr
        ? `t = ${n(e.t, 2)} s, hauteur ${n(e.y)} m, vitesse ${n(vitesse(e))} m/s. Cinétique ${n(c)} J, potentielle ${n(p)} J, mécanique ${n(c + p)} J.`
        : `t = ${n(e.t, 2)} s, height ${n(e.y)} m, speed ${n(vitesse(e))} m/s. Kinetic ${n(c)} J, potential ${n(p)} J, mechanical ${n(c + p)} J.`;
    },
    bilan: fr
      ? `Sommet à ${n(sommet.t, 2)} s. Vitesse la plus faible à ${n(lent.t, 2)} s : ${n(vitesse(lent), 2)} m/s. Énergie mécanique : ${n(cinetique(etats[0]!))} J au départ, ${n(cinetique(fin))} J à l’arrivée.`
      : `Top at ${n(sommet.t, 2)} s. Lowest speed at ${n(lent.t, 2)} s: ${n(vitesse(lent), 2)} m/s. Mechanical energy: ${n(cinetique(etats[0]!))} J at the start, ${n(cinetique(fin))} J on landing.`,
  };
}

const definitions: Record<string, Definition> = {
  'vitesse-limite': {
    titre: { fr: 'Lâche le ballon de très haut', en: 'Drop the ball from very high up' },
    reglages: {
      masse: { nom: { fr: 'Masse', en: 'Mass' }, choix: choix([0.43, 0.86, 1.72], 'kg', 2), defaut: 0.43 },
      cd: { nom: { fr: 'Coefficient de traînée', en: 'Drag coefficient' }, choix: choix([0.25, 0.5, 1], '', 2), defaut: 0.25 },
    },
    prediction: {
      question: {
        fr: 'Le ballon de 0,43 kg plafonne à 27,2 m/s. On le remplit de sable : 1,72 kg, quatre fois plus, sans changer sa taille. À quelle vitesse plafonne-t-il ?',
        en: 'The 0.43 kg ball levels off at 27.2 m/s. We fill it with sand: 1.72 kg, four times as much, at the same size. At what speed does it level off?',
      },
      choix: [
        { fr: 'La même : tous les corps tombent pareil', en: 'The same: all bodies fall alike' },
        { fr: 'Deux fois plus vite', en: 'Twice as fast' },
        { fr: 'Quatre fois plus vite', en: 'Four times as fast' },
      ],
      bonne: 1,
      essai: { masse: 1.72, cd: 0.25 },
      consigne: { fr: 'Vérifie : règle la masse sur 1,72 kg et garde le coefficient à 0,25.', en: 'Check it: set the mass to 1.72 kg and keep the coefficient at 0.25.' },
      explication: {
        fr: 'Il plafonne à 54,4 m/s, deux fois 27,2. Son poids passe de 4,2 à 16,9 N, quatre fois plus. La traînée doit aussi quadrupler, et il suffit pour cela de doubler la vitesse. Essaie maintenant 0,43 kg et un coefficient de 1.',
        en: 'It levels off at 54.4 m/s, twice 27.2. Its weight goes from 4.2 to 16.9 N, four times as much. Drag must become four times larger too, and doubling the speed is enough for that. Now try 0.43 kg and a coefficient of 1.',
      },
    },
    calculer: (v, langue) => chute(v['masse']!, v['cd']!, langue),
  },
  'energie-en-vol': {
    titre: { fr: 'Suis l’énergie du ballon pendant le vol', en: 'Follow the ball’s energy during the flight' },
    reglages: {
      cd: { nom: { fr: 'Coefficient de traînée (0 : sans air)', en: 'Drag coefficient (0: no air)' }, choix: choix([0, 0.25, 0.5], '', 2), defaut: 0 },
      angle: { nom: { fr: 'Angle de départ', en: 'Launch angle' }, choix: choix([20, 40, 60], '°').map((c) => ({ ...c, nom: { fr: `${c.valeur}°`, en: `${c.valeur}°` } })), defaut: 40 },
    },
    prediction: {
      question: {
        fr: 'Sans air, le ballon est le plus lent à son sommet. Avec l’air, à quel moment est-il le plus lent ?',
        en: 'With no air, the ball is slowest at its highest point. With air, when is it slowest?',
      },
      choix: [
        { fr: 'Avant le sommet', en: 'Before the top' },
        { fr: 'Au sommet, comme sans air', en: 'At the top, as with no air' },
        { fr: 'Après le sommet', en: 'After the top' },
      ],
      bonne: 2,
      essai: { cd: 0.25, angle: 40 },
      consigne: { fr: 'Vérifie : règle le coefficient sur 0,25 et garde 40°.', en: 'Check it: set the coefficient to 0.25 and keep 40°.' },
      explication: {
        fr: 'Le sommet est à 1,36 s, la vitesse la plus faible à 1,70 s. Au sommet, le ballon file à plat : le poids ne le ralentit plus, mais l’air le freine encore. Il faut attendre que la descente compense ce freinage.',
        en: 'The top is at 1.36 s, the lowest speed at 1.70 s. At the top the ball flies level: its weight no longer slows it down, but the air still does. The descent needs a moment to make up for this braking.',
      },
    },
    calculer: (v, langue) => energies(v['cd']!, v['angle']!, langue),
  },
};
export default definitions;
