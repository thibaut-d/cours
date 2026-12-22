import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { isNode, LineCounter, parse, parseDocument } from 'yaml';
import { ancreCarte } from '../lecon/ancre';
import { leconSchema, type Lecon } from '../lecon/schema';
import { MOTIF_LECON } from './lecture';

interface Source {
  nom: string;
  texte: string;
  lecon: Lecon;
}

/**
 * Le fichier d'un retour : parmi les `lecon*.yaml` de son dossier, celle dont la langue est la sienne. Un fichier
 * illisible est écarté seul, sans cacher les autres versions ; sans leçon trouvée, rend `undefined`.
 */
function trouverSource(contenu: string, retour: { lecon: string; langue: string }): Source | undefined {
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
      const texte = readFileSync(join(dossier, nom), 'utf8');
      const r = leconSchema.safeParse(parse(texte));
      if (r.success && r.data.langue === retour.langue) return { nom, texte, lecon: r.data };
    } catch {
      // ce fichier-là est illisible : on passe au suivant
    }
  }
  return undefined;
}

/** La leçon d'un retour, dans sa langue ; `undefined` si elle est introuvable. */
export function chargerLecon(contenu: string, retour: { lecon: string; langue: string }): Lecon | undefined {
  return trouverSource(contenu, retour)?.lecon;
}

/** Où corriger : `contenu/<leçon>/<fichier>:<ligne>` de la carte, ou du fichier seul si l'ancre n'y est plus. */
export function lieuCarte(
  contenu: string,
  retour: { lecon: string; langue: string },
  ancre: string | undefined,
): string | undefined {
  const source = trouverSource(contenu, retour);
  if (!source) return undefined;
  const fichier = `contenu/${retour.lecon}/${source.nom}`;
  for (const [i, chapitre] of source.lecon.chapitres.entries()) {
    const j = chapitre.cartes.findIndex((carte, rang) => ancreCarte(carte, i + 1, rang + 1) === ancre);
    if (j < 0) continue;
    const lignes = new LineCounter();
    const carte = parseDocument(source.texte, { lineCounter: lignes }).getIn(['chapitres', i, 'cartes', j], true);
    return isNode(carte) && carte.range ? `${fichier}:${lignes.linePos(carte.range[0]).line}` : fichier;
  }
  return fichier;
}
