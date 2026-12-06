// Petits utilitaires repris d'AstroWind (src/utils/utils.ts et permalinks.ts, licence MIT : voir
// LICENCE-astrowind.txt).

/** Retire les caractères `ch` en tête et en fin de chaîne. */
export const trim = (str = '', ch?: string): string => {
  let start = 0,
    end = str.length || 0;
  while (start < end && str[start] === ch) ++start;
  while (end > start && str[end - 1] === ch) --end;
  return start > 0 || end < str.length ? str.substring(start, end) : str;
};

/** Retire les barres obliques en tête et en fin de chemin. */
export const trimSlash = (s: string): string => trim(trim(s, '/'));
