import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const p = (x: number, y: number): Point => ({ x, y });
const DEGRE = Math.PI / 180;
/** Pas de l’angle de la flèche, en degrés. Les coefficients proposés ne donnent que des directions multiples de 45°. */
const PAS = 5;

/** Image de (x ; y) par la matrice [2 b ; c 2]. */
export const image = (b: number, c: number, x: number, y: number): Point => p(2 * x + b * y, c * x + 2 * y);

/** Valeurs propres de [a b ; c d], la plus grande d’abord ; `im` est la partie imaginaire (nulle si elles sont réelles). */
export function valeursPropres(a: number, b: number, c: number, d: number): { re: number; im: number }[] {
  const milieu = (a + d) / 2;
  const carre = ((a - d) / 2) ** 2 + b * c;
  const s = Math.sqrt(Math.abs(carre));
  return carre >= 0 ? [{ re: milieu + s, im: 0 }, { re: milieu - s, im: 0 }] : [{ re: milieu, im: s }, { re: milieu, im: -s }];
}

/** Directions de [2 b ; c 2] qui restent sur leur droite, en degrés de 0 à 175, avec leur facteur ; `toutes` si b = c = 0. */
export function directions(b: number, c: number): { toutes: boolean; liste: { angle: number; facteur: number }[] } {
  const liste: { angle: number; facteur: number }[] = [];
  for (let angle = 0; angle < 180; angle += PAS) {
    const [x, y] = [Math.cos(angle * DEGRE), Math.sin(angle * DEGRE)];
    const w = image(b, c, x, y);
    if (Math.abs(x * w.y - y * w.x) < 1e-9) liste.push({ angle, facteur: x * w.x + y * w.y });
  }
  return { toutes: b === 0 && c === 0, liste };
}

function tourner(b: number, c: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number) => nombre(v, langue, 0);
  const { toutes, liste } = directions(b, c);
  const angles = Array.from({ length: 180 / PAS }, (_, i) => i * PAS);
  const v = (a: number) => p(Math.cos(a * DEGRE), Math.sin(a * DEGRE));
  const w = (a: number) => image(b, c, v(a).x, v(a).y);
  const droite = (a: number) => [p(-9 * v(a).x, -9 * v(a).y), p(9 * v(a).x, 9 * v(a).y)];
  const nombreDeDirections = toutes ? (fr ? 'toutes' : 'all') : String(liste.length);
  const detail = liste.map((d) => (fr ? `${n(d.angle)}° (flèche × ${n(d.facteur)})` : `${n(d.angle)}° (arrow × ${n(d.facteur)})`)).join(fr ? ' et ' : ' and ');
  return {
    images: angles.length,
    dessin: (i) => {
      const a = angles[i]!;
      const trouvees = toutes ? [] : liste.filter((d) => d.angle <= a);
      const series: Serie[] = [
        ...trouvees.map((d, k) => ({ nom: k ? '' : fr ? 'direction conservée' : 'direction kept', genre: 'reference' as const, points: droite(d.angle) })),
        { nom: fr ? 'chemin suivi par A · v' : 'path followed by A · v', genre: 'second', points: angles.slice(0, i + 1).map(w) },
        { nom: fr ? 'v (la courte) et A · v (la longue)' : 'v (short) and A · v (long)', genre: 'fleches', points: [p(0, 0), w(a), p(0, 0), v(a)] },
      ];
      return { egal: true, x: { min: -3, max: 3, pas: 1, nom: 'x' }, y: { min: -3, max: 3, pas: 1, nom: 'y' }, series };
    },
    instant: (i) => {
      const a = angles[i]!;
      const [u, z] = [v(a), w(a)];
      const ecart = Math.atan2(u.x * z.y - u.y * z.x, u.x * z.x + u.y * z.y) / DEGRE;
      if (Math.abs(ecart) < 1e-6) return fr ? `v est à ${a}°. A · v est sur la même droite.` : `v is at ${a}°. A · v is on the same line.`;
      return fr ? `v est à ${a}°. A · v a tourné de ${nombre(ecart, langue)}°.` : `v is at ${a}°. A · v has turned by ${nombre(ecart, langue)}°.`;
    },
    bilan: toutes
      ? fr ? 'Directions conservées : toutes. A double chaque flèche.' : 'Directions kept: all of them. A doubles every arrow.'
      : liste.length
        ? fr ? `Directions conservées : ${nombreDeDirections}, à ${detail}.` : `Directions kept: ${nombreDeDirections}, at ${detail}.`
        : fr ? 'Directions conservées : aucune. Chaque flèche tourne.' : 'Directions kept: none. Every arrow turns.',
  };
}

