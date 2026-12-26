import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Programme d’une carte et sa sortie, lus à la construction. `scripts/verifier-code.mjs` garantit leur accord. */
export function lireProgramme(idLecon: string, fichier: string): { code: string; sortie: string } {
  const dossier = join(process.env['CONTENU_DIR'] ?? 'contenu', idLecon.split('/').slice(0, -1).join('/'));
  const lire = (f: string) => readFileSync(join(dossier, f), 'utf8').trimEnd();
  return { code: lire(fichier), sortie: lire(fichier.replace(/\.(py|cpp)$/, '.txt')) };
}
