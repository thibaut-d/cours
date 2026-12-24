import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import type { Definition, Resultat } from '../types.ts';

// La route : ρ en voitures par km, x en km, temps en heures dans les calculs. Loi de Greenshields, v = 120 − 0,9 ρ.
export const PLEINE = 400 / 3; // voitures par km : une voiture tous les 7,5 m, comme dans « Simuler une foule d’agents »
export const SOMMET = PLEINE / 2;
export const vitesse = (r: number) => 120 - 0.9 * r; // km/h, celle des voitures
export const debit = (r: number) => r * vitesse(r); // voitures par heure
export const onde = (r: number) => 120 - 1.8 * r; // km/h, Q′(ρ) : celle de l’information
/** Vitesse d’un saut entre deux densités (km/h). */
export const saut = (g: number, d: number) => 120 - 0.9 * (g + d);

/** Flux à l’interface, en voitures par heure ; `l` = Δt/Δx (h/km). */
export type Flux = (g: number, d: number, l: number) => number;
const moyenne = (g: number, d: number) => (debit(g) + debit(d)) / 2;
export const centre: Flux = moyenne;
export const laxFriedrichs: Flux = (g, d, l) => moyenne(g, d) - (d - g) / (2 * l);
export const rusanov: Flux = (g, d) => moyenne(g, d) - (Math.max(Math.abs(onde(g)), Math.abs(onde(d))) / 2) * (d - g);
/** Le plus petit de ce qui veut sortir de la case de gauche et de ce qui peut entrer dans celle de droite. */
export const godunov: Flux = (g, d) => Math.min(debit(Math.min(g, SOMMET)), debit(Math.max(d, SOMMET)));
export const roe: Flux = (g, d) => (saut(g, d) >= 0 ? debit(g) : debit(d));

export const minmod = (a: number, b: number) => (a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b);
/** Plus grande vitesse d’onde |Q′(ρ)| présente sur la route (km/h). Le principe du maximum la borne ensuite. */
export const ondeMax = (r: number[]) => Math.max(1e-9, ...r.map((v) => Math.abs(onde(v))));
/** `co` : nombre de Courant, max|Q′(ρ)| Δt/Δx ; ou bien `dt`, en secondes. */
export type Options = { co?: number; dt?: number; pente?: 'aucune' | 'limitee' | 'centree'; anneau?: boolean; plafond?: { case: number; q: number } };
/** Avance les moyennes `r` pendant `secondes`. Avec une pente : méthode de Heun. Sans anneau, la route continue au-delà des bouts. */
export function avancer(r: number[], flux: Flux, secondes: number, dx: number, { co = 0.9, dt, pente = 'aucune', anneau = false, plafond }: Options = {}): number[] {
  const n = Math.ceil(secondes / 3600 / (dt ? dt / 3600 : (co * dx) / ondeMax(r)) - 1e-9);
  const l = secondes / 3600 / Math.max(1, n) / dx;
  const N = r.length;
  const lire = (u: number[], i: number) => u[anneau ? (i + N) % N : Math.max(0, Math.min(N - 1, i))]!;
  const euler = (u: number[]) => {
    const p = (i: number) => {
      if (pente === 'aucune') return 0;
      const [a, b] = [lire(u, i) - lire(u, i - 1), lire(u, i + 1) - lire(u, i)];
      return pente === 'limitee' ? minmod(a, b) : (a + b) / 2;
    };
    const f = Array.from({ length: N + 1 }, (_, i) => {
      const q = flux(lire(u, i - 1) + p(i - 1) / 2, lire(u, i) - p(i) / 2, l);
      return plafond?.case === i ? Math.min(q, plafond.q) : q;
    });
    return u.map((v, i) => v - l * (f[i + 1]! - f[i]!));
  };
  for (let k = 0; k < Math.max(1, n); k++) {
    const e = euler(r);
    if (pente === 'aucune') r = e;
    else {
      const f = euler(e);
      r = r.map((v, i) => (v + f[i]!) / 2);
    }
  }
  return r;
}
/** Forme qui ne conserve pas les voitures : ∂ρ/∂t = −Q′(ρ)·∂ρ/∂x, décentrée. */
export function nonConservatif(r: number[], secondes: number, dx: number, co = 0.9): number[] {
  const n = Math.ceil(secondes / 3600 / ((co * dx) / ondeMax(r)) - 1e-9);
  const l = secondes / 3600 / n / dx;
  for (let k = 0; k < n; k++) r = r.map((v, i) => v - l * (Math.max(onde(v), 0) * (v - (r[i - 1] ?? v)) + Math.min(onde(v), 0) * ((r[i + 1] ?? v) - v)));
  return r;
}
/** Densité exacte à la place x (km) après `s` secondes, pour un départ à deux densités séparées en x = 0. */
export function exacte(x: number, s: number, g: number, d: number): number {
  const t = s / 3600;
  if (g <= d) return x < saut(g, d) * t ? g : d;
  return t === 0 ? (x < 0 ? g : d) : Math.max(d, Math.min(g, (120 - x / t) / 1.8));
}
export const centres = (a: number, b: number, dx: number) => Array.from({ length: Math.round((b - a) / dx) }, (_, i) => a + (i + 0.5) * dx);
export const marche = (x: number[], g: number, d: number) => x.map((v) => (v < 0 ? g : d));

