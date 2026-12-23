import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-oscillateur.json';
import definitions, { BALOURD, balourdQuiAccelere, calculer, forceSol, lacher, mouvement, pulsation, sommet } from './projet-oscillateur';

const d = definitions['amortisseur-et-sol']!;
const montrer = (ajout: number, n: number, quoi = 1, langue: 'fr' | 'en' = 'fr') => d.calculer({ ajout, n, quoi }, langue);

describe('la machine du projet, comparée à Python', () => {
  it.each(python.etablis)('régime établi, c = $c, $n tr/min', ({ c, n, x, F }) => {
    expect(mouvement(c, n)).toBeCloseTo(x, 4);
    expect(forceSol(c, n)).toBeCloseTo(F, 1);
  });
  it.each(python.demarrages)('démarrage, c = $c', ({ c, duree, x }) => {
    const plus = Math.max(...calculer(c, balourdQuiAccelere(duree), duree).map((p) => Math.abs(p.y)));
    expect(plus).toBeCloseTo(x, 3);
  });
  it.each(python.lachers)('machine lâchée, c = $c, t = $t', ({ c, t, x, v }) => {
    expect(lacher(c, 1, t).x).toBeCloseTo(x, 4);
    expect(lacher(c, 1, t).v).toBeCloseTo(v, 2);
  });
});

