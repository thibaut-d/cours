import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/code-compile-et-simd.json';
import definitions, { CACHE, CALCUL, DUREE, MEMOIRE, NOEUDS, parNoeud, termines, type Programme } from './code-compile-et-simd';

const sim = definitions['gain-reel-simd']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const dossier = 'contenu/superieur/simulation/code-compile-et-simd';
const lire = (f: string) => readFileSync(`${dossier}/${f}`, 'utf8').replaceAll('\r\n', '\n');
const sortie = (f: string) => lire(`code/${f}.txt`).trim().split('\n');

describe('modèle, comparé à Python en fractions exactes', () => {
  it.each(python.modele)('$plaque plaque, $voies voies', ({ plaque, voies, ns, gain, noeuds }) => {
    const p = plaque === 'petite' ? 0 : 1;
    expect(parNoeud(2, p, voies)).toBeCloseTo(ns, 12);
    expect(parNoeud(2, p, 1) / parNoeud(2, p, voies)).toBeCloseTo(gain, 3);
    expect(termines(parNoeud(2, p, voies), DUREE)).toBe(noeuds);
  });
});

describe('ce que dit le simulateur', () => {
  it('question, bilan et explication disent la même chose', () => {
    expect(net(sim.calculer(valeursInitiales(sim), 'fr').bilan)).toBe('Code compilé, grande plaque, un double à la fois : 1,10 ns par nœud dans le modèle.');
    const bilan = net(sim.calculer(sim.prediction.essai, 'fr').bilan);
    expect(bilan).toBe('Code compilé, grande plaque, 8 doubles à la fois : 1,10 ns par nœud dans le modèle. Le cœur met 0,38 ns, la mémoire 1,10 ns : elle décide. Ce n’est pas plus rapide qu’un double à la fois.');
    expect(sim.prediction.choix[sim.prediction.bonne]!.fr).toMatch(/^1,10 ns/);
    for (const [langue, ns] of [['fr', /\d+,\d+ ns/g], ['en', /\d+\.\d+ ns/g]] as const) {
      const vu = net(sim.calculer(sim.prediction.essai, langue).bilan);
      for (const v of sim.prediction.explication[langue].match(ns)!) expect(vu).toContain(v);
    }
    expect(net(sim.calculer({ programme: 2, voies: 8, plaque: 0 }, 'fr').bilan)).toContain('2,4 fois');
  });
  it('avant l’essai, ni le bilan ni la légende ne donnent la réponse', () => {
    const res = sim.calculer(valeursInitiales(sim), 'fr');
    expect(res.bilan).not.toMatch(/mémoire|cœur/);
  });
  it('à tous les réglages, le tracé tient dans le cadre et le compte suit le tracé', () => {
    for (const programme of [0, 1, 2] as Programme[]) for (const voies of [1, 2, 4, 8]) for (const plaque of [0, 1]) for (const langue of ['fr', 'en'] as const) {
      const res = sim.calculer({ programme, voies, plaque }, langue), ns = parNoeud(programme, plaque, voies);
      expect(ns * termines(ns, DUREE)).toBeLessThanOrEqual(DUREE + 1e-9);
      for (let i = 0; i < res.images; i++) {
        expect(res.instant(i)).toContain(` ${termines(ns, i)} n`);
        const vue = res.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const p of vue.series.flatMap((s) => s.points)) expect(p.x >= 0 && p.x <= DUREE && p.y >= 0 && p.y <= NOEUDS + 1e-9).toBe(true);
      }
    }
  });
});

describe('programmes et texte comparés à Python', () => {
  it('sommes par voies et solution exacte', () => {
    expect(sortie('03-voies')).toEqual([...(['1', '2', '4', '8'] as const).map((w) => `${w} ${python.sommes[w].toFixed(3)}`), `ref ${python.exacte.toFixed(3)}`]);
    expect(sortie('06-verifier')).toEqual([`${python.mode.milieu.toFixed(2)} ok`, `${python.mode.faux.toFixed(2)} ${python.mode.ecart_faux.toFixed(2)}`]);
    expect([python.mode.juste, python.mode.f32_rate_tol64, python.mode.f32_dans_tol32, python.bits.boucle_et_numpy_egaux, python.bits.autre_sous_1e_12]).toEqual([true, true, true, true, true]);
    expect(python.bits.autre_egal).toBe(false);
  });
  it('le texte cite les nombres de référence', () => {
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = net(lire(fichier)).replace(/\s+/g, ' ');
      const e = (v: number, d: number) => net(v.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }));
      const attendus = [...Object.values(python.sommes).map((v) => e(v, 3)), e(python.mode.milieu, 2), e(python.mode.faux, 2), e(python.mode.ecart_faux, 2), `${e(python.mode.tol64_e11, 1)} × 10⁻¹¹`, e(CALCUL, 1), e(CACHE, 1), e(MEMOIRE[1]!, 1), `${e(Math.round(python.seuils.million / 10) * 10, 0)} ${langue === 'fr-FR' ? 'pas' : 'steps'}`, e(Math.round(python.seuils.petite / 1e4) * 1e4, 0), e(Math.round(python.seuils.grande / 10) * 10, 0), e(Math.round(python.seuils.million_une_ligne / 10) * 10, 0)];
      for (const v of attendus) expect(texte, `${fichier} : ${v}`).toContain(v);
    }
  });
});