const [BOUT, DX, PAR_IMAGE, IMAGES] = [4, 0.1, 10, 13]; // km de chaque côté, km, s, images : deux minutes
function route(g: number, d: number, langue: Langue): Resultat {
  const fr = langue === 'fr';
  // Nombres écrits sans toLocaleString : son premier appel prend à lui seul plus de 50 ms. Aucun n’atteint 1 000 ici.
  const n = (v: number, c = 0) => {
    const t = Math.abs(v).toFixed(c);
    return (v < 0 && Number(t) !== 0 ? '−' : '') + (fr ? t.replace('.', ',') : t);
  };
  const x = centres(-BOUT, BOUT, DX);
  const etats = [marche(x, g, d)];
  for (let i = 1; i < IMAGES; i++) etats.push(avancer(etats[i - 1]!, godunov, PAR_IMAGE, DX));
  const w = saut(g, d);
  const signe = (v: number, c = 0) => (v > 0 ? '+' : '') + n(v, c);
  const instant = (i: number) => {
    const s = i * PAR_IMAGE;
    const zone = (r: number) => {
      if (r === 0) return fr ? 'la route est vide' : 'the road is empty';
      if (r === PLEINE) return fr ? 'les voitures sont à l’arrêt' : 'the cars are stopped';
      return fr ? `les voitures roulent à ${n(vitesse(r))} km/h` : `the cars drive at ${n(vitesse(r))} km/h`;
    };
    const rouler = fr ? `À gauche, ${zone(g)} ; à droite, ${zone(d)}.` : `On the left, ${zone(g)}; on the right, ${zone(d)}.`;
    const quand = fr ? `Après ${s} s : ` : `After ${s} s: `;
    if (g === d) return `${quand}${fr ? 'les deux densités sont égales. Il n’y a pas de frontière, et rien ne change.' : 'the two densities are equal. There is no boundary, and nothing changes.'} ${rouler}`;
    if (i === 0) return `${fr ? 'Départ : la densité change d’un coup en 0 km.' : 'Start: the density changes abruptly at 0 km.'} ${rouler}`;
    if (g < d) {
      const sens = w > 0 ? (fr ? 'elle avance, dans le sens de la marche' : 'it moves forward, with the traffic') : w < 0 ? (fr ? 'elle recule, contre le sens de la marche' : 'it moves backward, against the traffic') : fr ? 'elle ne bouge pas' : 'it does not move';
      return `${quand}${fr ? `dans le modèle, la frontière reste nette ; le calcul l’étale sur quelques cases au plus. Elle est à ${signe((w * s) / 3600, 2)} km. Sa vitesse est de ${signe(w)} km/h : ${sens}.` : `in the model, the boundary stays sharp; the calculation spreads it over a few cells at most. It is at ${signe((w * s) / 3600, 2)} km. Its speed is ${signe(w)} km/h: ${sens}.`} ${rouler}`;
    }
    const [a, b] = [(onde(g) * s) / 3600, (onde(d) * s) / 3600];
    return `${quand}${fr ? `plus de frontière nette. La densité baisse peu à peu, de ${signe(a, 2)} à ${signe(b, 2)} km.` : `no sharp boundary any more. The density falls little by little, from ${signe(a, 2)} to ${signe(b, 2)} km.`} ${rouler}`;
  };
  const juste = (s: number) => {
    const t = s / 3600;
    const coins = g <= d ? [w * t, w * t] : [onde(g) * t, onde(d) * t];
    return [{ x: -BOUT, y: g }, { x: coins[0]!, y: g }, { x: coins[1]!, y: d }, { x: BOUT, y: d }];
  };
  return {
    images: IMAGES,
    dessin: (i) => {
      const series: Serie[] = [
        { nom: fr ? 'solution exacte du modèle' : 'exact solution of the model', genre: 'reference', points: juste(i * PAR_IMAGE) },
        { nom: fr ? 'calcul, cases de 100 m' : 'calculation, 100 m cells', genre: 'calcul', points: x.map((v, k) => ({ x: v, y: etats[i]![k]! })) },
      ];
      return {
        x: { min: -BOUT, max: BOUT, pas: 1, nom: fr ? 'place sur la route (km), sens de la marche →' : 'place on the road (km), driving direction →' },
        y: { min: 0, max: 150, pas: 50, nom: fr ? 'densité (voitures par km)' : 'density (cars per km)' },
        series,
      };
    },
    instant,
    bilan: instant(IMAGES - 1),
  };
}

