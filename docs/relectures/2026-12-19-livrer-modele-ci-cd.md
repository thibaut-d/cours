# Relecture « Relire pour comprendre » — Livrer un modèle avec la CI/CD

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction commençait par « En rejouant une matinée de la pompe
   P17, l’équipe qui a validé B9… » : l’atelier, ce que décide le modèle, le « service », la fiche 31 et le
   résultat de la leçon précédente étaient supposés connus. L’introduction présente maintenant l’atelier et
   son service de 8 h, rappelle que B9 a détecté 17 pannes sur 20 et a été inscrit sous la fiche 31, dit ce que
   signifie livrer, puis pose le problème (des tests au vert ne prouvent pas que le service installé exécute la
   version validée) et ce que le lecteur saura faire.
2. **Les chapitres s’enchaînaient sans dire pourquoi.** Chaque introduction dit maintenant quel problème le
   chapitre résout : fixer la réponse attendue (1), savoir ce que prouvaient les tests au vert (2), prouver
   quel fichier le service a ouvert (3), empêcher le retour de l’erreur sur une autre machine (4). La dernière
   carte du chapitre 1 annonce le chapitre 2 ; la carte du test d’intégration montre pourquoi il était le seul à
   pouvoir voir l’erreur.
3. **V0 surgissait sans origine.** L’ancienne règle apparaissait dans l’introduction du chapitre 3 sans dire
   d’où elle venait ni pourquoi la soupçonner. Elle est maintenant présentée comme restée d’une installation
   précédente, et le calcul 15 ÷ 3 = 5 relie le soupçon à l’écart observé.
4. **Termes employés avant d’être définis.** Requête de référence, forêt aléatoire, intégration continue (la CI
   était seulement nommée), empreinte, contre-épreuve, contrôle bloquant et signal « prêt » sont définis au
   premier emploi, dans le texte visible ; le réglage externe est nommé (variable d’environnement).
5. **Choix non justifiés.** Pourquoi une matinée d’août (tout y est connu, elle vérifie le logiciel et pas la
   qualité de B9), pourquoi le 0,64 du collègue ne vaut pas (autre fichier de la même méthode), pourquoi un
   seul changement dans la contre-épreuve, pourquoi un paquet unique, pourquoi ne pas reconstruire l’image,
   pourquoi rejouer P17 sur chaque copie : ces raisons passent dans le texte visible.
6. **Pas de synthèse.** Nouvelle carte « chaîne de livraison » en fin de leçon : les sept étapes, du test du
   code au mode miroir, avec la question à laquelle chacune répond, et la relecture de l’incident (la version
   qui chargeait V0 aurait été arrêtée deux fois en préproduction).

Quatre questions ajoutées : pourquoi rejouer une matinée connue, pourquoi le schéma accepte la moyenne fausse,
pourquoi la contre-épreuve ne change qu’une chose, quelle étape arrête une version qui charge V0. Mêmes
changements dans la version anglaise.

## Illustrations ajoutées

Neuf visuels, chacun regardé avant intégration :

- Générés par Codex : le capteur de vibrations sur le palier d’une pompe (exemple de la requête de référence) ;
  préproduction et production, même programme, résultats vers un journal d’essai ou des ordres de travail
  (exemple de la préproduction) ; le répartiteur qui n’envoie rien à une copie non prête (exemple du contrôle
  bloquant).
- Dessinés en SVG, parce que les valeurs ou les libellés doivent être exacts : intégration, livraison et
  déploiement continus ; le tableau des quatre tests, dont seul le test d’intégration voit l’erreur ; deux
  lignes de réglage qui ne diffèrent que d’un caractère et leurs empreintes SHA-256 réelles (914c5076…,
  e4e04a09…) ; ce qui va dans l’image et ce qui reste propre à chaque environnement ; le mode miroir ; la
  chaîne de livraison en sept étapes (image de la carte de synthèse).

L’illustration de tête (deux ordinateurs devant un banc d’essai de pompe) est conservée.

## Vérification indépendante

Faite le 2026-12-19 par un agent distinct de celui qui a repris la leçon.

- **Faits vérifiés.** Documentation GitHub (Deployments and environments) : un environnement peut exiger
  l’accord de relecteurs désignés (required reviewers, jusqu’à six personnes ou équipes, un seul accord suffit) ;
  le job qui vise l’environnement attend cet accord. La phrase du « en savoir plus » de la carte « livraison
  continue » est exacte. Empreintes du schéma 03 recalculées (`printf 'threshold = 0.60' | sha256sum`) :
  914c5076… et e4e04a09…, conformes au schéma et au texte. Calculs refaits : 17 ÷ 20 = 85 %, (6 + 9) ÷ 2 = 7,5,
  (6 + 9 + 0) ÷ 3 = 5, 15 ÷ 3 = 5.
- **Images.** Les neuf images nouvelles regardées : texte exact, chiffres justes, aucun logo ni personne ; les
  `alt` reprennent tout le texte.
- **Corrections, dans les deux langues.**
  - Schéma 03 : le texte précise que le calcul porte sur les 16 caractères de chaque ligne, sans retour à la
    ligne (sinon un `echo` donne une autre empreinte et l’étudiant croit à une erreur).
  - Le dessin du répartiteur porte « router » alors que le texte dit « répartiteur de trafic (load balancer) » :
    le texte signale maintenant ce libellé ; en anglais, « traffic router » devient « load balancer ».
  - Le rappel est défini dès l’exemple du mode miroir (« rappel (recall) … la part des pannes confirmées qu’il
    avait signalées »), et non plus seulement dans la dernière question.
  - Termes doubles ajoutés en français : test unitaire (unit test), schéma d’entrée (input schema), test aux
    limites (boundary test), test d’intégration (integration test), variable d’environnement (environment
    variable).
  - Anglais : « Connected as it is to real readings » laissait croire que le service était déjà branché ;
    remplacé par « If it were connected to real readings as it stands ». Dans l’introduction, « hours since its
    last service » se confondait avec « the service » (le programme) : « last maintenance service ».
- **Reste pour l’auteur.** Le « contrôle de couverture » (en savoir plus du test unitaire) n’est pas défini dans
  cette leçon ; il suppose la leçon précédente. Titres de chapitres au-delà de six mots (avertissements).
- `pnpm valider` : 0 erreur pour cette leçon, avertissements de longueur de titre seulement.
