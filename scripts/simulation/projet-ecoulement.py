"""Valeurs de référence du projet « Écoulement autour d’un obstacle ».

Écrites dans src/lib/simulateurs/references/projet-ecoulement.json par :
node scripts/verifier-code.mjs --ecrire projet-ecoulement
Même schéma que la classe Canal de mecanique-des-fluides.py (grille décalée, flux centrés, Heun, projection exacte), accéléré :
cosinus rapides en travers du canal, trois diagonales le long, boucles compilées par Numba. Longueurs en D, vitesses en U, temps
en D/U. Canal de 21 × 20, carré à 10 de l’entrée et de la sortie, comme chez Sohankar, Norberg et Davidson (1998).
Ce script refait le calcul grossier (6 cases par D) et compare les deux programmes. Les calculs plus fins durent de une minute à
plusieurs heures : leurs résultats sont inscrits plus bas, dans CALCULS, avec leurs réglages.
"""
import json
import runpy
from pathlib import Path

import numpy as np
from numba import njit
from scipy.fft import dct, idct


@njit
def pente(u, v, nu, h, i0, j0, nd, ru, rv):
    """Transport et frottement ; le long du carré, la vitesse est nulle à une demi-case : pente doublée."""
    nx, ny = v.shape[0], u.shape[1]
    i1, j1 = i0 + nd, j0 + nd
    a1, a2 = np.empty((nx + 1, ny + 1)), np.empty((nx + 1, ny + 1))
    for i in range(nx + 1):
        for j in range(ny + 1):
            bas, haut = u[i, max(j - 1, 0)], u[i, min(j, ny - 1)]
            gauche = v[i - 1, j] if i > 0 else -v[0, j]
            droite = v[i, j] if i < nx else v[nx - 1, j]
            k = (haut + bas) * (droite + gauche) / 4
            c1 = 2.0 if (j == j0 or j == j1) and i0 < i < i1 else 1.0
            c2 = 2.0 if (i == i0 or i == i1) and j0 < j < j1 else 1.0
            a1[i, j] = nu / h * c1 * (haut - bas) - k
            a2[i, j] = nu / h * c2 * (droite - gauche) - k
    ru[:], rv[:] = 0, 0
    for i in range(1, nx):
        for j in range(ny):
            if not (i0 <= i <= i1 and j0 <= j < j1):
                d, g = (u[i + 1, j] + u[i, j]) / 2, (u[i, j] + u[i - 1, j]) / 2
                ru[i, j] = (nu / h * (u[i + 1, j] - 2 * u[i, j] + u[i - 1, j]) - d * d + g * g + a1[i, j + 1] - a1[i, j]) / h
    for j in range(ny):
        ru[nx, j] = (u[nx - 1, j] - u[nx, j]) / h  # sortie : le profil s’en va à la vitesse U
    for i in range(nx):
        for j in range(1, ny):
            if not (i0 <= i < i1 and j0 <= j <= j1):
                c, b = (v[i, j + 1] + v[i, j]) / 2, (v[i, j] + v[i, j - 1]) / 2
                rv[i, j] = (nu / h * (v[i, j + 1] - 2 * v[i, j] + v[i, j - 1]) - c * c + b * b + a2[i + 1, j] - a2[i, j]) / h


@njit
def descente(b, c, m, q):
    """Système à trois diagonales le long du canal, pour toutes les ondes en travers à la fois."""
    q[0] = b[0] * m[0]
    for i in range(1, b.shape[0]):
        for j in range(b.shape[1]):
            q[i, j] = (b[i, j] + q[i - 1, j]) * m[i, j]
    for i in range(b.shape[0] - 2, -1, -1):
        for j in range(b.shape[1]):
            q[i, j] += c[i, j] * q[i + 1, j]


