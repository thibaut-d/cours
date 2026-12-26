import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/jumeaux-numeriques-scientifiques.json';
import { estTableau } from '../dessin';
import definitions, { ecart7, limite, relance, suivre } from './jumeaux-numeriques-scientifiques';

const sim = definitions['maison-qui-vieillit']!;
const lire = (f: string) => fs.readFileSync(new URL(`../../../../contenu/superieur/simulation/jumeaux-numeriques-scientifiques/${f}`, import.meta.url), 'utf8').replace(/[\s\u00a0\u202f]+/g, ' ');

describe('jumeau d’une maison qui vieillit, comparé à Python', () => {
  it.each(python.simulateur)('un relevé tous les $ecart jours, $vieillit W/K par an', (p) => {
    const q = suivre(p.ecart, p.vieillit);
    expect([q.premier, q.faux]).toEqual([p.premier, p.faux]);
    expect(Math.abs(q.fin - p.fin)).toBeLessThan(0.0051);
    expect(Math.abs(q.cru[212]! - p.fin_hiver_1)).toBeLessThan(0.0051);
    for (const langue of ['fr', 'en'] as const) {
      const r = sim.calculer({ ecart: p.ecart, vieillit: p.vieillit }, langue);
      expect(r.bilan.includes(langue === 'fr' ? 'jamais' : 'never')).toBe(p.premier === null);
      if (p.premier !== null) expect(r.bilan).toContain(String(p.premier));
      for (const i of [0, 40, 82]) {
        const d = r.dessin(i);
        if (estTableau(d)) throw new Error('un graphique est attendu');
        for (const s of d.series) for (const { x, y } of s.points) expect(x >= 0 && x <= 600 && y >= 36 && y <= 56).toBe(true);
      }
    }
  });
  it('usage : relance et écart à 7 h', () => {
    expect(relance(40)).toBeCloseTo(python.usage.relance_40, 2);
    expect(relance(44)).toBeCloseTo(python.usage.relance_44, 2);
    for (const [g, e] of Object.entries(python.usage.ecart7)) expect(Math.abs(ecart7(40, Number(g)) - e)).toBeLessThan(0.0051);
    expect(40 - limite(40, -0.5)).toBeCloseTo(python.usage.erreur_limite['40'], 1);
  });
  it('réponse de l’essai', () => {
    const q = suivre(1, 8);
    expect([sim.prediction.bonne, q.premier, q.faux]).toEqual([1, 365, 1]);
    for (const e of [7, 30]) expect(suivre(e, 8).premier).toBe(365);
  });
  it('les nombres de la leçon', () => {
    const fr = lire('lecon.yaml'), en = lire('lecon.en.yaml'), { duel, detection: d, decision, usage } = python;
    const g = d['habite gardien cusum'], j = d['habite filtre cusum'], b = duel.bande;
    const liste = [duel.rien, duel.annuel, duel.bilan, duel.filtre].flatMap((q) => Object.values(q.matins)).concat(
      [duel.bilan_sans_memoire, duel.bilan_mensuel, duel.bilan_hebdo].flatMap((q) => [q.matins.lent, q.matins.rapide]),
      [duel.annuel, duel.bilan, duel.filtre].map((q) => q.pire_maison.lent), duel.annuel.maisons_sans_erreur_pour_cent.lent, Object.values(b.faux_et_valide).slice(2),
      [usage.relance_40, usage.relance_44, usage.jours_fige['8'], usage.jours_fige['2'], b.facteur, b.marge_elargie_hiver, b.marge_elargie_octobre, b.matins_perimes, 100 * b.couverture_elargie],
      [g.seuil, g['sain 0'].sonne_pour_cent, g['vieux 8'].median, g['vieux 8'].neuf_sur_dix, g['vieux 2'].sonne_pour_cent, g['capteur 0.005'].median, g['capteur 0.005'].sonne_pour_cent, g['choc 6'].median, j['sain 0'].sonne_pour_cent, j['capteur 0.005'].sonne_pour_cent, d['habite gardien moyenne14']['vieux 8'].median],
      [d['vide gardien cusum']['vieux 8'].median, d['vide gardien cusum']['vieux 2'].median, 100 * d.couverture.habite, d.innovation_ecart_type['habite filtre'], d.seuil_vide_maison_habitee_pour_cent],
      [d.capteur.G_cru[3]!, d.capteur.air_7h[3]!, python.secours['5']['50'], python.secours['5']['60'], python.secours['-5']['50'], python.perte_cachee_90W['5'], python.perte_cachee_90W['-5'], python.separer.nuits_consigne, python.separer.nuits_froid, decision.seuil_G, decision.bascule_u, decision.u_total, decision.u_sans_capteur, python.mur.P_Go]);
    for (const m of Object.values(duel.bilan_moins_filtre)) expect(fr).toContain(`${m.moyenne < 0 ? '−' : '+'}${String(Math.abs(m.moyenne)).replace('.', ',')} ± ${String(m.marge95).replace('.', ',')}`);
    for (const n of liste.map((v) => Math.round(v * 100) / 100)) {
      expect(en).toContain(String(n));
      expect(fr).toContain(String(n).replace('.', ','));
    }
    // Les conclusions écrites : le bilan devant sur la maison lente, le filtre sur la rapide et après un saut.
    expect(duel.bilan_moins_filtre.lent.moyenne + duel.bilan_moins_filtre.lent.marge95).toBeLessThan(0);
    for (const h of ['rapide', 'choc'] as const) expect(duel.bilan_moins_filtre[h].moyenne - duel.bilan_moins_filtre[h].marge95).toBeGreaterThan(0);
    expect(duel.bilan_mensuel.pire_maison.lent).toBe(0);
  });
});
