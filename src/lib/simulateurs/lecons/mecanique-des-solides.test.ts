import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/mecanique-des-solides.json';
import definitions, { contraintes, etudier, mises, zone } from './mecanique-des-solides';

const plaque = definitions['plaque-trouee']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
const bilan = (rayon: number, force: number, voir: number, l: 'fr' | 'en' = 'fr') => net(plaque.calculer({ rayon, force, voir }, l).bilan);
const RAYONS = [5, 10, 20, 30];

describe('champ de contraintes', () => {
  it('bords libres : rien ne tire sur le trou ni sur les bords longs, et les bouts reçoivent la traction', () => {
    for (const R of RAYONS) {
      for (let i = 0; i <= 18; i++) {
        const u = (i * Math.PI) / 36, [c, s] = [Math.cos(u), Math.sin(u)], [a, b, t] = contraintes(R, R * c, R * s);
        expect(Math.hypot(a * c + t * s, t * c + b * s)).toBeLessThan(1e-9);
        const [, sy, txy] = contraintes(R, (100 * i) / 18, 50), [sx, , t2] = contraintes(R, 100, (50 * i) / 18);
        for (const e of [sy, txy, sx - 1, t2]) expect(Math.abs(e)).toBeLessThan(5e-3);
      }
    }
  });
  it('équilibre local : ∂σx/∂x + ∂τ/∂y = 0, et de même selon y', () => {
    const h = 1e-3;
    for (const R of RAYONS) for (const [x, y] of [[40, 35], [3, 44], [70, 10]] as const) {
      const d = (k: 0 | 1 | 2, dx: number, dy: number) => (contraintes(R, x + dx, y + dy)[k] - contraintes(R, x - dx, y - dy)[k]) / (2 * h);
      expect(Math.abs(d(0, h, 0) + d(2, 0, h))).toBeLessThan(1e-6);
      expect(Math.abs(d(2, h, 0) + d(1, 0, h))).toBeLessThan(1e-6);
    }
  });
  it('la force passe entière dans la section du trou', () => {
    for (const R of RAYONS) {
      const n = 2000, p = (50 - R) / n;
      let s = 0;
      for (let i = 0; i < n; i++) s += contraintes(R, 0, R + (i + 0.5) * p)[0] * p;
      expect(s).toBeCloseTo(50, 1);
    }
  });
  it('mêmes valeurs que Python : séries, puis éléments finis', () => {
    for (const p of python.simulateur) {
      const e = etudier(p.rayon, 60);
      expect(e.haut).toBeCloseTo(p.haut, 0);
      expect(e.face).toBeCloseTo(p.droite, 0);
      expect(Math.abs(60 * contraintes(p.rayon, 0, 50)[0] - p.bord)).toBeLessThan(0.6);
      expect(p.triangles / e.haut).toBeGreaterThan(0.985);
      expect(p.triangles / e.haut).toBeLessThan(1.005);
      expect(p.en_haut).toBe(true);
    }
  });
  it('le maximum est en haut et en bas du trou pour les quatre rayons ; la zone est complète', () => {
    for (const R of RAYONS) {
      const max = mises(contraintes(R, 0, R)), P = zone(R, max / 2);
      const dedans = (x: number, y: number) => P.reduce((k, a, i) => { const b = P.at(i - 1)!; return a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !k : k; }, false);
      for (let i = 0; i <= 100; i++) for (let j = 1; j <= 50; j++) {
        const [x, y] = [i + 1e-4, j - 0.01];
        if (x * x + y * y <= R * R * 1.02) continue;
        const v = mises(contraintes(R, x, y));
        expect(v).toBeLessThan(max);
        if (v > 0.52 * max) expect(dedans(x, y)).toBe(true);
        if (v < 0.48 * max) expect(dedans(x, y)).toBe(false);
      }
    }
  });
});

