"""Valeurs de référence de la leçon « Erreur, ordre et convergence ».

Écrites dans src/lib/simulateurs/references/erreur-et-convergence.json par :
node scripts/verifier-code.mjs --ecrire erreur-et-convergence
Les nombres dominés par l’arrondi changent d’une machine à l’autre : seules des conclusions sont écrites pour eux.
"""
import json
from math import cos, exp, log2, sin, sqrt

import numpy as np
from scipy.optimize import minimize_scalar

f, pente = sin, cos(1)


def avant(h):
    return (f(1 + h) - f(1)) / h


def centree(h):
    return (f(1 + h) - f(1 - h)) / (2 * h)


def modele(methode, eps, h):
    tronc = f(1) / 2 * h if methode == 1 else pente / 6 * h**2
    return tronc + eps * f(1) / (methode * h)


def creux(methode, eps):
    """Recherche numérique, sans la formule du site."""
    r = minimize_scalar(lambda u: np.log(modele(methode, eps, 10**u)), bounds=(-12, -1), method="bounded", options={"xatol": 1e-9})
    return 10**r.x


def ordre(a, b):
    return round(log2(abs(a) / abs(b)), 2)


def pas_a_pas(N, depart=1.0, second=0.0):
    """Erreur d’Euler et de la formule à deux valeurs passées, pour y′ = −y, en t = 1 ; écarts ajoutés au départ."""
    h = 1 / N
    y = depart
    for _ in range(N):
        y -= h * y
    a, b = 1, exp(-h) + second
    for _ in range(N - 1):
        a, b = b, -4 * b + 5 * a - h * (4 * b + 2 * a)
    return y, b


def irreguliere(h):
    g = lambda x: max(x, 0.0) ** 1.5
    return (g(h) - g(-h)) / (2 * h)


# Extrapolation avec un pas proche de 1e-6 : 20 000 points, l’arrondi domine.
x = np.random.default_rng(0).uniform(0.5, 1.5, 20000)
h = 2.0**-20
D = lambda h: (np.sin(x + h) - np.sin(x - h)) / (2 * h)
simple = np.abs(D(h / 2) - np.cos(x))
extra = np.abs((4 * D(h / 2) - D(h)) / 3 - np.cos(x))

E = lambda h: pente * (1 - sin(h) / h)
print(json.dumps({
    "creux": [{"methode": m, "precision": p, "h": float(f"{creux(m, e):.5g}"), "erreur": float(f"{modele(m, e, creux(m, e)):.6g}")}
              for m in (1, 2) for p, e in ((1, 2.0**-23), (2, 2.0**-52))],
    "troncature": [{"k": k, "avant": round(abs(avant(2.0**-k) - pente), 9), "centree": round(abs(centree(2.0**-k) - pente), 9)} for k in range(1, 9)],
    "trop_petit_est_plus_faux": all(abs(d(1e-12) - pente) > 10 * abs(d(1e-6) - pente) for d in (avant, centree)),
    "ordres_centree": [{"de": a, "a": a / 2, "p": ordre(E(a), E(a / 2))} for a in (8, 4, 2, 1, 0.2)],
    "ballon": {"rapport": round((66.52 - 64.65) / (64.65 - 63.70), 2), "p": ordre(66.52 - 64.65, 64.65 - 63.70)},
    "irreguliere": [{"h": h, "D": round(irreguliere(h), 5), "extrapolee": round((4 * irreguliere(h / 2) - irreguliere(h)) / 3, 5)} for h in (0.4, 0.2, 0.1)],
    "residus": [{"h": h, "euler": round((exp(-h) - 1) / h + 1, 5), "formule": float(f"{(exp(-2 * h) + 4 * exp(-h) - 5) / h + 4 * exp(-h) + 2:.3g}")} for h in (0.2, 0.1, 0.05)],
    "ecart_au_depart": [{"h": 1 / N, "euler": round(pas_a_pas(N, 1.001)[0] - pas_a_pas(N)[0], 6),
                         "formule": float(f"{pas_a_pas(N, second=0.001)[1] - pas_a_pas(N)[1]:.3g}")} for N in (5, 10, 20)],
    "bruit": [{"h": h, "troncature": 2 * h / 2, "bruit": round(2 * 0.01 / h, 3)} for h in (0.02, 0.05, 0.1, 0.2, 0.5, 1)],
    "bruit_creux": round(2 * sqrt(0.01 / 2), 3),
    "extrapoler_sous_l_arrondi": {"rarement_mieux": bool(np.mean(extra < 0.99 * simple) < 0.05), "erreur_mediane_plus_grande": bool(np.median(extra) > 1.2 * np.median(simple))},
    "grand_a": sin(1e10 + 1e-8) - sin(1e10) == 0,
}, indent=1))
