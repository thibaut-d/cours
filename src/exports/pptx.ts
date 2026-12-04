// PowerPoint d'une version de leçon, rendu depuis le plan de diapositives (src/lecon/diapositives.ts) : une
// diapositive PowerPoint par diapositive du plan, rien n'est redécoupé ici. La mise en page reprend celle du
// diaporama HTML (Diapositive.astro, diaporama.css) : diapositive de référence 1280 × 720 px convertie en
// 13,333 × 7,5 pouces (1 px = 1/96 de pouce, 1 px de texte = 0,75 point). Vrais blocs de texte et vraies
// images, pour que le fichier reste modifiable ; notes de l'orateur dans les notes PowerPoint.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import PptxGenJS from 'pptxgenjs';
import sharp from 'sharp';
import {
  CHASSE,
  ECART,
  ECART_COLONNES,
  ENTETE,
  HAUTEUR,
  HAUTEUR_IMAGE_DETAIL,
  INTERLIGNE,
  LARGEUR,
  LARGEUR_IMAGE,
  LARGEUR_IMAGE_REDUITE,
  MARGE,
  RETRAIT_LISTE,
  TAILLE,
  TAILLE_FORMULE,
  TAILLE_MIN,
  ZONE_HAUTEUR,
  ZONE_LARGEUR,
  estimerLignes,
  largeurTexteCarte,
  planDiapositives,
  type CarteLecon,
  type Chapitre,
  type Diapositive,
  type ImageLecon,
} from '../lecon/diapositives';
import type { Lecon } from '../lecon/schema';
import type { Langue } from '../lecon/versions';
import type { BlocEnSavoirPlus } from '../lib/en-savoir-plus';
import { libelles } from '../lib/libelles';
import { typographier } from '../lib/typographie';

type Slide = PptxGenJS.Slide;
type Runs = PptxGenJS.TextProps[];
type OptionsTexte = PptxGenJS.TextPropsOptions;

// ——— Couleurs du site (global.css), sans « # » comme les veut pptxgenjs ———

const FOND = 'fbf7ee';
const ENCRE = '1e1e1e';
const ENCRE_DOUCE = '4a4a4a';
const FILET = 'd9d2c0';
const SUR_PALETTE = 'ffffff';
const PALETTE = ['8a3b12', '1f5f6b', '5b3f8c', '2f6b2f', '9a2e4d', '5c4a1c'];

/**
 * Police du site, déclarée une seule fois, comme police du thème : les zones de texte en héritent. Repli :
 * la famille « sans empattement à chasse variable » (pitchFamily 34) guide PowerPoint vers une police proche
 * quand Luciole n'est pas installée. pptxgenjs n'écrit que le nom de la police du thème : les attributs du
 * repli sont glissés dans ce nom (le test vérifie le XML obtenu). Déclarer la police sur chaque texte
 * (pptxgenjs y ajoute des variantes asiatiques) dérègle le placement des lettres quand elle manque.
 */
const POLICE_THEME = 'Luciole" pitchFamily="34" charset="0';

const NOTE_GENERATION: Record<Langue, string> = {
  fr: 'Ce fichier est produit depuis le site ; corriger la leçon, pas ce fichier.',
  en: 'This file is generated from the site; edit the lesson, not this file.',
};

function couleurDuRang(rang: number): string {
  return PALETTE[(rang - 1) % PALETTE.length]!;
}

/** Mélange de `pourcent` % de `couleur` dans le fond (color-mix du CSS). */
function melange(couleur: string, pourcent: number, fond = FOND): string {
  const canal = (c: string, i: number) => parseInt(c.slice(2 * i, 2 * i + 2), 16);
  return [0, 1, 2]
    .map((i) => Math.round((canal(couleur, i) * pourcent + canal(fond, i) * (100 - pourcent)) / 100))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('');
}

// ——— Conversions ———

/** Pixels de la diapositive de référence → pouces. */
const po = (px: number) => px / 96;
/** Taille de texte en pixels → points. */
const pt = (px: number) => px * 0.75;

/** Hauteur d'un bloc de texte compté par le plan (même estimation que la répartition). */
function hauteurBloc(bloc: BlocEnSavoirPlus | string, largeur: number, taille = TAILLE): number {
  return estimerLignes(bloc, largeur, taille) * taille * INTERLIGNE;
}

/** Largeur estimée d'un texte court sur une ligne (même chasse moyenne que le plan). */
function largeurTexte(texte: string, taille: number): number {
  return [...texte].length * CHASSE * taille;
}

// ——— Images ———

type ImagePrete = { data: string; largeur: number; hauteur: number };
type Dimensions = { largeur: number; hauteur: number; transparence: boolean };

/**
 * Taille des images d'un PowerPoint : deux fois la largeur occupée sur la diapositive de 1280 px (net sur un
 * écran haute densité ou un projecteur 1080p, où la diapositive est agrandie 1,5 ×), 1280 px au plus.
 */
const DENSITE_IMAGE = 2;
const LARGEUR_IMAGE_MAX = 1280;
const QUALITE_JPEG = 80;

