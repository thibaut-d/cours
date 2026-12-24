import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/elements-finis.json';
import definitions, { ecarts, etudier, EXACT, gradientExact, mailler, resoudre } from './elements-finis';

const mur = definitions['maillage-du-mur-d-angle']!;
const FORMES = ['regulier', 'etire', 'resserre'] as const;

describe('mur d’angle, comparé à Python', () => {
  it.each(python.simulateur)('$triangles triangles, forme $forme', (cas) => {
    const s = etudier(cas.triangles, FORMES[cas.forme]!);
    expect(s.m.T.length).toBe(cas.triangles);
    expect(s.inconnues).toBe(cas.inconnues);
    expect(s.flux).toBeCloseTo(cas.flux, 2);
    // Python mesure l’erreur contre un calcul plus fin, le site contre la solution exacte : même groupe de triangles.
    expect(s.choisis.length).toBe(cas.porteurs);
    expect(s.aire * 100).toBeCloseTo(cas.part_mur, 2);
    expect(s.loin).toBeCloseTo(cas.loin, 2);
  });
  it('les parts des triangles redonnent l’écart de flux', () => {
    for (const forme of FORMES) for (const n of [2, 4, 8]) {
      const m = mailler(n, forme), { U, flux } = resoudre(m), somme = ecarts(m, U).reduce((a, b) => a + b, 0);
      expect(Math.abs(somme / (flux - EXACT) - 1)).toBeLessThan(0.02);
    }
  });
  it('solution exacte : mur droit loin du coin, symétrie, flux connu', () => {
    const [gx, gy] = gradientExact(1.95, -0.5);
    expect(Math.abs(gx)).toBeLessThan(0.05);
    expect(gy).toBeCloseTo(15, 2);
    const [a, b] = gradientExact(-0.3, 0.4), [c, d] = gradientExact(0.4, -0.3);
    expect([a, b]).toEqual([d, c]);
    expect(EXACT).toBeCloseTo(python.lecon.exact, 2);
  });
});

describe('ce que dit le simulateur', () => {
  const bilan = (triangles: number, forme: number, voir: number, l: 'fr' | 'en' = 'fr') => mur.calculer({ triangles, forme, voir }, l).bilan;
  it('au départ, rien ne dit où est l’erreur', () => {
    const vue = mur.calculer(valeursInitiales(mur), 'fr');
    expect(vue.bilan).toBe('Flux calculé : 110,78 W par mètre de hauteur. Flux exact : 109,41. Écart : 1,37.');
    expect(vue.bilan + vue.instant(0)).not.toContain('coin');
  });
  it('les nombres de l’explication sont affichés après l’essai', () => {
    const { essai, explication } = mur.prediction;
    expect(mur.calculer(essai, 'fr').bilan).toBe('La moitié de l’écart de flux vient de 4 triangles sur 640. Ils couvrent 0,6 % du mur, à 3,5 cm au plus du coin intérieur.');
    expect(explication.fr).toMatch(/Quatre triangles sur 640.*0,6 %.*3,5 cm/);
    expect(mur.calculer(essai, 'en').bilan).toMatch(/4 of the 640 triangles.*0\.6%.*3\.5 cm/);
    expect(explication.en).toMatch(/Four triangles out of 640.*0\.6%.*3\.5 cm/);
  });
  it('maillage resserré : la zone va jusqu’au coin extérieur, et le bilan le dit', () => {
    for (const t of [40, 160, 640]) expect(bilan(t, 2, 1)).toContain('Les plus éloignés touchent le coin extérieur, à 28,3 cm du coin intérieur.');
    for (const t of [40, 160, 640]) for (const f of [0, 1]) expect(bilan(t, f, 1)).toContain('au plus du coin intérieur.');
    expect(bilan(640, 2, 0, 'en')).toContain('Gap: 0.34');
  });
  it('le tracé tient dans le cadre, à tous les réglages', () => {
    for (const triangles of [40, 160, 640]) for (const forme of [0, 1, 2]) for (const voir of [0, 1]) {
      const vue = mur.calculer({ triangles, forme, voir }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.x).toBeGreaterThanOrEqual(vue.x.min);
        expect(p.x).toBeLessThanOrEqual(vue.x.max);
        expect(p.y).toBeGreaterThan(vue.y.min);
        expect(p.y).toBeLessThan(vue.y.max);
      }
    }
  });
});

