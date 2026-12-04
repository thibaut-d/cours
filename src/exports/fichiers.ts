// Logique pure des exports (PDF, PowerPoint) : noms des fichiers, adresses relatives à la base du site,
// liste des productions. Les boutons de la fiche (`telechargements`) et `scripts/exports.ts` (contrôle de
// publication) en partagent les noms.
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

/**
 * Boutons de la fiche (adresses relatives à la base) : diaporama, impression du diaporama pour le PDF,
 * données du PowerPoint fabriqué dans le navigateur, et nom du fichier téléchargé.
 */
export type Telechargements = { diaporama: string; imprimer: string; donnees: string; nomPptx: string };

export function telechargements(lecon: Lecon, slug: string): Telechargements {
  const diaporama = `${adresse(lecon, slug, lecon.langue)}diaporama/`;
  return { diaporama, imprimer: `${diaporama}?imprimer`, donnees: `${diaporama}diapositives.json`, nomPptx: nomExport(slug, lecon.langue, 'pptx') };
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

/** Mesures de la page imprimée (émulation « print », fenêtre de 1280 × 720) prises avant `page.pdf`. */
export type MesureImpression = {
  largeurDocument: number;
  diapositives: { numero: string; x: number; largeur: number; hauteur: number }[];
};

const PAGE = { largeur: 1280, hauteur: 720 };

/**
 * Défauts de mise en page qui casseraient tout le PDF : document plus large qu'une page (Chromium réduirait
 * chaque page pour le faire tenir), diapositive décalée ou pas à la taille de la page. Ce n'est pas un texte
 * trop long : chaque message est une erreur de publication, pas un avertissement.
 */
export function controlerMiseEnPage(m: MesureImpression): string[] {
  const prefixe = 'mise en page imprimée fautive : ';
  if (m.diapositives.length === 0) return [`${prefixe}aucune diapositive`];
  const erreurs: string[] = [];
  if (Math.round(m.largeurDocument) !== PAGE.largeur) {
    erreurs.push(`${prefixe}document de ${Math.round(m.largeurDocument)} px de large pour des pages de ${PAGE.largeur} px`);
  }
  for (const d of m.diapositives) {
    const [x, l, h] = [d.x, d.largeur, d.hauteur].map(Math.round) as [number, number, number];
    if (x !== 0 || l !== PAGE.largeur || h !== PAGE.hauteur) {
      erreurs.push(`${prefixe}diapositive ${d.numero} à x = ${x}, ${l} × ${h} px au lieu de x = 0, ${PAGE.largeur} × ${PAGE.hauteur}`);
    }
  }
  return erreurs;
}