/** Convertit les images de la leçon (WebP) et les pictogrammes (SVG) en PNG ou JPEG, une seule fois chacun. */
class Images {
  private cache = new Map<string, Promise<ImagePrete>>();
  private dimensionsLues = new Map<string, Promise<Dimensions>>();
  constructor(private dossierLecon: string) {}

  private memoriser(cle: string, faire: () => Promise<ImagePrete>): Promise<ImagePrete> {
    let p = this.cache.get(cle);
    if (!p) this.cache.set(cle, (p = faire()));
    return p;
  }

  /** Dimensions et transparence de l'original, lues une fois (proportions de l'image sur la diapositive). */
  dimensions(fichier: string): Promise<Dimensions> {
    let p = this.dimensionsLues.get(fichier);
    if (!p) {
      p = sharp(join(this.dossierLecon, fichier))
        .metadata()
        .then((m) => ({ largeur: m.width!, hauteur: m.height!, transparence: m.hasAlpha === true }));
      this.dimensionsLues.set(fichier, p);
    }
    return p;
  }

  /**
   * Image de carte ou de détail, à la largeur qu'elle occupe sur la diapositive (`largeurPx`) fois deux, sans
   * agrandir l'original : JPEG sans transparence (fichier léger), PNG seulement si l'image en a besoin. Une
   * même image posée à deux tailles est encodée deux fois, chaque taille une seule fois.
   */
  fichier(fichier: string, largeurPx: number): Promise<ImagePrete> {
    const cible = Math.min(LARGEUR_IMAGE_MAX, Math.ceil(largeurPx * DENSITE_IMAGE));
    return this.memoriser(`f:${fichier}:${cible}`, async () => {
      const { transparence } = await this.dimensions(fichier);
      const reduite = sharp(join(this.dossierLecon, fichier)).resize({ width: cible, withoutEnlargement: true });
      const encodee = transparence ? reduite.png({ compressionLevel: 9 }) : reduite.jpeg({ quality: QUALITE_JPEG, mozjpeg: true });
      const { data, info } = await encodee.toBuffer({ resolveWithObject: true });
      const type = transparence ? 'png' : 'jpeg';
      return { data: `image/${type};base64,${data.toString('base64')}`, largeur: info.width, hauteur: info.height };
    });
  }

  /** Vignette 4:3 recadrée (mosaïque de la vue d'ensemble). */
  vignette(fichier: string): Promise<ImagePrete> {
    return this.memoriser(`v:${fichier}`, async () => {
      const data = await sharp(join(this.dossierLecon, fichier)).resize(224, 168, { fit: 'cover' }).jpeg({ quality: 85 }).toBuffer();
      return { data: `image/jpeg;base64,${data.toString('base64')}`, largeur: 224, hauteur: 168 };
    });
  }

  /** Pictogramme de `public/pictos/`, `currentColor` remplacé par la couleur demandée. */
  picto(nom: string, couleur: string): Promise<ImagePrete> {
    return this.memoriser(`p:${nom}:${couleur}`, async () => {
      const svg = (await readFile(join(process.cwd(), 'public', 'pictos', `${nom}.svg`), 'utf8')).replaceAll('currentColor', `#${couleur}`);
      const data = await sharp(Buffer.from(svg), { density: 768 }).resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      return { data: `image/png;base64,${data.toString('base64')}`, largeur: 192, hauteur: 192 };
    });
  }
}

// ——— Rendu ———

class Rendu {
  private t;
  private lang: string;
  constructor(
    private langue: Langue,
    private images: Images,
  ) {
    this.t = libelles(langue);
    this.lang = langue === 'fr' ? 'fr-FR' : 'en-GB';
  }

  /** Zone de texte en pixels de la diapositive de référence ; marges intérieures nulles, comme en HTML. */
  texte(slide: Slide, contenu: string | Runs, x: number, y: number, l: number, h: number, options: OptionsTexte = {}): void {
    const taille = options.fontSize ?? pt(TAILLE);
    slide.addText(contenu, {
      x: po(x),
      y: po(y),
      w: po(l),
      h: po(h),
      margin: 0,
      fontSize: taille,
      color: ENCRE,
      lineSpacing: taille * INTERLIGNE,
      charSpacing: Math.round(taille * 0.05 * 10) / 10,
      valign: 'top',
      lang: this.lang,
      ...options,
    });
  }

  rectangle(slide: Slide, x: number, y: number, l: number, h: number, couleur: string): void {
    slide.addShape('rect', { x: po(x), y: po(y), w: po(l), h: po(h), fill: { color: couleur }, line: { type: 'none' } });
  }

  /** Pastille ronde numérotée (couleur de la carte, chiffre blanc). */
  pastille(slide: Slide, numero: number, x: number, y: number, diametre: number, taille: number, couleur: string): void {
    slide.addText(String(numero), {
      shape: 'ellipse',
      x: po(x),
      y: po(y),
      w: po(diametre),
      h: po(diametre),
      margin: 0,
      fill: { color: couleur },
      line: { type: 'none' },
      fontSize: pt(taille),
      bold: true,
      color: SUR_PALETTE,
      align: 'center',
      valign: 'middle',
    });
  }

