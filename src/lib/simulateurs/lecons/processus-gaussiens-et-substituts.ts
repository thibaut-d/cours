import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Bruit du moteur avant le silencieux, inventé, en dB, à 100, 200 et 300 Hz. */
export const NIVEAUX = [98, 100, 92];
const CELERITE = 500; // m/s, gaz chaud
/**
 * Bruit à la sortie, en dB, d’une chambre de x cm, dix fois plus large en section que le tuyau (formule des ondes planes).
 * Un calcul immédiat, joué dans la leçon comme s’il durait une nuit.
 */
export const nuit = (x: number) =>
  10 * Math.log10(NIVEAUX.reduce((s, n, i) => s + 10 ** (n / 10) / (1 + 0.25 * 9.9 ** 2 * Math.sin((2 * Math.PI * 100 * (i + 1) * x) / 100 / CELERITE) ** 2), 0));

/** Ressemblance de deux nuits, selon leur distance comptée en longueurs du noyau. */
export const RHO = {
  se: (d: number) => Math.exp((-d * d) / 2),
  m52: (d: number) => {
    const q = Math.sqrt(5) * Math.abs(d);
    return (1 + q + (q * q) / 3) * Math.exp(-q);
  },
  m12: (d: number) => Math.exp(-Math.abs(d)),
};
export function cholesky(K: number[][]): number[][] {
  const G = K.map((l) => l.map(() => 0));
  for (let i = 0; i < K.length; i++)
    for (let j = 0; j <= i; j++) {
      let s = K[i]![j]!;
      for (let k = 0; k < j; k++) s -= G[i]![k]! * G[j]![k]!;
      G[i]![j] = i === j ? Math.sqrt(s) : s / G[j]![j]!;
    }
  return G;
}
const descente = (G: number[][], b: number[]) => {
  const w: number[] = [];
  G.forEach((l, i) => w.push((b[i]! - w.reduce((s, v, k) => s + v * l[k]!, 0)) / l[i]!));
  return w;
};
export type Noyau = { l: number; u0?: number; m0?: number; rho?: (d: number) => number; pepite?: number };
/** Moyenne m₁ et écart type u₁, a posteriori, aux endroits `ou`. */
export function processus(x: number[], y: number[], ou: number[], { l, u0 = 3, m0 = 94, rho = RHO.se, pepite = 0.003 }: Noyau) {
  const k = (a: number, b: number) => u0 * u0 * rho((a - b) / l);
  const G = cholesky(x.map((a, i) => x.map((b, j) => k(a, b) + (i === j ? pepite * pepite : 0))));
  const c = descente(G, y.map((v) => v - m0));
  return ou.map((a) => {
    const w = descente(G, x.map((b) => k(a, b)));
    return { x: a, m: m0 + w.reduce((s, v, i) => s + v * c[i]!, 0), u: Math.sqrt(Math.max(0, u0 * u0 - w.reduce((s, v) => s + v * v, 0))) };
  });
}
const cloche = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** Aire sous la cloche réduite, à gauche de z. */
export function aire(z: number): number {
  if (Math.abs(z) > 6) return z > 0 ? 1 : 0;
  let [terme, somme] = [z, z];
  for (let k = 3; k < 160; k += 2) somme += terme *= (z * z) / k;
  return 0.5 + cloche(z) * somme;
}
/** Amélioration espérée sous la meilleure nuit b. */
export const espere = (m: number, u: number, b: number) => (u < 1e-9 ? Math.max(0, b - m) : Math.max(0, (b - m) * aire((b - m) / u) + u * cloche((b - m) / u)));

