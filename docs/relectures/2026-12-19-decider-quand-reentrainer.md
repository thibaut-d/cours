# Relecture « Relire pour comprendre » — Décider quand et comment réentraîner

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction commençait par « le classifieur A a manqué 14 des 42
   rondelles fissurées » sans dire ce qu’est A, ce qu’il décide, d’où vient ce chiffre ni qui est « la
   responsable ». L’introduction rappelle maintenant l’usine de rondelles, la caméra, le score, le seuil de 0,50,
   la conclusion de la leçon précédente (28 sur 42 la nuit, 66,7 %, 90 % le jour), la protection en cours, les
   questions à trancher dans l’ordre, puis ce que le lecteur sait et saura faire.
2. **Le score et le seuil étaient utilisés sans avoir été définis.** La carte « réentraînement » introduisait T
   (« abaisse seulement son seuil de 0,50 ») avant que le lecteur sache que A donne un score. Nouvelle carte
   « seuil de décision » : score entre 0 et 1, seuil qui transforme le score en geste, la pièce 814 à 0,42,
   le prix d’un seuil plus bas. La carte « réentraînement » dit maintenant pourquoi on compare les deux pistes.
3. **Les chapitres ne disaient pas quel problème ils résolvent.** Chaque introduction de chapitre pose désormais
   la question : pourquoi ne pas réentraîner sur un seul lot (chapitre 1), quelles photos conviennent et
   pourquoi (chapitre 2), pourquoi fixer les règles avant de voir les résultats (chapitre 3), quelles
   conditions appliquer dans quel ordre (chapitre 4), pourquoi août ne peut plus juger les nouvelles idées
   (chapitre 5).
4. **Des choix restaient non justifiés.** Pourquoi trois périodes (apprendre, régler, mesurer) ; pourquoi des
   lots entièrement inspectés plutôt que les seules alertes de A (sinon R hérite de ses angles morts) ;
   pourquoi 10 unités contre 1 (une fissure part chez le client, une fausse alerte coûte une inspection).
   Ces raisons sont passées dans le texte visible.
5. **Un écart chiffré n’était pas expliqué.** R passait de justesse en juillet (89 de jour) et échoue en août
   (82). La carte « rappel par horaire » relie cet échec à la fenêtre d’apprentissage et rappelle qu’un écart
   de quelques détections sur 100 fissures est attendu ; seul août, resté intact, compte. Les 190 fausses
   alertes de T en août, contre 106 en juillet, sont expliquées dans le texte visible et non plus seulement
   dans le volet.
6. **Termes au premier emploi.** Définis : finition mate, déclencheur, étiquette, fenêtre d’apprentissage,
   fuite de données, essai limité, règle de routage, règle d’arrêt.
7. **Pas de synthèse.** Nouvelle carte « démarche de réentraînement » qui répond à la question du titre
   (quand, comment) et rappelle la conclusion pour l’atelier ; le volet situe ces étapes face aux pipelines
   automatisés décrits par Google Cloud.

Cinq questions ajoutées : le déclencheur sur un seul lot, l’entraînement sur les seules alertes, les règles
fixées avant le test, le rappel de jour de R en juillet et en août, les étapes avant un réentraînement.
Mêmes changements dans la version anglaise.

## Illustrations ajoutées (2026-12-19)

Huit visuels nouveaux, chacun regardé avant intégration, et la photo d’ouverture réemployée :

- Générés par Codex : l’atelier de nuit avec la table d’inspection manuelle et la caméra au fond (tête de
  leçon) ; une rondelle polie et une rondelle mate fissurées sous le même éclairage (exemple du diagnostic) ;
  une inspection sous la loupe avec bac rouge et bac des pièces saines (exemple de l’étiquette vérifiée) ; la
  même rondelle photographiée sous deux angles (exemple de la séparation chronologique, fuite de données) ; un
  poste d’inspection débordé (exemple de la charge d’inspection).
- Dessinés en SVG, parce que les valeurs doivent être exactes : l’axe des scores avec les seuils 0,50 et 0,40
  et la pièce 814 (carte du seuil) ; les 100 fissures de jour d’août réparties entre A et R, 80, 12, 2 et 6
  (volet du rappel par horaire) ; les sept étapes de la démarche (carte de synthèse).
- L’ancienne photo d’ouverture, la caméra au-dessus du convoyeur, sert d’exemple à la carte du seuil
  (« D’où vient le score ? »).

## Vérification indépendante (2026-12-19)

Vérificateur distinct de l’agent qui a repris la leçon. Calculs refaits : rappels (28/42, 35/50, 18/20 et
17/30), juillet (A 380, T 266, R 238 ; 250, 290 et 262 inspections), août (A 468, T 370, R 280 ; 250, 372 et
238 inspections ; gain de 188), questions d’octobre (275 inspections, 295 unités). Tout est juste. Images
nouvelles regardées : sujets justes, aucun texte dans les photos, textes et chiffres des trois schémas exacts
et repris dans les `alt`.

Corrections, dans les deux langues :

- **Déclencheurs de Google Cloud** (carte « démarche de réentraînement », volet) : la page citée en liste cinq,
  pas quatre (section « ML pipeline triggers » du niveau 1) : à la demande, selon un calendrier, à l’arrivée de
  nouvelles données d’entraînement (non « étiquetées »), lors d’une baisse nette de performance, et lors d’un
  changement important de la distribution des données. Le texte suit maintenant cette liste.
- **Baisse du rappel de jour de R (89 en juillet, 82 en août)** : « la fenêtre d’apprentissage l’annonçait »
  et « un écart est attendu » affirmaient trop. Le texte dit que le risque était connu (peu de pièces
  d’ancienne finition, la plus courante le jour puisque la mate est surtout produite la nuit), que 89 passait
  de quatre détections, et que l’écart peut venir du hasard des lots, sur 100 fissures seulement, ou d’un
  changement de production. Même prudence dans la réponse de la question correspondante.
- **Fausses alertes de T en août** : « davantage de pièces mates saines » attribuait sans appui la hausse à la
  finition mate. Remplacé par le chiffre tiré de la leçon : 102 pièces saines entre 0,40 et 0,50 en août
  (190 − 88), contre 106 − 80 = 26 en juillet.
- **Image de tête** : `intro-nuit-controle.webp` reprenait la lampe-loupe, les bacs gris et la table de nuit de
  `controle-nuit.webp` (leçon précédente). Remplacée par `tete-deux-pistes.webp`, générée par Codex : le
  boîtier de réglage à bouton rotatif du poste de vision (ajuster le seuil) à côté d’une tente de prise de vue
  avec des rondelles mates et polies (réunir des photos pour réentraîner). `alt` réécrits ; l’ancien fichier,
  non suivi, est supprimé.

Point restant pour l’auteur : relecture sur le site, statut toujours `brouillon`.
