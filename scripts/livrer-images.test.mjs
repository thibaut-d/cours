import { describe, expect, it } from 'vitest';
import { ajouterAuManifeste, consigneImages, remplacerAGenerer } from './livrer-images.mjs';

describe('ajouterAuManifeste', () => {
  it("remplace l'entrée d'une image régénérée au lieu de la dupliquer", () => {
    const avant = [
      { fichier: '01-a.webp', alt: 'A', prompt: 'p1' },
      { fichier: '02-b.webp', alt: 'B', prompt: 'p2' },
    ];
    expect(ajouterAuManifeste(avant, { fichier: '01-a.webp', alt: 'A2', prompt: 'p1 bis' })).toEqual([
      { fichier: '01-a.webp', alt: 'A2', prompt: 'p1 bis' },
      { fichier: '02-b.webp', alt: 'B', prompt: 'p2' },
    ]);
  });

  it('ajoute une nouvelle image à la fin', () => {
    expect(ajouterAuManifeste([{ fichier: '01-a.webp', alt: 'A', prompt: 'p' }], { fichier: '02-b.webp', alt: 'B', prompt: 'q' }))
      .toHaveLength(2);
  });
});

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

describe('consigneImages', () => {
  const lecon = {
    chapitres: [
      { cartes: [{ motCle: 'Bag of words', image: { aGenerer: ' Prompt un. ', alt: 'a' } }, { motCle: 'sans image' }] },
      { cartes: [{ motCle: 'TF-IDF', image: { fichier: '03-x.webp', alt: 'b' } }, { motCle: 'n-grams', image: { aGenerer: 'Prompt deux.', alt: 'c' } }] },
    ],
  };

  it('liste chaque aGenerer avec un nom NN-mot.png, le chemin de sortie et le prompt exact', () => {
    const texte = consigneImages(lecon, 'ma-lecon');
    expect(texte).toContain('## 01-bag-of-words.png\n\nPath: sources/_travail/ma-lecon/01-bag-of-words.png\n\nPrompt: Prompt un.\n');
    expect(texte).toContain('## 04-n-grams.png');
    expect(texte).not.toContain('03-');
    expect(texte).toContain('do not commit');
  });
});
