import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dessiner, estTableau } from '../dessin';
import python from '../references/calcul-distribue-mpi.json';
import definitions, { BANDES, BLOCS, DEBIT, LATENCE, pas, PROCESSUS } from './calcul-distribue-mpi';

const sim = definitions['part-des-echanges']!;
const depart = Object.fromEntries(Object.entries(sim.reglages).map(([k, r]) => [k, r.defaut]));
const net = (t: string) => t.replace(/[\u00a0\u202f]/g, ' ');
const dossier = 'contenu/superieur/simulation/calcul-distribue-mpi';
const lire = (f: string) => readFileSync(`${dossier}/${f}`, 'utf8').replaceAll('\r\n', '\n');
const sortie = (f: string) => lire(`code/${f}.txt`).trim().split('\n');

describe('modèle, comparé à Python où les bords sont comptés nœud par nœud', () => {
  it.each(python.modele)('$cote, $p processus, bandes $bandes', (v) => {
    const m = pas(v.cote, v.p, v.bandes ? BANDES : BLOCS);
    expect(m.voisins).toBe(v.voisins);
    expect(m.nombres).toBeCloseTo(v.nombres, 6);
    expect(m.calcul).toBeCloseTo(v.calcul, 3);
    expect(m.echange).toBeCloseTo(v.echange, 3);
    expect(100 * m.part).toBeCloseTo(v.part, 2);
  });
  it('au-dessus du seuil, les blocs gagnent ; en dessous, les bandes', () => {
    for (const [p, n] of Object.entries(python.seuils)) {
      expect(pas(n + 2, +p, BLOCS).echange).toBeLessThan(pas(n + 2, +p, BANDES).echange);
      expect(pas(n - 2, +p, BLOCS).echange).toBeGreaterThan(pas(n - 2, +p, BANDES).echange);
    }
  });
});

describe('ce que dit le simulateur', () => {
  it('question, bilan et explication disent la même chose', () => {
    expect(net(sim.calculer(depart, 'fr').bilan)).toContain('Les échanges prennent 37,1 % du pas.');
    expect(net(sim.calculer(sim.prediction.essai, 'fr').bilan)).toBe('Dans le modèle, le morceau coloré envoie 500 nombres à 4 voisins : 4,93 µs. Il calcule ses nœuds en 6,09 µs. Les échanges prennent 44,7 % du pas.');
    expect(sim.prediction.explication.fr).toContain('44,7 %');
    expect(sim.prediction.explication.en).toContain('44.7%');
    expect(net(sim.calculer(sim.prediction.essai, 'en').bilan)).toContain('44.7%');
  });
  it('avant l’essai, le bilan ne donne pas la réponse', () => {
    expect(net(sim.calculer(depart, 'fr').bilan)).not.toMatch(/44|45/);
  });
  it('tous les réglages se dessinent, et la part écrite redonne les durées écrites', () => {
    for (const cote of [1000, 10000]) for (const processus of PROCESSUS) for (const decoupe of [BANDES, BLOCS]) {
      const res = sim.calculer({ cote, processus, decoupe }, 'en'), vue = res.dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      expect(dessiner(vue, 'en')).not.toMatch(/NaN|Infinity/);
      expect(vue.series.at(-1)!.points.length).toBe(2 * pas(cote, processus, decoupe).voisins);
      const [, , e, c, part] = res.bilan.replaceAll(',', '').match(/\d+(\.\d+)?/g)!.map(Number);
      expect(Math.abs((100 * e!) / (e! + c!) - part!)).toBeLessThan(0.06);
    }
  });
});

describe('le texte cite les nombres calculés', () => {
  const fr = net(lire('lecon.yaml')).replace(/\s+/g, ' '), en = net(lire('lecon.en.yaml')).replace(/\s+/g, ' ');
  it('modèle, arbre, Young et plaque géante', () => {
    expect(LATENCE).toBe(1.15);
    expect(DEBIT).toBe(12300);
    expect(python.geante).toEqual({ go: 160, go_par_machine: 20, calcul_s: 1.375, echange_us: 132.38 });
    expect(python.tours['1024']).toBe(10);
    expect(python.tours['1000']).toBe(10);
    expect(python.bloque).toEqual({ SRSR: true, SRRS: false, RSSR: false, RSRS: true });
    expect(python.young.meilleur).toBe(5.4);
    expect(python.young.geante).toBe(7.8);
    // Le pas raccourcit toujours, de moins en moins, et reste au-dessus de quatre latences.
    const t = [1024, 4096, 16384, 65536, 262144].map((p) => { const m = pas(10000, p, BLOCS); return m.calcul + m.echange; });
    for (let i = 1; i < t.length; i++) expect(t[i]!).toBeLessThan(t[i - 1]!);
    expect(t[2]! / t[3]!).toBeCloseTo(1.4, 1);
    expect(t.at(-1)!).toBeGreaterThan(4 * LATENCE);
    expect(python.cotes).toEqual({ moitie: 112, dixieme: 358, huit_coeurs: [989, 285], ensemble: [196, 58] });
    for (const [p, [calcul, echange]] of Object.entries(python.echelle)) {
      expect(pas(10000, +p, BLOCS).calcul).toBeCloseTo(calcul!, 1);
      expect(fr).toContain(`${calcul!.toFixed(1)} `.replace('.', ',').trim());
      expect(en).toContain(echange!.toFixed(1));
    }
    expect(python.recouvre).toEqual({ 64: [9.7, 6.1], 256: [5.1, 4.4] });
    expect(python.lent).toEqual({ egal: 2, adapte: 1.07 });
    for (const v of ['5,4 h', '17 %', '14 %', '1 176', '10 tours', '1,07 unité', '7,8 h', '1,4 fois plus vite', '4,4 µs au lieu de 5,1']) expect(fr).toContain(v);
    for (const v of ['5.4 h', '17%', '14%', '1,176', '10 rounds', '1.07 units', '7.8 h', '1.4 times faster', '4.4 µs instead of 5.1']) expect(en).toContain(v);
  });
  it('programmes', () => {
    expect(sortie('01-blocage').join('\n')).toContain('0 et 1 attendent : Send, Send');
    expect(sortie('02-bandes').at(-1)).toContain('True');
    expect(sortie('03-decoupe')[2]).toMatch(/64 .* 20000 .* 5000$/);
    expect(new Set(sortie('04-somme').map((l) => l.slice(-3)))).toEqual(new Set(['335', '445', '435', '410', '427']));
    expect(sortie('05-reprise')).toEqual(['panne au pas 750', 'reprise au pas 600', 'identiques : True']);
  });
});