  async picto(slide: Slide, nom: string, x: number, y: number, cote: number, couleur: string): Promise<void> {
    const image = await this.images.picto(nom, couleur);
    slide.addImage({ data: image.data, x: po(x), y: po(y), w: po(cote), h: po(cote) });
  }

  numero(slide: Slide, numero: number, total: number): void {
    this.texte(slide, `${numero} / ${total}`, LARGEUR - MARGE - 300, HAUTEUR - 10 - TAILLE_MIN * 1.4, 300, TAILLE_MIN * 1.4, {
      fontSize: pt(TAILLE_MIN),
      bold: true,
      color: ENCRE_DOUCE,
      align: 'right',
    });
  }

  /** Petit libellé en capitales douces (« Chapitre 2 », « Question 1 », « VUE D'ENSEMBLE »). */
  etiquette(slide: Slide, texte: string, x: number, y: number, l: number): number {
    const h = TAILLE_MIN * INTERLIGNE;
    this.texte(slide, texte, x, y, l, h, { fontSize: pt(TAILLE_MIN), bold: true, color: ENCRE_DOUCE });
    return h;
  }

  // ——— Blocs de texte (phrases, points, « en savoir plus ») ———

  /** Hauteur d'une pile de blocs, écarts compris (celle du plan). */
  hauteurPile(blocs: BlocEnSavoirPlus[], largeur: number): number {
    return blocs.length === 0 ? 0 : blocs.reduce((s, b) => s + hauteurBloc(b, largeur), 0) + ECART * (blocs.length - 1);
  }

  /**
   * Paragraphes PowerPoint d'un bloc de texte (paragraphe, intertitre, liste) ; `avant` : écart avant le
   * bloc. Chaque paragraphe se termine par un saut, ôté du dernier de la zone par `zoneTexte`.
   */
  private paragraphes(bloc: Exclude<BlocEnSavoirPlus, { type: 'formule' }>, couleur: string, avant: number): Runs {
    const espace = avant > 0 ? { paraSpaceBefore: pt(avant) } : {};
    switch (bloc.type) {
      case 'paragraphe':
        return [{ text: bloc.texte, options: { ...espace, breakLine: true } }];
      case 'intertitre':
        return [{ text: bloc.texte, options: { ...espace, bold: true, color: couleur, breakLine: true } }];
      case 'liste': {
        // Aucun écart entre les éléments (le plan n'en compte pas).
        const puce = { indent: pt(RETRAIT_LISTE) };
        const separateur = this.langue === 'fr' ? ' : ' : ': ';
        return bloc.items.flatMap((item, i): Runs => {
          const debut = { bullet: puce, ...(i === 0 ? espace : {}) };
          return item.terme
            ? [
                // La puce sur le premier morceau seulement : pptxgenjs ouvre un paragraphe à chaque puce.
                { text: item.terme, options: { ...debut, bold: true } },
                { text: `${separateur}${item.texte}`, options: { breakLine: true } },
              ]
            : [{ text: item.texte, options: { ...debut, breakLine: true } }];
        });
      }
    }
  }

  /** Une zone de texte pour une suite de blocs : PowerPoint les enchaîne lui-même, écarts compris. */
  private zoneTexte(slide: Slide, runs: Runs, x: number, y: number, largeur: number, h: number): void {
    const dernier = runs[runs.length - 1];
    if (dernier?.options) dernier.options = { ...dernier.options, breakLine: false };
    this.texte(slide, runs, x, y, largeur, h);
  }

  /** Formule : filet de couleur dans la marge (comme .formule-detail), une ligne de formule par paragraphe. */
  private formuleBloc(slide: Slide, texte: string, x: number, y: number, largeur: number, h: number, couleur: string): void {
    this.rectangle(slide, x - 20, y, 4, h, melange(couleur, 60));
    const lignes = texte.split('\n');
    const taille = TAILLE * TAILLE_FORMULE;
    const runs: Runs = lignes.map((l, i) => ({ text: l, options: { breakLine: i < lignes.length - 1 } }));
    // Police du thème (Luciole), comme le diaporama et le PDF : l'estimation du plan est mesurée sur elle.
    this.texte(slide, runs, x, y, largeur, h, {
      fontSize: pt(taille),
      lineSpacing: pt(taille) * INTERLIGNE,
      charSpacing: 0,
      bold: true,
    });
  }

