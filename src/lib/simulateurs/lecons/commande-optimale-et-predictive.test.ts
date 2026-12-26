import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/commande-optimale-et-predictive.json';
import { estTableau } from '../dessin';
import definitions, { journee, planifier } from './commande-optimale-et-predictive';

const sim = definitions['chauffer-avant-le-froid']!;
const lire = (f: string) => fs.readFileSync(new URL(`../../../../contenu/superieur/simulation/commande-optimale-et-predictive/${f}`, import.meta.url), 'utf8').replace(/[\s\u00a0\u202f]+/g, ' ');

describe('commande prédictive, comparée à Python', () => {
  it.each(python.simulateur)('horizon $horizon h, $prix centimes, $froid °C', (p) => {
    const q = journee(p);
    expect(q.debut).toBe(p.debut);
    expect(Math.abs(q.a18h - p.a18h)).toBeLessThan(0.0051);
    expect(Math.abs(q.min - p.min)).toBeLessThan(0.0051);
    expect(Math.abs(q.cout - p.cout)).toBeLessThan(0.051);
    expect(Math.max(...q.air)).toBeLessThan(21 + 1e-9);
    expect(Math.min(...q.u)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...q.u)).toBeLessThanOrEqual(1.2 + 1e-12);
    for (const langue of ['fr', 'en'] as const) {
      const r = sim.calculer({ horizon: p.horizon, prix: p.prix, froid: p.froid }, langue);
      expect(r.images).toBe(25);
      for (const i of [0, 11, 24]) {
        const d = r.dessin(i);
        if (estTableau(d)) throw new Error('un graphique est attendu');
        for (const s of d.series) for (const { x, y } of s.points) expect(x >= 6 && x <= 30 && y >= d.y.min && y <= d.y.max).toBe(true);
      }
      expect(r.bilan.includes(langue === 'fr' ? 'jamais sous 19' : 'never goes below 19')).toBe(p.min >= 19);
    }
  });
  it('un plan sans contrainte atteinte ne chauffe pas', () => expect(planifier(21, [21, 21], [10, 10]).u).toEqual([0, 0]));
  it('réponse de l’essai et explication', () => {
    const q = journee({ horizon: 12, prix: 10, froid: -5 });
    expect([sim.prediction.bonne, q.debut, q.a18h.toFixed(2), q.cout.toFixed(1), q.min.toFixed(2)]).toEqual([2, null, '19.00', '158.4', '19.00']);
    expect(journee({ horizon: 12, prix: 20, froid: -5 }).debut).toBe(16);
    expect(sim.prediction.explication.en).toContain('158.4');
    expect(sim.prediction.explication.fr).toContain('158,4');
  });
  it('les nombres de la leçon', () => {
    const en = lire('lecon.en.yaml'), fr = lire('lecon.yaml'), { duel, duel_faux: faux, piece_B: B, prevision_fausse: rate } = python;
    expect(python.controle_plan).toBe(true);
    // Réponse finale : ce qui tient partout, et ce qui est au bord du possible.
    const m = python.marges;
    for (const q of Object.values(m)) expect(q.doux.debut).toBeNull();
    expect([m['40 W/K'].froid.manque, m['42 W/K'].froid.manque > 0, m['7 h'].froid.manque > 0, m['1300 W'].froid.debut]).toEqual([0, true, true, null]);
    expect([python.continu.minutes_froid, python.continu.minutes_21]).toEqual([65, 80]);
    expect(python.pas['5 min']['11, -5'].debut).toBe(17.42);
    for (const q of [python.horizon_8.mpc, python.horizon_8.mpc_prevision]) expect(q.essai[0]).toBe(q.essai[1]);
    const notes = [duel.pi, duel.regle, duel.mpc, duel.regle_prevision, duel.mpc_prevision].flatMap((q) => [q.ordinaire.note, q.grand.note]);
    const autres = [faux.mpc_prevision['-3 h'].note, faux.mpc_prevision['+3 h'].note, faux.regle_prevision['-3 h'].note, faux.regle_prevision['+3 h'].note, B.pi.note, B.regle.note, B.mpc_modele_A.note, B.mpc_modele_B.note,
      ...python.lqr_B[1]!.K_W, ...python.poids.map((q) => q.K_W), python.poids[1]!['ecart_-5'], python.strategies[0]!.cout, python.strategies[3]!.cout, python.besoin[6]!, python.tot.cout.toFixed(1), rate.ratee.min, rate.fausse_alerte.cout, rate.doux.cout,
      ...[0, 2, 5].map((i) => python.horizons[i]!.min.toFixed(2)), ...python.horizon_instable.slice(0, 3).map((q) => q.reste), python.cout_final.P, python.continu.faut_18h, python.horizon_8.mpc_prevision.grand, ...Object.values(python.confort_200)];
    for (const n of [...notes, ...autres]) {
      const [e, d] = String(n).split('.');
      expect(en).toContain(e!.replace(/\B(?=(\d{3})+$)/g, ',') + (d ? `.${d}` : ''));
      expect(fr).toContain(e!.replace(/\B(?=(\d{3})+$)/g, ' ') + (d ? `,${d}` : ''));
    }
    for (const q of Object.values(duel)) expect(q.ordinaire.note).toBeGreaterThanOrEqual(duel.mpc_prevision.ordinaire.note);
    expect(faux.mpc_prevision['-3 h'].note).toBeGreaterThan(duel.mpc.grand.note);
    expect(faux.regle_prevision['+3 h'].note).toBeLessThan(duel.regle.grand.note);
  });
});
