import { renderToString } from 'katex';
import { describe, expect, it } from 'vitest';
import { lettresUnicode } from './lettres-math';

const rendre = (tex: string) => lettresUnicode(renderToString(tex, { output: 'mathml' }));

describe('lettres rondes et ajourées des formules', () => {
  it.each([
    ['\\mathcal{L}(\\tau)', 'ℒ'],
    ['\\mathcal{I}', 'ℐ'],
    ['\\mathcal{S}', '𝒮'],
    ['\\mathbb{E}', '𝔼'],
    ['\\mathbb{R}', 'ℝ'],
  ])('%s contient %s, sans mathvariant', (tex, attendu) => {
    const math = rendre(tex);
    expect(math).toContain(`<mi>${attendu}</mi>`);
    expect(math).not.toMatch(/mathvariant="(script|double-struck)"/);
  });

  it('ne touche pas aux autres lettres', () => {
    const tex = 'L = \\mathbf{v} + \\text{h}';
    expect(rendre(tex)).toBe(renderToString(tex, { output: 'mathml' }));
  });
});
