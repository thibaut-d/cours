import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Pièce à une masse : 400 Wh/K, pertes G en W/K, radiateur de 0 à 1 200 W. Année : 212 jours de chauffe à 5 °C dehors, puis 153 jours fenêtres ouvertes. */
export const C = 400, PLEIN = 1200, SAISON = 212, AN = 365, JOURS = 577;
const SECOUSSE = 0.1 ** 2, LECTURE = 0.2 ** 2, OUBLI = 0.1 ** 2 / 24;

/** Heures de chauffe à fond avant 7 h, pour finir à 20 °C ; chauffage coupé à 22 h, air à T, 5 °C dehors. */
export function relance(G: number, T = 20): number {
  const b = PLEIN / G, x = (5 + b + (T - 5) * Math.exp((-9 * G) / C) - 20) / b;
  return x > 0 ? Math.min(9, Math.max(0, (-C / G) * Math.log(x))) : 9;
}
/** Écart à 20 °C, à 7 h, si l’on décide avec `cru` et que la pièce perd `vrai`. */
export function ecart7(cru: number, vrai: number): number {
  const b = PLEIN / vrai;
  return 5 + b + 15 * Math.exp((-9 * vrai) / C) - b * Math.exp((-relance(cru) * vrai) / C) - 20;
}
/** Valeur de G à croire pour tomber `cible` °C à côté. */
export function limite(vrai: number, cible: number): number {
  let [a, b] = [vrai - 12, vrai + 12];
  for (let i = 0; i < 25; i++) {
    const m = (a + b) / 2;
    if (ecart7(m, vrai) < cible) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
/** Deux hivers et un été, sans bruit. `ecart` : jours entre deux relevés (0 : aucun). */
export function suivre(ecart: number, vieillit: number) {
  const vrai: number[] = [], cru: number[] = [];
  let T = 20, Th = 20, G = 40, p11 = 0.01, p12 = 0, p22 = 0.09, premier: number | null = null, faux = 0;
  for (let j = 0; j < JOURS; j++) {
    const V = 40 + (vieillit * j) / AN, s = j % AN;
    vrai.push(V);
    if (s >= SAISON) {
      p22 += 24 * OUBLI;
      [p11, p12, T, Th] = [0.01, 0, 20, 20];
      cru.push(G);
      continue;
    }
    cru.push(G); // ce que croit le jumeau à 7 h, avant le relevé du jour
    if (Math.abs(ecart7(G, V)) > 0.5) {
      faux++;
      premier ??= j;
    }
    const r = relance(G, T), garde = Math.exp(-V / C);
    for (let h = 0; h < 24; h++) {
      const q = h < 9 ? PLEIN * Math.min(1, Math.max(0, r - (8 - h))) : Math.min(PLEIN, Math.max(0, G * 15 + 200 * (20 - T)));
      T = 5 + q / V + (T - 5 - q / V) * garde;
      const a = Math.exp(-G / C), eq = 5 + q / G, d = (-q / G ** 2) * (1 - a) - ((Th - eq) * a) / C, prevu = eq + (Th - eq) * a;
      const P11 = a * a * p11 + 2 * a * d * p12 + d * d * p22 + SECOUSSE, P12 = a * p12 + d * p22, P22 = p22 + OUBLI;
      if (ecart && (s * 24 + h + 1) % (24 * ecart) === 0) {
        const S = P11 + LECTURE, nu = T - prevu;
        Th = prevu + (P11 / S) * nu;
        G += (P12 / S) * nu;
        [p11, p12, p22] = [P11 * (1 - P11 / S), P12 * (1 - P11 / S), P22 - P12 ** 2 / S];
      } else [Th, p11, p12, p22] = [prevu, P11, P12, P22];
    }
  }
  return { vrai, cru, fin: G, premier, faux };
}

const IMAGES = 83; // une image par semaine
function calculer(ecart: number, vieillit: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number, d = 1) => nombre(v, langue, d), q = suivre(ecart, vieillit);
  const jour = (i: number) => Math.min(JOURS - 1, i * 7), jours = Array.from({ length: IMAGES }, (_, i) => jour(i));
  const bord = (c: number) => jours.filter((_, i) => i % 2 === 0).map((j): Point => ({ x: j, y: limite(q.vrai[j]!, c) }));
  const zone = [...bord(-0.5), ...bord(0.5).reverse()];
  const vrai = jours.map((j): Point => ({ x: j, y: q.vrai[j]! }));
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: 600, pas: 100, nom: fr ? 'jours depuis le 1er octobre' : 'days since 1 October' },
      y: { min: 36, max: 56, pas: 4, nom: fr ? 'pertes G (W/K)' : 'losses G (W/K)' },
      series: [
        { nom: fr ? 'assez juste : 0,5 °C au plus à 7 h' : 'good enough: 0.5 °C at most at 07:00', genre: 'aire', points: zone },
        { nom: fr ? 'la maison' : 'the house', genre: 'reference', points: vrai },
        { nom: fr ? 'ce que croit le jumeau' : 'what the twin believes', genre: 'second', points: q.cru.slice(0, jour(i) + 1).map((y, x): Point => ({ x, y })) },
      ],
    }),
    instant: (i) => {
      const j = jour(i), G = n(q.vrai[j]!), g = n(q.cru[j]!);
      if (j % AN >= SAISON) return fr ? `Jour ${j}, fenêtres ouvertes : la maison perd ${G} W/K, le jumeau en est resté à ${g}. Aucun relevé ne sert.` : `Day ${j}, windows open: the house loses ${G} W/K, the twin is still at ${g}. No reading is of use.`;
      const e = n(ecart7(q.cru[j]!, q.vrai[j]!), 2);
      return fr ? `Jour ${j}, on chauffe : la maison perd ${G} W/K, le jumeau croit ${g}. À 7 h, une nuit type finit à ${e} °C de la consigne.` : `Day ${j}, heating on: the house loses ${G} W/K, the twin believes ${g}. At 07:00, a standard night ends ${e} °C away from the target.`;
    },
    bilan:
      q.premier === null
        ? fr ? 'Sur ces deux hivers, le jumeau ne se trompe jamais de plus de 0,5 °C à 7 h.' : 'Over these two winters, the twin is never wrong by more than 0.5 °C at 07:00.'
        : fr
          ? `Le jumeau se trompe de plus de 0,5 °C pour la première fois au jour ${q.premier}. En tout : ${q.faux} matin${q.faux > 1 ? 's' : ''} sur 424 jours de chauffe.`
          : `The twin is wrong by more than 0.5 °C for the first time on day ${q.premier}. In all: ${q.faux} morning${q.faux > 1 ? 's' : ''} out of 424 heating days.`,
  };
}

