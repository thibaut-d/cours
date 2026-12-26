import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import python from '../references/projet-jumeau-numerique.json';
import { estTableau } from '../dessin';
import definitions, { DEBUT, ecartNuit, hiver, soixante, vraie } from './projet-jumeau-numerique';

const sim = definitions['alarme-du-chauffage']!;
const lire = (f: string) => fs.readFileSync(new URL(`../../../../contenu/superieur/simulation/projet-jumeau-numerique/${f}`, import.meta.url), 'utf8').replace(/[\s\u00a0\u202f]+/g, ' ');

describe('alarme du chauffage, comparée à Python', () => {
  it.each(python.simulateur)('usure $usure W/jour, bruit $bruit °C, un relevé toutes les $pas h', (p) => {
    const sd = ecartNuit(p.bruit, p.pas), s = soixante(p.usure, sd);
    expect(Math.abs(sd - p.sd)).toBeLessThan(0.051);
    expect(hiver(p.usure, sd).alarme).toBe(p.alarme);
    expect([s.mediane, s.fausses]).toEqual([p.mediane, p.fausses_sur_60]);
    const jours = Array.from({ length: 212 }, (_, j) => j).find((j) => vraie(p.usure, j) < 1000) ?? null;
    expect(jours).toBe(p.panne);
    for (const langue of ['fr', 'en'] as const) {
      const r = sim.calculer({ usure: p.usure, bruit: p.bruit, pas: p.pas }, langue);
      expect(r.bilan).toContain(String(Math.round(sd)));
      if (p.usure > 0) expect(r.bilan).toContain(String(p.alarme! - DEBUT));
      for (const i of [0, 30, r.images - 1]) {
        const d = r.dessin(i);
        if (estTableau(d)) throw new Error('un graphique est attendu');
        for (const { points } of d.series) for (const { x, y } of points) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
      }
    }
  });
  it('réponse et explication de l’essai', () => {
    const [lent, serre] = [3, 0.25].map((p) => ecartNuit(0.2, p)), [a, b] = [lent!, serre!].map((s) => soixante(5, s).mediane - DEBUT);
    expect(sim.prediction.bonne).toBe(2);
    expect(Math.abs(a! - b!)).toBeLessThan(3);
    const n = [a!, b!, Math.round(serre!), Math.round(lent!), 80 / 5, ...[3, 0.25].map((p) => soixante(0, ecartNuit(0.5, p)).fausses)];
    expect(n).toEqual([18, 19, 38, 61, 16, 58, 3]);
    for (const t of Object.values(sim.prediction.explication)) for (const v of n) expect(t).toMatch(new RegExp(`\\b${v}\\b`));
  });
  it('les nombres de la leçon', () => {
    const fr = lire('lecon.yaml'), en = lire('lecon.en.yaml');
    const { froid, apres_relecture: ap, delai_du_technicien: delai, visite_a_300: cher, duel, paires: q, prevision: v, franche, signatures: s, deux_temperatures: d, usure_qui_accelere: u, pentes, nuit, tenue } = python;
    const un = (x: number) => Math.round(x * 10) / 10, touche = franche.maisons_touchees_sans_panne, sansPanne = touche.saine + touche.fuite + touche.capteur + touche.fenetre;
    const m = duel.moyenne, faux = m.fausses_par_cause;
    const liste = [
      duel.rien.cout, duel.visite.cout, duel.bilan.cout, duel.matin.cout, duel.filtre.cout, duel.matin.evitees_pour_cent, duel.matin.fausses_visites, faux.fuite, faux.capteur, faux.fenetre, faux.saine, faux.usure,
      m.cout, m.evitees, m.evitees_pour_cent, m.pannes_usure, m.tard, m.visites_utiles, m.fausses_visites, m.fausses_visites / 20, m.visites_utiles + m.fausses_visites, duel.filtre.evitees_pour_cent, duel.filtre.fausses_visites, Math.round((100 * m.visites_utiles) / (m.visites_utiles + m.fausses_visites)), ...m.avance_10_50_90,
      q.moyenne_moins_filtre.marge95, ...[q.droite_moins_filtre, cher, ap.maisons_neuves.moyenne_moins_filtre, ap.maisons_neuves.droite_moins_filtre].flatMap((p) => [un(p.moyenne), un(p.marge95)]), Math.round(q.moyenne_moins_compteur.moyenne), Math.round(q.moyenne_moins_compteur.marge95), Math.round(q.rien_moins_moyenne.moyenne), Math.round(q.rien_moins_moyenne.marge95),
      v.vrai_10_50_90[1]!, ...v.erreur_10_50_90, ...v.erreur_usure_lente, ...v.erreur_usure_rapide, v.a_moins_de_7_jours_pour_cent, franche.nombre, franche.fausses_pour_100_hivers_sains, ...Object.values(touche).filter((x) => x), sansPanne, Math.round(sansPanne / 20), delai['7'].evitees, delai['7'].cout, nuit.avec_octobre,
      ap.deux_temperatures.nouveau_seuil.evitees_pour_cent, Math.round(ap.deux_temperatures.nouveau_seuil.fausses_visites / 20), froid.cas['0.01']['corrige_0.0'], froid.cas['0.02']['corrige_0.0'], froid.cas['0.02']['corrige_0.01'], froid.neuve_a_moins_5['0.01'], froid.neuve_a_moins_5['0.02'], u.moyenne.pannes_usure, Math.round(duel.matin.fausses_visites / 20),
      ...s.fuite, ...s.capteur_bas, ...s.fenetre_ouverte, s.capteur_haut[1]!, ...s.froid_puis_doux.fuite, ...s.froid_puis_doux.capteur_bas,
      d.une.P_moyen, d.deux.P_moyen, d.une.fausses_visites_pour_100_saines, d.deux.fausses_visites_pour_100_saines, d.une.reste_moyen, d.deux.reste_moyen, ...d.une.reste_7_nuits_min_max, ...d.deux.reste_7_nuits_min_max,
      u.moyenne.evitees_pour_cent, ...u.moyenne.avance_10_50_90.slice(0, 2), pentes.avant, pentes.apres, pentes.air, nuit.ecart_type_calcul, nuit.ecart_type_monde, nuit.moyenne_7_nuits, tenue.demande_44, ...tenue.froid,
    ] as number[];
    for (const n of liste) {
      const t = String(Math.abs(n)), grand = (e: string) => t.replace(/^(\d)(\d{3})$/, `$1${e}$2`);
      expect(en).toContain(grand(','));
      expect(fr).toContain(grand(' ').replace('.', ','));
    }
    // Les conclusions écrites.
    // Le critère, sans arrondi à une décimale : le filtre passe de justesse ; les maisons neuves le confirment.
    expect(duel.moyenne.cout).toBeLessThanOrEqual(duel.droite.cout);
    expect(q.moyenne_moins_droite.moyenne).toBeLessThan(0);
    expect(q.moyenne_moins_filtre.moyenne).toBeGreaterThan(q.moyenne_moins_filtre.marge95);
    expect(fr).toContain('2,10 €');
    for (const p of [ap.maisons_neuves.moyenne_moins_filtre, ap.maisons_neuves.droite_moins_filtre]) expect(p.moyenne).toBeGreaterThan(p.marge95);
    expect(q.droite_moins_filtre.moyenne).toBeLessThan(q.droite_moins_filtre.marge95);
    // Froid : la correction ramène au niveau d’une pompe à puissance fixe, le reste ne voit rien.
    expect(froid.cas['0.01']['corrige_0.01']).toBe(froid.cas['0.0']['corrige_0.0']);
    expect(froid.cas['0.01'].reste_max).toBe(froid.cas['0.0'].reste_max);
    for (const x of Object.values(froid.mesures)) expect(Math.round(x)).toBe(1);
    expect(ap.deux_temperatures.nouveau_seuil.fausses_visites / 20).toBeGreaterThan(5);
    expect(nuit.dans_44_W_pour_cent).toBe(95);
    expect(q.moyenne_moins_compteur.moyenne).toBeGreaterThan(q.moyenne_moins_compteur.marge95);
    expect(q.matin_moins_moyenne.moyenne).toBeGreaterThan(q.matin_moins_moyenne.marge95);
    expect(m.evitees_pour_cent).toBeGreaterThanOrEqual(67);
    expect(u.moyenne.evitees_pour_cent).toBeLessThan(67);
    expect(u.filtre.evitees_pour_cent).toBe(u.moyenne.evitees_pour_cent);
    for (const r of Object.values(duel)) expect(r.franches_evitees).toBe(0);
    expect(m.tard + m.evitees).toBe(m.pannes_usure);
    expect(Math.round(python.bascule_cout_panne / 10) * 10).toBe(530);
    expect([franche.jamais, 22 + franche.heures_10_50_90[1]! - 24]).toEqual([0, 5]);
  });
});
