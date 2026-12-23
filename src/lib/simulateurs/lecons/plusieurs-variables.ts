import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import type { Serie } from '../dessin.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

const p = (x: number, y: number): Point => ({ x, y });
const DEGRE = Math.PI / 180;
/** Pas de la direction de marche, en degrés. */
const PAS = 5;

/** Relief inventé : altitude en m ; x (vers l’est) et y (vers le nord) en km depuis le refuge. */
export const altitude = (x: number, y: number) => 1000 + 10 * x ** 3 + 30 * x * y * y - 150 * x - 120 * y;
/** Pentes vers l’est et vers le nord, en m/km. */
export const gradient = (x: number, y: number) => [30 * x * x + 30 * y * y - 150, 60 * x * y - 120] as const;
/** Dérivées secondes [a b ; b a] du relief, en m/km². */
export const hessienne = (x: number, y: number) => ({ a: 60 * x, b: 60 * y });
/** Pente dans la direction `angle` (degrés, comptés depuis l’est vers le nord), en m/km. */
export function pente(x: number, y: number, angle: number): number {
  const [gx, gy] = gradient(x, y);
  return gx * Math.cos(angle * DEGRE) + gy * Math.sin(angle * DEGRE);
}

/** Ligne où f vaut `niveau`, en morceaux continus, sur une grille de n × n cases. */
export function ligneDeNiveau(f: (x: number, y: number) => number, [x0, x1, y0, y1]: readonly [number, number, number, number], niveau: number, n = 40): Point[][] {
  const [dx, dy] = [(x1 - x0) / n, (y1 - y0) / n];
  const v = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => f(x0 + i * dx, y0 + j * dy) - niveau || 1e-9));
  // Chaque arête coupée relie une ou deux cases : on suit la ligne d’arête en arête.
  const points = new Map<string, Point>();
  const voisins = new Map<string, string[]>();
  const arete = (i: number, j: number, haut: boolean) => {
    const [a, b] = [v[j]![i]!, haut ? v[j + 1]![i]! : v[j]![i + 1]!];
    if (a > 0 === b > 0) return [];
    const [cle, t] = [`${i},${j},${haut}`, a / (a - b)];
    points.set(cle, haut ? p(x0 + i * dx, y0 + (j + t) * dy) : p(x0 + (i + t) * dx, y0 + j * dy));
    return [cle];
  };
  const lier = (a: string, b: string) => {
    voisins.set(a, [...(voisins.get(a) ?? []), b]);
    voisins.set(b, [...(voisins.get(b) ?? []), a]);
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = [...arete(i, j, false), ...arete(i + 1, j, true), ...arete(i, j + 1, false), ...arete(i, j, true)];
    if (c.length === 2) lier(c[0]!, c[1]!);
    if (c.length === 4) {
      // Case de col : le signe au centre dit quels coins sont reliés.
      const centre = f(x0 + (i + 0.5) * dx, y0 + (j + 0.5) * dy) - niveau > 0;
      const coin = v[j]![i]! > 0 === centre;
      lier(c[0]!, c[coin ? 1 : 3]!);
      lier(c[2]!, c[coin ? 3 : 1]!);
    }
  }
  const vus = new Set<string>();
  const lignes: Point[][] = [];
  const suivre = (depart: string) => {
    const ligne = [points.get(depart)!];
    vus.add(depart);
    let k = depart;
    for (;;) {
      const suivant = voisins.get(k)!.find((c) => !vus.has(c));
      if (!suivant) break;
      vus.add(suivant);
      ligne.push(points.get(suivant)!);
      k = suivant;
    }
    if (ligne.length > 2 && voisins.get(k)!.includes(depart)) ligne.push(ligne[0]!);
    lignes.push(ligne);
  };
  for (const [cle, l] of voisins) if (l.length === 1 && !vus.has(cle)) suivre(cle);
  for (const cle of voisins.keys()) if (!vus.has(cle)) suivre(cle);
  return lignes;
}

/** Positions proposées : le refuge, P, un flanc à l’ouest, un point plat. */
export const POSITIONS = [[0, 0], [2, 2], [-1, 2], [2, 1]] as const;
/** Points plats du relief, sans dire lesquels sont des cuvettes, des bosses ou des cols. */
export const PLATS = [[2, 1], [1, 2], [-2, -1], [-1, -2]] as const;
const couple = ([x, y]: readonly [number, number], langue: Langue) => {
  const n = (v: number) => nombre(v, langue, 0);
  return langue === 'fr' ? `(${n(x)} ; ${n(y)})` : `(${n(x)}, ${n(y)})`;
};

