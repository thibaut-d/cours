# Retours sur les cours expérimentaux

Depuis le 11 décembre 2026, le lien « Contact » du menu et du pied de page ouvre `/contact/` avec
« Contact général » sélectionné. Les lecteurs peuvent aussi choisir l'un des trois cours, envoyer un message et laisser
une adresse de réponse facultative. Chaque billet peut présélectionner son cours. L'invitation à transmettre
des retours précise que les élèves doivent rester anonymes. Le formulaire HTML fonctionne sans JavaScript.

Le site reste statique. Caddy transmet uniquement `POST /contact/envoyer` à un petit service Python sur le
réseau Docker de l'edge, sans port publié. La taille du corps est bornée, les champs sont contrôlés, un champ
leurre et une limite par adresse IP et globale freinent les envois automatiques. Le serveur fixe l'expéditeur,
le destinataire et le sujet. L'adresse du lecteur, si elle est renseignée, sert uniquement à lui répondre.
Le service ne conserve pas les messages et ne les écrit pas dans ses journaux.

L'envoi se fait en TLS depuis le VPS vers le MX d'OVH. La redirection OVH amène le message au Gmail de
l'auteur. Le filtre Gmail est limité à la paire expéditeur-destinataire utilisée par Seedwy. Un essai réel a
confirmé la livraison dans la boîte de réception malgré le préfixe antispam ajouté en amont. L'adresse de
destination et l'adresse d'envoi ne sont rendues nulle part dans le site. Les paramètres restent sur le VPS.

Un refus ou un échec du relais donne un message qui invite à réessayer depuis le formulaire. Un succès indique
que le relais a accepté le message. L'arrivée dans la boîte Gmail se contrôle lors de la mise en service.
