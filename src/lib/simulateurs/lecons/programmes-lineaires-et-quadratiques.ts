import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

export type Plan = [number, number];
/** Atelier inventé, sans les étagères : heures par chaise (x) et par table (y), gain d’une chaise en euros. */
export const SCIE: Plan = [2, 3];
export const CABINE: Plan = [4, 2];
export const CHAISE = 90;
/** Réglage « sans limite » : une valeur que les heures n’atteignent jamais. */
export const SANS = 0;

export const heures = (h: Plan, [x, y]: Plan) => h[0] * x + h[1] * y;
export const gain = ([x, y]: Plan, table = 115) => CHAISE * x + table * y;

/** Sommets de la zone permise, en tournant depuis (0 ; 0) ; `null` si aucune limite d’heures ne la ferme. */
export function sommets(scie: number, cabine: number): Plan[] | null {
  const limites = [[SCIE, scie], [CABINE, cabine]].filter(([, b]) => b !== SANS) as [Plan, number][];
  if (!limites.length) return null;
  const x = Math.min(...limites.map(([h, b]) => b / h[0]));
  const y = Math.min(...limites.map(([h, b]) => b / h[1]));
  const p: Plan[] = [[0, 0], [x, 0]];
  if (limites.length === 2) {
    const c: Plan = [(3 * cabine - 2 * scie) / 8, (4 * scie - 2 * cabine) / 8];
    if (Math.min(...c) > 1e-9) p.push(c);
  }
  p.push([0, y]);
  return p;
}
/** Gain le plus grand et sommets qui l’atteignent ; `null` si le gain n’a pas de maximum. */
export function meilleurs(table: number, scie: number, cabine: number) {
  const s = sommets(scie, cabine);
  if (!s) return null;
  const g = Math.max(...s.map((p) => gain(p, table)));
  return { gain: g, plans: s.filter((p) => gain(p, table) > g - 1e-6) };
}

const IMAGES = 31;
const LOIN = 6000; // gain visé à la dernière image quand rien n’arrête la droite ; elle reste dans le cadre
function pousser(table: number, scie: number, cabine: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const n = (v: number) => nombre(v, langue, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1);
  const euros = (v: number) => (fr ? `${nombre(v, langue, 0)} €` : `€${nombre(v, langue, 0)}`);
  const point = ([x, y]: Plan) => (fr ? `(${n(x)} ; ${n(y)})` : `(${n(x)}, ${n(y)})`);
  const pieces = ([x, y]: Plan) => (fr ? `${n(x)} chaise${x < 2 ? '' : 's'} et ${n(y)} table${y < 2 ? '' : 's'}` : `${n(x)} chairs and ${n(y)} tables`);
  const zone = sommets(scie, cabine) ?? [[0, 0], [99, 0], [99, 99], [0, 99]] as Plan[];
  const m = meilleurs(table, scie, cabine);
  const but = m ? m.gain : LOIN;
  const cible = m ? m.plans[0]! : [50, (LOIN - 50 * CHAISE) / table] as Plan;
  const vise = (i: number) => (but * i) / (IMAGES - 1);
  // Une droite a·x + b·y = c, tracée bien au-delà du cadre.
  const droite = ([a, b]: Plan, c: number) => [-20, 90].map((x) => ({ x, y: (c - a * x) / b }));
  const usage = (nom: string, h: Plan, b: number, p: Plan) => {
    const u = n(heures(h, p));
    if (fr) return `${nom} : ${u} h${b === SANS ? ', sans limite' : ` sur ${b}`}`;
    return `${nom}: ${u} h${b === SANS ? ', no limit' : ` out of ${b}`}`;
  };
  const decimal = m?.plans.some((p) => p.some((v) => Math.abs(v - Math.round(v)) > 1e-9));
  const rythme = !decimal ? '' : fr ? ' Un nombre à virgule est un rythme moyen, sur plusieurs semaines.' : ' A decimal number is an average rate, over several weeks.';
  let bilan: string;
  if (!m) {
    bilan = fr
      ? 'Rien n’arrête la droite : sans limite d’heures, le gain de ce modèle n’a pas de maximum. Il manque une limite dans l’énoncé.'
      : 'Nothing stops the line: with no limit on hours, the profit in this model has no maximum. A limit is missing from the problem.';
  } else if (m.plans.length > 1) {
    const [a, b] = m.plans.map(point);
    bilan = (fr
      ? `Deux coins à égalité, ${a} et ${b} : ${euros(but)} par semaine. La droite est posée sur tout le bord qui les relie, et chaque plan de ce bord gagne autant.`
      : `Two corners tie, ${a} and ${b}: ${euros(but)} a week. The line lies along the whole edge between them, and every plan on that edge earns the same.`) + rythme;
  } else {
    const p = m.plans[0]!;
    bilan = (fr
      ? `Meilleur plan : ${pieces(p)} par semaine, pour ${euros(but)}. ${usage('Scie', SCIE, scie, p)} ; ${usage('cabine', CABINE, cabine, p).toLowerCase()}.`
      : `Best plan: ${pieces(p)} a week, for ${euros(but)}. ${usage('Saw', SCIE, scie, p)}; ${usage('booth', CABINE, cabine, p)}.`) + rythme;
  }
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: 50, pas: 10, nom: fr ? 'x, chaises par semaine' : 'x, chairs per week' },
      y: { min: 0, max: 45, pas: 10, nom: fr ? 'y, tables par semaine' : 'y, tables per week' },
      series: [
        { nom: fr ? 'plans permis' : 'allowed plans', genre: 'aire', points: zone.map(([x, y]) => ({ x, y })) },
        ...(scie === SANS ? [] : [{ nom: fr ? `limite de la scie, ${scie} h` : `saw limit, ${scie} h`, genre: 'second' as const, points: droite(SCIE, scie) }]),
        ...(cabine === SANS ? [] : [{ nom: fr ? `limite de la cabine, ${cabine} h` : `booth limit, ${cabine} h`, genre: 'reference' as const, points: droite(CABINE, cabine) }]),
        { nom: fr ? 'droite de même gain' : 'equal-profit line', genre: 'calcul', points: droite([CHAISE, table], vise(i)) },
        ...(m ? [{ nom: fr ? 'meilleur plan' : 'best plan', genre: 'points' as const, points: i === IMAGES - 1 ? m.plans.map(([x, y]) => ({ x, y })) : [] }] : []),
      ],
    }),
    instant: (i) => {
      const t = i / (IMAGES - 1);
      const p: Plan = [cible[0] * t, cible[1] * t];
      const tete = fr ? `Gain visé : ${euros(vise(i))}.` : `Target profit: ${euros(vise(i))}.`;
      if (i < IMAGES - 1 || !m) return `${tete} ${fr ? `Un plan permis y arrive, par exemple environ ${point(p)}.` : `An allowed plan reaches it, for example about ${point(p)}.`}`;
      return `${tete} ${fr ? 'Plus loin, la droite ne touche plus aucun plan permis.' : 'Any further and the line no longer touches an allowed plan.'}`;
    },
    bilan,
  };
}

