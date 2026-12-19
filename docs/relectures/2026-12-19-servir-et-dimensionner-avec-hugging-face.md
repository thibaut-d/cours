# Relecture « Relire pour comprendre » — Servir et dimensionner avec Hugging Face

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Faits techniques vérifiés le jour même dans la documentation officielle de Hugging Face (Jobs,
Inference Providers, Inference Endpoints : autoscaling et tarifs, téléchargement depuis le Hub).

## Défauts trouvés, du plus grave au moins grave

1. **Le paradoxe du coût reposait sur une notion jamais présentée.** Le chapitre 4 opposait le « relevé de
   coût » de A et le « temps de capacité alloué » à B, mais la leçon ne disait nulle part comment chaque offre se
   paie. Le lecteur devait deviner pourquoi B coûte même sans appel. Nouvelle carte de synthèse « mode de
   facturation » à la fin du chapitre 2 (Jobs à la seconde, Providers à l’usage, Endpoints à la minute et par
   réplique), avec un tableau, et rappel dans l’introduction du chapitre 4.
2. **La situation n’était pas posée.** L’introduction définissait « servir » puis passait à la méthode ; le
   service de maintenance, le modèle déjà choisi sur le Hub et la question à trancher (quelle offre pour chaque
   usage, combien de répliques, quel coût) n’apparaissaient qu’au chapitre 1 ou jamais. Introduction réécrite en
   trois temps : où en est l’équipe, ce qui bloque, ce que le lecteur sait et saura faire.
3. **Les trois offres étaient introduites sans dire quel problème chacune résout.** Chaque carte du chapitre 2
   s’ouvre maintenant sur la raison de l’offre (personne n’attend la nuit ; appels épars le jour ; besoin de
   choisir le matériel et la révision). Le chapitre 3 dit pourquoi Jobs n’est pas en lice et pourquoi B est
   « déjà chaud ».
4. **Un piège réel manquait pour le lot de nuit.** Selon la documentation de huggingface_hub, un job s’arrête
   par défaut après 30 minutes, démarrage compris : le lot de 110 minutes aurait été coupé à 1 h 30 avec
   480 résumés sur 2 400. Ajout d’un exemple chiffré, du réglage à 2 h et d’une question ; le volet mentionne le
   job planifié par expression CRON.
5. **Le démarrage à froid restait abstrait.** La descente à zéro après 15 minutes sans demande, la réponse 502
   pendant le chargement et l’absence de file côté serveur (documentation Autoscaling) sont maintenant expliquées
   sur la carte du point de terminaison, avec un schéma et une question.
6. **Le 95e centile tombait sans justification.** Pourquoi pas la moyenne ? Exemple chiffré ajouté (90 appels à
   0,5 s et 10 à 6 s : moyenne 1,05 s, p95 6 s). Le passage « au mieux, 94 demandes » est désormais expliqué
   (rangs 95 à 100 tous au moins à 2,4 s).
7. **Transitions et définitions manquantes.** File d’attente définie au premier emploi ; raison de la pointe de
   20 appels ; place de la carte « nombre de répliques » avant les mesures ; routage d’Inference Providers
   (choix par défaut, bascule si un fournisseur est en panne) qui explique pourquoi une mesure peut changer de
   fournisseur ; commit complet exigé par le paramètre revision.

Quatre questions ajoutées : le délai maximal du job, le premier appel après une descente à zéro, la moyenne
contre le p95, la facturation à l’usage contre la capacité allouée. Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Huit visuels nouveaux, chacun regardé avant intégration, plus la photo d’ouverture déplacée en exemple :

- Générés par Codex : le bureau de maintenance mi-jour mi-nuit en tête de leçon ; la pompe consignée du
  ticket 42 (exemple de « tâche réussie ») ; le routeur qui contourne un fournisseur en panne (exemple de
  « API fournisseur ») ; le plan retenu jour et nuit (exemple de « choix de capacité »).
- Dessinés en SVG, parce que les valeurs doivent être exactes : le tableau des trois offres et de leur
  facturation ; le délai maximal de 30 minutes et ses 480 résumés ; la descente à zéro et la réponse 502 ; la
  moyenne qui cache les appels lents.
- Réemploi : l’ancienne image d’ouverture (deux serveurs identiques et une pile de tickets) illustre désormais
  « deux répliques, une seule file ».

## Vérification indépendante

Le 2026-12-19, par un agent distinct de celui qui a repris la leçon. Faits revérifiés le jour même dans la
documentation officielle de Hugging Face (guide Jobs de huggingface_hub, Schedule Jobs, Autoscaling et Pricing
d’Inference Endpoints, Inference Providers, téléchargement depuis le Hub). Chaque image nouvelle regardée.

