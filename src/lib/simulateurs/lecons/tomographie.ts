import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

/** Image de 64 × 64 pixels et détecteur de 64 cases, de 0,15 cm. Une bille de rayon 0,3 cm et de valeur 1, seule, au centre. */
export const N64 = 64;
export const PAS = 0.15;
export const RAYON = 0.3;
export const ANGLES = [6, 12, 24, 48];
/** Un pixel est jugé faux s’il s’écarte de zéro de plus de 3 % du maximum, à plus de 0,6 cm du centre. */
export const SEUIL = 0.03;
export const LOIN = 0.6;
export const centres = Array.from({ length: N64 }, (_, i) => (i - (N64 - 1) / 2) * PAS);

/** Ombre exacte de la bille, la même sous tous les angles : la longueur traversée. */
export const ombre = () => centres.map((s) => 2 * Math.sqrt(Math.max(RAYON ** 2 - s * s, 0)));

/** Poids de la rampe ; adoucie par une cloche, chaque poids est mélangé à ses deux voisins. */
export function poids(adouci: boolean): number[] {
  const m = 4 * N64;
  const h = Array.from({ length: m }, (_, i) => {
    const k = i > m / 2 ? i - m : i;
    return (k === 0 ? 1 / 4 : k % 2 ? -1 / (Math.PI * k) ** 2 : 0) / PAS;
  });
  if (!adouci) return h;
  return h.map((v, i) => v / 2 + (h[(i + 1) % m]! + h[(i + m - 1) % m]!) / 4);
}
export function filtrer(y: number[], adouci: boolean): number[] {
  const h = poids(adouci), m = h.length;
  return y.map((_, i) => y.reduce((s, v, j) => s + v * h[(i - j + m) % m]!, 0));
}

/** Étale la ligne q sous chaque angle et fait la somme ; l’image est ramenée à un maximum de 1. */
export function reconstruire(angles: number, genre: number): number[] {
  const q = genre ? filtrer(ombre(), genre === 2) : ombre();
  const x = new Array<number>(N64 * N64).fill(0);
  for (let k = 0; k < angles; k++) {
    const [co, si] = [Math.cos((k * Math.PI) / angles), Math.sin((k * Math.PI) / angles)];
    for (let i = 0; i < N64; i++) for (let j = 0; j < N64; j++) {
      // Arrondi : au bord du détecteur, le dernier chiffre ne doit rien décider.
      const t = Math.round(((centres[j]! * co - centres[i]! * si) / PAS + (N64 - 1) / 2) * 1e8) / 1e8, g = Math.floor(t);
      if (t >= 0 && t <= N64 - 1) x[i * N64 + j]! += q[g]! * (1 - t + g) + (q[g + 1] ?? 0) * (t - g);
    }
  }
  const haut = Math.max(...x);
  return x.map((v) => v / haut);
}
const distance = (p: number) => Math.hypot(centres[p % N64]!, centres[Math.floor(p / N64)]!);
export function lire(x: number[]) {
  const loin = x.map((v, p) => ({ v, d: distance(p) })).filter((q) => q.d > LOIN);
  const faux = loin.filter((q) => Math.abs(q.v) > SEUIL);
  return { sur: loin.length, faux: faux.length, net: faux.length ? Math.min(...faux.map((q) => q.d)) : null, fort: Math.max(...loin.map((q) => Math.abs(q.v))) };
}

/** Suites de pixels voisins d’une même ligne qui vérifient `test`, en rectangles. */
function bandes(x: number[], test: (v: number) => boolean, genre: 'aire' | 'second', nom: string): Serie[] {
  const sortie: Serie[] = [];
  for (let i = 0; i < N64; i++) for (let j = 0; j < N64; j++) {
    if (!test(x[i * N64 + j]!)) continue;
    const debut = j;
    while (j + 1 < N64 && test(x[i * N64 + j + 1]!)) j++;
    const [g, d, b, e] = [centres[debut]! - PAS / 2, centres[j]! + PAS / 2, -centres[i]!, PAS / 2];
    const points = genre === 'second' ? [{ x: g, y: b }, { x: d, y: b }] : [{ x: g, y: b - e }, { x: d, y: b - e }, { x: d, y: b + e }, { x: g, y: b + e }];
    sortie.push({ nom: sortie.length ? '' : nom, genre, points });
  }
  return sortie;
}

