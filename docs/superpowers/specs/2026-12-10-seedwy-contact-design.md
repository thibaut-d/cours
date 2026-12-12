# Retours sur les cours expérimentaux

Le lien « Contact » du menu et du pied de page ouvre `/contact/`. Le lecteur peut saisir un sujet libre
de 120 caractères et laisser une adresse de réponse. Les deux champs sont facultatifs. Depuis les billets
expérimentaux, le sujet est prérempli et modifiable. L'invitation à transmettre
des retours précise que les élèves doivent rester anonymes. Le formulaire HTML fonctionne sans JavaScript.

Le site reste statique. Caddy transmet uniquement `POST /contact/envoyer` à un petit service Python sur le
réseau Docker de l'edge, sans port publié. La taille du corps est bornée, les champs sont contrôlés, un champ
leurre et une limite par adresse IP et globale freinent les envois automatiques. Le serveur fixe l'expéditeur,
et le destinataire. Le sujet porte le préfixe « Seedwy · » et prend la valeur « Contact général » s’il est vide.
L'adresse du lecteur, si elle est renseignée, devient l’adresse de réponse (`Reply-To`).
Le service ne conserve pas les messages et ne les écrit pas dans ses journaux.

Depuis le 12 décembre 2026, le formulaire remet le courrier à Postfix sur une socket Unix privée. Le relais
signe les messages avec OpenDKIM, conserve le courrier en attente dans un volume persistant et vérifie le
certificat TLS du serveur de Gmail. Le destinataire de l’enveloppe SMTP est la boîte finale. Le champ « À »
contient l’adresse de contact Seedwy reconnue par le filtre Gmail. Le test du formulaire public est arrivé
en boîte de réception avec SPF, DKIM et DMARC validés. La politique DMARC est en observation.

Sur le VPS, le dossier du service contient `contact.env` pour le trajet historique et `smtp.env` pour le
relais privé. Ce dernier fixe `CONTACT_FROM`, `CONTACT_TO` (boîte de livraison) et `CONTACT_TO_VISIBLE`
(adresse de contact). La clé RSA privée associée au sélecteur `seedwy1` reste dans `smtp-conf/seedwy1.key`.
Depuis ce dossier, déployer avec
`docker compose -p seedwy-contact -f compose.yml -f compose.smtp.yml up -d --build`.
Le formulaire et Postfix partagent uniquement le volume de la socket. Pour revenir au trajet OVH,
recréer le formulaire avec `docker compose -p seedwy-contact -f compose.yml up -d --force-recreate contact`.
Laisser le relais traiter les messages déjà acceptés et vérifier sa file avec `postqueue -p`.

Un refus ou un échec du relais donne un message qui invite à réessayer depuis le formulaire. Un succès indique
que le relais a accepté le message. L'arrivée dans la boîte Gmail se contrôle lors de la mise en service.
