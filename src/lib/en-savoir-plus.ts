// Découpe le texte replié « en savoir plus » d'une carte en blocs affichables. Blocs séparés par une ligne vide :
// « = … » est une formule (seule sur sa ligne, en grand), des lignes « - … » une liste, le reste un paragraphe
// (ses retours à la ligne deviennent des espaces). Un texte d'un seul bloc reste un paragraphe.

export type BlocEnSavoirPlus =
  | { type: 'paragraphe'; texte: string }
  | { type: 'formule'; texte: string }
  | { type: 'liste'; items: string[] };

export function blocsEnSavoirPlus(texte: string): BlocEnSavoirPlus[] {
  return texte
    .split(/\r?\n\s*\r?\n/)
    .map((bloc) => bloc.trim())
    .filter((bloc) => bloc.length > 0)
    .map((bloc): BlocEnSavoirPlus => {
      const lignes = bloc.split(/\r?\n/).map((l) => l.trim());
      if (lignes.every((l) => l.startsWith('- '))) return { type: 'liste', items: lignes.map((l) => l.slice(2).trim()) };
      if (bloc.startsWith('= ')) return { type: 'formule', texte: lignes.join(' ').slice(2).trim() };
      return { type: 'paragraphe', texte: lignes.join(' ') };
    });
}
