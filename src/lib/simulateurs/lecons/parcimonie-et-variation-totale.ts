import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Deux lignes de 80 pixels, en niveaux de 0 à 10 : un pic étroit et un plateau large, puis une pente. */
export const N = 80;
export const RELIEF = Array.from({ length: N }, (_, i) => (i === 12 || i === 13 ? 8 : i >= 32 && i < 56 ? 4 : 2));
export const PENTE = Array.from({ length: N }, (_, i) => 2 + 6 * Math.min(1, Math.max(0, (i - 19) / 40)));
/** Mesures : un seul tirage de bruit par ligne (écart type 0,4, graine [2026, 80, 1]). */
export const MESURES = [
  [
    2.1, 2.2, 2.1, 2.3, 2.2, 2.1, 2.1, 1.5, 1.9, 2.5, 1.9, 2.2, 8.3, 8.4, 2.6, 1.8, 2.2, 2.4, 1.5, 2.1,
    2.3, 1.9, 2.3, 1.9, 2.8, 1.6, 2.1, 1.8, 2, 1.4, 2.4, 2, 3.8, 4.6, 3.7, 5.2, 4.4, 3.8, 4, 3.8,
    3.7, 4.4, 4, 3.6, 3.7, 3.9, 4.2, 3.9, 3.8, 4.3, 4.4, 4.3, 3.8, 3.8, 4.1, 3.4, 2.5, 2.3, 1.8, 2.5,
    2.1, 2.2, 1.8, 2, 2.2, 1.5, 2.3, 2.1, 2.3, 2, 2.2, 2.1, 1.5, 2.2, 2, 2, 1.4, 2.2, 2.5, 1.3,
  ],
  [
    1.9, 1.9, 2.6, 1.9, 2, 1.4, 2.6, 2.7, 2.6, 1.8, 1.5, 2, 2.4, 1.5, 2.2, 1.9, 1.8, 1.9, 1.5, 2.1,
    1.6, 1.7, 2.9, 2.4, 2.6, 2, 3.5, 3.2, 3.5, 3.4, 3.5, 3.1, 3.5, 4.2, 4.2, 4, 4.8, 4.2, 5.3, 4.9,
    5.5, 5, 5.8, 5.9, 5.4, 6.6, 6, 5.5, 5.9, 5.3, 5.8, 6.8, 6.7, 7, 7, 7, 7.6, 8.4, 7.6, 8,
    8.7, 8, 7.3, 8.3, 7.6, 8, 7.5, 8.2, 7.5, 7.7, 8, 7.9, 8.1, 7.6, 7.9, 7.9, 7.6, 8.2, 8.4, 7.8,
  ],
];
export const DOSES = [0, 1, 2, 4, 8];

/**
 * Minimum exact de ½ Σ (x − y)² + g Σ |x[i+1] − x[i]|. On part de x = y et on monte la dose : chaque palier de w points
 * avance de (+1 ou −1 par voisin) / w, et deux paliers qui se touchent ne se séparent plus.
 */
export function variationTotale(y: number[], g: number): number[] {
  let p = y.map((v) => ({ v, w: 1 }));
  let dose = 0;
  for (;;) {
    p = p.reduce<typeof p>((s, q) => {
      const d = s.at(-1);
      if (d && Math.abs(d.v - q.v) < 1e-9) d.w += q.w;
      else s.push({ ...q });
      return s;
    }, []);
    const vitesse = p.map((q, i) => ([p[i - 1], p[i + 1]].reduce((s, o) => s + (o ? Math.sign(o.v - q.v) : 0), 0)) / q.w);
    let pas = g - dose;
    for (let i = 0; i + 1 < p.length; i++) {
      const d = p[i + 1]!.v - p[i]!.v, f = (vitesse[i]! - vitesse[i + 1]!) * Math.sign(d);
      if (f > 0) pas = Math.min(pas, Math.abs(d) / f);
    }
    p.forEach((q, i) => (q.v += pas * vitesse[i]!));
    dose += pas;
    if (dose >= g - 1e-12) return p.flatMap((q) => new Array<number>(q.w).fill(q.v));
  }
}

