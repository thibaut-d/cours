import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** L’oscillateur suivi : masse (kg), raideur (N/m) ; poussée F₀·cos(ωt), avec F₀ en N. */
export const MASSE = 1;
export const RAIDEUR = 100;
export const POUSSEE = 1;

/** Masse lâchée de x0 sans vitesse, avec le frottement `c` (kg/s) : position à l’instant `t` (s), dans l’unité de x0. */
export function libre(c: number, x0: number, t: number): number {
  const a = -c / (2 * MASSE);
  const carre = RAIDEUR / MASSE - a * a;
  if (Math.abs(carre) < 1e-9) return x0 * (1 - a * t) * Math.exp(a * t);
  const b = Math.sqrt(Math.abs(carre));
  if (carre > 0) return x0 * Math.exp(a * t) * (Math.cos(b * t) - (a / b) * Math.sin(b * t));
  const [s1, s2] = [a + b, a - b];
  return (x0 * (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t))) / (s2 - s1);
}

/** Régime établi : amplitude (cm) et phase (rad, négative = retard) pour la poussée F₀·cos(ωt). */
export function etabli(c: number, w: number): { amplitude: number; phase: number } {
  const [re, im] = [RAIDEUR - MASSE * w * w, c * w];
  return { amplitude: (100 * POUSSEE) / Math.hypot(re, im), phase: -Math.atan2(im, re) };
}

/** Masse au repos, poussée à partir de t = 0 : position (cm), pour c < 20 kg/s. */
export function poussee(c: number, w: number, t: number): number {
  const { amplitude, phase } = etabli(c, w);
  const [zr, zi] = [amplitude * Math.cos(phase), amplitude * Math.sin(phase)];
  const a = -c / (2 * MASSE);
  const b = Math.sqrt(RAIDEUR / MASSE - a * a);
  const wr = -zr;
  const wi = (a * wr - w * zi) / b;
  return amplitude * Math.cos(w * t + phase) + Math.exp(a * t) * (wr * Math.cos(b * t) - wi * Math.sin(b * t));
}

const DUREE = 6;
const IMAGES = 101;
const FIN = 12; // points de courbe par image

function pousser(c: number, w: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, d = 2) => nombre(v, langue, d);
  const temps = Array.from({ length: (IMAGES - 1) * FIN + 1 }, (_, i) => (i * DUREE) / ((IMAGES - 1) * FIN));
  const points = temps.map((t) => ({ x: t, y: poussee(c, w, t) }));
  const { amplitude, phase } = etabli(c, w);
  const retard = n((-phase * 180) / Math.PI, 0);
  const bord = (s: number) => [{ x: 0, y: s * amplitude }, { x: DUREE, y: s * amplitude }];
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: DUREE, pas: 1, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: -6, max: 6, pas: 2, nom: 'position (cm)' },
      series: [
        { nom: fr ? 'limites du régime établi' : 'limits of the steady state', genre: 'reference', points: bord(1) },
        { nom: '', genre: 'reference', points: bord(-1) },
        { nom: fr ? 'position de la masse' : 'position of the mass', genre: 'second', points: points.slice(0, i * FIN + 1) },
      ],
    }),
    instant: (i) => {
      const p = points[i * FIN]!;
      const f = n(POUSSEE * Math.cos(w * p.x));
      return fr ? `À ${n(p.x)} s, la poussée vaut ${f} N et la masse est à ${n(p.y)} cm.` : `At ${n(p.x)} s, the push is ${f} N and the mass is at ${n(p.y)} cm.`;
    },
    bilan: fr
      ? `Une fois le régime établi, l’amplitude est de ${n(amplitude)} cm, et la masse a ${retard}° de retard sur la poussée.`
      : `Once the steady state is reached, the amplitude is ${n(amplitude)} cm, and the mass is ${retard}° behind the push.`,
  };
}

