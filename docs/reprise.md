# Retrouver la source d’une modification

[Contrat commun](../AGENTS.md) · [Suivi](../TODO.md) · [Commandes](../README.md)

Commencer par le lecteur visé et ce qu’il doit réussir à comprendre. Identifier le support qui pose problème avant de modifier un élément partagé.

| Point de départ | Remonter à | À vérifier |
| --- | --- | --- |
| Carte ou traduction | `lecon.yaml`, ressources du dossier, [traitement des leçons](../src/lecon/) | Public, ordre des notions, relation entre figure et texte, concordance des langues et statut dans la source |
| PDF, diaporama ou PowerPoint | Même leçon, puis [exports](../src/exports/) | Comparer la carte source et la sortie en cause. Distinguer une erreur de contenu d’une perte au rendu. |
| Navigation entre portail et cours | [Liens](../src/lib/lien.ts), [pages](../src/pages/) et [portail](../src/portail/) | Racine du site, préfixe des cours, liens internes dans les deux sens |
| Billet | [Markdown du blog](../contenu/blog/) et [pages](../src/pages/) | Titre, aperçu dans la liste, image de partage, texte alternatif et métadonnées de la page produite |

## Reprendre sans perdre le fil

Chercher une notion dans les titres avec `rg -n '^## ' TODO.md`, puis son nom ou son chemin dans le suivi et la fiche liée. Lire la décision applicable et vérifier son état dans le contenu. Un plan validé, une leçon écrite, une relecture et la publication sont quatre événements distincts. Un brouillon peut déjà être visible en ligne.

Pour une série, suivre [la procédure de reprise](../.agents/skills/reprendre-parcours/SKILL.md). Pour juger la compréhension, appliquer [la relecture pédagogique](../.agents/skills/relire-pour-comprendre/SKILL.md). Respecter les restrictions des sections 4 à 7 du contrat, y compris lors de la rédaction des comptes rendus.

## Avant de conclure

Distinguer le périmètre blog seul du contrôle complet prévu au § 9. Une modification du gabarit commun dépasse le périmètre blog. Pour une page modifiée, observer le rendu à 390 et 1280 px. Identifier la page, la langue, le format et le défaut constaté. Ne jamais joindre de matériau privé au bilan.