/** Minimum exact de Σ (x − y)² + b² Σ (x[i+1] − x[i])² : un système tridiagonal. */
export function lissage(y: number[], b: number): number[] {
  const n = y.length, c = new Array<number>(n).fill(0), x = [...y];
  for (let i = 0; i < n; i++) {
    const d = 1 + b * b * ((i > 0 ? 1 : 0) + (i < n - 1 ? 1 : 0)) + (i ? b * b * c[i - 1]! : 0);
    c[i] = (-b * b) / d;
    x[i] = (y[i]! + (i ? b * b * x[i - 1]! : 0)) / d;
  }
  for (let i = n - 2; i >= 0; i--) x[i]! -= c[i]! * x[i + 1]!;
  return x;
}
export const rms = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]!) ** 2, 0) / a.length);
const moyenne = (x: number[], ...plages: [number, number][]) => {
  const v = plages.flatMap(([a, b]) => x.slice(a, b));
  return v.reduce((s, w) => s + w, 0) / v.length;
};
/** De combien le pic et le plateau dépassent les points voisins, et ce qui se passe sur les bords et sur la pente. */
export function lire(x: number[]) {
  const pas = x.slice(1).map((v, i) => v - x[i]!), montee = pas.slice(19, 59);
  return {
    pic: moyenne(x, [12, 14]) - moyenne(x, [6, 10], [16, 20]),
    plateau: moyenne(x, [32, 56]) - moyenne(x, [20, 30], [58, 68]),
    bord: Math.max(...pas.slice(29, 34)),
    plats: montee.filter((d) => Math.abs(d) < 1e-6).length,
    marche: Math.max(...montee),
  };
}
export function essai(ligne: number, genre: number, dose: number) {
  const y = MESURES[ligne]!, vrai = ligne ? PENTE : RELIEF;
  const x = genre ? variationTotale(y, dose) : lissage(y, dose);
  return { x, y, vrai, erreur: rms(x, vrai), ...lire(x) };
}

function calculer(ligne: number, genre: number, dose: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number, c = 1) => nombre(v, langue, c), e = essai(ligne, genre, dose);
  const phrases = ligne
    ? [
        e.plats
          ? fr
            ? `Sur la pente, ${e.plats} des 40 pas sont plats. La plus haute marche vaut ${n(e.marche)} niveau.`
            : `On the slope, ${e.plats} of the 40 steps are flat. The tallest one is ${n(e.marche)} levels.`
          : fr
            ? `Sur la pente, aucun pas n’est plat. Le plus haut vaut ${n(e.marche)} niveau.`
            : `On the slope, no step is flat. The tallest one is ${n(e.marche)} levels.`,
        fr ? 'Dans le vrai signal, chaque pas monte de 0,15.' : 'In the true signal, every step rises by 0.15.',
      ]
    : [
        fr
          ? `Le pic dépasse les points voisins de ${n(e.pic)} (vrai : 6), le plateau de ${n(e.plateau)} (vrai : 2).`
          : `The peak stands ${n(e.pic)} above the points around it (true: 6), the plateau ${n(e.plateau)} (true: 2).`,
        genre && e.pic < 0.05 ? (fr ? 'Le pic a disparu.' : 'The peak has vanished.') : '',
        fr
          ? `Au bord gauche du plateau, le plus grand saut entre deux voisins vaut ${n(e.bord)} (vrai : 2).`
          : `At the left edge of the plateau, the largest jump between two neighbours is ${n(e.bord)} (true: 2).`,
      ];
  return {
    images: 1,
    dessin: () => ({
      x: { min: 0, max: 80, pas: 20, nom: fr ? 'numéro du pixel' : 'pixel number' },
      y: { min: 0, max: 10, pas: 2, nom: fr ? 'niveau' : 'level' },
      series: [
        { nom: fr ? 'mesures' : 'readings', genre: 'points', points: e.y.map((v, i) => ({ x: i, y: v })) },
        { nom: fr ? 'vrai signal' : 'true signal', genre: 'reference', points: e.vrai.map((v, i) => ({ x: i, y: v })) },
        { nom: fr ? 'réponse calculée' : 'calculated answer', genre: 'calcul', points: e.x.map((v, i) => ({ x: i, y: v })) },
      ],
    }),
    instant: () =>
      dose
        ? fr
          ? `Réponse calculée : 80 niveaux, de ${n(Math.min(...e.x))} à ${n(Math.max(...e.x))}.`
          : `Calculated answer: 80 levels, from ${n(Math.min(...e.x))} to ${n(Math.max(...e.x))}.`
        : fr
          ? 'Dose nulle : la réponse est la suite des mesures.'
          : 'Zero dose: the answer is simply the readings.',
    bilan: [...phrases, fr ? `Erreur typique : ${n(e.erreur, 2)} niveau.` : `Typical error: ${n(e.erreur, 2)} levels.`].filter(Boolean).join(' '),
  };
}

