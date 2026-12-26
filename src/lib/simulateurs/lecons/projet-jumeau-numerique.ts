import type { Langue } from '../../libelles.ts';
import type { Point } from '../calculs.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Un hiver de 212 jours à 5 °C dehors. Chaque nuit, l’essai (chauffage coupé, puis à fond 3,52 h) rend la puissance vraie plus une erreur. */
export const PLEIN = 1200, PANNE = 1000, ALARME = 1120, SAISON = 212, DEBUT = 30, TIRAGES = 60;
const C = 400, G = 40, RELANCE = 3.52, GRAINE = 2043;

/** Écart type de la puissance trouvée en une nuit (W) : moindres carrés à trois inconnues, relevés tous les `pas` heures, thermomètre à `bruit` °C. */
export function ecartNuit(bruit: number, pas: number): number {
  const k = G / C, t = Array.from({ length: Math.round(9 / pas) + 1 }, (_, i) => i * pas), n = t.length;
  const secousse = t.map((h) => (0.01 * (1 - Math.exp(-2 * k * h))) / (1 - Math.exp(-2 * k)));
  const X = t.map((h) => [Math.exp(-k * h), (1 - Math.exp(-k * h)) / G, (1 - Math.exp(-k * Math.max(0, h - 9 + RELANCE))) / G]);
  // Cholesky de la covariance des relevés, puis colonnes blanchies.
  const L: number[][] = [], B: number[][] = [];
  for (let i = 0; i < n; i++) {
    const ligne: number[] = [];
    for (let j = 0; j <= i; j++) {
      let s = Math.exp(-k * (t[i]! - t[j]!)) * secousse[j]! + (i === j ? bruit ** 2 : 0);
      for (let m = 0; m < j; m++) s -= ligne[m]! * (L[j] ?? ligne)[m]!;
      ligne.push(i === j ? Math.sqrt(s) : s / L[j]![j]!);
    }
    L.push(ligne);
    B.push([0, 1, 2].map((c) => (X[i]![c]! - ligne.slice(0, i).reduce((a, l, m) => a + l * B[m]![c]!, 0)) / ligne[i]!));
  }
  const N = [0, 1, 2].map((a) => [0, 1, 2].map((b) => B.reduce((s, l) => s + l[a]! * l[b]!, 0) + (a === b ? [0, 1 / 200 ** 2, 1e-9][a]! : 0)));
  const [[a, b, c], [, d, e], [, , f]] = N as [[number, number, number], [number, number, number], [number, number, number]];
  return Math.sqrt((a * d - b * b) / (a * (d * f - e * e) - b * (b * f - c * e) + c * (b * e - c * d)));
}
/** Loi normale : générateur de Park et Miller, puis Box et Muller. */
export function tirage(graine: number): number[] {
  let x = graine;
  const suivant = () => (x = (x * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: SAISON }, () => {
    const a = suivant();
    return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * suivant());
  });
}
/** `usure` en W par jour ; −1 : panne franche. */
export const vraie = (usure: number, j: number) => (j < DEBUT ? PLEIN : usure < 0 ? 0 : Math.max(0, PLEIN - usure * (j - DEBUT)));
export function hiver(usure: number, sd: number, graine = GRAINE) {
  const vue = tirage(graine).map((u, j) => vraie(usure, j) + sd * u);
  const lisse = vue.map((_, j) => { const d = vue.slice(Math.max(0, j - 6), j + 1); return d.reduce((a, b) => a + b, 0) / d.length; });
  const alarme = lisse.findIndex((v, j) => j >= 20 && v < ALARME);
  return { vue, lisse, alarme: alarme < 0 ? null : alarme };
}
export function soixante(usure: number, sd: number) {
  const j = Array.from({ length: TIRAGES }, (_, k) => hiver(usure, sd, 3000 + k).alarme ?? 999).sort((a, b) => a - b);
  return { mediane: j[TIRAGES / 2]!, fausses: j.filter((v) => v < (usure ? DEBUT : 999)).length };
}

