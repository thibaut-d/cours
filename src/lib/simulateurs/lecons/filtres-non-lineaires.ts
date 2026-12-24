import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export const RELEVES = 40, NOMBRES = [20, 100, 500], BRUITS = [0.1, 0.3, 1], TIRAGES = [1, 2, 3, 4];
const BALISE = 12, PAS = 0.25; // la balise est dans l’axe du mur, à 12 m ; le robot avance de 25 cm par relevé
type Etape = { a: Float64Array; c: Float64Array; robot: Point; enA: number; poidsA: number };

/** Hasard à graine fixe : mulberry32, puis Box-Muller. Le même dans scripts/simulation/filtres-non-lineaires.py. */
function hasard(graine: number) {
  let s = graine;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, g: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
}

/** Filtre particulaire : `N` particules, moitié dans chaque couloir ; le robot est dans le couloir A (c = 2 m). */
export function filtrer(N: number, bruit: number, graine: number): Etape[] {
  const { u, g } = hasard(graine), etapes: Etape[] = [];
  let ra = 0.5 * g(), rc = 2 + 0.2 * g();
  let a = new Float64Array(N), c = new Float64Array(N), lw = new Float64Array(N);
  for (let i = 0; i < N; i++) { a[i] = 0.5 * g(); c[i] = (i < N / 2 ? 2 : -2) + 0.2 * g(); }
  const noter = (w: Float64Array) => {
    let enA = 0, poidsA = 0;
    for (let i = 0; i < N; i++) if (c[i]! > 0) { enA++; poidsA += w[i]!; }
    etapes.push({ a, c, robot: { x: ra, y: rc }, enA, poidsA: Math.min(1, poidsA) });
  };
  noter(new Float64Array(N).fill(1 / N));
  for (let k = 1; k <= RELEVES; k++) {
    ra += PAS + 0.1 * g(); rc += 0.05 * g();
    const z = Math.hypot(ra - BALISE, rc) + bruit * g();
    [a, c, lw] = [a.slice(), c.slice(), lw.slice()];
    let haut = -Infinity, total = 0, carres = 0;
    for (let i = 0; i < N; i++) {
      a[i] = a[i]! + PAS + 0.1 * g(); c[i] = c[i]! + 0.05 * g();
      lw[i] = lw[i]! - 0.5 * ((z - Math.hypot(a[i]! - BALISE, c[i]!)) / bruit) ** 2;
      haut = Math.max(haut, lw[i]!);
    }
    let w: Float64Array = lw.map((v) => Math.exp(v - haut));
    for (const v of w) total += v;
    w = w.map((v) => v / total);
    for (const v of w) carres += v * v;
    const dent = u();
    if (1 / carres < N / 2) {
      // Rééchantillonnage systématique : N dents régulières le long des poids cumulés.
      const [b, d] = [new Float64Array(N), new Float64Array(N)];
      for (let i = 0, j = 0, cumul = w[0]!; i < N; i++) {
        while (cumul < (dent + i) / N && j < N - 1) cumul += w[++j]!;
        b[i] = a[j]!; d[i] = c[j]!;
      }
      [a, c, lw, w] = [b, d, new Float64Array(N), new Float64Array(N).fill(1 / N)];
    }
    noter(w);
  }
  return etapes;
}