const enHeures = (valeurs: number[]) => valeurs.map((valeur) => ({ valeur, nom: valeur === SANS ? { fr: 'sans limite', en: 'no limit' } : { fr: `${valeur} h`, en: `${valeur} h` } }));
const definitions: Record<string, Definition> = {
  'coin-gagnant': {
    titre: { fr: 'Où la droite de gain s’arrête-t-elle ?', en: 'Where does the profit line stop?' },
    reglages: {
      t: { nom: { fr: 'Gain d’une table', en: 'Profit per table' }, choix: [45, 115, 130, 135, 160].map((valeur) => ({ valeur, nom: { fr: `${valeur} €`, en: `€${valeur}` } })), defaut: 115 },
      s: { nom: { fr: 'Scie, par semaine', en: 'Saw, per week' }, choix: enHeures([40, 60, 90, SANS]), defaut: 60 },
      c: { nom: { fr: 'Cabine, par semaine', en: 'Booth, per week' }, choix: enHeures([80, SANS]), defaut: 80 },
    },
    prediction: {
      question: {
        fr: 'Une chaise rapporte 90 €, une table 115 €. La scie a 60 h, la cabine 80 h. Le gain d’une table monte de 115 à 130 €. Que devient le meilleur plan ?',
        en: 'A chair earns €90, a table €115. The saw has 60 h, the booth 80 h. The profit per table rises from €115 to €130. What happens to the best plan?',
      },
      choix: [
        { fr: 'Un peu plus de tables, un peu moins de chaises', en: 'A few more tables, a few fewer chairs' },
        { fr: 'Le plan ne change pas du tout', en: 'The plan does not change at all' },
        { fr: 'On ne fait plus que des tables', en: 'Only tables are made' },
      ],
      bonne: 1,
      essai: { t: 130, s: 60, c: 80 },
      consigne: { fr: 'Regarde le plan à 115 €. Puis choisis 130 €, garde 60 h et 80 h, et pousse la droite jusqu’au bout.', en: 'Look at the plan at €115. Then choose €130, keep 60 h and 80 h, and push the line to the end.' },
      explication: {
        fr: 'À 115 € comme à 130 €, la droite quitte la zone au même coin : 15 chaises et 10 tables. Seul le gain change, de 2 500 à 2 650 €. La droite a tourné un peu, mais pas assez pour changer de coin. À 135 €, deux coins sont à égalité. À 160 €, le plan saute : 20 tables et aucune chaise.',
        en: 'At €115 and at €130, the line leaves the zone at the same corner: 15 chairs and 10 tables. Only the profit changes, from €2,500 to €2,650. The line has turned a little, but not enough to change corner. At €135, two corners tie. At €160, the plan jumps: 20 tables and no chairs.',
      },
    },
    calculer: (v, langue) => pousser(v['t']!, v['s']!, v['c']!, langue),
  },
};
export default definitions;
