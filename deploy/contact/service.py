"""Réception du formulaire Seedwy derrière Caddy, envoi TLS au MX du domaine."""

from collections import defaultdict, deque
from email.headerregistry import Address
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import ip_address, ip_network
import os
import smtplib
import socket
import ssl
from threading import Lock
from time import monotonic
from urllib.parse import parse_qs


COURS = {
    'comprendre-et-agir': 'Comprendre et agir',
    'dessiner-a-dessein': 'Dessiner à dessein',
    'comprendre-les-relations-humaines': 'Comprendre les relations humaines',
}
ORIGINE = 'https://seedwy.com'
ROUTE = '/contact/envoyer'
TAILLE_MAX = 49_152
FENETRE = 600
CONNEXION_TLS = ssl.create_default_context()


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
            if len(self.globale) >= 30 or len(self.par_adresse.get(adresse, ())) >= 3:
                return False
            self.globale.append(maintenant)
            self.par_adresse[adresse].append(maintenant)
            return True


def lire_champs(corps):
    champs = parse_qs(corps.decode('utf-8'), keep_blank_values=True, max_num_fields=4, encoding='utf-8', errors='strict')
    if set(champs) - {'sujet', 'cours', 'message', 'email', 'site'} or any(len(v) != 1 for v in champs.values()):
        raise ValueError('Champs inattendus')
    return {cle: valeurs[0].strip() for cle, valeurs in champs.items()}


def message_mail(sujet, texte, reponse, expediteur, destinataire):
    mail = EmailMessage()
    mail['From'] = Address(display_name='Retours Seedwy', addr_spec=expediteur)
    mail['To'] = Address(addr_spec=destinataire)
    mail['Subject'] = sujet
    mail['Date'] = formatdate()
    mail['Message-ID'] = make_msgid(domain='seedwy.com')
    if reponse:
        adresse = Address(addr_spec=reponse)
        if not adresse.username or not adresse.domain or len(reponse) > 254:
            raise ValueError('Adresse de réponse invalide')
        mail['Reply-To'] = adresse
    mail.set_content(texte)
    return mail


class Contact(BaseHTTPRequestHandler):
    timeout = 8
    limite = Limite()

    def log_message(self, *_):
        pass

    def repondre(self, code, titre, texte):
        page = (
            '<!doctype html><html lang="fr"><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{escape(titre)} – Seedwy</title>'
            '<main style="max-width:40rem;margin:10vh auto;padding:0 1rem;font:1rem/1.6 system-ui">'
            f'<h1>{escape(titre)}</h1><p>{escape(texte)}</p>'
            '<p><a href="/contact/">Retour au formulaire</a></p></main>'
        ).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(page)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(page)

    def do_POST(self):
        if self.path != ROUTE:
            return self.repondre(404, 'Page introuvable', 'Utilisez le formulaire de Seedwy.')
        if self.headers.get('Origin') != ORIGINE:
            return self.repondre(403, 'Origine refusée', 'Ouvrez le formulaire sur Seedwy.')
        if self.headers.get_content_type() != 'application/x-www-form-urlencoded':
            return self.repondre(415, 'Format refusé', 'Utilisez le formulaire de Seedwy.')
        try:
            longueur = int(self.headers.get('Content-Length', '0'))
            adresse = ip_address(self.headers.get('X-Seedwy-IP', ''))
        except ValueError:
            return self.repondre(400, 'Envoi invalide', 'Réessayez depuis le formulaire.')
        if not 0 < longueur <= TAILLE_MAX:
            return self.repondre(413, 'Message trop long', 'Le message doit rester sous 4 000 caractères.')
        if not self.limite.accepte(adresse):
            return self.repondre(429, 'Trop de tentatives', 'Réessayez dans quelques minutes.')
        try:
            champs = lire_champs(self.rfile.read(longueur))
            if champs.get('site'):
                return self.repondre(400, 'Envoi invalide', 'Réessayez depuis le formulaire.')
            choix = champs.get('cours')
            texte = champs.get('message', '')
            sujet = champs.get('sujet') or 'Contact général'
            if choix is not None:
                if 'sujet' in champs or (choix != 'general' and choix not in COURS):
                    raise ValueError('Cours invalide')
                if choix in COURS:
                    sujet = f'Retour sur {COURS[choix]}'
            if len(sujet) > 120 or len(sujet.splitlines()) != 1 or not 1 <= len(texte) <= 4000:
                raise ValueError('Sujet ou message invalide')
            if any(ord(c) < 32 or 127 <= ord(c) <= 159 for c in sujet):
                raise ValueError('Caractère de contrôle dans le sujet')
            mail = message_mail(f'Seedwy · {sujet}', texte, champs.get('email', ''), self.server.expediteur, self.server.destinataire)
        except ValueError:
            return self.repondre(400, 'Champs à vérifier', 'Vérifiez le sujet, le message et l’adresse de réponse.')
        try:
            self.server.envoyer(mail)
        except (OSError, smtplib.SMTPException):
            return self.repondre(503, 'Le message n’a pas été envoyé', 'Revenez au formulaire et réessayez plus tard.')
        return self.repondre(200, 'Merci pour votre message', 'Votre message a été transmis.')


class SMTPPrive(smtplib.SMTP):
    """Soumission locale à Postfix sur le volume partagé avec le formulaire."""

    def _get_socket(self, host, port, timeout):
        canal = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        try:
            canal.settimeout(timeout)
            canal.connect(host)
            return canal
        except OSError:
            canal.close()
            raise


def main():
    chemin_socket = os.environ.get('CONTACT_SOCKET')

    def envoyer(mail):
        if chemin_socket:
            smtp = SMTPPrive(chemin_socket, local_hostname='seedwy.com', timeout=8)
        else:
            smtp = smtplib.SMTP(os.environ['CONTACT_MX'], 25, local_hostname='seedwy.com', timeout=8)
        try:
            if not chemin_socket:
                smtp.starttls(context=CONNEXION_TLS)
            smtp.send_message(mail, to_addrs=[os.environ['CONTACT_TO']])
        finally:
            smtp.close()

    with ThreadingHTTPServer(('0.0.0.0', 8080), Contact) as serveur:
        serveur.expediteur = os.environ['CONTACT_FROM']
        serveur.destinataire = os.environ.get('CONTACT_TO_VISIBLE') or os.environ['CONTACT_TO']
        serveur.envoyer = envoyer
        serveur.serve_forever()


if __name__ == '__main__':
    main()
