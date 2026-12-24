"""Valeurs de référence de la leçon « Multigrille et sous-domaines ».

Écrites dans src/lib/simulateurs/references/multigrille-et-sous-domaines.json par :
node scripts/verifier-code.mjs --ecrire multigrille-et-sous-domaines
Autres chemins que ceux du site et des programmes de la leçon :
- tige : chaque cycle est une matrice, construite en entier ; le simulateur, lui, applique les passes une à une ;
- plaque : matrices creuses et transferts en matrices, au lieu de tableaux décalés ;
- solution exacte des équations de la plaque : écrite en ondes, sans aucun tour ;
- sous-domaines : gradient conjugué écrit ici, morceaux résolus par leurs ondes, sans SciPy cg ni splu.

« grands » : plaque de 1 023 × 1 023 points et séries lentes, trop longues à recalculer à chaque contrôle (environ cinq minutes, 1 Go) :
uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/multigrille-et-sous-domaines.py --complet
la recalcule et s’arrête au premier écart. Aucune durée n’est enregistrée : les temps de la leçon ont été mesurés à part.
"""
import json
import sys
from functools import cache

import numpy as np
from scipy import sparse
from scipy.linalg import solveh_banded
from scipy.sparse.linalg import LinearOperator, eigs, splu

norme = np.linalg.norm
rayon = lambda B: float(max(abs(np.linalg.eigvals(B))))


# --- La tige : matrices pleines
def tige(n, g=1.0):
    return g * (2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1))


