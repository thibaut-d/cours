# Lecteur immersif Microsoft

Le site reste statique. Sans la variable de compilation `PUBLIC_LECTEUR_AZURE`, aucune page de lecture libre ni commande Microsoft ne s’affiche. Le bouton « Écouter » reste indépendant.

## Accès privé

- Utiliser une ressource Azure AI Immersive Reader dédiée avec sous-domaine personnalisé. Vérifier la tarification et les alertes de consommation avant activation. Une alerte ne bloque pas la facturation.
- Héberger le contenu de `deploy/lecture` dans une application Azure Functions dédiée (runtime 4, Node 22, modèle de programmation 3, host.json à la racine). Exiger HTTPS, autoriser uniquement l’origine `https://seedwy.com` dans CORS.
- Associer une identité managée attribuée par l’utilisateur, créée uniquement pour cette fonction, sans autre permission. Sur la seule ressource du lecteur, lui attribuer le rôle **Cognitive Services Immersive Reader User**. Le jeton est transmis au navigateur. Le rôle plus large Cognitive Services User permettrait de lire les clés.
- Définir les paramètres de la fonction `LECTEUR_IDENTITE` (ID client de cette identité) et `LECTEUR_DOMAINE` (sous-domaine seul). Le service d’identité Azure fournit les deux variables IDENTITY automatiquement.
- Créer une clé **de fonction** dédiée à lecture. La transmettre en privé aux utilisateurs autorisés. Ne jamais distribuer de clé hôte ou administrateur. Ne jamais mettre une clé dans une URL, le dépôt, une variable publique ou les journaux.
- Vérifier que POST sans clé renvoie 401, que l’origine autorisée fonctionne et que l’essai sur une phrase publique permet d’ouvrir, écouter et fermer le lecteur. Dans GitHub Actions, définir la variable de dépôt `PUBLIC_LECTEUR_AZURE` avec l’URL HTTPS de la fonction terminée par `/api/lecture`, sans paramètre. Relancer la publication.

## Utilisation

Ouvrir « Lecteur immersif Microsoft » depuis une fiche. Saisir le code. Dans le même onglet, coller un texte ou retourner sur la fiche et la recharger pour voir les commandes des cartes et chapitres. Seul le jeton temporaire est conservé dans sessionStorage jusqu’à la fermeture de l’onglet ou la désactivation. Renouveler l’accès après expiration. Pour retirer un accès, révoquer sa clé dans Azure. Les jetons déjà délivrés restent valides jusqu’à expiration.

La fonction reçoit la clé, jamais le passage. Le lecteur Microsoft reçoit les passages à l’ouverture. Aucun texte collé n’est enregistré par le site. La lecture de chapitre reprend le titre, l’introduction et les textes principaux des cartes, hors exercices et approfondissements.

## Contrôles

`pnpm e2e` utilise une adresse fictive et simule le lecteur et la fonction. Aucun compte Azure requis. Pour désactiver la fonction côté site, retirer la variable de dépôt et republier. Révoquer les clés séparément.

[Guide Microsoft](https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/how-to-launch-immersive-reader) · [SDK](https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/reference) · [Tarifs](https://azure.microsoft.com/en-gb/pricing/details/immersive-reader/)
