import { describe, expect, it } from 'vitest';
import { lirePng } from './png.mjs';
import { fabriquerPng } from './outils-test.mjs';

describe('lirePng', () => {
  it('lit la date C2PA et les dimensions', () => {
    const png = fabriquerPng({ largeur: 1055, hauteur: 1491, c2pa: 'xx when 2026-11-20T22:40:43 yy' });
    expect(lirePng(png)).toEqual({
      lisible: true,
      largeur: 1055,
      hauteur: 1491,
      dateGeneration: '2026-11-20T22:40:43',
      sourceDate: 'c2pa',
    });
  });

  it('lit tIME en UTC quand il n’y a pas de C2PA', () => {
    const png = fabriquerPng({ largeur: 10, hauteur: 10, time: new Date(Date.UTC(2026, 9, 17, 7, 16, 59)) });
    const r = lirePng(png);
    expect(r.dateGeneration).toBe('2026-10-17T07:16:59');
    expect(r.sourceDate).toBe('tIME');
  });

  it('la date C2PA l’emporte sur tIME', () => {
    const png = fabriquerPng({
      largeur: 10,
      hauteur: 10,
      c2pa: '2026-11-20T22:40:43',
      time: new Date(Date.UTC(2026, 9, 17, 7, 16, 59)),
    });
    expect(lirePng(png)).toMatchObject({ dateGeneration: '2026-11-20T22:40:43', sourceDate: 'c2pa' });
  });

  it('sans date : null et « aucune »', () => {
    const r = lirePng(fabriquerPng({ largeur: 10, hauteur: 10 }));
    expect(r).toMatchObject({ lisible: true, dateGeneration: null, sourceDate: 'aucune' });
  });

  it('PNG tronqué, vide ou JPEG : illisible sans exception', () => {
    for (const tampon of [
      fabriquerPng({ largeur: 10, hauteur: 10, tronque: true }),
      Buffer.alloc(0),
      Buffer.from([0xff, 0xd8, 0xff]),
    ]) {
      expect(lirePng(tampon).lisible).toBe(false);
    }
  });

  it('ignore une date placée hors du bloc caBX', () => {
    const png = fabriquerPng({ largeur: 10, hauteur: 10, texte: '2026-11-20T22:40:43' });
    expect(lirePng(png)).toMatchObject({ dateGeneration: null, sourceDate: 'aucune' });
  });
});