const definitions: Record<string, Definition> = {
  'maison-qui-vieillit': {
    titre: { fr: 'Quel jour le jumeau se trompe-t-il ?', en: 'On which day does the twin go wrong?' },
    reglages: {
      ecart: {
        nom: { fr: 'Relevés de l’air', en: 'Air readings' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun', en: 'none' } },
          { valeur: 30, nom: { fr: 'un par mois', en: 'one a month' } },
          { valeur: 7, nom: { fr: 'un par semaine', en: 'one a week' } },
          { valeur: 1, nom: { fr: 'un par jour', en: 'one a day' } },
        ],
        defaut: 30,
      },
      vieillit: { nom: { fr: 'Pertes ajoutées par an', en: 'Losses added per year' }, choix: choix([2, 4, 8], 'W/K'), defaut: 4 },
    },
    prediction: {
      question: {
        fr: 'L’isolation vieillit très vite : 8 W/K de plus par an. Le jumeau reçoit un relevé par jour de chauffe. Quand se trompe-t-il de plus de 0,5 °C à 7 h, pour la première fois ?',
        en: 'The insulation ages very fast: 8 W/K more per year. The twin receives one reading per heating day. When is it wrong by more than 0.5 °C at 07:00, for the first time?',
      },
      choix: [
        { fr: 'Au cours du premier hiver', en: 'During the first winter' },
        { fr: 'Le premier matin de l’automne suivant', en: 'On the first morning of the next autumn' },
        { fr: 'Jamais : un relevé par jour suffit', en: 'Never: one reading a day is enough' },
      ],
      bonne: 1,
      essai: { ecart: 1, vieillit: 8 },
      consigne: { fr: 'Vérifie : choisis un relevé par jour et 8 W/K par an, puis va au bout des deux hivers.', en: 'Check it: choose one reading a day and 8 W/K per year, then play to the end of both winters.' },
      explication: {
        fr: 'Au jour 365, le premier matin de l’automne. Tout l’hiver, le jumeau suit la maison de près. L’été, le chauffage est coupé et les fenêtres sont ouvertes : rien ne parle de l’isolation, et elle vieillit quand même. Au retour du froid, le jumeau croit encore ce qu’il savait au printemps. Avec un relevé par jour, il se rattrape après 1 matin. Essaie un relevé par semaine, puis par mois : le premier jour faux ne change pas, seul le rattrapage s’allonge.',
        en: 'On day 365, the first morning of autumn. All winter, the twin follows the house closely. In summer, the heating is off and the windows are open: nothing speaks about the insulation, and it ages all the same. When the cold returns, the twin still believes what it knew in spring. With one reading a day, it catches up after 1 morning. Try one reading a week, then a month: the first wrong day does not change, only the catching up takes longer.',
      },
    },
    calculer: (v, langue) => calculer(v['ecart']!, v['vieillit']!, langue),
  },
};
export default definitions;
