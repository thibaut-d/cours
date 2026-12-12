#!/bin/sh
set -eu
umask 077
: "${CONTACT_FROM:?}" "${CONTACT_TO:?}"

# Postfix écoute uniquement dans son conteneur. Le formulaire dispose de la seule
# socket de soumission, sur un volume distinct de la file et de la clé privée.
install -d -m 755 /run/seedwy
install -d -m 700 -o opendkim -g opendkim /run/cle
install -m 400 -o opendkim -g opendkim /secrets/seedwy1.key /run/cle/seedwy1.key
cat >/etc/opendkim-seedwy.conf <<'EOF'
Mode s
Domain seedwy.com
Selector seedwy1
KeyFile /run/cle/seedwy1.key
Socket inet:8891@127.0.0.1
UserID opendkim
Canonicalization relaxed/relaxed
EOF
printf '%s OK\n' "$CONTACT_FROM" >/etc/postfix/expediteur
printf '%s OK\n' "$CONTACT_TO" >/etc/postfix/destinataire
printf '%s smtp:[gmail-smtp-in.l.google.com]:25\n' "$CONTACT_TO" >/etc/postfix/routes
postconf -e 'inet_protocols = ipv4' 'inet_interfaces = loopback-only' \
  'myhostname = mail.seedwy.com' 'mydestination =' 'mynetworks = 127.0.0.1/32' \
  'smtpd_relay_restrictions = permit_mynetworks, reject' \
  'smtpd_sender_restrictions = check_sender_access texthash:/etc/postfix/expediteur, reject' \
  'smtpd_recipient_restrictions = check_recipient_access texthash:/etc/postfix/destinataire, reject' \
  'smtpd_milters = inet:127.0.0.1:8891' 'milter_default_action = tempfail' \
  'transport_maps = texthash:/etc/postfix/routes' 'smtp_tls_security_level = verify' \
  'smtp_tls_CAfile = /etc/ssl/certs/ca-certificates.crt' 'smtp_tls_verify_cert_match = hostname' \
  'message_size_limit = 65536' 'recipient_delimiter ='

opendkim -x /etc/opendkim-seedwy.conf
socat UNIX-LISTEN:/run/seedwy/envoi.sock,unlink-early,fork,mode=0660,gid=65534 TCP4:127.0.0.1:25 &
exec postfix start-fg
