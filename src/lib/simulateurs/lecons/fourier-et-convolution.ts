import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Le son suivi : créneau de fréquence 110 Hz, qui vaut 1 puis −1 ; `u` est le temps compté en périodes. */
export const FREQUENCE = 110;
export const PERIODE = 1000 / FREQUENCE; // ms
export const creneau = (u: number) => { const v = u - Math.floor(u); return v === 0 || v === 0.5 ? 0 : v < 0.5 ? 1 : -1; };
export const triangle = (u: number) => { const v = u + 0.25 - Math.floor(u + 0.25); return 1 - 4 * Math.abs(v - 0.5); };

/** Somme des `N` premières sinusoïdes non nulles (harmoniques 1, 3, 5…) du créneau ou du triangle. */
export function somme(forme: 'creneau' | 'triangle', N: number, u: number): number {
  let s = 0;
  for (let k = 0; k < N; k++) {
    const n = 2 * k + 1;
    const dose = forme === 'creneau' ? 4 / (Math.PI * n) : (8 * (k % 2 ? -1 : 1)) / (Math.PI * n) ** 2;
    s += dose * Math.sin(2 * Math.PI * n * u);
  }
  return s;
}
/** Instant (en périodes) du plus haut sommet : la dérivée de la somme du créneau s’annule en 1/(4N). */
export const instantSommet = (forme: 'creneau' | 'triangle', N: number) => (forme === 'creneau' ? 1 / (4 * N) : 0.25);

/** Moyenne des `D` dernières secondes de A·cos(ωt), calculée par la primitive. */
export const moyenne = (A: number, w: number, D: number, t: number) => (A * (Math.sin(w * t) - Math.sin(w * (t - D)))) / (w * D);
/** Ce que devient l’amplitude 1 après cette moyenne. */
export const gain = (w: number, D: number) => Math.abs(Math.sin((w * D) / 2) / ((w * D) / 2));

