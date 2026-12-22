"""Valeurs de référence de la leçon « Les nombres de la machine ».

Écrites dans src/lib/simulateurs/references/nombres-de-la-machine.json par :
node scripts/verifier-code.mjs --ecrire nombres-de-la-machine
"""
import json
import math
from decimal import Decimal, getcontext
from fractions import Fraction

import numpy as np

getcontext().prec = 60


def ecrits(debut, bits):
    """Autre méthode que celle du site : on garde les fractions dont le numérateur impair tient sur bits + 1 bits."""
    pas = Fraction(1, 128)
    x, sortie = Fraction(debut), []
    while x < 2 * Fraction(debut):
        if (x.numerator // (x.numerator & -x.numerator)).bit_length() <= bits + 1:
            sortie.append(float(x))
        x += pas
    return sortie


def exact(x):
    return str(Decimal(x))


a, b, c = 0.1, 0.2, 0.3
haut = math.nextafter(c, 1)
milieu = (Decimal(c) + Decimal(haut)) / 2
coupe = Decimal(math.floor(0.1 * 2**23)) / 2**23
grande = (1e8 + math.sqrt(1e16 - 4)) / 2
petite = (1e8 - math.sqrt(1e16 - 4)) / 2
vraie = (Decimal(10**8) - (Decimal(10**16) - 4).sqrt()) / 2

print(json.dumps({
    "zones": [{"debut": d, "bits": k, "nombres": ecrits(d, k)} for d in (0.5, 1, 2, 4) for k in range(1, 6)],
    "exact": {"0.1": exact(a), "0.2": exact(b), "0.3": exact(c), "0.1 + 0.2": exact(a + b)},
    "somme_au_milieu": Decimal(a) + Decimal(b) == milieu,
    "bits_6.5": format(int.from_bytes(np.float64(6.5).tobytes(), "little"), "064b"),
    "epsilons": {t.__name__: float(np.finfo(t).eps) for t in (np.float64, np.float32, np.float16)},
    "maxima": {t.__name__: float(np.finfo(t).max) for t in (np.float64, np.float32, np.float16)},
    "norme": [3e200 * 3e200 == math.inf, math.hypot(3e200, 4e200)],
    "annulation": {"calcul": (1 + 1e-15) - 1, "erreur": abs(((1 + 1e-15) - 1) / 1e-15 - 1)},
    "racine": {"grande": grande, "petite": petite, "reecrite": 1 / grande, "erreur": float(abs(Decimal(petite) / vraie - 1))},
    "horloge": [{"heures": h, "retard": round(float((Decimal(1) / 10 - coupe) * 36000 * h), 4)} for h in (1, 8, 20, 48, 72, 100)],
}, indent=1))
