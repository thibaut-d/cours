"""Valeurs de référence de la leçon « C++ pour le calcul ».

Écrites dans src/lib/simulateurs/references/cpp-pour-le-calcul.json par :
node scripts/verifier-code.mjs --ecrire cpp-pour-le-calcul
Autre chemin que celui du site : aucun cache n’est simulé. Une ligne de cache est chargée si, depuis sa dernière lecture,
au moins `m` autres lignes ont été lues (distance de réutilisation). Aucun temps mesuré ici.
"""
import json
import math

import numpy as np


def chargees(places, m):
    derniere, suite, total = {}, [], 0
    for p in places:
        ligne = p // 8
        autres = set()
        if ligne in derniere:
            for x in reversed(suite[derniere[ligne] + 1:]):
                autres.add(x)
                if len(autres) == m:
                    break
        total += ligne not in derniere or len(autres) == m
        derniere[ligne] = len(suite)
        suite.append(ligne)
    return total


def lectures(n, struct, colonnes, champs):
    for a in range(n):
        for b in range(n):
            i, j = (b, a) if colonnes else (a, b)
            for c in range(champs):
                yield 4 * (i * n + j) + c if struct else c * n * n + i * n + j


sim = [{"struct": s, "colonnes": o, "champs": c, "lignes": chargees(lectures(16, s, o, c), 8)}
       for s in (0, 1) for o in (0, 1) for c in (1, 4)]

ALPHA, L = 8e-7, 0.20


def exacte(x, t):
    s = 5 + 15 * x / L
    for k in range(1, 60):
        s = s + 30 / (k * math.pi) * np.sin(k * math.pi * x / L) * math.exp(-(k * math.pi / L) ** 2 * ALPHA * t)
    return s


def mur(cases, dt, heures, faute=None):
    dx = L / cases
    r = ALPHA * dt / dx**2
    T = [5.0] + [20.0] * cases
    N = [0.0] * (cases + 1) if faute == "bords" else T[:]
    for _ in range(round(heures * 3600 / dt)):
        if faute == "sur place":
            N = T
        for i in range(1, cases):
            N[i] = T[i] + r * (T[i + 1] - 2 * T[i] + T[i - 1])
        T, N = N, T
    return np.array(T)


def ecart(cases, dt, heures=6):
    return float(np.abs(mur(cases, dt, heures) - exacte(np.linspace(0, L, cases + 1), heures * 3600)).max())


def quatre(T):
    return [round(float(T[i]), 2) for i in (1, 5, 10, 15)]


ecarts = [ecart(20 * k, 60 / k**2) for k in (1, 2, 4)]
r = 0.48
print(json.dumps({
    "sim": sim,
    "mur": {str(h): quatre(mur(20, 60, h)) for h in (1, 2, 6)},
    "ecarts": [round(e, 5) for e in ecarts],
    "rapports": [round(ecarts[0] / ecarts[1], 1), round(ecarts[1] / ecarts[2], 1)],
    "ecart_1h": round(ecart(20, 60, 1), 3),
    "sur_place": {"un_pas": [round(x, 2) for x in mur(20, 60, 1 / 60, "sur place")[1:4].tolist()],
                  "1": quatre(mur(20, 60, 1, "sur place")), "6": quatre(mur(20, 60, 6, "sur place")),
                  "droite_6h": round(float(np.abs(mur(20, 60, 6, "sur place") - np.linspace(5, 20, 21)).max()), 4),
                  "ecart_1h": round(float(np.abs(mur(20, 60, 1, "sur place") - exacte(np.linspace(0, L, 21), 3600)).max()), 2)},
    "bords": {"un_pas": [round(x, 2) for x in mur(20, 60, 1 / 60, "bords").tolist()][:2],
              "1": quatre(mur(20, 60, 1, "bords")), "6": quatre(mur(20, 60, 6, "bords"))},
    "octets": {"mur": 21 * 8, "plaque": 4000**2 * 8, "copies": 360 * 4000**2 * 8},
    "int32": {"max": 2**31 - 1, "cote": 46341**2 > 2**31 - 1 and 46340**2 <= 2**31 - 1},
}, ensure_ascii=False, indent=1))
