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
      motifIllisible: null,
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

  it('donne le motif d’illisibilité : vide, signature, tronque', () => {
    expect(lirePng(Buffer.alloc(0))).toMatchObject({ lisible: false, motifIllisible: 'vide' });
    expect(lirePng(Buffer.from([0xff, 0xd8, 0xff]))).toMatchObject({ lisible: false, motifIllisible: 'signature' });
    expect(lirePng(Buffer.from('pas un png du tout, assez long pour passer'))).toMatchObject({ motifIllisible: 'signature' });
    expect(lirePng(fabriquerPng({ largeur: 10, hauteur: 10, tronque: true }))).toMatchObject({ lisible: false, motifIllisible: 'tronque' });
    const coupe = fabriquerPng({ largeur: 10, hauteur: 10 });
    expect(lirePng(coupe.subarray(0, 30))).toMatchObject({ lisible: false, motifIllisible: 'tronque' });
    expect(lirePng(coupe.subarray(0, 10))).toMatchObject({ lisible: false, motifIllisible: 'tronque' });
  });

  it('un tIME hors bornes donne une date nulle', () => {
    const base = fabriquerPng({ largeur: 10, hauteur: 10, time: new Date(Date.UTC(2026, 9, 17, 7, 16, 59)) });
    // Position des 7 octets de tIME : après la signature (8), IHDR (25) et l'en-tête du bloc tIME (8).
    const debut = 8 + 25 + 8;
    expect(base.toString('latin1', debut - 4, debut)).toBe('tIME');
    const cas = [[2, 13], [2, 0], [3, 0], [3, 32], [4, 24], [5, 60], [6, 60]];
    for (const [decalage, valeur] of cas) {
      const png = Buffer.from(base);
      png[debut + decalage] = valeur;
      // CRC faux : le lecteur ne vérifie pas les CRC, seule la date compte ici.
      expect(lirePng(png), `${decalage}=${valeur}`).toMatchObject({ lisible: true, dateGeneration: null, sourceDate: 'aucune' });
    }
  });
});