  /**
   * Pose une pile de blocs ; l'image du détail (s'il y en a une) se place après le premier bloc. Les blocs
   * de texte qui se suivent partagent une zone de texte ; une formule ou l'image ferment la zone, à la
   * hauteur estimée par le plan.
   */
  async blocs(slide: Slide, blocs: BlocEnSavoirPlus[], x: number, y: number, largeur: number, couleur: string, image?: ImageLecon): Promise<void> {
    let haut = y;
    let zone: { runs: Runs; y: number; h: number } | undefined;
    const fermer = () => {
      if (zone) this.zoneTexte(slide, zone.runs, x, zone.y, largeur, zone.h);
      zone = undefined;
    };
    for (const [i, b] of blocs.entries()) {
      const ecart = i > 0 ? ECART : 0;
      const h = hauteurBloc(b, largeur);
      if (b.type === 'formule') {
        fermer();
        this.formuleBloc(slide, b.texte, x, haut + ecart, largeur, h, couleur);
      } else if (zone) {
        zone.runs.push(...this.paragraphes(b, couleur, ecart));
        zone.h += ecart + h;
      } else {
        zone = { runs: this.paragraphes(b, couleur, 0), y: haut + ecart, h };
      }
      haut += ecart + h;
      if (i === 0 && image) {
        fermer();
        haut += ECART;
        await this.imageDetail(slide, image, x, haut, largeur);
        haut += HAUTEUR_IMAGE_DETAIL;
      }
    }
    fermer();
  }

  // ——— Images, étiquettes, légende, crédit ———

  private credit(image: ImageLecon): Runs | undefined {
    if (!('credit' in image)) return undefined;
    if (image.credit === 'generee') return [{ text: this.t.imageGeneree }];
    return [{ text: `${image.credit.auteur} — ${image.credit.licence}`, options: { hyperlink: { url: image.credit.url } } }];
  }

  /** Image (ou cadre « à générer » d'un brouillon) dans le cadre donné, avec ses étiquettes. */
  private async cadre(slide: Slide, image: ImageLecon, x: number, y: number, l: number, h: number): Promise<void> {
    if ('fichier' in image) {
      const prete = await this.images.fichier(image.fichier, l);
      slide.addImage({ data: prete.data, x: po(x), y: po(y), w: po(l), h: po(h), altText: image.alt });
    } else {
      slide.addText(this.t.imageAGenerer, {
        x: po(x),
        y: po(y),
        w: po(l),
        h: po(h),
        fill: { color: melange(ENCRE_DOUCE, 8) },
        line: { color: ENCRE_DOUCE, width: 1, dashType: 'dash' },
        fontSize: pt(TAILLE_MIN),
        bold: true,
        color: ENCRE_DOUCE,
        align: 'center',
        valign: 'middle',
      });
    }
    // Étiquettes : au-delà de cinq, des numéros renvoient à la légende (même règle que la fiche).
    const etiquettes = image.etiquettes ?? [];
    const numeros = etiquettes.length > 5;
    const hLigne = TAILLE_MIN * 1.3;
    for (const [i, e] of etiquettes.entries()) {
      const texte = numeros ? String(i + 1) : e.texte;
      const max = l * 0.6;
      const naturelle = largeurTexte(texte, TAILLE_MIN) + 16;
      const le = numeros ? Math.max(42, naturelle) : Math.min(max, naturelle);
      const lignes = Math.max(1, Math.ceil(naturelle / le));
      const he = lignes * hLigne + 4;
      // Même ancrage que le CSS : translate(-x %, -y %) depuis le point (x %, y %) de l'image.
      const px = x + (l * e.x) / 100 - (le * e.x) / 100;
      const py = y + (h * e.y) / 100 - (he * e.y) / 100;
      slide.addText(texte, {
        shape: 'roundRect',
        rectRadius: 0.04,
        x: po(px),
        y: po(py),
        w: po(le),
        h: po(he),
        margin: [1, 4, 1, 4],
        fill: { color: FOND },
        line: { type: 'none' },
        shadow: { type: 'outer', color: '000000', opacity: 0.35, blur: 2, offset: 1, angle: 90 },
        fontSize: pt(TAILLE_MIN),
        bold: true,
        color: ENCRE,
        lineSpacing: pt(hLigne),
        align: 'center',
        valign: 'middle',
        lang: this.lang,
      });
    }
  }

  /** Légende numérotée des repères (plus de cinq étiquettes) ; renvoie sa hauteur. */
  private hauteurLegende(image: ImageLecon): number {
    const n = image.etiquettes?.length ?? 0;
    return n > 5 ? n * TAILLE_MIN * INTERLIGNE : 0;
  }

  private legende(slide: Slide, image: ImageLecon, x: number, y: number, l: number): void {
    const etiquettes = image.etiquettes ?? [];
    if (etiquettes.length <= 5) return;
    const runs: Runs = etiquettes.map((e, i) => ({
      text: e.texte,
      options: { bullet: { type: 'number', indent: pt(40) }, breakLine: i < etiquettes.length - 1 },
    }));
    this.texte(slide, runs, x, y, l, this.hauteurLegende(image), { fontSize: pt(TAILLE_MIN) });
  }

  private poserCredit(slide: Slide, image: ImageLecon, x: number, y: number, l: number): void {
    const credit = this.credit(image);
    if (credit) {
      this.texte(slide, credit, x, y, l, TAILLE_MIN * INTERLIGNE, { fontSize: pt(TAILLE_MIN), color: ENCRE_DOUCE, align: 'right', charSpacing: 0 });
    }
  }

  private async ratio(image: ImageLecon): Promise<number> {
    if (!('fichier' in image)) return 4 / 3;
    const { largeur, hauteur } = await this.images.dimensions(image.fichier);
    return largeur / hauteur;
  }