/** Raideur (N/m) des ressorts du bord, masse (kg) de chaque masse. */
const RAIDEUR = 100;
const MASSE = 1;
/** Départs proposés, en cm : une masse tirée, puis les deux formes propres. */
export const DEPARTS = [[1, 0], [1, 1], [1, -1]] as const;
/** Pulsations (rad/s) des deux formes, pour un ressort du milieu de raideur `milieu` (N/m). */
export const pulsations = (milieu: number) => [Math.sqrt(RAIDEUR / MASSE), Math.sqrt((RAIDEUR + 2 * milieu) / MASSE)] as const;
/** Positions (cm) des deux masses lâchées sans vitesse, à l’instant `t` (s) : chaque forme suit son cosinus. */
export function deuxMasses(depart: readonly [number, number], milieu: number, t: number): [number, number] {
  const [w1, w2] = pulsations(milieu);
  const ensemble = ((depart[0] + depart[1]) / 2) * Math.cos(w1 * t);
  const oppose = ((depart[0] - depart[1]) / 2) * Math.cos(w2 * t);
  return [ensemble + oppose, ensemble - oppose];
}

const DUREE = 4;
const IMAGES = 81;
function lacher(depart: number, milieu: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const d = DEPARTS[depart]!;
  const fin = 8; // points de courbe par image
  const temps = Array.from({ length: (IMAGES - 1) * fin + 1 }, (_, i) => (i * DUREE) / ((IMAGES - 1) * fin));
  const x = temps.map((t) => deuxMasses(d, milieu, t));
  const [w1, w2] = pulsations(milieu);
  let loin = 0;
  x.forEach((v, i) => { if (Math.abs(v[1]) > Math.abs(x[loin]![1]) + 1e-9) loin = i; });
  const n = (v: number, c = 2) => nombre(v, langue, c);
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: DUREE, pas: 1, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: -1.5, max: 1.5, pas: 0.5, nom: fr ? 'position (cm)' : 'position (cm)' },
      series: [
        { nom: fr ? 'masse 1' : 'mass 1', genre: 'reference', points: temps.slice(0, i * fin + 1).map((t, k) => p(t, x[k]![0])) },
        { nom: fr ? 'masse 2' : 'mass 2', genre: 'second', points: temps.slice(0, i * fin + 1).map((t, k) => p(t, x[k]![1])) },
      ],
    }),
    instant: (i) => {
      const [a, b] = x[i * fin]!;
      return fr
        ? `À ${n(temps[i * fin]!)} s, la masse 1 est à ${n(a)} cm de son repos, la masse 2 à ${n(b)} cm.`
        : `At ${n(temps[i * fin]!)} s, mass 1 is ${n(a)} cm from rest, mass 2 is ${n(b)} cm from rest.`;
    },
    bilan:
      depart === 0
        ? fr
          ? `Partie de 0, la masse 2 s’éloigne jusqu’à ${n(Math.abs(x[loin]![1]))} cm, vers ${n(temps[loin]!)} s. Les deux formes vibrent à ${n(w1)} et ${n(w2)} rad/s.`
          : `Starting from 0, mass 2 gets as far as ${n(Math.abs(x[loin]![1]))} cm, at about ${n(temps[loin]!)} s. The two shapes vibrate at ${n(w1)} and ${n(w2)} rad/s.`
        : depart === 1
          ? fr ? `Les deux masses restent ensemble : une seule forme, à ${n(w1)} rad/s.` : `The two masses stay together: a single shape, at ${n(w1)} rad/s.`
          : fr ? `Les deux masses restent opposées : une seule forme, à ${n(w2)} rad/s.` : `The two masses stay opposite: a single shape, at ${n(w2)} rad/s.`,
  };
}

