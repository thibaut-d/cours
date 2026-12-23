import { describe, expect, it } from 'vitest';
import { estTableau } from '../dessin';
import python from '../references/projet-trajectoire.json';
import definitions, { auPlan, BUT, etat, juger, marges, MAX_BUT, MIN_MUR, MUR, RAYON, type Air } from './projet-trajectoire';

const sim = definitions['coup-franc']!;
const calcul = (angle: number, v0: number, vent = 0, langue: 'fr' | 'en' = 'fr') => sim.calculer({ angle, v0, vent }, langue);
const comparer = (angle: number, v0: number, air: Air, r: number[]) => {
  const m = auPlan(angle, v0, MUR, air), b = auPlan(angle, v0, BUT, air);
  [m.t, m.y, b.t, b.y, b.z, b.v].forEach((q, i) => expect(q).toBeCloseTo(r[i]!, 5));
};

describe('coup franc, comparé à Python', () => {
  it.each(python.grille)('$angle° à $v0 m/s, vent $vent', ({ angle, v0, vent, r }) => comparer(angle, v0, { vent }, r));
  it.each(python.retenu)('tir retenu : traînée $cd, vent $vent, effet $effet', ({ cd, vent, effet, r }) => comparer(20.5, 21.5, { cd, vent, effet }, r));
  it('sans air, la formule exacte', () => {
    const a = (20 * Math.PI) / 180;
    expect(auPlan(20, 25, 20, { cd: 0 }).y).toBeCloseTo(0.11 + 20 * Math.tan(a) - (9.81 * 400) / (2 * 625 * Math.cos(a) ** 2), 8);
  });
  it('le tir retenu a la plus grande marge de la grille au demi-degré et au demi-mètre par seconde', () => {
    let meilleur = { m: -Infinity, angle: 0, v0: 0 };
    for (let angle = 17; angle <= 26; angle += 0.5) for (let v0 = 19; v0 <= 26; v0 += 0.5) {
      const m = marges(angle, v0).min;
      if (m > meilleur.m) meilleur = { m, angle, v0 };
    }
    expect(meilleur.m).toBeCloseTo(1.44, 2);
    expect([meilleur.angle, meilleur.v0]).toEqual([20.5, 21.5]);
  });
});

describe('nombres cités dans la leçon', () => {
  const e = python.etude;
  it.each([[1.1, 19, 23, 0.9], [1.2, 20.5, 21.5, 1.44], [1.3, 21.5, 20.5, 1.97]])('limite de %s s : la règle choisit %s° et %s m/s', (duree, angle, v0, m) => {
    let vu = { m: -Infinity, angle: 0, v0: 0 };
    for (let a = 17; a <= 25; a += 0.5) for (let v = 19; v <= 25; v += 0.5) {
      const c = marges(a, v, 1, 0.5, duree).min;
      if (c > vu.m) vu = { m: c, angle: a, v0: v };
    }
    expect([vu.angle, vu.v0, Number(vu.m.toFixed(2))]).toEqual([angle, v0, m]);
    const [pa, pv, pm] = e.choix[String(duree) as keyof typeof e.choix];
    expect([pa, pv]).toEqual([angle, v0]);
    expect(pm).toBeCloseTo(vu.m, 2);
  }, 30000);

  it('marges, voisines, recherche fine', () => {
    const { k } = marges(20.5, 21.5);
    [k.mur, k.barre, k.sol, k.temps].forEach((q, i) => expect(q).toBeCloseTo(e.marges[i]!, 3));
    expect(e.marges.map((q) => Number(q.toFixed(2)))).toEqual([1.81, 1.44, 3.89, 2.12]);
    expect([marges(20, 21.5).min, marges(20.5, 21).min, marges(20.5, 21.3).min].map((q) => q.toFixed(2))).toEqual(['1.34', '1.09', '1.68']);
    expect(e.fin.map((q) => Number(q.toFixed(2)))).toEqual([20.5, 21.3, 1.68]);
    expect(e.margeMur220).toBeCloseTo(0.67, 2);
  });

  // Seconde méthode, sans tirage : somme sur une grille de la loi normale.
  const part = (angle: number, v0: number, air: Air = {}) => {
    let bon = 0, total = 0;
    for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
      const p = i * 0.17, q = j * 0.17, poids = Math.exp(-(p * p + q * q) / 2);
      total += poids;
      const m = auPlan(angle + p, v0 + 0.5 * q, MUR, air, 0.05), b = auPlan(angle + p, v0 + 0.5 * q, BUT, air, 0.05);
      if (m.y >= MIN_MUR && b.y >= RAYON && b.y <= MAX_BUT && b.t <= 1.2) bon += poids;
    }
    return (100 * bon) / total;
  };
  it.each([['0.15', 64], ['0.17', 71], ['0.25', 87], ['0.3', 75]] as const)('réussite à C_d = %s : %s %%', (cd, cite) => {
    expect(Math.round(e.reussite[cd][0]!)).toBe(cite);
    expect(Math.abs(part(20.5, 21.5, { cd: Number(cd) }) - e.reussite[cd][0]!)).toBeLessThan(1.5);
  }, 30000);
  it('causes d’échec, autres tirs, vent', () => {
    expect(e.reussite['0.25'].slice(1).map(Math.round)).toEqual([3, 7, 0, 2]);
    expect(Math.round(e.reussite['0.17'][2]!)).toBe(27);
    expect(e.caseFrequente).toEqual([20.5, 21.5]);
    expect(Object.values(e.reussiteAutres).map(Math.round)).toEqual([31, 86, 86]);
    expect([e.reussiteVent['-4'], e.reussiteVent['4']].map(Math.round)).toEqual([19, 74]);
    for (const vent of [-4, 4] as const) expect(Math.abs(part(20.5, 21.5, { vent }) - e.reussiteVent[String(vent) as '4' | '-4'])).toBeLessThan(1.5);
  }, 30000);

  it('zone, traînée et vent permis : bords retrouvés ici', () => {
    expect([...e.zone.vitesse, ...e.zone.angle].map((q) => q.toFixed(1))).toEqual(['20.3', '26.5', '16.4', '23.5']);
    expect(e.zone.hors).toBe(0);
    const passe = (v: number) => Array.from({ length: 200 }, (_, i) => 15.5 + i * 0.045).some((a) => juger(a, v).issue === 'passe');
    expect([20.2, 20.4, 26.4, 26.6].map(passe)).toEqual([false, true, true, false]);
    const issue = (air: Air) => juger(20.5, 21.5, air).issue;
    expect([0.11, 0.12, 0.33, 0.34].map((cd) => issue({ cd }))).toEqual(['dessus', 'passe', 'passe', 'lent']);
    expect([-3, -2.9, 9.4, 9.5].map((vent) => issue({ vent }))).toEqual(['lent', 'passe', 'passe', 'dessus']);
    expect([...e.trainee, ...e.vent].map((q) => q.toFixed(2))).toEqual(['0.11', '0.34', '-2.92', '9.45']);
  });

  it('tir en cloche, fautes, poussée de l’air, masse', () => {
    expect(e.cloche.angles.map((q) => q.toFixed(1))).toEqual(['69.9', '70.6']);
    expect(auPlan(70, 21.5, BUT).t).toBeCloseTo(e.cloche.duree, 3);
    expect(Math.max(...Array.from({ length: 60 }, (_, i) => etat(70, 21.5, 1.4 + i / 100).y))).toBeCloseTo(e.cloche.sommet, 2);
    expect([e.fautes.carres, e.fautes.signe, e.fautes.cd05].map((q) => q.toFixed(2))).toEqual(['3.58', '3.58', '2.08']);
    expect(auPlan(20, 25, BUT, { cd: 0.5 }).y).toBeCloseTo(e.fautes.cd05, 4);
    expect(auPlan(20, 25, BUT, { cd: 0 }).y - e.fautes.depart0SansAir).toBeCloseTo(0.11, 4);
    expect(e.poussee.map((q) => q.toFixed(2))).toEqual(['0.07', '0.09']);
    expect(e.masse[1]! - e.masse[0]!).toBeCloseTo(0.11, 2);
  });
});

