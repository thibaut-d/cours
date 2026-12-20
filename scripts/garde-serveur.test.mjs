import { expect, it } from 'vitest';
import { serveurAgent } from './garde-serveur.mjs';

it('borne les serveurs interactifs des deux agents', () => {
  expect(serveurAgent('dev', { COURS_SERVEUR: '1', CODEX_THREAD_ID: 'test' })).toBe(true);
  expect(serveurAgent('preview', { COURS_SERVEUR: '1', CLAUDECODE: '1' })).toBe(true);
});

it('laisse tranquilles les serveurs humains, les builds et les tests', () => {
  expect(serveurAgent('dev', { COURS_SERVEUR: '1' })).toBe(false);
  expect(serveurAgent('build', { COURS_SERVEUR: '1', CLAUDECODE: '1' })).toBe(false);
  expect(serveurAgent('preview', { CODEX_THREAD_ID: 'test' })).toBe(false);
});
