// PowerPoint d'une version de leçon, rendu depuis le plan de diapositives (src/lecon/diapositives.ts) : une
// diapositive PowerPoint par diapositive du plan, rien n'est redécoupé ici. La mise en page reprend celle du
// diaporama HTML (Diapositive.astro, diaporama.css) : diapositive de référence 1280 × 720 px convertie en
// 13,333 × 7,5 pouces (1 px = 1/96 de pouce, 1 px de texte = 0,75 point). Vrais blocs de texte et vraies
// images, pour que le fichier reste modifiable ; notes de l'orateur dans les notes PowerPoint.
// Ce cœur ne lit ni n'écrit aucun fichier (ni `node:*`, ni sharp) : il sert tel quel dans le navigateur ; les
// images lui viennent d'un fournisseur (images-node.ts sous Node, canvas dans le navigateur).

import PptxGenJS from 'pptxgenjs';
import {
  CHASSE,
  ECART,
  ECART_COLONNES,
  ECART_LEGENDE,
  ENTETE,
  ESPACE_LEGENDE,
  HAUTEUR,
  HAUTEUR_IMAGE_DETAIL,
  INTERLIGNE,
  INTERLIGNE_ETIQUETTE,
  LARGEUR,
  LARGEUR_IMAGE,
  LARGEUR_IMAGE_REDUITE,
  MARGE,
  MARGE_ETIQUETTE,
  RETRAIT_LISTE,
  TAILLE,
  TAILLE_FORMULE,
  TAILLE_MIN,
  ZONE_HAUTEUR,
  ZONE_LARGEUR,
  estimerLignes,
  hauteurBlocs,
  hauteurCredit,
  hauteurLegende,
  largeurTexteCarte,
  pointsCarte,
  retraitLegende,
  tailleAvecCredit,
  tailleEtiquette,
  type CarteLecon,
  type Chapitre,
  type Diapositive,
  type ImageLecon,
  type MiseEnPageImage,
} from '../lecon/diapositives';
import type { Langue } from '../lecon/versions';
import { motCleCarte } from '../lecon/vocabulaire';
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

/** Image prête à poser : `data` en data URL (PNG ou JPEG), dimensions en pixels de l'image encodée. */
export type ImageFournie = { data: string; largeur: number; hauteur: number };
export type DimensionsImage = { largeur: number; hauteur: number };

/**
 * Fournit les images au rendu, déjà converties (Node : sharp, voir images-node.ts ; navigateur : canvas). Le
 * rendu ne lit aucun fichier lui-même, pour tourner tel quel dans le navigateur. Les chemins sont ceux de la
 * leçon (`image.fichier`), que le fournisseur résout. `null` : image indisponible, la diapositive est
 * produite sans elle (ni étiquettes, ni légende, ni crédit).
 */
export type FournisseurImages = {
  /** Dimensions de l'original (proportions de l'image sur la diapositive). */
  dimensions(chemin: string): Promise<DimensionsImage | null>;
  /** Image de carte ou de détail pour une largeur de `largeurPx` sur la diapositive de 1280 px. */
  image(chemin: string, largeurPx: number): Promise<ImageFournie | null>;
  /** Vignette 4:3 recadrée, 224 × 168 px (mosaïque de la vue d'ensemble). */
  vignette(chemin: string): Promise<ImageFournie | null>;
  /** Pictogramme `public/cours/pictos/<nom>.svg`, `currentColor` remplacé par `couleur` (hexadécimal sans « # »). */
  picto(nom: string, couleur: string): Promise<ImageFournie | null>;
};

// ——— Liens ———

/**
 * Lien d'une diapositive (source, crédit), comme dans le diaporama : souligné, dans la couleur du texte qui
 * l'entoure. PowerPoint souligne toujours un lien posé sur du texte (il ignore u="none") : le diaporama le
 * souligne donc aussi, comme le site souligne ses liens dans le texte. La couleur posée sur le morceau fait
 * écrire à pptxgenjs l'extension « hlinkClr = tx », sans laquelle PowerPoint prend le bleu des liens du thème.
 */
