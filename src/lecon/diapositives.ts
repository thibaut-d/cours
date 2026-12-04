// Plan de diapositives d'une leçon : la liste ordonnée des diapositives, commune au diaporama, au PDF et au
// PowerPoint. C'est ici, et seulement ici, que se décident l'ordre et la répartition des détails longs et des
// cartes trop longues ; les rendus suivent ce plan sans rien redécouper. Module pur (ni Astro, ni fichiers).
//
// La place se mesure par une estimation déterministe (largeur moyenne d'un caractère, interligne fixe), la
// même pour les trois rendus. Les rendus doivent reprendre la géométrie exportée ici (zones, largeurs d'image,
// en-têtes, écarts) pour que l'estimation reste valable.

import { libellePublic } from './publics';
import type { Lecon } from './schema';
import type { Langue } from './versions';
import { blocsEnSavoirPlus, type BlocEnSavoirPlus } from '../lib/en-savoir-plus';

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
/** Écart vertical entre deux blocs, et entre l'image et le texte d'une carte (px). */
export const ECART = Math.round(TAILLE * 0.6);
export const ECART_COLONNES = 40;
/** Image de carte à côté du texte : la moitié de la zone, réduite au plus jusqu'au tiers de la largeur. */
export const LARGEUR_IMAGE = Math.floor((ZONE_LARGEUR - ECART_COLONNES) / 2);
export const LARGEUR_IMAGE_REDUITE = Math.round(LARGEUR / 3);
/** Retrait des éléments d'une liste (px). */
export const RETRAIT_LISTE = Math.round(1.5 * TAILLE);

/** Toute diapositive peut porter les notes de l'orateur (celles de la carte, sur sa première diapositive). */
type AvecNotes = { notes?: string };

