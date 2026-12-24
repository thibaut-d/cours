import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Un essai : température de levée en °C, durée de levée en minutes. */
export type Essai = [number, number];

/** Réglage de la pâte la plus haute, et hauteur du pain, en mm : modèle inventé, sans hasard. */
export const SOMMET: Essai = [21, 132];
export const HAUT = 120;
const [SOL, BOSSE, ALLONGE] = [40, 80, 8.4];
export function hauteur([T, t]: Essai): number {
  const a = (T - SOMMET[0]) / 3, b = (t - SOMMET[1]) / 30;
  return SOL + BOSSE * Math.exp(-((a + b) ** 2) / 4 - (b - a) ** 2 / (4 * ALLONGE));
}
/** Ligne de niveau : les réglages qui donnent la hauteur `h`. */
export function niveau(h: number, n = 72): Essai[] {
  const q = Math.log(BOSSE / (h - SOL));
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = Math.sqrt(2 * q) * Math.cos((2 * Math.PI * i) / n), v = Math.sqrt(2 * ALLONGE * q) * Math.sin((2 * Math.PI * i) / n);
    return [SOMMET[0] + (3 * (u - v)) / Math.SQRT2, SOMMET[1] + (30 * (u + v)) / Math.SQRT2];
  });
}

export const TEMPERATURES = [19, 22, 25, 28, 31];
export const DUREES = [30, 60, 90, 120, 150];
export const DEPARTS: Essai[] = [[22, 90], [25, 90], [28, 60]];
const mieux = (essais: Essai[]) => essais.reduce((a, b) => (hauteur(b) > hauteur(a) ? b : a));
const meme = (a: Essai, b: Essai) => a[0] === b[0] && a[1] === b[1];

/** Les essais, dans l’ordre. Méthode 0 : durée puis température ; 1 : température puis durée ; 2 : deux carrés. */
export function essayer(methode: number, depart: Essai): Essai[] {
  if (methode === 2) {
    const essais: Essai[] = [depart];
    for (let tour = 0; tour < 2; tour++) {
      const [T, t] = mieux(essais);
      for (const [i, j] of [[-3, -30], [3, -30], [-3, 30], [3, 30]] as Essai[]) {
        const e: Essai = [T + i, t + j];
        if (TEMPERATURES.includes(e[0]) && DUREES.includes(e[1]) && !essais.some((x) => meme(x, e))) essais.push(e);
      }
    }
    return essais;
  }
  const duree = (T: number) => DUREES.map((t): Essai => [T, t]), temperature = (t: number) => TEMPERATURES.map((T): Essai => [T, t]);
  const premiers = methode === 0 ? duree(depart[0]) : temperature(depart[1]);
  const m = mieux(premiers);
  const suite = methode === 0 ? temperature(m[1]) : duree(m[0]);
  return [...premiers, ...suite.filter((e) => !meme(e, m))];
}
export const meilleur = mieux;

function calculer(methode: number, depart: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const essais = essayer(methode, DEPARTS[depart]!);
  const n = essais.length, m = mieux(essais);
  const mm = (e: Essai) => `${nombre(hauteur(e), langue)} mm`;
  const ou = ([T, t]: Essai) => (fr ? `${T} °C et ${t} min` : `${T} °C and ${t} min`);
  const manque = HAUT - hauteur(m);
  const p = ([x, y]: Essai) => ({ x, y });
  const losange = ([T, t]: Essai) => [[T - 0.9, t], [T, t + 9], [T + 0.9, t], [T, t - 9]].map(([x, y]) => ({ x: x!, y: y! }));
  return {
    images: n + 1,
    dessin: (i) => ({
      x: { min: 17, max: 33, pas: 2, nom: fr ? 'température de levée (°C)' : 'proving temperature (°C)' },
      y: { min: 0, max: 180, pas: 30, nom: fr ? 'durée de levée (min)' : 'proving time (min)' },
      series: [
        ...(i === n ? [118, 110, 95, 80, 60].map((h, k) => ({ nom: k ? '' : fr ? 'même hauteur de pain' : 'same loaf height', genre: 'reference' as const, points: niveau(h).map(p) })) : []),
        { nom: fr ? 'meilleur essai' : 'best trial', genre: 'aire', points: losange(mieux(essais.slice(0, i + 1))) },
        { nom: fr ? 'essais faits' : 'trials so far', genre: 'points', points: essais.slice(0, i + 1).map(p) },
      ],
    }),
    instant: (i) => {
      if (i === n) return fr ? 'Les essais sont finis : la carte se dévoile.' : 'The trials are over: the map is revealed.';
      const e = essais[i]!, b = mieux(essais.slice(0, i + 1));
      return fr
        ? `Essai ${i + 1} sur ${n}, à ${ou(e)} : ${mm(e)}. Meilleur jusqu’ici : ${mm(b)}.`
        : `Trial ${i + 1} of ${n}, at ${ou(e)}: ${mm(e)}. Best so far: ${mm(b)}.`;
    },
    bilan: fr
      ? `Meilleur des ${n} essais : ${mm(m)}, à ${ou(m)}. Sur cette carte inventée, le sommet est à ${ou(SOMMET)} : ${nombre(HAUT, langue)} mm. Il manque ${nombre(manque, langue)} mm : ${manque < 5 ? 'l’optimum est presque trouvé' : 'l’optimum est manqué'}.`
      : `Best of the ${n} trials: ${mm(m)}, at ${ou(m)}. On this made-up map, the top is at ${ou(SOMMET)}: ${nombre(HAUT, langue)} mm. The shortfall is ${nombre(manque, langue)} mm: ${manque < 5 ? 'the optimum is almost found' : 'the optimum is missed'}.`,
  };
}

