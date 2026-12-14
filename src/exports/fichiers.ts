// Logique pure des exports (PDF par l'impression du diaporama, PowerPoint fabriqué dans le navigateur) :
// nom du fichier téléchargé, adresses relatives à la base du site pour les boutons de la fiche
// (`telechargements`), et contrôle de la mise en page imprimée de `scripts/verifier-diaporamas.ts`.
import type { Lecon } from '../lecon/schema';
import { adresse, type Langue } from '../lecon/versions';

/** `<slug>.pptx` pour une version française, `<slug>-en.pptx` pour une version anglaise. */
export function nomExport(slug: string, langue: Langue, extension: 'pdf' | 'pptx'): string {
  return `${slug}${langue === 'en' ? '-en' : ''}.${extension}`;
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

/**
 * Aucun diaporama trouvé dans dist/ : la construction est incomplète ou ses chemins ont changé. Le contrôle
 * ne doit pas réussir sans avoir rien vérifié.
 */
export function controlerDiaporamasTrouves(diaporamas: string[]): string[] {
  return diaporamas.length === 0 ? ['aucun diaporama trouvé dans dist/'] : [];
}

/** Les exports des cours restent produits dans le navigateur. Le portail distribue deux CV. */
export function exportInterdit(chemin: string): boolean {
  if (chemin === 'cv/Thibaut-Deveraux-CV-FR.pdf' || chemin === 'cv/Thibaut-Deveraux-CV-EN.pdf') return false;
  return /\.(pdf|pptx)$/i.test(chemin);
}
