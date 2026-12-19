# Relecture « Relire pour comprendre » — Retrouver la version qui a produit une décision

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation et l’enjeu n’étaient pas posés.** L’introduction parlait d’« une ingénieure » qui revient sur
   « une décision passée », sans dire quelle usine, quel service, ni pourquoi la question compte. L’introduction
   rappelle maintenant l’usine de rondelles de la leçon « Décider si on déploie un classifieur », raconte la
   rondelle 84 (expédiée à 9 h, envoyée en inspection à 14 h), pose l’enjeu (panne ou règle alors en vigueur ?),
   définit la version et annonce le second cas.
2. **Le passage de la photo au ticket arrivait sans raison.** « Passons au service de maintenance » changeait de
   système sans dire pourquoi. L’introduction de la leçon et celle du chapitre 3 expliquent désormais qu’un
   assistant RAG a plus de pièces à versionner, et que certaines (les documents) changent sans livraison ; le
   chapitre suit la demande dans l’ordre (index, passage, consigne, outil) et conclut sur T7.
3. **Le chapitre 2 ne disait pas pourquoi continuer une fois le seuil trouvé.** Son introduction explique
   maintenant qu’un score identique sur une seule photo peut cacher un changement de poids, ce que le responsable
   doit savoir avant de garder le nouveau seuil. Les cartes « prétraitement », « filiation des données » et
   « révision immuable » ont chacune une phrase qui dit quel problème elles résolvent à ce moment.
4. **Notions utilisées avant d’être définies.** Requête, livraison, index, trace, consigne complète, rejeu,
   environnement archivé et contrefactuel sont définis dans le texte visible au premier emploi. L’index l’était
   seulement dans le volet replié.
5. **Raison des choix absente.** Pourquoi l’identifiant plutôt que l’heure (mise en service progressive, avec un
   exemple) ; pourquoi l’empreinte plutôt que le nom (un nom peut désigner deux fichiers) ; pourquoi un commit
   plutôt que main (vérifié dans la documentation de huggingface_hub : main par défaut, commit en identifiant
   complet).
6. **Volet du rejeu incohérent.** Il disait que deux scores « affichés tous deux à 0,62 » pouvaient encadrer un
   seuil, alors que les seuils valent 0,70 et 0,55. Remplacé par 0,70, avec un schéma chiffré (0,6996 et 0,7004).
7. **Pas de synthèse.** Nouvelle carte « chaîne de preuves » : ce qu’il faut écrire à chaque requête pour la
   photo et pour le ticket, et la conclusion qui s’arrête au premier lien manquant.

Quatre questions ajoutées : l’heure pendant une mise en service progressive, ce qu’un serveur qui charge « main »
doit journaliser, pourquoi S3 seul ne suffit pas, le score affiché 0,70. Les `alt` des schémas existants
reprennent désormais leur texte anglais avec la traduction. Mêmes changements dans la version anglaise.

## Illustrations ajoutées

Neuf visuels, chacun regardé avant intégration :

- Générés par Codex : la ligne de tri avec caméra, aiguillage, bac d’inspection et bac d’expédition (illustration
  de la leçon, qui remplace une image de deux photos différentes contraire au cas « même photo ») ; les pixels de
  l’ébréchure (volet du prétraitement) ; la boîte d’archives scellée (exemple « lot figé ») ; les deux éditions du
  manuel et le fichier de bibliothèque fait sur l’ancienne (exemple de l’instantané du corpus).
- Dessinés en SVG, parce que les valeurs doivent être exactes : deux serveurs, deux livraisons à 9 h ; la
  branche main qui glisse de A à B ; le modèle de consigne et la consigne remplie de T7 ; l’arrondi à 0,70 qui
  cache deux décisions ; la chaîne de preuves.

## Vérification indépendante

Faite le même jour par un agent distinct de celui qui a repris la leçon.

- **Image d’ouverture supprimée** : plus aucune mention de `ouverture.webp` dans la leçon, sa traduction ni
  `images.json`. Les deux versions citent les mêmes fichiers d’image.
- **`revision` de huggingface_hub** : vérifié dans le guide « Download files from the Hub » (source de la leçon).
  Par défaut, la dernière version de la branche `main` est téléchargée. `revision` accepte une branche, une
  étiquette ou un commit, et un commit doit être donné par son identifiant complet, pas par sa forme courte de
  7 caractères. Le texte est exact.
- **Cohérence avec les leçons voisines** : l’usine, les voies expédition ou inspection, la règle « inspection si
  le score atteint le seuil » et le lien entre seuil, rappel et précision concordent avec « Décider si on déploie
  un classifieur ». La règle du 1er juin (gris puis bleu), l’outil qui enregistre le ticket et le passage par
  l’index concordent avec « Diagnostiquer un assistant RAG ». T7 reste un autre ticket que celui du 12 juin :
  l’index périmé n’y contredit pas l’index i7 à jour de la leçon voisine.
- **Calculs refaits** : 204 / 255 = 0,80 ; 204 / 200 = 1,02 ; 0,6996 et 0,7004 s’affichent tous deux 0,70 et
  tombent de part et d’autre du seuil 0,70 ; 0,62 < 0,70 et 0,62 ≥ 0,55.
- **Images** : les neuf nouvelles regardées. Sujets justes, texte des schémas exact et repris dans les `alt`,
  aucun texte, logo ni personne dans les photos.
- **Corrigé** :
  - le chapitre 4 appelait « rejouer » l’essai contrefactuel (« Rejoue la question de T7 avec I2 », question
    « Si le rejeu de T7 répond bleu »), alors que la leçon oppose justement rejeu et contrefactuel :
    « Repose la question de T7 » et « L’essai contrefactuel avec I2 répond bleu » (anglais : « Ask T7’s question
    again », « The counterfactual test with I2 ») ;
  - termes doubles ajoutés au premier emploi : « empreintes (hash) », « aiguilleur (router) » ;
  - introduction : « Cette fois, il demande » devient « le service demande » (pronom ambigu).
- `pnpm valider` : aucune erreur pour cette leçon, seulement des avertissements sur la longueur des titres.
