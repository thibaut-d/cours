import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { sobol } from './reduire-la-variance.ts';

/** Sortie des « trois boutons » : x₁ agit seule, x₂ et x₃ n’agissent qu’ensemble. x₂ et x₃ vont de −1 à 1, x₁ de −e à e. */
export const sortie = (x: readonly number[], k: number) => x[0]! + k * x[1]! * x[2]!;
/** Parts exactes de la variance : x₁ seule, puis le couple x₂ et x₃. Entrées indépendantes, à égalité sur leur étendue. */
export function parts(k: number, e: number) {
  const [seule, couple] = [(e * e) / 3, (k * k) / 9];
  return { seule: seule / (seule + couple), couple: couple / (seule + couple) };
}
/** 256 points bien répartis (suite de Sobol, décalée d’un demi-intervalle), toujours les mêmes. */
export const essais = (e: number) => sobol(256).map((p) => p.map((v, j) => (2 * (v / 2 ** 32 + 1 / 512) - 1) * (j === 0 ? e : 1)));
export const TRANCHES = 8;
/** Moyenne de la sortie dans chaque tranche de l’entrée montrée (0, 1 ou 2). */
export function moyennes(k: number, e: number, entree: number) {
  const demi = entree === 0 ? e : 1;
  const l = essais(e);
  return Array.from({ length: TRANCHES }, (_, t) => {
    const dedans = l.filter((x) => Math.min(TRANCHES - 1, Math.floor(((x[entree]! + demi) / (2 * demi)) * TRANCHES)) === t);
    return { x: -demi + ((2 * t + 1) * demi) / TRANCHES, y: dedans.reduce((s, x) => s + sortie(x, k), 0) / dedans.length };
  });
}

const INDICES = ['x₁', 'x₂', 'x₃'];
function montrer(k: number, e: number, entree: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const nom = INDICES[entree]!, demi = entree === 0 ? e : 1;
  const m = moyennes(k, e, entree), p = parts(k, e);
  const ys = m.map((v) => v.y);
  const f = (v: number, c = 1) => nombre(v, langue, c);
  const pc = (v: number) => (fr ? `${f(100 * v, 0)} %` : `${f(100 * v, 0)}%`);
  const texte = fr
    ? `y = x₁ + ${k} · x₂ · x₃, avec x₁ entre ${f(-e)} et ${f(e)}. Entrée montrée : ${nom}. Moyennes par tranche : de ${f(Math.min(...ys))} à ${f(Math.max(...ys))}. Variance de y : ${pc(p.seule)} par x₁ seule, ${pc(p.couple)} par le couple x₂ et x₃.`
    : `y = x₁ + ${k} · x₂ · x₃, with x₁ between ${f(-e)} and ${f(e)}. Input shown: ${nom}. Means per slice: from ${f(Math.min(...ys))} to ${f(Math.max(...ys))}. Variance of y: ${pc(p.seule)} from x₁ alone, ${pc(p.couple)} from the pair x₂ and x₃.`;
  return {
    images: 1,
    dessin: () => ({
      x: { min: -demi, max: demi, pas: demi / 2, nom: fr ? `entrée ${nom}` : `input ${nom}` },
      y: { min: -5, max: 5, pas: 1, nom: fr ? 'sortie y' : 'output y' },
      series: [
        { nom: fr ? 'une simulation' : 'one simulation', genre: 'points', points: essais(e).map((x) => ({ x: x[entree]!, y: sortie(x, k) })) },
        { nom: fr ? 'moyenne par tranche' : 'mean per slice', genre: 'second', points: m },
      ],
    }),
    instant: () => texte,
    bilan: texte,
  };
}

const definitions: Record<string, Definition> = {
  'trois-boutons': {
    titre: { fr: 'Trois boutons', en: 'Three knobs' },
    reglages: {
      k: { nom: { fr: 'Interaction k', en: 'Interaction k' }, choix: choix([0, 1, 2, 3], ''), defaut: 1 },
      entree: { nom: { fr: 'Entrée montrée', en: 'Input shown' }, choix: INDICES.map((n, valeur) => ({ valeur, nom: { fr: n, en: n } })), defaut: 0 },
      etendue: { nom: { fr: 'Étendue de x₁ : ±', en: 'Range of x₁: ±' }, choix: choix([0.5, 1, 2], ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Garde x₁ entre −1 et 1, et pousse l’interaction k à 3. Qui est responsable de la plus grande part de la variance de y ?',
        en: 'Keep x₁ between −1 and 1, and push the interaction k to 3. What is responsible for the largest share of the variance of y?',
      },
      choix: [
        { fr: 'x₁ : elle seule a une pente au centre', en: 'x₁: it alone has a slope at the centre' },
        { fr: 'Le couple x₂ et x₃', en: 'The pair x₂ and x₃' },
        { fr: 'x₁ et le couple, à parts égales', en: 'x₁ and the pair, in equal shares' },
      ],
      bonne: 1,
      essai: { k: 3, entree: 1, etendue: 1 },
      consigne: { fr: 'Vérifie : mets k à 3, garde l’étendue à 1, montre x₁, puis finis par x₂.', en: 'Check it: set k to 3, keep the range at 1, show x₁, then finish with x₂.' },
      explication: {
        fr: 'Le couple : 75 %, contre 25 % pour x₁. Pourtant la ligne des moyennes par tranche de x₂ est presque plate. Regarde plutôt le nuage : étroit au milieu, large aux deux bords. x₂ ne déplace pas la moyenne, elle change l’effet de x₃. Mets maintenant l’étendue de x₁ à 2 : x₁ repasse devant, avec 57 %. Le classement dépend donc aussi de l’étendue de chaque entrée.',
        en: 'The pair: 75%, against 25% for x₁. Yet the line of means per slice of x₂ is almost flat. Look at the cloud instead: narrow in the middle, wide at both ends. x₂ does not move the mean, it changes the effect of x₃. Now set the range of x₁ to 2: x₁ goes back in front, with 57%. So the ranking also depends on the range of each input.',
      },
    },
    calculer: (v, langue) => montrer(v['k']!, v['etendue']!, v['entree']!, langue),
  },
};
export default definitions;
