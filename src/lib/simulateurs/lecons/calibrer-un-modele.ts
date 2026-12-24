import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

/** Bruit des 80 relevés, en °C : tirage normal d’écart type 0,2, graine 2026, écrit d’avance (le même que dans le script Python). */
export const BRUIT = [-0.16, 0.05, -0.38, 0.28, 0.13, -0.06, -0.06, 0.06, -0.05, -0.05, 0.14, 0.1, -0.01, -0.02, 0.03, -0.12, -0.08, 0.11, -0.03, -0.27, -0.1, 0.13, -0.05, -0.03, 0.13, 0.36, -0.14, 0.27, -0.25, 0.03, -0.23, 0.27, 0.17, 0.23, -0.18, 0.14, -0.1, -0.09, 0.1, 0.18, 0.04, -0.13, -0.17, 0.29, 0.12, 0.14, 0.44, -0.16, 0.51, 0.63, 0.32, 0.17, -0.13, 0.2, -0.09, 0, -0.06, 0.06, 0.26, -0.11, -0.2, -0.2, -0.19, -0.29, -0.18, 0.26, -0.12, 0.05, -0.24, 0.03, -0.35, -0.14, 0.45, -0.12, 0.22, 0.09, -0.03, -0.13, 0.26, -0.04];
export const SIGMA = 0.2;
/** C/G de la réalité fabriquée, en heures : toute la chaleur de la pièce, divisée par ses pertes. */
export const CG = 10;

/** Constantes de temps lente et rapide de la pièce à deux capacités, et poids de la lente. `a` : part rapide de C ; `q` : échange H divisé par G. */
export function constantes(q: number, tau = CG, a = 0.5) {
  const [A, B, D] = [(1 + q) / (a * tau), q / (a * tau), q / ((1 - a) * tau)];
  const [m, d] = [(A + D) / 2, Math.sqrt(((A - D) / 2) ** 2 + B * D)];
  return { lente: 1 / (m - d), rapide: 1 / (m + d), poids: (m + d - 1 / (a * tau)) / (2 * d) };
}
/** Température de l’air après t heures. H = 0 veut dire ici « pas de retard » : le modèle à une capacité est alors exact. */
export function air(t: number, H = 150, tau = CG, a = 0.5): number {
  if (!H) return 5 + 15 * Math.exp(-t / tau);
  const { lente, rapide, poids } = constantes(H / 40, tau, a);
  return 5 + 15 * (poids * Math.exp(-t / lente) + (1 - poids) * Math.exp(-t / rapide));
}

/** Ce qu’on suppose de l’écart de modèle : 0, interdit ; 1, libre ; 2, physique. Écart type a priori à l’heure t, en °C. */
export const taille = (genre: number, t: number, u0 = 1) => (genre === 0 ? 0 : genre === 1 ? u0 : u0 * (t / 4) * Math.exp(1 - t / 4));
export const noyau = (genre: number, s: number, t: number, u0 = 1) => taille(genre, s, u0) * taille(genre, t, u0) * Math.exp(-((s - t) ** 2) / 18);

const PAS = 0.05;
export const TAUS = Array.from({ length: 761 }, (_, i) => 2 + i * PAS);

function cholesky(K: number[][]): number[][] {
  const G = K.map((l) => l.map(() => 0));
  for (let i = 0; i < K.length; i++)
    for (let j = 0; j <= i; j++) {
      let s = K[i]![j]!;
      for (let k = 0; k < j; k++) s -= G[i]![k]! * G[j]![k]!;
      G[i]![j] = i === j ? Math.sqrt(s) : s / G[j]![j]!;
    }
  return G;
}
function descente(G: number[][], b: number[]): number[] {
  const w: number[] = [];
  for (let i = 0; i < b.length; i++) {
    let s = b[i]!;
    for (let k = 0; k < i; k++) s -= G[i]![k]! * w[k]!;
    w.push(s / G[i]![i]!);
  }
  return w;
}
const montee = (G: number[][], b: number[]): number[] => {
  const w = b.map(() => 0);
  for (let i = b.length - 1; i >= 0; i--) {
    let s = b[i]!;
    for (let k = i + 1; k < b.length; k++) s -= G[k]![i]! * w[k]!;
    w[i] = s / G[i]![i]!;
  }
  return w;
};
const covariance = (t: number[], genre: number, u0: number) => t.map((a, i) => t.map((b, j) => noyau(genre, a, b, u0) + (i === j ? SIGMA ** 2 : 0)));
const modele = (t: number, tau: number) => 5 + 15 * Math.exp(-t / tau);

