import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/filtre-de-kalman.json';
import definitions, { discret, essai, MESURE } from './filtre-de-kalman';

const sim = definitions['modele-ou-mesure']!;

describe('filtre de Kalman, comparé à Python', () => {
  it.each(python.pas)('passage au pas de $min min', ({ min, F, Q }) => {
    const d = discret(min / 60);
    F.forEach((v, i) => expect(d.F[i >> 1]![i % 2]).toBeCloseTo(v, 3));
    Q.forEach((v, i) => expect(d.Q[i >> 1]![i % 2]).toBeCloseTo(v, 4));
  });
  it.each(python.simulateur)('modèle × $modele, thermomètre $mesure °C', (p) => {
    const q = essai(p.modele, p.mesure);
    expect(q.bande).toBeCloseTo(p.bande, 3);
    expect(q.auModele).toBeCloseTo(p.au_modele, 3);
    expect(q.aLaMesure).toBeCloseTo(p.a_la_mesure, 3);
    expect(q.auVrai).toBeCloseTo(p.au_vrai, 3);
  });
  it('seul le rapport des deux bruits compte : la réponse de l’essai', () => {
    const [a, b] = [essai(1, 0.2), essai(10, 2)];
    a.estime.forEach((v, k) => expect(b.estime[k]).toBeCloseTo(v, 8));
    expect(b.bande / a.bande).toBeCloseTo(10, 6);
    expect(sim.prediction.bonne).toBe(2);
    expect(sim.prediction.essai).toEqual({ modele: 10, mesure: 2 });
  });
  it('explication et bilan', () => {
    const [a, b] = [essai(1, 0.2), essai(10, 2)];
    for (const v of [a.aLaMesure, a.auModele, a.bande, b.bande]) {
      expect(sim.prediction.explication.en).toContain(v.toFixed(2));
      expect(sim.prediction.explication.fr).toContain(v.toFixed(2).replace('.', ','));
    }
    for (const modele of [0.1, 1, 10]) for (const mesure of MESURE) for (const l of ['fr', 'en'] as const) {
      const r = sim.calculer({ modele, mesure }, l);
      expect(r.bilan + r.instant(r.images - 1)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/filtre-de-kalman/', import.meta.url);
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Le nombre, arrondi comme dans la leçon, se lit dans les deux langues, à l’endroit donné. */
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const t = v.toFixed(d).replace('-', '−');
    expect(fr).toContain(francais.replace('#', t.replace('.', ',')));
    expect(en).toContain(anglais.replace('#', t));
  };
  const faute = (cas: string) => python.fautes.find((q) => q.cas === cas)!;
  const pas = (min: number) => python.pas.find((q) => q.min === min)!;

  it('le bruit de modèle selon le pas', () => {
    affiche(pas(10).air, 2, 'écart type de # °C sur l’air', 'standard deviation of # °C on the air');
    affiche(pas(60).air, 2, 'de 0,28 à # °C', 'from 0.28 to # °C');
    affiche(pas(60).mur, 2, 'de 0,06 à # °C', 'from 0.06 to # °C');
  });
  it('observabilité', () => {
    affiche(python.jumeaux.find((q) => q.ecart === 5)!.difference!, 1, 'vaut encore # °C', 'is still # °C');
    affiche(python.apres.find((q) => q.releves === 4)!.mur, 2, 'quatre relevés donnent déjà # °C', 'four readings already give # °C');
    affiche(python.extinction_h, 2, '6 700 / 3 600 = # h', '6,700 / 3,600 = # h');
  });
  it('innovations et réglage', () => {
    affiche(python.jour.khi2, 1, 'Notre journée donne #', 'Our day gives #');
    affiche(python.bornes[0]!, 0, 'de # à 179', 'from # to 179');
    affiche(python.bornes[1]!, 0, 'de 113 à #', 'from 113 to #');
    affiche(python.jour.suite, 2, 'une corrélation de #', 'a correlation of #');
    expect(python.reglage.part_07_14).toBeGreaterThan(90);
    affiche(0.7, 1, 'neuf réglages sur dix tombent entre # et 1,4', 'nine settings out of ten fall between # and 1.4');
    affiche(python.faux_regle.alpha, 1, 'α = # environ', 'α of about #');
    expect(python.bruit_mur_seul.au_plus_petit / 100).toBeCloseTo(1 / 8, 1);
    expect(python.bruit_mur_seul.sous_030).toBeGreaterThan(95);
    affiche(python.graines.suite, 1, 'ce contrôle sonne # fois', 'this check rings # times');
    affiche(python.graines.un, 0, 'sonnent à tort # fois sur 100', 'ring wrongly # times out of 100');
    const q = (a: number) => python.suite_selon_q.find((s) => s.alpha === a)!.suite;
    expect(q(0.1)).toBeGreaterThan(0.16);
    expect(Math.abs(q(10))).toBeLessThan(0.16);
    expect(Math.abs(q(100))).toBeLessThan(0.16);
  });
  it('duel', () => {
    affiche(python.modele_seul.erreur[1]!, 2, 'sans relevé : # °C', 'with no reading: # °C');
    affiche(python.simple.moyenne_mur.erreur, 2, 'moyenne glissante, 30 min: # °C', 'moving average, 30 min: # °C');
    affiche(python.simple.droite_mur.erreur, 2, 'au mieux, # °C', 'at best, # °C');
    affiche(python.mene.mur.erreur, 2, 'avec l’air lu : # °C', 'fed with the air reading: # °C');
    affiche(python.mene.mur.apres_3h, 2, 'c’est 0,14 contre # °C', 'it is 0.14 against # °C');
    affiche(python.mene.filtre.apres_3h, 2, 'après 3 h, c’est # contre', 'after 3 h, it is # against');
    affiche(python.mene.mur.de_1_a_3h, 2, 'cette méthode se trompe de # °C', 'its error is # °C');
    affiche(python.mene.filtre.de_1_a_3h, 2, 'et le filtre de # °C', 'the filter’s # °C');
    affiche(python.mene.garde, 3, 'mur suivant = # · mur', 'next wall = # · wall');
    affiche(1 - python.mene.garde, 3, '· mur + # · air lu', '· wall + # · air read');
    affiche(faute('echange150').mene, 2, 'que le filtre : # contre 0,36 °C', 'than the filter: # against 0.36 °C');
    affiche(faute('echange150').mur, 2, '0,32 contre # °C', '0.32 against # °C');
    affiche(faute('echange300').mene, 3, 'c’est l’inverse : # contre', 'the other way round: # against');
    affiche(faute('echange300').mur, 3, '0,445 contre # °C', '0.445 against # °C');
    affiche(python.filtre.erreur[1]!, 2, 'Le filtre : # °C', 'The filter: # °C');
    affiche(python.lissage.erreur[1]!, 2, 'passe de 0,14 à # °C', 'goes from 0.14 to # °C');
    affiche(python.aberrants.limite[1]!, 2, 'écart limité: # °C', 'limited gap: # °C');
  });
  it('essai : avant la fenêtre et sur 12 h', () => {
    const [a, b] = [1, 10].map((m) => python.simulateur.find((q) => q.modele === m && q.mesure === 0.2)!);
    affiche(a!.au_vrai, 2, 'vaut # °C avec les vrais bruits', 'is # °C with the true noises');
    affiche(b!.au_vrai, 2, 'et # °C avec dix fois plus', 'and # °C with ten times more');
    affiche(a!.avant, 2, 'les vrais bruits gagnent : # contre', 'the true noises win: # against');
    affiche(b!.avant, 2, '0,13 contre # °C', '0.13 against # °C');
  });
  it('alertes sur un jour et sur une semaine', () => {
    const s = (cas: string, jours: number) => python.semaine.find((q) => q.cas === cas && q.jours === jours)!.un;
    affiche(faute('juste').un_au_moins, 0, 'modèle juste: # en un jour', 'right model: # in one day');
    affiche(s('juste', 7), 0, '13 en un jour, # en une semaine', '13 in one day, # in a week');
    affiche(faute('thermometre').un_au_moins, 0, '+0,5 °C: # en un jour', '+0.5 °C: # in one day');
    affiche(s('thermometre', 7), 0, '35 en un jour, # en une semaine', '35 in one day, # in a week');
    affiche(faute('echange150').un_au_moins, 0, 'échange 150: # en un jour', 'exchange 150: # in one day');
    affiche(s('echange150', 3), 0, '48 en un jour, # en trois jours', '48 in one day, # in three days');
    expect(s('echange150', 7)).toBeGreaterThan(99);
    affiche(faute('echange300').un_au_moins, 0, 'échange 300: # en un jour', 'exchange 300: # in one day');
    affiche(s('echange300', 7), 0, '24 en un jour, # en une semaine', '24 in one day, # in a week');
  });
  it('angle mort, couverture et réponse', () => {
    const marge = (h: number) => python.marge_mur.find((q) => q.h === h)!.marge;
    expect(marge(3).toFixed(2)).toBe('0.28');
    expect(marge(4).toFixed(2)).toBe('0.27');
    affiche(faute('thermometre').couv[1]!, 0, 'thermomètre à +0,5 °C: # %', 'thermometer at +0.5 °C: #%');
    affiche(faute('echange150').couv[1]!, 0, 'elle tombe à # % pour le filtre', 'it falls to #% for the filter');
    affiche(faute('echange150').couv_lisse_mur, 0, 'et à # % pour le lissage', 'and #% for the smoother');
    affiche(faute('echange300').couv[1]!, 0, 'véritable échange 300: # %', 'true exchange 300: #%');
    affiche(python.faux_regle.couv_mur, 0, 'dans la bande que # % du temps', 'in the band only #% of the time');
    affiche(-faute('echange150').ecart_8h[1]!, 2, 'trop froid de # °C', 'too cold by # °C');
    affiche(python.filtre.bande[1]!, 2, 'on le trouve à ±# °C près, à 95 %, après quatre heures', 'we find it to within ±# °C, at 95%, after about four hours');
  });
});
