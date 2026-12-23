import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/mesurer-la-performance.json';
import definitions, { cache, multiplier, parcourir, toit, transposer } from './mesurer-la-performance';

const sens = definitions['sens-de-parcours']!;
const bloc = definitions['bloc-et-cache']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const compter = (places: number[], m: number, voies = m) => {
  const lire = cache(m, voies);
  return places.filter((p) => lire(p)).length;
};

describe('cache simplifié, comparé à Python (distances de réutilisation)', () => {
  it.each(python.parcours)('lecture d’une matrice $n × $n', ({ n, lignes, colonnes }) => {
    expect(parcourir(n, false, 8).filter(([, , d]) => d).length).toBe(lignes);
    expect(parcourir(n, true, 8).filter(([, , d]) => d).length).toBe(colonnes);
  });
  it.each(python.blocs)('transposition, bloc $bloc, cache $cache', ({ bloc: b, cache: m, defauts }) => {
    const { defauts: d, suivi } = transposer(64, b, m);
    expect(d).toBe(defauts);
    expect(suivi).toHaveLength(33);
    expect(suivi.at(-1)).toEqual({ x: 4096, y: defauts });
  });
  it('règle b + b/8 + 1 : juste assez, et trop peu avec une ligne de moins', () => {
    for (const [n, b, juste, tropPeu] of python.regle as [number, number, boolean, boolean][]) {
      expect([juste, tropPeu]).toEqual([true, true]);
      expect(transposer(n, b, b + b / 8 + 1).defauts).toBe((n * n) / 4);
      expect(transposer(n, b, b + b / 8).defauts).toBeGreaterThan((n * n) / 4);
    }
  });
  it('conflits : 600 lignes de matrice, 8 colonnes, 768 lignes de cache', () => {
    for (const [n, attendu] of Object.entries(python.conflits)) {
      const places = Array.from({ length: 4800 }, (_, k) => (k % 600) * Number(n) + Math.floor(k / 600));
      expect([compter(places, 768, 12), compter(places, 768)]).toEqual(attendu);
    }
  });
  it('petites suites faites à la main, et produit matriciel', () => {
    expect([[0, 1, 0, 2, 0, 1], [0, 1, 2, 0, 1, 2]].map((s) => compter(s.map((x) => 8 * x), 2))).toEqual(python.main);
    expect([multiplier(64, 64, 32), multiplier(64, 8, 32)]).toEqual([python.produit.sans, python.produit.blocs_8]);
  });
  it('toit : le coude est à 5 opérations par octet', () => {
    expect([1 / 64, 1 / 8, 5, 6].map((I) => toit(I) / 1e9)).toEqual([0.3125, 2.5, 100, 100]);
  });
});

describe('ce que dit le simulateur', () => {
  it('sens de lecture : question, bilan et explication disent la même chose', () => {
    expect(sens.calculer(valeursInitiales(sens), 'fr').bilan).toBe('Matrice de 16 × 16, lue ligne par ligne : 256 lectures, 32 défauts.');
    const essai = sens.calculer(sens.prediction.essai, 'fr');
    expect(essai.bilan).toBe('Matrice de 16 × 16, lue colonne par colonne : 256 lectures, 256 défauts.');
    expect(essai.instant(0)).toBe('Après 1 colonne : 16 lectures, 16 défauts.');
    for (const s of [0, 1]) expect(sens.calculer({ sens: s, n: 8 }, 'en').bilan).toContain('64 reads, 8 misses.');
    expect(sens.calculer({ sens: 0, n: 8 }, 'fr').instant(0)).toBe('Après 1 ligne : 8 lectures, 1 défaut.');
  });
  it('blocs : question, bilan et explication disent la même chose', () => {
    expect(net(bloc.calculer(valeursInitiales(bloc), 'fr').bilan)).toBe('Avec des blocs de 16 × 16 : 1 024 défauts. Sans bloc : 4 608.');
    expect(net(bloc.calculer(bloc.prediction.essai, 'fr').bilan)).toBe('Avec des blocs de 32 × 32 : 4 608 défauts. Sans bloc : 4 608.');
    expect(bloc.calculer({ bloc: 32, cache: 64 }, 'en').bilan).toBe('With blocks of 32 × 32: 1,024 misses. Without blocks: 4,608.');
    expect(bloc.calculer({ bloc: 64, cache: 16 }, 'en').bilan).toBe('Without blocks: 4,608 misses.');
  });
  it('à tous les réglages, le tracé tient dans le cadre et le bilan suit le dernier instant', () => {
    for (const d of [sens, bloc]) {
      const [a, b] = Object.entries(d.reglages);
      for (const u of a![1].choix) for (const v of b![1].choix) for (const langue of ['fr', 'en'] as const) {
        const res = d.calculer({ [a![0]]: u.valeur, [b![0]]: v.valeur }, langue);
        for (let i = 0; i < res.images; i++) {
          const vue = res.dessin(i);
          if (estTableau(vue)) throw new Error('graphique attendu');
          for (const p of vue.series.flatMap((s) => s.points)) {
            expect(p.x >= vue.x.min && p.x <= vue.x.max && p.y >= vue.y.min && p.y <= vue.y.max).toBe(true);
          }
          if (d === sens && i === res.images - 1) {
            const points = vue.series[1]!.points.length;
            expect(res.instant(i)).toContain(` ${points} `);
            expect(res.bilan).toContain(` ${points} `);
          }
        }
      }
    }
  });
});

describe('nombres du texte, hors simulateurs', () => {
  it('les deux langues affichent les nombres de référence', () => {
    const { conflits, produit } = python, n = 8000;
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = net(readFileSync(`contenu/superieur/simulation/mesurer-la-performance/${fichier}`, 'utf8')).replace(/\s+/g, ' ');
      const e = (v: number, d = 0) => net(v.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }));
      const attendus = [
        e(conflits['4096'][0]!), e(conflits['4104'][0]!), e(produit.sans), e(produit.blocs_8), e(produit.sans / produit.blocs_8),
        e(1024), e(4608), e(64 ** 3), e(8 * n), e(79_952_004), e(8_992_000), e(8_992_000 / 79_952_004, 3), e(toit(8_992_000 / 79_952_004) / 1e9, 2), e(toit(1 / 64) / 1e9, 2),
      ];
      for (const v of attendus) expect(texte, `${fichier} : ${v}`).toContain(v);
    }
  });
});