Faits confirmés : délai maximal de 30 minutes par défaut des jobs, facturation des jobs à la seconde, jobs
planifiés par expression CRON ou raccourci (@daily…), descente à zéro après plus de 15 minutes sans demande
(à activer), réponse 502 pendant le chargement et absence de file côté serveur, facturation des répliques à la
minute pendant le démarrage et l’exécution, formule de prix au nombre minimal de répliques, routeur qui
équilibre prix, vitesse et fiabilité et bascule si un fournisseur est en panne ou limite les appels, suffixes
« :fastest » (plus haut débit) et « :cheapest » (moins cher), commit complet exigé par revision.

Corrections faites, dans les deux langues :

1. **Montants rendus plausibles (changement d’échelle, tout divisé par 100).** Les anciens montants (A 4,50 €,
   B 5,40 € pour 100 demandes en 100 s) valaient environ 194 € de l’heure pour deux répliques, quand la page de
   tarifs affiche 0,80 à 1 dollar de l’heure pour un L4 ou un A10G, et 4,5 centimes par résumé court pour A.
   Nouveaux montants : A 0,045 €, B 0,054 € pour la fenêtre ; coût pour 1 000 résumés utilisables : 0,60 € (A)
   et environ 0,56 € (B) ; avec 100 s d’inactivité en plus, B coûte 0,108 €, soit environ 1,13 € pour 1 000
   (au lieu de 10,80 € et 0,1125 € par succès). Les comparaisons et conclusions ne changent pas (A moins cher
   sur la fenêtre, B moins cher par résumé utilisable, B plus cher que A si ses répliques attendent). Le coût
   unitaire est désormais présenté pour 1 000 résumés, plus lisible. Ajout dans le « en savoir plus » d’un
   contrôle d’ordre de grandeur (0,054 € pour 100 s et deux répliques ≈ 0,97 € par réplique et par heure ;
   A ≈ 1,70 € par million de jetons) et de la précision que le tarif horaire est réparti à la seconde pour
   simplifier alors que la facture compte des minutes. Changés : cartes « coût par tâche réussie » et « temps
   inactif », première question du chapitre 4, alt des deux schémas.
2. **Schémas redessinés.** `cout.webp` et `sensibilite.webp` n’avaient pas de source : SVG de remplacement
   `schemas/cout.svg` et `schemas/sensibilite.svg` (nouveaux montants, colonne « per 1,000 usable », rappel
   « A stays at €0.60 per 1,000 usable »), convertis par `scripts/svg-en-webp.mjs`.
3. **Délai maximal du job précisé.** La documentation le fait courir dès le début de l’exécution,
   téléchargement de l’image compris ; l’attente d’une machine libre n’est pas comptée (scheduling_timeout à
   part). « Compté depuis le lancement » est remplacé par cette règle, et il est dit que les dix minutes de
   démarrage de l’exemple comptent.
4. **Fuseau horaire des jobs planifiés.** La documentation ne le précise pas : le texte le dit au lieu de
   laisser croire qu’il est documenté.
5. **« Un job exécute une commande qui se termine » nuancé.** La documentation montre qu’un job peut exposer
   un port et faire tourner un serveur. Le texte dit maintenant qu’un job exécute une commande jusqu’à son
   terme, dans la limite de son délai maximal, et qu’y lancer un serveur reviendrait à refaire à la main, sans
   descente à zéro ni ajout automatique de répliques, ce qu’offre un point de terminaison ; même nuance dans
   l’introduction du chapitre 3.
6. **Alt du schéma de routage** (`routage.webp`, lecon.yaml, lecon.en.yaml, images.json) : le fournisseur 1
   n’est pas barré, la croix rouge et « down » sont sous sa boîte, reliée par une flèche en pointillés.

Images nouvelles regardées : intro-deux-usages, cas-pompe, routage, plan-jour-nuit (générées : sujet juste,
aucun texte dans les photos, aucune personne ni logo) ; 01-offres, 02-delai-max, 03-zero-replique,
04-moyenne-p95 (SVG : textes et proportions justes, p95 au rang 95, moyenne 1,05 s sous la limite).

`pnpm valider` : zéro erreur pour cette leçon (un avertissement préexistant sur la longueur du titre anglais).

## Point restant pour l’auteur

Les nouveaux montants sont des hypothèses de cours calées sur les ordres de grandeur publiés le 2026-12-19 ;
les tarifs des fournisseurs d’Inference Providers varient beaucoup selon le modèle.
