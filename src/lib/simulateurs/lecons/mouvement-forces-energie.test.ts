import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/mouvement-forces-energie.json';
import definitions, { cinetique, MASSE, potentielle, reperes, trainee, vitesse, vitesseChute, vitesseLimite, vol, G } from './mouvement-forces-energie';

const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);

describe('mouvement, forces et énergie, comparé à Python', () => {
  it.each(python.chutes)('chute de $m kg, coefficient $cd', ({ m, cd, limite, v }) => {
    expect(vitesseLimite(m, cd)).toBeCloseTo(limite, 6);
    [2.5, 5, 20].forEach((t, i) => expect(vitesseChute(t, m, cd)).toBeCloseTo(v[i]!, 6));
    expect(trainee(limite, cd)).toBeCloseTo(m * G, 6);
  });
  it.each(python.vols)('vol à $angle°, coefficient $cd, vent $vent', (p) => {
    const etats = vol(p.cd, p.angle, p.vent);
    const fin = etats.at(-1)!;
    const { sommet, lent } = reperes(etats);
    expect(fin.t).toBeCloseTo(p.duree, 5);
    expect(fin.x).toBeCloseTo(p.portee, 5);
    expect(vitesse(fin)).toBeCloseTo(p.arrivee, 5);
    expect(fin.travail).toBeCloseTo(p.travail, 4);
    expect(sommet.y).toBeCloseTo(p.hauteur, 3);
    expect(vitesse(lent)).toBeCloseTo(p.mini, 3);
    // Les instants sont pris parmi les pas de 0,005 s.
    expect(Math.abs(sommet.t - p.sommet)).toBeLessThan(0.0051);
    expect(Math.abs(lent.t - p.lent)).toBeLessThan(0.0051);
  });
  it('l’énergie mécanique perdue égale le travail de la traînée, à chaque instant', () => {
    for (const cd of [0, 0.25, 0.5]) for (const e of vol(cd)) expect(cinetique(e) + potentielle(e) - 0.5 * MASSE * 625).toBeCloseTo(e.travail, 5);
  });
});

describe('ce que disent les simulateurs', () => {
  it('les nombres de l’explication sont affichés', () => {
    const d = definitions['vitesse-limite']!;
    const depart = d.calculer(valeursInitiales(d), 'fr').bilan;
    expect(depart).toContain('27,2 m/s');
    expect(depart).toContain('4,2 N');
    const sable = calcul('vitesse-limite', { masse: 1.72, cd: 0.25 }).bilan;
    expect(sable).toContain('54,4 m/s');
    expect(sable).toContain('16,9 N');
    expect(calcul('energie-en-vol', { cd: 0.25, angle: 40 }).bilan).toBe(
      'Sommet à 1,36 s. Vitesse la plus faible à 1,70 s : 13,40 m/s. Énergie mécanique : 134,4 J au départ, 58,4 J à l’arrivée.',
    );
    expect(calcul('energie-en-vol', { cd: 0.25, angle: 40 }, 'en').bilan).toContain('Lowest speed at 1.70 s');
  });
  it('sans air, le plus lent est au sommet ; avec l’air, toujours après', () => {
    for (const angle of [20, 40, 60]) {
      const nu = reperes(vol(0, angle));
      expect(nu.lent.t).toBe(nu.sommet.t);
      for (const cd of [0.25, 0.5]) {
        const { sommet, lent } = reperes(vol(cd, angle));
        expect(lent.t).toBeGreaterThan(sommet.t + 0.05);
      }
    }
  });
  it('les courbes tiennent dans les axes', () => {
    for (const [id, d] of Object.entries(definitions)) {
      const [a, b] = Object.entries(d.reglages);
      for (const u of a![1].choix) for (const v of b![1].choix) {
        const r = calcul(id, { [a![0]]: u.valeur, [b![0]]: v.valeur });
        const vue = r.dessin(r.images - 1);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const s of vue.series.filter((x) => x.nom !== 'sans air')) for (const q of s.points) {
          expect(q.x).toBeLessThanOrEqual(vue.x.max);
          expect(q.y).toBeLessThanOrEqual(vue.y.max);
          expect(q.y).toBeGreaterThanOrEqual(-1e-6);
        }
      }
    }
  });
});
