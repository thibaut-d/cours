import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/projet-systeme-energetique.json';
import { estTableau } from '../dessin';
import definitions, { journee, MAISON, soleil, tarif } from './projet-systeme-energetique';

const sim = definitions['quand-charger-la-batterie']!;
const lire = (f: string) => fs.readFileSync(new URL(`../../../../contenu/superieur/simulation/projet-systeme-energetique/${f}`, import.meta.url), 'utf8').replace(/[\s\u00a0\u202f]+/g, ' ');
const CIEL = [0.2, 0.6, 0.9];

describe('batterie d’une journée, comparée à linprog', () => {
  it.each(python.simulateur)('$taille kWh, soir $soir, ciel $ciel', (p) => {
    const g = { taille: p.taille, soir: p.soir, ciel: CIEL.indexOf(p.ciel) }, q = journee(g);
    expect(Math.abs(q.cout - p.cout)).toBeLessThan(0.0051);
    let E = 0;
    q.heures.forEach((h, t) => {
      expect(Math.abs(q.s[t]! + h.achat + h.rendu - MAISON[t]! - h.vente - h.charge)).toBeLessThan(1e-9);
      E += 0.95 * h.charge - h.rendu / 0.95;
      expect(Math.abs(E - h.E)).toBeLessThan(1e-9);
      expect(h.E >= 0 && h.E <= p.taille && h.charge <= p.taille / 2 + 1e-9 && h.rendu <= p.taille / 2 + 1e-9 && h.charge * h.rendu === 0).toBe(true);
    });
    for (const langue of ['fr', 'en'] as const) {
      const r = sim.calculer(g, langue);
      expect(r.images).toBe(25);
      for (let i = 0; i < 25; i++) {
        const d = r.dessin(i);
        if (estTableau(d)) throw new Error('un graphique est attendu');
        for (const s of d.series) for (const { x, y } of s.points) expect(x >= 0 && x <= 24 && y >= 0 && y <= d.y.max).toBe(true);
        expect(r.instant(i)).not.toMatch(/NaN|undefined/);
      }
    }
  });
  it('même journée que la leçon', () => {
    expect(soleil(1)).toEqual(python.temoin.soleil);
    expect(MAISON).toEqual(python.temoin.maison);
    expect(tarif(40).filter((p) => p === 40)).toHaveLength(4);
  });
  it('réponse de l’essai et explication', () => {
    const beau = journee({ taille: 5, soir: 40, ciel: 2 }), gris = journee({ taille: 5, soir: 40, ciel: 0 });
    expect([beau.nuit.toFixed(1), beau.jour.toFixed(1), gris.nuit.toFixed(1), sim.prediction.bonne]).toEqual(['0.2', '5.0', '5.3', 2]);
    for (const n of ['0.2', '5.0', '5.3']) expect(sim.prediction.explication.en.includes(n) && sim.prediction.explication.fr.includes(n.replace('.', ','))).toBe(true);
  });
  it('les nombres et les conclusions de la leçon', () => {
    const en = lire('lecon.en.yaml'), fr = lire('lecon.yaml'), { duel, tailles, quart_heure: quart, plat, cas, prevision } = python;
    expect(python.controle).toBe(true);
    const net = (B: number, mode: string) => tailles.find((t) => t.B === B && t.mode === mode)!;
    for (const n of [...['sans', 'auto', 'regle', 'regle_meteo', 'veille', 'glissant', 'parfait'].map((k) => duel[k as keyof typeof duel].facture), net(5, 'glissant').total, net(5, 'auto').total, 480, quart['fige 5.0'].facture, quart['auto 5.0'].facture, quart['glissant 5.0'].facture, 10 * Math.round(python.annee.maison / 10), python.interets['annuite 3 %'] - 293 + 82, python.heure_4.sans, python.heure_4['fige 5.0'], python.autres_annees.variables['glissant 5.0'].max, python.autres_annees.variables['glissant 5.0'].net, net(5, 'regle_meteo').net]) {
      expect(en).toContain(String(n).replace(/\B(?=(\d{3})+$)/g, ','));
      expect(fr).toContain(String(n).replace(/\B(?=(\d{3})+$)/g, ' '));
    }
    for (const n of [prevision['trop beau'].veille, prevision['trop beau'].glissant, prevision['trop beau'].parfait, prevision['trop gris'].veille, net(5, 'glissant').autonomie, net(5, 'auto').autonomie]) {
      expect(en).toContain(n.toFixed(1));
      expect(fr).toContain(n.toFixed(1).replace('.', ','));
    }
    // taille.py part de factures arrondies : 480 au lieu de 479
    expect(Math.abs(net(7.5, 'glissant').total - 480)).toBeLessThanOrEqual(1);
    // la règle : au moins 30 euros par an, et mieux que « sans » neuf années sur dix
    expect(net(5, 'glissant').net >= 30 && net(5, 'glissant').annees >= 9).toBe(true);
    for (const t of tailles.filter((x) => x.mode === 'glissant' || x.mode === 'regle_meteo' || x.mode === 'auto')) expect(t.total).toBeGreaterThanOrEqual(net(5, 'glissant').total);
    for (const t of [...plat.tailles, ...python.dix_ans]) expect(t.net).toBeLessThan(30);
    for (const c of Object.values(cas)) expect(Math.min(...c.tailles.map((t) => t.total))).toBe(c.tailles[1]!.total);
    // intérêts, seuils et pilotes
    const { interets, autres_annees: autres, soir, cumul, surplus_vide } = python;
    expect(Math.abs(interets['net 3 %']['5.0'] - 82)).toBeLessThanOrEqual(1);
    expect(interets['net 3 %']['5.0']).toBeGreaterThan(Math.max(30, interets['net 3 %']['2.5'], interets['net 3 %']['7.5']));
    expect([interets['dernier taux accepte (%)'], interets['net entretien'], cumul['usee et 3 %'], cumul['usee, 3 % et entretien 1 %'], soir['35.0']['glissant 5.0'], soir['30.0']['glissant 5.0'], surplus_vide.seuil]).toEqual([5.3, 2, 44, 9, 80, 18, 6.7]);
    expect(Math.max(...Object.values(soir['30.0']))).toBeLessThan(30);
    expect([net(2.5, 'auto').net, net(5, 'auto').net, net(5, 'regle_meteo').net]).toEqual([37, 35, 131]);
    for (const a of Object.values(autres)) expect(Math.max(...Object.values(a).map((x) => x.net))).toBe(a['glissant 5.0'].net);
    expect([autres.variables['glissant 5.0'].min, autres.variables['glissant 5.0'].annees, autres.variables['glissant 7.5'].annees]).toEqual([30, 10, 6]);
    expect(quart['fige 5.0'].net).toBeLessThan(30);
    expect(quart['glissant 5.0'].net).toBeGreaterThan(100);
  });
});
