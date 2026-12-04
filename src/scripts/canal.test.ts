import { describe, expect, it } from 'vitest';
import { formaterDuree, messageAller, nomCanal, numeroDuMessage } from './canal';

describe('nomCanal', () => {
  it('un canal par leçon et par langue', () => {
    expect(nomCanal('6e/histoire/essai', 'fr')).toBe('diaporama-6e/histoire/essai-fr');
    expect(nomCanal('x', 'en')).not.toBe(nomCanal('x', 'fr'));
  });
});

describe('messageAller et numeroDuMessage', () => {
  it('un message émis est relu tel quel', () => {
    expect(numeroDuMessage(messageAller(4), 10)).toBe(4);
  });

  it('le numéro est borné au nombre de diapositives', () => {
    expect(numeroDuMessage(messageAller(99), 10)).toBe(10);
    expect(numeroDuMessage(messageAller(0), 10)).toBe(1);
  });

  it('un message étranger ou mal formé est ignoré', () => {
    for (const m of [null, undefined, 3, 'aller', {}, { type: 'autre', numero: 2 }, { type: 'aller' }, { type: 'aller', numero: '2' }, { type: 'aller', numero: 1.5 }, { type: 'aller', numero: NaN }]) {
      expect(numeroDuMessage(m, 10)).toBeUndefined();
    }
  });
});

describe('formaterDuree', () => {
  it('minutes et secondes sur deux chiffres', () => {
    expect(formaterDuree(0)).toBe('00:00');
    expect(formaterDuree(65)).toBe('01:05');
    expect(formaterDuree(59 * 60 + 59)).toBe('59:59');
  });

  it('avec les heures à partir d’une heure', () => {
    expect(formaterDuree(3600)).toBe('1:00:00');
    expect(formaterDuree(3600 * 2 + 61)).toBe('2:01:01');
  });

  it('ignore les fractions et les valeurs négatives', () => {
    expect(formaterDuree(9.9)).toBe('00:09');
    expect(formaterDuree(-5)).toBe('00:00');
  });
});
