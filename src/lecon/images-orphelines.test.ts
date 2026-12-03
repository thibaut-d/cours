import { describe, expect, it } from 'vitest';
import { imagesOrphelines } from './images-orphelines';

describe('imagesOrphelines', () => {
  it("liste les images du dossier qu'aucune carte n'utilise", () => {
    expect(imagesOrphelines(['lecon.yaml', 'images.json', '01-a.webp', '02-b.webp', '03-c.png'], ['01-a.webp'])).toEqual([
      '02-b.webp',
      '03-c.png',
    ]);
  });

  it('ne compte que les fichiers image', () => {
    expect(imagesOrphelines(['lecon.yaml', 'notes.md', 'images.json'], [])).toEqual([]);
  });

  it('accepte une référence avec un sous-dossier ou des barres obliques inverses', () => {
    expect(imagesOrphelines(['01-a.webp'], ['./01-a.webp'])).toEqual([]);
  });
});
