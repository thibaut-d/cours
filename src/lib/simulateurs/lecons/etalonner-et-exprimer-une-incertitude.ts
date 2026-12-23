import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

const RACINE3 = Math.sqrt(3), RACINE12 = Math.sqrt(12);

/** Étalonnage de la chaîne : températures de référence et lectures (°C), fabriquées. */
export const REFERENCES = [10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30];
export const LECTURES = [10.17, 12.73, 15.17, 17.83, 20.33, 22.81, 25.34, 27.89, 30.39];
/** Dix lectures à température constante (°C), prises avant le convertisseur, fabriquées. */
export const REPETEES = [20.01, 19.99, 19.92, 19.78, 20.12, 19.95, 19.98, 19.91, 19.94, 19.9];

/** Droite des moindres carrés y = a + b · t, avec l’écart type s de ses résidus. */
export function droite(t: number[], y: number[]) {
  const n = t.length, tm = t.reduce((u, v) => u + v, 0) / n, ym = y.reduce((u, v) => u + v, 0) / n;
  const S = t.reduce((u, v) => u + (v - tm) ** 2, 0);
  const b = t.reduce((u, v, i) => u + (v - tm) * (y[i]! - ym), 0) / S, a = ym - b * tm;
  const residus = t.map((v, i) => y[i]! - a - b * v);
  return { a, b, tm, S, residus, s: Math.sqrt(residus.reduce((u, v) => u + v * v, 0) / Math.max(1, n - 2)) };
}
export const ecartType = (y: number[]) => {
  const m = y.reduce((u, v) => u + v, 0) / y.length;
  return Math.sqrt(y.reduce((u, v) => u + (v - m) ** 2, 0) / (y.length - 1));
};

const D = droite(REFERENCES, LECTURES);
/** Incertitude type (°C) de la température rendue par la droite, au milieu du domaine. */
export const U_DROITE = D.s / Math.sqrt(REFERENCES.length) / D.b;
export const U_BRUIT = ecartType(REPETEES);
/** 1 : capteur non étalonné, au plus ±1 °C ; 2 : autre capteur, au plus ±0,5 °C ; 3 : étalonné (étalon, droite, dérive). */
export const uCapteur = (c: number) => (c === 1 ? 1 / RACINE3 : c === 2 ? 0.5 / RACINE3 : Math.hypot(0.05, U_DROITE, 0.1 / RACINE3));
export const uBruit = (n: number) => U_BRUIT / Math.sqrt(n);
export const uArrondi = (bits: number) => 330 / 2 ** bits / RACINE12;
/** Écran au dixième et retard d’au plus 0,025 °C. */
export const U_AUTRES = Math.hypot(0.1 / RACINE12, 0.025 / RACINE3);

export function budget(capteur: number, n: number, bits: number) {
  const u = [uCapteur(capteur), uBruit(n), uArrondi(bits), U_AUTRES];
  const total = Math.hypot(...u);
  return { u, total, parts: u.map((v) => (v / total) ** 2) };
}

function comparer(capteur: number, n: number, bits: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number, d = 3) => nombre(v, langue, d);
  const { u, total, parts } = budget(capteur, n, bits);
  const noms = fr ? ['capteur', 'bruit', 'arrondi', 'écran, retard'] : ['sensor', 'noise', 'rounding', 'screen, lag'];
  const fort = parts.indexOf(Math.max(...parts));
  const pc = (v: number) => (v < 0.0005 ? (fr ? '< 0,1 %' : '< 0.1%') : `${f(100 * v, 1)}${fr ? ' %' : '%'}`);
  const texte = fr
    ? `Incertitude composée : ${f(total)} °C. La plus grosse source est « ${noms[fort]} » : ${pc(parts[fort]!)} du total des carrés.`
    : `Combined uncertainty: ${f(total)} °C. The largest source is “${noms[fort]}”: ${pc(parts[fort]!)} of the total of the squares.`;
  return {
    images: 1,
    dessin: () => ({
      entetes: fr ? ['source', 'u (°C)', 'u² (°C²)', 'part'] : ['source', 'u (°C)', 'u² (°C²)', 'share'],
      lignes: [...noms.map((nom, i) => [nom, f(u[i]!), f(u[i]! ** 2, 4), pc(parts[i]!)]), [fr ? 'ensemble' : 'together', f(total), f(total ** 2, 4), fr ? '100 %' : '100%']],
      fort,
    }),
    instant: () => texte,
    bilan: texte,
  };
}

