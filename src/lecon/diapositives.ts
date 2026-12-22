// Plan de diapositives d'une leçon : la liste ordonnée des diapositives, commune au diaporama, au PDF et au
// PowerPoint. C'est ici, et seulement ici, que se décident l'ordre et la répartition des détails longs et des
// cartes trop longues, ainsi que la mise en page des images (étiquettes posées ou repères numérotés, colonnes
// de la légende, image d'un détail à côté du texte) ; les rendus suivent ce plan sans rien redécouper ni
// redécider. Module pur (ni Astro, ni fichiers) : les proportions des images lui sont fournies.
//
// La place se mesure par une estimation déterministe (largeur moyenne d'un caractère, interligne fixe), la
// même pour les trois rendus. Les rendus doivent reprendre la géométrie exportée ici (zones, largeurs d'image,
// en-têtes, écarts) pour que l'estimation reste valable.

import { libellePublic } from './publics';
import type { Lecon } from './schema';
import type { Langue } from './versions';
import { seChevauchent, type Boite } from '../lib/chevauchement';
import { segmentsEnSavoirPlus, type BlocEnSavoirPlus } from '../lib/en-savoir-plus';
import { analyseEnPoints } from '../lib/grammaire';

export type Chapitre = Lecon['chapitres'][number];
export type CarteLecon = Chapitre['cartes'][number];
export type ImageLecon = NonNullable<CarteLecon['image']>;
export type Source = Lecon['sources'][number];

// Diapositive de référence (16:9) et tailles de texte (px).
export const LARGEUR = 1280;
export const HAUTEUR = 720;
/** Corps de base du texte : l'estimation est faite à cette taille. */
export const TAILLE = 28;
/** Plus petite taille permise à un texte de diapositive (lisible au fond d'une salle). */
export const TAILLE_MIN = 24;
export const MARGE = 56;

/** Interligne du texte (multiple de la taille). */
export const INTERLIGNE = 1.4;
/**
 * Largeur moyenne d'un caractère (multiple de la taille). Mesurée dans Chromium sur le texte réel des leçons,
 * en Luciole avec l'espacement du site (lettres 0,05 em, mots 0,16 em) : ≈ 0,57 en maigre, davantage en gras
 * (termes de liste, intertitres) ; 0,6 garde une marge.
 */
export const CHASSE = 0.6;
/** Taille d'une formule (multiple de la taille du texte). */
export const TAILLE_FORMULE = 1.15;
/** Hauteur fixe de l'image d'un « en savoir plus » (px). */
export const HAUTEUR_IMAGE_DETAIL = 300;

/** Zone utile d'une diapositive, marges ôtées. */
export const ZONE_LARGEUR = LARGEUR - 2 * MARGE;
export const ZONE_HAUTEUR = HAUTEUR - 2 * MARGE;
/** En-tête d'une diapositive de carte ou de détail (mot-clé, picto, mention « suite ») : deux lignes. */
export const ENTETE = Math.ceil(2 * TAILLE * INTERLIGNE);
/**
 * Réserve sous la dernière ligne d'une diapositive remplie (détail, suite de carte, sources) : les jambages
 * de Luciole dépassent de quelques pixels de l'interligne, et le contrôle de débordement les compte.
 */
export const JAMBAGE = 4;
/** Écart vertical entre deux blocs, et entre l'image et le texte d'une carte (px). */
export const ECART = Math.round(TAILLE * 0.6);
export const ECART_COLONNES = 40;
/** Image de carte à côté du texte : la moitié de la zone, réduite au plus jusqu'au tiers de la largeur. */
export const LARGEUR_IMAGE = Math.floor((ZONE_LARGEUR - ECART_COLONNES) / 2);
export const LARGEUR_IMAGE_REDUITE = Math.round(LARGEUR / 3);
/** Retrait des éléments d'une liste (px). */
export const RETRAIT_LISTE = Math.round(1.5 * TAILLE);
/** Image d'un détail à droite du texte : au plus 45 % de la largeur de la zone. */
export const LARGEUR_IMAGE_COTE = Math.floor(0.45 * ZONE_LARGEUR);
/** Proportions supposées d'une image dont on ne connaît pas les dimensions (image à générer d'un brouillon). */
export const RATIO_DEFAUT = 4 / 3;

// Étiquettes posées sur une image (mêmes mesures que .etiquette, en taille de projection).
/** Interligne d'une étiquette. */
export const INTERLIGNE_ETIQUETTE = 1.3;
/** Marges intérieures d'une étiquette (px). */
export const MARGE_ETIQUETTE = { x: 8, y: 2 };
/** Au-delà de ce nombre d'étiquettes, toujours des repères numérotés. */
export const MAX_ETIQUETTES = 5;
// Légende des repères numérotés : numéro dans une colonne fixe, texte à côté, une ou deux colonnes.
/** Largeur réservée au numéro d'un repère dans la légende (px) : « 9. » en gras, ou « 10. » au-delà de neuf repères. */
export function retraitLegende(nombre: number): number {
  return nombre >= 10 ? 48 : 36;
}
/** Écart entre deux colonnes de légende (px). */
export const ECART_LEGENDE = 16;
/** Écart entre l'image et sa légende (px). */
export const ESPACE_LEGENDE = 8;

/** Toute diapositive peut porter les notes de l'orateur (celles de la carte, sur sa première diapositive). */
type AvecNotes = { notes?: string };

/** Mise en page d'une image de diapositive, décidée ici pour les trois rendus. */
export type MiseEnPageImage = {
  /** Repères numérotés et légende (plus de cinq étiquettes, ou étiquettes qui se recouvriraient), sinon textes posés. */
  etiquettesNumerotees: boolean;
  /** Colonnes de la légende des repères (1 ou 2). */
  colonnesLegende: number;
};

/** Image d'un détail à droite des premiers blocs : nombre de blocs à côté, taille de l'image (px, crédit exclu). */
export type DetailCote = { blocs: number; largeur: number; hauteur: number };