  /** Image en colonne (carte, réponse) : centrée verticalement, légende et crédit dessous, tout dans `h`. */
  async imageColonne(slide: Slide, image: ImageLecon, x: number, y: number, l: number, h: number): Promise<void> {
    const ratio = await this.ratio(image);
    const hLegende = this.hauteurLegende(image);
    const hCredit = 'credit' in image ? 4 + TAILLE_MIN * INTERLIGNE : 0;
    const espace = hLegende > 0 ? 8 : 0;
    let li = l;
    let hi = l / ratio;
    const max = h - hLegende - espace - hCredit;
    if (hi > max) {
      hi = max;
      li = hi * ratio;
    }
    const haut = y + (h - (hi + espace + hLegende + hCredit)) / 2;
    await this.cadre(slide, image, x, haut, li, hi);
    this.legende(slide, image, x, haut + hi + espace, l);
    this.poserCredit(slide, image, x, haut + hi + espace + hLegende + 4, li);
  }

  /** Image d'un détail : hauteur fixe du plan (crédit compris), légende des repères à droite. */
  async imageDetail(slide: Slide, image: ImageLecon, x: number, y: number, largeur: number): Promise<void> {
    const ratio = await this.ratio(image);
    const hCredit = 'credit' in image ? TAILLE_MIN * INTERLIGNE : 0;
    const hi = HAUTEUR_IMAGE_DETAIL - hCredit;
    const li = Math.min(hi * ratio, largeur);
    await this.cadre(slide, image, x, y, li, li / ratio);
    const hLegende = this.hauteurLegende(image);
    const xl = x + li + ECART_COLONNES;
    this.legende(slide, image, xl, y + Math.max(0, (hi - hLegende) / 2), x + largeur - xl);
    this.poserCredit(slide, image, x, y + hi, li);
  }

  // ——— Diapositives ———

  /** En-tête d'une carte : pastille, picto, mot-clé, mention à droite ; deux lignes de texte de base. */
  async entete(slide: Slide, carte: CarteLecon, rang: number, mention: string | undefined, x: number, y: number, l: number): Promise<void> {
    const couleur = couleurDuRang(rang);
    const hContenu = ENTETE - 16;
    const milieu = y + hContenu / 2;
    this.pastille(slide, rang, x, milieu - 28, 56, 28, couleur);
    let gauche = x + 56 + 16;
    if (carte.picto) {
      await this.picto(slide, carte.picto, gauche, milieu - 24, 48, couleur);
      gauche += 48 + 16;
    }
    let droite = x + l;
    if (mention) {
      const lm = largeurTexte(mention, TAILLE_MIN) + 8;
      this.texte(slide, mention, droite - lm, y, lm, hContenu, {
        fontSize: pt(TAILLE_MIN),
        bold: true,
        color: ENCRE_DOUCE,
        align: 'right',
        valign: 'middle',
      });
      droite -= lm + 16;
    }
    if (carte.motCle) {
      this.texte(slide, carte.motCle, gauche, y, Math.max(0, droite - gauche), hContenu, {
        fontSize: pt(36),
        bold: true,
        lineSpacing: pt(36) * 1.08,
        valign: 'middle',
      });
    }
  }

  async carte(slide: Slide, d: Extract<Diapositive, { type: 'carte' | 'suite-carte' | 'detail' }>): Promise<void> {
    const couleur = couleurDuRang(d.rang);
    // Filet de couleur en haut (dans la marge), fond teinté pour le détail.
    if (d.type === 'detail') slide.background = { color: melange(couleur, 5) };
    this.rectangle(slide, 0, 0, LARGEUR, 12, couleur);
    const haut = MARGE - 12;

    const image = d.type === 'carte' ? d.carte.image : undefined;
    const reduite = d.type === 'carte' && d.imageReduite;
    const largeurImage = reduite ? LARGEUR_IMAGE_REDUITE : LARGEUR_IMAGE;
    const xTexte = image ? MARGE + largeurImage + ECART_COLONNES : MARGE;
    const largeur = d.type === 'carte' ? largeurTexteCarte(image !== undefined, reduite) : ZONE_LARGEUR;
    if (image) await this.imageColonne(slide, image, MARGE, haut, largeurImage, ZONE_HAUTEUR);

    const suite = (d.type === 'detail' && d.suite) || d.type === 'suite-carte';
    const mention = [d.type === 'detail' ? this.t.enSavoirPlus : undefined, suite ? `(${this.t.suite})` : undefined]
      .filter(Boolean)
      .join(' ');

    if (d.type === 'detail') {
      // Les blocs suivent l'en-tête sans écart (le plan compte l'en-tête seul).
      await this.entete(slide, d.carte, d.rang, mention || undefined, MARGE, haut, ZONE_LARGEUR);
      await this.blocs(slide, d.blocs, MARGE, haut + ENTETE, ZONE_LARGEUR, couleur, d.image);
      return;
    }

    const blocs: BlocEnSavoirPlus[] = [];
    if (d.type === 'carte') blocs.push(...(d.carte.phrases ?? []).map((texte): BlocEnSavoirPlus => ({ type: 'paragraphe', texte })));
    const points = d.type === 'carte' ? (d.partie === 'entiere' ? d.carte.points : undefined) : d.points;
    if (points?.length) blocs.push({ type: 'liste', items: points.map((texte) => ({ texte })) });
    const formule = d.type === 'carte' ? (d.partie === 'entiere' ? d.carte.formule : undefined) : d.formule;
    if (formule) blocs.push({ type: 'formule', texte: formule });

    // Une carte est centrée verticalement ; une suite part du haut.
    const hTexte = ENTETE + (blocs.length > 0 ? ECART + this.hauteurPile(blocs, largeur) : 0);
    const y = d.type === 'carte' ? haut + Math.max(0, (ZONE_HAUTEUR - hTexte) / 2) : haut;
    await this.entete(slide, d.carte, d.rang, mention || undefined, xTexte, y, largeur);
    await this.blocs(slide, blocs, xTexte, y + ENTETE + ECART, largeur, couleur);
  }

