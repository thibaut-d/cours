import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const G = 9.81, MASSE = 0.43;
export const RAYON = 0.11, MUR = 9.15, BUT = 20, BARRE = 2.44, HAUT_MUR = 2;
/** Hauteurs permises au centre du ballon (m), et durée maximale (s). */
export const MIN_MUR = HAUT_MUR + RAYON, MAX_BUT = BARRE - RAYON, DUREE = 1.2;
/** `cd` : traînée ; `vent` : m/s, positif s’il pousse vers le but ; `effet` : coefficient de la force de côté. */
export type Air = { cd?: number; vent?: number; effet?: number };
type Etat = readonly number[]; // x (vers le but), y (hauteur), z (côté), puis les trois vitesses
export type Passage = { t: number; x: number; y: number; z: number; v: number };

const plus = (u: Etat, d: Etat, c: number) => u.map((q, i) => q + c * d[i]!);
function pas(u: Etat, h: number, { cd = 0.25, vent = 0, effet = 0 }: Air): Etat {
  const c = (1.2 * Math.PI * RAYON ** 2) / (2 * MASSE);
  const f = (q: Etat): Etat => {
    const [vx, vy, vz] = [q[3]! - vent, q[4]!, q[5]!], v = Math.hypot(vx, vy, vz), sol = Math.hypot(vx, vz) || 1;
    return [q[3]!, vy, vz, -c * v * (cd * vx + (effet * v * vz) / sol), -G - c * cd * v * vy, -c * v * (cd * vz - (effet * v * vx) / sol)];
  };
  const a = f(u), b = f(plus(u, a, h / 2)), k = f(plus(u, b, h / 2)), d = f(plus(u, k, h));
  return u.map((q, i) => q + (h / 6) * (a[i]! + 2 * b[i]! + 2 * k[i]! + d[i]!));
}
const depart = (angle: number, v0: number): Etat => {
  const a = (angle * Math.PI) / 180;
  return [0, RAYON, 0, v0 * Math.cos(a), v0 * Math.sin(a), 0];
};
/** État du ballon à l’instant `t` (RK4, pas d’environ 0,01 s). */
export function etat(angle: number, v0: number, t: number, air: Air = {}): Passage {
  const n = Math.max(1, Math.ceil(t / 0.01));
  let u = depart(angle, v0);
  for (let i = 0; i < n; i++) u = pas(u, t / n, air);
  return { t, x: u[0]!, y: u[1]!, z: u[2]!, v: Math.hypot(u[3]!, u[4]!, u[5]!) };
}
/** Passage du centre au plan vertical `x = X` : le dernier pas est raccourci par dichotomie. */
export function auPlan(angle: number, v0: number, X: number, air: Air = {}, h = 0.01): Passage {
  let u = depart(angle, v0), n = 0;
  for (let w = pas(u, h, air); w[0]! < X; w = pas(u, h, air)) {
    u = w;
    if (++n > 1000) throw new Error('le ballon n’atteint pas ce plan');
  }
  let bas = 0, haut = h;
  for (let i = 0; i < 45; i++) {
    const m = (bas + haut) / 2;
    if (pas(u, m, air)[0]! < X) bas = m;
    else haut = m;
  }
  const w = pas(u, haut, air);
  return { t: n * h + haut, x: X, y: w[1]!, z: w[2]!, v: Math.hypot(w[3]!, w[4]!, w[5]!) };
}
export type Issue = 'mur' | 'sol' | 'dessus' | 'lent' | 'passe';
export function juger(angle: number, v0: number, air: Air = {}): { mur: Passage; but: Passage; issue: Issue } {
  const mur = auPlan(angle, v0, MUR, air), but = auPlan(angle, v0, BUT, air);
  const issue: Issue = mur.y < MIN_MUR ? 'mur' : but.y < RAYON ? 'sol' : but.y > MAX_BUT ? 'dessus' : but.t > DUREE ? 'lent' : 'passe';
  return { mur, but, issue };
}
/** Incertitudes types au premier ordre, puis marges comptées en incertitudes types. */
export function marges(angle: number, v0: number, uAngle = 1, uV = 0.5, duree = DUREE) {
  const { mur, but } = juger(angle, v0);
  const u = (X: number, cle: 'y' | 't') => Math.hypot(((auPlan(angle + 0.1, v0, X)[cle] - auPlan(angle - 0.1, v0, X)[cle]) / 0.2) * uAngle, ((auPlan(angle, v0 + 0.1, X)[cle] - auPlan(angle, v0 - 0.1, X)[cle]) / 0.2) * uV);
  const [uMur, uBut, uT] = [u(MUR, 'y'), u(BUT, 'y'), u(BUT, 't')];
  const k = { mur: (mur.y - MIN_MUR) / uMur, barre: (MAX_BUT - but.y) / uBut, sol: (but.y - RAYON) / uBut, temps: (duree - but.t) / uT };
  return { uMur, uBut, uT, k, min: Math.min(...Object.values(k)) };
}