export const GRILLE = Array.from({ length: 101 }, (_, i) => 20 + i);
const VRAI = GRILLE.map(nuit);
export const DEPART = [30, 45, 60, 110];
export const LONGUEURS = [5, 10, 20, 30];
export const NUITS = [4, 5, 6];
/** Les `n` premières nuits : quatre choisies d’avance, puis celles que propose le modèle de longueur l. */
export function essai(l: number, n: number) {
  const x = [...DEPART];
  for (;;) {
    const p = processus(x, x.map(nuit), GRILLE, { l });
    const b = Math.min(...x.map(nuit));
    const gains = p.map((q) => (x.includes(q.x) ? -1 : espere(q.m, q.u, b)));
    const j = gains.indexOf(Math.max(...gains));
    if (x.length >= n) {
      const dedans = p.filter((q, i) => Math.abs(q.m - VRAI[i]!) <= 1.96 * q.u + 1e-9).length;
      const flou = p.reduce((a, q) => (q.u > a.u ? q : a));
      return { x, p, b, meilleur: x[x.map(nuit).indexOf(b)]!, gain: gains[j]!, ou: p[j]!, flou, dedans };
    }
    x.push(GRILLE[j]!);
  }
}

function calculer(l: number, n: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const f = (v: number, c = 1) => nombre(v, langue, c);
  const e = essai(l, n);
  const { x: ou, m, u } = e.ou;
  const [marge, vrai] = [1.96 * u, nuit(ou)];
  const [bas, haut] = [m - marge, m + marge];
  const [serre, minuscule] = [marge < 0.3, marge < 0.01]; // bande plus fine que l’arrondi au dixième
  const dedans = Math.abs(vrai - m) <= marge + 1e-9;
  const part = Math.round((100 * e.dedans) / 101);
  const phrases = fr
    ? [
        `Prochain essai : ${ou} cm, à ${Math.abs(ou - e.meilleur)} cm de la meilleure nuit (${e.meilleur} cm, ${f(e.b)} dB).`,
        minuscule
          ? `Le modèle y attend ${f(m, 2)} dB, et se croit sûr à moins de 0,01 dB, à 95 %.`
          : `Le modèle y attend ${f(m, serre ? 2 : 1)} dB, avec une bande à 95 % de ${f(bas, serre ? 2 : 1)} à ${f(haut, serre ? 2 : 1)} dB.`,
        e.gain < 0.01 ? 'Il n’espère presque plus rien gagner : moins de 0,01 dB.' : `Gain espéré : ${f(e.gain, 2)} dB.`,
        `Le doute est le plus grand à ${e.flou.x} cm.`,
        `La vraie courbe vaut ${f(vrai, serre ? 2 : 1)} dB à cet endroit${minuscule ? '' : dedans ? ' : dans la bande' : ' : hors de la bande'}.`,
        `La bande contient ${part} % des 101 longueurs.`,
      ]
    : [
        `Next run: ${ou} cm, ${Math.abs(ou - e.meilleur)} cm from the best night (${e.meilleur} cm, ${f(e.b)} dB).`,
        minuscule
          ? `The model expects ${f(m, 2)} dB there, and feels sure to within 0.01 dB, at 95%.`
          : `The model expects ${f(m, serre ? 2 : 1)} dB there, with a 95% band from ${f(bas, serre ? 2 : 1)} to ${f(haut, serre ? 2 : 1)} dB.`,
        e.gain < 0.01 ? 'It hopes to gain almost nothing more: less than 0.01 dB.' : `Expected gain: ${f(e.gain, 2)} dB.`,
        `The doubt is greatest at ${e.flou.x} cm.`,
        `The true curve is ${f(vrai, serre ? 2 : 1)} dB at that length${minuscule ? '' : dedans ? ': inside the band' : ': outside the band'}.`,
        `The band contains ${part}% of the 101 lengths.`,
      ];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 20, max: 120, pas: 20, nom: fr ? 'longueur de la chambre (cm)' : 'chamber length (cm)' },
      y: { min: 86, max: 102, pas: 2, nom: fr ? 'bruit (dB)' : 'noise (dB)' },
      series: [
        { nom: fr ? 'bande à 95 %' : '95% band', genre: 'aire', points: [...e.p.map((q) => ({ x: q.x, y: q.m + 1.96 * q.u })), ...[...e.p].reverse().map((q) => ({ x: q.x, y: q.m - 1.96 * q.u }))] },
        { nom: fr ? 'vraie courbe, inconnue en pratique' : 'true curve, unknown in practice', genre: 'reference', points: GRILLE.map((a, i) => ({ x: a, y: VRAI[i]! })) },
        { nom: fr ? 'moyenne du modèle' : 'model mean', genre: 'second', points: e.p.map((q) => ({ x: q.x, y: q.m })) },
        { nom: fr ? 'nuits calculées' : 'computed nights', genre: 'points', points: e.x.map((a) => ({ x: a, y: nuit(a) })) },
        { nom: fr ? 'prochain essai' : 'next run', genre: 'fleches', points: [{ x: ou, y: 86 }, { x: ou, y: Math.max(87.5, m - 0.3) }] },
      ],
    }),
    instant: () => (fr ? `${n} nuits calculées ; le modèle propose ${ou} cm.` : `${n} computed nights; the model suggests ${ou} cm.`),
    bilan: phrases.join(' '),
  };
}

