# Lire et mémoriser dans les cours

Décisions du 14 décembre 2026. Présentation des trois pilotes validée et généralisée en sixième. [Retour au suivi](../TODO.md).

## Périmètre

- **Sixième en premier.** L’élève doit pouvoir comprendre et retenir une notion en parcourant la fiche, tout en se familiarisant avec le mot écrit. Prendre pour modèle [Mots difficiles en français et anglais](../contenu/6e/vocabulaire/mots-difficiles-francais-anglais/lecon.yaml). Étendre ensuite les aides au reste du collège et au primaire en tenant compte du niveau de lecture.
- **Supérieur.** Les cours s’adressent à des étudiants. L’exactitude scientifique et la progression du raisonnement priment. Faciliter la lecture sans réduire le niveau attendu, en français comme en anglais.
- **Uniquement la rubrique Cours** (`/cours/`), son accueil, ses fiches et leurs sorties. L’accueil général de Seedwy, le portfolio et le blog gardent leur présentation et leur propos. Limiter les réglages et styles propres à la lecture des cours à cette rubrique, y compris dans les composants partagés.

## Ce que l’élève voit en sixième

Une image montre la notion. Le mot à retenir apparaît immédiatement dessous. Une phrase courte explique ce mot en contexte. L’élève peut écouter la prononciation en gardant les yeux sur le mot. Le sens essentiel reste accessible sans son, sans clic et sans ouvrir « En savoir plus ».

L’image, le mot et la phrase restent visibles ensemble. La fiche et la mosaïque servent à mémoriser. Aucun mode ne cache le mot, l’image ou les légendes pour interroger l’élève. Aucun score, calendrier de quiz ou parcours obligatoire.

## 1. Essayer sur trois fiches de sixième

