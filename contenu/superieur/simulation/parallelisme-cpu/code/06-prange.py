import numpy as np
from numba import njit, prange


@njit(parallel=True)
def pas(T, N, r):
    m, n = T.shape
    for i in prange(1, m - 1):          # les lignes sont partagees
        for j in range(1, n - 1):
            N[i, j] = T[i, j] + r * (T[i, j-1] + T[i, j+1]
                                     + T[i-1, j] + T[i+1, j] - 4 * T[i, j])


@njit(parallel=True)
def chauds(T, seuil):
    k = 0
    for i in prange(T.size):
        k += T.flat[i] > seuil          # reduction
    return k


T, N = np.zeros((5, 6)), np.zeros((5, 6))
T[2, 2] = 100.0
pas(T, N, 0.24)
print(N)
print(chauds(N, 1.0))
