"""Valeurs de référence des simulateurs de la leçon « Algorithmes, structures et coût ».

Écrites dans src/lib/simulateurs/references/algorithmes-et-cout.json par :
node scripts/verifier-code.mjs --ecrire algorithmes-et-cout
"""
import json
from itertools import combinations
from math import log

import numpy as np
from scipy.optimize import brentq

TAILLES = (10, 100, 1000, 10_000)
ETAPES = (1, 5, 20)
LOIS = {
    1: lambda n: n * np.log(n) / np.log(2),
    2: lambda n: 1000 * n + n * n,
    3: lambda n: n * n,
}


def paires(n):
    """Autre méthode que celle du site : on énumère quand n est petit, sinon on additionne 0 + 1 + … + (n − 1)."""
    return sum(1 for _ in combinations(range(n), 2)) if n <= 100 else sum(range(n))


def chiffres(v):
    return float(f"{v:.10g}")


def pente(loi, e):
    n = np.array([10.0**e, 10.0 ** (e + 1)])
    return float(np.polyfit(np.log10(n), np.log10(LOIS[loi](n)), 1)[0])


print(json.dumps({
    "couts": [
        {"n": n, "k": k, "paires": paires(n), "tri": chiffres(k * n * log(n) / log(2))} for n in TAILLES for k in ETAPES
    ],
    "croisements": [
        {"k": k, "n": chiffres(brentq(lambda n: n * (n - 1) / 2 - k * n * log(n) / log(2), 4, 1e5, xtol=1e-10))} for k in ETAPES
    ],
    "pentes": [{"loi": loi, "e": e, "pente": round(pente(loi, e), 8)} for loi in LOIS for e in (1, 2, 3, 4, 5)],
}, indent=1))
