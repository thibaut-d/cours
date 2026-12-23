import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

// Première simulation : une forme de départ, trois équations. Solutions exactes sur une droite infinie, sans pas de calcul.
export const [ALPHA, V, HAUT, DEMI, SIGMA] = [0.5, 1, 4, 1.5, 0.8]; // m²/s, m/s, sans unité, m, m
export const [CHALEUR, ONDES, TRANSPORT] = [0, 1, 2];
export const [BOSSE, CRENEAU, PAIRE] = [0, 1, 2];

/** Fonction d’erreur, par sa série (|x| < 3), sinon 1 − erfc par fraction continue. */
export function erf(x: number): number {
  const a = Math.abs(x);
  if (a > 6) return Math.sign(x);
  if (a < 3) {
    let [terme, somme] = [a, a];
    for (let n = 1; n < 80; n++) {
      terme *= -(a * a) / n;
      somme += terme / (2 * n + 1);
    }
    return (Math.sign(x) * 2 * somme) / Math.sqrt(Math.PI);
  }
  let f = 0;
  for (let k = 60; k > 0; k--) f = k / 2 / (a + f);
  return Math.sign(x) * (1 - Math.exp(-a * a) / Math.sqrt(Math.PI) / (a + f));
}
/** Hauteur au départ. */
export function depart(forme: number, x: number): number {
  if (forme === CRENEAU) return Math.abs(x) < DEMI ? HAUT : 0;
  const g = (m: number) => HAUT * Math.exp(-((x - m) ** 2) / (2 * SIGMA ** 2));
  return forme === BOSSE ? g(0) : g(-2.5) - g(2.5);
}
/** Hauteur en `x` mètres après `t` secondes. Ondes : départ sans vitesse. */
export function hauteur(eq: number, forme: number, x: number, t: number): number {
  if (eq === TRANSPORT) return depart(forme, x - V * t);
  if (eq === ONDES) return (depart(forme, x - V * t) + depart(forme, x + V * t)) / 2;
  if (t === 0) return depart(forme, x);
  if (forme === CRENEAU) {
    const w = Math.sqrt(4 * ALPHA * t);
    return (HAUT / 2) * (erf((x + DEMI) / w) - erf((x - DEMI) / w));
  }
  const s2 = SIGMA ** 2 + 2 * ALPHA * t;
  const g = (m: number) => ((HAUT * SIGMA) / Math.sqrt(s2)) * Math.exp(-((x - m) ** 2) / (2 * s2));
  return forme === BOSSE ? g(0) : g(-2.5) - g(2.5);
}
/** Courbe de −10 à 10 m ; chaque saut a un point juste avant et un point juste après. */
export function courbe(eq: number, forme: number, t: number): Point[] {
  const xs = Array.from({ length: 201 }, (_, k) => (k - 100) / 10);
  if (forme === CRENEAU && (eq !== CHALEUR || t === 0)) {
    const centres = eq === TRANSPORT ? [V * t] : eq === ONDES ? [-V * t, V * t] : [0];
    for (const c of centres) for (const b of [-DEMI, DEMI]) xs.push(c + b - 1e-7, c + b + 1e-7);
    xs.sort((a, b) => a - b);
  }
  return xs.filter((x) => Math.abs(x) <= 10).map((x) => ({ x, y: hauteur(eq, forme, x, t) }));
}

function troisEquations(eq: number, forme: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n1 = (v: number) => nombre(v, langue, 1);
  const releve = (t: number) => {
    const y = courbe(eq, forme, t).map((p) => p.y);
    const [haut, bas, centre] = [Math.max(...y), Math.min(...y), hauteur(eq, forme, 0, t)].map(n1);
    return fr ? `Plus haut : ${haut}. Plus bas : ${bas}. En x = 0 : ${centre}.` : `Highest: ${haut}. Lowest: ${bas}. At x = 0: ${centre}.`;
  };
  const effet = (t: number) => {
    const d = n1(V * t);
    if (t === 0) return fr ? 'forme de départ.' : 'starting shape.';
    if (eq === TRANSPORT) return fr ? `la forme entière a avancé de ${d} m vers la droite.` : `the whole shape has moved ${d} m to the right.`;
    if (eq === ONDES) return fr ? `une copie de demi-hauteur a glissé de ${d} m vers la gauche, une autre de ${d} m vers la droite.` : `a half-height copy has slid ${d} m to the left, another ${d} m to the right.`;
    return fr ? 'la forme s’est étalée sur place.' : 'the shape has spread out where it was.';
  };
  return {
    images: 61,
    dessin: (i) => ({
      x: { min: -10, max: 10, pas: 5, nom: fr ? 'position x (m)' : 'position x (m)' },
      y: { min: -4.5, max: 4.5, pas: 2, debut: -4, nom: fr ? 'hauteur u (sans unité)' : 'height u (no unit)' },
      series: [
        { nom: fr ? 'au départ' : 'at the start', genre: 'reference', points: courbe(eq, forme, 0) },
        { nom: fr ? 'maintenant' : 'now', genre: 'calcul', points: courbe(eq, forme, i / 10) },
      ],
    }),
    instant: (i) => `${fr ? `Après ${n1(i / 10)} s : ` : `After ${n1(i / 10)} s: `}${effet(i / 10)} ${releve(i / 10)}`,
    bilan: `${fr ? 'Après 6,0 s : ' : 'After 6.0 s: '}${effet(6)} ${releve(6)}`,
  };
}

