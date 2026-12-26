import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/cpp-pour-le-calcul.json';
import definitions, { parcourirNoeuds, total } from './cpp-pour-le-calcul';

const sim = definitions['rangement-des-noeuds']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const sortie = (f: string) => readFileSync(`contenu/superieur/simulation/cpp-pour-le-calcul/code/${f}.txt`, 'utf8').replaceAll('\r\n', '\n').trim().split('\n');

describe('lignes de cache chargées, comparées à Python (distances de réutilisation)', () => {
  it.each(python.sim)('struct $struct, colonnes $colonnes, champs $champs', ({ struct, colonnes, champs, lignes }) => {
    expect(total(parcourirNoeuds(struct === 1, colonnes === 1, champs))).toBe(lignes);
  });
});

describe('ce que dit le simulateur', () => {
  it('question, bilan et explication disent la même chose', () => {
    expect(sim.calculer(valeursInitiales(sim), 'fr').bilan).toBe('Quatre tableaux séparés, ligne par ligne, T seul : 32 lignes de cache chargées.');
    expect(sim.calculer(sim.prediction.essai, 'fr').bilan).toBe('Un struct par nœud, ligne par ligne, T seul : 128 lignes de cache chargées.');
    expect(sim.prediction.choix[sim.prediction.bonne]!.fr).toMatch(/^128 /);
    const v = (rangement: number, ordre: number) => net(sim.calculer({ rangement, ordre, champs: 4 }, 'en').bilan).match(/([\d,]+) cache lines/)![1];
    expect([v(0, 0), v(1, 0), v(0, 1), v(1, 1)]).toEqual(['128', '128', '1,024', '256']);
  });
  it('à tous les réglages, le tracé tient dans le cadre et le dernier instant donne le bilan', () => {
    for (const rangement of [0, 1]) for (const ordre of [0, 1]) for (const champs of [1, 4]) for (const langue of ['fr', 'en'] as const) {
      const res = sim.calculer({ rangement, ordre, champs }, langue);
      const n = res.bilan.match(/: (.+) (lignes|cache)/)![1]!;
      expect(res.instant(res.images - 1)).toContain(` ${n} `);
      for (let i = 0; i < res.images; i++) {
        const vue = res.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        for (const p of vue.series.flatMap((s) => s.points)) expect(p.x >= 0 && p.x <= 16 && p.y >= 0 && p.y <= 16).toBe(true);
      }
    }
  });
});

describe('programmes C++ comparés à Python', () => {
  it('le mur : mêmes températures aux nœuds 1, 5, 10 et 15', () => {
    expect(sortie('04-mur')).toEqual(([1, 2, 6] as const).map((h) => `${h} h ${python.mur[h].map((x) => x.toFixed(2)).join(' ')}`));
  });
  it('le texte cite les nombres de référence', () => {
    for (const [fichier, langue] of [['lecon.yaml', 'fr-FR'], ['lecon.en.yaml', 'en-GB']] as const) {
      const texte = net(readFileSync(`contenu/superieur/simulation/cpp-pour-le-calcul/${fichier}`, 'utf8')).replace(/\s+/g, ' ');
      const e = (v: number, d: number) => net(v.toLocaleString(langue, { minimumFractionDigits: d, maximumFractionDigits: d }));
      const { sur_place, bords, ecarts, octets, int32 } = python;
      const attendus = [...sur_place.un_pas, ...sur_place['1'], ...bords['6'], ...python.mur[1]].map((v) => e(v, 2))
        .concat(e(ecarts[0]!, 5), e(ecarts[1]!, 5), e(ecarts[2]!, 5), e(octets.mur, 0), e(octets.plaque / 1e6, 0), e(octets.copies / 1e9, 0), e(int32.max, 0));
      attendus.push(e(sur_place.ecart_1h, 2));
      expect(sur_place.droite_6h).toBeLessThan(0.003);
      for (const v of attendus) expect(texte, `${fichier} : ${v}`).toContain(v);
    }
  });
});