describe('ce que dit le simulateur', () => {
  it('les nombres de la question et de l’explication sont affichés', () => {
    expect(calcul(20, 25).bilan).toBe('Au mur, le centre est à 2,63 m : il passe. Au but, il est à 3,08 m, après 0,98 s : plus haut que les 2,33 m permis. Il n’entre pas.');
    expect(calcul(20, 21).bilan).toBe('Au mur, le centre est à 2,29 m : il passe. Au but, il est à 1,29 m, après 1,16 s : il entre, et dans le temps fixé. Le tir convient.');
    expect(calcul(16, 25).bilan).toContain('1,96 m, sous les 2,11 m');
    expect(calcul(20, 25, -4).bilan).toContain('Au but, il est à 2,85 m');
    expect(calcul(20, 21, 0, 'en').bilan).toBe('At the wall, the centre is at 2.29 m: it clears. At the goal, it is at 1.29 m, after 1.16 s: it goes in, and within the set time. The shot is good.');
  });
  it('parmi les trois changements proposés, un seul convient', () => {
    expect([juger(16, 25), juger(20, 21), juger(20, 25, { vent: -4 })].map((j) => j.issue)).toEqual(['mur', 'passe', 'dessus']);
  });
  it('à tous les réglages : le verdict se lit sur les nombres arrondis, et tout tient dans le cadre', () => {
    const vus = new Set<string>();
    for (const angle of [16, 18, 20, 22]) for (const v0 of [19, 21, 23, 25]) for (const vent of [-4, 0, 4]) {
      const j = juger(angle, v0, { vent }), r = (v: number) => Math.round(v * 100) / 100;
      vus.add(j.issue);
      expect(r(j.mur.y) < r(MIN_MUR)).toBe(j.issue === 'mur');
      if (j.issue !== 'mur') {
        expect(r(j.but.y) > r(MAX_BUT)).toBe(j.issue === 'dessus');
        expect(r(j.but.t) > 1.2).toBe(j.issue === 'lent' || (j.issue === 'sol' && j.but.t > 1.2));
      }
      const res = calcul(angle, v0, vent);
      const vue = res.dessin(res.images - 1); // la dernière image contient tout le chemin
      if (estTableau(vue)) throw new Error('graphique attendu');
      const pts = vue.series.flatMap((s) => s.points), xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
      expect(Math.min(...xs, ...ys)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...xs)).toBeLessThanOrEqual(vue.x.max);
      expect(Math.max(...ys)).toBeLessThanOrEqual(vue.y.max);
    }
    expect([...vus].sort()).toEqual(['dessus', 'lent', 'mur', 'passe', 'sol']);
  });
});