function lien(url: string, couleur: string): OptionsTexte {
  return { hyperlink: { url }, color: couleur, underline: { style: 'sng' } };
}

// ——— Rendu ———

class Rendu {
  private t;
  private lang: string;
  constructor(
    private langue: Langue,
    private images: FournisseurImages,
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
    if (image) slide.addImage({ data: image.data, x: po(x), y: po(y), w: po(cote), h: po(cote) });
  }

  numero(slide: Slide, numero: number, total: number): void {
    this.texte(slide, `${numero} / ${total}`, LARGEUR - MARGE - 300, HAUTEUR - 10 - TAILLE_MIN * 1.4, 300, TAILLE_MIN * 1.4, {
      fontSize: pt(TAILLE_MIN),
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
  async blocs(
    slide: Slide,
    blocs: BlocEnSavoirPlus[],
    x: number,
    y: number,
    largeur: number,
    couleur: string,
    image?: ImageLecon,
    miseEnPage?: MiseEnPageImage,
  ): Promise<void> {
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
        await this.imageDetail(slide, image, miseEnPage, x, haut, largeur);
        haut += HAUTEUR_IMAGE_DETAIL;
      }
    }
    fermer();
  }

  // ——— Images, étiquettes, légende, crédit ———

  private credit(image: ImageLecon): Runs | undefined {
    if (!('credit' in image) || image.credit === 'originale') return undefined;
    if (image.credit === 'generee') return [{ text: this.t.imageGeneree }];
    return [{ text: `${image.credit.auteur} — ${image.credit.licence}`, options: lien(image.credit.url, ENCRE_DOUCE) }];
  }

  /**
   * Image (ou cadre « à générer » d'un brouillon) dans le cadre donné, avec ses étiquettes : textes posés, ou
   * repères numérotés renvoyant à la légende, selon la décision du plan. Renvoie `false` si le fournisseur
   * n'a pas l'image : rien n'est posé, l'appelant omet aussi légende et crédit.
   */
  private async cadre(slide: Slide, image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, x: number, y: number, l: number, h: number): Promise<boolean> {
    if ('fichier' in image) {
      const prete = await this.images.image(image.fichier, l);
      if (!prete) return false;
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
    const etiquettes = image.etiquettes ?? [];
    const numeros = miseEnPage?.etiquettesNumerotees ?? etiquettes.length > 5;
    for (const [i, e] of etiquettes.entries()) {
      const texte = numeros ? String(i + 1) : e.texte;
      // Même taille que le plan (et que .etiquette) ; un repère numéroté fait au moins 28 px de large (.repere-image).
      const taille = tailleEtiquette(e.texte, l);
      const le = numeros ? Math.max(28, largeurTexte(texte, TAILLE_MIN) + 8) : taille.largeur;
      const he = numeros ? TAILLE_MIN * INTERLIGNE_ETIQUETTE + 2 * MARGE_ETIQUETTE.y : taille.hauteur;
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
        margin: [pt(MARGE_ETIQUETTE.y), pt(numeros ? 4 : MARGE_ETIQUETTE.x), pt(MARGE_ETIQUETTE.y), pt(numeros ? 4 : MARGE_ETIQUETTE.x)],
        fill: { color: FOND },
        line: { type: 'none' },
        shadow: { type: 'outer', color: '000000', opacity: 0.35, blur: 2, offset: 1, angle: 90 },
        fontSize: pt(TAILLE_MIN),
        bold: true,
        color: ENCRE,
        lineSpacing: pt(TAILLE_MIN * INTERLIGNE_ETIQUETTE),
        align: 'center',
        valign: 'middle',
        lang: this.lang,
      });
    }
    return true;
  }

  /** Hauteur de la légende des repères sur `largeur` px (0 si les étiquettes restent en texte). */
  private hauteurLegende(image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, largeur: number): number {
    return hauteurLegende(image, miseEnPage, largeur);
  }