const definitions: Record<string, Definition> = {
  'pain-le-plus-haut': {
    titre: { fr: 'Trouveras-tu le pain le plus haut ?', en: 'Will you find the tallest loaf?' },
    reglages: {
      m: {
        nom: { fr: 'Choix des essais', en: 'Choice of trials' },
        choix: [
          { valeur: 0, nom: { fr: 'la durée, puis la température', en: 'time, then temperature' } },
          { valeur: 1, nom: { fr: 'la température, puis la durée', en: 'temperature, then time' } },
          { valeur: 2, nom: { fr: 'les coins d’un carré, puis d’un autre', en: 'the corners of a square, then of another' } },
        ],
        defaut: 0,
      },
      d: {
        nom: { fr: 'Départ', en: 'Start' },
        choix: DEPARTS.map(([T, t], valeur) => ({ valeur, nom: { fr: `${T} °C, ${t} min`, en: `${T} °C, ${t} min` } })),
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'En partant de 22 °C, « la durée, puis la température » trouve un pain de 118,6 mm, presque le plus haut possible. Tu pars maintenant de 25 °C et 90 min, avec la même méthode. Que vaudra ton meilleur pain ?',
        en: 'Starting from 22 °C, “time, then temperature” finds a loaf of 118.6 mm, almost the tallest possible. You now start from 25 °C and 90 min, with the same method. How tall will your best loaf be?',
      },
      choix: [
        { fr: 'Le même pain : la méthode finit au même endroit', en: 'The same loaf: the method ends in the same place' },
        { fr: 'Un peu moins haut, à 5 mm près', en: 'Slightly shorter, by 5 mm at most' },
        { fr: 'Nettement moins haut, de plus de 10 mm', en: 'Clearly shorter, by more than 10 mm' },
      ],
      bonne: 2,
      essai: { m: 0, d: 1 },
      consigne: { fr: 'Vérifie : garde « la durée, puis la température », choisis le départ 25 °C, 90 min, puis va jusqu’à la fin.', en: 'Check it: keep “time, then temperature”, choose the start 25 °C, 90 min, then go to the end.' },
      explication: {
        fr: 'Tu restes à 104,0 mm, à 25 °C et 90 min. Lever 30 min de plus ou de moins fait baisser le pain. Changer la température de 3 °C aussi. Pourtant, il manque 16,0 mm. Il fallait baisser la température et allonger la durée ensemble. Essaie maintenant les carrés, avec le même départ : 118,6 mm en 8 essais. Mais depuis 22 °C, ce sont les carrés qui ratent : en si peu d’essais, aucune des deux méthodes n’est sûre.',
        en: 'You stay at 104.0 mm, at 25 °C and 90 min. Proving for 30 min more or less makes the loaf shorter. So does changing the temperature by 3 °C. Yet you are 16.0 mm short. You had to lower the temperature and lengthen the time together. Now try the squares, with the same start: 118.6 mm in 8 trials. But from 22 °C, it is the squares that miss: with so few trials, neither method is certain.',
      },
    },
    calculer: (v, langue) => calculer(v['m']!, v['d']!, langue),
  },
};
export default definitions;