const DEMI = 1.5;
function tournerSurPlace(position: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number) => nombre(v, langue, 0);
  const [x, y] = POSITIONS[position]!;
  const angles = Array.from({ length: 360 / PAS + 1 }, (_, i) => i * PAS);
  const cadre = [x - 2.5, x + 2.5, y - DEMI, y + DEMI] as const;
  const niveaux: Serie[] = [];
  const hauteurs = Array.from({ length: 21 * 21 }, (_, k) => altitude(cadre[0] + (k % 21) / 4, cadre[2] + (Math.floor(k / 21) * 3) / 20));
  for (let c = Math.ceil(Math.min(...hauteurs) / 100) * 100; c <= Math.max(...hauteurs); c += 100) {
    for (const points of ligneDeNiveau(altitude, cadre, c, 24)) {
      niveaux.push({ nom: niveaux.length ? '' : fr ? 'même altitude, une ligne tous les 100 m' : 'same altitude, one line every 100 m', genre: 'reference', points });
    }
  }
  const vers = (a: number, l: number) => p(x + l * Math.cos(a * DEGRE), y + l * Math.sin(a * DEGRE));
  const [gx, gy] = gradient(x, y);
  const plus = Math.hypot(gx, gy);
  const cap = (Math.atan2(gy, gx) / DEGRE + 360) % 360;
  const meilleure = (i: number) => angles.slice(0, i + 1).reduce((m, a) => (pente(x, y, a) > pente(x, y, m) + 1e-9 ? a : m), 0);
  return {
    images: angles.length,
    dessin: (i) => {
      const m = meilleure(i);
      const series: Serie[] = [...niveaux];
      if (pente(x, y, m) > 1e-9) series.push({ nom: fr ? 'meilleure montée trouvée' : 'best climb found so far', genre: 'second', points: [p(x, y), vers(m, 1.35)] });
      series.push({ nom: fr ? 'ta direction' : 'your direction', genre: 'fleches', points: [p(x, y), vers(angles[i]!, 1)] });
      return {
        egal: true,
        x: { min: x - 2, max: x + 2, pas: 1, nom: fr ? 'est (km)' : 'east (km)' },
        y: { min: y - DEMI, max: y + DEMI, pas: 0.5, nom: fr ? 'nord (km)' : 'north (km)' },
        series,
      };
    },
    instant: (i) => {
      const a = angles[i]!;
      const v = pente(x, y, a);
      const sens = Math.abs(v) < 0.5 ? (fr ? 'à plat' : 'level') : v > 0 ? (fr ? 'ça monte' : 'uphill') : fr ? 'ça descend' : 'downhill';
      return fr ? `Direction ${a}° depuis l’est : pente ${n(v)} m/km, ${sens}.` : `Direction ${a}° from east: slope ${n(v)} m/km, ${sens}.`;
    },
    bilan:
      plus === 0
        ? fr ? `En ${couple([x, y], langue)}, la pente est nulle dans toutes les directions.` : `At ${couple([x, y], langue)}, the slope is zero in every direction.`
        : fr
          ? `En ${couple([x, y], langue)} : ${n(gx)} m/km vers l’est, ${n(gy)} m/km vers le nord. Plus forte montée : ${n(plus)} m/km, vers ${n(cap)}°.`
          : `At ${couple([x, y], langue)}: ${n(gx)} m/km to the east, ${n(gy)} m/km to the north. Steepest climb: ${n(plus)} m/km, towards ${n(cap)}°.`,
  };
}

/** Distance (km) où l’on compare l’altitude à celle du point plat, de chaque côté. */
const PRES = 0.2;
/** Dénivelé (m) à la distance `s` (km) d’un point plat, dans la direction `angle` (degrés). */
export const denivele = ([x, y]: readonly [number, number], angle: number, s: number) =>
  altitude(x + s * Math.cos(angle * DEGRE), y + s * Math.sin(angle * DEGRE)) - altitude(x, y);

/** Pour les directions de 0° à 175° : combien montent des deux côtés, combien descendent des deux côtés, combien font l’un et l’autre. */
export function compter(point: readonly [number, number]) {
  const r = { monte: 0, descend: 0, mixte: 0 };
  for (let a = 0; a < 180; a += PAS) {
    const [u, v] = [denivele(point, a, PRES), denivele(point, a, -PRES)];
    r[u > 0 && v > 0 ? 'monte' : u < 0 && v < 0 ? 'descend' : 'mixte']++;
  }
  return r;
}

function couper(numero: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const point = PLATS[numero]!;
  const angles = Array.from({ length: 180 / PAS }, (_, i) => i * PAS);
  const distances = Array.from({ length: 81 }, (_, i) => -1 + i / 40);
  const signe = (v: number) => (v > 0 ? '+' : '') + nombre(v, langue);
  const { monte, descend, mixte } = compter(point);
  const nature = !descend && !mixte ? (fr ? 'une cuvette' : 'a bowl') : !monte && !mixte ? (fr ? 'une bosse' : 'a dome') : fr ? 'un col' : 'a saddle';
  return {
    images: angles.length,
    dessin: (i) => ({
      x: { min: -1, max: 1, pas: 0.5, nom: fr ? 'distance au point plat (km)' : 'distance from the flat point (km)' },
      y: { min: -120, max: 120, pas: 40, nom: fr ? 'altitude par rapport au point (m)' : 'altitude relative to the point (m)' },
      series: [
        { nom: fr ? 'altitude du point plat' : 'altitude of the flat point', genre: 'reference', points: [p(-1, 0), p(1, 0)] },
        { nom: fr ? `sol, direction ${angles[i]}°` : `ground, direction ${angles[i]}°`, genre: 'calcul', points: distances.map((s) => p(s, denivele(point, angles[i]!, s))) },
      ],
    }),
    instant: (i) => {
      const [u, v] = [denivele(point, angles[i]!, PRES), denivele(point, angles[i]!, -PRES)];
      return fr
        ? `Direction ${angles[i]}° depuis l’est. À 200 m du point : ${signe(u)} m devant, ${signe(v)} m derrière.`
        : `Direction ${angles[i]}° from east. At 200 m from the point: ${signe(u)} m ahead, ${signe(v)} m behind.`;
    },
    bilan: fr
      ? `En ${couple(point, langue)}, sur ${angles.length} directions : ${monte} montent des deux côtés, ${descend} descendent des deux côtés, ${mixte} montent d’un côté et descendent de l’autre. C’est ${nature}.`
      : `At ${couple(point, langue)}, out of ${angles.length} directions: ${monte} rise on both sides, ${descend} fall on both sides, ${mixte} rise on one side and fall on the other. It is ${nature}.`,
  };
}

