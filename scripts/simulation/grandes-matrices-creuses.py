"""Valeurs de référence de la leçon « Grandes matrices creuses et méthodes itératives ».

Écrites dans src/lib/simulateurs/references/grandes-matrices-creuses.json par :
node scripts/verifier-code.mjs --ecrire grandes-matrices-creuses
Autres chemins que ceux du site :
- Jacobi : résidu exact en base de sinus, sans faire aucun tour ;
- plaque : matrice SciPy, plus haute température par solveur direct, κ par valeurs propres ;
- gradient conjugué : produits scalaires sans arrondi intermédiaire (math.fsum), donc un autre cumul d’arrondis.

Trois parties dans le JSON : « simulateur » ; « lecon », les nombres du texte, recalculés à chaque contrôle ;
« grands », les nombres en taille réelle, trop longs à recalculer à chaque fois (quelques minutes, 2 Go) :
uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/grandes-matrices-creuses.py --grand
les recalcule et s’arrête au premier écart. Les mêmes fonctions servent aux petites tailles de « lecon ».
"""
import json
import sys
from functools import cache
from math import fsum, log, pi, tan

import numpy as np
from scipy import sparse
from scipy.fft import dstn
from scipy.sparse.linalg import cg, gmres, splu, spsolve


def plaque(N, droite):
    k = np.where(np.arange(N) < N / 2, 1.0, droite) * np.ones((N, 1))
    large = np.pad(k, 1, mode="edge")
    num = np.pad(np.arange(N * N).reshape(N, N), 1, constant_values=-1)
    D, L, C, V = np.zeros(N * N), [], [], []
    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        autre = large[1 + a : N + 1 + a, 1 + b : N + 1 + b]
        g = (2 * k * autre / (k + autre)).ravel()
        j = num[1 + a : N + 1 + a, 1 + b : N + 1 + b].ravel()
        D += g
        L += list(np.arange(N * N)[j >= 0])
        C += list(j[j >= 0])
        V += list(-g[j >= 0])
    i = list(range(N * N))
    return sparse.csc_array(sparse.coo_array((list(D) + V, (i + L, i + C)), shape=(N * N, N * N)))


