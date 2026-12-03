import { describe, expect, it } from 'vitest';
import { remplacerAGenerer } from './livrer-images.mjs';

const yaml = `chapitres:
  - titre: Un
    cartes:
      - motCle: premier
        image:
          aGenerer: >-
            Prompt sur deux lignes,
            seconde ligne.
          alt: Premier visuel.
      - motCle: second
        image:
          aGenerer: >-
            Autre prompt.
          alt: Second visuel.
          etiquettes:
            - texte: repère
              x: 10
              y: 20
`;

describe('remplacerAGenerer', () => {
  it('remplace le premier aGenerer par fichier et credit, en gardant alt et la suite', () => {
    const sortie = remplacerAGenerer(yaml, '01-premier.webp');
    expect(sortie).toContain(
      '        image:\n          fichier: 01-premier.webp\n          credit: generee\n          alt: Premier visuel.\n      - motCle: second',
    );
    expect(sortie).toContain('aGenerer: >-\n            Autre prompt.');
  });

  it('remplace le suivant au second appel sans toucher aux étiquettes', () => {
    const sortie = remplacerAGenerer(remplacerAGenerer(yaml, '01-premier.webp'), '02-second.webp');
    expect(sortie).not.toContain('aGenerer');
    expect(sortie).toContain(
      '          fichier: 02-second.webp\n          credit: generee\n          alt: Second visuel.\n          etiquettes:\n            - texte: repère',
    );
  });

  it('refuse un texte sans aGenerer', () => {
    expect(() => remplacerAGenerer('titre: x\n', 'a.webp')).toThrow();
  });
});
