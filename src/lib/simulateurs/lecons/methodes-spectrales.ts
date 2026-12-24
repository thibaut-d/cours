import type { Point } from '../calculs.ts';
import type { Dessin, Serie } from '../dessin.ts';
import { choix, nombre, type Definition } from '../types.ts';

type Langue = 'fr' | 'en';

// Trois formes posées sur un anneau d’un mètre, leur sommet à 0,47 m. Chacune rend sa valeur et sa pente exacte (par mètre).
export type Forme = (x: number) => [number, number];
const ecart = (x: number) => { const d = x - 0.47 + 0.5; return d - Math.floor(d) - 0.5; };
export const goutte: Forme = (x) => {
  let [u, p] = [0, 0];
  for (let q = -2; q <= 2; q++) {
    const d = ecart(x) - q, g = Math.exp((-d * d) / (2 * 0.075 ** 2));
    u += g;
    p -= (d / 0.075 ** 2) * g;
  }
  return [u, p];
};
export const raccord: Forme = (x) => {
  const t = (Math.PI * ecart(x)) / 0.49, c = Math.cos(t);
  return Math.abs(t) < Math.PI / 2 ? [c ** 4, ((-4 * Math.PI) / 0.49) * Math.sin(t) * c ** 3] : [0, 0];
};
export const triangle: Forme = (x) => {
  const d = ecart(x);
  return Math.abs(d) < 0.18 ? [1 - Math.abs(d) / 0.18, -Math.sign(d) / 0.18] : [0, 0];
};
export const FORMES: Forme[] = [goutte, raccord, triangle];
/** Plus grande pente de chaque forme : e^(−1/2)/s ; 4π/w · (3√3/16) ; 1/0,18. */
const RAIDE = [Math.exp(-0.5) / 0.075, ((4 * Math.PI) / 0.49) * ((3 * Math.sqrt(3)) / 16), 1 / 0.18];

const points = (N: number) => Array.from({ length: N }, (_, m) => m / N);
/**
 * Pente par sinusoïdes, sans transformée : multiplier chaque dose par i2πk, avec la case N/2 mise à zéro, revient à peser
 * tous les autres points par π (−1)^d / tan(πd/N), où d est leur distance en cases. Les deux voisins à la même distance
 * ont des poids opposés : on prend leur différence, ce qui limite l’arrondi.
 */
export function penteSpectrale(u: number[]): number[] {
  const N = u.length, poids = Array.from({ length: N / 2 }, (_, d) => (d ? ((d % 2 ? -1 : 1) * Math.PI) / Math.tan((Math.PI * d) / N) : 0));
  return u.map((_, j) => {
    let s = 0;
    for (let d = 1; d < N / 2; d++) s += poids[d]! * (u[(j - d + N) % N]! - u[(j + d) % N]!);
    return s;
  });
}
export const penteCentree = (u: number[]) => u.map((_, j) => ((u[(j + 1) % u.length]! - u[(j - 1 + u.length) % u.length]!) * u.length) / 2);
/** Plus grande erreur de pente aux N points, en part de la plus grande pente de la forme. */
export function erreur(methode: (u: number[]) => number[], forme: number, N: number): number {
  const vrai = points(N).map(FORMES[forme]!), calcul = methode(vrai.map((v) => v[0]));
  return Math.max(...calcul.map((p, j) => Math.abs(p - vrai[j]![1]))) / RAIDE[forme]!;
}

/** Sous ce seuil, l’arrondi de la machine commande : on ne donne qu’une borne. */
export const SOL = 1e-13;
const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const puissance = (e: number) => `10⁻${[...String(-e)].map((c) => EXP[Number(c)]).join('')}`;
/** Une erreur en mots : un pourcentage tant qu’il se lit, une puissance de dix ensuite. */
export function ecrire(e: number, l: Langue): string {
  if (e < SOL) return `${l === 'fr' ? 'moins de' : 'less than'} ${puissance(-13)}`;
  if (e >= 1e-4) return `${nombre(100 * e, l, e >= 0.1 ? 0 : e >= 1e-3 ? 2 : 3)}${l === 'fr' ? ' ' : ''}%`;
  const k = Math.floor(Math.log10(e));
  return `${nombre(e / 10 ** k, l, 0)} × ${puissance(k)}`;
}

const NOMBRES = [16, 32, 64, 128];
const NOMS = { fr: ['goutte', 'bosse coupée', 'triangle'], en: ['drop', 'cut bump', 'triangle'] };

