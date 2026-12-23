import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/chaines-de-markov-et-marches.json';
import definitions, { avancer, lois, marches, METEO, MOLECULES, resume, RONDE, theorie } from './chaines-de-markov-et-marches';

const marche = definitions['nuage-de-molecules']!;
const meteo = definitions['meteo-et-depart']!;

describe('marches, comparées à Python', () => {
  it.each(python.nuages)('$n sauts, p = $p : mêmes positions', ({ n, p, moyenne, etalement, loin, dessin }) => {
    const fin = marches(n, p).at(-1)!;
    expect(fin).toHaveLength(MOLECULES);
    expect(Array.from(fin.subarray(0, 100))).toEqual(dessin);
    const s = resume(fin);
    expect(s.moyenne).toBeCloseTo(moyenne, 5);
    expect(s.etalement).toBeCloseTo(etalement, 5);
    expect(s.loin).toBe(loin);
  });
  it('la dispersion et la moyenne suivent la théorie, à tous les réglages', () => {
    for (const { n, p } of python.nuages) {
      const t = theorie(n, p);
      marches(n, p).slice(1).forEach((l, i) => {
        const k = ((i + 1) * n) / 25;
        const s = resume(l);
        // Erreur type d’un écart type sur 1 000 valeurs : environ 2,2 %. On accepte quatre fois plus.
        expect(Math.abs(s.etalement / theorie(k, p).etalement - 1)).toBeLessThan(0.09);
        expect(Math.abs(s.moyenne - theorie(k, p).moyenne)).toBeLessThan((4 * theorie(k, p).etalement) / Math.sqrt(MOLECULES));
      });
      expect(t.etalement).toBeCloseTo(2 * Math.sqrt(p * (1 - p) * n), 12);
    }
  });
});

describe('météo, comparée à Python', () => {
  it.each([['meteo', METEO], ['ronde', RONDE]] as const)('%s : mêmes probabilités de pluie', (nom, M) => {
    [2, 0].forEach((d, k) => lois(M, d, 30).forEach((p, n) => expect(p[2]).toBeCloseTo(python.pluie[nom][k]![n]!, 9)));
  });
  it('colonnes de somme 1, loi stationnaire et facteur 0,8', () => {
    for (const M of [METEO, RONDE]) for (const j of [0, 1, 2]) expect(M.reduce((s, l) => s + l[j]!, 0)).toBeCloseTo(1, 12);
    avancer(METEO, [0.5, 0.25, 0.25]).forEach((v, i) => expect(v).toBeCloseTo([0.5, 0.25, 0.25][i]!, 12));
    const [a, b] = [lois(METEO, 2, 30), lois(METEO, 0, 30)];
    a.forEach((p, n) => expect(p[2]! - b[n]![2]!).toBeCloseTo(0.8 ** n, 12));
  });
});

describe('ce que disent les simulateurs', () => {
  it('étalement : les nombres de la question et de l’explication sont affichés', () => {
    expect(marche.calculer(valeursInitiales(marche), 'fr').bilan).toContain('étalement 10,0');
    expect(marche.calculer({ n: 400, p: 0.5 }, 'fr').bilan).toContain('étalement 20,0');
    expect(marche.calculer({ n: 1600, p: 0.5 }, 'en').bilan).toContain('spread 40.0');
    expect(marche.calculer({ n: 100, p: 0.55 }, 'fr').bilan).toContain('moyenne 10,0');
    expect(marche.calculer({ n: 400, p: 0.55 }, 'fr').bilan).toContain('moyenne 40,0');
    expect(marche.prediction!.essai).toEqual({ n: 400, p: 0.5 });
  });
  it('météo : les nombres de la question et de l’explication sont affichés', () => {
    for (const [jours, e] of [[5, '32,77 points'], [10, '10,74 points'], [30, '0,12 point']] as const) {
      expect(meteo.calculer({ jours, chaine: 0 }, 'fr').bilan).toContain(`vaut ${e} le jour`);
      expect(meteo.prediction!.explication.fr).toContain(e.split(' ')[0]);
      expect(meteo.prediction!.explication.en).toContain(e.split(' ')[0]!.replace(',', '.'));
    }
    expect(lois(RONDE, 2, 30)[30]).toEqual([0, 0, 1]);
    expect(lois(RONDE, 0, 30)[30]).toEqual([1, 0, 0]);
  });
  it('ronde : un écart nul un jour sans pluie est expliqué', () => {
    const r = meteo.calculer({ jours: 10, chaine: 1 }, 'fr');
    expect(r.instant(10)).toContain('Écart : 0,00 point.');
    expect(r.bilan).toContain('aucune des deux villes');
  });
  it('la réponse n’est pas donnée au réglage de départ', () => {
    for (const d of [marche, meteo]) {
      const r = d.calculer(valeursInitiales(d), 'fr');
      expect(`${r.bilan} ${r.instant(r.images - 1)}`).not.toMatch(/deux fois|0,8|400|30 jours/);
    }
  });
  it('tous les points tiennent dans le graphique', () => {
    for (const d of [marche, meteo]) {
      const [x, y] = Object.keys(d.reglages) as [string, string];
      for (const a of d.reglages[x]!.choix) for (const b of d.reglages[y]!.choix) {
        const r = d.calculer({ [x]: a.valeur, [y]: b.valeur }, 'fr');
        for (let i = 0; i < r.images; i++) {
          const g = r.dessin(i);
          if (estTableau(g)) throw new Error('graphique attendu');
          for (const s of g.series) for (const p of s.points) expect(p.x >= g.x.min && p.x <= g.x.max && p.y >= g.y.min && p.y <= g.y.max).toBe(true);
        }
      }
    }
  });
});
