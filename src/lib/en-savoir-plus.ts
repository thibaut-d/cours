// Découpe le texte replié « en savoir plus » d'une carte en blocs affichables. Blocs séparés par une ligne vide :
// « = … » est une formule (seule sur sa ligne, en grand), « ## … » un petit intertitre, des lignes « - … » une
// liste, le reste un paragraphe (ses retours à la ligne deviennent des espaces). Une formule peut tenir sur
// plusieurs lignes : chacune est affichée telle quelle, avec son indentation relative, et une formule ne se coupe jamais entre parenthèses. Dans une liste, « terme: sens »
// (ou « terme : sens ») sépare un terme court, affiché en gras, de sa définition.

export type ElementListe = { terme?: string; texte: string };

export type BlocEnSavoirPlus =
  | { type: 'paragraphe'; texte: string }
  | { type: 'intertitre'; texte: string }
  | { type: 'formule'; texte: string }
  | { type: 'liste'; items: ElementListe[] };

// Un terme est court (un symbole, un mot, une petite expression) : au-delà, c'est une phrase qui contient un « : ».
const TERME = /^(.{1,30}?)\s?:\s+(.+)$/;

function element(ligne: string): ElementListe {
  const m = ligne.match(TERME);
  return m ? { terme: m[1]!.trim(), texte: m[2]!.trim() } : { texte: ligne };
}

/** Espaces insécables à l'intérieur des parenthèses : une formule ne se coupe qu'entre ses termes. */
function insecablesEntreParentheses(formule: string): string {
  let profondeur = 0;
  let sortie = '';
  for (const c of formule) {
    if (c === '(' || c === '[') profondeur++;
    if (c === ')' || c === ']') profondeur = Math.max(0, profondeur - 1);
    sortie += c === ' ' && profondeur > 0 ? ' ' : c;
  }
  return sortie;
}

/** Repère d'un schéma de `enSavoirPlusImages` : seul entre deux lignes vides, après le bloc qui l'introduit. */
const REPERE = '!image';

/** Une suite de blocs et son schéma, affiché après le bloc d'indice `apres`. */
export type SegmentEnSavoirPlus<T> = { blocs: BlocEnSavoirPlus[]; image?: T; apres: number };

type Detail<T> = {
  enSavoirPlus?: string | undefined;
  enSavoirPlusImage?: T | undefined;
  enSavoirPlusImages?: T[] | undefined;
};

/** Tous les schémas d'un « en savoir plus », dans l'ordre d'affichage. */
export function imagesEnSavoirPlus<T>(carte: Detail<T>): T[] {
  return [...(carte.enSavoirPlusImage ? [carte.enSavoirPlusImage] : []), ...(carte.enSavoirPlusImages ?? [])];
}

/** Défaut de placement des schémas d'une carte, ou `undefined` : un repère par schéma, chacun après un texte. */
export function defautReperes(carte: Detail<unknown>): string | undefined {
  const blocs = blocsEnSavoirPlus(carte.enSavoirPlus ?? '');
  const estRepere = (b: BlocEnSavoirPlus | undefined) => b?.type === 'paragraphe' && b.texte === REPERE;
  const reperes = blocs.filter(estRepere).length;
  const images = carte.enSavoirPlusImages?.length ?? 0;
  if (carte.enSavoirPlusImage && images > 0) return 'enSavoirPlusImage et enSavoirPlusImages ne vont pas ensemble';
  if (reperes !== images) return `${reperes} repère(s) « ${REPERE} » pour ${images} schéma(s) dans enSavoirPlusImages`;
  if (blocs.some((b, i) => estRepere(b) && (i === 0 || blocs[i - 1]!.type === 'intertitre' || estRepere(blocs[i - 1]))))
    return `chaque « ${REPERE} » doit suivre le texte qui l'introduit`;
  return undefined;
}

/**
 * Découpe un « en savoir plus » en segments d'un schéma au plus. Un segment commence au bloc qui introduit son
 * schéma (avec l'intertitre qui l'annonce) ; la fiche les enchaîne, le diaporama les met en page un par un.
 */
export function segmentsEnSavoirPlus<T>(carte: Detail<T>): SegmentEnSavoirPlus<T>[] {
  const blocs = blocsEnSavoirPlus(carte.enSavoirPlus ?? '');
  if (!carte.enSavoirPlusImages?.length) {
    return [{ blocs, apres: 0, ...(carte.enSavoirPlusImage ? { image: carte.enSavoirPlusImage } : {}) }];
  }
  const segments: SegmentEnSavoirPlus<T>[] = [{ blocs: [], apres: 0 }];
  let suivante = 0;
  for (const bloc of blocs) {
    const courant = segments[segments.length - 1]!;
    if (bloc.type !== 'paragraphe' || bloc.texte !== REPERE) {
      courant.blocs.push(bloc);
      continue;
    }
    const tete = courant.blocs.splice(courant.blocs[courant.blocs.length - 2]?.type === 'intertitre' ? -2 : -1);
    segments.push({ blocs: tete, apres: tete.length - 1, image: carte.enSavoirPlusImages[suivante++]! });
  }
  return segments.filter((s) => s.blocs.length > 0);
}

export function blocsEnSavoirPlus(texte: string): BlocEnSavoirPlus[] {
  return texte
    .split(/\r?\n\s*\r?\n/)
    .map((bloc) => bloc.trim())
    .filter((bloc) => bloc.length > 0)
    .map((bloc): BlocEnSavoirPlus => {
      const lignes = bloc.split(/\r?\n/).map((l) => l.trim());
      if (lignes.every((l) => l.startsWith('- '))) return { type: 'liste', items: lignes.map((l) => element(l.slice(2).trim())) };
      if (bloc.startsWith('= ')) {
        // Chaque ligne d'une formule reste une ligne : l'auteur choisit où une longue formule se coupe.
        // Les lignes de suite gardent leur indentation relative (code, JSON) ; seule leur marge commune est retirée.
        const suite = bloc.split(/\r?\n/).slice(1).map((l) => l.trimEnd());
        const marges = suite.filter((l) => l.length > 0).map((l) => l.length - l.trimStart().length);
        const marge = marges.length > 0 ? Math.min(...marges) : 0;
        const texteFormule = [lignes[0]!.slice(2).trim(), ...suite.map((l) => l.slice(marge))]
          .map(insecablesEntreParentheses)
          .join('\n');
        return { type: 'formule', texte: texteFormule };
      }
      if (lignes.length === 1 && bloc.startsWith('## ')) return { type: 'intertitre', texte: bloc.slice(3).trim() };
      return { type: 'paragraphe', texte: lignes.join(' ') };
    });
}