/** Proportions (largeur / hauteur) d'une image de la leçon, par son chemin ; `undefined` si inconnues. */
export type RatiosImages = (fichier: string) => number | undefined;

export type Diapositive = AvecNotes &
  (
    | { type: 'titre'; titre: string; resume?: string; public: string; matiere: string; image?: ImageLecon; miseEnPage?: MiseEnPageImage }
    | { type: 'introduction'; titre: string; texte: string }
    | { type: 'chapitre'; titre: string; numero: number }
    // `partie: 'debut'` : image, mot-clé et phrases seulement ; les points et la formule sont sur les
    // diapositives « suite-carte » qui suivent.
    | {
        type: 'carte';
        situation?: true;
        carte: CarteLecon;
        rang: number;
        total: number;
        imageReduite: boolean;
        partie: 'entiere' | 'debut';
        /** Présente si la carte a une image. */
        miseEnPage?: MiseEnPageImage;
      }
    | { type: 'suite-carte'; carte: CarteLecon; rang: number; points?: string[]; formule?: string }
    // `image` (première diapositive de détail seulement) se place après le premier bloc, comme sur la fiche, ou,
    // avec `cote`, à droite des `cote.blocs` premiers blocs (les suivants passent dessous, pleine largeur).
    | {
        type: 'detail';
        carte: CarteLecon;
        rang: number;
        blocs: BlocEnSavoirPlus[];
        image?: ImageLecon;
        miseEnPage?: MiseEnPageImage;
        cote?: DetailCote;
        suite: boolean;
      }
    // `colonnes` : colonnes de la frise (une par période) ou de la mosaïque (une vignette par carte).
    | { type: 'ensemble'; chapitre: Chapitre; colonnes: number }
    | { type: 'formule'; texte: string }
    // L'image d'une question est sur la diapositive de la réponse seulement (elle pourrait la trahir).
    | { type: 'question'; question: string; numero: number }
    // `points` : la phrase analysée de la réponse, en liste « groupe : rôle ».
    | { type: 'reponse'; question: string; reponse: string; points?: string[]; numero: number; image?: ImageLecon; miseEnPage?: MiseEnPageImage }
    // Une longue liste de sources se répartit sur plusieurs diapositives (`suite` sur les suivantes).
    | { type: 'sources'; sources: Source[]; suite: boolean }
  );

// ——— Estimation de la place ———

/** Coupe sur les espaces ordinaires seulement : les espaces insécables (formules, typographie) tiennent. */
function mots(texte: string): string[] {
  return texte.split(/[ \t\r\n]+/).filter(Boolean);
}

/** Nombre de lignes d'un texte coupé mot à mot (remplissage glouton), en caractères de chasse moyenne. */
function lignesTexte(texte: string, largeurPx: number, taillePx: number): number {
  const parLigne = Math.max(1, Math.floor(largeurPx / (CHASSE * taillePx)));
  let lignes = 0;
  let courante = -1; // longueur de la ligne en cours, -1 : aucune
  for (const mot of mots(texte)) {
    const n = [...mot].length;
    if (courante >= 0 && courante + 1 + n <= parLigne) {
      courante += 1 + n;
      continue;
    }
    // Un mot plus long qu'une ligne en occupe plusieurs.
    const occupe = Math.ceil(n / parLigne);
    lignes += occupe;
    courante = n - (occupe - 1) * parLigne;
  }
  return lignes;
}

function texteElement(i: { terme?: string; texte: string }): string {
  return i.terme ? `${i.terme} : ${i.texte}` : i.texte;
}

/**
 * Nombre de lignes de texte de taille `taillePx` qu'occupe un bloc (ou un texte) sur `largeurPx` : la hauteur
 * vaut ce nombre × taille × interligne. Une formule compte une ligne par ligne de formule, à 1,15 × taille.
 */
export function estimerLignes(bloc: BlocEnSavoirPlus | string, largeurPx: number, taillePx: number): number {
  if (typeof bloc === 'string') return lignesTexte(bloc, largeurPx, taillePx);
  switch (bloc.type) {
    case 'paragraphe':
    case 'intertitre':
      return lignesTexte(bloc.texte, largeurPx, taillePx);
    case 'liste':
      return bloc.items.reduce((s, i) => s + lignesTexte(texteElement(i), largeurPx - RETRAIT_LISTE, taillePx), 0);
    case 'formule': {
      // Une ligne de formule trop longue se replie (entre ses termes seulement).
      const tailleFormule = TAILLE_FORMULE * taillePx;
      const lignes = bloc.texte.split('\n').reduce((s, l) => s + Math.max(1, lignesTexte(l, largeurPx, tailleFormule)), 0);
      return lignes * TAILLE_FORMULE;
    }
  }
}

function hauteur(bloc: BlocEnSavoirPlus | string, largeurPx: number): number {
  return estimerLignes(bloc, largeurPx, TAILLE) * TAILLE * INTERLIGNE;
}

/** Hauteur d'une suite de blocs empilés, écarts compris. */
function hauteurPile(blocs: (BlocEnSavoirPlus | string)[], largeurPx: number): number {
  if (blocs.length === 0) return 0;
  return blocs.reduce((s, b) => s + hauteur(b, largeurPx), 0) + ECART * (blocs.length - 1);
}

/** Hauteur d'une suite de blocs empilés sur `largeurPx`, écarts compris (celle que comptent les rendus). */
export const hauteurBlocs = hauteurPile;

// ——— Images : taille sur la diapositive, étiquettes, légende ———

type Etiquette = NonNullable<ImageLecon['etiquettes']>[number];

/** Proportions d'une image : celles du fichier si on les connaît, sinon 4:3 (comme le cadre « à générer »). */
function ratioImage(image: ImageLecon, ratios: RatiosImages): number {
  return ('fichier' in image ? ratios(image.fichier) : undefined) ?? RATIO_DEFAUT;
}

