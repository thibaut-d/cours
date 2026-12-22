# Plan : objets souples et collants (parcours Robotique intelligente)

Demande de l’auteur, 22 décembre 2026. Le parcours ne manipule que des pièces rigides et sèches. On ajoute un cours et
dix cartes. Règles communes : [cahier des charges](../specs/2026-12-19-robotique-intelligente-design.md) et AGENTS.md § 6 et 7.

## Cours 22 : « Manipuler des objets souples et collants » (`objets-souples-et-collants`)

Question de départ : pourquoi un bras qui porte 5 kg n’arrive-t-il pas à soulever un pain de 2 kg ?

Situation (simulée) : dans l’atelier, un second poste alimente une machine à joints. Le bras B6 prend des pains de mastic
de 2,0 kg, 200 × 150 × 60 mm, empilés dans un bac. Ils sont mous, collent entre eux et se déforment. Pince de 1,5 kg.

| Chapitre | Cartes |
| --- | --- |
| La matière qui se déforme | module d’élasticité ; écrasement sous la pince ; viscoélasticité ; fluage et relaxation ; effet de la vitesse et de la température |
| Ce qui retient l’objet | adhérence ; effet ventouse entre deux faces ; pelage ; bilan des forces d’extraction |
| Saisir autrement | choisir une famille de prise ; prise par pénétration (aiguilles, vis) ; prise par l’intérieur ; ventouse sur objet souple ou poreux ; levier et point d’appui ; lâcher un objet qui colle |
| Vérifier et réagir | pesée pendant le mouvement ; détecter le contact et le décollement ; deux objets pris ensemble (diagnostic) ; essais et limites |

Chiffres communs (simulés) : g = 9,81 m/s² ; poids d’un pain 19,6 N ; face 0,030 m² ; pression atmosphérique
101 300 Pa, soit au plus 3 039 N sur la face si aucun air n’entre ; module E = 0,5 MPa ; énergie de décollement
G = 100 J/m² à vitesse lente ; contrainte de décollement à plat 20 kPa, soit 600 N ; pelage d’une bande large de 150 mm :
F = G·b / (1 − cos θ), soit 15 N à 90° (modèle de Kendall sans étirement, valable pour une bande souple, pas tel
quel pour un pain épais : le dire). Charge utile du B6 : 5 kg, pince comprise.

## Dix cartes ajoutées

- **Cours 14**, nouveau chapitre « Reconstruire un tas inconnu » : regroupement de points (DBSCAN) ; ajuster un cercle ou un
  cylindre à une vue partielle ; rayon tiré d’une corde ; apprendre avec très peu d’exemples ; ordre de prise.
- **Cours 15** : stabilité d’un chariot élévateur chargé ; charge bien prise ou bien lâchée.
- **Cours 23** : mise en position et bridage ; goulot, encours et loi de Little ; dosage en masse.

## Étapes

- [x] Rédaction en français, schémas, traduction anglaise
- [x] Vérification par des agents distincts (calculs, sources, schémas, traduction)
- [x] Contrôles, publication en brouillon
