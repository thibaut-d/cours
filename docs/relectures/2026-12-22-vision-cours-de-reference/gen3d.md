# Rapport « gen3d » : leçons 51 (génération), 54 (suivi vidéo), 56 (profondeur 3D)

Les nombres proposés ont été recalculés. Rien n'a été modifié dans le dépôt.

## 1. Sources

**Ouvertes, sections lues**

| Source | Sections lues |
|---|---|
| Step-by-Step Diffusion, https://arxiv.org/abs/2406.08929 | §1.1–1.3, 2–2.1, fin 2.3, 3.2–3.3 (gaz, deux points), 4.1–4.4 (flow matching) |
| MIT 6.S184, notes 2026, https://diffusion.csail.mit.edu/2026/docs/lecture_notes.pdf | §3.2–3.3, résumé 14, §4.1 |
| Yang Song, https://yang-song.net/blog/2021/score/ | score, Langevin, pièges, plusieurs niveaux de bruit ; figures regardées |
| Prince, Understanding Deep Learning, PDF v5.0.3 (https://udlbook.github.io/udlbook/) | §15.2, 18.1–18.2, 18.4 (survol), 18.6.2, 18.7 |
| Foundations of Computer Vision, https://visionbook.mit.edu | §32.8, 40.2–40.4, 44.2–44.3, 45.2–45.4, 47.2.2, 48.2–48.3 ; figures 40.11–40.12, ouverture et avance de caméra regardées |
| CS231A, https://web.stanford.edu/class/cs231a/course_notes.html | notes 03 (§2–4), 09 (§1–2), 10 (Kalman, figures 5–6) ; 05 et 08 survolées |
| FPCV, https://fpcv.cs.columbia.edu (monographies PDF) | Optical Flow lu ; Uncalibrated Stereo (épipôles, plan épipolaire), Object Tracking, Structure from Motion : plan parcouru |
| Kalman en images, https://www.bzarg.com/p/how-a-kalman-filter-works-in-pictures/ | jusqu'à la combinaison des gaussiennes ; figures regardées |
| https://kalmanfilter.net | aperçu et cas 1D |
| NeRF (https://arxiv.org/abs/2003.08934), 3DGS (https://arxiv.org/abs/2308.04079) | vérification de nos durées et vitesses |

**Ouvertes, plan et extraits seulement** : Lilian Weng (introduction, DDIM), cours Diffusion de Hugging Face (unités 1 et 2).
Elles ne fondent aucune recommandation.

**Non lues** : page du projet NeRF et note 04 de CS231A (téléchargées), notes MIT hors sections citées.
**Non ouvertes** : vidéos FPCV, articles DUSt3R / VGGT, BoT-SORT, OC-SORT, Monodepth.

## 2. Erreurs ou imprécisions de fond

Aucune erreur de calcul trouvée. J'ai refait à la main PSNR, DDIM, vitesse v, guidage, KL, blocs, Kalman, métriques de suivi,
disparité, temps de vol et rendu volumique. Restent des imprécisions.

1. **54, Kalman : la vitesse est supposée connue.** « Chaque prédiction ajoute 5 pixels et un bruit de modèle Q = 1 px². »
   Le replié l'admet : « ajouté comme une commande connue ». Or SORT estime la vitesse, ce que ce même replié dit ensuite.
   Le lecteur retient donc un filtre qui ne sait pas apprendre une vitesse. Correction : § 3, n° 4.
2. **54, vitesse constante : le modèle n'est pas adapté à un véhicule qui avance, et la limite n'est pas dite.**
   « Suppose que chaque centre se déplace encore de 4 pixels. » Cela convient à un déplacement latéral. Si la caméra avance
   en regardant devant, x = f·X/Z : pour f = 1 000 px, X = 1 m et Z = 6, 5, 4 m, on lit 167, 200, 250 px.
   Le pas passe de 33 à 50 px (Foundations of CV, §47.2.2). Correction : § 4.
3. **54, deux noms pour une notion.** « flux optique (optical flow) » au chapitre 1, « flot optique dense » au chapitre 4.
   Les leçons 41, 55 et la leçon « metriques-ia » écrivent « flot optique ». Correction : « flot optique » partout.
4. **54, définition du flot.** « déplacement apparent des points » est juste, mais rien ne dit que l'apparent peut différer du réel.
   CS231A 09 §1 et FPCV séparent les deux : une sphère unie qui tourne ne crée aucun flot ; une lampe qui bouge en crée un.
   Correction, une phrase : « Une ombre qui glisse crée un flot, alors que la route n'a pas bougé. »
5. **51, « vitesse » a deux sens.** La carte « cible de prédiction » donne v = a·ε − b·x₀ ; le replié de « diffusion latente »
   dit que Flow Matching « apprend une vitesse ». Là, avec xₜ = (1−t)x₀ + tε, la vitesse vaut ε − x₀.
   Avec notre pixel : 0,28 contre 0,30. Correction : le dire en une ligne.
6. **51, « des trajets presque droits se parcourent en peu de pas ».** Les trajets sont droits pour un couple (bruit, image) fixé.
   Le champ appris est une moyenne, et ses trajets se courbent en général (Step-by-Step §4 ; MIT §3.2).
   Correction : « droits pour chaque couple, moins droits une fois moyennés par le réseau ».

## 3. Explications à améliorer (de la plus utile à la moins utile)

### 1. Leçon 56, « matrice fondamentale » : montrer pourquoi c'est une droite
- **Nous** : « un point x de l'image gauche […] ne peut correspondre qu'à des points d'une droite de l'image droite, la droite
  épipolaire. La matrice fondamentale F […] résume cette contrainte ». L'image montre deux rectangles, un point et une droite :
  ni caméra, ni rayon, ni plan. La raison n'est donnée que dans le replié de « stéréovision », bien plus haut.
- **Source** : Foundations of CV, fig. 40.11. Un rayon part de la caméra 1 ; plusieurs points candidats y sont posés ; chacun est projeté
  dans la caméra 2 ; les projections s'alignent. La fig. 40.12 ajoute le plan et les épipôles. L'équation vient après.
- **Proposition** : même dessin avec notre montage (colonne = 700 − 240/Z, ligne 420).

  | Z (m) | 1,2 | 1,6 | 2 | 3,2 | infini |
  |---|---|---|---|---|---|
  | colonne à droite | 500 | 550 | 580 | 625 | 700 |

  Phrase : « Le point est quelque part sur ce rayon. Vu de l'autre caméra, un rayon est une droite. » Dessiner à côté le cas de
  caméras tournées : la droite devient oblique et passe par l'épipôle, l'image de l'autre caméra (mot absent de tout le cours).
- **Remplace** l'image et la première phrase. La carte peut être coupée en deux : la droite, puis F.

### 2. Leçon 54, « flux optique » : rendre visible le problème d'ouverture
- **Nous** : il n'est que replié (« Le long d'un bord droit, seul le mouvement perpendiculaire au bord se mesure »).
  L'exemple visible est en 1D, où le problème ne peut pas apparaître. La leçon 55 y revient pour Harris, mais plus tard.
- **Source** : Foundations of CV, §48.2 : une barre oblique vue en entier, puis à travers une fenêtre ; le mouvement observé
  diffère du vrai. CS231A 09, fig. 7–8 : un coin donne deux droites de contrainte, qui se croisent. FPCV : trois zones réelles
  (ciel, bord de toit, sol texturé).
- **Proposition** : une fissure droite vue par une fenêtre ronde. Trois flèches possibles, la même image. À côté, une fourche : une seule flèche.
  Nombres, pour un vrai mouvement (2 ; 1) : le bord vertical donne 4u = 8, donc u = 2 et v inconnu ; la fourche ajoute 4v = 4, donc v = 1.
  Phrase : « Pour suivre un défaut, choisis une fourche, pas un trait droit. »
- **Ajoute** une carte courte juste après, et **retire** ce passage du replié.

### 3. Leçon 51, « échantillonnage » : dire pourquoi il faut plusieurs étapes
- **Nous** : « DDPM est entraîné sur 1000 étapes et les parcourt toutes. DDIM réutilise le même réseau sur 20 à 50 étapes seulement. »
  Et, replié dans « estimation du signal » : « Une génération complète progresse en plusieurs étapes ». Le comment est là, pas le pourquoi.
- **Source** : Step-by-Step §2 : prédire l'image d'un coup donne la moyenne des images possibles, donc du flou ; de petits pas rendent chaque
  retour simple. Prince, fig. 18.2 : des trajets 1D partent du bruit et rejoignent les données.
- **Proposition** : reprendre nos rues A et B (pixel à 40 ou à 200, une chance sur deux) de « perception-distorsion ».
  Meilleure estimation du pixel propre au fil des pas, départ de bruit +0,5 ou −0,5 :

  | poids du signal | 0,02 | 0,22 | 0,41 | 0,61 | 0,80 | 1 |
  |---|---|---|---|---|---|---|
  | départ +0,5 | 121 | 129 | 139 | 154 | 185 | 200 |
  | départ −0,5 | 119 | 111 | 101 | 86 | 55 | 40 |

  Schéma : deux courbes qui partent du gris et s'écartent. Phrase : « En un seul pas, on obtient le gris moyen, 120 : ni A ni B.
  Pas à pas, l'estimation penche, puis choisit. »
- **Limite à ne pas cacher** : avec ce pixel idéal, deux pas suffisent déjà. L'exemple montre pourquoi un pas échoue, pas pourquoi il en faut 50.
- **Ajoute** une courte carte avant le calcul DDIM, **retire** la phrase repliée ; elle prépare « perception-distorsion ».

### 4. Leçon 54, « filtre de Kalman » : montrer comment il apprend la vitesse
- **Nous** : voir § 2, n° 1. Notre courbe 1D et le gain sont bons, à garder.
- **Source** : bzarg.com : un nuage dans le plan (vitesse, position). La prédiction l'incline, car aller plus vite mène plus loin.
  Une mesure de position renseigne donc aussi la vitesse.
- **Proposition** : les nombres de la carte se conservent presque tous. À t2, état (19 ; 5), variances 1 et 0,5, sans Q.
  À t4 : position 29, variance 3, covariance position-vitesse 1. Mesure 30, R = 1 : gains 0,75 et 0,25.
  Position 29,75 (inchangée), vitesse **5,25**. Seule la variance à t3 change : 1,5 au lieu de 2.
  Schéma : ellipse droite à t2, inclinée à t4, puis bande horizontale de la mesure à 30.
  Phrase : « Plus loin que prévu, donc sans doute plus vite que prévu. »
- **Ajoute** une seconde carte et **remplace** l'explication « commande connue ».

### 5. Leçon 51, « diffusion directe » : montrer une photo entière
- **Nous** : aucune des images que j'ai regardées ne montre une photo bruitée peu à peu ; on commence par le calcul d'un pixel.
- **Source** : Foundations of CV, fig. 32.14–32.15 : la même image, de nette à bruit pur, puis le chemin inverse.
- **Proposition** : cinq vignettes de la fissure. Flèche du haut : « on ajoute du bruit, règle fixe ». Flèche du bas : « on en retire, règle apprise ».
  Le calcul du pixel vient dessous.
- **Remplace** l'image d'ouverture du chapitre ou celle de la carte.

### 6. Leçon 51, « cible de prédiction » : donner l'image du score
- **Nous** : une formule repliée : « le score, le gradient de la log-densité : ∇ log p(xₜ) ≈ −ε̂ ÷ b ».
- **Source** : Yang Song, premières figures : deux bosses de densité et des flèches qui pointent vers elles. MIT §4.1 : direction de plus forte montée.
- **Proposition** : notre axe de gris, deux bosses à 40 et 200, des flèches vers la plus proche.
  Phrase : « Le bruit prédit, changé de signe, indique la direction des images plausibles. »
- **Remplace** la formule en tête du replié ; la formule suit la figure.

### 7. Leçon 51, Flow Matching : le sortir du replié
- **Nous** : une puce repliée dans « diffusion latente », alors qu'elle dit que Stable Diffusion 3 s'en sert.
- **Source** : MIT §3.3 : tirer un bruit et une image, les relier par une droite, faire prédire la vitesse. Step-by-Step §4 : analogie du gaz.
- **Proposition** : notre pixel, x₀ = 0,2 et ε = 0,5. À mi-chemin 0,35 ; vitesse 0,5 − 0,2 = 0,3 ; un pas complet : 0,5 − 0,3 = 0,2.
  Schéma : un segment droit, à côté de la courbe de diffusion. Ajouter la nuance du § 2, n° 6.
- **Ajoute** une carte courte et **retire** la puce.

### 8. Leçon 56, « champ de radiance » : montrer d'où vient la 3D
- **Nous** : « une densité σ, qui dit si l'espace est occupé ». L'image montre une seule caméra et un seul rayon :
  on ne voit pas pourquoi il faut « des dizaines de photos ».
- **Source** : Foundations of CV, §45.2 : une scène plate vue de dessus, entourée de caméras. §45.4 : la densité est la chance de heurter
  une particule ; 0 pour l'air, très grande pour une surface.
- **Proposition** : le trou vu de dessus, quatre caméras autour, leurs rayons qui se croisent au même point.
  Phrase : « Une seule photo accepte beaucoup de scènes. Il faut une scène qui convienne à toutes. »
- **Remplace** l'image et la définition de σ.

## 4. Notions manquantes

| Notion | Importance | Preuve (grep dans `lecons/`) | Source | Où |
|---|---|---|---|---|
| Caméra qui avance : foyer d'expansion, pas en pixels qui grandit | **forte**, car c'est notre fil rouge | « foyer d'expansion », « focus of expansion », « motion field » : 0. « le véhicule avance » apparaît sans ce calcul (43, 44, 57) | Foundations of CV §47.2.2 | 54, exemple de « vitesse constante » : 167 → 200 → 250 px, flèches qui s'écartent d'un point |
| Compensation du mouvement de la caméra dans le suivi | moyenne | une proposition repliée (54, « flot optique dense ») ; BoT-SORT, OC-SORT : 0 | aucune source de suivi ouverte à ce sujet | 54, une phrase visible après l'exemple précédent |
| Reconstruction dense à plusieurs vues, puis maillage | moyenne | voxel, TSDF, SDF, maillage : 0 | Foundations of CV, fin du ch. 44 ; article 3DGS (introduction) | 56, une phrase après « ajustement de faisceaux » : points épars, puis denses, puis surface |
| Profondeur monoculaire apprise sans vérité terrain | moyenne | « monodepth », « auto-supervis… profondeur » : 0 | CS231A 08 (survolée) | 56, replié de « profondeur monoculaire » : prédire la profondeur, reprojeter dans l'autre vue, comparer |
| Stéréo apprise par volume de coût | moyenne | « volume de coût » : 0 ; une phrase repliée dans « transformée census » | Foundations of CV §40.4 | 56, replié de « appariement semi-global » |

Flow Matching et le problème d'ouverture ne manquent pas : ils sont repliés (§ 3). C'est un défaut de visibilité.

## 5. Déjà au niveau ou meilleur

- **56** : triangulation par triangles semblables chiffrée ; incertitude de profondeur reliée à la décision ; rendu volumique en tableau
  (100, 200, 50 → 116), plus direct que l'intégrale ; ambiguïté d'échelle.
- **54** : Kalman 1D pendant une occultation ; glouton contre hongrois ; MOTA, IDF1 et HOTA sur la même séquence.
- **51** : perception-distorsion avec les rues A et B ; guidage sur un axe ; dilution du PSNR ; mise en garde « plausible, pas mesuré ».

## 6. Pistes écartées

- ELBO complète, équations différentielles stochastiques, matrices de Kalman démontrées : longues, sans gain visuel.
- Filtres étendu et particulaire, factorisation de Tomasi-Kanade, space carving : trop spécialisés pour ce parcours.
- Enseigne de barbier : jolie, mais la fissure droite dit la même chose dans notre fil rouge.
- Familles autorégressives et flots normalisants en 51 : les flots normalisants sont déjà en 60 ; peu utile pour la restauration.
- SLAM : cité en replié (56) ; un vrai traitement demanderait une leçon.
- DUSt3R / VGGT : absents du cours, mais je n'ai pas ouvert les sources ; à étudier à part.
- Déjà traités ailleurs : rectification (59), homographie et RANSAC (55), soustraction de fond (58), LoRA (46), SAM 2 vidéo (50).