const NOMS = [['le refuge', 'the hut'], ['P', 'P'], ['', ''], ['', '']] as const;
const definitions: Record<string, Definition> = {
  'pente-par-direction': {
    titre: { fr: 'Tourne sur toi-même, cherche la plus forte montée', en: 'Turn on the spot and look for the steepest climb' },
    reglages: {
      position: {
        nom: { fr: 'Position (est ; nord), en km', en: 'Position (east, north), in km' },
        choix: POSITIONS.map((c, valeur) => ({
          valeur,
          nom: {
            fr: `${NOMS[valeur]![0] && `${NOMS[valeur]![0]} `}${couple(c, 'fr')}`,
            en: `${NOMS[valeur]![1] && `${NOMS[valeur]![1]} `}${couple(c, 'en')}`,
          },
        })),
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Au point P, le sol monte de 90 m/km vers l’est et de 120 m/km vers le nord. Quelle est la plus forte montée possible, toutes directions comprises ?',
        en: 'At point P, the ground rises by 90 m/km to the east and by 120 m/km to the north. What is the steepest climb possible, over all directions?',
      },
      choix: [
        { fr: '120 m/km : le nord est déjà la meilleure direction', en: '120 m/km: north is already the best direction' },
        { fr: '150 m/km, entre l’est et le nord', en: '150 m/km, between east and north' },
        { fr: '210 m/km : les deux pentes s’ajoutent', en: '210 m/km: the two slopes add up' },
      ],
      bonne: 1,
      essai: { position: 1 },
      consigne: { fr: 'Vérifie : place-toi en P (2 ; 2), puis fais le tour complet.', en: 'Check it: stand at P (2, 2), then turn all the way round.' },
      explication: {
        fr: '150 m/km, vers 53° depuis l’est. C’est plus que chacune des deux pentes, mais moins que leur somme. On ne peut pas avancer en même temps d’un kilomètre vers l’est et d’un kilomètre vers le nord en ne marchant qu’un kilomètre.',
        en: '150 m/km, towards 53° from east. That is more than either slope, but less than their sum. You cannot go one kilometre east and one kilometre north at the same time by walking only one kilometre.',
      },
    },
    calculer: (v, langue) => tournerSurPlace(v['position']!, langue),
  },
  'coupe-au-point-plat': {
    titre: { fr: 'Coupe le relief dans toutes les directions, autour d’un point plat', en: 'Slice the landscape in every direction, around a flat point' },
    reglages: {
      point: {
        nom: { fr: 'Point plat (est ; nord), en km', en: 'Flat point (east, north), in km' },
        choix: PLATS.map((c, valeur) => ({ valeur, nom: { fr: couple(c, 'fr'), en: couple(c, 'en') } })),
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Au point (1 ; 2), le sol est plat. Tout près, il monte vers l’est, vers l’ouest, vers le nord et vers le sud. Quel est ce relief ?',
        en: 'At the point (1, 2), the ground is flat. Close by, it rises to the east, to the west, to the north and to the south. What kind of place is it?',
      },
      choix: [
        { fr: 'Une cuvette : le sol monte tout autour', en: 'A bowl: the ground rises all around' },
        { fr: 'Une bosse', en: 'A dome' },
        { fr: 'Un col : il descend dans d’autres directions', en: 'A saddle: it falls in other directions' },
      ],
      bonne: 2,
      essai: { point: 1 },
      consigne: { fr: 'Vérifie : choisis le point (1 ; 2), puis essaie toutes les directions.', en: 'Check it: choose the point (1, 2), then try every direction.' },
      explication: {
        fr: 'Un col. Sur 36 directions, 23 montent des deux côtés, mais 11 descendent des deux côtés. Elles se trouvent entre l’ouest et le nord, là où les quatre premiers essais ne regardaient pas.',
        en: 'A saddle. Out of 36 directions, 23 rise on both sides, but 11 fall on both sides. They lie between west and north, where the first four tries did not look.',
      },
    },
    calculer: (v, langue) => couper(v['point']!, langue),
  },
};
export default definitions;
