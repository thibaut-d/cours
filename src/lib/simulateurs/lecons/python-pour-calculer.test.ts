import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/python-pour-calculer.json';
import definitions, { tours, vol } from './python-pour-calculer';

describe('calculs comparés à Python', () => {
  it.each(python.remise)('x = 0.0 dans la boucle : $dedans, $tours tours', ({ dedans, tours: n, x }) => {
    tours(dedans === 1, n).forEach((t, i) => expect(t.apres).toBeCloseTo(x[i]!, 5));
  });
  it.each(python.ordre)('vitesse avant position : $avant, pas $dt s', ({ avant, dt, portee, tours: n }) => {
    const v = vol(avant === 1, dt);
    expect(v.portee).toBeCloseTo(portee, 5);
    expect(v.points).toHaveLength(n + 1);
  });
});

describe('les textes disent ce que le simulateur affiche', () => {
  const calcul = (id: string, reglages = {}) => {
    const d = definitions[id]!;
    return d.calculer({ ...valeursInitiales(d), ...reglages }, 'fr');
  };
  it('remise à zéro', () => {
    expect(calcul('remise-a-zero').bilan).toContain('38,30 m');
    for (const n of [3, 4, 5, 6]) expect(calcul('remise-a-zero', { place: 1, tours: n }).bilan).toContain('7,66 m');
    const vue = calcul('remise-a-zero', { place: 1 }).dessin(5);
    expect(estTableau(vue) && vue.lignes.every((l) => l[1] === '0,00' && l[2] === '7,66')).toBe(true);
  });
  it('ordre des lignes', () => {
    expect(calcul('ordre-des-lignes').bilan).toMatch(/annonce 70,3 m.*exacte : 62,7 m/);
    expect(calcul('ordre-des-lignes', { ordre: 1 }).bilan).toMatch(/annonce 54,9 m.*7,8 m trop court/);
    for (const ordre of [0, 1]) {
      const ecarts = [0.4, 0.2, 0.1, 0.05].map((dt) => Math.abs(vol(ordre === 1, dt).portee - python.exacte));
      ecarts.slice(1).forEach((e, i) => expect(e).toBeLessThan(ecarts[i]!));
    }
  });
});