// Seconde simulation : le mur de « Différences finies pour la diffusion », dont on veut retrouver le passé.
export const MUR = { L: 0.2, alpha: 8e-7, bosse: 5 }; // m, m²/s, °C
/** Facteur appliqué à l’amplitude de sin(nπx/L) quand on recule de `t` secondes. */
export const facteur = (n: number, t: number) => Math.exp(MUR.alpha * ((n * Math.PI) / MUR.L) ** 2 * t);
/** Vrai profil (°C), `t` secondes avant la mesure : la droite d’équilibre, plus une bosse. */
export const vrai = (x: number, t: number) => 5 + 75 * x + MUR.bosse * facteur(1, t - 600) * Math.sin((Math.PI * x) / MUR.L);
/** Profil calculé en remontant depuis une mesure fausse de `e` °C, avec des rides de `ride` mètres. */
export const calcule = (x: number, t: number, ride: number, e: number) => {
  const n = Math.round(MUR.L / ride);
  return vrai(x, t) + e * facteur(n, t) * Math.sin((n * Math.PI * x) / MUR.L);
};

function rebours(rideCm: number, e: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = Math.round(20 / rideCm);
  const erreur = (t: number) => e * facteur(n, t);
  const ecrire = (v: number) => nombre(v, langue, v < 1 ? 3 : v < 100 ? 1 : 0);
  const fin = erreur(600);
  const y = fin < 5 ? { min: 0, max: 30, pas: 10 } : { min: -2 * 10 ** Math.floor(Math.log10(fin)), max: 2 * 10 ** Math.floor(Math.log10(fin)), pas: 10 ** Math.floor(Math.log10(fin)) };
  const points = (f: (x: number) => number) => Array.from({ length: 201 }, (_, k) => ({ x: k / 10, y: f(k / 1000) }));
  return {
    images: 21,
    dessin: (i) => ({
      x: { min: 0, max: 20, pas: 5, nom: fr ? 'profondeur depuis le dehors (cm)' : 'depth from the outside (cm)' },
      y: { ...y, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'passé calculé' : 'computed past', genre: 'calcul', points: points((x) => calcule(x, i * 30, rideCm / 100, e)) },
        { nom: fr ? 'vrai passé' : 'true past', genre: 'reference', points: points((x) => vrai(x, i * 30)) },
      ],
    }),
    instant: (i) => {
      const quand = nombre(i / 2, langue, 1);
      const a = ecrire(erreur(i * 30));
      return fr ? `On a reculé de ${quand} min : l’erreur atteint ${a} °C.` : `We have gone back ${quand} min: the error reaches ${a} °C.`;
    },
    bilan: fr
      ? `En reculant de 10 min, l’erreur de mesure est multipliée par ${ecrire(facteur(n, 600))}. Elle atteint ${ecrire(fin)} °C.`
      : `Going back 10 min multiplies the measurement error by ${ecrire(facteur(n, 600))}. It reaches ${ecrire(fin)} °C.`,
  };
}

