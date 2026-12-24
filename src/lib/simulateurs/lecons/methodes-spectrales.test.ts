import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/methodes-spectrales.json';
import definitions, { erreur, FORMES, penteCentree, penteSpectrale, SOL } from './methodes-spectrales';

const sim = definitions['forme-et-erreur-de-pente']!;
const NS = [16, 32, 64, 128];
const bilan = (forme: number, N: number, voir: number, l: 'fr' | 'en' = 'fr') => sim.calculer({ forme, N, voir }, l).bilan.replace(/[\u00a0\u202f]/g, ' ');

describe('erreurs de pente, comparées à Python', () => {
  it.each(python.simulateur)('forme $forme, $N points', (cas) => {
    const e = erreur(penteSpectrale, cas.forme, cas.N);
    if (cas.spectrale <= SOL) expect(e).toBeLessThan(SOL);
    // À 4 × 10⁻¹³, l’arrondi compte déjà un peu.
    else expect(Math.abs(e / cas.spectrale - 1)).toBeLessThan(cas.spectrale < 1e-10 ? 0.15 : 1e-3);
    expect(Math.abs(erreur(penteCentree, cas.forme, cas.N) / cas.ordre2 - 1)).toBeLessThan(1e-3);
  });
  it('la pente d’un mode est exacte ; celle du mode N/2 est nulle', () => {
    const u = Array.from({ length: 16 }, (_, m) => Math.sin((2 * Math.PI * 3 * m) / 16));
    penteSpectrale(u).forEach((p, m) => expect(p).toBeCloseTo(6 * Math.PI * Math.cos((2 * Math.PI * 3 * m) / 16), 10));
    penteSpectrale(u.map((_, m) => (m % 2 ? -1 : 1))).forEach((p) => expect(Math.abs(p)).toBeLessThan(1e-12));
  });
  it('la pente exacte de chaque forme est bien sa dérivée', () => {
    for (const f of FORMES) for (const x of [0.13, 0.31, 0.44, 0.52, 0.63]) expect(f(x)[1]).toBeCloseTo((f(x + 1e-6)[0] - f(x - 1e-6)[0]) / 2e-6, 4);
  });
});

