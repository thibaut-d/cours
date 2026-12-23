import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export const LIGNES = 28;
export const COLONNES = 44;
/** Le nombre écrit sur la plaque. */
export const VRAI = [5, 2, 4, 9];
/** Dix modèles de chiffres : 7 lignes de 4 cases, agrandies deux fois. */
const MODELES = [
  '0110 1001 1001 1001 1001 1001 0110', '0010 0110 1010 0010 0010 0010 1111', '0110 1001 0001 0010 0100 1000 1111',
  '1110 0001 0001 0110 0001 0001 1110', '1001 1001 1001 1111 0001 0001 0001', '1111 1000 1000 1110 0001 0001 1110',
  '0110 1000 1000 1110 1001 1001 0110', '1111 0001 0001 0010 0100 0100 0100', '0110 1001 1001 0110 1001 1001 0110',
  '0110 1001 1001 0111 0001 0001 0110',
].map((m) => m.split(' '));

/** Position d’un pixel dans le repère de la plaque, tournée de `angle` degrés autour du centre de l’image. */
function surPlaque(i: number, j: number, angle: number) {
  const a = (angle * Math.PI) / 180;
  const [x, y] = [j + 0.5 - COLONNES / 2, i + 0.5 - LIGNES / 2];
  return { x: Math.cos(a) * x + Math.sin(a) * y + 17, y: -Math.sin(a) * x + Math.cos(a) * y + 7 };
}
/** Numéro de chiffre (0 à 3) et case du modèle sous un pixel ; `null` ailleurs. Chaque chiffre fait 8 pixels de large, avec 1 pixel de chaque côté. */
function caseDuChiffre(i: number, j: number, angle: number) {
  const { x, y } = surPlaque(i, j, angle);
  const n = Math.floor(x / 9);
  const [c, l] = [Math.floor((x - 9 * n) / 2), Math.floor(y / 2)];
  return n >= 0 && n < 4 && c < 4 && l >= 0 && l < 7 ? { n, c, l } : null;
}
/** Image de départ : 0 est blanc, 1 est noir. Mur dégradé et rayé, plaque blanche bordée, quatre chiffres. */
export function image(angle: number): number[][] {
  return Array.from({ length: LIGNES }, (_, i) =>
    Array.from({ length: COLONNES }, (_, j) => {
      const { x, y } = surPlaque(i, j, angle);
      const bord = Math.max(Math.abs(x - 17) - 19, Math.abs(y - 7) - 9); // négatif dans la plaque
      if (bord > 0) return 0.2 + 0.01 * j + ((i + j) % 8 < 2 ? 0.25 : 0);
      if (bord > -1) return 0.7;
      const k = caseDuChiffre(i, j, angle);
      return k && MODELES[VRAI[k.n]!]![k.l]![k.c] === '1' ? 1 : 0;
    }),
  );
}

export type Svd = { u: number[][]; s: number[]; v: number[][] };
/** SVD par rotations de Jacobi : on tourne les lignes deux à deux jusqu’à ce qu’elles soient perpendiculaires. Jamais de A · Aᵀ. */
export function svd(a: number[][]): Svd {
  const w = a.map((l) => [...l]);
  const q = a.map((_, i) => a.map((_, j) => (i === j ? 1 : 0)));
  const pdt = (x: number[], y: number[]) => x.reduce((t, e, i) => t + e * y[i]!, 0);
  const tourner = (m: number[][], i: number, j: number, c: number, s: number) => {
    const [x, y] = [m[i]!, m[j]!];
    for (let k = 0; k < x.length; k++) [x[k], y[k]] = [c * x[k]! - s * y[k]!, s * x[k]! + c * y[k]!];
  };
  for (let tour = 0, reste = true; reste && tour < 60; tour++) {
    reste = false;
    for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) {
      const [aa, bb, ab] = [pdt(w[i]!, w[i]!), pdt(w[j]!, w[j]!), pdt(w[i]!, w[j]!)];
      if (Math.abs(ab) <= 1e-12 * Math.sqrt(aa * bb) || Math.abs(ab) < 1e-24) continue;
      reste = true;
      const z = (bb - aa) / (2 * ab);
      const t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.sqrt(1 + z * z));
      const c = 1 / Math.sqrt(1 + t * t);
      tourner(w, i, j, c, c * t);
      tourner(q, i, j, c, c * t);
    }
  }
  const s = w.map((l) => Math.sqrt(pdt(l, l)));
  const ordre = s.map((_, i) => i).sort((i, j) => s[j]! - s[i]!);
  return { u: ordre.map((i) => q[i]!), s: ordre.map((i) => s[i]!), v: ordre.map((i) => w[i]!.map((e) => (s[i]! > 1e-9 ? e / s[i]! : 0))) };
}
/** Somme des `k` premières couches ; `u` et `v` sont rangés par lignes. */
export const garder = ({ u, s, v }: Svd, k: number): number[][] =>
  u[0]!.map((_, i) => v[0]!.map((_, j) => s.slice(0, k).reduce((t, e, m) => t + e * u[m]![i]! * v[m]![j]!, 0)));

