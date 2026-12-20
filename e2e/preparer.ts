import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview } from 'astro';

// Le build se termine avant le lancement de Chromium. Le serveur appartient
// au processus Playwright lui-même et disparaît avec lui, même en cas d'arrêt brutal.
export default async function preparer() {
  const sortie = mkdtempSync(resolve('.essai-'));
  const nettoyer = () => rmSync(sortie, { recursive: true, force: true });
  try {
    execFileSync(process.execPath, ['scripts/construire-essai.mjs', sortie], { stdio: 'inherit' });
    const serveur = await preview({ outDir: sortie, server: { host: '127.0.0.1', port: 0 } });
    process.env.PLAYWRIGHT_TEST_BASE_URL = `http://127.0.0.1:${serveur.port}`;
    return async () => {
      try {
        await serveur.stop();
      } finally {
        nettoyer();
      }
    };
  } catch (erreur) {
    nettoyer();
    throw erreur;
  }
}
