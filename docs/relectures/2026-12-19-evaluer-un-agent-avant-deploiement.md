# Relecture « Relire pour comprendre » — Évaluer un agent LLM avant son déploiement

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur. Mêmes changements dans `lecon.yaml` et `lecon.en.yaml`.

## Défauts trouvés, du plus grave au moins grave

1. **La différence entre parcours prédéfini et agent n’était jamais définie.** Toute la leçon compare un agent
   à deux workflows, mais le lecteur devait deviner ce qui les distingue ; « workflow » n’apparaissait qu’entre
   parenthèses. Nouvelle carte « parcours prédéfini et agent » en tête du chapitre 2 : le code fixe l’ordre des
   appels, ou le modèle choisit l’étape suivante. Elle reprend la distinction et le conseil de simplicité de la
   source Anthropic « Building effective agents ». Le « serveur », lui aussi jamais présenté, est défini dans la
   carte « choix du prochain outil ».
2. **L’introduction ne posait ni l’enjeu ni l’objectif.** Elle annonçait trois services et deux jeux de données
   sans dire pourquoi hésiter : un compteur qui manque certaines nuits, un agent plus souple mais plus coûteux
   et variable. Le « pilote » n’était pas défini et rien ne disait ce que le lecteur saurait faire. Elle donne
   maintenant le problème, les prérequis supposés, la nature fictive des deux jeux et les compétences visées.
3. **Les sept nuits étaient éparpillées.** N1 à N7 apparaissaient une par une, sur plusieurs chapitres, sans
   vue d’ensemble ; « N7 » était cité avant d’avoir été présenté. La carte « mesure admissible » présente
   maintenant les nuits et les trois champs de contrôle (zone, night, complete). Un tableau des sept nuits
   (principal, secours, statut attendu) accompagne la carte « référence humaine », qui est elle-même ce tableau.
4. **Le mot-clé « contrat de preuve » n’était pas défini** dans le texte visible ; c’est fait dans sa première
   phrase. Les seuils des statuts (au moins 60 L, 0 L, entre les deux) passent du volet replié au texte
   visible de la carte « statut inconnu ».
5. **Les introductions de chapitre ne disaient pas pourquoi maintenant.** Chaque introduction relie désormais
   le chapitre au précédent : contrat fixé, puis choix de l’architecture ; réponses obtenues, puis référence ;
   une seule exécution sur des nuits choisies, puis régularité et jeu réservé ; champs exacts, puis message
   libre.
6. **La question posée sur N5 et N6 restait en suspens** : la carte annonce que le chapitre suivant y répond,
   et la carte « référence humaine » le dit.
7. **La variabilité n’était pas expliquée** : la carte dit pourquoi un modèle peut changer de choix (tirage
   des mots) et un exemple chiffré distingue taux par essai et taux de cas toujours réussis.
8. **Mots-clés à définir** : « recette » est défini dans sa carte.
9. **Pas de synthèse.** Nouvelle carte « chaîne d’évaluation » : contrat, référence, sept nuits rejouées, jeu
   réservé, seuils, décision ; elle rappelle l’essai qui manque.

Deux questions ajoutées : qui décide qu’un relevé fait foi dans l’agent (chapitre 2) ; quel taux rapporter
quand 13 essais sur 15 réussissent mais un seul cas sur trois à tous les essais (chapitre 4).

## Illustrations ajoutées

Dix visuels nouveaux, chacun regardé avant intégration. Les schémas 10 à 15 existants ont été vérifiés contre
le texte et gardés.

- Générés par Codex, sans texte : la serre à l’aube avec compteur et vanne (illustration de la leçon) ; la pompe
  allumée devant une vanne fermée (exemple « contrat de preuve ») ; deux serres aux compteurs identiques
  (exemple « mesure admissible ») ; le compteur muet, câble débranché (exemple « statut inconnu ») ; deux
  compteurs sur le même tuyau (exemple « secours conditionnel »).
- Dessinés en SVG, parce que les valeurs doivent être exactes : parcours prédéfini et agent ; la boucle de
  l’agent, qui décide quoi ; le tableau des sept nuits ; les répétitions (exemple construit, 13/15 et 1/3) ; la
  chaîne d’évaluation.

## Points que l’auteur peut trancher

- Le tableau des sept nuits met un tiret dans la colonne du secours pour N1 à N3 : la leçon ne dit pas ce que
  donnerait le secours ces nuits-là. Le tiret signifie qu’il n’a pas besoin d’être consulté. C’est une déduction
  tirée des règles d’arrêt des deux services.
- L’exemple des répétitions (trois cas, cinq essais) est construit pour l’illustration et présenté comme tel ;
  il ne vient pas des sources.

## Vérification indépendante

Date : 2026-12-20, par un agent distinct de celui qui a fait la reprise. Les deux langues ont été relues, les
dix visuels nouveaux regardés, et les schémas 10 à 15 confrontés au texte modifié.

- **Source Anthropic relue** (« Building effective agents », Erik Schluntz et Barry Zhang, 19 décembre 2024).
  La page définit les workflows comme des systèmes où le modèle et les outils suivent des chemins de code
  prédéfinis. Les agents y dirigent eux-mêmes leur déroulement et leur usage des outils. Elle recommande la
  solution la plus simple possible et de n’ajouter de la complexité que si elle améliore le résultat de façon
  démontrée. La carte et son volet reprennent maintenant ces formulations. Le volet cite aussi le compromis
  que la page décrit : les systèmes agentiques échangent souvent du délai et du coût contre de meilleurs
  résultats. C’est ce qui fonde le « prix » de l’agent.
- **Tirage des mots** : « tire ses mots au hasard parmi les plus probables » était trop étroit. Le tirage suit
  les probabilités calculées par le modèle, sans se limiter aux plus probables. La phrase devient « le plus
  souvent, un modèle de langage tire chaque mot de sa réponse au hasard, selon les probabilités qu’il a
  calculées ».
- **Exemple des répétitions** : calcul refait (5 + 4 + 4 = 13 sur 15, soit 86,7 % ; un cas sur trois réussi à
  chaque essai). Le schéma 19 concorde : échec au troisième essai du cas 2 et au cinquième du cas 3. La carte
  dit maintenant « exemple fictif ». La réponse à la question du chapitre 4 ne dit plus « combien de cas on
  pourrait confier sans vérification », ce que cinq essais ne garantissent pas. Elle dit la part des cas
  réussis à chaque essai.
- **Tiret du tableau des sept nuits** : il découle des règles de la leçon. Le parcours avec secours ne lit le
  secours que si la première mesure est absente ou invalide, et l’agent s’arrête à la première mesure
  admissible. Le schéma 16 porte maintenant une légende sous le tableau (« — : not read, primary valid »),
  reprise dans l’`alt` des deux langues.
- Traduction anglaise : « read a reading in JSON format » corrigé en « read a meter record in JSON format ».
- Images générées : sujets justes, aucun texte, aucune personne, `alt` conformes. Schémas 16 à 20 : texte
  exact, chiffres conformes à la leçon.

Point restant pour l’auteur : le schéma 10, plus ancien, écrit le statut « no flow », alors que les schémas 3
et 16 utilisent le code de la simulation « zero ». Les deux noms sont présents dans le texte (« aucun débit »,
code zero), mais un lecteur peut croire à deux statuts. Faut-il aligner le schéma 10 sur le code « zero » ?

`pnpm valider` : 0 erreur pour cette leçon (avertissements : titres de sept mots).
