import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Les bilans des simulateurs sont essayés à tous les réglages : sur un poste chargé, 5 secondes ne suffisent pas toujours.
  test: { environment: 'node', include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'], maxWorkers: 3, minWorkers: 1, testTimeout: 20000 },
});