- [x] **Vocabulaire** — garder les deux mots sous le dessin, y compris dans la mosaïque. Inviter à regarder, lire et écouter dès l’ouverture.
- [ ] Relire les découpages bilingues avec la prononciation retenue lors du chantier vocal.
- [x] **[De la fleur au fruit](../contenu/6e/svt/fleur-et-fruit/lecon.yaml)** — suivre une même plante au fil des étapes. Vérifier que le détail qui distingue la germination de la plantule est visible sur téléphone. Garder les légendes près de ce qu’elles désignent.
- [x] **[La révolution néolithique](../contenu/6e/histoire/neolithique/lecon.yaml)** — vérifier quel détail de la scène donne du sens au mot. Pour une notion abstraite, garder la phrase qui explique ce que l’image seule ne permet pas de déduire.
- [x] Sur ces fiches, rapprocher l’image et le mot. Déplacer les commandes secondaires, numéros et crédits qui les séparent, en gardant l’agrandissement et les crédits accessibles. Reprendre le mot dans la phrase quand la répétition éclaire le sens.
- [x] Proposer une alternance de deux couleurs sur les mots à retenir. Essayer ce réglage par défaut en sixième, avec un choix visible et mémorisé pour revenir au texte uni. Préserver l’orthographe, la copie du mot entier, la lecture vocale, les contrastes et les couleurs d’analyse grammaticale. Vérifier les découpages ambigus à la main.
- [x] Réutiliser les mosaïques existantes avec les mêmes images, mots et couleurs. Conserver les frises lorsque la chronologie est essentielle.
- [ ] Vérifier la lisibilité à l’impression.
- [ ] Coordonner l’écoute du mot et de la phrase avec le [chantier du lecteur Microsoft](https://github.com/thibaut-d/cours/blob/main/docs/recettes/lecteur-microsoft.md). Garder « Écouter » autonome. Vérifier que le suivi vocal laisse les syllabes lisibles. Distinguer les essais simulés des vérifications en conditions réelles.

Les 1 695 cartes de français, histoire, géographie et SVT de sixième portent un champ facultatif `decoupage` à côté de `motCle`. Par exemple, `ger|mi|na|tion` doit restituer exactement « germination ». Le séparateur change la couleur sans ajouter de caractère visible. La fiche de vocabulaire garde ses listes de syllabes dans chaque langue. Les sorties de présentation gardent leur mise en page.

## 2. Séparer le cours et les exercices

Les 649 séries de français conservent leurs données dans les cartes sources. Le volet final les rassemble dans l’ordre des chapitres. « Recommencer » agit uniquement sur la série concernée. Le déplacement ne vaut pas validation pédagogique.

- [x] En primaire et au collège, regrouper les exercices retenus dans **un seul volet « S’entraîner » en fin de fiche**, après le dernier chapitre, fermé par défaut. Retirer les blocs d’exercices intercalés entre les cartes. Garder les approfondissements au fil du cours.
- [ ] Relire les exercices de français existants avant de les reprendre. Pour chacun, identifier la compétence travaillée, l’intérêt de la consigne et ce que le corrigé permet de comprendre. Soumettre les cas douteux à l’auteur avant suppression ou remplacement. Aucune génération systématique d’exercices.
- [ ] Distinguer les synthèses avec explication visible des activités qui demandent de répondre. Ranger ces dernières dans le volet final. Vérifier qu’on peut lire toute la leçon sans sollicitation ni réponse à révéler.
- [x] Lors de la réalisation, mettre en cohérence la règle de placement des exercices dans les consignes du dépôt et la recette de création des leçons.

## 3. Valider avant de généraliser

- [ ] Observer une lecture libre sur téléphone. Repérer où le regard hésite entre image et mot, quelles syllabes gênent et si l’élève peut suivre la voix. Comparer à sa demande les couleurs et le texte uni. Distinguer ce qu’on a observé de ce qu’on suppose. Ne consigner aucune donnée personnelle dans le dépôt.
- [ ] Vérifier les fiches et mosaïques à 390 et 1280 px, le débordement à 320 px, les grands caractères, les deux thèmes et les sorties PDF, diaporama et PowerPoint. Contrôler que les pages hors cours restent inchangées.
- [x] Étendre la présentation validée aux 59 autres cours de sixième. Conserver les repères illustrés et les 13 pictogrammes des cartes d’histoire sans photographie ni schéma.
- [ ] Adapter les aides aux autres classes du collège et au primaire à mesure que les cours seront disponibles. Sur l’accueil **des cours**, rendre les aides faciles à découvrir et expliquer leur usage. Ne pas attribuer une efficacité universelle à la coloration.
- [ ] Étudier séparément la coloration des phrases, les lettres muettes et les groupes de lettres qui correspondent à un son. Éviter de cumuler plusieurs codes visuels sans essai de lecture.

## 4. Vérifier séparément le supérieur

- [ ] Sur un cours scientifique bilingue, tester les réglages de taille, d’espacement, de contraste et d’écoute. Garder la coloration syllabique désactivée par défaut. Ne pas découper le code, les sigles, les unités, les symboles ou les formules.
- [ ] Comparer les versions avant et après. Conserver hypothèses, définitions, notations, démonstrations, limites, exemples chiffrés, schémas et étapes de diagnostic. Maintenir les explications nécessaires dans le texte visible et l’alignement français–anglais.
- [ ] Si une aide déforme une expression scientifique ou rompt le raisonnement, corriger ou désactiver cette aide localement. Ne pas appliquer automatiquement le format des cartes de sixième aux cours universitaires.

## Repères de recherche

- [Forme écrite et apprentissage oral de mots chez des enfants dyslexiques](https://pmc.ncbi.nlm.nih.gov/articles/PMC6198916/) et [revue systématique](https://pubmed.ncbi.nlm.nih.gov/34029128/). Garder le mot écrit pendant l’écoute.
- [Proximité des mots et des illustrations](https://eric.ed.gov/?id=EJ1186641) et [guidage de l’attention](https://www.sciencedirect.com/science/article/pii/S1747938X17300581). Ces travaux sur l’apprentissage multimédia orientent la mise en page sans imposer une disposition unique.
- [Segmentation syllabique en français](https://pubmed.ncbi.nlm.nih.gov/19079827/) et [recommandations du Collège français d’orthophonie, p. 59](https://www.college-francais-orthophonie.fr/wp-content/uploads/2022/03/RECOS_LE.pdf#page=59). Le bénéfice varie selon le lecteur. Le gain de mémorisation durable lié à la couleur seule reste incertain.