/** Image réduite pour tenir dans `largeurMax` × `hauteurMax` en gardant ses proportions. */
export function tailleImage(ratio: number, largeurMax: number, hauteurMax: number): { largeur: number; hauteur: number } {
  const hauteur = Math.min(largeurMax / ratio, hauteurMax);
  return { largeur: hauteur * ratio, hauteur };
}

/** Taille d'une étiquette (texte posé sur une image de `largeurImage` px) : au plus 60 % de l'image, puis à la ligne. */
export function tailleEtiquette(texte: string, largeurImage: number): { largeur: number; hauteur: number } {
  const naturelle = [...texte].length * CHASSE * TAILLE_MIN + 2 * MARGE_ETIQUETTE.x;
  const largeur = Math.min(naturelle, 0.6 * largeurImage);
  const lignes = Math.max(1, Math.ceil(naturelle / largeur));
  return { largeur, hauteur: lignes * TAILLE_MIN * INTERLIGNE_ETIQUETTE + 2 * MARGE_ETIQUETTE.y };
}

/**
 * Boîtes des étiquettes sur une image de `largeur` × `hauteur` px : le point (x %, y %) de l'étiquette suit sa
 * position, comme en CSS (translate(-x %, -y %)) ; à 0 % elle part du bord gauche, à 100 % elle finit au bord droit.
 */
export function boitesEtiquettes(etiquettes: Etiquette[], largeur: number, hauteur: number): Boite[] {
  return etiquettes.map((e) => {
    const t = tailleEtiquette(e.texte, largeur);
    const left = (largeur * e.x) / 100 - (t.largeur * e.x) / 100;
    const top = (hauteur * e.y) / 100 - (t.hauteur * e.y) / 100;
    return { left, top, right: left + t.largeur, bottom: top + t.hauteur };
  });
}

/**
 * Règle du site (src/scripts/etiquettes.ts), appliquée à la taille de l'image sur la diapositive : repères
 * numérotés au-delà de cinq étiquettes, ou quand deux étiquettes se recouvriraient ; sinon les textes.
 */
export function etiquettesNumerotees(etiquettes: Etiquette[], largeur: number, hauteur: number): boolean {
  if (etiquettes.length > MAX_ETIQUETTES) return true;
  if (etiquettes.length < 2) return false;
  return seChevauchent(boitesEtiquettes(etiquettes, largeur, hauteur));
}

/**
 * Légende des repères sur `largeur` px : chaque élément a son numéro dans une colonne de `retraitLegende` px
 * puis son texte ; les éléments se lisent ligne par ligne (1 2 / 3 4…). Deux colonnes seulement si la
 * légende est alors moins haute.
 */
export function dispositionLegende(textes: string[], largeur: number): { colonnes: number; hauteur: number } {
  const mesurer = (colonnes: number) => {
    const largeurTexte = (largeur - (colonnes - 1) * ECART_LEGENDE) / colonnes - retraitLegende(textes.length);
    let lignes = 0;
    for (let i = 0; i < textes.length; i += colonnes) {
      lignes += Math.max(...textes.slice(i, i + colonnes).map((t) => lignesTexte(t, largeurTexte, TAILLE_MIN)));
    }
    return { colonnes, hauteur: lignes * TAILLE_MIN * INTERLIGNE };
  };
  const une = mesurer(1);
  const deux = mesurer(2);
  return textes.length > 1 && deux.hauteur < une.hauteur ? deux : une;
}

/** Hauteur de la légende d'une image (0 sans repères numérotés). */
export function hauteurLegende(image: ImageLecon, miseEnPage: MiseEnPageImage | undefined, largeur: number): number {
  if (!miseEnPage?.etiquettesNumerotees) return 0;
  return dispositionLegende((image.etiquettes ?? []).map((e) => e.texte), largeur).hauteur;
}

/** Texte du crédit d'une image, comme ImageCarte.astro et le PowerPoint le posent (le libellé d'une image générée est court). */
function texteCredit(image: ImageLecon): string | undefined {
  if (!('credit' in image) || image.credit === 'originale') return undefined;
  return image.credit === 'generee' ? 'Image générée' : `${image.credit.auteur} — ${image.credit.licence}`;
}

/**
 * Hauteur du crédit sous une image de `largeur` px (0 sans crédit) : 4 px d'écart et autant de lignes de petit
 * texte qu'il en faut à cette largeur ; un crédit long passe sur deux lignes sous une image étroite.
 */
export function hauteurCredit(image: ImageLecon, largeur: number): number {
  const texte = texteCredit(image);
  if (texte === undefined) return 0;
  return Math.ceil(4 + Math.max(1, lignesTexte(texte, largeur, TAILLE_MIN)) * TAILLE_MIN * INTERLIGNE);
}

/** Image réduite pour tenir, crédit compris (mesuré à la largeur de l'image), dans `largeurMax` × `hauteurMax`. */
export function tailleAvecCredit(image: ImageLecon, ratio: number, largeurMax: number, hauteurMax: number): { largeur: number; hauteur: number } {
  let taille = tailleImage(ratio, largeurMax, hauteurMax - hauteurCredit(image, largeurMax));
  // Plus étroite, l'image peut faire passer le crédit à la ligne : on la réduit d'autant.
  for (let i = 0; i < 3; i++) {
    const credit = hauteurCredit(image, taille.largeur);
    if (taille.hauteur + credit <= hauteurMax + 0.5) break;
    taille = tailleImage(ratio, largeurMax, hauteurMax - credit);
  }
  return taille;
}

function decider(image: ImageLecon, largeur: number, hauteur: number, largeurLegende: number): MiseEnPageImage {
  const etiquettes = image.etiquettes ?? [];
  const numerotees = etiquettesNumerotees(etiquettes, largeur, hauteur);
  const colonnes = numerotees ? dispositionLegende(etiquettes.map((e) => e.texte), largeurLegende).colonnes : 1;
  return { etiquettesNumerotees: numerotees, colonnesLegende: colonnes };
}

