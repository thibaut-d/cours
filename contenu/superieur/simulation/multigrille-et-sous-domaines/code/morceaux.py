import numpy as np
from scipy import sparse
from scipy.sparse.linalg import LinearOperator, cg, splu

def plaque(n, m):  # n x m points, 1 W/K entre voisins
    T = lambda k: sparse.diags_array([-1., 2., -1.], offsets=[-1, 0, 1], shape=(k, k))
    I = sparse.eye_array
    return sparse.csc_array(sparse.kron(T(n), I(m)) + sparse.kron(I(n), T(m)))

def tours(J, d, grossiere):  # J x J morceaux, d rangées de plus de chaque côté
    N = 16 * J - 1
    A, b = plaque(N, N), np.zeros((N, N))
    b[:N // 2, :N // 2] = 1  # W, un quart chauffé
    num = np.arange(N * N).reshape(N, N)
    coupes = [slice(max(0, 16 * j - d), 16 * j + 15 + d) for j in range(J)]
    morceaux = [num[u, v] for u in coupes for v in coupes]
    solveurs = [splu(plaque(*m.shape)) for m in morceaux]
    place = np.arange(1, N + 1)[:, None] / 16
    tente = np.maximum(0, 1 - abs(place - np.arange(1, J)))
    P = np.kron(tente, tente)  # monte de la grille grossière
    petite = np.linalg.inv(P.T @ (A @ P))

    def corriger(r):  # somme des corrections de tous les morceaux
        z = np.zeros(N * N)
        for m, s in zip(morceaux, solveurs):
            z[m] += s.solve(r[m].ravel()).reshape(m.shape)
        return z + P @ (petite @ (P.T @ r)) if grossiere else z

    suivi, M = [], LinearOperator(A.shape, corriger)
    cg(A, b.ravel(), rtol=1e-6, M=M, callback=suivi.append)
    return len(suivi)

for J in 2, 4, 8:
    seuls = [tours(J, d, False) for d in (1, 4)]
    aides = [tours(J, d, True) for d in (1, 4)]
    print(f"{J * J:3d}   {seuls}   {aides}")
