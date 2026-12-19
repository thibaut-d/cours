# Relecture « Relire pour comprendre » — Maintenir un système LLM en production

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans la version anglaise.

## Défauts trouvés, du plus grave au moins grave

1. **La chaîne de l’assistant n’était jamais montrée.** L’introduction supposait que le lecteur savait « suivre un
   passage jusqu’à la réponse ». Le cache, qui explique tout le chapitre 3, n’apparaissait qu’au chapitre 3, et le
   contrôle des droits qu’au chapitre 2. Nouvelle carte d’ouverture « génération augmentée par la recherche (RAG) » :
   cache, encodeur, index, contrôle des droits, modèle de langue, avec un schéma qui montre qu’un succès de cache
   saute la recherche et les contrôles. Une question de fin de chapitre teste ce point.
2. **L’introduction mêlait deux sujets sans dire leur lien.** L’incident de 9 h 30 et le changement de moteur
   arrivaient dans la même phrase (« justement »), sans raison. L’introduction pose maintenant les deux sujets, dit
   leur racine commune (plusieurs copies du manuel qui retardent sur le manuel et les droits), ce que le lecteur sait
   déjà, ce qu’il saura faire, et annonce que la réponse à la question de départ arrive au dernier chapitre.
3. **Le titre « Pourquoi reconstruire l’index ? » n’était jamais tranché en clair.** La carte du couple encodeur et
   index montre maintenant ce qu’est un moteur (deux pièces), précise que le E2 du dessin ne range pas mieux et
   conclut : un vecteur de E1 et un vecteur de E2 ne se comparent pas, il faut recalculer les 120 passages, ce qui
   prend du temps pendant que le manuel change. Cette phrase sert de transition vers le chapitre 2.
4. **Les personnages surgissaient sans présentation.** P2, Q, S, R, E1, I1, E2, I2 apparaissaient au fil des cartes.
   Nouvelle carte « passage du manuel » avec un tableau « qui est qui ».
5. **Une carte hors sujet au chapitre 4.** « Trace expurgée » (transformer l’incident en test de non-régression)
   ouvrait le chapitre sur la comparaison des moteurs. Elle termine désormais le chapitre 3, qui traite l’incident,
   et le test de non-régression est défini au premier emploi.
6. **Introductions de chapitre sans transition ni enjeu.** Chacune dit maintenant d’où l’on vient et quel problème
   le chapitre résout : la copie lancée à 9 h ne voit pas les changements (chapitre 2) ; si les index sont justes,
   quelle étape a répondu (chapitre 3, avec la définition de la trace) ; retour à la question qui a lancé le chantier
   (chapitre 4) ; pourquoi un pilote après un banc d’essai et pourquoi sans ordre de travail (chapitre 5).
7. **Choix non justifiés.** Ajoutés dans le texte visible : pourquoi tenir I1 à jour alors qu’il sera remplacé ;
   pourquoi vérifier les droits au moment de répondre ; pourquoi tester à chaud et sur les deux couples ; pourquoi la
   règle des 36 sur 40 est fixée avant les résultats ; pourquoi une autre personne choisit les 40 demandes ; pourquoi
   le tableau apparié plutôt que les totaux ; pourquoi 10 % du trafic. « La copie s’arrête à 40 » devient « contient
   tous les changements jusqu’au numéro 40 inclus ».
8. **« Après correction » sans dire quelle correction.** La carte « invalidation » dit maintenant que c’est la
   correction appliquée au service.
9. **Pas de synthèse.** Nouvelle carte « liste de bascule » : réponse à la question de départ (pas encore : meilleur
   classement, mais limite de délai dépassée ; E1 et I1 restent en service), rappel que l’incident venait du cache,
   et liste des sept étapes.

Trois questions ajoutées : les étapes sautées par un succès de cache, l’application des événements 41 à 43 à I1, un
jeu réservé relu par la personne qui règle le service. Aucun chiffre existant n’a été modifié.

## Illustrations ajoutées

Dix visuels, chacun regardé avant intégration :

- Générés par Codex : l’atelier avec la tablette de l’assistant et une page du manuel barrée (illustration de tête,
  qui remplace l’ancienne) ; la photocopie figée à côté du classeur modifié (exemple de « instantané du manuel ») ;
  l’enveloppe sous scellé (exemple de « jeu indépendant ») ; la vanne à peine ouverte sur une conduite neuve
  (exemple de « bascule progressive »).
- Dessinés en SVG (`schemas/`) : la chaîne RAG avec le cache ; le tableau « qui est qui » ; la carte du sens
  (« changer » et « remplacer » voisins, la garantie loin) ; les deux traces de 9 h 30, avec et sans cache ; les
  événements 41 à 43 envoyés aux deux index ; la liste des sept étapes de bascule.
- L’ancienne illustration de tête (le manuel ouvert sur l’établi) sert d’exemple à la carte « passage du manuel ».

## Vérification indépendante

Agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis). Calculs refaits : 1 × 1 + 0 × 0 = 1 ;
31 + 1 = 32 (80 %) ; 31 + 6 = 37 (92,5 %) ; 31 + 1 + 6 + 2 = 40 ; 31 + 4 = 35 < 36 ; 3 × 2 × 2 = 12 ; 9 / 450 = 2 % ;
4 / 50 = 8 % ; 450 + 50 = 500 pour un partage 90 / 10. Tout est juste. Les dix visuels nouveaux ont été regardés.

Corrections faites, dans les deux langues :

- Carte « génération augmentée par la recherche (RAG) » : « chaque chapitre de la leçon répare l’une [des cinq
  étapes] » était inexact (le modèle de langue n’est jamais réparé, et les chapitres 4 et 5 ne réparent rien). La
  phrase dit maintenant quels chapitres reviennent sur l’encodeur et l’index (1 et 4), les droits (2) et le cache (3).
- Schéma `05-deux-index` et exemple « Pourquoi tenir I1 à jour… ? » : « chaque événement va aux deux index »
  contredisait le schéma `journal.webp`, où l’événement 43 change un droit et non un index. Titre du SVG devenu
  « every event reaches both paths » ; le texte précise que 41 et 42 modifient les deux index et que 43 s’applique
  aux deux chemins par la source des droits. `alt` mis à jour.
- Schéma `06-synthese` : le titre « before switching the engine » ne convenait pas aux étapes 6 et 7 (pilote et
  retour arrière, qui ont lieu pendant et après la bascule). Devenu « switching the engine safely » ; `alt` mis à jour.
- Image `copie-figee` : l’`alt` mentionne maintenant que la première photocopie montre la même page, sans trait,
  ce qui porte tout le sens de l’exemple.

Vérifié sans changement : images Codex (atelier, photocopie, enveloppe, vanne) sans texte, sans logo ni personne ;
l’horloge indique bien environ 9 h 20 ; la vanne quart de tour à levier presque perpendiculaire est plausiblement
« à peine ouverte ». Traduction anglaise alignée carte par carte. `pnpm valider` : 0 erreur, aucun avertissement
pour cette leçon.

Point laissé à l’auteur : dans `05-deux-index`, les flèches en pointillés partent de la bande de I1 vers celle de I2 ;
un lecteur pressé peut croire que I2 reçoit les événements par I1. Le titre et l’`alt` lèvent l’ambiguïté, mais un
dessin où chaque flèche se dédouble avant I1 serait plus net.
