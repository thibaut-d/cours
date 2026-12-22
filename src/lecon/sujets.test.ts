import { describe, expect, it } from 'vitest';
import { IDS_SUJETS, libelleSujet, SUJETS } from './sujets';

describe('sujets', () => {
  it('ids dans l’ordre', () => expect([...IDS_SUJETS]).toEqual(['nlp', 'llm', 'computer-vision', 'mlops', 'robotique', 'simulation']));
  it('libellés français', () => {
    expect(libelleSujet('computer-vision', 'fr')).toBe('Vision par ordinateur');
    expect(libelleSujet('llm', 'fr')).toBe('LLM');
    expect(libelleSujet('nlp', 'fr')).toBe('NLP');
  });
  it('libellés anglais', () => {
    expect(libelleSujet('computer-vision', 'en')).toBe('Computer vision');
    expect(libelleSujet('llm', 'en')).toBe('LLMs');
    expect(libelleSujet('nlp', 'en')).toBe('NLP');
  });
  it('chaque sujet a ses deux libellés', () => {
    for (const s of SUJETS) {
      expect(s.fr).not.toBe('');
      expect(s.en).not.toBe('');
    }
  });
});