/** Image en colonne (carte, réponse) : la largeur de la colonne, la hauteur de la zone moins le crédit. */
function miseEnPageColonne(image: ImageLecon, largeurColonne: number, ratios: RatiosImages): MiseEnPageImage {
  const { largeur, hauteur } = tailleAvecCredit(image, ratioImage(image, ratios), largeurColonne, ZONE_HAUTEUR);
  return decider(image, largeur, hauteur, largeurColonne);
}

/** Image d'un détail empilée après le premier bloc : hauteur fixe, crédit compris, légende à droite. */
function miseEnPagePile(image: ImageLecon, ratios: RatiosImages): MiseEnPageImage {
  const ratio = ratioImage(image, ratios);
  const { largeur, hauteur } = tailleAvecCredit(image, ratio, ZONE_LARGEUR, HAUTEUR_IMAGE_DETAIL);
  return decider(image, largeur, hauteur, ZONE_LARGEUR - largeur - ECART_COLONNES);
}

/**
 * Image d'un détail à droite du texte : au plus `LARGEUR_IMAGE_COTE` de large et la hauteur disponible, crédit
 * et légende (dessous) compris. Renvoie aussi la hauteur de la boîte entière.
 */
function imageCote(
  image: ImageLecon,
  ratios: RatiosImages,
  largeurMax = LARGEUR_IMAGE_COTE,
): { cote: Omit<DetailCote, 'blocs'>; boite: number; miseEnPage: MiseEnPageImage } {
  const ratio = ratioImage(image, ratios);
  const textes = (image.etiquettes ?? []).map((e) => e.texte);
  let { largeur, hauteur } = tailleAvecCredit(image, ratio, largeurMax, DISPONIBLE_DETAIL);
  const miseEnPage = decider(image, largeur, hauteur, largeur);
  const legendeA = (l: number) => (miseEnPage.etiquettesNumerotees ? ESPACE_LEGENDE + dispositionLegende(textes, l).hauteur : 0);
  // Légende et crédit se mettent sous l'image, à sa largeur (plus étroite, ils peuvent prendre une ligne de
  // plus) : l'image rétrécit pour leur laisser la place.
  for (let i = 0; i < 4; i++) {
    const dessous = legendeA(largeur) + hauteurCredit(image, largeur);
    if (hauteur + dessous <= DISPONIBLE_DETAIL) break;
    ({ largeur, hauteur } = tailleImage(ratio, largeurMax, DISPONIBLE_DETAIL - dessous));
  }
  largeur = Math.floor(largeur);
  const cote = { largeur, hauteur: largeur / ratio };
  if (miseEnPage.etiquettesNumerotees) miseEnPage.colonnesLegende = dispositionLegende(textes, largeur).colonnes;
  return { cote, boite: cote.hauteur + legendeA(largeur) + hauteurCredit(image, largeur), miseEnPage };
}

// ——— Répartition des « en savoir plus » ———

/** Hauteur disponible sous l'en-tête d'une diapositive de détail. */
const DISPONIBLE_DETAIL = ZONE_HAUTEUR - ENTETE - JAMBAGE;
/** Une diapositive « suite » contient au moins le quart de cette hauteur (sinon elle est fusionnée ou rééquilibrée). */
const QUART = 1 / 4;

/** Phrases d'un paragraphe (coupure après . ! ? … suivis d'une espace ordinaire). */
function phrases(texte: string): string[] {
  return texte.split(/(?<=[.!?…»])[ \t]+(?=\S)/).filter(Boolean);
}

/** Regroupe des morceaux dans l'ordre, chaque groupe sous `limite` (un morceau seul trop long reste seul). */
function grouper<T>(morceaux: T[], mesure: (groupe: T[]) => number, limite: number): T[][] {
  const groupes: T[][] = [];
  let courant: T[] = [];
  for (const m of morceaux) {
    if (courant.length > 0 && mesure([...courant, m]) > limite) {
      groupes.push(courant);
      courant = [];
    }
    courant.push(m);
  }
  if (courant.length > 0) groupes.push(courant);
  return groupes;
}

/**
 * Pas de groupe « suite » presque vide : un groupe (après le premier) qui mesure moins du quart de `limite`
 * est fusionné avec le précédent s'ils tiennent ensemble, sinon il reçoit les derniers éléments du précédent
 * tant qu'il reste sous le quart et que tout tient. `mesure(groupe, dernier)` : hauteur du groupe, selon qu'il
 * est le dernier (qui peut porter davantage, comme la formule d'une carte).
 */
function equilibrer<T>(groupes: T[][], mesure: (groupe: T[], dernier: boolean) => number, limite: number): T[][] {
  const g = groupes.map((x) => [...x]);
  const h = (i: number, groupe = g[i]!) => mesure(groupe, i === g.length - 1);
  for (let i = 1; i < g.length; i++) {
    if (h(i) >= limite * QUART) continue;
    const fusion = [...g[i - 1]!, ...g[i]!];
    // Fusionnés, ils prennent la place du second (dernier s'il l'était).
    if (mesure(fusion, i === g.length - 1) <= limite) {
      g.splice(i - 1, 2, fusion);
      i--;
      continue;
    }
    while (h(i) < limite * QUART && g[i - 1]!.length > 1) {
      const suivant = [g[i - 1]![g[i - 1]!.length - 1]!, ...g[i]!];
      if (h(i, suivant) > limite) break;
      g[i - 1]!.pop();
      g[i] = suivant;
    }
  }
  return g;
}

/**
 * Coupe un bloc trop haut pour `limite` : un paragraphe entre phrases (une phrase trop longue seule entre
 * mots), une liste entre éléments. Une formule ou un intertitre ne se coupent jamais.
 */
