"""Valeurs de référence de la leçon « Vérifier et valider une simulation » (JSON, comparé au simulateur du site)."""
import json
from math import cos, exp, hypot, log2, pi, sin

import numpy as np


def piece(dt, tau=10.0, dehors=5.0, depart=20.0, coupure=0.0, duree=10.0):
    """Euler explicite, en heures ; 600 W (équilibre +15 °C) jusqu’à l’heure `coupure`, lus au début du pas."""
    T = depart
    for n in range(round(duree / dt)):
        T += dt * (dehors + (15 if n * dt < coupure - 1e-9 else 0) - T) / tau
    return T


def grilles(a, b, c, ordre=1):
    rapport = (a - b) / (b - c) if b != c else -1
    if rapport <= 0:
        return None, None
    p = log2(rapport)
    return p, (1.25 * abs(c - b) / (2 ** min(p, ordre) - 1) if p > 0 else None)


def bilan(dt, u_mesure, mesure=9.7, dehors=5.0, depart=20.0, u_tau=0.2, u_dehors=0.1, u_depart=0.15):
    S = piece(dt, 10, dehors, depart)
    p, gci = grilles(piece(4 * dt, 10, dehors, depart), piece(2 * dt, 10, dehors, depart), S)
    c = [(piece(dt, 10 + u_tau, dehors, depart) - S), (piece(dt, 10, dehors + u_dehors, depart) - S), (piece(dt, 10, dehors, depart + u_depart) - S)]
    calcul, donnees = gci / 1.15, hypot(*c)
    u = hypot(calcul, donnees, u_mesure)
    return {"dt": dt, "u_mesure": u_mesure, "S": S, "E": S - mesure, "p": p, "gci": gci, "calcul": calcul, "donnees": donnees, "parts": c, "u": u, "marge": 2 * u, "explique": abs(S - mesure) <= 2 * u}


def coupures():
    """Chauffage coupé à chaque minute de la nuit : ordre d’apparence correcte, et marge dépassée ?"""
    plausibles = manques = 0
    for i in range(1, 600):
        tc = i / 60
        f = [piece(dt, coupure=tc) for dt in (2, 1, 0.5)]
        p, gci = grilles(*f)
        if p is not None and 0.5 < p < 2:
            plausibles += 1
            manques += abs(f[2] - (5 + 15 * exp(-(10 - tc) / 10))) > gci
    return [599, plausibles, int(manques)]


def mur(n, x=0.1, L=0.2, alpha=8e-7, duree=7200):
    """Mur de la leçon sur la diffusion, schéma explicite à r = 0,4."""
    dx = L / n
    dt = 0.4 * dx**2 / alpha
    T = np.full(n + 1, 20.0)
    T[0] = 5.0
    for _ in range(round(duree / dt)):
        T[1:-1] += 0.4 * (T[2:] - 2 * T[1:-1] + T[:-2])
    return float(T[n // 2])


def mur_exact(t=7200, x=0.1, L=0.2, alpha=8e-7):
    return 5 + 15 * x / L + sum(30 / (k * pi) * sin(k * pi * x / L) * exp(-alpha * (k * pi / L) ** 2 * t) for k in range(1, 60))


def nuits():
    """Les cinq nuits sont fabriquées : graine 2026, erreurs normales de la taille des incertitudes annoncées."""
    g = np.random.default_rng(2026)
    tau = 10 + 0.2 * g.standard_normal()
    sortie = []
    for dehors, depart in ((3.0, 19.0), (8.0, 21.0), (5.5, 20.5), (6.5, 19.5)):
        a, b, c = g.standard_normal(3)
        vrai = dehors + (depart - dehors) * exp(-10 / tau)
        sortie.append([round(float(v), 1) for v in (dehors + 0.1 * a, depart + 0.15 * b, vrai + 0.15 * c)])
    return sortie


def arrondir(o):
    if isinstance(o, bool) or o is None or isinstance(o, int):
        return o
    if isinstance(o, float):
        return round(o, 5) + 0.0
    if isinstance(o, dict):
        return {k: arrondir(v) for k, v in o.items()}
    return [arrondir(v) for v in o]


def chauffage(t, G=40.0):
    """Chauffage (W) qui ferait suivre s(t) = 15 + 5 cos(2πt/12) à la pièce, t en heures."""
    w = 2 * pi / 12
    return 1.44e6 * (-5 * w * sin(w * t)) / 3600 + G * (10 + 5 * cos(w * t))


def fabriquee(dt, G_chauffage, G_code):
    T = 20.0
    for n in range(round(10 / dt)):
        T += dt * 3600 * (chauffage(n * dt, G_chauffage) - G_code * (T - 5)) / 1.44e6
    return abs(T - (15 + 5 * cos(2 * pi * 10 / 12)))


exact = 5 + 15 * exp(-1)
rep = [piece(28 / 3 / n, duree=28 / 3) for n in (5, 10, 20)]
f_mur = [mur(n) for n in (10, 20, 40)]
cas = {str(round(tc * 60)): {"T": [piece(dt, coupure=tc) for dt in (2, 1, 0.5, 0.25)], "exact": 5 + 15 * exp(-(10 - tc) / 10), "grilles": grilles(*[piece(dt, coupure=tc) for dt in (2, 1, 0.5)])} for tc in (2 / 3, 7 + 2 / 3)}
print(json.dumps(arrondir({
    "exact": exact,
    "bilans": [bilan(dt, u) for dt in (1.25, 0.5, 0.125) for u in (0.05, 0.15, 0.5)],
    "mal_connues": bilan(0.125, 0.15, u_tau=0.7, u_dehors=0.3),
    "coupures": cas, "balayage": coupures(),
    "mur": {"T": f_mur, "grilles": grilles(*f_mur, 2), "exact": mur_exact()},
    "nuits": nuits(),
    # Au pas de 0,5 h : la constante de temps ou le dehors qui ramène le calcul sur 9,7 °C ; puis la pièce exacte avec 46 W/K de pertes.
    "reglages_qui_rattrapent": {"tau": 0.5 / (1 - (4.7 / 15) ** (1 / 20)), "dehors": (9.7 - 20 * 0.95**20) / (1 - 0.95**20), "vent": 5 + 15 * exp(-1.15)},
    "ecart_exact": exact - 9.7, "erreurs_euler": {str(dt): piece(dt) - exact for dt in (1.25, 0.5, 0.25, 0.125)},
    "doutes_etalonner": bilan(0.125, 0.15, u_tau=0.5, u_dehors=0.3),
    "deux_grilles": 3 * (piece(0.5) - piece(1)), "gci_ordre_observe": 1.25 * (piece(0.5) - piece(1)) / (2 ** grilles(piece(2), piece(1), piece(0.5))[0] - 1),
    "reparation": {"T": rep, "grilles": grilles(*rep), "exact": 5 + 15 * exp(-(28 / 3) / 10)},
    "dehors_a_3": piece(0.125, dehors=3.0),
    "fabriquee": {"q_min": min(chauffage(i / 1000) for i in range(10001)), "donnee_fausse_deux_fois": [fabriquee(dt, 4.0, 4.0) for dt in (1, 0.5, 0.25, 0.125)]},
}), ensure_ascii=False, indent=1))