function additionner(forme: 'creneau' | 'triangle', N: number, pres: boolean, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, d = 2) => nombre(v, langue, d);
  const [debut, fin] = pres ? [-0.1, 0.5] : [-0.5, 5];
  const pts = (f: (u: number) => number, m: number) => Array.from({ length: m + 1 }, (_, i) => { const x = debut + ((fin - debut) * i) / m; return { x, y: f(x / PERIODE) }; });
  const demi = PERIODE / 2;
  const cible = forme === 'creneau'
    ? [{ x: debut, y: -1 }, { x: 0, y: -1 }, { x: 0, y: 1 }, ...(pres ? [{ x: fin, y: 1 }] : [{ x: demi, y: 1 }, { x: demi, y: -1 }, { x: fin, y: -1 }])]
    : pts(triangle, 220);
  const u = instantSommet(forme, N);
  const haut = somme(forme, N, u);
  const compte = fr ? `${N} sinusoïde${N > 1 ? 's' : ''}` : `${N} sine wave${N > 1 ? 's' : ''}`;
  const quand = n(u * PERIODE);
  const ecrit = n(haut, forme === 'creneau' ? 2 : 3);
  const dehors = u * PERIODE > fin ? (fr ? ' Ce sommet est hors de cette vue.' : ' This peak is outside this view.') : '';
  const sommet = fr ? `Avec ${compte}, la somme monte jusqu’à ${ecrit}, une première fois à ${quand} ms.` : `With ${compte}, the sum rises to ${ecrit}, for the first time at ${quand} ms.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: debut, max: fin, pas: pres ? 0.1 : 1, nom: fr ? 'temps (ms)' : 'time (ms)', debut: pres ? debut : 0 },
      y: { min: -1.5, max: 1.5, pas: 0.5, nom: fr ? 'signal (sans unité)' : 'signal (no unit)' },
      series: [
        { nom: fr ? 'signal voulu' : 'target signal', genre: 'reference', points: cible },
        { nom: fr ? 'somme des sinusoïdes' : 'sum of the sine waves', genre: 'second', points: pts((v) => somme(forme, N, v), 900) },
      ],
    }),
    instant: () => sommet + dehors,
    bilan: (forme === 'creneau'
      ? fr ? `${sommet} Le créneau vaut 1 : la somme le dépasse de ${n((haut - 1) * 50, 1)} % du saut, qui va de −1 à 1.` : `${sommet} The square wave is at 1: the sum overshoots it by ${n((haut - 1) * 50, 1)}% of the jump, which goes from −1 to 1.`
      : fr ? `${sommet} Le triangle monte à 1 : la somme ne le dépasse pas, il lui manque ${n(1 - haut, 3)}.` : `${sommet} The triangle rises to 1: the sum does not overshoot it, it falls ${n(1 - haut, 3)} short.`) + dehors,
  };
}

const AMPLITUDE = 5; // cm
const IMAGES = 76;
const DUREE = 1.5; // s
const AVANT = 1.3; // s dessinées avant 0, plus que la plus longue moyenne
function moyenner(w: number, quarts: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number, d = 2) => nombre(v, langue, d);
  const D = (quarts * Math.PI) / 20;
  const temps = Array.from({ length: (IMAGES - 1) * 4 + 1 }, (_, i) => (i * DUREE) / ((IMAGES - 1) * 4));
  const x = (t: number) => AMPLITUDE * Math.cos(w * t);
  const reste = AMPLITUDE * gain(w, D);
  return {
    images: IMAGES,
    dessin: (i) => {
      const t = temps[i * 4]!;
      const g = t - D;
      const bord = Array.from({ length: 61 }, (_, k) => g + ((t - g) * k) / 60);
      return {
        x: { min: -AVANT, max: DUREE, pas: 0.5, debut: -1, nom: fr ? 'temps (s)' : 'time (s)' },
        y: { min: -6, max: 6, pas: 2, nom: 'position (cm)' },
        series: [
          { nom: fr ? 'partie moyennée' : 'averaged part', genre: 'aire', points: [{ x: g, y: 0 }, ...bord.map((v) => ({ x: v, y: x(v) })), { x: t, y: 0 }] },
          { nom: fr ? 'position de la masse' : 'position of the mass', genre: 'reference', points: Array.from({ length: 561 }, (_, k) => { const v = -AVANT + ((AVANT + DUREE) * k) / 560; return { x: v, y: x(v) }; }) },
          { nom: fr ? 'ce qu’affiche le capteur' : 'what the sensor shows', genre: 'second', points: temps.slice(0, i * 4 + 1).map((v) => ({ x: v, y: moyenne(AMPLITUDE, w, D, v) })) },
        ],
      };
    },
    instant: (i) => {
      const t = temps[i * 4]!;
      return fr ? `À ${n(t)} s, la masse est à ${n(x(t))} cm et le capteur affiche ${n(moyenne(AMPLITUDE, w, D, t))} cm.` : `At ${n(t)} s, the mass is at ${n(x(t))} cm and the sensor shows ${n(moyenne(AMPLITUDE, w, D, t))} cm.`;
    },
    bilan: fr
      ? `La masse a une amplitude de ${n(AMPLITUDE)} cm. Le capteur, qui moyenne sur ${n(D, 3)} s, affiche une amplitude de ${n(reste)} cm.`
      : `The mass has an amplitude of ${n(AMPLITUDE)} cm. The sensor, which averages over ${n(D, 3)} s, shows an amplitude of ${n(reste)} cm.`,
  };
}

const durees = [1, 2, 4, 6, 8].map((valeur) => {
  const texte = (l: Langue) => `${nombre((valeur * Math.PI) / 20, l, 3)} s`;
  return { valeur, nom: { fr: texte('fr'), en: texte('en') } };
});

const definitions: Record<string, Definition> = {
  'somme-de-sinusoides-et-saut': {
    titre: { fr: 'Ajoute des sinusoïdes près d’un saut', en: 'Add sine waves near a jump' },
    reglages: {
      N: { nom: { fr: 'Nombre de sinusoïdes', en: 'Number of sine waves' }, choix: choix([1, 2, 5, 10, 50], ''), defaut: 5 },
      forme: { nom: { fr: 'Signal voulu', en: 'Target signal' }, choix: [{ valeur: 1, nom: { fr: 'créneau', en: 'square wave' } }, { valeur: 2, nom: { fr: 'triangle', en: 'triangle' } }], defaut: 1 },
      vue: { nom: { fr: 'Vue', en: 'View' }, choix: [{ valeur: 1, nom: { fr: 'large', en: 'wide' } }, { valeur: 2, nom: { fr: 'près de 0 ms', en: 'close to 0 ms' } }], defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec 5 sinusoïdes, la somme dépasse le créneau de 9,1 % du saut. Et avec 50 sinusoïdes ?',
        en: 'With 5 sine waves, the sum overshoots the square wave by 9.1% of the jump. What about 50 sine waves?',
      },
      choix: [
        { fr: 'Moins de 1 % : dix fois plus de sinusoïdes, dix fois moins d’erreur', en: 'Less than 1%: ten times more sine waves, ten times less error' },
        { fr: 'Environ 3 % : le dépassement diminue lentement', en: 'About 3%: the overshoot shrinks slowly' },
        { fr: 'Encore 9 % environ', en: 'Still about 9%' },
      ],
      bonne: 2,
      essai: { N: 50, forme: 1 },
      consigne: { fr: 'Vérifie : garde le créneau et règle le nombre de sinusoïdes sur 50.', en: 'Check it: keep the square wave and set the number of sine waves to 50.' },
      explication: {
        fr: 'Le dépassement vaut encore 9,0 % du saut. Mais le sommet s’est rapproché du saut : 0,05 ms au lieu de 0,45 ms. Regarde de près. Puis reviens à la vue large et essaie le triangle, qui n’a pas de saut.',
        en: 'The overshoot is still 9.0% of the jump. But the peak has moved closer to the jump: 0.05 ms instead of 0.45 ms. Look close up. Then go back to the wide view and try the triangle, which has no jump.',
      },
    },
    calculer: (v, langue) => additionner(v['forme'] === 1 ? 'creneau' : 'triangle', v['N']!, v['vue'] === 2, langue),
  },
  'moyenne-sur-une-duree': {
    titre: { fr: 'Mesure une oscillation avec un capteur lent', en: 'Measure an oscillation with a slow sensor' },
    reglages: {
      D: { nom: { fr: 'Durée D de la moyenne', en: 'Averaging time D' }, choix: durees, defaut: 2 },
      w: { nom: { fr: 'Pulsation ω de la masse', en: 'Angular frequency ω of the mass' }, choix: choix([5, 10], 'rad/s'), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'La masse oscille avec une amplitude de 5 cm. Un capteur qui moyenne sur 0,314 s affiche une amplitude de 3,18 cm. Et s’il moyenne sur 0,628 s, deux fois plus longtemps ?',
        en: 'The mass oscillates with an amplitude of 5 cm. A sensor that averages over 0.314 s shows an amplitude of 3.18 cm. What if it averages over 0.628 s, twice as long?',
      },
      choix: [
        { fr: '3,18 cm aussi : une moyenne ne change pas une oscillation', en: '3.18 cm as well: averaging does not change an oscillation' },
        { fr: '1,59 cm : deux fois moins', en: '1.59 cm: half as much' },
        { fr: '0 cm : le capteur ne voit plus rien', en: '0 cm: the sensor no longer sees anything' },
      ],
      bonne: 2,
      essai: { D: 4, w: 10 },
      consigne: { fr: 'Vérifie : garde 10 rad/s, règle D sur 0,628 s et va jusqu’à la fin.', en: 'Check it: keep 10 rad/s, set D to 0.628 s and run to the end.' },
      explication: {
        fr: 'Le capteur affiche une amplitude de 0,00 cm : sur un aller-retour complet, les positions à droite et à gauche se compensent. Allonge encore, à 0,942 s : l’oscillation revient, avec une amplitude de 1,06 cm. Puis change la pulsation.',
        en: 'The sensor shows an amplitude of 0.00 cm: over one full round trip, positions on the right and on the left cancel out. Go longer still, to 0.942 s: the oscillation comes back, with an amplitude of 1.06 cm. Then change the angular frequency.',
      },
    },
    calculer: (v, langue) => moyenner(v['w']!, v['D']!, langue),
  },
};
export default definitions;