  titre(slide: Slide, d: Extract<Diapositive, { type: 'titre' }>): void {
    const hTitre = estimerLignes(d.titre, ZONE_LARGEUR, 64) * 64 * 1.2;
    const hResume = d.resume ? hauteurBloc(d.resume, ZONE_LARGEUR, 32) : 0;
    const total = TAILLE_MIN * INTERLIGNE + ECART + hTitre + 24 + 4 + (d.resume ? ECART + hResume : 0);
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, `${d.public} · ${d.matiere}`, MARGE, y, ZONE_LARGEUR) + ECART;
    this.texte(slide, d.titre, MARGE, y, ZONE_LARGEUR, hTitre, { fontSize: pt(64), bold: true, lineSpacing: pt(64) * 1.2, valign: 'bottom' });
    y += hTitre + 24;
    this.rectangle(slide, MARGE, y, ZONE_LARGEUR, 4, ENCRE);
    y += 4 + ECART;
    if (d.resume) this.texte(slide, d.resume, MARGE, y, ZONE_LARGEUR, hResume, { fontSize: pt(32) });
  }

  chapitre(slide: Slide, d: Extract<Diapositive, { type: 'chapitre' }>): void {
    const hTitre = estimerLignes(d.titre, ZONE_LARGEUR, 56) * 56 * 1.2;
    const total = TAILLE_MIN * INTERLIGNE + ECART + hTitre + 16 + 4;
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, `${this.t.chapitre} ${d.numero}`, MARGE, y, ZONE_LARGEUR) + ECART;
    this.texte(slide, d.titre, MARGE, y, ZONE_LARGEUR, hTitre, { fontSize: pt(56), bold: true, lineSpacing: pt(56) * 1.2, valign: 'bottom' });
    this.rectangle(slide, MARGE, y + hTitre + 16, ZONE_LARGEUR, 4, ENCRE);
  }

  async ensemble(slide: Slide, chapitre: Chapitre): Promise<void> {
    const hEtiquette = TAILLE_MIN * INTERLIGNE;
    const ensemble = chapitre.ensemble;
    if (ensemble?.type === 'frise') {
      // Frise : trois colonnes, un filet épais et une puce par période.
      const colonnes = 3;
      const lc = (ZONE_LARGEUR - (colonnes - 1) * ECART_COLONNES) / colonnes;
      const hPeriode = (p: (typeof ensemble.periodes)[number]) =>
        16 + hauteurBloc(p.libelle, lc) + hauteurBloc(p.dates, lc, TAILLE_MIN) + (p.carte ? 8 + 44 : 0);
      const rangees: (typeof ensemble.periodes)[] = [];
      for (let i = 0; i < ensemble.periodes.length; i += colonnes) rangees.push(ensemble.periodes.slice(i, i + colonnes));
      const hRangees = rangees.map((r) => Math.max(...r.map(hPeriode)));
      const total = hEtiquette + ECART + hRangees.reduce((s, h) => s + h, 0) + 32 * (rangees.length - 1);
      let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
      y += this.etiquette(slide, this.t.ensemble, MARGE, y, ZONE_LARGEUR) + ECART;
      for (const [ir, rangee] of rangees.entries()) {
        for (const [ip, p] of rangee.entries()) {
          const x = MARGE + ip * (lc + ECART_COLONNES);
          const couleur = p.carte ? couleurDuRang(p.carte) : ENCRE_DOUCE;
          this.rectangle(slide, x, y, lc, 6, ENCRE_DOUCE);
          slide.addShape('ellipse', { x: po(x), y: po(y - 12), w: po(24), h: po(24), fill: { color: couleur }, line: { color: FOND, width: 2 } });
          let yp = y + 6 + 16;
          const hl = hauteurBloc(p.libelle, lc);
          this.texte(slide, p.libelle, x, yp, lc, hl, { bold: true });
          yp += hl;
          const hd = hauteurBloc(p.dates, lc, TAILLE_MIN);
          this.texte(slide, p.dates, x, yp, lc, hd, { fontSize: pt(TAILLE_MIN), color: ENCRE_DOUCE });
          yp += hd + 8;
          if (p.carte) {
            this.pastille(slide, p.carte, x, yp, 44, TAILLE_MIN, couleur);
            const picto = chapitre.cartes[p.carte - 1]?.picto;
            if (picto) await this.picto(slide, picto, x + 44 + 8, yp + 2, 40, couleur);
          }
        }
        y += hRangees[ir]! + 32;
      }
      return;
    }

    // Mosaïque : vignette à gauche (pastille sur son coin), mot-clé à droite.
    const cartes = chapitre.cartes;
    const colonnes = cartes.length <= 4 ? Math.min(2, cartes.length) : 3;
    const lc = (ZONE_LARGEUR - (colonnes - 1) * 16) / colonnes;
    const hLigne = TAILLE_MIN * 1.3;
    const legende = (c: CarteLecon) => c.motCle ?? c.phrases?.[0] ?? c.points?.[0] ?? c.formule ?? '';
    const avecVisuel = (c: CarteLecon) => (c.image && 'fichier' in c.image) || c.picto !== undefined;
    const hVignette = (c: CarteLecon) => {
      const lTexte = avecVisuel(c) ? lc - 16 - 112 - 16 : lc - 16 - 40 - 12;
      return Math.max(100, 84 + 16, estimerLignes(legende(c), lTexte, TAILLE_MIN) * hLigne + 16);
    };
    const rangees: CarteLecon[][] = [];
    for (let i = 0; i < cartes.length; i += colonnes) rangees.push(cartes.slice(i, i + colonnes));
    const hRangees = rangees.map((r) => Math.max(...r.map(hVignette)));
    const total = hEtiquette + ECART + hRangees.reduce((s, h) => s + h, 0) + 16 * (rangees.length - 1);
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, this.t.ensemble, MARGE, y, ZONE_LARGEUR) + ECART;
    for (const [ir, rangee] of rangees.entries()) {
      const hr = hRangees[ir]!;
      for (const [ic, c] of rangee.entries()) {
        const rang = ir * colonnes + ic + 1;
        const couleur = couleurDuRang(rang);
        const x = MARGE + ic * (lc + 16);
        slide.addShape('roundRect', { x: po(x), y: po(y), w: po(lc), h: po(hr), rectRadius: 0.06, fill: { color: melange(couleur, 6) }, line: { type: 'none' } });
        this.rectangle(slide, x, y, 6, hr, couleur);
        const yVisuel = y + (hr - 84) / 2;
        let xTexte = x + 8 + 6;
        if (c.image && 'fichier' in c.image) {
          const vignette = await this.images.vignette(c.image.fichier);
          slide.addImage({ data: vignette.data, x: po(xTexte), y: po(yVisuel), w: po(112), h: po(84) });
          this.pastille(slide, rang, xTexte - 6, yVisuel - 6, 40, TAILLE_MIN, couleur);
          xTexte += 112 + 16;
        } else if (c.picto) {
          this.rectangle(slide, xTexte, yVisuel, 112, 84, melange(couleur, 15));
          await this.picto(slide, c.picto, xTexte + 32, yVisuel + 18, 48, couleur);
          this.pastille(slide, rang, xTexte - 6, yVisuel - 6, 40, TAILLE_MIN, couleur);
          xTexte += 112 + 16;
        } else {
          this.pastille(slide, rang, xTexte, y + (hr - 40) / 2, 40, TAILLE_MIN, couleur);
          xTexte += 40 + 12;
        }
        this.texte(slide, legende(c), xTexte, y + 8, x + lc - 8 - xTexte, hr - 16, {
          fontSize: pt(TAILLE_MIN),
          bold: true,
          lineSpacing: pt(hLigne),
          valign: 'middle',
        });
      }
      y += hr + 16;
    }
  }

  formule(slide: Slide, texte: string): void {
    const lignes = texte.split('\n');
    const hTexte = lignes.reduce((s, l) => s + Math.max(1, estimerLignes(l, ZONE_LARGEUR, 56)), 0) * 56 * 1.25;
    const total = TAILLE_MIN * INTERLIGNE + ECART + 4 + 32 + hTexte + 32 + 4;
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, this.t.formule, MARGE, y, ZONE_LARGEUR) + ECART;
    this.rectangle(slide, MARGE, y, ZONE_LARGEUR, 4, ENCRE);
    y += 4 + 32;
    const runs: Runs = lignes.map((l, i) => ({ text: l, options: { breakLine: i < lignes.length - 1 } }));
    // « À retenir » est une phrase à retenir, pas un calcul : police du site, comme dans le diaporama.
    this.texte(slide, runs, MARGE, y, ZONE_LARGEUR, hTexte, { fontSize: pt(56), bold: true, lineSpacing: pt(56) * 1.25 });
    this.rectangle(slide, MARGE, y + hTexte + 32, ZONE_LARGEUR, 4, ENCRE);
  }

  async question(slide: Slide, d: Extract<Diapositive, { type: 'question' | 'reponse' }>): Promise<void> {
    const image = d.type === 'reponse' ? d.image : undefined;
    const largeur = image ? ZONE_LARGEUR - ECART_COLONNES - LARGEUR_IMAGE : ZONE_LARGEUR;
    if (image) await this.imageColonne(slide, image, MARGE + largeur + ECART_COLONNES, MARGE, LARGEUR_IMAGE, ZONE_HAUTEUR);

    const hEtiquette = TAILLE_MIN * INTERLIGNE;
    const tailleQuestion = d.type === 'question' ? 40 : 32;
    const hQuestion = estimerLignes(d.question, largeur, tailleQuestion) * tailleQuestion * 1.3;
    const lReponse = largeur - 26;
    const hReponse = d.type === 'reponse' ? hEtiquette + 8 + hauteurBloc(d.reponse, lReponse, 32) : 0;
    const total = hEtiquette + ECART + hQuestion + (hReponse > 0 ? ECART + hReponse : 0);
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, `${this.t.question} ${d.numero}`, MARGE, y, largeur) + ECART;
    this.texte(slide, d.question, MARGE, y, largeur, hQuestion, {
      fontSize: pt(tailleQuestion),
      bold: true,
      lineSpacing: pt(tailleQuestion) * 1.3,
      color: d.type === 'question' ? ENCRE : ENCRE_DOUCE,
    });
    if (d.type !== 'reponse') return;
    y += hQuestion + ECART;
    // Réponse : filet à gauche, libellé puis texte.
    this.rectangle(slide, MARGE, y, 6, hReponse, FILET);
    const x = MARGE + 26;
    y += this.etiquette(slide, this.t.reponse, x, y, lReponse) + 8;
    this.texte(slide, d.reponse, x, y, lReponse, hReponse - hEtiquette - 8, { fontSize: pt(32), lineSpacing: pt(32) * INTERLIGNE });
  }

  sources(slide: Slide, d: Extract<Diapositive, { type: 'sources' }>): void {
    const hContenu = ENTETE - 16;
    this.texte(slide, this.t.sources, MARGE, MARGE, ZONE_LARGEUR, hContenu, {
      fontSize: pt(40),
      bold: true,
      lineSpacing: pt(40) * 1.2,
      valign: 'middle',
    });
    if (d.suite) {
      this.texte(slide, `(${this.t.suite})`, MARGE, MARGE, ZONE_LARGEUR, hContenu, {
        fontSize: pt(TAILLE_MIN),
        bold: true,
        color: ENCRE_DOUCE,
        align: 'right',
        valign: 'middle',
      });
    }
    if (d.sources.length === 0) return;
    const puce = { indent: pt(RETRAIT_LISTE) };
    const runs: Runs = d.sources.map((s, i) => ({
      text: s.libelle,
      options: { bullet: puce, breakLine: i < d.sources.length - 1, ...(s.url ? { hyperlink: { url: s.url } } : {}) },
    }));
    this.texte(slide, runs, MARGE, MARGE + ENTETE, ZONE_LARGEUR, ZONE_HAUTEUR - ENTETE, { fontSize: pt(TAILLE_MIN) });
  }

  async diapositive(slide: Slide, d: Diapositive): Promise<void> {
    switch (d.type) {
      case 'titre':
        return this.titre(slide, d);
      case 'chapitre':
        return this.chapitre(slide, d);
      case 'carte':
      case 'suite-carte':
      case 'detail':
        return this.carte(slide, d);
      case 'ensemble':
        return this.ensemble(slide, d.chapitre);
      case 'formule':
        return this.formule(slide, d.texte);
      case 'question':
      case 'reponse':
        return this.question(slide, d);
      case 'sources':
        return this.sources(slide, d);
    }
  }
}

