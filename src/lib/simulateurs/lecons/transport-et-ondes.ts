import type { Langue } from '../../libelles.ts';
import { nombre, type Definition, type Resultat } from '../types.ts';

// La gaine : 12 m, nœuds tous les 0,1 m, air à 0,1 m/s ; une bouffée 10 °C plus chaude occupe 1 à 4 m au départ.
export const [V, DX, HAUT] = [0.1, 0.1, 10]; // m/s, m, °C
export const [AMONT, CENTRE, LAX, AVAL] = [0, 1, 2, 3];
const SEUIL = 100; // °C : au-delà, le calcul a explosé

export const bouffee = (n = 121, dx = DX) => Array.from({ length: n }, (_, i) => (i * dx > 1 - 1e-6 && i * dx < 4 + 1e-6 ? HAUT : 0));
/** Bosse de « Des bilans aux équations locales » : 10 °C au sommet, centrée à 2 m, écart-type 0,3 m. */
export const bosse = (n: number, dx: number) => Array.from({ length: n }, (_, i) => HAUT * Math.exp(-((i * dx - 2) ** 2) / 0.18));
/** Un pas de temps. `co` : nombre de Courant, un seul ou un par nœud. Hors de la grille, l’écart est nul. */
export function pas(T: number[], co: number | number[], schema: number): number[] {
  return T.map((t, i) => {
    const [g, d, c] = [T[i - 1] ?? 0, T[i + 1] ?? 0, typeof co === 'number' ? co : co[i]!];
    if (schema === AMONT) return t - c * (t - g);
    if (schema === AVAL) return t - c * (d - t);
    return t - (c / 2) * (d - g) + (schema === LAX ? ((c * c) / 2) * (d - 2 * t + g) : 0);
  });
}
export function avancer(T: number[], co: number | number[], schema: number, n: number): number[] {
  for (let k = 0; k < n; k++) T = pas(T, co, schema);
  return T;
}
/** Distance (m) sur laquelle le front de droite passe de 9 à 1 °C, entre nœuds reliés par des segments. */
export function largeur(T: number[], dx = DX): number {
  const passage = (s: number) => {
    const i = T.findLastIndex((t) => t >= s);
    return (i + (T[i]! - s) / (T[i]! - (T[i + 1] ?? 0))) * dx;
  };
  return passage(1) - passage(9);
}
/** Facteur G d’une sinusoïde qui tourne de `theta` radians d’un nœud au suivant : [partie réelle, partie imaginaire]. */
export function facteur(schema: number, co: number, theta: number): [number, number] {
  const [c, s] = [Math.cos(theta), Math.sin(theta)];
  if (schema === AMONT) return [1 - co * (1 - c), -co * s];
  if (schema === AVAL) return [1 + co * (1 - c), -co * s];
  return [schema === LAX ? 1 - co * co * (1 - c) : 1, -co * s];
}
export const module = ([a, b]: [number, number]) => Math.hypot(a, b);
/** Vitesse numérique divisée par la vraie vitesse. */
export const allure = (schema: number, co: number, theta: number) => {
  const [a, b] = facteur(schema, co, theta);
  return -Math.atan2(b, a) / (co * theta);
};

// La corde de « Oscillations et ondes » : 2 m, 20 m/s. Une bosse de 2 cm va vers la droite, puis rencontre le bout.
export const [FIXE, LIBRE, SORTANT] = [0, 1, 2];
/** Hauteurs (cm) après `t` secondes ; `w` : demi-largeur de la bosse (m) ; `n` cases ; schéma saute-mouton. */
export function corde(bord: number, t: number, { w = 0.2, n = 100, co = 0.8, x0 = 1 } = {}): number[] {
  const dx = 2 / n;
  const f = (x: number) => 2 * Math.exp(-(((x - x0) / w) ** 2));
  let ancien = Array.from({ length: n + 1 }, (_, i) => f(i * dx));
  let y = Array.from({ length: n + 1 }, (_, i) => f((i - co) * dx));
  const total = Math.round((t * 20) / (co * dx));
  if (total === 0) return ancien;
  for (let k = 1; k < total; k++) {
    const suite = y.map((h, i) => {
      if (i === 0) return 0;
      if (i < n) return 2 * h - ancien[i]! + co * co * (y[i + 1]! - 2 * h + y[i - 1]!);
      if (bord === FIXE) return 0;
      return bord === LIBRE ? 2 * h - ancien[i]! + 2 * co * co * (y[i - 1]! - h) : h - co * (h - y[i - 1]!);
    });
    [ancien, y] = [y, suite];
  }
  return y;
}

