"""Lecture et entretien de la base des retours, lancés dans le conteneur (jamais par le web)."""

from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import sqlite3
import sys

import base

# Codes de sortie lus par scripts/retours.ts : 3 seulement pour un numéro inconnu, jamais pour une panne.
CODE_INCONNU = 3
CODE_BASE = 4
NUMERO_MAX = 2**63 - 1  # le plus grand entier de SQLite
PLAGE = re.compile(r'([1-9][0-9]*)(?:-([1-9][0-9]*))?')


def lire_plage(texte):
    """Rend (premier, dernier) pour `<n>` ou `<n>-<m>`, ou None si la plage est mal écrite ou à l'envers."""
    trouve = PLAGE.fullmatch(texte)
    if not trouve:
        return None
    premier = int(trouve[1])
    dernier = int(trouve[2] or trouve[1])
    return (premier, dernier) if dernier >= premier else None


def main(arguments):
    commande = arguments[0] if arguments else ''
    chemin = os.environ['RETOURS_BASE']
    try:
        if commande == 'lister' and len(arguments) == 1:
            cx = base.ouvrir(chemin, lecture_seule=True)
            try:
                sortie = sys.stdout
                sortie.write('[')
                for rang, retour in enumerate(base.parcourir(cx)):
                    sortie.write((',' if rang else '') + json.dumps(retour, ensure_ascii=True))
                sortie.write(']\n')
            finally:
                cx.close()
        elif commande == 'traiter' and len(arguments) == 2 and arguments[1].isdecimal():
            cx = base.ouvrir(chemin)
            try:
                numero = int(arguments[1])
                if numero > NUMERO_MAX or not base.traiter(cx, numero, datetime.now(timezone.utc)):
                    print('Numéro inconnu ou déjà traité.', file=sys.stderr)
                    return CODE_INCONNU
            finally:
                cx.close()
        elif commande == 'supprimer' and len(arguments) == 2 and lire_plage(arguments[1]):
            premier, dernier = lire_plage(arguments[1])
            cx = base.ouvrir(chemin)
            try:
                nombre = base.supprimer(cx, premier, min(dernier, NUMERO_MAX)) if premier <= NUMERO_MAX else 0
            finally:
                cx.close()
            if nombre == 0:
                print('Aucun retour à supprimer.', file=sys.stderr)
                return CODE_INCONNU
            print(nombre)
        elif commande == 'compter' and len(arguments) == 1:
            cx = base.ouvrir(chemin, lecture_seule=True)
            try:
                print(base.compter(cx))
            finally:
                cx.close()
        elif commande == 'entretenir' and len(arguments) == 1:
            cx = base.ouvrir(chemin)
            try:
                base.entretenir(cx, Path(chemin).parent, datetime.now(timezone.utc))
            finally:
                cx.close()
        else:
            print('Usage : retours.py lister | compter | traiter <n> | supprimer <n> ou <n>-<m> | entretenir',
                  file=sys.stderr)
            return 2
    except sqlite3.Error as erreur:
        print(f'Base inutilisable : {erreur}', file=sys.stderr)
        return CODE_BASE
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