/**
 * Pixels de la plaque retrouvés de travers. On regarde les pixels tout noirs (1) ou tout blancs (0) de l’image de départ,
 * et l’on noircit ceux dont la valeur reconstruite atteint 0,5.
 */
export function comparer(depart: number[][], m: number[][]) {
  const pixels = depart.flatMap((l, i) => l.map((vrai, j) => ({ vrai, trouve: m[i]![j]! }))).filter((p) => p.vrai === 0 || p.vrai === 1);
  return { faux: pixels.filter((p) => p.trouve >= 0.5 !== (p.vrai === 1)).length, total: pixels.length };
}

const memoire = new Map<number, Svd>();
export function decomposer(angle: number): Svd {
  if (!memoire.has(angle)) memoire.set(angle, svd(image(angle)));
  return memoire.get(angle)!;
}

/** Une ligne de pixels = trois traits horizontaux ; un pixel en reçoit 0, 1, 2 ou 3 selon sa valeur. */
export function traits(m: number[][]): Serie[] {
  const series: Serie[] = [];
  m.forEach((ligne, i) => {
    for (const [rang, seuil] of [[1, 1 / 6], [0, 1 / 2], [2, 5 / 6]] as const) {
      const y = i + (rang + 0.5) / 3;
      for (let j = 0; j < ligne.length; j++) {
        if (ligne[j]! < seuil) continue;
        const debut = j;
        while (j + 1 < ligne.length && ligne[j + 1]! >= seuil) j++;
        series.push({ nom: '', genre: 'second', points: [{ x: debut, y }, { x: j + 1, y }] });
      }
    }
  });
  return series;
}

function calculer(k: number, angle: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const m = garder(decomposer(angle), k);
  const { faux, total } = comparer(image(angle), m);
  const c = (v: number) => nombre(v, langue, 0);
  const [place, entiere] = [k * (LIGNES + COLONNES + 1), LIGNES * COLONNES];
  return {
    images: 1,
    dessin: () => ({
      // Sans graduation : la première serait hors du cadre.
      x: { min: 0, max: COLONNES, pas: 100, debut: 100, nom: fr ? '44 colonnes' : '44 columns' },
      y: { min: LIGNES, max: 0, pas: 100, nom: fr ? '28 lignes' : '28 rows' },
      series: traits(m),
    }),
    instant: () =>
      fr
        ? `Couches gardées : ${k} sur 28. Plaque ${angle ? `penchée de ${angle}°` : 'droite'}.`
        : `Layers kept: ${k} out of 28. ${angle ? `Sign tilted by ${angle}°` : 'Straight sign'}.`,
    bilan: fr
      ? `Pixels faux sur la plaque : ${c(faux)} sur ${c(total)}. Nombres à garder : ${c(place)}, contre ${c(entiere)} pour l’image entière.`
      : `Wrong pixels on the sign: ${c(faux)} out of ${c(total)}. Numbers to store: ${c(place)}, against ${c(entiere)} for the whole image.`,
  };
}

const definitions: Record<string, Definition> = {
  'plaque-en-couches': {
    titre: { fr: 'Reconstruis une image couche par couche', en: 'Rebuild an image layer by layer' },
    reglages: {
      couches: { nom: { fr: 'Couches gardées', en: 'Layers kept' }, choix: choix([1, 3, 6, 14, 28], ''), defaut: 1 },
      angle: {
        nom: { fr: 'Plaque', en: 'Sign' },
        choix: [
          { valeur: 0, nom: { fr: 'droite', en: 'straight' } },
          { valeur: 20, nom: { fr: 'penchée de 20°', en: 'tilted by 20°' } },
        ],
        defaut: 0,
      },
    },
    prediction: {
      question: {
        fr: 'La plaque est droite. Combien de couches, sur 28, suffisent pour retrouver sans faute tous ses pixels noirs et blancs ?',
        en: 'The sign is straight. How many layers out of 28 are enough to recover all its black and white pixels without a mistake?',
      },
      choix: [
        { fr: '6 couches', en: '6 layers' },
        { fr: '14 couches, la moitié', en: '14 layers, half of them' },
        { fr: 'Les 28 couches', en: 'All 28 layers' },
      ],
      bonne: 0,
      essai: { couches: 6, angle: 0 },
      consigne: { fr: 'Vérifie : garde la plaque droite, essaie 3 couches, puis 6.', en: 'Check it: keep the sign straight, try 3 layers, then 6.' },
      explication: {
        fr: 'Avec 6 couches, 0 pixel faux, et 438 nombres au lieu de 1 232. Le mur, lui, n’est pas encore exact. Penche maintenant la plaque de 20°, sans changer le nombre de couches.',
        en: 'With 6 layers, 0 wrong pixels, and 438 numbers instead of 1,232. The wall is not exact yet. Now tilt the sign by 20°, without changing the number of layers.',
      },
    },
    calculer: (v, langue) => calculer(v['couches']!, v['angle']!, langue),
  },
};
export default definitions;
