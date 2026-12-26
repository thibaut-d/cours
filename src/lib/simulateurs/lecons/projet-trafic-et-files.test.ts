import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/projet-trafic-et-files.json';
import definitions, { CAPACITE, CYCLES, DEBITS, GRAINES, heure } from './projet-trafic-et-files';

const d = definitions['feu-et-file']!;
const lire = (f: string) => readFileSync(`contenu/superieur/simulation/projet-trafic-et-files/${f}`, 'utf8').replace(/\s+/g, ' ');
const fr = lire('lecon.yaml'), en = lire('lecon.en.yaml');

describe('le simulateur, comparé à Python', () => {
  it.each(python.simulateur)('%d voitures/h, cycle %d s, graine %d', (lam, cycle, graine, n, plus, total, fin) => {
    const h = heure(lam!, cycle!, graine!);
    expect([h.n, h.plus, h.total, h.fin]).toEqual([n, plus, total, fin]);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de l’explication, avec les trois graines', () => {
    const files = (cycle: number) => GRAINES.map((g) => heure(800, cycle, g).plus);
    expect(files(60)).toEqual([12, 9, 10]);
    expect(files(120)).toEqual([19, 16, 15]);
    expect(d.prediction.explication.fr).toContain('de 12 à 19 voitures, de 9 à 16 et de 10 à 15');
    expect(d.prediction.explication.en).toContain('from 12 to 19 cars, from 9 to 16 and from 10 to 15');
  });
  it('au départ, la réponse n’est pas donnée', () => {
    const v = valeursInitiales(d);
    expect(v).toMatchObject({ debit: 800, cycle: 60 });
    expect(d.calculer(v, 'fr').bilan).not.toContain('19');
  });
  it('tous les réglages : texte juste, points dans le graphique, calcul rapide', () => {
    heure(800, 60, 2026); // Premier passage, pour chauffer.
    for (const debit of DEBITS) for (const cycle of CYCLES) for (const graine of GRAINES) {
      const debut = performance.now(), r = d.calculer({ debit, cycle, graine }, 'fr'), g = r.dessin(0), h = heure(debit, cycle, graine);
      expect(performance.now() - debut).toBeLessThan(200);
      expect(r.bilan.includes('il en arrive davantage')).toBe(debit > CAPACITE);
      if (debit > CAPACITE) {
        // « La file grandit toute l’heure » : elle finit près de son maximum, et bien plus longue qu’à mi-parcours.
        expect(h.n).toBeGreaterThan(CAPACITE);
        expect(h.fin).toBeGreaterThan(0.95 * h.plus);
        expect(h.fin).toBeGreaterThan(1.3 * h.suite[180]!.y);
      } else expect(h.fin).toBeLessThan(25);
      if (estTableau(g)) throw new Error('graphique attendu');
      for (const s of g.series) for (const q of s.points) expect(q.x >= 0 && q.x <= 60 && q.y >= 0 && q.y <= g.y.max).toBe(true);
    }
  });
});

