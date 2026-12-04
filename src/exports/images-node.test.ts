import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, describe, expect, it } from 'vitest';
import { ImagesNode } from './images-node';

const dossier = mkdtempSync(join(tmpdir(), 'images-node-'));
afterAll(() => rmSync(dossier, { recursive: true, force: true }));

/** Image 40 × 30 avec canal alpha (PNG : libwebp ôterait un alpha tout opaque), opaque partout ou un coin transparent. */
async function avecAlpha(nom: string, coinTransparent: boolean): Promise<string> {
  const pixels = Buffer.alloc(40 * 30 * 4, 200);
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;
  if (coinTransparent) pixels[3] = 0;
  await sharp(pixels, { raw: { width: 40, height: 30, channels: 4 } }).png().toFile(join(dossier, nom));
  return nom;
}

describe('ImagesNode : format selon l’opacité réelle, comme le fournisseur du navigateur', () => {
  it('canal alpha mais tout opaque : JPEG', async () => {
    const nom = await avecAlpha('opaque.png', false);
    expect((await sharp(join(dossier, nom)).metadata()).hasAlpha).toBe(true);
    expect((await new ImagesNode(dossier).image(nom, 20)).data).toMatch(/^data:image\/jpeg;/);
  });

  it('un pixel transparent : PNG', async () => {
    const nom = await avecAlpha('transparente.png', true);
    expect((await new ImagesNode(dossier).image(nom, 20)).data).toMatch(/^data:image\/png;/);
  });
});