function decouper(bloc: BlocEnSavoirPlus, limite: number, largeur = ZONE_LARGEUR): BlocEnSavoirPlus[] {
  if (hauteur(bloc, largeur) <= limite) return [bloc];
  if (bloc.type === 'liste') {
    return grouper(bloc.items, (items) => hauteur({ type: 'liste', items }, largeur), limite).map((items) => ({
      type: 'liste',
      items,
    }));
  }
  if (bloc.type !== 'paragraphe') return [bloc];
  const mesure = (morceaux: string[]) => hauteur(morceaux.join(' '), largeur);
  const morceaux = phrases(bloc.texte).flatMap((p) => (mesure([p]) <= limite ? [p] : grouper(mots(p), mesure, limite).map((g) => g.join(' '))));
  return grouper(morceaux, mesure, limite).map((g) => ({ type: 'paragraphe', texte: g.join(' ') }));
}

/** Un morceau de détail et le bloc d'origine dont il vient (pour recoller deux morceaux d'un même bloc). */
type Morceau = { bloc: BlocEnSavoirPlus; origine: number };

/** Ajoute `debut` devant `page`, en recollant deux morceaux d'un même paragraphe ou d'une même liste. */
function devant(debut: Morceau, page: Morceau[]): Morceau[] {
  const [premier, ...reste] = page;
  if (premier && premier.origine === debut.origine) {
    const a = debut.bloc;
    const b = premier.bloc;
    if (a.type === 'paragraphe' && b.type === 'paragraphe') return [{ origine: debut.origine, bloc: { type: 'paragraphe', texte: `${a.texte} ${b.texte}` } }, ...reste];
    if (a.type === 'liste' && b.type === 'liste') return [{ origine: debut.origine, bloc: { type: 'liste', items: [...a.items, ...b.items] } }, ...reste];
  }
  return [debut, ...page];
}

/** Ôte la fin d'une page : la dernière phrase d'un paragraphe, le dernier élément d'une liste, sinon le bloc. */
function oterFin(page: Morceau[]): [Morceau[], Morceau] {
  const dernier = page[page.length - 1]!;
  const avant = page.slice(0, -1);
  const b = dernier.bloc;
  const o = dernier.origine;
  if (b.type === 'paragraphe') {
    const ps = phrases(b.texte);
    if (ps.length > 1) return [[...avant, { origine: o, bloc: { type: 'paragraphe', texte: ps.slice(0, -1).join(' ') } }], { origine: o, bloc: { type: 'paragraphe', texte: ps[ps.length - 1]! } }];
  }
  if (b.type === 'liste' && b.items.length > 1) {
    return [[...avant, { origine: o, bloc: { type: 'liste', items: b.items.slice(0, -1) } }], { origine: o, bloc: { type: 'liste', items: b.items.slice(-1) } }];
  }
  return [avant, dernier];
}

/** Disposition de la première diapositive d'un détail avec image. */
type PremiereDetail =
  | { mode: 'sans' }
  | { mode: 'pile'; place: number; miseEnPage: MiseEnPageImage }
  | { mode: 'cote'; largeurTexte: number; boite: number; texteMax: number; cote: Omit<DetailCote, 'blocs'>; miseEnPage: MiseEnPageImage };

/** Hauteur d'une page dont les `n` premiers blocs sont à côté de l'image, les autres dessous, pleine largeur. */
function hauteurCote(blocs: BlocEnSavoirPlus[], n: number, largeurTexte: number, boite: number): number {
  const dessous = blocs.slice(n);
  return Math.max(boite, hauteurPile(blocs.slice(0, n), largeurTexte)) + (dessous.length > 0 ? ECART + hauteurPile(dessous, ZONE_LARGEUR) : 0);
}

/**
 * Nombre de blocs à côté de l'image : le premier (avec le suivant si c'est un intertitre), puis autant qu'il
 * faut pour la page la moins haute (à hauteur égale, le plus possible à côté de l'image) ; jamais un
 * intertitre en dernier. 0 si le premier dépasse `texteMax`.
 */
function blocsACote(blocs: BlocEnSavoirPlus[], p: Extract<PremiereDetail, { mode: 'cote' }>): number {
  const minimum = blocs[0]?.type === 'intertitre' ? 2 : 1;
  if (blocs.length < minimum || hauteurPile(blocs.slice(0, minimum), p.largeurTexte) > p.texteMax) return 0;
  let meilleur = minimum;
  for (let n = minimum + 1; n <= blocs.length; n++) {
    if (blocs[n - 1]!.type === 'intertitre') continue;
    if (hauteurCote(blocs, n, p.largeurTexte, p.boite) <= hauteurCote(blocs, meilleur, p.largeurTexte, p.boite)) meilleur = n;
  }
  return meilleur;
}

/** Hauteur du contenu d'une page de détail (sous l'en-tête) ; la première suit la disposition de l'image. */
function hauteurPage(blocs: BlocEnSavoirPlus[], p: PremiereDetail): number {
  if (p.mode === 'sans') return hauteurPile(blocs, ZONE_LARGEUR);
  if (p.mode === 'pile') return hauteurPile(blocs, ZONE_LARGEUR) + (blocs.length > 0 ? p.place : 0);
  const n = blocsACote(blocs, p);
  return n === 0 ? Infinity : hauteurCote(blocs, n, p.largeurTexte, p.boite);
}

/**
 * Hauteur du contenu d'une diapositive de détail sous son en-tête, telle que les rendus la posent : blocs
 * empilés, image empilée après le premier bloc, ou image à droite des premiers blocs.
 */
export function hauteurContenuDetail(d: Extract<Diapositive, { type: 'detail' }>): number {
  if (d.cote) {
    const credit = d.image ? hauteurCredit(d.image, d.cote.largeur) : 0;
    const legende = d.image ? hauteurLegende(d.image, d.miseEnPage, d.cote.largeur) : 0;
    const boite = d.cote.hauteur + (legende > 0 ? ESPACE_LEGENDE + legende : 0) + credit;
    return hauteurCote(d.blocs, d.cote.blocs, ZONE_LARGEUR - ECART_COLONNES - d.cote.largeur, boite);
  }
  return hauteurPile(d.blocs, ZONE_LARGEUR) + (d.image ? HAUTEUR_IMAGE_DETAIL + ECART : 0);
}