const definitions: Record<string, Definition> = {
  'prochaine-nuit': {
    titre: { fr: 'Où passer la prochaine nuit ?', en: 'Where should the next night go?' },
    reglages: {
      l: { nom: { fr: 'Longueur du noyau ℓ', en: 'Kernel length ℓ' }, choix: choix(LONGUEURS, 'cm'), defaut: 10 },
      n: { nom: { fr: 'Nuits déjà calculées', en: 'Nights already computed' }, choix: choix(NUITS, ''), defaut: 4 },
    },
    prediction: {
      question: {
        fr: 'Quatre nuits : 30, 45, 60 et 110 cm. La meilleure est à 60 cm. Avec ℓ = 10 cm, le modèle propose 54 cm, tout près d’elle. On double la longueur : ℓ = 20 cm. Où ira la prochaine nuit ?',
        en: 'Four nights: 30, 45, 60 and 110 cm. The best is at 60 cm. With ℓ = 10 cm, the model suggests 54 cm, right next to it. We double the length: ℓ = 20 cm. Where will the next night go?',
      },
      choix: [
        { fr: 'Encore à moins de 10 cm de la meilleure nuit', en: 'Again within 10 cm of the best night' },
        { fr: 'Dans le grand trou, mais du côté de la meilleure nuit', en: 'In the big gap, but on the side of the best night' },
        { fr: 'Vers le milieu du grand trou, là où le doute est le plus grand', en: 'Near the middle of the big gap, where the doubt is greatest' },
      ],
      bonne: 1,
      essai: { l: 20, n: 4 },
      consigne: { fr: 'Vérifie : choisis ℓ = 20 cm et garde 4 nuits.', en: 'Check it: choose ℓ = 20 cm and keep 4 nights.' },
      explication: {
        fr: '77 cm. Avec ℓ = 20 cm, le modèle se croit bien renseigné autour de 60 cm : il n’y a presque plus rien à y gagner. Le doute est le plus grand à 88 cm, mais la moyenne y est moins bonne. 77 cm est un compromis entre une bonne moyenne et un grand doute. Essaie ensuite ℓ = 30 cm : la bande du trou se resserre, et le modèle revient à 65 cm, tout près de la meilleure nuit.',
        en: '77 cm. With ℓ = 20 cm, the model thinks it knows the area around 60 cm well: there is almost nothing left to gain there. The doubt is greatest at 88 cm, but the mean is less good there. 77 cm is a compromise between a good mean and a large doubt. Then try ℓ = 30 cm: the band in the gap tightens, and the model goes back to 65 cm, very close to the best night.',
      },
    },
    calculer: (v, langue) => calculer(v['l']!, v['n']!, langue),
  },
};
export default definitions;
