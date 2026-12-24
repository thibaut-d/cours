import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/volumes-finis-et-chocs.json';
import definitions, { avancer, centre, centres, debit, DROITES, exacte, GAUCHES, godunov, laxFriedrichs, marche, nonConservatif, onde, PLEINE, roe, rusanov, saut, vitesse, type Flux, type Options } from './volumes-finis-et-chocs';

const D = definitions['deux-densites']!;
const calcul = (g: number, d: number, langue: 'fr' | 'en' = 'fr') => D.calculer({ g, d }, langue);
const depart = (g: number, d: number, dx = 0.1, bout = 6) => marche(centres(-bout, bout, dx), g, d);
/** Voitures mal placées ; la moyenne exacte de chaque case est prise en 200 points. */
const malPlacees = (r: number[], g: number, d: number, dx: number, bout = 6) =>
  r.reduce((s, v, i) => s + Math.abs(v - Array.from({ length: 200 }, (_, k) => exacte(-bout + (i + (k + 0.5) / 200) * dx, 120, g, d)).reduce((a, b) => a + b, 0) / 200) * dx, 0);

describe('volumes finis, comparé à Python', () => {
  it.each(python.essais)('simulateur : $g à gauche, $d à droite', ({ g, d, r, ecart }) => {
    const plein = (v: number) => (v > 133 ? PLEINE : v);
    const z = avancer(depart(plein(g), plein(d), 0.1, 4), godunov, 120, 0.1);
    r.forEach((v, k) => expect(z[4 + 9 * k]!).toBeCloseTo(v, 4));
    expect(malPlacees(z, plein(g), plein(d), 0.1, 4)).toBeCloseTo(ecart, 1);
  });
  it.each(python.flux)('trois flux et l’ordre 2 : $g | $d, Δx = $dx', ({ g, d, dx, lax, rusanov: rus, godunov: god, ordre2, demi }) => {
    const e = (f: Flux, o: Options = { co: 1 }) => malPlacees(avancer(depart(g, d, dx), f, 120, dx, o), g, d, dx);
    expect(e(laxFriedrichs)).toBeCloseTo(lax, 1);
    expect(e(rusanov)).toBeCloseTo(rus, 1);
    expect(e(godunov)).toBeCloseTo(god, 1);
    expect(e(godunov, { co: 0.5, pente: 'limitee' })).toBeCloseTo(ordre2, 1);
    [laxFriedrichs, rusanov, godunov].forEach((f, k) => expect(e(f, { co: 0.5 })).toBeCloseTo(demi[k]!, 1));
  });
  it.each(python.vitesses)('forme non conservative : $g | $d, Δx = $dx', ({ g, d, dx, faux, bon }) => {
    const vitesseMesuree = (z: number[]) => z.reduce((t, v, i) => t + ((v - depart(g, d, dx)[i]!) / (g - d)) * dx, 0) * 20;
    [1, 0.5, 0.2].forEach((co, k) => expect(vitesseMesuree(nonConservatif(depart(g, d, dx), 180, dx, co))).toBeCloseTo(faux[k]!, 1));
    expect(vitesseMesuree(avancer(depart(g, d, dx), godunov, 180, dx, { co: 1 }))).toBeCloseTo(bon, 1);
    expect(bon).toBeCloseTo(saut(g, d), 5);
  });
  it('feu vert : 133 voitures en 2 min, 0 avec « toujours un saut »', () => {
    [godunov, rusanov, roe].forEach((f, k) => expect(avancer(depart(PLEINE, 0), f, 120, 0.1).slice(60).reduce((a, b) => a + b, 0) * 0.1).toBeCloseTo(python.feu[k]!, 1));
  });
  it('pas trop grand : des densités impossibles, mais aucune voiture perdue', () => {
    expect(depart(100, PLEINE, 0.1, 3).reduce((a, b) => a + b, 0) * 0.1).toBeCloseTo(python.pas.depart, 6);
    const z = avancer(depart(100, PLEINE, 0.1, 3), rusanov, 24, 0.1, { dt: 12 });
    expect(Math.min(...z)).toBeCloseTo(python.pas.bas, 1);
    expect(Math.max(...z)).toBeCloseTo(python.pas.haut, 1);
    expect(z.reduce((a, b) => a + b, 0) * 0.1).toBeCloseTo(720, 6);
  });
  it('sans limiteur, la densité sort des bornes', () => {
    let [bas, haut] = [99, 0];
    for (let s = 1.35; s <= 120; s += 1.35) {
      const z = avancer(depart(20, PLEINE), godunov, s, 0.1, { dt: 1.35, pente: 'centree' });
      [bas, haut] = [Math.min(bas, ...z), Math.max(haut, ...z)];
    }
    expect(bas).toBeCloseTo(python.file.centree[0]!, 0);
    expect(haut).toBeCloseTo(python.file.centree[1]!, 0);
    expect(python.file.limitee).toEqual([20, 133.3]);
    expect(python.sorties).toBe(0);
  });
  it('rétrécissement à 3 000 voitures par heure', () => {
    for (const { amont, haut, file } of python.goulot) {
      const z = avancer(Array(120).fill(amont) as number[], godunov, 300, 0.05, { dt: 2.5, plafond: { case: 60, q: 3000 } });
      expect(Math.max(...z)).toBeCloseTo(haut, 2);
      expect(z.slice(0, 60).reduce((s, v) => s + (v - amont) / (100 - amont), 0) * 0.05).toBeCloseTo(file, 2);
    }
  });
  it('la bosse ne monte jamais, la rampe se raidit', () => {
    let z = centres(0, 6, 0.05).map((x) => 20 + 20 * Math.exp(-(((x - 1.5) / 0.3) ** 2)));
    [60, 240, 300].forEach((s, k) => {
      z = avancer(z, godunov, s, 0.05, { co: 0.5, pente: 'limitee', anneau: true });
      expect(Math.max(...z)).toBeCloseTo(python.bosse[k + 1]!, 1);
    });
    expect(python.rampe.every((v, i, a) => i === 0 || v < a[i - 1]!)).toBe(true);
  });
});

