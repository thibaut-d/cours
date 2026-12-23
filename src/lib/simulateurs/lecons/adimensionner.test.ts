import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/adimensionner.json';
import definitions, { AIR, EAU, ecart, profil } from './adimensionner';

const d = definitions['courbes-superposees']!;
const calcul = (L: number, v: number, nu: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ L, v, nu }, langue);

describe('plaques, comparé à Python', () => {
  it.each(python.profils)('L = $L m, v = $v m/s, ν = $nu, $x épaisseur', ({ L, v, nu, x, u }) => {
    [0.25, 0.5, 0.75].forEach((h, i) => expect(profil(h, x, L, v, nu)).toBeCloseTo(u[i]!, 5));
  });
});

describe('ce que dit le simulateur', () => {
  const tous = [0.01, 0.001].flatMap((L) => [0.001, 0.01, 0.1, 0.15].flatMap((v) => [EAU, AIR].map((nu) => ({ L, v, nu }))));
  it('les courbes se superposent quand v·L/ν = 100, et seulement là', () => {
    for (const { L, v, nu } of tous) {
      const pareil = Math.abs((v * L) / nu - 100) < 1e-6;
      expect(calcul(L, v, nu).bilan.includes('se superposent')).toBe(pareil);
      expect(calcul(L, v, nu, 'en').bilan.includes('coincide')).toBe(pareil);
    }
    expect(tous.filter(({ L, v, nu }) => ecart(L, v, nu) < 0.05)).toHaveLength(3);
  });
  it('les mauvaises réponses échouent nettement', () => {
    expect(ecart(0.001, 0.01, EAU)).toBeGreaterThan(20);
    expect(ecart(0.001, 0.001, EAU)).toBeGreaterThan(20);
  });
  it('« cent fois moins de temps » : 1 s, puis 10 ms, affichés', () => {
    expect(calcul(0.01, 0.01, EAU).instant(40)).toContain('10,000 mm en 1,00 s');
    expect(calcul(0.001, 0.1, EAU).instant(40)).toContain('1,000 mm en 10,00 ms');
  });
  it('les courbes restent dans le cadre et montent avec la hauteur', () => {
    for (const { L, v, nu } of tous) {
      const res = calcul(L, v, nu);
      for (let i = 0; i < res.images; i++) {
        const vue = res.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const s of vue.series) {
          const x = s.points.map((p) => p.x);
          expect(Math.min(...x) >= 0 && Math.max(...x) <= 100 && x.every((a, k) => !k || a >= x[k - 1]! - 1e-9)).toBe(true);
        }
      }
    }
  });
});
