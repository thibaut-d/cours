import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Heures entre deux relevés ; durée du calcul ; heure où il se met à faire froid dehors. */
export const PAS = 1 / 12, FIN = 36, FROID = 12, PUISSANCE_MAX = 1200;
export type Gains = { kp: number; ki: number; kd: number; retard: number };

/** La pièce à une masse (40 W/K, 1,44 MJ/K) et son correcteur ; `retard` en minutes. Rend l’air (°C) et la puissance demandée au radiateur (W). */
export function boucle({ kp, ki, kd, retard }: Gains) {
  const a = Math.exp(-PAS / 10), n = Math.round(FIN / PAS), d = Math.round(retard / 60 / PAS), filtre = kd / (kd + 2 * kp * PAS);
  const air: number[] = [], u: number[] = [];
  let x = -3, i = 0, f = x;
  for (let k = 0; k <= n; k++) {
    const avant = f;
    f = filtre * avant + (1 - filtre) * x;
    const v = 600 - kp * x + i - (kd * (f - avant)) / PAS, p = Math.min(PUISSANCE_MAX, Math.max(0, v));
    if (v === p || v > p !== x < 0) i -= ki * x * PAS;
    air.push(20 + x);
    u.push(p);
    const recue = k < d ? 600 : u[k - d]!, dehors = k * PAS < FROID - 1e-9 ? 5 : -5;
    x = a * x + (1 - a) * ((recue - 600) / 40 + dehors - 5);
  }
  return { air, u };
}
/** Ce que le simulateur annonce : dépassement avant le froid, creux après, bornes des six dernières heures. */
export function lire(air: number[]) {
  const h = (t: number) => Math.round(t / PAS), fin = air.slice(h(FIN - 6));
  return { depassement: Math.max(0, Math.max(...air.slice(0, h(FROID))) - 20), creux: Math.min(...air.slice(h(FROID))), bas: Math.min(...fin), haut: Math.max(...fin), fin: air.at(-1)! };
}

function calculer(g: Gains, langue: Langue): Resultat {
  const fr = langue === 'fr', e = (v: number, d = 1) => nombre(v, langue, d), { air, u } = boucle(g), q = lire(air);
  const k = (i: number) => (i + 1) * 6;
  const calme = q.haut - q.bas < 0.05;
  return {
    images: 72,
    dessin: (i) => ({
      x: { min: 0, max: FIN, pas: 6, nom: fr ? 'temps (h)' : 'time (h)' },
      y: { min: 14, max: 26, pas: 2, nom: fr ? 'air (°C)' : 'air (°C)' },
      series: [
        { nom: fr ? 'consigne, 20 °C' : 'setpoint, 20 °C', genre: 'reference', points: [{ x: 0, y: 20 }, { x: FIN, y: 20 }] },
        { nom: 'air', genre: 'calcul', points: air.slice(0, k(i) + 1).map((y, j): Point => ({ x: j * PAS, y })) },
      ],
    }),
    instant: (i) => {
      const j = k(i), t = `${Math.floor(j / 12)} h ${String((j % 12) * 5).padStart(2, '0')}`, dehors = j * PAS < FROID ? '5' : '−5';
      return fr
        ? `À ${t} : dehors ${dehors} °C, air ${e(air[j]!)} °C, puissance demandée ${e(u[j]!, 0)} W.`
        : `At ${t}: outside ${dehors} °C, air ${e(air[j]!)} °C, requested power ${e(u[j]!, 0)} W.`;
    },
    bilan: fr
      ? `${q.depassement < 0.005 ? 'Avant le froid, l’air ne dépasse pas 20 °C.' : `Avant le froid, l’air dépasse 20 °C de ${e(q.depassement, 2)} °C au plus.`} Après l’arrivée du froid, il descend jusqu’à ${e(q.creux, 2)} °C. ${calme ? `À la fin, il est à ${e(q.fin, 2)} °C : l’écart final vaut ${e(20 - q.fin, 2)} °C.` : `Pendant les six dernières heures, il va encore de ${e(q.bas, 2)} à ${e(q.haut, 2)} °C.`}`
      : `${q.depassement < 0.005 ? 'Before the cold, the air does not exceed 20 °C.' : `Before the cold, the air exceeds 20 °C by at most ${e(q.depassement, 2)} °C.`} After the cold arrives, it falls to ${e(q.creux, 2)} °C. ${calme ? `At the end, it is at ${e(q.fin, 2)} °C: the final error is ${e(20 - q.fin, 2)} °C.` : `During the last six hours, it still ranges from ${e(q.bas, 2)} to ${e(q.haut, 2)} °C.`}`,
  };
}

const definitions: Record<string, Definition> = {
  'trois-gains-et-retard': {
    titre: { fr: 'Règle la boucle, puis allonge le retard', en: 'Tune the loop, then lengthen the delay' },
    reglages: {
      kp: { nom: { fr: 'Gain P', en: 'P gain' }, choix: choix([100, 400, 800, 1600], 'W/°C'), defaut: 800 },
      ki: { nom: { fr: 'Gain I', en: 'I gain' }, choix: choix([0, 100, 400], 'W/(°C·h)'), defaut: 400 },
      kd: { nom: { fr: 'Gain D', en: 'D gain' }, choix: choix([0, 100], 'W·h/°C'), defaut: 0 },
      retard: { nom: { fr: 'Retard', en: 'Delay' }, choix: choix([0, 15, 30, 60], 'min'), defaut: 15 },
    },
    prediction: {
      question: {
        fr: 'Avec un retard de 15 minutes, ces gains tiennent bien la pièce. On garde les mêmes gains, mais le retard passe à une heure. Que fait l’air ?',
        en: 'With a 15-minute delay, these gains hold the room well. We keep the same gains, but the delay becomes one hour. What does the air do?',
      },
      choix: [
        { fr: 'La même courbe, 45 minutes plus tard', en: 'The same curve, 45 minutes later' },
        { fr: 'Il dépasse davantage, puis se pose à 20 °C', en: 'It overshoots more, then settles at 20 °C' },
        { fr: 'Il oscille encore à la fin des 36 heures', en: 'It is still oscillating at the end of the 36 hours' },
      ],
      bonne: 2,
      essai: { kp: 800, ki: 400, kd: 0, retard: 60 },
      consigne: { fr: 'Vérifie : regarde d’abord la courbe avec 15 min, puis choisis 60 min et va au bout de la lecture.', en: 'Check it: first look at the curve with 15 min, then choose 60 min and play to the end.' },
      explication: {
        fr: 'Il oscille encore. Avec 15 min, il ne dépassait 20 °C que de 0,15 °C, et finissait à 20,00 °C. Avec 60 min, il va encore de 19,21 à 20,27 °C pendant les six dernières heures. Le correcteur corrige un écart vieux d’une heure : quand sa chaleur arrive, elle pousse souvent dans le mauvais sens. Essaie Kp = 400 et Ki = 100 avec le même retard : des gains plus doux supportent mieux l’attente.',
        en: 'It is still oscillating. With 15 min, it exceeded 20 °C by only 0.15 °C, and ended at 20.00 °C. With 60 min, it still ranges from 19.21 to 20.27 °C during the last six hours. The controller corrects an error that is one hour old: when its heat arrives, it often pushes the wrong way. Try Kp = 400 and Ki = 100 with the same delay: gentler gains cope better with the wait.',
      },
    },
    calculer: (v, langue) => calculer({ kp: v['kp']!, ki: v['ki']!, kd: v['kd']!, retard: v['retard']! }, langue),
  },
};
export default definitions;
