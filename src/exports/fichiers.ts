// Logique pure des exports (PDF, PowerPoint) : noms des fichiers, adresses relatives à la base du site,
// liste des productions. Partagée par la fiche (boutons) et par `scripts/exports.ts`, pour que les liens
// mènent exactement aux fichiers écrits.
import type { Lecon } from '../lecon/schema';
import { pagesDeLangue } from '../lecon/pages';
import { adresse, type GroupeLecon, type Langue, type Version } from '../lecon/versions';

/** `<slug>.pdf` pour une version française, `<slug>-en.pdf` pour une version anglaise. */
export function nomExport(slug: string, langue: Langue, extension: 'pdf' | 'pptx'): string {
  return `${slug}${langue === 'en' ? '-en' : ''}.${extension}`;
}

export type LiensExports = { diaporama: string; pdf: string; pptx: string };

/** Adresses (relatives à la base) du diaporama et des fichiers d'une version, dans le dossier de sa fiche. */
export function liensExports(lecon: Lecon, slug: string): LiensExports {
  const fiche = adresse(lecon, slug, lecon.langue);
  return {
    diaporama: `${fiche}diaporama/`,
    pdf: `${fiche}${nomExport(slug, lecon.langue, 'pdf')}`,
    pptx: `${fiche}${nomExport(slug, lecon.langue, 'pptx')}`,
  };
}

export type Production = LiensExports & {
  langue: Langue;
  version: Version;
  /** Dossier de la leçon, relatif au dossier du contenu (images lues par le PowerPoint). */
  dossier: string;
};

/** Une production par fiche (une par version, dans sa langue) ; les redirections n'en ont pas. */
export function exportsAProduire(groupes: GroupeLecon[]): Production[] {
  const productions: Production[] = [];
  for (const langue of ['fr', 'en'] as const) {
    for (const page of pagesDeLangue(groupes, langue)) {
      if (!('version' in page)) continue;
      productions.push({ langue, version: page.version, dossier: page.groupe.dossier, ...liensExports(page.version.data, page.groupe.slug) });
    }
  }
  return productions;
}

/** Nombre de pages d'un PDF : objets `/Type /Page` (et non `/Pages`, le nœud de l'arbre). */
export function compterPagesPdf(pdf: Buffer): number {
  return pdf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
}
