import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const G = 9.81;
const RAD = Math.PI / 180;
/** Freinage k du ballon, par mètre : 0,43 kg, 22 cm, air 1,2 kg/m³, C_d = 0,25 supposé. */
export const K = (1.2 * 0.25 * Math.PI * 0.11 ** 2) / 0.86;

/** Portée avec l’air (m), méthode d’Euler de « Une première simulation », angle en degrés. Exportée pour les figures. */
export function portee(angle: number, dt = 0.01, k = K): number {
  let [x, y, vx, vy] = [0, 0, 25 * Math.cos(angle * RAD), 25 * Math.sin(angle * RAD)];
  for (;;) {
    const [x1, y1] = [x + vx * dt, y + vy * dt];
    if (y1 < 0) return x + ((x1 - x) * y) / (y - y1);
    [x, y] = [x1, y1];
    const v = Math.hypot(vx, vy);
    [vx, vy] = [vx - k * v * vx * dt, vy - (G + k * v * vy) * dt];
  }
}

/** Portée maximale sans air (m) : v²/g. */
export const VIDE = 625 / G;
/** Sans air : écart à la cible (m), et sa pente (m par degré). */
export const ecart = (angle: number, cible: number) => VIDE * Math.sin(2 * angle * RAD) - cible;
export const pente = (angle: number) => 2 * RAD * VIDE * Math.cos(2 * angle * RAD);

export type Issue = 'racine' | 'plate' | 'limite';
export const ETAPES = 8;
/** Méthode de Newton : tous les angles visités, départ compris, et la raison de l’arrêt. */
export function newton(depart: number, cible: number): { angles: number[]; issue: Issue } {
  const angles = [depart];
  for (let n = 0; n < ETAPES; n++) {
    const x = angles[n]!;
    if (Math.abs(pente(x)) < 1e-9) return { angles, issue: 'plate' };
    const suivant = x - ecart(x, cible) / pente(x);
    angles.push(suivant);
    if (Math.abs(suivant - x) < 0.01) return { angles, issue: 'racine' };
  }
  return { angles, issue: 'limite' };
}
/** Les deux angles de tir sans air, ou aucun si la cible est trop loin. */
export function racines(cible: number): number[] {
  if (cible > VIDE) return [];
  const basse = Math.asin(cible / VIDE) / RAD / 2;
  return [basse, 90 - basse];
}

const dedans = (x: number, [a, b]: readonly [number, number]) => x >= a && x <= b;
export const CADRES = [[-90, 180], [-360, 90]] as const;
export const cadreDe = (angles: number[]) => CADRES.find((c) => angles.every((x) => dedans(x, c))) ?? CADRES[0];

function depart(cible: number, angle: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { angles, issue } = newton(angle, cible);
  const cadre = cadreDe(angles);
  const deg = (v: number) => `${nombre(v, langue)}°`;
  const courbe = Array.from({ length: 181 }, (_, i) => cadre[0] + ((cadre[1] - cadre[0]) * i) / 180).map((x) => ({ x, y: ecart(x, cible) }));
  const fin = angles.length - 1;
  return {
    images: angles.length,
    dessin: (i) => {
      const x = angles[i]!;
      const [y, p] = [ecart(x, cible), pente(x)];
      const suivant = angles[i + 1];
      // La tangente va du point jusqu’à l’axe ; plate, elle traverse tout le cadre.
      const tangente = suivant !== undefined ? [{ x, y }, { x: suivant, y: 0 }] : issue === 'plate' ? cadre.map((u) => ({ x: u, y: y + p * (u - x) })) : [];
      return {
        x: { min: cadre[0], max: cadre[1], pas: cadre[0] === -90 ? 45 : 90, nom: fr ? 'angle θ (degrés)' : 'angle θ (degrees)' },
        y: { min: -150, max: 50, pas: 50, nom: fr ? 'écart f (m)' : 'miss f (m)' },
        series: [
          { nom: fr ? 'écart à la cible, sans air' : 'miss, without air', genre: 'calcul', points: courbe },
          { nom: fr ? 'f = 0 : cible atteinte' : 'f = 0: target hit', genre: 'second', points: cadre.map((u) => ({ x: u, y: 0 })) },
          { nom: fr ? 'tangente' : 'tangent', genre: 'reference', points: tangente },
          { nom: fr ? 'angles essayés' : 'angles tried', genre: 'points', points: angles.slice(0, i + 1).map((u) => ({ x: u, y: ecart(u, cible) })) },
        ],
      };
    },
    instant: (i) => {
      const x = angles[i]!;
      const hors = dedans(x, cadre) ? '' : fr ? ', hors du dessin' : ', outside the drawing';
      const debut = `${i ? (fr ? `Étape ${i}` : `Step ${i}`) : fr ? 'Départ' : 'Start'}${fr ? ' :' : ':'} θ = ${deg(x)}${hors}, f = ${nombre(ecart(x, cible), langue)} m.`;
      if (i < fin) return `${debut} ${fr ? `La tangente coupe l’axe à ${deg(angles[i + 1]!)}.` : `The tangent crosses the axis at ${deg(angles[i + 1]!)}.`}`;
      if (issue === 'plate') return `${debut} ${fr ? 'La tangente est horizontale : elle ne coupe pas l’axe.' : 'The tangent is horizontal: it does not cross the axis.'}`;
      return issue === 'racine' ? debut : `${debut} ${fr ? 'On arrête ici.' : 'We stop here.'}`;
    },
    bilan: bilan(angles, issue, cible, langue, deg),
  };
}