function quantiles(poids: number[]): [number, number, number] {
  const c = [0];
  for (let i = 1; i < poids.length; i++) c.push(c[i - 1]! + (poids[i]! + poids[i - 1]!) / 2);
  const total = c[c.length - 1]!;
  const q = (p: number) => {
    const i = c.findIndex((v) => v >= p * total);
    return TAUS[i - 1]! + (PAS * (p * total - c[i - 1]!)) / (c[i]! - c[i - 1]!);
  };
  return [q(0.025), q(0.5), q(0.975)];
}

export const heures = (D: number) => Array.from({ length: Math.round(2 * D) }, (_, i) => (i + 1) / 2);
export const releves = (D: number, H = 150) => heures(D).map((t, i) => Math.round(100 * (air(t, H) + BRUIT[i]!)) / 100);

/**
 * Loi de τ après chaque durée d’écoute (un relevé par demi-heure) : 2,5 %, milieu, 97,5 %. Le début du facteur de Cholesky
 * est celui des premiers relevés : une seule factorisation sert à toutes les durées.
 */
export function lois(H: number, genre: number, durees: number[]) {
  const t = heures(Math.max(...durees));
  const G = cholesky(covariance(t, genre, 1));
  const y = releves(Math.max(...durees), H);
  const sommes = TAUS.map((tau) => {
    let s = 0;
    return descente(G, t.map((v, i) => y[i]! - modele(v, tau))).map((w) => (s += w * w));
  });
  return durees.map((D) => {
    const S = sommes.map((s) => s[2 * D - 1]!);
    const bas = Math.min(...S);
    return { D, q: quantiles(S.map((s) => Math.exp((bas - s) / 2))) };
  });
}

/** Loi de τ et prévision de la vraie température, pour les relevés `y` pris aux heures `t`. Sert aux schémas de la leçon. */
export function calibrer(t: number[], y: number[], genre: number, ou: number[], u0 = 1) {
  const G = cholesky(covariance(t, genre, u0));
  const S = TAUS.map((tau) => descente(G, t.map((v, i) => y[i]! - modele(v, tau))).reduce((s, w) => s + w * w, 0));
  const bas = Math.min(...S);
  const brut = S.map((s) => Math.exp((bas - s) / 2));
  const total = brut.reduce((a, b) => a + b, 0);
  const p = brut.map((v) => v / total);
  const prevision = ou.map((x) => {
    const k = t.map((v) => noyau(genre, x, v, u0));
    const w = montee(G, descente(G, k));
    const kk = noyau(genre, x, x, u0) - w.reduce((s, v, i) => s + v * k[i]!, 0);
    const mu = TAUS.map((tau, j) => (p[j]! < 1e-12 ? 0 : modele(x, tau) + w.reduce((s, v, i) => s + v * (y[i]! - modele(t[i]!, tau)), 0)));
    const m = mu.reduce((s, v, j) => s + v * p[j]!, 0);
    return { t: x, m, u: Math.sqrt(Math.max(0, kk + mu.reduce((s, v, j) => s + p[j]! * (v - m) ** 2, 0))) };
  });
  return { q: quantiles(brut), p, prevision };
}

const DUREES = Array.from({ length: 36 }, (_, i) => 5 + i);

