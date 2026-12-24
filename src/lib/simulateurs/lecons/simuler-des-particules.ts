import type { Langue } from '../../libelles.ts';
import type { Serie } from '../dessin.ts';
import { choix, nombre, type Definition, type Resultat } from '../types.ts';
import { generateur } from './hasard-et-lois.ts';

/**
 * Particules de Lennard-Jones dans une boîte plate périodique, en unités réduites (σ = m = k_B = 1).
 * Seulement + − × ÷ et √ : la même longue trajectoire sort de toutes les machines.
 */
export type Options = {
  /** Côté du carré de départ : n = c × c. */
  c?: number; L?: number; T?: number; eps?: number; h?: number; pas?: number; graine?: number;
  /** Départ serré en triangles au milieu de la boîte, ou en carrés dans toute la boîte. */
  goutte?: boolean;
  /** Tous les combien de pas les vitesses sont ramenées à T ; 0 : jamais. */
  thermostat?: number;
  coupure?: number; reserve?: number;
  /** La liste n’est plus refaite après ce pas. */
  oubli?: number;
  /** Déplacement de la première particule au départ. */
  bouge?: number;
  /** Nombre de photos des positions, en plus du départ. */
  photos?: number;
};
export type Photo = { x: Float64Array; y: Float64Array };

export function dynamique(o: Options = {}) {
  const { c = 8, L = 12, T = 1, eps = 1, h = 0.005, pas = 1000, graine = 2026, goutte = false, thermostat = 0, coupure = 2.5, reserve = 0.4, oubli = Infinity, bouge = 0, photos = 1 } = o;
  const n = c * c, hasard = generateur(graine), zeros = () => new Float64Array(n);
  const x = zeros(), y = zeros(), vx = zeros(), vy = zeros(), fx = zeros(), fy = zeros(), x0 = zeros(), y0 = zeros();
  const a = goutte ? 1.12 : L / c, b = goutte ? (a * Math.sqrt(3)) / 2 : a;
  for (let i = 0; i < n; i++) {
    const l = Math.floor(i / c);
    x[i] = L / 2 + ((i % c) - (c - 1) / 2 + (goutte ? (l % 2 ? 0.25 : -0.25) : 0)) * a;
    y[i] = L / 2 + (l - (c - 1) / 2) * b;
    vx[i] = hasard() + hasard() + hasard() - 1.5;
    vy[i] = hasard() + hasard() + hasard() - 1.5;
  }
  x[0]! += bouge;
  const cinetique = () => { let e = 0; for (let i = 0; i < n; i++) e += vx[i]! * vx[i]! + vy[i]! * vy[i]!; return e / 2; };
  const regler = () => { const f = Math.sqrt((T * (n - 1)) / cinetique()); for (let i = 0; i < n; i++) { vx[i]! *= f; vy[i]! *= f; } };
  let sx = 0, sy = 0;
  for (let i = 0; i < n; i++) { sx += vx[i]! / n; sy += vy[i]! / n; }
  for (let i = 0; i < n; i++) { vx[i]! -= sx; vy[i]! -= sy; }
  regler();

  const I = new Int32Array((n * n) / 2), J = new Int32Array((n * n) / 2), D = L / 2, rayon2 = (coupure + reserve) * (coupure + reserve), coupure2 = coupure * coupure;
  const s6 = 1 / (coupure2 * coupure2 * coupure2), saut = 4 * eps * s6 * (s6 - 1);
  let paires = 0, listes = 0, U = 0, W = 0;
  const lister = () => {
    paires = 0;
    listes++;
    for (let i = 0; i < n; i++) {
      x[i]! -= L * Math.floor(x[i]! / L);
      y[i]! -= L * Math.floor(y[i]! / L);
      x0[i] = x[i]!;
      y0[i] = y[i]!;
      for (let j = 0; j < i; j++) {
        let p = x[i]! - x[j]!, q = y[i]! - y[j]!;
        if (p > D) p -= L; else if (p < -D) p += L;
        if (q > D) q -= L; else if (q < -D) q += L;
        if (p * p + q * q < rayon2) { I[paires] = i; J[paires++] = j; }
      }
    }
  };
  const forces = () => {
    fx.fill(0);
    fy.fill(0);
    U = 0;
    W = 0;
    for (let k = 0; k < paires; k++) {
      const i = I[k]!, j = J[k]!;
      let p = x[i]! - x[j]!, q = y[i]! - y[j]!;
      while (p > D) p -= L;
      while (p < -D) p += L;
      while (q > D) q -= L;
      while (q < -D) q += L;
      const d2 = p * p + q * q;
      if (d2 >= coupure2) continue;
      const u = 1 / d2, s = u * u * u, w = 24 * eps * s * (2 * s - 1), g = w * u;
      U += 4 * eps * s * (s - 1) - saut;
      W += w;
      fx[i]! += g * p; fy[i]! += g * q;
      fx[j]! -= g * p; fy[j]! -= g * q;
    }
  };
  lister();
  forces();
  const potentielle = [U], mouvement = [cinetique()], viriel = [W], film: Photo[] = [{ x: x.slice(), y: y.slice() }];
  for (let t = 1; t <= pas; t++) {
    let loin = 0;
    for (let i = 0; i < n; i++) {
      vx[i]! += (h / 2) * fx[i]!;
      vy[i]! += (h / 2) * fy[i]!;
      x[i]! += h * vx[i]!;
      y[i]! += h * vy[i]!;
      const p = x[i]! - x0[i]!, q = y[i]! - y0[i]!, d = p * p + q * q;
      if (d > loin) loin = d;
    }
    // Deux particules peuvent se rapprocher de deux fois le plus grand déplacement.
    if (loin > (reserve * reserve) / 4 && t <= oubli) lister();
    forces();
    for (let i = 0; i < n; i++) { vx[i]! += (h / 2) * fx[i]!; vy[i]! += (h / 2) * fy[i]!; }
    if (thermostat && t % thermostat === 0) regler();
    potentielle.push(U);
    mouvement.push(cinetique());
    viriel.push(W);
    if (t % Math.round(pas / photos) === 0) film.push({ x: x.slice(), y: y.slice() });
  }
  return { n, L, h, x, y, vx, vy, potentielle, mouvement, viriel, film, listes, paires };
}