const definitions: Record<string, Definition> = {
  'forme-et-erreur-de-pente': {
    titre: { fr: 'Trois formes, une même méthode', en: 'Three shapes, one method' },
    reglages: {
      forme: { nom: { fr: 'Forme', en: 'Shape' }, choix: [0, 1, 2].map((valeur) => ({ valeur, nom: { fr: NOMS.fr[valeur]!, en: NOMS.en[valeur]! } })), defaut: 0 },
      N: { nom: { fr: 'Nombre de points', en: 'Number of points' }, choix: choix(NOMBRES, ''), defaut: 16 },
      voir: {
        nom: { fr: 'Montrer', en: 'Show' },
        choix: [{ valeur: 0, nom: { fr: 'la forme', en: 'the shape' } }, { valeur: 1, nom: { fr: 'l’erreur', en: 'the error' } }],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'La bosse coupée ressemble beaucoup à la goutte. De 32 à 64 points, par combien l’erreur de sa pente, calculée par sinusoïdes, est-elle divisée ?',
        en: 'The cut bump looks very much like the drop. From 32 to 64 points, by how much is the error in its slope, computed with sinusoids, divided?',
      },
      choix: [
        { fr: 'Par un million au moins', en: 'By a million at least' },
        { fr: 'Par 9 environ', en: 'By about 9' },
        { fr: 'Elle ne baisse pas', en: 'It does not go down' },
      ],
      bonne: 1,
      essai: { forme: 1, N: 64, voir: 1 },
      consigne: { fr: 'Choisis la bosse coupée, 64 points, et montre l’erreur.', en: 'Choose the cut bump, 64 points, and show the error.' },
      explication: {
        fr: 'L’erreur est divisée par 9,3 seulement. L’œil ne voit presque pas de différence avec la goutte, le calcul si : cette bosse s’arrête net à ses deux pieds. Le raccord y est doux, mais pas parfait. Le dernier chapitre explique pourquoi cela suffit. Essaie ensuite la goutte, puis le triangle.',
        en: 'The error is divided by only 9.3. The eye sees almost no difference from the drop, but the calculation does: this bump stops dead at its two feet. The join there is gentle, but not perfect. The last chapter explains why this is enough. Then try the drop, and the triangle.',
      },
    },
    calculer: (v, langue) => {
      const forme = v['forme']!, N = v['N']!, fr = langue === 'fr';
      const [sin, cen] = [erreur(penteSpectrale, forme, N), erreur(penteCentree, forme, N)];
      let dessin: Dessin;
      if (v['voir']) {
        const vus = NOMBRES.filter((n) => n <= N);
        const suite = (m: typeof penteCentree): Point[] => vus.map((n) => ({ x: n, y: Math.max(SOL, erreur(m, forme, n)) }));
        dessin = {
          x: { min: 10, max: 1000, pas: 1, nom: fr ? 'nombre de points' : 'number of points', log: true },
          y: { min: 1e-14, max: 10, pas: 3, nom: fr ? 'erreur / plus grande pente' : 'error / steepest slope', log: true },
          series: [
            { nom: fr ? 'différences centrées' : 'centred differences', genre: 'second', points: suite(penteCentree) },
            { nom: fr ? 'sinusoïdes' : 'sinusoids', genre: 'calcul', points: suite(penteSpectrale) },
          ],
        };
      } else {
        const courbe = (f: Forme) => points(200).concat(1).map((x) => ({ x: 100 * x, y: f(x)[0] }));
        const series: Serie[] = [{ nom: NOMS[langue][forme]!, genre: 'second', points: courbe(FORMES[forme]!) }];
        if (forme) series.push({ nom: fr ? 'goutte, pour comparer' : 'drop, for comparison', genre: 'reference', points: courbe(goutte) });
        series.push({ nom: `${N} points`, genre: 'points', points: points(N).map((x) => ({ x: 100 * x, y: FORMES[forme]!(x)[0] })) });
        dessin = { x: { min: 0, max: 100, pas: 25, nom: fr ? 'place sur l’anneau (cm)' : 'position on the ring (cm)' }, y: { min: 0, max: 1.1, pas: 0.5, nom: fr ? 'encre (g/L)' : 'ink (g/L)' }, series };
      }
      let suite = '';
      if (v['voir'] && N > 16) {
        const avant = erreur(penteSpectrale, forme, N / 2), r = avant / sin;
        const passe = fr ? ` De ${N / 2} à ${N} points, ` : ` From ${N / 2} to ${N} points, `;
        if (avant < SOL) suite = fr ? `${passe}rien à gagner : l’arrondi de la machine commande.` : `${passe}nothing to gain: machine rounding takes over.`;
        else if (sin < SOL) suite = fr ? `${passe}elle touche l’arrondi de la machine.` : `${passe}it reaches machine rounding.`;
        else if (r > 1e6) suite = fr ? `${passe}elle est divisée par plus d’un milliard.` : `${passe}it is divided by more than a billion.`;
        else if (r > 2) suite = fr ? `${passe}elle est divisée par ${nombre(r, langue)}.` : `${passe}it is divided by ${nombre(r, langue)}.`;
        else suite = fr ? `${passe}elle passe de ${ecrire(avant, langue)} à ${ecrire(sin, langue)}.` : `${passe}it goes from ${ecrire(avant, langue)} to ${ecrire(sin, langue)}.`;
      }
      const nom = NOMS[langue][forme]!;
      return {
        images: 1,
        dessin: () => dessin,
        instant: () => (fr ? `Forme : ${nom}. ${N} points sur l’anneau.` : `Shape: ${nom}. ${N} points on the ring.`),
        bilan: fr
          ? `Erreur de pente, en part de la plus grande pente. Sinusoïdes : ${ecrire(sin, langue)}. Différences centrées : ${ecrire(cen, langue)}.${suite && suite.replace('elle', 'celle des sinusoïdes')}`
          : `Error in the slope, as a share of the steepest slope. Sinusoids: ${ecrire(sin, langue)}. Centred differences: ${ecrire(cen, langue)}.${suite && suite.replace(/ it /, ' the sinusoid error ')}`,
      };
    },
  },
};
export default definitions;
