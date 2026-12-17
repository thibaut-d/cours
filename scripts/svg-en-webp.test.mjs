import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { controlerSvg, convertirSvg, nomWebp } from './svg-en-webp.mjs';

const fond = '<rect width="800" height="600" fill="#fff"/>';
const svgConforme = (corps = '<text x="40" y="300" font-size="32">SDK</text>', fondSvg = fond, viewBox = '0 0 800 600') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" font-family="Arial, Helvetica, sans-serif">${fondSvg}${corps}</svg>`;

describe('controlerSvg', () => {
  it('ne signale rien pour un SVG conforme', () => {
    expect(controlerSvg(svgConforme())).toEqual([]);
  });

  it('signale un viewBox autre que 0 0 800 600', () => {
    const defauts = controlerSvg(svgConforme(undefined, fond, '0 0 400 300'));
    expect(defauts).toHaveLength(1);
    expect(defauts[0]).toMatch(/viewBox/);
  });

  it('signale un font-size inférieur à 28', () => {
    const defauts = controlerSvg(svgConforme('<text x="1" y="1" font-size="20">SDK</text>'));
    expect(defauts.some((d) => /font-size/.test(d))).toBe(true);
  });

  it('signale un font-size trop petit écrit dans style', () => {
    const defauts = controlerSvg(svgConforme('<text x="1" y="1" style="font-size: 12px">SDK</text>'));
    expect(defauts.some((d) => /font-size/.test(d))).toBe(true);
  });

  it('accepte font-size 28 et plus', () => {
    expect(controlerSvg(svgConforme('<text x="1" y="1" font-size="28">SDK</text>'))).toEqual([]);
  });

  it('signale plus de dix <text>', () => {
    const onze = Array.from({ length: 11 }, (_, i) => `<text x="1" y="${i * 40 + 40}" font-size="30">a</text>`).join('');
    expect(controlerSvg(svgConforme(onze)).some((d) => /text/.test(d))).toBe(true);
    const dix = Array.from({ length: 10 }, (_, i) => `<text x="1" y="${i * 40 + 40}" font-size="30">a</text>`).join('');
    expect(controlerSvg(svgConforme(dix))).toEqual([]);
  });

  it("signale l'absence de rect blanc en premier", () => {
    expect(controlerSvg(svgConforme(undefined, '')).some((d) => /rect/.test(d))).toBe(true);
    expect(controlerSvg(svgConforme(undefined, '<rect width="800" height="600" fill="#eaf4f2"/>')).some((d) => /rect/.test(d))).toBe(true);
    expect(controlerSvg(svgConforme(undefined, '<rect width="100" height="100" fill="white"/>')).some((d) => /rect/.test(d))).toBe(true);
  });

  it('accepte un rect blanc écrit white ou #ffffff avec x et y à 0', () => {
    expect(controlerSvg(svgConforme(undefined, '<rect x="0" y="0" width="800" height="600" fill="white"/>'))).toEqual([]);
    expect(controlerSvg(svgConforme(undefined, '<rect width="800" height="600" fill="#ffffff"/>'))).toEqual([]);
  });

  it('signale <image> et <foreignObject>', () => {
    expect(controlerSvg(svgConforme('<image href="a.png"/>')).some((d) => /image/.test(d))).toBe(true);
    expect(controlerSvg(svgConforme('<foreignObject></foreignObject>')).some((d) => /foreignObject/.test(d))).toBe(true);
  });
});

describe('nomWebp', () => {
  it('remonte le fichier hors du dossier schemas (POSIX)', () => {
    expect(nomWebp('contenu/x/L/schemas/03-runtime.svg')).toBe('contenu/x/L/03-runtime.webp');
  });

  it('gère un chemin Windows', () => {
    expect(nomWebp('C:\\code\\cours\\L\\schemas\\03-runtime.svg')).toBe('C:\\code\\cours\\L\\03-runtime.webp');
  });
});

describe('nomWebp, chemins relatifs', () => {
  it('traite schemas/x.svg et ./schemas/x.svg', () => {
    expect(nomWebp('schemas/03-runtime.svg')).toBe('03-runtime.webp');
    expect(nomWebp('./schemas/x.svg')).toBe('./x.webp');
    expect(nomWebp('schemas\\x.svg')).toBe('x.webp');
  });

  it('ne renvoie jamais le chemin du SVG et refuse un chemin inattendu', () => {
    for (const c of ['schemas/a.svg', './schemas/a.svg', 'L/schemas/a.svg', 'C:\\L\\schemas\\a.svg'])
      expect(nomWebp(c)).not.toBe(c);
    expect(() => nomWebp('a.svg')).toThrow();
    expect(() => nomWebp('L/autre/a.svg')).toThrow();
  });
});

describe('convertirSvg', () => {
  it('produit un WebP de 1600 × 1200', async () => {
    const tampon = await convertirSvg(svgConforme());
    const meta = await sharp(tampon).metadata();
    expect({ format: meta.format, width: meta.width, height: meta.height }).toEqual({ format: 'webp', width: 1600, height: 1200 });
  });

  it('rend le texte : des pixels sombres apparaissent par rapport au même SVG sans texte', async () => {
    const pixelsSombres = async (svg) => {
      const { data } = await sharp(await convertirSvg(svg)).grayscale().raw().toBuffer({ resolveWithObject: true });
      return data.filter((v) => v < 128).length;
    };
    const texte = '<text x="40" y="320" font-size="160" font-weight="bold" fill="#1b2b36">SDK MCP</text>';
    const avec = await pixelsSombres(svgConforme(texte));
    const sans = await pixelsSombres(svgConforme(''));
    expect(sans).toBe(0);
    expect(avec).toBeGreaterThan(5000);
  });
});
