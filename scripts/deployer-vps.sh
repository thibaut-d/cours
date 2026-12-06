#!/usr/bin/env bash
# Déploie dist/ (tout seedwy.com : portail, blog, cours sous /cours/) sur le VPS OVH, sans recharger Caddy —
# même montage que Brindilo (dépôt capsicum, scripts/deploy-vps.sh) :
#   1. envoie dist/ dans site/releases/<horodatage>/ (rsync ; les fichiers identiques à la version en
#      ligne deviennent des liens durs côté serveur grâce à --link-dest, sauf au tout premier envoi) ;
#   2. bascule le lien relatif site/current vers cette version (atomique pour les visiteurs).
# Caddy sert /srv/seedwy/site/current à la racine de seedwy.com (deploy/seedwy.caddy).
# La clé de déploiement est bridée côté serveur par `rrsync /srv/seedwy` : chemins relatifs à
# /srv/seedwy, rsync seulement. Le dossier site/releases/ doit exister sur le serveur. Les anciennes
# versions sont élaguées par une tâche cron du serveur.
#
# Usage : DEPLOY_HOST=<hôte> DEPLOY_KEY=<fichier de clé> [DEPLOY_KNOWN_HOSTS=<fichier>] scripts/deployer-vps.sh
# Retour arrière : relancer avec ROLLBACK_TO=<horodatage> (une version présente dans site/releases/).
set -euo pipefail

: "${DEPLOY_HOST:?DEPLOY_HOST manquant}"
: "${DEPLOY_KEY:?DEPLOY_KEY manquant}"
DEPLOY_USER="${DEPLOY_USER:-seedwy-deploy}"
DIST="${DIST:-dist}"
SSH_OPTS=(-i "$DEPLOY_KEY" -o IdentitiesOnly=yes -o BatchMode=yes)
if [ -n "${DEPLOY_KNOWN_HOSTS:-}" ]; then
  SSH_OPTS+=(-o UserKnownHostsFile="$DEPLOY_KNOWN_HOSTS" -o StrictHostKeyChecking=yes)
fi
RSH="ssh ${SSH_OPTS[*]}"
REMOTE="$DEPLOY_USER@$DEPLOY_HOST"
STAGE_DIR="$(mktemp -d)"
trap 'rm -rf "$STAGE_DIR"' EXIT

if [ -n "${ROLLBACK_TO:-}" ]; then
  RELEASE="$ROLLBACK_TO"
  # Une version inconnue laisserait current pointer dans le vide (la vérification finale ne compare que le texte du lien).
  rsync --list-only --rsh="$RSH" "$REMOTE:site/releases/$RELEASE/" >/dev/null 2>&1 \
    || { echo "Version inconnue sur le serveur : site/releases/$RELEASE" >&2; exit 1; }
else
  [ -f "$DIST/index.html" ] || { echo "Pas de $DIST/index.html : construire le site d'abord." >&2; exit 1; }
  RELEASE="$(date -u +%Y%m%dT%H%M%SZ)"
  # --link-dest seulement si site/current existe déjà : au tout premier envoi, il n'y a rien à réutiliser.
  # Chemin ancré à la racine de /srv/seedwy, comme l'exige rrsync.
  LINK_DEST=()
  if rsync -l --list-only --rsh="$RSH" "$REMOTE:site/current" >/dev/null 2>&1; then
    LINK_DEST=(--link-dest=/site/current/)
  else
    echo "Pas encore de site/current : premier envoi, sans --link-dest."
  fi
  rsync -a --delete --rsh="$RSH" ${LINK_DEST[@]+"${LINK_DEST[@]}"} "$DIST/" "$REMOTE:site/releases/$RELEASE/"
fi

ln -s "releases/$RELEASE" "$STAGE_DIR/current"
# On synchronise le contenu de STAGE_DIR (le seul lien) vers site/ : rsync remplace le lien existant.
# Viser `…:site/current` directement ferait entrer rsync dans le dossier pointé (constaté sur Brindilo).
rsync -rl --include=current --exclude='*' --rsh="$RSH" "$STAGE_DIR/" "$REMOTE:site/"

# Vérification : on relit la cible du lien sur le serveur (rrsync permet --list-only).
LIVE="$(rsync -l --list-only --rsh="$RSH" "$REMOTE:site/current" | sed -n 's/.* -> //p')"
if [ "$LIVE" != "releases/$RELEASE" ]; then
  echo "Échec de la bascule : site/current pointe sur « $LIVE », attendu « releases/$RELEASE »." >&2
  exit 1
fi
echo "En ligne : site/releases/$RELEASE"
