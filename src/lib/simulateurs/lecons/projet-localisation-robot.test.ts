import fs from 'node:fs';
import YAML from 'yaml';
import { describe, expect, it } from 'vitest';
import python from '../references/projet-localisation-robot.json';
import definitions, { BRUITS, INTERNES, pire, suivre, VUES } from './projet-localisation-robot';

const sim = definitions['balises-cachees']!;

describe('EKF du simulateur, comparé à Python', () => {
  it.each(python.simulateur)('balises $balise m, interne ×$interne, $vues visibles', (p) => {
    const e = suivre(p.balise, p.interne, p.vues, p.graine);
    expect(Math.abs(pire(e) - p.pire)).toBeLessThan(0.00051);
    expect(Math.abs(e[59]!.ecart - p.fin)).toBeLessThan(0.00051);
    expect(Math.abs(e[39]!.marge - p.marge)).toBeLessThan(0.00051);
  });
  it('une balise suffit pendant 15 s, sur 60 autres tirages, et l’ellipse est honnête', () => {
    const t = Array.from({ length: 60 }, (_, i) => VUES.map((v) => pire(suivre(0.2, 1, v, 100 + i))));
    expect(t.filter((q) => q[1]! < 0.3).length).toBeGreaterThan(58);
    const moyenne = (j: number) => t.reduce((a, q) => a + q[j]!, 0) / t.length;
    expect(moyenne(0)).toBeLessThan(moyenne(1));
    expect(moyenne(1)).toBeLessThan(moyenne(2));
  });
  it('nombres de l’explication, tirés du simulateur', () => {
    const p = (i: number, v: number) => pire(suivre(0.2, i, v)).toFixed(2);
    expect([p(1, 1), p(1, 4), p(1, 0), p(4, 0)]).toEqual(['0.13', '0.12', '0.22', '0.44']);
    for (const t of [p(1, 1), p(1, 4), p(1, 0), p(4, 0)]) {
      expect(sim.prediction.explication.en).toContain(`${t} m`);
      expect(sim.prediction.explication.fr).toContain(`${t.replace('.', ',')} m`);
    }
  });
  it('bilans et instants, à tous les réglages', () => {
    for (const bruit of BRUITS) for (const interne of INTERNES) for (const vues of VUES) for (const l of ['fr', 'en'] as const) {
      const r = sim.calculer({ bruit, interne, vues }, l);
      expect(r.images).toBe(60);
      expect(r.bilan + r.instant(0) + r.instant(30) + r.instant(59)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('calcul rapide', () => {
    suivre(0.2, 1, 4);
    const t = performance.now();
    for (let i = 0; i < 10; i++) suivre(0.2, 1, 4, i);
    expect((performance.now() - t) / 10).toBeLessThan(50);
  });
});

const lecon = Object.fromEntries((['lecon', 'lecon.en'] as const).map((f) => [f, YAML.parse(fs.readFileSync(`contenu/superieur/simulation/projet-localisation-robot/${f}.yaml`, 'utf8'))]));
type Carte = { image: { fichier: string }; phrases: string[]; enSavoirPlus: string };
/** Texte d’une carte, points décimaux partout. */
const texte = (f: string, n: string) => {
  const c = (lecon[f].chapitres as { cartes: Carte[] }[]).flatMap((q) => q.cartes).find((q) => q.image.fichier.startsWith(n))!;
  return `${c.phrases.join(' ')} ${c.enSavoirPlus}`.replace(/(\d),(\d)(?!\d\d\b)/g, '$1.$2').replace(/[  ]/g, ' ');
};
const p1 = (v: number) => v.toFixed(1), p2 = (v: number) => v.toFixed(2);

describe('nombres des cartes, tirés du script', () => {
  const { calme, tour } = python.duel, I = python.images, dist = (a: number[]) => Math.hypot(a[0]! - I.vrai[59]![0]!, a[1]! - I.vrai[59]![1]!);
  const attendus: [string, string[]][] = [
    ['01', [p2(I.roues[59]![0]!), p2(I.gyro[59]![0]!), p2(I.balises[0]!)]],
    ['12', [`${python.calme.angle_simple.sous30} %`, `${Math.round(python.calme.angle_simple_porte.sous30)} %`, `${Math.round(python.calme.angle_simple_porte.refus)} %`]],
    ['13', [`${python.calme.sans_biais.ellipse} %`, p2(python.calme.ekf.p95), p2(python.calme.sans_biais.p95), p2(I.biais[2]!), p2(I.biais_vrai)]],
    ['15', [p1(calme.mele.sous30), p1(calme.balises.sous30), ...[calme.roues, calme.gyro, calme.balises, calme.mele, calme.ekf].map((q) => p2(q.p95)), `${100 * python.melange.part} %`]],
    ['17', [p2(python.masque['1'].complet.p95), p2(python.masque['0'].complet.p95), `rang ${python.rang.une}`, `rang ${python.rang.deux}`, `rang ${python.rang.une_lue_une_fois}`]],
    ['18', [`${Math.round(python.une_roue.ekf.sous30)} %`, `${python.une_roue.complet.ellipse} %`, `${Math.round(python.deux_roues.complet.sous30)} %`]],
    ['19', [`${python.pousse[1]!.refus3} %`, `${python.pousse[2]!.refus3} %`, `${python.pousse[1]!.avec.ellipse} %`, ...python.pousse.map((q) => `${p2(q.sans.p95)} puis ${p2(q.avec.p95)}`)]],
    ['20', [`${Math.round(python.piege.sans_biais.sous30)} %`, p1(python.piege.sans_biais_porte.sous30), `${python.piege.sans_biais_porte.fin_loin} %`, p1(python.piege.sans_biais_porte.incert), p1(python.cap_inconnu[1]!)]],
    ['21', [tour.balises, tour.trie, tour.ekf, tour.nuage].flatMap((q) => [`${p1(q.sous30)} ± ${p1(q.incert)}`, `${p1(q.pire)} m`]).concat(p1(tour.complet.sous30), `${p1(tour.complet.pire)} m`, `${100 * python.melange.part} %`, p2(python.melange.tri), `${p1(python.trie_deux_balises.sous30)} %`, `${p1(python.mille.ekf.sous30)} ± ${p1(python.mille.ekf.incert)} %`, `${p1(python.de_cote.ekf.sous30)} %`)],
    ['22', [`${python.soixante_tournees.dedans} `, `${I.dedans_une_tournee} `, `${python.mille_calme.a_60_s.ellipse} %`, `${python.mille_calme.toutes} %`, `${Math.round(python.mille_calme['45_ou_moins'])} `]],
    ['24', [p2(python.carte.nis)]],
    ['25', [`${python.mille.avant.ellipse} %`, `${python.mille.apres.ellipse} %`, `${python.mille.ellipse['58-60']} %`, `${python.mille.ellipse['46-54']} %`, `${python.mille.refus3['46']} %`, `${python.mille.refus3['56']} %`, `${python.mille_calme['58-60']} %`, p2(python.mille.avant.nis), p2(python.mille.apres.nis), p1(python.mille.avant.refus), p1(python.mille.apres.refus), `${tour.nuage.ellipse} %`, `${tour.complet.ellipse} %`]],
    ['26', [p2(I.ekf[59]![0]!), p2(I.ekf[59]![1]!), p2(python.mille.a_60_s.p95), `${python.mille.a_60_s.ellipse} %`, p2(Math.min(...python.mille.p95_par_lot)), p2(Math.max(...python.mille.p95_par_lot)), p1(tour.complet.sous30), p2(I.marge[0]!), p2(I.ecart), p2(I.vrai[59]![0]!), p1(dist(I.roues[59]!)), p2(dist(I.balises))]],
    ['27', [`${Math.round(python.gyro_deregle.complet.sous30)} %`, `${Math.round(python.gyro_deregle.ekf.sous30)} %`]],
  ];
  it.each(attendus)('carte %s', (n, valeurs) => {
    const [fr, en] = [texte('lecon', n), texte('lecon.en', n)];
    for (const v of valeurs) {
      expect(fr).toContain(v);
      expect(en).toContain(v.replace(' %', '%').replace('puis', 'then').replace('rang', 'rank'));
    }
  });
  it('conclusions', () => {
    expect(calme.mele.sous30).toBeGreaterThan(95);
    for (const q of [tour.trie, tour.nuage, tour.complet]) expect(q.sous30 - q.incert).toBeGreaterThan(95);
    expect(tour.trie.pire).toBeGreaterThan(tour.nuage.pire);
    expect(tour.nuage.pire).toBeGreaterThan(tour.complet.pire);
    expect(python.mille.ekf.sous30 + python.mille.ekf.incert).toBeLessThan(95);
    expect(Math.max(...Object.values(python.melange.parts), ...Object.values(python.melange.tris))).toBe(python.melange.parts['0.3']);
    expect(python.melange.parts['0.4']).toBe(python.melange.parts['0.3']);
    expect(python.nuage_20.sous30).toBeGreaterThan(95);
    expect(tour.complet.sous30).toBeGreaterThan(99);
    expect(tour.nuage.sous30 + tour.nuage.incert).toBeGreaterThan(tour.complet.sous30);
    expect(python.biais.alertes).toBe(0);
    expect(python.ecart_des_programmes).toBe(0);
    expect(Math.max(...python.pousse.map((q) => q.avec.p95))).toBe(python.pousse[1]!.avec.p95);
  });
});
