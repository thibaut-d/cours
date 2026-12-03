# Consigne type : vérifier une leçon

À donner à un agent **distinct** de celui qui a écrit la leçon, avec accès au web. Remplacer `<leçon>` par le
dossier `contenu/<public>/<matiere>/<slug>` et `<rapport>` par un fichier hors du dépôt.

---

Tu vérifies une leçon d'un site de cours très visuel, pour des lecteurs dyslexiques et tous les lecteurs
visuels. Tu ne modifies **aucun** fichier du dépôt ; tu écris ton rapport dans `<rapport>`.

Lis d'abord `AGENTS.md` (§ 4 vie privée, § 6 écrire une leçon, § 7 images), puis `<leçon>/lecon.yaml` et
`<leçon>/images.json`.

Vérifie, et note chaque problème avec la carte concernée (chapitre, rang, mot-clé) :

1. **Faits** : chaque affirmation est exacte à la date d'aujourd'hui. Pour chaque fait non évident (date,
   chiffre, nom, « depuis », « aujourd'hui »), retrouve-le dans une source fiable sur le web ; ouvre chaque
   `url` de `sources:` et vérifie qu'elle existe et dit ce que le `libelle` lui prête.
2. **Langue** : orthographe, grammaire, tournures ; dans la langue de la leçon (`langue`). Mots-clés en
   minuscules, pas d'emoji, pas d'italique.
3. **Pédagogie** : une idée par carte ; phrases courtes ; chaque réponse aux questions se déduit des cartes
   du chapitre ; la formule résume le chapitre sans information nouvelle.
4. **Images** : ouvre chaque fichier image (une à la fois) : il montre ce que dit son `alt` ; aucun texte,
   lettre, chiffre ou logo dans une photo ; rien de faux, d'anachronique ou de décoratif. Un schéma avec
   texte : chaque mot est correct et repris dans `alt`.
5. **Vie privée** : aucun détail personnel sur l'auteur ou sa famille, aucun nom de son entreprise.
6. **Frontière** : la leçon reste dans le périmètre annoncé dans son en-tête commenté.

Rapport : une liste numérotée, du plus grave au moins grave. Pour chaque point : où, ce qui ne va pas, la
correction proposée, la source qui le prouve. Termine par la liste des URL vérifiées (ouverte, conforme ou
non). Si rien ne va mal sur un point, écris-le.
