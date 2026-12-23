import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/comprendre-une-edp.json';
import definitions, { calcule, CHALEUR, CRENEAU, courbe, erf, facteur, hauteur, ONDES, vrai } from './comprendre-une-edp';

const FORMES = 'une-forme-trois-equations';
const PASSE = 'retrouver-le-passe-du-mur';
const calcul = (id: string, v: Record<string, number>, langue: 'fr' | 'en' = 'fr') => definitions[id]!.calculer(v, langue);
const tousLesCas = (id: string) =>
  Object.entries(definitions[id]!.reglages).reduce<Record<string, number>[]>((l, [n, r]) => l.flatMap((v) => r.choix.map((c) => ({ ...v, [n]: c.valeur }))), [{}]);

describe('comprendre une EDP, comparé à Python', () => {
  it.each(python.formes)('équation $eq, forme $forme, $t s', ({ eq, forme, t, x, u }) => {
    x.forEach((p, i) => expect(hauteur(eq, forme, p, t)).toBeCloseTo(u[i]!, 6));
  });
  it.each(python.mur)('rides de $ride cm, dix minutes', ({ ride, facteur: f }) => {
    expect(facteur(20 / ride, 600) / f).toBeCloseTo(1, 2); // écart dû au maillage de Python
  });
  it('carte « chaleur à rebours » : garder 3 sinus ne suffit que si le passé y tient', () => {
    const erreur = (sinus5: number, garde: number) => python.rebours.find((r) => r.sinus5 === sinus5 && r.garde === garde)!.erreur;
    expect(erreur(0, 3)).toBeCloseTo(0.01, 2);
    expect(erreur(0, 12)).toBeCloseTo(630, 0);
    expect(erreur(1, 3)).toBeCloseTo(1, 1);
    expect(erreur(1, 5)).toBeCloseTo(0.01, 2);
  });
  it('la fonction erf est continue au changement de formule', () => {
    expect(erf(3 - 1e-12)).toBeCloseTo(erf(3), 12);
    expect(erf(0.5)).toBeCloseTo(0.5204998778130465, 13);
  });
});

describe('ce que disent les simulateurs', () => {
  it('formes : les nombres de l’explication sont affichés', () => {
    const r = calcul(FORMES, { eq: ONDES, forme: CRENEAU });
    expect(r.bilan).toBe('Après 6,0 s : une copie de demi-hauteur a glissé de 6,0 m vers la gauche, une autre de 6,0 m vers la droite. Plus haut : 2,0. Plus bas : 0,0. En x = 0 : 0,0.');
    expect(r.instant(60)).toBe(r.bilan);
  });
  it('formes : la chaleur donne une seule bosse, l’advection garde la hauteur', () => {
    const y = courbe(CHALEUR, CRENEAU, 6).map((p) => p.y);
    expect(y.filter((v, i) => i > 0 && i < y.length - 1 && v > y[i - 1]! && v > y[i + 1]!)).toHaveLength(1);
    expect(calcul(FORMES, { eq: 2, forme: 1 }).bilan).toContain('Plus haut : 4,0.');
  });
  it('passé : les nombres de l’explication sont affichés', () => {
    expect(calcul(PASSE, { ride: 2, e: 0.01 }).bilan).toMatch(/par 139\s180\. Elle atteint 1\s392 °C\./);
    expect(calcul(PASSE, { ride: 10, e: 0.01 }).bilan).toContain('Elle atteint 0,016 °C.');
    expect(calcul(PASSE, { ride: 2, e: 0.001 }, 'en').bilan).toContain('It reaches 139 °C.');
  });
  it('passé : la mesure s’écarte du vrai profil de l’erreur annoncée, et le vrai profil part de 5 °C de bosse', () => {
    expect(calcule(0.01, 0, 0.02, 0.01) - vrai(0.01, 0)).toBeCloseTo(0.01, 12);
    expect(vrai(0.1, 600)).toBeCloseTo(17.5, 12);
  });
  it('les courbes restent dans le cadre', () => {
    for (const id of Object.keys(definitions)) for (const v of tousLesCas(id)) {
      const res = calcul(id, v);
      for (let i = 0; i < res.images; i++) {
        const vue = res.dessin(i);
        if (estTableau(vue)) throw new Error('graphique attendu');
        const y = vue.series.flatMap((s) => s.points.map((q) => q.y));
        expect(Math.min(...y)).toBeGreaterThanOrEqual(vue.y.min);
        expect(Math.max(...y)).toBeLessThanOrEqual(vue.y.max);
      }
    }
  });
});