const definitions: Record<string, Definition> = {
  'une-forme-trois-equations': {
    titre: { fr: 'Choisis l’équation, regarde la forme changer', en: 'Choose the equation, watch the shape change' },
    reglages: {
      eq: {
        nom: { fr: 'Équation', en: 'Equation' },
        choix: [
          { valeur: CHALEUR, nom: { fr: 'chaleur', en: 'heat' } },
          { valeur: ONDES, nom: { fr: 'ondes', en: 'waves' } },
          { valeur: TRANSPORT, nom: { fr: 'advection', en: 'advection' } },
        ],
        defaut: CHALEUR,
      },
      forme: {
        nom: { fr: 'Forme de départ', en: 'Starting shape' },
        choix: [
          { valeur: BOSSE, nom: { fr: 'une bosse ronde', en: 'one round bump' } },
          { valeur: CRENEAU, nom: { fr: 'un créneau', en: 'one square bump' } },
          { valeur: PAIRE, nom: { fr: 'une bosse et un creux', en: 'a bump and a dip' } },
        ],
        defaut: BOSSE,
      },
    },
    prediction: {
      question: {
        fr: 'Un créneau de hauteur 4 est lâché sans vitesse. Il suit l’équation des ondes. Que vois-tu après 6 s ?',
        en: 'A square bump of height 4 is released from rest. It follows the wave equation. What do you see after 6 s?',
      },
      choix: [
        { fr: 'un seul créneau de hauteur 4, déplacé', en: 'one square bump of height 4, moved along' },
        { fr: 'une seule bosse, plus basse et arrondie', en: 'one bump, lower and rounded' },
        { fr: 'deux créneaux de hauteur 2', en: 'two square bumps of height 2' },
      ],
      bonne: 2,
      essai: { eq: ONDES, forme: CRENEAU },
      consigne: { fr: 'Vérifie : équation des ondes, un créneau.', en: 'Check it: wave equation, one square bump.' },
      explication: {
        fr: 'Une copie de hauteur 2,0 a glissé de 6,0 m vers la gauche, une autre de 6,0 m vers la droite. En x = 0, il reste 0,0. Rien ne favorise un côté : le créneau est lâché sans vitesse. Les bords restent raides. Essaie la chaleur, puis l’advection : tu verras les deux autres réponses.',
        en: 'A copy of height 2.0 has slid 6.0 m to the left, another 6.0 m to the right. At x = 0, the height is 0.0. Nothing favours one side: the bump was released from rest. The edges stay sharp. Try heat, then advection: you will see the two other answers.',
      },
    },
    calculer: (v, langue) => troisEquations(v['eq']!, v['forme']!, langue),
  },
  'retrouver-le-passe-du-mur': {
    titre: { fr: 'Remonte le temps avec une mesure imparfaite', en: 'Go back in time with an imperfect measurement' },
    reglages: {
      ride: {
        nom: { fr: 'Largeur d’une ride', en: 'Width of one ripple' },
        choix: [10, 4, 2].map((valeur) => ({ valeur, nom: { fr: `${valeur} cm`, en: `${valeur} cm` } })),
        defaut: 10,
      },
      e: {
        nom: { fr: 'Erreur de mesure', en: 'Measurement error' },
        choix: [0.1, 0.01, 0.001].map((valeur) => ({ valeur, nom: { fr: `${String(valeur).replace('.', ',')} °C`, en: `${valeur} °C` } })),
        defaut: 0.01,
      },
    },
    prediction: {
      question: {
        fr: 'L’erreur de mesure vaut 0,01 °C, en rides de 2 cm. On recule de 10 min par le calcul. Combien vaut l’erreur ?',
        en: 'The measurement error is 0.01 °C, in ripples 2 cm wide. We go back 10 min by calculation. How big is the error?',
      },
      choix: [
        { fr: 'environ 0,1 °C', en: 'about 0.1 °C' },
        { fr: 'environ 5 °C', en: 'about 5 °C' },
        { fr: 'plus de 1 000 °C', en: 'more than 1,000 °C' },
      ],
      bonne: 2,
      essai: { ride: 2, e: 0.01 },
      consigne: { fr: 'Vérifie : rides de 2 cm, erreur de 0,01 °C.', en: 'Check it: ripples of 2 cm, error of 0.01 °C.' },
      explication: {
        fr: 'Elle atteint 1 392 °C : multipliée par 139 180. Avec des rides de 10 cm, elle reste à 0,016 °C. Un thermomètre dix fois meilleur, à 0,001 °C, donne encore 139 °C avec des rides de 2 cm.',
        en: 'It reaches 1,392 °C: multiplied by 139,180. With ripples of 10 cm, it stays at 0.016 °C. A thermometer ten times better, at 0.001 °C, still gives 139 °C with ripples of 2 cm.',
      },
    },
    calculer: (v, langue) => rebours(v['ride']!, v['e']!, langue),
  },
};
export default definitions;
