import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/analyse-de-sensibilite.json';
import definitions, { essais, moyennes, parts, sortie } from './analyse-de-sensibilite';
import { detaille, simple } from './reduire-la-variance';

const d = definitions['trois-boutons']!;
const bilan = (k: number, entree: number, etendue: number, l: 'fr' | 'en' = 'fr') => d.calculer({ k, entree, etendue }, l).bilan;
const variance = (l: number[]) => {
  const m = l.reduce((a, b) => a + b, 0) / l.length;
  return l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length;
};

describe('trois boutons', () => {
  it('parts exactes, comparées à Python et aux points dessinés', () => {
    for (const [k, e, seule] of python.trois) {
      const p = parts(k!, e!);
      expect(p.seule).toBeCloseTo(seule!, 5);
      expect(p.seule + p.couple).toBeCloseTo(1, 12);
      const x = essais(e!);
      expect(variance(x.map((v) => v[0]!)) / variance(x.map((v) => sortie(v, k!)))).toBeCloseTo(seule!, 1);
    }
  });
  it('les moyennes par tranche de x₂ et x₃ restent presque plates, à tous les réglages', () => {
    for (const k of [0, 1, 2, 3]) for (const e of [0.5, 1, 2]) for (const i of [1, 2]) for (const m of moyennes(k, e, i)) expect(Math.abs(m.y)).toBeLessThan(0.15);
  });
  it('les nombres de l’explication, et la réponse absente au départ', () => {
    expect(bilan(3, 1, 1)).toContain('25 % par x₁ seule, 75 % par le couple');
    expect(bilan(3, 0, 2, 'en')).toContain('57% from x₁ alone');
    const v = valeursInitiales(d);
    expect(d.calculer(v, 'fr').bilan).toContain('75 % par x₁ seule');
  });
  it('tout tient dans le graphique', () => {
    for (const k of [0, 1, 2, 3]) for (const etendue of [0.5, 1, 2]) for (const entree of [0, 1, 2]) {
      const g = d.calculer({ k, entree, etendue }, 'fr').dessin(0);
      if (estTableau(g)) throw new Error('graphique attendu');
      for (const s of g.series) for (const p of s.points) expect(Math.abs(p.y) <= 5 && p.x >= g.x.min && p.x <= g.x.max).toBe(true);
    }
  });
  it('le titre ne donne pas la réponse', () => expect(d.titre).toEqual({ fr: 'Trois boutons', en: 'Three knobs' }));
});