/** Paires de particules à moins de `R`, bords périodiques compris. */
export function voisines({ x, y }: Photo, L: number, R = 1.5): number[] {
  const n = x.length, sortie: number[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
    const a = x[i]! - x[j]!, b = y[i]! - y[j]!, p = a - L * Math.round(a / L), q = b - L * Math.round(b / L);
    if (p * p + q * q < R * R) sortie.push(i * n + j);
  }
  return sortie;
}

/** Deux règles, écrites avant de regarder : paires restées voisines depuis la mi-temps, puis nombre de voisines. */
export const SEUILS = { gardees: 90, voisines: 3 };
const BOITE = 14, PAS = 1500, PHOTOS = 30;
/** Le pas suit l’unité de temps, σ·√(m/ε) : même T/ε, même film, au bit près quand ε est multiplié par 4. */
const H = (eps: number) => 0.01 / Math.sqrt(eps);
export function etat(T: number, eps: number) {
  const { film, n } = dynamique({ L: BOITE, T, eps, h: H(eps), pas: PAS, goutte: true, thermostat: 10, photos: PHOTOS });
  const compte = film.map((p) => (2 * voisines(p, BOITE).length) / n);
  const milieu = voisines(film[PHOTOS / 2]!, BOITE), fin = new Set(voisines(film[PHOTOS]!, BOITE));
  const gardees = (100 * milieu.filter((p) => fin.has(p)).length) / milieu.length;
  const tiers = compte.slice((2 * PHOTOS) / 3), moyenne = tiers.reduce((s, v) => s + v, 0) / tiers.length;
  return { film, compte, gardees, moyenne, nom: gardees >= SEUILS.gardees ? 'solide' : moyenne >= SEUILS.voisines ? 'liquide' : 'gaz' } as const;
}