/** La corde : longueur (m), célérité (m/s), amplitude de l’onde qui va vers la droite (cm). */
export const LONGUEUR = 2;
export const CELERITE = 20;
export const ONDE = 2;
/** Onde vers la droite (`sens` = 1) ou vers la gauche (`sens` = −1), de fréquence `f` (Hz), en cm. */
export const onde = (a: number, sens: 1 | -1, f: number, x: number, t: number) => a * Math.sin(2 * Math.PI * f * (x / CELERITE - sens * t));
/** Amplitude (cm) du mouvement de la corde en x, quand l’onde de gauche a l’amplitude `b`. */
export const amplitudeEn = (b: number, f: number, x: number) => {
  const u = (2 * Math.PI * f * x) / CELERITE;
  return Math.hypot((ONDE + b) * Math.sin(u), (ONDE - b) * Math.cos(u));
};

function croiser(b: number, f: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, d = 1) => nombre(v, langue, d);
  const xs = Array.from({ length: 161 }, (_, i) => (i * LONGUEUR) / 160);
  const temps = (i: number) => (0.2 * i) / 80;
  const somme = (x: number, t: number) => onde(ONDE, 1, f, x, t) + onde(b, -1, f, x, t);
  const noeuds = b === ONDE ? Array.from({ length: Math.round((2 * LONGUEUR * f) / CELERITE) + 1 }, (_, i) => (i * CELERITE) / (2 * f)) : [];
  const liste = noeuds.map((x) => n(x, 2)).join(fr ? ' ; ' : ', ');
  return {
    images: 81,
    dessin: (i) => ({
      x: { min: 0, max: LONGUEUR, pas: 0.5, nom: fr ? 'place sur la corde (m)' : 'place on the string (m)' },
      y: { min: -4, max: 4, pas: 2, nom: fr ? 'hauteur (cm)' : 'height (cm)' },
      series: [
        { nom: fr ? 'onde vers la droite' : 'wave to the right', genre: 'reference', points: xs.map((x) => ({ x, y: onde(ONDE, 1, f, x, temps(i)) })) },
        { nom: fr ? 'la corde : somme des deux' : 'the string: sum of both', genre: 'second', points: xs.map((x) => ({ x, y: somme(x, temps(i)) })) },
      ],
    }),
    instant: (i) => {
      const t = temps(i);
      return fr
        ? `À ${n(t, 4)} s, la corde est à ${n(somme(0.25, t))} cm en x = 0,25 m, et à ${n(somme(1, t))} cm en x = 1 m.`
        : `At ${n(t, 4)} s, the string is at ${n(somme(0.25, t))} cm at x = 0.25 m, and at ${n(somme(1, t))} cm at x = 1 m.`;
    },
    bilan:
      b === 0
        ? fr ? `Une seule onde : chaque point monte et descend de ${n(ONDE)} cm, l’un après l’autre.` : `A single wave: every point goes ${n(ONDE)} cm up and down, one after the other.`
        : b === ONDE
          ? fr ? `Points immobiles : x = ${liste} m. Au milieu entre deux d’entre eux, la corde monte et descend de ${n(ONDE + b)} cm.` : `Points that stay still: x = ${liste} m. Halfway between two of them, the string goes ${n(ONDE + b)} cm up and down.`
          : fr ? `Aucun point immobile : selon la place, la corde monte et descend de ${n(ONDE - b)} à ${n(ONDE + b)} cm.` : `No point stays still: depending on the place, the string goes ${n(ONDE - b)} to ${n(ONDE + b)} cm up and down.`,
  };
}