function calculer(N: number, bruit: number, graine: number, langue: Langue): Resultat {
  const fr = langue === 'fr', etapes = filtrer(N, bruit, graine);
  const pc = (v: number) => (fr ? `${nombre(100 * v, langue, 0)} %` : `${nombre(100 * v, langue, 0)}%`);
  const vide = etapes.findIndex((e) => e.enA === 0 || e.enA === N), perdu = vide >= 0 && etapes[vide]!.enA === 0 ? 'A' : 'B';
  const fin = etapes[RELEVES]!;
  return {
    images: etapes.length,
    dessin: (i) => {
      const e = etapes[i]!;
      return {
        x: { min: -2, max: 14, pas: 2, nom: fr ? 'avance (m)' : 'along (m)' },
        y: { min: -4, max: 4, pas: 2, nom: fr ? 'côté (m) ; A en haut, B en bas' : 'across (m); A at the top, B below' },
        series: [
          { nom: fr ? 'mur entre les deux couloirs' : 'wall between the two corridors', genre: 'aire', points: [{ x: -2, y: -1.2 }, { x: BALISE, y: -1.2 }, { x: BALISE, y: 1.2 }, { x: -2, y: 1.2 }] },
          { nom: fr ? 'particules' : 'particles', genre: 'points', points: Array.from(e.a, (x, j) => ({ x, y: e.c[j]! })) },
          { nom: fr ? 'chemin du vrai robot, dans A' : 'path of the real robot, in A', genre: 'second', points: etapes.slice(0, i + 1).map((q) => q.robot) },
          { nom: fr ? 'balise, à 12 m' : 'beacon, at 12 m', genre: 'reference', points: [{ x: BALISE, y: -1 }, { x: BALISE, y: 1 }] },
        ],
      };
    },
    instant: (i) => {
      const e = etapes[i]!;
      return fr
        ? `${i ? `Relevé ${i}` : 'Départ'} : ${e.enA} particule${e.enA > 1 ? 's' : ''} sur ${N} dans le couloir A, avec ${pc(e.poidsA)} du poids ; ${N - e.enA} dans le couloir B, avec ${pc(1 - e.poidsA)}.`
        : `${i ? `Reading ${i}` : 'Start'}: ${e.enA} particle${e.enA === 1 ? '' : 's'} out of ${N} in corridor A, with ${pc(e.poidsA)} of the weight; ${N - e.enA} in corridor B, with ${pc(1 - e.poidsA)}.`;
    },
    bilan: vide < 0
      ? fr
        ? `Au relevé ${RELEVES}, les deux couloirs ont encore des particules : ${fin.enA} dans A et ${N - fin.enA} dans B, avec ${pc(fin.poidsA)} et ${pc(1 - fin.poidsA)} du poids. La bonne réponse, d’après les relevés, reste 50 % et 50 %.`
        : `At reading ${RELEVES}, both corridors still have particles: ${fin.enA} in A and ${N - fin.enA} in B, with ${pc(fin.poidsA)} and ${pc(1 - fin.poidsA)} of the weight. The right answer, from the readings, is still 50% and 50%.`
      : fr
        ? `Au relevé ${vide}, le couloir ${perdu} n’a plus aucune particule, et il n’en aura plus. ${perdu === 'A' ? 'Le vrai robot est pourtant dans A.' : 'Le vrai robot est bien dans A, mais les relevés ne l’avaient pas dit.'} La bonne réponse, d’après les relevés, reste 50 % et 50 %.`
        : `At reading ${vide}, corridor ${perdu} has no particles left, and it will get none back. ${perdu === 'A' ? 'Yet the real robot is in A.' : 'The real robot is indeed in A, but the readings had not said so.'} The right answer, from the readings, is still 50% and 50%.`,
  };
}

const definitions: Record<string, Definition> = {
  'groupe-qui-survit': {
    titre: { fr: 'Deux couloirs, un nuage de particules', en: 'Two corridors, one cloud of particles' },
    reglages: {
      nombre: { nom: { fr: 'Nombre de particules', en: 'Number of particles' }, choix: choix(NOMBRES, ''), defaut: 500 },
      bruit: { nom: { fr: 'Bruit de la balise (écart type)', en: 'Beacon noise (standard deviation)' }, choix: choix(BRUITS, 'm'), defaut: 0.3 },
      tirage: { nom: { fr: 'Tirage au hasard', en: 'Random draw' }, choix: TIRAGES.map((valeur) => ({ valeur, nom: { fr: `n° ${valeur}`, en: `no. ${valeur}` } })), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Les 40 relevés ne distinguent jamais les deux couloirs. Tu prends 20 particules, 10 dans chaque couloir, et une balise précise, à 0,1 m près (écart type). Que devient le partage ?',
        en: 'The 40 readings never tell the two corridors apart. You take 20 particles, 10 in each corridor, and an accurate beacon, with a standard deviation of 0.1 m. What becomes of the split?',
      },
      choix: [
        { fr: 'Il reste près de moitié-moitié', en: 'It stays close to half and half' },
        { fr: 'Le couloir du vrai robot l’emporte à chaque tirage', en: 'The real robot’s corridor wins in every draw' },
        { fr: 'Un couloir se vide, pas toujours le même', en: 'One corridor empties, not always the same one' },
      ],
      bonne: 2,
      essai: { nombre: 20, bruit: 0.1 },
      consigne: { fr: 'Vérifie : choisis 20 particules et 0,1 m, va au bout, puis change de tirage.', en: 'Check it: choose 20 particles and 0.1 m, play to the end, then change the draw.' },
      explication: {
        fr: 'Un couloir se vide dans chacun des quatre tirages : B pour les tirages 1 et 3, A pour les tirages 2 et 4. Le vrai robot est toujours dans A, et aucun relevé ne l’a dit : le survivant sort du hasard des copies. Avec 500 particules, aucun couloir ne se vide dans ces quatre tirages, pour les trois bruits.',
        en: 'One corridor empties in each of the four draws: B for draws 1 and 3, A for draws 2 and 4. The real robot is always in A, and no reading said so: the survivor comes from the luck of the copies. With 500 particles, neither corridor empties in these four draws, for the three noises.',
      },
    },
    calculer: (v, langue) => calculer(v['nombre']!, v['bruit']!, v['tirage']!, langue),
  },
};
export default definitions;
