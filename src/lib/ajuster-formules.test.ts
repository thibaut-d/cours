import { describe, expect, it } from 'vitest';
import { facteurFormule } from './ajuster-formules';

describe('taille des formules sur téléphone', () => {
  it('ne change rien quand la formule tient', () => expect(facteurFormule(300, 300)).toBe(1));
  it('réduit juste assez pour tenir', () => {
    const f = facteurFormule(347, 300);
    expect(f).toBe(0.86);
    expect(347 * f).toBeLessThanOrEqual(300);
  });
  it('garde la taille normale plutôt que de descendre sous 80 %', () => expect(facteurFormule(400, 300)).toBe(1));
  it('ignore une formule cachée', () => expect(facteurFormule(0, 0)).toBe(1));
});
