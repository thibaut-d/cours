import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/projet-astronomie.json';
import definitions, { angle, avance, avancer, depart, depuisSoleil, GM, trajet, type Corps } from './projet-astronomie';

const d = definitions['mercure-mille-ans']!;
const calcul = (methode: number, jours: number, ans: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ methode, jours, ans }, langue);
const HUIT = [1, 2, 3, 4, 5, 6, 7, 8];
const LONG = 180_000; // calculs longs : large, le poste peut être chargé

// JPL Horizons, DE441, positions depuis le Soleil (ua), consulté le 24 décembre 2026.
// 1er janvier 2100, 2480, 2490 et 3000 : à 12 h (TDB) pour des siècles de 36 525 jours comptés depuis 2000. M10 : rang × 10 jours après le départ.
const JPL2100 = [[0.2475113,-0.3478859,-0.0511186],[0.6842481,0.2373629,-0.0361293],[-0.1660593,0.9692423,-0.0002171],[0.6035099,1.3841621,0.0143449],[-5.3731759,-0.9120304,0.1238896],[-9.152347,-3.0816462,0.4182563],[18.8644123,6.5506733,-0.2196428],[-29.0596661,8.233669,0.5002351]];
const JPL3000 = [[-0.0902935,-0.456984,-0.0298654],[0.7251468,-0.0047258,-0.0412573],[-0.065213,0.9819282,-0.0021828],[-1.0454034,-1.1664953,-0.0013472],[-4.5364007,2.8665933,0.0858245],[8.414451,4.0845079,-0.4082529],[4.8280193,-18.8415322,-0.1269496],[25.41873,-15.9562079,-0.2581881]];
const M2480 = [-0.1848567,-0.4255137,-0.0182872];
const M2490 = [0.1410047,0.2751401,0.0098874];
// départ du JPL avec tous ses chiffres : positions (ua), puis vitesses (ua par jour)
const X16 = [
  -0.007137179161607904, -0.002795997495567612, 0.0002062985061910257,
  -0.1372307845370601, -0.450083615630924, -0.02439200845186075,
  -0.725439475506997, -0.03545030569537367, 0.04122048053303724,
  -0.1842959633455135, 0.9644233549653828, 0.0002051592306825703,
  1.383578742584679, -0.01621231564790753, -0.03426136426966323,
  3.994039981964449, 2.935780109470535, -0.1015789781275531,
  6.399271680371201, 6.567193619416989, -0.3688701277386623,
  14.42471943522018, -13.73711746626653, -0.2379353892930592,
  16.80490978889128, -24.99455888678026, 0.1274291784264387,
];
const V16 = [
  0.000005378460339618783, -0.000007406916207973516, -9.43429343213747e-8,
  0.02137177412835578, -0.006455396660044871, -0.002487957757771483,
  0.0008034959761149407, -0.02030262561844178, -0.0003235458586621571,
  -0.01719773059488726, -0.003171318776957088, -7.01012629730178e-8,
  0.0006768779813732038, 0.01517984117494233, 0.0003015574196696519,
  -0.004562935066413099, 0.006435799094013335, 0.00007548517732342305,
  -0.004286973413503631, 0.003882908781806891, 0.0001028535064646593,
  0.002683484051759769, 0.002665288979504713, -0.00002486640648937235,
  0.002584652719387356, 0.001769493903808153, -0.00009600395792023744,
];
const M10: Record<number, number[]> = {"3653": [0.3205636,-0.2440762,-0.0493111],
  "16000": [-0.3789802,-0.1920674,0.0185565],
  "16001": [-0.2489874,-0.3853394,-0.0091261],
  "16002": [-0.042205,-0.4626915,-0.0342344],
  "16003": [0.1763173,-0.4059239,-0.0493745],
  "16004": [0.333725,-0.2159862,-0.0480199],
  "16005": [0.3366377,0.0644563,-0.025215],
  "16006": [0.112959,0.2864336,0.0133217],
  "16007": [-0.2079938,0.2513596,0.0395318],
  "16008": [-0.381605,0.0150406,0.0358308],
  "16009": [-0.3620518,-0.2390621,0.013156],
  "16010": [-0.2110802,-0.4113002,-0.0146982],
  "16011": [0.0033716,-0.4622957,-0.0383337],
  "16012": [0.2159224,-0.3776424,-0.0506386],
  "16013": [0.350187,-0.1635855,-0.0452019],
  "16014": [0.3097055,0.1216896,-0.0180656],
  "16015": [0.0464139,0.3033196,0.0207433],
  "16016": [-0.2598514,0.2130578,0.0410822],
  "16017": [-0.3917262,-0.0397087,0.0322446],
  "16018": [-0.3397182,-0.2825,0.0075581]};

