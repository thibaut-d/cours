import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

// La caméra d’inspection de « De la lumière aux pixels » : focale 25 mm, pièce à 300 mm, pixels de 3,45 µm, lumière verte.
export const [FOCALE, DISTANCE, PIXEL, VERT] = [25, 300, 3.45e-3, 550e-6]; // mm
/** Distance lentille-image (mm) d’un objet placé à `z` mm : formule de conjugaison. */
export const image = (z: number, f = FOCALE) => 1 / (1 / f - 1 / z);
const ZI = image(DISTANCE);
/** Diamètre (µm) du disque de flou d’un point à `z` mm, quand la mise au point est à 300 mm. */
export const flou = (N: number, z: number) => 1e3 * (FOCALE / N) * ZI * Math.abs(1 / z - 1 / DISTANCE);
/** Diamètre (µm) du premier anneau noir de la tache d’Airy, à la même mise au point. */
export const airy = (N: number, lam = VERT) => (1e3 * 2.44 * lam * ZI * N) / FOCALE;

const ECRAN = 2000; // mm
/** Intensité sur l’écran, sur 1 au plus : somme de `n` petites ondes parties de la fente (longueurs en mm, vrais trajets). */
export function fente(x: number, a: number, lam: number, L = ECRAN, n = 200): number {
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) {
    const phase = ((2 * Math.PI) / lam) * (Math.hypot(L, x - ((i + 0.5) / n - 0.5) * a) - L);
    c += Math.cos(phase);
    s += Math.sin(phase);
  }
  return (c * c + s * s) / (n * n);
}
/** Premier noir (mm du centre), cherché sur la somme elle-même. */
export function premierNoir(a: number, lam: number, L = ECRAN): number {
  const h = 0.25;
  let x = h;
  while (fente(x + h, a, lam, L) < fente(x, a, lam, L)) x += h;
  let [g, d] = [x - h, x + h];
  while (d - g > 1e-4) {
    const [p, q] = [g + (d - g) / 3, d - (d - g) / 3];
    if (fente(p, a, lam, L) < fente(q, a, lam, L)) d = q;
    else g = p;
  }
  return (g + d) / 2;
}

/** Profil derrière une fente de largeur 1, pour un nombre de Fresnel `F` ; `x` en largeurs de fente. */
export function profil(x: number, F: number, n = 600): number {
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) {
    const phase = 4 * Math.PI * F * (x - (i + 0.5) / n + 0.5) ** 2;
    c += Math.cos(phase);
    s += Math.sin(phase);
  }
  return (4 * F * (c * c + s * s)) / (n * n);
}
/** Abscisse où un cumul (règle des trapèzes) atteint `but`. */
function atteint(y: (x: number) => number, pas: number, but: number): number {
  let [x, somme, avant] = [0, 0, y(0)];
  for (;;) {
    const suivant = y(x + pas);
    const plus = ((avant + suivant) / 2) * pas;
    if (somme + plus >= but) return x + (pas * (but - somme)) / plus;
    [x, somme, avant] = [x + pas, somme + plus, suivant];
  }
}
/** Largeur (en largeurs de fente) de la bande centrale qui reçoit la moitié de la lumière. */
export const demiFente = (F: number) => 2 * atteint((x) => profil(x, F), 0.002 + 0.0005 / F, 0.25);

const J0 = (x: number) => {
  let s = 0;
  const m = 40 + Math.ceil(x);
  for (let k = 0; k < m; k++) s += Math.cos(x * Math.sin((Math.PI * (k + 0.5)) / m));
  return s / m;
};
/** Intensité au foyer d’une ouverture ronde. `q` = π·D·r / (λ·z′) ; `b` : retard du bord sur le centre, en radians. */
export function tache(q: number, b = 0, n = 120): number {
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const w = (2 * t * J0(q * t)) / n;
    c += w * Math.cos(b * t * t);
    s += w * Math.sin(b * t * t);
  }
  return c * c + s * s;
}
/** Diamètre (µm) du disque qui reçoit la moitié de la lumière d’un point à `z` mm. */
export function demiTache(N: number, z: number, lam = VERT): number {
  const D = FOCALE / N;
  const b = ((Math.PI * D * D) / (4 * lam)) * (1 / z - 1 / DISTANCE);
  const q = atteint((v) => tache(v, b) * v, 0.05, 1); // l’intégrale totale de I·q vaut 2
  return (2e3 * q * lam * ZI) / (Math.PI * D);
}

