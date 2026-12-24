import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/identifier-un-systeme.json';
import definitions, { BRUIT, essai, JOUR, NOMS, ORDRES, piece, SANS_MODELE, SIGNAUX, simuler } from './identifier-un-systeme';

const sim = definitions['essai-et-ordre']!;

describe('identifier un système, comparé à Python', () => {
  it('la pièce, son bruit et ses signaux', () => {
    python.piece.theta.forEach((v, i) => expect(piece()[i]).toBeCloseTo(v, 4));
    expect(BRUIT).toEqual(python.bruit);
    expect(SIGNAUX.suite.filter((_, k) => k % 4 === 0).slice(0, 12).map((v) => Math.sign(v))).toEqual(python.suite.bits);
    const vrai = simuler(piece(), JOUR);
    expect(Math.min(...vrai)).toBeCloseTo(python.jour.min, 2);
    expect(Math.max(...vrai)).toBeCloseTo(python.jour.max, 2);
    expect(SANS_MODELE).toBeCloseTo(python.jour.typique, 2);
  });
  it.each(python.simulateur)('$signal, ordre $n', (p) => {
    const q = essai(p.signal as (typeof NOMS)[number], p.n);
    expect(q.residu).toBeCloseTo(p.residu, 2);
    expect(Math.abs(q.erreur - p.erreur)).toBeLessThan(0.0006);
    expect(Math.abs(q.prevu.at(-1)! - p.fin)).toBeLessThan(0.0006);
  });
  it('réponse de l’essai et explication', () => {
    const e = [1, 2, 8].map((n) => essai('suite', n).erreur);
    expect(e[2]!).toBeLessThan(Math.min(e[0]!, e[1]!) / 2);
    expect(sim.prediction.bonne).toBe(2);
    expect(sim.prediction.essai).toEqual({ signal: 2, ordre: 8 });
    const echelon = [2, 4, 8].map((n) => essai('echelon', n).erreur), suite = [2, 4, 8].map((n) => essai('suite', n).erreur);
    expect([echelon[0]! < suite[0]!, echelon[1]! < suite[1]!, echelon[2]! < suite[2]!]).toEqual([true, true, false]);
    // Ramené à 3 °C d’air, l’échelon ne devance plus la suite de plus de 0,05 °C, à aucun ordre à partir de 2.
    python.echelon_3_degres.slice(1).forEach((q, i) => expect(q.libre).toBeGreaterThan(python.ordres.suite[i + 1]!.libre[1]! - 0.05));
    expect(sim.prediction.explication.fr).toContain(`+${python.signaux.echelon.air[1]!.toFixed(1).replace('.', ',')} °C`);
    expect(sim.prediction.explication.en).toContain(`+${python.signaux.echelon.air[1]!.toFixed(1)} °C`);
    for (const v of e) {
      expect(sim.prediction.explication.en).toContain(v.toFixed(2));
      expect(sim.prediction.explication.fr).toContain(v.toFixed(2).replace('.', ','));
    }
  });
  it('tous les réglages : textes et courbes dans le cadre', () => {
    for (const signal of [0, 1, 2]) for (const ordre of ORDRES) for (const l of ['fr', 'en'] as const) {
      const r = sim.calculer({ signal, ordre }, l);
      expect(r.bilan + r.instant(0) + r.instant(r.images - 1)).not.toMatch(/NaN|undefined|Infinity/);
      const vue = r.dessin(r.images - 1);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.y).toBeGreaterThan(vue.y.min);
        expect(p.y).toBeLessThan(vue.y.max);
      }
    }
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/identifier-un-systeme/', import.meta.url);
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Le nombre, arrondi comme dans la leçon, se lit dans les deux langues, à l’endroit donné. */
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const t = v.toFixed(d).replace('-', '−');
    expect(fr).toContain(francais.replace('#', t.replace('.', ',')));
    expect(en).toContain(anglais.replace('#', t));
  };
  const s = python.signaux;

  it('signaux', () => {
    affiche(s.echelon.air[1]!, 1, 'l’air a gagné # °C', 'the air has gained # °C');
    affiche(s.echelon.amplitude_w, 0, 'se contenter de # W', 'settle for about # W');
    affiche(23 - 3 + s.suite.air[1]!, 2, '17,5 à # °C', '17.5 to # °C');
    affiche(20 + s.suite.air[0]!, 1, 'pièce va de # à', 'room goes from # to');
    affiche(3 - s.suite.air[1]!, 2, 'à # °C de la limite', 'within # °C of the limit');
    affiche(python.marge.departs_dehors, 0, 'pour # des 63 départs', 'for # of the 63 possible');
    const c = (min: number) => python.creneaux.find((q) => q.min === min)!.doute;
    affiche(c(10), 2, 'il en reste #', 'at 10 minutes, # is left');
    expect(Math.max(...[30, 40, 60, 80, 120].map(c))).toBeLessThan(0.06);
    affiche(20 + python.jour.min, 1, 'l’air y descend à # °C', 'the air falls to # °C');
    affiche(python.sinus_seul.echelon_jumelle, 1, 'mais 7,3 °C contre # °C', 'but 7.3 °C against # °C');
    affiche(python.sinus_seul.retard_min, 0, 'd’amplitude et # minutes', 'of amplitude and # minutes');
    affiche(s.echelon.marges[2]!, 0, 'air: ±# %', 'air: ±#%');
    affiche(s.sinus.doute, 2, 'le sinus # et la suite', 'the sine wave # and the binary');
    affiche(s.sinus_energie.doute, 2, '424 W et descend à # °C', '424 W and down to # °C');
    affiche(s.echelon.meme_excursion, 2, 'de l’échelon monte à # °C', 'of the step rises to # °C');
    affiche(s.sinus.meme_excursion, 2, 'du sinus descend à #', 'the sine wave falls to #');
    affiche(s.suite.meme_excursion, 2, 'de la suite reste à #', 'the sequence stays at #');
    affiche(python.piece.lent_h, 2, 'un temps lent de # h', 'a slow time of # h');
    affiche(python.piece.rapide_min, 1, 'un temps rapide de # minutes', 'a fast time of # minutes');
    python.piece.theta.forEach((v, i) => affiche(v, 4, ['a₁ = #', 'a₂ = #', 'b₁ = #', 'b₂ = #'][i]!, ['a₁ = #', 'a₂ = #', 'b₁ = #', 'b₂ = #'][i]!));
  });
  it('biais, ajustement direct et pas', () => {
    const b = (fois: number, bruit: string) => python.biais.find((q) => q.fois === fois && q.bruit === bruit)!;
    affiche(b(1, 'mesure').moyenne[0]!, 2, 'a₁ vaut # en moyenne', 'a₁ is # on average');
    affiche(python.instrumentales.mediane[0]!, 2, 'a₁ revient à #', 'a₁ comes back to #');
    expect(Math.min(...python.ordre8_a.slice(0, 7))).toBe(0.12);
    expect(Math.max(...python.ordre8_a)).toBe(0.15);
    affiche(b(10, 'mesure').moyenne[0]!, 2, 'relevés donnent # :', 'readings give #:');
    affiche(b(1, 'mesure').gain, 1, 'ne prévoit que # °C', 'predicts only # °C');
    affiche(b(1, 'equation').moyenne[3]!, 2, '1,20 ; −0,21 ; 3,24 ; #', '1.20, −0.21, 3.24, #');
    affiche(python.direct.X, 0, 'le mur à # W/K', 'the wall as # W/K');
    affiche(python.direct.G, 1, 'G: # W/K', 'G: # W/K');
    affiche(s.suite.marges[1]!, 0, 'une marge de ±# %', 'margin of ±#%');
    const [un, dix, quarante] = python.pas;
    affiche(un!.change, 2, 'l’air change de # °C', 'the air changes by # °C');
    affiche(dix!.change, 1, 'l’air bouge de # °C', 'the air moves by # °C');
    affiche(quarante!.marges[2]!, 0, '40 min: ±# %', '40 min: ±#%');
    affiche(quarante!.ordre2, 2, 'à 40 minutes (# °C)', 'at 40 minutes (# °C)');
  });
  it('mise à jour en marche', () => {
    const o = (lam: number) => python.oubli.suivi.find((q) => q.lam === lam)!;
    affiche(python.oubli.apres, 2, 'passe de 3,23 à #', 'goes from 3.23 to #');
    affiche(o(0.98).moyenne[2]!, 2, 'le filtre atteint # en 18 h', 'the filter reaches # in 18 h');
    affiche(o(1).moyenne[2]!, 2, 'il n’est qu’à #', 'it is only at #');
    affiche(o(0.98).ecart_type, 2, 'tremble de #', 'shakes by #');
    affiche(o(0.9).ecart_type, 2, 'et de # avec 0,90', 'and by # with 0.90');
    const d = python.silence.find((q) => q.lam === 0.98)!.doute;
    affiche(d[1]!, 2, 'de 0,07 à # en un jour', 'from 0.07 to # in one day');
    affiche(d[2]!, 2, 'puis à # en deux jours', 'then to # in two days');
    affiche(python.boucle.pente, 0, 'la pente vaut # °C', 'the slope is # °C');
    expect([python.boucle.rang, python.boucle.rang_avec_suite]).toEqual([2, 4]);
    affiche(python.boucle.a1_avec_suite, 1, 'a₁ tombe à # environ', 'a₁ falls to about #');
    affiche(python.recursif.ecart_depart_100, 2, 'alors d’environ #', 'then about #');
    expect(python.recursif.en_ligne).toEqual(python.recursif.en_bloc);
  });
  it('ordre', () => {
    const c = python.courbe_criteres;
    affiche(c.aic.indexOf(0) + 1, 0, 'il garde l’ordre #', 'it keeps order #');
    affiche(c.bic.indexOf(0) + 1, 0, 'un ordre plus petit : # au lieu', 'a smaller order: # instead');
    affiche(c.residu[0]!, 2, 'de # °C à l’ordre 1', 'from # °C at order 1');
    affiche(c.residu[19]!, 2, 'à # °C à l’ordre 20', 'to # °C at order 20');
    affiche(python.criteres.equation.bic_2, 0, 'le trouve dans # % des essais', 'finds it in #% of the tests');
    expect(Math.round(python.criteres.equation.aic_2 / 10)).toBe(8);
    expect(python.criteres.mesure.bic).toEqual([5, 6, 8]);
    expect(python.criteres.mesure.aic).toEqual([8, 12, 19]);
  });
  it('validation et duel', () => {
    const d = (m: string) => python.duel.find((q) => q.monde === m)!, n = python.ordres.suite;
    affiche(d('juste').aic[0]!, 2, 'est de # °C avec AIC', 'is # °C with AIC');
    affiche(d('juste').validation[0]!, 2, '0,09 °C avec AIC, # avec', '0.09 °C with AIC, # with');
    affiche(d('juste').bic[0]!, 2, 'et # avec BIC', 'and # with BIC');
    affiche(d('juste').ordre2[0]!, 2, 'le vrai, laisse #', 'leaves #');
    affiche(n[1]!.un_pas, 2, 'ne se trompe que de # °C', 'is off by only # °C');
    affiche(python.naif, 2, 'd’avant » : # °C', 'before”: # °C');
    affiche(n[0]!.un_pas, 2, 'même pire, avec # °C', 'does worse, with # °C');
    affiche(n[1]!.libre[1]!, 2, 'se trompe alors de # °C', 'is then off by # °C');
    affiche(d('juste').physique[0]!, 2, 'la physique fait # °C', 'physics gives an error of # °C');
    affiche(d('juste').simulee[0]!, 2, 'l’équation simulée fait # aussi', 'the simulated equation gives # too');
    affiche(d('retard').simulee[0]!, 2, 'et l’équation simulée à #', 'and the simulated equation at #');
    expect([d('juste').ordre_simulee, d('retard').ordre_simulee]).toEqual([2, 5]);
    const trio = (m: string, l: 'fr' | 'en') => [d(m).physique[0]!, d(m).validation[0]!, d(m).simulee[0]!].map((v) => (l === 'fr' ? v.toFixed(2).replace('.', ',') : v.toFixed(2))).join(l === 'fr' ? ' ; ' : '; ');
    for (const [m, f, a] of [['court', '12 h de relevés', '12 h of readings'], ['riche', 'mur en dix tranches', 'wall in ten slices'], ['secousses', 'secousses', 'random kicks']] as const) {
      expect(fr).toContain(`${f}: ${trio(m, 'fr')}`);
      expect(en).toContain(`${a}: ${trio(m, 'en')}`);
    }
    const [quatre, huit] = python.peu;
    affiche(quatre!.physique, 1, 'la physique laisse # °C', 'physics leaves # °C');
    expect(Math.floor(10 * quatre!.simulee2)).toBe(8); // « plus de 0,8 »
    affiche(quatre!.physique_autre_depart, 1, 'départ plausible, la physique laisse #', 'plausible start, physics leaves #');
    expect(new Set([huit!.physique, huit!.simulee2, huit!.physique_autre_depart]).size).toBe(1);
    expect(python.dix_jours.physique).toBe(python.dix_jours.simulee2);
    affiche(python.criteres.equation.erreurs[0]!, 2, 'on lit # pour AIC', 'we read # for AIC');
    affiche(python.criteres.equation.erreurs[1]!, 2, '0,48 pour AIC et # pour BIC', '0.48 for AIC and # for BIC');
    affiche(d('retard').physique[0]!, 2, 'La physique se trompe alors de # °C', 'Physics gets worse, at # °C');
    affiche(d('retard').validation[0]!, 2, 'l’ARX reste à #', 'ARX stays at #');
    affiche(d('retard').residus[0]!, 2, 'prévient de l’oubli, # °C', 'the missing effect, # °C');
    affiche(d('retard').physique_retard![0]!, 2, 'ramène l’erreur à # °C', 'error back to # °C');
    affiche(d('secousses').physique_gagne, 0, 'la physique gagne # fois', 'physics wins # times');
  });
});
