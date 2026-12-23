import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-batiment.json';
import definitions, { copPompe, dehors, deJour, murIsole, reseau, simuler } from './projet-batiment';

const d = definitions['semaine-froide']!;
const reglages = [0, 7, 14].flatMap((isolant) => [0.5, 1, 2].flatMap((inertie) => [0, 1].map((pompe) => ({ isolant, inertie, pompe }))));

describe('le logement, comparé à Python (exponentielle exacte)', () => {
  it.each(python.table)('$isolant cm, inertie × $inertie', ({ isolant, inertie, chaleur, payee, faceMin, faceMoyenne }) => {
    const s = simuler(isolant, inertie, 1);
    expect(Math.abs(s.chaleur / chaleur - 1)).toBeLessThan(0.002);
    expect(Math.abs(s.payee / payee - 1)).toBeLessThan(0.003);
    expect(Math.abs(s.faceMin - faceMin)).toBeLessThan(0.15);
    expect(Math.abs(s.faceMoyenne - faceMoyenne)).toBeLessThan(0.1);
  });
  it('réseau symétrique, somme d’une ligne = lien avec dehors, 110 W/K par pièce', () => {
    const { G, b } = reseau(80, 1);
    G.forEach((l, i) => {
      expect(l.reduce((a, v) => a + v, 0)).toBeCloseTo(b[i]!, 9);
      l.forEach((v, j) => expect(v).toBeCloseTo(G[j]![i]!, 12));
    });
    expect(murIsole(0)).toBeCloseTo(80, 9);
    expect(murIsole(7)).toBeCloseTo(10, 9);
  });
  it('météo, jour et COP', () => {
    const t = Array.from({ length: 336 }, (_, i) => (i + 1) / 2), T = t.map(dehors);
    expect(T.reduce((a, v) => a + v, 0) / 336).toBeCloseTo(0, 9);
    expect([Math.min(...T).toFixed(1), Math.max(...T).toFixed(1)]).toEqual(['-6.8', '6.8']);
    expect(t.filter(deJour).length).toBe(7 * 32);
    expect(copPompe(-6)).toBeCloseTo(2.3, 9);
  });
});

describe('simulateur', () => {
  it.each(reglages)('bilan juste à $isolant cm, × $inertie, pompe $pompe', ({ isolant, inertie, pompe }) => {
    expect(simuler(isolant, inertie, pompe).ecart).toBeLessThan(1e-6);
    for (const langue of ['fr', 'en'] as const) {
      const r = d.calculer({ isolant, inertie, pompe }, langue);
      expect(r.images).toBe(84);
      expect(r.bilan + r.instant(0) + r.instant(83)).not.toMatch(/NaN|undefined|∞|Infinity/);
      const v = r.dessin(83);
      if (estTableau(v)) throw new Error('graphique attendu');
      for (const s of v.series) for (const p of s.points) expect(p.y >= v.y.min && p.y <= v.y.max && p.x >= 0 && p.x <= 7).toBe(true);
    }
  });
  it('la prédiction et son explication', () => {
    const { essai, explication } = d.prediction;
    const avant = d.calculer({ isolant: 0, inertie: 1, pompe: 0 }, 'fr'), apres = d.calculer(essai, 'fr');
    expect(avant.bilan).toContain('915,3 kWh');
    expect(apres.bilan).toContain('915,5 kWh');
    expect(explication.fr).toMatch(/915,5 kWh au lieu de 915,3/);
    expect(d.calculer(essai, 'en').bilan).toContain('915.5 kWh');
    expect(explication.en).toMatch(/915\.5 kWh instead of 915\.3/);
    expect(Math.abs(simuler(0, 2, 0).chaleur / simuler(0, 1, 0).chaleur - 1)).toBeLessThan(0.02);
  });
});

describe('nombres des cartes', () => {
  it('raideur, fautes et mur', () => {
    expect(python.raide.limite).toBe(8.2);
    expect([python.raide.exacte[6], python.raide.exacte[12]]).toEqual([16.91, 15.45]);
    expect(python.fautes).toEqual({ juste: 0, sensUnique: 340, oubli: 600, murFaux: 0 });
    expect(python.ecarts.nu1).toEqual({ energie: 0.06, air: 0.4, face: 1, puissance: 193 });
  });
  it('réglage : échange supposé, contrôle, séries', () => {
    expect(python.echanges).toEqual({ 7: [61.1, 101.9], 8: [69.6, 102], 9: [77.8, 102.1] });
    expect(python.controles).toEqual({ plan: 8.2, regle: -0.9, autre: -0.9 });
    expect(python.series).toEqual({ suivi: [0.8, 0.8], airSeul: [18.3, 88.2], avecFace: [68.1, 70.1] });
  });
  it('décision', () => {
    const s = python.semaine;
    expect(s.gagneA).toBe(1802);
    expect(s.histogramme.reduce((a, v) => a + v, 0)).toBe(5000);
    expect(s.medianes).toEqual([841, 347, 327, 135]);
    expect(s.ecartTypes).toEqual([59, 96]);
    expect(s.parPonts).toEqual([0.64, 0.45, 0.34, 0.24, 0.13]);
    expect(s.parMur).toEqual([0.09, 0.18, 0.34, 0.46, 0.73]);
    expect([s.pompeMieux, s.pompeMoins, s.pompeMieuxEtPonts]).toEqual([0.18, 0.6, 0.96]);
    expect(s.faceAvant).toEqual([8.7, 12.2]);
    expect(s.faceApres).toEqual([15.4, 16.8]);
    expect(python.connu).toEqual({ rien: 59, mur: 46, pompe: 47, ponts: 52, meteo: 58 });
    expect(python.saison.medianes).toEqual([14022, 5413, 4955, 1912]);
    expect(python.saison.gagneA).toBe(165);
  });
  it('volets', () => {
    expect(Math.max(...python.pasHiver)).toBeLessThan(0.3);
    expect(python.soleil).toEqual([[54, 28.3], [47, 26.5], [43, 25.1]]);
    expect(python.tranches).toEqual({ energie: 0, face: 0.01, explicite: 1 });
    expect(python.thermostat).toEqual({ libre: 16, puissance: 1212, parKW: [3.24, 0.2] });
  });
});