describe('nombres du texte', () => {
  const l = python.lecon;
  it('les deux langues affichent les nombres de référence', () => {
    const plat = l.plats.at(-1)!, [u, v] = [l.uniforme.at(-1)!, l.uniforme[2]!], a = l.adaptatif.find((k) => k.ecart === u.ecart)!, b = l.adaptatif.find((k) => k.inconnues === v.inconnues)!;
    const tous = [...Object.values(l.rapports).flat(), ...l.adaptatif.map((k) => k.rapport), ...l.rapports_gaine], bornes = [Math.min(...tous), Math.max(...tous)];
    expect(bornes).toEqual([2.4, 5.5]);
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = readFileSync(`contenu/superieur/simulation/elements-finis/${fichier}`, 'utf8').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
      const n = (x: number, d = 0) => x.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\u00a0\u202f]/g, ' ');
      const attendus = [
        n(l.exact, 2), ...l.masse['4'].map((x) => n(x, 1)), ...l.masse['8'].map((x) => n(x, 1)),
        n(l.ordre[0]!.energie, 1), n(l.ordre[4]!.energie, 2), n(l.ordre[0]!.moyenne, 1), n(l.ordre[4]!.moyenne, 3), ...l.ordres.map((x) => n(x, 2)),
        n(l.plats[0]!.droit[1]!, 1), n(plat.droit[1]!, 1), n(plat.decale[1]!, 1), `${plat.decale[2]}°`,
        ...l.uniforme.map((k) => n(k.ecart, 2)), n(u.inconnues), n(a.inconnues), n(b.ecart, 2),
        ...l.anneau_libre[1]!.erreurs.map((x) => n(x, 2)), n(l.pente[2]!, 2), n(l.gaine_loin[0]!), n(l.gaine_loin[1]!, 2), n(1445),
        ...bornes.map((x) => n(x, 1)),
        n(l.anneau[1]!.escalier[1]!, 1), n(l.anneau[1]!.corrige[1]!, 4), n(l.anneau[1]!.elements[1]!, 4),
        ...l.gaine.map((k) => n(k.flux, 2)), n(l.gaine_adaptee.at(-1)!.flux, 2), n(l.gaine_adaptee.at(-1)!.inconnues), n(l.gaine_adaptee.at(-1)!.indice, 2), n(l.gaine_air, 1),
      ];
      for (const x of attendus) expect(texte, `${fichier} : ${x}`).toContain(x);
    }
  });
  it('les conclusions de la leçon', () => {
    expect(l.meme_que_df).toBe(0);
    expect(l.ordre_coin).toBeCloseTo(4 / 3, 1);
    const boucle = l.adaptatif.filter((k) => k.inconnues <= 308);
    expect([boucle.length, boucle.reduce((s, k) => s + k.inconnues, 0)]).toEqual([14, 1445]);
    for (const k of l.adaptatif) { expect(k.rapport).toBeGreaterThanOrEqual(2.9); expect(k.rapport).toBeLessThanOrEqual(3.5); }
    // Anneau : des triangles quelconques sont moins précis que la grille corrigée, des triangles rangés le sont plus.
    expect(l.anneau_libre[1]!.erreurs[0]).toBeGreaterThan(5 * l.anneau[1]!.corrige[1]!);
    expect(l.anneau[1]!.elements[1]).toBeLessThan(l.anneau[1]!.corrige[1]!);
    // Réponse finale : l’excès estimé avec le plus petit rapport vu reste sous la marge de 0,1 W.
    const fin = l.gaine_adaptee.at(-1)!;
    expect(fin.indice / Math.min(...l.rapports_gaine) ** 2).toBeLessThan(0.1);
    expect(fin.flux - l.gaine_loin[1]!).toBeLessThan(0.1);
    expect((l.exact - l.pente[2]!) / l.uniforme[2]!.ecart).toBeCloseTo(4.7, 1);
    expect(l.plats.at(-1)!.decale[0]! / l.plats[0]!.decale[0]!).toBeCloseTo(18, 1);
  });
});
