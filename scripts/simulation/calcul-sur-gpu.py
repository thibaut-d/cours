"""Valeurs de référence de la leçon « Calcul sur GPU et précision mixte ».

Écrites dans src/lib/simulateurs/references/calcul-sur-gpu.json par :
node scripts/verifier-code.mjs --ecrire calcul-sur-gpu
Autre chemin que celui des programmes et du simulateur : fractions exactes, factorisation LU en float32 écrite à la main,
fils énumérés un par un. Aucun temps mesuré ici : les durées notées du simulateur sont comparées dans son test.
"""
import json
from fractions import Fraction as F

import numpy as np

# Un pas sur la plaque 5 x 6, en fractions exactes ; fils lancés par des groupes de 4 x 2.
m, n, r = 5, 6, F(24, 100)
T = {(i, j): F(100 if (i, j) == (2, 2) else 0) for i in range(m) for j in range(n)}
plaque = [[float(T[i, j] + r * (T[i, j - 1] + T[i, j + 1] + T[i - 1, j] + T[i + 1, j] - 4 * T[i, j]))
           if 0 < i < m - 1 and 0 < j < n - 1 else 0.0 for j in range(n)] for i in range(m)]


def grille(lignes, colonnes, haut, large):
    """Groupes (largeur, hauteur) et fils lancés."""
    g, h = -(-colonnes // large), -(-lignes // haut)
    return {"large": g, "haut": h, "groupes": g * h, "fils": g * h * haut * large, "ecrits": (lignes - 2) * (colonnes - 2)}


# Trajets : durée exacte du modèle, avec des constantes rondes (1 ms de départ, 10 Go/s, 1 ms par pas).
trajets = [{"cote": c, "pas": k, "ms": round(float(F(1) + (F(1) + F(16 * c * c, 10**7)) / k), 4)} for c in (500, 1000, 4000) for k in (1, 10, 1000)]

# Mur de 1 001 nœuds : solution exacte, puis le même calcul en float32, écrit nœud par nœud en décalages.
M, K = 1001, 40_000
exact = 100 * (1 - 4 * 0.24 * np.sin(np.pi / (2 * (M - 1))) ** 2) ** K
U = (100 * np.sin(np.pi * (np.arange(M) / (M - 1)))).astype(np.float32)
q, deux = np.float32(0.24), np.float32(2)
gauche, milieu, droite = np.empty((3, M - 2), np.float32)
for _ in range(K):
    np.add(U[:-2], U[2:], out=gauche)
    np.multiply(deux, U[1:-1], out=milieu)
    np.subtract(gauche, milieu, out=droite)
    np.multiply(q, droite, out=droite)
    np.add(U[1:-1], droite, out=U[1:-1])
mur = {"exact": round(float(exact), 2), "float32": round(float(U[M // 2]), 2), "un_pas": round(float(100 * 4 * 0.24 * np.sin(np.pi / 2000) ** 2), 6),
       "graduation": float(np.spacing(np.float32(90)))}


# Raffinement : LU en float32 avec échange de lignes, écrite à la main ; matrices tirées par QR et non par miroirs.
def lu32(A):
    A = A.astype(np.float32)
    p = np.arange(len(A))
    for k in range(len(A) - 1):
        i = k + int(np.argmax(np.abs(A[k:, k])))
        if i != k:
            A[[k, i]], p[[k, i]] = A[[i, k]], p[[i, k]]
        A[k + 1:, k] /= A[k, k]
        A[k + 1:, k + 1:] -= np.outer(A[k + 1:, k], A[k, k + 1:])
    return A, p


def resoudre(LU, p, b):
    x = b.astype(np.float32)[p]
    for i in range(len(x)):
        x[i] -= LU[i, :i] @ x[:i]
    for i in reversed(range(len(x))):
        x[i] = (x[i] - LU[i, i + 1:] @ x[i + 1:]) / LU[i, i]
    return x.astype(np.float64)


def corrections(p, graine, taille=100):
    g = np.random.default_rng(graine)
    Q, _ = np.linalg.qr(g.standard_normal((taille, taille)))
    V, _ = np.linalg.qr(g.standard_normal((taille, taille)))
    A = Q @ np.diag(np.logspace(0, -p, taille)) @ V
    b, (LU, perm) = A.sum(axis=1), lu32(A)
    x, k = resoudre(LU, perm, b), 0
    while np.abs(x - 1).max() > 1e-6 and k < 20:
        x, k = x + resoudre(LU, perm, b - A @ x), k + 1
    return k


# Seulement des bornes larges : le nombre exact de corrections dépend du tirage et peut changer avec le processeur.
raffinement = {
    "au_plus_3_jusqu_a_1e6": all(corrections(p, g) <= 3 for p in (2, 4, 6) for g in range(5)),
    "au_moins_4_echecs_sur_5_a_1e10": sum(corrections(10, g) == 20 for g in range(5)) >= 4,
}

print(json.dumps({
    "plaque": plaque, "grilles": {"petite": grille(5, 6, 2, 4), "grande": grille(1000, 1000, 8, 32), "question": grille(500, 300, 8, 32)},
    "trajets": trajets, "mur": mur, "raffinement": raffinement,
}, indent=1))
