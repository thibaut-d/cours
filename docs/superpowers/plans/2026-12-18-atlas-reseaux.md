# Production de l’atlas

[Conception](../specs/2026-12-18-atlas-reseaux-design.md) · [Bibliographie](../../recherche/2026-12-18-atlas-reseaux.md)

## Première livraison

- [x] Examiner les collections, parcours, pages, réglages, exports et tests. Distinguer dates de dépôt et dates de conférence.
- [x] Intégrer dans la leçon bilingue un parcours et une exploration libre. Vérifier stockage, liens, frise, comparateur, choix et glossaire.
- [x] MLP. Deux mesures en désaccord. Frontière, activation, gradient, erreur sur un exemple et généralisation.
- [x] CNN. Le bord change de place. Filtre partagé, champ récepteur, équivariance, coût du détecteur et perte de localisation.
- [x] Transformer. Retrouver la mesure associée. Projections, attention, position, bloc, mise à l’échelle et diagnostic.
- [x] Contrôle des exemples avec PyTorch, relecture indépendante, tests, captures et préparation de la mise en ligne pour l’auteur.

## Progression après le premier jalon

Ces quatorze lots sont intégrés aux deux langues de la même leçon. Chaque exemple isole une opération ou une décision. Les temps matériels sont des scénarios simulés. Le cours explique comment les mesurer. Les comparaisons portent sur des hypothèses explicites, sans classement universel des architectures.

- [x] Après le MLP, comparer perceptron, RBF et KAN sur une réponse locale. Choisir l’activation, calculer une mise à jour et séparer biais inductif, optimisation, régularisation et généralisation.
- [x] Après le CNN, comparer convolutions dilatées, groupées et séparables. Suivre LeNet, AlexNet, VGG et Inception, puis ResNet et DenseNet. Faire varier la profondeur pour observer le gradient. Compter les produits de blocs MobileNet, EfficientNet et ConvNeXt et délimiter le coût mesuré.
- [x] Avant le Transformer, faire passer une impulsion dans RNN, LSTM et GRU. Suivre état, portes, Seq2Seq et alignement. Après le bloc, découper une image pour ViT et déplacer les fenêtres de Swin.
- [x] Séquences longues. Distinguer récurrence, convolution et balayage parallèle. Suivre S4, Mamba, Mamba-2, Mamba-3, Gated DeltaNet et hybrides. Comparer coût initial et coût de décodage.
- [x] Graphes. Déplacer un message sur une arête, puis changer le voisinage. GNN, GCN, GraphSAGE, GAT, Graph Transformers et hypergraphes. Vérifier l’équivariance aux permutations.
- [x] Représentations. Manipuler un code latent. Autoencodeur, VAE, VQ-VAE, MAE, réseaux siamois, contraste, SimCLR, CLIP, I-JEPA et V-JEPA 2. Séparer cible et encodeur.
- [x] Génération. Comparer factorisation autorégressive, adversaire et vraisemblance. GAN conditionnel, WGAN, normalizing flows, DDPM, DDIM, diffusion latente, DiT, Flow Matching et Rectified Flow. Expliquer les deux pertes, montrer celle du générateur et suivre le bruit par étape.
- [x] Sorties structurées. Sur une même image, boîte, masque ou ensemble. YOLO, Faster R-CNN, DETR, U-Net, DeepLab, Mask R-CNN et SAM. Puis rayons de NeRF et nuages PointNet.
- [x] Temps et audio. Prévision causale avec TCN, PatchTST et modèles à état. Comparer forme d’onde, spectrogramme, WaveNet et Conformer avec la même contrainte de retard.
- [x] Calcul scientifique. Relier résidu physique et fonctions apprises. PINN, Neural ODE, FNO, DeepONet, réseaux équivariants et maillages. Tester un changement de résolution.
- [x] Mémoire et routage. Lire une mémoire externe, router vers des experts (MoE), fusionner texte, son et image. Comparer paramètres actifs et résidents.
- [x] Autres dynamiques. Hopfield, Boltzmann, RBM, DBN, reservoir computing, réseaux liquides, impulsions et capsules. Faire varier l’état initial ou la synchronisation.
- [x] Ingénierie. Connexions résiduelles, normalisation, portes, apprentissage supervisé, auto-supervisé et par renforcement, distillation, quantification, élagage. Calculer la latence, le débit, la mémoire et le gain parallèle sur des hypothèses fixées et expliquer le protocole de mesure.
- [x] Six décisions argumentées. Défaut industriel, inspection routière, liens d’un graphe médical sans décision clinique, maintenance prédictive, simulation physique et recherche documentaire. Pour chaque cas, faire changer une contrainte et vérifier si le choix tient.