function calculer(H: number, genre: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const l = lois(H, genre, DUREES);
  const f = (v: number) => nombre(v, langue);
  const lente = H ? constantes(H / 40).lente : CG;
  const [dix, fin] = [l[5]!.q, l[35]!.q];
  const de = (q: number[]) => (fr ? `de ${f(q[0]!)} à ${f(q[2]!)} h` : `from ${f(q[0]!)} to ${f(q[2]!)} h`);
  const place = (v: number) => {
    const o = fin[0] > v ? 1 : fin[2] < v ? -1 : 0;
    return fr ? ['tout l’intervalle est en dessous', 'dans l’intervalle', 'tout l’intervalle est au-dessus'][o + 1]! : ['the whole interval is below it', 'inside the interval', 'the whole interval is above it'][o + 1]!;
  };
  const phrases = fr
    ? [
        `Après 10 h d’écoute, τ va ${de(dix)}, à 95 %.`,
        `Après 40 h, ${de(fin)}.`,
        `À 40 h, C/G = 10,0 h : ${place(CG)}.`,
        H ? `Pente lente, ${f(lente)} h : ${place(lente)}.` : 'Sans défaut, la pente lente et C/G sont la même valeur.',
      ]
    : [
        `After listening for 10 h, τ goes ${de(dix)}, at 95%.`,
        `After 40 h, ${de(fin)}.`,
        `At 40 h, C/G = 10.0 h: ${place(CG)}.`,
        H ? `Slow slope, ${f(lente)} h: ${place(lente)}.` : 'With no defect, the slow slope and C/G are the same value.',
      ];
  const bord = (v: number) => [{ x: 5, y: v }, { x: 40, y: v }];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 5, max: 40, pas: 5, nom: fr ? 'durée d’écoute (h)' : 'listening time (h)' },
      y: { min: 4, max: 20, pas: 2, nom: fr ? 'constante de temps τ (h)' : 'time constant τ (h)' },
      series: [
        { nom: fr ? 'intervalle à 95 % de τ' : '95% interval for τ', genre: 'aire', points: [...l.map((v) => ({ x: v.D, y: v.q[2] })), ...[...l].reverse().map((v) => ({ x: v.D, y: v.q[0] }))] },
        { nom: fr ? 'milieu de la loi' : 'middle of the distribution', genre: 'calcul', points: l.map((v) => ({ x: v.D, y: v.q[1] })) },
        { nom: 'C/G', genre: 'reference', points: bord(CG) },
        ...(H ? [{ nom: fr ? 'pente lente' : 'slow slope', genre: 'second' as const, points: bord(lente) }] : []),
      ],
    }),
    instant: () => (fr ? 'Un relevé par demi-heure ; chaque durée est un nouveau calcul de la loi.' : 'One reading every half hour; each duration is a new calculation of the distribution.'),
    bilan: phrases.join(' '),
  };
}

const definitions: Record<string, Definition> = {
  'parametre-qui-derive': {
    titre: { fr: 'Le paramètre qui dérive', en: 'The drifting parameter' },
    reglages: {
      H: {
        nom: { fr: 'Défaut du modèle : retard des murs', en: 'Model defect: lag of the walls' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun', en: 'none' } },
          { valeur: 150, nom: { fr: 'celui de la leçon', en: 'the one in the lesson' } },
          { valeur: 75, nom: { fr: 'plus fort', en: 'stronger' } },
        ],
        defaut: 150,
      },
      genre: {
        nom: { fr: 'A priori sur l’écart', en: 'Prior on the discrepancy' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun écart permis', en: 'no discrepancy allowed' } },
          { valeur: 1, nom: { fr: 'libre', en: 'free' } },
          { valeur: 2, nom: { fr: 'physique', en: 'physical' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'Au départ, aucun écart n’est permis. Tu choisis l’a priori physique. Après 40 h d’écoute, où sera l’intervalle à 95 % de τ ?',
        en: 'At first, no discrepancy is allowed. You choose the physical prior. After listening for 40 h, where will the 95% interval for τ be?',
      },
      choix: [
        { fr: 'Plus étroit qu’après 10 h, et C/G = 10 h dedans', en: 'Narrower than after 10 h, with C/G = 10 h inside' },
        { fr: 'Plus étroit qu’après 10 h, mais tout entier au-dessus de 10 h', en: 'Narrower than after 10 h, but entirely above 10 h' },
        { fr: 'À peu près aussi large qu’après 10 h', en: 'About as wide as after 10 h' },
      ],
      bonne: 1,
      essai: { H: 150, genre: 2 },
      consigne: { fr: 'Vérifie : garde le défaut de la leçon et choisis l’a priori physique.', en: 'Check it: keep the defect of the lesson and choose the physical prior.' },
      explication: {
        fr: 'De 10,3 à 10,8 h : C/G = 10,0 h est dehors. L’a priori dit que l’écart s’éteint. Les relevés tardifs sont donc attribués au modèle seul, et ils suivent la pente lente, 10,7 h. Essaie l’écart libre : l’intervalle contient C/G, mais il reste large.',
        en: 'From 10.3 to 10.8 h: C/G = 10.0 h is outside. The prior says that the discrepancy fades away. So the late readings are put down to the model alone, and they follow the slow slope, 10.7 h. Try the free discrepancy: the interval contains C/G, but it stays wide.',
      },
    },
    calculer: (v, langue) => calculer(v['H']!, v['genre']!, langue),
  },
};
export default definitions;