/** Pages d'un détail, la première disposée selon `premiere`. */
type Repartition = { pages: BlocEnSavoirPlus[][]; premiere: PremiereDetail };

/**
 * Répartit les blocs d'un détail en pages. Avec une image : à droite des premiers blocs si le premier est
 * court (un intertitre compte avec le bloc qu'il annonce) ; sinon encore à droite, d'un texte plus haut qu'elle,
 * s'il tient sur la diapositive ; en dernier recours, après le premier bloc. Quand une image un peu
 * plus petite (jusqu'au tiers de la diapositive) fait tenir tout le détail sur une diapositive, elle l'emporte.
 */
function repartirDetail(blocs: BlocEnSavoirPlus[], image: ImageLecon | undefined, ratios: RatiosImages): Repartition {
  if (!image) return repartir(blocs, { mode: 'sans' });
  const tete = blocs[0]?.type === 'intertitre' ? blocs.slice(0, 2) : blocs.slice(0, 1);
  const essais: PremiereDetail[] = [];
  const hauts: PremiereDetail[] = [];
  for (let l = LARGEUR_IMAGE_COTE; l >= LARGEUR_IMAGE_REDUITE; l -= 25) {
    const c = imageCote(image, ratios, l);
    const cote: PremiereDetail = {
      mode: 'cote',
      largeurTexte: ZONE_LARGEUR - ECART_COLONNES - c.cote.largeur,
      boite: c.boite,
      texteMax: c.boite,
      cote: c.cote,
      miseEnPage: c.miseEnPage,
    };
    if (c.boite > DISPONIBLE_DETAIL) continue;
    const haut: PremiereDetail = { ...cote, texteMax: DISPONIBLE_DETAIL };
    if (blocsACote(tete, cote) > 0) essais.push(cote);
    else if (blocsACote(tete, haut) > 0) hauts.push(haut);
  }
  if (essais.length === 0) essais.push(...hauts);
  if (essais.length === 0) return repartir(blocs, { mode: 'pile', place: HAUTEUR_IMAGE_DETAIL + ECART, miseEnPage: miseEnPagePile(image, ratios) });
  const premier = repartir(blocs, essais[0]!);
  if (premier.pages.length === 1) return premier;
  for (const e of essais.slice(1)) {
    const r = repartir(blocs, e);
    if (r.pages.length === 1) return r;
  }
  return premier;
}

/**
 * Répartition gloutonne, puis pas de « suite » presque vide : une suite sous le quart de la hauteur est
 * fusionnée avec la précédente si elles tiennent ensemble ; sinon la fin de la précédente passe sur la suite
 * (blocs entiers, intertitre compris, tant que la suite reste la moins haute des deux ; phrase par phrase ou
 * élément par élément s'il le faut pour atteindre le quart).
 */
function repartir(blocs: BlocEnSavoirPlus[], premiere: PremiereDetail): Repartition {
  const placeImage = premiere.mode === 'pile' ? premiere.place : 0;

  // Le premier bloc doit tenir avec l'image empilée ; les autres, seuls sur une page.
  const morceaux: Morceau[] = blocs.flatMap((b, i) => {
    if (i > 0 || placeImage === 0) return decouper(b, DISPONIBLE_DETAIL).map((bloc) => ({ bloc, origine: i }));
    const [tete, ...reste] = decouper(b, DISPONIBLE_DETAIL - placeImage);
    return [tete!, ...reste.flatMap((r) => decouper(r, DISPONIBLE_DETAIL))].map((bloc) => ({ bloc, origine: i }));
  });

  const hauteurDe = (page: Morceau[], i: number) => hauteurPage(page.map((m) => m.bloc), i === 0 ? premiere : { mode: 'sans' });
  const tient = (page: Morceau[], i: number) => page.length > 0 && hauteurDe(page, i) <= DISPONIBLE_DETAIL;

  const pages: Morceau[][] = [];
  let page: Morceau[] = [];
  for (const m of morceaux) {
    if (page.length > 0 && !tient([...page, m], pages.length)) {
      // Un intertitre ne reste pas seul en bas de page : il passe avec le bloc qu'il annonce.
      const report: Morceau[] = [];
      while (page.length > 1 && page[page.length - 1]!.bloc.type === 'intertitre') report.unshift(page.pop()!);
      pages.push(page);
      page = report;
      if (page.length > 0 && !tient([...page, m], pages.length)) {
        pages.push(page);
        page = [];
      }
    }
    page.push(m);
  }
  if (page.length > 0) pages.push(page);

  const quart = DISPONIBLE_DETAIL * QUART;
  for (let i = 1; i < pages.length; i++) {
    if (hauteurDe(pages[i]!, i) >= quart) continue;
    const precedente = pages[i - 1]!;
    const fusionnee = [...precedente.slice(0, -1), ...devant(precedente[precedente.length - 1]!, pages[i]!)];
    if (tient(fusionnee, i - 1)) {
      pages.splice(i - 1, 2, fusionnee);
      i--;
      continue;
    }
    for (;;) {
      const avant = pages[i - 1]!;
      const suite = pages[i]!;
      const courte = hauteurDe(suite, i) < quart;
      // Le dernier bloc entier, avec l'intertitre qui l'annonce.
      let n = 1;
      while (n < avant.length && avant[avant.length - n - 1]!.bloc.type === 'intertitre') n++;
      const entier = { reste: avant.slice(0, -n), suite: avant.slice(-n).reduceRight((acc, m) => devant(m, acc), suite) };
      const equilibre = (c: { reste: Morceau[]; suite: Morceau[] }) =>
        tient(c.reste, i - 1) && tient(c.suite, i) && (courte || hauteurDe(c.suite, i) <= hauteurDe(c.reste, i - 1));
      let choix = equilibre(entier) ? entier : undefined;
      if (!choix && courte) {
        // Sinon, la dernière phrase ou le dernier élément (l'intertitre qui le précède suit aussi).
        let [reste, fin] = oterFin(avant);
        let nouvelle = devant(fin, suite);
        while (reste.length > 0 && reste[reste.length - 1]!.bloc.type === 'intertitre') {
          nouvelle = [reste[reste.length - 1]!, ...nouvelle];
          reste = reste.slice(0, -1);
        }
        if (tient(reste, i - 1) && tient(nouvelle, i)) choix = { reste, suite: nouvelle };
      }
      if (!choix) break;
      pages[i - 1] = choix.reste;
      pages[i] = choix.suite;
    }
  }
  return { pages: pages.map((p) => p.map((m) => m.bloc)), premiere };
}

