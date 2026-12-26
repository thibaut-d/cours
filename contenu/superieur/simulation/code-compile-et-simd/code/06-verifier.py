import numpy as np
from numba import njit

@njit
def pas(T, N, r):
    m, n = T.shape
    for i in range(1, m - 1):
        for j in range(1, n - 1):
            N[i, j] = T[i, j] + r * (T[i, j-1] + T[i, j+1]
                                     + T[i-1, j] + T[i+1, j] - 4 * T[i, j])

r, K = 0.24, 360
x = np.sin(np.pi * np.arange(41) / 40)
depart = 100 * np.outer(x, x)
exact = (1 - 8 * r * np.sin(np.pi / 80) ** 2) ** K * depart
tolerance = 3 * K * 100 * np.finfo(float).eps

for seul in (False, True):
    T = depart.copy()
    N = T if seul else T.copy()
    for k in range(K):
        pas(T, N, r)
        T, N = N, T
    ecart = np.abs(T - exact).max()
    print(f"{T[20, 20]:.2f}", "ok" if ecart <= tolerance else f"{ecart:.2f}")