const IMAGES = 41;
function tirer(angle: number, v0: number, vent: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number, c = 2) => nombre(v, langue, c), air = { vent };
  const { mur, but, issue } = juger(angle, v0, air);
  let fin = issue === 'mur' ? mur.t : but.t;
  if (issue === 'sol') { // instant où le ballon touche le sol, avant le but
    let bas = mur.t;
    for (let i = 0; i < 40; i++) { const m = (bas + fin) / 2; if (etat(angle, v0, m, air).y > RAYON) bas = m; else fin = m; }
  }
  const vol = Array.from({ length: IMAGES }, (_, i) => etat(angle, v0, (fin * i) / (IMAGES - 1), air));
  const point = ({ x, y }: Passage): Point => ({ x, y });
  const passeMur = fr ? `Au mur, le centre est à ${f(mur.y)} m : il passe. ` : `At the wall, the centre is at ${f(mur.y)} m: it clears. `;
  const auBut = fr ? `Au but, il est à ${f(but.y)} m, après ${f(but.t)} s : ` : `At the goal, it is at ${f(but.y)} m, after ${f(but.t)} s: `;
  const bilan: Record<Issue, string> = {
    mur: fr ? `Au mur, le centre est à ${f(mur.y)} m, sous les ${f(MIN_MUR)} m qu’il faut : le ballon touche le mur.` : `At the wall, the centre is at ${f(mur.y)} m, below the required ${f(MIN_MUR)} m: the ball hits the wall.`,
    sol: passeMur + (fr ? `Mais il touche le sol à ${f(vol.at(-1)!.x, 1)} m, avant le but.` : `But it touches the ground at ${f(vol.at(-1)!.x, 1)} m, before the goal.`),
    dessus: passeMur + auBut + (fr ? `plus haut que les ${f(MAX_BUT)} m permis. Il n’entre pas.` : `higher than the ${f(MAX_BUT)} m allowed. It does not go in.`),
    lent: passeMur + auBut + (fr ? `il entre, mais dépasse la durée fixée de ${f(DUREE)} s.` : `it goes in, but takes longer than the set limit of ${f(DUREE)} s.`),
    passe: passeMur + auBut + (fr ? 'il entre, et dans le temps fixé. Le tir convient.' : 'it goes in, and within the set time. The shot is good.'),
  };
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: 22, pas: 5, nom: fr ? 'distance au tireur (m)' : 'distance from the kicker (m)' },
      y: { min: 0, max: 5, pas: 1, nom: fr ? 'hauteur (m), étirée' : 'height (m), stretched' },
      series: [
        { nom: fr ? 'mur de 2 m' : '2 m wall', genre: 'aire', points: [{ x: MUR, y: 0 }, { x: MUR, y: HAUT_MUR }, { x: MUR + 0.3, y: HAUT_MUR }, { x: MUR + 0.3, y: 0 }] },
        { nom: fr ? 'but, jusqu’à la barre' : 'goal, up to the crossbar', genre: 'second', points: [{ x: BUT, y: 0 }, { x: BUT, y: BARRE }] },
        { nom: fr ? 'chemin du centre du ballon' : 'path of the ball’s centre', genre: 'reference', points: vol.slice(0, i + 1).map(point) },
        { nom: '', genre: 'points', points: [point(vol[i]!)] },
      ],
    }),
    instant: (i) => { const p = vol[i]!; return fr ? `${f(p.t)} s après le tir : centre du ballon à ${f(p.x, 1)} m du tireur et ${f(p.y)} m de haut.` : `${f(p.t)} s after the kick: the ball’s centre is ${f(p.x, 1)} m from the kicker and ${f(p.y)} m high.`; },
    bilan: bilan[issue],
  };
}

const definitions: Record<string, Definition> = {
  'coup-franc': {
    titre: { fr: 'Franchir le mur, puis entrer', en: 'Over the wall, then in' },
    reglages: {
      angle: { nom: { fr: 'Angle du tir', en: 'Angle of the shot' }, choix: [16, 18, 20, 22].map((valeur) => ({ valeur, nom: { fr: `${valeur}°`, en: `${valeur}°` } })), defaut: 20 },
      v0: { nom: { fr: 'Vitesse de départ', en: 'Starting speed' }, choix: choix([19, 21, 23, 25], 'm/s'), defaut: 25 },
      vent: { nom: { fr: 'Vent', en: 'Wind' }, choix: [{ valeur: -4, nom: { fr: '4 m/s de face', en: '4 m/s headwind' } }, { valeur: 0, nom: { fr: 'aucun', en: 'none' } }, { valeur: 4, nom: { fr: '4 m/s dans le dos', en: '4 m/s tailwind' } }], defaut: 0 },
    },
    prediction: {
      question: { fr: 'Au départ, 25 m/s sous 20° : le ballon passe au-dessus du but. On change une seule chose. Laquelle le fait entrer, sans toucher le mur ?', en: 'At the start, 25 m/s at 20°: the ball goes over the goal. We change one thing only. Which change sends it in, without hitting the wall?' },
      choix: [
        { fr: 'Tirer plus bas : 16°', en: 'Aim lower: 16°' },
        { fr: 'Tirer moins fort : 21 m/s', en: 'Kick less hard: 21 m/s' },
        { fr: 'Attendre un vent de face de 4 m/s', en: 'Wait for a 4 m/s headwind' },
      ],
      bonne: 1,
      essai: { angle: 20, v0: 21, vent: 0 },
      consigne: { fr: 'Vérifie : essaie les trois changements, un à la fois. Finis par 21 m/s sous 20°, sans vent.', en: 'Check it: try the three changes, one at a time. Finish with 21 m/s at 20°, with no wind.' },
      explication: {
        fr: 'À 21 m/s, le centre passe à 2,29 m au mur et à 1,29 m au but : plus lent, le ballon retombe davantage entre les deux. À 16° et 25 m/s, il touche le mur, à 1,96 m. Avec 4 m/s de face, il est encore à 2,85 m au but.',
        en: 'At 21 m/s, the centre is at 2.29 m at the wall and 1.29 m at the goal: the slower ball drops more between the two. At 16° and 25 m/s, it hits the wall, at 1.96 m. With a 4 m/s headwind, it is still at 2.85 m at the goal.',
      },
    },
    calculer: (v, langue) => tirer(v['angle']!, v['v0']!, v['vent']!, langue),
  },
};
export default definitions;
