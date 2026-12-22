import type { Langue } from '../../libelles.ts';
import { nombre, type Bilingue, type Definition, type Resultat } from '../types.ts';

/** Position x(t) = A cos(ωt + φ), dans l’unité de A. */
export const position = (a: number, omega: number, phi: number, t: number) => a * Math.cos(omega * t + phi);
/** Instant du maximum le plus proche de t = 0. */
export const sommet = (omega: number, phi: number) => -phi / omega;
export const angles = (x: number, y: number) => ({ arctangente: Math.atan(y / x), vrai: Math.atan2(y, x) });

/** Nombre arrondi, avec un vrai signe moins et sans « −0 ». */
const nb = (v: number, langue: Langue, chiffres: number) => {
  const k = 10 ** chiffres;
  return nombre(Math.round(v * k) / k + 0, langue, chiffres).replace('-', '−');
};
const pareil = (t: string): Bilingue => ({ fr: t, en: t });
const signe = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v)}`;

const DEBUT = -0.4;
const DT = 0.02;
const IMAGES = 61;

function oscillation(phi: number, omega: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const A = 5;
  const instant = (i: number) => Math.round((DEBUT + i * DT) * 100) / 100;
  const courbe = (p: number, fin: number) =>
    Array.from({ length: Math.round((fin - DEBUT) / 0.005) + 1 }, (_, k) => ({ x: DEBUT + k * 0.005, y: position(A, omega, p, DEBUT + k * 0.005) }));
  const x0 = position(A, omega, phi, 0);
  const t0 = sommet(omega, phi);
  const T = (2 * Math.PI) / omega;
  const duree = nb(Math.abs(t0), langue, 3);
  const sens = phi === 0 ? (fr ? 'au bord' : 'at the edge') : phi > 0 ? (fr ? 'et x diminue' : 'and x is decreasing') : fr ? 'et x augmente' : 'and x is increasing';
  const decalage = phi === 0 ? '' : fr ? `, soit ${duree} s ${phi > 0 ? 'plus tôt' : 'plus tard'} qu’avec φ = 0` : `, or ${duree} s ${phi > 0 ? 'earlier' : 'later'} than with φ = 0`;
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: -0.4, max: 0.8, pas: 0.2, nom: 't (s)' },
      y: { min: -6, max: 6, pas: 2, nom: 'x (cm)' },
      series: [
        { nom: fr ? 'sans phase (φ = 0)' : 'no phase (φ = 0)', genre: 'reference', points: courbe(0, 0.8) },
        { nom: 't = 0', genre: 'second', points: [{ x: 0, y: -6 }, { x: 0, y: 6 }] },
        { nom: fr ? 'avec ta phase' : 'with your phase', genre: 'calcul', points: courbe(phi, instant(i)) },
        { nom: '', genre: 'points', points: [{ x: instant(i), y: position(A, omega, phi, instant(i)) }] },
      ],
    }),
    instant: (i) => `t = ${nb(instant(i), langue, 2)} s, x = ${nb(position(A, omega, phi, instant(i)), langue, 1)} cm.`,
    bilan: fr
      ? `À t = 0 : x = ${nb(x0, langue, 1)} cm, ${sens}. Maximum à t = ${nb(t0, langue, 3)} s${decalage}. Période : ${nb(T, langue, 3)} s.`
      : `At t = 0: x = ${nb(x0, langue, 1)} cm, ${sens}. Peak at t = ${nb(t0, langue, 3)} s${decalage}. Period: ${nb(T, langue, 3)} s.`,
  };
}

function quadrant(x: number, y: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { arctangente, vrai } = angles(x, y);
  const deg = (v: number) => `${nb((v * 180) / Math.PI, langue, 1)}°`;
  const rad = (v: number) => `${nb(v, langue, 3)} rad`;
  const ecart = Math.round((Math.abs(vrai - arctangente) * 180) / Math.PI);
  const bout = (a: number, k = 5) => ({ x: k * Math.cos(a), y: k * Math.sin(a) });
  return {
    images: 1,
    dessin: () => ({
      x: { min: -6, max: 6, pas: 2, nom: 'x (cm)' },
      y: { min: -6, max: 6, pas: 2, nom: 'y (cm)' },
      egal: true,
      series: [
        { nom: fr ? 'cercle de rayon 5 cm' : 'circle of radius 5 cm', genre: 'reference', points: Array.from({ length: 73 }, (_, k) => bout((k * Math.PI) / 36)) },
        { nom: fr ? 'direction donnée par arctan(y / x)' : 'direction given by arctan(y / x)', genre: 'calcul', points: [{ x: 0, y: 0 }, bout(arctangente)] },
        { nom: fr ? 'vrai point' : 'real point', genre: 'fleches', points: [{ x: 0, y: 0 }, { x, y }] },
      ],
    }),
    instant: () => (fr ? `Point (${signe(x)} ; ${signe(y)}), rapport y / x = ${nb(y / x, langue, 2)}.` : `Point (${signe(x)}, ${signe(y)}), ratio y / x = ${nb(y / x, langue, 2)}.`),
    bilan: fr
      ? `arctan(y / x) donne ${deg(arctangente)} (${rad(arctangente)}). Vrai angle : ${deg(vrai)} (${rad(vrai)}). ${ecart ? `Écart : ${ecart}°, un demi-tour.` : 'Les deux sont d’accord.'}`
      : `arctan(y / x) gives ${deg(arctangente)} (${rad(arctangente)}). Real angle: ${deg(vrai)} (${rad(vrai)}). ${ecart ? `Gap: ${ecart}°, half a turn.` : 'The two agree.'}`,
  };
}

const definitions: Record<string, Definition> = {
  'phase-au-depart': {
    titre: { fr: 'Change la phase', en: 'Change the phase' },
    reglages: {
      phi: {
        nom: { fr: 'Phase φ (rad)', en: 'Phase φ (rad)' },
        choix: [['−π/2', -Math.PI / 2], ['−π/3', -Math.PI / 3], ['0', 0], ['+π/3', Math.PI / 3], ['+π/2', Math.PI / 2]].map(([t, valeur]) => ({ valeur: valeur as number, nom: pareil(t as string) })),
        defaut: 0,
      },
      omega: { nom: { fr: 'Pulsation ω', en: 'Angular frequency ω' }, choix: [5, 10, 20].map((valeur) => ({ valeur, nom: pareil(`${valeur} rad/s`) })), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Avec φ = 0, la courbe a un sommet à t = 0. On ajoute π/3 dans le cosinus. Où va ce sommet ?',
        en: 'With φ = 0, the curve has a peak at t = 0. We add π/3 inside the cosine. Where does this peak go?',
      },
      choix: [
        { fr: 'Vers la droite : il arrive plus tard', en: 'To the right: it comes later' },
        { fr: 'Vers la gauche : il arrive plus tôt', en: 'To the left: it comes earlier' },
        { fr: 'Il reste à t = 0, mais plus haut', en: 'It stays at t = 0, but higher' },
      ],
      bonne: 1,
      essai: { phi: Math.PI / 3, omega: 10 },
      consigne: { fr: 'Vérifie : règle φ sur +π/3, avec ω = 10 rad/s.', en: 'Check it: set φ to +π/3, with ω = 10 rad/s.' },
      explication: {
        fr: 'Le maximum passe à t = −0,105 s. Le point a pris de l’avance : à t = 0, la masse a déjà dépassé son maximum, et x vaut 2,5 cm. Essaie −π/3 : même départ, mais x augmente.',
        en: 'The peak moves to t = −0.105 s. The point has a head start: at t = 0, the mass is already past its maximum, and x is 2.5 cm. Try −π/3: same start, but x is increasing.',
      },
    },
    calculer: (v, langue) => oscillation(v['phi']!, v['omega']!, langue),
  },
  'quadrant-arctangente': {
    titre: { fr: 'Fais confiance à arctan… ou pas', en: 'Trust arctan… or not' },
    reglages: {
      x: { nom: { fr: 'x (cm)', en: 'x (cm)' }, choix: [3, -3].map((valeur) => ({ valeur, nom: pareil(signe(valeur)) })), defaut: 3 },
      y: { nom: { fr: 'y (cm)', en: 'y (cm)' }, choix: [4, -4].map((valeur) => ({ valeur, nom: pareil(signe(valeur)) })), defaut: 4 },
    },
    prediction: {
      question: {
        fr: 'Pour le point (3 ; 4), arctan(y / x) donne le bon angle, 53,1°. Que donne-t-elle pour le point (−3 ; 4) ?',
        en: 'For the point (3, 4), arctan(y / x) gives the right angle, 53.1°. What does it give for the point (−3, 4)?',
      },
      choix: [
        { fr: 'Le bon angle, 126,9°', en: 'The right angle, 126.9°' },
        { fr: 'Un angle un peu faux, à quelques degrés près', en: 'An angle that is a few degrees off' },
        { fr: 'La direction exactement opposée', en: 'The exact opposite direction' },
      ],
      bonne: 2,
      essai: { x: -3, y: 4 },
      consigne: { fr: 'Vérifie : règle x sur −3, avec y = 4.', en: 'Check it: set x to −3, with y = 4.' },
      explication: {
        fr: 'Elle donne −53,1° au lieu de 126,9° : un demi-tour d’écart, soit 180°. Le rapport y / x vaut −1,33, comme pour le point (3 ; −4). Il a perdu les signes.',
        en: 'It gives −53.1° instead of 126.9°: half a turn off, or 180°. The ratio y / x is −1.33, as for the point (3, −4). It has lost the signs.',
      },
    },
    calculer: (v, langue) => quadrant(v['x']!, v['y']!, langue),
  },
};
export default definitions;
