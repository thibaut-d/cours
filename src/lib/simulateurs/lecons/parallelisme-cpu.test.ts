import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dessiner, estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/parallelisme-cpu.json';
import definitions, { acceleration, gustafson, partApparente } from './parallelisme-cpu';

const sim = definitions['acceleration-maximale']!;
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const dossier = 'contenu/superieur/simulation/parallelisme-cpu';
const lire = (f: string) => readFileSync(`${dossier}/${f}`, 'utf8').replaceAll('\r\n', '\n');
const sortie = (f: string) => lire(`code/${f}.txt`).trim().split('\n');

describe('modèle, comparé à Python en fractions exactes', () => {
  it.each(python.amdahl)('$part %, $coeurs cœurs', ({ part, coeurs, duree, gain }) => {
    expect(acceleration(part / 100, coeurs)).toBeCloseTo(gain, 3);
    expect(100 / acceleration(part / 100, coeurs)).toBeCloseTo(duree, 3);
  });
  it('plafond, Gustafson et part apparente', () => {
    for (const s of [0.01, 0.05, 0.1, 0.25]) for (const c of [2, 8, 1000, 1e6]) expect(acceleration(s, c)).toBeLessThan(1 / s);
    expect(gustafson(0.1, 8)).toBeCloseTo(python.gustafson.gain, 9);
    expect(partApparente(3, 8)).toBeCloseTo(python.part_pour_3_sur_8, 3);
    expect(partApparente(acceleration(0.07, 16), 16)).toBeCloseTo(0.07, 12);
  });
});

describe('ce que dit le simulateur', () => {
  it('question, bilan et explication disent la même chose', () => {
    expect(net(sim.calculer(valeursInitiales(sim), 'fr').bilan)).toContain('C’est 4,7 fois plus vite.');
    expect(net(sim.calculer(sim.prediction.essai, 'fr').bilan)).toBe('10 % séquentiel, 1 000 cœurs. Dans le modèle, 100 s deviennent 10,1 s : 10,0 s séquentielles et 0,1 s partagées. C’est 9,9 fois plus vite.');
    for (const [langue, motif] of [['fr', /\d+,\d+/g], ['en', /\d+\.\d+/g]] as const) {
      const vu = net(sim.calculer(sim.prediction.essai, langue).bilan);
      for (const v of sim.prediction.explication[langue].match(motif)!) expect(vu).toContain(v);
    }
  });
  it('avant l’essai, ni le bilan ni le tracé ne montrent la réponse', () => {
    const res = sim.calculer(valeursInitiales(sim), 'fr'), vue = res.dessin(0);
    expect(res.bilan).not.toMatch(/9,9|10,1/);
    if (estTableau(vue)) throw new Error('graphique attendu');
    expect(Math.max(...vue.series[1]!.points.map((p) => p.x))).toBeCloseTo(8, 9);
  });
  it('la courbe s’arrête au nombre de cœurs choisi, sous le partage parfait', () => {
    for (const sequentiel of [0, 1, 5, 10, 25]) for (const coeurs of [2, 8, 100, 1000]) {
      const vue = sim.calculer({ sequentiel, coeurs }, 'fr').dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series[1]!.points) expect(p.y).toBeLessThanOrEqual(p.x + 1e-9);
      expect(vue.series[2]!.points[0]!.y).toBeCloseTo(vue.series[1]!.points.at(-1)!.y, 9);
      expect(dessiner(vue, 'fr')).not.toMatch(/NaN|Infinity/);
    }
  });
});

describe('programmes comparés à Python', () => {
  it('course, file et bandes', () => {
    expect(sortie('03-course').at(-1)).toBe(`${python.course.ordres} ${python.course.justes} ${python.course.faux}`);
    const file = sortie('02-file');
    expect(file[0]).toContain(`total ${python.file.total} `);
    expect(file[1]).toContain(`${python.file.paquets}]`);
    expect(file[2]).toContain(`${python.file.ordre}]`);
    expect(file[3]).toContain(`${python.file.longues}]`);
  });
  it('le texte cite les nombres des programmes', () => {
    const fr = net(lire('lecon.yaml')).replace(/\s+/g, ' '), en = net(lire('lecon.en.yaml')).replace(/\s+/g, ' ');
    const comptes = sortie('05-graines')[1]!.match(/\d+/g)!;
    for (const k of comptes) {
      expect(fr).toContain(`${k.slice(0, 2)} ${k.slice(2)}`);
      expect(en).toContain(`${k.slice(0, 2)},${k.slice(2)}`);
    }
    for (const l of sortie('04-reduction')) for (const t of [fr, en]) expect(t).toContain(l.slice(-3));
    expect(fr).toContain('7,3');
  });
});