class Rapide:
    def __init__(s, nd, amont=10.5, aval=10.5, haut=20):
        s.nd, s.h, s.amont, s.haut = nd, 1 / nd, amont, haut
        s.nx, s.ny = round((amont + aval) * nd), round(haut * nd)
        s.i, s.j = i, j = round((amont - 0.5) * nd), round((haut / 2 - 0.5) * nd)
        s.f1, s.f2 = np.ones((s.nx + 1, s.ny)), np.ones((s.nx, s.ny + 1))
        s.f1[0], s.f1[i:i + nd + 1, j:j + nd] = 0, 0
        s.f2[:, [0, -1]], s.f2[i:i + nd, j:j + nd + 1] = 0, 0
        d = np.r_[1, 2 * np.ones(s.nx - 2), 3][:, None] + 2 - 2 * np.cos(np.pi * np.arange(s.ny) / s.ny)
        s.m, s.c, s.q = np.empty_like(d), np.zeros_like(d), np.empty_like(d)
        s.m[0] = 1 / d[0]
        for k in range(1, s.nx):
            s.c[k - 1] = s.m[k - 1]
            s.m[k] = 1 / (d[k] - s.c[k - 1])
        # Le carré ferme 4 nd faces : petit système de correction (formule de Woodbury).
        A, B = [], []
        for k in range(nd):
            A += [(i, j + k), (i + nd - 1, j + k), (i + k, j), (i + k, j + nd - 1)]
            B += [(i - 1, j + k), (i + nd, j + k), (i + k, j - 1), (i + k, j + nd)]
        s.A, s.B, n = np.array(A).T, np.array(B).T, 4 * nd + 1
        s.petit = np.linalg.inv(np.diag(np.r_[-np.ones(n - 1), 1]) + np.array([s.sauts(s.plat(s.charge(e))) for e in np.eye(n)]).T)

    def charge(s, e):
        b = np.zeros((s.nx, s.ny))
        np.add.at(b, tuple(s.A), e[:-1])
        np.add.at(b, tuple(s.B), -e[:-1])
        b[s.i, s.j] += e[-1]
        return b

    def sauts(s, q):
        return np.r_[q[tuple(s.A)] - q[tuple(s.B)], q[s.i, s.j]]

    def plat(s, b):
        descente(dct(b, axis=1, norm="ortho"), s.c, s.m, s.q)
        return idct(s.q, axis=1, norm="ortho")

    def projeter(s, u, v):
        b = u[:-1] - u[1:] + v[:, :-1] - v[:, 1:]
        b[s.i:s.i + s.nd, s.j:s.j + s.nd] = 0
        q = s.plat(b - s.charge(s.petit @ s.sauts(s.plat(b))))
        u[1:-1] -= (q[1:] - q[:-1]) * s.f1[1:-1]
        u[-1] += 2 * q[-1]
        v[:, 1:-1] -= (q[:, 1:] - q[:, :-1]) * s.f2[:, 1:-1]
        return u, v


def sillage(c, Re, T, coup=0.3):
    """Départ d’un coup, poussée de côté pendant D/U, puis plus rien. Signal en P, sur l’axe, à 3 D environ du centre."""
    h, n = c.h, int(np.ceil(T / min(0.4 * c.h, 0.2 * c.h**2 * Re) - 1e-9))
    dt = T / n
    u, v = c.f1.copy(), np.zeros((c.nx, c.ny + 1))
    u[0] = 1
    u, v = c.projeter(u, v)
    x, y = (np.arange(c.nx) + 0.5) * h - c.amont, np.arange(c.ny + 1) * h - c.haut / 2
    F = coup * np.exp(-2 * ((x[:, None] - 1.5) ** 2 + y**2)) * c.f2
    i, j = int(np.argmin(abs(x - 3))), c.ny // 2
    s, a, b = [v[i, j]], np.empty_like(u), np.empty_like(v)
    for k in range(n):
        f = F if k * dt < 1 - 1e-9 else 0
        pente(u, v, 1 / Re, h, c.i, c.j, c.nd, a, b)
        u1, v1 = c.projeter(u + dt * a, v + dt * (b + f))
        pente(u1, v1, 1 / Re, h, c.i, c.j, c.nd, a, b)
        u, v = c.projeter((u + u1 + dt * a) / 2, (v + v1 + dt * (b + f)) / 2)
        s.append(v[i, j])
    return np.array(s), dt


