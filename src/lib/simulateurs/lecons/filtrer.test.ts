import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/filtrer.json';
import definitions, { butterworth, coupeBande, COUPURES, essai, fir, gain, gainFir, ORDRES, retard } from './filtrer';

const sim = definitions['coupure-et-ordre']!;
const espaces = (t: string) => t.replace(/\s/g, ' ');

describe('filtres, comparés à SciPy', () => {
  it.each(python.simulateur)('Butterworth, $fc Hz, ordre $ordre', ({ fc, ordre, sommet, retard: d, creux, reste }) => {
    const q = essai(fc, ordre);
    expect(q.sommet).toBeCloseTo(sommet, 3);
    expect(q.retardSommet).toBe(d);
    expect(q.creux).toBeCloseTo(creux, 3);
    expect(q.reste).toBeCloseTo(reste, 3);
  });
  it('poids FIR, gains et retards', () => {
    const h = fir(101, 27.5), b = butterworth(5, 17);
    [0, 25, 40, 50, 60].forEach((k, i) => expect(h[k]).toBeCloseTo(python.fir_coefs[i]!, 5));
    expect(gain(b, 10)).toBeCloseTo(python.butter.g10, 3);
    expect(gain(b, 45)).toBeCloseTo(python.butter.g45, 3);
    python.retards.forEach(({ f, ms }) => expect(retard(b, f)).toBeCloseTo(ms, 0));
    python.coupe_bande.forEach(({ Q, g498 }) => expect(gain([coupeBande(50, Q)], 49.8)).toBeCloseTo(g498, 3));
    python.moyenne.forEach(({ f, gain: g }) => expect(gainFir(Array<number>(20).fill(1 / 20), f)).toBeCloseTo(g, 3));
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/filtrer/', import.meta.url);
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Le nombre, arrondi comme dans la leçon, se lit dans les deux langues, à l’endroit donné. */
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const t = v.toFixed(d).replace('-', '−');
    expect(fr).toContain(francais.replace('#', t.replace('.', ',')));
    expect(en).toContain(anglais.replace('#', t));
  };
  const c = (nom: string) => python.comparer.find((q) => q.nom === nom)!;
  const moy = (f: number) => python.moyenne.find((q) => q.f === f)!.gain;
  const fen = (nom: string) => python.fir.find((q) => q.fenetre === nom)!;
  const trame = (r: number) => python.trame.find((q) => q.rayon === r)!;

  it('gabarit et FIR', () => {
    affiche(moy(8), 2, '# à 8 Hz, 0,94', '# at 8 Hz, 0.94');
    affiche(moy(10), 2, '0,96 à 8 Hz, # à 10 Hz', '0.96 at 8 Hz, # at 10 Hz');
    affiche(python.moyenne_choc, 1, 'passe de 6 N à # N', 'goes from 6 N to # N');
    affiche(fen('boxcar').ondulation, 0, 'ondule de # %', 'ripples by #%');
    affiche(fen('boxcar').dB, 0, 'n’est que de # dB', 'is only # dB');
    affiche(fen('hamming').ondulation, 1, 'tombe à # %', 'drops to #%');
    affiche(fen('hamming').dB, 0, 'monte à # dB', 'rises to # dB');
    affiche(fen('blackman').dB, 0, 'ne donne que # dB', 'gives only # dB');
    affiche(fen('hamming').plus_court, 0, 'a # points avec Hamming', 'has # points with Hamming');
    affiche(fen('blackman').plus_court, 0, '# avec Blackman', '# with Blackman');
    for (const v of python.regle) expect(v > 2.95 && v < 3.15).toBe(true);
    for (const v of python.regle_blackman) expect(v > 4 && v < 4.15).toBe(true);
  });
  it('IIR', () => {
    expect(python.butter.ordre_min).toBe(5);
    expect(python.butter.ondulation).toBeLessThan(1);
    expect(python.butter.dB).toBeGreaterThan(40);
    affiche(python.butter.module, 3, 'du Butterworth vaut #', 'Butterworth poles is #');
    expect([python.ba_explose, python.sos_fin]).toEqual([true, 1]);
    expect(python.pole_arrondi).toBeGreaterThan(1.01);
    affiche(python.arrondis, 0, 'nos # essais', 'our # trials');
    affiche(python.court30, 0, 'Dès # points', 'From # points');
    expect(python.ok161).toBe(true);
    const [large, etroit] = python.coupe_bande;
    affiche(100 * etroit!.g498, 0, 'il reste # % du bourdonnement avec Q = 30', '#% of the hum remains with Q = 30');
    affiche(100 * large!.g498, 0, '# % avec Q = 5', '#% with Q = 5');
    affiche(etroit!.sommet, 2, '# N sur 6', '# N out of 6');
    affiche(etroit!.apres100, 2, 'oscille encore de ±# N', 'still oscillates by ±# N');
    affiche(large!.creux, 2, 'descend d’abord à # N', 'first dips to # N');
    affiche(etroit!.tau_ms, 0, '= # points', '= # points');
  });
  it('retard, bords et départ', () => {
    const r = (f: number) => python.retards.find((q) => q.f === f)!.ms, d = python.deux_sens, p = python.depart;
    affiche(r(1), 0, '# ms à 1 Hz', '# ms at 1 Hz');
    affiche(r(8), 1, '# ms à 8 Hz', '# ms at 8 Hz');
    affiche(r(15.7), 0, '# ms vers 16 Hz', '# ms near 16 Hz');
    affiche(c('butter').creux, 2, 'un creux à # N', 'a dip to # N');
    affiche(c('fir').creux, 2, 'petits creux, de # N', 'small dips, of # N');
    affiche(d.sommet, 1, 'il tombe à # N', 'it drops to # N');
    affiche(d.avant, 0, 'dès # ms avant le choc', 'already moves # ms before the shock');
    // Bornes larges : les extrêmes de 1 000 tirages bougent un peu avec la graine.
    expect(d.milieu[1]!).toBeLessThan(0.08);
    expect(d.debut[0]!).toBeLessThan(0.05);
    expect(d.debut[1]!).toBeGreaterThan(0.65);
    expect(d.fin[0]!).toBeGreaterThan(0.72);
    expect(d.fin[1]!).toBeLessThan(0.98);
    affiche(0.1, 1, 'jamais plus de # N', 'never more than # N');
    affiche(0.6, 1, 'de presque 0 à plus de # N', 'from almost 0 to more than # N');
    affiche(0.7, 1, 'de plus de # à moins de 1 N', 'from more than # to less than 1 N');
    expect(d.decalage).toBe(0);
    affiche(p.y20, 1, 'donne # N après 20 ms', 'gives # N after 20 ms');
    affiche(p.max, 1, 'dépasse jusqu’à # N', 'overshoots to # N');
    affiche(p.a, 0, '11,3 N à # ms', '11.3 N at # ms');
    affiche(p.calme, 0, 'qu’après # ms', 'only after # ms');
    expect(p.zi_ok).toBe(true);
  });
  it('réponse à la question', () => {
    affiche(c('rien').ecart, 2, 'E de # à 0,011 N', 'E from # to 0.011 N');
    affiche(c('fir').ecart, 3, 'E de 0,37 à # N', 'E from 0.37 to # N');
    affiche(c('fir').sommet, 1, '6 N deviennent # N', '6 N become # N');
    affiche(c('rejet').sommet, 2, 'gardent # N', 'keep # N');
    affiche(c('rejet').ecart, 2, 'laissent E = # N', 'leave E = # N');
    affiche(c('rejet').ecart498, 3, 'E monte à # N', 'E rises to # N');
    affiche(c('rejet').apres, 2, 'traînée de ±# N', 'trail of ±# N');
    affiche(c('moyenne').ecart, 2, 'E passe de 0,37 à # N', 'E goes from 0.37 to # N');
    affiche(c('butter').ecart, 3, 'Butterworth: E = # N', 'Butterworth: E = # N');
    affiche(python.decalage.meilleur, 1, 'Avec le meilleur, # ms', 'With the best one, # ms');
    affiche(python.decalage.e303, 3, 'Avec 30,3 ms, on aurait # N', 'With 30.3 ms, we would get # N');
    affiche(python.decalage.seule1, 1, 'l’onde de 1 Hz sort # ms', 'the 1 Hz wave comes out # ms');
    affiche(python.decalage.seule8, 1, 'celle de 8 Hz # ms', 'the 8 Hz wave # ms');
    affiche(python.avec_choc.fir, 2, 'avec le choc, le FIR donne # N', 'with the shock, the FIR filter gives # N');
    affiche(python.avec_choc.rejet, 2, 'les deux coupe-bande # N', 'the two notch filters # N');
    expect(c('fir').ecart498).toBe(c('fir').ecart);
  });
  it('images et bruit', () => {
    expect(python.pic).toEqual([40, 24]);
    affiche(trame(0).ecart, 1, 'niveaux de gris : # avant', 'grey levels: # before');
    affiche(trame(1).ecart, 1, 'Rayon 1 : #', 'Radius 1: #');
    affiche(trame(16).ecart, 1, 'Rayon 16 : #', 'Radius 16: #');
    affiche(trame(30).ecart, 1, 'Rayon 30 : #', 'Radius 30: #');
    expect(Math.min(...python.trame.map((q) => q.ecart))).toBe(trame(16).ecart);
    affiche(trame(8).milieu!, 1, 'passe ainsi de 2,9 à #', 'goes from 2.9 to #');
    affiche(trame(16).milieu!, 1, 'le rayon 16 donne #', 'radius 16 gives #');
    expect(Math.min(...python.trame.slice(1).map((q) => q.milieu!))).toBe(trame(8).milieu);
    for (const r of [6, 7, 9]) expect(trame(r).milieu! - trame(8).milieu!).toBeLessThan(0.05);
    affiche(python.petit_disque, 2, 'R = 5 et σ = 3, on perd # pixel', 'R = 5 and σ = 3, you lose # pixels');
    affiche(python.coupure.dur[0]!, 0, 'de 41 à #', 'from 41 to #');
    expect([python.coupure.dur[1], ...python.coupure.doux]).toEqual([41, 150, 50]);
    affiche(python.recul[1]!.recul, 2, 'on perd # pixel', 'you lose # pixel');
    expect(python.separable).toBe(true);
    affiche(python.bords.constant[0]!, 0, 'le bord tombe à #', 'the border drops to #');
    affiche(python.bords.constant[1]!, 0, 'le coin à #', 'the corner to #');
    expect(python.bords.reflect).toEqual([100, 100, 100]);
    expect(python.mediane).toEqual([0, 0, 9]);
    affiche(python.bruit.corr1, 3, 'corrélation de #', 'correlation of #');
    affiche(python.bruit.moy_filtre, 4, '# N avec filtre', '# N with the filter');
    affiche(python.jours[1]!.reste, 2, 'il laisse ±# N', 'it leaves ±# N');
    expect(python.jours[0]!.reste).toBe(0);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    const bilan = (fc: number, ordre: number) => espaces(sim.calculer({ fc, ordre }, 'fr').bilan);
    expect(bilan(20, 2)).toContain('11 ms après le vrai');
    expect(bilan(20, 2)).toContain('±0,08 N sur');
    expect(bilan(20, 8)).toContain('47 ms après le vrai');
    expect(bilan(20, 8)).toContain('−0,89 N');
    expect(essai(40, 8).retardSommet).toBeLessThan(essai(20, 8).retardSommet);
    expect(essai(40, 8).reste).toBeGreaterThan(essai(20, 8).reste);
  });
  it('à tous les réglages, le sommet sort après le vrai et la courbe reste dans le cadre', () => {
    for (const fc of COUPURES) for (const ordre of ORDRES) {
      const q = essai(fc, ordre), r = sim.calculer({ fc, ordre }, 'en'), vue = r.dessin(r.images - 1);
      expect(q.retardSommet).toBeGreaterThan(0);
      expect(r.bilan).not.toMatch(/NaN|undefined/);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(p.y > -2 && p.y < 7).toBe(true);
    }
  });
});
