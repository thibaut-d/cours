"""Base SQLite des retours des lecteurs : schéma, ajout, liste, traitement, suppression, entretien."""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import sqlite3


MAXIMUM = 10_000
CONSERVATION = timedelta(days=365)
SAUVEGARDES_GARDEES = 7
VERSION = 1

SCHEMA = """
CREATE TABLE IF NOT EXISTS retours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lecon TEXT NOT NULL, langue TEXT NOT NULL, carte TEXT NOT NULL, mot TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('pas-compris', 'erreur', 'autre')),
  texte TEXT NOT NULL, recu_le TEXT NOT NULL, traite_le TEXT
)
"""
COLONNES = ('id', 'lecon', 'langue', 'carte', 'mot', 'type', 'texte', 'recu_le', 'traite_le')


class BasePleine(Exception):
    """Le nombre maximal de retours est atteint."""


def horodatage(date):
    return date.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def ouvrir(chemin, lecture_seule=False):
    """Ouvre une connexion neuve ; l'appelant la ferme. Sans transaction implicite."""
    if lecture_seule:
        cx = sqlite3.connect(f'{Path(chemin).resolve().as_uri()}?mode=ro', uri=True, timeout=5, isolation_level=None)
    else:
        cx = sqlite3.connect(chemin, timeout=5, isolation_level=None)
    try:
        cx.row_factory = sqlite3.Row
        cx.execute('PRAGMA temp_store = MEMORY')
        cx.execute('PRAGMA secure_delete = ON')
        if not lecture_seule and cx.execute('PRAGMA user_version').fetchone()[0] == 0:
            cx.execute('BEGIN IMMEDIATE')
            cx.execute(SCHEMA)
            cx.execute(f'PRAGMA user_version = {VERSION}')
            cx.execute('COMMIT')
    except BaseException:
        cx.close()
        raise
    return cx


def purger(cx, maintenant):
    """Supprime les retours de plus de 12 mois, traités ou non."""
    cx.execute('DELETE FROM retours WHERE recu_le < ?', (horodatage(maintenant - CONSERVATION),))


def compter(cx):
    """Rend le nombre de retours de la base, traités compris : c'est lui que limite MAXIMUM."""
    return cx.execute('SELECT COUNT(*) FROM retours').fetchone()[0]


def ajouter(cx, retour, maintenant):
    """Enregistre un retour déjà validé et rend son numéro ; purge, contrôle du maximum et insertion sont atomiques."""
    cx.execute('BEGIN IMMEDIATE')
    try:
        purger(cx, maintenant)
        if compter(cx) >= MAXIMUM:
            raise BasePleine()
        curseur = cx.execute(
            'INSERT INTO retours (lecon, langue, carte, mot, type, texte, recu_le) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (retour['lecon'], retour['langue'], retour['carte'], retour['mot'], retour['type'], retour['texte'],
             horodatage(maintenant)),
        )
        numero = curseur.lastrowid
        cx.execute('COMMIT')
        return numero
    except BaseException:
        if cx.in_transaction:
            cx.execute('ROLLBACK')
        raise


def parcourir(cx):
    """Rend les retours non traités un par un, du plus ancien au plus récent, sans tout charger."""
    for ligne in cx.execute(f'SELECT {", ".join(COLONNES)} FROM retours WHERE traite_le IS NULL ORDER BY id'):
        yield dict(ligne)


def lister(cx):
    return list(parcourir(cx))


def traiter(cx, numero, maintenant):
    curseur = cx.execute('UPDATE retours SET traite_le = ? WHERE id = ? AND traite_le IS NULL',
                         (horodatage(maintenant), numero))
    return curseur.rowcount > 0


def supprimer(cx, premier, dernier):
    """Efface les retours numérotés de `premier` à `dernier` compris, traités ou non, et rend leur nombre."""
    return cx.execute('DELETE FROM retours WHERE id BETWEEN ? AND ?', (premier, dernier)).rowcount


def entretenir(cx, dossier, maintenant):
    """Purge les vieux retours, puis copie la base et ne garde que les dernières copies."""
    purger(cx, maintenant)
    dossier = Path(dossier)
    copie = dossier / f'retours-{maintenant.astimezone(timezone.utc):%Y-%m-%d}.db'
    copie.unlink(missing_ok=True)
    destination = sqlite3.connect(copie)
    try:
        cx.backup(destination)
    finally:
        destination.close()
    for ancienne in sorted(dossier.glob('retours-????-??-??.db'))[:-SAUVEGARDES_GARDEES]:
        ancienne.unlink()