const IMAGES = 72;
function calculer(usure: number, bruit: number, pas: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number) => nombre(v, langue, 0), sd = ecartNuit(bruit, pas), h = hiver(usure, sd), s = soixante(usure, sd);
  const jour = (i: number) => Math.min(SAISON - 1, i * 3), jours = Array.from({ length: SAISON }, (_, j) => j);
  const panne = usure < 0 ? DEBUT : usure ? DEBUT + joursAvantPanne(usure) : null;
  const pluriel = (v: number, un: string, des: string) => `${v} ${v > 1 ? des : un}`;
  const essai = fr ? `Une nuit donne la puissance à ${n(sd)} W près (écart type).` : `One night gives the power to within ${n(sd)} W (standard deviation).`;
  let suite: string;
  if (usure === 0) {
    const vu = h.alarme === null ? (fr ? 'Chauffage sain : ici, aucune alarme.' : 'Healthy heating: here, no alarm.') : fr ? `Chauffage sain : ici, fausse alarme au jour ${h.alarme}.` : `Healthy heating: here, a false alarm on day ${h.alarme}.`;
    suite = `${vu} ${fr ? `Sur ${TIRAGES} tirages, ${pluriel(s.fausses, 'hiver sonne', 'hivers sonnent')} à tort.` : `Over ${TIRAGES} draws, ${pluriel(s.fausses, 'winter rings', 'winters ring')} wrongly.`}`;
  } else if (usure < 0) {
    suite = fr
      ? `Panne franche au jour ${DEBUT} : l’alarme sonne ce jour-là, elle n’annonce rien. Sur ${TIRAGES} tirages, ${pluriel(s.fausses, 'hiver sonne', 'hivers sonnent')} à tort avant la panne.`
      : `Sudden failure on day ${DEBUT}: the alarm rings that day, it warns of nothing. Over ${TIRAGES} draws, ${pluriel(s.fausses, 'winter rings', 'winters ring')} wrongly before the failure.`;
  } else {
    const d = h.alarme! - DEBUT, m = s.mediane - DEBUT;
    suite = fr
      ? `L’alarme sonne au jour ${h.alarme}, ${d} jours après le début de l’usure et ${panne! - h.alarme!} jours avant la panne. Sur ${TIRAGES} tirages : ${m} jours après le début, en médiane, et ${pluriel(s.fausses, 'hiver sonne', 'hivers sonnent')} à tort avant l’usure.`
      : `The alarm rings on day ${h.alarme}, ${d} days after the wear starts and ${panne! - h.alarme!} days before the failure. Over ${TIRAGES} draws: ${m} days after the start, as a median, and ${pluriel(s.fausses, 'winter rings', 'winters ring')} wrongly before the wear.`;
  }
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: 210, pas: 30, nom: fr ? 'jours depuis le 1er octobre' : 'days since 1 October' },
      y: { min: 800, max: 1400, pas: 100, nom: fr ? 'puissance à fond (W)' : 'full power (W)' },
      series: [
        { nom: fr ? 'panne : moins de 1 000 W' : 'failure: under 1,000 W', genre: 'aire', points: [{ x: 0, y: 800 }, { x: 210, y: 800 }, { x: 210, y: PANNE }, { x: 0, y: PANNE }] },
        { nom: fr ? 'alarme : 1 120 W' : 'alarm: 1,120 W', genre: 'calcul', points: [{ x: 0, y: ALARME }, { x: 210, y: ALARME }] },
        { nom: fr ? 'vraie puissance' : 'true power', genre: 'reference', points: jours.map((j): Point => ({ x: j, y: vraie(usure, j) })) },
        { nom: fr ? 'essai d’une nuit sur trois' : 'test, one night in three', genre: 'points', points: jours.filter((j) => j % 3 === 0 && j <= jour(i)).map((j): Point => ({ x: j, y: h.vue[j]! })) },
        { nom: fr ? 'moyenne des 7 dernières nuits' : 'mean of the last 7 nights', genre: 'second', points: jours.slice(0, jour(i) + 1).map((j): Point => ({ x: j, y: h.lisse[j]! })) },
      ],
    }),
    instant: (i) => {
      const j = jour(i), sonne = h.alarme !== null && j >= h.alarme;
      return fr
        ? `Jour ${j} : vraie puissance ${n(vraie(usure, j))} W, moyenne de 7 nuits ${n(h.lisse[j]!)} W. ${sonne ? `Alarme depuis le jour ${h.alarme}.` : 'Pas d’alarme.'}`
        : `Day ${j}: true power ${n(vraie(usure, j))} W, 7-night mean ${n(h.lisse[j]!)} W. ${sonne ? `Alarm since day ${h.alarme}.` : 'No alarm.'}`;
    },
    bilan: `${essai} ${suite}`,
  };
}
/** Jours entre le début de l’usure et le premier jour sous 1 000 W. */
function joursAvantPanne(usure: number): number {
  return Math.floor((PLEIN - PANNE) / usure) + 1;
}

