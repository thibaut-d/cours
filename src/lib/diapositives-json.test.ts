import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Les deux pages `diapositives.json` (français, anglais) délèguent à un seul module : seule la langue change.
const pages = [
  join('src', 'pages', 'cours', '[public]', '[matiere]', '[lecon]', 'diaporama', 'diapositives.json.ts'),
  join('src', 'pages', 'cours', 'en', '[public]', '[matiere]', '[lecon]', 'diaporama', 'diapositives.json.ts'),
].map((f) => readFileSync(join(process.cwd(), f), 'utf8'));

describe('pages diapositives.json', () => {
  it('aucune ne construit la réponse elle-même', () => {
    for (const source of pages) {
      expect(source).not.toContain('new Response');
      expect(source).toContain('reponseDiapositives');
    }
  });

  it('ne diffèrent que par la langue (et la profondeur des imports, le commentaire)', () => {
    const code = (s: string) =>
      s
        .split('\n')
        .filter((l) => !l.startsWith('//'))
        .join('\n')
        .replace(/(\.\.\/)+/g, '../')
        .replace(/'(fr|en)'/g, "'langue'");
    expect(code(pages[0]!)).toBe(code(pages[1]!));
  });
});
