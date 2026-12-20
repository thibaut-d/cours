import type { ImageMetadata } from 'astro';
import { existsSync } from 'node:fs';

// Même différé, un glob impose à Vite de résoudre tous les chemins. Seule
// la construction statique a besoin de connaître les images avant le rendu.
const images = import.meta.env.PROD ? (await import('./images-statiques')).images : undefined;

function normaliser(chemin: string): string {
  const segments: string[] = [];
  for (const s of chemin.replace(/\\/g, '/').split('/')) {
    if (s === '' || s === '.') continue;
    if (s === '..') segments.pop();
    else segments.push(s);
  }
  return segments.join('/');
}

// `idLecon` est l'identifiant de l'entrée de collection (ex. `6e/histoire/paleolithique/lecon`) ;
// `fichier` est relatif au dossier de la leçon.
export async function resoudreImage(idLecon: string, fichier: string): Promise<ImageMetadata> {
  const dossier = normaliser(process.env['CONTENU_DIR'] ?? 'contenu');
  const dossierLecon = idLecon.split('/').slice(0, -1).join('/');
  const cle = '/' + normaliser(`${dossier}/${dossierLecon}/${fichier}`);
  const message = `Image introuvable pour la leçon « ${dossierLecon} » : « ${fichier} » (cherchée en ${cle}).`;
  if (images) {
    const image = images[cle];
    if (!image) throw new Error(message);
    return image;
  }
  // L'import dynamique côté serveur se limite aux mêmes fichiers que le glob.
  const prefixe = `/${dossier}/`;
  // Vite peut produire une URL même pour un fichier absent.
  if (!cle.startsWith(prefixe) || /[?#%]/.test(cle) || !/\.(webp|png|jpe?g)$/.test(cle) || !existsSync(cle.slice(1))) {
    throw new Error(message);
  }
  try {
    return (await import(/* @vite-ignore */ cle)).default;
  } catch (cause) {
    throw new Error(message, { cause });
  }
}
