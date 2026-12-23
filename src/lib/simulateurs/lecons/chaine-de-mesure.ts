import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pas de quantification d’un convertisseur 0-3,3 V, ramené en degrés par un capteur de 10 mV/°C. */
export const pas = (bits: number) => 330 / 2 ** bits;
/** Température affichée pour une température T : 0,5 V à 0 °C, puis arrondi au code le plus proche. */
export const afficher = (T: number, bits: number) => {
  const q = pas(bits);
  return Math.min(2 ** bits - 1, Math.max(0, Math.round((T + 50) / q))) * q - 50;
};

export const MOYENNE = 20.3, DETAIL = 0.1, PERIODE = 60, DUREE = 120; // °C, °C, s, s
export const vraie = (t: number) => MOYENNE + DETAIL * Math.sin((2 * Math.PI * t) / PERIODE);

/** Tirages normaux à graine fixe (générateur mulberry32, puis Box-Muller). */
export function normales(n: number, graine = 2026): number[] {
  let s = graine;
  const u = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()));
}

/** Un point par seconde : la moyenne des `fs` lectures de cette seconde. */
export function mesurer(bits: number, bruit: number, fs: number) {
  const alea = bruit ? normales(DUREE * fs) : [];
  const points = Array.from({ length: DUREE }, (_, i) => {
    let somme = 0;
    for (let j = 0; j < fs; j++) somme += afficher(vraie(i + j / fs) + (bruit ? bruit * alea[i * fs + j]! : 0), bits);
    return { x: i + (fs - 1) / (2 * fs), y: somme / fs };
  });
  // Sinusoïde de 60 s ajustée : les deux périodes entières rendent sinus et cosinus orthogonaux.
  const c = (g: (a: number) => number) => (2 / DUREE) * points.reduce((a, p) => a + p.y * g((2 * Math.PI * p.x) / PERIODE), 0);
  const amplitude = Math.hypot(c(Math.sin), c(Math.cos));
  const ecart = Math.sqrt(points.reduce((a, p) => a + (p.y - vraie(p.x)) ** 2, 0) / DUREE);
  return { points, amplitude, ecart, plat: points.every((p) => p.y === points[0]!.y) };
}

function chaine(bits: number, bruit: number, fs: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number, d = 2) => nombre(v, langue, d);
  const { points, amplitude, ecart, plat } = mesurer(bits, bruit, fs);
  const serre = points.every((p) => p.y > 19.9 && p.y < 20.7);
  const q = `q = ${n(pas(bits))} °C. `;
  const fin = fr ? `Écart typique entre les points et la vraie courbe : ${n(ecart)} °C.` : `Typical gap between the points and the true curve: ${n(ecart)} °C.`;
  const texte = q + (plat
    ? fr ? `Tous les points valent ${n(points[0]!.y)} °C : l’oscillation a disparu. ` : `Every point is at ${n(points[0]!.y)} °C: the oscillation has vanished. `
    : fr ? `La sinusoïde de 60 s qui colle le mieux aux points a une amplitude de ${n(amplitude)} °C ; la vraie, 0,10 °C. ` : `The 60 s sine wave that fits the points best has an amplitude of ${n(amplitude)} °C; the true one, 0.10 °C. `) + fin;
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: DUREE, pas: 30, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { ...(serre ? { min: 19.9, max: 20.7, pas: 0.2, debut: 20 } : { min: 19, max: 21.5, pas: 0.5 }), nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'un point par seconde' : 'one point per second', genre: 'points', points },
        { nom: fr ? 'vraie température du capteur' : 'true temperature of the sensor', genre: 'second', points: Array.from({ length: DUREE + 1 }, (_, t) => ({ x: t, y: vraie(t) })) },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

/** Sonde de constante de temps tau, à l’équilibre à t = 0, dans une eau qui se réchauffe de `a` °C par seconde. */
export const sonde = (t: number, tau: number, a: number) => 20 + a * (t - tau * (1 - Math.exp(-t / tau)));

