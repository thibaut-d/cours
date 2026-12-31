"""Valeurs de référence de la leçon « Code compilé, SIMD et Numba ».

Écrites dans src/lib/simulateurs/references/code-compile-et-simd.json par :
node scripts/verifier-code.mjs --ecrire code-compile-et-simd
Autre chemin que celui des programmes : sommes par voies terme à terme, pas de chaleur en Python pur, modèle du simulateur
en fractions exactes. Aucun temps mesuré ici : les constantes du modèle sont des mesures arrondies, notées dans la leçon.
"""
import json
import math
from fractions import Fraction as F
from itertools import accumulate

import numpy as np

# Sommes en float32 par 1, 2, 4 et 8 voies, additionnées une par une.
n = 4_000_000
T = ((np.arange(n) % 151) / 10 + 5).astype(np.float32)


def en_serie(valeurs):
    s = np.float32(0)
    for v in valeurs:
        s += v
    return s


def par_voies(w):
    if w == 1:
        return en_serie(T)
    voies = [en_serie(T[k::w]) for k in range(w)]
    return en_serie(voies)


sommes = {str(w): round(float(par_voies(w)) / n, 3) for w in (1, 2, 4, 8)}
exacte = round(sum(int(k % 151) + 50 for k in range(151)) / 151 / 10, 2)


# Le mode propre de la grille : après un pas, chaque nœud est multiplié par g.
def pas(T, N, r, q):
    for i in range(1, q - 1):
        for j in range(1, q - 1):
            N[i][j] = T[i][j] + r * (T[i][j - 1] + T[i][j + 1] + T[i - 1][j] + T[i + 1][j] - 4 * T[i][j])


def mode(q, K, r=0.24, seul=False):
    s = [math.sin(math.pi * i / (q - 1)) for i in range(q)]
    depart = [[100 * a * b for b in s] for a in s]
    g = (1 - 8 * r * math.sin(math.pi / (2 * (q - 1))) ** 2) ** K
    T = [l[:] for l in depart]
    N = T if seul else [l[:] for l in depart]
    for _ in range(K):
        pas(T, N, r, q)
        T, N = N, T
    ecart = max(abs(T[i][j] - g * depart[i][j]) for i in range(q) for j in range(q))
    return T[q // 2][q // 2], ecart


def mode32(q, K):
    s = np.sin(np.pi * np.arange(q) / (q - 1))
    D = 100 * np.outer(s, s)
    g = (1 - 8 * 0.24 * math.sin(math.pi / (2 * (q - 1))) ** 2) ** K
    T = D.astype(np.float32)
    N = T.copy()
    r = np.float32(0.24)
    for _ in range(K):
        N[1:-1, 1:-1] = T[1:-1, 1:-1] + r * (T[1:-1, :-2] + T[1:-1, 2:] + T[:-2, 1:-1] + T[2:, 1:-1] - 4 * T[1:-1, 1:-1])
        T, N = N, T
    return float(np.abs(T.astype(float) - g * D).max())


K, M = 360, 100
tol64, tol32 = 3 * K * M * 2.0**-52, 3 * K * M * 2.0**-23
milieu, ecart = mode(41, K)
faux, ecart_faux = mode(41, K, seul=True)
e32 = mode32(41, K)

# Même plaque (20 °C, un bord à 5 °C), même formule : boucle Python et NumPy doivent donner les mêmes bits ; formule réarrangée, non.
def plaque(q, K, comment):
    T = np.full((q, q), 20.0)
    T[:, 0] = 5.0
    r = 0.24
    if comment == "python":
        A = T.tolist()
        B = [l[:] for l in A]
        for _ in range(K):
            pas(A, B, r, q)
            A, B = B, A
        return np.array(A)
    N = T.copy()
    for _ in range(K):
        V = T[1:-1, :-2] + T[1:-1, 2:] + T[:-2, 1:-1] + T[2:, 1:-1]
        C = T[1:-1, 1:-1]
        N[1:-1, 1:-1] = C + r * (V - 4 * C) if comment == "numpy" else (1 - 4 * r) * C + r * V
        T, N = N, T
    return T


boucle, ligne, autre = (plaque(41, K, c) for c in ("python", "numpy", "autre"))
ecart_autre = np.abs(autre - ligne).max()

# Modèle du simulateur : temps par nœud = le plus long de (cache + calcul / voies) et de la mémoire, en ns.
CALCUL, CACHE, MEMOIRE = F(6, 10), F(3, 10), {"petite": F(0), "grande": F(11, 10)}
modele = []
for plaque, t in MEMOIRE.items():
    for w in (1, 2, 4, 8):
        ns = max(CACHE + CALCUL / w, t)
        modele.append({"plaque": plaque, "voies": w, "ns": float(ns), "gain": round(float(max(CACHE + CALCUL, t) / ns), 3), "noeuds": math.floor(20 / ns)})

# Nombre de pas à partir duquel compiler rembourse 2 s de préparation (durées arrondies, en s).
seuil = lambda avant, apres: round(float(F(2) / (F(avant) - F(apres))))
seuils = {"petite": seuil("0.000031", "0.0000033"), "million": seuil("0.003", "0.0004"), "million_une_ligne": seuil("0.014", "0.0004"), "grande": seuil("0.050", "0.018")}

print(json.dumps({
    "sommes": sommes, "exacte": exacte,
    "mode": {"milieu": round(milieu, 2), "juste": ecart <= tol64, "marge_10": ecart <= tol64 / 10, "tol64_e11": round(tol64 * 1e11, 1),
             "faux": round(faux, 2), "ecart_faux": round(ecart_faux, 2), "tol32": round(tol32, 3), "f32_rate_tol64": e32 > tol64, "f32_dans_tol32": e32 <= tol32},
    "bits": {"boucle_et_numpy_egaux": bool((boucle == ligne).all()), "autre_egal": bool((autre == ligne).all()), "autre_sous_1e_12": bool(ecart_autre < 1e-12), "tolerance_e12": round(2 * 3 * K * 20 * 2.0**-52 * 1e12, 1)},
    "modele": modele, "seuils": seuils,
}, indent=1))
