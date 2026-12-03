// Images présentes dans le dossier d'une leçon mais utilisées par aucune carte ni question : le signe d'une
// ligne `image:` perdue en éditant le YAML (la carte n'a plus d'image, sans erreur de schéma).

const EXTENSIONS_IMAGE = /\.(webp|png|jpe?g|svg|avif|gif)$/i;

export function imagesOrphelines(fichiersDuDossier: string[], referencees: string[]): string[] {
  const utilisees = new Set(referencees.map((r) => r.replaceAll('\\', '/').replace(/^\.\//, '')));
  return fichiersDuDossier.filter((f) => EXTENSIONS_IMAGE.test(f) && !utilisees.has(f)).sort();
}
