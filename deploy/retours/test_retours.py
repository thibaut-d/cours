import contextlib
from datetime import datetime, timedelta, timezone
import http.client
import io
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
from threading import Thread
from time import monotonic, sleep
import unittest
from unittest import mock
import sqlite3
from urllib.parse import urlencode

import base
from service import ORIGINE, REJET_MAX, ROUTE, Limite, Retours, ThreadingHTTPServer


ICI = Path(__file__).resolve().parent
MAINTENANT = datetime(2026, 12, 22, 10, 0, tzinfo=timezone.utc)
REFERENCE = {
    'lecon': '6e/histoire/essai-publie', 'langue': 'fr', 'carte': 'carte-1-3', 'mot': 'estuaire',
    'type': 'erreur', 'texte': 'Un retour',
}


class TestRetours(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.dossier = tempfile.TemporaryDirectory()
        cls.chemin = str(Path(cls.dossier.name) / 'retours.db')
        cls.serveur = ThreadingHTTPServer(('127.0.0.1', 0), Retours)
        cls.serveur.chemin_base = cls.chemin
        cls.fil = Thread(target=cls.serveur.serve_forever)
        cls.fil.start()

    @classmethod
    def tearDownClass(cls):
        cls.serveur.shutdown()
        cls.fil.join()
        cls.serveur.server_close()
        cls.dossier.cleanup()

    def setUp(self):
        Retours.limite = Limite()
        Path(self.chemin).unlink(missing_ok=True)
        base.ouvrir(self.chemin).close()  # comme `main`, qui crée la base au démarrage
        self.ancien_maximum = base.MAXIMUM
        self.addCleanup(setattr, base, 'MAXIMUM', self.ancien_maximum)

    def envoyer(self, modifications=None, origine=ORIGINE, adresse='192.0.2.1', corps=None, type_contenu=None):
        champs = dict(REFERENCE)
        champs.update(modifications or {})
        if corps is None:
            corps = urlencode(champs)
        connexion = http.client.HTTPConnection('127.0.0.1', self.serveur.server_port, timeout=5)
        try:
            entetes = {'Origin': origine, 'Content-Type': type_contenu or 'application/x-www-form-urlencoded'}
            if adresse is not None:
                entetes['X-Seedwy-IP'] = adresse
            connexion.request('POST', ROUTE, corps, entetes)
            reponse = connexion.getresponse()
            return reponse.status, reponse.read().decode('utf-8')
        finally:
            connexion.close()

    def lister(self):
        cx = base.ouvrir(self.chemin, lecture_seule=True)
        try:
            return base.lister(cx)
        finally:
            cx.close()

    def test_enregistre_un_retour(self):
        self.assertEqual(self.envoyer()[0], 204)
        retour, = self.lister()
        self.assertEqual({cle: retour[cle] for cle in REFERENCE}, REFERENCE)
        self.assertTrue(retour['recu_le'])
        self.assertIsNone(retour['traite_le'])

    def test_texte_facultatif_sauf_autre(self):
        self.assertEqual(self.envoyer({'type': 'pas-compris', 'texte': ''})[0], 204)
        self.assertEqual(self.envoyer({'type': 'autre', 'texte': '  \n '})[0], 400)
        self.assertEqual(len(self.lister()), 1)

    def test_limite_du_texte(self):
        self.assertEqual(self.envoyer({'texte': 'é' * 1000})[0], 204)
        self.assertEqual(self.envoyer({'texte': 'é' * 1001})[0], 400)
        # Une fin de ligne \r\n compte pour un seul caractère : 1 000 caractères, 1 500 octets envoyés.
        self.assertEqual(self.envoyer({'texte': '\r\n'.join(['a'] * 500) + 'a'})[0], 204)
        self.assertEqual(self.envoyer({'texte': '\r\n'.join(['a'] * 500) + 'aa'})[0], 400)
        self.assertEqual(len(self.lister()), 2)
        self.assertNotIn('\r', self.lister()[1]['texte'])

    def test_refuse_les_champs_faux(self):
        faux = [
            {'type': 'inconnu'}, {'langue': 'de'}, {'lecon': '../secret'}, {'carte': '<b>'},
            {'mot': 'm' * 201}, {'mot': 'a\nb'}, {'mot': 'a\tb'}, {'site': 'robot'}, {'texte': 'a\x00b'},
        ]
        for modifications in faux:
            with self.subTest(modifications):
                self.assertEqual(self.envoyer(modifications)[0], 400)
        self.assertEqual(self.envoyer(corps=urlencode({**REFERENCE, 'en_trop': 'x'}))[0], 400)
        self.assertEqual(self.envoyer(corps=urlencode(REFERENCE) + '&mot=autre')[0], 400)
        self.assertEqual(self.envoyer(corps='lecon=6e%2Fhistoire%2Fessai-publie')[0], 400)
        self.assertEqual(self.lister(), [])

    def test_mot_present_mais_peut_etre_vide(self):
        self.assertEqual(self.envoyer({'mot': ''})[0], 204)
        self.assertEqual(self.lister()[0]['mot'], '')
        sans_mot = urlencode({cle: v for cle, v in REFERENCE.items() if cle != 'mot'})
        self.assertEqual(self.envoyer(corps=sans_mot)[0], 400)
        self.assertEqual(len(self.lister()), 1)

    def test_refuse_origine_format_taille(self):
        self.assertEqual(self.envoyer(origine='https://ailleurs.example')[0], 403)
        self.assertEqual(self.envoyer(corps=json.dumps(REFERENCE), type_contenu='application/json')[0], 415)
        self.assertEqual(self.envoyer({'texte': 'x' * 17_000})[0], 413)
        self.assertEqual(self.lister(), [])

    def test_aucune_lecture_par_le_web(self):
        self.assertEqual(self.envoyer()[0], 204)
        for chemin in ('/', '/retours/', ROUTE):
            connexion = http.client.HTTPConnection('127.0.0.1', self.serveur.server_port, timeout=5)
            try:
                connexion.request('GET', chemin)
                reponse = connexion.getresponse()
                corps = reponse.read().decode('utf-8', 'replace')
            finally:
                connexion.close()
            self.assertNotEqual(reponse.status, 200, chemin)
            self.assertNotIn('Un retour', corps)

    def test_limites_d_envoi(self):
        for _ in range(30):
            self.assertEqual(self.envoyer()[0], 204)
        self.assertEqual(self.envoyer()[0], 429)
        self.assertEqual(self.envoyer(adresse='192.0.2.2')[0], 204)
        Retours.limite = Limite()
        for numero in range(100):
            self.assertEqual(self.envoyer(adresse=f'192.0.2.{numero // 30 + 10}')[0], 204)
        self.assertEqual(self.envoyer(adresse='192.0.2.200')[0], 429)

    def test_limite_par_reseau_en_ipv6(self):
        for n in range(30):
            self.assertEqual(self.envoyer(adresse=f'2001:db8:0:1::{n + 1:x}')[0], 204)
        self.assertEqual(self.envoyer(adresse='2001:db8:0:1:ffff::1')[0], 429)
        self.assertEqual(self.envoyer(adresse='2001:db8:0:2::1')[0], 204)

    def test_ipv4_ecrite_en_ipv6_compte_comme_ipv4(self):
        for _ in range(30):
            self.assertEqual(self.envoyer(adresse='::ffff:192.0.2.1')[0], 204)
        self.assertEqual(self.envoyer(adresse='192.0.2.1')[0], 429)
        self.assertEqual(self.envoyer(adresse='::ffff:192.0.2.2')[0], 204)

    def test_adresse_absente_ou_fausse(self):
        for adresse in (None, '', 'inconnue', '192.0.2.1, 192.0.2.2'):
            with self.subTest(adresse):
                self.assertEqual(self.envoyer(adresse=adresse)[0], 400)
        self.assertEqual(self.lister(), [])

    def envoyer_brut(self, morceaux, longueur, pause=0.1, **entetes):
        """Envoie les en-têtes, puis le corps par morceaux après une pause ; rend le code reçu."""
        valeurs = {'Origin': ORIGINE, 'X-Seedwy-IP': '192.0.2.1', 'Content-Length': longueur,
                   'Content-Type': 'application/x-www-form-urlencoded', **entetes}
        chemin = valeurs.pop('chemin', ROUTE)
        lignes = [f'POST {chemin} HTTP/1.1', 'Host: essai', *(f'{cle}: {v}' for cle, v in valeurs.items())]
        with socket.create_connection(('127.0.0.1', self.serveur.server_port), timeout=5) as connexion:
            connexion.sendall(('\r\n'.join(lignes) + '\r\n\r\n').encode('ascii'))
            for morceau in morceaux:
                sleep(pause)
                connexion.sendall(morceau)
            sleep(pause)
            return int(connexion.recv(1024).split()[1])

    def test_un_refus_arrive_meme_si_le_corps_suit_plus_tard(self):
        corps = urlencode(REFERENCE).encode('ascii')
        refus = [
            (404, corps, {'chemin': '/ailleurs'}), (403, corps, {'Origin': 'https://ailleurs.example'}),
            (415, corps, {'Content-Type': 'application/json'}), (400, corps, {'X-Seedwy-IP': 'inconnue'}),
            (413, b'x' * 40_000, {}),
        ]
        for code, contenu, entetes in refus:
            with self.subTest(code):
                self.assertEqual(self.envoyer_brut([contenu], len(contenu), **entetes), code)
        with mock.patch.object(Retours.limite, 'accepte', return_value=False):
            self.assertEqual(self.envoyer_brut([corps], len(corps)), 429)

    def test_longueur_enorme_refusee_sans_tout_lire(self):
        debut = monotonic()
        self.assertEqual(self.envoyer_brut([b'x' * REJET_MAX], 10**12), 413)
        self.assertLess(monotonic() - debut, 3)

    def test_un_corps_lent_ne_retient_pas_le_refus(self):
        # Un octet toutes les 0,1 s : chaque lecture réussit, c'est la durée totale qui doit être bornée.
        with mock.patch.object(Retours, 'timeout', 0.4):
            debut = monotonic()
            with contextlib.suppress(ConnectionError):  # le service a pu fermer pendant l'envoi
                self.envoyer_brut([b'x'] * 40, 1000, Origin='https://ailleurs.example')
            self.assertLess(monotonic() - debut, 3)

    def test_injection_sql_inoffensive(self):
        piege = "'); DROP TABLE retours;--"
        self.assertEqual(self.envoyer({'texte': piege})[0], 204)
        self.assertEqual(self.envoyer()[0], 204)
        self.assertEqual(self.lister()[0]['texte'], piege)
        self.assertEqual(len(self.lister()), 2)

    def test_envois_simultanes(self):
        codes = []
        fils = [Thread(target=lambda n=n: codes.append(self.envoyer({'texte': f'Retour {n}'})[0])) for n in range(20)]
        for fil in fils:
            fil.start()
        for fil in fils:
            fil.join()
        self.assertEqual(codes, [204] * 20)
        self.assertEqual(len(self.lister()), 20)

    def test_base_pleine(self):
        base.MAXIMUM = 2
        erreurs = io.StringIO()
        with contextlib.redirect_stderr(erreurs):
            self.assertEqual([self.envoyer()[0] for _ in range(3)], [204, 204, 503])
        self.assertEqual(erreurs.getvalue().splitlines(), ['BasePleine: '])
        self.assertEqual(len(self.lister()), 2)

    def test_echec_de_stockage_laisse_une_trace_sans_donnees(self):
        erreurs = io.StringIO()
        with mock.patch.object(base, 'ajouter', side_effect=sqlite3.OperationalError('disk I/O error')):
            with contextlib.redirect_stderr(erreurs):
                code = self.envoyer({'texte': 'Confidence secrete'}, adresse='203.0.113.9')[0]
        self.assertEqual(code, 503)
        self.assertEqual(erreurs.getvalue().splitlines(), ['OperationalError: disk I/O error'])
        self.assertNotIn('Confidence', erreurs.getvalue())
        self.assertNotIn('203.0.113.9', erreurs.getvalue())

    def test_longueur_d_un_segment_de_lecon(self):
        self.assertEqual(self.envoyer({'lecon': '/'.join(['a' * 80] * 3)})[0], 204)
        self.assertEqual(self.envoyer({'lecon': '/'.join(['a' * 80, 'a' * 81, 'a'])})[0], 400)
        self.assertEqual(len(self.lister()), 1)

    def test_adresse_ip_absente(self):
        sortie, erreurs = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(sortie), contextlib.redirect_stderr(erreurs):
            self.assertEqual(self.envoyer(adresse='203.0.113.77')[0], 204)
            self.assertEqual(self.envoyer(adresse='203.0.113.77', modifications={'type': 'inconnu'})[0], 400)
        self.assertNotIn('203.0.113.77', sortie.getvalue() + erreurs.getvalue())
        contenu = b''.join(fichier.read_bytes() for fichier in Path(self.dossier.name).iterdir())
        self.assertNotIn(b'203.0.113.77', contenu)


class TestBase(unittest.TestCase):
    def setUp(self):
        self.dossier = tempfile.TemporaryDirectory()
        self.addCleanup(self.dossier.cleanup)
        self.chemin = str(Path(self.dossier.name) / 'retours.db')
        self.cx = base.ouvrir(self.chemin)
        self.addCleanup(self.cx.close)

    def test_traiter(self):
        numero = base.ajouter(self.cx, REFERENCE, MAINTENANT)
        self.assertTrue(base.traiter(self.cx, numero, MAINTENANT))
        self.assertFalse(base.traiter(self.cx, numero, MAINTENANT))
        self.assertFalse(base.traiter(self.cx, numero + 1, MAINTENANT))
        self.assertEqual(base.lister(self.cx), [])

    def test_entretenir(self):
        vieux = base.ajouter(self.cx, {**REFERENCE, 'texte': 'Vieux'}, MAINTENANT - timedelta(days=366))
        recent = base.ajouter(self.cx, {**REFERENCE, 'texte': 'Récent'}, MAINTENANT - timedelta(days=364))
        dossier = Path(self.dossier.name)
        for jour in range(1, 9):
            (dossier / f'retours-2026-12-{jour:02d}.db').write_bytes(b'ancienne')
        base.entretenir(self.cx, dossier, MAINTENANT)
        self.assertEqual([r['id'] for r in base.lister(self.cx)], [recent])
        self.assertNotEqual(vieux, recent)
        copies = sorted(p.name for p in dossier.glob('retours-*.db'))
        self.assertEqual(len(copies), 7)
        self.assertEqual(copies[-1], 'retours-2026-12-22.db')
        self.assertEqual(copies[0], 'retours-2026-12-03.db')
        copie = base.ouvrir(str(dossier / copies[-1]), lecture_seule=True)
        try:
            self.assertEqual([r['texte'] for r in base.lister(copie)], ['Récent'])
        finally:
            copie.close()

    def test_ajouter_purge_d_abord_les_vieux_retours(self):
        ancien_maximum = base.MAXIMUM
        self.addCleanup(setattr, base, 'MAXIMUM', ancien_maximum)
        base.MAXIMUM = 2
        base.ajouter(self.cx, {**REFERENCE, 'texte': 'Vieux'}, MAINTENANT - timedelta(days=366))
        base.ajouter(self.cx, {**REFERENCE, 'texte': 'Récent'}, MAINTENANT - timedelta(days=364))
        base.ajouter(self.cx, {**REFERENCE, 'texte': 'Nouveau'}, MAINTENANT)
        self.assertEqual([r['texte'] for r in base.lister(self.cx)], ['Récent', 'Nouveau'])
        with self.assertRaises(base.BasePleine):
            base.ajouter(self.cx, REFERENCE, MAINTENANT)

    def test_supprimer(self):
        numeros = [base.ajouter(self.cx, REFERENCE, MAINTENANT) for _ in range(5)]
        base.traiter(self.cx, numeros[1], MAINTENANT)
        self.assertEqual(base.supprimer(self.cx, numeros[1], numeros[2]), 2)
        self.assertEqual(base.supprimer(self.cx, numeros[1], numeros[2]), 0)
        self.assertEqual([r['id'] for r in base.lister(self.cx)], [numeros[0], numeros[3], numeros[4]])
        self.assertEqual(base.supprimer(self.cx, numeros[0], numeros[0]), 1)
        self.assertEqual(base.compter(self.cx), 2)

    def test_compter_inclut_les_retours_traites(self):
        self.assertEqual(base.compter(self.cx), 0)
        numero = base.ajouter(self.cx, REFERENCE, MAINTENANT)
        base.ajouter(self.cx, REFERENCE, MAINTENANT)
        base.traiter(self.cx, numero, MAINTENANT)
        self.assertEqual(base.compter(self.cx), 2)

    def test_commandes_supprimer_et_compter(self):
        env = {**os.environ, 'RETOURS_BASE': self.chemin}
        for _ in range(4):
            base.ajouter(self.cx, REFERENCE, MAINTENANT)

        def lancer(*arguments):
            sortie = subprocess.run([sys.executable, '-B', str(ICI / 'retours.py'), *arguments],
                                    env=env, capture_output=True, timeout=30)
            return sortie.returncode, sortie.stdout.decode('ascii').strip()

        self.assertEqual(lancer('compter'), (0, '4'))
        self.assertEqual(lancer('supprimer', '1'), (0, '1'))
        self.assertEqual(lancer('supprimer', '1'), (3, ''))
        for faux in ('0', '0-2', '3-2', '-1', '2-', '2-3-4', '2 3', 'tout', '', '²', '02'):
            with self.subTest(faux):
                self.assertEqual(lancer('supprimer', faux), (2, ''))
        self.assertEqual(lancer('supprimer'), (2, ''))
        self.assertEqual(lancer('supprimer', '2', '3'), (2, ''))
        self.assertEqual(lancer('compter'), (0, '3'))
        self.assertEqual(lancer('supprimer', '9' * 30), (3, ''))
        self.assertEqual(lancer('supprimer', '2-' + '9' * 30), (0, '3'))
        self.assertEqual(lancer('compter'), (0, '0'))

    def test_parcourir_rend_les_lignes_une_a_une(self):
        base.ajouter(self.cx, REFERENCE, MAINTENANT)
        parcours = base.parcourir(self.cx)
        self.assertNotIsInstance(parcours, list)
        self.assertEqual(list(parcours), base.lister(self.cx))

    def test_commandes(self):
        env = {**os.environ, 'RETOURS_BASE': self.chemin}
        base.ajouter(self.cx, {**REFERENCE, 'texte': 'Élève : \x1b[31mrouge'}, MAINTENANT)

        def lancer(*arguments):
            return subprocess.run([sys.executable, '-B', str(ICI / 'retours.py'), *arguments],
                                  env=env, capture_output=True, timeout=30)

        sortie = lancer('lister')
        self.assertEqual(sortie.returncode, 0)
        self.assertTrue(sortie.stdout.isascii())
        retours = json.loads(sortie.stdout)
        self.assertEqual(len(retours), 1)
        self.assertEqual(lancer('traiter', '999').returncode, 3)
        self.assertEqual(lancer('traiter', '9' * 30).returncode, 3)
        self.assertEqual(lancer('traiter', str(retours[0]['id'])).returncode, 0)
        self.assertEqual(json.loads(lancer('lister').stdout), [])
        self.assertEqual(lancer('entretenir').returncode, 0)

    def test_panne_de_base_n_a_pas_le_code_de_numero_inconnu(self):
        env = {**os.environ, 'RETOURS_BASE': str(ICI)}
        sortie = subprocess.run([sys.executable, '-B', str(ICI / 'retours.py'), 'traiter', '1'],
                                env=env, capture_output=True, timeout=30)
        self.assertEqual(sortie.returncode, 4)


if __name__ == '__main__':
    unittest.main()
