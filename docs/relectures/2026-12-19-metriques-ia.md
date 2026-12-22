# Relecture « Relire pour comprendre » — Les métriques des systèmes ML et IA

Date : 2026-12-22. Reprise ciblée, pas carte par carte : le catalogue compte 21 chapitres et 196 fiches, déjà
relues une à une (commits « Donner la situation de chaque fiche… » et « Métriques : « jeton » en français… »,
dont les corrections sont gardées). Difficultés repérées à la relecture éditoriale, pas observées chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **Le lecteur ne savait pas comment lire le catalogue.** L’introduction annonçait 21 chapitres et 196 fiches
   sans dire pourquoi il existe tant de métriques, à qui s’adresse le catalogue, dans quel ordre lire ni quel
   chapitre ouvrir pour une question donnée. Elle le dit désormais, et un chapitre d’orientation « Choisir une
   métrique » (3 cartes, 2 questions) précède les 21 chapitres : référence, score et seuil, puis une carte de
   synthèse « quelle question, quel chapitre ».
2. **La question d’ouverture n’était pas tranchée.** L’introduction posait « quelle part des alertes, quelle
   part des fissures ? » sans donner les deux réponses. Elle donne maintenant 6/7 ≈ 86 % et 6/8 = 75 %, avec un
   schéma qui montre les deux dénominateurs.
3. **Les chapitres s’enchaînaient sans transition.** Chaque introduction de chapitre plongeait dans son cas
   sans dire quel problème nouveau il résout ni ce qu’il réutilise. Un paragraphe de tête, dans les 21 chapitres,
   dit désormais ce qui change par rapport au chapitre précédent, la question traitée et les prérequis.
4. **Des notions servaient avant d’être définies** : le score et le seuil (seulement évoqués dans
   l’introduction du chapitre 1), la classe, le rang (fiche top-3), le logarithme naturel (perte logarithmique),
   le 95ᵉ percentile (HD95, latence p95), le quantile, l’écart type (SILog, FID), le décibel (PSNR, utilisé avant
   sa définition au chapitre audio), le quartile (IQM). Chacune est définie dans l’introduction du chapitre où
   elle sert d’abord, ou dans le chapitre d’orientation.
5. **Une mise en garde indispensable restait repliée.** La comparaison de l’exactitude avec la règle « tout
   intact » (60 %) n’apparaissait que dans le volet de la fiche ; elle est maintenant visible sur la carte.
6. **Renvoi par numéro.** « Les vingt photos de route du chapitre 1 » devenait faux avec le chapitre
   d’orientation ; le renvoi nomme désormais la classification binaire.

## Calculs ajoutés, refaits

6/7 = 85,7 % (≈ 86 %) ; 6/8 = 75 % ; 12/20 = 60 % ; seuil abaissé avec la photo 08 : 7/8 = 87,5 % pour la
précision et le rappel ; 10 log₁₀(1 000) = 30 dB.

## Illustrations ajoutées

Treize visuels, chacun regardé avant intégration :

- Générés par Codex, sans texte : les vingt tirages de la tournée en tête de leçon (illustration) ; neuf
  situations d’ouverture, en exemple placé avant la première fiche du chapitre : pièces d’atelier
  (multiclasse), rue et panneaux (détection), fissure fine vue de dessus (segmentation), dépôt de colis
  (prévision), deux voitures qui se croisent (suivi), marqueurs de capture du mouvement (pose), voiture à
  capteurs (3D), haut-parleur de quai (audio), deux tas de photos de chats et de chiens (regroupement).
- Dessinés en SVG, parce que les nombres doivent être exacts : précision et rappel sur les mêmes photos ;
  score et seuil (13 photos sous le seuil, 7 au-dessus) ; la carte « quelle question, quel chapitre ».

## Points à trancher par l’auteur