describe('nombres cités par la leçon', () => {
  it('vitesses et débits', () => {
    expect([20, 30, 40, 60, 100, 110].map(vitesse)).toEqual([102, 93, 84, 66, 30, 21]);
    expect([20, 30, 40, 60, 100, 110].map((r) => Math.round(debit(r)))).toEqual([2040, 2790, 3360, 3960, 3000, 2310]);
    expect(debit(PLEINE / 2)).toBeCloseTo(4000, 9);
    expect([30, 40, 100, 110].map(onde).map(Math.round)).toEqual([66, 48, -60, -78]);
    expect(3600 / (1.8 * 40)).toBe(50);
  });
  it('ordre : près de 2 avec les pentes limitées, 1 au choc', () => {
    const o = python.ordres;
    for (let i = 1; i < o.length; i++) {
      expect(Math.log2(o[i - 1]!.godunov / o[i]!.godunov)).toBeCloseTo(0.98, 1);
      const p = Math.log2(o[i - 1]!.limitee / o[i]!.limitee);
      expect(p > 1.75 && p < 1.95).toBe(true);
    }
    const [a, b] = python.flux;
    expect(a!.ordre2 / b!.ordre2).toBeCloseTo(2, 2);
  });
  it('le centré sans pente explose ou sort des bornes', () => expect(Math.max(...avancer(depart(20, PLEINE), centre, 120, 0.1, { dt: 1.25 }).map((v) => (Number.isFinite(v) ? Math.abs(v) : 1e9)))).toBeGreaterThan(1000));
});

describe('ce que dit le simulateur', () => {
  it('la réponse et les nombres de l’explication sont affichés', () => {
    expect(calcul(40, 100).bilan).toContain('Elle est à −0,20 km. Sa vitesse est de −6 km/h : elle recule');
    expect(calcul(20, 100).bilan).toContain('Elle est à +0,40 km. Sa vitesse est de +12 km/h : elle avance');
    expect(calcul(20, 100, 'en').bilan).toContain('It is at +0.40 km. Its speed is +12 km/h: it moves forward');
    expect(calcul(20, 0).bilan).toContain('À gauche, les voitures roulent à 102 km/h ; à droite, la route est vide.');
    expect(calcul(20, PLEINE, 'en').bilan).toContain('on the right, the cars are stopped.');
    expect(calcul(100, 20).bilan).toContain('plus de frontière nette. La densité baisse peu à peu, de −2,00 à +2,80 km.');
  });
  it('à tous les réglages : texte cohérent, courbes dans le cadre, rapide', () => {
    for (const g of GAUCHES) for (const d of DROITES) {
      const debut = performance.now();
      const r = calcul(g, d);
      expect(performance.now() - debut).toBeLessThan(200); // vise 50 ms ; marge pour un poste chargé
      expect(r.bilan.includes('égales')).toBe(g === d);
      expect(r.bilan.includes('reste nette')).toBe(g < d);
      expect(r.bilan).not.toContain('−0 ');
      for (let i = 0; i < r.images; i++) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        // Une seule assertion par image : une par point rendrait le test très lent.
        const dehors = vue.series.flatMap((c) => c.points).filter((p) => !(p.y >= -1e-9 && p.y <= PLEINE + 1e-9 && Math.abs(p.x) <= 4 + 1e-9));
        expect(dehors).toEqual([]);
      }
    }
  });
});