const ecarts = (s: Corps, ref: number[][]) => HUIT.map((i) => angle(depuisSoleil(s, i), ref[i - 1]!));
const entre = (s: Corps, t: Corps, i: number) => angle(depuisSoleil(s, i), depuisSoleil(t, i));
/** Énergie totale, et énergie de Mercure par unité de masse, autour du Soleil. */
const energie = (s: Corps) => {
  let e = 0;
  for (let i = 0; i < 9; i++) {
    const [x, v] = [s.x.subarray(3 * i, 3 * i + 3), s.v.subarray(3 * i, 3 * i + 3)];
    e += (GM[i]! * v.reduce((a, u) => a + u * u, 0)) / 2;
    for (let j = 0; j < i; j++) e -= (GM[i]! * GM[j]!) / Math.hypot(...x.map((u, k) => u - s.x[3 * j + k]!));
  }
  return e;
};
const energieMercure = (s: Corps) => [0, 1, 2].reduce((a, k) => a + (s.v[3 + k]! - s.v[k]!) ** 2, 0) / 2 - (GM[0]! + GM[1]!) / Math.hypot(...depuisSoleil(s, 1));
const moment = (s: Corps) => {
  const L = [0, 0, 0];
  for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) L[k]! += GM[i]! * (s.x[3 * i + ((k + 1) % 3)]! * s.v[3 * i + ((k + 2) % 3)]! - s.x[3 * i + ((k + 2) % 3)]! * s.v[3 * i + ((k + 1) % 3)]!);
  return Math.hypot(...L);
};

describe('Mercure seule, comparée à Python', () => {
  it.each(python.simulateur)('méthode $methode, une force tous les $jours jours, $ans ans', (r) => {
    const s = trajet(r.methode, r.jours, r.ans);
    expect(100 * s.ecart[s.n]!).toBeCloseTo(r.energie, 1);
    expect(s.demi).toBeCloseTo(r.taille, 3);
    expect(s.x[s.n]!).toBeCloseTo(r.x, 2);
    expect(s.y[s.n]!).toBeCloseTo(r.y, 2);
  });
});