def frequence(s, dt, debut):
    """Nombre de tours entiers divisé par leur durée ; un tour va d’un passage par zéro en montant au suivant."""
    k = np.flatnonzero((s[:-1] < 0) & (s[1:] >= 0))
    t = (k - s[k] / (s[k + 1] - s[k])) * dt
    t = t[t > debut]
    return (len(t) - 1) / (t[-1] - t[0])


def ordre_et_marge(gros, moyen, fin, r=2):
    """Ordre observé p, puis GCI de la grille fine (facteur 3 : ordre observé loin de l’ordre attendu), pour trois grilles de rapport r."""
    p = np.log((moyen - gros) / (fin - moyen)) / np.log(r)
    return p, 3 * abs(fin - moyen) / (r**p - 1)


# Nombres de Strouhal calculés hors ligne avec les classes ci-dessus, Re = 100, pas de temps min(0,4 Δx ; 0,2 Re Δx²).
# Jusqu’à 32 cases par D : 200 D/U depuis le repos, mesure après 80. 64 cases : reprise du champ établi à 32 cases, 54 D/U ; mesure sur la fin.
CALCULS = {
    "grille": {8: 0.15023, 16: 0.14932, 32: 0.14832, 64: 0.14779},
    "temps": {8: 0.15019, 16: 0.14932},  # pas de temps divisé par deux
    "domaine_8": {"entree_20": 0.14919, "sortie_20": 0.15080, "largeur_40": 0.14854},  # 8 cases par D
    # Même tige dans une eau à 10 °C : ν = 1,307·10⁻⁶ m²/s, donc Re = 76,5.
    "eau_10": {8: 0.1387, 16: 0.1381},
    # Au-delà de Re = 200, 16 cases par D : St du tour le plus lent et du plus rapide ; à 1 000, valeurs non finies même au quart du pas.
    "plus_haut_16": {200: [0.165, 0.165], 300: [0.12, 0.16], 500: [0.11, 0.22]},
    # Second problème : canal large de 8 D, long de 35 D, eau nulle aux parois, profil parabolique à l’entrée (U au centre).
    "parois": {8: 0.14109, 16: 0.14070, 32: 0.13986, 64: 0.13939},
}

if __name__ == "__main__":
    # Le programme lent sert de témoin : même canal (16 × 8, carré à 3,5 de l’entrée), même départ.
    lent = runpy.run_path(str(Path(__file__).with_name("mecanique-des-fluides.py")), run_name="temoin")
    a = lent["sillage"](lent["Canal"](), 100, 3)[0]
    b = sillage(Rapide(6, 4, 12, 8), 100, 3)[0]
    # Calcul grossier, poussé plus fort pour s’installer plus vite : seul le rythme établi compte.
    s, dt = sillage(Rapide(6), 100, 70, 3.0)
    g = CALCULS["grille"]
    p, gci = ordre_et_marge(g[16], g[32], g[64])
    E, u_calc, u_don = g[64] - 0.146, gci / 1.15, 0.001
    u_val = float(np.hypot(u_calc, u_don))
    print(json.dumps(dict(
        programmes_identiques=bool(np.abs(a - b).max() < 1e-13),
        six_cases=round(float(frequence(s, dt, 45)), 3),
        grille=g, temps=CALCULS["temps"], domaine_8=CALCULS["domaine_8"], parois=CALCULS["parois"], eau_10=CALCULS["eau_10"], plus_haut_16=CALCULS["plus_haut_16"],
        cases={n: 420 * n * n for n in g},
        ordre=round(float(p), 2), gci=round(float(gci), 5), E=round(E, 5), u_calc=round(float(u_calc), 5), u_val=round(u_val, 5),
        hertz=dict(tige=round(g[64] * 4, 3), marge=round(8 * u_val, 3), eau_10=round(CALCULS["eau_10"][16] * 4, 2), mat_a_tort=round(g[64] * 50, 1), mat=[round(k * 50, 1) for k in (0.12, 0.13)]),
        mat_reynolds=round(5 * 0.1 / 1.5e-5),
    ), indent=1))
