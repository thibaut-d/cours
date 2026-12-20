// Astro écrit aussi dans .astro/ à la racine (types, modules de contenu).
// L'essai dispose de sa propre racine, même si un serveur de cours est ouvert.
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { build } from 'astro';

const projet = process.cwd();
const sortie = resolve(process.argv[2] ?? 'dist-essai');
// Astro vide la sortie. Seuls le dossier dédié et les répertoires créés par
// mkdtemp pour Playwright peuvent servir de destination.
if (!/^(dist-essai|\.essai-[A-Za-z0-9]{6})$/.test(relative(projet, sortie))) {
  throw new Error('Dossier de sortie inattendu pour le site d’essai.');
}
// Une racine différente à chaque passage invalide le cache de dépendances
// de Vite. Si le dossier est occupé, isoler aussi le cache du second essai.
const habituelle = join(projet, '.essai-site');
let racine = habituelle;
try {
  mkdirSync(racine);
} catch (erreur) {
  if (erreur.code !== 'EEXIST') throw erreur;
  racine = mkdtempSync(join(projet, '.essai-'));
}
try {
  cpSync('src', join(racine, 'src'), { recursive: true });
  // Picto.astro lit les fichiers SVG directement sous le répertoire courant.
  cpSync('public', join(racine, 'public'), { recursive: true });
  cpSync('e2e/contenu-test', join(racine, 'contenu'), { recursive: true });
  cpSync('package.json', join(racine, 'package.json'));
  process.chdir(racine);
  delete process.env.CONTENU_DIR;
  delete process.env.APERCU;
  process.env.PUBLIC_LECTEUR_AZURE = 'https://lecteur.invalid/api/lecture';
  await build({
    configFile: '../astro.config.mjs',
    outDir: sortie,
    cacheDir: racine === habituelle ? '../node_modules/.astro-essai' : './node_modules/.astro',
  });
} finally {
  process.chdir(projet);
  rmSync(racine, { recursive: true, force: true });
}
