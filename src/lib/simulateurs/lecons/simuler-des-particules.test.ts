import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/simuler-des-particules.json';
import definitions, { dynamique, etat, PUITS, SEUILS, tas, TEMPERATURES, voisines, type Options } from './simuler-des-particules';

const d = definitions['gaz-liquide-solide']!;
const moyenne = (l: number[]) => l.reduce((s, v) => s + v, 0) / l.length;
const ecartType = (l: number[]) => { const m = moyenne(l); return Math.sqrt(l.reduce((s, v) => s + (v - m) ** 2, 0) / (l.length - 1)); };
const energie = (r: ReturnType<typeof dynamique>) => r.mouvement.map((k, i) => (k + r.potentielle[i]!) / r.n);
const chaleur = (r: ReturnType<typeof dynamique>) => r.mouvement.map((k) => k / (r.n - 1));
const ecart = (o: Options) => { const e = energie(dynamique(o)); return Math.max(...e.map((v) => Math.abs(v - e[0]!))); };
const degres = (p: number) => (Math.atan(p) * 180) / Math.PI;

describe('le simulateur', () => {
  it('au départ : la goutte liquide de la question', () => {
    expect(valeursInitiales(d)).toEqual({ T: 0.45, eps: 1 });
    expect(d.calculer({ T: 0.45, eps: 1 }, 'fr').bilan).toContain('liquide');
  });
  it('l’état ne dépend que de T/ε, à tous les réglages, loin des seuils', () => {
    for (const T of TEMPERATURES) for (const eps of PUITS) {
      const e = etat(T, eps), t = T / eps;
      expect(e.nom).toBe(t < 0.3 ? 'solide' : t < 0.6 ? 'liquide' : 'gaz');
      if (e.nom === 'solide') expect(e.gardees).toBeGreaterThan(96);
      else expect(e.gardees).toBeLessThan(75);
      if (e.nom !== 'solide') expect(Math.abs(e.moyenne - SEUILS.voisines)).toBeGreaterThan(0.4);
    }
  });
  it('le même verdict avec d’autres graines, pour les trois rapports de l’essai', () => {
    for (const graine of [1, 2, 3, 4]) for (const [T, nom] of [[0.225, 'solide'], [0.45, 'liquide'], [0.9, 'gaz']] as const) {
      const { film, n } = dynamique({ L: 14, T, h: 0.01, pas: 1500, goutte: true, thermostat: 10, photos: 30, graine });
      const milieu = voisines(film[15]!, 14), fin = new Set(voisines(film[30]!, 14));
      const gardees = (100 * milieu.filter((p) => fin.has(p)).length) / milieu.length, compte = moyenne(film.slice(20).map((p) => (2 * voisines(p, 14).length) / n));
      expect(gardees >= SEUILS.gardees ? 'solide' : compte >= SEUILS.voisines ? 'liquide' : 'gaz').toBe(nom);
    }
  });
  it('les nombres de l’explication sont affichés', () => {
    const { fr, en } = d.prediction.explication;
    for (const [T, eps, a, b] of [[1.8, 1, '2', '2,0'], [0.45, 4, '100', '5,0'], [1.8, 4, '59', '3,9'], [0.45, 1, '59', '3,9']] as const) {
      const bilan = d.calculer({ T, eps }, 'fr').bilan;
      expect(bilan).toContain(`${a} % des paires`);
      expect(bilan).toContain(`${b} voisines`);
      for (const x of [`${a} %`, b]) expect(fr).toContain(x);
      for (const x of [`${a}%`, b.replace(',', '.')]) expect(en).toContain(x);
    }
  });
  it('T et ε multipliés par 4 : le même film, au bit près, deux fois plus vite', () => {
    expect(etat(1.8, 4).film).toEqual(etat(0.45, 1).film);
    expect(d.calculer({ T: 0.45, eps: 1 }, 'fr').instant(30)).toContain('Temps 15,0');
    expect(d.calculer({ T: 1.8, eps: 4 }, 'fr').instant(30)).toContain('Temps 7,5');
  });
  it('points dans la boîte, calcul rapide', () => {
    d.calculer({ T: 0.22, eps: 1 }, 'fr');
    for (const T of TEMPERATURES) for (const eps of PUITS) {
      const r = d.calculer({ T, eps }, 'en');
      expect(r.images).toBe(31);
      for (const i of [0, 30]) {
        const g = r.dessin(i);
        if (estTableau(g)) throw new Error('graphique attendu');
        const p = g.series.at(-1)!.points;
        expect(p).toHaveLength(64);
        expect(p.every((q) => q.x >= 0 && q.x <= 14 && q.y >= 0 && q.y <= 14)).toBe(true);
      }
    }
  });
});

