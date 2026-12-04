// Fournisseur d'images du PowerPoint fabriqué dans le navigateur : lit les images publiées par le site
// (adresses de diapositives.json : variantes de 1200 px de la fiche) et les pictogrammes, puis les convertit
// par canvas avec les mêmes règles que le fournisseur Node (tailles-images.ts) : JPEG, ou PNG si l'image a de
// la transparence ; jamais de WebP ni de SVG, que PowerPoint lit mal. Une image illisible donne `null` : la
// diapositive est produite sans elle, le reste du fichier aussi.
// Mémoire (téléphone) : seul le fichier compressé de chaque image est gardé ; l'image décodée n'existe que le
// temps de produire une taille, puis elle est libérée (`ImageBitmap.close`).
import type { ImagePubliee } from './donnees';
import type { DimensionsImage, FournisseurImages, ImageFournie } from './pptx';
import { COTE_PICTO, QUALITE_JPEG, QUALITE_VIGNETTE, VIGNETTE, recadrageCouverture, tailleReduite } from './tailles-images';

/** Pictogramme prêt à dessiner : `currentColor` → `#couleur`, taille intrinsèque `cote` × `cote` sur la racine. */
export function svgColore(svg: string, couleur: string, cote: number): string {
  const colore = svg.replaceAll('currentColor', `#${couleur}`);
  return colore.replace(/<svg\b([^>]*)>/, (_, attributs: string) => {
    const sansTaille = attributs.replace(/\s(width|height)="[^"]*"/g, '');
    return `<svg width="${cote}" height="${cote}"${sansTaille}>`;
  });
}

type Source = CanvasImageSource & { width: number; height: number };

function toile(largeur: number, hauteur: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = largeur;
  canvas.height = hauteur;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas indisponible');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
}

/** Encode la toile, puis rend sa mémoire tout de suite (Safari limite la mémoire totale des toiles). */
function encoder(canvas: HTMLCanvasElement, type: 'image/png' | 'image/jpeg', qualite?: number): string {
  const data = canvas.toDataURL(type, qualite);
  canvas.width = canvas.height = 0;
  return data;
}

/**
 * Vrai si un pixel au moins n'est pas opaque, lu à pleine taille (une copie réduite pourrait sauter un pixel
 * isolé) : même règle que le fournisseur Node (`stats().isOpaque` de sharp). La variante lue fait 1200 px de
 * large au plus : environ 4 Mo de pixels, rendus aussitôt.
 */
function aDeLaTransparence(source: Source): boolean {
  const [canvas, ctx] = toile(source.width, source.height);
  ctx.drawImage(source, 0, 0);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = canvas.height = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i]! < 255) return true;
  return false;
}

/** Décode un pictogramme par `<img>` (sait lire le SVG, que `createImageBitmap` refuse). */
function charger(adresse: string): Promise<HTMLImageElement> {
  return new Promise((ok, echec) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => ok(img);
    img.onerror = () => echec(new Error(`image illisible : ${adresse}`));
    img.src = adresse;
  });
}

/** Image de la leçon téléchargée : fichier compressé et présence de transparence (mesurée une fois). */
type Lue = { fichier: Blob; transparence: boolean };

/** Décode `fichier`, le passe à `dessiner`, puis libère l'image décodée, même en cas d'erreur. */
async function avecImage<T>(fichier: Blob, dessiner: (source: ImageBitmap) => T): Promise<T> {
  const bitmap = await createImageBitmap(fichier);
  try {
    return dessiner(bitmap);
  } finally {
    bitmap.close();
  }
}

export class ImagesNavigateur implements FournisseurImages {
  private lues = new Map<string, Promise<Lue | null>>();
  private cache = new Map<string, Promise<ImageFournie | null>>();

  /**
   * `images` : images de la leçon publiées par le site (diapositives.json) ; `pictos` : adresse du dossier
   * des pictogrammes, base comprise et terminée par « / ».
   */
  constructor(
    private images: Record<string, ImagePubliee>,
    private pictos: string,
  ) {}

  private memoriser(cle: string, faire: () => Promise<ImageFournie | null>): Promise<ImageFournie | null> {
    let p = this.cache.get(cle);
    if (!p) {
      p = faire().catch(() => null);
      this.cache.set(cle, p);
    }
    return p;
  }

  /** Image de la leçon téléchargée une fois (pour toutes ses tailles) ; `null` si absente ou illisible. */
  private lire(chemin: string): Promise<Lue | null> {
    let p = this.lues.get(chemin);
    if (!p) {
      const publiee = this.images[chemin];
      p = publiee
        ? fetch(publiee.url)
            .then((reponse) => {
              if (!reponse.ok) throw new Error(`image illisible : ${publiee.url}`);
              return reponse.blob();
            })
            .then(async (fichier) => ({ fichier, transparence: await avecImage(fichier, aDeLaTransparence) }))
            .catch(() => null)
        : Promise.resolve(null);
      this.lues.set(chemin, p);
    }
    return p;
  }

  /** Dimensions de l'original, connues dès la construction (diapositives.json) : rien à décoder. */
  async dimensions(chemin: string): Promise<DimensionsImage | null> {
    const publiee = this.images[chemin];
    return publiee ? { largeur: publiee.largeur, hauteur: publiee.hauteur } : null;
  }

  image(chemin: string, largeurPx: number): Promise<ImageFournie | null> {
    return this.memoriser(`f:${chemin}:${largeurPx}`, async () => {
      const lue = await this.lire(chemin);
      if (!lue) return null;
      return avecImage(lue.fichier, (source) => {
        const { largeur, hauteur } = tailleReduite(largeurPx, { largeur: source.width, hauteur: source.height });
        const [canvas, ctx] = toile(largeur, hauteur);
        ctx.drawImage(source, 0, 0, largeur, hauteur);
        const data = lue.transparence ? encoder(canvas, 'image/png') : encoder(canvas, 'image/jpeg', QUALITE_JPEG / 100);
        return { data, largeur, hauteur };
      });
    });
  }

  vignette(chemin: string): Promise<ImageFournie | null> {
    return this.memoriser(`v:${chemin}`, async () => {
      const lue = await this.lire(chemin);
      if (!lue) return null;
      return avecImage(lue.fichier, (source) => {
        const zone = recadrageCouverture({ largeur: source.width, hauteur: source.height }, VIGNETTE);
        const [canvas, ctx] = toile(VIGNETTE.largeur, VIGNETTE.hauteur);
        ctx.drawImage(source, zone.x, zone.y, zone.largeur, zone.hauteur, 0, 0, VIGNETTE.largeur, VIGNETTE.hauteur);
        return { data: encoder(canvas, 'image/jpeg', QUALITE_VIGNETTE / 100), ...VIGNETTE };
      });
    });
  }

  picto(nom: string, couleur: string): Promise<ImageFournie | null> {
    return this.memoriser(`p:${nom}:${couleur}`, async () => {
      const reponse = await fetch(`${this.pictos}${nom}.svg`);
      if (!reponse.ok) return null;
      const svg = svgColore(await reponse.text(), couleur, COTE_PICTO);
      const img = await charger(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      const [canvas, ctx] = toile(COTE_PICTO, COTE_PICTO);
      ctx.drawImage(img, 0, 0, COTE_PICTO, COTE_PICTO);
      return { data: encoder(canvas, 'image/png'), largeur: COTE_PICTO, hauteur: COTE_PICTO };
    });
  }
}
