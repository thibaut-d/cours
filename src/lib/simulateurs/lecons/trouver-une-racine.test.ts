import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import { valeursInitiales } from '../index';
import python from '../references/trouver-une-racine.json';
import definitions, { cadreDe, ecart, ETAPES, newton, pente, portee, racines, VIDE } from './trouver-une-racine';

const d = definitions['depart-de-newton']!;
const calcul = (depart: number, cible: number, langue: 'fr' | 'en' = 'fr') => d.calculer({ depart, cible }, langue);
const departs = d.reglages['depart']!.choix.map((c) => c.valeur);
const cibles = d.reglages['cible']!.choix.map((c) => c.valeur);

describe('trouver une racine, comparé à Python', () => {
  it.each(python.portees)('portée avec air à $angle°', ({ angle, portee: attendue }) => expect(portee(angle)).toBeCloseTo(attendue, 5));
  it.each(python.angles_35)('la cible à 35 m est touchée à %d°', (angle) => expect(portee(angle)).toBeCloseTo(35, 4));
  it.each(python.vide)('Newton depuis $depart°, cible $cible m', ({ depart, cible, angles }) => {
    const suite = newton(depart, cible).angles;
    angles.slice(0, suite.length).forEach((a, i) => expect(suite[i]).toBeCloseTo(a, 5));
    if (cible < VIDE) expect(newton(depart, cible).issue).toBe('racine');
  });
  it.each(python.vide_racines)('racines à $cible m', ({ cible, basse }) => {
    expect(racines(cible)[0]).toBeCloseTo(basse, 5);
    expect(racines(cible)[1]).toBeCloseTo(90 - basse, 5);
  });
});

describe('ce que montre le simulateur', () => {
  it('la pente est la dérivée de l’écart', () => {
    for (const a of [-50, 10, 44, 80]) expect(pente(a)).toBeCloseTo((ecart(a + 1e-3, 35) - ecart(a - 1e-3, 35)) / 2e-3, 5);
  });
  it('le texte est vrai à tous les réglages', () => {
    for (const cible of cibles) for (const depart of departs) {
      const { angles, issue } = newton(depart, cible);
      const [fr, en] = [calcul(depart, cible), calcul(depart, cible, 'en')];
      const fin = angles.at(-1)!;
      expect(fr.images).toBe(angles.length);
      expect(issue).toBe(depart === 45 ? 'plate' : cible > VIDE ? 'limite' : 'racine');
      if (issue === 'racine') {
        expect(Math.abs(ecart(fin, cible))).toBeLessThan(0.01);
        expect(fr.instant(fr.images - 1)).toContain('f = 0,0 m.');
        const proche = racines(cible).reduce((a, b) => (Math.abs(b - depart) < Math.abs(a - depart) ? b : a));
        const tir = fin >= 0 && fin <= 90;
        expect(fr.bilan.includes('C’est la plus proche')).toBe(tir && Math.abs(fin - proche) < 0.01);
        expect(fr.bilan.includes('Ce n’est pas la plus proche')).toBe(tir && Math.abs(fin - proche) > 0.01);
        // Un tour près : même direction qu’une des deux racines ; sinon, elle vise le sol.
        if (fr.bilan.includes('à un tour près')) expect(racines(cible).some((r) => Math.abs(r - (fin + 360)) < 0.01)).toBe(true);
        if (fr.bilan.includes('vise le sol')) expect(Math.sin((fin * Math.PI) / 180)).toBeLessThan(0);
        expect(tir || /à un tour près|vise le sol/.test(fr.bilan)).toBe(true);
      }
      if (issue === 'limite') {
        expect(angles.length).toBe(ETAPES + 1);
        expect(fr.bilan).toContain('au plus à 63,7 m, et la cible est à 70 m');
        expect(en.bilan).toContain('63.7 m at most, and the target is at 70 m');
      }
      const c = cadreDe(angles);
      angles.forEach((a, i) => expect(fr.instant(i).includes('hors du dessin')).toBe(a < c[0] || a > c[1]));
    }
  });
  it('l’essai demandé et l’explication', () => {
    const r = calcul(40, 35);
    expect(r.instant(0)).toBe('Départ : θ = 40,0°, f = 27,7 m. La tangente coupe l’axe à −31,8°.');
    expect(r.instant(1)).toBe('Étape 1 : θ = −31,8°, f = −92,1 m. La tangente coupe l’axe à 61,6°.');
    expect(r.bilan).toBe('Racine atteinte : 73,3°, en 6 étapes. Ce n’est pas la plus proche du départ, qui est 16,7°.');
    expect(calcul(44, 35).bilan).toBe('Racine atteinte : −343,3°, en 5 étapes. C’est la direction 16,7°, à un tour près.');
    expect(calcul(44, 55, 'en').bilan).toContain('points into the ground');
    expect(calcul(45, 35).bilan).toBe('Pente nulle : Newton ne peut pas faire un pas. Il faut un autre départ.');
    expect(calcul(45, 70).bilan).toContain('aucune racine');
    expect(d.prediction.explication.fr).toContain('−31,8°');
    expect(valeursInitiales(d)).not.toEqual(d.prediction.essai);
  });
  it('la courbe et les points du cadre restent visibles', () => {
    for (const cible of cibles) for (const depart of departs) {
      const vue = calcul(depart, cible).dessin(0);
      if (estTableau(vue)) throw new Error('graphique attendu');
      for (const p of vue.series[0]!.points) expect(p.y > vue.y.min && p.y < vue.y.max).toBe(true);
    }
  });
});
