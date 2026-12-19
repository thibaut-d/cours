# Relecture « Relire pour comprendre » — Intégrer un LLM à une application

Date : 2026-12-19. Reprise des cours du supérieur demandée par l’auteur : situations mal posées, sauts de sujet
non expliqués, explications importantes absentes. Difficultés repérées à la relecture éditoriale, pas observées
chez un lecteur.

## Défauts trouvés, du plus grave au moins grave

1. **La situation n’était pas posée.** L’introduction disait « le service maintenance reçoit des signalements »
   sans dire qui écrit, sur quoi, ni ce qui se fait aujourd’hui. Le travail manuel remplacé (un coordinateur qui
   recopie machine et nombre) n’apparaissait que dans un volet replié, et rien ne disait pourquoi un LLM plutôt
   qu’une règle simple. L’introduction raconte maintenant la tablette d’atelier, la recopie à la main, le coût
   d’une erreur, la raison du LLM (phrases libres, témoin indirect) et la règle « le modèle propose, l’application
   vérifie, l’opérateur confirme ».
2. **Le mot central « brouillon » n’était jamais défini**, alors que toute la leçon décide quand le montrer.
   Nouvelle carte d’ouverture « brouillon de ticket », avec la chaîne message → brouillon → ticket et la raison
   de ne pas laisser le modèle écrire le ticket.
3. **E et F paraissaient incompréhensibles.** Leurs phrases sont normales, mais l’introduction annonçait des
   échecs sans dire qu’il s’agit de réponses fabriquées pour tester le logiciel. C’est maintenant dit, et la carte
   « budget de sortie » relie le plafond de jetons à l’interruption de E.
4. **Le chapitre 2 enchaînait sept outils sans dire quel problème chacun résout.** L’introduction pose les deux
   issues possibles (brouillon ou relecture) et l’ordre (réponse, temps, doublons). Transitions ajoutées pour
   l’échéance (l’opérateur attend), la nouvelle tentative et l’idempotence (pourquoi un message arrive deux fois,
   définition du mot, origine de event_id). Le schéma ne suffit pas pour D : la raison passe dans le texte visible.
5. **Pas de synthèse des chemins.** Nouvelle carte « aiguillage des réponses » : les cinq contrôles dans l’ordre,
   où s’arrêtent E, F et D, et pourquoi cet ordre.
6. **Termes utilisés avant d’être définis** : clé d’API (le « secret »), API, OpenAI Responses (jamais nommée
   comme l’exemple suivi), null, jeton, file de relecture, jeu de référence, rejeu, conforme ou exact, pilote,
   mode parallèle. Chacun est défini au premier emploi.
7. **Ordre des cartes** : « contrat de données » parlait des trois sens d’absent, null et zéro avant que « valeur
   inconnue » n’explique null. Les deux cartes ont été interverties.
8. **Le risque principal de V1 n’était pas dit** : sous V1, B passe tous les contrôles avec un défaut que personne
   n’a vu. C’est maintenant écrit dans l’exemple du tableau des scores et testé par une question.

Trois questions ajoutées : B sous V1 passe-t-il le schéma (non, l’erreur porte sur le sens) ; faut-il réessayer
après un 503 à 3,5 s (non, il reste 0,5 s) ; pourquoi un brouillon faux est plus dangereux qu’un échec visible.
Mêmes changements dans la version anglaise.

## Illustrations ajoutées (2026-12-19)

Onze visuels nouveaux, chacun regardé avant intégration :

- Générés par Codex : l’atelier, la presse qui fuit et la tablette en tête de leçon ; le bureau du coordinateur,
  messagerie et formulaire (exemple de la carte « brouillon de ticket ») ; « seen » et « reported », le témoin
  direct et indirect (exemple de la carte « consigne d’extraction ») ; le mode parallèle à deux voies (exemple de
  la carte « pilote en parallèle »).
- Dessinés en SVG, parce que les valeurs doivent être exactes : la chaîne message → brouillon → ticket (image de
  la nouvelle carte) ; les cinq champs de la requête de A ; absent, 0 ou null ; l’échéance de 5 s avec le 503 à
  3,5 s ; l’aiguillage des réponses (image de la carte de synthèse) ; le jeu de référence des six messages ; le
  tableau des scores, 3/6 contre 4/6.

## Point à trancher par l’auteur

Les dix-neuf schémas d’origine (01.webp à 19.webp) sont des boîtes génériques qui n’apportent souvent qu’un ou
deux mots (« intake → server → model », « schema 4/6 »). Ils ont été gardés ; les redessiner en SVG serait la
suite logique si l’auteur le souhaite.

## Vérification indépendante (2026-12-19)

Agent distinct de l’auteur de la reprise. Calculs refaits (échéance 5 − 2 − 1 = 2 s, 503 à 3,5 s → 0,5 s ;
scores V1 3/6, V2 4/6, conformité 4/6, trois brouillons A, B, C) : justes. Faits techniques de l’API Responses
(status completed ou incomplete, bloc refusal, text.format json_schema, max_output_tokens incluant le
raisonnement) conformes à la documentation citée. Les onze images nouvelles regardées : sujets justes, texte
sans faute, aucune personne ni logo. Chapitre 3 comparé carte par carte : les deux langues sont complètes et
alignées.

Corrigé, dans les deux langues :

- **Qui confirme le brouillon ?** La reprise appelait tour à tour « opérateur » et « coordinateur » celui qui
  vérifie, et la carte « échéance » disait que l’opérateur « ressaisira le ticket lui-même », alors qu’il n’en
  a jamais saisi. Rôles fixés partout : l’opérateur confirme ou corrige le brouillon sur sa tablette juste
  après l’envoi ; le coordinateur ne traite plus que la file de relecture (exemple « Ce que le brouillon
  remplace », cartes « brouillon de ticket », « file de relecture », « échéance », « contrat de données »,
  troisième question du chapitre 3).
- **Schéma de la requête** (02-requete) : input montrait « M7: 2 leaks » alors que le texte dit que input
  contient le message A. SVG corrigé (« I saw two leaks on M7. »), WebP régénéré, alt mis à jour.
- **Rejeu hors ligne** : « hors ligne » n’était pas défini ; ajouté.
- Version anglaise de « jeu de référence » : phrase coupée et maladroite, réécrite comme le français.
- Introduction française : « expliquer une erreur » → « une erreur de comptage », comme l’anglais.
- Alt du tableau des scores : « en rouge » → « sur fond rouge » (c’est la case qui est rouge).

Point pour l’auteur : la répartition des rôles (opérateur à la tablette, coordinateur sur la file de
relecture) est une clarification déduite du texte existant ; à confirmer.
