# Relecture « Relire pour comprendre » — Industrialiser des systèmes agentiques

Date : 2026-12-22. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes, trop peu d’illustrations. La leçon avait déjà été relue (commits
« Réordonner le chapitre 1… » et « Nommer les scénarios par leur nombre de crédits… ») ; ces corrections sont
gardées. Difficultés repérées à la relecture éditoriale, pas observées chez un lecteur. Leçons voisines lues sans
modification (LangGraph, Claude Agent SDK, MCP) : même incident 504, pool de 40 à 10 à la v2.14, passerelle à 30 s,
ingénieur d’astreinte.

## Défauts trouvés, du plus grave au moins grave

1. **La situation de départ n’était pas posée.** L’introduction disait que l’agent « doit maintenant servir
   plusieurs équipes » sans dire comment il tournait jusque-là ni pourquoi le service se réduit à rendre une taille
   de pool. Elle raconte maintenant le script lancé à la main par l’ingénieur d’astreinte (personnage des leçons
   voisines), signale la suite comme une mise en scène du cours, et justifie la question étroite : la bonne réponse,
   10 connexions, est connue, donc chaque incident peut être jugé. Le pool est défini au premier emploi.
2. **Les chapitres s’enchaînaient sans dire quel problème chacun reprend.** Les introductions des chapitres 1 à 8
   partent désormais de ce que le chapitre précédent laisse ouvert (la clé n’empêche pas deux workers ; le refus
   d’écriture tardive ne protège pas un autre logiciel ; borner les essais ne borne ni le temps ni l’argent ; la
   maquette fait confiance à l’équipe déclarée ; le conteneur ne tourne pas seul ; le service ne restera pas figé).
   L’introduction de la leçon annonce le rôle de chaque chapitre, et une carte de synthèse en fin de chapitre 1,
   « un problème par chapitre », le montre en schéma.
3. **Le crédit était utilisé dès le chapitre 2 et défini seulement dans un volet replié du chapitre 5.** Nouvelle
   carte « crédit » au chapitre 2 : unité de budget, un crédit par prise, budget = solde + essais, et pourquoi des
   crédits plutôt que des euros. Une question de fin de chapitre l’éprouve.
4. **Notions employées avant d’être définies dans le texte visible.** La transaction (carte « transaction courte »)
   n’était définie que dans un volet : la carte « prise indivisible » la définit. Le pod apparaissait sur les schémas
   des sondes sans être nommé : l’introduction du chapitre 7 le définit. Les champs du dossier (échéance, crédits,
   tentative, bail) renvoient maintenant au chapitre qui les explique.
5. **Changements de sujet dans un chapitre.** La carte « négation » passait de l’API au lecteur sans transition ;
   « reprise espacée » ne disait pas de quel appel il s’agissait ; « image de conteneur » passait des droits à Docker ;
   « dimensionnement » des sondes au nombre de workers ; « rejeu local » du budget d’erreur aux étapes de livraison.
   Une phrase de transition est ajoutée à chacune. « L’ancien lecteur » est présenté comme celui du script.
6. **« 7 s de première lecture »** laissait deviner de quoi il s’agissait : « première lecture de la note ».

Deux questions ajoutées (crédits plutôt qu’euros ; pourquoi 12 workers et non 8). Mêmes changements dans la
version anglaise. Chiffres refaits : 2 × 4 = 8 et 8 / 0,70 = 11,43 → 12 ; 0,026 + 0,026 = 0,052 > 0,050 ;
0,050 − 0,026 = 0,024 ; budget 2 = solde 1 + 1 essai ; sur le schéma de Little, à t = 5,25 exactement huit demandes
sont en cours (arrivées de 1,5 à 5 s). Le pod comme plus petite unité que Kubernetes crée et gère suit la
documentation Kubernetes (Pods).

## Illustrations ajoutées

Neuf visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex (sans texte) : le bureau d’astreinte et la salle de serveurs en tête de leçon ; le rail à bons
  d’une cuisine, comparaison de la file durable et de ses limites (exemple de « file durable ») ; un péage à six
  cabines dont une seule ouverte, comparaison du vrai plafond (exemple de « vrai plafond ») ; un interrupteur sous
  capot, comparaison de l’action sensible (exemple de « action sensible »). Les trois comparaisons sont annoncées
  comme telles dans le texte.
- Dessinés en SVG, parce que les étiquettes et les chiffres doivent être exacts : 59 un problème par chapitre ;
  60 le dossier K7 avant et après une prise ; 61 tous les états réunis (volet de « état de sortie ») ; 62 la course
  au budget de deux branches (volet de « réservation de budget ») ; 63 la loi de Little en barres (exemple de
  « dimensionnement »). Ces SVG sont écrits à la main dans `schemas/`, hors du script
  `scripts/schemas/industrialiser-des-systemes-agentiques.mjs`, qui ne les efface pas.

