import numpy as np
from numba import njit

@njit
def pas(T, N, r):
    m, n = T.shape
    for i in range(1, m - 1):
        for j in range(1, n - 1):
            N[i, j] = T[i, j] + r * (T[i, j-1] + T[i, j+1]
                                     + T[i-1, j] + T[i+1, j] - 4 * T[i, j])

T, N = np.zeros((5, 6)), np.zeros((5, 6))
T[2, 2] = 100.0
pas(T, N, 0.24)
print(N)
print(len(pas.signatures))

pas(T.astype(np.float32), N.astype(np.float32), 0.24)
print(len(pas.signatures))