def chauffer(N):
    b = np.zeros((N, N))
    b[: N // 2, : N // 2] = 1
    return b


def jacobi(N):
    c = dstn(chauffer(N), type=1) ** 2
    c /= c.sum()
    t = np.cos(np.arange(1, N + 1) * np.pi / (N + 1))
    lam = np.abs(t[:, None] + t[None, :]) / 2
    bas, haut = 0, 10**7
    while haut - bas > 1:
        m = (bas + haut) // 2
        bas, haut = (bas, m) if np.sqrt((c * lam ** (2 * m)).sum()) <= 1e-6 else (m, haut)
    return haut


def gradient(A, b, inverse):
    dot = lambda u, v: fsum((u * v).tolist())
    r = b.copy()
    p = inverse * r
    rz, seuil, k = dot(r, p), 1e-12 * dot(b, b), 0
    while dot(r, r) > seuil:
        q = A @ p
        r = r - rz / dot(p, q) * q
        z = inverse * r
        suivant = dot(r, z)
        p, rz, k = z + suivant / rz * p, suivant, k + 1
    return k


def acier(N, dim=2):
    T, I = sparse.diags_array([-1.0, 2.0, -1.0], offsets=[-1, 0, 1], shape=(N, N)), sparse.eye_array(N)
    A = sparse.kron(I, T) + sparse.kron(T, I)
    return sparse.csr_array(A if dim == 2 else sparse.kron(I, A) + sparse.kron(T, sparse.eye_array(N * N)))


def coin(N, dim=2):
    b = np.zeros((N,) * dim)
    b[(slice(0, N // 2),) * dim] = 1
    return b.ravel()


def incomplet(A):
    """Cholesky incomplet d’une grille : deux voisins d’un point ne sont jamais voisins, donc g_ij = a_ij / g_jj."""
    L = sparse.csr_array(sparse.tril(A, -1))
    d, ptr, ind, val = A.diagonal().tolist(), L.indptr.tolist(), L.indices.tolist(), L.data.tolist()
    for i in range(len(d)):
        s = d[i]
        for k in range(ptr[i], ptr[i + 1]):
            val[k] /= d[ind[k]]
            s -= val[k] ** 2
        d[i] = s**0.5
    G = sparse.csc_array(sparse.csr_array((val, ind, ptr), shape=A.shape) + sparse.diags_array(d))
    bas, haut = (splu(sparse.csc_array(m), permc_spec="NATURAL", diag_pivot_thresh=0) for m in (G, G.T))
    return lambda r: haut.solve(bas.solve(r))


def conjugue(A, b, resoudre=lambda r: r, tol=1e-6):
    x, r = np.zeros_like(b), b.copy()
    p = resoudre(r).copy()
    rz, seuil, k = r @ p, tol * np.linalg.norm(b), 0
    while np.linalg.norm(r) > seuil:
        w = A @ p
        a = rz / (p @ w)
        x, r = x + a * p, r - a * w
        z = resoudre(r)
        rz, avant = r @ z, rz
        p, k = z + rz / avant * p, k + 1
    return x, k


def sans_arrondi(A, b):
    """Tours de gradient conjugué quand chaque résidu est remis à angle droit avec tous les précédents."""
    r, p, k = b.copy(), b.copy(), 0
    Q, rr, seuil = [r / np.linalg.norm(r)], r @ r, 1e-12 * (b @ b)
    while rr > seuil:
        w = A @ p
        r = r - rr / (p @ w) * w
        for _ in range(2):
            r = r - np.array(Q).T @ (np.array(Q) @ r)
        rr, avant = r @ r, rr
        p, k = r + rr / avant * p, k + 1
        Q.append(r / rr**0.5)
    return k


def degre_minimum(N):
    """Nombres dans G et opérations de Cholesky, avec l’ordre MMD_AT_PLUS_A de SciPy."""
    options = dict(permc_spec="MMD_AT_PLUS_A", diag_pivot_thresh=0, options=dict(SymmetricMode=True))
    c = np.diff(splu(sparse.csc_array(acier(N)), **options).L.indptr).astype(float)
    return int(c.sum()), int((c**2).sum())


@cache
def dissection(dims, libre=None):
    """Même compte en dissection emboîtée, sans matrice. `libre[a][c]` : la face c de l’axe a touche un plan éliminé après."""
    libre = libre or ((False, False),) * 3
    a = dims.index(max(dims))
    L, p, reste = dims[a], dims[a] // 2, [i for i in range(3) if i != a]
    plan = [dims[i] for i in reste]
    moities = []
    for cote, longueur, faces in ((0, p, (libre[a][0], True)), (1, L - p - 1, (True, libre[a][1]))):
        if longueur:
            moities.append((cote, (tuple(longueur if i == a else dims[i] for i in range(3)), tuple(faces if i == a else libre[i] for i in range(3)))))
    # Voisins extérieurs que chaque point du plan est seul à toucher.
    seul = np.zeros(plan)
    for axe, i in enumerate(reste):
        for bout, ouvert in zip((0, -1), libre[i]):
            seul[(slice(None),) * axe + (bout,)] += ouvert
    seul += (p == 0) * libre[a][0] + (L - p - 1 == 0) * libre[a][1]
    # Ceux que les moitiés, déjà éliminées, relient à tout le plan.
    commun = 0
    for cote, (d, l) in moities:
        for i in range(3):
            aire = d[0] * d[1] * d[2] // d[i]
            # Selon l’axe coupé, l’autre face de la moitié est le plan lui-même.
            commun += aire * (libre[a][cote] if i == a else sum(l[i]))
    s = seul.size
    colonnes = np.arange(s, 0, -1) + commun + np.cumsum(seul.ravel(order="F"))
    if s > 1 and not moities:
        raise ValueError("plan sans moitié")
    total = np.array([colonnes.sum(), (colonnes**2).sum()])
    for _, m in moities:
        total = total + dissection(*m)
    return total


def eliminer(dims):
    """Le même compte par la règle de la leçon, point par point, pour vérifier `dissection`."""
    num, ordre = np.arange(np.prod(dims)).reshape(dims), []

    def couper(t):
        if t.size:
            a = t.shape.index(max(t.shape))
            p = t.shape[a] // 2
            couper(t[(slice(None),) * a + (slice(0, p),)])
            couper(t[(slice(None),) * a + (slice(p + 1, None),)])
            ordre.extend(np.take(t, p, axis=a).ravel(order="F").tolist())

    couper(num)
    v = {i: set() for i in ordre}
    for a in range(3):
        for i, j in zip(np.take(num, range(dims[a] - 1), axis=a).ravel().tolist(), np.take(num, range(1, dims[a]), axis=a).ravel().tolist()):
            v[i].add(j)
            v[j].add(i)
    total = [0, 0]
    for k in ordre:
        amis = v.pop(k)
        total = [total[0] + 1 + len(amis), total[1] + (1 + len(amis)) ** 2]
        for i in amis:
            v[i] = (v[i] | amis) - {i, k}
    return total


def plafond(N):
    s = 1 / tan(pi / (2 * (N + 1)))
    return dict(N=N, kappa=round(s * s, 1), tours=int(np.ceil(log(5e-7) / log((s - 1) / (s + 1)))))


def point_chauffe(N, watts, tol):
    """Un seul point chauffé, au centre : erreur de Jacobi et du gradient conjugué au même résidu."""
    A, b = acier(N), np.zeros(N * N)
    b[(N // 2 - 1) * N + N // 2 - 1] = watts
    exact, x, k = spsolve(sparse.csc_array(A), b), np.zeros(N * N), 0
    while np.linalg.norm(b - A @ x) > tol * watts:
        x, k = x + (b - A @ x) / 4, k + 1
    y, tours = conjugue(A, b, tol=tol)
    erreur = lambda v: round(float(np.linalg.norm(v - exact) / np.linalg.norm(exact)), 3)
    return dict(jacobi=k, erreur=erreur(x), sommet=[round(float(exact.max()), 1), round(float(x.max()), 1)], gradient=tours, erreur_gradient=erreur(y))


def travail(A, tours):
    """Opérations et octets : gradient conjugué seul, puis avec Cholesky incomplet."""
    n, nz = A.shape[0], int(A.nnz)
    csr = lambda m: 12 * m + 4 * (n + 1)
    seul, avec = tours
    return dict(tours=list(tours), operations=[seul * (2 * nz + 9 * n), avec * (4 * nz + 11 * n)],
                octets=[csr(nz) + 32 * n, csr(nz) + csr((nz + n) // 2) + 40 * n])


def grille(N, dim):
    A, b = acier(N, dim), coin(N, dim)
    return travail(A, (conjugue(A, b)[1], conjugue(A, b, incomplet(A))[1]))


# Nombres en taille réelle : notés ici, recalculés par --grand.
GRANDS = dict(
    plaque_1000=dict(tours=[2547, 759], operations=[48372624000, 23516856000], octets=[95952004, 143928008]),
    cube_100=dict(tours=[330, 106], operations=[7550400000, 4108560000], octets=[119280004, 178920008]),
    G_plaque_1000=[39261135, 15895894247],
)
if "--grand" in sys.argv:
    calculs = dict(plaque_1000=lambda: grille(1000, 2), cube_100=lambda: grille(100, 3), G_plaque_1000=lambda: list(degre_minimum(1000)))
    for nom, f in calculs.items():
        v = f()
        print(nom, v, "égal" if v == GRANDS[nom] else f"ÉCART, noté : {GRANDS[nom]}", flush=True)
    sys.exit()

simulateur = []
for N, droite in ((8, 1), (16, 1), (32, 1), (32, 0.1), (32, 0.01)):
    A, b = plaque(N, droite), chauffer(N).ravel()
    val = np.linalg.eigvalsh(A.toarray())
    d = A.diagonal()
    cas = dict(N=N, droite=droite, nz=int(A.nnz), kappa=float(f"{val[-1] / val[0]:.5g}"), haut=round(float(spsolve(A, b).max()), 5))
    cas |= dict(gradient=gradient(A, b, np.ones(N * N)), diagonal=gradient(A, b, 1 / d))
    if droite == 1:
        cas |= dict(jacobi=jacobi(N))
    simulateur.append(cas)

A, b = plaque(32, 0.01), chauffer(32).ravel()
d = A.diagonal()
v = np.linalg.eigvalsh(A.toarray() / np.sqrt(np.outer(d, d)))
compte = []
cg(A, b, rtol=1e-6, maxiter=5000, M=sparse.diags_array(d), callback=lambda x: compte.append(1))
F = acier(32) + sparse.kron(sparse.eye_array(32), sparse.diags_array([-1.0, 1.0], offsets=[-1, 0], shape=(32, 32)))
tours_gmres = []
for restart in (20, 1000):
    t = []
    gmres(F, b, rtol=1e-6, restart=restart, callback=t.append, callback_type="pr_norm")
    tours_gmres.append(len(t))
_, info = cg(acier(32), b, rtol=1e-6, maxiter=80)
lu = {o: splu(sparse.csc_array(acier(100)), permc_spec=o) for o in ("COLAMD", "MMD_AT_PLUS_A")}
for dims in ((12, 12, 1), (13, 9, 1), (8, 8, 8), (9, 7, 6)):
    if list(dissection(dims)) != eliminer(dims):
        raise SystemExit(f"dissection : {dims} {dissection(dims)} {eliminer(dims)}")
lecon = dict(
    jacobi_1000=jacobi(1000),
    plafond=[plafond(N) for N in (16, 32, 100, 1000)],
    point_chauffe=point_chauffe(100, 100, 1e-2),
    grille_64=grille(64, 2),
    cube_25=grille(25, 3),
    kappa_diagonale=round(float(v[-1] / v[0])),
    sans_arrondi=sans_arrondi(A, b),
    inverse_oubliee=len(compte) > 1000,
    gmres=tours_gmres,
    info_au_dernier_tour=[int(info), conjugue(acier(32), b)[1]],
    damier_20_tours=round(float(np.cos(32 * pi / 33) ** 20), 2),
    ondulations_20_tours=round(float(((np.cos(10 * pi / 33) + np.cos(pi / 33)) / 2) ** 20), 3),
    G_plaque_100=list(degre_minimum(100)),
    splu_100={o: int(f.L.nnz + f.U.nnz) for o, f in lu.items()},
    dissection_plaque_1000=[int(t) for t in dissection((1000, 1000, 1))],
    dissection_cube_100=[int(t) for t in dissection((100, 100, 100))],
)
print(json.dumps(dict(simulateur=simulateur, lecon=lecon, grands=GRANDS), indent=1))
