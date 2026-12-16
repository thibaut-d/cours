# Relecture — Décider quand et comment réentraîner

Date : 2026-12-15. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale** (pas encore d'essai avec un lecteur).
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/decider-quand-reentrainer/lecon.yaml)
(16 cartes, 5 chapitres). Les remarques valent aussi pour `lecon.en.yaml`.

## Ce qui tient

- Tous les calculs sont justes : rappels, inspections, coûts de juillet et d'août, gain de 188 unités,
  décomposition 80 + 12 + 2 + 6, mélange de M (5 000 + 5 000), questions corrigées.
- La suite reprend bien la leçon précédente : 14 fissures manquées sur 42 et la nouvelle finition mate.
- La décision finale est forte : chaque version échoue à une condition différente, et le cours refuse
  de combiner A et R parce qu'août a servi à inventer la règle.

## Défauts, du plus gênant au moins gênant

### 1. « Équipe » désigne à la fois l'horaire et les personnes

Le mot apparaît 31 fois. « Chaque équipe doit atteindre 85 % de rappel » désigne le poste de jour ou de
nuit. « L'équipe refuse l'essai » et « L'équipe vérifie les verdicts » désignent les personnes qui
préparent le modèle. Dans la même carte, on lit « la présence de fissures dans chaque équipe » puis
« Elle réentraîne M ».

**Ce que le lecteur doit supposer** : à chaque occurrence, de quel groupe on parle. C'est le défaut qui
coûte le plus de relectures, car il revient dans presque toutes les cartes. La leçon 41 a le même
problème, en moins fréquent.

**Correction proposée** : garder « équipe de jour » et « équipe de nuit » pour les horaires. Nommer les
personnes « l'équipe données » à la première occurrence, puis « les data scientists ». Appliquer la même
règle à la leçon 41.

### 2. T et R apparaissent sans être annoncés

La carte « réentraînement » commence par : « Pour la version T, l'équipe garde les mêmes paramètres et
abaisse le seuil. » Le lecteur ne sait pas encore qu'on va comparer deux corrections. Le mot-clé annonce
un réentraînement, mais la carte parle d'abord d'un réglage de seuil.

**Correction proposée** (première phrase de la carte) : « L'équipe données prépare deux corrections à
comparer à A. T garde le modèle A et abaisse seulement son seuil. R est un nouvel entraînement de A. »
Option : rappeler une fois le sens des lettres, T pour *threshold* (seuil) et R pour *retraining*.

### 3. On ne sait pas pourquoi regarder les données d'apprentissage

La carte « diagnostic ciblé » conclut : « Il faut vérifier sa place dans les données d'apprentissage. »
Le fait qui justifie cette piste n'arrive qu'au chapitre 2 : dans les photos anciennes, une seule sur dix
montre la finition mate. Au chapitre 1, le lecteur ne sait pas sur quoi A a appris.

**Correction proposée** : « A a appris sur des photos anciennes, où une rondelle sur dix seulement
avait la finition mate. »

### 4. « Reprend les 50 pièces sous l'éclairage de jour » est ambigu

On ne sait pas si l'équipe rephotographie les pièces ou relit des photos déjà prises. Les « deux photos
de chaque rondelle » n'apparaissent que dans le complément replié. Écrire « rephotographie les 50 pièces
fissurées sous l'éclairage de jour ».

### 5. Les lots de juillet et d'août ont dix fois plus de fissures que la production

Avec 100 pièces fissurées sur 1 000 par équipe, la proportion atteint 10 %. Dans la leçon 41, elle était
d'environ 1 %. Le cours ne dit pas que ces lots ont été composés exprès. Il prévient seulement que les
coûts « valent pour cette composition ». Le lecteur peut croire que la production a changé.

**Correction proposée** (introduction du chapitre 3) : « L'atelier compose ces lots en y plaçant 100
pièces fissurées par équipe, bien plus qu'en production, pour mesurer les rappels avec assez de
fissures. »

### 6. Deux noms pour les personnes qui contrôlent

Les inspections sont faites par « les inspecteurs », mais les alertes mobilisent « un mécanicien » (coût
de validation, question sur les 380 alertes). Garder « inspecteur » partout, comme dans la leçon 41.

### 7. L'exemple de la 814 mêle deux règles

La carte « séparation chronologique » veut montrer que toutes les vues d'une rondelle restent dans la
même période. Elle termine sur la 814, qui pose une autre question : une pièce déjà regardée pendant le
diagnostic ne compte plus comme inédite. Déplacer la phrase sur la 814 dans la carte « étiquette
vérifiée », qui en parle déjà, ou la supprimer ici.

## Point à vérifier, sans correction proposée

Avec le même seuil de 0,40, T passe de 106 fausses alertes en juillet à 190 en août. Les lots ont la
même taille et la même composition, et A ne passe que de 80 à 88. La carte « charge d'inspection » tire
la bonne leçon (le seuil ne limite pas la charge). Elle ne dit pas d'où vient l'écart, et un lecteur
attentif le remarquera. Le scénario a peut-être une explication, par exemple davantage de pièces saines
notées entre 0,40 et 0,50 en août. Si l'auteur la confirme, une phrase suffit. Sinon, réduire l'écart
obligerait à recalculer les coûts d'août.

## Schémas

Ils sont lisibles et suivent les cartes. `candidats.webp` montre bien la différence entre T et R : mêmes
poids ou nouveaux poids, seuil ajusté ou non. C'est le bon visuel pour le défaut 2. Il suffit de
l'annoncer dans le texte.

## Suite donnée (2026-12-16)

Les sept corrections sont appliquées dans les deux langues. Cette relecture complète celle du
[lot A](2026-12-15-lot-a.md), qui avait déjà défini le coût dans les critères et précisé « 89 de jour et 95 de
nuit ».

- En français, les personnes qui préparent le modèle s'appellent « l'équipe données ». « Équipe » seul désigne
  désormais l'horaire, de jour ou de nuit. L'anglais distinguait déjà *team* et *shift*. La même règle est
  appliquée à la leçon 41.
- La capacité de 300 alertes et le contrôle des alertes de jour sont attribués aux inspecteurs, dans les
  deux leçons.
- L'écart de fausses alertes de T entre juillet et août attend toujours la réponse de l'auteur.
