import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/decouvrir-des-lois.json';
import definitions, { BRUIT, BRUITS, LOI, SEUILS, VRAIS, essai, poidsLissage, suivre } from './decouvrir-des-lois';

const d = definitions['termes-gardes']!;
const { campagnes, controles, energie, formules, paires, simulateur, tolerance } = python;

describe('calculs comparés à Python', () => {
  it.each(python.tirage)('bruit $bruit mm, seuil $seuil : mêmes termes, mêmes coefficients', (t) => {
    const e = essai(t.bruit, t.seuil);
    expect(e.gardes).toEqual(t.gardes);
    t.loi.forEach((c, j) => expect(Math.abs(e.loi[j]! - c)).toBeLessThan(0.002));
    if (t.erreur < 1000) expect(Math.abs(e.erreur - t.erreur)).toBeLessThan(0.02 * t.erreur + 0.1);
    else expect(e.erreur).toBeGreaterThan(1000);
  });
  it('le lissage rend exactement un polynôme de degré 4', () => {
    const [a, b, c] = poidsLissage(6).map((w) => w.reduce((s, x, i) => { const t = (i - 6) * 0.02; return s + x * (1 + 2 * t + 3 * t ** 2 + t ** 3 - t ** 4); }, 0));
    expect(a).toBeCloseTo(1, 9);
    expect(b).toBeCloseTo(2, 8);
    expect(c).toBeCloseTo(6, 6);
  });
  it('RK4 : le pas ne change plus la vraie trajectoire', () => {
    const [a, b] = [2, 10].map((n) => suivre(LOI, 3, 0, 100, n));
    expect(Math.max(...a!.map(([q], k) => Math.abs(q - b![k]![0])))).toBeLessThan(0.002);
  });
  it('trois lâchers de 101 points', () => expect(BRUIT.map((l) => l.length)).toEqual([101, 101, 101]));
});