## Calculs en direct du 19 décembre 2026

- [x] Inventorier les 104 profils français et anglais. Garder les cinq abscisses des figures fixes et retirer les tableaux de résultats.
- [x] Décrire les deux domaines, le calcul, la formule et le dessin de chaque opération. Conserver les commandes de lecture et les liens entre les chapitres.
- [x] Comparer les cinq anciens réglages et quinze autres couples par exemple à PyTorch.
- [x] Examiner indépendamment les traductions et les 104 vues. Vérifier les égalités, les limites et le contraste.
- [ ] Faire valider les deux langues par l’auteur.

## Montrer les situations avant le calcul

- [x] Relire les vingt entrées de chapitre, les changements de tâche et les six décisions.
- [x] Illustrer les indices à observer et les décrire dans les deux langues.
- [x] Placer les situations avant le calcul dans la fiche, la lecture audio et les exports.
- [x] Faire relire séparément les trente exemples, leurs images et leur articulation avec le modèle.
- [ ] Recueillir le retour de l’auteur sur le parcours illustré.

## Modèles du monde · 19 décembre 2026

- [x] Conserver les liens et la progression des vingt premiers chapitres. Relier le chapitre 21 à V-JEPA 2.
- [x] Illustrer le système physique avant le calcul. Comparer trois chemins, faire varier l’horizon et la dérive, observer une erreur puis replanifier.
- [x] Relier les neuf fiches bilingues à la carte, à la frise, au comparateur et au glossaire. Ajouter une entrée de décision et une entrée dans les démonstrations.
- [x] Vérifier les sources, les textes et les dix images par une relecture indépendante. Comparer les neuf calculs aux extraits PyTorch.
- [ ] Recueillir le retour de l’auteur sur le palet et les deux traductions.

## Reprise

Lire TODO.md et le contrat du dépôt. Vérifier git status et la visibilité des brouillons avant de lancer pnpm apercu. Garder les identifiants des cartes pour les liens et la progression. Pour chaque lot, compléter les sources, les deux YAML, les figures, les calculs et leurs tests. Rejouer le contrôle de fin décrit dans AGENTS.md. Consigner ce qui a réellement été vérifié et réserver la validation éditoriale à l’auteur.

## 20 décembre 2026 · passage à trente chapitres

- [x] Reprendre les décisions et les gestes des vingt premiers chapitres en français et anglais. Conserver la simulation du chapitre 21.
- [x] Ajouter les neuf suites avec prérequis, situations, calculs, questions et figures fixes. Conserver les ancres existantes.
- [x] Remplacer les 57 relations non explicites, détailler le comparateur et affiner les choix selon les contraintes.
- [x] Ajouter un exemple PyTorch autonome dans les 27 chapitres qui en manquaient et comparer deux mémoires sur le même flux.
- [x] Vérifier les deux langues, les références, les figures, les calculs et les séquences de contrôle. [Compte rendu](../../relectures/2026-12-20-atlas-trente-chapitres.md).
- [ ] Recueillir la validation éditoriale de l’auteur dans les deux langues. Suivre les hésitations observées lors d’essais avec des lecteurs.
