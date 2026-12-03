import { describe, expect, it } from 'vitest';
import { ajouterAuManifeste, choisirPng, consigneImages, elaguerManifeste, remplacerAGenerer, synchroniserAlts } from './livrer-images.mjs';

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
  it('remplace le bloc du prompt donné par fichier et credit, en gardant alt et la suite', () => {
    const sortie = remplacerAGenerer(yaml, '01-premier.webp', 'Prompt sur deux lignes, seconde ligne.');
    expect(sortie).toContain(
      '        image:\n          fichier: 01-premier.webp\n          credit: generee\n          alt: Premier visuel.\n      - motCle: second',
    );
    expect(sortie).toContain('aGenerer: >-\n            Autre prompt.');
  });

  it('remplace le suivant au second appel sans toucher aux étiquettes', () => {
    const sortie = remplacerAGenerer(
      remplacerAGenerer(yaml, '01-premier.webp', 'Prompt sur deux lignes, seconde ligne.'),
      '02-second.webp',
      'Autre prompt.',
    );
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

describe('remplacerAGenerer, bloc de la bonne carte', () => {
  const avecQuestion = `chapitres:
  - titre: Un
    questions:
      - question: Q ?
        reponse: R.
        image:
          aGenerer: >-
            Prompt de la question.
          alt: Question.
    cartes:
      - motCle: premier
        image:
          aGenerer: >-
            Prompt de la carte,
            sur deux lignes.
          alt: Carte.
`;

  it("remplace le bloc dont le texte est le prompt donné, pas le premier venu", () => {
    const sortie = remplacerAGenerer(avecQuestion, '01-premier.webp', 'Prompt de la carte, sur deux lignes.');
    expect(sortie).toContain('aGenerer: >-\n            Prompt de la question.');
    expect(sortie).toContain('          fichier: 01-premier.webp\n          credit: generee\n          alt: Carte.');
  });

  it('refuse un prompt introuvable', () => {
    expect(() => remplacerAGenerer(avecQuestion, 'x.webp', 'Autre prompt.')).toThrow();
  });
});

describe('choisirPng', () => {
  it('prend le nom exact attendu même si une ancienne image a le même rang', () => {
    expect(choisirPng(['03-ancien-mot.png', '03-tf-idf.png'], 3, 'TF-IDF')).toBe('03-tf-idf.png');
  });
  it('accepte un autre nom seulement s’il est seul à ce rang', () => {
    expect(choisirPng(['03-autre.png'], 3, 'TF-IDF')).toBe('03-autre.png');
    expect(() => choisirPng(['03-a.png', '03-b.png'], 3, 'TF-IDF')).toThrow();
    expect(() => choisirPng([], 3, 'TF-IDF')).toThrow();
  });
});

describe('synchroniserAlts', () => {
  it("recopie dans le manifeste l'alt corrigé dans la leçon", () => {
    const lecon = { chapitres: [{ cartes: [{ image: { fichier: '01-a.webp', alt: 'Nouvel alt.' } }] }] };
    expect(synchroniserAlts([{ fichier: '01-a.webp', alt: 'Ancien.', prompt: 'p' }], lecon)).toEqual([
      { fichier: '01-a.webp', alt: 'Nouvel alt.', prompt: 'p' },
    ]);
  });
});

describe('image du « en savoir plus »', () => {
  const lecon = {
    chapitres: [
      {
        cartes: [
          {
            motCle: 'TF-IDF',
            image: { fichier: '01-tf-idf.webp', alt: 'a' },
            enSavoirPlusImage: { aGenerer: 'Un schéma du calcul.', alt: 'Schéma.' },
          },
        ],
      },
    ],
  };

  it('la consigne la demande sous le nom NN-mot-detail.png', () => {
    const texte = consigneImages(lecon, 'l');
    expect(texte).toContain('## 01-tf-idf-detail.png\n\nPath: sources/_travail/l/01-tf-idf-detail.png\n\nPrompt: Un schéma du calcul.\n');
    expect(texte).not.toContain('## 01-tf-idf.png');
  });

  it('choisirPng distingue l’image de la carte et celle du détail', () => {
    expect(choisirPng(['01-tf-idf.png', '01-tf-idf-detail.png'], 1, 'TF-IDF', true)).toBe('01-tf-idf-detail.png');
    expect(choisirPng(['01-tf-idf.png', '01-tf-idf-detail.png'], 1, 'TF-IDF')).toBe('01-tf-idf.png');
  });

  it('synchroniserAlts reprend aussi l’alt de l’image du détail', () => {
    const l = { chapitres: [{ cartes: [{ enSavoirPlusImage: { fichier: '01-x-detail.webp', alt: 'Nouveau.' } }] }] };
    expect(synchroniserAlts([{ fichier: '01-x-detail.webp', alt: 'Ancien.', prompt: 'p' }], l)[0].alt).toBe('Nouveau.');
  });
});

describe('noms de fichiers', () => {
  it('retire les accents des mots-clés français', () => {
    const l = { chapitres: [{ cartes: [{ motCle: 'Paléolithique', image: { aGenerer: 'p', alt: 'a' } }] }] };
    expect(consigneImages(l, 'x')).toContain('## 01-paleolithique.png');
  });
});

describe('elaguerManifeste', () => {
  it("retire les entrées des images qu'aucune carte n'utilise plus", () => {
    const lecon = {
      chapitres: [{ cartes: [{ image: { fichier: '01-a.webp', alt: 'a' }, enSavoirPlusImage: { fichier: '01-a-detail.webp', alt: 'd' } }] }],
    };
    const m = [
      { fichier: '01-a.webp', alt: 'a', prompt: 'p' },
      { fichier: '01-ancien.webp', alt: 'x', prompt: 'q' },
      { fichier: '01-a-detail.webp', alt: 'd', prompt: 'r' },
    ];
    expect(elaguerManifeste(m, lecon).map((e) => e.fichier)).toEqual(['01-a.webp', '01-a-detail.webp']);
  });
});