describe('nombres des cartes', () => {
  it('même simulation heure par heure que « Réduire la variance »', () => {
    for (const [G, Td, Q, , , mois, heure] of python.points) {
      expect(Math.max(0, simple(G!, Td!, Q!))).toBeCloseTo(mois!, 3);
      expect(detaille(G!, Td!, Q!)).toBeCloseTo(heure!, 3);
    }
  });
  it('étude locale : utile en janvier, muette en avril avec la formule', () => {
    expect(python.locales.janvier).toMatchObject({ centre: 57.6, uc: 15.06, parts: [33, 33, 30, 4, 0] });
    expect(python.locales.avril.effets).toEqual([0, 0, 0, 0, 0]);
    expect(python.avril).toMatchObject({ moyenne: 4.49, ecart: 7.07, payes: 45, somme: 77, S: [6.7, 37.1, 29.7, 3.6] });
    // Heure par heure, l’étude locale aurait suffi en avril.
    python.locales.heures_avril.parts!.forEach((v, i) => expect(Math.abs(v - python.heure.avril.S[i]!)).toBeLessThanOrEqual(1));
  });
  it('deux calculs différents des parts de la formule : grille et tables échangées', () => {
    [...python.avril.S, 0].forEach((v, i) => expect(Math.abs(v - python.heure.formule_avril.S[i]!)).toBeLessThanOrEqual(1));
    [...python.avril.T, 0].forEach((v, i) => expect(Math.abs(v - python.heure.formule_avril.T[i]!)).toBeLessThanOrEqual(1));
  });
  it('Morris : dix trajectoires classent mal, cent classent bien', () => {
    expect(python.morris).toMatchObject({ premier: 74, ordre_juste: 54, ordre_juste_100: 98, C_dernier: 100, Q_quatrieme: 1 });
  });
  it('Morris : erreur courante, et entrée presque inutile par heures', () => {
    expect(python.morris.Q_premier).toBe(25);
    expect(python.morris.heures).toMatchObject({ m: [14.6, 23.2, 7.8, 7.6, 3.4], C_dernier: 100 });
  });
  it('budget égal : avec cinq entrées, Morris n’est pas le meilleur choix', () => {
    expect(python.polynomes.budget).toMatchObject({ regression: 50, pentes: 80 });
    const { pentes, degre_2, degre_2_seules } = python.polynomes.budget;
    for (const v of [pentes, degre_2, degre_2_seules]) expect(v).toBeGreaterThan(python.morris.ordre_juste + 20);
  });
  it('polynômes : degré 2 à court de simulations, degré 1 à court de souplesse', () => {
    const [un, deux] = python.polynomes.grand;
    expect(un!.manque).toBeGreaterThan(30);
    expect(deux!.manque).toBeLessThan(0.6 * python.polynomes.avril_2.manque);
    expect(python.polynomes.jeux_de_60[1]).toEqual([33, 41]);
  });
  it('sachant T_d ; janvier avec T_c et C fixes, comme « Réduire la variance »', () => {
    expect(python.avril.ecart_sachant_Td).toEqual([9.9, 1]);
    expect(python.heure.janvier_trois.S.slice(0, 3)).toEqual([44, 39, 16]);
  });
  it('intervalles, chaleur étalée et mesure floue de Q', () => {
    expect(python.mesure.intervalles).toEqual({ avant: [5, 34, 29.7], G: [6, 33, 26.9], Q: [5, 34, 28.6] });
    const e = python.mesure.etalement;
    expect(e.map((l) => l[1])).toEqual([18.2, 16.8, 15.4, 11.3]);
    expect(e[0]!.slice(2)).toEqual([117, 89]);
    expect(e[2]!.slice(2)).toEqual([32, 0]);
    expect(e[3]![2]!).toBeLessThan(5);
    expect(python.mesure.Q_floue).toBe(77);
    expect(python.mesure.Q_floue - 20).toBeGreaterThan(117 - 80);
  });
  it('Ishigami : les intervalles tiennent à peu près leur promesse', () => {
    expect(python.ishigami.exact).toEqual([[0.3139, 0.5576], [0.4424, 0.4424], [0, 0.2437]]);
    for (const [, c] of python.ishigami.couverture) expect(c!).toBeGreaterThanOrEqual(93);
  });
  it('heure par heure : G devant Q, et ce qui renverse', () => {
    const h = python.heure;
    for (const c of [h.janvier, h.avril]) expect(c.S[0]!).toBeGreaterThan(2 * c.S[2]!);
    for (const c of [h.G_connue, h.Q_large, h.moitie_midi, h.formule_avril]) expect(c.S[2]!).toBeGreaterThan(c.S[0]!);
  });
  it('mesurer : dispersion et gain sur le forfait', () => {
    const { apres, avant, gains, moities_Q } = python.mesure;
    expect([avant, apres.G, apres.Q, apres.T_c]).toEqual([7.6, 6.9, 7.3, 7.4]);
    const g = Object.fromEntries(gains.map((l) => [l[0], l.slice(1)]));
    expect(g[18]).toEqual([117, 89, 57]);
    expect(g[14]).toEqual([14, 0, 0]);
    // À la main, pour Q : deux moitiés, le forfait à 18 € ou le compteur.
    expect(100 * (18 - (18 + moities_Q[1]!) / 2)).toBeCloseTo(90, 5);
    // Avant de payer, G rapporte plus que Q à tous les forfaits : c’est le prix qui place Q devant, dès 28 € d’écart.
    for (const l of gains) expect(l[1]!).toBeGreaterThan(l[2]!);
    expect(g[18]![0]! - g[18]![1]!).toBe(28);
    for (const F of [14, 16, 20, 24]) expect(g[F]![0]! < 80 && g[F]![1]! < 20).toBe(true);
    expect(g[18]![1]! - 20).toBeGreaterThan(g[18]![0]! - 80);
  });
});