describe('nombres des cartes', () => {
  const contient = (...l: string[]) => l.forEach((t) => expect(fr).toContain(t));
  it('charge, passages et cas simple', () => {
    expect(python.charge).toEqual([1.026, 0.513, 780]);
    expect(python.main[1]).toEqual([20, 60, 62, 64, 66]);
    expect([...python.tic, ...python.deux_ecritures].every(Boolean)).toBe(true);
    expect(python.simple).toMatchObject({ formule: 8.07, comptees: 4.4, recul_m: 55, evenements: [7, 9.2, 7.84], densite: [8.1, 49], densite_fine: [8.1, 51] });
    expect(python.webster).toEqual([8.7, 14, 11.4, 13.1]);
    expect(python.duree).toEqual([[600, 17, 17], [900, 294, 571]]);
  });
  it('agents : débit accordé, retard proche, cas rare différent', () => {
    expect(python.agents.voitures_28s).toEqual([[0.05, 16.7], [0.15, 14], [0.25, 12.1]]);
    expect(python.agents.route_courte).toBe(14.5);
    for (const [, , , e, a] of python.agents.accord) expect(Math.abs(a! / e! - 1)).toBeLessThan(0.13);
    expect(Math.round(python.agents.accord[2]![4]!)).toBe(95);
    expect(Math.round(python.agents.retard_route_courte)).toBe(66);
    contient('de 95 à 66 s', '122 selon les événements, 68 selon les agents', '11 et 10');
    // La règle, vue par les agents : le feu recommandé passe, celui d’aujourd’hui non.
    expect(python.agents.regle).toEqual([[1000, 900, 60, 36, 12.8, 15.6, 122, 68], [1000, 800, 50, 28, 11.4, 13.4, 11, 10], [200, 800, 60, 26, 97, 91.8, 185, 176], [200, 400, 50, 14, 23.8, 23.6, 0, 0]]);
  });
  it('réglages, bilan et écarts', () => {
    expect(python.reglages).toEqual([[50, 28], [40, 18]]);
    expect(python.bilan.map((l) => l.slice(4))).toEqual([[96.1, 13.1, 68.4, 945], [11.3, 23.9, 15.5, 10], [12.5, 13.1, 12.7, 0], [7.9, 12.8, 9.5, 0], [10.2, 31, 17.1, 4]]);
    expect(python.paires.slice(1)).toEqual([[6.02, 0.64, 0.75, 0.58], [-1.61, 0.55, 1.26, 0.86]]);
    expect(python.paires[0]![3]).toBe(0.16);
    // La règle, dans l’ordre des coûts : seul le réglage est la première solution acceptée.
    const passe = python.bilan.map(([, , , , a, b, , loin]) => a! <= 40 && b! <= 40 && loin! <= 50);
    expect(passe.slice(0, 4)).toEqual([false, true, true, true]);
    expect(python.candidats_deux_heures).toEqual([[67.1, 103.9], [15.6, 15.6], [12.7, 12.7], [9.5, 9.5]]);
    contient('103,9 s', 'de 68,4 à 12,7 s', '94,5 %', '11,3 s dans la grande rue, 23,9 s dans la petite');
    expect(en).toContain('from 68.4 to 12.7 s');
  });
  it('bascule : régler suffit à 860, plus à 880 ; ce qui la déplace', () => {
    expect(python.balayage).toEqual([[700, [40, 20, 13.4, 2]], [760, [50, 26, 14.8, 7]], [800, [50, 28, 15.5, 10]], [840, [50, 28, 16.4, 41]], [860, [60, 36, 17.7, 28]], [880, null]]);
    expect(python.voie.at(-1)).toEqual([1400, 40, 20, 10.6, 0]);
    // Valeur et marge à 95 % viennent des mêmes 2 000 heures ; les cartes les arrondissent à la dizaine.
    expect(python.seuil).toEqual({ base: [866, 6, 70, 44], cote_moins: [891, 7, 60, 38], cote_plus: [848, 7, 70, 42], perte_6: [891, 6, 40, 24], perte_10: [848, 7, 70, 42], reserve_225: [767, 6, 40, 22], reserve_375: [940, 6, 70, 44], feu_28_50: [842, 4, 50, 28], feu_36_60: [865, 6, 60, 36] });
    expect(python.deux_feux.slice(0, 4)).toEqual([[800, 21, 16], [820, 47, 27], [840, 91, 45], [860, 180, 83]]);
    expect(python.a_850).toEqual([113, 47]);
    expect(python.loin_60_36).toEqual([[780, 9.9, 5], [820, 10.6, 14], [860, 11.5, 38], [870, 11.8, 46], [900, 12.8, 109]]);
    expect(python.deux_heures[1]).toEqual([860, 38]);
    expect(python.reserve_225).toEqual([125, 0]);
    contient('12,5 % des heures', '890 ou 850', 'tombe vers 770', '866 ± 6', 'vers 870, ± 10 à 95 %', 'jusque vers 840');
    for (const t of [fr, en]) expect(t).not.toMatch(/\b(865|893|843|768)\b/);
  });
});
