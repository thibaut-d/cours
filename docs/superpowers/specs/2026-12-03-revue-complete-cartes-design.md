# Revue complète du site : cartes qui se suffisent, « En savoir plus » soigné

Conception du 2026-12-03, approuvée par l'auteur le même jour. Choix du concepteur marqués **[choix]**.

## 1. Intention

Étendre à tout le site (collège compris) l'approche retenue pour le cours de NLP :

- **L'image apporte du sens**, elle n'est jamais seulement esthétique. Les schémas sont autorisés et même
  encouragés quand ils sont utiles (systèmes, cycles, processus, cartes).
- **Le texte de la carte suffit à comprendre la notion.**
- **Le « En savoir plus » approfondit** pour qui en a envie : formules si elles ne sont pas sur la carte,
  schémas ou images supplémentaires si nécessaire.
- **La mise en page du « En savoir plus » est aérée et soignée**, ce qu'elle n'est pas aujourd'hui (bloc de
  texte continu, formules mal coupées, définitions tassées).

## 2. Décisions de l'auteur

- Collège : le « En savoir plus » **explique davantage dans le programme** (le pourquoi, le comment, un
  exemple, un document), sans aller au-delà ; il reste **moins fourni qu'à la fac**.
- Fac : 60 à 150 mots, formule et exemple chiffré (décision précédente, inchangée).
- Les schémas sont encouragés ; un « En savoir plus » peut contenir un schéma ou une image.

## 3. Le site

- **Panneau « En savoir plus »** : fond clair, filet de la couleur de la carte, marges intérieures, espace
  régulier entre les blocs ; taille de texte inchangée (règles de lisibilité).
- **Blocs** (format de `src/lib/en-savoir-plus.ts`, étendu) : paragraphe ; `= …` formule ; `- …` liste ;
  `## …` petit intertitre **[choix]** ; dans une liste, `terme: définition` affiche le terme en gras
  **[choix]**.
- **Formules** : plus de coupure au mauvais endroit ; la formule rétrécit pour tenir dans sa colonne
  (unités de conteneur), comme les mots-clés de la vue d'ensemble **[choix]**.
- **Image du « En savoir plus »** : champ facultatif `enSavoirPlusImage` d'une carte (même forme que `image` :
  `aGenerer` ou `fichier`, `alt`, `credit`), affiché après le premier bloc du panneau **[choix]** ; commandée et
  livrée par `scripts/livrer-images.mjs` comme les autres ; refusée en `aGenerer` dans une leçon publiée.
- Tests unitaires et e2e d'abord ; captures relues à 320, 390 et 1280 px, réglages normaux et maximaux.

## 4. Les leçons (23 : 18 de 6e, 5 de NLP)

Par leçon, un agent : **audit** (la carte seule suffit-elle ? l'image montre-t-elle l'idée ? un schéma
serait-il meilleur ?), **réécriture** (texte de carte, « En savoir plus », schéma éventuel dans le panneau),
puis **Codex** pour les images refusées (chacune regardée, mot à mot pour un schéma), puis un **vérificateur
distinct** (faits et programme, orthographe, images), puis corrections. Une leçon par commit. Les leçons de 6e
restent en brouillon ; la leçon NLP publiée le reste.

- 6e : « En savoir plus » de 30 à 60 mots environ **[choix]**, dans le programme, phrases courtes (lecteurs
  dyslexiques de 11-12 ans) ; un schéma dans le panneau quand il explique mieux que des mots.
- NLP : les cartes viennent d'être auditées ; on ajoute seulement la mise en page (intertitres, définitions)
  et les schémas de panneau utiles.

## 5. Non-buts

- Aucune nouvelle leçon, aucun changement de programme ou de découpage en chapitres.
- Pas de traduction, pas d'exercices.

## 6. Laissé au constructeur

Détail du style du panneau, ordre des lots de leçons, nombre d'agents en parallèle (5 au plus, pour Codex
comme pour la relecture).