describe('nombres des cartes', () => {
  it('chapitre 1', () => {
    expect(python.contributions).toEqual({ x: 7.3, v: 1.5, x3: 1.5 });
    expect(python.semblables[0]).toBe(0);
    const sec = campagnes['sec//sg'];
    expect(sec.dedans[0]).toBe(2.5);
    expect(sec.metre).toBe(200);
    expect(sec.alarme[0]).toBe(4.1);
    expect(sec.frequents[0]).toEqual(['x+v+v³', 118]);
  });
  it('chapitre 2 : listes exactes', () => {
    const c = campagnes as unknown as Record<string, { exact: number }>;
    const n = (m: string) => [1, 2, 4, 8].map((b) => c[`dur/${b}/${m}`]!.exact);
    expect(n('df')).toEqual([153, 153, 15, 11]);
    expect(n('sg')).toEqual([143, 158, 155, 142]);
    expect(n('faible')).toEqual([139, 153, 165, 107]);
    expect(['10-10-10', '15-15-15', '20-20-20'].map((l) => c[`lach/${l}`]!.exact)).toEqual([93, 146, 147]);
    expect(campagnes['dur/2/sg'].part).toEqual([73, 84]);
    expect(python.refaits).toBe(20);
  });
  it('chapitre 2 : bonnes et fausses équations', () => {
    const c = campagnes['dur/2/sg'];
    expect([c.juste.dedans[0], c.faux.dedans[0], c.juste.loin[0], c.faux.loin[0]]).toEqual([0.67, 0.64, 10, 30]);
    expect([c.refait.dedans[0], c.refait.loin[0], c.refait.juste.loin[0], c.refait.faux.loin[0]]).toEqual([0.14, 1.6, 1.4, 5.9]);
    expect(c.perd).toBe(0);
  });
  it('chapitre 2 : règle de choix et comparaisons sur les mêmes tirages', () => {
    expect(['5', '10', '40'].map((t) => [2, 8].map((b) => (tolerance as Record<string, number[]>)[`${b}/${t}`]![0]))).toEqual([[137, 133], [158, 142], [195, 16]]);
    expect(paires['4 mm, sg et faible'].slice(0, 2)).toEqual([21, 31]);
    expect(paires['8 mm, sg et faible'].slice(0, 2)).toEqual([56, 21]);
    for (const p of ['2 mm, sg et df', '2 mm, sg et faible', '4 mm, sg et faible', '10-15-20 et 20-20-20'] as const) expect(paires[p][2]).toBeGreaterThan(0.05);
    for (const p of ['4 mm, sg et df', '8 mm, sg et faible', '20-20-20 et 10-10-10'] as const) expect(paires[p][2]).toBeLessThan(0.001);
    expect(campagnes['dur/2/sg'].x3.slice(1)).toEqual([-1213, -708.4]);
  });
  it('chapitre 2 : contrôle sans la vraie loi', () => {
    const { bonnes, trop } = controles['dur/2/sg'];
    expect([bonnes.n, bonnes.alarme40, bonnes.double40, bonnes.double40_avant, bonnes.indistinct, bonnes.marge40]).toEqual([158, 8, 26, 145, 0, 5.2]);
    expect([trop.n, trop.alarme40, trop.double40, trop.indistinct, trop.marge40]).toEqual([42, 3, 36, 39, 18]);
    expect([controles['dur/2/sg'].exact_apres_retrait, controles['dur/8/sg'].exact_apres_retrait]).toEqual([195, 163]);
    expect(controles['dur/8/sg'].manque).toMatchObject({ n: 28, alarme40: 28 });
    expect(controles['sec//sg'].manque).toMatchObject({ n: 200, alarme17: 200, alarme40: 200 });
  });
  it('simulateur : fréquences de l’explication', () => {
    expect(simulateur['8/0.1']).toMatchObject({ plus: 199, metre: 24 });
    expect(simulateur['2/0.3'].exact).toBe(198);
  });
  it('chapitre 3', () => {
    expect([formules.sec.dedans[0], formules.sec.reseau.dedans[0], formules.sec.loin[0], formules.sec.reseau.loin[0]]).toEqual([0.4, 0.27, 0.52, 0.85]);
    expect([formules.air.dedans[0], formules.air.reseau.dedans[0], formules.air.loin[0], formules.air.reseau.loin[0]]).toEqual([0.059, 0.24, 0.26, 10]);
    expect(['racine', 'tanh', 'abs'].map((n) => (formules.sec.formes as Record<string, { dedans: number[] }>)[n]!.dedans[0])).toEqual([0.073, 0.12, 0.26]);
    expect((formules.sec.formes as Record<string, { dedans: number[] }>)['carre']!.dedans[0]).toBe(1.9);
    expect(formules.sec.formes_choisies.racine).toBe(11);
    expect([formules.sec.hasard['6'].paire.slice(0, 2), formules.sec.hasard['9'].paire.slice(0, 2)]).toEqual([[10, 4], [17, 2]]);
    expect(formules.sec.contre_recherche.abs.loin[2]).toBeGreaterThan(0.05);
    expect(python.arbres.slice(0, 4)).toEqual([2, 4, 24, 112]);
  });
  it('chapitres 4 et 5', () => {
    const { libre, dur } = energie;
    expect([libre.libre.derive[0], libre.hamilton.derive[0], libre.libre.dedans[0], libre.hamilton.dedans[0]]).toEqual([42, 2.3, 2.2, 4.4]);
    expect([libre.hamilton.ecart17[0], libre.libre.ecart17[0]]).toEqual([3.3, 2.4]);
    expect(libre.hamilton.derive[2]).toBeLessThan(libre.libre.derive[1]!);
    expect(libre.hamilton.appris).toBeLessThan(0.001);
    expect(dur.hamilton.dedans[1]).toBeGreaterThan(20 * dur.libre.dedans[2]!);
    expect(Math.abs(dur['hamilton+frein'].c[0]! - 2)).toBeLessThan(0.02);
  });
});

describe('simulateur', () => {
  const cas = BRUITS.flatMap((bruit) => SEUILS.flatMap((seuil) => (['fr', 'en'] as const).map((langue) => ({ bruit, seuil, langue }))));
  it.each(cas)('$bruit mm, $seuil, $langue : textes et dessin sans valeur invalide', ({ bruit, seuil, langue }) => {
    const r = d.calculer({ bruit, seuil }, langue);
    const vue = r.dessin(0);
    expect(estTableau(vue)).toBe(false);
    expect(`${r.instant(0)} ${r.bilan} ${JSON.stringify(vue)}`).not.toMatch(/NaN|undefined|null|Infinity|−0,0|-0\.0\b/);
  });
  it('au départ, les bons termes ; à l’essai, plus de trois', () => {
    const debut = valeursInitiales(d);
    expect(debut).not.toEqual(d.prediction.essai);
    expect(essai(debut['bruit']!, debut['seuil']!).gardes).toEqual(VRAIS);
    const e = essai(8, 0.1);
    expect(e.gardes).toHaveLength(7);
    expect(e.erreur).toBeGreaterThan(1000);
    expect(d.prediction.bonne).toBe(2);
    expect(essai(8, 0.6).gardes).not.toContain(6);
  });
});