const densites = (v: number[]) => v.map((valeur) => {
  const t = `${Math.round(valeur)}`;
  const plein = Math.abs(valeur - PLEINE) < 1e-9;
  return { valeur, nom: { fr: plein ? `${t} (à l’arrêt)` : valeur === 0 ? '0 (route vide)' : t, en: plein ? `${t} (stopped)` : valeur === 0 ? '0 (empty road)' : t } };
});
export const [GAUCHES, DROITES] = [[20, 40, 60, 80, 100, PLEINE], [0, 20, 40, 60, 80, 100, PLEINE]];

const definitions: Record<string, Definition> = {
  'deux-densites': {
    titre: { fr: 'Deux densités se rencontrent', en: 'Two densities meet' },
    reglages: {
      g: { nom: { fr: 'À gauche, derrière (voitures par km)', en: 'On the left, behind (cars per km)' }, choix: densites(GAUCHES), defaut: 40 },
      d: { nom: { fr: 'À droite, devant (voitures par km)', en: 'On the right, ahead (cars per km)' }, choix: densites(DROITES), defaut: 100 },
    },
    prediction: {
      question: {
        fr: 'Avec 40 voitures par km à gauche et 100 à droite, la frontière recule. Tu ne changes que la gauche : 20 au lieu de 40. La frontière…',
        en: 'With 40 cars per km on the left and 100 on the right, the boundary moves backward. You change only the left: 20 instead of 40. The boundary…',
      },
      choix: [
        { fr: 'recule encore, moins vite', en: 'still moves backward, more slowly' },
        { fr: 's’arrête', en: 'stops' },
        { fr: 'avance', en: 'moves forward' },
      ],
      bonne: 2,
      essai: { g: 20, d: 100 },
      consigne: { fr: 'Vérifie : 20 à gauche, 100 à droite, jusqu’à 120 s.', en: 'Check it: 20 on the left, 100 on the right, up to 120 s.' },
      explication: {
        fr: 'Elle avance, à +12 km/h, alors qu’elle reculait à −6 km/h. Les voitures arrivent maintenant moins nombreuses que celles qui partent devant : la zone dense perd ses voitures par l’arrière. Rien n’a changé à droite. Essaie ensuite 100 à gauche et 20 à droite : la frontière ne reste pas nette. Puis deux densités égales.',
        en: 'It moves forward, at +12 km/h, whereas it moved backward at −6 km/h. Fewer cars now arrive than leave at the front: the dense zone loses its cars from the rear. Nothing has changed on the right. Then try 100 on the left and 20 on the right: the boundary does not stay sharp. Then two equal densities.',
      },
    },
    calculer: (v, langue) => route(v['g']!, v['d']!, langue),
  },
};
export default definitions;
