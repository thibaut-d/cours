import { describe, expect, it } from 'vitest';
import { comparer, depart, executer, interdit, prevoir } from './monde';

describe('Prévision et mesure du palet', () => {
  it('change de voie quand le bloc entre dans le champ de prévision', () => {
    const court = comparer(depart, 2);
    expect(court.meilleur.voie).toBe(0);
    expect(court.meilleur.cout).toBe(12);
    expect(court.plans[1]!.cout).toBeCloseTo(Math.sqrt(160));
    const long = comparer(depart, 3);
    expect(long.meilleur.voie).toBe(4);
    expect(long.plans[0]!.cout).toBe(30);
    expect(long.plans[2]!.cout).toBe(long.meilleur.cout);
  });
  it('refuse une position interdite, y compris au bord', () => {
    expect(interdit({ x: 6, y: -3 })).toBe(true);
    const choc = executer(prevoir(depart, 0, 8), 0, 8);
    expect(choc.refus).toBe(true);
    expect(choc.rang).toBe(3);
    expect(choc.position).toEqual({ x: 4, y: 0 });
  });
  it('distingue dérive cumulée et correction après une mesure', () => {
    const plan = prevoir(depart, 4, 8);
    expect(plan.cout).toBe(0);
    expect(executer(plan, 0, 8).ecart).toBe(0);
    expect(executer(plan, 0.5, 8).ecart).toBe(4);
    const deux = executer(plan, 0.5, 2);
    expect(deux.ecart).toBe(1);
    const nouveau = comparer(deux.position, 8).meilleur;
    expect(nouveau.commandes[0]).toBe(-1);
    expect(executer(nouveau, 0.5, 1).position.y).toBe(4.5);
  });
  it('n’affiche jamais une position interdite comme une observation acceptée', () => {
    for (let i = -4; i <= 4; i++)
      for (const plan of comparer(depart, 8).plans) {
        const etat = executer(plan, i / 8, 8);
        expect(etat.trace.some(interdit)).toBe(false);
        expect(etat.trace.at(-1)).toEqual(etat.position);
      }
  });
});
