# Relecture pilote — Détecter et comprendre les dérives

Date : 2026-12-14. Méthode : [Relire pour comprendre](../../.agents/skills/relire-pour-comprendre/SKILL.md).
Difficultés **repérées lors de la relecture éditoriale** (pas encore d'essai avec un lecteur).
Leçon : [lecon.yaml](../../contenu/superieur/data-sciences/detecter-comprendre-derives/lecon.yaml) (15 cartes, 5 chapitres).
Les remarques valent aussi pour `lecon.en.yaml`, qui suit le même texte.

## Ce qui tient

- Tous les calculs sont justes : taux, effet de composition (204 attendues), poids de sondage, rappel estimé
  (83,3 %) puis réel (82,0 %). L'intervalle de 3 à 69 fissures manquées a été recalculé avec la loi
  hypergéométrique exacte.
- Le fil rouge fonctionne : la rondelle 814 est suivie de la caméra au bac, puis retrouvée dans le tirage.
- Les pièges sont bien choisis : moyenne non pondérée, précision prise pour le rappel, double comptage du 20.

## Défauts, du plus gênant au moins gênant

### 1. L'étalon de comparaison n'apparaît qu'au dernier chapitre

Chapitre 5 : « La semaine de référence avait elle aussi été contrôlée en entier. » On y apprend que A
repérait 108 fissures sur 120 (90 %). L'exigence de 85 % n'arrive qu'au chapitre 4.

**Ce que le lecteur doit supposer** : pendant quatre chapitres, il ignore à quoi comparer la semaine en
cours. Il croit qu'on ne connaît le rappel d'aucune semaine. Au chapitre 5, il se demande pourquoi on
n'a pas comparé ce rappel dès le départ.

**Correction proposée** (introduction de la leçon) : « Lors de la semaine de référence, toutes les
rondelles avaient été inspectées : A repérait 108 fissures sur 120, soit 90 %. L'atelier exige au moins
85 %. »

### 2. La question de départ n'est jamais tranchée

Introduction : « Les pièces sont-elles meilleures ou la caméra laisse-t-elle passer des fissures ? »
La leçon finit sur les mesures de protection sans y répondre. Les données y répondent pourtant :
120 fissures la semaine de référence, 122 cette semaine. Les pièces ne sont pas meilleures. La
production de nuit explique l'essentiel de la baisse des alertes, et la nuit le rappel chute.

**Correction proposée** : une phrase de clôture dans la carte « dérive de performance ». Par exemple :
« Il y a autant de fissures qu'avant, 122 contre 120. Les pièces ne sont pas meilleures. La baisse des
alertes venait surtout de la nuit, où A en laisse passer davantage. »

### 3. L'éclairage surgit au dernier chapitre

Le chapitre 2 explique la nuit par « une autre proportion de rondelles à finition mate ». La carte
« mesure de protection » demande de comparer « les photos prises sous les deux éclairages ». Elle parle
aussi d'« anciennes et nouvelles finitions ». Le lecteur découvre à la fin qu'il existe deux éclairages,
et la finition change de nom.

**Correction proposée** : dès l'introduction du chapitre 2, dire que la nuit combine un autre
éclairage du poste photo et davantage de rondelles mates. Garder ensuite partout « finition mate ».

### 4. La carte « délai de retour » arrive avant sa question

Au chapitre 1, on compare des taux d'alerte. Ils ne dépendent d'aucun rapport d'inspection. Le délai
des rapports ne compte qu'au chapitre 3, pour la précision et le rappel. Dans « L'équipe compare les
deux groupes », on ne sait pas s'il s'agit des deux semaines, des deux équipes ou des alertes et des
passages.

**Correction proposée** : déplacer la carte en tête du chapitre 3. Écrire « les deux semaines ».

### 5. Dans « contrôle de collecte », l'enjeu vient en dernier

La raison de vérifier les journaux arrive à la dernière phrase : « Une panne de journalisation aurait pu
faire disparaître des alertes du bilan ». Elle doit ouvrir la carte. « Le lecteur du bac » peut désigner
une personne ou un appareil : écrire « le lecteur de codes du bac ». La phrase « version chargée, unités,
prétraitement » ajoute trois actions de plus et peut aller dans le complément replié.

### 6. Deux noms pour un même rôle

Au chapitre 1, « la responsable » doit décider. Au chapitre 4, « le responsable » annonce 98 %. Le
lecteur pense à deux personnes. Garder la même personne, ou appeler la seconde « le chef d'équipe ».

### 7. Phrase obscure dans « dérive des données »

« L'horaire aide à surveiller la ligne même si A ne reçoit que la photo. » Proposer : « A ne connaît pas
l'heure. L'équipe peut quand même suivre la part de nuit pour voir que les photos reçues ont changé. »

## Point à vérifier, sans correction proposée

De jour, la part de rondelles fissurées passe de 100 sur 6 800 (1,5 %) à 80 sur 3 400 (2,4 %). La leçon
ne le commente pas. Ce n'est pas faux, et cela renforce le point 2. Un lecteur attentif peut pourtant
s'en étonner.

## Schémas

Libellés en anglais dans les deux langues, conformément à la décision du 2026-12-03. La plupart des
schémas sont des tableaux de nombres, ce qui convient aux calculs. `enquete.webp` n'est qu'une liste de
mots et n'aide pas à voir l'enquête. À reprendre si on refait les images, mais ce n'est pas prioritaire.

## Suite donnée (2026-12-15)

Les sept corrections sont appliquées dans `lecon.yaml` et `lecon.en.yaml`. Pour rester cohérent avec la leçon
suivante, la finition s'appelle partout « nouvelle finition mate ». Le second rôle s'appelle « le chef
d'équipe ». Le point sur la part de fissures de jour est laissé tel quel.
