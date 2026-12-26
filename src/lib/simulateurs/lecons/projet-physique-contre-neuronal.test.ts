import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-physique-contre-neuronal.json';
import definitions, { appel, CIBLES, classer, COURBES, DOUZE, JOURNEES, PREPARATION } from './projet-physique-contre-neuronal';

const simu = definitions['cible-et-journees']!;
const { methodes, retenus, courbes, seuil, recalcul, juge, avance } = python;
const NOMS = ['solveur', 'reduit', 'noyau', 'fno'] as const;

describe('coûts, comparés à Python', () => {
  it.each(CIBLES.map((c, i) => ({ ...c, i })))('cible $cible °C : même réglage, mêmes opérations', ({ cible, appels }) => {
    const r = (retenus as unknown as Record<string, Record<string, [number, unknown[]] | null>>)[String(cible)]!;
    for (const nom of NOMS) {
      if (r[nom]) expect(Math.abs(appels[nom]! - r[nom]![0])).toBeLessThan(1);
      else expect(appels[nom]).toBeUndefined();
    }
  });
  it('préparations, et les 278 réglages du solveur essayés d’avance', () => {
    NOMS.forEach((n) => expect(PREPARATION[n]).toBe(methodes[n].preparation));
    expect(DOUZE).toBe(avance.douze_essais);
    expect(avance.reglages).toBe(278);
    expect(Math.abs(PREPARATION.solveur - DOUZE - avance.operations)).toBeLessThan(1e7);
  });
  it('aucune régression linéaire, aucun PINN ne tient 1 °C avec la marge', () => {
    for (const n of ['lineaire', 'pinn_jour', 'pinn_famille'] as const) expect(methodes[n].meilleure).toBeGreaterThan(0.8);
  });
  it('courbes recopiées', () => {
    expect(COURBES.vrai).toEqual(courbes.vrai);
    CIBLES.forEach(({ cible }, i) => expect(COURBES.solveur[i]).toEqual((courbes as Record<string, unknown>)[`solveur ${cible}`]));
    ['2 3 24', '3 4 24', '4 6 48', '4 6 48', '6 8 96'].forEach((r, i) => expect(COURBES.reduit[i]).toEqual((courbes as Record<string, unknown>)[`reduit ${r}`]));
    expect(COURBES.noyau).toEqual(courbes['noyau 400 2']);
    expect(COURBES.fno).toEqual(courbes['fno 0.2']);
  });
  it('modèle réduit (ou noyau) pour peu de journées, puis solveur ; le FNO seulement à 0,2 °C, après une centaine de millions', () => {
    const attendu = [['noyau', 'noyau', 'solveur', 'solveur'], ['reduit', 'reduit', 'solveur', 'solveur'], ['reduit', 'reduit', 'solveur', 'fno'], ['reduit', 'reduit', 'solveur', 'solveur'], ['reduit', 'solveur', 'solveur', 'solveur']];
    expect(CIBLES.map((_, i) => JOURNEES.map((n) => classer(i, n)[0]!.nom))).toEqual(attendu);
    for (const [i, c] of [[2, '0.2'], [3, '0.1']] as const) {
      const n = seuil['solveur devant le modèle réduit'][c];
      expect(classer(i, n * 0.95)[0]!.nom).toBe('reduit');
      expect(classer(i, n * 1.05)[0]!.nom).toBe('solveur');
    }
    // sans les 278 réglages d’avance, le solveur serait premier partout où il ne l’est pas, sauf à 0,2 °C et un milliard
    CIBLES.forEach(({ appels }, i) => JOURNEES.forEach((n) => expect(DOUZE + n * appels.solveur! <= classer(i, n)[0]!.total).toBe(i !== 2 || n !== 1e9)));
    expect(classer(2, seuil.n * 0.9)[0]!.nom).toBe('solveur');
    expect(classer(2, seuil.n * 1.1)[0]!.nom).toBe('fno');
  });
  it('opérations du solveur retenu', () => expect(appel.implicite(8, 48, 3)).toBe(99936));
});

describe('nombres de la leçon', () => {
  it('solveurs et FNO recalculés', () => {
    expect(recalcul['8 cases, 48 pas'][1]).toBeLessThan(0.08);
    expect(recalcul['un tour'][1]).toBeGreaterThan(1);
    expect(recalcul['fno 8-2'][1]).toBeLessThan(0.2);
    expect(recalcul['fno 8-2, canicule']).toBeGreaterThan(2);
  });
  it('cinq campagnes de FNO tiennent 0,2 °C, le solveur retenu tient 0,1 °C', () => {
    juge['fno 8 2 800'].juge.forEach((e) => expect(e[1]).toBeLessThan(0.2));
    expect(juge['sol imp 8 48 3'].juge[0]![1]).toBe(0.072);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication sont affichés', () => {
    const { essai } = simu.prediction;
    expect(simu.calculer(essai, 'fr').bilan).toContain('solveur, 4 cases et 48 pas par jour, 42 milliards');
    expect(simu.calculer(essai, 'fr').bilan).toContain('FNO, 929 milliards');
    expect(simu.calculer(essai, 'en').bilan).toContain('FNO, 929 billion');
    expect(simu.calculer({ ...essai, journees: 3 }, 'fr').bilan).toContain('La moins chère : FNO, 29 400 milliards'.replace(' 400', '\u202f400'));
    const base = simu.calculer({ cible: 3, journees: 1 }, 'fr').bilan;
    expect(base).toContain('La moins chère : modèle réduit, 2,5 milliards');
    expect(base).toContain('solveur, 5,5 milliards');
    expect(base).toContain('le solveur serait premier : 1,2 milliard');
    expect(Math.round(appel.fno(8, 2))).toBe(28515);
    expect(appel.implicite(4, 48, 2)).toBe(37440);
  });
  it('les tracés tiennent dans le cadre, à tous les réglages', () => {
    for (const c of simu.reglages['cible']!.choix) for (const j of simu.reglages['journees']!.choix) {
      const vue = simu.calculer({ cible: c.valeur, journees: j.valeur }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