const definitions: Record<string, Definition> = {
  'dose-et-preference': {
    titre: { fr: 'Monte la dose', en: 'Raise the dose' },
    reglages: {
      s: {
        nom: { fr: 'Signal', en: 'Signal' },
        choix: [{ valeur: 0, nom: { fr: 'pic et plateau', en: 'peak and plateau' } }, { valeur: 1, nom: { fr: 'pente', en: 'slope' } }],
        defaut: 0,
      },
      p: {
        nom: { fr: 'Préférence', en: 'Preference' },
        choix: [{ valeur: 1, nom: { fr: 'variation totale', en: 'total variation' } }, { valeur: 0, nom: { fr: 'carrés (Tikhonov)', en: 'squares (Tikhonov)' } }],
        defaut: 1,
      },
      d: { nom: { fr: 'Dose (γ ou β)', en: 'Dose (γ or β)' }, choix: choix(DOSES, ''), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'Le pic est étroit, 2 pixels, et dépasse le fond de 6 niveaux. Le plateau est large, 24 pixels, et ne le dépasse que de 2. Avec la variation totale, on monte la dose de 1 à 8. Lequel disparaît ?',
        en: 'The peak is narrow, 2 pixels, and stands 6 levels above the background. The plateau is wide, 24 pixels, and stands only 2 above it. With total variation, we raise the dose from 1 to 8. Which one vanishes?',
      },
      choix: [
        { fr: 'Le plateau : il est trois fois moins haut', en: 'The plateau: it is three times lower' },
        { fr: 'Le pic, pourtant trois fois plus haut', en: 'The peak, even though it is three times taller' },
        { fr: 'Aucun : la variation totale garde les bords', en: 'Neither: total variation keeps the edges' },
      ],
      bonne: 1,
      essai: { s: 0, p: 1, d: 8 },
      consigne: { fr: 'Vérifie : garde « pic et plateau » et « variation totale », et choisis la dose 8.', en: 'Check it: keep “peak and plateau” and “total variation”, and choose dose 8.' },
      explication: {
        fr: 'À la dose 8, le pic ne dépasse plus rien : 0,0, au lieu de 5,2 à la dose 1. Le plateau dépasse encore de 0,8. La variation totale rabote un relief d’autant plus vite qu’il est étroit : ce qui compte est la hauteur fois la largeur, 6 × 2 = 12 pour le pic, 2 × 24 = 48 pour le plateau. Le bord du plateau reste un seul saut, plus petit : 0,6. Essaie ensuite les carrés à la dose 8 : ce saut tombe à 0,1. Puis choisis la pente, et compte les pas plats.',
        en: 'At dose 8, the peak no longer stands out at all: 0.0, against 5.2 at dose 1. The plateau still stands 0.8 above. Total variation planes a relief down faster when it is narrow: what counts is height times width, 6 × 2 = 12 for the peak, 2 × 24 = 48 for the plateau. The edge of the plateau is still a single jump, only smaller: 0.6. Then try the squares at dose 8: that jump falls to 0.1. Next, choose the slope, and count the flat steps.',
      },
    },
    calculer: (v, langue) => calculer(v['s']!, v['p']!, v['d']!, langue),
  },
};
export default definitions;