// ——— Cartes trop longues ———

/** Phrases analysées en liste « Le petit chat : sujet » (les exports ne les dessinent pas). */
function analysesEnPoints(analyse: string | string[] | undefined): string[] {
  return analyse === undefined ? [] : [analyse].flat().flatMap(analyseEnPoints);
}

/** Points d'une carte dans les exports : ses points, puis ses phrases analysées en liste. */
export function pointsCarte(carte: CarteLecon): string[] {
  return [...(carte.points ?? []), ...analysesEnPoints(carte.analyse)];
}

/** Hauteur du texte d'une carte (phrases, points, formule) sur une colonne de `largeurPx`. */
function hauteurTexteCarte(carte: CarteLecon, largeurPx: number, avecSuite: boolean): number {
  const blocs: BlocEnSavoirPlus[] = (carte.phrases ?? []).map((texte) => ({ type: 'paragraphe', texte }));
  if (avecSuite) {
    const points = pointsCarte(carte);
    if (points.length) blocs.push({ type: 'liste', items: points.map((texte) => ({ texte })) });
    if (carte.formule) blocs.push({ type: 'formule', texte: carte.formule });
  }
  // Réserver la hauteur du numérateur et du dénominateur en plus de la ligne de base.
  const supplement = avecSuite && carte.formuleTex ? 2 * TAILLE : 0;
  return ENTETE + (blocs.length > 0 ? ECART : 0) + hauteurPile(blocs, largeurPx) + supplement;
}

/** Largeur de la colonne de texte d'une carte, selon son image (pleine largeur sans image). */
export function largeurTexteCarte(avecImage: boolean, imageReduite: boolean): number {
  if (!avecImage) return ZONE_LARGEUR;
  return ZONE_LARGEUR - ECART_COLONNES - (imageReduite ? LARGEUR_IMAGE_REDUITE : LARGEUR_IMAGE);
}

/** Diapositives « suite-carte » : les points regroupés page par page, la formule à la fin (jamais seule). */
function suitesCarte(carte: CarteLecon, rang: number): Diapositive[] {
  const disponible = ZONE_HAUTEUR - ENTETE - ECART - JAMBAGE;
  const liste = (points: string[]) => (points.length > 0 ? hauteur({ type: 'liste', items: points.map((texte) => ({ texte })) }, ZONE_LARGEUR) : 0);
  const formule = carte.formule ? hauteur({ type: 'formule', texte: carte.formule }, ZONE_LARGEUR) + (carte.formuleTex ? 2 * TAILLE : 0) : 0;
  const points = pointsCarte(carte);
  let groupes = points.length ? grouper(points, liste, disponible) : [];
  // La formule va sur le dernier groupe s'il la contient, sinon sur une page à elle, que l'équilibrage remplit.
  const avecFormule = (points: string[]) => liste(points) + (points.length > 0 ? ECART : 0) + formule;
  if (carte.formule && (groupes.length === 0 || avecFormule(groupes[groupes.length - 1]!) > disponible)) groupes.push([]);
  groupes = equilibrer(groupes, (g, dernier) => (carte.formule && dernier ? avecFormule(g) : liste(g)), disponible);
  return groupes.map((points, i) => ({
    type: 'suite-carte',
    carte,
    rang,
    ...(points.length > 0 ? { points } : {}),
    ...(carte.formule && i === groupes.length - 1 ? { formule: carte.formule } : {}),
  }));
}

function pagesCarte(carte: CarteLecon, rang: number, total: number, ratios: RatiosImages): Diapositive[] {
  const avecImage = carte.image !== undefined;
  const tient = (reduite: boolean) => hauteurTexteCarte(carte, largeurTexteCarte(avecImage, reduite), true) <= ZONE_HAUTEUR;
  const notes = carte.notes !== undefined ? { notes: carte.notes } : {};
  const image = (reduite: boolean) =>
    carte.image ? { miseEnPage: miseEnPageColonne(carte.image, reduite ? LARGEUR_IMAGE_REDUITE : LARGEUR_IMAGE, ratios) } : {};
  const sorties: Diapositive[] = [];
  if (tient(false)) {
    sorties.push({ type: 'carte', carte, rang, total, imageReduite: false, partie: 'entiere', ...image(false), ...notes });
  } else if (avecImage && tient(true)) {
    sorties.push({ type: 'carte', carte, rang, total, imageReduite: true, partie: 'entiere', ...image(true), ...notes });
  } else {
    // Le même schéma reste visible quand l'explication se poursuit sur une autre diapositive.
    // Les coupures privilégient les paragraphes, puis les phrases d'un paragraphe trop long.
    const largeur = largeurTexteCarte(avecImage, true);
    const limite = ZONE_HAUTEUR - ENTETE - ECART - JAMBAGE;
    const mesure = (groupe: string[]) => hauteurPile(groupe, largeur);
    const paragraphes = (carte.phrases ?? []).flatMap((texte) =>
      decouper({ type: 'paragraphe', texte }, limite, largeur).flatMap((bloc) => bloc.type === 'paragraphe' ? [bloc.texte] : []),
    );
    const groupes = equilibrer(grouper(paragraphes, mesure, limite), mesure, limite);
    if (!groupes.length) groupes.push([]);
    for (const [i, phrases] of groupes.entries()) {
      const extrait = groupes.length === 1 ? carte : { ...carte, phrases };
      const reduite = avecImage && hauteurTexteCarte(extrait, largeurTexteCarte(true, false), false) > ZONE_HAUTEUR;
      sorties.push({ type: 'carte', carte: extrait, rang, total, imageReduite: reduite, partie: 'debut', ...image(reduite), ...(i === 0 ? notes : {}) });
    }
    sorties.push(...suitesCarte(carte, rang));
  }
  return sorties;
}

