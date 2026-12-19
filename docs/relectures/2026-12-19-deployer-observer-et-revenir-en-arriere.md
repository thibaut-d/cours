# Relecture « Relire pour comprendre » — Déployer, observer et revenir en arrière

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans la version anglaise.

## Défauts trouvés, du plus grave au moins grave

1. **La situation et le problème n’étaient pas posés.** L’introduction disait seulement « tu es responsable
   d’une mise en service », sans dire de quel assistant, de quel atelier ni de quelle version B il s’agissait ;
   la tension (« le tableau de bord est vert, faut-il arrêter ? ») n’existait que dans le résumé. L’introduction
   présente désormais l’atelier, l’assistant qui ouvre des ordres, A et B, le lien avec la leçon Hugging Face,
   puis le problème : des tests hors ligne ne reproduisent ni le trafic ni les lenteurs du registre, et une
   erreur crée des ordres réels.
2. **La cause du doublon n’était jamais expliquée.** La leçon constatait qu’un renvoi avait créé O82 « au lieu
   de rendre le numéro d’O81 », puis demandait au chapitre 4 que « le registre garantisse un seul ordre par
   identifiant », sans nommer le mécanisme. Nouvelle carte « création idempotente » (clé = identifiant de
   demande, vérifiée dans l’AWS Builders’ Library), avec un schéma, et un exemple en séquence qui montre
   comment R17 a obtenu deux ordres.
3. **Contradiction non expliquée sur la règle d’arrêt.** La règle prévoyait un arrêt immédiat sur doublon,
   mais le doublon n’est découvert qu’après l’arrêt ; l’explication était cachée dans un volet replié. Elle
   passe dans le texte visible de la carte « rapprochement » : personne ne rapprochait le registre pendant le
   pilote, donc la clause ne pouvait pas se déclencher.
4. **La question d’ouverture du chapitre 1 n’était pas tranchée** (« Faut-il lui confier tout le trafic ? »)
   et l’enchaînement miroir puis canari n’était pas justifié. L’introduction répond « pas d’un coup » et relie
   chaque étape à un changement de B ; la carte miroir dit pourquoi le simulateur ne pouvait pas révéler le
   défaut du renvoi.
5. **Le mot « renvoi » désignait deux choses** (l’application qui renvoie sa demande, l’assistant qui renvoie
   son appel à l’outil). Le renvoi est défini au premier emploi et la carte canari distingue les deux.
6. **Choix non justifiés** : 10 % de trafic, 50 demandes minimum, 5 points, 500 demandes et deux fenêtres de
   rétablissement, groupe témoin au même moment. Chaque choix reçoit sa raison ; le point de pourcentage est
   défini, et un exemple chiffré montre que B s’arrête dès 4 retards sur 50.
7. **Termes employés sans définition** : écriture, livraison, expiration (timeout), action compensatoire. Définis
   au premier emploi. L’introduction du chapitre 2 explique pourquoi on surveille le délai et les doublons
   (risques du renvoi) et pourquoi le routage attend le lendemain (risque de la consigne).
8. **Pas de synthèse.** Nouvelle carte « compte rendu d’incident » : chronologie de la matinée, manques
   transformés en actions, absence de recherche de coupable.

Quatre questions ajoutées : pourquoi le miroir ne voyait pas le défaut, 3 retards sur 50 (continuer), le second
appel avec clé d’idempotence, les deux actions exigées avant un nouveau pilote.

## Illustrations ajoutées

Neuf visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex : l’atelier, la pompe qui fuit et la tablette du technicien (illustration de tête) ; le
  canari dans une galerie de mine (exemple « Pourquoi canari ? ») ; la tablette qui attend la confirmation
  (volet de la règle d’arrêt) ; deux camionnettes devant le même local de pompage (volet de l’action
  compensatoire).
- Dessinés en SVG, parce que les valeurs doivent être exactes : le seuil d’arrêt (3, 4 ou 5 retards sur 50) ; le
  contenu de la livraison A ; la séquence qui crée O81 puis O82 ; l’appel sans clé et avec clé ; la chronologie
  de l’incident.
- L’ancienne image d’ouverture (deux bons pour la même pompe) montrait la fin de l’histoire : elle devient
  l’exemple de la carte « action compensatoire ».

## Point à trancher par l’auteur

- La cause exacte du retard de B (consigne ou renvoi) reste volontairement ouverte dans la leçon, comme dans la
  version d’origine.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon (AGENTS.md § 6 et § 6 bis), sur les
deux langues.

- **Calculs refaits, tous justes** : 9/450 = 2 %, 5/50 = 10 %, écart de 8 points ; 14/500 = 2,8 % sous 3 % ;
  sur 50 demandes un retard vaut 2 points, donc 3 retards = 6 % (écart 4, on continue), 4 retards = 8 %
  (écart 6, arrêt), 5 retards = 10 % (écart 8) ; « dépasse d’au moins cinq points » équivaut bien à « gap ≥ 5 pp »
  du schéma ; 10 % de 500 demandes = 50 ; fenêtres 10/500 = 2 % et 12/500 = 2,4 % ; 49 + 2 = 51 ordres.
- **Origine du nom « canari »** : conforme au Google SRE Workbook (oiseaux plus petits, respirant plus vite,
  touchés avant les mineurs). La phrase « Le guide SRE de Google tire le nom de cette pratique » était
  ambiguë ; elle devient « rattache le nom de la méthode à cet usage des mineurs » (anglais aligné).
- **Création idempotente** : conforme à l’AWS Builders’ Library (identifiant fourni par l’appelant et réutilisé
  à chaque renvoi, réponse équivalente à la première, erreur si les paramètres diffèrent, ClientToken chez
  EC2). La source est désormais nommée dans le volet français. Le volet disait seulement « contrainte
  d’unicité » ; l’article exige que l’enregistrement de la clé et la création forment une opération atomique :
  phrase corrigée dans les deux langues (la contrainte d’unicité reste un exemple).
- **Lien avec la leçon précédente** : la leçon Hugging Face (ordre 72) mesure bien le délai avant le premier jeton.
- **Images** : les neuf images nouvelles regardées. Schémas : texte exact, chiffres justes. Photos Codex : sujet
  juste, aucun texte, aucune personne, rien d’anachronique dans la mine. `alt` corrigés : titres des schémas
  cités en minuscules comme dans l’image (« release A… », « how R17… », « incident timeline », « next day… ») ;
  la tablette de l’image d’attente est posée sur un support d’établi, pas « fixée » (FR et EN).
- **images.json** : ajout des consignes Codex des quatre photos (intro-atelier, canari-mine, attente-tablette,
  deux-camionnettes), au format existant.
- `pnpm valider` : 0 erreur, aucun avertissement pour cette leçon.

Point laissé à l’auteur : l’ancien schéma `repli.webp` porte l’heure « 10:09 » pour le trafic encore partagé,
alors que la décision est prise à 10 h 10 ; cohérent (avant la bascule), mais à regarder sur le site.
