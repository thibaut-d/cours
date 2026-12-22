import { describe, expect, it } from 'vitest';
import { avancerMur, murAuDepart, murExact, nombreDeMaille, volPasAPas, volPrecis, type Theta } from './calculs';
import { dessiner } from './dessin';
import { definitions, simulateurs, valeursInitiales } from './index';
import python from './reference.json';

describe('calculs comparés à Python', () => {
  it.each(python.trajectoire)('ballon, pas $dt s, traînée $cd', ({ dt, cd, portee }) => {
    expect(volPasAPas(dt, cd).portee).toBeCloseTo(portee, 5);
  });
  it.each(python.reference)('ballon, courbe de référence, traînée $cd', ({ cd, portee }) => {
    expect(volPrecis(cd).portee).toBeCloseTo(portee, 3);
  });
  it.each(python.mur)('mur, $cases cases, pas $dt s, theta $theta', ({ cases, dt, theta, duree, T }) => {
    let calcul = murAuDepart(cases);
    for (let n = 0; n < Math.round(duree / dt); n++) calcul = avancerMur(calcul, nombreDeMaille(cases, dt), theta as Theta);
    calcul.forEach((t, i) => expect(Math.abs(t - T[i]!)).toBeLessThan(1e-5 * Math.max(1, Math.abs(T[i]!))));
  });
  it('mur : le calcul fin rejoint la solution exacte', () => {
    let T = murAuDepart(40);
    for (let n = 0; n < 720; n++) T = avancerMur(T, nombreDeMaille(40, 10), 0.5);
    T.forEach((t, i) => expect(t).toBeCloseTo(murExact((0.2 * i) / 40, 7200), 1));
  });
});

describe('simulateurs', () => {
  it('chaque réglage se calcule et se dessine, sans valeur non numérique', () => {
    for (const id of simulateurs) {
      const { reglages, calculer } = definitions[id];
      let etats = [valeursInitiales(id)];
      for (const [cle, reg] of Object.entries(reglages)) etats = etats.flatMap((v) => reg.choix.map((c) => ({ ...v, [cle]: c.valeur })));
      for (const v of etats) {
        const res = calculer(v, 'fr');
        expect(res.images).toBeGreaterThan(1);
        for (const i of [0, res.images - 1]) expect(dessiner(res.dessin(i), 'fr') + res.instant(i) + res.bilan).not.toMatch(/NaN|Infinity|undefined|∞/);
      }
    }
  });
  it('l’essai demandé existe parmi les réglages et la bonne réponse parmi les choix', () => {
    for (const id of simulateurs) {
      const { reglages, prediction } = definitions[id];
      expect(prediction.choix[prediction.bonne]).toBeDefined();
      for (const [cle, valeur] of Object.entries(prediction.essai)) expect(reglages[cle]!.choix.map((c) => c.valeur)).toContain(valeur);
      expect({ ...valeursInitiales(id), ...prediction.essai }).not.toEqual(valeursInitiales(id));
    }
  });
  it('les explications disent ce que le calcul montre', () => {
    const bilan = (id: (typeof simulateurs)[number]) => definitions[id].calculer({ ...valeursInitiales(id), ...definitions[id].prediction.essai }, 'fr').bilan;
    expect(bilan('pas-de-temps')).toContain('3,78 m');
    expect(bilan('frottement-air')).toContain('30,5 m');
    expect(bilan('mur-stabilite')).toMatch(/explose.* 1 h/);
    expect(bilan('mur-implicite')).toContain('Des valeurs impossibles, jusqu’à 8,1 °C');
  });
});
