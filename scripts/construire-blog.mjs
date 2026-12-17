// Le portail a sa propre racine de construction pour éviter les routes de cours
// et laisser les types Astro du site complet intacts. Le compteur lit les vraies leçons.
import { cpSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { build } from 'astro';

const racine = mkdtempSync('.portail-');
try {
  cpSync('src', join(racine, 'src'), {
    recursive: true,
    filter: (chemin) => normalize(chemin) !== join('src', 'pages', 'cours'),
  });
  cpSync('package.json', join(racine, 'package.json'));
  symlinkSync(resolve('contenu'), join(racine, 'contenu'), 'junction');
  process.env.APERCU = '1';
  await build({
    root: racine,
    configFile: '../astro.config.mjs',
    publicDir: '../public',
    outDir: '../dist-blog',
    cacheDir: '../node_modules/.astro-blog',
  });
} finally {
  rmSync(racine, { recursive: true, force: true });
}
