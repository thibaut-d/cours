// Détection de termes interdits (vie privée). Fonctions pures, sans accès disque.

const METACARACTERES = /[\\^$.*+?()[\]{}|]/;
const METACARACTERES_GLOBAL = /[\\^$.*+?()[\]{}|]/g;

/** Le commentaire `# autorise-blog` exempte le terme simple qui le suit dans les billets du blog. */
export function chargerMotifs(texte, { blog = false } = {}) {
  return texte.normalize('NFC').split(/\r?\n/).map((l) => l.trim())
    .filter((l, i, lignes) => l !== '' && !l.startsWith('#') && !(
      blog && lignes[i - 1] === '# autorise-blog' && !METACARACTERES.test(l)
    ))
    .map((l) => {
      // \b de JS ignore les lettres accentuées : bornes Unicode explicites pour les termes simples.
      const source = METACARACTERES.test(l)
        ? l
        : `(?<![\\p{L}\\p{N}_])${l.replace(METACARACTERES_GLOBAL, '\\$&')}(?![\\p{L}\\p{N}_])`;
      return new RegExp(source, 'iu');
    });
}

/** Renvoie les lignes du texte où au moins un motif apparaît. */
export function trouverMotsInterdits(texte, motifs) {
  const trouves = [];
  texte.normalize('NFC').split(/\r?\n/).forEach((extrait, i) => {
    if (motifs.some((m) => m.test(extrait))) trouves.push({ ligne: i + 1, extrait });
  });
  return trouves;
}
