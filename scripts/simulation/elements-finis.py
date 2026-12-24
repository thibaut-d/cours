"""Valeurs de référence de la leçon « Éléments finis ».

Écrites dans src/lib/simulateurs/references/elements-finis.json par :
node scripts/verifier-code.mjs --ecrire elements-finis

Trois parties : « simulateur », le mur d’angle ; « lecon », les nombres du texte ; « images », les maillages dessinés.
Autres chemins que ceux du site : solveur direct au lieu du gradient conjugué ; erreur de chaque triangle mesurée contre
un calcul sur des triangles coupés en 64, au lieu de la solution exacte par transformation conforme.
Option --complet : les mêmes essais, plus loin (affichés sur la sortie d’erreur, le JSON ne change pas).
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.linalg import eigh
from scipy.sparse import coo_array, diags_array
from scipy.sparse.linalg import splu
from scipy.spatial import Delaunay

LAM, COMPLET = 1.6, "--complet" in sys.argv
code = Path(__file__).resolve().parents[2] / "contenu/superieur/simulation/elements-finis/code"
sys.path.insert(0, str(code))
sys.dont_write_bytecode = True


# --- Éléments finis P1, vectorisés
def tentes(P, T):
    x, y = P[T, 0], P[T, 1]
    j, k = [1, 2, 0], [2, 0, 1]
    G = np.stack([y[:, j] - y[:, k], x[:, k] - x[:, j]], 2)
    aire = (x * G[:, :, 0]).sum(1) / 2
    return aire, G / (2 * aire)[:, None, None]


def raideur(P, T):
    A, G = tentes(P, T)
    Ke = LAM * A[:, None, None] * np.einsum("tic,tjc->tij", G, G)
    I, J = np.repeat(T, 3, 1).ravel(), np.tile(T, (1, 3)).ravel()
    return coo_array((Ke.ravel(), (I, J)), shape=(len(P),) * 2).tocsc()


def resoudre(K, b, fixe, valeurs):
    U = np.zeros(K.shape[0])
    U[fixe] = valeurs
    libre = np.setdiff1d(np.arange(len(U)), fixe)
    U[libre] = splu(K[libre][:, libre].tocsc()).solve((b - K @ U)[libre])
    return U


# --- Le mur d’angle, en épaisseurs de mur
EXACT = 24 * (5 - 2 / np.pi * np.log(2))


def grille(nx, ny, serre=False):
    num, P, T = {}, [], []
    for j in range(-ny, 2 * ny + 1):
        for i in range(-nx, 2 * nx + 1):
            if i <= 0 or j <= 0:
                num[i, j] = len(P)
                P.append((i / nx, j / ny))
    for j in range(-ny, 2 * ny):
        for i in range(-nx, 2 * nx):
            if i < 0 or j < 0:
                p, q, r, s = num[i, j], num[i + 1, j], num[i + 1, j + 1], num[i, j + 1]
                T += [(r, p, q), (p, r, s)]  # premier côté : la diagonale
    P = np.array(P)
    if serre:
        r = abs(P).max(1)
        P *= np.where(r < 1, r, 1)[:, None]
    return P, np.array(T)


def mur(P, T, e=1e-9):
    bas = P.min(1)
    chaud, froid = np.flatnonzero(bas > -e), np.flatnonzero(bas < e - bas.max() - abs(bas.min()))
    fixe, K = np.r_[chaud, froid], raideur(P, T)
    U = resoudre(K, 0, fixe, np.where(np.arange(len(fixe)) < len(chaud), 20.0, 5.0))
    return U, U @ (K @ U) / 15, fixe


def aretes(T):
    E = np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1)
    A, num, fois = np.unique(E, axis=0, return_inverse=True, return_counts=True)
    return A, num.reshape(-1, 3), fois


def quarts(P, T):
    A, num, _ = aretes(T)
    m = num + len(P)
    a, b, c = T.T
    ab, bc, ca = m.T
    fils = np.stack([np.c_[a, ab, ca], np.c_[ab, b, bc], np.c_[ca, bc, c], np.c_[ab, bc, ca]], 1)
    return np.r_[P, P[A].mean(1)], fils.reshape(-1, 3)


def gradient(P, T, U):
    A, G = tentes(P, T)
    return A, np.einsum("tic,ti->tc", G, U[T])


def cas(triangles, forme):
    n = round((triangles / 10) ** 0.5)
    P, T = grille(2 * n, n // 2) if forme == 1 else grille(n, n, forme == 2)
    U, flux, fixe = mur(P, T)
    A, g = gradient(P, T, U)
    p, t = P, T
    for _ in range(3):
        p, t = quarts(p, t)
    a, f = gradient(p, t, mur(p, t)[0])
    e = (a * ((f - np.repeat(g, 64, 0)) ** 2).sum(1)).reshape(-1, 64).sum(1)
    ordre = np.argsort(-e, kind="stable")
    k = int(np.searchsorted(np.cumsum(e[ordre]), e.sum() / 2)) + 1
    while k < len(e) and e[ordre[k]] > e[ordre[k - 1]] * (1 - 1e-6):
        k += 1
    d = np.hypot(*P[T[ordre[:k]]].reshape(-1, 2).T) * 20
    return dict(triangles=triangles, forme=forme, inconnues=len(P) - len(fixe), flux=round(flux, 3), porteurs=k,
                part_mur=round(100 * A[ordre[:k]].sum() / 5, 3), pres=round(d.min(), 2), loin=round(d.max(), 2))


# --- Estimateur a posteriori et raffinement
def rapport(P, T, exact):
    """Indice total divisé par la vraie erreur, en norme de l’énergie."""
    U, flux, fixe = mur(P, T)
    return (indices(P, T, U, fixe).sum() / 15 / (flux - exact)) ** 0.5


def flux_par_pente(P, T):
    """Flux lu sur la pente des triangles qui touchent la face chaude."""
    U, _, _ = mur(P, T)
    A, num, fois = aretes(T)
    _, g = gradient(P, T, U)
    total = 0
    for t, e in zip(*np.nonzero(fois[num] == 1)):
        i, j = A[num[t, e]]
        if min(P[i].min(), P[j].min()) > -1e-9:
            d = P[j] - P[i]
            total += LAM * abs(g[t] @ [d[1], -d[0]])
    return total


def indices(P, T, U, fixe):
    """Carré de l’indice de chaque triangle : sauts du flux à travers ses côtés (sans source)."""
    _, g = gradient(P, T, U)
    A, num, fois = aretes(T)
    d = P[A[:, 1]] - P[A[:, 0]]
    L = np.hypot(*d.T)
    n = np.stack([d[:, 1], -d[:, 0]], 1) / L[:, None]
    saut = np.zeros(len(A))
    np.add.at(saut, num, np.where(T < np.roll(T, -1, 1), 1, -1) * LAM * np.einsum("tc,tec->te", g, n[num]))
    saut[(fois == 1) & np.isin(A, fixe).all(1)] = 0  # température imposée : aucun saut demandé
    c = L**2 * saut**2 / LAM
    return (np.where(fois[num] == 1, 1, 0.5) * c[num]).sum(1)


def couper(P, T, choisis, coller=None):
    """Coupe en deux les triangles choisis, puis les voisins qu’il faut pour ne laisser aucun nœud pendant."""
    P, T, mil = [tuple(q) for q in P], [tuple(map(int, t)) for t in T], {}
    cle = lambda a, b: (min(a, b), max(a, b))

    def milieu(a, b):
        if cle(a, b) not in mil:
            mil[cle(a, b)] = len(P)
            m = (P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2
            P.append(coller(P[a], P[b], m) if coller else m)

    for t in choisis:
        milieu(*T[t][:2])
    avant = 0
    while avant != len(mil):
        avant = len(mil)
        for a, b, c in T:
            if cle(b, c) in mil or cle(c, a) in mil:
                milieu(a, b)

    def fils(a, b, c):
        m = mil.get(cle(a, b))
        return [(a, b, c)] if m is None else fils(c, a, m) + fils(b, c, m)

    return np.array([f for t in T for f in fils(*t)]), np.array(P)


SEUILS = []


def raffiner(P, T, jusque, coller=None):
    suivi = []
    while True:
        U, flux, fixe = mur(P, T)
        e2 = indices(P, T, U, fixe)
        suivi.append((len(P) - len(fixe), len(T), flux, e2.sum() / 15, P, T))
        if suivi[-1][0] >= jusque:
            return suivi
        part = np.sqrt(e2 / e2.max())
        SEUILS.append(abs(part - 0.5).min())
        T, P = couper(P, T, np.flatnonzero(part > 0.5), coller)


# --- Solution fabriquée T = 4 sin(πx/L) sin(πy/L), L = 20 cm
L = 0.2
r15 = 15**0.5
a1, a2, w1, w2 = (6 - r15) / 21, (6 + r15) / 21, (155 - r15) / 1200, (155 + r15) / 1200
BARY = np.array([[1 / 3] * 3, *[np.roll([1 - 2 * a, a, a], i) for a in (a1, a2) for i in range(3)]])
POIDS = np.array([9 / 40] + [w1] * 3 + [w2] * 3)


def fabriquee(P, T):
    """Inconnues, puis erreurs relatives en énergie et en moyenne quadratique (en %)."""
    k = np.pi / L
    A, G = tentes(P, T)
    x, y = np.einsum("qi,tic->ctq", BARY, P[T])
    sx, sy, cx, cy = np.sin(k * x), np.sin(k * y), np.cos(k * x), np.cos(k * y)
    b = np.zeros(len(P))
    np.add.at(b, T, np.einsum("t,q,tq,qi->ti", A, POIDS, 2 * LAM * k * k * 4 * sx * sy, BARY))
    fixe = np.flatnonzero((P.min(1) < 1e-12) | (P.max(1) > L - 1e-12))
    U = resoudre(raideur(P, T), b, fixe, 0)
    g = np.einsum("tic,ti->tc", G, U[T])
    moy = lambda v: np.einsum("t,q,tq->", A, POIDS, v)
    energie = moy((4 * k * cx * sy - g[:, :1]) ** 2 + (4 * k * sx * cy - g[:, 1:]) ** 2) / (8 * np.pi**2)
    return len(P) - len(fixe), 100 * energie**0.5, 100 * (moy((4 * sx * sy - U[T] @ BARY.T) ** 2) / (4 * L * L)) ** 0.5


def carre(n):
    """Carré coupé en 2 n² triangles ; nœuds intérieurs déplacés au hasard, de 20 % du pas au plus."""
    X, Y = np.meshgrid(np.arange(n + 1.0), np.arange(n + 1.0))
    D = np.random.default_rng(2026).uniform(-0.2, 0.2, (2, n + 1, n + 1))
    D[:, [0, -1]] = D[:, :, [0, -1]] = 0
    q = (np.arange(n)[:, None] * (n + 1) + np.arange(n)).ravel()
    return np.c_[(X + D[0]).ravel(), (Y + D[1]).ravel()] * L / n, np.r_[np.c_[q, q + 1, q + n + 2], np.c_[q, q + n + 2, q + n + 1]]


def rangees(M, decale, N=8):
    """M rangées de N triangles larges ; `decale` : une rangée sur deux glisse d’un demi-côté."""
    P, R, T = [], [], []
    for j in range(M + 1):
        xs = [0, *[(i + 0.5) / N for i in range(N)], 1] if decale and j % 2 else [i / N for i in range(N + 1)]
        R.append(range(len(P), len(P) + len(xs)))
        P += [(x * L, j * L / M) for x in xs]
    for a, b in zip(R, R[1:]):
        i = j = 0
        while i < len(a) - 1 or j < len(b) - 1:
            if j == len(b) - 1 or (i < len(a) - 1 and P[a[i + 1]][0] <= P[b[j + 1]][0]):
                T.append((a[i], a[i + 1], b[j]))
                i += 1
            else:
                T.append((a[i], b[j + 1], b[j]))
                j += 1
    return np.array(P), np.array(T)


def angle_max(P, T):
    c = []
    for i in range(3):
        u, v = P[T[:, (i + 1) % 3]] - P[T[:, i]], P[T[:, (i + 2) % 3]] - P[T[:, i]]
        c.append((u * v).sum(1) / np.hypot(*u.T) / np.hypot(*v.T))
    return np.degrees(np.arccos(np.min(c)))


# --- Quart d’anneau : rayons 40 et 60 cm, comparé aux différences finies
R1, R2 = 0.4, 0.6
exacte_anneau = lambda r: 20 - 15 * np.log(r / R1) / np.log(R2 / R1)


def anneau(n):
    m = round(np.pi / 2 * 2.5 * n)
    a, r = np.arange(m + 1) * np.pi / 2 / m, R1 + 0.2 * np.arange(n + 1) / n
    P = np.stack([np.outer(np.cos(a), r).ravel(), np.outer(np.sin(a), r).ravel()], 1)
    q = (np.arange(m)[:, None] * (n + 1) + np.arange(n)).ravel()
    T = np.r_[np.c_[q, q + 1, q + n + 2], np.c_[q, q + n + 2, q + n + 1]]
    rang = np.tile(np.arange(n + 1), m + 1)
    fixe, vrai = np.flatnonzero((rang == 0) | (rang == n)), exacte_anneau(np.tile(r, m + 1))
    U = resoudre(raideur(P, T), 0, fixe, np.where(rang[fixe] == 0, 20.0, 5.0))
    return len(P) - len(fixe), abs(U - vrai).max()


def points_libres(n, graine):
    """Le même anneau en triangles quelconques : nœuds sur les deux cercles et les deux coupes, puis Delaunay."""
    h, P = 0.2 / n, []
    for r in (R1, R2):
        a = np.linspace(0, np.pi / 2, round(np.pi / 2 * r / h) + 1)
        P += [*np.c_[r * np.cos(a), r * np.sin(a)]]
    s = R1 + h * np.arange(1, n)
    P += [*np.c_[s, 0 * s], *np.c_[0 * s, s]]
    i, j = np.meshgrid(np.arange(4 * n), np.arange(4 * n))
    x, y = h * (np.stack([i + j % 2 / 2, 0.87 * j]) + np.random.default_rng(graine).uniform(-0.05, 0.05, (2, *i.shape))).reshape(2, -1)
    d = np.hypot(x, y)
    return np.r_[P, np.c_[x, y][(d > R1 + 0.6 * h) & (d < R2 - 0.6 * h) & (x > 0.6 * h) & (y > 0.6 * h)]]


def anneau_libre(n, graine):
    P = points_libres(n, graine)
    T = Delaunay(P).simplices
    T = T[np.hypot(*P[T].mean(1).T) > R1]
    T = T[tentes(P, T)[0] > 1e-12]
    r = np.hypot(*P.T)
    fixe = np.flatnonzero((r < R1 + 1e-9) | (r > R2 - 1e-9))
    U = resoudre(raideur(P, T), 0, fixe, exacte_anneau(r[fixe]))
    return len(P) - len(fixe), abs(U - exacte_anneau(r)).max()


def anneau_df(n, corrige):
    """Cinq points sur une grille carrée. Un voisin hors du mur prend la température de la face ; `corrige` : à sa vraie distance."""
    h, num = 0.2 / n, {}
    for i in range(3 * n + 1):
        for j in range(3 * n + 1):
            if (2 * n) ** 2 < i * i + j * j < (3 * n) ** 2:
                num[i, j] = len(num)
    I, J, V, b = [], [], [], np.zeros(len(num))
    for (i, j), k in num.items():
        for z, o, f in ((i, j, lambda s: (abs(i + s), j)), (j, i, lambda s: (i, abs(j + s)))):
            d, c = [], []
            for s in (-1, 1):
                v = f(s)
                R = 2 * n if v[0] ** 2 + v[1] ** 2 <= 4 * n * n else 3 * n
                d.append(h if v in num or not corrige else h * abs(np.sqrt(max(R * R - o * o, 0)) - z))
                c.append(num.get(v, -R))
            for q in (0, 1):
                w = 2 / (d[q] * (d[0] + d[1]))
                I.append(k), J.append(k), V.append(w)
                if c[q] >= 0:
                    I.append(k), J.append(c[q]), V.append(-w)
                else:
                    b[k] += w * (20 if c[q] == -2 * n else 5)
    U = splu(coo_array((V, (I, J)), shape=(len(num),) * 2).tocsc()).solve(b)
    return len(num), abs(U - exacte_anneau(h * np.hypot(*np.array(list(num)).T))).max()


# --- Nombres de la leçon
def dalle_temps(n):
    """Durée (min) pour qu’une dalle de 20 cm, faces tenues, perde 63 % de son écart : masse complète, masse regroupée."""
    h, ligne = L / n, np.ones(n - 2)
    K = LAM / h * (2 * np.eye(n - 1) - np.diag(ligne, 1) - np.diag(ligne, -1))
    M = 2e6 * h / 6 * (4 * np.eye(n - 1) + np.diag(ligne, 1) + np.diag(ligne, -1))
    return [round(1 / eigh(K, m, eigvals_only=True)[0] / 60, 1) for m in (M, 2e6 * h * np.eye(n - 1))]


def meme_que_df(n):
    """Plus grand écart entre les équations des éléments finis et celles à cinq points, aux nœuds intérieurs (W/(m·K))."""
    P, T = grille(n, n)
    num = {(round(x * n), round(y * n)): k for k, (x, y) in enumerate(P)}
    K, pire = raideur(P, T).toarray(), 0
    for (i, j), k in num.items():
        if min(i, j) > -n and min(i, j) < 0 and max(i, j) < 2 * n:
            df = np.zeros(len(P))
            df[k] = 4 * LAM
            for v in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                df[num[v]] = -LAM
            pire = max(pire, abs(K[k] - df).max())
    return round(float(pire), 6) + 0.0


import mailler as M  # noqa: E402

CX, CY, R = 0.2, -0.1, 0.05


def mailler(h):
    """Le maillage du programme mailler.py. Delaunay peut ranger les mêmes triangles autrement : on les trie."""
    P, T = M.mailler(h)
    T = np.array(sorted(tuple(np.roll(t, -int(t.argmin())).tolist()) for t in T))
    return P, T


def coller(a, b, m):
    """Le milieu de deux nœuds de la gaine est posé sur le cercle."""
    d = lambda q: np.hypot(q[0] - CX, q[1] - CY)
    if abs(d(a) - R) > 1e-9 or abs(d(b) - R) > 1e-9:
        return m
    return CX + (m[0] - CX) * R / d(m), CY + (m[1] - CY) * R / d(m)


def tourner(P, T):
    """Met le plus long côté en premier : ce sera le premier coupé."""
    c = np.stack([np.hypot(*(P[T[:, (i + 1) % 3]] - P[T[:, i]]).T) for i in range(3)], 1).round(9).argmax(1)
    return np.stack([T[np.arange(len(T)), (c + i) % 3] for i in range(3)], 1)


def gaine(h):
    P, T = mailler(h)
    A, _ = tentes(P, T)
    U, flux, fixe = mur(P, T)
    c = round(2 * np.pi * R / h)
    aire = 0.2 - c * R * R * np.sin(2 * np.pi / c) / 2  # le trou est un polygone à c côtés
    assert A.min() > 0 and abs(A.sum() - aire) < 1e-12
    return dict(cm=round(100 * h), triangles=len(T), inconnues=len(P) - len(fixe), flux=round(flux, 2))


def avec_air(P, T, h=8):
    """Faces au contact de l’air : h (T_air − T) au lieu d’une température imposée."""
    A, _, fois = aretes(T)
    bord, bas = A[fois == 1], P.min(1)
    K, b, entre = raideur(P, T).tolil(), np.zeros(len(P)), 0
    cotes = []
    for i, j in bord:
        air = 20 if min(bas[i], bas[j]) > -1e-9 else 5 if max(bas[i], bas[j]) < 1e-9 - 0.2 else None
        if air is not None:
            l = np.hypot(*(P[i] - P[j]))
            for p, q in ((i, j), (j, i)):
                K[p, p] += h * l / 3
                K[p, q] += h * l / 6
                b[p] += h * l / 2 * air
            cotes.append((i, j, l, air))
    U = splu(K.tocsc()).solve(b)
    for i, j, l, air in cotes:
        entre += h * l * (20 - (U[i] + U[j]) / 2) if air == 20 else 0
    return entre


deci = lambda v, d=2: round(float(v), d)
suivi = raffiner(*grille(2, 2), 1100)
uniforme = [(len(P) - len(f), flux - EXACT) for n in (2, 4, 8, 16, 32) for P, T in [grille(n, n)] for _, flux, f in [mur(P, T)]]
P, T = mailler(0.04)
suivi_gaine = raffiner(P, tourner(P, T), 1900, coller)
assert min(SEUILS) > 1e-8, "un triangle est au bord du seuil : le maillage dépendrait de la machine"
essais = [fabriquee(*carre(n)) for n in (4, 8, 16, 32, 64)]
plats = [(M_, *[(e[0], deci(e[1], 1), deci(angle_max(*m), 0)) for q in (0, 1) for m in [rangees(M_, q)] for e in [fabriquee(*m)]]) for M_ in (8, 16, 32, 64, 128)]
moitie = next(s for s in suivi if s[0] >= 287)
fin = suivi_gaine[-1]

libres = {n: [anneau_libre(n, g) for g in range(2026, 2034)] for n in (4, 8)}
simules = [("regulier", lambda n: grille(n, n)), ("etire", lambda n: grille(2 * n, n // 2)), ("resserre", lambda n: grille(n, n, True))]
LOIN, GAINE = 13693, 101.6  # raffinement poussé : noté ici, recalculé et contrôlé par --complet
lecon = dict(
    rapports={nom: [deci(rapport(*m(n), EXACT), 1) for n in (2, 4, 8)] for nom, m in simules},
    gaine_loin=[LOIN, GAINE],
    rapports_gaine=[deci((i / (f - GAINE)) ** 0.5, 1) for _, _, f, i, *_ in suivi_gaine],
    pente=[deci(flux_par_pente(*grille(n, n)), 2) for n in (2, 4, 8)],
    # Triangles quelconques : une décimale utile, car Delaunay et le tirage font varier la suite.
    anneau_libre=[dict(n=n, inconnues=e[0][0], erreurs=[float(f"{f(v for _, v in e):.1g}") for f in (min, max)]) for n, e in libres.items()],
    exact=deci(EXACT, 2),
    masse={str(n): dalle_temps(n) for n in (4, 8)},
    ordre=[dict(inconnues=n, energie=deci(e, 2), moyenne=deci(m, 3)) for n, e, m in essais],
    ordres=[deci(np.log2(essais[-2][i] / essais[-1][i]), 2) for i in (1, 2)],
    plats=[dict(rangees=M_, droit=a, decale=b) for M_, a, b in plats],
    uniforme=[dict(inconnues=n, ecart=deci(e, 3)) for n, e in uniforme],
    ordre_coin=deci(np.log2(uniforme[-2][1] / uniforme[-1][1]), 2),
    adaptatif=[dict(inconnues=n, triangles=t, ecart=deci(f - EXACT, 3), rapport=deci((i / (f - EXACT)) ** 0.5, 1)) for n, t, f, i, *_ in suivi],
    anneau=[dict(n=n, elements=[a, deci(b, 4)], escalier=[c, deci(d, 2)], corrige=[c, deci(e, 4)])
            for n in (4, 8, 16) for (a, b), (c, d), (_, e) in [(anneau(n), anneau_df(n, False), anneau_df(n, True))]],
    meme_que_df=meme_que_df(8),
    gaine=[gaine(h) for h in (0.04, 0.02, 0.01)],
    gaine_adaptee=[dict(inconnues=n, flux=deci(f, 2), indice=deci(i, 2)) for n, _, f, i, *_ in suivi_gaine],
    gaine_air=deci(avec_air(*fin[4:]), 1),
)
entiers = lambda T: [int(v) for v in np.asarray(T).ravel()]
images = dict(
    adapte=dict(P=entiers(np.round(moitie[4] * 4096)), T=entiers(moitie[5])),  # en 4096ᵉ d’épaisseur
    gaine=entiers(np.round(P * 1e4)),  # nœuds seulement, en dixièmes de millimètre
    anneau=entiers(np.round(points_libres(8, 2026) * 1e4)),
)
simulateur = [cas(t, f) for f in (0, 1, 2) for t in (40, 160, 640)]
print(json.dumps(dict(simulateur=simulateur, lecon=lecon, images=images), ensure_ascii=False, separators=(",", ":")).replace('},{', '},\n{').replace('],"', '],\n"'))

if COMPLET:
    dire = lambda *a: print(*a, file=sys.stderr)
    dire("anneau libre", libres)
    dire("seuil le plus proche :", min(SEUILS))
    loin = raffiner(P, tourner(P, T), 12000, coller)
    for n, t, f, i, *_ in loin[-6:]:
        dire("gaine", n, f, i)
    assert loin[-1][0] == LOIN and round(loin[-1][2], 1) == GAINE
    dire("gaine, air", [avec_air(*mailler(h)) for h in (0.02, 0.01)])
    for n, t, f, i, *_ in raffiner(*grille(2, 2), 9000)[-6:]:
        dire("mur", n, f - EXACT, (i / (f - EXACT)) ** 0.5)
    for h in (0.005,):
        dire("gaine uniforme", gaine(h))
    dire("ordre", fabriquee(*carre(128)))
    dire("plats", [fabriquee(*rangees(m, 1)) for m in (256, 512)])
    dire("anneau", anneau(32), anneau_df(32, False), anneau_df(32, True))