function chauffer(duree: number, tau: number, a: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number, d = 2) => nombre(v, langue, d);
  const eau = 20 + a * duree, lue = sonde(duree, tau, a);
  const haut = eau <= 21 ? { max: 21, pas: 0.2 } : eau <= 25 ? { max: 25, pas: 1 } : eau <= 30 ? { max: 30, pas: 2 } : { max: 40, pas: 4 };
  const texte = fr
    ? `Après ${duree} s, l’eau est à ${n(eau)} °C et la sonde à ${n(lue)} °C. Écart : ${n(eau - lue)} °C.`
    : `After ${duree} s, the water is at ${n(eau)} °C and the probe at ${n(lue)} °C. Gap: ${n(eau - lue)} °C.`;
  const courbe = (f: (t: number) => number) => Array.from({ length: 101 }, (_, i) => ({ x: (duree * i) / 100, y: f((duree * i) / 100) }));
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: duree, pas: duree / 5, nom: fr ? 'temps (s)' : 'time (s)' },
      y: { min: 20, ...haut, nom: fr ? 'température (°C)' : 'temperature (°C)' },
      series: [
        { nom: fr ? 'eau' : 'water', genre: 'reference', points: courbe((t) => 20 + a * t) },
        { nom: fr ? 'sonde' : 'probe', genre: 'second', points: courbe((t) => sonde(t, tau, a)) },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'detail-qui-disparait': {
    titre: { fr: 'Cherche une oscillation de ±0,1 °C', en: 'Look for a ±0.1 °C oscillation' },
    reglages: {
      bits: { nom: { fr: 'Convertisseur', en: 'Converter' }, choix: choix([10, 12, 14], 'bits'), defaut: 10 },
      bruit: { nom: { fr: 'Bruit avant le convertisseur (écart type)', en: 'Noise before the converter (standard deviation)' }, choix: choix([0, 0.1, 0.3], '°C', 1), defaut: 0 },
      fs: { nom: { fr: 'Lectures par seconde, puis moyenne', en: 'Readings per second, then averaged' }, choix: choix([1, 10, 100], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Avec 10 bits, sans bruit, l’écran montre une ligne plate. On ajoute un bruit d’écart type 0,1 °C avant le convertisseur, et chaque point devient la moyenne de 100 lectures. Que voit-on ?',
        en: 'With 10 bits and no noise, the screen shows a flat line. We add noise with a standard deviation of 0.1 °C before the converter, and each point becomes the mean of 100 readings. What do we see?',
      },
      choix: [
        { fr: 'Toujours une ligne plate : la moyenne efface le bruit', en: 'Still a flat line: averaging removes the noise' },
        { fr: 'Une oscillation d’environ ±0,1 °C', en: 'An oscillation of about ±0.1 °C' },
        { fr: 'Des sauts d’un pas entier, 0,32 °C', en: 'Jumps of one whole step, 0.32 °C' },
      ],
      bonne: 1,
      essai: { bits: 10, bruit: 0.1, fs: 100 },
      consigne: { fr: 'Vérifie : garde 10 bits, règle le bruit sur 0,1 °C et les lectures sur 100 par seconde.', en: 'Check it: keep 10 bits, set the noise to 0.1 °C and the readings to 100 per second.' },
      explication: {
        fr: 'L’oscillation revient, avec une amplitude de 0,09 °C. Le bruit fait passer les lectures d’un code à l’autre, et leur moyenne suit la température. Essaie aussi 100 lectures sans bruit, puis ce bruit avec une seule lecture.',
        en: 'The oscillation comes back, with an amplitude of 0.09 °C. The noise makes the readings move from one code to another, and their mean follows the temperature. Also try 100 readings without noise, then this noise with a single reading.',
      },
    },
    calculer: (v, langue) => chaine(v['bits']!, v['bruit']!, v['fs']!, langue),
  },
  'sonde-en-retard': {
    titre: { fr: 'Plonge une sonde lente dans une eau qui chauffe', en: 'Dip a slow probe into warming water' },
    reglages: {
      duree: { nom: { fr: 'Durée de la mesure', en: 'Duration of the measurement' }, choix: choix([20, 50, 100], 's'), defaut: 20 },
      tau: { nom: { fr: 'Constante de temps de la sonde', en: 'Time constant of the probe' }, choix: choix([5, 10, 20], 's'), defaut: 10 },
      a: { nom: { fr: 'L’eau gagne, par seconde', en: 'The water gains, per second' }, choix: choix([0.05, 0.1, 0.2], '°C', 2), defaut: 0.1 },
    },
    prediction: {
      question: {
        fr: 'L’eau gagne 0,10 °C par seconde. Après 20 s, la sonde indique 0,86 °C de moins que l’eau, et l’écart grandit encore. Que vaut-il après 100 s ?',
        en: 'The water gains 0.10 °C per second. After 20 s, the probe reads 0.86 °C less than the water, and the gap is still growing. How large is it after 100 s?',
      },
      choix: [
        { fr: 'Presque 0 °C : la sonde a rattrapé l’eau', en: 'Almost 0 °C: the probe has caught up with the water' },
        { fr: 'Environ 1 °C', en: 'About 1 °C' },
        { fr: 'Environ 4 °C : cinq fois plus de temps, cinq fois plus d’écart', en: 'About 4 °C: five times the time, five times the gap' },
      ],
      bonne: 1,
      essai: { duree: 100, tau: 10, a: 0.1 },
      consigne: { fr: 'Vérifie : garde 10 s et 0,10 °C, et règle la durée sur 100 s.', en: 'Check it: keep 10 s and 0.10 °C, and set the duration to 100 s.' },
      explication: {
        fr: 'L’écart vaut 1,00 °C. Il a grandi au début, puis il est resté le même : la sonde monte aussi vite que l’eau, mais plus tard. Double maintenant la constante de temps, puis la vitesse de l’eau.',
        en: 'The gap is 1.00 °C. It grew at first, then stayed the same: the probe rises as fast as the water, but later. Now double the time constant, then the speed of the water.',
      },
    },
    calculer: (v, langue) => chauffer(v['duree']!, v['tau']!, v['a']!, langue),
  },
};
export default definitions;