function bilan(angles: number[], issue: Issue, cible: number, langue: Langue, deg: (v: number) => string): string {
  const fr = langue === 'fr';
  const [debut, x, n] = [angles[0]!, angles.at(-1)!, angles.length - 1];
  if (issue === 'plate') {
    const nulle = fr ? 'Pente nulle : Newton ne peut pas faire un pas.' : 'Zero slope: Newton cannot take a single step.';
    if (cible > VIDE) return `${nulle} ${fr ? `Et à ${cible} m, il n’y a aucune racine à trouver.` : `And at ${cible} m, there is no root to find.`}`;
    return `${nulle} ${fr ? 'Il faut un autre départ.' : 'It needs another start.'}`;
  }
  if (issue === 'limite') {
    const max = nombre(VIDE, langue);
    return fr
      ? `Après ${n} étapes, toujours pas de racine. Il n’y en a aucune : sans air, le ballon va au plus à ${max} m, et la cible est à ${cible} m.`
      : `After ${n} steps, still no root. There is none: without air, the ball goes ${max} m at most, and the target is at ${cible} m.`;
  }
  const tete = fr ? `Racine atteinte : ${deg(x)}, en ${n} étapes.` : `Root reached: ${deg(x)}, in ${n} steps.`;
  if (dedans(x, [0, 90])) {
    const proche = racines(cible).reduce((a, b) => (Math.abs(b - debut) < Math.abs(a - debut) ? b : a));
    if (Math.abs(proche - x) < 0.1) return `${tete} ${fr ? 'C’est la plus proche du départ.' : 'It is the one closest to the start.'}`;
    return `${tete} ${fr ? `Ce n’est pas la plus proche du départ, qui est ${deg(proche)}.` : `It is not the one closest to the start, which is ${deg(proche)}.`}`;
  }
  const tour = ((x % 360) + 360) % 360;
  if (dedans(tour, [0, 90])) return `${tete} ${fr ? `C’est la direction ${deg(tour)}, à un tour près.` : `It is the direction ${deg(tour)}, one full turn away.`}`;
  return `${tete} ${fr ? 'Une racine de la formule, mais pas un tir : cette direction vise le sol.' : 'A root of the formula, but not a shot: this direction points into the ground.'}`;
}

const definitions: Record<string, Definition> = {
  'depart-de-newton': {
    titre: { fr: 'Choisis le départ, trouve la racine atteinte', en: 'Choose the start, find the root it reaches' },
    reglages: {
      depart: { nom: { fr: 'Angle de départ', en: 'Starting angle' }, choix: [10, 30, 40, 44, 45].map((valeur) => ({ valeur, nom: { fr: `${valeur}°`, en: `${valeur}°` } })), defaut: 10 },
      cible: { nom: { fr: 'Distance de la cible', en: 'Distance to the target' }, choix: choix([35, 55, 70], 'm'), defaut: 35 },
    },
    prediction: {
      question: {
        fr: 'Cible à 35 m, sans air : les deux angles qui marchent sont 16,7° et 73,3°. Tu lances Newton depuis 40°. Où arrive-t-il ?',
        en: 'Target at 35 m, no air: the two angles that work are 16.7° and 73.3°. You start Newton from 40°. Where does it end up?',
      },
      choix: [
        { fr: 'À 16,7°, la racine la plus proche', en: 'At 16.7°, the closest root' },
        { fr: 'À 73,3°, la racine la plus lointaine', en: 'At 73.3°, the farther root' },
        { fr: 'Nulle part : il s’éloigne sans fin', en: 'Nowhere: it moves away for ever' },
      ],
      bonne: 1,
      essai: { depart: 40, cible: 35 },
      consigne: { fr: 'Vérifie : choisis 40° et 35 m, puis suis les étapes.', en: 'Check it: choose 40° and 35 m, then follow the steps.' },
      explication: {
        fr: 'Près du sommet, la courbe est presque plate : la tangente envoie l’angle à −31,8°. De là, la suivante remonte à 61,6°, du côté de l’autre racine, et Newton finit à 73,3°. Essaie maintenant 44°, puis 45°.',
        en: 'Near the top, the curve is almost flat: the tangent sends the angle to −31.8°. From there, the next one goes back up to 61.6°, on the side of the other root, and Newton ends at 73.3°. Now try 44°, then 45°.',
      },
    },
    calculer: (v, langue) => depart(v['cible']!, v['depart']!, langue),
  },
};
export default definitions;
