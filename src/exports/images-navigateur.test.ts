import { describe, expect, it } from 'vitest';
import { svgColore } from './images-navigateur';

describe('svgColore', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M1 1" stroke="currentColor"/></svg>';
  it('currentColor remplacé par la couleur demandée', () => {
    const s = svgColore(svg, '8a3b12', 192);
    expect(s).not.toContain('currentColor');
    expect(s.match(/#8a3b12/g)).toHaveLength(2);
  });
  it('taille intrinsèque imposée sur la racine (dessin net, proportions gardées par le viewBox)', () => {
    const s = svgColore(svg, '000000', 192);
    expect(s).toMatch(/^<svg [^>]*width="192" height="192"/);
    expect(s).not.toContain('width="24"');
    expect(s).toContain('viewBox="0 0 24 24"');
  });
  it('racine sans largeur ni hauteur : elles sont ajoutées', () =>
    expect(svgColore('<svg viewBox="0 0 10 20"><path/></svg>', 'fff000', 192)).toBe('<svg width="192" height="192" viewBox="0 0 10 20"><path/></svg>'));
});