## Points laissés à l’auteur

- La mise en scène de l’introduction (l’ingénieur d’astreinte lançait le script à la main) est une transposition
  cohérente avec les leçons voisines, pas un fait du brouillon.
- Le schéma 61 relie attente et actif à une même barre vers les quatre arrêts : c’est une simplification (revue et
  echec surviennent pendant le travail, expire et budget surtout à la prise), dite dans le volet.

## Vérification indépendante

Date : 2026-12-22. Agent distinct de celui qui a fait la reprise (AGENTS.md § 6 et § 6 bis).

Contrôles faits sans changement :

- Script des schémas : `scripts/schemas/industrialiser-des-systemes-agentiques.mjs` n’écrit que les 58 schémas 01 à 58
  et ne supprime rien. Relancé dans un dossier temporaire, il redonne à l’identique les 58 SVG du dépôt ; les
  schémas 59 à 63 n’y figurent pas et ne seraient donc ni écrasés ni effacés. `git status` : aucun des 58 webp
  existants n’est modifié ; seuls les 9 visuels nouveaux et leurs 5 SVG sont ajoutés.
- Calculs refaits : 2 × 4 = 8 ; 8 / 0,70 = 11,43, arrondi à 12 ; 0,026 + 0,026 = 0,052 > 0,050 ; 0,050 − 0,026 = 0,024
  < 0,026 ; budget 2 = solde 1 + 1 essai (cohérent avec le schéma 09, le faux conflit et l’exercice « 2 essais, 1
  crédit → 3 ») ; schéma 63 : barres d’arrivée k × 0,5 s (k = 0 à 12), largeur 4 s, ligne à x = 427 soit t = 5,25 ;
  les demandes en cours sont celles arrivées de 1,5 à 5 s, soit 8, et toute coupe entre t = 4 et t = 6 en traverse 8.
- Carte « crédit » : conforme au volet du chapitre 5 (crédit indivisible, consommé même si le worker est
  interrompu, mis en correspondance avec le coût maximal d’un appel) et au commit « Nommer les scénarios par leur
  nombre de crédits… » (scénarios à deux et à un crédit, prise refusée faute de crédit → état budget).
- Scène d’ouverture : l’ingénieur d’astreinte, « la personne de garde pour les incidents », est défini de la même
  façon dans les cours Claude Agent SDK, LangGraph et multi-agents ; l’incident (v2.14, 14 h 02, pool de 40 à 10,
  passerelle à 30 s) est identique. L’introduction présente bien la suite comme imaginée par le cours.
- Alignement FR/EN carte pour carte : mêmes cartes, exemples, volets et images ; `pnpm valider` ne signale aucune
  erreur d’alignement.
- Neuf visuels regardés : les quatre photos ne portent aucun texte lisible (écran et bons flous), aucune personne,
  aucun logo ; les cinq schémas ont un texte exact, sans faute, entièrement repris dans les `alt` des deux langues.

Corrections faites (dans les deux langues) :

1. Volet de « un problème par chapitre » : « la maquette n’en montre qu’une petite part, son image de conteneur »
   oubliait le bac à sable, que la maquette réalise aussi (docker run sans réseau, en lecture seule). Reformulé pour
   suivre l’avis de mise en service : la maquette montre son image de conteneur et son bac à sable ;
   authentification, tests de charge, déploiement réel et effets externes restent à valider.
2. Définition du pod alignée sur la page Kubernetes (Pods) : « la plus petite unité déployable que l’on peut créer
   et gérer dans Kubernetes » (au lieu de « que la plateforme crée et gère »).
3. Volet de « réservation de budget » : les 0,026 € réservés par A sont le coût maximal de son appel si la sortie est
   limitée à 1 000 jetons, ce qui relie la ligne au calcul du coût maximal de la carte « coût par appel ».
4. Volet de « état de sortie » : une phrase dit maintenant que le schéma 61 simplifie (une même barre relie attente et
   actif aux quatre arrêts, sans dire lequel mène à quel arrêt).
5. `alt` de l’illustration d’ouverture : ajout de la lampe de bureau et de la plante, visibles sur la photo.

`pnpm valider` : aucune erreur pour cette leçon (les deux erreurs restantes concernent
`evaluer-et-superviser-des-agents-ia`, en cours dans une autre session) ; avertissements de longueur de formule
habituels.

Point restant pour l’auteur : la scène de l’astreinte qui lançait le script à la main reste une transposition, à
confirmer.