  /**
   * Légende des repères, comme .legende-image dans le diaporama : numéro dans une colonne fixe, texte à
   * côté, une ou deux colonnes lues ligne par ligne, chaque rangée à la hauteur de son plus long texte.
   */
  private legende(slide: Slide, image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, x: number, y: number, l: number): void {
    if (!miseEnPage?.etiquettesNumerotees) return;
    const textes = (image.etiquettes ?? []).map((e) => e.texte);
    const colonnes = miseEnPage.colonnesLegende;
    const lc = (l - (colonnes - 1) * ECART_LEGENDE) / colonnes;
    const retrait = retraitLegende(textes.length);
    const hLigne = TAILLE_MIN * INTERLIGNE;
    let haut = y;
    for (let i = 0; i < textes.length; i += colonnes) {
      const rangee = textes.slice(i, i + colonnes);
      const lignes = Math.max(...rangee.map((t) => estimerLignes(t, lc - retrait, TAILLE_MIN)));
      rangee.forEach((t, j) => {
        const xc = x + j * (lc + ECART_LEGENDE);
        const options = { fontSize: pt(TAILLE_MIN) };
        this.texte(slide, `${i + j + 1}.`, xc, haut, retrait, hLigne, { ...options, bold: true });
        this.texte(slide, t, xc + retrait, haut, lc - retrait, lignes * hLigne, options);
      });
      haut += lignes * hLigne;
    }
  }

  private poserCredit(slide: Slide, image: ImageLecon, x: number, y: number, l: number): void {
    const credit = this.credit(image);
    if (credit) {
      this.texte(slide, credit, x, y, l, hauteurCredit(image, l) - 4, { fontSize: pt(TAILLE_MIN), color: ENCRE_DOUCE, align: 'right', charSpacing: 0 });
    }
  }

  /** Proportions de l'image ; `null` si le fournisseur n'a pas l'image (rien n'est posé). */
  private async ratio(image: ImageLecon): Promise<number | null> {
    if (!('fichier' in image)) return 4 / 3;
    const dimensions = await this.images.dimensions(image.fichier);
    return dimensions ? dimensions.largeur / dimensions.hauteur : null;
  }

  /** Image en colonne (carte, réponse) : centrée verticalement, légende et crédit dessous, tout dans `h`. */
  async imageColonne(slide: Slide, image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, x: number, y: number, l: number, h: number): Promise<void> {
    const ratio = await this.ratio(image);
    if (ratio === null) return;
    const hLegende = this.hauteurLegende(image, miseEnPage, l);
    const espace = hLegende > 0 ? ESPACE_LEGENDE : 0;
    // Le crédit se mesure à la largeur de l'image (plus étroite, il peut passer à la ligne), comme dans le plan.
    const { largeur: li, hauteur: hi } = tailleAvecCredit(image, ratio, l, h - hLegende - espace);
    const hCredit = hauteurCredit(image, li);
    const haut = y + (h - (hi + espace + hLegende + hCredit)) / 2;
    if (!(await this.cadre(slide, image, miseEnPage, x, haut, li, hi))) return;
    this.legende(slide, image, miseEnPage, x, haut + hi + espace, l);
    this.poserCredit(slide, image, x, haut + hi + espace + hLegende + 4, li);
  }

  /** Image d'un détail empilée : hauteur fixe du plan (crédit compris), légende des repères à droite. */
  async imageDetail(slide: Slide, image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, x: number, y: number, largeur: number): Promise<void> {
    const ratio = await this.ratio(image);
    if (ratio === null) return;
    const { largeur: li, hauteur: hImage } = tailleAvecCredit(image, ratio, largeur, HAUTEUR_IMAGE_DETAIL);
    const hi = HAUTEUR_IMAGE_DETAIL - hauteurCredit(image, li);
    if (!(await this.cadre(slide, image, miseEnPage, x, y, li, hImage))) return;
    const xl = x + li + ECART_COLONNES;
    const hLegende = this.hauteurLegende(image, miseEnPage, x + largeur - xl);
    this.legende(slide, image, miseEnPage, xl, y + Math.max(0, (hi - hLegende) / 2), x + largeur - xl);
    this.poserCredit(slide, image, x, y + hi + 4, li);
  }

