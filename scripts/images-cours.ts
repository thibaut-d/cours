import type { AstroIntegration } from 'astro';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { fichiersImages } from '../src/lecon/fichiers-images';
import type { Lecon } from '../src/lecon/schema';
import { estVisible } from '../src/lecon/visibilite';

// La visibilité du dossier dépend de lecon.yaml. Conserver les références de
// chaque traduction, y compris les images partagées entre plusieurs dossiers.
export function imagesPubliees(racine: string, contenu: string): string[] {
  const base = '/' + relative(racine, contenu).replaceAll('\\', '/');
  const adresses = new Set<string>();
  const lire = (nom: string): Lecon => parse(readFileSync(join(contenu, nom), 'utf8'));
  for (const nom of readdirSync(contenu, { recursive: true, encoding: 'utf8' })) {
    if (!/(^|[\\/])lecon\.yaml$/.test(nom)) continue;
    const principale = lire(nom);
    if (!estVisible(principale.statut, false)) continue;
    const dossier = dirname(nom);
    const versions = readdirSync(join(contenu, dossier)).filter(f => /^lecon\.[a-z-]+\.yaml$/.test(f));
    for (const lecon of [principale, ...versions.map(f => lire(join(dossier, f)))]) {
      for (const fichier of fichiersImages(lecon)) {
        const cle = posix.join(base, dossier.replaceAll('\\', '/'), fichier.replaceAll('\\', '/'));
        if (!cle.startsWith(base + '/') || /[?#%]/.test(cle) || !/\.(webp|png|jpe?g)$/.test(cle)) {
          throw new Error(`Image invalide dans ${nom} : ${fichier}`);
        }
        adresses.add(cle);
      }
    }
  }
  return [...adresses].sort();
}

// Le parcours des styles d’Astro atteint même les imports dynamiques non exécutés.
// Intervenir avant la transformation du glob. Avec les brouillons, conserver le
// module d’origine pour que la publication bénéficie du regroupement de Vite.
export function imagesCours(): AstroIntegration {
  return {
    name: 'images-cours',
    hooks: {
      'astro:config:setup': ({ command, config, updateConfig }) => {
        if (command === 'build' && process.env['APERCU'] === '1') return;
        const racine = fileURLToPath(config.root);
        const cible = fileURLToPath(new URL('lib/images-statiques.ts', config.srcDir)).replaceAll('\\', '/');
        updateConfig({
          vite: {
            plugins: [{
              name: 'images-cours',
              enforce: 'pre',
              load(id) {
                if (id !== cible) return;
                if (command !== 'build') return 'export const images = undefined;';
                const contenu = resolve(racine, process.env['CONTENU_DIR'] ?? 'contenu');
                const chemins = imagesPubliees(racine, contenu).map(cle => JSON.stringify(cle));
                const imports = chemins.map((cle, i) => `import image${i} from ${cle};`);
                const entrees = chemins.map((cle, i) => `${cle}: image${i}`);
                return imports.join('\n') + '\nexport const images = {' + entrees.join(',') + '};';
              },
            }],
          },
        });
      },
    },
  };
}
