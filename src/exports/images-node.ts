// PowerPoint sous Node (tests, scripts) : fournisseur d'images qui lit les images de la leçon et les
// pictogrammes sur le disque et les convertit avec sharp, et `ecrirePptx` qui écrit le fichier. Le cœur du
// rendu (pptx.ts) n'en dépend pas, pour tourner aussi dans le navigateur avec un autre fournisseur.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import sharp from 'sharp';
import { planDiapositives, type RatiosImages } from '../lecon/diapositives';
import type { Lecon } from '../lecon/schema';
import type { Langue } from '../lecon/versions';
import { fichiersImages } from './donnees';
import { construirePptx, type DimensionsImage, type FournisseurImages, type ImageFournie } from './pptx';
import { COTE_PICTO, DENSITE_IMAGE, LARGEUR_IMAGE_MAX, QUALITE_JPEG, QUALITE_VIGNETTE, VIGNETTE } from './tailles-images';

type Dimensions = DimensionsImage & { transparence: boolean };

/**
 * Convertit les images de la leçon (WebP) et les pictogrammes (SVG) en PNG ou JPEG, une seule fois chacun.
 * Ici, une image absente ou illisible est une erreur (signalée par l'appelant) : on ne renvoie jamais `null`,
 * que le fournisseur du navigateur réserve à une image qu'il n'a pas pu lire.
 */
export class ImagesNode implements FournisseurImages {
  private cache = new Map<string, Promise<ImageFournie>>();
  private dimensionsLues = new Map<string, Promise<Dimensions>>();

  /**
   * `dossierLecon` : dossier où sont lus les chemins d'images de la leçon ; `dossierPictos` : dossier des
   * pictogrammes SVG (par défaut `public/cours/pictos/` du dépôt).
   */
  constructor(
    private dossierLecon: string,
    private dossierPictos = join(process.cwd(), 'public', 'cours', 'pictos'),
  ) {}

  private memoriser(cle: string, faire: () => Promise<ImageFournie>): Promise<ImageFournie> {
    let p = this.cache.get(cle);
    if (!p) this.cache.set(cle, (p = faire()));
    return p;
  }

  /**
   * Dimensions et transparence de l'original, lues une fois (proportions de l'image sur la diapositive). La
   * transparence est celle des pixels (au moins un n'est pas opaque), pas la seule présence d'un canal alpha :
   * même règle que le fournisseur du navigateur, pour que les deux choisissent le même format.
   */
  dimensions(chemin: string): Promise<Dimensions> {
    let p = this.dimensionsLues.get(chemin);
    if (!p) {
      const image = sharp(join(this.dossierLecon, chemin));
      p = Promise.all([image.metadata(), image.stats()]).then(([m, stats]) => ({ largeur: m.width!, hauteur: m.height!, transparence: !stats.isOpaque }));
      this.dimensionsLues.set(chemin, p);
    }
    return p;
  }

  /**
   * Image de carte ou de détail, à la largeur qu'elle occupe sur la diapositive (`largeurPx`) fois deux, sans
   * agrandir l'original : JPEG sans transparence (fichier léger), PNG seulement si l'image en a besoin. Une
   * même image posée à deux tailles est encodée deux fois, chaque taille une seule fois.
   */
  image(chemin: string, largeurPx: number): Promise<ImageFournie> {
    // Règle commune aux deux fournisseurs (tailles-images.ts) : 2 × la largeur posée, 1280 px au plus.
    const cible = Math.min(LARGEUR_IMAGE_MAX, Math.ceil(largeurPx * DENSITE_IMAGE));
    return this.memoriser(`f:${chemin}:${cible}`, async () => {
      const { transparence } = await this.dimensions(chemin);
      const reduite = sharp(join(this.dossierLecon, chemin)).resize({ width: cible, withoutEnlargement: true });
      const encodee = transparence ? reduite.png({ compressionLevel: 9 }) : reduite.jpeg({ quality: QUALITE_JPEG, mozjpeg: true });
      const { data, info } = await encodee.toBuffer({ resolveWithObject: true });
      const type = transparence ? 'png' : 'jpeg';
      return { data: `data:image/${type};base64,${data.toString('base64')}`, largeur: info.width, hauteur: info.height };
    });
  }

  /** Vignette 4:3 recadrée (mosaïque de la vue d'ensemble). */
  vignette(chemin: string): Promise<ImageFournie> {
    return this.memoriser(`v:${chemin}`, async () => {
      const data = await sharp(join(this.dossierLecon, chemin)).resize(VIGNETTE.largeur, VIGNETTE.hauteur, { fit: 'cover' }).jpeg({ quality: QUALITE_VIGNETTE }).toBuffer();
      return { data: `data:image/jpeg;base64,${data.toString('base64')}`, ...VIGNETTE };
    });
  }

  /** Pictogramme `<nom>.svg`, `currentColor` remplacé par la couleur demandée (hexadécimal sans « # »). */
  picto(nom: string, couleur: string): Promise<ImageFournie> {
    return this.memoriser(`p:${nom}:${couleur}`, async () => {
      const svg = (await readFile(join(this.dossierPictos, `${nom}.svg`), 'utf8')).replaceAll('currentColor', `#${couleur}`);
      const data = await sharp(Buffer.from(svg), { density: 768 }).resize(COTE_PICTO, COTE_PICTO, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      return { data: `data:image/png;base64,${data.toString('base64')}`, largeur: COTE_PICTO, hauteur: COTE_PICTO };
    });
  }
}

/** Proportions de toutes les images de la leçon, lues d'avance (le plan les demande sans attendre). */
export async function ratiosImages(lecon: Lecon, images: ImagesNode): Promise<RatiosImages> {
  const ratios = new Map<string, number>();
  for (const f of fichiersImages(lecon)) {
    const d = await images.dimensions(f);
    ratios.set(f, d.largeur / d.hauteur);
  }
  return (fichier) => ratios.get(fichier);
}

/**
 * Écrit le PowerPoint de `lecon` (déjà la version dans la langue `langue`, typographie appliquée) dans
 * `sortie`. Les images sont lues dans `dossierLecon` (dont le nom est le slug de la leçon).
 */
export async function ecrirePptx(lecon: Lecon, langue: Langue, dossierLecon: string, sortie: string): Promise<void> {
  const meta = { titre: lecon.titre, langue, slug: basename(dossierLecon) };
  const images = new ImagesNode(dossierLecon);
  const pptx = await construirePptx(planDiapositives(lecon, langue, await ratiosImages(lecon, images)), meta, images);
  const donnees = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
  await mkdir(dirname(sortie), { recursive: true });
  await writeFile(sortie, donnees);
}
