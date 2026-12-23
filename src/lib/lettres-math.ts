/**
 * Chromium ignore `mathvariant` sur les lettres MathML : `\mathcal{L}` s'y affiche « L » et `\mathbb{E}`, « E ».
 * On remplace donc ces lettres par leur caractère Unicode, lu par tous les navigateurs.
 */
const RONDES: Record<string, string> = {
  B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ',
};
const AJOUREES: Record<string, string> = {
  C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ',
};

/** Caractère Unicode d'une majuscule ronde ou ajourée. Quelques-unes ont un code à part, hors du bloc mathématique. */
function lettre(style: string, majuscule: string): string {
  const [exceptions, debut] = style === 'script' ? [RONDES, 0x1d49c] : [AJOUREES, 0x1d538];
  return exceptions[majuscule] ?? String.fromCodePoint(debut + majuscule.charCodeAt(0) - 65);
}

/** Remplace, dans le MathML de KaTeX, les majuscules rondes et ajourées par leur caractère Unicode. */
export function lettresUnicode(mathml: string): string {
  return mathml.replace(
    /<mi mathvariant="(script|double-struck)">([A-Z])<\/mi>/g,
    (_, style: string, majuscule: string) => `<mi>${lettre(style, majuscule)}</mi>`,
  );
}