function diapositivesCarte(carte: CarteLecon, rang: number, total: number, ratios: RatiosImages): Diapositive[] {
  const sorties = pagesCarte(carte, rang, total, ratios);
  // Même rang et même moteur de pagination dans le diaporama, le PDF et le PowerPoint.
  if (carte.exemple) {
    const { titre, phrases, image } = carte.exemple;
    const cas = { motCle: titre, image, phrases: phrases.slice(0, 1), points: phrases.slice(1) };
    const pages = pagesCarte(cas, rang, total, ratios);
    if (carte.exemple.avant) {
      for (const page of pages) if (page.type === 'carte') page.situation = true;
      sorties.unshift(...pages);
    }
    else sorties.push(...pages);
  }
  // Chaque schéma ouvre une diapositive avec le texte qui l'introduit.
  if (carte.enSavoirPlus) for (const [rangSegment, { blocs: blocsSegment, image: img }] of segmentsEnSavoirPlus<ImageLecon>(carte).entries()) {
    const { pages, premiere } = repartirDetail(blocsSegment, img, ratios);
    pages.forEach((blocs, i) => {
      let image = {};
      if (i === 0 && img && premiere.mode === 'cote') {
        image = { image: img, miseEnPage: premiere.miseEnPage, cote: { blocs: blocsACote(blocs, premiere), ...premiere.cote } };
      } else if (i === 0 && img && premiere.mode === 'pile') {
        image = { image: img, miseEnPage: premiere.miseEnPage };
      }
      sorties.push({ type: 'detail', carte, rang, blocs, suite: rangSegment > 0 || i > 0, ...image });
    });
  }
  return sorties;
}

// ——— Sources ———

/** Sources groupées page par page : titre (hauteur d'un en-tête) puis liste en `TAILLE_MIN`, une source jamais coupée. */
function pagesSources(sources: Source[]): Source[][] {
  const mesure = (groupe: Source[]) =>
    groupe.reduce((s, src) => s + lignesTexte(src.libelle, ZONE_LARGEUR - RETRAIT_LISTE, TAILLE_MIN), 0) * TAILLE_MIN * INTERLIGNE;
  const limite = ZONE_HAUTEUR - ENTETE - JAMBAGE;
  return sources.length > 0 ? equilibrer(grouper(sources, mesure, limite), mesure, limite) : [[]];
}

// ——— Vue d'ensemble ———

/**
 * Colonnes de la vue d'ensemble d'un chapitre. Frise : une par période, trois au plus, pour ne jamais couper
 * un mot ni laisser une colonne vide. Mosaïque : deux jusqu'à quatre cartes (une seule carte : une colonne),
 * trois au-delà.
 */
export function colonnesEnsemble(chapitre: Chapitre): number {
  if (chapitre.ensemble?.type === 'frise') return Math.min(3, chapitre.ensemble.periodes.length);
  const n = chapitre.cartes.length;
  return n <= 4 ? Math.min(2, n) : 3;
}

// ——— Plan complet ———

/**
 * Plan de diapositives d'une version de leçon (`lecon` est déjà la version dans la langue `langue`).
 * `ratios` donne les proportions des images (place des étiquettes, image d'un détail à côté du texte) ;
 * sans elles, les images sont supposées en 4:3.
 */
export function planDiapositives(lecon: Lecon, langue: Langue, ratios: RatiosImages = () => undefined): Diapositive[] {
  const plan: Diapositive[] = [
    {
      type: 'titre',
      titre: lecon.titre,
      ...(lecon.illustration ? { image: lecon.illustration, miseEnPage: miseEnPageColonne(lecon.illustration, LARGEUR_IMAGE_REDUITE, ratios) } : {}),
      ...(lecon.resume !== undefined ? { resume: lecon.resume } : {}),
      public: libellePublic(lecon.public, langue),
      matiere: lecon.matiereLibelle,
    },
  ];
  function introduire(titre: string, introduction?: string) {
    for (const texte of introduction?.split(/\r?\n\s*\r?\n/) ?? []) {
      for (const bloc of decouper({ type: 'paragraphe', texte }, DISPONIBLE_DETAIL)) {
        if (bloc.type === 'paragraphe') plan.push({ type: 'introduction', titre, texte: bloc.texte });
      }
    }
  }
  introduire(lecon.titre, lecon.introduction);
  lecon.chapitres.forEach((chapitre, ic) => {
    plan.push({ type: 'chapitre', titre: chapitre.titre, numero: ic + 1 });
    introduire(chapitre.titre, chapitre.introduction);
    chapitre.cartes.forEach((carte, i) => plan.push(...diapositivesCarte(carte, i + 1, chapitre.cartes.length, ratios)));
    if (chapitre.ensemble) plan.push({ type: 'ensemble', chapitre, colonnes: colonnesEnsemble(chapitre) });
    if (chapitre.formule) plan.push({ type: 'formule', texte: chapitre.formule });
    chapitre.questions?.forEach((q, i) => {
      const image = q.image ? { image: q.image, miseEnPage: miseEnPageColonne(q.image, LARGEUR_IMAGE, ratios) } : {};
      plan.push({ type: 'question', question: q.question, numero: i + 1 });
      const points = analysesEnPoints(q.analyse);
      plan.push({ type: 'reponse', question: q.question, reponse: q.reponse, ...(points.length ? { points } : {}), numero: i + 1, ...image });
    });
  });
  pagesSources(lecon.sources).forEach((sources, i) => plan.push({ type: 'sources', sources, suite: i > 0 }));
  return plan;
}
