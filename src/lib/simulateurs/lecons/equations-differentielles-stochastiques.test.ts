import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/equations-differentielles-stochastiques.json';
import definitions, { resume, theorie, trajectoires, TRAJECTOIRES } from './equations-differentielles-stochastiques';

const d = definitions['piece-bousculee']!;

describe('pièce bousculée, comparée à Python', () => {
  it.each(python.simulateur)('s = $s, h = $h, $duree h : mêmes trajectoires', ({ s, h, duree, moyenne, ecart, theorie: t, cinq }) => {
    const fin = trajectoires(s, h, duree).at(-1)!;
    expect(fin).toHaveLength(TRAJECTOIRES);
    cinq.forEach((v, m) => expect(fin[m]).toBeCloseTo(v, 4));
    const e = resume(fin);
    expect(e.moyenne).toBeCloseTo(moyenne, 4);
    expect(e.ecart).toBeCloseTo(ecart, 4);
    const th = theorie(s, h, Math.round(duree / h));
    expect(th.moyenne).toBeCloseTo(t[0]!, 4);
    expect(th.ecart).toBeCloseTo(t[1]!, 4);
    // 400 tirages : l’écart type mesuré se trompe d’environ 3,5 % ; on accepte trois fois plus.
    expect(Math.abs(e.ecart / th.ecart - 1)).toBeLessThan(0.105);
    expect(Math.abs(e.moyenne - th.moyenne)).toBeLessThan((3.5 * th.ecart) / 20);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    const bilan = (v: Record<string, number>, l: 'fr' | 'en' = 'fr') => d.calculer({ ...valeursInitiales(d), ...v }, l).bilan;
    expect(bilan({})).toContain('éventail de ± 2,2 °C');
    expect(bilan({ duree: 100 })).toContain('éventail de ± 2,2 °C');
    expect(bilan({ duree: 100 }, 'en')).toContain('fan of ± 2.2 °C');
    expect(bilan({ duree: 100, s: 1 })).toContain('éventail de ± 4,4 °C');
    expect(bilan({ duree: 100, s: 1 })).toContain('moyenne 20,0 °C');
    expect(d.prediction.essai).toEqual({ s: 0.5, h: 0.5, duree: 100 });
    expect(d.prediction.choix[d.prediction.bonne]!.fr).toContain('comme avant');
  });
  it('un pas de 25 h dépasse la cible, puis s’emballe', () => {
    expect(d.calculer({ s: 0.5, h: 25, duree: 25 }, 'fr').bilan).toContain('Un seul pas');
    expect(d.calculer({ s: 0.5, h: 25, duree: 100 }, 'en').bilan).toContain('runs away');
    expect(d.calculer({ s: 0.5, h: 5, duree: 100 }, 'fr').bilan).not.toContain('emballe');
  });
  it('les courbes tiennent dans le cadre, à tous les réglages', () => {
    for (const s of [0.25, 0.5, 1]) for (const h of [0.5, 2.5, 5, 25]) for (const duree of [25, 100]) {
      const r = d.calculer({ s, h, duree }, 'fr');
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series.flatMap((x) => x.points)) {
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});

describe('nombres de la leçon', () => {
  it('sorties de l’éventail et pièce isolée', () => {
    expect(python.sorties['24']).toBeCloseTo(0.48, 1);
    expect(python.sorties['100']).toBeGreaterThan(0.9);
    expect(python.isolee).toEqual({ equilibre: 35, s_garde: 3.1, s_moitie: 1.55 });
  });
  it('éventail, pas et vent', () => {
    expect(python.eventail).toEqual({ variance: 1.25, ecart: 1.118, demi: 2.19 });
    expect(python.pas.map((p) => p.ecart)).toEqual([1.132, 1.147, 1.179, 1.291, 1.581, 2.236]);
    expect(python.vent).toEqual({ moyenne: 5.518, mediane: 4.518, strato: 6.74 });
  });
  it('ordres fort et faible', () => {
    const { em, mil, additif } = python.pentes;
    expect(em.at(-1)).toBeLessThan(0.56);
    expect(Math.min(...mil.slice(2), ...additif)).toBeGreaterThan(0.95);
    const l = python.ordres.find((o) => o.n === 64)!;
    expect(l.faible_seul_marge).toBeGreaterThan(Math.abs(l.faible));
    expect(l.faible_couple_marge).toBeLessThan(Math.abs(l.faible) / 10);
    const p = python.programme;
    expect(p.seul_marge).toBeGreaterThan(Math.abs(p.faible));
    expect(Math.abs(p.couple - p.faible)).toBeLessThan(p.couple_marge);
    for (const o of python.ordres) expect(Math.abs(o.faible_couple - o.faible)).toBeLessThan(1.6 * o.faible_couple_marge);
  });
  it('coûts : l’extrapolation gagne à 0,02 °C, les niveaux à 0,002 °C', () => {
    const [, a, , b] = python.couts;
    expect(a!.extrapole).toBeLessThan(a!.niveaux);
    expect(b!.niveaux).toBeLessThan(b!.extrapole);
    expect([a!.tirages_exacts, b!.tirages_exacts]).toEqual([37400, 3740000]);
    expect(b!.extrapole / b!.niveaux).toBeLessThan(1.15);
    expect(a!.direct / a!.niveaux).toBeGreaterThan(7);
    expect(Math.abs(python.essais.niveaux / 0.05 - 1)).toBeLessThan(0.15);
    expect(Math.abs(python.essais.extrapole / 0.05 - 1)).toBeLessThan(0.15);
  });
  it('densité, Langevin et météo', () => {
    expect(Math.abs(python.densite.part - python.densite.theorie)).toBeLessThan(0.013);
    expect(python.langevin.deux[1]!.perdues).toBeGreaterThan(0.85);
    expect(python.langevin.milieu_pas).toBe(0.146);
    expect(python.densite.part_pas).toBe(0.647);
    expect(python.meteo.map((m) => [m.blanc, m.vrai])).toEqual([[1.107, 1.055], [7.668, 3.184]]);
    python.meteo.forEach((m, i) => expect(python.meteo_essai[i]!).toBeCloseTo(m.vrai, 1));
  });
});
