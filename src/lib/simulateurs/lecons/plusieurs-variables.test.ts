import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/plusieurs-variables.json';
import definitions, { altitude, compter, denivele, gradient, hessienne, ligneDeNiveau, pente, PLATS } from './plusieurs-variables';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const chiffres = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');

describe('relief, pentes et points plats, comparés à Python', () => {
  it.each(python.pentes)('pente en ($x ; $y), direction $angle°', ({ x, y, angle, pente: attendue }) => {
    expect(pente(x, y, angle)).toBeCloseTo(attendue, 3);
  });
  it.each(python.plus_forte)('plus forte pente en ($x ; $y)', ({ x, y, valeur, angle }) => {
    const [gx, gy] = gradient(x, y);
    expect(Math.hypot(gx, gy)).toBeCloseTo(valeur, 1);
    expect(((Math.atan2(gy, gx) * 180) / Math.PI + 360) % 360).toBeCloseTo(angle, 0);
  });
  it.each(python.plats)('point plat ($x ; $y)', ({ x, y, altitude: haut, propres }) => {
    gradient(x, y).forEach((v) => expect(v).toBeCloseTo(0, 9));
    expect(altitude(x, y)).toBeCloseTo(haut, 6);
    const { a, b } = hessienne(x, y);
    [a - Math.abs(b), a + Math.abs(b)].forEach((v, i) => expect(v).toBeCloseTo(propres[i]!, 6));
  });
  it('nombres cités dans la leçon', () => {
    expect(altitude(2, 2)).toBe(780);
    expect(python.altitudes.P).toBeCloseTo(780, 6);
    expect([python.altitudes.min, python.altitudes.max]).toEqual([expect.closeTo(10, 6), expect.closeTo(1990, 6)]);
    for (const [d, vrai, lineaire] of [[0.1, 23.44, 21], [0.01, 2.12404, 2.1], [0.001, 0.21024, 0.21]] as const) {
      const e = python.ecarts.find((q) => q.d === d)!;
      expect(altitude(2 + d, 2 + d) - 780).toBeCloseTo(vrai, 6);
      expect(e.vrai).toBeCloseTo(vrai, 6);
      expect(e.lineaire).toBeCloseTo(lineaire, 6);
    }
    expect(python.ecarts.find((q) => q.d === 0.1)!.taylor).toBeCloseTo(23.4, 6);
    expect(python.integrale).toBeCloseTo(3160, 6);
    expect(python.neige).toBeCloseTo(800, 6);
    expect(Math.round(python.disque)).toBe(31416);
    expect(Math.round(python.mare)).toBe(62832);
    // Sommes de colonnes de la carte « intégrale double ».
    const somme = (n: number) => {
      let s = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += altitude(((i + 0.5) * 2) / n, ((j + 0.5) * 2) / n);
      return (s * 4) / (n * n);
    };
    expect([somme(2), somme(8), somme(100)]).toEqual([3140, 3158.75, 3159.992].map((v) => expect.closeTo(v, 6)));
  });
});

describe('ce que disent les simulateurs', () => {
  it('les lignes de niveau sont au bon niveau', () => {
    for (const niveau of [800, 1000, 1200]) {
      const lignes = ligneDeNiveau(altitude, [-3, 3, -3, 3], niveau, 60);
      if (niveau === 1000) expect(lignes).toHaveLength(3);
      for (const q of lignes.flat()) expect(Math.abs(altitude(q.x, q.y) - niveau)).toBeLessThan(5);
    }
  });
  it('les nombres des explications sont affichés', () => {
    const attendus = { fr: ['150 m/km', '53°'], en: ['150 m/km', '53°'] };
    for (const langue of ['fr', 'en'] as const) {
      const p = definitions['pente-par-direction']!;
      const bilan = chiffres(calcul('pente-par-direction', { position: 1 }, langue).bilan);
      for (const t of attendus[langue]) {
        expect(bilan).toContain(t);
        expect(chiffres(p.prediction!.explication[langue])).toContain(t);
      }
      const col = chiffres(calcul('coupe-au-point-plat', { point: 1 }, langue).bilan);
      for (const t of ['36 directions', '23', '11', langue === 'fr' ? 'un col' : 'a saddle']) expect(col).toContain(t);
    }
  });
  it('la nature annoncée suit les signes des valeurs propres', () => {
    const noms = python.plats.map(({ propres: [a, b] }) => (a! > 0 ? 'une cuvette' : b! < 0 ? 'une bosse' : 'un col'));
    python.plats.forEach(({ x, y }, i) => {
      const point = PLATS.findIndex((q) => q[0] === x && q[1] === y);
      expect(calcul('coupe-au-point-plat', { point }).bilan).toContain(noms[i]);
    });
  });
  it('en (1 ; 2), le sol monte vers les quatre côtés et descend entre l’ouest et le nord', () => {
    const col = [1, 2] as const;
    for (const a of [0, 90, 180, 270]) expect(denivele(col, a, 0.2)).toBeGreaterThan(0);
    for (let a = 0; a < 180; a += 5) if (denivele(col, a, 0.2) < 0 && denivele(col, a, -0.2) < 0) expect(a > 90 && a < 180).toBe(true);
    expect(compter(col)).toEqual({ monte: 23, descend: 11, mixte: 2 });
  });
  it('un point plat : aucune direction ne monte, et rien n’est annoncé comme meilleur', () => {
    const r = calcul('pente-par-direction', { position: 3 });
    expect(r.bilan).toContain('nulle dans toutes les directions');
    const vue = r.dessin(r.images - 1);
    if (estTableau(vue)) throw new Error('graphique attendu');
    expect(vue.series.some((s) => s.nom === 'meilleure montée trouvée')).toBe(false);
  });
  it('les profils restent dans le cadre', () => {
    for (const point of [0, 1, 2, 3]) {
      const r = calcul('coupe-au-point-plat', { point });
      for (let i = 0; i < r.images; i++) {
        const vue = r.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const s of vue.series) for (const q of s.points) expect(Math.abs(q.y)).toBeLessThanOrEqual(120);
      }
    }
  });
});
