// Noms de dossier sûrs (cours, séries) : partagé par le validateur, le routage, les lots et le rangement.

const SEGMENT_FORME = /^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u;
const RESERVES_WINDOWS = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Nom de dossier sûr, sur Windows aussi : lettres, chiffres, `.`, `_`, `-` ; pas de point final, pas de nom réservé. */
export const segmentSur = (s) =>
  typeof s === 'string' && SEGMENT_FORME.test(s) && !/[. ]$/.test(s) && !RESERVES_WINDOWS.test(s);
