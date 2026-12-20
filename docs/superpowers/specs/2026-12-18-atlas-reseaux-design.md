# Atlas interactif des réseaux de neurones

Demande du 18 décembre 2026. Pour les étudiants de master et les ingénieurs, deux entrées vers la même leçon. Le parcours suit les décisions d’une ligne d’inspection. L’atlas permet de partir d’une architecture, d’une contrainte ou d’une date. Le lecteur doit pouvoir prédire une sortie, provoquer une erreur et défendre une alternative. Exemples construits, quiz corrigés, aucun TP.

## Audit et choix de conception

- Astro statique, TypeScript strict, collection Zod, pnpm. La publication réelle est sur seedwy.com, sous /cours/, avec APERCU=1. Les routes françaises et anglaises existent déjà. Un dossier atlas-reseaux-neurones dans superieur/data-sciences conserve le statut brouillon, l’entrée du catalogue, les sources et les exports natifs. Ordre 61 après le contrôle visuel. Pas de nouvelle matière ni de filtre artificiel.
- nlp-architectures présente les familles, vision-convolutions suit une fissure, vit-attention et vit-transformer-block détaillent les images. Ici on compare trois hypothèses sur les mêmes pièces. Le lecteur passe de deux mesures à un voisinage, puis à une relation entre observations.
- Base.astro apporte Luciole, Inter, thème, tailles de lecture, espacement, liens de langue. Fiche, Carte, Formule, Exercices et la reprise de lecture restent communs. Les formules TeX deviennent du MathML à la construction. Le texte linéaire et des figures fixes servent aussi aux diapositives et aux exports.
- Page d’ouverture intégrée à la fiche. Carte de relations orientées avec libellés, frise des publications, comparaison à deux colonnes, choix conditionnel et glossaire. Liens profonds vers les étapes. Repères historiques et chapitres complets doivent être distinguables. Les dates repèrent des publications, sans revendication de priorité.
- Lecture en une colonne sur téléphone, figure en regard sur écran large. Filets sobres, couleurs sémantiques constantes, valeurs et formes en plus des couleurs. Cibles de 48 px, clavier, aucune animation imposée. Les aides mathématiques et le code se déplient.
- Séparer textes YAML, répertoire bibliographique typé, calculs purs et dessin de données. Le navigateur ne télécharge aucun poids. Les paramètres restent locaux. Conserver uniquement les étapes cochées et la position, sans résultat de quiz. Prévoir le refus du stockage et le repli sans JS.

## Recette par chapitre

Situation et hypothèse, opération illustrée, simulation réglable avec pause, pas et retour à zéro, dimensions, dérivation, code PyTorch reproductible, panne et diagnostic, coût et alternative, quiz expliqué, sources primaires. Vérifier la parité des langues et les calculs indépendamment. Relire le rendu sans les approfondissements. Revoir sur 320, 390, 768 et 1280 px, clavier et thème sombre. L’auteur décide du passage à publié.
## Extension à tout le parcours

Décision de l’auteur du 19 décembre 2026. Montrer la situation concrète avant le schéma et le calcul dans tout le cours. Le lecteur doit pouvoir désigner sur l’image ce qui motive la décision. Garder la même scène quand l’opération change, par exemple la même rayure vue avec un reflet, un flou ou du bruit. Introduire une autre scène quand la tâche change en cours de chapitre. Les études de cas restent indépendantes.

Décision de l’auteur du 19 décembre 2026. Un exemple doit faire comprendre la situation avant de poser une question. Montrer ce que la personne observe, le choix qu’elle doit faire et l’effet d’un changement précis. Si la situation n’éclaire ni le calcul ni la décision, expliquer directement le concept. Dans l’ouverture, la même paire de mesures sert à la décision de l’opératrice, à la lecture de la graduation et à la première démonstration du MLP.

L’atlas couvre vingt et un chapitres. Les chapitres 1, 3 et 6 posent les trois calculs de base. Les autres étudient les variantes, les familles spécialisées et les méthodes d’apprentissage. Les six décisions du chapitre 20 se lisent aussi séparément. Chaque cas présente une hypothèse, un critère mesurable et une modification qui peut faire changer de choix. Les valeurs sont construites pour le cours.

Décision du 19 décembre 2026. Le chapitre 21 présente les modèles du monde à partir d’un robot qui doit pousser un palet autour d’un bloc. Le lecteur confronte prévision et exécution avant d’étudier la représentation des observations, l’apprentissage par imagination et la planification. Distinguer une trajectoire plausible, un état latent utile à une décision et une prédiction vérifiée sur des mesures indépendantes. La simulation discrète expose ses hypothèses et n’envoie aucune commande physique.

Décision du 19 décembre 2026. Les 104 exemples rejoignent les dix simulations déjà calculées dans le navigateur. Chaque exemple possède deux paramètres dont les domaines reflètent la contrainte physique ou mathématique. Recalculer le résultat et le schéma à chaque geste, avec une commande au clavier, la lecture automatique et le retour aux réglages initiaux. Donner prise sur la figure quand ses axes permettent de régler les paramètres. Répercuter les deux valeurs dans le code PyTorch. Garder Python hors du navigateur et utiliser ses résultats pour vérifier les calculs. Les figures fixes et leurs textes alternatifs restent disponibles sans script. Les calculs isolent une opération, un ordre de grandeur ou un compromis. Ils ne constituent pas une reproduction des entraînements des publications.

Les prérequis renvoient à une carte antérieure. La carte et la frise réemploient les références des deux YAML. Un lien de comparaison n’implique aucune ascendance historique. Le parcours et l’exploration libre partagent les mêmes ancres et les mêmes choix de lecture.

## Extension du 20 décembre 2026

L’auteur valide neuf compléments dans la fiche existante et demande une deuxième lecture des chapitres 1 à 20 avec « Relire pour comprendre ». Conserver les liens et la progression des 21 chapitres. Réutiliser les photographies du même système pour poser une nouvelle décision et montrer la situation avant le calcul.

Les chapitres 22 à 25 traitent de la généralisation, des réseaux profonds, des Transformers modernes et du dimensionnement. Les chapitres 26 à 30 suivent le transfert, les tableaux, les séries temporelles, la multimodalité puis les politiques vision-langage-action. Chaque chapitre offre un extrait de calcul autonome ou un petit bloc neuronal en PyTorch. Les valeurs sont des exemples locaux, sans entraînement de grands modèles ni TP.

Distinguer comparaison de mécanismes et filiation historique. Préciser le coût de référence d’une famille et une vérification concrète avant de conseiller un modèle. Les liens depuis l’Atlas vont aux cours Seedwy de mathématiques, de vision et de robotique.