describe('les nombres affichés par la leçon, comparés à Python', () => {
  const dossier = new URL('../../../../contenu/superieur/simulation/projet-oscillateur/', import.meta.url);
  // Les espaces des YAML (retours à la ligne, espaces insécables) sont ramenés à une seule.
  const lire = (f: string) => fs.readFileSync(new URL(f, dossier), 'utf8').replace(/\s+/g, ' ');
  const [fr, en] = [lire('lecon.yaml'), lire('lecon.en.yaml')];
  /** Le nombre, arrondi comme dans la leçon, se lit dans les deux langues, à l’endroit donné. */
  const affiche = (v: number, d: number, francais: string, anglais: string) => {
    const [e, f = ''] = v.toFixed(d).split('.'), milliers = (q: string) => e!.replace(/\B(?=(\d{3})+$)/g, q);
    expect(fr).toContain(francais.replace('#', milliers(' ') + (f && `,${f}`)));
    expect(en).toContain(anglais.replace('#', milliers(',') + (f && `.${f}`)));
  };
  const dem = (c: number, duree = 2) => python.demarrages.find((q) => q.c === c && q.duree === duree)!;
  const service = (c: number, fin = 3000) => python.service.find((q) => q.c === c && q.fin === fin)!.F;
  const haut = (c: number) => python.sommets.find((q) => q.c === c)!;

  it('démarrages, et leur durée', () => {
    affiche(dem(2000).x, 2, 'atteint # mm au lieu des 1,01', 'reaches # mm instead of the 1.01');
    affiche(dem(5000).x, 2, '# mm au lieu de 0,41', '# mm instead of 0.41');
    for (const T of [1, 10]) for (const c of [2000, 5000]) affiche(dem(c, T).x, 2, `en ${T} s: # mm`, `in ${T} s: # mm`);
    for (const T of [1, 2, 5, 10]) expect(dem(4391, T).x).toBeLessThan(0.5);
    expect(Math.max(python.arret.x, haut(4391).x)).toBeLessThan(0.5);
  });
  it('tableau de décision', () => {
    affiche(dem(4391).x, 2, 'tient les deux : # mm', 'meets both: # mm');
    affiche(service(5051), 0, 'mm et # N. Sans rien', 'mm and # N. With nothing');
    affiche(dem(1691).x, 2, 'bouge trop : # et 0,77', 'moves too much: # and 0.77');
    affiche(dem(2591).x, 2, 'bouge trop : 1,06 et # mm', 'moves too much: 1.06 and # mm');
    affiche(service(7251), 0, 'sur le sol : # et 837', 'on the floor: # and 837');
    affiche(service(12751), 0, 'sur le sol : 536 et # N', 'on the floor: 536 and # N');
    affiche(service(6191), 0, 'va de # à 536 N', 'ranges from # to 536 N');
    affiche(dem(10691).x, 2, 'D gagnerait : # mm', 'D would win: # mm');
    affiche(service(1751), 0, 'rien ajouter : # N', 'be added: # N');
    affiche(dem(6191).x, 2, 'C: # mm et 430 N', 'C: # mm and 430 N');
    affiche(service(5051, 2000), 0, 'B: 0,49 mm et # N', 'B: 0.49 mm and # N');
    affiche(service(7251, 2000), 0, 'C: 0,36 mm et # N', 'C: 0.36 mm and # N');
    affiche(dem(1691).x / 2, 2, 'passerait : # mm et 171', 'would pass: # mm and 171');
    affiche(service(1751) / 2, 0, '0,53 mm et # N', '0.53 mm and # N');
    expect(service(2851)).toBeLessThan(500);
  });
  it('sommets, force au sol pendant le démarrage et seuils', () => {
    affiche(haut(2000).x, 2, 'près de 965 tr/min, à # mm', 'near 965 rpm, at # mm');
    affiche(haut(2000).n, 0, '(1 − 2ζ²) = # tr/min', '(1 − 2ζ²) = # rpm');
    affiche(haut(1691).x, 2, 'ferait # mm', 'would reach # mm');
    affiche(dem(1691).F!, 0, 'force variable atteint # N', 'changing force reaches # N');
    affiche(Math.round(dem(4391).F! / 10) * 10, 0, 'force au sol monte jusqu’à # N environ', 'force on the floor rises to about # N');
    affiche(Math.round(python.seuils.mouvement / 10) * 10, 0, 'dépasse # kg/s environ', 'exceeds about # kg/s');
    affiche(python.seuils.force, 0, 's’il est sous #.', 'if it is below #.');
  });
  it('fautes mises exprès', () => {
    for (const x of python.fautes.balourd.slice(1)) affiche(x, 2, 'ils donnent tous # mm au lieu de 0,33', 'they all give # mm instead of 0.33');
    const [lent, vite] = python.fautes.frottement;
    affiche(lent![1]!, 2, 'donnent 2,00 mm, la formule #.', 'give 2.00 mm, the formula #.');
    for (const x of lent!.slice(2)) affiche(x, 2, 'RK4 et le coup donnent # mm', 'RK4 and the knock give # mm');
    affiche(vite![2]!, 3, 'RK4 donne # mm au lieu de 0,329', 'RK4 gives # mm instead of 0.329');
    const [un, demi] = python.fautes.force_figee;
    affiche(un![1]!, 1, 'une erreur de # µm avec h = 1 ms', 'an error of # µm with h = 1 ms');
    affiche(demi![1]!, 1, 'et de # µm avec h = 0,5 ms', 'and # µm with h = 0.5 ms');
    affiche(un![1]! / demi![1]!, 1, 'divisée par # au lieu de 16', 'divided by # instead of 16');
  });
  it('mille essais ajustés', () => {
    affiche(python.ajustements.moyenne, 0, 'moyenne: # kg/s', 'mean: # kg/s');
    affiche(python.ajustements.ecart, 0, 'écart type: # kg/s', 'standard deviation: # kg/s');
    affiche(python.ajustements.part, 1, 'avec 1 700: # %', 'with 1,700: #%');
  });
  it('rebond de la machine lâchée', () => {
    affiche(-python.lachers.find((q) => q.c === 1700 && q.t === 0.0315)!.x, 2, 'ne monte que de # mm', 'rises by only # mm');
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(montrer(0, 3000).instant(0)).toContain('262 N');
    expect(montrer(10000, 3000).instant(0)).toContain('799 N');
    expect(montrer(0, 950).instant(0).replace(/\s/g, ' ')).toContain('1 013 N');
    expect(montrer(10000, 950).instant(0)).toContain('258 N');
    expect(montrer(0, 950, 1, 'en').instant(0)).toContain('1,013 N');
  });
  it('le verdict suit les nombres affichés, à tous les réglages', () => {
    const verdicts = d.reglages['ajout']!.choix.map(({ valeur }) => {
      const t = montrer(valeur, 2000).bilan;
      const [x, F] = [Number(t.match(/jusqu’à ([\d,]+) mm/)![1]!.replace(',', '.')), Number(t.match(/jusqu’à (\d+) N/)![1])];
      expect(t.includes('(accepté,')).toBe(x <= 0.6);
      expect(t.includes('(acceptée,')).toBe(F <= 500);
      return [x <= 0.6, F <= 500];
    });
    expect(verdicts).toEqual([[false, true], [false, true], [true, true], [true, false], [true, false]]);
  });
  it('à √2 fois le rythme propre, la force ne dépend pas de l’amortisseur', () => {
    const n = (Math.SQRT2 * 100 * 30) / Math.PI;
    for (const c of [100, 2000, 12000]) expect(forceSol(c, n)).toBeCloseTo(BALOURD * pulsation(n) ** 2, 6);
    expect(forceSol(12000, n - 100)).toBeLessThan(forceSol(2000, n - 100));
    expect(forceSol(12000, n + 100)).toBeGreaterThan(forceSol(2000, n + 100));
  });
  it('les courbes restent dans le cadre', () => {
    for (const a of d.reglages['ajout']!.choix) for (const quoi of [0, 1]) {
      const vue = montrer(a.valeur, 600, quoi).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const s of vue.series) for (const p of s.points) expect(p.y).toBeLessThanOrEqual(vue.y.max);
    }
    expect(sommet((n) => forceSol(2000, n), 1, 3000).y).toBeLessThan(1200);
  });
});
