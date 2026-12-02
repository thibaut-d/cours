// Règles de préclassement : simple hypothèse de travail, corrigée ensuite en regardant les planches.
// Précision avant rappel : un motif n'entre que s'il ne capte aucun faux positif connu.
// Les motifs s'appliquent au nom de fichier mis en minuscules et sans accents.

/** Motifs de nom → cours (slugs provisoires, à faire valider par l'auteur pendant le tri). */
export const REGLES = [
  {
    // « La glycine freine un neurone » est le neurotransmetteur : douleur, jamais jardin.
    cours: 'douleur-chronique-initiation-a5',
    motifs: [/nocicept/, /nocebo/, /opioide/, /trpv1/, /corne dorsale/, /glycine/, /sensibilisation centrale/],
  },
  { cours: 'atlas-des-llm', motifs: [/\batlas\b.*\bllm\b/, /\bllm\b.*\batlas\b/] },
  { cours: 'agents-de-codage', motifs: [/agents?[ -]de[ -]codage/] },
  { cours: 'multiplications-et-calcul', motifs: [/\b\d+ ?[x\u00d7] ?\d+ ?=/, /\btables? de \d/] },
  { cours: 'noe-face-au-deluge', motifs: [/\bnoe\b.*deluge/, /deluge.*\bnoe\b/] },
  // Volontairement absents : douleur, espagnol, multiplication seuls (titres d'exemples ou de sujets voisins),
  // plante, potager, pimentier (exemples dans plusieurs cours, jardin hors dépôt).
];

/** Préfixe de sous-dossier de `a_trier` → cours (null : cours mêlés ou inconnu). Slugs provisoires. */
export const INDICES_DOSSIERS = {
  'apercus-de-fiches/comprendre-et-agir': 'comprendre-et-agir-college-a4',
  'apercus-de-fiches/relations-humaines': 'relations-humaines-college-a4',
  'apercus-de-fiches/ia-et-monde-de-demain': null,
  'apercus-de-fiches/autres-cours': null,
  'illustrations/espagnol': 'espagnol-college',
  'illustrations/francais': 'francais-college-a4',
  'illustrations/experiences-et-objets-scientifiques': 'sciences-college-a4',
  'illustrations/ia-et-programmation': 'ia-programmation-fac-16x9',
  'illustrations/vie-au-college-et-apprentissage': null,
};

/** Nature déduite du premier niveau de dossier de `a_trier`. */
export const NATURES_DOSSIERS = {
  'apercus-de-fiches': 'apercu',
  illustrations: 'illustration',
};

/** Motifs de nom → nature. */
export const MOTIFS_NATURE = [{ nature: 'graphique', motifs: [/^chart-?\d/] }];
