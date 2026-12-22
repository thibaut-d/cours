"""Lecture et entretien de la base des retours, lancés dans le conteneur (jamais par le web)."""

from datetime import datetime, timezone
import json
import os
from pathlib import Path
import sqlite3
import sys

import base


def main(arguments):
    commande = arguments[0] if arguments else ''
    chemin = os.environ['RETOURS_BASE']
    try:
        if commande == 'lister' and len(arguments) == 1:
            cx = base.ouvrir(chemin, lecture_seule=True)
            try:
                print(json.dumps(base.lister(cx), ensure_ascii=True))
            finally:
                cx.close()
        elif commande == 'traiter' and len(arguments) == 2 and arguments[1].isdecimal():
            cx = base.ouvrir(chemin)
            try:
                if not base.traiter(cx, int(arguments[1]), datetime.now(timezone.utc)):
                    print('Numéro inconnu ou déjà traité.', file=sys.stderr)
                    return 1
            finally:
                cx.close()
        elif commande == 'entretenir' and len(arguments) == 1:
            cx = base.ouvrir(chemin)
            try:
                base.entretenir(cx, Path(chemin).parent, datetime.now(timezone.utc))
            finally:
                cx.close()
        else:
            print('Usage : retours.py lister | traiter <numéro> | entretenir', file=sys.stderr)
            return 2
    except sqlite3.Error as erreur:
        print(f'Base inutilisable : {erreur}', file=sys.stderr)
        return 3
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
