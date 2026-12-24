import type { Langue } from '../../libelles.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';

export type Etat3 = readonly [number, number, number];
/** Un pas de RK4 pour un état de taille quelconque : sert aux figures (lame, oscillateur dans le vent). */
export function rk4(f: (u: readonly number[]) => number[], u: readonly number[], h: number): number[] {
  const vers = (k: readonly number[], p: number) => u.map((v, i) => v + p * k[i]!);
  const a = f(u);
  const b = f(vers(a, h / 2));
  const c = f(vers(b, h / 2));
  const d = f(vers(c, h));
  return u.map((v, i) => v + (h / 6) * (a[i]! + 2 * b[i]! + 2 * c[i]! + d[i]!));
}
/** Modèle de Lorenz (1963), avec 10 et 8/3 ; `rho` est le réglage. Temps et variables sans unité. */
export const lorenz = (rho: number) => ([x, y, z]: readonly number[]): number[] => [10 * (y! - x!), x! * (rho - z!) - y!, x! * y! - (8 / 3) * z!];
export const ecart = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/** Suite logistique : `n` valeurs à partir de `x`, après avoir jeté les `jetees` premières. */
export function logistique(r: number, x: number, n: number, jetees = 0): number[] {
  const sortie: number[] = [];
  for (let i = 0; i < n + jetees; i++) {
    if (i >= jetees) sortie.push(x);
    x = r * x * (1 - x);
  }
  return sortie;
}

export const H = 0.01;
export const DUREE = 20;
/** Deux courbes sont dites séparées dès que leurs états sont à 5 l’un de l’autre. */
export const SEUIL = 5;
export const DEPART: Etat3 = [5, 5, 20];

/** Deux calculs identiques, sauf x au départ. `separation` : rang du premier pas où l’écart atteint SEUIL, ou −1. */
export function deuxDeparts(rho: number, d0: number, depart: Etat3 = DEPART, duree = DUREE) {
  const f = lorenz(rho);
  const a: number[][] = [[...depart]];
  const b: number[][] = [[depart[0] + d0, depart[1], depart[2]]];
  const n = Math.round(duree / H);
  let separation = -1;
  for (let i = 1; i <= n; i++) {
    a.push(rk4(f, a[i - 1]!, H));
    b.push(rk4(f, b[i - 1]!, H));
    if (separation < 0 && ecart(a[i]!, b[i]!) >= SEUIL) separation = i;
  }
  return { a, b, separation };
}

const ECARTS = [
  { valeur: 0.1, nom: { fr: '0,1', en: '0.1' } },
  { valeur: 0.001, nom: { fr: '0,001', en: '0.001' } },
  { valeur: 0.0001, nom: { fr: '0,000 1', en: '0.0001' } },
  { valeur: 0.000001, nom: { fr: '0,000 001', en: '0.000001' } },
];
const PAR_IMAGE = 20;
const TRAINE = 150;

/** Écart lisible, sans trop de chiffres. */
const ecrire = (d: number, l: Langue) => {
  if (d >= 0.95) return nombre(d, l, 1);
  if (d >= 0.095) return nombre(d, l, 2);
  if (d >= 0.00095) return nombre(d, l, 4);
  return l === 'fr' ? 'moins de 0,001' : 'less than 0.001';
};