describe('ce que dit le simulateur', () => {
  it('au départ, rien ne donne la réponse', () => {
    const vue = sim.calculer(valeursInitiales(sim), 'fr');
    expect(vue.bilan.replace(/[\u00a0\u202f]/g, ' ')).toBe('Erreur de pente, en part de la plus grande pente. Sinusoïdes : 0,26 %. Différences centrées : 18 %.');
    expect(vue.bilan + vue.instant(0)).not.toMatch(/divisée|9,3/);
  });
  it('le nombre de l’explication est affiché après l’essai', () => {
    const { essai, explication, bonne } = sim.prediction;
    expect(bonne).toBe(1);
    expect(sim.calculer(essai, 'fr').bilan).toContain('divisée par 9,3.');
    expect(explication.fr).toContain('9,3');
    expect(sim.calculer(essai, 'en').bilan).toContain('divided by 9.3.');
    expect(explication.en).toContain('9.3');
  });
  it('la phrase de comparaison suit les nombres, à tous les réglages', () => {
    for (const forme of [0, 1, 2]) for (const N of NS) {
      const t = bilan(forme, N, 1), e = erreur(penteSpectrale, forme, N), avant = erreur(penteSpectrale, forme, N / 2);
      expect(t).not.toMatch(/NaN|undefined|Infinity/);
      expect(t.includes('moins de 10⁻¹³')).toBe(e < SOL);
      expect(t.includes('De ')).toBe(N > 16);
      expect(t.includes('un milliard')).toBe(N > 16 && e >= SOL && avant / e > 1e6);
      if (t.includes('un milliard')) expect(avant / e).toBeGreaterThan(1e9);
      expect(bilan(forme, N, 0)).not.toContain('divisée');
    }
    expect(bilan(2, 32, 1)).toContain('celle des sinusoïdes passe de 40 % à 94 %.');
    expect(bilan(0, 128, 1, 'en')).toContain('nothing to gain: machine rounding takes over.');
  });
  it('le tracé tient dans le cadre, à tous les réglages', () => {
    for (const forme of [0, 1, 2]) for (const N of NS) for (const voir of [0, 1]) {
      const vue = sim.calculer({ forme, N, voir }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) {
        expect(p.x).toBeGreaterThanOrEqual(vue.x.min);
        expect(p.x).toBeLessThanOrEqual(vue.x.max);
        expect(p.y).toBeGreaterThanOrEqual(vue.y.min);
        expect(p.y).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});

describe('nombres du texte', () => {
  const l = python.lecon, EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  it('les faits affirmés sans nombre restent vrais', () => {
    expect(l.arrondi).toEqual([true, true, true, true]);
    expect(l.fft_ailette / l.pente_ailette).toBeGreaterThan(4);
    expect(l.touches).toEqual([30, 2]);
    expect(l.coin).toEqual([17, 273, 4369]);
    expect(l.explosion).toEqual([3, true, 0.15]);
    expect(l.explosion_decalee).toEqual([0.06, 0.13]);
    expect(l.front[0]!.tours).toBe(0.383); // 24 intervalles et demi sur 64
    expect(l.front_entier).toEqual([1.01, -0.01]);
    expect(l.goutte_places).toEqual([true, 2e-12]);
    expect(l.chiffres_gagnes[0]).toBe(9.8);
    expect(l.explosion_petit_pas).toEqual([3, 0.15]);
    expect([l.produit[1], l.produit[11], l.produit[5]]).toEqual([0.25, -0.25, -0.25]);
  });
  it.each([['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const)('%s affiche les nombres de référence', (fichier, langue) => {
    const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
    const texte = net(readFileSync(`contenu/superieur/simulation/methodes-spectrales/${fichier}`, 'utf8')).replace(/\s+/g, ' ');
    const n = (x: number, d = 0) => net(x.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }));
    const sci = (x: number, d = 0) => { const k = Math.floor(Math.log10(x) + 1e-9); return `${n(x / 10 ** k, d)} × 10⁻${[...String(-k)].map((c) => EXP[Number(c)]).join('')}`; };
    const t = l.travail, [a, b] = l.front as [(typeof l.front)[0], (typeof l.front)[0]];
    const attendus = [
      n(l.doses[0]!, 2), n(l.doses[8]!, 5), n(100 * l.ordre4[0]!, 1), n(100 * l.ordre4[1]!, 2), n(l.ressemble, 3),
      sci(l.analytique[2]!), sci(l.analytique[3]!), n(l.pas[1]!.transport, 2), n(l.pas[1]!.diffusion, 2), n(l.pas[2]!.transport, 2), n(l.pas[2]!.diffusion, 2), n(l.pas[1]!.diffusion_df, 1),
      n(l.ailette[0]![1]!, 3), n(l.ailette[2]![2]!, 2), n(l.fft_ailette), n(l.pente_ailette), n(l.coin[2]!),
      ...l.burgers_temps[2]!.slice(0, 1).concat(l.burgers_temps[2]![2]!, l.burgers_temps[3]!.slice(1)).map((x) => sci(x, 1)),
      n(l.gibbs[0]!, 2), n(a.haut, 2), n(-a.bas, 2), n(a.moyenne, 3), n(a.moyenne_vf, 3), n(b.loin, 3), sci(b.loin_vf),
      ...(['1e-02', '1e-06', '1e-08'] as const).flatMap((e) => [t[e].ordre4[1]!, t[e].spectrale[1]!]).map((x) => n(x)), n(t['1e-08'].ordre4[0]!), n(2 * t['1e-06'].spectrale[1]!),
      ...l.chiffres_gagnes.slice(1, 3).map((x) => n(x, 1)), sci(l.goutte_places[1] as number), n(l.travail_ordinaire['1e-06'].ordre4[1]!), n(l.travail_ordinaire['1e-06'].spectrale[1]!),
    ];
    for (const x of attendus) expect(texte, `${fichier} : ${x}`).toContain(x);
  });
});