/** Pont diviseur au platine de « La chaîne de mesure » : tension (V) à la température T (°C). */
export const pont = (T: number) => {
  const R = 1000 * (1 + 0.0039083 * T - 5.775e-7 * T * T);
  return (3.3 * R) / (1000 + R);
};
/** Erreur (°C) de la température rendue par une droite ajustée sur neuf points sans bruit, de `d0` à `d1`. */
export function erreurDroite(d0: number, d1: number) {
  const t = Array.from({ length: 9 }, (_, i) => d0 + ((d1 - d0) * i) / 8);
  const { a, b } = droite(t, t.map(pont));
  return (T: number) => (pont(T) - a) / b - T;
}
export const DOMAINES: Record<number, [number, number]> = { 1: [10, 30], 2: [0, 50], 3: [0, 100] };

function etendre(domaine: number, T: number, langue: Langue): Resultat {
  const fr = langue === 'fr', f = (v: number) => nombre(v, langue, 2);
  const [d0, d1] = DOMAINES[domaine]!, e = erreurDroite(d0, d1), dedans = T >= d0 && T <= d1;
  const pire = Math.max(...Array.from({ length: 401 }, (_, i) => Math.abs(e(d0 + ((d1 - d0) * i) / 400))));
  const signe = (v: number) => (v > 0 ? `+${f(v)}` : f(v));
  const texte = fr
    ? `Droite étalonnée de ${d0} à ${d1} °C. Eau à ${T} °C, ${dedans ? 'dans' : 'hors de'} ce domaine : la droite donne ${f(T + e(T))} °C. Erreur : ${signe(e(T))} °C. Dans le domaine, l’erreur ne dépasse pas ${f(pire)} °C, dans un sens ou dans l’autre.`
    : `Line calibrated from ${d0} to ${d1} °C. Water at ${T} °C, ${dedans ? 'inside' : 'outside'} this range: the line gives ${f(T + e(T))} °C. Error: ${signe(e(T))} °C. Inside the range, the error never exceeds ${f(pire)} °C either way.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 100, pas: 20, nom: fr ? 'température de l’eau (°C)' : 'temperature of the water (°C)' },
      y: { min: -12, max: 4, pas: 4, nom: fr ? 'erreur de la droite (°C)' : 'error of the line (°C)' },
      series: [
        { nom: fr ? 'domaine étalonné' : 'calibrated range', genre: 'aire', points: [{ x: d0, y: -12 }, { x: d1, y: -12 }, { x: d1, y: 4 }, { x: d0, y: 4 }] },
        { nom: fr ? 'erreur nulle' : 'zero error', genre: 'reference', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }] },
        { nom: fr ? 'erreur, jusqu’à l’eau choisie' : 'error, up to the chosen water', genre: 'second', points: Array.from({ length: 101 }, (_, i) => ({ x: (T * i) / 100, y: e((T * i) / 100) })) },
        { nom: fr ? 'l’eau choisie' : 'the chosen water', genre: 'points', points: [{ x: T, y: e(T) }] },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'hors-du-domaine': {
    titre: { fr: 'Sors du domaine étalonné', en: 'Leave the calibrated range' },
    reglages: {
      domaine: {
        nom: { fr: 'Droite étalonnée', en: 'Line calibrated' },
        choix: Object.entries(DOMAINES).map(([k, [d0, d1]]) => ({ valeur: Number(k), nom: { fr: `de ${d0} à ${d1} °C`, en: `from ${d0} to ${d1} °C` } })),
        defaut: 1,
      },
      T: { nom: { fr: 'Température de l’eau', en: 'Temperature of the water' }, choix: choix([20, 40, 60, 100], '°C'), defaut: 20 },
    },
    prediction: {
      question: {
        fr: 'Étalonnée de 10 à 30 °C, la droite ne se trompe jamais de plus de 0,12 °C dans ce domaine. On plonge la sonde dans une eau à 60 °C. De combien se trompe-t-elle ?',
        en: 'Calibrated from 10 to 30 °C, the line is never wrong by more than 0.12 °C inside this range. We dip the probe into water at 60 °C. How wrong is it?',
      },
      choix: [
        { fr: 'Encore 0,1 °C environ', en: 'Still about 0.1 °C' },
        { fr: 'Environ 0,5 °C : quatre fois plus loin du milieu, quatre fois plus d’erreur', en: 'About 0.5 °C: four times as far from the middle, four times the error' },
        { fr: 'Environ 3 °C', en: 'About 3 °C' },
      ],
      bonne: 2,
      essai: { domaine: 1, T: 60 },
      consigne: { fr: 'Vérifie : garde la droite de 10 à 30 °C et règle l’eau sur 60 °C.', en: 'Check it: keep the line from 10 to 30 °C and set the water to 60 °C.' },
      explication: {
        fr: 'L’erreur est de −2,92 °C. La vraie courbe se plie un peu ; près des points, une droite la suit bien, plus loin elle s’en écarte de plus en plus vite. Essaie 100 °C, puis une droite étalonnée de 0 à 100 °C : dans son propre domaine, elle se trompe encore de 2,91 °C au plus. Sur une zone aussi large, mieux vaut une courbe.',
        en: 'The error is −2.92 °C. The true curve bends slightly; near the points a straight line follows it well, further away it drifts off faster and faster. Try 100 °C, then a line calibrated from 0 to 100 °C: inside its own range, it is still wrong by up to 2.91 °C. Over such a wide range, a curve is better.',
      },
    },
    calculer: (v, langue) => etendre(v['domaine']!, v['T']!, langue),
  },
  'source-a-ameliorer': {
    titre: { fr: 'Améliore les sources, une par une', en: 'Improve the sources, one by one' },
    reglages: {
      capteur: {
        nom: { fr: 'Capteur', en: 'Sensor' },
        choix: [
          { valeur: 1, nom: { fr: 'non étalonné, ±1 °C au plus', en: 'not calibrated, ±1 °C at most' } },
          { valeur: 2, nom: { fr: 'autre modèle, ±0,5 °C au plus', en: 'another model, ±0.5 °C at most' } },
          { valeur: 3, nom: { fr: 'étalonné', en: 'calibrated' } },
        ],
        defaut: 1,
      },
      n: { nom: { fr: 'Lectures moyennées', en: 'Readings averaged' }, choix: choix([1, 4, 100], ''), defaut: 1 },
      bits: { nom: { fr: 'Convertisseur', en: 'Converter' }, choix: choix([10, 12, 16], 'bits'), defaut: 10 },
    },
    prediction: {
      question: {
        fr: 'Au départ, l’incertitude composée vaut 0,592 °C. On garde le capteur, mais on moyenne 100 lectures et on passe à 16 bits : le bruit et l’arrondi disparaissent presque. Que devient-elle ?',
        en: 'At the start, the combined uncertainty is 0.592 °C. We keep the sensor, but average 100 readings and move to 16 bits: noise and rounding almost vanish. What does it become?',
      },
      choix: [
        { fr: 'Environ 0,3 °C : deux sources sur trois sont réglées', en: 'About 0.3 °C: two sources out of three are dealt with' },
        { fr: 'Environ 0,4 °C : on retire la part du bruit et celle de l’arrondi', en: 'About 0.4 °C: we take away the noise and the rounding' },
        { fr: 'Environ 0,58 °C : presque rien ne change', en: 'About 0.58 °C: almost nothing changes' },
      ],
      bonne: 2,
      essai: { capteur: 1, n: 100, bits: 16 },
      consigne: { fr: 'Vérifie : garde le capteur non étalonné, règle 100 lectures et 16 bits.', en: 'Check it: keep the sensor that is not calibrated, and set 100 readings and 16 bits.' },
      explication: {
        fr: 'Il reste 0,578 °C. Ce sont les carrés qui s’ajoutent, et celui du capteur écrase les autres. Reviens à 1 lecture et 10 bits, puis étalonne le capteur. Quelle source devient la plus grosse ?',
        en: '0.578 °C remains. It is the squares that add up, and that of the sensor dwarfs the others. Go back to 1 reading and 10 bits, then calibrate the sensor. Which source becomes the largest?',
      },
    },
    calculer: (v, langue) => comparer(v['capteur']!, v['n']!, v['bits']!, langue),
  },
};
export default definitions;