/**
 * Grains poussés par la pesanteur, unités : diamètre moyen, masse d’un grain moyen, pesanteur. Sol : `colles`, grains fixes ; `lisse`, un plan.
 * 150 grains environ : au-delà, le tas atteint la hauteur de chute. Toutes les paires sont comparées quand la liste est refaite.
 * `frein` : 2·l·√(k/2)/√(π² + l²), avec l = −ln 0,4 : un choc de face rend 40 % de la vitesse. Écrit en nombre, pour n’avoir ici que + − × ÷ et √.
 * `verser: false` : tous les grains sont là au départ, en rangées, sans se toucher. `suivi` : énergie (mouvement, hauteur, ressorts), tous les dixièmes de temps.
 */
export function tas({ n = 150, mu = 0.5, sol = 'colles', graine = 2026, fin = 25, k = 2000, frein = 17.708627984307533, h = 0.003, demi = 30, verser = true }: { n?: number; mu?: number; sol?: 'colles' | 'lisse'; graine?: number; fin?: number; k?: number; frein?: number; h?: number; demi?: number; verser?: boolean } = {}) {
  const hasard = generateur(graine), fixes = sol === 'colles' ? 2 * demi + 1 : 0, N = fixes + n, zeros = () => new Float64Array(N);
  const x = zeros(), y = zeros(), vx = zeros(), vy = zeros(), w = zeros(), R = zeros(), fx = zeros(), fy = zeros(), tour = zeros(), x0 = zeros(), y0 = zeros(), glisseSol = zeros();
  const glisse = new Float64Array(N * N); // ressort de frottement de chaque contact
  for (let i = 0; i < fixes; i++) { x[i] = i - demi; y[i] = -0.5; R[i] = 0.5; }
  for (let i = fixes; i < N; i++) R[i] = 0.45 + 0.1 * hasard();
  const kt = k / 2, chaque = Math.round(0.5 / h), pas = Math.round(((verser ? n * 0.5 : 0) + fin) / h), energie: number[] = [];
  if (!verser) for (let i = 0; i < n; i++) { x[fixes + i] = (i % 10 - 4.5) * 1.3 + 0.2 * (hasard() - 0.5); y[fixes + i] = 0.7 + 1.3 * Math.floor(i / 10); }
  let actifs = verser ? fixes : N, liste: number[] = [], refaire = true;
  // Force le long du contact : ressort et amortisseur, plafonnés à mu fois la force qui presse.
  const frotter = (g: number, ut: number, fn: number) => { const ft = -kt * g - (frein / 2) * ut, plafond = mu * fn; return ft > plafond ? plafond : ft < -plafond ? -plafond : ft; };
  const garder = (g: number, ft: number, fn: number) => (Math.abs(ft) < mu * fn ? g : -ft / kt);
  const carre = (v: number) => v * v;
  for (let t = 0; t < pas; t++) {
    if (!verser && t % Math.round(0.1 / h) === 0) {
      let e = 0;
      for (let i = fixes; i < N; i++) {
        e += 4 * R[i]! * R[i]! * ((carre(vx[i]!) + carre(vy[i]!)) / 2 + y[i]!);
        for (let j = 0; j < i; j++) { const s = R[i]! + R[j]! - Math.sqrt(carre(x[i]! - x[j]!) + carre(y[i]! - y[j]!)); if (s > 0) e += (k * s * s) / 2; }
      }
      energie.push(e);
    }
    if (t % chaque === 0 && actifs < N) { x[actifs] = (hasard() - 0.5) * 1.5; y[actifs] = 11; vy[actifs] = -2.5; actifs++; refaire = true; }
    for (let i = fixes; i < actifs && !refaire; i++) if (carre(x[i]! - x0[i]!) + carre(y[i]! - y0[i]!) > 0.0225) refaire = true;
    if (refaire) {
      refaire = false;
      liste = [];
      for (let i = fixes; i < actifs; i++) {
        x0[i] = x[i]!;
        y0[i] = y[i]!;
        for (let j = 0; j < i; j++) if (carre(x[i]! - x[j]!) + carre(y[i]! - y[j]!) < carre(R[i]! + R[j]! + 0.3)) liste.push(i, j);
      }
    }
    for (let i = fixes; i < actifs; i++) {
      fx[i] = 0;
      fy[i] = -4 * R[i]! * R[i]!;
      tour[i] = 0;
      if (sol === 'colles') continue;
      const s = R[i]! - y[i]!;
      if (s <= 0) { glisseSol[i] = 0; continue; }
      const ut = vx[i]! + w[i]! * R[i]!, fn = Math.max(0, k * s - frein * vy[i]!), g = glisseSol[i]! + h * ut, ft = frotter(g, ut, fn);
      glisseSol[i] = garder(g, ft, fn);
      fy[i]! += fn;
      fx[i]! += ft;
      tour[i]! += ft * R[i]!;
    }
    for (let q = 0; q < liste.length; q += 2) {
      const i = liste[q]!, j = liste[q + 1]!, a = x[i]! - x[j]!, b = y[i]! - y[j]!, d2 = a * a + b * b, s = R[i]! + R[j]!;
      if (d2 >= s * s) { glisse[i * N + j] = 0; continue; }
      const d = Math.sqrt(d2), p = a / d, r = b / d, ux = vx[i]! - vx[j]!, uy = vy[i]! - vy[j]!;
      const ut = uy * p - ux * r - (w[i]! * R[i]! + w[j]! * R[j]!), fn = Math.max(0, k * (s - d) - frein * (ux * p + uy * r));
      const g = glisse[i * N + j]! + h * ut, ft = frotter(g, ut, fn), X = fn * p - ft * r, Y = fn * r + ft * p;
      glisse[i * N + j] = garder(g, ft, fn);
      fx[i]! += X; fy[i]! += Y;
      fx[j]! -= X; fy[j]! -= Y;
      tour[i]! -= ft * R[i]!;
      tour[j]! -= ft * R[j]!;
    }
    for (let i = fixes; i < actifs; i++) {
      if (y[i]! < -3) { vx[i] = vy[i] = 0; continue; } // sorti du sol : on l’oublie
      const m = 4 * R[i]! * R[i]!;
      vx[i]! += (h * fx[i]!) / m;
      vy[i]! += (h * fy[i]!) / m;
      w[i]! += (2 * h * tour[i]!) / (m * R[i]! * R[i]!);
      x[i]! += h * vx[i]!;
      y[i]! += h * vy[i]!;
    }
  }
  const grains = Array.from({ length: n }, (_, i) => ({ x: x[fixes + i]!, y: y[fixes + i]!, r: R[fixes + i]! })).filter((g) => g.y > -1);
  const somme = (f: (g: (typeof grains)[number]) => number) => grains.reduce((s, g) => s + f(g), 0);
  let vitesse = 0;
  for (let i = fixes; i < N; i++) if (y[i]! > -1) vitesse = Math.max(vitesse, Math.sqrt(carre(vx[i]!) + carre(vy[i]!)));
  // Pour un tas en triangle, hauteur moyenne / distance moyenne au milieu = pente des bords.
  return { grains, pente: somme((g) => g.y) / somme((g) => Math.abs(g.x)), haut: Math.max(...grains.map((g) => g.y + g.r)), large: Math.max(...grains.map((g) => g.x + g.r)) - Math.min(...grains.map((g) => g.x - g.r)), vitesse, energie };
}

