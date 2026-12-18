// Typographie française au rendu : les lignes ne se coupent plus avant « : ; ? ! », à l'intérieur des guillemets,
// au milieu d'un nombre (« 166 000 »), entre un nombre et son mot (« 80 % », « Maasvlakte 2 ») ni dans « av. J.-C. ».
// Les fichiers de leçon restent écrits avec des espaces ordinaires ; seule la leçon chargée par le site est traitée.

const FINE = String.fromCharCode(0x202f); // espace fine insécable
const INSEC = String.fromCharCode(0xa0); // espace insécable
const TIRET = '-' + String.fromCharCode(0x2060); // trait d'union + gluon invisible : jamais de coupure, glyphe ordinaire
const BLANC = `[ ${INSEC}${FINE}]`; // espaces seulement, jamais de retour à la ligne : une formule garde ses lignes

export function typographier(texte: string): string {
  return texte
    .replace(/\b(av|apr)\. +J\.-C\./g, `$1.${INSEC}J.${TIRET}C.`)
    .replace(/J\.-C\./g, `J.${TIRET}C.`)
    .replace(new RegExp(`«${BLANC}*`, 'g'), `«${FINE}`)
    .replace(new RegExp(`${BLANC}*»`, 'g'), `${FINE}»`)
    .replace(new RegExp(`${BLANC}+([:;!?])`, 'g'), `${FINE}$1`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${FINE}`)
    .replace(/(\d) (?=[^\s\d])/g, `$1${INSEC}`)
    .replace(/(\p{L}) (?=\d{1,2}(?!\d))/gu, `$1${INSEC}`);
}

// Champs qui ne sont pas du texte lu : adresses, fichiers, identifiants, consignes d'image.
const NON_TEXTE = new Set(['url', 'fichier', 'picto', 'langue', 'statut', 'public', 'matiere', 'type', 'id', 'slug', 'aGenerer', 'formuleTex', 'code', 'nom', 'voisin']);

function parcourir(valeur: unknown): unknown {
  if (typeof valeur === 'string') return typographier(valeur);
  if (Array.isArray(valeur)) return valeur.map(parcourir);
  if (valeur && typeof valeur === 'object' && !(valeur instanceof Date))
    return Object.fromEntries(Object.entries(valeur).map(([k, v]) => [k, NON_TEXTE.has(k) ? v : parcourir(v)]));
  return valeur;
}

/** Applique la typographie française à tous les textes d'une leçon en français ; une leçon anglaise est rendue telle quelle. */
export function typographierLecon<T extends { langue?: string }>(lecon: T): T {
  return lecon.langue === 'en' ? lecon : (parcourir(lecon) as T);
}