/**
 * Écrit le PowerPoint de `lecon` (déjà la version dans la langue `langue`, typographie appliquée) dans
 * `sortie`. Les images sont lues dans `dossierLecon`.
 */
export async function ecrirePptx(lecon: Lecon, langue: Langue, dossierLecon: string, sortie: string): Promise<void> {
  const plan = planDiapositives(lecon, langue);
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13,333 × 7,5 pouces : 1280 × 720 px à 96 px par pouce
  pptx.title = lecon.titre;
  pptx.theme = { headFontFace: POLICE_THEME, bodyFontFace: POLICE_THEME };

  const rendu = new Rendu(langue, new Images(dossierLecon));
  for (const [i, d] of plan.entries()) {
    const slide = pptx.addSlide();
    slide.background = { color: FOND };
    await rendu.diapositive(slide, d);
    rendu.numero(slide, i + 1, plan.length);
    // Diapositive de titre : la note de génération d'abord (typographie française comme le reste).
    const generation = d.type === 'titre' ? (langue === 'fr' ? typographier(NOTE_GENERATION.fr) : NOTE_GENERATION.en) : undefined;
    const notes = [generation, d.notes].filter(Boolean).join('\n\n');
    if (notes) slide.addNotes(notes);
  }

  const donnees = (await pptx.write({ outputType: 'nodebuffer' })) as Buffer;
  await mkdir(dirname(sortie), { recursive: true });
  await writeFile(sortie, donnees);
}