describe('neuf corps, comparés à Python et au JPL', () => {
  it('ordre des trois méthodes sur un an', () => {
    const juste = avancer(2, depart(), 1 / 3200, 3200);
    python.ordre.forEach((o, m) => [100, 200, 400].forEach((n, k) => {
      const e = entre(avancer(m, depart(), 1 / n, n), juste, 1);
      expect(Math.abs(e / o.mercure[k]! - 1)).toBeLessThan(0.06);
    }));
    expect(python.ordre.map((o) => o.rapports)).toEqual([[4, 4], [28, 26], [16, 16]]);
  });
  it('duel : 2 000 forces par an, 10, 50 et 100 ans, avec les énergies', () => {
    const ref = depart(), s = [0, 1, 2].map(depart), pas = [2000, 500, 400];
    const [E0, e0, L0] = [energie(ref), energieMercure(ref), moment(ref)];
    const M = [0, 0, 0], T = [0, 0, 0], E = [0, 0, 0], e = [0, 0, 0], L = [0, 0, 0];
    let propre = 0; // énergie de Mercure seule avec Verlet, contre la valeur juste au même instant
    const note: Record<number, number[]> = {}, terre: Record<number, number[]> = {};
    for (let i = 1; i <= 5000; i++) {
      avancer(2, ref, 1 / 1600, 32);
      s.forEach((u, m) => {
        avancer(m, u, 1 / pas[m]!, pas[m]! / 50);
        M[m] = Math.max(M[m]!, entre(u, ref, 1));
        T[m] = Math.max(T[m]!, entre(u, ref, 3));
        E[m] = Math.max(E[m]!, 100 * Math.abs(energie(u) / E0 - 1));
        e[m] = Math.max(e[m]!, 100 * Math.abs(energieMercure(u) / e0 - 1));
        if (m === 0) propre = Math.max(propre, 100 * Math.abs(energieMercure(u) / energieMercure(ref) - 1));
        L[m] = Math.max(L[m]!, 100 * Math.abs(moment(u) / L0 - 1));
      });
      if ([50, 500, 2000, 2500, 5000].includes(i)) { note[i / 50] = [...M]; terre[i / 50] = [...T]; }
    }
    python.duel.forEach((r, m) => {
      expect(Math.abs(note[1]![m]! / r.mercure1 - 1)).toBeLessThan(0.05);
      expect(Math.abs(note[10]![m]! / r.mercure10 - 1)).toBeLessThan(0.05);
      expect(Math.abs(terre[10]![m]! / r.terre10 - 1)).toBeLessThan(0.1);
    });
    const [v, k, o] = note[100]!;
    expect([v!.toFixed(1), k!.toFixed(0), o!.toFixed(2)]).toEqual(['7.1', '15', '0.07']);
    // Mercure : RK4 devant Verlet à 40 ans, derrière à 50 ; la Terre : RK4 devant pendant 100 ans
    expect(note[40]![1]!).toBeLessThan(note[40]![0]!);
    expect(note[50]![1]!).toBeGreaterThan(note[50]![0]!);
    expect([terre[100]![0]!.toFixed(2), terre[100]![1]!.toFixed(4)]).toEqual(['0.12', '0.0002']);
    // Verlet : énergie et moment cinétique tenus, position fausse de 7°
    expect(E[0]!).toBeLessThan(1e-5);
    expect(L[0]!).toBeLessThan(1e-10);
    expect(propre).toBeLessThan(0.005);
    expect(propre).toBeGreaterThan(0.004);
  }, LONG);
  it('Mercure à 2 000 forces par an : RK4 passe derrière Verlet vers 46 ans, relevé tous les 0,004 an', () => {
    const [r, a, b] = [depart(), depart(), depart()];
    let [A, B, dernier] = [0, 0, 0];
    for (let i = 1; i <= 12_500; i++) {
      avancer(2, r, 1 / 2000, 8); avancer(0, a, 1 / 2000, 8); avancer(1, b, 1 / 500, 2);
      A = Math.max(A, entre(a, r, 1)); B = Math.max(B, entre(b, r, 1));
      if (B <= A) dernier = i / 250;
    }
    expect(dernier).toBeGreaterThan(45.5);
    expect(dernier).toBeLessThan(47);
  }, LONG);
  it('le Soleil s’éloigne du centre de masse jusqu’à 0,0092 ua, de 2000 à 2060', () => {
    const s = depart();
    let m = 0;
    for (let i = 0; i < 240; i++) { avancer(2, s, 1 / 400, 100); m = Math.max(m, Math.hypot(s.x[0]!, s.x[1]!, s.x[2]!)); }
    expect(m.toFixed(4)).toBe('0.0092');
  }, LONG);
  it('RK4, 500 forces par an : l’énergie totale cache Mercure', () => {
    const s = depart(), [E0, e0] = [energie(s), energieMercure(s)];
    let E = 0, e = 0;
    for (let i = 0; i < 5000; i++) { avancer(1, s, 1 / 125, i % 2 ? 2 : 3); E = Math.max(E, Math.abs(energie(s) / E0 - 1)); e = Math.max(e, Math.abs(energieMercure(s) / e0 - 1)); }
    expect((100 * E).toFixed(2)).toBe('0.02');
    expect((100 * e).toFixed(0)).toBe('11');
    expect(((GM[1]! * energieMercure(depart())) / energie(depart()) * 100).toFixed(1)).toBe('0.2');
  }, LONG);
  it('Newton contre le JPL : 2100, puis le moment où Mercure passe 0,1°', () => {
    const s = depart(), h = 10 / 365.25, n = 44;
    const e2100 = ecarts(avancer(2, depart(), 1 / 1600, 160_000), JPL2100);
    expect(e2100.map((v) => v.toFixed(3))).toEqual(['0.006', '0.005', '0.002', '0.001', '0.000', '0.000', '0.000', '0.000']);
    avancer(2, s, h / n, 3653 * n);
    expect(angle(depuisSoleil(s, 1), M10[3653]!)).toBeLessThan(0.0235);
    // relevé tous les 10 jours : le tour d’avant reste sous la limite, puis 0,1° est passé à 438,5 ans
    avancer(2, s, h / n, (16000 - 3653) * n);
    let premier = 0;
    for (let i = 16000; i <= 16018; i++) { if (i > 16000) avancer(2, s, h / n, n); if (!premier && angle(depuisSoleil(s, 1), M10[i]!) > 0.1) premier = i * h; }
    expect(premier.toFixed(1)).toBe('438.5');
    const reste = 480 - 16018 * h, k = Math.round(reste * 1600);
    avancer(2, s, reste / k, k);
    expect(angle(depuisSoleil(s, 1), M2480)).toBeLessThan(0.03);
    avancer(2, s, 1 / 1600, 16_000);
    expect(angle(depuisSoleil(s, 1), M2490)).toBeGreaterThan(0.1);
  }, LONG);
  it('Newton pendant 1 000 ans : les sept autres planètes restent sous 0,06°', () => {
    const e = ecarts(avancer(2, depart(), 1 / 400, 400_000), JPL3000);
    expect(Math.max(...e.slice(1))).toBeLessThan(0.06);
    expect(e[1]!).toBeGreaterThan(0.04);
  }, LONG);
  it('avec la relativité, un siècle : Mercure sous 0,001°, la Terre-Lune vers 0,005°', () => {
    const e = ecarts(avancer(1, depart(), 1 / 4000, 400_000, GM, true), JPL2100);
    expect(e[0]!).toBeLessThan(0.001);
    expect(e[2]!.toFixed(3)).toBe('0.005');
  }, LONG);
  it('planètes oubliées : deux erreurs se compensent sur la Terre', () => {
    const garder = (...l: number[]) => GM.map((g, i) => (l.includes(i) ? g : 0));
    const plus = (gm: number[], i: number) => {
      const s = depart(), r = depart();
      let m = 0;
      for (let k = 0; k < 1200; k++) { avancer(2, s, 1 / 240, 20, gm); avancer(2, r, 1 / 240, 20); m = Math.max(m, entre(s, r, i)); }
      return m;
    };
    // Soleil seul : le Soleil part avec sa petite vitesse, sans effet sur les angles vus de lui
    expect(plus(garder(0), 3).toFixed(2)).toBe('0.04');
    expect(plus(garder(0), 6).toFixed(1)).toBe('9.4');
    expect(plus(garder(0, 1, 2, 3, 4, 6, 7, 8), 3).toFixed(2)).toBe('0.79');
    expect(plus(garder(0, 5, 6, 7, 8), 3).toFixed(2)).toBe('0.83');
    const rond = GM.map((g) => (g / GM[0]!) * 4 * Math.PI ** 2);
    expect(plus(rond, 3).toFixed(1)).toBe('2.9');
    expect(plus(rond, 1).toFixed(0)).toBe('13');
  }, LONG);
  it('décimales du départ, et ordre 4 à d’autres prix : Mercure, 100 ans', () => {
    const pire = (s: Corps, n: number, q: number, r = depart()) => {
      let m = 0;
      for (let k = 0; k < 2000; k++) { avancer(2, s, 1 / n, n / 20); avancer(2, r, 1 / q, q / 20); m = Math.max(m, entre(s, r, 1)); }
      return m;
    };
    const plein = (): Corps => ({ x: Float64Array.from(X16), v: Float64Array.from(V16, (u) => u * 365.25) });
    const arrondi = (x: number): Corps => ({ x: Float64Array.from(X16, (u) => +u.toFixed(x)), v: Float64Array.from(V16, (u) => +u.toFixed(x + 2) * 365.25) });
    expect(pire(arrondi(6), 800, 800, plein()).toFixed(2)).toBe('0.47');
    expect(pire(arrondi(7), 800, 800, plein()).toFixed(3)).toBe('0.014');
    expect(pire(arrondi(8), 800, 800, plein()).toFixed(5)).toBe('0.00024');
    expect(pire(arrondi(9), 800, 800, plein()).toFixed(4)).toBe('0.0013');
    expect(pire(arrondi(10), 800, 800, plein()).toFixed(5)).toBe('0.00006');
    expect(pire(depart(), 480, 1600).toFixed(3)).toBe('0.035');
    expect(pire(depart(), 800, 1600)).toBeLessThan(0.005);
  }, LONG);
  it('une erreur de départ sur la Terre grandit comme le temps : 540° par tour', () => {
    const s = depart(), r = depart();
    for (let k = 0; k < 3; k++) s.x[9 + k]! += 1e-7 * (s.x[9 + k]! - s.x[k]!);
    const e = [100, 1000].map((t, i) => { const n = (t - (i ? 100 : 0)) * 200; return entre(avancer(2, s, 1 / 200, n), avancer(2, r, 1 / 200, n), 3); });
    expect(e[0]!.toFixed(3)).toBe('0.011');
    expect(e[1]! / e[0]!).toBeGreaterThan(9.8);
    expect(e[1]! / e[0]!).toBeLessThan(10.2);
  }, LONG);
  it('durées de la formule', () => {
    expect(python.horizon.retard.map((l) => l[1])).toEqual([180, 18000, 1800000]);
    expect(python.horizon.chaos.map((l) => l[1])).toEqual([90, 100, 110]);
    expect(python.unites).toEqual({ gm: 39.4769, quatrePi2: 39.4784, limiteKm: 261000 });
    expect(python.jpl.relativite[0]).toBeLessThan(python.jpl.newton[0]!);
  });
});

