# Lecteur immersif Microsoft

Le site reste statique. Sans la variable de compilation `PUBLIC_LECTEUR_AZURE`, aucune page de lecture libre ni commande Microsoft ne s’affiche. Le bouton « Écouter » reste indépendant.

## Accès privé

Utiliser uniquement un abonnement personnel et un profil de navigateur séparé. Ne jamais utiliser un compte ou une session en ligne de commande de l’employeur.

- Utiliser une ressource Azure AI Immersive Reader dédiée avec sous-domaine personnalisé. Vérifier la tarification et les alertes de consommation avant activation. Une alerte ne bloque pas la facturation.
- Héberger le contenu de `deploy/lecture` dans une application Azure Functions dédiée (runtime 4, Node 22, modèle de programmation 3, host.json à la racine). Exiger HTTPS, autoriser uniquement l’origine `https://seedwy.com` dans CORS.
- Associer une identité managée attribuée par l’utilisateur, créée uniquement pour cette fonction, sans autre permission. Sur la seule ressource du lecteur, lui attribuer le rôle **Cognitive Services Immersive Reader User**. Le jeton est transmis au navigateur. Le rôle plus large Cognitive Services User permettrait de lire les clés.
- Définir les paramètres de la fonction `LECTEUR_IDENTITE` (ID client de cette identité) et `LECTEUR_DOMAINE` (sous-domaine seul). Le service d’identité Azure fournit les deux variables IDENTITY automatiquement.
- Ajouter `LECTEUR_SECRET` (au moins 32 octets aléatoires encodés en base64, conservés dans les paramètres secrets de la fonction). La fonction `lecture` émet un billet signé valable une heure. La route POST `/api/lecture/reserver` vérifie ce billet avant tout accès au stockage. Autoriser les en-têtes Content-Type et x-functions-key pour les requêtes CORS.
- Créer un conteneur Blob **privé** nommé `lecture` et définir `LECTEUR_STOCKAGE` avec le nom du compte de stockage. Activer l’identité système de la Function App et lui donner le rôle **Storage Blob Data Contributor** sur ce conteneur seul. Ne jamais donner ce rôle à l’identité du lecteur. Surveiller les frais des fonctions et du stockage indépendamment du quota du lecteur.
- Créer une clé **de fonction** dédiée à lecture. La transmettre en privé aux utilisateurs autorisés. Ne jamais distribuer de clé hôte ou administrateur. Ne jamais mettre une clé dans une URL, le dépôt, une variable publique ou les journaux.
- Vérifier que POST sans clé renvoie 401, que l’origine autorisée fonctionne et que l’essai sur une phrase publique permet d’ouvrir, écouter et fermer le lecteur. Dans GitHub Actions, définir la variable de dépôt `PUBLIC_LECTEUR_AZURE` avec l’URL HTTPS de la fonction terminée par `/api/lecture`, sans paramètre. Relancer la publication.

## Exploitation

Le déploiement utilise Flex Consumption sans instance permanente, en France centrale. L’utilisateur retrouve le code dans le portail Azure personnel, dans l’application de fonctions, sous la fonction **lecture**, rubrique **Clés de fonction**, ligne **seedwy**. Ne jamais copier l’URL complète avec une clé. Pour renouveler le code, créer et tester une nouvelle clé dédiée avant de révoquer la précédente.

Le budget du groupe signale les coûts réels à 10 %, 50 % et 100 % d’une unité monétaire par mois. Azure Monitor surveille chaque heure la somme de ProcessedCharacters sur les dernières 24 heures. Le seuil de 64 516 caractères indique un rythme d’environ deux millions sur 31 jours. Ce calcul ne mesure pas un cumul mensuel. Le compteur de réservation mensuel reste indépendant.

Le compte d’essai peut être suspendu à l’épuisement du crédit ou à la fin de l’essai. Ne jamais changer de formule sans accord explicite. Pour tester une publication, utiliser une phrase neutre, vérifier la progression du surlignage, fermer le lecteur puis tester une carte et un chapitre dans le même onglet.

## Utilisation

Ouvrir « Lecteur immersif Microsoft » depuis une fiche. Saisir le code. Dans le même onglet, coller un texte ou retourner sur la fiche et la recharger pour voir les commandes des cartes et chapitres. Seul le billet temporaire est conservé dans sessionStorage jusqu’à la fermeture de l’onglet ou la désactivation. Renouveler l’accès après expiration. Pour retirer un accès, révoquer sa clé dans Azure. Les jetons déjà délivrés restent valides jusqu’à expiration.

La fonction reçoit la clé, jamais le passage. Le lecteur Microsoft reçoit les passages à l’ouverture. Aucun texte collé n’est enregistré par le site. La lecture de chapitre reprend le titre, l’introduction et les textes principaux des cartes, hors exercices et approfondissements.

## Seuil mensuel

Chaque ouverture réserve la longueur des passages en unités UTF-16. La requête contient uniquement le billet et le nombre. Tous les appareils partagent le même total dans un fichier AAAA-MM.json du conteneur, renouvelé le premier jour du mois à 00 h UTC. Un contrôle de version (ETag) empêche deux écritures simultanées d’utiliser deux fois le même solde. Ne jamais supprimer le compteur du mois en cours. En cas de migration, reporter la consommation déjà engagée.

À 2 500 000 caractères ou si le passage entier ne tient plus, la voix du navigateur prend le relais. Une indisponibilité du compteur ou du lecteur déclenche aussi ce secours pendant la session. Une réservation reste comptée si l’ouverture échoue. Si le navigateur ne dispose pas de voix, le texte reste visible.

Le seuil protège le parcours normal du site. Il ne garantit pas la dépense Azure. Un client modifié peut déclarer une autre longueur ou réutiliser un jeton Microsoft encore valide. Le décompte du fournisseur peut différer. Conserver une ressource dédiée et surveiller les coûts.

## Contrôles

`pnpm e2e` utilise une adresse fictive et simule le lecteur et la fonction. Aucun compte Azure requis. Pour désactiver la fonction côté site, retirer la variable de dépôt et republier. Révoquer les clés séparément.

[Guide Microsoft](https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/how-to-launch-immersive-reader) · [SDK](https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/reference) · [Tarifs](https://azure.microsoft.com/en-gb/pricing/details/immersive-reader/)
