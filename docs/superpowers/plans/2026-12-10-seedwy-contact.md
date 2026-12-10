# Mise en service des retours sur Seedwy

- [x] Ajouter la page, le service de réception, le routage Caddy et leurs contrôles. Relire le rendu de la page
  à 390 et 1280 px.
- [x] Installer le service dans `/srv/seedwy/contact` avec `contact.env` local (`CONTACT_MX`, `CONTACT_FROM`,
  `CONTACT_TO`). Garder ce fichier hors du dépôt. Démarrer avec `docker compose -p seedwy-contact up -d`,
  depuis ce dossier. Affecter l'alias `seedwy-contact` sur le réseau de l'edge, sans publier de port.
- [x] Copier le nouveau `seedwy.caddy` dans `/srv/caddy-sites`, valider et recharger Caddy selon les commandes
  en tête du fichier. La configuration précédente est conservée dans `/srv/seedwy/contact/seedwy-caddy-precedent`.
- [x] Envoyer un retour à la route HTTPS et confirmer sa réception dans la boîte Gmail. Garder les trois billets
  en brouillons locaux pour la relecture.

La publication de la page statique suit le workflow du dépôt. Vérifier `/contact/` après le déploiement.
