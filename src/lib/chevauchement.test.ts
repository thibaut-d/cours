import { describe, expect, it } from 'vitest';
import { seChevauchent } from './chevauchement';

const r = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });

describe('seChevauchent', () => {
  it('faux pour zéro ou une boîte', () => {
    expect(seChevauchent([])).toBe(false);
    expect(seChevauchent([r(0, 0, 10, 10)])).toBe(false);
  });

  it('vrai quand deux boîtes se recouvrent', () => {
    expect(seChevauchent([r(0, 0, 50, 20), r(40, 10, 90, 30)])).toBe(true);
  });

  it('faux quand les boîtes sont éloignées', () => {
    expect(seChevauchent([r(0, 0, 50, 20), r(60, 0, 100, 20), r(0, 40, 50, 60)])).toBe(false);
  });

  it('la marge compte : des boîtes qui se touchent presque se chevauchent', () => {
    expect(seChevauchent([r(0, 0, 50, 20), r(52, 0, 100, 20)], 0)).toBe(false);
    expect(seChevauchent([r(0, 0, 50, 20), r(52, 0, 100, 20)], 2)).toBe(true);
  });

  it('alignées sur une même ligne mais décalées en hauteur : pas de chevauchement', () => {
    expect(seChevauchent([r(0, 0, 50, 20), r(20, 30, 70, 50)])).toBe(false);
  });
});
