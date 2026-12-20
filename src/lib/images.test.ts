import { afterEach, describe, expect, it } from 'vitest';
import { resoudreImage } from './images';

const avant = process.env['CONTENU_DIR'];
afterEach(() => {
  if (avant === undefined) delete process.env['CONTENU_DIR'];
  else process.env['CONTENU_DIR'] = avant;
});

describe('resoudreImage', () => {
  it('ne propose aucune image du site réel dans les tests', async () => {
    process.env['CONTENU_DIR'] = 'e2e/contenu-test';
    await expect(resoudreImage('6e/histoire/paleolithique/lecon', '01-nomade.webp')).rejects.toThrow(/introuvable/);
    await expect(resoudreImage('lecon', '../../contenu/6e/histoire/paleolithique/01-nomade.webp')).rejects.toThrow(/introuvable/);
    await expect(resoudreImage('lecon', 'essai.webp?raw')).rejects.toThrow(/introuvable/);
  });
  it("trouve l'image d'une leçon d'essai", async () => {
    process.env['CONTENU_DIR'] = 'e2e/contenu-test';
    await expect(resoudreImage('6e/histoire/essai-publie/lecon', 'essai.webp')).resolves.toBeTruthy();
  });
  it('accepte un chemin en ./', async () => {
    process.env['CONTENU_DIR'] = './e2e/contenu-test/';
    await expect(resoudreImage('6e/histoire/essai-publie/lecon', './essai.webp')).resolves.toBeTruthy();
  });
  it('erreur explicite, avec la leçon et le fichier, si absente', async () => {
    process.env['CONTENU_DIR'] = 'e2e/contenu-test';
    await expect(resoudreImage('6e/histoire/essai-publie/lecon', 'absente.webp')).rejects.toThrow(
      /6e\/histoire\/essai-publie.*absente\.webp/,
    );
  });
});