describe('textes du simulateur', () => {
  const { essai, explication } = plaque.prediction;
  it('au départ, rien ne donne la réponse', () => {
    const defauts = Object.fromEntries(Object.entries(plaque.reglages).map(([k, r]) => [k, r.defaut]));
    for (const l of ['fr', 'en'] as const) {
      const r = plaque.calculer(defauts, l);
      expect(r.bilan + r.instant(0)).not.toMatch(/189|en haut|top/);
    }
  });
  it('l’explication ne cite que des nombres affichés', () => {
    const { rayon, force, voir } = essai as { rayon: number; force: number; voir: number };
    for (const l of ['fr', 'en'] as const) for (const n of ['189 MPa', '60 MPa', '67 MPa']) {
      expect(bilan(rayon, force, voir, l)).toContain(n);
      expect(explication[l]).toContain(n);
    }
    expect(bilan(5, 60, 1)).toContain('182 MPa');
  });
  it('le verdict suit la limite, à tous les réglages', () => {
    for (const R of RAYONS) for (const f of [20, 40, 60, 80]) {
      const tient = etudier(R, f).haut <= 235;
      expect(bilan(R, f, 1)).toContain(tient ? 'sous la limite' : 'au-dessus de la limite');
      for (const [g, t] of [['fr', 'Dans le modèle élastique, au plus'], ['en', 'In the elastic model, at most']] as const) {
        expect(plaque.calculer({ rayon: R, force: f, voir: 1 }, g).instant(0).startsWith(t)).toBe(!tient);
      }
      expect(bilan(R, f, 1, 'en')).toContain(tient ? 'below the limit' : 'above the limit');
      expect(Math.abs(etudier(R, f).haut - 235)).toBeGreaterThan(5);
    }
  });
  it('le tracé tient dans le cadre', () => {
    for (const rayon of RAYONS) {
      const vue = plaque.calculer({ rayon, force: 60, voir: 1 }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(Math.abs(p.x)).toBeLessThan(109);
        expect(Math.abs(p.y)).toBeLessThan(70);
      }
    }
  });
});

describe('nombres du texte', () => {
  const l = python.lecon;
  it('les deux langues affichent les nombres de référence', () => {
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = net(readFileSync(`contenu/superieur/simulation/mecanique-des-solides/${fichier}`, 'utf8'));
      const n = (x: number, d = 0) => net(x.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }));
      const attendus = [
        n(l.barre.allongement, 3), n(l.barre.deformation, 3), n(l.barre.raideur), n(l.barre.retrait, 4), n(l.mises, 1), n(l.deformation_plane.mises, 1),
        n(l.exact, 1), n(l.facteur, 3), ...l.publie.map((x) => n(x, 3)), n(l.coefficient, 2), `${n(l.force_limite)} kN`, n(l.marge, 1),
        ...l.rond.flatMap((k) => [n(k.triangles), n(k.maximum, 1), n(k.par_triangle, 2), n(k.aux_noeuds, 2)]), ...l.angle.map((k) => n(k.carre)),
        `${n(l.net[0]!)} MPa`, `≈ ${n(l.net[1]!, 1)}`, n(l.exposant, 4), n(l.facteur_angle, 2), n(l.poutre, 1), n(l.poutre_double), n(l.deuxieme[0]!),
        ...l.lame.flatMap((k) => [n(k.rectangles, 1), n(k.remede, 1)]), n(l.lame[1]!.triangles), n(l.exces['10'][0]!, 2),
      ];
      for (const x of attendus) expect(texte, `${fichier} : ${x}`).toContain(x);
    }
  });
  it('les conclusions de la leçon', () => {
    // Essais : [déplacements, contraintes, réaction totale, allongement connu].
    expect(l.essais).toEqual({
      juste: [true, true, true, true], glissement: [true, false, true, true], double: [true, false, true, false],
      epaisseur: [true, true, true, false], force: [true, true, false, false],
    });
    expect(l.rotation).toBe(true);
    expect(l.cases).toHaveLength(12);
    for (const e of l.cases) expect(e).toBeGreaterThan(0.1);
    expect(l.deformation_plane.mises_plan).toBeLessThan(l.deformation_plane.haut_plan);
    expect(l.deformation_plane.haut_epais).toBe(1);
    expect(l.deformation_plane.ecart).toBeLessThan(2);
    const fin = l.rond.at(-1)!;
    expect(Math.abs(l.exact - fin.maximum)).toBeLessThan(l.marge);
    expect(Math.abs(l.facteur - l.publie[1]!)).toBeLessThan(0.002);
    for (let i = 1; i < 3; i++) expect(l.rond[i - 1]!.par_triangle / l.rond[i]!.par_triangle).toBeCloseTo(2, 0);
    const sauts = l.angle.slice(1).map((k, i) => k.carre / l.angle[i]!.carre);
    expect(sauts).toEqual(sauts.toSorted((a, b) => a - b));
    for (const s of sauts) expect(s).toBeLessThan(l.facteur_angle);
  });
});