export type Diapositive = AvecNotes &
  (
    | { type: 'titre'; titre: string; resume?: string; public: string; matiere: string }
    | { type: 'chapitre'; titre: string; numero: number }
    // `partie: 'debut'` : image, mot-clé et phrases seulement ; les points et la formule sont sur les
    // diapositives « suite-carte » qui suivent.
    | { type: 'carte'; carte: CarteLecon; rang: number; total: number; imageReduite: boolean; partie: 'entiere' | 'debut' }
    | { type: 'suite-carte'; carte: CarteLecon; rang: number; points?: string[]; formule?: string }
    // `image` (première diapositive de détail seulement) se place après le premier bloc, comme sur la fiche.
    | { type: 'detail'; carte: CarteLecon; rang: number; blocs: BlocEnSavoirPlus[]; image?: ImageLecon; suite: boolean }
    | { type: 'ensemble'; chapitre: Chapitre }
    | { type: 'formule'; texte: string }
    // L'image d'une question est sur la diapositive de la réponse seulement (elle pourrait la trahir).
    | { type: 'question'; question: string; numero: number }
    | { type: 'reponse'; question: string; reponse: string; numero: number; image?: ImageLecon }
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

// ——— Répartition des « en savoir plus » ———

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
 * Coupe un bloc trop haut pour `limite` : un paragraphe entre phrases (une phrase trop longue seule entre
 * mots), une liste entre éléments. Une formule ou un intertitre ne se coupent jamais.
 */
function decouper(bloc: BlocEnSavoirPlus, limite: number): BlocEnSavoirPlus[] {
  if (hauteur(bloc, ZONE_LARGEUR) <= limite) return [bloc];
  if (bloc.type === 'liste') {
    return grouper(bloc.items, (items) => hauteur({ type: 'liste', items }, ZONE_LARGEUR), limite).map((items) => ({
      type: 'liste',
      items,
    }));
  }
  if (bloc.type !== 'paragraphe') return [bloc];
  const mesure = (morceaux: string[]) => hauteur(morceaux.join(' '), ZONE_LARGEUR);
  const morceaux = phrases(bloc.texte).flatMap((p) => (mesure([p]) <= limite ? [p] : grouper(mots(p), mesure, limite).map((g) => g.join(' '))));
  return grouper(morceaux, mesure, limite).map((g) => ({ type: 'paragraphe', texte: g.join(' ') }));
}

/** Répartit les blocs d'un détail en pages, l'image (s'il y en a une) après le premier bloc de la première. */
function repartirDetail(blocs: BlocEnSavoirPlus[], avecImage: boolean): BlocEnSavoirPlus[][] {
  const disponible = ZONE_HAUTEUR - ENTETE;
  const placeImage = avecImage ? HAUTEUR_IMAGE_DETAIL + ECART : 0;
  // Le premier bloc doit tenir avec l'image ; les autres, seuls sur une page.
  const morceaux = blocs.flatMap((b, i) => {
    if (i > 0) return decouper(b, disponible);
    const [premier, ...reste] = decouper(b, disponible - placeImage);
    return [premier!, ...reste.flatMap((r) => decouper(r, disponible))];
  });

  const pages: BlocEnSavoirPlus[][] = [];
  let page: BlocEnSavoirPlus[] = [];
  const place = (p: BlocEnSavoirPlus[]) => hauteurPile(p, ZONE_LARGEUR) + (pages.length === 0 && p.length > 0 ? placeImage : 0);
  for (const m of morceaux) {
    if (page.length > 0 && place([...page, m]) > disponible) {
      // Un intertitre ne reste pas seul en bas de page : il passe avec le bloc qu'il annonce.
      const report: BlocEnSavoirPlus[] = [];
      while (page.length > 1 && page[page.length - 1]!.type === 'intertitre') report.unshift(page.pop()!);
      pages.push(page);
      page = report;
      if (page.length > 0 && place([...page, m]) > disponible) {
        pages.push(page);
        page = [];
      }
    }
    page.push(m);
  }
  if (page.length > 0) pages.push(page);
  return pages;
}

// ——— Cartes trop longues ———

/** Hauteur du texte d'une carte (phrases, points, formule) sur une colonne de `largeurPx`. */
function hauteurTexteCarte(carte: CarteLecon, largeurPx: number, avecSuite: boolean): number {
  const blocs: BlocEnSavoirPlus[] = (carte.phrases ?? []).map((texte) => ({ type: 'paragraphe', texte }));
  if (avecSuite) {
    if (carte.points?.length) blocs.push({ type: 'liste', items: carte.points.map((texte) => ({ texte })) });
    if (carte.formule) blocs.push({ type: 'formule', texte: carte.formule });
  }
  return ENTETE + (blocs.length > 0 ? ECART : 0) + hauteurPile(blocs, largeurPx);
}

/** Largeur de la colonne de texte d'une carte, selon son image (pleine largeur sans image). */
export function largeurTexteCarte(avecImage: boolean, imageReduite: boolean): number {
  if (!avecImage) return ZONE_LARGEUR;
  return ZONE_LARGEUR - ECART_COLONNES - (imageReduite ? LARGEUR_IMAGE_REDUITE : LARGEUR_IMAGE);
}

/** Diapositives « suite-carte » : les points regroupés page par page, la formule à la fin. */
function suitesCarte(carte: CarteLecon, rang: number): Diapositive[] {
  const disponible = ZONE_HAUTEUR - ENTETE - ECART;
  const mesure = (points: string[]) => hauteur({ type: 'liste', items: points.map((texte) => ({ texte })) }, ZONE_LARGEUR);
  const groupes = carte.points?.length ? grouper(carte.points, mesure, disponible) : [];
  const suites: Diapositive[] = groupes.map((points) => ({ type: 'suite-carte', carte, rang, points }));
  if (carte.formule) {
    const derniere = suites[suites.length - 1];
    const formule: BlocEnSavoirPlus = { type: 'formule', texte: carte.formule };
    if (derniere?.type === 'suite-carte' && mesure(derniere.points!) + ECART + hauteur(formule, ZONE_LARGEUR) <= disponible) {
      derniere.formule = carte.formule;
    } else {
      suites.push({ type: 'suite-carte', carte, rang, formule: carte.formule });
    }
  }
  return suites;
}

function diapositivesCarte(carte: CarteLecon, rang: number, total: number): Diapositive[] {
  const avecImage = carte.image !== undefined;
  const tient = (reduite: boolean) => hauteurTexteCarte(carte, largeurTexteCarte(avecImage, reduite), true) <= ZONE_HAUTEUR;
  const notes = carte.notes !== undefined ? { notes: carte.notes } : {};
  const sorties: Diapositive[] = [];
  if (tient(false)) {
    sorties.push({ type: 'carte', carte, rang, total, imageReduite: false, partie: 'entiere', ...notes });
  } else if (avecImage && tient(true)) {
    sorties.push({ type: 'carte', carte, rang, total, imageReduite: true, partie: 'entiere', ...notes });
  } else {
    sorties.push({ type: 'carte', carte, rang, total, imageReduite: avecImage, partie: 'debut', ...notes });
    sorties.push(...suitesCarte(carte, rang));
  }
  if (carte.enSavoirPlus) {
    const pages = repartirDetail(blocsEnSavoirPlus(carte.enSavoirPlus), carte.enSavoirPlusImage !== undefined);
    pages.forEach((blocs, i) => {
      const image = i === 0 && carte.enSavoirPlusImage ? { image: carte.enSavoirPlusImage } : {};
      sorties.push({ type: 'detail', carte, rang, blocs, suite: i > 0, ...image });
    });
  }
  return sorties;
}

// ——— Sources ———

/** Sources groupées page par page : titre (hauteur d'un en-tête) puis liste en `TAILLE_MIN`, une source jamais coupée. */
function pagesSources(sources: Source[]): Source[][] {
  const mesure = (groupe: Source[]) =>
    groupe.reduce((s, src) => s + lignesTexte(src.libelle, ZONE_LARGEUR - RETRAIT_LISTE, TAILLE_MIN), 0) * TAILLE_MIN * INTERLIGNE;
  return sources.length > 0 ? grouper(sources, mesure, ZONE_HAUTEUR - ENTETE) : [[]];
}

// ——— Plan complet ———

/** Plan de diapositives d'une version de leçon (`lecon` est déjà la version dans la langue `langue`). */
export function planDiapositives(lecon: Lecon, langue: Langue): Diapositive[] {
  const plan: Diapositive[] = [
    {
      type: 'titre',
      titre: lecon.titre,
      ...(lecon.resume !== undefined ? { resume: lecon.resume } : {}),
      public: libellePublic(lecon.public, langue),
      matiere: lecon.matiereLibelle,
    },
  ];
  lecon.chapitres.forEach((chapitre, ic) => {
    plan.push({ type: 'chapitre', titre: chapitre.titre, numero: ic + 1 });
    chapitre.cartes.forEach((carte, i) => plan.push(...diapositivesCarte(carte, i + 1, chapitre.cartes.length)));
    if (chapitre.ensemble) plan.push({ type: 'ensemble', chapitre });
    if (chapitre.formule) plan.push({ type: 'formule', texte: chapitre.formule });
    chapitre.questions?.forEach((q, i) => {
      const image = q.image ? { image: q.image } : {};
      plan.push({ type: 'question', question: q.question, numero: i + 1 });
      plan.push({ type: 'reponse', question: q.question, reponse: q.reponse, numero: i + 1, ...image });
    });
  });
  pagesSources(lecon.sources).forEach((sources, i) => plan.push({ type: 'sources', sources, suite: i > 0 }));
  return plan;
}