const definitions: Record<string, Definition> = {
  'rythme-de-la-poussee': {
    titre: { fr: 'Pousse la masse à différents rythmes', en: 'Push the mass at different rhythms' },
    reglages: {
      w: { nom: { fr: 'Pulsation ω de la poussée', en: 'Angular frequency ω of the push' }, choix: choix([2, 5, 10, 15, 20], 'rad/s'), defaut: 5 },
      c: { nom: { fr: 'Frottement c', en: 'Friction c' }, choix: choix([2, 5, 10, 15], 'kg/s'), defaut: 2 },
    },
    prediction: {
      question: {
        fr: 'Poussée à 5 rad/s, la masse finit par osciller de 1,32 cm. On garde la même force, 1 N au plus, mais à 20 rad/s : quatre fois plus vite. Quelle sera l’amplitude ?',
        en: 'Pushed at 5 rad/s, the mass ends up oscillating by 1.32 cm. We keep the same force, 1 N at most, but at 20 rad/s: four times faster. What will the amplitude be?',
      },
      choix: [
        { fr: 'Environ 5 cm : quatre fois plus de poussées', en: 'About 5 cm: four times as many pushes' },
        { fr: 'Environ 1,3 cm : la force est la même', en: 'About 1.3 cm: the force is the same' },
        { fr: 'Environ 0,3 cm : elle bouge moins', en: 'About 0.3 cm: it moves less' },
      ],
      bonne: 2,
      essai: { w: 20, c: 2 },
      consigne: { fr: 'Vérifie : garde c = 2 kg/s, règle ω sur 20 rad/s et va jusqu’à la fin.', en: 'Check it: keep c = 2 kg/s, set ω to 20 rad/s and run to the end.' },
      explication: {
        fr: 'L’amplitude tombe à 0,33 cm : la force change de sens avant que la masse soit allée loin. Essaie maintenant 10 rad/s : 5,00 cm. Puis augmente le frottement.',
        en: 'The amplitude drops to 0.33 cm: the force changes direction before the mass has gone far. Now try 10 rad/s: 5.00 cm. Then increase the friction.',
      },
    },
    calculer: (v, langue) => pousser(v['c']!, v['w']!, langue),
  },
  'deux-ondes-opposees': {
    titre: { fr: 'Fais se croiser deux ondes', en: 'Make two waves cross' },
    reglages: {
      b: { nom: { fr: 'Amplitude de l’onde vers la gauche', en: 'Amplitude of the wave to the left' }, choix: choix([0, 1, 2], 'cm'), defaut: 0 },
      f: { nom: { fr: 'Fréquence des deux ondes', en: 'Frequency of both waves' }, choix: choix([5, 10, 15], 'Hz'), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Une onde de 2 cm va vers la droite. On ajoute la même, mais qui va vers la gauche. Que fait la corde ?',
        en: 'A 2 cm wave goes to the right. We add the same one, but going to the left. What does the string do?',
      },
      choix: [
        { fr: 'Elle reste plate : les deux ondes s’annulent', en: 'It stays flat: the two waves cancel out' },
        { fr: 'L’onde avance encore, deux fois plus haute', en: 'The wave still moves along, twice as high' },
        { fr: 'Elle oscille sur place, et certains points ne bougent pas', en: 'It oscillates on the spot, and some points do not move' },
      ],
      bonne: 2,
      essai: { b: 2, f: 10 },
      consigne: { fr: 'Vérifie : règle l’onde vers la gauche sur 2 cm, garde 10 Hz et lance la lecture.', en: 'Check it: set the wave to the left to 2 cm, keep 10 Hz and press play.' },
      explication: {
        fr: 'Les points à 0,00, 1,00 et 2,00 m restent immobiles, et la corde monte jusqu’à 4,0 cm entre eux. Plus rien n’avance. Essaie 1 cm : aucun point n’est immobile. Reviens à 2 cm et change la fréquence.',
        en: 'The points at 0.00, 1.00 and 2.00 m stay still, and the string rises to 4.0 cm between them. Nothing moves along any more. Try 1 cm: no point stays still. Go back to 2 cm and change the frequency.',
      },
    },
    calculer: (v, langue) => croiser(v['b']!, v['f']!, langue),
  },
};
export default definitions;
