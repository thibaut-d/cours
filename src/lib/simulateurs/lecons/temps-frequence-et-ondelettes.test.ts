import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/temps-frequence-et-ondelettes.json';
import definitions, { D4, doux, dur, etage, FENETRES, HAAR, image, NOTE, SECONDES } from './temps-frequence-et-ondelettes';

const sim = definitions['largeur-de-fenetre']!;
const proche = (a: number[], b: number[], d = 2) => {
  expect(a).toHaveLength(b.length);
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, d));
};

describe('temps-fréquence et ondelettes, comparés à Python', () => {
  it.each(python.simulateur)('bande de 440 Hz, fenêtre de $ms ms, seconde note $f2 Hz', ({ f2, ms, bas, haut }) => {
    const [a, b] = image(ms, f2).bande;
    expect(Math.abs(a - bas)).toBeLessThan(0.06);
    expect(Math.abs(b - haut)).toBeLessThan(0.06);
  });
  it('Haar, quatre poids, énergie et bords', () => {
    const x = [5, 3, 6, 10], [a1, d1] = etage(x, HAAR), [a2, d2] = etage(a1, HAAR), c = [...a2, ...d2, ...d1];
    proche(c, python.quatre);
    expect(c.reduce((s, v) => s + v * v, 0)).toBeCloseTo(170, 9);
    proche(D4, python.d4, 4);
    const rampe = Array.from({ length: 16 }, (_, i) => i);
    proche(etage(rampe, HAAR)[1], python.rampe.haar);
    proche(etage(rampe, D4)[1], python.rampe.d4);
    const [a, d] = etage(rampe, D4);
    expect([...a, ...d].reduce((s, v) => s + v * v, 0)).toBeCloseTo(1240, 8);
  });
  it('seuils et réponses des questions', () => {
    expect(doux(5, 1.9)).toBeCloseTo(3.1, 9);
    expect(doux(-2.4, 1.9)).toBeCloseTo(-0.5, 9);
    expect([dur(5, 1.9), dur(1.2, 1.9), dur(1.9, 1.9)]).toEqual([5, 0, 0]);
    const s = 2 * Math.sqrt(2 * Math.log(256));
    expect(s).toBeCloseTo(6.66, 2);
    expect(doux(-8, s)).toBeCloseTo(-1.34, 2);
    const [a, d] = etage([4, 4, 8, 0], HAAR), [b, e] = etage(a, HAAR);
    proche([...b, ...e, ...d], [8, 0, 0, 5.66]);
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/temps-frequence-et-ondelettes/', import.meta.url);
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Les nombres, dans l’ordre, remplacent les # du passage attendu dans chaque langue. */
  const affiche = (v: number[], d: number, francais: string, anglais: string) => {
    const t = v.map((q) => q.toFixed(d).replace('-', '−')), poser = (s: string, l: string[]) => l.reduce((r, q) => r.replace('#', q), s);
    expect(fr).toContain(poser(francais, t.map((q) => q.replace('.', ','))));
    expect(en).toContain(poser(anglais, t));
  };
  const duel = (nom: string) => python.duel.find((q) => q.son === nom)!;
  const trois = (nom: string) => [duel(nom).passe_bas, duel(nom).haar_dur, duel(nom).d4_dur];

  it('compromis', () => {
    expect(python.envers).toBe(true);
    expect(python.borne).toBeCloseTo(1 / (4 * Math.PI), 4);
    affiche([python.borne], 4, 'soit #.', 'which is #.');
    affiche([python.produits.hann], 4, 'en est proche : #', 'is close to it: #');
    affiche([python.hann_temps], 3, 'σ_t: # · L', 'σ_t: # · L');
    affiche([python.hann_freq], 3, 'σ_f: # / L', 'σ_f: # / L');
    expect(python.ensemble.map((q) => [q.une, q.deux, q.faux[1]])).toEqual([[11, 5, 33], [0, 16, 0]]);
    affiche([33], 0, 'jusqu’à # Hz trop loin', 'up to # Hz off');
  });
  it('dater', () => {
    const d = python.dater;
    affiche([python.exemple.modele_ms], 0, 'le plus petit écart, # ms', 'the smallest residual, # ms');
    // La marge annoncée : au moins 95 % des erreurs sous 1,5 ms, dans les trois cas.
    for (const q of [d.net, d['saut de phase'], d['deux fois moins fort']]) expect(q.sous).toBeGreaterThanOrEqual(0.95);
    affiche([1.5], 1, 'l’erreur reste sous # ms dans plus de 95 %', 'the error stays below # ms in more than 95%');
    affiche([1.5], 1, 'À 437 ms, à # ms près, à 95 % au moins', 'At 437 ms, to within # ms, at 95% or better');
    // Le croisement : meilleur que le modèle ici, bien moins bon si la phase ou la force change.
    expect(d.net.croisement95).toBeLessThan(1);
    affiche([Math.round(d['saut de phase'].croisement95)], 0, 'qui saute: environ # ms', 'that jumps: about # ms');
    affiche([Math.round(d['deux fois moins fort'].croisement95)], 0, 'demi-force: environ # ms', 'half as strong: about # ms');
    expect(d.continu_sous).toBe(true); // onde continue : erreur sous 0,1 ms
    affiche([d.net.local], 1, 'l’écart ailleurs : #', 'the residual elsewhere: #');
    affiche([d['glisse 30'].local], 1, '30 ms donne environ #', '30 ms gives about #');
    expect([d.net.alerte, d['glisse 10'].alerte, d['glisse 30'].alerte, d['glisse 60'].alerte]).toEqual([0, 0, 1, 1]);
    expect(d['glisse 20'].alerte).toBeGreaterThan(0.95);
  });
  it('ondelettes et choix', () => {
    affiche([python.sommet.haar, python.sommet.morlet], 2, 'vaut # pour l’une, # pour l’autre', 'is # for one, # for the other');
    // Vus séparés : le creux descend sous 70 % du plus petit sommet.
    const ok = (ms: number) => { const q = python.choisir.find((v) => v.ms === ms)!; return [q.chocs < 0.7, q.graves < 0.7, q.accord < 0.7]; };
    for (const ms of [4, 8, 16]) expect(ok(ms).slice(0, 2)).toEqual([true, false]);
    expect(ok(32).slice(0, 2)).toEqual([false, false]);
    expect(ok(64)).toEqual([false, true, true]);
    expect(ok(128).slice(0, 2)).toEqual([false, true]);
    expect(ok(0)).toEqual([true, true, false]); // ondelette de Morlet
    const phases = (ms: number) => python.phases.find((v) => v.ms === ms)!;
    for (const [ms, graves] of [[8, 0], [64, 1], [128, 1], [0, 1]] as const) expect(phases(ms).graves).toBe(graves);
    expect(Math.abs(phases(32).graves - 1 / 3)).toBeLessThan(0.08); // « environ un décalage sur trois »
    expect([phases(64).accord, phases(0).accord < 0.1]).toEqual([1, true]);
    expect(python.base).toEqual({ haar: true, d4: true });
  });
  it('seuil et duel', () => {
    const e = python.energie99, t = python.tirage, c = duel('choc');
    affiche([e.choc.haar], 0, '# coefficients de Haar', '# Haar coefficients');
    affiche([e.choc.haar, e.choc.d4, e.choc.points, e.choc.fourier], 0, '# en Haar, # avec quatre poids, # points du signal, # sinusoïdes', '# with Haar, # with four weights, # points of the signal, # sinusoids');
    affiche([e.choc.points], 0, 'Dans ce silence, # points', 'In this silence, # points');
    affiche(python.haar99, 0, 'de # à # selon l’endroit', 'from # to #.');
    const o = e['choc sur onde'];
    affiche([o.haar, o.points], 0, '# coefficients, contre # points', '# coefficients, against # points');
    affiche([o.haar, o.d4, o.points, o.fourier], 0, 'onde lente: #, #, # et #', 'slow wave: #, #, # and #');
    affiche([e.tenu.haar, e.tenu.d4, e.tenu.points, e.tenu.fourier], 0, 'note tenue: #, #, # et #', 'held note: #, #, # and #');
    expect(python.seuil.theta).toBeCloseTo(0.5 * Math.sqrt(2 * Math.log(1024)), 2);
    affiche([100 * python.seuil.un_faux], 0, 'reste # % de risque', 'still an #% risk');
    affiche([t.sigma, t.theta], 2, 'σ = #, θ = #', 'σ = #, θ = #');
    expect(t.gardes).toBe(6);
    affiche([t.ecart_avant, t.ecart_dur, t.ecart_doux], 2, 'rien, # ; dur, # ; doux, #', 'nothing, #; hard, #; soft, #');
    affiche([c.sommets!.haar_dur, c.sommets!.haar_doux], 1, 'à # mV, contre # mV en doux', 'at # mV on average, against # mV with soft');
    affiche(trois('choc sur onde'), 2, 'passe-bas #, Haar #, quatre poids #', 'low-pass #, Haar #, four weights #');
    affiche(trois('paliers'), 2, 'Paliers : #, # et #', 'Steps: #, # and #');
    affiche([duel('choc sur onde').haar_doux, duel('paliers').haar_doux], 2, 'perd ces deux duels : # et #', 'loses both of these duels: # and #');
    for (const n of ['choc sur onde', 'paliers']) {
      expect(duel(n).haar_doux).toBeGreaterThan(duel(n).passe_bas);
      expect(duel(n).haar_doux_mieux).toBeLessThan(duel(n).passe_bas);
    }
    expect(c.loin_haar_doux!).toBeLessThan(c.loin_haar_dur!); // fausses bosses, loin du claquement
    affiche(trois('lisse'), 2, 'Onde lente seule : #, # et #', 'Slow wave alone: #, # and #');
    affiche(trois('tenu'), 2, 'Note tenue : #, # et #', 'Held note: #, # and #');
    affiche([duel('tenu').sigma_haar], 2, 'en moyenne # au lieu', 'we find # on average');
    affiche([duel('lisse').d4_J5!], 2, '5 étages au lieu de 6 donnent #', '5 levels instead of 6 give #');
    affiche([c.points], 2, 'sans ondelettes: #', 'no wavelets: #');
    affiche([duel('choc sur onde').points], 2, 'cela détruit tout : #', 'it destroys everything: #');
    for (const q of python.duel) {
      expect(Math.abs(q.passe_bas - q.passe_bas_sans_verite)).toBeLessThan(0.015);
      expect(Math.sign(q.passe_bas - q.haar_mieux)).toBe(Math.sign(q.passe_bas - q.haar_dur));
      expect(Math.sign(q.passe_bas - q.d4_mieux)).toBe(Math.sign(q.passe_bas - q.d4_dur));
    }
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    const bilan = (ms: number, f2: number) => sim.calculer({ ms, f2 }, 'fr').bilan.replace(/\s/g, ' ');
    expect(bilan(16, 494)).toContain('large de 125 Hz : c’est plus que l’écart entre les deux notes, 54 Hz');
    expect(bilan(64, 494)).toContain('large de 31 Hz : c’est moins');
    expect(bilan(16, 880)).toContain('moins que l’écart entre les deux notes, 440 Hz');
    expect(sim.prediction.explication.fr).toMatch(/125 Hz de large au lieu de 31 Hz.*54 Hz.*16 ms, au lieu de 64 ms.*440 Hz/);
  });
  it('à tous les réglages, la bande vaut 2 / L et le texte la compare bien à l’écart', () => {
    for (const ms of FENETRES) for (const f2 of SECONDES) {
      const [a, b] = image(ms, f2).bande, r = sim.calculer({ ms, f2 }, 'en'), vue = r.dessin(0);
      expect((b - a) * ms / 2000).toBeCloseTo(1, 2);
      expect(r.bilan).toContain(b - a > f2 - NOTE ? ': more than' : ': less than');
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series.length).toBeGreaterThan(3);
      for (const s of vue.series) for (const p of s.points) expect(Number.isFinite(p.x + p.y) && p.x >= 300 && p.x <= 580).toBe(true);
    }
  });
});