def tentes(N):
    P = np.zeros((N, N // 2))
    for j in range(N // 2):
        P[2 * j : 2 * j + 3, j] = 0.5, 1, 0.5
    return P


def cycle_tige(N, grilles, g=1.0):
    """Matrice qui multiplie l’erreur en un cycle : deux passes avant, deux après, quatre sur la dernière grille."""
    A = tige(N, g)
    S = np.linalg.matrix_power(np.eye(N) - A / (3 * g), 2)  # ω = 2/3, diagonale 2 g
    if grilles == 1:
        return S @ S
    P, H = tentes(N), tige(N // 2, g / 2)
    approche = (np.eye(N // 2) - cycle_tige(N // 2, grilles - 1, g / 2)) @ np.linalg.inv(H)
    return S @ (np.eye(N) - P @ approche @ P.T @ A) @ S


def deux_grilles(N, passes=2, echelle=1.0):
    A, P = tige(N), tentes(N)
    S = np.linalg.matrix_power(np.eye(N) - A / 3, passes)
    return S @ (np.eye(N) - echelle * P @ np.linalg.inv(tige(N // 2, 0.5)) @ P.T @ A) @ S


onde = lambda k, N=31: np.sin(k * np.pi * np.arange(1, N + 1) / (N + 1))
departs = dict(bosse=onde(1), ondulations=onde(24), deux=onde(1) + onde(24) / 2)
grand = lambda v: float(abs(v).max())
simulateur = [
    dict(grilles=g, **{nom: round(100 * grand(cycle_tige(31, g) @ e) / grand(e), 3) for nom, e in departs.items()})
    for g in range(1, 6)
]


def lissage():
    """Plus grand facteur sur les ondes serrées ; ω balayé pour vérifier qu’aucun ne fait mieux."""
    t = np.linspace(0, np.pi, 101)
    haut = t[t >= np.pi / 2]
    une = lambda w: float(np.max(abs(1 - w * (1 - np.cos(haut)))))
    a, b = np.meshgrid(t, t)
    serre = np.maximum(a, b) >= np.pi / 2
    s = (2 - np.cos(a) - np.cos(b))[serre] / 2
    deux = lambda w: float(np.max(abs(1 - w * s)))
    ws = np.arange(200, 1101) / 1000
    return dict(
        une=round(une(2 / 3), 4), deux=round(deux(4 / 5), 4),
        meilleur_une=round(float(min(ws, key=une)), 2), meilleur_deux=round(float(min(ws, key=deux)), 2),
        deux_avec_deux_tiers=round(deux(2 / 3), 4),
    )


def a_la_main():
    """Tige de 3 points, 1 W partout, départ 0, sans lissage : résidu, watts reçus, correction, erreur qui reste."""
    A, P, b = tige(3), tentes(3), np.ones(3)
    watts = P.T @ b
    e = np.linalg.solve(tige(1, 0.5), watts)
    x = P @ e
    juste = np.linalg.solve(A, b)
    x2 = x + (b - A @ x) / 3
    return dict(juste=juste.round(6).tolist(), watts=watts.round(6).tolist(), E=e.round(6).tolist(), x=x.round(6).tolist(),
                residu=(b - A @ x).round(6).tolist(), apres_une_passe=x2.round(6).tolist())


# --- La plaque : matrices creuses
def acier(N, vertical=1.0, horizontal=1.0):
    T = sparse.diags_array([-1.0, 2.0, -1.0], offsets=[-1, 0, 1], shape=(N, N))
    I = sparse.eye_array(N)
    return sparse.csr_array(vertical * sparse.kron(T, I) + horizontal * sparse.kron(I, T))


def rectangle(l, c, v, h):
    T = lambda n: sparse.diags_array([-1.0, 2.0, -1.0], offsets=[-1, 0, 1], shape=(n, n))
    return sparse.csr_array(v * sparse.kron(T(l), sparse.eye_array(c)) + h * sparse.kron(sparse.eye_array(l), T(c)))


def monter(N):
    n, j = N // 2, np.arange(N // 2)
    v = np.concatenate([np.full(n, 0.5), np.ones(n), np.full(n, 0.5)])
    return sparse.csr_array((v, (np.concatenate([2 * j, 2 * j + 1, 2 * j + 2]), np.concatenate([j, j, j]))), shape=(N, n))


def niveaux(l, c, v=1.0, h=1.0, une_direction=False):
    """Liste (A, diagonale, P). `une_direction` : n’éclaircir que l’axe vertical tant qu’il conduit plus de deux fois mieux."""
    sortie = []
    while l * c > 1:
        A, d = rectangle(l, c, v, h), 2 * (v + h)
        if l > 1 and (c == 1 or (une_direction and v > 2 * h)):
            P, l, v, h = sparse.kron(monter(l), sparse.eye_array(c)), l // 2, v / 2, h * 2
        elif l == 1:
            P, c, v, h = sparse.kron(sparse.eye_array(l), monter(c)), c // 2, v * 2, h / 2
        else:
            P, l, c = sparse.kron(monter(l), monter(c)), l // 2, c // 2
        P = sparse.csr_array(P)
        sortie.append((A, d, P, sparse.csr_array(P.T)))
    return sortie + [2 * (v + h)]


def cycle(L, b, x=None, k=0, passes=2, w=0.8, echelle=1.0):
    if k == len(L) - 1:
        return b / L[k]
    A, d, P, R = L[k]
    x = np.zeros_like(b) if x is None else x
    for _ in range(passes):
        x = x + w / d * (b - A @ x)
    x = x + P @ cycle(L, echelle * (R @ (b - A @ x)), None, k + 1, passes, w, echelle)
    for _ in range(passes):
        x = x + w / d * (b - A @ x)
    return x


def facteur(L, **o):
    """Facteur vers lequel tend le cycle répété (rayon spectral), par Arnoldi : une dizaine de fois moins de cycles que la répétition."""
    n = L[0][0].shape[0]
    un_cycle = LinearOperator((n, n), matvec=lambda x: cycle(L, np.zeros(n), x.ravel(), **o), dtype=float)
    depart = np.random.default_rng(2026).uniform(-1, 1, n)
    return float(abs(eigs(un_cycle, k=1, v0=depart, tol=1e-3, return_eigenvectors=False)[0]))


def variable(N, k):
    """Niveaux pour une conduction k(x, y), prise au milieu de chaque liaison, sur chaque grille."""
    sortie = []
    while N:
        t, m = np.arange(1, N + 1) / (N + 1), (np.arange(N + 1) + 0.5) / (N + 1)
        X, Y = k(m[None, :], t[:, None]), k(t[None, :], m[:, None])  # liaisons horizontales, verticales
        D = X[:, :-1] + X[:, 1:] + Y[:-1] + Y[1:]
        if N == 1:
            return sortie + [float(D[0, 0])]
        h = X[:, 1:].copy()
        h[:, -1] = 0
        v = Y[1:-1].ravel()
        A = sparse.csr_array(sparse.diags_array([-v, -h.ravel()[:-1], D.ravel(), -h.ravel()[:-1], -v], offsets=[-N, -1, 0, 1, N]))
        P = sparse.csr_array(sparse.kron(monter(N), monter(N)))
        sortie.append((A, D.ravel(), P, sparse.csr_array(P.T)))
        N //= 2


def par_colonnes(L, b, v, h, x=None, k=0):
    """Cycle ordinaire, où chaque colonne de la plaque est corrigée d’un bloc (ω = 2/3)."""
    if k == len(L) - 1:
        return b / L[k]
    A, _, P, R = L[k]
    x, N = np.zeros_like(b) if x is None else x, round(len(b) ** 0.5)
    bande = np.zeros((2, N))
    bande[0], bande[1] = -v, 2 * (v + h)
    lisser = lambda x: x + 2 / 3 * solveh_banded(bande, (b - A @ x).reshape(N, N)).ravel()
    x = lisser(lisser(x))
    x = x + P @ par_colonnes(L, R @ (b - A @ x), v, h, None, k + 1)
    return lisser(lisser(x))


def complet(L, b, k=0, cycles=3):
    if k == len(L) - 1:
        return b / L[k]
    A, d, P, R = L[k]
    x = P @ complet(L, R @ b, k + 1, cycles)
    for _ in range(cycles):
        x = cycle(L, b, x, k)
    return x


def choisie(N):
    """T = 500 x(1 − x) y(1 − y) eˣ, en °C, sur 1 m × 1 m ; b = −ΔT · h², en watts."""
    t = np.arange(1, N + 1) / (N + 1)
    x, y = t[None, :], t[:, None]
    T = 500 * x * (1 - x) * y * (1 - y) * np.exp(x)
    f = 500 * np.exp(x) * ((x * x + 3 * x) * y * (1 - y) + 2 * x * (1 - x))
    return T.ravel(), (f / (N + 1) ** 2).ravel()


def sinus(N, b):
    """Solution exacte des équations : b écrit en ondes, chacune divisée par sa valeur propre."""
    k = np.arange(1, N + 1)
    S, c = np.sin(np.outer(k, k) * np.pi / (N + 1)) * np.sqrt(2 / (N + 1)), 2 - 2 * np.cos(k * np.pi / (N + 1))
    return (S @ ((S @ b.reshape(N, N) @ S) / (c[:, None] + c)) @ S).ravel()


def quart(N):
    b = np.zeros((N, N))
    b[: N // 2, : N // 2] = 1
    return b.ravel()


def conjugue(A, b, resoudre, fini):
    x, r = np.zeros_like(b), b.copy()
    z = resoudre(r)
    p, rz, k = z.copy(), r @ z, 0
    while True:
        w = A @ p
        a = rz / (p @ w)
        x += a * p
        r -= a * w
        k += 1
        if fini(x, r):
            return k
        z = resoudre(r)
        rz, avant = r @ z, rz
        p *= rz / avant
        p += z


def cycles_v(L, b, fini, plafond=1000, un_cycle=cycle):
    x, k = None, 0
    while k < plafond:
        x, k = un_cycle(L, b, x), k + 1
        if fini(x, b - L[0][0] @ x):
            return k


def cholesky_incomplet(N, modifie=0.0):
    """r → M⁻¹ r, avec M = (D + B) D⁻¹ (D + Bᵀ), B : les −1 sous la diagonale. `modifie` : part du remplissage rendue à la diagonale."""
    d = np.zeros((N + 1, N + 1))  # une rangée et une colonne de bord, sans effet
    for k in range(2 * N - 1):
        i = np.arange(max(0, k - N + 1), min(N, k + 1))
        j = k - i
        v = np.full(len(i), 4.0)
        haut, gauche = i > 0, j > 0
        v[haut] -= (1 + modifie * (j[haut] + 1 < N)) / d[i[haut] - 1, j[haut]]
        v[gauche] -= (1 + modifie * (i[gauche] + 1 < N)) / d[i[gauche], j[gauche] - 1]
        d[i, j] = v
    d = d[:N, :N].ravel()
    F = splu(sparse.csc_array(sparse.tril(acier(N), -1) + sparse.diags_array(d)), permc_spec="NATURAL", diag_pivot_thresh=0, options=dict(SymmetricMode=True))
    return lambda r: F.solve(d * F.solve(r), trans="T")


def travail(N, tours):
    """Opérations : 2 nz − n par produit, un cycle depuis 0 ou depuis un x connu, comme les programmes de mesure."""
    nz5 = lambda n: 5 * n * n - 4 * n

    def un_cycle(n, depuis_zero):
        if n == 1:
            return 1
        m, i = n * n, n // 2
        produit, transfert = 2 * nz5(n) - m, 2 * (3 * i) ** 2
        passe = produit + 3 * m
        debut = m + passe if depuis_zero else 2 * passe
        return debut + produit + m + (transfert - i * i) + un_cycle(i, True) + transfert + 2 * passe

    def tout(n):
        return 1 if n == 1 else 2 * (2 * (3 * (n // 2)) ** 2) + tout(n // 2) + 3 * un_cycle(n, False)

    n = N * N
    seul = 2 * nz5(N) - n + 10 * n
    return dict(gradient=tours["gradient"] * seul, incomplet=tours["incomplet"] * 30 * n, avec_cycle=tours["avec_cycle"] * (seul + 2 * n + un_cycle(N, True)),
                cycles=tours["cycles"] * un_cycle(N, False), complet=tout(N))


def a_erreur_egale(N, tout=True):
    """Tours pour que l’erreur du solveur passe sous un quart de celle de la grille (connue ici par la réponse choisie)."""
    T, b = choisie(N)
    L, exact = niveaux(N, N), sinus(N, b)
    grille = grand(exact - T)
    fini = lambda x, r: grand(x - exact) <= grille / 4
    tours = dict(avec_cycle=conjugue(L[0][0], b, lambda r: cycle(L, r), fini), cycles=cycles_v(L, b, fini))
    if tout:
        tours["gradient"] = conjugue(L[0][0], b, lambda r: r, fini)
        tours["modifie"] = conjugue(L[0][0], b, cholesky_incomplet(N, 0.99), fini)
    tours["incomplet"] = conjugue(L[0][0], b, cholesky_incomplet(N), fini)
    x = complet(L, b)
    return dict(N=N, erreur_grille=float(f"{grille:.3g}"), complet=round(grand(x - T) / grille, 2),
                complet_solveur=round(grand(x - exact) / grille, 2), **tours)


def complet_par_cycles(N):
    """Multigrille complet avec 1, 2, 3 cycles par grille : [erreur totale, erreur du solveur], divisées par celle de la grille."""
    T, b = choisie(N)
    L, exact = niveaux(N, N), sinus(N, b)
    grille = grand(exact - T)
    return [[float(f"{grand(x - y) / grille:.2g}") for y in (T, exact)] for x in (complet(L, b, cycles=c) for c in (1, 2, 3))]


# --- Les sous-domaines
def schwarz(J, d, grossiere, m=16):
    """Tours du gradient conjugué avec J × J morceaux de 15 × 15 points, élargis de d rangées. Résidu : un millionième de b."""
    N = m * J - 1
    A, num = acier(N), np.arange(N * N).reshape(N, N)

    @cache
    def ondes(l):
        return np.linalg.eigh(tige(l))

    def resoudre(r):  # exact : chaque onde du rectangle est divisée par sa valeur propre
        (vl, U), (vc, W) = ondes(r.shape[0]), ondes(r.shape[1])
        return U @ (U.T @ r @ W / (vl[:, None] + vc)) @ W.T

    bornes = [(max(0, m * j - d), min(N, m * j + m - 1 + d)) for j in range(J)]
    blocs = [num[a:b, c:e] for a, b in bornes for c, e in bornes]
    P = sparse.eye_array(N)
    n = N
    while n > J - 1:
        P, n = P @ monter(n), n // 2
    P = sparse.csr_array(sparse.kron(P, P))
    G = np.linalg.inv((P.T @ A @ P).toarray())

    def corriger(r):
        z = P @ (G @ (P.T @ r)) if grossiere else np.zeros_like(r)
        for i in blocs:
            z[i] += resoudre(r[i])
        return z

    b = quart(N)
    return conjugue(A, b, corriger, lambda x, r: norme(r) <= 1e-6 * norme(b))


def alterne(debut, fin, N=31):
    """Deux morceaux de la tige résolus tour à tour : le premier va de 0 à `fin`, le second de `debut` à N + 1."""
    A, e, k = tige(N), onde(1), []
    for _ in range(3):
        avant = grand(e)
        for s in (slice(0, fin - 1), slice(debut, N)):
            e = e.copy()
            e[s] -= np.linalg.solve(A[s, s], (A @ e)[s])
        k.append(grand(e) / avant)
    a, b = debut / (N + 1), fin / (N + 1)
    return dict(debut=debut, fin=fin, mesure=round(k[-1], 4), formule=round(a * (1 - b) / (b * (1 - a)), 4))


GRANDS = dict(N=1023, erreur_grille=1.33e-05, complet=1.21, complet_solveur=0.22, avec_cycle=5, cycles=11, gradient=2177, incomplet=677, modifie=255,
              total=[784000.0, 150000.0, 28500.0, 5450.0, 1040.0, 199.0, 38.8, 8.21, 2.37, 1.26, 1.05, 1.01],
              moyennes=[dict(N=N, erreur_grille=g, complet=1.21, complet_solveur=0.22, avec_cycle=4, cycles=c, gradient=k, modifie=m, incomplet=i)
                        for N, g, c, k, m, i in ((255, 0.000213, 9, 468, 61, 159), (511, 5.32e-05, 10, 1031, 124, 327))],
              morceaux_256=[118, 22])
if "--complet" in sys.argv:
    v, (T, b), L = a_erreur_egale(1023), choisie(1023), niveaux(1023, 1023)
    grille, x, v["total"] = grand(sinus(1023, b) - T), None, []  # erreur totale, divisée par celle de la grille
    for _ in range(12):
        x = cycle(L, b, x)
        v["total"].append(float(f"{grand(x - T) / grille:.3g}"))
    v["moyennes"] = [a_erreur_egale(N) for N in (255, 511)]
    v["morceaux_256"] = [schwarz(16, 1, g) for g in (False, True)]
    print(v, "égal" if v == GRANDS else f"ÉCART, noté : {GRANDS}")
    sys.exit(v != GRANDS)

fini = lambda b: lambda x, r: norme(r) <= 1e-6 * norme(b)
sens = []
for rapport in (1, 10, 100):
    b, L = quart(127), niveaux(127, 127, float(rapport))
    une = niveaux(127, 127, float(rapport), une_direction=True)
    sens.append(dict(rapport=rapport, cycles=cycles_v(L, b, fini(b)), une_direction=cycles_v(une, b, fini(b)),
                     avec_cycle=conjugue(L[0][0], b, lambda r: cycle(L, r), fini(b)),
                     par_colonnes=cycles_v(L, b, fini(b), un_cycle=lambda L, b, x: par_colonnes(L, b, float(rapport), 1.0, x))))
tailles = [A.shape[0] for A, *_ in une[:-1]] + [1]  # grilles du dernier cas, rapport 100

bruit = np.random.default_rng(2026).uniform(-1, 1, 127 * 127)
A, x, reste = acier(127), bruit, []
for _ in range(4):
    x = x - 0.2 * (A @ x)
    reste.append([round(norme(x) / norme(bruit), 3), round(norme(A @ x) / norme(A @ bruit), 3)])

e1, e24, N31 = onde(1), onde(24), np.eye(31)
seule = N31 - tentes(31) @ np.linalg.inv(tige(15, 0.5)) @ tentes(31).T @ tige(31)
T, b = choisie(127)
exact, gros = sinus(127, b), monter(127)
gros = sparse.csr_array(sparse.kron(gros, gros))
lecon = dict(
    ondes=[[k] + [round(100 * abs(1 - w * (1 - np.cos(k * np.pi / 32))) ** 4 + 0.0, 1) for w in (1, 2 / 3)] for k in (1, 4, 16, 24, 31)],
    lissage=lissage(),
    a_la_main=a_la_main(),
    bruit_4_passes=reste,
    grille_grossiere_seule=dict(bosse=round(grand(seule @ e1), 4), ondulations=round(grand(seule @ e24), 3)),
    solution_grossiere=round(grand(gros @ sinus(63, gros.T @ b) - T) / grand(exact - T), 1),
    deux_grilles=[dict(N=N, avec=round(rayon(deux_grilles(N)), 4), sans_lissage=round(rayon(deux_grilles(N, 0)), 3),
                       moitie=round(rayon(deux_grilles(N, echelle=0.5)), 2), double=round(rayon(deux_grilles(N, echelle=2.0)), 2)) for N in (15, 31, 63)],
    cycle_tige=[round(rayon(cycle_tige(2**p - 1, p)), 3) for p in (4, 5, 6, 7)],
    cycle_plaque=[round(facteur(niveaux(N, N)), 2) for N in (15, 31, 63, 127, 255)],
    sans_le_4=round(facteur(niveaux(63, 63), echelle=0.25), 2),
    une_passe=round(facteur(niveaux(127, 127), passes=1), 2),
    sens=sens,
    semi=dict(tailles=tailles, somme=round(sum(tailles) / tailles[0], 2)),
    variable=[round(facteur(variable(N, lambda x, y: np.exp(2 * x) + 0 * y)), 2) for N in (31, 63, 127)],
    saut_fait_grandir=all(facteur(variable(N, lambda x, y: np.where(x + 0.3 * y < 0.6, 1.0, 1000.0))) > 2 for N in (31, 63, 127)),
    cycles_par_grille=complet_par_cycles(255),
    erreur_egale=[a_erreur_egale(N, N < 200) for N in (127, 255)],
    travail={k: round(v / 1e9, 2) for k, v in travail(1023, GRANDS).items()},
    alterne=[alterne(12, 20), alterne(14, 18)],
    schwarz=[dict(morceaux=J * J, seuls=[schwarz(J, d, False) for d in (1, 4)], avec_grille=[schwarz(J, d, True) for d in (1, 4)]) for J in (2, 4, 8)],
)
print(json.dumps(dict(simulateur=simulateur, lecon=lecon, grands=GRANDS), indent=1))