describe('dynamique : ce que disent les cartes', () => {
  it('deux particules liées, comparées à Python', () => {
    expect(python.paire).toEqual({ raideur: 57.15, omega: 10.69, pas_limite: 0.187, pas_limite_choc: 0.029, periode: 0.588, verlet: 0.588 });
    expect(python.potentiel).toEqual({ fond: 1.1225, attraction_max: [1.244, -2.396], coupure: [-0.0163, -0.039], repousse_sur_attire: 10 });
    expect(python.trop_proches).toEqual({ U: 16128, saut: 4.9, energie_fois: 59, vitesse_juste: 127 });
  });
  it('pas de temps : écart en h², explosion à 0,03', () => {
    const graines = Array.from({ length: 20 }, (_, i) => i + 1);
    const e = [0.01, 0.005, 0.0025].map((h) => moyenne(graines.map((graine) => ecart({ h, pas: Math.round(5 / h), graine }))));
    expect(e.map((v) => Number(v.toFixed(4)))).toEqual([0.0048, 0.0012, 0.0003]);
    expect(e[0]! / e[1]!).toBeGreaterThan(3.7);
    expect(graines.filter((graine) => !(ecart({ h: 0.03, pas: 167, graine }) < 1))).toHaveLength(19);
    expect(graines.filter((graine) => !(ecart({ h: 0.04, pas: 125, graine }) < 1))).toHaveLength(20);
    expect(python.energie).toEqual({ rapport_2h: 4, petit: true, h_004_explose: true });
  });
  const longue = dynamique({ pas: 200000 }), T = chaleur(longue);
  it('200 000 pas : énergie bornée, quantité de mouvement nulle', () => {
    const e = energie(longue);
    expect(e.reduce((m, v) => Math.max(m, Math.abs(v - e[0]!)), 0)).toBeLessThan(0.004);
    expect(Math.abs([...longue.vx].reduce((s, v) => s + v, 0))).toBeLessThan(1e-10);
  });
  it('température : départ, palier, fluctuation', () => {
    expect(T[0]).toBeCloseTo(1, 12);
    expect(moyenne(T.slice(2000))).toBeCloseTo(1.36, 2);
    expect((100 * ecartType(T.slice(2000))) / moyenne(T.slice(2000))).toBeCloseTo(5, 0);
    expect(python.temperature).toEqual({ moyenne_pres_de_1_36: true, instants_varient: true });
    const P = longue.viriel.slice(2000).map((w, i) => (T[i + 2000]! * 63) / 144 + w / 288);
    expect(ecartType(P) / moyenne(P)).toBeCloseTo(1 / 3, 1);
    const debuts = Array.from({ length: 20 }, (_, i) => chaleur(dynamique({ pas: 800, graine: i + 1 })));
    expect([0, 100, 200].map((k) => Number(moyenne(debuts.map((t) => t[k]!)).toFixed(2)))).toEqual([1, 1.27, 1.33]);
  });
  it('marges sur 120 tranches de 40 unités, cinq longs calculs : naïve, blocs de 2, 4 et 8 unités', { timeout: 120000 }, () => {
    const STUDENT = [[20, 2.093], [10, 2.262], [5, 2.776]] as const, compte = [0, 0, 0, 0];
    for (const graine of [1, 2, 3, 4, 5]) {
      const A = chaleur(dynamique({ pas: 200000, graine })).slice(2000), vrai = moyenne(A);
      expect(vrai).toBeCloseTo(1.36, 2);
      for (let s = 0; s < 24; s++) {
        const C = A.slice(s * 8000, (s + 1) * 8000), m = moyenne(C);
        const marges = [(1.96 * ecartType(C)) / Math.sqrt(8000), ...STUDENT.map(([n, t]) => (t * ecartType(Array.from({ length: n }, (_, i) => moyenne(C.slice((i * 8000) / n, ((i + 1) * 8000) / n))))) / Math.sqrt(n))];
        marges.forEach((x, k) => { if (Math.abs(m - vrai) < x) compte[k]!++; });
        if (graine === 1 && s === 0) expect([m, marges[0]!, marges[1]!, marges[3]!].map((x) => x.toFixed(3))).toEqual(['1.345', '0.002', '0.016', '0.035']);
      }
    }
    expect(compte).toEqual([19, 101, 111, 114]);
  });
  it('plus petite distance d’un calcul de 100 unités', () => {
    let pres = 9;
    for (const f of dynamique({ pas: 20000, photos: 2000 }).film) for (let i = 0; i < 64; i++) for (let j = 0; j < i; j++) {
      const a = f.x[i]! - f.x[j]!, b = f.y[i]! - f.y[j]!, p = a - 12 * Math.round(a / 12), q = b - 12 * Math.round(b / 12);
      pres = Math.min(pres, Math.sqrt(p * p + q * q));
    }
    expect(pres).toBeCloseTo(0.88, 2);
  });
  it('taille finie', () => {
    const v = ([[6, 9], [16, 24]] as [number, number][]).map(([c, L]) => moyenne(chaleur(dynamique({ c, L, pas: c === 16 ? 12000 : 40000 })).slice(2000)));
    for (const t of v) expect(Math.abs(t - 1.36)).toBeLessThan(0.015);
  });
  it('chaos : la trajectoire se perd, la moyenne non', () => {
    const separation = (bouge: number) => {
      const [a, b] = [0, bouge].map((x) => dynamique({ pas: 3000, photos: 60, bouge: x }).film) as [ReturnType<typeof dynamique>['film'], ReturnType<typeof dynamique>['film']];
      const plus = (u: number) => u - 12 * Math.round(u / 12);
      return 0.25 * a.findIndex((p, k) => moyenne(Array.from(p.x, (x, i) => Math.hypot(plus(x - b[k]!.x[i]!), plus(p.y[i]! - b[k]!.y[i]!)))) > 1);
    };
    expect([separation(1e-6), separation(1e-12)]).toEqual([6.25, 11]);
    const autre = moyenne(chaleur(dynamique({ pas: 42000, bouge: 1e-6 })).slice(2000)), meme = moyenne(T.slice(2000, 42001));
    expect([meme.toFixed(2), autre.toFixed(2)]).toEqual(['1.36', '1.35']);
  });
  it('vitesses : parts au-dessus de 1, 2 et 3 fois la moyenne', () => {
    const parts = [0, 0, 0];
    let n = 0;
    for (let graine = 1; graine <= 100; graine++) {
      const r = dynamique({ pas: 2000, graine }), k = r.mouvement.at(-1)! / 63;
      for (let i = 0; i < 64; i++, n++) for (const j of [1, 2, 3]) if ((r.vx[i]! ** 2 + r.vy[i]! ** 2) / 2 > j * k) parts[j - 1]!++;
    }
    parts.forEach((p, j) => expect(Math.abs((100 * p) / n - python.vitesses.n64[j]!)).toBeLessThan(1.6));
    expect(python.vitesses).toEqual({ infini: [36.8, 13.5, 5], n64: [36.5, 13.1, 4.6] });
  });
  it('gaz peu dense : écart à la loi des gaz parfaits', () => {
    const gaz = (L: number) => {
      const r = Array.from({ length: 20 }, (_, g) => { const s = dynamique({ L, T: 2, pas: 10000, graine: g + 1, reserve: 1.5 }); return { t: moyenne(chaleur(s).slice(2000)), v: moyenne(s.viriel.slice(2000)) }; });
      const e = r.map(({ t, v }) => (100 * v) / 2 / (64 * t));
      return [moyenne(r.map((x) => x.t)).toFixed(2), moyenne(e).toFixed(1), ((2.09 * ecartType(e)) / Math.sqrt(20)).toFixed(1)];
    };
    expect([gaz(32), gaz(45)]).toEqual([['2.12', '3.8', '0.3'], ['2.06', '1.8', '0.2']]);
    expect(python.gaz).toEqual({ B2: 0.526, B3: 1.21, exces: [3.2, 1.5], avec_triplets: [3.7, 1.7], boyle: 1.42 });
  });
  it('thermostat : remettre la température à chaque pas supprime ses variations', () => {
    const t = chaleur(dynamique({ T: 1.36, pas: 4000, thermostat: 1 })).slice(1);
    expect(ecartType(t)).toBeLessThan(1e-10);
  });
  it('liste jamais refaite : l’énergie ne voit rien, les distances si', () => {
    const r = dynamique({ pas: 2000, oubli: 0 }), juste = dynamique({ pas: 2000 }), e = energie(r);
    expect(Math.max(...e.map((v) => Math.abs(v - e[0]!)))).toBeLessThan(0.003);
    expect(Math.abs([...r.vx].reduce((s, v) => s + v, 0))).toBeLessThan(1e-10);
    expect([voisines(r, 12, 0.8).length, voisines(juste, 12, 0.8).length]).toEqual([25, 0]);
    expect(juste.listes).toBe(165);
  });
});

