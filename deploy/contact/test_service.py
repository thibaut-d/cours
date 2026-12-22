import http.client
from ipaddress import ip_address
from threading import Thread
import unittest
from urllib.parse import urlencode

from service import COURS, Contact, Limite, ORIGINE, ROUTE, ThreadingHTTPServer


class TestContact(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.serveur = ThreadingHTTPServer(('127.0.0.1', 0), Contact)
        cls.serveur.expediteur = 'formulaire@example.test'
        cls.serveur.destinataire = 'destinataire@example.test'
        cls.fil = Thread(target=cls.serveur.serve_forever)
        cls.fil.start()

    @classmethod
    def tearDownClass(cls):
        cls.serveur.shutdown()
        cls.fil.join()
        cls.serveur.server_close()

    def setUp(self):
        Contact.limite = Limite()
        self.recus = []
        self.serveur.envoyer = self.recus.append

    def envoyer(self, modifications=None, origine=ORIGINE):
        champs = {'cours': 'dessiner-a-dessein', 'message': 'Un retour de classe', 'email': 'prof@example.test'}
        champs.update(modifications or {})
        if modifications and 'sujet' in modifications:
            champs.pop('cours')
        connexion = http.client.HTTPConnection('127.0.0.1', self.serveur.server_port, timeout=3)
        try:
            connexion.request('POST', ROUTE, urlencode(champs), {
                'Origin': origine,
                'X-Seedwy-IP': '192.0.2.1',
                'Content-Type': 'application/x-www-form-urlencoded',
            })
            reponse = connexion.getresponse()
            return reponse.status, reponse.read().decode('utf-8')
        finally:
            connexion.close()

    def test_remet_le_message_au_destinataire_fixe(self):
        code, page = self.envoyer()
        self.assertEqual(code, 200)
        self.assertIn('Merci pour votre message', page)
        mail, = self.recus
        self.assertEqual(str(mail['To']), 'destinataire@example.test')
        self.assertEqual(str(mail['Reply-To']), 'prof@example.test')
        self.assertIn(COURS['dessiner-a-dessein'], mail['Subject'])
        self.assertEqual(mail.get_content().strip(), 'Un retour de classe')

    def test_courriel_facultatif(self):
        self.assertEqual(self.envoyer({'email': ''})[0], 200)
        self.assertNotIn('Reply-To', self.recus[0])

    def test_sujet_libre_et_adresse_de_reponse(self):
        self.assertEqual(self.envoyer({'sujet': 'Idée pour le site'})[0], 200)
        self.assertEqual(self.recus[0]['Subject'], 'Seedwy · Idée pour le site')
        self.assertEqual(str(self.recus[0]['Reply-To']), 'prof@example.test')
        self.assertEqual(self.envoyer({'sujet': ''})[0], 200)
        self.assertEqual(self.recus[1]['Subject'], 'Seedwy · Contact général')

    def test_refuse_un_sujet_multiligne_ou_trop_long(self):
        for sujet in ['a\r\nBcc: b@example.test', 'a' * 121]:
            self.assertEqual(self.envoyer({'sujet': sujet})[0], 400)
        self.assertFalse(self.recus)

    def test_contact_general_sans_cours(self):
        self.assertEqual(self.envoyer({'cours': 'general', 'email': ''})[0], 200)
        self.assertEqual(self.recus[0]['Subject'], 'Seedwy · Contact général')

    def test_refuse_la_soumission_externe(self):
        self.assertEqual(self.envoyer(origine='https://ailleurs.example')[0], 403)
        self.assertFalse(self.recus)

    def test_refuse_les_champs_inattendus(self):
        self.assertEqual(self.envoyer({'email': 'a@example.test\r\nBcc: b@example.test'})[0], 400)
        self.assertEqual(self.envoyer({'site': 'robot'})[0], 400)
        self.assertEqual(self.envoyer({'cours': 'autre'})[0], 400)
        self.assertFalse(self.recus)

    def test_limite_la_taille_et_le_nombre_de_messages(self):
        self.assertEqual(self.envoyer({'message': 'x' * 50_000})[0], 413)
        self.assertEqual(self.envoyer({'message': 'x' * 4001})[0], 400)
        self.assertEqual(self.envoyer()[0], 200)
        self.assertEqual(self.envoyer()[0], 200)
        self.assertEqual(self.envoyer()[0], 429)
        self.assertEqual(len(self.recus), 2)

    def test_compte_les_visiteurs_ipv6_par_reseau_64(self):
        limite = Limite()
        for fin in ('1', '2', 'ffff:1'):
            self.assertTrue(limite.accepte(ip_address(f'2001:db8:0:1::{fin}')))
        self.assertFalse(limite.accepte(ip_address('2001:db8:0:1::4')))
        self.assertTrue(limite.accepte(ip_address('2001:db8:0:2::1')))

    def test_compte_les_visiteurs_ipv4_un_par_un(self):
        limite = Limite()
        for adresse in ('192.0.2.1', '::ffff:192.0.2.1', '192.0.2.1'):
            self.assertTrue(limite.accepte(ip_address(adresse)))
        self.assertFalse(limite.accepte(ip_address('192.0.2.1')))
        self.assertTrue(limite.accepte(ip_address('192.0.2.2')))

    def test_ne_signale_pas_de_succes_si_le_mx_est_indisponible(self):
        def echec(_mail):
            raise OSError('Relais indisponible')

        self.serveur.envoyer = echec
        self.assertEqual(self.envoyer()[0], 503)


if __name__ == '__main__':
    unittest.main()