function comparer(rho: number, d0: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const { a, b, separation } = deuxDeparts(rho, d0);
  const nom = ECARTS.find((e) => e.valeur === d0)!.nom[langue];
  const quand = nombre(separation * H, langue, 1);
  const point = (u: readonly number[]) => ({ x: u[0]!, y: u[2]! });
  const traine = (l: number[][], k: number) => l.slice(Math.max(0, k - TRAINE), k + 1).filter((_, i, t) => i % 3 === 0 || i === t.length - 1).map(point);
  const fin = ecart(a.at(-1)!, b.at(-1)!);
  return {
    images: (DUREE / H) / PAR_IMAGE + 1,
    dessin: (i) => {
      const k = i * PAR_IMAGE;
      const p = point(b[k]!);
      return {
        x: { min: -30, max: 30, pas: 10, nom: 'x' },
        y: { min: 0, max: 60, pas: 10, nom: 'z' },
        series: [
          { nom: fr ? 'premier calcul' : 'first run', genre: 'second', points: traine(a, k) },
          { nom: fr ? 'second calcul, départ décalé' : 'second run, shifted start', genre: 'reference', points: traine(b, k) },
          { nom: fr ? 'où en est le premier' : 'where the first one is', genre: 'points', points: [point(a[k]!)] },
          { nom: fr ? 'où en est le second' : 'where the second one is', genre: 'aire', points: [{ x: p.x - 1.3, y: p.y }, { x: p.x, y: p.y + 1.8 }, { x: p.x + 1.3, y: p.y }, { x: p.x, y: p.y - 1.8 }] },
        ],
      };
    },
    instant: (i) => {
      const k = i * PAR_IMAGE;
      const t = nombre(k * H, langue, 1);
      const d = ecrire(ecart(a[k]!, b[k]!), langue);
      const deja = separation >= 0 && k >= separation;
      if (fr) return `t = ${t}. Écart entre les deux états : ${d}.${deja ? ` Séparés une première fois à t = ${quand}.` : ' Pas encore séparés.'}`;
      return `t = ${t}. Gap between the two states: ${d}.${deja ? ` First separated at t = ${quand}.` : ' Not separated yet.'}`;
    },
    bilan: fr
      ? `ρ = ${rho}, écart de départ ${nom}. ${separation >= 0 ? `L’écart atteint 5 pour la première fois à t = ${quand}.` : `Jusqu’à t = 20, l’écart n’atteint jamais 5. À la fin : ${ecrire(fin, 'fr')}.`}`
      : `ρ = ${rho}, starting gap ${nom}. ${separation >= 0 ? `The gap first reaches 5 at t = ${quand}.` : `Up to t = 20, the gap never reaches 5. At the end: ${ecrire(fin, 'en')}.`}`,
  };
}

const definitions: Record<string, Definition> = {
  'deux-departs-voisins': {
    titre: { fr: 'Quand les deux courbes se séparent-elles ?', en: 'When do the two curves separate?' },
    reglages: {
      rho: { nom: { fr: 'Réglage ρ', en: 'Setting ρ' }, choix: choix([10, 20, 28, 35], ''), defaut: 28 },
      ecart: { nom: { fr: 'Écart au départ', en: 'Starting gap' }, choix: ECARTS, defaut: 0.001 },
    },
    prediction: {
      question: {
        fr: 'Avec ρ = 28 et un écart de départ de 0,001, les courbes se séparent à t = 9,2. Et avec un écart mille fois plus petit, 0,000 001 ?',
        en: 'With ρ = 28 and a starting gap of 0.001, the curves separate at t = 9.2. And with a gap a thousand times smaller, 0.000001?',
      },
      choix: [
        { fr: 'Vers 9 000, mille fois plus tard', en: 'Around 9,000, a thousand times later' },
        { fr: 'Vers 17, moins de deux fois plus tard', en: 'Around 17, less than twice as late' },
        { fr: 'Jamais, l’écart est trop petit', en: 'Never, the gap is too small' },
      ],
      bonne: 1,
      essai: { rho: 28, ecart: 0.000001 },
      consigne: { fr: 'Vérifie : garde ρ = 28, choisis l’écart 0,000 001, puis va jusqu’à la fin.', en: 'Check it: keep ρ = 28, choose the gap 0.000001, then go to the end.' },
      explication: {
        fr: 'Séparation à t = 16,6 au lieu de 9,2. Un départ mille fois plus précis n’a gagné que 7,4. Tant qu’il est petit, l’écart est multiplié, en moyenne, par le même facteur à chaque unité de temps. Essaie ensuite ρ = 10 ou 20 : depuis ce départ, les courbes ne se séparent plus.',
        en: 'They separate at t = 16.6 instead of 9.2. A start a thousand times more precise gained only 7.4. While it is small, the gap is multiplied, on average, by the same factor in each unit of time. Then try ρ = 10 or 20: from this start, the curves no longer separate.',
      },
    },
    calculer: (v, langue) => comparer(v['rho']!, v['ecart']!, langue),
  },
};
export default definitions;