const definitions: Record<string, Definition> = {
  'alarme-du-chauffage': {
    titre: { fr: 'Quand l’alarme sonne-t-elle ?', en: 'When does the alarm ring?' },
    reglages: {
      usure: {
        nom: { fr: 'Ce qui arrive au jour 30', en: 'What happens on day 30' },
        choix: [
          { valeur: 0, nom: { fr: 'rien', en: 'nothing' } },
          { valeur: 2, nom: { fr: 'usure, 2 W par jour', en: 'wear, 2 W a day' } },
          { valeur: 5, nom: { fr: 'usure, 5 W par jour', en: 'wear, 5 W a day' } },
          { valeur: -1, nom: { fr: 'panne franche', en: 'sudden failure' } },
        ],
        defaut: 5,
      },
      bruit: {
        nom: { fr: 'Bruit du thermomètre', en: 'Thermometer noise' },
        choix: [0.1, 0.2, 0.5].map((valeur) => ({ valeur, nom: { fr: `${String(valeur).replace('.', ',')} °C`, en: `${valeur} °C` } })),
        defaut: 0.2,
      },
      pas: {
        nom: { fr: 'Temps entre deux relevés', en: 'Time between readings' },
        choix: [
          { valeur: 3, nom: { fr: '3 heures', en: '3 hours' } },
          { valeur: 1, nom: { fr: '1 heure', en: '1 hour' } },
          { valeur: 0.25, nom: { fr: '15 minutes', en: '15 minutes' } },
        ],
        defaut: 3,
      },
    },
    prediction: {
      question: {
        fr: 'Usure de 5 W par jour, bruit de 0,2 °C, un relevé toutes les 3 heures. On passe à un relevé toutes les 15 minutes : douze fois plus. Que devient le délai médian de l’alarme ?',
        en: 'Wear of 5 W a day, noise of 0.2 °C, one reading every 3 hours. We change to one reading every 15 minutes: twelve times more. What happens to the median delay of the alarm?',
      },
      choix: [
        { fr: 'Il tombe à quelques jours', en: 'It drops to a few days' },
        { fr: 'Il est divisé par deux', en: 'It is halved' },
        { fr: 'Il change à peine', en: 'It hardly changes' },
      ],
      bonne: 2,
      essai: { usure: 5, bruit: 0.2, pas: 0.25 },
      consigne: { fr: 'Vérifie : lis le délai médian à 3 heures, puis choisis 15 minutes et va au bout de l’hiver.', en: 'Check it: read the median delay at 3 hours, then choose 15 minutes and play to the end of winter.' },
      explication: {
        fr: 'Il change à peine : 18 jours avec un relevé toutes les 3 heures, 19 avec un relevé toutes les 15 minutes. Chaque nuit devient pourtant plus précise : 38 W au lieu de 61. Mais l’alarme attend que 80 W aient disparu, et à 5 W par jour, cela prend 16 jours. Les relevés serrés servent à autre chose. Choisis « rien » et 0,5 °C de bruit : les fausses alarmes passent de 58 hivers sur 60 à 3.',
        en: 'It hardly changes: 18 days with one reading every 3 hours, 19 with one every 15 minutes. Yet each night becomes more precise: 38 W instead of 61. But the alarm waits until 80 W have gone, and at 5 W a day, that takes 16 days. Frequent readings help with something else. Choose “nothing” and 0.5 °C of noise: false alarms go from 58 winters out of 60 to 3.',
      },
    },
    calculer: (v, langue) => calculer(v['usure']!, v['bruit']!, v['pas']!, langue),
  },
};
export default definitions;