function calculer(angles: number, genre: number, langue: Langue): Resultat {
  const fr = langue === 'fr', n = (v: number, c = 1) => nombre(v, langue, c);
  const x = reconstruire(angles, genre), e = lire(x);
  const pres = e.net !== null && e.net < 0.7; // la limite du compte, pas une vraie distance
  const part = e.net === null
    ? fr
      ? `À plus de 0,6 cm du centre, aucun pixel n’est faux de plus de 3 %. Le pire écart vaut ${n(100 * e.fort)} %.`
      : `More than 0.6 cm from the centre, no pixel is wrong by more than 3%. The worst error is ${n(100 * e.fort)}%.`
    : fr
      ? `Pixels faux de plus de 3 % : ${n(e.faux, 0)} sur ${n(e.sur, 0)}. ${pres ? 'Il y en a dès la limite du compte, à 0,6 cm du centre.' : `Le plus proche est à ${n(e.net)} cm du centre.`} Le pire écart vaut ${n(100 * e.fort)} %.`
      : `Pixels wrong by more than 3%: ${n(e.faux, 0)} out of ${n(e.sur, 0)}. ${pres ? 'They start right at the counting limit, 0.6 cm from the centre.' : `The nearest one is ${n(e.net)} cm from the centre.`} The worst error is ${n(100 * e.fort)}%.`;
  return {
    images: 1,
    dessin: () => ({
      egal: true,
      x: { min: -4.8, max: 4.8, pas: 2, nom: 'cm' },
      y: { min: -4.8, max: 4.8, pas: 2, nom: 'cm', debut: -4 },
      series: [
        ...bandes(x, (v) => v < -SEUIL, 'aire', fr ? 'trop bas de plus de 3 %' : 'too low by more than 3%'),
        ...bandes(x, (v) => v > SEUIL, 'second', fr ? 'plus de 3 % au-dessus de zéro' : 'more than 3% above zero'),
      ],
    }),
    instant: () =>
      fr
        ? `${angles} angles, ${['sans filtre', 'filtre rampe', 'rampe adoucie'][genre]}. La vraie image est vide, sauf la bille : un disque de 0,3 cm de rayon, au centre.`
        : `${angles} angles, ${['no filter', 'ramp filter', 'softened ramp'][genre]}. The true image is empty, except for the ball: a disc of radius 0.3 cm, at the centre.`,
    bilan: part,
  };
}

const definitions: Record<string, Definition> = {
  'angles-et-trainees': {
    titre: { fr: 'Ajoute des angles', en: 'Add some angles' },
    reglages: {
      n: { nom: { fr: 'Nombre d’angles', en: 'Number of angles' }, choix: choix(ANGLES, ''), defaut: 12 },
      f: {
        nom: { fr: 'Filtre', en: 'Filter' },
        choix: [
          { valeur: 0, nom: { fr: 'aucun', en: 'none' } },
          { valeur: 1, nom: { fr: 'rampe', en: 'ramp' } },
          { valeur: 2, nom: { fr: 'rampe adoucie', en: 'softened ramp' } },
        ],
        defaut: 1,
      },
    },
    prediction: {
      question: {
        fr: 'Une petite bille dense est seule au centre. Avec 12 angles et le filtre rampe, des traînées l’entourent. On passe à 24 angles, sans rien changer d’autre. Que deviennent les traînées de plus de 3 % ?',
        en: 'A small dense ball sits alone at the centre. With 12 angles and the ramp filter, streaks surround it. We move to 24 angles and change nothing else. What happens to the streaks above 3%?',
      },
      choix: [
        { fr: 'Elles pâlissent, mais commencent toujours tout près de la bille', en: 'They fade, but still start very close to the ball' },
        { fr: 'Elles commencent environ deux fois plus loin de la bille', en: 'They start about twice as far from the ball' },
        { fr: 'Elles disparaissent de toute l’image', en: 'They vanish from the whole image' },
      ],
      bonne: 1,
      essai: { n: 24, f: 1 },
      consigne: { fr: 'Vérifie : garde le filtre « rampe » et choisis 24 angles.', en: 'Check it: keep the “ramp” filter and choose 24 angles.' },
      explication: {
        fr: 'Avec 12 angles, le premier pixel faux est à 0,9 cm du centre. Avec 24, il est à 1,9 cm. Près de la bille, les bandes des angles voisins se recouvrent et leurs erreurs se compensent. Plus loin, elles s’écartent, et chacune se voit. Deux fois plus d’angles, c’est deux fois moins d’écart : la zone nette double à peu près. Les traînées restantes sont aussi plus faibles : 7,8 % au pire, au lieu de 17,4 %. Essaie ensuite 48 angles, puis la rampe adoucie avec 12 angles, puis « aucun » filtre.',
        en: 'With 12 angles, the first wrong pixel is 0.9 cm from the centre. With 24, it is 1.9 cm away. Close to the ball, the bands from neighbouring angles overlap and their errors cancel out. Further away, they spread apart, and each one shows. Twice as many angles means half the spacing: the clean zone roughly doubles. The remaining streaks are weaker too: 7.8% at worst, instead of 17.4%. Next, try 48 angles, then the softened ramp with 12 angles, then no filter at all.',
      },
    },
    calculer: (v, langue) => calculer(v['n']!, v['f']!, langue),
  },
};
export default definitions;