const definitions: Record<string, Definition> = {
  'directions-conservees': {
    titre: { fr: 'Fais tourner la flèche, cherche celles qui gardent leur direction', en: 'Turn the arrow and look for those that keep their direction' },
    reglages: {
      b: { nom: { fr: 'Coefficient b de A = [2 b ; c 2]', en: 'Coefficient b of A = [2 b ; c 2]' }, choix: choix([-1, 0, 1], ''), defaut: -1 },
      c: { nom: { fr: 'Coefficient c', en: 'Coefficient c' }, choix: choix([-1, 0, 1], ''), defaut: -1 },
    },
    prediction: {
      question: {
        fr: 'Avec b = −1 et c = −1, deux directions sont conservées. On change un seul coefficient : c devient 0. Combien de directions restent sur leur droite ?',
        en: 'With b = −1 and c = −1, two directions are kept. We change a single coefficient: c becomes 0. How many directions stay on their line?',
      },
      choix: [
        { fr: 'Encore deux, mais ailleurs', en: 'Still two, but elsewhere' },
        { fr: 'Une seule', en: 'Only one' },
        { fr: 'Aucune', en: 'None' },
      ],
      bonne: 1,
      essai: { b: -1, c: 0 },
      consigne: { fr: 'Vérifie : garde b = −1, règle c sur 0, puis lance le tour complet.', en: 'Check it: keep b = −1, set c to 0, then run the whole turn.' },
      explication: {
        fr: 'Une seule : la direction à 0°, où la flèche est multipliée par 2. Toutes les autres tournent, même un peu. Essaie ensuite c = 1 : plus aucune direction n’est conservée.',
        en: 'Only one: the direction at 0°, where the arrow is multiplied by 2. All the others turn, if only a little. Then try c = 1: no direction is kept any more.',
      },
    },
    calculer: (v, langue) => tourner(v['b']!, v['c']!, langue),
  },
  'deux-masses': {
    titre: { fr: 'Lâche les deux masses, suis leur mouvement', en: 'Release the two masses and follow their motion' },
    reglages: {
      depart: {
        nom: { fr: 'Départ (masse 1 ; masse 2)', en: 'Start (mass 1, mass 2)' },
        choix: DEPARTS.map(([a, b], valeur) => ({ valeur, nom: { fr: `(${a} ; ${nombre(b, 'fr', 0)}) cm`, en: `(${a}, ${nombre(b, 'en', 0)}) cm` } })),
        defaut: 0,
      },
      milieu: { nom: { fr: 'Raideur du ressort du milieu', en: 'Stiffness of the middle spring' }, choix: choix([10, 50, 100], 'N/m'), defaut: 100 },
    },
    prediction: {
      question: {
        fr: 'On tire la masse 1 de 1 cm et on lâche ; la masse 2 part du repos. Le ressort du milieu devient dix fois plus souple : 10 N/m. Jusqu’où ira la masse 2 en 4 s ?',
        en: 'We pull mass 1 by 1 cm and let go; mass 2 starts at rest. The middle spring is now ten times softer: 10 N/m. How far will mass 2 go in 4 s?',
      },
      choix: [
        { fr: 'Environ 0,1 cm : le lien est dix fois plus faible', en: 'About 0.1 cm: the link is ten times weaker' },
        { fr: 'Environ 0,5 cm : les masses se partagent le mouvement', en: 'About 0.5 cm: the masses share the motion' },
        { fr: 'Environ 1 cm : autant que la masse 1 au départ', en: 'About 1 cm: as much as mass 1 at the start' },
      ],
      bonne: 2,
      essai: { depart: 0, milieu: 10 },
      consigne: { fr: 'Vérifie : garde le départ (1 ; 0) et règle le ressort sur 10 N/m.', en: 'Check it: keep the start (1, 0) and set the spring to 10 N/m.' },
      explication: {
        fr: 'La masse 2 atteint 1,00 cm, vers 3,15 s, et la masse 1 est alors presque arrêtée. Les deux formes vibrent à 10,00 et 10,95 rad/s : leur décalage grandit lentement. Au départ, elles s’annulent sur la masse 2. À 3,15 s, elles s’y ajoutent.',
        en: 'Mass 2 reaches 1.00 cm, at about 3.15 s, and mass 1 has then almost stopped. The two shapes vibrate at 10.00 and 10.95 rad/s: they drift apart slowly. At the start, they cancel out on mass 2. At 3.15 s, they add up there.',
      },
    },
    calculer: (v, langue) => lacher(v['depart']!, v['milieu']!, langue),
  },
};
export default definitions;
