import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { parse } from 'yaml';
import { leconSchema, type Lecon } from '../lecon/schema';
import { MOTIF_LECON } from './lecture';

/**
 * La leçon d'un retour : parmi les `lecon*.yaml` de son dossier, celle dont la langue est la sienne. Un fichier
 * illisible est écarté seul, sans cacher les autres versions ; sans leçon trouvée, rend `undefined`.
 */
export function chargerLecon(contenu: string, retour: { lecon: string; langue: string }): Lecon | undefined {
  if (!MOTIF_LECON.test(retour.lecon)) return undefined;
  const racine = resolve(contenu);
  const dossier = resolve(racine, retour.lecon);
  if (!dossier.startsWith(racine + sep)) return undefined;
  let noms: string[];
  try {
    noms = readdirSync(dossier).sort();
  } catch {
    return undefined;
  }
  for (const nom of noms) {
    if (!/^lecon(\.[a-z-]+)?\.yaml$/.test(nom)) continue;
    try {
      const r = leconSchema.safeParse(parse(readFileSync(join(dossier, nom), 'utf8')));
      if (r.success && r.data.langue === retour.langue) return r.data;
    } catch {
      // ce fichier-là est illisible : on passe au suivant
    }
  }
  return undefined;
}