describe('voisines, arbre, rebond, gouttes, tas', () => {
  it('nombres de Python', () => {
    expect(python.voisines).toEqual({ utiles: 11.8, cases: 33.75, liste: 15.9 });
    expect(python.arbre).toEqual({ somme_exacte_nulle: true, somme_arbre_pour_mille: 0.1 });
    expect(python.rebond).toEqual({ e: 0.4, duree: 0.052, e_theorie: 0.4 });
    expect(python.goutte).toEqual({ milieu: 1.002, bord: 0.779, second: 0.997 });
    expect(python.tas).toEqual({ frottement_plus_raide: true, sans_frottement_un_tas: true, sol_lisse_presque_plat: true });
  });
  it('tas : dix graines avec et sans frottement, trois sur sol lisse', { timeout: 120000 }, () => {
    const dix = (mu: number) => Array.from({ length: 10 }, (_, g) => tas({ mu, graine: g + 1 }));
    const [avec, sans] = [dix(0.5), dix(0)], angles = [avec, sans].map((l) => l.map((t) => degres(t.pente)));
    expect(angles.map((l) => [Math.round(moyenne(l)), Math.round(Math.min(...l)), Math.round(Math.max(...l))])).toEqual([[22, 18, 25], [12, 11, 14]]);
    expect(angles.map((l) => ((2.262 * ecartType(l)) / Math.sqrt(10)).toFixed(1))).toEqual(['1.5', '0.9']);
    expect(moyenne([1, 2, 3, 4, 5].map((graine) => degres(tas({ mu: 0.2, graine }).pente)))).toBeGreaterThan(19);
    for (const graine of [1, 2, 3]) expect(tas({ mu: 0, sol: 'lisse', graine }).haut).toBeLessThan(1.2);
    for (const graine of [1, 2, 3]) expect(degres(tas({ sol: 'lisse', graine }).pente)).toBeLessThan(5);
  });
  it('60 grains posés au départ, sans frein ni frottement : énergie stable, sauf si le pas est trop long', () => {
    const ecarts = [0.003, 0.001, 0.01].map((h) => {
      const { energie: e, grains } = tas({ n: 60, mu: 0, frein: 0, verser: false, demi: 200, fin: 40, h });
      expect(grains).toHaveLength(60);
      return (100 * Math.max(...e.map((v) => Math.abs(v - e[0]!)))) / e[0]!;
    });
    expect(ecarts.map((v) => v.toFixed(1))).toEqual(['0.4', '0.1', '4.3']);
  });
});
