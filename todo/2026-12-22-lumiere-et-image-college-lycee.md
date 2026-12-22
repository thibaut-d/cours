# Lumière, optique et image, du collège au lycée : conception et plan

Demande de l’auteur du 22 décembre 2026, plan validé le même jour. [Retour au suivi](../TODO.md).

## Ce qui est décidé

- **Ce n’est pas un parcours** (précision de l’auteur). Les parcours sont réservés, pour le moment, à des cours plus complets,
  plutôt destinés aux adultes. Ici, chaque leçon prend sa place dans une **classe** et une **matière**, selon le programme
  officiel. Pas de page de parcours, et pas de champ `sujets` : `computer-vision` placerait la leçon dans le parcours de vision.
- Figures d’optique exactes : SVG calculés par script (`scripts/figures-optique/`), comme en trigonométrie. Photos par Codex.
- Leçons publiées en brouillon, à la suite, après relecture par un agent distinct. Pas de TP. En français seulement.

Autres approches écartées : l’optique seule (l’image numérique manquerait) ; des leçons mixtes, physique et informatique
(introuvables par matière).

## Où va chaque leçon

| N° | Leçon | Classe, matière | Appui dans le programme |
| --- | --- | --- | --- |
| 1 | Lumière, rayons et ombres | 5e, physique-chimie | Source primaire, objet diffusant, propagation rectiligne, rayon |
| 2 | La vitesse de la lumière | 4e, physique-chimie | Vitesse, année-lumière, types de rayonnements, signal |
| 3 | La chambre noire | 3e, physique-chimie | Modèle du rayon ; « camera obscura » dans les croisements ; Thalès |
| 4 | Une image faite de nombres | 3e, technologie | Données, bit, fichier image, ordre de grandeur de sa taille |
| 5 | Reconnaître un objet par ordinateur | 3e, technologie | Types d’apprentissage des IA, usage « identification », biais |
| 6 | Réfraction et couleurs du prisme | 2de, physique-chimie | Snell-Descartes, indice, dispersion, spectres |
| 7 | La lentille et son image | 2de, physique-chimie | Foyers, construction, grandissement, œil réduit |
| 8 | La photo numérique | 2de, SNT | Photosites, pixels, profondeur, EXIF, algorithmes de prise de vue |
| 9 | Transformer une image | 2de, SNT | Traiter une image par programme : gris, négatif, contours |
| 10 | Calculer une image nette | 1re, physique-chimie | Conjugaison, grandissement, image réelle ou virtuelle, mise au point |
| 11 | Les couleurs | 1re, physique-chimie | Synthèses additive et soustractive, couleur des objets, trichromie |
| 12 | Onde et photon | 1re, physique-chimie | Domaines des ondes, λ = c ÷ ν, E = hν, niveaux d’énergie |
| 13 | Diffraction et interférences | terminale, physique-chimie | Angle de diffraction, trous d’Young, interfrange |
| 14 | La lunette astronomique | terminale, physique-chimie | Lunette afocale, grossissement |
| 15 | Du photon au capteur | terminale, physique-chimie | Effet photoélectrique, travail d’extraction, rendement |
| 16 | Comment une machine apprend à voir | terminale, enseignement scientifique | Partie 3.5, apprentissage automatique, biais, faux positifs |

- Au cycle 4, le programme de physique-chimie ne fixe pas l’année. La répartition 5e, 4e, 3e est un choix : la leçon 3 attend
  Thalès, vu en 3e. En technologie, le programme donne des repères par année, mais les connaissances valent pour le cycle.
- Le programme de collège de 2020 s’applique en 2026-2027. Une réforme est annoncée à partir de 2027 : relire alors les leçons 1 à 3.
- La vision en biologie (rétine, cerveau) est hors du périmètre. L’œil réduit de la leçon 7 est un modèle d’optique.

## Situations et valeurs communes

