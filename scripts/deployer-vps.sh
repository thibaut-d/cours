#!/usr/bin/env bash
# Déploie dist/ (le site de cours, base /cours/) sur le VPS OVH, sous seedwy.com/cours/, sans recharger
# Caddy — même montage que Brindilo (dépôt capsicum, scripts/deploy-vps.sh) :
#   1. envoie dist/ dans cours/releases/<horodatage>/ (rsync ; les fichiers identiques à la version en
#      ligne deviennent des liens durs côté serveur grâce à --link-dest) ;
#   2. bascule le lien relatif cours/current vers cette version (atomique pour les visiteurs).
# La clé de déploiement est bridée côté serveur par `rrsync /srv/seedwy` : chemins relatifs à
# /srv/seedwy, rsync seulement. Les anciennes versions sont élaguées par une tâche cron du serveur.
#
# Usage : DEPLOY_HOST=<hôte> DEPLOY_KEY=<fichier de clé> [DEPLOY_KNOWN_HOSTS=<fichier>] scripts/deployer-vps.sh
# Retour arrière : relancer avec ROLLBACK_TO=<horodatage>.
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
else
  [ -f "$DIST/index.html" ] || { echo "Pas de $DIST/index.html : construire le site d'abord." >&2; exit 1; }
  RELEASE="$(date -u +%Y%m%dT%H%M%SZ)"
  # --link-dest : chemin ancré à la racine de /srv/seedwy, comme l'exige rrsync.
  rsync -a --delete --rsh="$RSH" --link-dest=/cours/current/ "$DIST/" "$REMOTE:cours/releases/$RELEASE/"
fi

ln -s "releases/$RELEASE" "$STAGE_DIR/current"
# On synchronise le contenu de STAGE_DIR (le seul lien) vers cours/ : rsync remplace le lien existant.
# Viser `…:cours/current` directement ferait entrer rsync dans le dossier pointé (constaté sur Brindilo).
rsync -rl --include=current --exclude='*' --rsh="$RSH" "$STAGE_DIR/" "$REMOTE:cours/"

# Vérification : on relit la cible du lien sur le serveur (rrsync permet --list-only).
LIVE="$(rsync -l --list-only --rsh="$RSH" "$REMOTE:cours/current" | sed -n 's/.* -> //p')"
if [ "$LIVE" != "releases/$RELEASE" ]; then
  echo "Échec de la bascule : cours/current pointe sur « $LIVE », attendu « releases/$RELEASE »." >&2
  exit 1
fi
echo "En ligne : cours/releases/$RELEASE"
