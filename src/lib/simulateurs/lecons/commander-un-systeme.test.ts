import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/commander-un-systeme.json';
import { estTableau } from '../dessin';
import definitions, { boucle, lire } from './commander-un-systeme';

const sim = definitions['trois-gains-et-retard']!;
const lecon = (f: string) => fs.readFileSync(new URL(`../../../../contenu/superieur/simulation/commander-un-systeme/${f}`, import.meta.url), 'utf8').replace(/[\u00a0\u202f]/g, ' ');

describe('commander un système, comparé à Python', () => {
  it.each(python.simulateur)('Kp $kp, Ki $ki, Kd $kd, retard $min min', (p) => {
    const { air, u } = boucle({ kp: p.kp, ki: p.ki, kd: p.kd, retard: p.min }), q = lire(air);
    expect(air).toHaveLength(433);
    expect(q.haut - q.bas > 1).toBe(p.bat);
    if (p.max !== undefined) {
      expect(Math.abs(q.depassement - Math.max(0, p.max - 20))).toBeLessThan(0.0051);
      expect(Math.abs(q.creux - p.creux!)).toBeLessThan(0.0051);
      expect(Math.abs(q.fin - p.fin!)).toBeLessThan(0.0051);
    }
    expect(Math.min(...u)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...u)).toBeLessThanOrEqual(1200);
    for (const langue of ['fr', 'en'] as const) {
      const r = sim.calculer({ kp: p.kp, ki: p.ki, kd: p.kd, retard: p.min }, langue);
      expect(r.images).toBe(72);
      const d = r.dessin(71);
      if (estTableau(d)) throw new Error('un graphique est attendu');
      for (const s of d.series) for (const { x, y } of s.points) {
        expect(x >= d.x.min && x <= d.x.max + 1e-9 && y >= d.y.min && y <= d.y.max).toBe(true);
      }
      expect(`${r.bilan} ${r.instant!(0)} ${r.instant!(71)}`).not.toMatch(/NaN|undefined|Infinity|[-−]0[.,]00 /);
    }
  });
  it('réponse de l’essai et explication', () => {
    const court = lire(boucle({ kp: 800, ki: 400, kd: 0, retard: 15 }).air), long = lire(boucle({ kp: 800, ki: 400, kd: 0, retard: 60 }).air), doux = lire(boucle({ kp: 400, ki: 100, kd: 0, retard: 60 }).air);
    expect(sim.prediction.bonne).toBe(2);
    expect(sim.prediction.essai).toEqual({ kp: 800, ki: 400, kd: 0, retard: 60 });
    expect(long.haut - long.bas).toBeGreaterThan(1);
    expect(Math.max(court.haut - court.bas, doux.haut - doux.bas)).toBeLessThan(0.05);
    for (const v of [court.depassement, court.fin, long.bas, long.haut].map((v) => v.toFixed(2))) {
      expect(sim.prediction.explication.en).toContain(v);
      expect(sim.prediction.explication.fr).toContain(v.replace('.', ','));
    }
    expect(sim.calculer({ kp: 800, ki: 400, kd: 0, retard: 60 }, 'en').bilan).toContain('19.21 to 20.27');
  });
  it('sans dépassement, le bilan le dit', () => {
    const g = { kp: 100, ki: 0, kd: 0, retard: 15 };
    expect(sim.calculer(g, 'fr').bilan).toContain('l’air ne dépasse pas 20 °C');
    expect(sim.calculer(g, 'en').bilan).toContain('does not exceed 20 °C');
    for (const p of python.simulateur) expect(sim.calculer({ kp: p.kp, ki: p.ki, kd: p.kd, retard: p.min }, 'fr').bilan).not.toContain('dépasse 20 °C de 0,00');
  });
  it('les nombres de la leçon', () => {
    const { pi, tor, p, pid, rien } = python.duel, en = lecon('lecon.en.yaml').replace(/\s+/g, ' '), fr = lecon('lecon.yaml').replace(/\s+/g, ' ');
    for (const q of [rien, tor, p, pi, pid]) {
      const v = [q.piece1.hors, q.piece2.hors].map((w) => (w < 10 ? w.toFixed(1) : w.toFixed(0)));
      expect(en).toContain(`${v[0]} and ${v[1]}%`);
      expect(fr).toContain(`${v[0]} et ${v[1]} %`.replaceAll('.', ','));
    }
    expect([pi.reglage, pid.reglage]).toEqual([[130, 60, 0], [130, 60, 1]]);
    for (const n of ['piece1', 'piece2'] as const) expect(Math.abs(pi[n].typique - pid[n].typique)).toBeLessThan(0.02);
    const a = python.piece_A_seule, h = a.tor_02.par_debut;
    expect(Math.max(...h)).toBe(0.5);
    expect([pi.piece1.par_debut[7]!, h[7]!, pi.piece1.hors_haut]).toEqual([5.8, 0.4, 5.8]);
    expect(Math.max(...pi.piece1.par_debut.slice(0, 5))).toBe(0);
    expect(a.pi).toMatchObject({ reglage: [700, 400, 0], hors_haut: 0, typique: 0.1 });
    for (const q of python.tor_B) expect(q.hors).toBeGreaterThan(50);
    expect(python.reponse.fronts.map((q) => Math.max(...q.pire))).toEqual([1.9, 1.8, 1.6, 1.2, 1]);
    const nombres = [...python.limite_gain.slice(0, 4).map((q) => q.kp), python.limite_gain_lue[0]!.kp, python.limite_gain_lue[3]!.kp, python.lecture[0]!.kp, python.emballement.sans.i_arrivee!, python.bruit_d.brut, python.bruit_d.filtre, python.p[2]!.ecart, python.i.creux.toFixed(1), python.emballement.sans.max.toFixed(1),
      ...python.placement[0]!.K, python.placement[0]!.N, python.placement[0]!['ecart_-10'], python.retour.pic_continu.air.toFixed(2), python.retour['consigne_+1'].pic, python.trajet_court.h, python.trajet[0]!.u[0]!, a.tor_02.typique, a.tor_02.hors, a.tor_02.pire, a.tor.allumages, a.tor_02.allumages];
    for (const n of nombres) {
      const [e, d] = String(n).split('.');
      expect(en).toContain(e!.replace(/\B(?=(\d{3})+$)/g, ',') + (d ? `.${d}` : ''));
      expect(fr).toContain(e!.replace(/\B(?=(\d{3})+$)/g, ' ') + (d ? `,${d}` : ''));
    }
    expect(python.etat.rang_jumeaux).toBe(2);
  });
});