| N° | Fil concret | Valeurs vérifiées par calcul |
| --- | --- | --- |
| 1 | Dans une chambre sans aucune lumière, on ne voit rien, même les yeux ouverts | |
| 2 | L’éclair, puis le tonnerre | 300 000 km/s ; Lune 384 000 km, 1,28 s ; Soleil 150 millions de km, 500 s ; année-lumière ≈ 9 460 milliards de km ; son 340 m/s |
| 3 | Une boîte percée montre l’arbre à l’envers | arbre 6 m à 12 m, boîte 20 cm : image 10 cm |
| 4 | Agrandir une photo jusqu’aux carrés | 1 920 × 1 080 = 2 073 600 pixels ; × 3 octets = 6 220 800 octets, environ 6,2 Mo |
| 5 | Trier des citrons et des tomates par caméra | |
| 6 | La paille qui paraît brisée dans l’eau | eau 1,33 ; 45° dans l’air donne 32° dans l’eau |
| 7 | La loupe qui projette la fenêtre sur le mur | f′ = 10 cm, objet à 30 cm : image à 15 cm, γ = −0,5 |
| 8 | Deux photos de la même scène, un téléphone et ses réglages | 256³ = 16 777 216 couleurs |
| 9 | Isoler une feuille sur un fond clair | image de 6 × 6 pixels, calculable à la main |
| 10 | Un appareil photo qui fait le point | f′ = 50 mm, sujet à 2 m : image à 51,3 mm ; loupe f′ = 10 cm, objet à 5 cm : γ = 2 |
| 11 | Une tomate paraît noire sous une lampe verte | |
| 12 | La lampe au sodium, toujours du même jaune | λ = 500 nm : E ≈ 3,98 × 10⁻¹⁹ J ≈ 2,49 eV ; H 3 → 2 : 1,89 eV, 656 nm mesurés |
| 13 | Un laser à travers une fente fine | λ = 650 nm, a = 0,10 mm, D = 2,0 m : tache 26 mm ; b = 0,20 mm : interfrange 6,5 mm |
| 14 | Les cratères de la Lune | f′₁ = 900 mm, f′₂ = 25 mm : G = 36 |
| 15 | La lumière visible intense n’arrache rien au zinc, un peu d’UV oui | W = 4,3 eV ; 254 nm : 4,89 eV, Ec ≈ 0,59 eV ; seuil ≈ 289 nm |
| 16 | Repérer une fissure sur une photo de pièce | 10 000 pièces, 100 fissurées, 90 % détectées, 5 % de fausses alertes : 90 ÷ (90 + 495) ≈ 15 % |

Constantes de lycée : h = 6,63 × 10⁻³⁴ J·s, c = 3,00 × 10⁸ m/s, 1 eV = 1,60 × 10⁻¹⁹ J. L’élève doit retrouver les résultats
avec elles, même si des constantes plus précises changent la dernière décimale.

## Réalisation

Une leçon finie = texte, figures regardées, relecture par un agent distinct, `pnpm valider` sans erreur, un commit.
Longueur : 6 à 12 cartes par chapitre au collège, 10 à 20 au lycée.

- [x] **Vague 1, collège et image** : leçons 1, 3, 4, 5
- [x] **Vague 2, seconde** : leçons 6, 7, 8, 9, puis la leçon 2 de quatrième
- [x] **Vague 3, première** : leçons 10, 11, 12
- [x] **Vague 4, terminale** : leçons 13, 14, 15, 16
- [x] Passées en publié à la demande de l’auteur (2026-12-23)

## Sources officielles lues

- [Cycle 4, 2020](https://eduscol.education.gouv.fr/sites/default/files/document/programme-d-enseignement-du-cycle-4-67722.pdf), « Des signaux pour observer et communiquer », p. 104 et 105
- [Technologie, cycle 4, 2024](https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/textes//16802-programme-de-technologie-c4.pdf)
- [Seconde, physique-chimie](https://www.education.gouv.fr/sites/default/files/document/Programme%20de%20physique-chimie%20de%20seconde%20g%C3%A9n%C3%A9rale%20et%20technologique-253347.pdf), « Vision et image »
- [SNT](https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/08/5/spe641_annexe_1063085.pdf), « La photographie numérique »
- [Première, spécialité](https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/43/2/spe635_annexe_1063432.pdf) et [terminale, spécialité](https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/92/9/spe249_annexe_1158929.pdf)
- [Enseignement scientifique, terminale, 2023](https://www.education.gouv.fr/sites/default/files/document/Annexe%20%E2%80%93%20Programme%20d%E2%80%99enseignement%20scientifique%20de%20%20terminale%20g%C3%A9n%C3%A9rale-365058.pdf), partie 3.5 (lue sur la copie du [Café pédagogique](https://www.cafepedagogique.net/wp-content/uploads/2023/06/Enseignement-scientifique-Terminale-BO-2023.pdf))
