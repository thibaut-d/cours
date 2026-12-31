import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dessiner, estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/calcul-sur-gpu.json';
import definitions, { DEBIT_TRAJET, DEPART_TRAJET, MESURES, PAS, allerRetour, comparer, dureeCarte } from './calcul-sur-gpu';

const sim = definitions['carte-ou-processeur']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const dossier = 'contenu/superieur/simulation/calcul-sur-gpu';
const lire = (f: string) => readFileSync(`${dossier}/${f}`, 'utf8').replaceAll('\r\n', '\n');
const sortie = (f: string) => lire(`code/${f}.txt`).trimEnd().split('\n');
const cotes = MESURES.map(([c]) => c);

describe('modèle du trajet, comparé à Python en fractions exactes', () => {
  // Python prend des constantes rondes : 1 ms de départ, 10 Go/s, 1 ms par pas. On ramène le modèle à ces constantes.
  it.each(python.trajets)('$cote, $pas pas', ({ cote, pas, ms }) => {
    const octets = (allerRetour(cote) - DEPART_TRAJET) * DEBIT_TRAJET;
    expect(1 + (1 + octets / 10) / pas).toBeCloseTo(ms, 3);
    expect(dureeCarte(cote, 1, pas)).toBeCloseTo(1 + allerRetour(cote) / pas, 12);
  });
  it('les mesures notées sont rangées et croissantes', () => {
    for (let k = 1; k < MESURES.length; k++) for (const i of [0, 1, 2] as const) expect(MESURES[k]![i]).toBeGreaterThanOrEqual(MESURES[k - 1]![i]);
  });
});

describe('ce que dit le simulateur', () => {
  it('la bonne réponse vient du modèle : un trajet à chaque pas perd à toutes les tailles proposées', () => {
    for (const cote of cotes) {
      const [, cpu, carte] = MESURES.find(([c]) => c === cote)!;
      expect(dureeCarte(cote, carte, 1)).toBeGreaterThan(cpu);
    }
    const [, cpu, carte] = MESURES.find(([c]) => c === 4000)!;
    expect(dureeCarte(4000, carte, 1000)).toBeLessThan(cpu / 5);
    expect(sim.prediction.bonne).toBe(2);
  });
  it('l’explication ne cite que des nombres affichés après l’essai', () => {
    for (const [langue, motif] of [['fr', /\d+(,\d+)?(?= ms)/g], ['en', /\d+(\.\d+)?(?= ms)/g]] as const) {
      const vu = net(sim.calculer(sim.prediction.essai, langue).bilan), dit = net(sim.prediction.explication[langue]).match(motif)!;
      expect(dit).toHaveLength(2);
      for (const v of dit) expect(vu).toContain(`${v} ms`);
    }
    expect(net(sim.calculer(sim.prediction.essai, 'fr').bilan)).toContain('Le processeur gagne');
  });
  it('avant l’essai, ni le bilan ni le tracé ne montrent la réponse', () => {
    const res = sim.calculer(valeursInitiales(sim), 'fr'), vue = res.dessin(0);
    expect(net(res.bilan)).toContain('tous les 1 000 pas');
    if (estTableau(vue)) throw new Error('graphique attendu');
    expect(Math.max(...vue.series[1]!.points.map((p) => p.x))).toBe(1e6);
  });
  it('les courbes restent dans le cadre et le texte dit qui est devant', () => {
    for (const { valeur: cote } of sim.reglages['cote']!.choix) for (const pas of PAS) {
      const res = sim.calculer({ cote, pas }, 'fr'), vue = res.dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      const [cpu, gpu] = vue.series.map((s) => s.points.at(-1)!.y) as [number, number];
      for (const s of vue.series) for (const p of s.points) { expect(p.y).toBeGreaterThan(1e-3); expect(p.y).toBeLessThan(1e3); }
      expect(res.instant(0)).toBe(comparer(cpu, gpu, 'fr'));
      expect(dessiner(vue, 'fr')).not.toMatch(/NaN|Infinity/);
    }
  });
});

describe('programmes comparés à Python', () => {
  it('noyau : fils lancés et plaque', () => {
    const [fils, ...plaque] = sortie('01-noyau');
    expect(fils).toContain(String(python.grilles.petite.fils));
    expect(plaque.map((l) => l.trim().split(/\s+/).map(Number))).toEqual(python.plaque);
  });
  it('mur : exact, float64, float32', () => {
    const l = sortie('03-float32');
    expect(l[0]).toContain(python.mur.exact.toFixed(2));
    expect(l[1]).toContain(python.mur.exact.toFixed(2));
    expect(l[2]).toContain(python.mur.float32.toFixed(2));
    expect(python.mur.un_pas / python.mur.graduation).toBeCloseTo(31, 0);
  });
  it('raffinement : les bornes tiennent aussi avec d’autres matrices', () => {
    expect(python.raffinement).toEqual({ au_plus_3_jusqu_a_1e6: true, au_moins_4_echecs_sur_5_a_1e10: true });
    expect(sortie('04-raffinement').map((l) => l.split(' ')[1])).toEqual(['1', '1', '1', '3', 'echec']);
    expect(sortie('04-raffinement').every((l) => l.trim().endsWith('float64 ok'))).toBe(true); // l’échec vient du float32, pas du seuil
  });
  it('le texte, le programme des trajets et le simulateur ont les mêmes mesures', () => {
    const py = lire('code/02-trajet.py'), [, cpu, carte] = MESURES.find(([c]) => c === 4000)!;
    const [a, r] = py.match(/aller, retour = ([\d.]+), ([\d.]+)/)!.slice(1).map(Number) as [number, number];
    const [g, p] = py.match(/carte, processeur = ([\d.]+), ([\d.]+)/)!.slice(1).map(Number) as [number, number];
    expect(Math.abs(allerRetour(4000) / (a + r) - 1)).toBeLessThan(0.1);
    expect(g).toBeCloseTo(carte, 1);
    expect(p).toBeCloseTo(cpu, 0);
    const fr = net(lire('lecon.yaml')).replace(/\s+/g, ' '), en = net(lire('lecon.en.yaml')).replace(/\s+/g, ' ');
    const seuil = sortie('02-trajet').at(-1)!.match(/\d+$/)![0];
    expect(fr).toContain(`dès ${seuil} pas`);
    expect(en).toContain(`from ${seuil} steps`);
    for (const v of [python.grilles.grande.fils, python.grilles.grande.ecrits]) {
      expect(fr).toContain(v.toLocaleString('fr').replace(/[\u202f\u00a0]/g, ' '));
      expect(en).toContain(v.toLocaleString('en'));
    }
    expect(fr).toContain(`${python.grilles.question.groupes} groupes`);
  });
});