  /** Image d'un détail à droite du texte : taille du plan, légende puis crédit dessous. */
  async imageCote(slide: Slide, image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, x: number, y: number, l: number, h: number): Promise<void> {
    if ((await this.ratio(image)) === null) return;
    if (!(await this.cadre(slide, image, miseEnPage, x, y, l, h))) return;
    const hLegende = this.hauteurLegende(image, miseEnPage, l);
    const espace = hLegende > 0 ? ESPACE_LEGENDE : 0;
    this.legende(slide, image, miseEnPage, x, y + h + espace, l);
    this.poserCredit(slide, image, x, y + h + espace + hLegende + 4, l);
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
    const vocabulaire = carte.vocabulaire;
    const couleurs = ['174E8C', '9C3150'];
    const syllabes = (segments: string[], lang: string): Runs => segments.map((text, i) => ({
      text,
      options: { color: couleurs[i % couleurs.length]!, lang },
    }));
    const titre = vocabulaire
      ? [...syllabes(vocabulaire.fr, 'fr-FR'), { text: ' • ' }, ...syllabes(vocabulaire.en, 'en-GB')]
      : carte.motCle;
    if (titre) {
      this.texte(slide, titre, gauche, y, Math.max(0, droite - gauche), hContenu, {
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
    if (image) await this.imageColonne(slide, image, d.type === 'carte' ? d.miseEnPage : undefined, MARGE, haut, largeurImage, ZONE_HAUTEUR);

    const suite = (d.type === 'detail' && d.suite) || d.type === 'suite-carte';
    const mention = [d.type === 'detail' ? this.t.enSavoirPlus : undefined, suite ? `(${this.t.suite})` : undefined]
      .filter(Boolean)
      .join(' ');

    if (d.type === 'detail') {
      // Les blocs suivent l'en-tête sans écart (le plan compte l'en-tête seul).
      await this.entete(slide, d.carte, d.rang, mention || undefined, MARGE, haut, ZONE_LARGEUR);
      if (d.cote && d.image) {
        // Image à droite des premiers blocs ; les suivants sous la plus haute des deux colonnes.
        const { blocs: n, largeur: li, hauteur: hi } = d.cote;
        const largeurTexte = ZONE_LARGEUR - ECART_COLONNES - li;
        const aCote = d.blocs.slice(0, n);
        await this.blocs(slide, aCote, MARGE, haut + ENTETE, largeurTexte, couleur);
        await this.imageCote(slide, d.image, d.miseEnPage, MARGE + ZONE_LARGEUR - li, haut + ENTETE, li, hi);
        const hLegende = this.hauteurLegende(d.image, d.miseEnPage, li);
        const boite = hi + (hLegende > 0 ? ESPACE_LEGENDE + hLegende : 0) + hauteurCredit(d.image, li);
        const hRangee = Math.max(boite, hauteurBlocs(aCote, largeurTexte));
        await this.blocs(slide, d.blocs.slice(n), MARGE, haut + ENTETE + hRangee + ECART, ZONE_LARGEUR, couleur);
        return;
      }
      await this.blocs(slide, d.blocs, MARGE, haut + ENTETE, ZONE_LARGEUR, couleur, d.image, d.miseEnPage);
      return;
    }

    const blocs: BlocEnSavoirPlus[] = [];
    if (d.type === 'carte') blocs.push(...(d.carte.phrases ?? []).map((texte): BlocEnSavoirPlus => ({ type: 'paragraphe', texte })));
    const points = d.type === 'carte' ? (d.partie === 'entiere' ? pointsCarte(d.carte) : undefined) : d.points;
    if (points?.length) blocs.push({ type: 'liste', items: points.map((texte) => ({ texte })) });
    const formule = d.type === 'carte' ? (d.partie === 'entiere' ? d.carte.formule : undefined) : d.formule;
    if (formule) blocs.push({ type: 'formule', texte: formule });

    // Une carte est centrée verticalement ; une suite part du haut.
    const hTexte = ENTETE + (blocs.length > 0 ? ECART + this.hauteurPile(blocs, largeur) : 0);
    const y = d.type === 'carte' ? haut + Math.max(0, (ZONE_HAUTEUR - hTexte) / 2) : haut;
    await this.entete(slide, d.carte, d.rang, mention || undefined, xTexte, y, largeur);
    await this.blocs(slide, blocs, xTexte, y + ENTETE + ECART, largeur, couleur);
  }

  async titre(slide: Slide, d: Extract<Diapositive, { type: 'titre' }>): Promise<void> {
    const largeur = d.image ? ZONE_LARGEUR - ECART_COLONNES - LARGEUR_IMAGE_REDUITE : ZONE_LARGEUR;
    if (d.image) await this.imageColonne(slide, d.image, d.miseEnPage, MARGE + largeur + ECART_COLONNES, MARGE, LARGEUR_IMAGE_REDUITE, ZONE_HAUTEUR);
    const hTitre = estimerLignes(d.titre, largeur, 64) * 64 * 1.2;
    const hResume = d.resume ? hauteurBloc(d.resume, largeur, 32) : 0;
    const total = TAILLE_MIN * INTERLIGNE + ECART + hTitre + 24 + 4 + (d.resume ? ECART + hResume : 0);
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, `${d.public} · ${d.matiere}`, MARGE, y, largeur) + ECART;
    this.texte(slide, d.titre, MARGE, y, largeur, hTitre, { fontSize: pt(64), bold: true, lineSpacing: pt(64) * 1.2, valign: 'bottom' });
    y += hTitre + 24;
    this.rectangle(slide, MARGE, y, largeur, 4, ENCRE);
    y += 4 + ECART;
    if (d.resume) this.texte(slide, d.resume, MARGE, y, largeur, hResume, { fontSize: pt(32) });
  }

  chapitre(slide: Slide, d: Extract<Diapositive, { type: 'chapitre' }>): void {
    const hTitre = estimerLignes(d.titre, ZONE_LARGEUR, 56) * 56 * 1.2;
    const total = TAILLE_MIN * INTERLIGNE + ECART + hTitre + 16 + 4;
    let y = MARGE + Math.max(0, (ZONE_HAUTEUR - total) / 2);
    y += this.etiquette(slide, `${this.t.chapitre} ${d.numero}`, MARGE, y, ZONE_LARGEUR) + ECART;
    this.texte(slide, d.titre, MARGE, y, ZONE_LARGEUR, hTitre, { fontSize: pt(56), bold: true, lineSpacing: pt(56) * 1.2, valign: 'bottom' });
    this.rectangle(slide, MARGE, y + hTitre + 16, ZONE_LARGEUR, 4, ENCRE);
  }

  /** Vue d'ensemble : frise ou mosaïque, sur les colonnes décidées par le plan. */
  async ensemble(slide: Slide, chapitre: Chapitre, colonnes: number): Promise<void> {
    const hEtiquette = TAILLE_MIN * INTERLIGNE;
    const ensemble = chapitre.ensemble;
    if (ensemble?.type === 'frise') {
      // Frise : un filet épais et une puce par période.
      const lc = (ZONE_LARGEUR - (colonnes - 1) * ECART_COLONNES) / colonnes;
      const hPeriode = (p: (typeof ensemble.periodes)[number]) =>
        6 + 16 + hauteurBloc(p.libelle, lc) + hauteurBloc(p.dates, lc, TAILLE_MIN) + (p.carte ? 8 + 44 : 0);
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
          const hl = hauteurBloc(p.libelle, lc);
          const hd = hauteurBloc(p.dates, lc, TAILLE_MIN);
          // Libellé et dates dans une même zone : les dates suivent le libellé quelle que soit la police.
          const runs: Runs = [
            { text: p.libelle, options: { bold: true, breakLine: true } },
            { text: p.dates, options: { fontSize: pt(TAILLE_MIN), color: ENCRE_DOUCE, lineSpacing: pt(TAILLE_MIN) * INTERLIGNE } },
          ];
          this.texte(slide, runs, x, y + 6 + 16, lc, hl + hd);
          // Pastilles d'une rangée alignées en bas de la rangée, comme dans le diaporama (margin-top: auto) :
          // juste sous les dates de la période la plus haute, à la hauteur estimée par le plan. L'écart qui
          // reste sous des dates plus courtes est celui du diaporama ; un écart sous toutes les dates vient
          // d'une police de repli plus étroite que Luciole (texte sur moins de lignes que l'estimation).
          const yp = y + hRangees[ir]! - 44;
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
    const lc = (ZONE_LARGEUR - (colonnes - 1) * 16) / colonnes;
    const hLigne = TAILLE_MIN * 1.3;
    const legende = (c: CarteLecon) => motCleCarte(c) ?? c.phrases?.[0] ?? c.points?.[0] ?? c.formule ?? '';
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
        const vignette = c.image && 'fichier' in c.image ? await this.images.vignette(c.image.fichier) : null;
        if (vignette) {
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
    if (image) {
      const miseEnPage = d.type === 'reponse' ? d.miseEnPage : undefined;
      await this.imageColonne(slide, image, miseEnPage, MARGE + largeur + ECART_COLONNES, MARGE, LARGEUR_IMAGE, ZONE_HAUTEUR);
    }

    const hEtiquette = TAILLE_MIN * INTERLIGNE;
    const tailleQuestion = d.type === 'question' ? 40 : 32;
    const hQuestion = estimerLignes(d.question, largeur, tailleQuestion) * tailleQuestion * 1.3;
    const lReponse = largeur - 26;
    const hTexteReponse = d.type === 'reponse' ? hauteurBloc(d.reponse, lReponse, 32) : 0;
    // Phrase analysée de la réponse : une liste « groupe : rôle » sous le texte.
    const liste: BlocEnSavoirPlus | undefined =
      d.type === 'reponse' && d.points ? { type: 'liste', items: d.points.map((texte) => ({ texte })) } : undefined;
    const hListe = liste ? ECART + hauteurBloc(liste, lReponse) : 0;
    const hReponse = d.type === 'reponse' ? hEtiquette + 8 + hTexteReponse + hListe : 0;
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
    this.texte(slide, d.reponse, x, y, lReponse, hTexteReponse, { fontSize: pt(32), lineSpacing: pt(32) * INTERLIGNE });
    if (liste) await this.blocs(slide, [liste], x, y + hTexteReponse + ECART, lReponse, ENCRE);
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
      options: { bullet: puce, breakLine: i < d.sources.length - 1, ...(s.url ? lien(s.url, ENCRE) : {}) },
    }));
    this.texte(slide, runs, MARGE, MARGE + ENTETE, ZONE_LARGEUR, ZONE_HAUTEUR - ENTETE, { fontSize: pt(TAILLE_MIN) });
  }

  async diapositive(slide: Slide, d: Diapositive): Promise<void> {
    switch (d.type) {
      case 'titre':
        return this.titre(slide, d);
      case 'introduction': {
        const haut = MARGE + this.etiquette(slide, d.titre, MARGE, MARGE, ZONE_LARGEUR) + ECART;
        this.texte(slide, d.texte, MARGE, haut, ZONE_LARGEUR, ZONE_HAUTEUR - (haut - MARGE), { fontSize: pt(TAILLE_MIN) });
        return;
      }
      case 'chapitre':
        return this.chapitre(slide, d);
      case 'carte':
      case 'suite-carte':
      case 'detail':
        return this.carte(slide, d);
      case 'ensemble':
        return this.ensemble(slide, d.chapitre, d.colonnes);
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

/** Ce qui accompagne le plan : titre du document, langue des textes, slug de la leçon (nom du fichier). */
export type MetaPptx = { titre: string; langue: Langue; slug: string };

/**
 * Construit le PowerPoint d'un plan de diapositives (déjà calculé par `planDiapositives`), sans rien lire ni
 * écrire : les images viennent de `images`. L'appelant choisit la sortie, par exemple
 * `write({ outputType: 'blob' })` dans le navigateur, `'nodebuffer'` sous Node.
 */
export async function construirePptx(plan: Diapositive[], meta: MetaPptx, images: FournisseurImages): Promise<PptxGenJS> {
  const { langue } = meta;
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13,333 × 7,5 pouces : 1280 × 720 px à 96 px par pouce
  pptx.title = meta.titre;
  pptx.theme = { headFontFace: POLICE_THEME, bodyFontFace: POLICE_THEME };

  const rendu = new Rendu(langue, images);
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
  return pptx;
}