function diffraction(a: number, nm: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const lam = nm * 1e-6;
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const points = Array.from({ length: 401 }, (_, i) => -30 + 0.15 * i).map((x) => ({ x, y: fente(x, a, lam) }));
  const large = 2 * premierNoir(a, lam);
  const texte = fr
    ? `Fente de ${n(a, 2)} mm, lumière de ${nm} nm. Du premier noir de gauche au premier noir de droite, la tache centrale mesure ${n(large)} mm. Les rayons droits prévoyaient ${n(a, 2)} mm.`
    : `Slit of ${n(a, 2)} mm, light of ${nm} nm. From the first dark point on the left to the first on the right, the central spot measures ${n(large)} mm. Straight rays predicted ${n(a, 2)} mm.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: -30, max: 30, pas: 10, nom: fr ? 'place sur l’écran, à 2 m (mm)' : 'position on the screen, 2 m away (mm)' },
      y: { min: 0, max: 1, pas: 0.25, nom: fr ? 'intensité, en part du maximum' : 'intensity, as a share of the maximum' },
      series: [
        { nom: fr ? 'prévision des rayons droits' : 'prediction of straight rays', genre: 'reference', points: [[-30, 0], [-a / 2, 0], [-a / 2, 1], [a / 2, 1], [a / 2, 0], [30, 0]].map(([x, y]) => ({ x: x!, y: y! })) },
        { nom: fr ? 'somme de 200 petites ondes' : 'sum of 200 small waves', genre: 'calcul', points },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'fente-et-tache': {
    titre: { fr: 'Règle la fente et regarde l’écran', en: 'Set the slit and watch the screen' },
    reglages: {
      a: { nom: { fr: 'Largeur de la fente', en: 'Width of the slit' }, choix: choix([0.05, 0.1, 0.2, 0.4], 'mm'), defaut: 0.2 },
      nm: {
        nom: { fr: 'Longueur d’onde', en: 'Wavelength' },
        choix: [
          { valeur: 450, nom: { fr: '450 nm, bleu', en: '450 nm, blue' } },
          { valeur: 550, nom: { fr: '550 nm, vert', en: '550 nm, green' } },
          { valeur: 650, nom: { fr: '650 nm, rouge', en: '650 nm, red' } },
        ],
        defaut: 550,
      },
    },
    prediction: {
      question: {
        fr: 'Fente de 0,2 mm, lumière verte : la tache centrale mesure 11 mm sur l’écran. Tu fermes la fente à 0,1 mm. La tache centrale sera…',
        en: 'Slit of 0.2 mm, green light: the central spot measures 11 mm on the screen. You close the slit to 0.1 mm. The central spot will be…',
      },
      choix: [
        { fr: 'deux fois plus étroite', en: 'half as wide' },
        { fr: 'de même largeur', en: 'the same width' },
        { fr: 'deux fois plus large', en: 'twice as wide' },
      ],
      bonne: 2,
      essai: { a: 0.1, nm: 550 },
      consigne: { fr: 'Vérifie : fente de 0,1 mm, lumière verte.', en: 'Check it: slit of 0.1 mm, green light.' },
      explication: {
        fr: 'Elle passe de 11,0 à 22,0 mm. Les petites ondes partent de points plus proches : il faut aller plus loin de l’axe pour qu’elles s’annulent. Essaie 0,4 mm : 5,5 mm. Puis change la couleur : à 0,2 mm, 9,0 mm en bleu et 13,0 mm en rouge.',
        en: 'It goes from 11.0 to 22.0 mm. The small waves start from points closer together: you must go further from the axis for them to cancel. Try 0.4 mm: 5.5 mm. Then change the colour: at 0.2 mm, 9.0 mm in blue and 13.0 mm in red.',
      },
    },
    calculer: (v, langue) => diffraction(v['a']!, v['nm']!, langue),
  },
};
export default definitions;
