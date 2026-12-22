# Parcours de simulation : feuille de route

[Conception](../specs/2026-12-22-simulation/README.md) · [Suivi](../../../todo/2026-12-22-parcours-simulation.md).
**Rien ne commence avant la validation de l’architecture.**

## Vagues

Les leçons de chaque vague sont dans le [syllabus](../specs/2026-12-22-simulation/syllabus.md#vagues-de-production).

| Vague | Leçons | Ce que le lecteur y gagne |
| --- | ---: | --- |
| 0. Pilote | 2 | Une leçon facile et une difficile, pour juger la forme |
| 1. Les bases | 16 | Maths, physique et Python pour démarrer |
| 2. Modéliser et calculer | 14 | Écrire un modèle, maîtriser l’erreur |
| 3. Simuler | 14 | Équations différentielles, EDP, hasard, signal |
| 4. Ajuster et valider | 13 | **Tronc commun complet**, avec quatre études de cas |
| 5. Mesure et incertitude | 12 | Premier itinéraire spécialisé |
| 6. Signal, estimation et images | 14 | Kalman, problèmes inverses, tomographie |
| 7. Simulation physique | 14 | Éléments finis, solides, fluides |
| 8. Commande, énergie et hasard | 8 | Commande prédictive, files, réseau d’énergie |
| 9. IA scientifique | 8 | PINN, opérateurs, jumeaux |
| 10. Calcul haute performance | 3 | Processeurs multicœurs, GPU, calcul distribué |

Après la vague 4, l’ordre peut changer si le script l’accepte.

## Vague 0 : le pilote

Leçons **D1** (première simulation) et **E2** (chaleur dans un mur). E2 arrive avant ses prérequis : elle reste en
brouillon et l’annonce au lecteur.

- [ ] Ajouter le sujet « Simulation et calcul scientifique ».
- [ ] Moteur de simulation, gabarits `courbes` et `champ-1d`, testés contre Python.
- [ ] Extrait de code avec sortie vérifiée.
- [ ] Compléter AGENTS.md § 7 pour les schémas.
- [ ] Écrire D1 et E2 en français, les faire relire par un agent distinct, puis les traduire.
- [ ] Vérifier au clavier, sans JavaScript, sur téléphone et ordinateur.
- [ ] Noter le temps passé, le nombre de cartes et les défauts trouvés.
- [ ] **Validation de l’auteur sur le site avant la vague 1.**

La forme est revue si une erreur de fond passe les relectures, si une simulation est inutilisable sur téléphone, ou si
l’auteur trouve les cartes trop chargées.

## Circuit d’une leçon

1. Relire la fiche du syllabus. Vérifier que chaque prérequis est vraiment enseigné ; corriger `programme.yaml` si besoin.
2. Ouvrir les sources primaires.
3. Calculer les nombres en Python et écrire les tests.
4. Écrire la leçon en français, avec schémas et simulation.
5. Relecture scientifique par un agent distinct : unités, hypothèses, calculs refaits, sources ouvertes.
6. Relecture de lisibilité, chaque image regardée.
7. Traduction anglaise complète, relue par un agent distinct.
8. `pnpm check && pnpm test && pnpm valider && pnpm build && pnpm e2e`, puis captures aux deux largeurs.
9. Publication en brouillon. L’auteur valide, puis `statut: publie`.

## Fin d’une vague

- Toutes les leçons ont passé le circuit et le script passe.
- Les leçons proches du site renvoient vers les nouvelles.
- Le suivi et TODO.md sont à jour.
- L’auteur décide de la suite.

## Rythme et risques

En robotique, 21 leçons ont été écrites en brouillon en une journée. **Le frein attendu est la relecture par l’auteur**,
pas l’écriture. Aucune date n’est donnée avant les mesures du pilote.

| Risque | Parade |
| --- | --- |
| Volume trop grand à relire | Vagues courtes ; arrêt possible après la vague 4, avec un parcours complet |
| Erreur scientifique | Calculs testés, relecture distincte, sources ouvertes |
| Cartes trop chargées | Démonstrations et code long dans « en savoir plus » |
| Doublons avec vision et trigonométrie | [Table de correspondance](../../audits/2026-12-22-simulation/README.md#leçons-communes-avec-le-parcours-de-vision) |
| Code CUDA ou MPI non exécutable | Vérifier le matériel avant la vague 10 |
| Temps de construction du site | Le mesurer à chaque vague |