const IMAGES = 11; // toutes les 5 s, de 0 à 50 s
function transport(schema: number, co: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  const parImage = Math.round(5 / co);
  const etats = [bouffee()];
  for (let i = 1; i < IMAGES; i++) etats.push(avancer(etats[i - 1]!, co, schema, parImage));
  const extremes = etats.map((T) => [Math.max(...T), Math.min(...T)] as const);
  // Une fois le seuil dépassé, le calcul reste déclaré explosé.
  const explose = extremes.findIndex(([h, b]) => Math.max(h, -b) > SEUIL);
  const n = (v: number, c = 1) => nombre(v, langue, c);
  const instant = (i: number) => {
    const quand = fr ? `Après ${i * 5} s : ` : `After ${i * 5} s: `;
    if (explose >= 0 && i >= explose) return quand + (fr ? 'le calcul a explosé, avec des écarts de plus de 100 °C.' : 'the calculation has blown up, with gaps of more than 100 °C.');
    const [h, b] = extremes[i]!;
    const l = n(largeur(etats[i]!), 2);
    return quand + (fr ? `le front passe de 9 à 1 °C en ${l} m. Plus haut : ${n(h)} °C. Plus bas : ${n(b)} °C.` : `the front goes from 9 to 1 °C over ${l} m. Highest: ${n(h)} °C. Lowest: ${n(b)} °C.`);
  };
  const points = (T: number[]) => T.map((y, k) => ({ x: k / 10, y }));
  return {
    images: IMAGES,
    dessin: (i) => ({
      x: { min: 0, max: 12, pas: 2, nom: fr ? 'position dans la gaine (m)' : 'position in the duct (m)' },
      y: { min: -5, max: 15, pas: 5, nom: fr ? 'écart avec l’air de la gaine (°C)' : 'gap with the air of the duct (°C)' },
      series: [
        { nom: fr ? 'solution exacte, aux nœuds' : 'exact solution, at the nodes', genre: 'reference', points: points(bouffee().map((_, k) => (k >= 10 + 5 * i && k <= 40 + 5 * i ? HAUT : 0))) },
        { nom: fr ? 'calcul' : 'calculation', genre: 'calcul', points: points(etats[i]!) },
      ],
    }),
    instant,
    bilan: instant(IMAGES - 1),
  };
}

const definitions: Record<string, Definition> = {
  'front-transporte': {
    titre: { fr: 'Transporte la bouffée sur 5 m', en: 'Carry the puff over 5 m' },
    reglages: {
      s: {
        nom: { fr: 'Schéma', en: 'Scheme' },
        choix: [
          { valeur: AMONT, nom: { fr: 'décentré amont', en: 'upwind' } },
          { valeur: CENTRE, nom: { fr: 'centré, Euler en temps', en: 'centred, Euler in time' } },
          { valeur: LAX, nom: { fr: 'Lax-Wendroff', en: 'Lax-Wendroff' } },
        ],
        defaut: AMONT,
      },
      co: {
        nom: { fr: 'Nombre de Courant et pas de temps', en: 'Courant number and time step' },
        choix: [0.25, 0.5, 1, 1.25].map((valeur) => {
          const t = `Co = ${valeur}, Δt = ${valeur} s`;
          return { valeur, nom: { fr: t.replace(',', ' ;').replaceAll('.', ','), en: t } };
        }),
        defaut: 0.5,
      },
    },
    prediction: {
      question: {
        fr: 'Schéma amont, Co = 0,5 : après 50 s, le front passe de 9 à 1 °C en 1,28 m. Tu divises le pas de temps par deux, sans changer les nœuds. Le front sera…',
        en: 'Upwind scheme, Co = 0.5: after 50 s, the front goes from 9 to 1 °C over 1.28 m. You halve the time step and keep the same nodes. The front will be…',
      },
      choix: [
        { fr: 'plus net', en: 'sharper' },
        { fr: 'pareil', en: 'the same' },
        { fr: 'plus étalé', en: 'more spread out' },
      ],
      bonne: 2,
      essai: { s: AMONT, co: 0.25 },
      consigne: { fr: 'Vérifie : décentré amont, Co = 0,25.', en: 'Check it: upwind, Co = 0.25.' },
      explication: {
        fr: 'Il prend maintenant 1,57 m, au lieu de 1,28 m. Chaque pas mélange un peu moins un nœud avec son voisin, mais il en faut deux fois plus, et le total est plus grand. Essaie Co = 1 : le front tient en 0,08 m, entre deux nœuds. Puis Co = 1,25, et les deux autres schémas.',
        en: 'It now takes 1.57 m, instead of 1.28 m. Each step mixes a node with its neighbour a little less, but twice as many steps are needed, and the total is larger. Try Co = 1: the front fits in 0.08 m, between two nodes. Then try Co = 1.25, and the two other schemes.',
      },
    },
    calculer: (v, langue) => transport(v['s']!, v['co']!, langue),
  },
};
export default definitions;

/** Corde lâchée sans vitesse dans son premier mode, 2 cm : erreur au milieu (cm) à 0,05 s, avec n cases et Co = 0,8. */
export function erreurDepart(n: number, naif: boolean): number {
  const s = 4 * Math.sin(Math.PI / (2 * n)) ** 2 * 0.64;
  const total = Math.round(0.625 * n);
  let ancien = 2;
  let y = naif ? 2 : 2 - s;
  for (let k = 1; k < total; k++) [ancien, y] = [y, 2 * y - ancien - s * y];
  return Math.abs(y - 2 * Math.cos((Math.PI * 0.8 * total) / n));
}
