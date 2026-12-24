import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/projet-tomographie.json';
import definitions, { image, lire, METAL, NOMBRES, PHOTONS, PLAN } from './projet-tomographie';

const d = definitions['images-ou-photons']!;
const plan = python.plan as unknown as Record<string, Record<string, { vues: number; seuil: number; ok: boolean; temps: number }>>;
const dossier = 'contenu/superieur/simulation/projet-tomographie/';
const lecon = readFileSync(`${dossier}lecon.yaml`, 'utf8');
const duel = [...readFileSync(`${dossier}code/duel.txt`, 'utf8').matchAll(/ : (\d+) bulles/g)].map((m) => +m[1]!);
/** Une ligne de confirmer.txt par réglage : méthode, angles, milliers de photons, durée, vues, borne basse, fausses alertes, borne haute. */
const confirme = readFileSync(`${dossier}code/confirmer.txt`, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => {
  const [methode, ...v] = l.trim().split(/\s+/), [N, p, s, vues, moins, , plus] = v.map(parseFloat) as [number, number, number, number, number, number, number];
  return { methode, N, p, s, vues, ok: moins >= 90 && plus <= 5 };
});

describe('calculs comparés à Python', () => {
  it('même image et même creux, à tous les réglages', () => {
    expect(python.simulateur).toHaveLength(12);
    for (const s of python.simulateur) {
      const X = image(s.N, s.dose), e = lire(s.N, s.dose);
      s.ligne.forEach((v, i) => expect(Math.abs(v - (100 * X[22 * 40 + 2 + 5 * i]!) / METAL)).toBeLessThan(6e-4));
      expect(Math.abs(e.pire.v - s.creux)).toBeLessThan(0.0051);
      expect(Math.abs(e.pire.v - e.seuil)).toBeGreaterThan(0.1); // l’arrondi du seuil ne décide rien
    }
  });
  it('le tableau du plan est celui du programme', () => {
    for (const n of NOMBRES) for (const p of PHOTONS) {
      const { vues, seuil } = plan[n]![p]!;
      expect(PLAN[n]![p]).toEqual({ vues, seuil });
    }
  });
});

describe('la prédiction', () => {
  const p = d.prediction!;
  it('quatre fois plus d’angles, mêmes photons : un peu plus de bulles vues', () => {
    expect([p.bonne, p.essai]).toEqual([1, { n: 48, p: 8 }]);
    const v = plan['48']!['8']!.vues;
    expect(v).toBeGreaterThanOrEqual(160);
    expect(v).toBeLessThanOrEqual(180);
  });
  it('les nombres de l’explication sont ceux du calcul', () => {
    for (const v of [plan['12']!['8']!, plan['48']!['8']!, plan['12']!['16']!, plan['6']!['24']!]) {
      expect(p.explication.fr).toContain(String(v.vues));
      expect(p.explication.en).toContain(String(v.vues));
    }
  });
  it('la réponse ne se lit pas avant l’essai', () => {
    const avant = lecon.split('images-ou-photons')[0]!;
    expect(avant).not.toMatch(/\b171\b|86 %|76 %/);
  });
});

describe('ce que la leçon conclut', () => {
  it('le réglage le moins cher du plan échoue à la confirmation, les suivants passent', () => {
    const bons = Object.values(plan).flatMap((l) => Object.values(l)).filter((c) => c.ok).map((c) => c.temps);
    expect(Math.min(...bons)).toBe(24);
    expect(confirme.filter((c) => !c.ok).map((c) => c.s)).toEqual([24]);
  });
  it('on a confirmé tous les réglages du plan acceptés en 40 s au plus', () => {
    const attendus = Object.entries(plan).flatMap(([n, l]) => Object.entries(l).filter(([, c]) => c.ok && c.temps <= 40).map(([p]) => `${n}/${p}`));
    expect(confirme.filter((c) => c.methode === 'filtree').map((c) => `${c.N}/${c.p}`).sort()).toEqual(attendus.sort());
  });
  it('la règle de choix (le plus de bulles, puis le plus rapide) donne 12 angles et 20 000 photons', () => {
    const [choisi] = confirme.filter((c) => c.ok).sort((a, b) => b.vues - a.vues || a.s - b.s);
    expect(choisi).toMatchObject({ methode: 'filtree', N: 12, p: 20, s: 32, vues: 399 });
    expect(python.ensemble[0]).toBeGreaterThanOrEqual(90);
    expect(python.ensemble[1]).toBeLessThanOrEqual(5);
  });
  it('avec dix autres seuils, au moins 99 % de bulles vues, et un lot sur dix échoue aux fausses alertes', () => {
    expect(Math.min(...python.dix_lots['20'].vues)).toBeGreaterThanOrEqual(99);
    expect([python.dix_lots['20'].tiennent, python.dix_lots['20'].plus]).toEqual([9, 5.8]);
  });
  it('deux pièces ne montrent la lampe faible qu’un jour sur quatre ; I₀ la montre chaque jour', () => {
    expect(python.chaque_jour).toEqual({ deux_pieces: 24, avec_i0: 100 });
  });
  it('aucune dose essayée ne sauve 6 ou 9 angles avec la rétroprojection filtrée', () => {
    for (const n of ['6', '9']) for (const c of Object.values(plan[n]!)) expect(c.ok).toBe(false);
  });
  it('la décision tient avec un petit décalage, une case réparée ou une lampe corrigée et une pose allongée', () => {
    const tient = Object.entries(python.incidents).filter(([, c]) => c.ok).map(([nom]) => nom);
    expect(tient).toEqual(['normal', 'reparee', 'axe25', 'lampe_pose']);
  });
  it('à 9 angles, la variation totale voit plus de bulles ; trop forte, elle en perd', () => {
    expect(duel).toEqual([154, 195]);
    expect(python.beau.tv.vues).toBeLessThan(python.beau.filtree.vues - 30);
    expect(python.beau.erreurs[1]!).toBeLessThan(python.beau.erreurs[0]!);
  });
  it('les deux contrôles séparés sont bons', () => {
    expect([python.controles.ombres_ok, python.controles.dans_la_piece]).toEqual([true, true]);
  });
});

describe('affichage', () => {
  it('textes et dessin à tous les réglages, dans les deux langues', () => {
    for (const n of NOMBRES) for (const p of PHOTONS) for (const langue of ['fr', 'en'] as const) {
      const r = d.calculer({ n, p }, langue), vue = r.dessin(0);
      expect(`${r.instant(0)} ${r.bilan}`).not.toMatch(/NaN|undefined|null|Infinity/);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(vue.series.filter((s) => s.nom).length).toBeLessThanOrEqual(4);
      for (const s of vue.series) for (const q of s.points) expect(Math.max(Math.abs(q.x), Math.abs(q.y))).toBeLessThanOrEqual(18);
    }
  });
  it('les réglages de départ sont ceux de la question', () => {
    expect(valeursInitiales(d)).toEqual({ n: 12, p: 8 });
  });
});
