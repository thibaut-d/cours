import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BASES, BASES_DU_COURS } from './bases-maths';

const superieur = 'contenu/superieur';
const trouver = (slug: string, matieres: string[]) => matieres.filter((m) => existsSync(`${superieur}/${m}/${slug}/lecon.yaml`));
const MATHS = ['mathematiques', 'simulation'];

describe('leçons de maths avant un cours appliqué', () => {
  it('chaque leçon de maths citée existe, en français et en anglais', () => {
    for (const slug of Object.keys(BASES)) {
      const matieres = trouver(slug, MATHS);
      expect(matieres, slug).toHaveLength(1);
      expect(existsSync(`${superieur}/${matieres[0]}/${slug}/lecon.en.yaml`), slug).toBe(true);
    }
  });

  it('chaque cours appliqué existe et cite une à trois leçons différentes', () => {
    for (const [slug, bases] of Object.entries(BASES_DU_COURS)) {
      expect(trouver(slug, ['data-sciences', 'robotique']), slug).toHaveLength(1);
      expect(bases.length, slug).toBeGreaterThan(0);
      expect(bases.length, slug).toBeLessThanOrEqual(3);
      expect(new Set(bases).size, slug).toBe(bases.length);
    }
  });

  it('chaque leçon de maths de la liste sert à un cours', () => {
    const citees = new Set(Object.values(BASES_DU_COURS).flat());
    expect(Object.keys(BASES).filter((b) => !citees.has(b as keyof typeof BASES))).toEqual([]);
  });
});
