"""Valeurs de référence des simulateurs et des schémas de la leçon « Tableaux NumPy et figures scientifiques ».

Écrites dans src/lib/simulateurs/references/tableaux-et-figures.json par :
node scripts/verifier-code.mjs --ecrire tableaux-et-figures
"""
import json

import numpy as np

T = np.array([[20.0, 20.4, 19.6], [10.5, 11.0, 10.3], [7.0, 7.3, 6.7], [5.7, 6.3, 5.2]])


def forme(a, b):
    """Forme de A − B calculée pour de vrai, ou None si NumPy refuse."""
    try:
        return list((np.zeros(a) - np.zeros(b)).shape)
    except ValueError:
        return None


def ecriture(maniere, rang):
    """a et b après b[rang] = 0.0 ; b est une tranche de liste, une tranche de tableau, ou une copie."""
    a = T[:3, 0].tolist() if maniere == 0 else T[:3, 0].copy()
    b = a[0:2].copy() if maniere == 2 else a[0:2]
    b[rang] = 0.0
    return [float(x) for x in a], [float(x) for x in b]


def tirage(graine):
    return np.random.default_rng(graine).normal(0, 0.1, size=3).round(2).tolist()


S = T[:3]
print(json.dumps({
    "T": T.tolist(),
    "formes": [
        {"a": a, "b": b, "resultat": forme(a, b)}
        for a in ((4, 3), (3, 3), (4, 1), (4,)) for b in ((3,), (4,), (4, 1), (1, 3))
    ],
    "ecritures": [
        {"maniere": m, "rang": r, "a": ecriture(m, r)[0], "b": ecriture(m, r)[1]} for m in (0, 1, 2) for r in (0, 1)
    ],
    "piege": {"voulu": (S - S.mean(axis=1, keepdims=True)).round(1).tolist(), "obtenu": (S - S.mean(axis=1)).round(1).tolist()},
    "tirages": [{"graine": g, "bruit": tirage(g)} for g in (200, 200, 7)],
}, indent=1))