const NOMS: Record<string, Record<Langue, string>> = { solide: { fr: 'solide', en: 'solid' }, liquide: { fr: 'liquide', en: 'liquid' }, gaz: { fr: 'gaz', en: 'gas' } };
function boite(T: number, eps: number, langue: Langue): Resultat {
  const fr = langue === 'fr', e = etat(T, eps), f = (v: number, k = 1) => nombre(v, langue, k);
  const dessin = (i: number) => {
    const p = e.film[i]!;
    const points = Array.from(p.x, (x, k) => ({ x: x - BOITE * Math.floor(x / BOITE), y: p.y[k]! - BOITE * Math.floor(p.y[k]! / BOITE) }));
    const bord = [{ x: 0, y: 0 }, { x: BOITE, y: 0 }, { x: BOITE, y: BOITE }, { x: 0, y: BOITE }, { x: 0, y: 0 }];
    const series: Serie[] = [{ nom: fr ? 'bord de la boîte' : 'edge of the box', genre: 'reference', points: bord }, { nom: fr ? '64 particules' : '64 particles', genre: 'points', points }];
    return { x: { min: 0, max: BOITE, pas: 4, nom: fr ? 'x (en σ)' : 'x (in σ)' }, y: { min: 0, max: BOITE, pas: 4, nom: fr ? 'y (en σ)' : 'y (in σ)' }, series, egal: true };
  };
  return {
    images: PHOTOS + 1,
    dessin,
    instant: (i) => fr
      ? `Temps ${f((i * PAS * H(eps)) / PHOTOS)}. Chaque particule a ${f(e.compte[i]!)} voisines en moyenne, à moins de 1,5 σ.`
      : `Time ${f((i * PAS * H(eps)) / PHOTOS)}. Each particle has ${f(e.compte[i]!)} neighbours on average, within 1.5 σ.`,
    bilan: fr
      ? `Température ${f(T, 2)}, creux ${f(eps, 2)}. Depuis la mi-temps, ${f(e.gardees, 0)} % des paires voisines le sont restées. Au dernier tiers : ${f(e.moyenne)} voisines en moyenne. D’après nos deux règles : ${NOMS[e.nom]!.fr}.`
      : `Temperature ${f(T, 2)}, well ${f(eps, 2)}. Since half-time, ${f(e.gardees, 0)}% of the neighbouring pairs have stayed neighbours. In the last third: ${f(e.moyenne)} neighbours on average. By our two rules: ${NOMS[e.nom]!.en}.`,
  };
}

