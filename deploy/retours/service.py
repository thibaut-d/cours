"""Réception des signalements des lecteurs derrière Caddy, enregistrement dans SQLite."""

from collections import defaultdict, deque
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import ip_address, ip_network
import os
import re
import sqlite3
import sys
from threading import Lock
from time import monotonic
from urllib.parse import parse_qs

import base


ORIGINE = 'https://seedwy.com'
ROUTE = '/retours/envoyer'
TAILLE_MAX = 16_384
REJET_MAX = 65_536  # octets lus puis jetés avant un refus
FENETRE = 600
PAR_ADRESSE = 30
TOTAL = 100
TEXTE_MAX = 1000
MOT_MAX = 200
TYPES = {'pas-compris', 'erreur', 'autre'}
CHAMPS = {'lecon', 'langue', 'carte', 'mot', 'type', 'texte', 'site'}
OBLIGATOIRES = {'lecon', 'langue', 'carte', 'mot', 'type'}
LECON = re.compile(r'[a-z0-9-]{1,80}(/[a-z0-9-]{1,80}){2}')
LANGUE = re.compile(r'fr|en')
CARTE = re.compile(r'[A-Za-z0-9_-]{1,120}')


def expediteur(adresse):
    """Rend ce que compte la limite : l'adresse IPv4, ou le réseau /64 en IPv6, dont un abonné change à volonté."""
    if adresse.version == 4:
        return adresse
    return adresse.ipv4_mapped or ip_network((adresse, 64), strict=False)


class Limite:
    def __init__(self):
        self.par_adresse = defaultdict(deque)
        self.globale = deque()
        self.verrou = Lock()

    def accepte(self, adresse):
        adresse = expediteur(adresse)
        with self.verrou:
            maintenant = monotonic()
            for file in (*self.par_adresse.values(), self.globale):
                while file and file[0] <= maintenant - FENETRE:
                    file.popleft()
            self.par_adresse = defaultdict(deque, ((a, f) for a, f in self.par_adresse.items() if f))
            if len(self.globale) >= TOTAL or len(self.par_adresse.get(adresse, ())) >= PAR_ADRESSE:
                return False
            self.globale.append(maintenant)
            self.par_adresse[adresse].append(maintenant)
            return True


def sans_controle(texte, saut_de_ligne=True):
    permis = '\n\t' if saut_de_ligne else ''
    return not any((ord(c) < 32 and c not in permis) or 127 <= ord(c) <= 159 for c in texte)


def lire_retour(corps):
    """Rend le retour validé, ou lève ValueError. Le champ leurre `site` doit être vide."""
    champs = parse_qs(corps.decode('utf-8'), keep_blank_values=True, max_num_fields=len(CHAMPS) + 1,
                      encoding='utf-8', errors='strict')
    if set(champs) - CHAMPS or OBLIGATOIRES - set(champs) or any(len(v) != 1 for v in champs.values()):
        raise ValueError('Champs inattendus')
    valeurs = {cle: v[0] for cle, v in champs.items()}
    if valeurs.get('site'):
        raise ValueError('Leurre rempli')
    texte = valeurs.get('texte', '').replace('\r\n', '\n').strip()
    mot = valeurs['mot'].strip()
    if (
        not LECON.fullmatch(valeurs['lecon'])
        or not LANGUE.fullmatch(valeurs['langue'])
        or not CARTE.fullmatch(valeurs['carte'])
        or valeurs['type'] not in TYPES
        or len(mot) > MOT_MAX
        or len(texte) > TEXTE_MAX
        or (valeurs['type'] == 'autre' and not texte)
        or not sans_controle(valeurs['mot'], saut_de_ligne=False)
        or not sans_controle(texte)
    ):
        raise ValueError('Champ invalide')
    return {'lecon': valeurs['lecon'], 'langue': valeurs['langue'], 'carte': valeurs['carte'], 'mot': mot,
            'type': valeurs['type'], 'texte': texte}


class Retours(BaseHTTPRequestHandler):
    timeout = 8
    limite = Limite()

    def log_message(self, *_):
        pass

    def repondre(self, code):
        self.send_response(code)
        if code != 204:
            self.send_header('Content-Length', '0')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()

    def refuser(self, code, longueur):
        """Lit et jette le corps avant de répondre : fermer avec des octets non lus ferait perdre la réponse.

        Au plus REJET_MAX octets et `timeout` secondes en tout, quelle que soit la longueur annoncée.
        """
        reste = min(longueur, REJET_MAX)
        fin = monotonic() + self.timeout
        try:
            while reste > 0 and (attente := fin - monotonic()) > 0:
                self.connection.settimeout(attente)
                lu = self.rfile.read1(min(reste, 8192))
                if not lu:
                    break
                reste -= len(lu)
        except OSError:
            pass  # corps incomplet ou connexion coupée : on tente quand même de répondre
        self.connection.settimeout(self.timeout)
        self.repondre(code)

    def do_POST(self):
        try:
            longueur = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            longueur = 0  # refusé plus bas, comme un corps absent
        if self.path != ROUTE:
            return self.refuser(404, longueur)
        if self.headers.get('Origin') != ORIGINE:
            return self.refuser(403, longueur)
        if self.headers.get_content_type() != 'application/x-www-form-urlencoded':
            return self.refuser(415, longueur)
        try:
            adresse = ip_address(self.headers.get('X-Seedwy-IP', ''))
        except ValueError:
            return self.refuser(400, longueur)
        if longueur > TAILLE_MAX:
            return self.refuser(413, longueur)
        if longueur <= 0:
            return self.refuser(400, longueur)
        if not self.limite.accepte(adresse):
            return self.refuser(429, longueur)
        try:
            retour = lire_retour(self.rfile.read(longueur))
        except (ValueError, OSError):
            return self.repondre(400)
        try:
            cx = base.ouvrir(self.server.chemin_base)
            try:
                base.ajouter(cx, retour, datetime.now(timezone.utc))
            finally:
                cx.close()
        except (base.BasePleine, sqlite3.Error) as erreur:
            # Une seule ligne : le type et le message de l'exception, jamais le retour ni l'adresse.
            print(f'{type(erreur).__name__}: {erreur}', file=sys.stderr)
            return self.repondre(503)
        return self.repondre(204)


def main():
    chemin = os.environ['RETOURS_BASE']
    base.ouvrir(chemin).close()
    with ThreadingHTTPServer(('0.0.0.0', 8080), Retours) as serveur:
        serveur.chemin_base = chemin
        serveur.serve_forever()


if __name__ == '__main__':
    main()
