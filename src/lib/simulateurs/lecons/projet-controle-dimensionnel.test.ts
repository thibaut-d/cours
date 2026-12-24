import { describe, expect, it } from 'vitest';
import python from '../references/projet-controle-dimensionnel.json';
import definitions, { aire, marche, mesurer, MM, valeurMarche } from './projet-controle-dimensionnel';

const D = definitions['diametre-lu']!;
const { bilans, etude, risque, sens } = python;

describe('contrôle dimensionnel, comparé à Python', () => {
  it('échelle de la caméra de « Optique »', () => expect(MM).toBeCloseTo(python.pxTheorie, 5));
  it('aire sous la cloche', () => {
    for (const [x, v] of [[0, 0.5], [1, 0.8413447], [-1.96, 0.0249979], [3, 0.9986501]] as const) expect(Math.abs(aire(x) - v)).toBeLessThan(2e-7);
  });
  it('la marche ajustée retrouve une marche connue', () => {
    const vraie = { noir: 4, saut: 170, place: 0.37, largeur: 1.04 };
    const s = Array.from({ length: 17 }, (_, i) => i - 8);
    const m = marche(s, s.map((x) => valeurMarche(vraie, x)));
    expect(m.place).toBeCloseTo(vraie.place, 4);
    expect(m.largeur).toBeCloseTo(vraie.largeur, 4);
  });
  it.each(python.table)('éclairage $L, $Z mm, bruit $b', ({ L, Z, b, lu, ecartType, points }) => {
    const m = mesurer(L, Z, b);
    // Deux générateurs différents : à quatre écarts types, plus l’arrondi de la référence.
    expect(Math.abs(m.diametre - lu) * 1000).toBeLessThan(4 * ecartType + 1.2);
    expect(Math.abs(m.points / points - 1)).toBeLessThan(0.2);
  });
  it('la prédiction : dix fois plus de bruit bouge le diamètre de moins de 10 µm', () => {
    for (let graine = 1; graine <= 8; graine++) expect(Math.abs(mesurer(1, 300, 0.1, graine).diametre - mesurer(1, 300, 0.01, graine).diametre)).toBeLessThan(0.01);
    expect(D.prediction!.bonne).toBe(2);
  });
  it('les nombres de l’explication sont ceux affichés', () => {
    const [a, b] = [0.01, 0.1].map((x) => D.calculer({ b: x, L: 1, Z: 300 }, 'fr').bilan);
    expect(a).toContain('20,000 mm');
    expect(a).toContain('0,8 µm');
    expect(b).toContain('20,001 mm');
    expect(b).toContain('8,5 µm');
  });
  it('le texte dit ce que calcule la mesure', () => {
    expect(D.calculer({ b: 0.01, L: 1, Z: 299 }, 'fr').bilan).toContain('+67 µm');
    expect(D.calculer({ b: 0.01, L: 2, Z: 300 }, 'en').bilan).toContain('+34 µm');
    expect(D.calculer({ b: 0.01, L: 1, Z: 300 }, 'fr').bilan).not.toContain('255');
  });
});

describe('nombres qui portent la conclusion', () => {
  it('règle d’avance : U au plus 12,5 µm', () => {
    expect(bilans.telQuel.U).toBe(40.8);
    expect(bilans.telQuel.rapport).toBeLessThan(4);
    expect(bilans.cale.U).toBe(7.1);
    expect(bilans.cale.rapport).toBeGreaterThan(4);
  });
  it('bilan, tirages et images entières s’accordent', () => {
    for (const b of [bilans.telQuel, bilans.cale]) {
      expect(Math.abs(b.tirages / b.u - 1)).toBeLessThan(0.03);
      expect(Math.abs(b.images / b.u - 1)).toBeLessThan(0.15);
    }
    expect(bilans.cale.dansU).toBeGreaterThan(95);
  });
  it('l’autre sens est tenu : moins de 1 erreur sur 1 000 dépasse 50 µm', () => {
    expect(bilans.telQuel.U).toBeLessThan(50);
    expect(bilans.telQuel.plusDe50).toBeLessThan(10);
  });
  it('ce qui renverse la conclusion', () => {
    expect(bilans.limite).toBe(0.14);
    expect(bilans.brillant).toBeGreaterThan(12.5);
    expect(20 / bilans.cale.U).toBeLessThan(4);
    expect(2 * bilans.tele.u).toBeLessThan(12.5);
    expect(2 * bilans.tele.u).toBeGreaterThan(8);
    expect(2 * bilans.tele.u).toBeLessThan(9);
    expect(sens.lumiere.at(-1)).toBeGreaterThan(30);
    expect(bilans.limiteParois).toBe(0.2);
  });
  it('la saturation s’annule presque si la bague est lue sous la même lampe', () => {
    expect(bilans.lampe[0]!).toBeGreaterThan(30);
    expect(Math.abs(bilans.lampe[1]!)).toBeLessThan(0.5);
  });
  it('la pente : l’étalonnage retire son effet moyen', () => expect(bilans.pente).toEqual([-1, -1, 0]));
  it('erreur commune : la part figée domine la part renouvelée', () => {
    expect(bilans.commun.fige).toBe(2.08);
    expect(bilans.commun.renouvele).toBe(0.9);
    expect(Math.hypot(bilans.commun.fige, bilans.commun.renouvele)).toBeCloseTo(bilans.commun.u, 1);
  });
  it('échelle : 19,996 mm pour la bague lue', () => expect(bilans.bague).toBe(528.45));
  it('image : la formule et le dessin fin donnent le même gris, à un niveau près', () => {
    python.image.formule.forEach((v, i) => expect(Math.abs(v - python.image.dessin[i]!)).toBeLessThanOrEqual(1));
  });
  it('étude R&R : elle voit moins que le bilan', () => {
    expect(etude.cale[2]!).toBeLessThan(bilans.cale.u);
    expect(etude.telQuel[0]!).toBeGreaterThan(30 / 6);
    expect(etude.cale[1]!).toBeLessThan(10 / 6);
    expect(bilans.hauteurEtude).toBe(1.39);
  });
  it('risques : la bande de garde laisse moins de 1 mauvais trou accepté sur 10 000', () => {
    expect(risque.mauvais).toBe(124);
    expect(risque.cale.avec[0]!).toBeLessThan(1);
    expect(Math.round(risque.cale.sans[0]!)).toBe(19);
    expect(Math.round(risque.cale.avec[2]!)).toBe(297);
  });
  it('risques selon la production et selon l’étalonnage de la série', () => {
    expect(risque.production.map((p) => p.doute)).toEqual([297, 1, 465, 967]);
    expect(risque.production[3]!.mauvais).toBe(1.9);
    expect(risque.avecGarde.moyenne).toBeLessThan(1);
    expect(risque.avecGarde.centiles[1]!).toBeGreaterThan(1);
    expect(Math.abs(risque.avecGarde.plusDeUn - 10)).toBeLessThan(3);
    expect(risque.sansGarde.centiles[1]!).toBeGreaterThan(risque.sansGarde.centiles[0]!);
  });
});