- Le chapitre d’orientation ajoute un 22ᵉ chapitre en tête ; le résumé parle toujours de 196 métriques, ce qui
  reste juste puisque ses trois cartes ne sont pas des métriques.
- ~~L’illustration de tête montre sept pastilles sur vingt tirages, comme les sept alertes, mais leur répartition
  sur les fissures ne reproduit pas exactement la tournée (6 fissures et 1 joint) ; l’`alt` ne le prétend pas.~~
  Réglé par la vérification indépendante (image régénérée, voir ci-dessous).
- Dans le schéma score et seuil, l’ordre des photos est plausible mais inventé : la leçon ne donne pas les scores
  des vingt photos. La carte le dit.

## Vérification indépendante

Vérificateur distinct de l’auteur de la reprise (AGENTS.md § 6 et 6 bis), limité aux changements de la reprise.

Contrôlé sans correction nécessaire :

- Calculs : 6/7 = 85,7 % (≈ 86 %), 6/8 = 75 %, 12/20 = 60 % (11 chaussées intactes + le joint, soit les photos 07
  et 10 à 20), 7/8 = 87,5 % pour la précision comme pour le rappel quand la photo 08 rejoint les alertes,
  10 log₁₀(1 000) = 30 dB. Tous cohérents avec la tournée (6 vrais positifs, 1 faux positif, 2 faux négatifs,
  11 vrais négatifs) et avec les fiches de la classification binaire.
- Définitions ajoutées : classe, rang, ln, 95ᵉ percentile (cohérent avec HD95 et latence p95, rang ⌈0,95 n⌉),
  quantile (cohérent avec la perte pinball), écart type (SILog, SSIM), décibel : justes et sans contradiction
  avec les fiches.
- Renvois par numéro : aucun « chapitre N » restant dans la leçon ; aucune autre leçon de `contenu/` ne renvoie à
  metriques-ia. Seuls des documents datés de `docs/audits/2026-12-22-vision-industrielle/` décrivent encore
  « 21 chapitres » (constat historique, non modifié).
- Schémas SVG : textes exacts, entièrement repris dans les `alt` ; l’ordre inventé du schéma score et seuil est
  signalé dans la carte. Neuf photos d’ouverture : aucun texte lisible, rien d’anachronique, personne
  identifiable (la personne de la capture est vue de dos).
- Alignement FR/EN complet ; tutoiement respecté ; `pnpm valider` : 0 erreur.

Corrigé (dans les deux langues) :

1. Illustration de tête régénérée par Codex avec une grille imposée : huit fissures, un joint, onze chaussées
   intactes, sept pastilles sur six fissures et le joint, deux fissures sans pastille. Elle reproduit maintenant
   la tournée ; l’`alt` donne ces effectifs.
2. Introduction de la leçon : « Les chapitres suivent un système… : la vision (…), les nombres (…) » annonçait
   un ordre qui n’est pas celui du sommaire (la recherche vient avant le suivi, la génération moléculaire après
   le regroupement). La phrase dit maintenant que les chapitres sont regroupés par thème.
3. Détection : la précision et le rappel venaient de la classification binaire, pas du chapitre précédent
   (classement et calibration) ; l’introduction le précise.
4. Pose : « il suffit de savoir calculer une distance » omettait l’exponentielle de la fiche OKS ; une phrase
   l’annonce.
5. Apprentissage par renforcement : « Un quartile coupe une série en quatre parts » devient « Les trois
   quartiles coupent… » (un quartile est une valeur de coupure, il en faut trois).
6. `alt` du dépôt : « tôt le matin » retiré (l’image ne le montre pas). `alt` de la gare : le haut-parleur est
   fixé à un poteau, pas en haut.

Reste pour l’auteur : la photo de rue de la détection montre un panneau d’accès interdit aux véhicules à moteur
sur la rue où roule la voiture d’où est prise la vue ; c’est sans conséquence pour la fiche, mais une
régénération est possible si ce détail gêne.
