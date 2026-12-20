// Une session finie pour tout le lot. Aucun serveur détaché, aucun arrêt par port.
import { mkdtempSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { dev, preview } from 'astro';

const args = process.argv.slice(2);
const direct = args.includes('--dev');
const chemins = args.filter((arg) => arg !== '--dev');
if (!chemins.length) chemins.push('/cours/');
for (const chemin of chemins) {
  if (!chemin.startsWith('/') || new URL(chemin, 'http://localhost').origin !== 'http://localhost') {
    throw new Error(`Adresse locale attendue, par exemple /cours/ (${chemin}).`);
  }
}

if (direct) {
  // L'API dev() n'utilise pas le verrou de la CLI. Respecter le serveur déjà ouvert.
  try {
    const { pid } = JSON.parse(readFileSync('.astro/dev.json', 'utf8'));
    process.kill(pid, 0);
    throw new Error('Un serveur Astro est déjà actif. Utilise la construction statique ou le serveur existant.');
  } catch (erreur) {
    if (!['ENOENT', 'ESRCH'].includes(erreur.code)) throw erreur;
  }
}

let serveur;
let navigateur;
async function fermer() {
  try {
    await navigateur?.close();
  } finally {
    await serveur?.stop();
  }
}

// Le serveur vit dans ce processus. Une interruption pendant le démarrage
// doit aussi libérer le port, même si Astro ne nous a pas encore rendu la main.
async function interrompre() {
  setTimeout(() => process.exit(1), 5000).unref();
  try {
    await fermer();
  } finally {
    process.exit(1);
  }
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, interrompre);
const limite = setTimeout(interrompre, 10 * 60_000);
limite.unref();
try {
  const host = '127.0.0.1';
  serveur = direct ? await dev({ server: { host, port: 4321 } }) : await preview({ server: { host, port: 0 } });
  const port = direct ? serveur.address.port : serveur.port;
  const origine = `http://${host}:${port}`;
  mkdirSync('captures', { recursive: true });
  const dossier = mkdtempSync('captures/lecture-');
  navigateur = await chromium.launch();
  const page = await navigateur.newPage();
  for (const [i, chemin] of chemins.entries()) {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const reponse = await page.goto(origine + chemin, { timeout: 120_000 });
      if (!reponse?.ok()) throw new Error(`${chemin} (HTTP ${reponse?.status()})`);
      await page.evaluate(() => document.fonts.ready);
      const fichier = `${dossier}/${i + 1}-${width}.png`;
      await page.screenshot({ path: fichier });
      console.info(chemin, fichier);
    }
  }
} finally {
  await fermer();
  clearTimeout(limite);
}