export const [TEMPERATURES, PUITS] = [[0.22, 0.45, 0.9, 1.8], [0.25, 1, 4]];
const definitions: Record<string, Definition> = {
  'gaz-liquide-solide': {
    titre: { fr: 'Gaz, liquide ou solide ?', en: 'Gas, liquid or solid?' },
    reglages: {
      T: { nom: { fr: 'Température (k_B·T, en unités du calcul)', en: 'Temperature (k_B·T, in calculation units)' }, choix: choix(TEMPERATURES, '', 2), defaut: 0.45 },
      eps: { nom: { fr: 'Force d’attraction : profondeur du creux ε', en: 'Strength of attraction: depth of the well ε' }, choix: choix(PUITS, '', 2), defaut: 1 },
    },
    prediction: {
      question: {
        fr: 'À la température 0,45, avec un creux de 1, les particules forment une goutte liquide. Multiplie les deux par quatre : température 1,8 et creux 4. Que verras-tu ?',
        en: 'At temperature 0.45, with a well of 1, the particles form a liquid drop. Multiply both by four: temperature 1.8 and well 4. What will you see?',
      },
      choix: [
        { fr: 'Un gaz : la chaleur les sépare', en: 'A gas: the heat separates them' },
        { fr: 'Un liquide, encore', en: 'A liquid, again' },
        { fr: 'Un solide : l’attraction les fige', en: 'A solid: the attraction freezes them' },
      ],
      bonne: 1,
      essai: { T: 1.8, eps: 4 },
      consigne: { fr: 'Vérifie : monte d’abord la température seule à 1,8, puis reviens à 0,45 et mets le creux seul à 4. Finis par les deux ensemble.', en: 'Check it: first raise the temperature alone to 1.8, then go back to 0.45 and set the well alone to 4. Finish with both together.' },
      explication: {
        fr: 'Un liquide, encore. La température seule, à 1,80 avec un creux de 1, donne un gaz : 2 % des paires restent voisines, et chaque particule a 2,0 voisines. Le creux seul, à 4 avec une température de 0,45, donne un solide : 100 % et 5,0. Les deux ensemble se compensent exactement : 59 % et 3,9, les mêmes nombres qu’au départ. Le film est le même, seulement deux fois plus rapide. Cherche ce qui reste égal dans les deux cas : la température divisée par le creux.',
        en: 'A liquid, again. Temperature alone, at 1.80 with a well of 1, gives a gas: 2% of the pairs stay neighbours, and each particle has 2.0 neighbours. The well alone, at 4 with a temperature of 0.45, gives a solid: 100% and 5.0. The two together cancel out exactly: 59% and 3.9, the same numbers as at the start. The film is the same, only twice as fast. Look for what stays equal in both cases: the temperature divided by the well.',
      },
    },
    calculer: (v, langue) => boite(v['T']!, v['eps']!, langue),
  },
};
export default definitions;