describe('ce que montre le simulateur', () => {
  it('la question, l’essai et l’explication', () => {
    expect(calcul(1, 1, 1).bilan).toContain('en avance de 4,3°');
    expect(calcul(1, 1, 1).bilan).toContain('0,385 ua');
    expect(calcul(1, 1, 1).bilan).toContain('au lieu de 0,387');
    const fin = calcul(1, 1, 1000);
    expect(fin.bilan).toContain('après 43 ans');
    expect(fin.instant(fin.images - 1)).toContain('hors du dessin');
    expect(calcul(1, 1, 1000, 'en').bilan).toContain('after 43 years');
    expect(calcul(2, 1, 1000).bilan).toContain('en avance de 1,3 tour');
    expect(calcul(2, 1, 1000).bilan).toContain('à la fin : 0,387 ua');
    expect(calcul(0, 1, 1000).bilan).toContain('en retard de 5,9 tours');
    expect(valeursInitiales(d)).not.toEqual({ ...valeursInitiales(d), ...d.prediction.essai });
  });
  it('RK4 : l’orbite rapetisse avant de casser, et l’expulsion suit un passage tout près', () => {
    const s = trajet(1, 1, 60);
    let plusPres = 1;
    for (let i = 0; i <= s.libre; i++) plusPres = Math.min(plusPres, Math.hypot(s.x[i]!, s.y[i]!));
    expect(plusPres).toBeLessThan(0.1);
    expect(python.simulateur.at(-1)!.taille).toBeLessThan(0.36);
    expect(s.libre * s.h).toBeCloseTo(43, 0);
    expect(s.demi).toBeLessThan(0);
  });
  it('le compteur de tours ne saute pas : l’avance change peu d’une image à l’autre', () => {
    for (const m of [0, 2]) for (const j of [1, 2]) for (const a of [1, 100]) {
      const s = trajet(m, j, a);
      let avant = 0;
      for (let i = 1; i <= s.n; i++) { const v = avance(s, i); expect(Math.abs(v - avant)).toBeLessThan(0.2); avant = v; }
    }
  });
  it('le dessin et le texte existent à tous les réglages', () => {
    for (const m of [0, 1, 2]) for (const j of [1, 2, 4]) for (const a of [1, 100, 1000]) for (const l of ['fr', 'en'] as const) {
      const r = calcul(m, j, a, l);
      for (let i = 0; i < r.images; i += 10) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        expect(vue.series.every((s) => s.points.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y)))).toBe(true);
        expect(r.bilan + r.instant(i)).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });
});
